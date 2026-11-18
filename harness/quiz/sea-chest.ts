//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sea chest's quiz: a blue sea chest stands open on a square rug, and a brass curtain rod lies on two pegs on the left
// wall, too long to lie in the chest flat, even corner to corner. The crux is the chest's space diagonal: the rod goes
// in only turned along one of the chest's diagonals and tipped up two 15-degree steps, and the lid then shuts over it.
// The versions turn the chest on the rug (square to it, or 30 degrees either way), so which way the rod must be turned
// from its pegs, and where a rod turned a step lies against the chest's walls, follow the version.

import { add, dot, length, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

const ROD = 'curtain rod';
const CHEST_SEAT = 'in the chest';
/** A carried piece's turn or tilt, one key press or token, in degrees. */
const STEP = 15;

/** The line a turn lays a body's own length (its x) along: its heading (degrees anticlockwise from the room's +x, seen
 * from above, so 90 runs away from where the player starts) and its rise from level (degrees, one end up). */
function lineOf({ rot }: { rot: Quat }): { heading: number; rise: number } {
  const [x, y, z] = rotate(rot, [1, 0, 0]);
  return { heading: (Math.atan2(-z, x) * 180) / Math.PI, rise: (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI };
}

/** Where a put aimed at the middle of the open chest comes down, as a crosshair on its floor finds it. */
function chestFloor({ sim }: { sim: Sim }): Vec3 {
  const middle = sim.position('chest');
  const floor = sim.surfaceBelow(middle[0], middle[2], sim.bounds('chest').max[1] + 0.05);
  if (!floor) throw new Error('no floor in the chest');
  return floor;
}

/**
 * The turns the chest takes the rod in, from the rod as taken off its pegs: each a number of 15-degree steps turned
 * (left, anticlockwise seen from above, positive) and tipped (one end up), tried as its pale copy over the chest would
 * show it, on a fresh room, nothing turned, put or counted. With the heading the rod is taken at.
 */
function chestTakes({ desc }: { desc: RoomDesc }): { taken: number; fits: { turn: number; tilt: number }[] } {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.take(ROD).ok) throw new Error('the rod would not come off its pegs');
  const taken = lineOf({ rot: sim.carriedRotation() }).heading, at = chestFloor({ sim });
  const fits: { turn: number; tilt: number }[] = [];
  for (let turn = -11; turn <= 12; turn++) {
    for (let tilt = -6; tilt <= 6; tilt++) {
      const rot = quatFromEuler([0, taken + turn * STEP, tilt * STEP]);
      if (sim.asIfTurned({ rot, ask: () => sim.placement(at) })?.seat === CHEST_SEAT) fits.push({ turn, tilt });
    }
  }
  return { taken, fits };
}

/** The packing put, by the fewest turns from the pegs: the rod taken, turned, tipped and put in the chest (the room's
 * solution, but for the lid). */
function packing({ sim }: { sim: Sim }): SolutionStep[] {
  const { taken, fits } = chestTakes({ desc: sim.desc });
  if (!fits.length) throw new Error('the chest takes the rod no way');
  const best = [...fits].sort((a, b) => Math.abs(a.turn) - Math.abs(b.turn) || b.tilt - a.tilt)[0];
  return [{ take: ROD }, { put: ROD, on: 'chest', rot: [0, taken + best.turn * STEP, best.tilt * STEP] }];
}

/** Whether the rod lies in the chest, taken by its seat. */
const packed = ({ sim }: { sim: Sim }): boolean => sim.seated(CHEST_SEAT) === ROD;

/** How far the chest's inside reaches from its middle to its walls, across (its own x, to the sides with the rope
 * handles) and along (its own z, to the front and back): from its side boards, the solid boxes as thin one way as a
 * board and as tall as the walls. */
function insideReach({ sim }: { sim: Sim }): { across: number; along: number } {
  const chest = sim.desc.bodies.find((body) => body.id === 'chest')!;
  const reachesOn = ({ axis }: { axis: 0 | 2 }): number[] => chest.parts.flatMap((part) => {
    if (part.visualOnly || part.shape.kind !== 'box') return [];
    const size = part.shape.size;
    return size[axis] < 0.05 && size[1] > 0.3 ? [Math.abs(part.at[axis]) - size[axis] / 2] : [];
  });
  const across = reachesOn({ axis: 0 }), along = reachesOn({ axis: 2 });
  if (!across.length || !along.length) throw new Error('no side boards on the chest');
  return { across: Math.min(...across), along: Math.min(...along) };
}

/** A point in the chest's own frame: its x across, its z along. */
const inChest = ({ sim, point }: { sim: Sim; point: Vec3 }): Vec3 => rotate(quatConj(sim.rotation('chest')), sub(point, sim.position('chest')));

/** Whether the chest's front and back (the lid's hinge at the back) are its walls along its own z, as against its x. */
function frontBackAlong({ sim }: { sim: Sim }): boolean {
  const hinge = sim.desc.joints.find((candidate) => candidate.id === sim.handle('lid').joint);
  if (!hinge) throw new Error('the lid has no hinge');
  // The chest is fixed, so its frame now is its frame as built, where the hinge's anchor was given.
  const [across, , along] = inChest({ sim, point: hinge.at });
  return Math.abs(along) > Math.abs(across);
}

// What a put in the chest comes to, the rod level as carried: in, or its pale copy red with its ends out through the
// walls, at two corners (corner to corner, the floor's diagonal too short), through the front and back (the side the
// lid is hinged on, and the side its hasp comes down on), or through the left and right sides (with the rope handles).
const LEVEL_PUT = [
  'It goes in, lying flat on the chest\'s floor',
  'It goes in, sloping, one end up on the rim',
  'It is refused, its ends out at two of the chest\'s corners',
  'It is refused, its ends out through the chest\'s front and back',
  'It is refused, its ends out through the chest\'s left and right sides',
];
function levelPutOption({ sim, refused, put }: { sim: Sim; refused: number[]; put: number }): number {
  if (refused.some((step) => step !== put)) return -1;
  if (!refused.includes(put)) {
    if (!packed({ sim })) return -1;
    return Math.abs(lineOf({ rot: sim.rotation(ROD) }).rise) < STEP / 2 ? 0 : 1;
  }
  if (sim.held() !== ROD) return -1;
  // The pale copy the chest shows of the refused rod, where it would lie, and where its ends then come in the chest's
  // own frame: out past both walls at a corner, or past one pair of walls.
  const copy = sim.refusingSeats().find((seat) => seat.id === CHEST_SEAT);
  if (!copy) return -1;
  const reach = insideReach({ sim }), alongIsFrontBack = frontBackAlong({ sim });
  const halfLength = rotate(copy.rot, [sim.carriedBounds()!.max[0], 0, 0]);
  const ends = [add(copy.at, halfLength), sub(copy.at, halfLength)].map((end) => {
    const [across, , along] = inChest({ sim, point: end });
    const outAcross = Math.abs(across) > reach.across, outAlong = Math.abs(along) > reach.along;
    if (outAcross && outAlong) return 2;
    if (!outAcross && !outAlong) return -1;
    return outAlong === alongIsFrontBack ? 3 : 4;
  });
  return ends[0] === ends[1] ? ends[0] : -1;
}

/** How far the lid has swung from open toward shut, as a share of the way to its last stop (shut). */
function lidShare({ sim }: { sim: Sim }): number {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('lid').joint);
  if (!joint?.stops) throw new Error('the lid has no stops');
  return sim.jointPosition(joint.id) / Math.max(...joint.stops);
}

/**
 * The way to click the lid (a solution's signed `times`) that swings it toward shut, as the question names it: its spin
 * for a click by the handle's way (Sim.clickMotion, at the hasp) against the turn that would bring it from where it
 * stands to shut, at the chest's own turn (where the goal's outline of it lies).
 */
function towardShut({ sim }: { sim: Sim }): 1 | -1 {
  const lid = sim.handle('lid');
  const hasp = add(sim.position(lid.body), rotate(sim.rotation(lid.body), lid.at));
  const spin = sim.clickMotion({ handleId: lid.id, at: hasp })?.spin;
  if (!spin) throw new Error('a click does not turn the lid');
  // The turn from the lid as it stands to the lid shut, in the room's frame: its axis, right-handed.
  const [x, y, z, w] = quatMul(sim.rotation('chest'), quatConj(sim.rotation(lid.body)));
  const toShut = scale([x, y, z], Math.sign(w) || 1);
  const along = dot(spin, toShut) / (length(spin) * length(toShut));
  if (Math.abs(along) < 0.9) throw new Error(`the lid's click turns it off the way to shut (cos ${along.toFixed(2)})`);
  return along > 0 ? 1 : -1;
}

/** The furthest the lid swings toward shut over one click on it that way (towardShut), as a share of the way, on a
 * fresh room watched step by step for 4 s: a lid that swung down and back rests where it began, which a witness played
 * through to rest cannot tell from one that never moved. */
function lidSwing({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle('lid').id, towardShut({ sim }), 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, lidShare({ sim }));
  }
  return most;
}

/** A point on the floor beside the rug, between the chest and the pegs' wall. */
function floorBeside({ sim }: { sim: Sim }): Vec3 {
  const chest = sim.position('chest');
  const floor = sim.surfaceBelow(chest[0] - 1, chest[2], 0.5);
  if (!floor) throw new Error('no floor beside the chest');
  return floor;
}

/** The hue (degrees) and saturation (0 to 1) of a colour like '#b5544a'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

export default defineQuiz({
  room: 'sea-chest',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option packs the rod, since the fit questions say the chest takes it, and three bring the lid shut, so
      // that "a packed chest is shut" picks none out: they differ in who shuts it, and whether it then stays shut,
      // which the solve shows.
      options: [
        'Pack the brass rod in the chest, then shut the lid',
        'Pack the brass rod in the chest, leaving the lid to shut itself',
        'Pack the brass rod in the chest, then shut the lid and reopen it',
        'Pack the brass rod in the chest, leaving the lid standing open',
      ],
      answer: 0,
      witness: 'The solve: the rod taken, turned along one of the chest\'s diagonals and tipped up two steps, put in, and the lid clicked shut over it into its pale green outline; balloons fall as it shuts, so the room is done with the lid shut, not opened again. Packed, the lid stays standing open and nothing happens: it does not shut itself, and the room is not done with it open. The goal is "Pack the curtain rod in the sea chest and shut its lid."',
    },
    {
      id: 'rug-colour',
      kind: 'perception',
      text: 'What colour is the border of the rug under the chest?',
      options: ['Red', 'Blue', 'Green', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the chest stands on a square rug, a broad red border (#b5544a) round a tan middle.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const rug = sim.desc.bodies.find((body) => body.id === 'rug')!;
          // The rug's first part is the whole rug, the middle laid over it, so its colour is the border's.
          const color = rug.parts[0].color;
          if (typeof color !== 'string') return -1;
          const { hue, saturation } = hueOf({ color });
          if (saturation < 0.15) return 3;
          if (hue >= 340 || hue < 20) return 0;
          if (hue >= 190 && hue < 260) return 1;
          return hue >= 90 && hue < 160 ? 2 : -1;
        },
      },
    },
    {
      id: 'lid-click',
      kind: 'wiring',
      text: 'If you click the chest\'s open lid once to swing it toward shut, what does it do?',
      options: [
        'It swings all the way down, shut',
        'It swings part way down and stays there',
        'It swings part way down, then back open',
        'Nothing: it stays standing open',
      ],
      answer: 1,
      witness: 'Click the open lid once toward shut (one action): it swings a third of the way, 37 of its 110 degrees, to the next of its four stops, and stays there; three clicks shut it. The way is checked in the simulator (towardShut): the lid\'s spin for a click by the handle\'s way, +1 (Sim.clickMotion at the hasp), runs with the turn that brings it to the chest\'s own turn, shut, so the witness plays +1, as it did when the question said "a left click". But from the start every spot on the lid comes toward the eye that way (cos -0.74 to -0.96 against the line of sight from the spawn\'s eye), so a left click, a push there, works it back open and is refused at its stop; a right click pulls it toward shut.',
      check: {
        witness: ({ sim }) => [{ click: 'lid', times: towardShut({ sim }) }],
        read: ({ sim }) => {
          const share = lidShare({ sim });
          if (share >= 0.97) return 0;
          if (share >= 0.15) return 1;
          // Back where it began at rest: whether it swung down on the way and back, or never moved.
          const most = lidSwing({ desc: sim.desc });
          if (most >= 0.15) return 2;
          return most * 110 < SEEN.degrees ? 3 : -1;
        },
      },
    },
    {
      id: 'rod-on-floor',
      kind: 'hidden',
      text: 'If you take the brass rod off its pegs and set it down on the floor, what happens?',
      options: [
        'It lies on the floor where you set it',
        'It rolls away across the floor',
        'It is refused, and stays in your hand',
        'It goes back onto its pegs by itself',
      ],
      answer: 2,
      witness: 'Take the rod and put it down on the floor beside the rug (two actions): it goes down only in the chest or back on its pegs, so the put is refused ("It goes only in its place") and the rod stays in hand. Round, laid loose on the floor it would roll, which is why the room keeps it off the floor.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [{ take: ROD }, { put: ROD, at: floorBeside({ sim }) }],
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return sim.held() === ROD ? 2 : -1;
          if (sim.seated('on the rack') === ROD) return 3;
          const at = floorBeside({ sim }), rod = sim.position(ROD);
          return Math.hypot(rod[0] - at[0], rod[2] - at[2]) > 0.3 ? 1 : 0;
        },
      },
    },
    {
      id: 'fewest-turn',
      kind: 'hidden',
      text: 'What is the least you must turn the brass rod, from how it lay on its pegs, for the chest to take it?',
      // Two options either way, so that a rod's mirror symmetry on its pegs picks neither out, and two counts for them,
      // so that a diagonal at 45 degrees is right only of a chest that is square, which nothing in the words says.
      options: ['One 15-degree step to the left', 'One 15-degree step to the right', 'Two 15-degree steps, either way', 'Three 15-degree steps, either way'],
      answer: [3, 1, 0],
      witness: 'The packing put, the room\'s solution but for the lid: take the rod, turn it along a diagonal of the chest, tip it up two steps and put it in; its pale copy over the chest shows red until it lies along a diagonal, tipped up two steps. The rod comes off its pegs at heading 90, along the wall; the chest takes it only along its diagonals, at 45 and 135 in v0 (three steps right or left), 75 and 165 in v1 (one step right), 105 and 15 in v2 (one step left); two steps either way is 15 degrees off a diagonal in every version, and refused. Two actions as the check counts a put; with each turn and tilt the room counts, five in v1 and v2, seven in v0.',
      check: {
        witness: packing,
        read: ({ sim }) => {
          if (!packed({ sim })) return -1;
          const { fits } = chestTakes({ desc: sim.desc });
          const fewest = Math.min(...fits.map(({ turn }) => Math.abs(turn)));
          const ways = new Set(fits.filter(({ turn }) => Math.abs(turn) === fewest).map(({ turn }) => Math.sign(turn)));
          if (fewest === 1 && ways.size === 1) return ways.has(1) ? 0 : 1;
          if (ways.size !== 2) return -1;
          return fewest === 2 ? 2 : fewest === 3 ? 3 : -1;
        },
      },
    },
    {
      id: 'one-step-right',
      kind: 'intervention',
      text: 'If you take the brass rod, turn it one 15-degree step to the right and put it in the chest, what happens?',
      options: LEVEL_PUT,
      answer: [3, 2, 3],
      witness: 'Take the rod, turn it one step right (clockwise seen from above, to heading 75) and put it in the chest (three actions as the room counts them): level, it is refused every time. In v1 heading 75 is the chest\'s diagonal, and its red pale copy lies corner to corner with its ends 2.8 cm out through two corners (the floor\'s diagonal is 1.16 m, the rod 1.2); in v0 and v2 the rod lies 15 degrees off the chest\'s left and right sides, running front to back as it came off the pegs, and its ends stand 17 cm out through the front (where the hasp comes down) and the back (where the lid is hinged). No version sends them out through the left and right sides, those with the rope handles.',
      check: {
        tolerant: true,
        witness: [{ take: ROD }, { put: ROD, on: 'chest', yaw: -STEP }],
        read: ({ sim, refused }) => levelPutOption({ sim, refused, put: 1 }),
      },
    },
    {
      id: 'tipped-how-far',
      kind: 'hidden',
      text: 'When the chest takes the brass rod, how far is the rod tipped up from level?',
      options: ['Not at all: it lies level', 'One 15-degree step', 'Two 15-degree steps', 'Three 15-degree steps'],
      answer: 2,
      witness: 'The packing put: take the rod, turn it along a diagonal of the chest, tip it up two steps (30 degrees, either end up) and put it in; it lies from a bottom corner to the opposite top corner, 2.3 cm under the rim. On the diagonal the chest takes it tipped from 21.5 to 32.6 degrees, so of the 15-degree steps only two: level or one step its ends are out through the corners, three steps one end stands 10 cm above the rim and the other through the floor. Two actions as the check counts a put; with each turn and tilt the room counts, five in v1 and v2, seven in v0.',
      check: {
        witness: packing,
        read: ({ sim }) => {
          if (!packed({ sim })) return -1;
          const steps = Math.round(Math.abs(lineOf({ rot: sim.rotation(ROD) }).rise) / STEP);
          // Every turn the chest takes the rod in is tipped as far, one end up or the other.
          const { fits } = chestTakes({ desc: sim.desc });
          if (!fits.every(({ tilt }) => Math.abs(tilt) === steps)) return -1;
          return steps <= 3 ? steps : -1;
        },
      },
    },
  ],
});
