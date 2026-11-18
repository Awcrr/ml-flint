//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What people made of the rooms they were sent: `node scripts/report.ts results/*.json`. Reads the results files they
// sent back (each holds everything in their browser, so an attempt can be in several: each counts once) and prints, for
// each build (with the builds a person's play carried over between: see groupOf) and room, who solved it, on which
// variant, in how many tries, how many resets and undos came before the solve and whether it was a first try (solved
// with no reset or undo, no hint or solution watched, and no try before that acted on the room), how long it took them
// over all their tries until then and in how many actions, how far they walked, and in a room with a route
// (RoomFile.route) their SPL, the hints they asked for and whether they watched the solution (in any attempt they
// opened until the solve, started or not), how hard they rated it, and their notes.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, splOf, type RoomFile } from '../src/core/builder.ts';
import type { Attempt, Feedback } from '../src/play/record.ts';
import { isResults, seriesOf } from '../src/play/results.ts';

const root = resolve(import.meta.dirname, '..');

const files = process.argv.slice(2);
if (!files.length) { console.error('usage: node scripts/report.ts <results.json> ...'); process.exit(2); }

const attempts = new Map<string, Attempt>();
const feedback = new Map<string, Feedback & { tester: string }>();
const names = new Map<string, string>();
for (const f of files) {
  const r: unknown = JSON.parse(readFileSync(f, 'utf8'));
  if (!isResults(r)) { console.error(`${f}: not a results file`); process.exit(2); }
  names.set(r.tester.id, r.tester.name || r.tester.id);
  // A later copy of an attempt has played on further.
  for (const a of r.attempts) if ((attempts.get(a.id)?.events.length ?? -1) < a.events.length) attempts.set(a.id, a);
  for (const fb of r.feedback) {
    // Each variant of a room has its own notes and rating; files from before that have them all as the first's.
    const key = `${r.tester.id} ${seriesOf(fb)} ${fb.room} ${fb.room === null ? '' : fb.variant ?? 0}`;
    if ((feedback.get(key)?.edited ?? '') <= (fb.edited ?? '')) feedback.set(key, { ...fb, tester: r.tester.id });
  }
}

/** The camera's kept samples, each [step, x, z, yaw, pitch]: see Track in src/play/record.ts. */
function cameraPath({ camera }: { camera: Attempt['camera'] }): number[][] {
  const samples: number[][] = [];
  const sum = [0, 0, 0, 0, 0];
  for (let i = 0; i + 5 <= camera.deltas.length; i += 5) {
    for (let d = 0; d < 5; d++) sum[d] += camera.deltas[i + d];
    samples.push(sum.map((v, d) => v * camera.units[d]));
  }
  return samples;
}

/**
 * The steps of the resets in an attempt before the solve (all of them in one not solved): each the R held, or an agent's
 * `reset`, which the record keeps as an action on the room. The record keeps nothing on the room after the solve.
 */
function resetsIn({ attempt }: { attempt: Attempt }): number[] {
  const until = attempt.solved?.step ?? Infinity;
  return attempt.events.filter((event) => event.kind === 'act' && event.call?.act === 'reset' && event.step <= until).map((event) => event.step);
}

/**
 * The steps of the undos in an attempt before the solve that took something back (see Sim.undo): each a U pressed, or
 * an agent's `undo`, which the record keeps as an action on the room. One with nothing to take back is not kept.
 */
function undosIn({ attempt }: { attempt: Attempt }): number[] {
  const until = attempt.solved?.step ?? Infinity;
  return attempt.events.filter((event) => event.kind === 'act' && event.call?.act === 'undo' && event.step <= until)
    .map((event) => event.step);
}

/** What happened in an attempt before its solve, in the order it happened: all of it, in one not solved. */
function beforeSolveIn({ attempt }: { attempt: Attempt }): Attempt['events'] {
  const solvedAt = attempt.events.findIndex((event) => event.kind === 'solved');
  return solvedAt < 0 ? attempt.events : attempt.events.slice(0, solvedAt);
}

/**
 * Whether an attempt acted on the room: any action on it the record keeps (a click, take, put, push or pull, a carried
 * piece turned, a reset, and in a room with a body its walking, which can push what it walks into). One that only looked
 * and left changed nothing, so opening the room again starts it as that one found it.
 */
const actedIn = ({ attempt }: { attempt: Attempt }): boolean => attempt.events.some((event) => event.kind === 'act');

/**
 * How far the player walked over the floor in an attempt, metres, from what the record keeps: the camera's path, which
 * goes where the eye went (in a room with a body, the body's), within the 2 cm it is kept to, its length over the floor
 * up to the solve, leaving out any stretch across a reset or an undo (which put a body back where it stood) and, in a
 * room with a body, any while the walking the record keeps had it standing (carried along by what it stood on is no
 * walking). On an agent's run it comes within a centimetre of what the harness measured (run.json's walked).
 */
function walkedIn({ attempt }: { attempt: Attempt }): number {
  const until = attempt.solved?.step ?? Infinity;
  const acts = attempt.events.filter((event) => event.kind === 'act');
  const jumps = [...resetsIn({ attempt }), ...undosIn({ attempt })];
  const walks = acts.filter((event) => event.call?.act === 'walk' || event.call?.act === 'walkTo');
  const walkingAt = (step: number) => {
    if (!walks.length) return true;
    const last = walks.filter((event) => event.step <= step).at(-1)?.call;
    return last?.act === 'walkTo' || (last?.act === 'walk' && (last.velocity[0] !== 0 || last.velocity[1] !== 0));
  };
  const path = cameraPath({ camera: attempt.camera }).filter((sample) => sample[0] <= until);
  let walked = 0;
  for (let i = 1; i < path.length; i++) {
    const [fromStep, fromX, fromZ] = path[i - 1], [toStep, toX, toZ] = path[i];
    if (jumps.some((step) => step > fromStep && step <= toStep) || !walkingAt(fromStep)) continue;
    walked += Math.hypot(toX - fromX, toZ - fromZ);
  }
  return walked;
}

/**
 * The length of the room's shortest route in the attempt's variant, metres, where the room gives one: as the record
 * keeps it (Attempt.route), or, in one that does not keep it, as the room in this tree gives it.
 */
const routes = new Map<string, number | undefined>();
async function routeOf({ attempt }: { attempt: Attempt }): Promise<number | undefined> {
  if (attempt.route !== undefined) return attempt.route;
  const key = `${attempt.room} ${attempt.variant ?? 0}`;
  if (!routes.has(key)) {
    const path = join(root, 'src/rooms', `${attempt.room}.ts`);
    const file = existsSync(path) ? (await import(path)).default as RoomFile : undefined;
    routes.set(key, file?.route === undefined ? undefined : describe(file, attempt.variant ?? 0).route);
  }
  return routes.get(key);
}

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const indent = (text: string) => text.trim().split('\n').map((l) => `      ${l}`).join('\n');

// Only attempts the person started (clicked into the room) count as tries; help is looked for in every attempt opened.
const opened = [...attempts.values()].sort((a, b) => a.opened.localeCompare(b.opened));
const played = opened.filter((a) => a.events.some((e) => e.kind === 'start'));
// The builds a person's play carried over between are taken together, as the page took them (see seriesOf): those
// released under one label, a playtester's first page and each revised one after it, so that their tries at a room on
// a revised page count with those before it, and a room solved on the second after a try on the first is no first try.
// Builds tied by any label they share are reported as one group, so that people sent the same pages (under labels of
// their own) are counted together; any other build is a group of its own.
const groupOf = new Map<string, string>();
const groupAt = ({ commit }: { commit: string }): string => {
  let at = commit;
  while (groupOf.get(at) !== at) at = groupOf.get(at)!;
  return at;
};
for (const a of played) if (!groupOf.has(a.build.commit)) groupOf.set(a.build.commit, a.build.commit);
const firstBuildOf = new Map<string, string>();
for (const a of played) {
  if (!a.build.label) continue;
  const other = firstBuildOf.get(a.build.label);
  if (other === undefined) firstBuildOf.set(a.build.label, a.build.commit);
  else groupOf.set(groupAt({ commit: a.build.commit }), groupAt({ commit: other }));
}
const groups = [...new Set(played.map((a) => groupAt({ commit: a.build.commit })))];
for (const group of groups) {
  const here = played.filter((a) => groupAt({ commit: a.build.commit }) === group);
  const commits = [...new Set(here.map((a) => a.build.commit))];
  const releases = [...new Set(here.map((a) => a.build.release ?? 'not a release'))];
  const testers = [...new Set(here.map((a) => a.tester))];
  console.log(`\n${commits.map((commit) => commit.slice(0, 7)).join(', ')}${here.some((a) => a.build.dirty) ? ' (with uncommitted changes)' : ''}: ${releases.join(', ')}; played by ${testers.map((t) => names.get(t) ?? t).join(', ')}`);
  // A person's play under more than one label here (a developer trying several playtesters' pages) is told apart by it.
  const seriesBy = ({ tester }: { tester: string }) => [...new Set(here.filter((a) => a.tester === tester).map((a) => seriesOf(a.build)))];
  for (const room of [...new Set(here.map((a) => a.room))].sort()) {
    // Each person's tries at the room, on the builds of each series they played it on.
    const players = [...new Map(here.filter((a) => a.room === room).map((a) => [`${a.tester} ${seriesOf(a.build)}`, { t: a.tester, series: seriesOf(a.build), label: a.build.label }])).values()];
    const runs = await Promise.all(players.map(async ({ t, series, label }) => {
      const mine = here.filter((a) => a.tester === t && seriesOf(a.build) === series && a.room === room);
      const first = mine.findIndex((a) => a.solved);
      const until = first < 0 ? mine : mine.slice(0, first + 1);
      // How far they walked over their tries until the solve, as their time and actions are counted; and in a room
      // with a route, their SPL by the route of the variant they solved (or last tried).
      const walked = until.reduce((n, a) => n + walkedIn({ attempt: a }), 0);
      const route = until.length ? await routeOf({ attempt: until[until.length - 1] }) : undefined;
      // The hints they asked for and whether they watched the solution, before the solve, in every attempt at the room
      // they opened until then, started or not: the solution watched in an attempt never clicked into is still seen.
      const solving = first < 0 ? undefined : mine[first];
      const helpLookedIn = opened.filter((a) => seriesOf(a.build) === series && a.tester === t && a.room === room && (!solving || a.opened <= solving.opened));
      const beforeSolve = helpLookedIn.flatMap((attempt) => beforeSolveIn({ attempt }));
      const hints = beforeSolve.filter((event) => event.kind === 'hint').length;
      const watched = beforeSolve.some((event) => event.kind === 'solution');
      // The resets over their tries until the solve, and whether it was a first try: solved with no reset before the
      // solve and no help, and no try before it that acted on the room. A try that acted, left unsolved and opened
      // again, starts the room again as a reset does, so a solve after it is not a first try, though only the resets
      // are counted as resets (the tries are given apart); one that only looked and left changed nothing.
      const resets = until.reduce((n, a) => n + resetsIn({ attempt: a }).length, 0);
      // An undo takes a try back as a reset does, if only its last action: a solve after one is no first try either.
      const undos = until.reduce((n, a) => n + undosIn({ attempt: a }).length, 0);
      const actedBefore = mine.slice(0, Math.max(0, first)).some((attempt) => actedIn({ attempt }));
      return {
        t, name: `${names.get(t) ?? t}${label && seriesBy({ tester: t }).length > 1 ? ` (${label})` : ''}`, tries: until.length, solved: first >= 0, clock: until.reduce((n, a) => n + a.clock, 0), walked,
        resets, undos, firstTry: first >= 0 && !actedBefore && resets === 0 && undos === 0 && !hints && !watched,
        spl: route === undefined ? undefined : splOf({ solved: first >= 0, route, walked }),
        // Which of the room's variants those tries were on, in the order first played; a try recording none adds none.
        variants: [...new Set(until.map((a) => a.variant).filter((variant) => variant != null))],
        actions: until.reduce((n, a) => n + a.actions, 0), position: mine[0]?.position, hints, watched,
        // Their notes and rating on each variant of the room, in the variants' order.
        feedback: [...feedback.values()].filter((fb) => fb.tester === t && seriesOf(fb) === series && fb.room === room)
          .sort((a, b) => (a.variant ?? 0) - (b.variant ?? 0)),
      };
    })).then((all) => all.filter((r) => r.tries > 0));
    const solved = runs.filter((r) => r.solved);
    const helped = solved.filter((r) => r.hints || r.watched).length;
    const firstTries = solved.filter((r) => r.firstTry).length;
    const ratings = runs.flatMap((r) => r.feedback.map((fb) => fb.rating)).filter((x) => x != null);
    const scored = runs.filter((r) => r.spl !== undefined);
    console.log(`  ${room}: solved by ${solved.length} of ${runs.length}${helped ? ` (${helped} with hints or the solution)` : ''}`
      + (solved.length ? `, ${firstTries} at a first try` : '')
      + (solved.length ? `, median ${time(median(solved.map((r) => r.clock)))} and ${median(solved.map((r) => r.actions))} actions to solve` : '')
      + (scored.length ? `, SPL ${(scored.reduce((n, r) => n + r.spl!, 0) / scored.length).toFixed(2)} on average` : '')
      + (ratings.length ? `, rated ${ratings.join(', ')}` : ''));
    for (const r of runs) {
      // A variant is named where they told us about any but the first.
      const byVariant = r.feedback.some((fb) => (fb.variant ?? 0) > 0);
      const said = (fb: Feedback) => (byVariant ? `variant ${fb.variant ?? 0}: ` : '');
      const rated = r.feedback.filter((fb) => fb.rating).map((fb) => `${said(fb)}${fb.rating}`);
      const undoing = r.undos ? `, ${r.undos} ${r.undos === 1 ? 'undo' : 'undos'}` : '';
      const resetting = r.firstTry ? 'a first try (no reset, undo or help)'
        : `${r.resets || 'no'} ${r.resets === 1 ? 'reset' : 'resets'}${undoing}${r.solved ? ' before the solve' : ''}`;
      console.log(`    ${r.name}${r.position ? ` (#${r.position} in their order)` : ''}`
        + `${r.variants.length ? `, ${r.variants.length === 1 ? 'variant' : 'variants'} ${r.variants.join(', ')}` : ''}:`
        + ` ${r.solved ? 'solved' : 'not solved'} in ${r.tries} ${r.tries === 1 ? 'try' : 'tries'}, ${resetting},`
        + ` ${time(r.clock)}, ${r.actions} actions, walked ${r.walked.toFixed(1)} m${r.spl !== undefined ? ` (SPL ${r.spl.toFixed(2)})` : ''}`
        + `${r.hints ? `, ${r.hints} ${r.hints === 1 ? 'hint' : 'hints'}` : ''}${r.watched ? ', watched the solution' : ''}`
        + `${rated.length ? `, rated ${rated.join(', ')}` : ''}`);
      for (const fb of r.feedback) if (fb.notes.trim()) console.log(indent(`${said(fb)}${fb.notes}`));
    }
  }
  const seriesHere = new Set(here.map((a) => seriesOf(a.build)));
  for (const fb of feedback.values()) {
    if (seriesHere.has(seriesOf(fb)) && fb.room === null && fb.notes.trim()) console.log(`  ${names.get(fb.tester) ?? fb.tester}, on the whole:\n${indent(fb.notes)}`);
  }
}
