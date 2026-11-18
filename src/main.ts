//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Entry point: the room list, or a room to play when the address names one (?room=<id>, or in a release its number).
// A person's play is recorded (see play/record.ts), for them to download from the room list and send back, and watched
// again with ?watch. A person can ask for a hint or watch the solution (see play/solution.ts), each noted in what they
// send back. Models' runs of a room are watched in the website's theater, ?theater=<room> (see play/theater.ts).

import { ABILITIES, TUTORIAL_ORDER, describe, hidesGoal, solutionOf, stepsOf, variantCount, type Ability, type RoomFile } from './core/builder.ts';
import { DT, Sim, initPhysics } from './core/sim.ts';
import { replay } from './core/replay.ts';
import type { SolutionStep } from './core/types.ts';
import type { Vec3 } from './core/math.ts';
import { ROOMS, roomById } from './rooms/index.ts';
import { buildView, type Lit } from './view/scene.ts';
import { DANCES, ENDINGS, HOORAYS, celebratedAs, dealAfter, tryOrder, waveAt, type Dance, type Ending, type Help, type Hooray } from './view/figure.ts';
import { stage } from './play/stage.ts';
import { BODY_START, Hud, NOTICED, UNDONE, inputRefusal, refusalSaid, type NextInList } from './play/hud.ts';
import { agentAct, isCommand, isDrag, parseToken, runOn, type AgentResult } from './play/agent.ts';
import { BUILD, ROOM_FOR, Recorder, clear, download, feedback, load, onRefused, order, setName, standing, tester, timerStart, used, attempts, feedbacks, variantsOffered, type RoomFeedback, type Standing } from './play/record.ts';
import { carried, watch } from './play/watch.ts';
import { theater } from './play/theater.ts';
import { Show, clicksAtSpot, dragsFromSpot, hint, hintAndPoint, playSolution, putFits, standingOf, stillLit, type Hint, type Solution } from './play/solution.ts';
import { seriesOf } from './play/results.ts';
import { EMBEDDED, WEBSITE } from './play/website.ts';
import { pictureOf } from './play/pictures.ts';
import { FAMILY_DOTS, LENGTHS, lengthOf, stepsOfRoom, type Length } from './play/room-facts.ts';

const params = new URLSearchParams(location.search);
const id = params.get('room');
/** The rooms offered, in the order offered: a release's, in the order it named them, else all of them. */
const offered = order(ROOMS.map((r) => r.id)).map((r) => roomById(r)).filter((r) => r !== undefined);
/**
 * Whether the page names each room by its title and shows its family: not a release's, since either can give the crux
 * away (an agent is told neither), where a room goes by its number for good, on its card, in the room and in the
 * address, and its card has no family.
 */
const TITLES_AND_FAMILIES = !BUILD.release;
/** A room as the page names it to a person: its title, or in a release, its number. */
const nameOf = ({ room }: { room: RoomFile }) => TITLES_AND_FAMILIES || !room.number ? room.title : `Room ${room.number}`;
/** A room as the address names it (?room=, ?from=): its id, or in a release, its number. */
const addressOf = ({ room }: { room: RoomFile }) => TITLES_AND_FAMILIES || !room.number ? room.id : String(room.number);
/** The room an address names, by its id or its number. */
const roomOfAddress = ({ address }: { address: string }) => roomById(address) ?? ROOMS.find((room) => String(room.number) === address);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const minutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
/**
 * Hints for a person, and the solution: off, so only with &hints in the address, which the links then keep on.
 * With this true, on for everyone.
 */
const HINTS = false;
/**
 * The room list's filters by what the rooms are: what solving them takes (Ability), how long their solutions are, their
 * mechanisms, with the same on each card's tooltip. Hidden from playtesters, whose list is narrowed only by how far a
 * person has got, but kept on the website, whose front page links to the list narrowed by family or ability. Hidden,
 * a choice in one kept for the tab, or in the address, is ignored, so that nothing narrows the list that the list does
 * not show.
 */
const ROOM_FILTERS = WEBSITE;
/** What a room's link carries on: hints, if the address asked for them, and the page held in the front page, if it is. */
const keep = `${!HINTS && params.has('hints') ? '&hints' : ''}${EMBEDDED ? '&embed' : ''}`;
/** Whether the browser has refused to keep play: in a room, which comes back to the list with &full, or on the list. */
let storageRefused = params.has('full');
/** How long H is held for each hint once hints are on (seconds), as R is held to reset. */
const HOLD = 1;
/**
 * How long after a room is solved the card comes up for a person (ms): as the robot starts its ending, once it has
 * danced `dance`, as much of that as their `help` leaves it.
 */
const cardAfter = ({ help, dance }: { help: Help; dance: Dance }) => (waveAt({ help, dance }) + 0.25) * 1000;
/**
 * The robot's dances still to come for the rooms this person solves unaided, its hoorays for those solved with hints,
 * and its endings for every room, each in the order they come (see dealAfter): kept in the browser, so that each comes
 * once before any comes again. Not part of their results. The website, which keeps nothing in the browser, and a
 * browser that will not keep them deal afresh each time, at random. Anything kept there that is not a deck (a number,
 * say) is dealt afresh too.
 */
const DANCE_DECK = 'flint:dance', HOORAY_DECK = 'flint:hooray', ENDING_DECK = 'flint:ending';
const keptDeck = <T>({ key, all }: { key: string; all: T[] }): T[] => {
  if (WEBSITE) return dealAfter({ deck: [], all });
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    const deck = Array.isArray(kept) ? [...new Set(kept)].filter((one): one is T => all.includes(one)) : [];
    if (deck.length) return deck;
  } catch { /* dealt afresh */ }
  return dealAfter({ deck: [], all });
};
const keepDeck = <T>({ key, deck }: { key: string; deck: T[] }) => {
  if (WEBSITE) return;
  try { localStorage.setItem(key, JSON.stringify(deck)); } catch { /* dealt afresh next time */ }
};
/** The tags a room is listed with, by key: Solid robot if the robot is a body the room feels. */
const TAGS: Record<string, string> = { body: 'Solid robot' };
const tagsOf = (r: RoomFile) => (r.body ? ['body'] : []);
/**
 * How a person's play has gone, which the room list can also be narrowed to, by key. Tried is tried and not yet
 * solved, as a room's mark says, so unsolved is tried or untried. Solved is on any build, as the mark says too.
 */
const PROGRESS: Record<string, string> = { solved: 'Solved', tried: 'Tried', unsolved: 'Unsolved', untried: 'Untried' };
/** Which of those a room, or a variant of one, is under, from how it has gone on every build (see `standing`). */
const progressOf = ({ progress }: { progress?: Standing }): string[] =>
  progress?.solved != null || progress?.solvedBefore ? ['solved'] : progress ? ['tried', 'unsolved'] : ['unsolved', 'untried'];
/** What a person has narrowed the room list to under `key`, kept for this tab (so it outlasts a room), or null for all. */
const keptChoice = ({ key, valid }: { key: string; valid: (choice: string) => boolean }): string | null => {
  try {
    const choice = sessionStorage.getItem(key);
    return choice && valid(choice) ? choice : null;
  } catch { return null; }
};
const keepChoice = ({ key, choice }: { key: string; choice: string | null }) => {
  try { if (choice) sessionStorage.setItem(key, choice); else sessionStorage.removeItem(key); } catch { /* kept for this page only */ }
};
/** How far along the rooms a person has narrowed the room list to, or null for all. */
const PROGRESS_FILTER = 'flint:progress';
const filteredProgress = () => keptChoice({ key: PROGRESS_FILTER, valid: (key) => key in PROGRESS });
/** The family a person has narrowed the room list to, as the website's front page narrows its cards, or null for all. */
const FAMILY_FILTER = 'flint:family';
const filteredFamily = () => keptChoice({ key: FAMILY_FILTER, valid: (family) => ROOM_FILTERS && ROOMS.some((room) => room.group === family) });
/** What solving the rooms takes that a person has narrowed the room list to (see ABILITIES), or null for all. */
const ABILITY_FILTER = 'flint:ability';
const filteredAbility = () => keptChoice({ key: ABILITY_FILTER, valid: (ability) => ROOM_FILTERS && ability in ABILITIES }) as Ability | null;
/** How long a solution a person has narrowed the room list to, or null for any. */
const LENGTH_FILTER = 'flint:length';
const filteredLength = () => keptChoice({ key: LENGTH_FILTER, valid: (length) => ROOM_FILTERS && length in LENGTHS }) as Length | null;
/**
 * The room list's filters as its address can carry them, each by name beside the key its choice is kept under for the
 * tab: so that a link can open the list narrowed (the website's front page links so) and a narrowed list can be shared.
 * The choices in the address are taken for the tab's, and each choice made is written back into the address.
 */
const ADDRESS_FILTERS = {
  ability: ABILITY_FILTER, length: LENGTH_FILTER, family: FAMILY_FILTER, progress: PROGRESS_FILTER,
} as const;
/** What the room list is narrowed to (see menu), by each filter: its choice, or null for all. */
interface Narrowing { ability: Ability | null; length: Length | null; family: string | null; progress: string | null }
/** What the room list is narrowed to in this tab, as a room's Next room keeps to it. */
const keptNarrowing = (): Narrowing => ({
  ability: filteredAbility(), length: filteredLength(), family: filteredFamily(), progress: filteredProgress(),
});
/**
 * Whether the room list, narrowed so, shows `room`, whose links (its one, or each of its variants') have gone as
 * `progresses` say: all of them, if any is under the progress chosen.
 */
const listShows = ({ room, progresses, narrowing }: { room: RoomFile; progresses: (Standing | undefined)[]; narrowing: Narrowing }): boolean =>
  (!narrowing.ability || (room.abilities ?? []).includes(narrowing.ability))
  && (!narrowing.length || lengthOf({ room }) === narrowing.length)
  && (!narrowing.family || room.group === narrowing.family)
  && (!narrowing.progress || progresses.some((progress) => progressOf({ progress }).includes(narrowing.progress!)));
/** Each filter the room list is narrowed by, with the group it is in and its choice in words, as the bar over the cards says. */
const narrowingSaid = ({ narrowing }: { narrowing: Narrowing }): { filter: string; group: string; label: string }[] => [
  narrowing.ability ? { filter: 'ability', group: 'Ability', label: ABILITIES[narrowing.ability] } : null,
  narrowing.length ? { filter: 'length', group: 'Solution length', label: LENGTHS[narrowing.length] } : null,
  narrowing.family ? { filter: 'family', group: 'Mechanism', label: narrowing.family } : null,
  narrowing.progress ? { filter: 'progress', group: 'Your progress', label: PROGRESS[narrowing.progress] } : null,
].filter((said): said is { filter: string; group: string; label: string } => said !== null);
/**
 * The rooms as the room list shows them: a release's in the order it named them, the order its note asks them to be
 * played in; else family by family, the families in the order they first come.
 */
const inListOrder = ({ rooms }: { rooms: RoomFile[] }): RoomFile[] =>
  BUILD.rooms ? rooms : [...new Set(rooms.map((room) => room.group))].flatMap((group) => rooms.filter((room) => room.group === group));
/**
 * A room's links in the room list, each with how it has gone (`byRoom` and `byVariant` from `standing`): its one, for a
 * room without variants (`variant` null), else each variant the page offers, which in a release that names one is that
 * one alone.
 */
const linksOf = ({ room, byRoom, byVariant }: { room: RoomFile; byRoom: Map<string, Standing>; byVariant: Map<string, Standing> }): { variant: number | null; progress?: Standing }[] =>
  variantCount(room) === 1 ? [{ variant: null, progress: byRoom.get(room.id) }]
    : variantsOffered({ roomId: room.id, count: variantCount(room) }).map((variant) => ({ variant, progress: byVariant.get(`${room.id}:${variant}`) }));
if (params.has('theater')) void theater(params);
else if (params.has('watch') || carried()) void watch(params);
else if (id) void play(id);
else menu();


function menu(): void {
  // The website has no room list: an address that names none of its rooms goes to the rooms on its front page.
  if (WEBSITE) { location.replace(new URL('../#play', location.href)); return; }
  const app = document.getElementById('app')!;
  // An address that carries any filter says the whole of what the list is narrowed to, those it leaves out cleared, so
  // that a link shows what it names whatever the tab chose before; one that carries none keeps the tab's choices, as
  // coming back from a room does.
  const address = new URLSearchParams(location.search);
  if (Object.keys(ADDRESS_FILTERS).some((name) => address.has(name))) {
    for (const [name, key] of Object.entries(ADDRESS_FILTERS)) keepChoice({ key, choice: address.get(name) || null });
  }
  const done = standing();
  const doneByVariant = standing({ keyOf: (played) => `${played.room}:${played.variant}` });
  // A room solved on this build says how fast; one solved only on an earlier build, which may have changed it since,
  // says so more quietly.
  const mark = (progress?: Standing) =>
    progress?.solved != null ? `<i class="solved">Solved in ${minutes(progress.solved)}</i>`
      : progress?.solvedBefore ? '<i class="solved before">Solved before</i>' : progress ? '<i>Tried</i>' : '';
  // A room with variants carries on its picture how it has gone as a whole, as a room without does, so that the rooms
  // played show at a glance however many of their variants were: in how many it was solved on this build, else whether
  // it was solved before, else Tried.
  const roomMark = ({ progresses }: { progresses: (Standing | undefined)[] }) => {
    const solvedHere = progresses.filter((progress) => progress?.solved != null).length;
    return solvedHere ? `<i class="solved">Solved ${solvedHere} of ${progresses.length}</i>`
      : progresses.some((progress) => progress?.solvedBefore) ? '<i class="solved before">Solved before</i>'
      : progresses.some((progress) => progress) ? '<i>Tried</i>' : '';
  };
  // Each of its variants' links green if that variant was solved (more quietly if only before), its mark in words in
  // its tooltip, so that the links stay as wide as they were.
  const variantClass = (progress?: Standing) =>
    progress?.solved != null ? ' class="solved"' : progress?.solvedBefore ? ' class="solved before"' : '';
  const variantSaid = (progress?: Standing) =>
    progress?.solved != null ? `Solved in ${minutes(progress.solved)}` : progress?.solvedBefore ? 'Solved before' : progress ? 'Tried' : '';
  /** How each of a room's links has gone: the room's one, or each of its variants' the page offers. */
  const progressByLink = ({ room }: { room: RoomFile }) => linksOf({ room, byRoom: done, byVariant: doneByVariant }).map(({ progress }) => progress);
  // The rooms offered: a release's, else all of them.
  const listed = BUILD.rooms ? offered : ROOMS;
  const groups = [...new Set(listed.map((room) => room.group))];
  const dotOf = ({ group }: { group: string }) => FAMILY_DOTS[groups.indexOf(group) % FAMILY_DOTS.length];
  // Links name the page by its query alone: opened from disk, `./` is the folder, not the page.
  const link = (room: (typeof ROOMS)[number]) => {
    // A card shows the room's picture, its family and title (in a release, its number alone: see TITLES_AND_FAMILIES),
    // never its goal. With the filters by what the rooms are (ROOM_FILTERS), the rest (how many steps its solution
    // takes, what it tests, its tags) are in its tooltip, and the filters beside the cards narrow the list by each.
    const { fewest, most } = stepsOfRoom({ room });
    const details = ROOM_FILTERS ? esc([
      `${fewest === most ? fewest : `${fewest}–${most}`} step${most === 1 ? '' : 's'}`,
      ...(room.abilities ?? []).map((ability) => ABILITIES[ability]),
      ...tagsOf(room).map((t) => TAGS[t]),
    ].join(' · ')) : '';
    const tooltip = details ? ` title="${details}"` : '';
    // Over its title, its family with the family's dot, as the Mechanisms filter has it; none in a release.
    const family = TITLES_AND_FAMILIES ? `<small class="family" style="--dot: ${dotOf({ group: room.group })}">${esc(room.group)}</small>` : '';
    // Before its title, its number for good (see RoomFile), the same on every build, for a person to name it by; in a
    // release, the number alone (see TITLES_AND_FAMILIES).
    const number = room.number ? `<span class="number">#${room.number}</span> ` : '';
    const named = TITLES_AND_FAMILIES ? `${number}${room.title}` : esc(nameOf({ room }));
    const heading = `${family}<b>${named}</b>`;
    // Its picture, as the player first sees it, to find it by at a glance; a blank where it has none yet.
    const shown = pictureOf({ roomId: room.id });
    const picture = shown ? `<img src="${shown}" alt="" width="768" height="480" loading="lazy" decoding="async">` : '<i class="unshot"></i>';
    const dataFamily = esc(room.group);
    const dataAbilities = (room.abilities ?? []).join(' ');
    const dataLength = lengthOf({ room });
    // A room with variants links to each (&v=), in a release's list too while it is only tested, but for a release that
    // offers one of them, whose card links to that one as a room without variants does. Each link says how it has gone
    // for the list to be narrowed to: the room shows, with all its variants' links, if any of them is under the progress
    // chosen.
    const links = linksOf({ room, byRoom: done, byVariant: doneByVariant });
    const progresses = links.map(({ progress }) => progress);
    const dataProgress = (progress?: Standing) => progressOf({ progress }).join(' ');
    const href = ({ variant }: { variant: number | null }) => `?room=${addressOf({ room })}${variant === null ? '' : `&v=${variant}`}${keep}`;
    if (links.length === 1) {
      return `<a href="${href(links[0])}"${tooltip} data-room="${addressOf({ room })}" data-family="${dataFamily}" data-abilities="${dataAbilities}" data-length="${dataLength}" data-progress="${dataProgress(progresses[0])}">${picture}${mark(progresses[0])}<div class="about">${heading}</div></a>`;
    }
    const choices = links.map(({ variant, progress }) => {
      const said = variantSaid(progress);
      return `<a href="${href({ variant })}"${variantClass(progress)}${said ? ` title="${said}"` : ''} data-progress="${dataProgress(progress)}">Variant ${variant! + 1}</a>`;
    }).join('');
    return `<div class="room"${tooltip} data-room="${addressOf({ room })}" data-family="${dataFamily}" data-abilities="${dataAbilities}" data-length="${dataLength}">${picture}${roomMark({ progresses })}<div class="about">${heading}<div class="variants">${choices}</div></div></div>`;
  };
  // The cards in a grid, without a heading for each family: narrowed by anything else, a list in families would be in
  // pieces of a card or two. The tutorial's rooms are the one exception, in a group of their own over the puzzles, so
  // that a person sees where to start and where the puzzles begin. Within each, the cards still come family by family,
  // so that each card's dot shows where one family gives way to the next, but for a release's, which come in the order
  // it named them (inListOrder).
  const roomsInOrder = inListOrder({ rooms: listed });
  const tutorialRooms = roomsInOrder.filter((room) => TUTORIAL_ORDER.includes(room.id));
  const puzzleRooms = roomsInOrder.filter((room) => !TUTORIAL_ORDER.includes(room.id));
  const grid = ({ rooms }: { rooms: RoomFile[] }) => `<div class="rooms">${rooms.map((room) => link(room)).join('')}</div>`;
  const list = tutorialRooms.length && puzzleRooms.length
    ? `<section class="group"><h2>Tutorial</h2>${grid({ rooms: tutorialRooms })}</section>`
      + `<section class="group"><h2>Puzzles</h2>${grid({ rooms: puzzleRooms })}</section>`
    : grid({ rooms: roomsInOrder });
  // How the listed rooms have gone for this person, a room counted under each that any of its variants is. Each button
  // says what it narrows the list to (data-label), for the group it is in to say so while folded.
  const progressing = (key: string) => listed.filter((room) => progressByLink({ room }).some((progress) => progressOf({ progress }).includes(key)));
  const progressChoice = ({ key, label, count }: { key: string; label: string; count: number }) =>
    `<button data-progress="${key}" data-label="${esc(label)}">${label}<small>${count}</small></button>`;
  const progressChoices = progressChoice({ key: '', label: 'All', count: listed.length })
    + Object.entries(PROGRESS).map(([key, label]) => progressChoice({ key, label, count: progressing(key).length })).join('');
  // Above them all, the families, as the website's front page has them, each with its dot.
  const familyChoice = ({ family, label, count }: { family: string; label: string; count: number }) =>
    `<button data-family="${esc(family)}" data-label="${label}"${family ? ` style="--dot: ${dotOf({ group: family })}"` : ''}>${label}<small>${count}</small></button>`;
  const familyChoices = familyChoice({ family: '', label: 'All mechanisms', count: listed.length })
    + groups.map((group) => familyChoice({ family: group, label: esc(group), count: listed.filter((room) => room.group === group).length })).join('');
  // What solving the rooms takes, each ability with how many of the listed rooms take it.
  const abilityChoice = ({ ability, label, count }: { ability: string; label: string; count: number }) =>
    `<button data-ability="${ability}" data-label="${label}">${label}<small>${count}</small></button>`;
  const abilityChoices = abilityChoice({ ability: '', label: 'All', count: listed.length })
    + (Object.keys(ABILITIES) as Ability[]).map((ability) => abilityChoice({ ability, label: ABILITIES[ability], count: listed.filter((room) => room.abilities?.includes(ability)).length })).join('');
  // How long the listed rooms' solutions are, shortest first.
  const lengthChoice = ({ length, label, steps, count }: { length: string; label: string; steps?: string; count: number }) =>
    `<button data-length="${length}" data-label="${label}">${label}${steps ? ` <i>${steps} steps</i>` : ''}<small>${count}</small></button>`;
  const lengthChoices = lengthChoice({ length: '', label: 'All', count: listed.length })
    + (Object.keys(LENGTHS) as Length[]).map((length) => lengthChoice({
      length, label: LENGTHS[length], steps: { short: '1–3', medium: '4–8', long: '9+' }[length],
      count: listed.filter((room) => lengthOf({ room }) === length).length,
    })).join('');
  // The filters, in a column beside the cards that stays in view as they scroll: what the rooms test open, and the rest
  // folded shut, each saying on its heading what is chosen in it, and opened at the start where something is. Without
  // the filters by what the rooms are (ROOM_FILTERS), how far this person has got is open instead.
  const facet = ({ kind, title, choices, folded }: { kind: string; title: string; choices: string; folded: boolean }) => folded
    ? `<details class="facet"><summary>${title}<em></em></summary><div class="filter ${kind}">${choices}</div></details>`
    : `<div class="facet"><h3>${title}</h3><div class="filter ${kind}">${choices}</div></div>`;
  const filter = '<nav class="facets">'
    + (ROOM_FILTERS
      ? facet({ kind: 'ability', title: 'Ability', choices: abilityChoices, folded: false })
        + facet({ kind: 'length', title: 'Solution length', choices: lengthChoices, folded: true })
        + facet({ kind: 'family', title: 'Mechanisms', choices: familyChoices, folded: true })
      : '')
    + facet({ kind: 'progress', title: 'Your progress', choices: progressChoices, folded: ROOM_FILTERS })
    + '</nav>';
  const general = feedback({ room: null });
  // What is kept in this browser to send, folded shut at the top: each room's variant played or noted on each build (or
  // under each release's label, see seriesOf), newest first, with how it went (solved and in what time, or tried and for
  // how long), its rating, its notes, and under them the pictures of the notes written mid-room. It is what Download
  // results sends, but the notes on the whole, which are in their box beside it.
  const keptHtml = () => {
    type Kept = { room: string; variant: number; series: string; tries: number; played: number; solved: number | null; last: string; notes: string; rating: number | null; pictures: { at: string; note: string; picture: string }[] };
    const bySeries = new Map<string, Kept>();
    const keptOf = ({ room, variant, series }: { room: string; variant: number; series: string }) => {
      const key = `${series}:${room}:${variant}`;
      const kept = bySeries.get(key) ?? { room, variant, series, tries: 0, played: 0, solved: null, last: '', notes: '', rating: null, pictures: [] };
      bySeries.set(key, kept);
      return kept;
    };
    for (const attempt of attempts()) {
      const started = attempt.events.some((event) => event.kind === 'start');
      const noted = attempt.events.filter((event) => event.kind === 'note');
      if (!started && !noted.length) continue;
      const kept = keptOf({ room: attempt.room, variant: attempt.variant ?? 0, series: seriesOf(attempt.build) });
      if (started) kept.tries++;
      kept.played += attempt.clock;
      // The timer at the first solve, which went on from the attempts before it.
      if (attempt.solved && kept.solved === null) kept.solved = (attempt.timerStart ?? 0) + attempt.solved.clock;
      if (attempt.opened > kept.last) kept.last = attempt.opened;
      for (const event of noted) if (event.picture) kept.pictures.push({ at: minutes(event.clock ?? 0), note: event.note ?? '', picture: event.picture });
    }
    for (const entry of feedbacks()) {
      if (entry.room === null || (!entry.notes.trim() && entry.rating === null)) continue;
      const kept = keptOf({ room: entry.room, variant: entry.variant ?? 0, series: seriesOf(entry) });
      kept.notes = entry.notes.trim();
      kept.rating = entry.rating;
      if ((entry.edited ?? '') > kept.last) kept.last = entry.edited ?? '';
    }
    const rows = [...bySeries.values()].sort((first, second) => second.last.localeCompare(first.last));
    const noted = rows.filter((kept) => kept.notes || kept.pictures.length).length;
    const row = (kept: Kept) => {
      const room = roomById(kept.room), variants = room ? variantCount(room) : 1;
      const name = `${esc(room ? nameOf({ room }) : kept.room)}${variants > 1 ? `, variant ${kept.variant + 1}` : ''}`;
      const went = kept.solved !== null ? `<i class="solved">Solved in ${minutes(kept.solved)}</i>`
        : kept.tries ? `Tried, ${minutes(kept.played)} played` : 'Not started';
      const tries = kept.tries > 1 ? `<small>${kept.tries} tries</small>` : '';
      const earlier = kept.series === seriesOf(BUILD) ? '' : '<small>an earlier build</small>';
      const pictures = kept.pictures.map(({ at, note, picture }) => `<img src="${picture}" alt="" title="${esc(`${at} ${note}`)}">`).join('');
      return `<tr>
        <th><a href="?room=${encodeURIComponent(room ? addressOf({ room }) : kept.room)}${variants > 1 ? `&v=${kept.variant}` : ''}${keep}">${name}</a>${earlier}</th>
        <td>${went}${tries}</td>
        <td>${kept.rating ? `${kept.rating} of 5` : ''}</td>
        <td>${kept.notes ? `<div class="said">${esc(kept.notes)}</div>` : ''}${pictures ? `<div class="pictures">${pictures}</div>` : ''}</td>
      </tr>`;
    };
    return `<details class="kept" data-kept>
      <summary>Kept here to send: ${rows.length ? `${rows.length} ${rows.length === 1 ? 'room' : 'rooms'}, ${noted} with notes` : 'nothing yet'}</summary>
      ${rows.length ? `<table><tr><th>Room</th><th>How it went</th><th>Rating</th><th>Notes</th></tr>${rows.map(row).join('')}</table>` : ''}
    </details>`;
  };
  // How full the browser's room for results is, as a bar that goes from green through amber to red as it fills, and
  // alarms from 80%, so a person sends their results and clears them well before the browser refuses to keep their play.
  // Once it has refused, in a room (which comes back here with &full) or here, it alarms whatever the bar says, as the
  // room the browser keeps is only about what the bar takes it to be.
  const storageHtml = () => {
    const full = used();
    const alarm = 0.8;
    const alarming = storageRefused || full > alarm;
    const hue = storageRefused ? 0 : Math.round(120 * Math.min(1, Math.max(0, (alarm - full) / 0.5)));
    const megabytes = (full * ROOM_FOR / 1e6).toFixed(1);
    const taken = storageRefused ? 1 : Math.min(1, full);
    const said = WEBSITE
      ? storageRefused ? 'The browser\'s room for your play is full: it would not save any more of it.'
        : `Your play takes up ${Math.round(full * 100)}% of the browser's room for it (${megabytes} of about ${ROOM_FOR / 1e6} MB).`
      : storageRefused ? 'The browser\'s room for your results is full: it would not save any more of your play.'
        : `Your results take up ${Math.round(full * 100)}% of the browser's room for them (${megabytes} of about ${ROOM_FOR / 1e6} MB).`;
    // On the website nothing is sent to us, so the only way to make room is to clear it.
    const urging = WEBSITE ? (storageRefused || full > 0.7 ? 'Clear it here before playing on: the rooms you have solved stay marked.' : '')
      : storageRefused ? 'Download your results, email them, then clear them here before playing on.'
      : full > alarm ? 'Almost full: what you play next may not be kept. Download your results, email them, then clear them here before playing on.'
      : full > 0.7 ? 'Download your results, email them, then clear them here before playing on.'
      : full > 0.5 ? 'Over half full: download and email your results soon.'
      : '';
    return `<div class="storage${alarming || full > 0.7 ? ' warn' : ''}${alarming ? ' alarm' : ''}">
      <div class="bar"><i style="width: ${(taken * 100).toFixed(1)}%; background: hsl(${hue}, 60%, 42%)"></i></div>
      <small>${said} ${urging}</small>
    </div>`;
  };
  // On the website nothing goes back to us: no name, notes or download, and a way back to the website's front page. What
  // the browser keeps marks the rooms this person has solved; how full it is shows only once it is half full, with the
  // way to clear it. A visitor with no mouse is told the rooms need one.
  const touchOnly = !matchMedia('(any-pointer: fine)').matches;
  const panel = WEBSITE
    ? `${touchOnly ? '<p class="touch">Flint is played with a mouse and keyboard: open this page on a computer to play.</p>' : ''}
      ${storageRefused || used() > 0.5 ? `<div class="results">${storageHtml()}<div class="line"><button data-clear>Clear</button></div></div>` : ''}`
    : `<div class="results">
      <div class="line"><input data-name placeholder="Your name" value="${esc(tester().name)}"><button data-download>Download results</button></div>
      <div class="line meter">${storageHtml()}<button data-load title="Mark the rooms you played in results you downloaded before">Load</button><input type="file" data-load-file accept=".json,application/json" multiple hidden><button data-clear>Clear</button></div>
      <textarea data-general rows="2" placeholder="Anything else to tell us">${esc(general.notes)}</textarea>
      ${keptHtml()}
    </div>`;
  // On the website, the way back to its front page, at the top of the filters: held in the front page, the whole window.
  const home = WEBSITE ? `<a class="home" href="../"${EMBEDDED ? ' target="_top"' : ''}>← More about Flint</a>` : '';
  // The filters down the left, from the top; beside them the panel, if there is one, then what the list is narrowed
  // to, if anything, and the rooms.
  const top = panel.trim() ? `<header class="top">${panel}</header>` : '';
  app.innerHTML = `<div class="menu"><div class="browse${top ? '' : ' bare'}">
    ${top}
    ${filter.replace('<nav class="facets">', () => `<nav class="facets">${home}`)}
    <div class="listing"><div class="shown" hidden></div>${list}<p class="none" hidden>No room is in all of these at once.</p></div>
  </div></div>`;
  // A picture that will not load (a room shot since this page was built, or a build opened away from the pictures)
  // gives way to the blank a room without one has. An error does not bubble, so it is caught on its way down.
  app.querySelector('.menu')!.addEventListener('error', (event) => {
    if (event.target instanceof HTMLImageElement) event.target.replaceWith(Object.assign(document.createElement('i'), { className: 'unshot' }));
  }, true);
  // A room shows if it is of the family chosen and, as far as this person has got, is under the progress chosen; a room
  // with variants shows, with all its variants' links, if any of them is.
  let chosenProgress = filteredProgress();
  const keptFamily = filteredFamily();
  let chosenFamily = keptFamily && groups.includes(keptFamily) ? keptFamily : null;
  let chosenAbility = filteredAbility();
  let chosenLength = filteredLength();
  const show = () => {
    for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-ability]')) b.classList.toggle('chosen', b.dataset.ability === (chosenAbility ?? ''));
    for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-length]')) b.classList.toggle('chosen', b.dataset.length === (chosenLength ?? ''));
    for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-family]')) b.classList.toggle('chosen', b.dataset.family === (chosenFamily ?? ''));
    for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-progress]')) b.classList.toggle('chosen', b.dataset.progress === (chosenProgress ?? ''));
    const progressed = (link: HTMLElement) => chosenProgress === null || link.dataset.progress!.split(' ').includes(chosenProgress);
    for (const a of app.querySelectorAll<HTMLElement>('[data-room]')) {
      const ofFamily = chosenFamily === null || a.dataset.family === chosenFamily;
      const ofAbility = chosenAbility === null || a.dataset.abilities!.split(' ').includes(chosenAbility);
      const ofLength = chosenLength === null || a.dataset.length === chosenLength;
      a.hidden = !ofFamily || !ofAbility || !ofLength || (a.dataset.progress !== undefined ? !progressed(a) : ![...a.querySelectorAll<HTMLElement>('[data-progress]')].some(progressed));
    }
    // A group (the tutorial, or the puzzles) with none of its rooms showing goes, heading and all.
    for (const group of app.querySelectorAll<HTMLElement>('.listing section.group')) group.hidden = !group.querySelector('[data-room]:not([hidden])');
    // The choices into the address, for the list to be linked to and shared as it is narrowed; the room come back from
    // (see below) is left out of it, so that a reload or a link shared opens at the top.
    const narrowed = { ability: chosenAbility, length: chosenLength, family: chosenFamily, progress: chosenProgress };
    const here = new URLSearchParams(location.search);
    for (const [name, value] of Object.entries(narrowed)) { if (value) here.set(name, value); else here.delete(name); }
    here.delete('from');
    const query = here.toString();
    if (query !== location.search.slice(1)) history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
    // A folded group says on its heading what is chosen in it, if anything but All.
    for (const facet of app.querySelectorAll<HTMLDetailsElement>('details.facet')) {
      const chosen = facet.querySelector<HTMLElement>('button.chosen:not([data-progress=""]):not([data-family=""]):not([data-length=""])');
      facet.querySelector('summary em')!.textContent = chosen?.dataset.label ?? '';
    }
    // Over the rooms, whenever the list is narrowed at all, how many of them show and by what, each a button that
    // undoes it, and one that undoes them all: choices kept for the tab, made in another visit or several at once, are
    // never left to look like rooms gone missing. With none shown, it says so.
    const narrowing = narrowingSaid({ narrowing: narrowed });
    const showing = app.querySelectorAll('.listing [data-room]:not([hidden])').length;
    const shown = app.querySelector<HTMLElement>('.listing .shown')!;
    shown.hidden = narrowing.length === 0;
    shown.innerHTML = `<span>Showing <b>${showing}</b> of ${listed.length} rooms</span>`
      + narrowing.map(({ filter, group, label }) => `<button data-unset="${filter}"><small>${group}</small>${esc(label)}<span aria-hidden="true">✕</span></button>`).join('')
      + (narrowing.length > 1 ? '<button data-unset="all" class="all">Clear all</button>' : '');
    app.querySelector<HTMLElement>('.listing .none')!.hidden = showing > 0;
  };
  app.querySelector('.listing .shown')!.addEventListener('click', (event) => {
    const filter = (event.target as HTMLElement).closest<HTMLElement>('button[data-unset]')?.dataset.unset;
    if (!filter) return;
    if (filter === 'ability' || filter === 'all') { chosenAbility = null; keepChoice({ key: ABILITY_FILTER, choice: null }); }
    if (filter === 'length' || filter === 'all') { chosenLength = null; keepChoice({ key: LENGTH_FILTER, choice: null }); }
    if (filter === 'family' || filter === 'all') { chosenFamily = null; keepChoice({ key: FAMILY_FILTER, choice: null }); }
    if (filter === 'progress' || filter === 'all') { chosenProgress = null; keepChoice({ key: PROGRESS_FILTER, choice: null }); }
    show();
  });
  for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-length]')) {
    b.addEventListener('click', () => {
      chosenLength = (b.dataset.length || null) as Length | null;
      keepChoice({ key: LENGTH_FILTER, choice: chosenLength });
      show();
    });
  }
  for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-ability]')) {
    b.addEventListener('click', () => {
      chosenAbility = (b.dataset.ability || null) as Ability | null;
      keepChoice({ key: ABILITY_FILTER, choice: chosenAbility });
      show();
    });
  }
  for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-family]')) {
    b.addEventListener('click', () => {
      chosenFamily = b.dataset.family || null;
      keepChoice({ key: FAMILY_FILTER, choice: chosenFamily });
      show();
    });
  }
  for (const b of app.querySelectorAll<HTMLElement>('.filter button[data-progress]')) {
    b.addEventListener('click', () => {
      chosenProgress = b.dataset.progress || null;
      keepChoice({ key: PROGRESS_FILTER, choice: chosenProgress });
      show();
    });
  }
  show();
  for (const facet of app.querySelectorAll<HTMLDetailsElement>('details.facet')) facet.open = facet.querySelector('summary em')!.textContent !== '';
  // Come back from a room (its All rooms link says which, as ?from=), the list opens where that room is, for a person
  // going down the rooms to carry on from it, if it still shows.
  const cameFrom = address.get('from');
  if (cameFrom) app.querySelector(`.listing [data-room="${CSS.escape(cameFrom)}"]:not([hidden])`)?.scrollIntoView({ block: 'center' });
  if (!WEBSITE) {
    const name = app.querySelector<HTMLInputElement>('[data-name]')!;
    name.addEventListener('input', () => setName(name.value.trim()));
    const notes = app.querySelector<HTMLTextAreaElement>('[data-general]')!;
    notes.addEventListener('input', () => general.write(notes.value));
    app.querySelector('[data-download]')!.addEventListener('click', () => {
      if (!name.value.trim()) { name.focus(); name.classList.add('needed'); return; }
      download(offered.map((r) => r.id));
    });
    // Results downloaded before, loaded, mark the rooms played in them as Clear keeps them: for a person whose browser
    // has lost the marks, or who plays on in another browser.
    const loadFile = app.querySelector<HTMLInputElement>('[data-load-file]')!;
    app.querySelector('[data-load]')!.addEventListener('click', () => loadFile.click());
    loadFile.addEventListener('change', async () => {
      const files = [...(loadFile.files ?? [])];
      const texts = await Promise.all(files.map((file) => file.text()));
      const unread = files.filter((_, index) => !load({ text: texts[index] }));
      if (unread.length) alert(`Not a results file from Flint: ${unread.map((file) => file.name).join(', ')}`);
      menu();
    });
  }
  // On the website, there only once the browser's room is half full.
  app.querySelector('[data-clear]')?.addEventListener('click', () => {
    const question = WEBSITE ? 'Clear all your play from this browser? The rooms you have solved stay marked.'
      : 'Clear all your results from this browser? Only do this once you have emailed us the downloaded file.';
    if (!confirm(question)) return;
    clear();
    // The browser has room again: the address no longer says it refused.
    storageRefused = false;
    const address = new URLSearchParams(location.search);
    address.delete('full');
    const query = address.toString();
    history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
    menu();
  });
  // The browser refusing a name or a note here alarms too.
  onRefused(() => {
    storageRefused = true;
    const storage = app.querySelector('.storage');
    if (storage) storage.outerHTML = storageHtml();
  });
}

async function play(address: string): Promise<void> {
  const file = roomOfAddress({ address });
  if (!file) { menu(); return; }
  await initPhysics();
  // Which version of a room with variants: the one the address names (&v=, as an automated player and screenshots do),
  // else the one a release offers, else the first. One at random would give a person a new version each time
  // they reopened the room, and their tries on different versions would be counted together.
  const named = params.get('v');
  const variant = named !== null ? Number(named) : variantsOffered({ roomId: file.id, count: variantCount(file) })[0];
  const desc = describe(file, variant);
  // In a release, the room goes by its number, in the room as on the list (see TITLES_AND_FAMILIES).
  desc.title = nameOf({ room: file });
  // The notes say how the room's parts behave, which is much of what a player is meant to find out, so they are a
  // hint asked for with &notes. Without it a person's help card, and an agent, give none.
  if (!params.has('notes')) desc.notes = undefined;
  // Whether the goal is hidden: it is, unless the room keeps it.
  const goalHidden = hidesGoal({ file });
  const sim = new Sim(desc);
  const view = buildView(desc);
  const { renderer, player } = stage(desc, view, () => sim);
  // A person's play is recorded, and an agent's, which the agent's driver keeps; a screenshot's is not, nor a website
  // visitor's, whose play the website keeps nothing of.
  const agentMode = params.has('agent');
  const recorded = !params.has('shot') && (!WEBSITE || agentMode);
  const position = offered.indexOf(file);
  // A person's timer goes on from their time on the room before, on this build or under its release's label, so that
  // it shows all their time on it however often they come back (see timerStart).
  const timerFrom = recorded && !agentMode ? timerStart({ room: file.id, variant }) : 0;
  const rec = recorded ? new Recorder(file.id, variant, sim, BUILD.rooms && position >= 0 ? position + 1 : null, agentMode) : null;
  // Played with its goal hidden, or its timer going on from before, the record says so, from the start.
  if (rec && goalHidden) rec.attempt.goalHidden = true;
  if (rec && timerFrom) rec.attempt.timerStart = timerFrom;
  if (rec && (goalHidden || timerFrom)) rec.save();
  // Hints, for a person only: once turned on, holding H lights what to do next, from the room's own solution, played
  // out of sight the first time one is asked for; Shift-H plays the solution from above the room while the room and the
  // clock wait. Turning hints on, and each showing of the solution, is asked first.
  const hints = (HINTS || params.has('hints')) && !agentMode && !params.has('shot');
  // Notes and a rating, asked of a person only, not on the website, on the variant they are playing.
  const roomFeedback = rec && !agentMode && !WEBSITE ? feedback({ room: file.id, variant, onRate: (rating) => rec.log('rate', { rating }) }) : undefined;
  // Where the room stands in the tutorial as this page offers it, for the display to say so (Tutorial 3 of 11), or
  // nothing in a puzzle room.
  const tutorialOffered = offered.filter((room) => TUTORIAL_ORDER.includes(room.id));
  const lesson = tutorialOffered.indexOf(file);
  const tutorial = lesson >= 0 ? { lesson: lesson + 1, of: tutorialOffered.length } : undefined;
  const hud = new Hud(desc, roomFeedback, hints, keep, { goalHidden, tutorial, address: addressOf({ room: file }) });
  let solution: Solution | null = null;
  const solve = () => (solution ??= playSolution(desc, solutionOf(file, variant)));
  /**
   * Working the solution out plays it through out of sight, on the page's one thread: a fraction of a second in most
   * rooms, but 3.5 s in Clutch pack, and longer in Safari, which can call the page unresponsive. So the first
   * time it is wanted, for a hint or to watch, the page says so, lets that be drawn, and works it out two frames
   * later; then `then`.
   */
  let solving = false;
  const afterSolving = ({ then }: { then: () => void }) => {
    if (solution) { then(); return; }
    if (solving) return;
    solving = true;
    hud.hint('Working out the solution…');
    requestAnimationFrame(() => requestAnimationFrame(() => { solve(); solving = false; then(); }));
  };
  /**
   * A hint asked for comes once the room is at rest, or HINT_WAIT steps on, since some rooms never quite stop (a pan
   * swinging on, balls spinning where they lie) and are near enough at rest by then, but not before every clicked part
   * has come to its stop (see Sim.partsArrived), so that in Stacked drums, a crank winding its twelve turns, two
   * seconds a turn, has no hint seven turns in say to wind some back. One given stays lit until an action is done,
   * and then, as near at rest, stays only if it still lights the same thing (a part to click again, or the copy of a
   * piece just taken to move it there), saying it afresh (see stillLit).
   */
  const HINT_WAIT = 120;
  let asked = false, recheck = false, since = 0, lit: Lit | null = null;
  /** The room's count of actions when the lit hint was last given or said afresh. */
  let litActions = 0;
  /** Light what a hint points at, or nothing: in the view, and for the player, who puts a piece aimed at its copy there. */
  const light = ({ shown }: { shown: Lit | null }) => { lit = shown; view.setHint(shown); player.hintCopy = shown?.put ?? null; };
  /**
   * A hint to click the lit part: which way and how many times (see Hint), and what it says without a spot to click,
   * kept to light the spot to drag the part from that way from where the player stands, and show the way with a
   * gliding hand (`hintDragAt`, the spot; see Player.dragFrom); or for a part that is not dragged, the spot where a
   * click works it that way and which button there (see Player.pushSpot); again as they move (see SPOT_EVERY).
   */
  let hintClicks: Hint['clicks'] | null = null, hintSaid = '', spotAge = 0, hintDragAt: Vec3 | null = null;
  const SPOT_EVERY = 0.25;
  const sayHint = ({ told }: { told: Hint }): string => {
    hintClicks = told.lit?.handle ? told.clicks ?? null : null;
    hintSaid = told.say;
    return spotHint();
  };
  const spotHint = (): string => {
    spotAge = 0;
    const dragged = lit?.handle && hintClicks ? player.dragFrom({ handleId: lit.handle, way: hintClicks.way }) : null;
    hintDragAt = dragged?.at ?? null;
    const spot = !dragged && lit?.handle && hintClicks ? player.pushSpot({ handleId: lit.handle, way: hintClicks.way }) : null;
    view.setHintSpot(dragged ?? (spot && { at: spot.at, normal: spot.normal }));
    const said = dragged && hintClicks ? dragsFromSpot({ times: hintClicks.times })
      : spot && hintClicks ? clicksAtSpot({ button: spot.button, times: hintClicks.times }) : hintSaid;
    hud.hint(said);
    return said;
  };
  const unlight = () => { light({ shown: null }); recheck = false; hud.hint(null); hintClicks = null; hintDragAt = null; view.setHintSpot(null); };
  /** Whether this person has turned hints on in this room, saying yes on the card that asks. */
  let hintsOn = false;
  /**
   * How many hints they have been given here, and whether they have watched the solution: the more help, the less the
   * robot celebrates.
   */
  const help: Help = { hints: 0, watched: false };
  /**
   * Then holding H fills a bar, as holding R does, and when it is full the next hint comes. Once, until H is let go:
   * each hint is held for afresh, so none comes by a slip of the finger.
   */
  let holding: { held: number } | null = null;
  window.addEventListener('keyup', (e) => { if (e.code === 'KeyH') holding = null; });
  window.addEventListener('blur', () => { holding = null; });
  const askHint = () => { unlight(); asked = true; since = sim.ran; hud.hint('Wait for the room to stop moving.'); };
  // The point in the solution the last hint was found at: of two points the solution stood alike at, the next hint goes
  // on from the later (see hint's `since`).
  let hintedPoint: number | undefined;
  const giveHint = () => {
    // The first waits for the solution to be worked out, saying so; the loop asks again once it is (see afterSolving).
    if (!solution) { afterSolving({ then: () => {} }); return; }
    asked = false;
    const { told: h, point } = hintAndPoint({ sol: solve(), desc, now: standingOf(sim, true), fits: putFits({ sim }), since: hintedPoint });
    hintedPoint = point;
    light({ shown: h.lit });
    litActions = sim.actions;
    const said = sayHint({ told: h });
    help.hints++;
    rec?.log('hint', { told: said, lit: h.lit ?? undefined });
  };
  const checkHint = () => {
    recheck = false;
    const { told: h, point } = hintAndPoint({ sol: solve(), desc, now: standingOf(sim, true), fits: putFits({ sim }), since: hintedPoint });
    hintedPoint = point;
    if (!stillLit({ shown: lit, now: h.lit })) { unlight(); return; }
    light({ shown: h.lit });
    sayHint({ told: h });
  };
  /**
   * U, for an undo (see Sim.undo): said first, and done once the saying has been drawn, since playing the room again up
   * to the action it takes back can take a moment, and a page that stops without a word looks broken. One at a time:
   * a press while one is under way is let go.
   */
  let undoing = false;
  const undoSoon = () => {
    if (undoing || sim.solved) return;
    undoing = true;
    hud.tell({ text: 'Undoing…' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      undoing = false;
      const result = sim.undo();
      if (result.ok) hud.tell({ text: UNDONE });
      else hud.refused({ reason: result.reason });
      rec?.input('undo', result);
    }));
  };
  player.onInput = (e) => {
    if (e.kind === 'undo') { undoSoon(); return; }
    // A part pressed on and let go without a drag, and with more than two stops, says how it is worked (see
    // Player.letGo).
    if (e.kind === 'grab') hud.tell({ text: 'Drag it the way it should go' });
    // A part at the end of its travel says so, and which click brings it back: one with only two stops never gets
    // here, as the player's click works it back of itself (see Player.work); a dragged one, only that it goes no
    // further. So does a part or a piece out of the robot's reach, in a room with a reach of its own (RoomFile.reach).
    // A click that reached nothing it could work or take says so, the same whatever it was on (see inputRefusal).
    const refusal = inputRefusal({ kind: e.kind, result: e.result });
    if (refusal) hud.refused(refusal);
    rec?.input(e.kind, e.result);
  };
  let started = false, shownSolved = false, clock = 0;
  /** Set while a person has let go of the mouse mid-room, or watches the solution: the clock and the room stop. */
  let paused = false;
  /** Set once the browser refuses to keep what is played: the room stops for good, and only goes back to the list. */
  let storageFull = false;
  /** The solution, played in place of the room while a person watches it. */
  let show: Show | null = null, showing = false;
  const begin = () => { started = true; player.paused = false; hud.started(); rec?.log('start'); void renderer.domElement.requestPointerLock(); };
  // An agent plays turn by turn: the room only moves when it acts. It comes to rest before the agent's first look,
  // as it does before a person's first click, so the first view never shows a room still settling from how it was built.
  if (agentMode) sim.settle(12);
  if (params.has('shot') || agentMode) { started = true; player.paused = agentMode; if (agentMode) rec?.log('start'); } else {
    // A person starts with a click on the view, which catches the mouse; till then the room settles and the clock waits.
    hud.ready({ body: desc.body });
    renderer.domElement.addEventListener('click', () => { if (!started && !storageFull && !showing) begin(); });
  }

  // Letting go of the mouse mid-room (Escape, or switching away) pauses. The card stays up until the pointer is
  // caught again, since the browser can refuse to catch it straight after an Escape. Only a person ever has it caught.
  const recapture = () => { Promise.resolve(renderer.domElement.requestPointerLock()).catch(() => {}); };
  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === renderer.domElement;
    // A room whose play the browser will not keep is never caught again.
    if (storageFull) { if (locked) document.exitPointerLock(); return; }
    if (!locked && started && !shownSolved && !player.paused) {
      paused = player.paused = true;
      rec?.log('pause');
      if (!hud.helping) hud.paused(desc, recapture);
    } else if (locked && paused && !hud.noteOpen) {
      paused = player.paused = false;
      rec?.log('resume');
      hud.close();
    }
  });

  // H, before hints are on, asks to turn them on, and Shift-H asks to show the solution, on a card that stops the room
  // as the pause card does. Yes to hints gives the first; either way back is by the pause card, whose way back in
  // catches the mouse again, and tried at once too.
  const ask = (kind: 'hints' | 'solution') => {
    holding = null;
    paused = player.paused = true;
    rec?.log('pause');
    if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
    const back = () => { hud.paused(desc, recapture); recapture(); };
    hud.confirm(kind, () => {
      if (kind === 'solution') { hud.close(); watchSolution(); return; }
      hintsOn = true;
      askHint();
      back();
    }, back);
  };

  // The solution plays in place of the room, which stops with the clock as it does on the pause card. It plays of itself,
  // and a person can step back and on through it, a step at a time.
  const watchSolution = () => {
    // The first time, once it is worked out (see afterSolving), clearing the line that said so unless a hint is up.
    if (!solution) { afterSolving({ then: () => { if (!lit && !asked) hud.hint(null); watchSolution(); } }); return; }
    const s = (show ??= new Show(desc, solve(), { top: 100, bottom: 80 }));
    s.restart();
    showing = true;
    paused = player.paused = true;
    help.watched = true;
    rec?.log('solution');
    if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
    hud.showing({ play: playOrPause, backward: () => s.backward(), forward: () => s.forward(), again: () => s.restart(), back: backToRoom });
  };
  /** Pause the solution or play it on, or once it is over play it again. */
  const playOrPause = () => {
    if (show!.done) show!.restart();
    else show!.playing = !show!.playing;
  };
  // Back as from the help card: the pause card, whose way back in catches the mouse again, and tried at once too.
  const backToRoom = () => {
    if (!showing) return;
    showing = false;
    hud.shown();
    // Watched before starting: back to the room as it was, still waiting for the first click.
    if (!started) { paused = false; player.paused = true; return; }
    hud.paused(desc, recapture);
    recapture();
  };
  window.addEventListener('resize', () => show?.frame());

  /**
   * The view as drawn last, with the crosshair on it, as a JPEG at `quality` and `width` pixels wide at most (else the
   * view's own): the frames an agent is shown, and the picture a person's note keeps.
   */
  const pictureOfView = ({ width, quality }: { width?: number; quality: number }) => {
    const src = renderer.domElement, out = document.createElement('canvas');
    const scale = width ? Math.min(1, width / src.width) : 1;
    out.width = Math.round(src.width * scale); out.height = Math.round(src.height * scale);
    const g = out.getContext('2d')!;
    g.drawImage(src, 0, 0, out.width, out.height);
    const r = Math.round(out.height * 0.022), cx = out.width / 2, cy = out.height / 2;
    g.lineWidth = Math.max(2, r / 6);
    g.strokeStyle = 'rgba(40, 30, 25, 0.5)'; g.beginPath(); g.arc(cx, cy, r + g.lineWidth, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, 0.9)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, Math.max(2, r / 5), 0, Math.PI * 2); g.fill();
    return out.toDataURL('image/jpeg', quality);
  };
  /**
   * A note on what is in view (N), for a person asked for notes: the room and its clock wait while it is written, as on
   * the pause card. It is kept in the record at that moment, with what the crosshair is on, the piece carried and a
   * small picture of the view as N was pressed, and its words go into the room's notes too, after the time, where the
   * pause and solved cards show them and the results send them. Back from it, the room plays on if the mouse is still
   * caught, else the pause card's way back in catches it.
   */
  const writeNote = (notes: RoomFeedback) => {
    const picture = pictureOfView({ width: 640, quality: 0.7 });
    const aim = player.aim();
    const aimed = aim?.handle ?? aim?.body ?? undefined, carried = sim.held() ?? undefined;
    const noteClock = timerFrom + clock, at = minutes(noteClock);
    paused = player.paused = true;
    const back = () => {
      if (!started) { paused = false; return; }
      if (document.pointerLockElement === renderer.domElement) { paused = player.paused = false; return; }
      rec?.log('pause');
      hud.paused(desc, recapture);
    };
    hud.noting({
      at,
      onKeep: (note) => {
        rec?.log('note', { note, clock: noteClock, aimed, carried, picture });
        notes.write(notes.notes.trim() ? `${notes.notes.trimEnd()}\n${at} ${note}` : `${at} ${note}`);
        hud.tell({ text: 'Note kept' });
        back();
      },
      onDrop: back,
    });
  };

  // ? brings up the help card and takes it down again (as does Esc, or its button). Mid-room it pauses, as letting go of
  // the mouse does; taken down, it leaves the pause card, whose way back in catches the mouse again, since the browser
  // may not catch it for a key.
  if (!agentMode && !params.has('shot')) {
    const closeHelp = () => {
      if (!hud.helping) return;
      if (!started) { hud.close(); return; }
      hud.paused(desc, recapture);
      recapture();
    };
    window.addEventListener('keydown', (e) => {
      if (shownSolved || storageFull) return;
      // Watching the solution, Space pauses it, ← and → step back and on through it, and Esc goes back to the room.
      if (showing) {
        if (e.code === 'Space') { e.preventDefault(); playOrPause(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); show!.backward(); }
        if (e.key === 'ArrowRight') { e.preventDefault(); show!.forward(); }
        if (e.key === 'Escape') backToRoom();
        return;
      }
      if (hud.confirming) return;
      // N, with no card up, writes a note on what is in view; its keystroke is the note's, not a letter in it.
      if (roomFeedback && e.code === 'KeyN' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && !hud.carded && !hud.noteOpen) {
        e.preventDefault();
        writeNote(roomFeedback);
        return;
      }
      if (hints && e.code === 'KeyH' && !e.repeat && started && !paused) {
        if (e.shiftKey) ask('solution');
        else if (!hintsOn) ask('hints');
        else holding = { held: 0 };
        return;
      }
      // Before the first click, Shift-H asks to show the solution too, and back from it is the room not yet started.
      if (hints && e.code === 'KeyH' && e.shiftKey && !e.repeat && !started && !hud.helping) {
        hud.confirm('solution', () => { hud.close(); watchSolution(); }, () => hud.close());
        return;
      }
      if (e.key === 'Escape' && hud.helping) { closeHelp(); return; }
      if (e.key !== '?') return;
      if (hud.helping) { closeHelp(); return; }
      hud.help(desc, closeHelp);
      if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
    });

    // Once the browser refuses to keep what is played (storage full: see record.ts), the room and the clock stop for
    // good, the solution too if it is playing, under a card that only goes back to the list, to send the results and
    // clear them. A room played on there would be lost.
    onRefused(() => {
      storageFull = true;
      holding = null;
      paused = player.paused = true;
      if (showing) { showing = false; hud.shown(); }
      if (document.pointerLockElement === renderer.domElement) document.exitPointerLock();
      hud.storageFull();
    });
  }

  // Next room: the room list's next link after this one, solved or not, as the list is narrowed in this tab, so that
  // it goes where the list would: the next of this room's variants the page offers, else the first the list shows of
  // the next room's. None after the last.
  const nextInList = (): NextInList => {
    const narrowing = keptNarrowing();
    const byRoom = standing();
    const byVariant = standing({ keyOf: (played) => `${played.room}:${played.variant}` });
    const linksOfRoom = ({ room }: { room: RoomFile }) => linksOf({ room, byRoom, byVariant });
    const links = inListOrder({ rooms: offered }).flatMap((room) => linksOfRoom({ room }).map(({ variant }) => ({ room, variant })));
    const here = links.findIndex((link) => link.room === file && (link.variant ?? 0) === variant);
    const progressesOf = ({ room }: { room: RoomFile }) => linksOfRoom({ room }).map(({ progress }) => progress);
    const after = links.slice(here + 1).find((link) => listShows({ room: link.room, narrowing, progresses: progressesOf({ room: link.room }) }));
    const said = narrowingSaid({ narrowing });
    return {
      room: after ? { address: addressOf({ room: after.room }), variant: after.variant, title: nameOf({ room: after.room }), offered: linksOfRoom({ room: after.room }).length } : null,
      within: said.length ? said.map(({ group, label }) => `${group}: ${label}`).join('; ') : null,
    };
  };
  hud.offerNext({ nextInList });
  let last = performance.now(), acc = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (showing) {
      show!.update(dt);
      hud.playing({ playing: show!.playing, place: show!.place, atStart: show!.atStart, badge: show!.badge() });
      hud.update(timerFrom + clock, sim.actions);
      renderer.render(show!.view.scene, show!.camera);
      requestAnimationFrame(frame);
      return;
    }
    acc += dt;
    let n = 0;
    // An agent's room moves only when it acts, and a paused room not at all.
    const frozen = agentMode || paused;
    while (!frozen && acc >= DT && n < 6) { sim.step(); acc -= DT; n++; }
    if (n === 6 || frozen) acc = 0;
    // What the room has to tell of itself as it ran: a part held back short of where a click sent it, a pin sheared.
    for (const notice of sim.takeNotices()) hud.noticed({ notice });
    if (started && !shownSolved && !paused) clock += dt;
    if (paused || shownSolved) holding = null;
    if (holding && holding.held < 1) {
      holding.held = Math.min(1, holding.held + dt / HOLD);
      if (holding.held === 1) askHint();
    }
    hud.holding(holding?.held ?? null);
    if (lit && sim.actions !== litActions) { litActions = sim.actions; recheck = true; since = sim.ran; }
    if ((asked || recheck) && !paused && !shownSolved && (sim.atRest() || (sim.ran - since >= HINT_WAIT && sim.partsArrived()))) {
      if (asked) giveHint();
      else checkHint();
    }
    // An agent's frames are drawn when it acts, their animations (a refused piece's flash, the robot's reach) run on
    // the room's time there; the clock between actions moves nothing it sees, however long the agent takes, so a
    // replay draws the same frames.
    if (!agentMode) {
      player.update(dt);
      view.update(sim, dt);
    }
    // The spot to click a lit part at, found again as the player moves (see spotHint).
    if (hintClicks && lit?.handle && (spotAge += dt) >= SPOT_EVERY) spotHint();
    hud.update(timerFrom + clock, sim.actions, player.resetHeld);
    hud.puttingDown({ held: player.putHeld, back: player.putHeldBack });
    hud.turning(player.gimbal);
    hud.dragging(player.dragGuide);
    hud.glide(hintDragAt && hintClicks && lit?.handle ? player.dragStroke({ handleId: lit.handle, at: hintDragAt, way: hintClicks.way }) : null);
    const held = sim.held();
    hud.carrying({ shown: held !== null && !sim.tools?.has(held) && !player.gimbal, steps: !!held && !!desc.bodies.find((body) => body.id === held)?.turnsOnly });
    rec?.frame(player, clock);
    if (sim.solved && !shownSolved && started) {
      shownSolved = true;
      rec?.solved(clock);
      asked = false;
      unlight();
      // A person watches the robot celebrate before the card comes up, less the more help they had, and in a tutorial
      // room, which keeps the ceremony for the puzzle rooms, no more than a short hooray, with no balloons (see
      // celebratedAs); an agent and a screenshot do not. Unaided, it dances the next of its deck it has room for. The
      // mouse is let go at once, so that the balloons can be clicked. The card says the help they really had.
      const party = !agentMode && !params.has('shot');
      const celebrated = celebratedAs({ help, tutorial: tutorial !== undefined });
      let danced: Dance = 'bow';
      if (party) {
        document.exitPointerLock();
        const dances = keptDeck({ key: DANCE_DECK, all: DANCES }), hoorays = keptDeck({ key: HOORAY_DECK, all: HOORAYS });
        const endings = keptDeck({ key: ENDING_DECK, all: ENDINGS });
        const played = player.celebrate({
          help: celebrated, dances: tryOrder({ deck: dances, all: DANCES }), hoorays: tryOrder({ deck: hoorays, all: HOORAYS }), endings: tryOrder({ deck: endings, all: ENDINGS }),
          balloons: !tutorial,
        });
        if (played?.dance) { danced = played.dance; keepDeck({ key: DANCE_DECK, deck: dealAfter({ deck: dances, dealt: played.dance, all: DANCES }) }); }
        if (played?.hooray) keepDeck({ key: HOORAY_DECK, deck: dealAfter({ deck: hoorays, dealt: played.hooray, all: HOORAYS }) });
        if (played) keepDeck({ key: ENDING_DECK, deck: dealAfter({ deck: endings, dealt: played.ending, all: ENDINGS }) });
        hud.celebrate();
      }
      setTimeout(() => { document.exitPointerLock(); player.paused = true; hud.solved(timerFrom + clock, sim.actions, help); }, party ? cardAfter({ help: celebrated, dance: danced }) : 1200);
    }
    // An agent's frames are drawn as they are taken (capture, below), so drawing here too would only redraw a still
    // room sixty times a second: in software, in a headless browser, that takes four or five cores.
    if (!agentMode) renderer.render(view.scene, player.camera);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // The agent's interface (?agent): act on a token, getting the frames taken while the room moved, then observe it at rest.
  let drawnAt = sim.time;
  const frameNow = () => { player.update(0); view.update(sim, sim.time - drawnAt); drawnAt = sim.time; renderer.render(view.scene, player.camera); };
  // The frame with the crosshair drawn on it, as the player sees it: clicks act on what it is over. The record notes
  // each, since these are all of the room the agent ever sees, and whether the room was still moving.
  const capture = () => {
    frameNow();
    rec?.log('seen', sim.atRest() ? {} : { moving: true });
    // A JPEG, at a quality that keeps the outlines and handles clean: about half a PNG's bytes, keeping the frames sent
    // to an agent small.
    return pictureOfView({ quality: 0.85 });
  };
  // How far the agent has walked over the floor (see agentAct).
  let walked = 0;
  Object.assign(window, {
    agent: {
      // What a person is told about the room, without its title and family, which can give the crux away; with the goal
      // hidden, no goal.
      goal: goalHidden ? undefined : desc.goal,
      notes: desc.notes,
      // In a room with a body, what a person is told of it before they start (see Hud.ready).
      body: desc.body ? BODY_START : undefined,
      act: (token: string): AgentResult => {
        const c = parseToken(token);
        if (!c) return { token, ok: false, reason: 'no such token', solved: sim.solved, actions: sim.actions, frames: [], walked, told: [] };
        // A counted walk (forward 5) is its steps one after another, the room running on after each as after a token
        // of its own, so that it plays as that many tokens would; frames are taken only after the last, or after one
        // held back, where it stops.
        const stepCount = c.stepCount ?? 1;
        let r: { ok: boolean; reason?: string } = { ok: true }, frames: string[] = [];
        const told: string[] = [];
        for (let step = 1; step <= stepCount; step++) {
          const at = sim.ran, from = [player.x, player.z, player.ownYaw, player.pitch], putting = c.base === 'right_click' && sim.held() !== null;
          const { reached, walked: metres, ...done } = agentAct(c, sim, player);
          r = done;
          walked += metres;
          // Recorded as a person's click, drag, push or pull is: a miss if it reached nothing in the room.
          const kind = putting ? 'put' : isDrag({ command: c }) ? 'drag' : c.base;
          if (isCommand(c)) rec!.input(kind, reached ?? undefined);
          // Told what a person's screen would say of it under the crosshair (see player.onInput and undoSoon): why it
          // was refused, or that an undo took the room back.
          const refusal = isCommand(c) && c.base !== 'undo' ? inputRefusal({ kind, result: reached ?? undefined }) : null;
          const said = c.base === 'undo' ? (reached?.ok ? UNDONE : refusalSaid({ reason: reached?.reason })) : refusal && refusalSaid(refusal);
          if (said) told.push(said);
          const last = step === stepCount || !r.ok;
          frames = runOn(sim, last ? capture : undefined);
          // And what the room had to tell of itself as it ran on, as the page's loop tells a person: a part held back,
          // a pin sheared.
          told.push(...sim.takeNotices().map((notice) => NOTICED[notice.kind]));
          frameNow();
          rec!.moved(at, from, player);
          if (sim.solved) rec!.solved(clock);
          if (last || sim.solved) break;
        }
        return { token, ...r, solved: sim.solved, actions: sim.actions, frames, walked, told };
      },
      observe: capture,
      // For the agent's driver to keep with the run, never for the player: the record, and the replies that chose its
      // actions.
      attempt: () => rec!.record,
      reply: (said: string, asked: string[]) => rec!.log('reply', { said, asked }),
    },
  });

  // A small handle for scripted play and screenshots: the same actions a player's clicks resolve to.
  Object.assign(window, {
    game: {
      sim, player, desc,
      // In a room with a body, it goes there too, at once: for a screenshot, never in play.
      pose(x: number, z: number, look: [number, number, number]) { sim.body?.teleport({ at: [x, z] }); player.x = x; player.z = z; player.lookAt(look); },
      // The room's solution, or the steps given (for a picture of a room part way).
      replay: (steps?: SolutionStep[]) => replay(sim, steps ?? solutionOf(file, variant)),
      // The goal's outlines hidden, for a picture of what changes rather than where it must go: never in play.
      hideOutlines: () => view.scene.traverse((object) => { if (object.name === 'goal outline') object.visible = false; }),
      // The hint a person would be given now: what it says and lights.
      hint: () => hint(solve(), desc, standingOf(sim, true), { fits: putFits({ sim }) }),
      // The celebration for a person who had `help`, dancing `dance`, giving `hooray` and ending with `ending` if there
      // is room for each (else the bow, the cheer and the wave), and a frame drawn `dt` seconds on: for screenshots of
      // it, with the page's own loop stopped. What it played.
      celebrate: ({ help: had = { hints: 0, watched: false }, dance = 'bow', hooray = 'arms', ending = 'wave' }: { help?: Help; dance?: Dance; hooray?: Hooray; ending?: Ending } = {}) => {
        const played = player.celebrate({ help: had, dances: [dance], hoorays: [hooray], endings: [ending] });
        hud.celebrate();
        return played;
      },
      render: (dt = 0) => { player.update(dt); view.update(sim, dt); renderer.render(view.scene, player.camera); },
    },
  });
}
