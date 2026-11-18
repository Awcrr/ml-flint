//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ratchet wheel and shutter's quiz: a crank rocks a blue arm (a T) through a purple rod, a pink pawl on the arm drives a
// toothed wheel and one on the board holds it, and the wheel's pinion runs a green shutter whose hole must come over a
// lamp. The crux is that the pawls, not the crank, set the way the wheel turns; a drive that jams knocks the rod's red
// catch flat, and the crank then swings nothing. The versions change which way the hole must go and how each pawl
// leans, so what lifting or moving a pawl does follows the version; the first click's catch and the T's swing do not.

import { length, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

const Z: [number, number, number] = [0, 0, 1];

/** An angle in degrees brought into (-180, 180]. */
const wrapped = ({ degrees }: { degrees: number }): number => ((((degrees + 180) % 360) + 360) % 360) - 180;

/** How the red catch stands on the rod it hangs from, in degrees: both bodies' turns read against the room's z axis,
 * so the rod's own swing (a few degrees over a crank turn) is taken out. The rod is built turned half round, so the
 * reading is only ever compared with its own at the start. */
const catchAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'rod catch', axis: Z }) - turned({ sim, body: 'rod', axis: Z });
/** How far the red catch leans from where it stood at the start, in degrees, either way. */
const catchLean = ({ sim, from }: { sim: Sim; from: number }): number => Math.abs(wrapped({ degrees: catchAngle({ sim }) - from }));

/** Which way a clockwise turn (as you face the board, negative about the room's z axis) takes the blue T's top: toward
 * the crank (+1) or away from it (-1). The T stands up from the wheel's axle, so a clockwise turn takes its top right. */
function clockwiseTowardCrank({ sim }: { sim: Sim }): number {
  const upright = rotate(sim.rotation('arm'), [0, 1, 0]);
  return Math.sign(upright[1]) * Math.sign(sim.position('crank disc')[0] - sim.position('arm')[0]);
}
/** How far the blue T has swung from `from` (its turn at the start), in degrees, toward the crank positive. */
const swingTowardCrank = ({ sim, from }: { sim: Sim; from: number }): number =>
  -wrapped({ degrees: turned({ sim, body: 'arm', axis: Z }) - from }) * clockwiseTowardCrank({ sim });

/** The pin of a pawl's own pair (the arm's two, or the board's two) that it does not hang on, and the take and put that
 * hang it there, turned over as that pin takes it: one move, two actions (and two coarse piece turns). */
function toEmptyPin({ sim, pawl }: { sim: Sim; pawl: 'arm pawl' | 'frame pawl' }): { pin: string; steps: SolutionStep[] } {
  const owner = pawl === 'arm pawl' ? 'arm ' : 'frame ';
  const pins = sim.desc.seats.filter((seat) => seat.name.startsWith(owner));
  const here = sim.position(pawl);
  const empty = pins.reduce((farthest, pin) => (length(sub(pin.at, here)) > length(sub(farthest.at, here)) ? pin : farthest));
  return { pin: empty.id, steps: [{ take: pawl }, { put: pawl, at: empty.at, rot: empty.rot }] };
}

/** One full turn of the crank, four stops with left clicks: one action as witnessCost counts it. */
const FULL_TURN: SolutionStep = { click: 'crank', times: 4 };

/** The most and the last of a value over a run. */
interface Track { most: number; end: number }
/** What a play's frames show over some quarter turns of the crank: the green shutter's offset (m, rightward as you face
 * the board), the blue T's swing (degrees, toward the crank positive) and the red catch's lean (degrees, either way),
 * the most of each (by size) and where each ends. */
interface CrankRun { shutter: Track; swing: Track; lean: Track }

/**
 * Turn the crank so many quarter turns with left clicks, after the moves `before`, on a fresh room come to rest as the
 * player first sees it, stepping it through each quarter for 4 s (as long as a play's settle after a click) and
 * watching. A check's witness is played through to rest before its read, which keeps no record of a part that went and
 * came back, or of a T that swung out and back.
 */
function crankRun({ desc, before, quarters }: { desc: RoomDesc; before: ({ sim }: { sim: Sim }) => SolutionStep[]; quarters: number }): CrankRun {
  const sim = atStart({ sim: new Sim(desc) });
  const shutterFrom = sim.position('shutter')[0], swingFrom = turned({ sim, body: 'arm', axis: Z }), leanFrom = catchAngle({ sim });
  play({ sim, steps: before({ sim }) });
  const now = () => ({
    shutter: sim.position('shutter')[0] - shutterFrom,
    swing: swingTowardCrank({ sim, from: swingFrom }),
    lean: catchLean({ sim, from: leanFrom }),
  });
  const run: CrankRun = { shutter: { most: 0, end: 0 }, swing: { most: 0, end: 0 }, lean: { most: 0, end: 0 } };
  const crank = sim.handle('crank').id;
  for (let quarter = 0; quarter < quarters; quarter++) {
    if (!sim.click(crank, 1, 1).ok) throw new Error('the crank refused a click');
    const clickedAt = sim.time;
    while (sim.time - clickedAt < 4) {
      sim.step();
      const seen = now();
      for (const key of ['shutter', 'swing', 'lean'] as const) {
        run[key].end = seen[key];
        if (Math.abs(seen[key]) > Math.abs(run[key].most)) run[key].most = seen[key];
      }
    }
  }
  return run;
}

// What the green shutter does over a full turn of the crank. A tooth of the wheel moves it 3.9 cm, a stroke of the T
// 5 cm; a drive that jams, or meets the near stop, moves it 1.6 cm at most and back, which no frame shows.
const SHUTTER = [
  'It moves right, and stays there',
  'It moves left, and stays there',
  'It moves one way, then comes back',
  'It stays where it is',
];
function shutterOption({ most, end }: Track): number {
  if (end >= SEEN.metres) return 0;
  if (end <= -SEEN.metres) return 1;
  if (Math.abs(end) >= 0.02) return -1;
  return Math.abs(most) >= SEEN.metres ? 2 : 3;
}

// What the blue T does over a full turn of the crank: it swings 20 degrees toward the crank and back on each turn, and
// a catch knocked over on the way back leaves it out, on its limit 23 degrees over or near it.
const SWING = [
  'It swings toward the crank, and is left there',
  'It swings away from the crank, and is left there',
  'It swings to and fro, and ends where it began',
  'It stays still where it is the whole time',
];
function swingOption({ most, end }: Track): number {
  if (end >= 12) return 0;
  if (end <= -12) return 1;
  if (Math.abs(end) >= SEEN.degrees) return -1;
  if (Math.abs(most) >= 12) return 2;
  return Math.abs(most) < SEEN.degrees ? 3 : -1;
}

export default defineQuiz({
  room: 'turn-the-pawls',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lights a drum through the gap in the green bar: asked of a gap in, under or over the bar, the habit
      // of a sliding shutter over a light would give the gap in it. They differ in which way the bar must go,
      // which the first view shows (the gap stands to one side of the lamp, the side following the version), and in
      // which drum lights, both called drums so that no shape tells the lamp from the target.
      options: [
        'Move the green bar right, to light the grey drum through its gap',
        'Move the green bar left, to light the grey drum through its gap',
        'Move the green bar right, to light the blue drum through its gap',
        'Move the green bar left, to light the blue drum through its gap',
      ],
      answer: [0, 0, 1],
      witness: 'The solve: each pawl that leans against the way the gap must go hung on its twin pin, turned over, then three turns of the crank bring the small gap in the green bar over the lamp, the blue drum behind the bar, and the grey drum on the post in front lights. In the first view the gap stands left of the blue drum in v0 and v1, so the bar must go right, and right of it in v2, so it must go left. The goal is "Light the target through the window in the shutter."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The gap's two short edging strips (the bar's other solid parts are long) against the lamp behind the bar.
          const strips = sim.desc.bodies.find((body) => body.id === 'shutter')!.parts
            .filter((barPart) => !barPart.visualOnly && barPart.shape.kind === 'box' && barPart.shape.size[0] < 0.05);
          if (!strips.length) return -1;
          const gapX = sim.position('shutter')[0] + strips[0].at[0];
          const lampX = sim.position(sim.desc.emitters[0].body)[0];
          // A gap left of the lamp comes over it as the bar goes right, one right of it as the bar goes left.
          return gapX < lampX ? 0 : 1;
        },
      },
    },
    {
      id: 'crank-where',
      kind: 'perception',
      text: 'Where on the board on the wall is the crank?',
      options: ['Near its top right corner', 'Near its top left corner', 'Near its bottom right corner', 'In its middle, on the wheel\'s axle'],
      answer: 0,
      witness: 'The first view, in every version: the crank, a blue disc with a dark handle, at the board\'s top right, its purple rod running left to the top of the blue T (the arm).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const crank = sim.position('crank disc'), wheel = sim.position('ratchet wheel');
          const board = sim.bounds('frame');
          const middle = [(board.min[0] + board.max[0]) / 2, (board.min[1] + board.max[1]) / 2];
          if (Math.hypot(crank[0] - wheel[0], crank[1] - wheel[1]) < 0.1) return 3;
          if (crank[1] > middle[1]) return crank[0] > middle[0] ? 0 : 1;
          return crank[0] > middle[0] ? 2 : -1;
        },
      },
    },
    {
      id: 'crank-swings-t',
      kind: 'wiring',
      // Which way, not which part: the rod plainly runs to the T in the first view, and the pink bar hung on it makes
      // the T the rod's lever from the words alone, as a ratchet's drive has it. Which way it swings first, the crank
      // at a dead point, no reading of the words tells.
      text: 'If you lift off the pink bar on the blue T, then click the crank once, what does the blue T do?',
      options: ['Its top swings toward the crank', 'Its top swings away from the crank', 'It turns right round with the crank', 'It stays still where it is'],
      answer: 0,
      witness: 'Take the arm\'s pawl and click the crank once (two actions), either way: the T stands at the end of its swing, the crank\'s pin at a dead point, so a quarter turn either way pulls its top 11 degrees over toward the crank, the wheel and the bar still. As first found the drive jams or meets its stop at once, the red catch tips flat and the T drops back 3 degrees (in v0 after 7 degrees toward the crank); with its pawl lifted it swings free, as it does on the first quarter turn after any pawl move that does not jam at once (the arm\'s pawl turned over, say).',
      check: {
        witness: [{ take: 'arm pawl' }, { click: 'crank', times: 1 }],
        read: ({ sim }) => {
          if (sim.held() !== 'arm pawl') return -1;
          // The T's hinge stops it 23 degrees over, so it never turns round with the crank.
          const swung = swingTowardCrank({ sim, from: turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'arm', axis: Z }) });
          if (swung >= SEEN.degrees) return 0;
          return swung <= -SEEN.degrees ? 1 : 3;
        },
      },
    },
    {
      id: 'first-click-flag',
      kind: 'intervention',
      text: 'If you click the crank once, what does the red flag on the purple rod do?',
      options: [
        'It tips over flat, and stays down',
        'It tips over flat, then springs back up',
        'It leans a little, then stands back up',
        'It does not move at all',
      ],
      answer: 0,
      witness: 'One click of the crank (one action), either way: in v1 and v2 the two pawls lean opposite ways and the drive jams at once; in v0 the wheel turns 6 degrees into the shutter\'s near stop and jams there, then comes back as the arm drops onto its limit. The push on the rod knocks the catch 90 degrees over, flat along the rod, and it stays there till the reset, the rod running free in its channel.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          const from = catchAngle({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (catchLean({ sim, from }) >= 60) return 0;
          const { lean } = crankRun({ desc: sim.desc, before: () => [], quarters: 1 });
          if (lean.most >= 60) return 1;
          return lean.most >= SEEN.degrees ? 2 : 3;
        },
      },
    },
    {
      id: 'lift-board-pawl',
      kind: 'hidden',
      text: 'If you lift off the pink bar on the board, then turn the crank one full turn, what does the green bar do?',
      options: SHUTTER,
      answer: [3, 3, 2],
      witness: 'Take the board\'s pawl and turn the crank four stops (two actions): the arm\'s pawl, leaning clockwise in every version, drives the wheel clockwise on its stroke. In v0 and v1 that is into the near stop 6 degrees on, so the drive jams at once and the catch tips flat, the bar back where it was (1.6 cm at most); in v2 it is the way to the window, and with nothing holding the wheel the left weight it lifts takes it back with the arm, so the bar goes 5 cm left and comes back: nothing but the board\'s pawl keeps what the arm gains.',
      check: {
        witness: [{ take: 'frame pawl' }, FULL_TURN],
        read: ({ sim }) => {
          if (sim.held() !== 'frame pawl') return -1;
          return shutterOption(crankRun({ desc: sim.desc, before: () => [{ take: 'frame pawl' }], quarters: 4 }).shutter);
        },
      },
    },
    {
      id: 'arm-pawl-over',
      kind: 'intervention',
      // What the T does, not the bar: asked of the bar, the habit of a ratchet (a drive pawl turned over alone jams
      // against the holding one) would give v0's answer, the bar staying put. The jam comes only on the T's way
      // back, after it has swung out free, which that habit does not say.
      text: 'If you move the pink bar on the blue T to the T\'s empty pin, then turn the crank one full turn, what does the blue T do?',
      options: SWING,
      answer: [0, 2, 0],
      witness: 'Take the arm\'s pawl and hang it, turned over, on the arm\'s other pin, then turn the crank four stops (three actions as witnessCost counts them; turning the pawl over is two coarse piece turns more): it now leans anticlockwise, so it rides over the teeth as the T swings out toward the crank and drives on the way back. In v1 the board\'s pawl leans that way too: the T swings to and fro and the bar moves 5 cm right and stays. In v0 the board\'s pawl leans the other way and the drive jams, and in v2 the wheel meets its near stop, both on the way back, so the catch tips flat there and the T is left out toward the crank, 21 degrees over.',
      check: {
        witness: ({ sim }) => [...toEmptyPin({ sim, pawl: 'arm pawl' }).steps, FULL_TURN],
        read: ({ sim }) => {
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const { pin } = toEmptyPin({ sim: fresh, pawl: 'arm pawl' });
          if (sim.seated(pin) !== 'arm pawl') return -1;
          const { swing } = crankRun({ desc: sim.desc, before: ({ sim: start }) => toEmptyPin({ sim: start, pawl: 'arm pawl' }).steps, quarters: 4 });
          // The witness, played through to rest, must leave the T where the watched run does.
          const left = swingTowardCrank({ sim, from: turned({ sim: fresh, body: 'arm', axis: Z }) });
          if (Math.abs(left - swing.end) > SEEN.degrees) return -1;
          return swingOption(swing);
        },
      },
    },
    {
      id: 'board-pawl-over',
      kind: 'intervention',
      // What the flag does, not the bar: asked of the bar, the habit of a ratchet (a holding pawl turned over alone jams
      // the drive) would give v0's answer. That the catch, not the crank, gives way in a jam is the room's own,
      // found by a first click. A lean of 5 degrees as the drive works is no option: the flag stands.
      text: 'If you move the pink bar on the board to the board\'s empty pin, then turn the crank one full turn, what does the red flag do?',
      options: [
        'It tips over flat, and stays down',
        'It tips over flat, then springs back up',
        'It stays standing upright the whole time',
        'It snaps off the rod, and drops to the floor',
      ],
      answer: [0, 0, 2],
      witness: 'Take the board\'s pawl and hang it, turned over, on the board\'s pin on the other side of the wheel, then turn the crank four stops (three actions as witnessCost counts them; turning the pawl over is two coarse piece turns more). In v0 it now leans against the arm\'s pawl and the drive jams at once; in v1 both lean clockwise, into the near stop; either way the catch tips flat on the first quarter turn and stays down, and the crank swings nothing after. In v2 both lean clockwise, the way to the window: the bar moves a tooth left (3.9 cm) and stays, and the flag stands, leaning 6 degrees at most as the drive works.',
      check: {
        witness: ({ sim }) => [...toEmptyPin({ sim, pawl: 'frame pawl' }).steps, FULL_TURN],
        read: ({ sim }) => {
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const { pin } = toEmptyPin({ sim: fresh, pawl: 'frame pawl' });
          if (sim.seated(pin) !== 'frame pawl') return -1;
          if (sim.bounds('rod catch').max[1] < 0.5) return 3;
          const { lean } = crankRun({ desc: sim.desc, before: ({ sim: start }) => toEmptyPin({ sim: start, pawl: 'frame pawl' }).steps, quarters: 4 });
          // The witness, played through to rest, must leave the flag as the watched run does.
          const over = catchLean({ sim, from: catchAngle({ sim: fresh }) }) >= 60;
          if (over !== lean.end >= 60) return -1;
          if (lean.end >= 60) return 0;
          if (lean.most >= 60) return 1;
          return lean.most < 30 ? 2 : -1;
        },
      },
    },
  ],
});
