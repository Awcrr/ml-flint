//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the model saw in a run: `node harness/frames.ts runs/<run>`, then open the address it prints. It replays the
// run's actions in a headless browser on the build the run was played on, exactly as the harness played them, so the
// frames it draws are the frames the model saw; each is checked against the hash the run recorded. The page shows them
// beside the reply that chose each action. While the run is still playing, each new action is replayed as it is logged.
// To watch the run as a person's attempt is watched, in the game at the room's own rate: scripts/watch.ts runs/<run>.

import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { imageType, openRoom } from './room.ts';

// The transcript, which is the same for every model; only the parts the page shows.
type Shown = { text: string; frames: string[] };
type Entry =
  | { kind: 'setup'; system: string }
  | ({ kind: 'opening' } & Shown)
  | { kind: 'reply'; reasoning: string[]; text: string[]; actions: string[]; stop?: string; seconds: number }
  | { kind: 'results'; seen: Shown[]; said?: string };
type Line = { move: number; token: string; frames?: string[]; hashes?: string[]; rejected?: boolean };

const run = resolve(process.argv[2] ?? '');
const named = relative(process.cwd(), run).startsWith('..') ? run : relative(process.cwd(), run);
if (!existsSync(join(run, 'run.json'))) { console.error('usage: node harness/frames.ts runs/<run>'); process.exit(2); }
const read = (f: string) => (existsSync(join(run, f)) ? readFileSync(join(run, f), 'utf8') : undefined);
const record = () => JSON.parse(read('run.json')!);
const lines = (): Line[] => (read('steps.jsonl') ?? '').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const hash = (image: Buffer) => createHash('sha256').update(image).digest('hex').slice(0, 16);

/** The run as the page shows it: every frame in order, the actions that drew them, and the replies that chose them. */
function data() {
  const transcript: Entry[] = JSON.parse(read('transcript.json') ?? '[]');
  const replies: { move: number; seconds?: number; stop?: string; note?: boolean; thinking: string[]; text: string[]; tokens: string[]; seen: string[] }[] = [];
  let opening: string | undefined, system: string | undefined, asked = false;
  for (const e of transcript) {
    if (e.kind === 'setup') system = e.system;
    else if (e.kind === 'opening') opening = e.text;
    // A reply to what the harness said after the play was over (a memo ask) is a note, not a move.
    else if (e.kind === 'reply') replies.push({ move: replies.length + 1, seconds: e.seconds, stop: e.stop, note: asked || undefined, thinking: e.reasoning, text: e.text, tokens: e.actions, seen: [] });
    // After a reply, what the model was shown for each action it asked for, in order.
    else if (replies.length) { replies[replies.length - 1].seen = e.seen.map((s) => s.text); asked ||= e.said !== undefined; }
  }
  const frames: { file: string; step: number; kind: 'start' | 'moving' | 'rest' }[] = [{ file: record().start?.frame ?? 'frames/00000.png', step: -1, kind: 'start' }];
  const within = new Map<number, number>();
  const steps = lines().map((l, i) => {
    const j = within.get(l.move) ?? 0;
    within.set(l.move, j + 1);
    const mine = (l.frames ?? []).map((file, k, all) => frames.push({ file, step: i, kind: k < all.length - 1 ? 'moving' : 'rest' }) - 1);
    return { ...l, frames: mine, seen: replies[l.move - 1]?.seen[j] };
  });
  let ready = 0;
  while (ready < frames.length && drawn.has(frames[ready].file)) ready++;
  return { record: record(), opening, system, frames, steps, replies, ready, check: { checked, differ, replaying } };
}

// The frames are drawn again by replaying the run's actions on its build, each checked against the hash it recorded.
const drawn = new Map<string, Buffer>();
const differ: { file: string; recorded: string; replayed: string }[] = [];
let checked = 0, replaying = false;
const r = record();
// Beside the run, or, for a run a suite set aside (set-aside/ in the model's folder) or a play of a memento run
// (memento.ts), beside the folder it is in, or that one's, for a play a memento run set aside.
const build = [dirname(run), dirname(dirname(run)), dirname(dirname(dirname(run)))].map((dir) => join(dir, 'builds', r.build)).find((dir) => existsSync(join(dir, 'index.html')))
  ?? join(dirname(run), 'builds', r.build);
if (!existsSync(join(build, 'index.html'))) {
  console.error(`no copy of build ${r.build}, which ${named} was played on, in ${join(dirname(run), 'builds')}.`
    + `\nCheck out commit ${r.commit ?? '(not recorded)'}, run npm run build, and play.ts keeps a copy beside the runs when it next plays.`);
  process.exit(1);
}
replaying = true;
const room = await openRoom({ build, id: r.room, withNotes: r.notes, variant: r.variant ?? 0 });
const check = (file: string, image: Buffer, recorded?: string) => {
  drawn.set(file, image);
  if (!recorded) return;
  checked++;
  if (hash(image) !== recorded) differ.push({ file, recorded, replayed: hash(image) });
};
check(r.start?.frame ?? 'frames/00000.png', await room.observe(), r.start?.hash);
// Play each logged action in turn, then wait for more while the run is still playing.
let done = 0;
const catchUp = async () => {
  const all = lines();
  for (; done < all.length; done++) {
    const l = all[done];
    if (l.rejected) continue;
    const { moving } = await room.act(l.token);
    const images = [...moving, await room.observe()];
    if (images.length !== (l.frames ?? []).length) differ.push({ file: `step ${done + 1}`, recorded: `${l.frames?.length} frames`, replayed: `${images.length} frames` });
    images.forEach((image, k) => check(l.frames?.[k] ?? `frames/extra-${done}-${k}`, image, l.hashes?.[k]));
  }
};
void (async () => {
  for (;;) {
    await catchUp();
    if (record().status !== 'running') break;
    await new Promise((wake) => setTimeout(wake, 1000));
  }
  await catchUp();
  replaying = false;
  await room.close();
  console.log(differ.length ? `replay: ${differ.length} frames differ from what the model saw` : `replay: all ${checked} frames match what the model saw`);
})();

const page = readFileSync(join(import.meta.dirname, 'viewer.html'));
const server = createServer((req, res) => {
  const path = decodeURIComponent((req.url ?? '/').split('?')[0]);
  if (path === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(page); return; }
  if (path === '/data') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(data())); return; }
  const image = drawn.get(path.slice(1));
  if (image) { res.writeHead(200, { 'content-type': imageType(image), 'cache-control': 'max-age=3600' }); res.end(image); return; }
  res.writeHead(404); res.end('not drawn yet');
});
server.listen(Number(process.env.PORT ?? 0), '127.0.0.1', () => {
  const { port } = server.address() as { port: number };
  console.log(`watch ${named}: http://127.0.0.1:${port}/`);
});
