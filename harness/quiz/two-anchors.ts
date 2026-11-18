//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Forecastle windlass's quiz: a handwheel on a deck turns one shaft, each end of which drives a chain wheel through a
// clutch thrown out by a tall lever, each chain running down to an anchor, one on the sea floor and one on a rock. The
// crux is that a wheel out of gear holds nothing: with both in, the anchor on the rock comes up first and stalls the
// handwheel with the other short, and a lever thrown drops its anchor back. The versions move the rock (right, left,
// right) and raise it (six, three, two clicks under the deck), so which anchor does what, and how far short, follow.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz } from '../quiz.ts';

type Side = 'left' | 'right';
const SIDES: readonly Side[] = ['left', 'right'];

/** The height of a body's origin as the room built it (an anchor's is at its foot). */
const builtHeight = ({ sim, body }: { sim: Sim; body: string }): number =>
  sim.desc.bodies.find((candidate) => candidate.id === body)!.at[1];

/** How far an anchor has risen since the room was built, in metres. */
const riseOf = ({ sim, side }: { sim: Sim; side: Side }): number =>
  sim.position(`${side} anchor`)[1] - builtHeight({ sim, body: `${side} anchor` });

/** Which anchor stands on the rock, by the side the rock stands on as the player first faces the deck (the room's +x
 * is the player's right). */
const rockSide = ({ sim }: { sim: Sim }): Side => (sim.position('ledge')[0] > 0 ? 'right' : 'left');
const otherSide = ({ side }: { side: Side }): Side => (side === 'left' ? 'right' : 'left');

/** An anchor's green outline under its hawse, where the goal has it. */
function outlineOf({ sim, side }: { sim: Sim; side: Side }) {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === `${side} anchor`);
  if (!outline) throw new Error(`no outline for the ${side} anchor`);
  return outline;
}

/** Whether an anchor is drawn right up to the deck: inside its green outline under its hawse, as the goal has it. */
const atDeck = ({ sim, side }: { sim: Sim; side: Side }): boolean => sim.insideOutline(outlineOf({ sim, side }).id);

/** Whether an anchor has risen far enough to be seen to (SEEN). */
const roseVisibly = ({ sim, side }: { sim: Sim; side: Side }): boolean => riseOf({ sim, side }) >= SEEN.metres;

/** Whether an anchor hangs off where it lay (a click raises it 10 cm: 6 cm or more), lies back where it lay (within
 * 2 cm), or neither, between the two. */
function hangsOrLies({ sim, side }: { sim: Sim; side: Side }): 'hangs' | 'lies' | 'between' {
  const rise = riseOf({ sim, side });
  if (rise >= 0.06) return 'hangs';
  return Math.abs(rise) < 0.02 ? 'lies' : 'between';
}

/** The options of a question that asks which anchors do something, named as they lie in the first view. */
const BY_ROCK = ['Only the anchor on the rock', 'Only the anchor on the sea floor', 'Both of the anchors', 'Neither of the anchors'];
/** Which of BY_ROCK's options holds, from whether the anchor on the rock and the anchor on the sea floor do it. */
function byRock({ rock, floor }: { rock: boolean; floor: boolean }): number {
  if (rock && floor) return 2;
  if (rock) return 0;
  return floor ? 1 : 3;
}

/** The colour a body is drawn in: its first part's own, or else its palette's colour for its role. */
function drawnIn({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const palette = paletteById(sim.desc.palette);
  const own = found.parts[0].color;
  if (own !== undefined) return colourIn({ palette, colour: own });
  return found.role === 'worked' ? palette.worked : found.role === 'cargo' ? palette.cargo : palette.fixed;
}

/** The hue (degrees), lightness and spread (0 to 1: the largest channel less the smallest) of a colour like '#ef8f5a'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number; spread: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
}

/** The player's eye where it first stands: the room's spawn, at eye height. */
const eyeAtSpawn = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/** How far the handwheel's rim stands from the shaft's axis (the room's WHEEL). */
const WHEEL_RIM = 0.2;

/**
 * The way to click the handwheel (a solution's signed `times`) that turns it with its top going away from the player
 * where it first stands, in the room as first found: the velocity of the rim's top for a click by the handle's way
 * (Sim.clickMotion), against the line of sight from the spawn's eye to it. By its top, not clockwise or not: the shaft
 * runs across the view, so the wheel is seen at a slant from its right, its top plainly going away or coming nearer
 * (cos 0.93 with the line of sight), its axis far from it (cos 0.29).
 */
function topAway({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('crank');
  const top = add(sim.position(crank.body), [0, WHEEL_RIM, 0]);
  const motion = sim.clickMotion({ handleId: crank.id, at: top });
  if (!motion) throw new Error('a click does not move the handwheel\'s top');
  const sight = sub(top, eyeAtSpawn({ sim }));
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the handwheel's top moves across the line of sight (cos ${away.toFixed(2)})`);
  return away > 0 ? 1 : -1;
}

/**
 * The way to click a tall lever (a solution's signed `times`) that swings its top toward the handwheel, in the room as
 * first found: the velocity of the lever's grip, near its top, for a click by the handle's way (Sim.clickMotion), along
 * the deck (the room's x, the player's left and right as it faces the deck) against the way from the grip to the
 * handwheel. Each lever leans out as first found and goes no further that way.
 */
function leverTopInward({ sim, side }: { sim: Sim; side: Side }): 1 | -1 {
  const lever = sim.handle(`${side} clutch`);
  const grip = add(sim.position(lever.body), rotate(sim.rotation(lever.body), lever.at));
  const motion = sim.clickMotion({ handleId: lever.id, at: grip });
  if (!motion) throw new Error(`a click does not move the ${side} lever`);
  // Plainly along the deck, not up or down: half its speed or more.
  const alongDeck = motion.velocity[0] / length(motion.velocity);
  if (Math.abs(alongDeck) < 0.5) throw new Error(`the ${side} lever's top does not swing along the deck (${alongDeck.toFixed(2)})`);
  return Math.sign(alongDeck) === Math.sign(sim.position('shaft')[0] - grip[0]) ? 1 : -1;
}

/** The handwheel clicked on from the start, turning its top away from the player, until it can raise nothing more: ten
 * clicks, two Shift-clicks, two actions. The anchor on the rock comes up to the deck after six, three or two, and
 * stalls it there. */
const tenClicks = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'crank', times: 10 * topAway({ sim }) }];

export default defineQuiz({
  room: 'two-anchors',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises anchors, so that weighing anchor picks out none by itself, and two of them bring both to
      // the deck, at once or each in turn, so that "both up to the deck", which reads as the natural goal, picks out
      // neither. The others: both level with the rock's top, or the deep one alone to the deck.
      options: [
        'Have both anchors up at the deck at once',
        'Have each anchor up at the deck in turn',
        'Have both anchors hang level with the rock\'s top',
        'Have only the anchor on the sea floor up at the deck',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: a green outline of each anchor hangs just under the deck where its chain goes up into it, both in view at once, and the room is solved when both anchors are drawn up into them together. Each in turn is the trap, played: the anchor on the rock comes up within ten clicks and stalls the handwheel, and the room is not solved; its lever thrown, it drops, and the other comes up four to eight clicks later, and still the room is not solved. The goal is "House both anchors in their hawse pipes."',
    },
    {
      id: 'handwheel-colour',
      kind: 'perception',
      text: 'What colour is the handwheel on the deck?',
      options: ['Orange', 'Yellow', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the spoked handwheel on the middle of the shaft is orange (the sunroom palette\'s worked colour, #ef8f5a), like the shaft and the two tall levers; the chain wheels\' sprockets are yellow and the iron dark grey.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, spread } = hueOf({ color: drawnIn({ sim, body: 'shaft' }) });
          if (spread < 0.15) return 2;
          if (hue >= 10 && hue < 40) return 0;
          if (hue >= 40 && hue <= 65) return 1;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'left-lever-then-wheel',
      kind: 'wiring',
      text: 'If you swing the left tall lever\'s top toward the handwheel, then click the handwheel once, turning its top away from you, which anchor rises?',
      options: BY_ROCK,
      answer: [0, 1, 0],
      witness: 'Two clicks, v1\'s first steps: the left lever, its top swung in toward the handwheel (the only way it goes from the start), throws the left chain wheel out of gear, so the handwheel, its top turned away from the player, raises only the right anchor, 10 cm. That is the anchor on the rock in v0 and v2, and the one on the sea floor in v1, where the rock stands under the left anchor. Turned the other way, the handwheel raises nothing: an anchor in gear lies where its chain is all out. The ways are checked in the simulator, by Sim.clickMotion for a click by the handle\'s way: the lever\'s grip moves along the deck toward the handwheel, and the wheel\'s top along the line of sight from the spawn\'s eye, away (cos 0.93). Both are the handle\'s way, +1, which the witness played when the question said "left-click".',
      check: {
        witness: ({ sim }) => [{ click: 'left clutch', times: leverTopInward({ sim, side: 'left' }) }, { click: 'crank', times: topAway({ sim }) }],
        read: ({ sim }) => {
          const rock = rockSide({ sim });
          return byRock({ rock: roseVisibly({ sim, side: rock }), floor: roseVisibly({ sim, side: otherSide({ side: rock }) }) });
        },
      },
    },
    {
      id: 'ten-clicks-which',
      kind: 'intervention',
      text: 'If you click the handwheel ten times, turning its top away from you, which anchor then reaches the deck?',
      options: ['The left anchor', 'The right anchor', 'Both anchors', 'Neither anchor'],
      answer: [1, 0, 1],
      witness: 'Ten clicks (two Shift-clicks, the obvious first try) with both clutches in as first found: both anchors rise 12 cm a click, so the one on the rock, which starts higher, comes up into its outline first (after six, three or two clicks) and stalls the handwheel. It is the right anchor in v0 and v2, the left in v1. Turned the other way, the handwheel raises nothing and neither comes up. The way is checked as in left-lever-then-wheel: Sim.clickMotion at the wheel\'s top, against the line of sight from the spawn\'s eye, says the handle\'s way (+1) turns it away, the way the witness played when the question said "left-click".',
      check: {
        witness: tenClicks,
        read: ({ sim }) => {
          const [left, right] = SIDES.map((side) => atDeck({ sim, side }));
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : 3;
        },
      },
    },
    {
      id: 'ten-clicks-floor-anchor',
      kind: 'intervention',
      text: 'If you click the handwheel ten times, turning its top away from you, where does the anchor on the sea floor end up?',
      options: [
        'It comes all the way up to the deck',
        'It hangs higher than the rock\'s top',
        'It hangs lower than the rock\'s top',
        'It has not moved off the sea floor',
      ],
      answer: [1, 2, 2],
      witness: 'Ten clicks (two Shift-clicks), the handwheel\'s top turned away from the player (the handle\'s way, +1, as Sim.clickMotion at its top says against the line of sight from the spawn\'s eye; the other way nothing moves): the handwheel stalls when the anchor on the rock reaches the deck, and the anchor on the sea floor has risen as many clicks as that one had to go, beside the rock under the other hawse. In v0 the rock\'s top is four clicks above the sea floor and the anchor is raised six, to hang wholly above it (its foot 24 cm higher); in v1 the rock\'s top is seven clicks up and it is raised three, to hang wholly below it (its foot 48 cm lower, its head 6 cm); in v2 the top is eight up and it is raised two (its foot 72 cm lower). It is named by where it lies, not by side: asked of the left anchor, the question itself would seem to say the left one is the deep one.',
      check: {
        witness: tenClicks,
        read: ({ sim }) => {
          const rock = rockSide({ sim }), floor = otherSide({ side: rock });
          if (atDeck({ sim, side: floor })) return 0;
          if (!roseVisibly({ sim, side: floor })) return 3;
          // Its foot against the rock's top, where the anchor on the rock lay: 24 cm above it, or 48 or 72 cm below,
          // split with 10 cm either way.
          const aboveRock = sim.position(`${floor} anchor`)[1] - builtHeight({ sim, body: `${rock} anchor` });
          if (aboveRock >= 0.1) return 1;
          return aboveRock <= -0.1 ? 2 : -1;
        },
      },
    },
    {
      id: 'wheel-then-right-lever',
      kind: 'hidden',
      text: 'If you click the handwheel once, turning its top away from you, then swing the right tall lever\'s top toward the handwheel, which anchors hang afterwards?',
      options: BY_ROCK,
      answer: [1, 0, 1],
      witness: 'Two clicks: the handwheel, its top turned away from the player, raises both anchors 10 cm, then the right lever, its top swung in toward the handwheel, throws the right chain wheel out of gear, and with nothing to hold it the right anchor runs back down to where it lay. The left stays hanging, still in gear: the anchor on the sea floor in v0 and v2, the one on the rock in v1, where the rock stands under the left anchor. Turned the other way, the handwheel raises nothing, and no anchor hangs. Both ways are the handle\'s, +1, as Sim.clickMotion says for each (checked as in left-lever-then-wheel), the way the witness played when the question said "left-click".',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: topAway({ sim }) }, { click: 'right clutch', times: leverTopInward({ sim, side: 'right' }) }],
        read: ({ sim }) => {
          const rock = hangsOrLies({ sim, side: rockSide({ sim }) }), floor = hangsOrLies({ sim, side: otherSide({ side: rockSide({ sim }) }) });
          if (rock === 'between' || floor === 'between') return -1;
          return byRock({ rock: rock === 'hangs', floor: floor === 'hangs' });
        },
      },
    },
  ],
});
