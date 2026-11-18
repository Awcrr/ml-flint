//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Jack and gauge pin's quiz: a hydraulic jack under an iron casting, a lever pump with a blue handle (the release) on
// its base, and on a pedestal a relief (a brass stem in a grey frame, tied down by a blue latch, a seat for a coil under
// the frame's top) and a gauge (a red-capped stem held by a steel pin), three coils on a bench. The crux is that the oil
// stands at one pressure in the jack, the relief and the gauge, so a relief sprung right gives before the pin shears at
// the top of the stroke. The versions change only the casting's weight and the pin's strength, which no short move shows
// (fewerFollowVersion); so the questions ask what the latch holds, where the relief's oil comes back to the jar, which
// stem a coil goes round and what a click does to the lever, the same in every version.

import { add, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The slide a body runs on, by the body: the ram, the plunger, the relief's brass stem, the gauge's red-capped stem. */
const slideOf = ({ desc, body }: { desc: RoomDesc; body: string }): string => {
  const slide = desc.joints.find((joint) => joint.b === body);
  if (!slide) throw new Error(`no joint carries ${body}`);
  return slide.id;
};

/** The seat in the grey frame, under its top plate, that takes a coil. */
const seatOf = ({ sim }: { sim: Sim }) => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === 'coil seat');
  if (!seat) throw new Error('no coil seat');
  return seat;
};

/** A hydraulic cylinder's bore area (square metres), by its slide. */
const boreArea = ({ desc, slide }: { desc: RoomDesc; slide: string }): number => {
  const piston = desc.hydraulics.pistons.find((candidate) => candidate.joint === slide);
  if (!piston) throw new Error(`${slide} is no hydraulic cylinder`);
  return Math.PI * piston.radius * piston.radius;
};

/** Whether the brass stem stands left of the red-capped stem as the player first sees the pedestal: the player faces
 * the room's -z, so the left is the smaller x. */
const brassStemLeft = ({ sim }: { sim: Sim }): boolean => sim.position('relief piston')[0] < sim.position('gauge piston')[0];

/** Where a body stands as the player first sees the room from its spawn, looking where the room says: how far ahead
 * (metres, negative behind) and its bearing (radians, negative to the left). */
const asFirstSeen = ({ sim, body }: { sim: Sim; body: string }): { ahead: number; bearing: number } => {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const forwardLength = Math.sqrt((look[0] - eyeX) ** 2 + (look[2] - eyeZ) ** 2);
  const forward = [(look[0] - eyeX) / forwardLength, (look[2] - eyeZ) / forwardLength];
  const right = [-forward[1], forward[0]];
  const [bodyX, , bodyZ] = sim.position(body);
  const offset = [bodyX - eyeX, bodyZ - eyeZ];
  const ahead = offset[0] * forward[0] + offset[1] * forward[1];
  const across = offset[0] * right[0] + offset[1] * right[1];
  return { ahead, bearing: Math.atan2(across, ahead) };
};

/** Where the long lever's handle spot is now: on its top, near its free end. */
const leverSpot = ({ sim }: { sim: Sim }): Vec3 => {
  const handle = sim.handle('pump lever');
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
};

/**
 * The way to click the long lever (a solution's signed `times`) that presses its near end down, near as the player first
 * stands (the room's spawn, at eye height): the handle's spot, on the lever's top by its free end, must stand nearer the
 * eye than the pivot does, and its velocity for a click by the handle's way (Sim.clickMotion) must point plainly up or
 * down; the sign is the way that sends it down.
 */
function nearEndDown({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('pump lever');
  const spot = leverSpot({ sim });
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  if (length(sub(spot, eye)) >= length(sub(sim.position(handle.body), eye))) throw new Error('the lever\'s handle spot is not its near end');
  const motion = sim.clickMotion({ handleId: handle.id, at: spot });
  if (!motion) throw new Error('a click does not move the lever\'s handle spot');
  const upward = motion.velocity[1] / length(motion.velocity);
  if (Math.abs(upward) < 0.7) throw new Error(`the lever's near end moves more across than up or down (${upward.toFixed(2)})`);
  return upward < 0 ? 1 : -1;
}

// The latch lifted, then the blue handle on the pump's base turned shut, as the room's solution begins (but for the coil).
const LATCH_UP: SolutionStep = { click: 'latch', times: 1 };
const HANDLE_TURNED: SolutionStep = { click: 'release screw', times: 1 };
const PUSH: SolutionStep = { click: 'pump lever', times: 1 };

/**
 * One push of the long lever (a left click, the plunger driven down its stroke) on a fresh room after `before`, watched
 * step by step for 4 s, as a play's frames follow it: a witness played through to rest keeps only where things end, and
 * the relief's stem jumps and drops back within half a second, the ball in a glass check valve within a second. How far
 * up the relief's stem and the gauge's stem went at most (metres), how far the ram ended up (metres), how far the
 * plunger went down, how much oil (cubic metres) went along each line and how far each line's check valve opened at most
 * (0 shut to 1 open, the ball lifted its whole 5 cm), by the line's id.
 */
function watchPush({ desc, before }: { desc: RoomDesc; before: SolutionStep[] }) {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: before });
  const [ram, plunger, relief, gauge] = ['ram', 'plunger', 'relief piston', 'gauge piston'].map((body) => slideOf({ desc, body }));
  const start = { ram: sim.jointPosition(ram), plunger: sim.jointPosition(plunger), relief: sim.jointPosition(relief), gauge: sim.jointPosition(gauge) };
  if (!sim.click(sim.handle('pump lever').id, 1, 1).ok) throw new Error('the pump lever refused its push');
  const pushedAt = sim.time;
  const peak = { relief: 0, gauge: 0 };
  const volumes = new Map(desc.hydraulics.lines.map((line) => [line.id, 0]));
  const ballLifts = new Map(desc.hydraulics.lines.map((line) => [line.id, 0]));
  let last = sim.time;
  while (sim.time - pushedAt < 4) {
    sim.step();
    const elapsed = sim.time - last;
    last = sim.time;
    for (const line of desc.hydraulics.lines) {
      volumes.set(line.id, volumes.get(line.id)! + sim.hydraulics!.flow(line.id) * elapsed);
      if (line.check) ballLifts.set(line.id, Math.max(ballLifts.get(line.id)!, sim.hydraulics!.lift(line.id)));
    }
    peak.relief = Math.max(peak.relief, sim.jointPosition(relief) - start.relief);
    peak.gauge = Math.max(peak.gauge, sim.jointPosition(gauge) - start.gauge);
  }
  return {
    reliefPeak: peak.relief, gaugePeak: peak.gauge,
    ramRise: sim.jointPosition(ram) - start.ram, plungerTravel: Math.abs(sim.jointPosition(plunger) - start.plunger),
    volumes, ballLifts, slides: { ram, plunger, relief, gauge },
  };
}

export default defineQuiz({
  room: 'jack-and-gauge-pin',
  fewerFollowVersion: 'The versions change only the casting\'s weight (50, 120 or 260 kg, its size with it) and the '
    + 'steel pin\'s strength, and so which coil the relief wants. The ram rises 9 mm a push whatever the load; the weight '
    + 'shows only against a relief sprung by a coil (the latch lifted, a coil set in the frame, the handle turned and a '
    + 'push: five actions, and even then a coil too soft lifts the brass stem 1 to 1.5 cm where one that holds lets the '
    + 'casting up 9 mm), and the pin\'s strength only at the top of the ram\'s stroke, fourteen pushes up. No move of four '
    + 'actions shows a frame that differs between the versions.',
  // Each question's right option stands where the shuffle (orderOf) shows it at its own letter: listed first, five of
  // the six would be shown at D, a place a model that favours one letter would score on.
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four parts each never moved, one of them right: the pin whole in its guide. Said as "the pin whole" against
      // "the pin broken", the right option would be the one a reader picks for not breaking things; said as "the red
      // cap left down", the one a reader picks for a warning not to set off; set among three controls (the latch, the
      // coils, the blue handle) each left as found, it would be the one part not made to be worked, and picked for
      // that. So a second part no click works, the ball by the jar, stands among them. No other question's words say
      // that the latch is to be lifted or a coil fitted.
      options: [
        'Raise the casting into its outline, the blue latch never moved',
        'Raise the casting into its outline, the coils never moved',
        'Raise the casting into its outline, the steel pin never moved',
        'Raise the casting into its outline, the ball by the jar never moved',
      ],
      answer: 2,
      witness: 'The solve: the latch lifted, the version\'s coil set in the frame, the handle turned and fourteen pushes; the casting comes into its outline, the relief gives at the top and the pin holds. Each distractor leaves the room unsolvable: pumped up with the latch down, the fourteenth push shears the pin, the red cap jumps 3 to 4 cm, the pin drops and the casting sinks to the bottom; with the latch lifted and no coil the casting never rises; and no stroke leaves the balls by the jar still: the pump\'s suction ball, in its small glass at the jar\'s left front, lifts its whole 5 cm each time the lever is brought back up, and in the solve the return\'s ball at the jar\'s right lifts 2.7 to 4 cm at the fourteenth push. The goal is "Raise the casting into its outline with the gauge pin whole."',
    },
    {
      id: 'bench-place',
      kind: 'perception',
      // Asked as how many coils stand on the bench, it would be answered by the puzzle's habit of three springs to
      // choose from, weak, middling and strong; where the bench stands, no habit says.
      text: 'Where does the bench with the coils stand, as you first see the room?',
      options: ['At the far right of the view', 'In the middle of the view', 'Behind you, out of the view', 'At the far left of the view'],
      answer: 3,
      witness: 'The first view, in every version: the wooden bench with its three coils stands at the far left, left of the pedestal, the jack in the middle and the pump at the right.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const bench = asFirstSeen({ sim, body: 'rack' });
          if (bench.ahead <= 0) return 2;
          // The pedestal, the jack and the pump, the other things that stand on the floor.
          const others = ['stand', 'ram barrel', 'lever'].map((body) => asFirstSeen({ sim, body }).bearing);
          if (bench.bearing < Math.min(...others)) return 3;
          if (bench.bearing > Math.max(...others)) return 0;
          return 1;
        },
      },
    },
    {
      id: 'latch-holds',
      kind: 'wiring',
      text: 'What does the blue latch on the pedestal hold down?',
      // No option says what holds the red-capped stem (a steel pin through it) or that its cap slides on it, either of
      // which would say the latch must hold the other stem.
      options: [
        'The red-capped stem at the pedestal\'s right',
        'Both stems on the pedestal at once',
        'No stem, only the top plate of the frame under it',
        'The brass stem at the pedestal\'s left',
      ],
      answer: 3,
      witness: 'The first view: the latch lies across the knob atop the brass stem in the grey frame, at the pedestal\'s left. And by moves: the latch lifted, the handle turned and one push (three actions, the solution\'s first steps but the coil): the brass stem jumps 3 cm (2.9 cm in the frame 0.3 s after the click) and drops back, the red cap stays; with the latch down the stem never stirs.',
      check: {
        witness: [LATCH_UP, HANDLE_TURNED, PUSH],
        read: ({ sim }) => {
          const desc = sim.desc;
          // What the latch ties: the joints its hinge holds while it stands down, and the bodies on them.
          const latchJoint = sim.handle('latch').joint;
          const held = new Set(desc.couples.filter((couple) => couple.clutch?.joint === latchJoint)
            .map((couple) => desc.joints.find((joint) => joint.id === couple.follower)?.b));
          if (held.has('relief piston') && held.has('gauge piston')) return 1;
          if (held.size === 0) return 2;
          const watched = watchPush({ desc, before: [LATCH_UP, HANDLE_TURNED] });
          const left = brassStemLeft({ sim });
          // Freed, the stem it held jumps at the push, and only it.
          if (held.size === 1 && held.has('relief piston') && left && watched.reliefPeak >= 0.02 && watched.gaugePeak < 0.01) return 3;
          if (held.size === 1 && held.has('gauge piston') && left && watched.gaugePeak >= 0.02 && watched.reliefPeak < 0.01) return 0;
          return -1;
        },
      },
    },
    {
      id: 'return-glass',
      kind: 'wiring',
      text: 'Where does the pipe through the small glass at the oil jar\'s right come from?',
      // Said as where the oil goes once the latch is lifted and the handle turned, the question would have a premise of
      // two moves; and an option naming the blue handle as the jack's way back to the jar would tell the goal question
      // it must be turned, so none does.
      options: [
        'From under the red cap, at the pedestal\'s right',
        'From the foot of the jack, under the casting',
        'From under the brass stem, at the pedestal\'s left',
        'From the pump\'s narrow barrel, under the lever',
      ],
      answer: 2,
      witness: 'The latch lifted, the handle turned (shut) and one push (three actions, the solution\'s first steps but the coil): with nothing in the frame the brass stem\'s own weight holds the oil only to about 50 kPa, so the stem jumps 3 cm and nearly all the pushed oil runs down the pedestal\'s back, across the floor behind the pump and up the riser at the jar\'s right, the ball in its small glass lifting its whole 5 cm in the frame 0.3 s after the click, as the stem does, and still 3 to 5 cm up at 0.8 s. With the latch down, or the handle as found, no push lifts it. The red pipe can be followed there from the pedestal too.',
      check: {
        witness: [LATCH_UP, HANDLE_TURNED, PUSH],
        read: ({ sim }) => {
          const desc = sim.desc;
          const jar = desc.hydraulics.reservoirs[0];
          // The small glass at the jar's right: a check line's valve (drawn as a glass with a ball), standing beside the jar
          // on its right, as the player faces the room's -z.
          const glasses = desc.hydraulics.lines.filter((line) => line.check && line.at[0] > jar.at[0] + jar.radius
            && line.at[0] - jar.at[0] < 0.3 && Math.abs(line.at[2] - jar.at[2]) < 0.1);
          if (glasses.length !== 1) return -1;
          const [glass] = glasses;
          const watched = watchPush({ desc, before: [LATCH_UP, HANDLE_TURNED] });
          const { slides } = watched;
          // Its ball must lift plainly at the push, with most of what the plunger drove out through it.
          const pumped = watched.plungerTravel * boreArea({ desc, slide: slides.plunger });
          if (watched.ballLifts.get(glass.id)! < 0.5 || watched.volumes.get(glass.id)! < 0.6 * pumped) return -1;
          // Where its pipe comes from: the end that is not the jar.
          const start = glass.from === jar.id ? glass.to : glass.from;
          const left = brassStemLeft({ sim });
          if (start === slides.relief) return left && watched.reliefPeak >= 0.02 ? 2 : -1;
          if (start === slides.gauge) return left ? 0 : -1;
          if (start === slides.ram) return 1;
          if (start === slides.plunger) return 3;
          return -1;
        },
      },
    },
    {
      id: 'coil-stem',
      kind: 'hidden',
      text: 'Which stem on the pedestal, if either, will a coil from the bench go round?',
      // Asked as "where on the pedestal does a coil go", it would tell the goal question that a coil is to be fitted.
      // Said as the red-capped stem against the bare brass one, the cap would read as blocking a coil slid down over
      // it; the brass stem has a cap of its own (the knob over the frame's top plate, under the latch), so both are
      // said to be capped.
      options: [
        'Round the red-capped stem at the pedestal\'s right',
        'Round either stem, whichever you choose',
        'Round the brass-capped stem at the pedestal\'s left',
        'Round neither: the pedestal takes no coil',
      ],
      answer: 2,
      witness: 'Take the middle coil, try it on the red cap, then in the grey frame (three actions): over the red cap it will not go down ("seats or floor"), and in the frame it seats under the top plate, round the brass stem, squeezed down onto the stem\'s brass plate. Any of the three coils goes there; off the pedestal, only on the floor or back on the bench.',
      check: {
        witness: ({ sim }) => [{ take: 'middling coil' }, { put: 'middling coil', on: 'gauge piston' }, { put: 'middling coil', at: seatOf({ sim }).at }],
        tolerant: true,
        read: ({ sim, refused }) => {
          const onRedCap = !refused.includes(1), inFrame = !refused.includes(2) && sim.seated('coil seat') === 'middling coil';
          if (refused.includes(0)) return -1;
          if (onRedCap && inFrame) return 1;
          if (onRedCap) return 0;
          if (!inFrame) return 3;
          // The frame's seat springs the coil against the stem under it: the brass stem, left of the red cap.
          const seat = seatOf({ sim });
          return seat.attach === 'spring' && seat.under === 'relief piston' && brassStemLeft({ sim }) ? 2 : -1;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'intervention',
      text: 'If you click the long lever at the pump once, pressing its near end down, what does the lever do?',
      // Asked as what the lever works (a plunger in a narrow barrel by the jar), it would be answered from how any hand
      // pump is built. Each option is a way a game's lever might answer a click, none of them ruled out by how a real
      // one hangs. Asked as a left click, it would have no one answer: a click pushes the lever at the spot clicked, so
      // the way is named by what its near end does.
      options: [
        'It swings partway down; more clicks take it lower',
        'It swings down and back up, a whole stroke',
        'It swings all the way down and stays there',
        'It stays put until something else is done first',
      ],
      answer: 2,
      witness: 'Two clicks on the lever pressing its near end down (two actions, the first the obvious first try): the first swings it down 29 degrees, its plunger 10 cm down the narrow glass barrel, and it stays down; the second finds no further stop that way (the sim refuses it; in play a click there brings the lever back up, as on any part of two stops). Each stroke is a click down and one back up. The way is checked in the simulator: for the handle\'s own way (+1), Sim.clickMotion at the handle\'s spot on the lever\'s top by its free end (1.9 m from the spawn\'s eye, the pivot 2.5 m) points down (cos -0.97 to straight down), and after the witness that spot stands 34 cm lower; the other way is refused at the start, the lever at its top.',
      check: {
        witness: ({ sim }) => {
          const down = nearEndDown({ sim });
          return [{ click: 'pump lever', times: down }, { click: 'pump lever', times: down }];
        },
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return 3;
          // Back up where it began: a click is a whole stroke.
          const swing = motion.get(sim.handle('pump lever').body)!.degrees;
          if (swing < SEEN.degrees) return 1;
          // Its near end must have gone down, as the question says, not up.
          const startHeight = leverSpot({ sim: atStart({ sim: new Sim(sim.desc) }) })[1];
          if (startHeight - leverSpot({ sim })[1] < SEEN.metres) return -1;
          // Down and held there: a second click takes it no further.
          return refused.includes(1) ? 2 : 0;
        },
      },
    },
  ],
});
