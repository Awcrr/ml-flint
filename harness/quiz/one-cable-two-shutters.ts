//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter hangers' quiz: a lamp's beam crosses the room low to a target, and two hangers hang from the ends of
// one cable over a winch drum: a click of its wheel lifts one hanger 5 cm and lowers the other as far; the drum holds.
// Each shutter has one hole and hangs on the pegs of its colour; the crux is that winding only shares out the holes'
// total shortfall, which the pegs must make up. The versions cut the holes at different heights, so where the beam
// meets a shutter on a given peg (teal's bottom and middle, yellow's middle) follows them.

import { add, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** Where a shutter is set down to hang on a peg: on top of the peg, as the room's solution puts it. */
const pegTop = ({ sim, peg }: { sim: Sim; peg: string }): Vec3 => {
  const seat = sim.desc.seats.find((candidate) => candidate.name === peg);
  if (!seat) throw new Error(`no peg ${peg}`);
  return [seat.at[0], seat.at[1] + 0.015, seat.at[2]];
};

/** A shutter taken from the rack and hung on a peg: two actions. */
const hang = ({ shutter, peg }: { shutter: string; peg: string }) =>
  ({ sim }: { sim: Sim }): SolutionStep[] => [{ take: shutter }, { put: shutter, at: pegTop({ sim, peg }) }];

/**
 * The runs of height, across the shutter's plate on the beam's line, at which a line along the beam passes the shutter,
 * as [lowest, highest], within half a metre of the beam: the hole, and below or above the plate where it ends short.
 */
function passages({ sim, shutter, beamHeight, beamDepth }: { sim: Sim; shutter: string; beamHeight: number; beamDepth: number }): { low: number; high: number; atLowEnd: boolean; atHighEnd: boolean }[] {
  const plateX = sim.position(shutter)[0];
  const heights = Array.from({ length: 201 }, (_, index) => beamHeight - 0.5 + index * 0.005);
  const open = heights.map((height) => sim.firstHitAlong({ from: [plateX - 0.1, height, beamDepth], dir: [1, 0, 0], max: 0.2 })?.body !== shutter);
  const runs: { low: number; high: number; atLowEnd: boolean; atHighEnd: boolean }[] = [];
  heights.forEach((height, index) => {
    if (!open[index]) return;
    if (index > 0 && open[index - 1]) runs[runs.length - 1].high = height;
    else runs.push({ low: height, high: height, atLowEnd: index === 0, atHighEnd: false });
  });
  for (const run of runs) run.atHighEnd = run.high === heights[heights.length - 1];
  return runs;
}

// Where the lamp's beam meets a shutter hung on a peg: through its hole, on the plate above or below the hole (every
// near miss is a whole 5 cm click out, so it strikes the dark ring round the hole at least 3 cm from it), or under it.
const BEAM = [
  'The beam goes through its hole',
  'The beam strikes it above its hole',
  'The beam strikes it below its hole',
  'The beam passes beneath it',
];
function beamOption({ sim, shutter }: { sim: Sim; shutter: string }): number {
  const [origin, next] = sim.beams[0];
  const beamHeight = origin[1], beamDepth = origin[2];
  const runs = passages({ sim, shutter, beamHeight, beamDepth });
  const holes = runs.filter((run) => !run.atLowEnd && !run.atHighEnd);
  if (holes.length !== 1) return -1;
  const hole = (holes[0].low + holes[0].high) / 2;
  const direction = normalize(sub(next, origin));
  const struck = sim.firstHitAlong({ from: origin, dir: direction, max: 10 });
  if (struck?.body === shutter) {
    if (hole < beamHeight - 0.025) return 1;
    return hole > beamHeight + 0.025 ? 2 : -1;
  }
  // Not stopped by it: it passed through the hole, or under the plate, on its way to whatever it struck beyond.
  if (struck && origin[0] + struck.distance * direction[0] < sim.position(shutter)[0]) return -1;
  if (Math.abs(hole - beamHeight) < 0.025) return 0;
  return runs.some((run) => run.atLowEnd && run.high > beamHeight) ? 3 : -1;
}

// Where the lamp's beam meets a shutter hung on a peg, telling a near miss from a far one: through its hole, on the
// dark square round the hole (13 cm across, so a hole a click, 5 cm, off the beam), or on the plate above or below the
// square (two clicks off or more). Asked of the yellow shutter's middle peg, a click below the beam in v0 and two in v1:
// a hanger that sank under the shutter's weight would leave its hole far below, which is not v0's answer.
const SQUARE = [
  'The beam goes through its hole',
  'The beam strikes the dark square round its hole',
  'The beam strikes it above the dark square',
  'The beam strikes it below the dark square',
];
function squareOption({ sim, shutter }: { sim: Sim; shutter: string }): number {
  const [origin, next] = sim.beams[0];
  const beamHeight = origin[1], beamDepth = origin[2];
  const holes = passages({ sim, shutter, beamHeight, beamDepth }).filter((run) => !run.atLowEnd && !run.atHighEnd);
  if (holes.length !== 1) return -1;
  const holeAbove = (holes[0].low + holes[0].high) / 2 - beamHeight;
  const offset = Math.abs(holeAbove);
  const direction = normalize(sub(next, origin));
  const struck = sim.firstHitAlong({ from: origin, dir: direction, max: 10 });
  if (struck?.body !== shutter) {
    // Not stopped by it: it passed through the hole, on its way to whatever it struck beyond.
    if (struck && origin[0] + struck.distance * direction[0] < sim.position(shutter)[0]) return -1;
    return offset < 0.025 ? 0 : -1;
  }
  // The square reaches 6.5 cm from the hole's centre: a click off is well inside it, two clicks well past it.
  if (offset >= 0.025 && offset <= 0.055) return 1;
  if (offset >= 0.08) return holeAbove < 0 ? 2 : 3;
  return -1;
}

/** How far the left hanger dips (metres) while the teal shutter is hung on its bottom peg, watched step by step for 3 s
 * on a fresh room: a hanger that dipped and came back rests where it began, which a witness played to rest cannot tell
 * from one that never moved. */
function dipOnHanging({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.take('teal shutter').ok) return NaN;
  sim.settle(6);
  const before = sim.position('left hanger')[1];
  if (!sim.place(pegTop({ sim, peg: 'left peg 1' })).ok) return NaN;
  let lowest = before;
  for (const until = sim.time + 3; sim.time < until;) {
    sim.step();
    lowest = Math.min(lowest, sim.position('left hanger')[1]);
  }
  return before - lowest;
}

/** The blue wheel's rim, round the drum's axle (metres): the flanges either side of the cable. */
const WHEEL_RIM = 0.17;

/**
 * The way (a solution's signed `times`) that turns the blue wheel so its top edge moves toward the lamp: a click by the
 * handle's way moves the top of its rim along Sim.clickMotion's `velocity`, either toward the lamp (where the beam
 * starts) or away from it. It is against the handle's own way, -1, in every version; a click's button says nothing of
 * it, since a click pushes the wheel at the spot clicked.
 */
function towardLampWay({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('crank');
  const hub = add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
  const topEdge = add(hub, [0, WHEEL_RIM, 0]);
  const velocity = sim.clickMotion({ handleId: handle.id, at: topEdge })?.velocity;
  if (!velocity) throw new Error('the blue wheel does not turn');
  const towardLamp = sub(sim.beams[0][0], topEdge);
  const along = dot(normalize(velocity), normalize(towardLamp));
  if (Math.abs(along) < 0.5) throw new Error('the blue wheel\'s top edge moves neither toward the lamp nor away');
  return along > 0 ? 1 : -1;
}

/** How far a hanger stands above where it stood as first found (metres). */
const raised = ({ sim, hanger }: { sim: Sim; hanger: string }): number =>
  sim.position(hanger)[1] - atStart({ sim: new Sim(sim.desc) }).position(hanger)[1];

export default defineQuiz({
  room: 'one-cable-two-shutters',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two options light the target through both shutters, as the room's name suggests, and tell them apart only by
      // which one is nearer the lamp, which no words say (the first view shows the lamp at the left, the left hanger's
      // pegs teal); the other two light it through one alone.
      options: [
        'Light the target through both shutters, the teal one nearer the lamp',
        'Light the target through both shutters, the yellow one nearer the lamp',
        'Light the target through one shutter, the other held in your hand',
        'Light the target through one shutter, the other left on a rack',
      ],
      answer: 0,
      witness: 'The solve: teal and yellow hung on the pegs of their colour, teal on the left hanger nearer the lamp and yellow on the right, then the wheel clicked until both holes stand on the beam and the target lights. A hanger\'s pegs take only the shutter of their colour (teal set down on the right hanger is refused), a shutter on a rack always stops the light, and the target lit through one shutter with the other in the hand (teal on its bottom peg in v0 and v1, yellow on its middle one in v2) does not count. The goal is "Shine the lamp through both shutters onto the target, each shutter hanging on a peg of its own colour."',
    },
    {
      id: 'lamp-rack-pegs',
      kind: 'perception',
      text: 'How many pegs stand along the empty rack by the lamp?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 2,
      witness: 'The first view, in every version: the empty rack between the lamp and the hangers, four pegs along its crossbar (the rack by the target, behind the shutters, has five).',
      check: { witness: [], read: ({ sim }) => sim.desc.seats.filter((seat) => seat.body === 'lamp rack').length - 2 },
    },
    {
      id: 'left-click-wheel',
      kind: 'wiring',
      // The way is named by the lamp, whose side no words say, not "clockwise": with the cable taken to run over the
      // wheel's top, clockwise winds in the left hanger's end, and the answer could be read off that.
      text: 'If you turn the blue wheel at the top of the frame one stop, so its top edge moves toward the lamp, what do the hangers do?',
      options: [
        'The left hanger goes up and the right one comes down',
        'The right hanger goes up and the left one comes down',
        'Both hangers go up together',
        'Both hangers come down together',
      ],
      answer: 1,
      witness: 'One stop of the blue wheel with its top edge moving toward the lamp, by the left wall (one action; against the handle\'s own way, -1, in every version, checked by Sim.clickMotion: the top of the rim moves toward the beam\'s start): it pays out the left hanger\'s end of the cable and winds in the right\'s, so the right hanger rises 5 cm and the left one comes down 5 cm, in every version.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: towardLampWay({ sim }) }],
        read: ({ sim }) => {
          const leftRise = raised({ sim, hanger: 'left hanger' }), rightRise = raised({ sim, hanger: 'right hanger' });
          const leftUp = leftRise >= SEEN.metres, leftDown = leftRise <= -SEEN.metres;
          const rightUp = rightRise >= SEEN.metres, rightDown = rightRise <= -SEEN.metres;
          if (leftUp && rightDown) return 0;
          if (rightUp && leftDown) return 1;
          if (leftUp && rightUp) return 2;
          return leftDown && rightDown ? 3 : -1;
        },
      },
    },
    {
      id: 'hanging-holds',
      kind: 'hidden',
      text: 'If you hang the teal shutter on the left hanger, what does that hanger do?',
      options: [
        'It stays where it was',
        'It slips down a little, then holds',
        'It slips down as far as it will go',
        'It dips, then comes back up to where it was',
      ],
      answer: 0,
      witness: 'Take the teal shutter and hang it on the left hanger\'s bottom peg (two actions): the hanger does not move (under a millimetre), since the drum holds wherever it is left against a shutter\'s weight, twice over.',
      check: {
        witness: hang({ shutter: 'teal shutter', peg: 'left peg 1' }),
        read: ({ sim }) => {
          const rise = raised({ sim, hanger: 'left hanger' });
          if (rise >= SEEN.metres) return -1;
          if (rise <= -0.15) return 2;
          if (rise <= -SEEN.metres) return 1;
          const dip = dipOnHanging({ desc: sim.desc });
          if (Number.isNaN(dip)) return -1;
          return dip >= SEEN.metres ? 3 : 0;
        },
      },
    },
    {
      id: 'teal-bottom-peg',
      kind: 'intervention',
      text: 'If you hang the teal shutter on the left hanger\'s bottom peg, where does the beam meet it?',
      options: BEAM,
      answer: [0, 0, 1],
      witness: 'Take the teal shutter and hang it on the left hanger\'s bottom peg (two actions). In v0 and v1 its hole is cut level with the beam there, which passes through and strikes the yellow shutter on the rack beyond; in v2 the hole is 15 cm lower and the beam strikes the plate above it.',
      check: { witness: hang({ shutter: 'teal shutter', peg: 'left peg 1' }), read: ({ sim }) => beamOption({ sim, shutter: 'teal shutter' }) },
    },
    {
      id: 'yellow-middle-peg',
      kind: 'intervention',
      text: 'If you hang the yellow shutter on the right hanger\'s middle peg, where does the beam meet it?',
      options: SQUARE,
      answer: [1, 2, 0],
      witness: 'Take the yellow shutter and hang it on the right hanger\'s middle peg, 15 cm above its bottom one (two actions). Its hole stands 5 cm below the beam in v0, and the beam strikes the dark square round it; 10 cm below in v1, and the beam strikes the plate above the square; in v2 it is level, and the beam passes through to the teal shutter on the rack.',
      check: { witness: hang({ shutter: 'yellow shutter', peg: 'right peg 2' }), read: ({ sim }) => squareOption({ sim, shutter: 'yellow shutter' }) },
    },
    {
      // A middle peg, not a bottom or a top one, whose name says which way its hole is likely to be off the beam.
      id: 'teal-middle-peg',
      kind: 'intervention',
      text: 'If you hang the teal shutter on the left hanger\'s middle peg, where does the beam meet it?',
      options: BEAM,
      answer: [2, 2, 1],
      witness: 'Take the teal shutter and hang it on the left hanger\'s middle peg, 10 cm above its bottom one (two actions, the first of v1\'s solution). Its hole stands 10 cm above the beam in v0 and v1, and the beam strikes the plate below it; in v2 it stands 5 cm below, and the beam strikes the dark ring above it.',
      check: { witness: hang({ shutter: 'teal shutter', peg: 'left peg 2' }), read: ({ sim }) => beamOption({ sim, shutter: 'teal shutter' }) },
    },
  ],
});
