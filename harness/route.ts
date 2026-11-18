//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A router in front of several OpenAI-compatible servers of one model, on a port of this machine: the copies serve.ts
// runs here, or servers elsewhere that may come and go (one stopped and started again at an address of its own, say),
// as its caller lists them. It keeps each conversation on one server, where its prefix cache is, gives a new one to
// the healthy server with the most room in its KV cache, and moves a conversation whose server has gone, or stopped
// answering, to another. Which servers there are, which of them are up (GET /health on each) and how full their KV
// caches are (vLLM's GET /metrics) is looked at every 15 s, so the list can change while it routes. Given a file to
// keep it in, it keeps which server each conversation is on there, so a router started again sends each where it was.
// Balanced by how many conversations each server has, the servers that come up first keep the longest runs, with the
// longest prompts, and fill their KV caches, with requests waiting, while the last stand half empty. vLLM's own data
// parallel balances each request by load, which sends a conversation's turns to every copy in turn and misses their
// caches, and it leaves a dense model's copies to a router of one's own.
//
// It answers GET /copies with how many of its servers are up, which a suite multiplies its runs at once by, asking
// again once a minute (suite.ts), and GET /health with whether all of them are, so a machine can wait for them before
// it plays.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { createServer, request as httpRequest } from 'node:http';

// A conversation is known by its system prompt and opening, which hold its room's goal and first frame, so each run's,
// and each play's of a memento run, is its own; one not heard from in a quarter of an hour is forgotten.
const IDLE_MS = 15 * 60_000;
const LOOK_MS = 15_000;
// What a conversation given to a server since the last look is taken to add to its KV cache, until the next shows it:
// about what a new run's prompt holds, 100k tokens, in Kimi K3's 4.86M.
const NEW_CONVERSATION = 0.02;

/** Whether the server at `address` (http://host:port) says it is up, within 5 s. */
function healthOf({ address }: { address: string }): Promise<boolean> {
  return new Promise((done) => {
    const request = httpRequest(`${address}/health`, { timeout: 5_000 }, (answer) => { answer.resume(); done(answer.statusCode === 200); });
    request.on('timeout', () => request.destroy());
    request.on('error', () => done(false));
    request.end();
  });
}

/** How full the KV cache of the vLLM server at `address` is, from 0 to 1, within 5 s, or nothing if it does not say. */
async function kvUsageOf({ address }: { address: string }): Promise<number | undefined> {
  try {
    const answer = await fetch(`${address}/metrics`, { signal: AbortSignal.timeout(5_000) });
    if (!answer.ok) return undefined;
    const usages = (await answer.text()).split('\n').filter((line) => line.startsWith('vllm:kv_cache_usage_perc')).map((line) => Number(line.split(' ').at(-1)));
    return usages.length ? Math.max(...usages) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Route `who`'s requests at `port` on this machine to the servers `servers` lists, each an address (http://host:port,
 * before /v1), asked again at each look. A list that cannot be had keeps the last; where no server is up (all of them
 * starting), a request goes to one listed all the same, and is refused, and the backend sends it again. With
 * `memory`, a file, which server each conversation is on is kept there as it changes, and taken up from it at the start.
 */
export function route({ port, servers, who, memory }: {
  port: number; servers: () => string[] | Promise<string[]>; who: string; memory?: string;
}): void {
  let listed: string[] = [];
  const healthy = new Set<string>();
  const conversations = new Map<string, { server: string; lastSeen: number }>();
  // How full each server's KV cache was at the last look, and the conversations given to it since.
  const kvUsage = new Map<string, number>(), givenSince = new Map<string, number>();
  let remembered = '';
  if (memory && existsSync(memory)) {
    try {
      const kept = JSON.parse(readFileSync(memory, 'utf8')) as Record<string, { server: string; lastSeen: number }>;
      for (const [key, conversation] of Object.entries(kept)) if (Date.now() - conversation.lastSeen < IDLE_MS) conversations.set(key, conversation);
      console.log(`${who}: ${conversations.size} conversations taken up from ${memory}`);
    } catch (error) {
      console.warn(`${who}: ${memory} could not be read (${error instanceof Error ? error.message : String(error)}); starting with no conversations`);
    }
  }
  // Kept by writing a whole new file in its place, so a router stopped part way leaves the last.
  const remember = () => {
    if (!memory) return;
    const now = JSON.stringify(Object.fromEntries(conversations));
    if (now === remembered) return;
    writeFileSync(`${memory}.new`, now);
    renameSync(`${memory}.new`, memory);
    remembered = now;
  };

  // The servers, and which of them are up, each change said once.
  const look = async () => {
    try {
      listed = [...new Set(await servers())];
    } catch (error) {
      console.warn(`${who}: no list of servers (${error instanceof Error ? error.message : String(error)}); routing to those listed before`);
    }
    const answers = await Promise.all(listed.map((address) => healthOf({ address })));
    listed.forEach((address, index) => {
      if (answers[index] && !healthy.has(address)) console.log(`${who}: ${address} is up`);
      if (!answers[index] && healthy.has(address)) console.log(`${who}: ${address} is down`);
    });
    for (const address of [...healthy]) if (!listed.includes(address)) { healthy.delete(address); console.log(`${who}: ${address} is no longer listed`); }
    listed.forEach((address, index) => { if (answers[index]) healthy.add(address); });
    const usages = await Promise.all(listed.map((address) => kvUsageOf({ address })));
    kvUsage.clear();
    givenSince.clear();
    listed.forEach((address, index) => { if (usages[index] !== undefined) kvUsage.set(address, usages[index]); });
    try { remember(); } catch (error) { console.warn(`${who}: ${memory} could not be written (${error instanceof Error ? error.message : String(error)})`); }
  };
  const looking = () => look().finally(() => setTimeout(looking, LOOK_MS));
  void looking();

  // A request of no conversation (GET /v1/models, say) goes to the first up.
  const serverFor = ({ key }: { key?: string }): string | undefined => {
    const now = Date.now();
    for (const [each, conversation] of conversations) if (now - conversation.lastSeen > IDLE_MS) conversations.delete(each);
    const up = listed.filter((address) => healthy.has(address));
    const candidates = up.length ? up : listed;
    if (key === undefined) return candidates[0];
    const known = conversations.get(key);
    if (known && candidates.includes(known.server)) { known.lastSeen = now; return known.server; }
    if (!candidates.length) return undefined;
    // The most room in its KV cache, counting what was given it since the last look, where every server says how full
    // it is; else, or as even, the fewest conversations.
    const playing = (address: string) => [...conversations.values()].filter((conversation) => conversation.server === address).length;
    const fullness = (address: string) => (candidates.every((each) => kvUsage.has(each)) ? kvUsage.get(address)! + (givenSince.get(address) ?? 0) * NEW_CONVERSATION : 0);
    const server = candidates.reduce((best, address) => (fullness(address) < fullness(best) || (fullness(address) === fullness(best) && playing(address) < playing(best)) ? address : best));
    conversations.set(key, { server, lastSeen: now });
    givenSince.set(server, (givenSince.get(server) ?? 0) + 1);
    return server;
  };

  createServer((incoming, outgoing) => {
    if (incoming.method === 'GET' && incoming.url === '/copies') {
      outgoing.writeHead(200, { 'content-type': 'application/json' });
      outgoing.end(JSON.stringify({ copies: listed.filter((address) => healthy.has(address)).length }));
      return;
    }
    // Healthy when every server is, looked at afresh.
    if (incoming.method === 'GET' && incoming.url === '/health') {
      void look().then(() => {
        const up = listed.filter((address) => healthy.has(address)).length;
        outgoing.writeHead(listed.length && up === listed.length ? 200 : 503, { 'content-type': 'text/plain' });
        outgoing.end(`${up} of ${listed.length} copies up`);
      });
      return;
    }
    const chunks: Buffer[] = [];
    incoming.on('data', (chunk: Buffer) => chunks.push(chunk));
    incoming.on('end', () => {
      const body = Buffer.concat(chunks);
      let key: string | undefined;
      if (incoming.method === 'POST' && incoming.url?.endsWith('/chat/completions')) {
        try {
          const { messages } = JSON.parse(body.toString('utf8')) as { messages?: unknown[] };
          key = createHash('sha256').update(JSON.stringify(messages?.slice(0, 2) ?? [])).digest('hex');
        } catch { /* not JSON: the server it reaches says so */ }
      }
      const server = serverFor({ key });
      if (!server) { outgoing.writeHead(502, { 'content-type': 'text/plain' }); outgoing.end(`no server for ${who}`); return; }
      const upstream = httpRequest(new URL(incoming.url ?? '/', server), { method: incoming.method, headers: { ...incoming.headers, host: new URL(server).host } }, (answer) => {
        outgoing.writeHead(answer.statusCode ?? 502, answer.headers);
        answer.pipe(outgoing);
      });
      // A server not up yet, or gone, is a 502, which the backend sends again after a while: to another, since this one
      // is taken to be down until it is next seen up.
      upstream.on('error', (error) => {
        if (healthy.delete(server)) console.log(`${who}: ${server} is down (${error.message})`);
        outgoing.writeHead(502, { 'content-type': 'text/plain' });
        outgoing.end(`${server} for ${who}: ${error.message}`);
      });
      upstream.end(body);
    });
  }).listen(port, '127.0.0.1');
}
