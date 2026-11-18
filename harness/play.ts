//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Play one room with one player and keep the record: `node harness/play.ts <room-id> --model claude-opus-5-5`,
// `--script "turn_left 30, forward, left_click"` to drive it without a model, or `--replay <run>` to play a recorded
// run's actions again and check the room does the same. With `--episode 2/3` it is one play of a memento run
// (memento.ts), given the note the play before it left (`--memo`) and asked for one at its end; with `--tutorial 2/11`
// one room of the tutorial (tutorial.ts), given and asked for a note the same way, the last room too; and with
// `--primer <warm-up>` a puzzle room played after the tutorial, given the note it left. The room's goal is hidden, as
// the page hides it from a person, and the player told to work out from the room what it wants, unless the room keeps
// its goal. With `--quiz blind|pre|look|post` it asks the room's quiz (quiz.ts): before any play without the first
// view, with it, after looking round touching nothing, or at the end of the play, a question at a time unless
// `--together`. See harness/README.md.

import { parseArgs } from 'node:util';
import { appendFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { isCommand, parseToken, type Base } from '../src/play/agent.ts';
import type { Attempt, Memento } from '../src/play/record.ts';
import { results } from '../src/play/results.ts';
import { TUTORIAL_ORDER, describe, hidesGoal, solutionOf, splOf, variantCount, type RoomFile } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { replay } from '../src/core/replay.ts';
import { imageType, openRoom, type Room } from './room.ts';
import { brief, memoAsk, memoAsText, memoTooLong, NOT_SOLVED, status, system, tutorialAsk, type Episode, type Primer, type Tutorial } from './brief.ts';
import { modelPlayer, scriptedPlayer, together, type Backend, type OldFrames, type Player, type Seen } from './players.ts';
import { LOOK_ASK, WHENS, alone, askForAnswers, loadQuiz, marked, orderOf, quizAgain, quizAsk, quizDigest, type Answered, type Given, type When } from './quiz.ts';
import { MODELS, ratesOf, type Effort, type Model, type Weights } from './models.ts';
import { claudeBackend } from './claude.ts';
import { geminiBackend } from './gemini.ts';
import { openaiBackend } from './openai.ts';
import { store } from './store.ts';
import { playedChanged } from './tree.ts';

const root = resolve(import.meta.dirname, '..');
const { values: opt, positionals: [given] } = parseArgs({
  allowPositionals: true,
  options: {
    model: { type: 'string' },
    effort: { type: 'string', default: 'high' },
    script: { type: 'string' },
    replay: { type: 'string' },
    out: { type: 'string' },
    build: { type: 'string', default: join(root, 'dist') },
    budget: { type: 'string' },
    'walk-budget': { type: 'string' },
    'cost-limit': { type: 'string' },
    timeout: { type: 'string' },
    'old-frames': { type: 'string' },
    notes: { type: 'boolean' },
    variant: { type: 'string' },
    builds: { type: 'string' },
    episode: { type: 'string' },
    memo: { type: 'string' },
    'memo-limit': { type: 'string', default: '1000' },
    tutorial: { type: 'string' },
    primer: { type: 'string' },
    quiz: { type: 'string' },
    together: { type: 'boolean' },
    // A question at a time, as the quiz is asked unless --together: said by suites from before it was the default.
    each: { type: 'boolean' },
    'look-limit': { type: 'string', default: '60' },
  },
});
function fail(why: string): never { console.error(why); process.exit(2); }
if ([opt.model, opt.script, opt.replay].filter(Boolean).length !== 1) fail('give one of --model, --script or --replay');

// A replay plays the actions a recorded run played, in its room, and is checked against it step by step.
type Step = {
  step: number; token: string; ok: boolean; reason?: string; commands: number; actions: number; solved: boolean; frames: string[]; hashes?: string[];
  rejected?: boolean; walked?: number;
};
const replayOf = opt.replay ? resolve(opt.replay) : undefined;
const original = replayOf ? JSON.parse(readFileSync(join(replayOf, 'run.json'), 'utf8')) : undefined;
const originalSteps: Step[] = replayOf
  ? readFileSync(join(replayOf, 'steps.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x: Step) => !x.rejected)
  : [];
const id = given ?? original?.room;
if (original && id !== original.room) fail(`${replayOf} played ${original.room}, not ${id}`);
if (!id || !existsSync(join(root, 'src/rooms', `${id}.ts`))) fail(`usage: node harness/play.ts <room-id> (--model <id> | --script "<tokens>" | --replay <run>) [--variant <n>] [--notes] [--out <dir>]\nno room ${id ?? ''}`);
// The room's notes are a hint, given only when asked for; a replay gives them as its run did. The goal is hidden,
// unless the room keeps its goal (hidesGoal).
const notes = Boolean(opt.notes ?? original?.notes);
const build = resolve(opt.build!);
if (!existsSync(join(build, 'index.html'))) fail(`no build at ${build}: run npm run build`);
// A puzzle room is played by default as a person plays it, with no budget of actions or of walking, and ends at eight
// hours of the model's time or $500. A tutorial room, won in seconds, has tighter limits: ten times its solution's
// actions, five times its route, 900 seconds and $20.
const tutorialRoom = TUTORIAL_ORDER.includes(id);
const costLimit = Number(opt['cost-limit'] ?? (tutorialRoom ? 20 : 500)), timeout = Number(opt.timeout ?? (tutorialRoom ? 900 : 28800));
if (!(costLimit > 0) || !(timeout > 0)) fail('--cost-limit and --timeout must be positive');
if (opt['old-frames'] && !['clear', 'keep'].includes(opt['old-frames'])) fail('--old-frames is clear or keep');

// A play of a memento run (memento.ts): which of how many, the note the play before left, and the longest note it may
// leave itself; a replay is told what its run was told.
const [play, of] = (opt.episode ?? '').split('/').map(Number);
const memoLimit = Number(opt['memo-limit']);
const episode: Episode | undefined = original?.memento
  ? { play: original.memento.play, of: original.memento.of, memo: original.memento.given, limit: original.memento.limit }
  : opt.episode !== undefined ? { play, of, memo: opt.memo, limit: memoLimit } : undefined;
if (opt.episode !== undefined && !(Number.isInteger(play) && Number.isInteger(of) && play >= 1 && play <= of)) fail('--episode is <play>/<of>, as 2/3');
if (!(Number.isInteger(memoLimit) && memoLimit >= 0)) fail('--memo-limit is a number of characters, or 0 for no note');
if (opt.memo !== undefined && memoLimit === 0) fail('--memo-limit 0 is a run without notes: give no --memo');
// A room of the tutorial (tutorial.ts): which of how many, and the note the room before left; it always keeps
// notes, since the last one is what the puzzle rooms are given. A replay is told what its run was told.
const [tutorialPlay, tutorialOf] = (opt.tutorial ?? '').split('/').map(Number);
const tutorial: Tutorial | undefined = original?.tutorial
  ? { play: original.tutorial.play, of: original.tutorial.of, memo: original.tutorial.given, limit: original.tutorial.limit }
  : opt.tutorial !== undefined ? { play: tutorialPlay, of: tutorialOf, memo: opt.memo, limit: memoLimit } : undefined;
if (opt.tutorial !== undefined && opt.episode !== undefined) fail('give --episode (a memento run) or --tutorial (the tutorial), not both');
if (opt.tutorial !== undefined && !(Number.isInteger(tutorialPlay) && Number.isInteger(tutorialOf) && tutorialPlay >= 1 && tutorialPlay <= tutorialOf)) {
  fail('--tutorial is <room>/<of>, as 2/11');
}
if (opt.tutorial !== undefined && memoLimit === 0) fail('--memo-limit 0 keeps no notes, and the tutorial is for the note it leaves');
if (opt.memo !== undefined && !(play > 1) && !(tutorialPlay > 1)) fail('--memo is for a play after the first: give --episode or --tutorial');
// A puzzle room played after the tutorial: the note its last room left, from the warm-up's record
// (tutorial.json, written by tutorial.ts, or the folder holding it), finished. A replay is given what its run was.
const primerOf = ({ path }: { path: string }): { from: string; player: string; effort?: string } & Primer => {
  const file = existsSync(join(path, 'tutorial.json')) ? join(path, 'tutorial.json') : path;
  if (!existsSync(file)) fail(`--primer: no tutorial.json at ${path}`);
  const warmUp = JSON.parse(readFileSync(file, 'utf8')) as { status: string; player: string; effort?: string; rooms: string[]; note?: string };
  if (warmUp.status !== 'finished' || warmUp.note === undefined) fail(`--primer: the tutorial in ${file} is not finished (${warmUp.status})`);
  return { from: resolve(file), player: warmUp.player, effort: warmUp.effort, rooms: warmUp.rooms.length, note: warmUp.note };
};
const primer = original?.primer ?? (opt.primer !== undefined ? primerOf({ path: resolve(opt.primer) }) : undefined);
if (primer && (episode || tutorial)) fail('--primer is for a puzzle room, not a memento play or a tutorial room');
if (primer && opt.model && primer.player !== opt.model) console.warn(`warning: the primer's note is ${primer.player}'s, given to ${opt.model}`);
// A play that is not the last of a memento run, and every tutorial room, asks its player for a note at its end, if the
// player is a model and notes are kept.
const asksMemo = opt.model !== undefined && ((episode !== undefined && episode.limit > 0 && episode.play < episode.of) || tutorial !== undefined);

// A quiz run (quiz.ts) asks the room's quiz before any play (blind, without the first view; pre, with it), after
// looking round touching nothing (look), or at the end of a play (post). Not in a memento run, the tutorial or a play
// after it, whose plays must differ only in their notes, and not in a replay, which asks nothing.
const quizWhen = opt.quiz as When | undefined;
if (quizWhen !== undefined && !WHENS.includes(quizWhen)) fail(`--quiz is one of ${WHENS.join(', ')}`);
if (quizWhen && (episode || tutorial || primer)) fail('--quiz is not for a memento play, a tutorial room or a play after the tutorial');
if (quizWhen && opt.replay) fail('--quiz is not for a replay: a replay asks nothing');
// The quiz is asked a question at a time, so that no question is read beside another: before play each in a
// conversation of its own, after looking or a play each from that conversation; --together asks them all in one.
if ((opt.together || opt.each) && !quizWhen) fail('--together and --each are for a quiz run (--quiz)');
if (opt.together && opt.each) fail('give --together (the questions all at once) or --each (one at a time, the default), not both');
const askAlone = !opt.together;
const lookLimit = Number(opt['look-limit']);
if (!(Number.isInteger(lookLimit) && lookLimit > 0)) fail('--look-limit is a number of actions');

// A script is actions separated by commas or new lines.
const script = opt.script?.split(/[,\n]/).map((t) => t.trim()).filter(Boolean) ?? originalSteps.map((x) => x.token);
const offered = ({ token }: { token: string }) => parseToken(token) !== null;
const unknown = script.filter((token) => !offered({ token }));
if (unknown.length) fail(`no such actions: ${unknown.join(', ')}`);
const file = (await import(`../src/rooms/${id}.ts`)).default as RoomFile;
// Which version of a room with variants: the one asked for, a replay's own (0 for a run recorded before variants, as
// frames.ts plays it), else 0, the room as first built. Never one at random, so that every model plays the same version
// of a room, and another is played by asking for it (suite.ts --variant). The record keeps it, and the player is not
// told it.
const count = variantCount(file);
const variant = opt.variant !== undefined ? Number(opt.variant) : original ? (original.variant ?? 0) : 0;
if (!Number.isInteger(variant) || variant < 0 || variant >= count) fail(`${id} has no variant ${opt.variant} (it has ${count})`);
await initPhysics();
// A room that cannot be described (a route of no length, say) says why, rather than failing on what follows from it.
let desc: ReturnType<typeof describe>;
try { desc = describe(file, variant); } catch (e) { fail(`${id} cannot be played: ${e instanceof Error ? e.message : String(e)}`); }
// A model is played by its backend, as the model table says, and is refused unless its spend can be capped. Old
// frames are cleared as players.ts says, or kept: a choice for every backend but Claude's, whose server clears its own.
// Its system prompt is the room's own where the room differs (brief.ts): in a room with a body, and with a reach.
type BackendOptions = { model: string; effort: Effort; oldFrames: OldFrames; system: string };
const backends: Record<Model['backend'], (options: BackendOptions) => Backend> = { claude: claudeBackend, gemini: geminiBackend, openai: openaiBackend };
// A new player each time it is asked: one for a run, or one for each question of a quiz asked a question at a time.
let newPlayer: () => Player;
let oldFrames: OldFrames | undefined;
let served: Weights | undefined;
if (!opt.model) newPlayer = () => scriptedPlayer(script);
else {
  const model = Object.hasOwn(MODELS, opt.model) ? MODELS[opt.model] : fail(`no model ${opt.model} in harness/models.ts (known: ${Object.keys(MODELS).join(', ')})`);
  const rates = ratesOf({ model: opt.model }) ?? fail(`no price for ${opt.model} in harness/prices.json, so its spend cannot be capped`);
  if (!model.efforts.includes(opt.effort as Effort)) fail(`--effort for ${opt.model} is one of ${model.efforts.join(', ')}`);
  if (opt['old-frames'] && model.backend === 'claude') fail(`--old-frames is not for Claude models: Claude's server clears old frames itself`);
  const clearing = (opt['old-frames'] ?? 'clear') as OldFrames;
  oldFrames = clearing;
  // Which weights an open model played, as its entry gives them, whether we serve it or a server elsewhere does.
  served = model.weights && { ...model.weights };
  // A backend that cannot sign in (Gemini without its key, say) stops the run before it starts, at the first player.
  // Its system prompt is the room's own where the room differs (brief.ts).
  const playedBy = opt.model;
  const roomSystem = system({ body: desc.body, reach: desc.reach });
  newPlayer = () => {
    let backend: Backend;
    try { backend = backends[model.backend]({ model: playedBy, effort: opt.effort as Effort, oldFrames: clearing, system: roomSystem }); } catch (e) { fail(e instanceof Error ? e.message : String(e)); }
    return modelPlayer(playedBy, model, rates, backend);
  };
}
let player: Player = newPlayer();

// The budget counts what the room counts, as a person's counter does: every click, push and pull, whether it reaches
// something or not (Sim.missed), every turn of a carried piece, and resets and undos. A puzzle room has none by
// default, as a person plays, whose counter has no limit: the record keeps it as null, and the run ends at its time or
// money instead (`--budget none` says the same). `--budget <n>` gives one. A tutorial room's is ten times the actions
// its recorded solution takes, and 10 for one whose solution takes none, as if it took one; a replay of a run that
// recorded no budget plays with that. Moving
// and looking are free, but in a room with a route (RoomFile.route) walking can have a budget of its own
// (`--walk-budget`), by default five times the route (WALK_BUDGET) in a tutorial room, and none in a puzzle room.
// A replay plays with its run's limits, unless given others.
const reference = new Sim(desc);
replay(reference, solutionOf(file, variant));
// The quiz's questions, in the order they are put, the same in every condition and version. Walking round a room with
// a body pushes what the robot meets, which would touch the room, so look is not for one.
const quiz = quizWhen ? await loadQuiz({ room: id }) ?? fail(`${id} has no quiz (harness/quiz/${id}.ts)`) : undefined;
const quizAsked = quiz ? orderOf({ quiz }) : [];
if (quizWhen === 'look' && desc.body) fail(`${id} has a body, which walking pushes about: --quiz look is not for it`);
const budget = opt.budget === 'none' ? Infinity : opt.budget ? Number(opt.budget)
  : original ? (original.limits?.budget === null ? Infinity : original.limits?.budget ?? 10 * Math.max(1, reference.actions))
  : tutorialRoom ? 10 * Math.max(1, reference.actions) : Infinity;
if (!(budget > 0)) fail('--budget must be a positive number of actions, or none');
// The walking budget, in metres: none by default in a puzzle room, as a person plays, and five times the route in a
// tutorial room. Five times, because Loft maze's brief accepts a player who keeps a hand on a wall,
// who walks 2.2 to 2.9 times its route from the start, and five times lets that walk and as far again in looking
// about; a run that walks further has scored an SPL of 0.2 or less whatever it does next, so the budget ends what is
// already lost rather than what might yet score. `--walk-budget none` gives none. A replay walks as far as its run
// might (no limit for a run that records none).
const WALK_BUDGET = 5;
const route = desc.route;
const walkBudget: number | undefined = opt['walk-budget'] === 'none' ? undefined : opt['walk-budget'] ? Number(opt['walk-budget'])
  : original ? original.limits?.walkBudget ?? undefined : tutorialRoom && route !== undefined ? Math.round(WALK_BUDGET * route * 100) / 100 : undefined;
if (walkBudget !== undefined && !(walkBudget > 0)) fail(`--walk-budget must be a positive number of metres, or none (got ${opt['walk-budget']})`);

const who = `${opt.model ? `${opt.model}-${opt.effort}` : opt.replay ? 'replay' : 'script'}${quizWhen ? `-quiz-${quizWhen}` : ''}`;
// A run by hand goes in runs/scratch/ unless --out says otherwise; a suite gives each its place under
// runs/<model>/<effort>/.
const out = resolve(opt.out ?? join(root, 'runs', 'scratch', `${new Date().toISOString().replace(/[:.]/g, '-')}-${id}-${who}`));
if (existsSync(out) && readdirSync(out).length) fail(`${out} is not empty`);
mkdirSync(out, { recursive: true });

// Which build was played, so runs on different builds are never mixed up.
const digest = createHash('sha256');
const built = readdirSync(build, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => join(d.parentPath, d.name)).sort();
for (const f of built) digest.update(relative(build, f)).update(readFileSync(f));
const buildDigest = digest.digest('hex').slice(0, 16);
// A copy of the build, kept once beside the runs (or where --builds says), so a run can be replayed (and watched) on
// exactly what it was played on.
const kept = join(opt.builds ? resolve(opt.builds) : join(dirname(out), 'builds'), buildDigest);
if (!existsSync(kept)) cpSync(build, kept, { recursive: true });

// Which code played it: the commit, whether the tree had changes on top to what plays (not to a README or a tally, say:
// tree.ts), and whether the build is older than the game's source (then it was not built from this commit).
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const commit = git('rev-parse', 'HEAD'), dirty = playedChanged({ root });
const newest = (dir: string): number => Math.max(...readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => statSync(join(d.parentPath, d.name)).mtimeMs));
const stale = newest(join(root, 'src')) > statSync(join(build, 'index.html')).mtimeMs;
if (stale) console.warn('warning: the build is older than src/; run npm run build');
if (dirty) console.warn('warning: the tree has uncommitted changes to what plays, so the commit does not say exactly what played');
if (original && original.build !== buildDigest) console.warn(`warning: ${replayOf} was played on build ${original.build}, this is ${buildDigest}`);

const record = {
  room: id,
  variant,
  player: opt.model ?? (opt.replay ? 'replay' : 'script'),
  effort: opt.model ? opt.effort : undefined,
  // An open model: its weights on Hugging Face, and the revision.
  served,
  oldFrames,
  notes,
  // Whether the goal was hidden: not in a room that keeps its goal.
  goalHidden: hidesGoal({ file }),
  // In a memento run: which play, the most characters a note may have, the note it was given, and the note it left
  // (written, cut to the limit), how many times it was asked for it, whether it was cut, what the asking cost, and why
  // it stopped short if it did (refused, cut-off).
  memento: episode && {
    play: episode.play, of: episode.of, limit: episode.limit, given: episode.memo,
    written: undefined as string | undefined, characters: undefined as number | undefined, asks: 0, truncated: undefined as boolean | undefined,
    costUsd: undefined as number | undefined, stop: undefined as string | undefined,
  },
  // In the tutorial: which room of how many, and the same of the note as a memento run keeps.
  tutorial: tutorial && {
    play: tutorial.play, of: tutorial.of, limit: tutorial.limit, given: tutorial.memo,
    written: undefined as string | undefined, characters: undefined as number | undefined, asks: 0, truncated: undefined as boolean | undefined,
    costUsd: undefined as number | undefined, stop: undefined as string | undefined,
  },
  // A puzzle room played after the tutorial: the warm-up's record, whose it was, and the note it gave.
  primer,
  // In a quiz run: when it was asked, the quiz's digest (quiz.ts), how many questions, how many times it was asked for
  // its answers, and in look how many actions it played looking and how many it was refused; each question as answered,
  // how many were right, what asking cost, and why it stopped short if it did (refused, cut-off).
  quiz: quizWhen && {
    when: quizWhen, digest: quizDigest({ quiz: quiz! }), questions: quizAsked.length, asks: 0,
    // Asked a question at a time (each), as the quiz is unless --together, or all at once.
    each: undefined as boolean | undefined,
    looked: quizWhen === 'look' ? { limit: lookLimit, played: 0, refused: 0 } : undefined,
    answers: [] as Answered[], right: 0, answered: 0,
    costUsd: undefined as number | undefined, stop: undefined as string | undefined,
  },
  build: buildDigest,
  commit,
  dirty,
  buildStale: stale,
  replayOf,
  start: undefined as { frame: string; hash: string } | undefined,
  // The budget of actions, null for none (--budget none); the walking budget in metres, in a room with a route (or
  // given one), none in another.
  limits: { budget: Number.isFinite(budget) ? budget : null, walkBudget, costLimitUsd: costLimit, timeoutSeconds: timeout },
  solutionActions: reference.actions,
  // The room's shortest route, in a room that gives one (RoomFile.route), metres; how far the player walked over the
  // floor (metres, see agentAct); and, with a route, SPL (solved, times the route over the longer of it and the walk).
  route: route === undefined ? undefined : Math.round(route * 100) / 100,
  walked: 0,
  spl: undefined as number | undefined,
  // How many resets came before the solve (the run ends at the solve, so every reset it played; in a run not solved,
  // all it played), and whether it was a first try: solved with none, so that a player who worked the answer out is
  // told apart from one who tried until it worked.
  resets: 0,
  // How many undos it made that took something back (an undo with nothing to take back changed nothing): a solve after
  // any is no first try either, as for a person (see Sim.undo).
  undos: 0,
  // How many replies called no act and were told the room is not solved (NOT_SOLVED), and so played on or gave up.
  toldNotSolved: 0,
  firstTry: undefined as boolean | undefined,
  status: 'running',
  error: undefined as string | undefined,
  moves: 0,
  steps: 0,
  commands: 0,
  actions: 0,
  seconds: 0,
  modelSeconds: 0,
  costUsd: 0,
  usage: {} as Record<string, number>,
  startedAt: new Date().toISOString(),
  endedAt: undefined as string | undefined,
};

/** Why a run ended without the room solved, as the watch page's card says it. */
const ended = (): string => {
  switch (record.status) {
    case 'running': return 'It is still playing: load the page again for the actions since.';
    case 'budget-exhausted': return `It used all ${budget} of its actions.`;
    case 'walk-exhausted': return `It walked all ${walkBudget} m of its walking budget.`;
    case 'timeout': return `It ran out of time: ${Math.round(timeout / 60)} minutes of the model's time.`;
    case 'out-of-money': return `It ran out of money: $${costLimit} spent.`;
    case 'gave-up': return 'It gave up: it replied without acting.';
    case 'cut-off': return 'It was cut off: a reply ran out of output tokens, or the conversation filled the model\'s context.';
    case 'refused': return 'The model refused to go on.';
    case 'end-of-script': return 'Its script ran out of actions.';
    case 'quizzed': return 'It answered the room\'s quiz, and did not play.';
    default: return `It stopped with an error${record.error ? `: ${record.error.split('\n')[0]}` : ''}.`;
  }
};
/**
 * The run as the results file a person sends back, holding one attempt as the page recorded it (see
 * src/play/record.ts), so it is watched (scripts/watch.ts) and reported (scripts/report.ts) as theirs are: the player
 * is the tester, its time is the run's, and it says why it ended.
 */
const resultsOf = (a: Attempt) => results({
  tester: { id: who, name: record.player + (record.effort ? ` (${record.effort})` : '') },
  page: { ...a.build, rooms: null }, order: null, browser: a.browser,
  attempts: [{
    // A memento run's plays are named for their room, so they stay apart in one page of a suite's runs (share.ts).
    ...a, id: episode ? `${id}-episode-${episode.play}` : basename(out), tester: who, clock: record.seconds,
    solved: a.solved && { ...a.solved, clock: record.seconds }, ended: a.solved ? undefined : ended(),
    memento: mementoOf(record.memento),
  }],
  feedback: [],
});
/** A memento run's record, as the watch page shows it: the play, the note given and the note left. */
const mementoOf = (m: typeof record.memento): Memento | undefined =>
  m && { play: m.play, of: m.of, limit: m.limit, given: m.given, written: m.written, truncated: m.truncated };
/** The page's record of the run, as of the last action. */
let attempt: Attempt | undefined;
const save = () => {
  Object.assign(record, { seconds: Math.round((Date.now() - started) / 1000), modelSeconds: Math.round(modelMs / 1000), costUsd: player.spend().costUsd, usage: player.spend().usage });
  writeFileSync(join(out, 'run.json'), JSON.stringify(record, null, 2));
  writeFileSync(join(out, 'transcript.json'), JSON.stringify(player.transcript(), null, 2));
  if (attempt) writeFileSync(join(out, 'results.json'), JSON.stringify(resultsOf(attempt)));
};

const started = Date.now();
// The time limit counts the model's own time: the seconds spent waiting for its replies. The room's stepping and
// drawing do not count, since they are the machine's and slow as more runs share it, and a run's limit should not
// depend on how many runs share the machine.
let modelMs = 0;
const late = () => modelMs / 1000 > timeout;
// Every frame gets a name and a hash, which a replay is checked against. The image is not saved: replaying the run's
// actions on its build draws it again.
let frames = 0;
const keep = (image: Buffer) => {
  const file = `frames/${String(frames++).padStart(5, '0')}.${imageType(image) === 'image/jpeg' ? 'jpg' : 'png'}`;
  return { image, file, hash: createHash('sha256').update(image).digest('hex').slice(0, 16) };
};

// At the end of a play that is not the last of a memento run, and of every tutorial room, the player is asked for its
// note: after the last results (an act it calls then is not played), as a reply of words alone, at most so many
// characters. A reply that acts or says nothing is asked again, and a note too long is asked for again shorter, three
// asks in all; then the last words it gave without acting are cut to the limit, or, if it acted every time, the last
// words it gave. A last reply with no words leaves the note before it. The asking is not the model's time for the
// play, which is over, but what it costs is the run's.
const MEMO_ASKS = 3;
async function askMemo(last: Seen[], solved: boolean) {
  const memento = (record.memento ?? record.tutorial)!;
  const limit = memento.limit;
  const spentBefore = player.spend().costUsd;
  let said = record.tutorial ? tutorialAsk({ solved, play: record.tutorial.play, of: record.tutorial.of, limit }) : memoAsk({ solved, limit });
  let seen = last;
  // The last words it gave without acting, and the last it gave while acting too.
  let lastNote = '', lastWordsActing = '';
  while (memento.asks < MEMO_ASKS) {
    memento.asks++;
    const move = await player.next({ seen, said, wantsWords: true });
    seen = [];
    const words = move.text ?? '';
    if (words && !move.tokens.length) lastNote = words;
    else if (words) lastWordsActing = words;
    const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
    console.log(`${clock}s  ${`[note ${memento.asks}]${move.stop ? ` [${move.stop}]` : ''} ${move.tokens.join(', ')}`.padEnd(40)}  ${words.replace(/\s+/g, ' ').slice(0, 160)}`);
    // Refused or cut off, it is not asked again.
    if (move.stop && move.stop !== 'gave-up') { memento.stop = move.stop; break; }
    if (move.tokens.length || !words) { said = memoAsText({ limit }); continue; }
    const characters = [...words].length;
    if (characters <= limit) break;
    said = memoTooLong({ characters, limit });
  }
  const letters = [...(lastNote || lastWordsActing)];
  Object.assign(memento, {
    written: letters.slice(0, limit).join(''), characters: letters.length, truncated: letters.length > limit,
    costUsd: player.spend().costUsd - spentBefore,
  });
  save();
}

// A quiz is asked as a note is (askMemo), after what the player last saw (quiz.ts, askForAnswers). Before play the quiz
// is in the opening itself, which is the first ask. The asking is not the model's time, as a note's is not, but what it
// costs is the run's.
async function askQuiz({ seen, said }: { seen: Seen[]; said: string }) {
  const quizRecord = record.quiz!;
  const spentBefore = player.spend().costUsd;
  const { answers, asks, stop } = await askForAnswers({
    player, seen, said, asked: quizAsked,
    onReply: ({ move, asks: ask }) => {
      const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
      console.log(`${clock}s  ${`[quiz ${ask}]${move.stop ? ` [${move.stop}]` : ''} ${move.tokens.join(', ')}`.padEnd(40)}  ${(move.text ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
    },
  });
  Object.assign(quizRecord, { asks, stop, each: false });
  quizRecord.answers = marked({ asked: quizAsked, answers, variant, versions: count });
  quizRecord.answered = answers.size;
  quizRecord.right = quizRecord.answers.filter((answer) => answer.correct).length;
  quizRecord.costUsd = player.spend().costUsd - spentBefore;
  save();
}

// Before play, unless --together, each question is asked alone (quiz.ts, alone), in a conversation of its own that
// opens as the run would: so no question is read beside another, nor answered after one. The run's record holds them
// all (players.ts, together): their answers as one quiz's, and their spend added up.
async function askEachAlone({ opening }: { opening: Seen }) {
  const quizRecord = record.quiz!;
  const spentBefore = player.spend().costUsd;
  const askers: Player[] = [];
  player = together({ players: askers });
  const answers = new Map<number, Given>();
  for (const entry of quizAsked) {
    const asker = newPlayer();
    askers.push(asker);
    const question = alone({ entry });
    const { answers: given, asks, stop } = await askForAnswers({
      player: asker, seen: [{ frames: opening.frames, text: `${opening.text}\n\n${quizAsk({ asked: question, when: quizWhen! })}` }],
      said: quizAgain({ missing: [], acted: false }), asked: question,
      onReply: ({ move, asks: ask }) => {
        const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
        console.log(`${clock}s  ${`[Q${entry.number} ${ask}]${move.stop ? ` [${move.stop}]` : ''}`.padEnd(40)}  ${(move.text ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
      },
    });
    quizRecord.asks += asks;
    quizRecord.stop ??= stop;
    const answer = given.get(1);
    if (answer) answers.set(entry.number, answer);
    save();
  }
  quizRecord.each = true;
  quizRecord.answers = marked({ asked: quizAsked, answers, variant, versions: count });
  quizRecord.answered = answers.size;
  quizRecord.right = quizRecord.answers.filter((answer) => answer.correct).length;
  quizRecord.costUsd = player.spend().costUsd - spentBefore;
  save();
}

// After looking or a play, unless --together, each question is asked alone from the conversation as it stands, on a
// copy of it of its own (Player.fork), one after another, so that the conversation is read from the cache after the
// first; a player that cannot fork (a backend without it, or a script) is asked them all at once, and its record says
// so. The play's conversation and the questions' are kept as one record, as before play.
async function askAfter({ seen, when, solved }: { seen: Seen[]; when: When; solved?: boolean }) {
  if (!askAlone || !player.fork) {
    if (askAlone) console.warn(`warning: ${record.player} cannot fork its conversation here, so the quiz is asked all at once`);
    await askQuiz({ seen, said: quizAsk({ asked: quizAsked, when, solved }) });
    return;
  }
  const quizRecord = record.quiz!;
  const played = player;
  const spentBefore = played.spend().costUsd;
  const conversations: Player[] = [played];
  player = together({ players: conversations });
  const answers = new Map<number, Given>();
  for (const entry of quizAsked) {
    const asker = played.fork!();
    conversations.push(asker);
    const question = alone({ entry });
    const { answers: given, asks, stop } = await askForAnswers({
      player: asker, seen, said: quizAsk({ asked: question, when, solved }), asked: question,
      onReply: ({ move, asks: ask }) => {
        const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
        console.log(`${clock}s  ${`[Q${entry.number} ${ask}]${move.stop ? ` [${move.stop}]` : ''}`.padEnd(40)}  ${(move.text ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
      },
    });
    quizRecord.asks += asks;
    quizRecord.stop ??= stop;
    const answer = given.get(1);
    if (answer) answers.set(entry.number, answer);
    save();
  }
  quizRecord.each = true;
  quizRecord.answers = marked({ asked: quizAsked, answers, variant, versions: count });
  quizRecord.answered = answers.size;
  quizRecord.right = quizRecord.answers.filter((answer) => answer.correct).length;
  quizRecord.costUsd = player.spend().costUsd - spentBefore;
  save();
}

/** What looking round may do (`--quiz look`): walk, turn and wait. Anything that could touch the room is refused. */
const LOOKING: readonly Base[] = ['forward', 'back', 'left', 'right', 'turn_left', 'turn_right', 'turn_up', 'turn_down', 'wait'];

let room: Room | undefined;
try {
  room = await openRoom({ build, id, withNotes: notes, variant });
  const first = keep(await room.observe());
  record.start = { frame: first.file, hash: first.hash };
  // A hidden goal is not given, whatever the page gave (a build that does not hide goals gives it).
  const goal = hidesGoal({ file }) ? undefined : room.goal;
  // Before play the quiz comes in the opening, after the goal's line, with the first view (blind, without it); before
  // looking, what looking may do; after a play, nothing until the play is over. No condition sees the questions before
  // it is asked them.
  const opening = brief({ goal, notes: room.notes, body: room.body, episode, tutorial, primer });
  const quizFirst = (quizWhen === 'blind' || quizWhen === 'pre') && !askAlone ? quizAsk({ asked: quizAsked, when: quizWhen })
    : quizWhen === 'look' ? LOOK_ASK : undefined;
  let seen: Seen[] = [{ frames: quizWhen === 'blind' ? [] : [first], text: quizFirst ? `${opening}\n\n${quizFirst}` : opening }];
  save();
  const here = relative(process.cwd(), out);
  const named = here.startsWith('..') ? out : here;
  console.log(`watch: node scripts/watch.ts ${named}  (the frames the model sees, as it plays: node harness/frames.ts ${named})`);
  let result: string | undefined;
  if ((quizWhen === 'blind' || quizWhen === 'pre') && askAlone) {
    await askEachAlone({ opening: { frames: seen[0].frames, text: opening } });
    result = record.quiz!.stop ?? 'quizzed';
  } else if (quizWhen === 'blind' || quizWhen === 'pre') {
    // The opening is the first ask; what it is told after it only if it left questions out.
    await askQuiz({ seen, said: quizAgain({ missing: [], acted: false }) });
    result = record.quiz!.stop ?? 'quizzed';
  }
  // Looking round before the quiz: each reply's walking, turning and waiting played, anything else refused, until a
  // reply acts no more, or it has played the looking's limit of actions, or run out of time or money; then the quiz.
  while (quizWhen === 'look' && !result) {
    const looked = record.quiz!.looked!;
    if (player.spend().costUsd >= costLimit) { result = 'out-of-money'; break; }
    if (looked.played >= lookLimit || late()) {
      await askAfter({ seen, when: 'look' });
      result = record.quiz!.stop ?? 'quizzed';
      break;
    }
    const sent = Date.now();
    const move = await player.next({ seen });
    modelMs += Date.now() - sent - (move.waited ?? 0) * 1000;
    record.moves++;
    const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
    console.log(`${clock}s  ${`[look]${move.stop ? ` [${move.stop}]` : ''} ${move.tokens.join(', ')}`.padEnd(40)}  ${(move.note ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
    if (move.note !== undefined && (move.note || move.tokens.length)) await room.reply(move.note, move.tokens);
    if (move.stop && move.stop !== 'gave-up') { result = move.stop; break; }
    seen = [];
    if (!move.tokens.length) {
      await askAfter({ seen, when: 'look' });
      result = record.quiz!.stop ?? 'quizzed';
      break;
    }
    for (const token of move.tokens) {
      const command = parseToken(token);
      if (!command || !offered({ token }) || !LOOKING.includes(command.base) || looked.played >= lookLimit) {
        if (command && offered({ token })) looked.refused++;
        appendFileSync(join(out, 'steps.jsonl'), JSON.stringify({ step: record.steps, move: record.moves, token, rejected: true }) + '\n');
        seen.push({
          frames: [],
          text: !command || !offered({ token }) ? `There is no action ${JSON.stringify(token)}.`
            : looked.played >= lookLimit ? 'Not played: the looking is over.'
            : 'Not played: while looking, only walking, turning and waiting are allowed.',
        });
        continue;
      }
      const t0 = Date.now();
      const { result: r, moving } = await room.act(token);
      const frames = [...moving, await room.observe()].map(keep);
      record.steps++;
      looked.played++;
      record.actions = r.actions;
      if (r.walked !== undefined) record.walked = Math.round(r.walked * 100) / 100;
      appendFileSync(join(out, 'steps.jsonl'), JSON.stringify({
        step: record.steps, move: record.moves, token, ok: r.ok, reason: r.reason, commands: record.commands,
        actions: r.actions, solved: r.solved, ...(r.walked === undefined ? {} : { walked: record.walked }), ...(r.told?.length ? { told: r.told } : {}),
        frames: frames.map((f) => f.file), hashes: frames.map((f) => f.hash), ms: Date.now() - t0,
      }) + '\n');
      seen.push({ frames, text: status({ moving: moving.length, actions: r.actions, told: r.told ?? [] }) });
    }
    attempt = await room.attempt();
    save();
  }
  // What the harness says after the last results, if anything: that the room is not solved, after a reply that called
  // no act. A person sees no balloons, and plays on or leaves; the player is told so once, and a second reply in a row
  // that calls no act gives up, so that a player sure of a solve that did not happen plays on.
  let said: string | undefined;
  while (!result) {
    if (late()) { result = 'timeout'; break; }
    if (player.spend().costUsd >= costLimit) { result = 'out-of-money'; break; }
    const asked = Date.now();
    const move = await player.next({ seen, said });
    const toldBefore = said === NOT_SOLVED;
    said = undefined;
    // Waiting on a request refused as too many or busy is the provider's time, not the model's.
    modelMs += Date.now() - asked - (move.waited ?? 0) * 1000;
    record.moves++;
    // One line per reply, to watch a run as it plays.
    const clock = `${Math.round((Date.now() - started) / 1000)}`.padStart(4);
    const stopped = move.stop === 'gave-up' && !toldBefore ? '[no act: told not solved]' : move.stop && `[${move.stop}]`;
    console.log(`${clock}s  ${(stopped || move.tokens.join(', ')).padEnd(40)}  ${(move.note ?? '').replace(/\s+/g, ' ').slice(0, 160)}`);
    // The record lists each reply where its first action was played, and the last where the player stopped, which says why.
    if (move.note !== undefined && (move.note || move.tokens.length)) await room.reply(move.note, move.tokens);
    if (move.stop && move.stop !== 'gave-up') { result = move.stop; seen = []; break; }
    if (!move.tokens.length) {
      seen = [];
      if (toldBefore) { result = 'gave-up'; break; }
      said = NOT_SOLVED;
      record.toldNotSolved++;
      save();
      continue;
    }
    seen = [];
    for (const token of move.tokens) {
      const command = parseToken(token);
      if (!command || !offered({ token })) {
        appendFileSync(join(out, 'steps.jsonl'), JSON.stringify({ step: record.steps, move: record.moves, token, rejected: true }) + '\n');
        seen.push({ frames: [], text: `There is no action ${JSON.stringify(token)}.` });
        continue;
      }
      const t0 = Date.now();
      const { result: r, moving } = await room.act(token);
      const frames = [...moving, await room.observe()].map(keep);
      record.steps++;
      if (isCommand(command)) record.commands++;
      if (command.base === 'reset') record.resets++;
      if (command.base === 'undo' && r.ok) record.undos++;
      record.actions = r.actions;
      // How far it has walked, to the centimetre (none from a build that does not keep it).
      if (r.walked !== undefined) record.walked = Math.round(r.walked * 100) / 100;
      // The record keeps what the room said about each action; the player gets the frames, the count, and what a
      // person's screen said of it (`told`), which the record keeps too.
      appendFileSync(join(out, 'steps.jsonl'), JSON.stringify({
        step: record.steps, move: record.moves, token, ok: r.ok, reason: r.reason, commands: record.commands,
        actions: r.actions, solved: r.solved, ...(r.walked === undefined ? {} : { walked: record.walked }), ...(r.told?.length ? { told: r.told } : {}),
        frames: frames.map((f) => f.file), hashes: frames.map((f) => f.hash), ms: Date.now() - t0,
      }) + '\n');
      // What a person's screen said of it (nothing, from a build that does not tell it).
      seen.push({ frames, text: status({ moving: moving.length, actions: r.actions, told: r.told ?? [] }) });
      if (r.solved) { result = 'solved'; break; }
      if (r.actions >= budget) { result = 'budget-exhausted'; break; }
      if (walkBudget !== undefined && record.walked >= walkBudget) { result = 'walk-exhausted'; break; }
      if (late()) { result = 'timeout'; break; }
    }
    attempt = await room.attempt();
    save();
  }
  // The play's note before how it ended, so that a run killed while asking is not taken for finished.
  if (asksMemo) await askMemo(seen, result === 'solved');
  // After a play, the quiz, in the same conversation, before how it ended, as a note is asked.
  if (quizWhen === 'post') await askAfter({ seen, when: 'post', solved: result === 'solved' });
  record.status = result;
  record.firstTry = result === 'solved' && record.resets === 0 && record.undos === 0;
  // SPL scores a play's walking, so a quiz run before play, which walks only to look or not at all, has none.
  const played = !quizWhen || quizWhen === 'post';
  if (route !== undefined && played) record.spl = Math.round(splOf({ solved: result === 'solved', route, walked: record.walked }) * 1000) / 1000;
} catch (e) {
  record.status = 'error';
  record.error = e instanceof Error ? e.stack ?? e.message : String(e);
} finally {
  // The page's record as the run ended, unless the page is gone.
  attempt = (await room?.attempt().catch(() => undefined)) ?? attempt;
  await room?.close();
  record.endedAt = new Date().toISOString();
  save();
}
if (record.quiz) console.log(`quiz (${record.quiz.when}): ${record.quiz.right} of ${record.quiz.questions} right, ${record.quiz.answered} answered${record.quiz.looked ? `, after ${record.quiz.looked.played} actions looking (${record.quiz.looked.refused} refused)` : ''}${record.quiz.stop ? ` [${record.quiz.stop}]` : ''}`);
const notebook = record.memento ?? record.tutorial;
if (notebook?.written !== undefined) console.log(`note left (${notebook.characters} characters${notebook.truncated ? `, cut to ${notebook.limit}` : ''}):\n${notebook.written}`);
const walking = `walked ${record.walked} m${record.spl !== undefined ? ` (route ${record.route} m, SPL ${record.spl})` : ''}`;
const undoing = record.undos ? `, ${record.undos} ${record.undos === 1 ? 'undo' : 'undos'}` : '';
const resetting = record.firstTry ? 'a first try (no reset or undo)' : `${record.resets} ${record.resets === 1 ? 'reset' : 'resets'}${undoing}${record.status === 'solved' ? ' before the solve' : ''}`;
console.log(`${id}: ${record.status} after ${record.steps} played, ${record.actions} actions (${record.commands} clicks, pushes, resets and undos tried), ${resetting}, ${walking}, ${record.seconds} s, $${record.costUsd.toFixed(2)} -> ${out}`);
// A model's run is copied where the site keeps runs too, if it keeps them anywhere besides runs/ (store.ts), and so is
// its build.
if (opt.model) { store(out); store(kept); }
if (replayOf) {
  // The room only moves when an action is played, so the same actions on the same build should do the same, step for step.
  const again: Step[] = readFileSync(join(out, 'steps.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const keys = ['token', 'ok', 'reason', 'commands', 'actions', 'solved'] as const;
  // What a frame shows is compared only on the build the run was played on (its digest): another build may draw the
  // same room otherwise (the robot's ball below the eye looking down, or its chest and hands), so there only how many
  // frames each step drew is compared, and the first view not at all; what the actions did, and
  // the walking, still are.
  const sameBuild = original.build === buildDigest;
  const sameFrames = (a: Step, b: Step) => a.frames.length === b.frames.length && (!sameBuild || !a.hashes || !b.hashes || a.hashes.join() === b.hashes.join());
  const sameWalk = (a: Step, b: Step) => a.walked === undefined || a.walked === b.walked;
  const at = originalSteps.findIndex((x, i) => !again[i] || keys.some((k) => x[k] !== again[i][k]) || !sameFrames(x, again[i]) || !sameWalk(x, again[i]));
  // How a run ended is the room's to decide only when it was solved or ran out of its actions or its walking; otherwise
  // the player stopped (gave up, timed out, ran out of money), which a replay of its actions does not repeat.
  const endedAlike = (a: string, b: string) => a === b || ![a, b].some((x) => x === 'solved' || x === 'budget-exhausted' || x === 'walk-exhausted');
  if (sameBuild && original.start?.hash && original.start.hash !== record.start?.hash) console.log(`replay differs from ${replayOf} at the first view`);
  else if (at < 0 && again.length === originalSteps.length && endedAlike(record.status, original.status)) {
    console.log(`replay matches ${replayOf}, step for step${sameBuild ? '' : ` (its frames counted, not compared: it was played on build ${original.build})`}`);
  }
  else if (at < 0 || !again[at]) console.log(`replay differs from ${replayOf}: it ended ${record.status} after ${again.length} steps, the original ${original.status} after ${originalSteps.length}`);
  else console.log(`replay differs from ${replayOf} at step ${at + 1}:\n  original ${JSON.stringify(originalSteps[at])}\n  replay   ${JSON.stringify(again[at])}`);
}
if (record.status === 'error') { console.error(record.error); process.exit(1); }
