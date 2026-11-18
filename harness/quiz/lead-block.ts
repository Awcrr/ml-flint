//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Walled yard's quiz: a heavy crate in a walled pen, its outline in the near corner of a lane beside the pen, and a
// winch whose slack cable runs through a pulley on a carriage that clicks along a rail over the lane's outer wall. The
// crux is that a hauled crate heads straight for the pulley, not the winch, and stops against any wall it meets, so the
// carriage must stand on the line from the crate through the one gap in the pen's wall. The versions move the gap (the
// wall's far end, middle, near end), so which carriage place brings the crate out through it follows the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/** How near a face must stand to a wall's to be against it (metres). */
const TOUCH = 0.03;

interface Span { min: number; max: number }
const middle = (span: Span) => (span.min + span.max) / 2;

/**
 * The yard's walls as the room builds them (its one fixed body, 'yard'): the wall the gap is in (two pieces along the
 * room's z at one x), by its faces toward the pen and toward the lane; the lane's outer wall (along z, furthest from the
 * pen), by its face and the middle of its length; and the pen's two side walls (across z, on the pen's side of the wall
 * the gap is in), by their middle and their face inside the pen, nearest and furthest from where the player first stands.
 * `penward` is which way along x the pen lies from the wall the gap is in; `extent` is the span of all the walls along x
 * and along z.
 */
function yardOf({ sim }: { sim: Sim }) {
  const yard = sim.desc.bodies.find((body) => body.id === 'yard')!;
  const walls = yard.parts.filter((part) => !part.visualOnly && part.shape.kind === 'box' && part.shape.size[1] > 0.1)
    .map((part) => {
      const size = (part.shape as { size: [number, number, number] }).size;
      const x = yard.at[0] + part.at[0], z = yard.at[2] + part.at[2];
      return { x: { min: x - size[0] / 2, max: x + size[0] / 2 }, z: { min: z - size[2] / 2, max: z + size[2] / 2 }, alongZ: size[2] > size[0] };
    });
  const alongZ = walls.filter((wall) => wall.alongZ);
  // The wall with the gap: the only x at which two pieces run along z.
  const pieces = alongZ.filter((wall) => alongZ.some((other) => other !== wall && Math.abs(middle(other.x) - middle(wall.x)) < 0.01));
  if (pieces.length !== 2) throw new Error(`expected the wall with the gap in two pieces, found ${pieces.length}`);
  const wallX = middle(pieces[0].x);
  const crateAt = sim.desc.bodies.find((body) => body.id === 'crate')!.at;
  const penward = Math.sign(crateAt[0] - wallX);
  const gapWall = { penFace: penward < 0 ? pieces[0].x.min : pieces[0].x.max, laneFace: penward < 0 ? pieces[0].x.max : pieces[0].x.min };
  const outer = alongZ.filter((wall) => (middle(wall.x) - wallX) * -penward > 0)
    .sort((a, b) => Math.abs(middle(b.x) - wallX) - Math.abs(middle(a.x) - wallX))[0];
  const outerWall = { face: penward < 0 ? outer.x.min : outer.x.max, zMiddle: middle(outer.z) };
  const sides = walls.filter((wall) => !wall.alongZ && Math.sign(middle(wall.x) - wallX) === penward);
  if (sides.length !== 2) throw new Error(`expected two pen side walls, found ${sides.length}`);
  const spawnZ = sim.desc.spawn.at[1];
  const [nearer, further] = [...sides].sort((a, b) => Math.abs(middle(a.z) - spawnZ) - Math.abs(middle(b.z) - spawnZ));
  const inside = (wall: { z: Span }) => ({ z: middle(wall.z), face: middle(wall.z) > crateAt[2] ? wall.z.min : wall.z.max });
  const span = (spans: Span[]): Span => ({ min: Math.min(...spans.map((each) => each.min)), max: Math.max(...spans.map((each) => each.max)) });
  const extent = { x: span(walls.map((wall) => wall.x)), z: span(walls.map((wall) => wall.z)) };
  return { penward, gapWall, outerWall, nearWall: inside(nearer), farWall: inside(further), spawnZ, extent };
}

/** The crate's half width (it is square). */
const crateHalf = ({ sim }: { sim: Sim }): number => {
  const crate = sim.desc.bodies.find((body) => body.id === 'crate')!;
  return (crate.parts[0].shape as { size: [number, number, number] }).size[0] / 2;
};

/** The click that runs the carriage from where it stands to its stop level with a z along the rail (the stop nearest). */
function carriageTo({ sim, z }: { sim: Sim; z: number }): SolutionStep[] {
  const slide = sim.desc.joints.find((joint) => joint.id === sim.handle('traveller').joint)!;
  const nearestStop = (at: number) => {
    const off = slide.stops!.map((stop) => Math.abs(slide.at[2] + slide.axis[2] * stop - at));
    return off.indexOf(Math.min(...off));
  };
  const from = nearestStop(sim.position('traveller')[2]), to = nearestStop(z);
  return to === from ? [] : [{ click: 'traveller', times: to - from }];
}

/** The click that runs the carriage from where it stands to the far end of its rail: its stop furthest from the winch. */
function carriageToFarEnd({ sim }: { sim: Sim }): SolutionStep[] {
  const slide = sim.desc.joints.find((joint) => joint.id === sim.handle('traveller').joint)!;
  const winchZ = sim.position('drum')[2];
  const stopsZ = slide.stops!.map((stop) => slide.at[2] + slide.axis[2] * stop);
  return carriageTo({ sim, z: stopsZ.reduce((furthest, z) => (Math.abs(z - winchZ) > Math.abs(furthest - winchZ) ? z : furthest)) });
}

/** Straight down: the line along which a turn about the room's up is seen from above. */
const FROM_ABOVE: Vec3 = [0, -1, 0];

/**
 * Which way, in a solution's signed `times`, turns the winch's crank anticlockwise, seen from above: by the drum's spin
 * for a click by the handle's way (Sim.clickMotion, at the crank), against straight down and against the line of sight
 * from where the player first stands (the spawn, at eye height), which looks down on it; 0 where the two disagree or
 * the drum does not turn. Clockwise as an eye sees it is a turn about its line of sight, right-handed (src/play/push.ts).
 */
function anticlockwiseFromAbove({ sim }: { sim: Sim }): 1 | -1 | 0 {
  const winch = sim.handle('winch');
  const crank = add(sim.position(winch.body), rotate(sim.rotation(winch.body), winch.at));
  const spin = sim.clickMotion({ handleId: winch.id, at: crank })?.spin;
  if (!spin) return 0;
  const { at } = sim.desc.spawn;
  const sight = sub(crank, [at[0], EYE, at[1]]);
  const clockwiseFromAbove = Math.sign(dot(spin, FROM_ABOVE)), clockwiseFromSpawn = Math.sign(dot(spin, sight));
  return clockwiseFromAbove !== 0 && clockwiseFromAbove === clockwiseFromSpawn ? (-clockwiseFromAbove as 1 | -1) : 0;
}

// Where a haul leaves the crate, asked of three places of the carriage in the same words, so that no question marks one
// place as the right one: out through the gap (its front past the lane's face of the wall, in the gap or beyond), or
// stopped against one wall of its pen.
const HAUL = [
  'Out through the gap into the lane',
  'Up against the wall the gap is in',
  'Up against the pen\'s wall nearest you',
  'Up against the pen\'s wall furthest from you',
];
function haulOption({ sim }: { sim: Sim }): number {
  const { penward, gapWall, nearWall, farWall } = yardOf({ sim });
  const half = crateHalf({ sim });
  const [x, , z] = sim.position('crate');
  const front = x - penward * half; // the crate's face toward the wall the gap is in
  // Past the lane's face of that wall, it can only have come through the gap.
  if ((front - gapWall.laneFace) * -penward > 0) return 0;
  const against = [
    Math.abs(front - gapWall.penFace) < TOUCH,
    Math.abs(z + Math.sign(nearWall.face - z) * half - nearWall.face) < TOUCH,
    Math.abs(z + Math.sign(farWall.face - z) * half - farWall.face) < TOUCH,
  ];
  // In a corner, against two at once, no one option is right.
  if (against.filter(Boolean).length !== 1) return -1;
  return 1 + against.indexOf(true);
}

/** Four Shift-clicks of the winch the way it winds in, from the start: the cable's slack taken in, and the crate hauled
 * until it stops (at the sixteenth click). */
const HAUL_FROM_START: SolutionStep[] = [{ click: 'winch', times: 20 }];

export default defineQuiz({
  room: 'lead-block',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Haul the crate into the lane\'s near corner under the rail',
        'Haul the crate into the lane\'s near corner on the pen\'s side',
        'Haul the crate into the lane\'s far corner under the rail',
        'Haul the crate into the lane\'s far corner on the pen\'s side',
      ],
      answer: 0,
      witness: 'The first view shows the outline, and the solve fills it: the crate hauled out through the gap and across the lane, then down the lane along its outer wall, under the rail, into the outline in the corner nearest you and the winch. The goal is "Drag the crate round the corner onto its outline."',
      // The outline in the lane (past the wall the gap is in), nearer its outer wall than that wall, and nearer the
      // player's first stand than the middle of the lane's length.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0].at;
          const { penward, gapWall, outerWall, spawnZ } = yardOf({ sim });
          if ((outline[0] - gapWall.laneFace) * -penward <= 0) return -1;
          const underRail = Math.abs(outline[0] - outerWall.face) < Math.abs(outline[0] - gapWall.laneFace);
          const near = Math.abs(outline[2] - spawnZ) < Math.abs(outerWall.zMiddle - spawnZ);
          return (near ? 0 : 2) + (underRail ? 0 : 1);
        },
      },
    },
    {
      id: 'winch-where',
      kind: 'perception',
      // Asked by the yard's walls, not by near or far: "the far end of its rail", in another question, says that the
      // winch stands near you.
      text: 'Where is the winch, as you first face the yard?',
      options: ['On your right, outside the yard\'s walls', 'On your right, inside the yard\'s walls', 'On your left, outside the yard\'s walls', 'On your left, inside the yard\'s walls'],
      answer: 0,
      witness: 'The first view, in every version: the winch, a drum with a crank on top, on a plinth at the front right, outside the yard\'s walls beyond the near end of the lane, the rail running back from beside it over the lane\'s outer wall.',
      // The player stands at the spawn looking along its look: right of that look is its cross with up. Outside the
      // walls is beyond the span of the yard's walls along x or along z, by a margin either way.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { at, look } = sim.desc.spawn;
          const drum = sim.position('drum');
          const right = (point: number[]) => (point[0] - at[0]) * -look[2] + (point[2] - at[1]) * look[0];
          const { extent } = yardOf({ sim });
          const beyond = Math.max(extent.x.min - drum[0], drum[0] - extent.x.max, extent.z.min - drum[2], drum[2] - extent.z.max);
          if (Math.abs(beyond) < 0.1) return -1;
          return (right(drum) > 0 ? 0 : 2) + (beyond > 0 ? 0 : 1);
        },
      },
    },
    {
      // Which way the winch pulls the crate once the carriage is away from the winch. Asked instead what a click of the
      // carriage moves, the right answer (nothing else) is what a blind reader expects of any carriage on a rail; and
      // which way the carriage runs is only the way a click pushes it. The winch's way is named by its crank's turn, seen
      // from above, as the player looks down on it, never by a mouse button: turned the other way, it pays cable out.
      id: 'far-end-pull',
      kind: 'wiring',
      text: 'If you run the carriage to the far end of its rail, then turn the winch\'s crank one stop anticlockwise, seen from above, which way does the crate slide?',
      options: [
        'Toward the wall the gap is in',
        'Toward the pen\'s wall furthest from you',
        'Toward the pen\'s wall nearest you',
        'Nowhere: it stays where it is',
      ],
      answer: 0,
      witness: 'The carriage clicked eleven stops to the rail\'s far end (two Shift-clicks and a click, three actions), the crate and the drum still, then the winch\'s crank turned one stop anticlockwise, seen from above, the way it winds the cable in (four actions): the carriage\'s run has taken up all but 0.1 m of the slack, so the stop drags the crate 0.25 m toward its pulley, mostly toward the wall the gap is in (0.23 m) and a little away from you (0.09 m), in every version. The way is checked by the drum\'s spin for a click by the handle\'s way (Sim.clickMotion, at the crank): about the room\'s up, so anticlockwise both seen from straight above and along the line of sight from the player\'s first stand, which looks down on it. That is the handle\'s way, +1. Turned clockwise instead, the crank pays cable out and the crate stays put.',
      // The crate's slide from where it is built (it rests there, and the carriage's run does not stir it), toward the
      // wall the gap is in against along that wall, toward the player or away. A slide with neither part half as much
      // again as the other is no option's. A crank whose anticlockwise way, seen from above, the room does not say is
      // none.
      check: {
        witness: ({ sim }) => [...carriageToFarEnd({ sim }), { click: 'winch', times: anticlockwiseFromAbove({ sim }) || 1 }],
        read: ({ sim, motion }) => {
          if (anticlockwiseFromAbove({ sim: atStart({ sim: new Sim(sim.desc) }) }) === 0) return -1;
          if (!visiblyMoved({ motion, body: 'crate' })) return 3;
          const { penward, nearWall } = yardOf({ sim });
          const start = sim.desc.bodies.find((body) => body.id === 'crate')!.at, now = sim.position('crate');
          const towardWall = (now[0] - start[0]) * -penward;
          const towardNear = (now[2] - start[2]) * Math.sign(nearWall.face - start[2]);
          if (towardWall > 1.5 * Math.abs(towardNear)) return 0;
          if (Math.abs(towardNear) > 1.5 * Math.abs(towardWall)) return towardNear > 0 ? 2 : 1;
          return -1;
        },
      },
    },
    {
      id: 'haul-from-start',
      kind: 'intervention',
      text: 'If you crank the winch as first found until the crate stops moving, where does the crate end up?',
      options: HAUL,
      answer: 2,
      witness: 'Four Shift-clicks of the winch the way it winds in (four actions): the first eleven clicks only take in slack, then the crate slides at a slant toward the pulley beside the winch and stops against the pen\'s near side wall, 0.7 m short of the wall the gap is in, in every version; the clicks after are held back. (The room\'s header has a crate hauled with the pulley off the gap\'s line meet the wall beside the gap; from the carriage\'s first three stops it meets the pen\'s near wall first.)',
      check: { witness: HAUL_FROM_START, read: haulOption },
    },
    {
      id: 'carriage-far-wall',
      kind: 'intervention',
      text: 'If you move the carriage level with the pen\'s wall furthest from you, then crank the winch, where does the crate end up?',
      options: HAUL,
      answer: [0, 1, 1],
      witness: 'The carriage clicked ten stops along the rail, level with the pen\'s far wall, then ten clicks of the winch (four actions): the crate heads at a slant for the pulley and meets the wall the gap is in 0.6 m further from you than its own line. In v0 the gap is there, and the crate goes out through it into the lane; in v1 and v2 it stops against the wall beside the gap (partly over the gap\'s far end in v1).',
      check: {
        witness: ({ sim }) => [...carriageTo({ sim, z: yardOf({ sim }).farWall.z }), { click: 'winch', times: 10 }],
        read: haulOption,
      },
    },
    {
      id: 'carriage-near-wall',
      kind: 'intervention',
      text: 'If you move the carriage level with the pen\'s wall nearest you, then crank the winch, where does the crate end up?',
      options: HAUL,
      answer: [1, 1, 0],
      witness: 'The carriage clicked four stops along the rail, level with the pen\'s near wall, then fifteen clicks of the winch (four actions): the crate heads at a slant for the pulley and meets the wall the gap is in 0.6 m nearer you than its own line. In v2 the gap is there, and the crate goes into it, its front out in the lane, and on through as the winch winds on; in v0 and v1 it stops against the wall beside the gap (partly over the gap\'s near end in v1).',
      check: {
        witness: ({ sim }) => [...carriageTo({ sim, z: yardOf({ sim }).nearWall.z }), { click: 'winch', times: 15 }],
        read: haulOption,
      },
    },
    {
      // The slack, asked as a property with no move in its words: asked as what a winch click or a carriage click
      // moves, its right answer is the obvious move failing or a carriage sliding free, both of which a blind reader
      // picks. (The crate's staying square to the walls goes unasked: it is what any game's crate does.)
      id: 'cable-slack',
      kind: 'hidden',
      text: 'As first found, how tight is the winch\'s cable to the crate?',
      options: [
        'Slack by a few metres',
        'Slack by a hand\'s width',
        'Just taut, not yet pulling',
        'Taut and pulling on the crate',
      ],
      answer: 0,
      witness: 'One Shift-click of the winch the way it winds in (five clicks, one action): the drum turns two and a half times and takes in 1.9 m of cable, and the crate does not stir; it first moves at the twelfth click, the cable having 4.2 m of slack, enough for the carriage to run the whole rail without pulling. A cable a hand\'s width slack or taut would move the crate at the first click.',
      // What the witness shows: the drum took in a metre or more and the crate did not stir. The slack itself, the
      // cable's length less its path through its points, as the room first stands, bins a room that moved it.
      check: {
        witness: [{ click: 'winch', times: 5 }],
        read: ({ sim, motion }) => {
          const cable = sim.desc.cables.find((candidate) => candidate.drums.length === 1)!, drum = cable.drums[0];
          const first = atStart({ sim: new Sim(sim.desc) });
          const path = first.cablePath(cable.id);
          const slack = first.cableLength(cable.id) - path.slice(1).reduce((sum, point, index) => sum + length(sub(point, path[index])), 0);
          const takenIn = drum.radius * (sim.jointPosition(drum.joint) - first.jointPosition(drum.joint));
          if (!visiblyMoved({ motion, body: 'crate' })) return takenIn >= 1 && slack >= takenIn ? 0 : -1;
          if (slack >= 1) return 0;
          if (slack > 0.3) return -1;
          if (slack > 0.03) return 1;
          return slack > -0.03 ? 2 : 3;
        },
      },
    },
  ],
});
