//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gemini as a backend, through its generateContent where the site's gateway says (site.ts): the conversation rendered
// as one request, and the response read back as one Reply. It plays the game Claude plays, told and shown the same
// (brief.ts) through the same act tool, so the two can be compared.
//
// Each request is rendered from the whole conversation: each model turn is sent back exactly as it came, with the
// thought signatures Gemini 3 needs to go on after a function call, and each action's frames go inside its function
// response, which is where Gemini 3 takes them. Gemini's server clears nothing, so old frames are cleared here, when
// Claude's server would clear them (CLEARING in players.ts): in batches, and for good, so the cached conversation is
// rewritten only at each clear. With --old-frames keep, none are.

import { ACT } from './brief.ts';
import { imageType } from './room.ts';
import type { Effort } from './models.ts';
import { CLEARING, budgetBack, waitForBudget, type Backend, type Frame, type OldFrames, type Reply } from './players.ts';
import { post } from './post.ts';
import { site } from './site.ts';

/** The parts of Gemini's response the backend reads; the rest is kept in raw as it came. */
type Part = { text?: string; thought?: boolean; functionCall?: { name: string; id?: string; args?: { token?: unknown } } };
type Response = {
  candidates?: { content?: { role: string; parts?: Part[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: {
    promptTokenCount?: number;
    cachedContentTokenCount?: number;
    candidatesTokenCount?: number;
    thoughtsTokenCount?: number;
    promptTokensDetails?: { modality: string; tokenCount?: number }[];
  };
};

// The action is free text, as for Claude; the harness checks it.
const TOOL = {
  functionDeclarations: [{
    name: ACT.name,
    description: ACT.description,
    parameters: { type: 'OBJECT', properties: { token: { type: 'STRING' } }, required: ['token'] },
  }],
};

// A reply refused: its answer stopped for safety, blocked words or recitation (or its prompt was blocked outright).
const REFUSED = ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'RECITATION'];
// Too many requests, busy, or failing: tried again as Claude's backend does, after 4 s, doubling, at most a minute, up
// to fifteen times, about ten minutes, longer than a quota's window. Not a spent budget, though, where the gateway
// tells one (Gateway.spent in site.ts), which is waited out apart, until its reset, without counting a try (players.ts,
// waitForBudget). A request whose connection broke, or that had no
// answer at all in WAIT (post.ts), is sent again so too, as Claude's backend sends one whose connection failed, rather
// than ending a long run. A reply Gemini made before the break is charged, but its usage never arrives, so the spend
// misses it, and its seconds count as waiting.
const RETRY = [429, 500, 502, 503, 504, 529];
const TRIES = 15;
// What an action's result says once it has been cleared.
const CLEARED = 'Cleared to save space.';
// A prompt blocked outright, naming no category, is sent again, up to so many times, before the reply is taken as
// refused: Gemini 4 Argon's long conversations were blocked so (about 4 in 1,000 requests past 100k tokens, in rooms of
// every kind, and never Gemini 3.8 Flash's), and the same request, rebuilt from a run blocked at it, went through twice
// in three sends, so the block is chance, not the prompt. Every try is charged; its time is not the model's.
const BLOCKED_TRIES = 3;

// A reply that thinks long can keep its answer waiting for minutes (post.ts), but through the gateway none comes after
// about ten: a request unanswered by then stays unanswered, so ten minutes sends it again soon.
const WAIT = 10 * 60_000;

/** Where Gemini's backend had got to after a reply (Reply.state): how many action results, from the first, it had
 * cleared, and of the last request, its prompt's tokens and about how many of them each frame took. */
export interface GeminiState { cleared: number; last: { prompt: number; perFrame: number } }

export function geminiBackend({ model, effort, oldFrames, system, state }: {
  model: string; effort: Effort; oldFrames: OldFrames; system: string; state?: GeminiState;
}): Backend {
  // Where the requests go and who is asking, from the site's gateway: asked now, so that a backend that cannot sign
  // in stops the run before it starts, and again once if a request is refused.
  let endpoint = site.gateway.gemini({ model });
  const request = {
    systemInstruction: { parts: [{ text: system }] },
    tools: [TOOL],
    toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
    generationConfig: { maxOutputTokens: 65_536, thinkingConfig: { includeThoughts: true, thinkingLevel: effort } },
  };
  const image = (f: Frame) => ({ inlineData: { mimeType: imageType(f.image), data: f.image.toString('base64') } });
  const calls = (reply: Reply) => ((reply.raw as Response).candidates?.[0]?.content?.parts ?? []).flatMap((p) => (p.functionCall ? [p.functionCall] : []));
  // How many action results, from the first, are cleared; and of the last request, its prompt's tokens and about how
  // many of them each frame took, which say when clearing is due and what it would save. A conversation going on from
  // another starts where that one had got to.
  let cleared = state?.cleared ?? 0;
  let last = { ...(state?.last ?? { prompt: 0, perFrame: 0 }) };
  const stateNow = (): GeminiState => ({ cleared, last: { ...last } });

  // One request: tried again while the API is busy or failing, and once signed in afresh if the last was refused.
  // The time spent on refused requests and waiting to send them again is not the model's (Reply.waited).
  let waited = 0;
  async function send(body: string): Promise<Response> {
    let renewed = false, refusedSince: number | undefined;
    waited = 0;
    for (let attempt = 1; ; attempt++) {
      const headers = { ...endpoint.headers, 'content-type': 'application/json', 'user-agent': 'flint-harness' };
      const sent = Date.now();
      let res: { status: number; text: string };
      try {
        res = await post({ url: endpoint.url, headers, body, certificate: endpoint.certificate, waitMs: WAIT, who: 'Gemini' });
      } catch (e) {
        if (attempt >= TRIES) throw e;
        await new Promise((wake) => setTimeout(wake, 1000 * Math.min(60, 4 * 2 ** (attempt - 1))));
        waited += (Date.now() - sent) / 1000;
        continue;
      }
      if (res.status === 200) {
        if (refusedSince !== undefined) budgetBack();
        return JSON.parse(res.text);
      }
      if (site.gateway.spent?.({ message: res.text })) {
        refusedSince ??= Date.now();
        await waitForBudget({ message: `Gemini answered HTTP ${res.status}: ${res.text}`, resetsUtc: site.gateway.budgetResetsUtc, refusedSince });
        waited += (Date.now() - sent) / 1000;
        attempt--;
        continue;
      }
      if (res.status === 401 && !renewed) { renewed = true; endpoint = site.gateway.gemini({ model }); attempt--; continue; }
      if (RETRY.includes(res.status) && !site.gateway.spent?.({ message: res.text }) && attempt < TRIES) {
        await new Promise((wake) => setTimeout(wake, 1000 * Math.min(60, 4 * 2 ** (attempt - 1))));
        waited += (Date.now() - sent) / 1000;
        continue;
      }
      throw new Error(`Gemini answered HTTP ${res.status}: ${res.text.slice(0, 2000)}`);
    }
  }

  return {
    request,
    system,
    fork: () => geminiBackend({ model, effort, oldFrames, system, state: stateNow() }),
    async reply(log) {
      // Once a prompt has passed the trigger, clear every result but the last few, if that saves enough to be worth
      // rewriting the cache for; what it saves is reckoned from the frames, which are nearly all of it.
      const results = log.turns.flatMap(({ reply, results }) => calls(reply).map((_, i) => results[i]));
      let clearing: Reply['cleared'];
      if (oldFrames === 'clear' && last.prompt > CLEARING.trigger) {
        const upTo = Math.max(cleared, results.length - CLEARING.keep);
        const tokens = Math.round(results.slice(cleared, upTo).reduce((n, s) => n + (s?.frames.length ?? 0), 0) * last.perFrame);
        if (tokens >= CLEARING.atLeast) {
          clearing = { results: upTo - cleared, tokens };
          cleared = upTo;
        }
      }

      // The opening; then each model turn exactly as it came, and one function response per call, in order, with the
      // action's text and its frames (moving, then at rest). A call the harness never played says so, and a cleared
      // result keeps its place but says only that it was cleared.
      // What the harness said after a turn's results (a memo ask), then a nudge (players.ts), follow what they were
      // said after: a text part after the opening's, and after a turn's function responses a user turn of their own,
      // since a text part after them in the same turn is refused ("Requests ending with a model turn are not
      // supported"). A turn with no calls (a memo) has no function responses.
      const nudged = (...said: (string | undefined)[]) => said.filter((text): text is string => Boolean(text)).map((text) => ({ text }));
      const contents: unknown[] = [{ role: 'user', parts: [{ text: log.opening.text }, ...log.opening.frames.map(image), ...nudged(log.openingNudge)] }];
      let n = 0, frames = log.opening.frames.length;
      for (const { reply, results, said, nudge } of log.turns) {
        contents.push((reply.raw as Response).candidates![0].content);
        if (calls(reply).length) contents.push({
          role: 'user',
          parts: calls(reply).map(({ name, id }, i) => {
            const seen = results[i];
            if (n++ < cleared) return { functionResponse: { name, id, response: { output: CLEARED } } };
            if (!seen) return { functionResponse: { name, id, response: { error: 'Not played.' } } };
            if (!seen.frames.length) return { functionResponse: { name, id, response: { error: seen.text } } };
            frames += seen.frames.length;
            return { functionResponse: { name, id, response: { output: seen.text }, parts: seen.frames.map(image) } };
          }),
        });
        if (said || nudge) contents.push({ role: 'user', parts: nudged(said, nudge) });
      }

      const body = JSON.stringify({ ...request, contents });
      const askedAt = Date.now();
      let response = await send(body);
      // A prompt blocked outright is sent again (BLOCKED_TRIES): its tokens charged, and the seconds up to the last
      // block not the model's.
      let blocked = 0, blockedSeconds = 0;
      const blockedTokens = { prompt: 0, cacheRead: 0 };
      while (!response.candidates?.[0] && response.promptFeedback?.blockReason && blocked < BLOCKED_TRIES) {
        blocked++;
        blockedTokens.prompt += response.usageMetadata?.promptTokenCount ?? 0;
        blockedTokens.cacheRead += response.usageMetadata?.cachedContentTokenCount ?? 0;
        blockedSeconds = (Date.now() - askedAt) / 1000;
        response = await send(body);
      }
      const u = response.usageMetadata ?? {};
      const prompt = u.promptTokenCount ?? 0, cacheRead = u.cachedContentTokenCount ?? 0;
      // A frame's tokens, from the image tokens the prompt counted, or, if it gives none, as if it were all frames.
      const images = u.promptTokensDetails?.find((d) => d.modality === 'IMAGE')?.tokenCount;
      last = { prompt, perFrame: (images ?? prompt) / frames };
      const candidate = response.candidates?.[0];
      const parts = candidate?.content?.parts ?? [];
      const finish = candidate?.finishReason ?? '';
      return {
        reasoning: parts.flatMap((p) => (p.thought && p.text ? [p.text] : [])),
        text: parts.flatMap((p) => (!p.thought && p.text ? [p.text] : [])),
        actions: parts.flatMap((p) => (p.functionCall ? [String(p.functionCall.args?.token)] : [])),
        stop: REFUSED.includes(finish) || (!candidate && response.promptFeedback?.blockReason) ? 'refused' : finish === 'MAX_TOKENS' ? 'cut-off' : undefined,
        usage: {
          input: prompt - cacheRead + blockedTokens.prompt - blockedTokens.cacheRead,
          output: (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0),
          cacheWrite: 0,
          cacheRead: cacheRead + blockedTokens.cacheRead,
        },
        cleared: clearing,
        state: stateNow(),
        waited: waited + blockedSeconds || undefined,
        blocked: blocked || undefined,
        // Kept whole for the record (its finish reason and usage); its content is sent back as the model turn.
        raw: response,
      };
    },
  };
}
