//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Trough and pockets' quiz: a long trough sloping down an orchard shed, a heavy ball held at its high end by a bar a red
// crank swings up, and three iron flaps in its floor over glazed pits, one green, each hinged at its uphill end and sprung
// shut, so a rolling ball runs over it and a ball resting on its lower half drops through. The crux is that the robot,
// standing in the trough, is the stop that rests the ball on a flap, a body's radius uphill of its middle. The versions
// change only which flap is green: which one it is, and the colour of the pit a stand by a given flap drops the ball in.

import { solutionOf } from '../../src/core/builder.ts';
import { trig } from '../../src/core/exact-math.ts';
import { add, length, quatAngle, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import troughAndPockets from '../../src/rooms/trough-and-pockets.ts';
import { SEEN, atStart, defineQuiz, goalHolds } from '../quiz.ts';

/** The way into the trough, the same in every version: round to the foot of the steps outside its right wall, along
 * to the door, and in through it onto the trough's middle line, as the room's solution walks it (walking is free). */
const WAY_IN = solutionOf(troughAndPockets, 0).filter((step) => 'walk' in step).slice(0, 3);

/** The hue (degrees) and spread (0 to 1, the largest channel less the smallest) of a colour like '#4fa86a'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

/** A flap as first found: its id, whether it is painted green (a grey one is iron, no hue), the z of its end nearer the
 * ball (its uphill end) and of its end further from it, of its middle, and its height. */
interface Flap { id: string; green: boolean; near: number; far: number; middle: number; height: number }

/** The flaps as first found, nearest the ball first; which way along z leads from the ball down the trough; and where
 * the ball stands. */
function flapsFromBall({ desc }: { desc: RoomDesc }): { flaps: Flap[]; down: number; ball: Vec3 } {
  const sim = atStart({ sim: new Sim(desc) });
  const ball = sim.position('ball');
  const palette = paletteById(desc.palette);
  const bodies = desc.bodies.filter((body) => /^flap /.test(body.id));
  const down = Math.sign(sim.position(bodies[0].id)[2] - ball[2]);
  const flaps = bodies.map((body) => {
    const colour = colourIn({ palette, colour: body.parts[0].color ?? palette.worked });
    const { hue, spread } = hueOf({ color: colour });
    const { min, max } = sim.bounds(body.id);
    const [near, far] = down > 0 ? [min[2], max[2]] : [max[2], min[2]];
    const at = sim.position(body.id);
    return { id: body.id, green: spread > 0.2 && hue >= 90 && hue <= 170, near, far, middle: at[2], height: at[1] };
  });
  flaps.sort((one, other) => Math.abs(one.middle - ball[2]) - Math.abs(other.middle - ball[2]));
  return { flaps, down, ball };
}

/** The flap painted green, as first found. */
const greenFlap = ({ flaps }: { flaps: Flap[] }): Flap => flaps.find((flap) => flap.green)!;

/** The trough's middle line, across the room: where the robot walks up it from the door. */
const middleLine = ({ sim }: { sim: Sim }): number => {
  const { min, max } = sim.bounds('trough');
  return (min[0] + max[0]) / 2;
};

/** Into the trough by the door, up it to stand on its middle line at z, and the red crank turned one stop there, its
 * knob toward the trough's low end (the handle's way, +1; see knobWentTowardLowEnd): one action, the walks free. */
const standAndRelease = ({ sim, z }: { sim: Sim; z: number }): SolutionStep[] => [
  ...WAY_IN, { walk: [middleLine({ sim }), z] }, { click: 'gate', times: 1 },
];

/** Standing level with the uphill end (the end nearer the ball) of a flap. */
const standAtUphillEnd = ({ sim, pick }: { sim: Sim; pick: ({ flaps }: { flaps: Flap[] }) => Flap }): SolutionStep[] =>
  standAndRelease({ sim, z: pick({ flaps: flapsFromBall({ desc: sim.desc }).flaps }).near });

/** Standing 10 cm past a flap's end further from the ball (the room's solution stands so past the green one). */
const standPast = ({ sim, pick }: { sim: Sim; pick: ({ flaps }: { flaps: Flap[] }) => Flap }): SolutionStep[] => {
  const { flaps, down } = flapsFromBall({ desc: sim.desc });
  return standAndRelease({ sim, z: pick({ flaps }).far + down * 0.1 });
};

/** Where the ball is now, against the room as first found: whether it has dropped (15 cm or more below where it would
 * rest on the channel's floor there, the flaps' line), how far down the trough it is and was (z, signed from the
 * ball's end), and the flap over whose span (and its pit's run on past it) it lies, if any. */
function ballNow({ sim }: { sim: Sim }): { dropped: boolean; along: number; startAlong: number; over: Flap | undefined; flaps: Flap[]; down: number } {
  const { flaps, down, ball: ballAtStart } = flapsFromBall({ desc: sim.desc });
  const [first, last] = [flaps[0], flaps[flaps.length - 1]];
  const lineAt = ({ z }: { z: number }) => first.height + ((z - first.middle) * (last.height - first.height)) / (last.middle - first.middle);
  const restsOver = ballAtStart[1] - lineAt({ z: ballAtStart[2] });
  const ball = sim.position('ball');
  const along = ball[2] * down;
  const over = flaps.find((flap) => along > flap.near * down - 0.05 && along < flap.far * down + 0.15);
  return { dropped: ball[1] - lineAt({ z: ball[2] }) < restsOver - 0.15, along, startAlong: ballAtStart[2] * down, over, flaps, down };
}

// Where the ball ends up after a stand in the trough and a click, as a frame shows it: dropped through a flap into the
// glazed pit under it (green or grey), stopped against the robot in the channel, or never let go. None of them says
// what a ball does that rolls on past a flap, which is first-click's to ask.
const OUT = ['In the pit under the green flap', 'In the pit under a grey flap', 'At rest against you, in no pit', 'Behind the bar, where it began'];
/** Which of OUT's options the room ends in: dropped over a flap, by its colour; at rest uphill of the robot and within
 * half a metre of it (it rests 22 cm from the robot's middle); or within 5 cm of where it began. */
function outOption({ sim }: { sim: Sim }): number {
  const { dropped, along, startAlong, over, down } = ballNow({ sim });
  if (dropped) return over ? (over.green ? 0 : 1) : -1;
  if (Math.abs(along - startAlong) < 0.05) return 3;
  const robot = sim.body!.feet()[2] * down;
  return along < robot && robot - along < 0.5 ? 2 : -1;
}

// Where the ball ends up after a click from where the robot starts, outside the trough: through the first flap it meets,
// through a later one, or on past them all, either down the hole into the bin at the low end or to rest against the
// low end's wall. A ball that rolls past the flaps has those two to choose between, so a reader sure that shut flaps
// hold a rolling ball is no surer of the answer.
const FIRST = [
  'In the pit under the flap nearest the ball',
  'In a pit under one of the other flaps',
  'Down a hole at the trough\'s low end',
  'Against the wall at the trough\'s low end',
];
/** Which of FIRST's options the room ends in: dropped over a flap, the nearest the ball or another; or 20 cm or more
 * past the last flap, dropped (the bin) or not (the wall). */
function firstOption({ sim }: { sim: Sim }): number {
  const { dropped, along, over, flaps, down } = ballNow({ sim });
  if (dropped && over) return over.id === flaps[0].id ? 0 : 1;
  if (along > flaps[flaps.length - 1].far * down + 0.2) return dropped ? 2 : 3;
  return -1;
}

/** Whether the red crank's knob went toward the trough's low end over the witness, the way the questions name its turn
 * (a click pushes the crank where it is clicked, so a button names no way: src/play/push.ts): a spot on its arm 10 cm
 * from its hub, which hangs straight down from it in the gate's frame (the view draws a crank's arm along the handle's
 * own x, which a handle sticking out along x, as this one does, turns down), now 3 cm or more further down the trough
 * than on the room as first found. */
function knobWentTowardLowEnd({ sim }: { sim: Sim }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const { down } = flapsFromBall({ desc: sim.desc });
  const armSpot = add(sim.handle('gate').at, [0, -0.1, 0]);
  const spotIn = ({ room }: { room: Sim }) => add(room.position('gate'), rotate(room.rotation('gate'), armSpot));
  return (spotIn({ room: sim })[2] - spotIn({ room: fresh })[2]) * down >= SEEN.metres;
}

/** A read that gives its answer only where the witness turned the crank's knob toward the low end, -1 otherwise. */
const ifKnobTowardLowEnd = ({ read }: { read: ({ sim }: { sim: Sim }) => number }) => ({ sim }: { sim: Sim }): number =>
  (knobWentTowardLowEnd({ sim }) ? read({ sim }) : -1);

/** Where the bar in front of the ball (the gate: the bar and the arm it hangs on, its origin on the axle) points from
 * its axle, in degrees over the level: -90 hanging straight down, 0 level, 90 straight up. The bar is the gate's part
 * that hangs lowest under the axle as built. */
function armElevation({ sim }: { sim: Sim }): number {
  const gate = sim.desc.bodies.find((body) => body.id === 'gate')!;
  const barInGate = gate.parts.map((part) => part.at).sort((one, other) => one[1] - other[1])[0];
  const [across, up, alongRoom] = rotate(sim.rotation('gate'), barInGate);
  return (trig.atan2(up, length([across, 0, alongRoom])) * 180) / Math.PI;
}

/** The highest the bar in front of the ball points (armElevation) over one stop of the red crank, its knob toward the
 * low end, on a fresh room watched step by step for 4 s, since a bar that swung up and dropped back ends where it
 * began, as one that never moved does. */
function highestArm({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  let highest = armElevation({ sim });
  if (!sim.click(sim.handle('gate').id, 1, 1).ok) return highest;
  const clickedAt = sim.time;
  while (sim.time - clickedAt < 4) {
    sim.step();
    highest = Math.max(highest, armElevation({ sim }));
  }
  return highest;
}

/** Where the bar points (armElevation), as the crank question's options name it: 'level' within 30 degrees of the
 * level, 'up' 60 degrees or more over it, 'hanging' 60 degrees or more under it, and 'between' otherwise. */
const armPlace = ({ elevation }: { elevation: number }): 'level' | 'up' | 'hanging' | 'between' =>
  (Math.abs(elevation) <= 30 ? 'level' : elevation >= 60 ? 'up' : elevation <= -60 ? 'hanging' : 'between');

/** Which edge of the flap that opened most over the witness stayed put while the opposite one swung down: its hinge,
 * as an option of the hinge question (its uphill end, nearer the ball; its downhill end; its long side by the glass; the
 * other side). */
function hingeOption({ sim }: { sim: Sim }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const flaps = sim.desc.bodies.filter((body) => /^flap /.test(body.id));
  const turnedBy = ({ id }: { id: string }) => quatAngle(sim.rotation(id), fresh.rotation(id));
  const opened = flaps.map((body) => body.id).sort((one, other) => turnedBy({ id: other }) - turnedBy({ id: one }))[0];
  const body = flaps.find((flap) => flap.id === opened)!;
  const shape = body.parts[0].shape;
  if (shape.kind !== 'box') return -1;
  const [wide, , long] = shape.size;
  // The flap's edges, at the middles of its two ends (along the trough) and of its two long sides, as first found and now.
  const edges: Vec3[] = [[0, 0, -long / 2], [0, 0, long / 2], [-wide / 2, 0, 0], [wide / 2, 0, 0]];
  const worldOf = ({ room, local }: { room: Sim; local: Vec3 }) => add(room.position(opened), rotate(room.rotation(opened), local));
  const shift = edges.map((local) => length(sub(worldOf({ room: sim, local }), worldOf({ room: fresh, local }))));
  const hinge = shift.indexOf(Math.min(...shift));
  const opposite = hinge ^ 1;
  if (shift[hinge] > SEEN.metres || shift[opposite] < 0.1) return -1;
  const [hingeAt, otherAt] = [worldOf({ room: fresh, local: edges[hinge] }), worldOf({ room: fresh, local: edges[opposite] })];
  if (hinge < 2) return hingeAt[1] > otherAt[1] ? 0 : 1;
  // The trough's glass: its clear parts, the wall along the channel and the pits' fronts.
  const trough = sim.desc.bodies.find((candidate) => candidate.id === 'trough')!;
  const clear = trough.parts.filter((part) => part.clear);
  const glassX = trough.at[0] + clear.reduce((sum, part) => sum + part.at[0], 0) / clear.length;
  return Math.abs(hingeAt[0] - glassX) < Math.abs(otherAt[0] - glassX) ? 2 : 3;
}

export default defineQuiz({
  room: 'trough-and-pockets',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four name the green flap and are of one form, each with a clause, so that neither "the quiz singles out the
      // green flap" nor an add-on clause picks one out; two drop the ball, green and grey, mirror images, so that "a
      // room of pockets wants a drop" leaves two.
      options: [
        'Drop the ball through the green flap, not a grey one',
        'Drop the ball through a grey flap, not the green one',
        'Bring the ball to rest on the green flap, not in its pit',
        'Bring the ball to rest short of the green flap, not on it',
      ],
      answer: 0,
      witness: 'The solve: in by the door, up the trough to stand 10 cm past the green flap\'s downhill end, and the crank clicked once (one action, the walks free); the ball rolls up against the robot, rests on the green flap\'s lower half, which gives way, and drops into the pit under it, the flap left hanging open over it. The goal is "Drop the ball into the green pocket."',
      check: { witness: ({ sim }) => standPast({ sim, pick: greenFlap }), read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'green-flap',
      kind: 'perception',
      text: 'Which of the flaps in the trough\'s floor is painted green?',
      options: ['The one nearest the ball', 'The second one from the ball', 'The one furthest from the ball'],
      answer: [1, 0, 2],
      witness: 'The first view: three square plates in a row along the trough\'s glass side, the ball behind its bar at the far end; the green one is the middle one in v0, the one nearest the ball in v1 and the one nearest the viewer in v2.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { flaps } = flapsFromBall({ desc: sim.desc });
          const green = flaps.flatMap((flap, index) => (flap.green ? [index] : []));
          return green.length === 1 ? green[0] : -1;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'What does turning the knob of the red crank at the trough\'s far end one stop toward the low end do to the bar in front of the ball?',
      // Two places it could end (level, straight up) by two fates (stays, drops back), every one letting the ball out
      // under it, so that neither "a crank's stops hold it where it is turned" nor first-click's options (each with the
      // ball let go by one stop) picks one, and no option shares more with the others than the rest do.
      options: [
        'Swings it up to level, where it stays',
        'Swings it straight up, where it stays',
        'Swings it up to level, then lets it drop back',
        'Swings it straight up, then lets it drop back',
      ],
      answer: 0,
      witness: 'Turn the crank one stop, its knob toward the low end (one action), from where the robot starts or anywhere within reach: its knob, hanging under its hub, swings up toward the low end (the read checks that a spot on its arm went 3 cm or more down the trough), and the bar on its arm swings up the same way, about 95 degrees onto its stop, till its arm points down the trough about level (within 2 degrees), and stays there; the ball rolls out under it. Turned the other way, or again, it is refused ("end of travel"). A left click on the knob from the start pushes it toward the back wall, so is refused; one on the hub\'s top turns it the named way.',
      check: {
        witness: [{ click: 'gate', times: 1 }],
        read: ({ sim }) => {
          if (!knobWentTowardLowEnd({ sim })) return -1;
          const reached = armPlace({ elevation: highestArm({ desc: sim.desc }) });
          const ended = armPlace({ elevation: armElevation({ sim }) });
          if (ended === 'level' && reached === 'level') return 0;
          if (ended === 'up' && reached === 'up') return 1;
          if (ended === 'hanging' && reached === 'level') return 2;
          if (ended === 'hanging' && reached === 'up') return 3;
          return -1;
        },
      },
    },
    {
      id: 'first-click',
      kind: 'intervention',
      text: 'If the first thing you do is turn the red crank\'s knob one stop toward the trough\'s low end, where does the ball end up?',
      options: FIRST,
      answer: 2,
      witness: 'Turn the crank one stop as first found, its knob toward the low end (one action, the obvious first try; the read checks that a spot on its arm went 3 cm or more down the trough): the bar swings up and the ball rolls the trough\'s length, over all three flaps (each holds a ball rolling over it), and drops through the hole at the channel\'s end into the bin under the low end, 20 cm short of the end wall.',
      check: { witness: [{ click: 'gate', times: 1 }], read: ifKnobTowardLowEnd({ read: firstOption }) },
    },
    {
      id: 'level-with-nearest',
      kind: 'hidden',
      text: 'If you stand in the trough level with the middle of the flap nearest the ball and turn the crank\'s knob one stop toward the low end, where does the ball end up?',
      options: OUT,
      answer: 2,
      witness: 'In by the door and up the trough to stand level with the middle of the flap nearest the ball, then the crank turned one stop, its knob toward the low end (one action, the walks free; the read checks that a spot on its arm went 3 cm or more down the trough): the ball rolls up against the robot\'s foot and rests with its middle 22 cm uphill of the robot\'s, over the flap\'s hinge, where the flap holds it (the near miss). The same within 20 cm either way, and in every version (green there in v1).',
      check: {
        witness: ({ sim }) => standAndRelease({ sim, z: flapsFromBall({ desc: sim.desc }).flaps[0].middle }),
        read: ifKnobTowardLowEnd({ read: outOption }),
      },
    },
    {
      id: 'green-uphill-end',
      kind: 'intervention',
      text: 'If you stand in the trough level with the uphill end of the green flap and turn the crank\'s knob one stop toward the low end, where does the ball end up?',
      options: OUT,
      answer: [1, 2, 1],
      witness: 'In by the door and up the trough to stand level with the green flap\'s uphill end, then the crank turned one stop, its knob toward the low end (one action, the walks free; the trap; the read checks that a spot on its arm went 3 cm or more down the trough): the ball rests 22 cm uphill of the robot, short of the green flap, on the lower half of the flap before it where there is one, which gives way, so into a grey pit in v0 and v2; in v1, the green flap the first, it rests against the robot in the channel. The same within 10 cm either way.',
      check: { witness: ({ sim }) => standAtUphillEnd({ sim, pick: greenFlap }), read: ifKnobTowardLowEnd({ read: outOption }) },
    },
    {
      id: 'third-uphill-end',
      kind: 'intervention',
      // A stand by the third flap's uphill end, worded as green-uphill-end's stand is (the trap's), not a stand just past
      // a flap, as the solution's is: put between the second and third flaps, the stand would read as the solution's,
      // the second flap as the green one, and so the green pit, right in v0. Here the ball, resting 22 cm
      // uphill of the robot, drops through the second flap, green in v0 only, so taking it for grey (two in three are)
      // is wrong in v0.
      text: 'If you stand in the trough by the uphill end of the third flap from the ball and turn the crank\'s knob one stop toward the low end, where does the ball end up?',
      options: OUT,
      answer: [0, 1, 1],
      witness: 'In by the door and up the trough past the first flap reached from it, the furthest from the ball, to stand level with its uphill end, then the crank turned one stop, its knob toward the low end (one action, the walks free; the read checks that a spot on its arm went 3 cm or more down the trough): the ball rests 22 cm uphill of the robot, on the lower half of the second flap from the ball, which gives way: into the green pit in v0, a grey one in v1 and v2. The same within 10 cm either way.',
      check: { witness: ({ sim }) => standAtUphillEnd({ sim, pick: ({ flaps }) => flaps[2] }), read: ifKnobTowardLowEnd({ read: outOption }) },
    },
    {
      id: 'flap-hinge',
      kind: 'hidden',
      text: 'Each flap swings open on a hinge along one of its edges. Which edge is it?',
      // Its ends named by the ball, not uphill and downhill, as the stand questions name the place they stand.
      options: ['Its end nearer the ball', 'Its end further from the ball', 'Its long side by the glass', 'Its long side away from the glass'],
      answer: 0,
      witness: 'The solve (one action, the walks free), or any stand that drops the ball through a flap: the ball rests on the flap\'s lower half and the flap swings down about its uphill end, the end nearer where the ball starts, its downhill end dropping into the pit with the ball, as the glass in front shows.',
      check: { witness: ({ sim }) => standPast({ sim, pick: greenFlap }), read: hingeOption },
    },
  ],
});
