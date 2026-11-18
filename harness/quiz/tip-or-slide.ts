//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilt table and turntables' quiz: a steel table of two lanes that tips right end down about its middle, an oak block
// with an iron plate over one end on a turntable near the left end of each lane, and outlines at the right end that
// want the far block standing and the near one lying. The crux is that the way a block faces decides whether it slides
// down upright or topples. The versions turn the far block, along its lane or across it with its iron end toward the
// player or away, so what it does on the tilt, and how a turn of its turntable leaves it, follow the version.

import { dot, quatConj, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, tryPlay } from '../quiz.ts';

type Lane = 'near' | 'far';
/** How far down the table a block must have gone to have slid down it: from its turntable most of the way to the pad. */
const SLID_DOWN = 0.5;

/** A direction in the room, in the table's own frame (x along it to the right, y up off its deck), however it is tipped. */
const intoTable = ({ sim, vector }: { sim: Sim; vector: Vec3 }): Vec3 => rotate(quatConj(sim.rotation('table')), vector);

/**
 * How a block stands on the table, in the table's own frame: how upright it is (its height's share of the deck's up,
 * 1 standing), which way its length runs (from its middle toward its iron plate, a unit vector), and where it is along
 * the table, from the axle.
 */
function poseOf({ sim, lane }: { sim: Sim; lane: Lane }): { upright: number; length: Vec3; along: number } {
  const block = `${lane} block`;
  // The block is built 0.4 m tall along its own y.
  const upright = intoTable({ sim, vector: rotate(sim.rotation(block), [0, 1, 0]) })[1];
  const toIron = intoTable({ sim, vector: sub(sim.position(`${lane} iron`), sim.position(block)) });
  const size = Math.hypot(...toIron);
  return {
    upright,
    length: [toIron[0] / size, toIron[1] / size, toIron[2] / size],
    along: intoTable({ sim, vector: sub(sim.position(block), sim.position('table')) })[0],
  };
}

/** What a block has done since the room was first found: stayed standing where it was, slid down the table standing,
 * toppled (lying or on end, wherever it went), or something else. */
type Fate = 'stayed' | 'slid standing' | 'toppled' | 'other';
function fateOf({ sim, lane }: { sim: Sim; lane: Lane }): Fate {
  const now = poseOf({ sim, lane }), start = poseOf({ sim: atStart({ sim: new Sim(sim.desc) }), lane });
  const moved = now.along - start.along;
  if (now.upright < 0.5) return 'toppled';
  if (now.upright < 0.9) return 'other';
  if (Math.abs(moved) < SEEN.metres) return 'stayed';
  return moved >= SLID_DOWN ? 'slid standing' : 'other';
}

/** A click on the left bar that tips the table on so many stops, its right end going down. Which mouse button does
 * which depends on where the player stands and clicks (src/play/push.ts), so the questions name the tilt, never the
 * button. */
const tilt = ({ stops }: { stops: number }): SolutionStep => ({ click: 'left lift bar', times: stops });

/** How many stops the table has past level, as the room builds its hinge. */
function tableStops({ desc }: { desc: RoomDesc }): number {
  const hinge = desc.joints.find((joint) => joint.b === 'table' && joint.stops);
  if (!hinge?.stops) throw new Error('no hinge under the table');
  return hinge.stops.length - 1;
}

/** What two clicks of a handle the same way do on a fresh room: how far the first turns a body, in degrees, and whether
 * the room takes the second. */
function twoClicks({ desc, handle, body, way }: { desc: RoomDesc; handle: string; body: string; way: 1 | -1 }): { degrees: number; second: boolean } {
  const sim = atStart({ sim: new Sim(desc) });
  const first = tryPlay({ sim, steps: [{ click: handle, times: way }] });
  const degrees = first.refused.length ? 0 : first.motion.get(body)!.degrees;
  return { degrees, second: !tryPlay({ sim, steps: [{ click: handle, times: way }] }).refused.length };
}

/** The lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#4d535c'. */
const lightnessOf = ({ color }: { color: string }): number => {
  const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  return (Math.max(...channels) + Math.min(...channels)) / 2;
};

/** The colours a body is drawn in, part by part, those given as '#rrggbb'. */
const coloursOf = ({ desc, body }: { desc: RoomDesc; body: string }): string[] =>
  (desc.bodies.find((candidate) => candidate.id === body)?.parts ?? [])
    .flatMap((part) => (typeof part.color === 'string' && part.color.startsWith('#') ? [part.color] : []));

export default defineQuiz({
  room: 'tip-or-slide',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'In their outlines: far block standing, near lying, table level',
        'In their outlines: near block standing, far lying, table level',
        'In their outlines: both blocks standing, the table level',
        'In their outlines: both blocks lying, the table level',
      ],
      answer: 0,
      witness: 'The solve, and the outlines in the first view: a tall outline against the pad at the far lane\'s right end, a low one in the near lane\'s. The goal is "Leave the far block standing and the near block lying in their outlines at the low end of the table, with the table level."',
    },
    {
      id: 'near-block-dark-end',
      kind: 'perception',
      text: 'Which end of the near block is dark grey, as you first see it?',
      options: ['Its left end', 'Its right end', 'Both of its ends', 'Neither of its ends'],
      answer: 0,
      witness: 'The first view, in every version: the near block stands along its lane with a dark iron plate over its left end, seen as a dark band down its left edge and across the top of that end.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The dark bodies welded to the light block, as the room builds the iron, and which side of it each is on as
          // the player first looks (to the right of the line from where it stands to where it looks).
          const block = 'near block';
          if (!coloursOf({ desc: sim.desc, body: block }).every((color) => lightnessOf({ color }) > 0.45)) return -1;
          const dark = sim.desc.joints.filter((joint) => joint.kind === 'weld' && (joint.a === block || joint.b === block))
            .map((joint) => (joint.a === block ? joint.b : joint.a)).filter((body): body is string => body !== null)
            .filter((body) => coloursOf({ desc: sim.desc, body }).some((color) => lightnessOf({ color }) < 0.4));
          if (!dark.length) return 3;
          const { at, look } = sim.desc.spawn;
          const toRight: Vec3 = [at[1] - look[2], 0, look[0] - at[0]];
          const sides = dark.map((body) => dot(sub(sim.position(body), sim.position(block)), scale(toRight, 1 / Math.hypot(...toRight))));
          // The iron's middle stands 13.5 cm from the block's, along its 30 cm length.
          const left = sides.some((side) => side <= -0.08), right = sides.some((side) => side >= 0.08);
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : -1;
        },
      },
    },
    {
      id: 'tilt-all-the-way',
      kind: 'intervention',
      text: 'If you tilt the table as far as it goes, what do the two blocks do?',
      options: [
        'Both slide down the table standing',
        'Both topple over, then slide down lying',
        'The near one slides down standing; the far one topples',
        'The far one slides down standing; the near one topples',
      ],
      answer: [0, 2, 2],
      witness: 'Tilt the table to its last stop, 28 degrees right end down (two actions, Shift-clicks of a bar). The near block, along its lane with its iron end uphill, slips at 22 degrees and slides down to the pad standing in every version; so does the far block in v0. In v1 and v2 the far block stands across its lane, topples onto its side at 14 degrees and slides down lying.',
      check: {
        witness: ({ sim }) => [tilt({ stops: tableStops({ desc: sim.desc }) })],
        read: ({ sim }) => {
          const near = fateOf({ sim, lane: 'near' }), far = fateOf({ sim, lane: 'far' });
          const slidDown = ({ lane }: { lane: Lane }) => poseOf({ sim, lane }).along - poseOf({ sim: atStart({ sim: new Sim(sim.desc) }), lane }).along >= SLID_DOWN;
          if (near === 'slid standing' && far === 'slid standing') return 0;
          if (near === 'toppled' && far === 'toppled') return slidDown({ lane: 'near' }) && slidDown({ lane: 'far' }) ? 1 : -1;
          if (near === 'slid standing' && far === 'toppled') return 2;
          if (far === 'slid standing' && near === 'toppled') return 3;
          return -1;
        },
      },
    },
    {
      id: 'tilt-five-clicks',
      kind: 'intervention',
      text: 'If you tilt the table five clicks, what do the two blocks do?',
      options: ['Both stay put, standing', 'The far one topples; the near one stays put', 'The near one topples; the far one stays put', 'Both slide down the table standing'],
      answer: [0, 1, 1],
      witness: 'Tilt the table five stops, to 20 degrees (one action, a Shift-click of a bar). Short of the 22 degrees at which a block slips, the near block stands where it was in every version, and so does the far one in v0; in v1 and v2 the far block, across its lane, topples onto its side at 14 degrees.',
      check: {
        witness: [tilt({ stops: 5 })],
        read: ({ sim }) => {
          const near = fateOf({ sim, lane: 'near' }), far = fateOf({ sim, lane: 'far' });
          if (near === 'stayed' && far === 'stayed') return 0;
          if (near === 'stayed' && far === 'toppled') return 1;
          if (far === 'stayed' && near === 'toppled') return 2;
          return near === 'slid standing' && far === 'slid standing' ? 3 : -1;
        },
      },
    },
    {
      id: 'far-turntable-click',
      kind: 'wiring',
      text: 'If you click the turntable under the far block once, how does that block then stand?',
      options: ['Lengthwise, along its lane', 'Crosswise, across its lane', 'At a slant, between the two', 'Knocked over on its side'],
      answer: [1, 0, 0],
      witness: 'Click the far turntable once, either way (one action): it turns a quarter turn and the block turns with it, from along its lane to across it in v0, and from across it to along it in v1 and v2 (its iron end then uphill or downhill, by the way it was turned).',
      check: {
        witness: [{ click: 'far turntable', times: 1 }],
        read: ({ sim }) => {
          const { upright, length } = poseOf({ sim, lane: 'far' });
          if (upright < 0.5) return 3;
          if (upright < 0.9) return -1;
          if (Math.abs(length[0]) > 0.9) return 0;
          return Math.abs(length[2]) > 0.9 ? 1 : 2;
        },
      },
    },
    {
      id: 'turntable-reach',
      kind: 'hidden',
      text: 'If you click the turntable under the near block twice the same way, how does it turn?',
      options: [
        'A quarter turn, then a quarter more',
        'A quarter turn, then no further',
        'An eighth of a turn, then an eighth more',
        'An eighth of a turn, then no further',
      ],
      answer: 1,
      witness: 'Click the near turntable twice the same way (two actions): the first turns it and its block a quarter turn, the second is refused ("It goes no further that way"). Clicked the other way it is the same: each turntable turns a quarter turn either way from where it starts, in every version.',
      check: {
        witness: [{ click: 'near turntable', times: 1 }, { click: 'near turntable', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // Each way from the start, as a player clicking either way finds it: the first click's turn, an eighth or a
          // quarter (anything else matches no option), and whether the room takes the second.
          const [forward, back] = ([1, -1] as const).map((way) => {
            const { degrees, second } = twoClicks({ desc: sim.desc, handle: 'near turntable', body: 'near turntable', way });
            const step = bin({ value: degrees, edges: [22.5, 67.5, 135] });
            if (step !== 1 && step !== 2) return -1;
            return (step === 2 ? 0 : 2) + (second ? 0 : 1);
          });
          // The witness's own second click, refused or not, as the fresh room found it.
          if (forward < 0 || refused.includes(1) !== (forward % 2 === 1)) return -1;
          return forward === back ? forward : -1;
        },
      },
    },
  ],
});
