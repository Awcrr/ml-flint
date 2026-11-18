//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well and planet gear's quiz: a 40 kg bucket in a well, hung from one of two drums of a windlass whose crank drives an
// open epicyclic gear on the back wall, and three levers: a brake on the toothed wheel (lowest), a brake on the yellow
// drum (middle) and a lock-up that stays in (highest). The crux is that the gear drives nothing until a part is held,
// and which to hold turns on where the rope is, the crank too weak for one to one on the yellow drum. The versions move
// the rope (yellow drum; small drum's left; its right), so which lever lifts, and what each brake does, follow it.

import { add, rotate } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { HandleDef, JointDef, RoomDesc } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** How many quarter turns a witness gives the crank after pulling a lever in: one Shift-click of five, so that the
 * bucket on the small drum, wound a third as fast with the yellow drum held, comes plainly up (8 cm) past the rope's
 * 2.5 cm of slack, which one quarter turn there only takes in. */
const CRANK_CLICKS = 5;

const jointOf = ({ sim, id }: { sim: Sim; id: string }): JointDef => sim.desc.joints.find((joint) => joint.id === id)!;

/** How many of its stops a clicked joint stands from its start, signed the way a left click steps it. */
function stopsFromStart({ sim, handle }: { sim: Sim; handle: HandleDef }): number {
  const joint = jointOf({ sim, id: handle.joint });
  const stops = joint.stops!;
  return (handle.sign * (sim.jointPosition(handle.joint) - stops[joint.start])) / Math.abs(stops[1] - stops[0]);
}

/** Whether a lever stands pulled in: more than half its travel from where it starts. */
const leverIn = ({ sim, handle }: { sim: Sim; handle: HandleDef }): boolean => Math.abs(stopsFromStart({ sim, handle })) > 0.5;

/** The three levers' handles, lowest first, by the height of their grips in the room as first found. */
const leverOrders = new WeakMap<RoomDesc, string[]>();
function leversByHeight({ sim }: { sim: Sim }): HandleDef[] {
  let order = leverOrders.get(sim.desc);
  if (!order) {
    const fresh = atStart({ sim: new Sim(sim.desc) });
    const gripHeight = (handle: HandleDef) => add(fresh.position(handle.body), rotate(fresh.rotation(handle.body), handle.at))[1];
    order = fresh.desc.handles.filter((handle) => handle.name !== 'crank')
      .sort((first, second) => gripHeight(first) - gripHeight(second)).map((handle) => handle.name);
    leverOrders.set(sim.desc, order);
  }
  return order.map((name) => sim.handle(name));
}

/** How far the bucket stands above where it rests in the room as first found, in metres. */
const bucketStarts = new WeakMap<RoomDesc, number>();
function bucketRise({ sim }: { sim: Sim }): number {
  let start = bucketStarts.get(sim.desc);
  if (start === undefined) {
    start = atStart({ sim: new Sim(sim.desc) }).position('bucket')[1];
    bucketStarts.set(sim.desc, start);
  }
  return sim.position('bucket')[1] - start;
}

// What a lever pulled in and then the crank clicked a few times lead to, the same four for each lever asked about: the
// bucket comes up as the crank turns on; it comes up and the crank then stalls short; the crank turns on and the bucket
// stays down (the gear running free round a held drum, or paying the rope out, which a frame shows only as the rope's
// sag, the same as at the start); or the crank stalls at once ("Something is holding it back"), the bucket down.
// Only the two brakes are asked so. The lock-up's answer in v0 is the stall, which a reader who expects one of three
// levers in a planet gear to lock it picks by giving that role to any lever; neither brake ever stalls the crank.
const OUTCOMES = [
  'The bucket rises off the floor of the well',
  'The bucket rises a little, then the crank stalls',
  'The crank turns, but the bucket stays down',
  'The crank stalls, and the bucket stays down',
];
function outcomeOption({ sim }: { sim: Sim }): number {
  const rise = bucketRise({ sim });
  const turnedStops = stopsFromStart({ sim, handle: sim.handle('crank') });
  const turnedOn = turnedStops >= CRANK_CLICKS - 0.5;
  if (rise >= SEEN.metres) return turnedOn ? 0 : 1;
  if (rise < 0.01) {
    if (turnedOn) return 2;
    if (turnedStops < 0.5) return 3;
  }
  return -1;
}

/** The levers that, pulled in alone on the room as first found, let CRANK_CLICKS quarter turns lift the bucket. */
const liftings = new WeakMap<RoomDesc, string[]>();
function liftingLevers({ sim }: { sim: Sim }): string[] {
  let lifting = liftings.get(sim.desc);
  if (!lifting) {
    lifting = leversByHeight({ sim }).map((lever) => lever.name).filter((lever) => {
      const trial = atStart({ sim: new Sim(sim.desc) });
      play({ sim: trial, steps: [{ click: lever, times: 1 }, { click: 'crank', times: CRANK_CLICKS }] });
      return bucketRise({ sim: trial }) >= SEEN.metres;
    });
    liftings.set(sim.desc, lifting);
  }
  return lifting;
}

/** Whether a lever has a catch that keeps it in: a ratchet on a joint of its own body. */
const hasCatch = ({ sim, handle }: { sim: Sim; handle: HandleDef }): boolean =>
  sim.desc.joints.some((joint) => joint.b === handle.body && joint.ratchet !== undefined);

/** The hue (degrees) of a colour like '#7f9fd0'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

const LEVERS = ['The lowest of the three levers', 'The middle one of the three levers', 'The highest of the three levers'];

// The same levers by what each is pinned to, from the back wall forward: the ring brake to the board, under the toothed
// wheel; the lock-up to the arm out from the board, over the shaft; the drum brake atop the post over the crank. The
// question of the catch names them so, not by height: by height, the highest, the one lever the outcome questions
// leave unasked, reads as the one that lifts, and so as the one that stays in to hold the load.
const PINNED = [
  'The lever pinned to the board on the back wall',
  'The lever pinned to the arm out from the board',
  'The lever pinned atop the post at the windlass\'s front',
];

/** The three levers' handles in PINNED's order: by where their pins stand, from the back wall forward. */
const leversByPin = ({ sim }: { sim: Sim }): HandleDef[] =>
  sim.desc.handles.filter((handle) => handle.name !== 'crank')
    .sort((first, second) => jointOf({ sim, id: first.joint }).at[2] - jointOf({ sim, id: second.joint }).at[2]);

export default defineQuiz({
  room: 'brake-to-lift',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Wind the bucket up until its bail is just under the rope\'s guide',
        'Wind the bucket up until it is a hand\'s breadth off the well\'s floor',
        'Wind the bucket up until its bail meets the drum its rope is on',
        'Wind the bucket up until its bail is just above the well\'s curb',
      ],
      answer: 0,
      // Every option is tied to a mark (the guide, the floor, the drum, the curb) and as specific as the right one. None
      // is a height of the bucket's base between the floor and the guide, since in v1 the outline hangs only 34 cm up, its
      // middle halfway from the bucket's to the guide and its base just over the curb. The last, the well's mouth to one
      // who has not seen how low the curb is, stands where the bail starts, 16 cm over the curb's top, in every version:
      // without it the right one would be the only sensible one, the drum jamming, the floor too easy, and a "then
      // lower it" in its place an odd second step.
      witness: 'The first view shows the see-through outline over the well, its top a bail\'s height under the iron guide the rope runs through (low over the rim in v1, high under the drums in v0 and v2); the solve: balloons fall when the bucket hangs in it, its bail\'s eye 2.5 cm under the guide, after 16 or 17 of the crank\'s 20 quarter turns, 34 cm up in v1 and about a metre in v0 and v2, with the guide between the bail and the drum. The goal is "Wind the iron bucket up to its outline at the well head."',
    },
    {
      id: 'wheel-colour',
      kind: 'perception',
      text: 'What colour is the big toothed wheel on the board on the back wall?',
      options: ['Blue', 'Green', 'Red', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the ring of the gear, a big slate-blue wheel with a knobbled rim and a three-armed spider, on the brown board behind the windlass (accent #7f9fd0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const ring = sim.desc.bodies.find((body) => body.id === 'ring')!;
          // The colour most of its parts are drawn in (in v1 and v2 one of them is the rope coiled on its small drum).
          const colours = ring.parts.flatMap((part) => (part.color === undefined ? [] : [part.color]));
          const counts = new Map<number | string, number>();
          for (const each of colours) counts.set(each, (counts.get(each) ?? 0) + 1);
          const colour = [...counts.entries()].reduce((most, entry) => (entry[1] > most[1] ? entry : most))[0];
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue >= 190 && hue < 260) return 0;
          if (hue >= 80 && hue < 170) return 1;
          if (hue < 20 || hue >= 340) return 2;
          return hue >= 35 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'lifting-lever',
      kind: 'wiring',
      text: 'Which lever, pulled in, lets the crank wind the bucket up?',
      options: [...LEVERS, 'None: the crank winds it up with none in'],
      answer: [0, 1, 2],
      witness: 'Pull the lever that lifts, then click the crank five times (two actions, one a Shift-click): the bucket comes up 29 cm with the lowest (the ring brake) in v0, 8 cm with the middle (the drum brake) in v1, 30 cm with the highest (the lock-up) in v2. Each other lever leaves it down, and so does the crank alone. One quarter turn shows it in v0 and v2; in v1 it only takes in the slack, and three show it.',
      check: {
        // The one lever that lifts the bucket, as tried on fresh rooms; with none, the crank alone, and with two, no move.
        witness: ({ sim }) => {
          const lifting = liftingLevers({ sim });
          if (lifting.length > 1) return [];
          return [...lifting.map((lever) => ({ click: lever, times: 1 })), { click: 'crank', times: CRANK_CLICKS }];
        },
        read: ({ sim }) => {
          if (bucketRise({ sim }) < SEEN.metres) return -1;
          const pulled = leversByHeight({ sim }).flatMap((lever, index) => (leverIn({ sim, handle: lever }) ? [index] : []));
          if (pulled.length === 0) return 3;
          return pulled.length === 1 ? pulled[0] : -1;
        },
      },
    },
    {
      id: 'lowest-lever-crank',
      kind: 'intervention',
      text: 'If you pull the lowest lever in and then click the crank a few times, what happens?',
      options: OUTCOMES,
      answer: [0, 2, 2],
      witness: 'The ring brake, then the crank clicked five times (two actions): the toothed wheel is held and the yellow drum turns on a quarter as fast. In v0 the rope is on the yellow drum and the bucket comes up 29 cm; in v1 and v2 it is on the small drum, which turns with the held wheel, so the yellow drum turns and the bucket stays down.',
      check: {
        witness: [{ click: 'ring brake', times: 1 }, { click: 'crank', times: CRANK_CLICKS }],
        read: outcomeOption,
      },
    },
    {
      id: 'middle-lever-crank',
      kind: 'intervention',
      text: 'If you pull the middle lever in and then click the crank a few times, what happens?',
      options: OUTCOMES,
      answer: [2, 0, 2],
      witness: 'The drum brake, then the crank clicked five times (two actions): the yellow drum is held and the toothed wheel turns back a third as fast. In v0 the rope is on the held yellow drum and the bucket stays down; in v1 the small drum turning back winds the rope in from its left and the bucket comes up 8 cm (the first quarter turn only takes in the slack); in v2 it pays the rope out from its right, the bucket down.',
      check: {
        witness: [{ click: 'drum brake', times: 1 }, { click: 'crank', times: CRANK_CLICKS }],
        read: outcomeOption,
      },
    },
    {
      id: 'lever-stays-in',
      kind: 'hidden',
      text: 'Which of the three levers, once pulled in, will not go back out?',
      options: [...PINNED, 'None: each of the three goes back out'],
      answer: 1,
      witness: 'Pull the lever on the arm out from the board (the highest, the lock-up) in and click it back (a right click), then the one pinned to the board (the lowest, the ring brake) likewise (four actions): the lock-up stays in, the pawl on its toothed quadrant holding it ("Something is holding it back"), and the ring brake goes back out; so does the drum brake atop the front post, which has no catch. The same in every version. (A second left click on a lever already in is refused at its stop for all three, so the question asks of a click back.)',
      check: {
        witness: [{ click: 'lock-up', times: 1 }, { click: 'lock-up', times: -1 }, { click: 'ring brake', times: 1 }, { click: 'ring brake', times: -1 }],
        read: ({ sim }) => {
          const levers = leversByPin({ sim });
          // The two levers clicked in and back must stand as their catches say: in where it has one, out where not.
          const tried = levers.filter((lever) => lever.name === 'lock-up' || lever.name === 'ring brake');
          if (tried.some((lever) => leverIn({ sim, handle: lever }) !== hasCatch({ sim, handle: lever }))) return -1;
          const staying = levers.flatMap((lever, index) => (hasCatch({ sim, handle: lever }) ? [index] : []));
          if (staying.length === 0) return 3;
          return staying.length === 1 ? staying[0] : -1;
        },
      },
    },
  ],
});
