//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pages to send, made from an eval's runs: `node harness/share.ts runs/<model>/<effort>/<date>-<commit>` writes
// all-rooms.html in the folder, which lists every room's run and plays each in the game, opened from disk, with what
// the model thought under the view (the watch page, src/play/watch.ts); with --each, also html/<room>.html, a page a
// run (a memento run's plays in one page). Each page is a build the runs were played on, carrying their results, as
// scripts/watch.ts --html makes one of a person's; with --build <dir>, that build instead (dist/, say, for this watch
// page), and the page says whether each run still plays as it went. A folder holding more than one model gets a page
// for each. A memento run's plays (memento.ts) are each a run, shown
// as one row under their room, in order as columns with the notes between, and the page's heading says what the runs
// were (their note limit, or none), so pages of runs at several limits are told apart. Each attempt carries its run's
// record (AgentRun in src/play/record.ts), for the overview the page opens on (src/play/overview.ts), and the page
// carries the rooms' pictures, as a release's does, so the overview's cards show them however the page is sent.

import { parseArgs } from 'node:util';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { listOrder, type RoomFile } from '../src/core/builder.ts';
import type { AgentRun } from '../src/play/record.ts';
import { clearingOf } from './clearing.ts';
import type { Results } from '../src/play/results.ts';

const { values: options, positionals } = parseArgs({ allowPositionals: true, options: { each: { type: 'boolean' }, build: { type: 'string' } } });
if (!positionals.length) { console.error('usage: node harness/share.ts <eval folder>... [--each] [--build <dir>]'); process.exit(2); }
if (options.build && !existsSync(join(options.build, 'index.html'))) { console.error(`no build at ${options.build}: run npm run build`); process.exit(2); }

const root = resolve(import.meta.dirname, '..');
/** Something a page carries for itself to read, as JSON in a script element: nothing in it may end the element. */
const carried = (id: string, value: unknown) => `<script type="application/json" id="${id}">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;
/** The rooms' pictures the room list shows (src/rooms/pictures, see src/play/pictures.ts), as data URLs, of those that
 * have one. */
const picturesOf = (roomIds: string[]) => Object.fromEntries(roomIds.flatMap((roomId) => {
  const file = join(root, 'src/rooms/pictures', `${roomId}.jpg`);
  return existsSync(file) ? [[roomId, `data:image/jpeg;base64,${readFileSync(file).toString('base64')}`]] : [];
}));
/** A build's page carrying results and their rooms' pictures, which opens from disk on them. */
const page = (build: string, results: Results) => readFileSync(join(build, 'index.html'), 'utf8')
  .replace('</body>', () => `${carried('results', results)}\n${carried('pictures', picturesOf([...new Set(results.attempts.map((attempt) => attempt.room))]))}\n</body>`);

/** A run's record, the parts of it the page's overview reads. */
interface RunRecord {
  room: string; player: string; effort?: string; build: string; memento?: { of: number; limit: number };
  status: string; modelSeconds: number; costUsd: number; resets?: number; undos?: number; firstTry?: boolean; moves: number; commit: string;
  solutionActions: number; route?: number; walked?: number; spl?: number; limits: AgentRun['limits']; seconds: number;
  usage: { waitedSeconds?: number; emptyReplies?: number; nudges?: number };
}
/** A run as its attempt carries it for the overview, with when its frames were cleared, from its transcript: a run
 * whose record does not count resets, undos, first tries, empty replies or waiting says none of them. */
const agentOf = ({ run, dir }: { run: RunRecord; dir: string }): AgentRun => ({
  status: run.status, modelSeconds: run.modelSeconds, costUsd: run.costUsd, resets: run.resets ?? 0, undos: run.undos ?? 0,
  firstTry: run.firstTry ?? null, commit: run.commit, replies: run.moves, solutionActions: run.solutionActions,
  walked: run.route === undefined ? undefined : run.walked, spl: run.spl, limits: run.limits,
  wallSeconds: run.seconds, waitedSeconds: run.usage.waitedSeconds ?? 0, emptyReplies: run.usage.emptyReplies ?? 0, nudges: run.usage.nudges ?? 0,
  clearing: existsSync(join(dir, 'transcript.json')) ? clearingOf({ transcript: JSON.parse(readFileSync(join(dir, 'transcript.json'), 'utf8')) }) : undefined,
});

/** A run, by its folder's name, and the page of its own it goes in with --each: its own, or its memento run's. */
interface Played { name: string; page: string; results: Results; run: RunRecord }

/** The results of memento runs, said to be what they are: the note limit in the tester's name, which the page's heading
 * gives. Other results as they are. */
function described(results: Results, runs: Played[]): Results {
  const memento = runs[0].run.memento;
  if (!memento) return results;
  const kept = memento.limit ? `${memento.limit}-character notes` : 'no notes';
  return {
    ...results,
    // The page says "<name>'s results", so the limit goes inside the name's brackets.
    tester: { ...results.tester, name: `${runs[0].run.player} (${runs[0].run.effort ?? 'high'}; memento, ${kept})` },
  };
}
const rooms = new Map<string, RoomFile>();
for (const folder of positionals.map((dir) => resolve(dir))) {
  // The folder's runs, not those set aside, each with the results file the page plays; a memento run's, each play.
  const played: Played[] = readdirSync(folder)
    .filter((name) => !/\.(failed|superseded)-\d+$/.test(name))
    .flatMap((name) => (existsSync(join(folder, name, 'chain.json'))
      ? readdirSync(join(folder, name)).filter((play) => /^episode-\d+$/.test(play)).sort().map((play) => ({ name: `${name}-${play}`, page: name, dir: join(folder, name, play) }))
      : [{ name, page: name, dir: join(folder, name) }]))
    .filter(({ dir }) => existsSync(join(dir, 'results.json')))
    .map(({ name, page, dir }) => {
      const run: RunRecord = JSON.parse(readFileSync(join(dir, 'run.json'), 'utf8'));
      const results: Results = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'));
      const agent = agentOf({ run, dir });
      return { name, page, run, results: { ...results, attempts: results.attempts.map((attempt) => ({ ...attempt, agent })) } };
    });
  if (!played.length) { console.error(`${folder}: no runs with results`); continue; }
  for (const { run } of played) if (!rooms.has(run.room)) rooms.set(run.room, (await import(`../src/rooms/${run.room}.ts`)).default);
  // In the room list's order: by family, then title.
  played.sort((a, b) => listOrder(rooms.get(a.run.room)!, rooms.get(b.run.room)!));
  const build = (digest: string) => (options.build ? resolve(options.build) : join(folder, 'builds', digest));

  const models = [...new Set(played.map(({ run }) => `${run.player}-${run.effort ?? 'high'}`))];
  for (const model of models) {
    const mine = played.filter(({ run }) => `${run.player}-${run.effort ?? 'high'}` === model);
    // On the build most of them were played on: the watch page checks each run against its record, so it says if one
    // played on another build no longer plays as it went.
    const counts = new Map<string, number>();
    for (const { run } of mine) counts.set(run.build, (counts.get(run.build) ?? 0) + 1);
    const most = [...counts].sort((a, b) => b[1] - a[1])[0][0];
    const all = described({ ...mine[0].results, exported: new Date().toISOString(), attempts: mine.flatMap(({ results }) => results.attempts), feedback: [] }, mine);
    const file = join(folder, models.length > 1 ? `all-rooms-${model}.html` : 'all-rooms.html');
    writeFileSync(file, page(build(most), all));
    console.log(`${file}: ${mine.length} runs, ${(statSync(file).size / 1e6).toFixed(1)} MB${counts.size > 1 ? ` (on build ${most}; ${mine.length - counts.get(most)!} played on others)` : ''}`);
  }
  if (options.each) {
    mkdirSync(join(folder, 'html'), { recursive: true });
    // A page a run, or a memento run's plays together, so the page steps from one play to the next.
    const pages = new Map<string, Played[]>();
    for (const one of played) pages.set(one.page, [...(pages.get(one.page) ?? []), one]);
    for (const [name, these] of pages) {
      const results = these.length === 1 ? these[0].results
        : described({ ...these[0].results, exported: new Date().toISOString(), attempts: these.flatMap(({ results }) => results.attempts), feedback: [] }, these);
      writeFileSync(join(folder, 'html', `${name}.html`), page(build(these[0].run.build), results));
    }
    console.log(`${join(folder, 'html')}: ${pages.size} pages`);
  }
}
