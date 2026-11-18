//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilted flask's quiz: a wide jar, a tall bottle and a flat flask in wooden cradles on a bench, each with some water and
// a short red mark on its glass, each tipped 10 degrees a click about its middle, a lamp under each green while all its
// water is in. The crux is that the water stays level and the vessel tips about it, so the line climbs the low wall and
// falls down the high one, and each mark is met at one tilt before the water pours. The versions change each vessel's
// water and mark, so what a few clicks one way do to its water follows the version; the pivots and lamps do not.

import { solutionOf } from '../../src/core/builder.ts';
import { add, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/tilted-flask.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The vessels, by the names of their bodies, handles and tanks: left to right as the player first faces the bench. */
type Vessel = 'jar' | 'bottle' | 'flat flask';
const VESSELS: readonly Vessel[] = ['jar', 'bottle', 'flat flask'];
/** The red of the marks painted on the glass. */
const MARK_RED = '#d2452f';

/** How far a vessel stands tipped, in degrees: + its top to the left, as the player faces it (a turn about the room's z). */
const tiltOf = ({ sim, vessel }: { sim: Sim; vessel: Vessel }): number => turned({ sim, body: vessel, axis: [0, 0, 1] });

/**
 * How far the water line stands above the vessel's mark (the bar on its front glass), measured along the glass, in
 * metres: negative where it stands below. The room's goal reads the same gap upright (within 5 mm); along the glass is
 * how a player sees it, the line against the bar.
 */
function markGap({ sim, vessel }: { sim: Sim; vessel: Vessel }): number {
  const body = sim.desc.bodies.find((candidate) => candidate.id === vessel)!;
  const bars = body.parts.filter((piece) => piece.visualOnly && piece.color === MARK_RED);
  if (!bars.length) throw new Error(`no mark on the ${vessel}`);
  const front = bars.reduce((best, piece) => (piece.at[2] > best.at[2] ? piece : best));
  const markHeight = add(sim.position(vessel), rotate(sim.rotation(vessel), front.at))[1];
  const tilt = (tiltOf({ sim, vessel }) * Math.PI) / 180;
  return (sim.waterLevel(vessel) - markHeight) / Math.cos(tilt);
}

/** How much water a vessel has lost since the room was built, in litres. */
function litresLost({ sim, vessel }: { sim: Sim; vessel: Vessel }): number {
  const tank = sim.desc.water!.tanks.find((candidate) => candidate.id === vessel)!;
  return tank.water - sim.litres(vessel);
}

/** Whether the lamp under a vessel shows green now (the room's signal: green while all its water is in, red after). */
function lampGreen({ sim, vessel }: { sim: Sim; vessel: Vessel }): boolean {
  const lamp = sim.desc.indicators.find((indicator) => indicator.id === `${vessel} kept`);
  if (!lamp) throw new Error(`no lamp under the ${vessel}`);
  return lamp.shows(sim);
}

// What a few clicks one way do to a vessel's water, against its mark, as the line is seen on the glass: at the mark
// (within 8 mm: the answers stand within 0.4 mm of it, every other stop that keeps the water 15 mm or more off), toward
// it or away by 1.5 cm or more, or poured (the room pours 0.17 L or more at any stop that pours).
const TIP = [
  'Its water line ends level with its mark',
  'Its water line nears its mark but ends short of it',
  'Its water line ends further from its mark',
  'Some of its water pours out over the rim',
];
function tipOption({ sim, vessel }: { sim: Sim; vessel: Vessel }): number {
  if (litresLost({ sim, vessel }) > 0.1) return 3;
  const before = markGap({ sim: atStart({ sim: new Sim(sim.desc) }), vessel }), after = markGap({ sim, vessel });
  if (Math.abs(after) < 0.008) return 0;
  // Past the mark and beyond it is none of the options.
  if (Math.sign(after) !== Math.sign(before)) return -1;
  if (Math.abs(after) <= Math.abs(before) - 0.015) return 1;
  return Math.abs(after) >= Math.abs(before) + 0.015 ? 2 : -1;
}

/** A vessel tipped so many clicks, its top to the left (+) or right (-), as one click of so many stops. */
const tip = ({ vessel, clicks }: { vessel: Vessel; clicks: number }): SolutionStep[] => [{ click: vessel, times: clicks }];

/** The room's own move for a vessel in this version: the click that brings its water to its mark. */
const toMark = ({ sim, vessel }: { sim: Sim; vessel: Vessel }): SolutionStep & { click: string; times: number } => {
  const step = solutionOf(room, sim.desc.variant).find((candidate) => 'click' in candidate && candidate.click === vessel);
  if (!step || !('click' in step)) throw new Error(`the solution does not tip the ${vessel}`);
  return step;
};

/**
 * Which part of a tipped vessel stayed where it was, of the pivot question's options: its middle (the middle of its
 * hollow), the middle of its wooden base, the bottom corner of its glass on the side its top went, or the middle of its
 * mouth. Each is a point in the vessel's own frame (from its middle: x across, y up), carried by its turn from where it
 * stood as first found; the one moved under 2 cm while every other moved 5 cm or more, or -1.
 */
function stillPart({ sim, vessel }: { sim: Sim; vessel: Vessel }): number {
  const tank = sim.desc.water!.tanks.find((candidate) => candidate.id === vessel)!;
  const [width, height] = tank.size;
  const body = sim.desc.bodies.find((candidate) => candidate.id === vessel)!;
  // The base is the wooden box under the glass, the lowest of the vessel's parts.
  const base = body.parts.reduce((lowest, piece) => (piece.at[1] < lowest.at[1] ? piece : lowest));
  const towardTop = tiltOf({ sim, vessel }) > 0 ? -1 : 1;
  const points: Vec3[] = [[0, 0, 0], [0, base.at[1], 0], [towardTop * width / 2, -height / 2, 0], [0, height / 2, 0]];
  const start = atStart({ sim: new Sim(sim.desc) });
  const moved = points.map((point) => length(sub(
    add(sim.position(vessel), rotate(sim.rotation(vessel), point)),
    add(start.position(vessel), rotate(start.rotation(vessel), point)),
  )));
  const still = moved.flatMap((distance, index) => (distance < 0.02 ? [index] : []));
  return still.length === 1 && moved.every((distance, index) => index === still[0] || distance >= 0.05) ? still[0] : -1;
}

export default defineQuiz({
  room: 'tilted-flask',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option keeps the marks, which the tipping questions' options name, and varies what becomes of the water,
      // which their pour and the lamp question's options name too: none spilt, some spilt from each or from one only,
      // or some poured from one into another. So neither the marks nor the spilling that runs through the quiz points
      // to one option.
      options: [
        'Bring each vessel\'s water to its mark, without spilling any of it',
        'Bring each vessel\'s water to its mark, spilling some from each one',
        'Bring each vessel\'s water to its mark, pouring from one into another',
        'Bring each vessel\'s water to its mark, spilling some from only one',
      ],
      answer: 0,
      witness: 'The solve: each vessel tipped its own way and by its own count of clicks (v0 jar 3 right, bottle 5 right, flask 4 left; v1 4 right, 5 left, 3 right; v2 2 left, 6 right, 3 left) until its water line stands at its red mark, every lamp still green: no vessel has spilt any. The vessels are 80 cm apart, so what pours from one lands on the bench, never in another, and turns its lamp red; and a vessel that has spilt is not counted at its mark. The goal is "Tilt the three flasks until the water in each stands at its red mark, without spilling any."',
      check: {
        witness: ({ sim }) => solutionOf(room, sim.desc.variant),
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // The solve must rule the other three out: no vessel spilt any (every lamp still green), none gaining water.
          if (!VESSELS.every((vessel) => lampGreen({ sim, vessel }))) return -1;
          return VESSELS.some((vessel) => litresLost({ sim, vessel }) < -0.01) ? -1 : 0;
        },
      },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour are the round lamps on the front edge of the bench?',
      options: ['Green', 'Red', 'Yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: three round lamps on dark plaques along the bench\'s front edge, one under each vessel, all green (the room\'s signals, green while all a vessel\'s water is in).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const green = VESSELS.map((vessel) => lampGreen({ sim, vessel }));
          if (green.every(Boolean)) return 0;
          return green.some(Boolean) ? -1 : 1;
        },
      },
    },
    {
      id: 'bottle-turns-about',
      kind: 'wiring',
      text: 'As the tall bottle tips, which part of it stays where it was?',
      options: [
        'The middle of its glass, halfway up',
        'The middle of its wooden base',
        'The bottom corner on the side it tips to',
        'The middle of its open mouth',
      ],
      answer: 0,
      witness: 'Tip the bottle five stops either way (one Shift-click): it turns 50 degrees on the hub behind its board, about the middle of its hollow, which stays put while its base swings 17 cm out to the side and its mouth 15 cm the other way.',
      check: { witness: tip({ vessel: 'bottle', clicks: -5 }), read: ({ sim }) => stillPart({ sim, vessel: 'bottle' }) },
    },
    {
      id: 'jar-three-right',
      kind: 'intervention',
      text: 'If you tip the wide jar\'s top three clicks to the right, what happens to its water?',
      options: TIP,
      answer: [0, 1, 3],
      witness: 'Tip the jar three stops to the right (one action). v0: its mark is low on the left, under the water; the left wall rises and the water line falls to the mark (the answer). v1: its mark is high on the right; the right wall drops and the line climbs to 2.5 cm short of it (the answer is a click more). v2: the jar is fullest, and at 30 degrees water pours over the low corner of its mouth, and its lamp goes red.',
      check: { witness: tip({ vessel: 'jar', clicks: -3 }), read: ({ sim }) => tipOption({ sim, vessel: 'jar' }) },
    },
    {
      id: 'bottle-five-right',
      kind: 'intervention',
      text: 'If you tip the tall bottle\'s top five clicks to the right, what happens to its water?',
      options: TIP,
      answer: [0, 2, 1],
      witness: 'Tip the bottle five stops to the right (one Shift-click). v0: its mark is high on the right, and the line climbs the low right wall to it (the answer). v1: its mark is high on the left, which rises: the line falls from 7 cm under it to 14 cm (along the glass). v2: its mark is high on the right, and the line climbs from 10 cm under it to 3 cm short (the answer is a click more).',
      check: { witness: tip({ vessel: 'bottle', clicks: -5 }), read: ({ sim }) => tipOption({ sim, vessel: 'bottle' }) },
    },
    {
      id: 'flask-three-left',
      kind: 'intervention',
      text: 'If you tip the flat flask\'s top three clicks to the left, what happens to its water?',
      options: TIP,
      answer: [1, 2, 0],
      witness: 'Tip the flat flask three stops to the left (one action). v0: its mark is high on the left, and the line climbs from 9 cm under it to 2.5 cm short (the answer is a click more). v1: its mark is low on the left, under the water, and the line climbs the left wall away from it, from 7 cm over it to 13 cm, keeping all its water. v2: its mark is low on the right, which rises out of the water until the line meets it (the answer).',
      check: { witness: tip({ vessel: 'flat flask', clicks: 3 }), read: ({ sim }) => tipOption({ sim, vessel: 'flat flask' }) },
    },
    {
      id: 'lamp-shows',
      kind: 'hidden',
      text: 'What does the round lamp under each vessel show?',
      options: [
        'Whether all its water is still in it',
        'Whether its water stands at its mark',
        'Whether its grip has been clicked',
        'Whether it is tipped past halfway to its side',
      ],
      answer: 0,
      witness: 'Tip the tall bottle until its water meets its mark (five stops in v0 and v1, one Shift-click; six in v2, two actions): its lamp stays green, though it was clicked, stands 50 or 60 degrees over, past halfway, and its water is at its mark. Then three stops more the same way (one action, three in all at most): water pours from its mouth and its lamp turns red.',
      check: {
        witness: ({ sim }) => [toMark({ sim, vessel: 'bottle' })],
        read: ({ sim }) => {
          const tilt = Math.abs(tiltOf({ sim, vessel: 'bottle' }));
          // The witness must leave the bottle at its mark, past halfway, all its water in; else it shows nothing.
          if (Math.abs(markGap({ sim, vessel: 'bottle' })) >= 0.008 || tilt < 45 || litresLost({ sim, vessel: 'bottle' }) > 0.04) return -1;
          // A lamp gone red here, clicked, past halfway and at the mark, would fit none of the options alone.
          if (!lampGreen({ sim, vessel: 'bottle' })) return -1;
          // Three stops more the way it leans (a lean to the left is a turn the clicks' own way, +).
          play({ sim, steps: [{ click: 'bottle', times: 3 * Math.sign(tiltOf({ sim, vessel: 'bottle' })) }] });
          if (litresLost({ sim, vessel: 'bottle' }) <= 0.1) return -1;
          return lampGreen({ sim, vessel: 'bottle' }) ? -1 : 0;
        },
      },
    },
  ],
});
