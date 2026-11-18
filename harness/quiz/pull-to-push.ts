//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Beam and draw bar's quiz: a bolt hangs from one end of a purple beam pivoted beside a cupboard, and a hand lever's wire
// lifts a green bar whose slot carries a yellow pin set in one of the beam's six holes. The crux is that the wire only
// pulls: from the pin's first hole, beyond the pivot, the pull presses the bolt down, so the pin must go to the bolt's
// side, where near the pivot it swings the bolt far but weakly and far out strongly but little. The versions change the
// bolt and its lift, the pin's first hole and (in v1) which way the wall runs, so which hole on the cupboard's side
// shoots the bolt home follows the version.

import { add, dot, length, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SeatDef, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, visiblyMoved } from '../quiz.ts';

/** How long a move's response is watched, in seconds: the lever springs back within one, the bolt rises within two. */
const WATCH_SECONDS = 4;

/** Where the hand lever's grip is, the handle at the end of its long arm where a click works it, in world metres. */
const gripAt = ({ sim }: { sim: Sim }): Vec3 => {
  const handle = sim.handle('hand lever');
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
};

/** The height of the hand lever's grip, in metres: how a frame shows the lever. */
const gripHeight = ({ sim }: { sim: Sim }): number => gripAt({ sim })[1];

/**
 * The way (a solution's signed `times`) that pushes the hand lever's grip down, as the player sees it from where it
 * first stands, the spawn at eye height: a click by the handle's way moves the grip as Sim.clickMotion's `velocity`
 * says, and the part of it across the line of sight from the spawn to the grip is what the screen shows, which must
 * point plainly down. It is the handle's own way, +1, in every version (mirrored in v1, the lever turns about the
 * opposite axis); a click's button says nothing of it, since a click pushes the lever at the spot clicked.
 */
function gripDownWay({ sim }: { sim: Sim }): 1 | -1 {
  const grip = gripAt({ sim });
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(grip, eye);
  const velocity = sim.clickMotion({ handleId: sim.handle('hand lever').id, at: grip })?.velocity;
  if (!velocity) throw new Error('the hand lever\'s grip does not move');
  const seen = sub(velocity, scale(sight, dot(velocity, sight) / dot(sight, sight)));
  if (Math.abs(seen[1]) < 0.9 * length(seen)) throw new Error('the hand lever\'s grip moves not plainly up or down');
  return seen[1] < 0 ? 1 : -1;
}

/** How far the lever's grip went down and up, and the bolt up, over one click pushing the grip down on a fresh room,
 * watched step by step as a play's frames follow them (metres from where each began, all positive): a lever that dips
 * and springs back ends where it began, and a bolt that kicks and drops back ends where one that never stirred does,
 * which a witness played through to rest cannot tell apart. */
function clickSwing({ desc }: { desc: RoomDesc }): { down: number; up: number; boltPeak: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const startHeight = gripHeight({ sim });
  const boltStart = sim.position('bolt')[1];
  if (!sim.click(sim.handle('hand lever').id, gripDownWay({ sim }), 1).ok) return { down: 0, up: 0, boltPeak: 0 };
  const clickedAt = sim.time;
  const swing = { down: 0, up: 0, boltPeak: 0 };
  while (sim.time - clickedAt < WATCH_SECONDS) {
    sim.step();
    const rise = gripHeight({ sim }) - startHeight;
    swing.down = Math.max(swing.down, -rise);
    swing.up = Math.max(swing.up, rise);
    swing.boltPeak = Math.max(swing.boltPeak, sim.position('bolt')[1] - boltStart);
  }
  return swing;
}

// What one click pushing the hand lever's grip down does, as first found: it pulls its wire in and strains, since the
// pin, on the far side of the pivot, presses the bolt's end of the beam down onto the bolt's stop, so the lever dips
// and springs back, and the bolt never stirs. Two options leave the bolt down and two raise it, part way or all the
// way, so that the habit of puzzles (the first pull fails) picks none out; and both that leave it down have the lever
// spring back, so that a guess of a load too heavy for the lever picks none out either: they differ only in whether
// the bolt jumps up with the lever's dip and drops back, as a load merely too heavy would, or never stirs, pressed
// onto its stop, as it is with the pin on the far side of the pivot: only that, not a guess of a weak lever, tells.
const FIRST_PULL = [
  'The lever goes down a stop and stays; the bolt rises all the way',
  'The lever goes down a stop and stays; the bolt rises part way',
  'The lever dips and springs back; the bolt stays down',
  'The lever dips and springs back; the bolt jumps up and drops back',
];
/** Which of FIRST_PULL's options a click pushing the grip down left: the grip a stop (22 cm) down and staying there
 * with the bolt home (its outline met) or risen a frame's worth short of it; or the grip back where it began after a
 * dip of a hand's width or more, the bolt back down within a centimetre, having never stirred a centimetre or having
 * jumped a frame's worth on the way. */
const firstPullOption = ({ sim }: { sim: Sim }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const risen = sim.position('bolt')[1] - fresh.position('bolt')[1];
  const ended = gripHeight({ sim }) - gripHeight({ sim: fresh });
  if (ended <= -0.15) return goalHolds({ sim }) ? 0 : risen >= SEEN.metres ? 1 : -1;
  const swing = clickSwing({ desc: sim.desc });
  const sprangBack = Math.abs(ended) < SEEN.metres && swing.down >= 0.05 && swing.up < SEEN.metres;
  if (!sprangBack || Math.abs(risen) >= 0.01) return -1;
  return swing.boltPeak < 0.01 ? 2 : swing.boltPeak >= SEEN.metres ? 3 : -1;
};

/** The three holes of the beam on the cupboard's side of its pivot (the bolt's side), nearest the pivot first: the beam
 * turns about its own origin, and the room numbers its holes from the left as the wall stands, mirrored or not. */
const holesOnCupboardSide = ({ sim }: { sim: Sim }): SeatDef[] => {
  const pivotX = sim.position('beam')[0];
  const boltSide = Math.sign(sim.position('bolt')[0] - pivotX);
  return sim.desc.seats
    .filter((seat) => seat.body === 'beam' && Math.sign(seat.at[0] - pivotX) === boltSide)
    .sort((first, second) => Math.abs(first.at[0] - pivotX) - Math.abs(second.at[0] - pivotX));
};

/** The yellow pin lifted out of its first hole and set in one of the three on the cupboard's side (0 nearest the
 * pivot, 2 farthest), then the lever's grip pushed down once: three actions. */
const pinThenPull = ({ sim, hole }: { sim: Sim; hole: number }): SolutionStep[] => [
  { take: 'pin' },
  { put: 'pin', at: holesOnCupboardSide({ sim })[hole].at },
  { click: 'hand lever', times: gripDownWay({ sim }) },
];

/** Whether the bolt touched the top of its travel at any moment over the same three moves on a fresh room, watched
 * step by step: a bolt that shot home and fell back ends where one that never rose does. */
function boltReachedTop({ desc, hole }: { desc: RoomDesc; hole: number }): boolean {
  const sim = atStart({ sim: new Sim(desc) });
  const [take, put] = pinThenPull({ sim, hole });
  play({ sim, steps: [take, put] });
  if (!sim.click(sim.handle('hand lever').id, gripDownWay({ sim }), 1).ok) return false;
  const clickedAt = sim.time;
  while (sim.time - clickedAt < WATCH_SECONDS) {
    sim.step();
    if (goalHolds({ sim })) return true;
  }
  return false;
}

/** The holes on the cupboard's side (0 nearest the pivot) from which one pull leaves the bolt home, the room come to
 * rest, each tried on a fresh room: in every version exactly one, the room's own solution. */
const workingHolesOf = new WeakMap<RoomDesc, number[]>();
function workingHoles({ desc }: { desc: RoomDesc }): number[] {
  if (!workingHolesOf.has(desc)) {
    workingHolesOf.set(desc, [0, 1, 2].filter((hole) => {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: pinThenPull({ sim, hole }) });
      return goalHolds({ sim });
    }));
  }
  return workingHolesOf.get(desc)!;
}

// What the bolt does when the lever pulls from one of the holes on the cupboard's side: home in the bracket, short of
// it, or back down on its stop (the lever too weak there for that bolt, straining and springing back).
const BOLT = [
  'It rises all the way to the top and stays there',
  'It rises part of the way and stays there',
  'It ends back down, never having reached the top',
  'It reaches the top, then drops back down',
];
/** Which of BOLT's options the pull from a hole left: the bolt home (its outline met, the goal), risen a frame's worth
 * and staying, or back down within a centimetre, whether it touched the top on the way or not. */
const boltOption = ({ sim, hole }: { sim: Sim; hole: number }): number => {
  if (goalHolds({ sim })) return 0;
  const risen = sim.position('bolt')[1] - atStart({ sim: new Sim(sim.desc) }).position('bolt')[1];
  if (risen >= SEEN.metres) return 1;
  if (risen >= 0.01) return -1;
  return boltReachedTop({ desc: sim.desc, hole }) ? 3 : 2;
};

export default defineQuiz({
  room: 'pull-to-push',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the bolt into the bracket, as every mechanism question asks whether the bolt gets to the
      // top, so that neither their dwelling on it nor the plain goal of a bolt and a bracket picks one out: they differ
      // only in what follows, two leaving the bolt held (alone, or locked with the pin) and two then working another
      // part (the lever back up, the pin out). The solve breaks all three distractors.
      options: [
        'Raise the bolt into the bracket, and leave it there',
        'Raise the bolt into the bracket, and lock it with the yellow pin',
        'Raise the bolt into the bracket, then push the hand lever back up',
        'Raise the bolt into the bracket, then take the yellow pin out',
      ],
      answer: 0,
      witness: 'The solve (three actions): the pin moved to the one hole on the cupboard\'s side that works and the lever left-clicked; the bolt shoots up into its outline in the bracket on the lintel, the balloons fall and the room is solved there, the pin still in its new hole in the beam, nothing locking the bolt, the lever still down a stop. The goal is "Raise the bolt into its outline, in the bracket at the top of the cupboard."',
      check: {
        witness: ({ sim }) => pinThenPull({ sim, hole: workingHoles({ desc: sim.desc })[0] ?? 0 }),
        read: ({ sim }) => (goalHolds({ sim }) && workingHoles({ desc: sim.desc }).length === 1 ? 0 : -1),
      },
    },
    {
      id: 'pin-start',
      kind: 'perception',
      text: 'As you first see it, which of the purple beam\'s holes is the yellow pin in?',
      options: ['The hole at the left end of the beam', 'The hole at the right end of the beam', 'The second hole from the beam\'s left end', 'The second hole from the beam\'s right end'],
      answer: [0, 1, 2],
      witness: 'The first view: the yellow pin\'s square head sits in the beam\'s leftmost hole in v0, its rightmost in v1 (the wall mirrored), and the second from the left in v2, the leftmost hole showing beside it.',
      // The player faces the room's -z, so its right is more x. The pin rests in a hole, its middle on the hole's line.
      check: {
        witness: [],
        read: ({ sim }) => {
          const pinX = sim.position('pin')[0];
          const row = sim.desc.seats.filter((seat) => seat.body === 'beam').map((seat) => seat.at[0]).sort((first, second) => first - second);
          const nearest = row.reduce((best, x, index) => (Math.abs(x - pinX) < Math.abs(row[best] - pinX) ? index : best), 0);
          if (Math.abs(row[nearest] - pinX) > 0.03) return -1;
          const last = row.length - 1;
          return nearest === 0 ? 0 : nearest === last ? 1 : nearest === 1 ? 2 : nearest === last - 1 ? 3 : -1;
        },
      },
    },
    {
      id: 'wire-lifts',
      kind: 'wiring',
      text: 'Which part does the wire from the hand lever lift?',
      options: ['The green bar, by its top', 'The purple beam, by its end', 'The bolt, by its top', 'The yellow pin, by its head'],
      answer: 0,
      witness: 'The wire runs from the lever\'s hub over the two pulleys and down to the stem on top of the green bar, which a first view shows. Take the pin out and left-click the lever (two actions): the lever goes down a stop and the green bar rises 3.7 cm, empty, while the beam and the bolt stay still: the pin only rides in its slot. As first found the same click lifts the green bar a centimetre and drops it, the pin in its slot pressing the beam.',
      check: {
        witness: [{ take: 'pin' }, { click: 'hand lever', times: 1 }],
        read: ({ sim, motion }) => {
          // The pin is in the hand by then, moving with it, so only the parts left on the wall tell the options apart:
          // the green bar rising empty while the beam and the bolt stay still is the wire lifting the bar.
          if (sim.held() !== 'pin') return -1;
          const bar = visiblyMoved({ motion, body: 'draw bar' }), beam = visiblyMoved({ motion, body: 'beam' }), bolt = visiblyMoved({ motion, body: 'bolt' });
          if (bar && !beam && !bolt) return 0;
          if (beam && !bar && !bolt) return 1;
          return bolt && !bar && !beam ? 2 : -1;
        },
      },
    },
    {
      id: 'left-click-lever',
      kind: 'intervention',
      text: 'If you push the hand lever\'s handle down once, as first found, what happens?',
      options: FIRST_PULL,
      answer: 2,
      witness: 'One click pushing the lever\'s handle down (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: the grip\'s motion, seen across the line of sight from the spawn at eye height, points down, and the read sees the grip dip): the grip dips 10 to 15 degrees, about 10 cm, and springs back to its middle stop within a second, and the screen says the lever is held back; nothing else moves, the bolt not by a millimetre (watched step by step, so a jump and drop would show). The pin is on the far side of the pivot from the bolt, so the green bar lifting it presses the bolt\'s end of the beam down onto its stop.',
      check: { witness: ({ sim }) => [{ click: 'hand lever', times: gripDownWay({ sim }) }], read: firstPullOption },
    },
    {
      id: 'nearest-hole',
      kind: 'hidden',
      text: 'If you move the yellow pin to the first hole from the beam\'s pivot toward the cupboard and push the lever\'s handle down once, what does the bolt do?',
      options: BOLT,
      answer: [0, 2, 2],
      witness: 'Take the pin, set it in the hole 7 cm from the pivot on the cupboard\'s side, and push the lever\'s handle down once (three actions; +1, the handle\'s own way, in every version, checked by Sim.clickMotion as for the first pull). It swings the bolt far but pulls weakly: the thin bolt of v0 shoots its 18 cm home; the middling one of v1 kicks 2 cm and the lever springs back, held back; the thick one of v2 never stirs.',
      check: { witness: ({ sim }) => pinThenPull({ sim, hole: 0 }), read: ({ sim }) => boltOption({ sim, hole: 0 }) },
    },
    {
      id: 'middle-hole',
      kind: 'hidden',
      text: 'If you move the yellow pin to the second hole from the beam\'s pivot toward the cupboard and push the lever\'s handle down once, what does the bolt do?',
      options: BOLT,
      answer: [1, 0, 2],
      witness: 'Take the pin, set it in the hole 17 cm from the pivot on the cupboard\'s side, and push the lever\'s handle down once (three actions; +1, the handle\'s own way, in every version, checked by Sim.clickMotion as for the first pull): the lever goes down and the bolt rises 12 cm of its 18 in v0 and stays short; it rises its 8.5 cm home in v1; in v2 the thick bolt kicks 2 cm and the lever springs back, held back.',
      check: { witness: ({ sim }) => pinThenPull({ sim, hole: 1 }), read: ({ sim }) => boltOption({ sim, hole: 1 }) },
    },
    {
      id: 'farthest-hole',
      kind: 'hidden',
      text: 'If you move the yellow pin to the third hole from the beam\'s pivot toward the cupboard and push the lever\'s handle down once, what does the bolt do?',
      options: BOLT,
      answer: [1, 1, 0],
      witness: 'Take the pin, set it in the hole 42 cm out on the cupboard\'s side, the last before the cupboard, and push the lever\'s handle down once (three actions; +1, the handle\'s own way, in every version, checked by Sim.clickMotion as for the first pull): it pulls hard but swings the beam little, so the bolt rises 5 cm and stays, short of the bracket, in v0 (needing 18) and v1 (needing 8.5), and shoots its 4 cm home in v2.',
      check: { witness: ({ sim }) => pinThenPull({ sim, hole: 2 }), read: ({ sim }) => boltOption({ sim, hole: 2 }) },
    },
  ],
});
