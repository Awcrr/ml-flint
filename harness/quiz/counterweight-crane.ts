//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Counterweight crane's quiz: a tower crane standing loose on four feet, a trolley on its jib carrying a fork, a
// counterweight on its tail, and a heavy chocked crate at the far end of the trolley's run, to be set down on a low
// plinth nearer in. The crux is that the counterweight has to follow the load: raised with it in, the fork only tips
// the crane out over the crate; run right out while the fork is empty, it rocks the crane back, holding the fork too
// high to get in under the crate. One version, so no answer follows the version.

import { add, quatAngle, rotate } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** How far the crane leans about the room's z axis, in degrees: positive rocked back toward its tail and the buffer
 * post, negative tipped out toward the jib and the crate. It stands within a hundredth of a degree on all four feet,
 * rocks back about 2 degrees onto the post and tips out about 3 to 4 onto the crate, so a degree splits them. */
const leanOf = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'crane', axis: [0, 0, 1] });
const LEANS = 1;

/** How far the crate's middle has risen from where it stood as first found (metres): clear of the floor at 3 cm or
 * more (the fork lifts it about 9.5 cm; tipped out over it, the crane leaves it on the floor within 1 cm). */
const crateRise = ({ sim }: { sim: Sim }): number => sim.position('crate')[1] - atStart({ sim: new Sim(sim.desc) }).position('crate')[1];
const crateClear = ({ sim }: { sim: Sim }): boolean => crateRise({ sim }) >= SEEN.metres;

/** How far a slide's part stands along its joint from its first stop: the fork's lift, the trolley's run out. */
const along = ({ sim, handle }: { sim: Sim; handle: string }): number => sim.jointPosition(sim.handle(handle).joint);

/** How far the jib's end has risen (metres, negative where it has dropped) from where it stood as first found: the part
 * of the crane a frame shows moving most. It rises about 11 cm as the crane rocks back onto the post and drops about
 * 14 cm as it tips out onto the crate. */
const JIB_END: [number, number, number] = [2.27, 1.85, 0];
const heightOf = ({ sim }: { sim: Sim }): number => add(sim.position('crane'), rotate(sim.rotation('crane'), JIB_END))[1];
const jibEndRise = ({ sim }: { sim: Sim }): number => heightOf({ sim }) - heightOf({ sim: atStart({ sim: new Sim(sim.desc) }) });

/** How the crane and the crate move over the fork's click up once the trolley has run out to the crate, played on a
 * fresh room and watched step by step for 6 s: the furthest the crane leaned out (degrees, negative out toward the
 * crate), where it ended, and the furthest the crate turned from how it stood (degrees), since a crane that leans out
 * and stands again, or a crate that tips up on an edge and drops back, ends where one that never moved does. */
function overRaise({ desc }: { desc: RoomDesc }): { furthest: number; end: number; crateTilt: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ click: 'trolley', times: 1 }] });
  const crateStood = sim.rotation('crate');
  if (!sim.click(sim.handle('fork').id, 1, 1).ok) return { furthest: 0, end: leanOf({ sim }), crateTilt: 0 };
  const clickedAt = sim.time;
  let furthest = 0, crateTilt = 0;
  while (sim.time - clickedAt < 6) {
    sim.step();
    furthest = Math.min(furthest, leanOf({ sim }));
    crateTilt = Math.max(crateTilt, (quatAngle(sim.rotation('crate'), crateStood) * 180) / Math.PI);
  }
  return { furthest, end: leanOf({ sim }), crateTilt };
}

/** The click, counting from the first, at which the counterweight clicked out along the tail one stop at a time tips
 * the crane as first found, or 0 where none of its three clicks out does: played on a fresh room, the lean read after
 * each click as a play's frames show it. */
function tippingClick({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  for (let click = 1; click <= 3; click++) {
    play({ sim, steps: [{ click: 'counterweight', times: 1 }] });
    if (Math.abs(leanOf({ sim })) >= LEANS) return click;
  }
  return 0;
}

/** How far out along the jib the trolley got at most (metres from where it stood), and where it ended, over its click
 * out once the counterweight has been run right out: played on a fresh room and watched step by step for 5 s, since a
 * trolley held back and returned to its stop ends where one that never moved does. */
function trolleyRun({ desc }: { desc: RoomDesc }): { furthest: number; end: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ click: 'counterweight', times: 3 }] });
  const startAlong = along({ sim, handle: 'trolley' });
  if (!sim.click(sim.handle('trolley').id, 1, 1).ok) return { furthest: 0, end: 0 };
  const clickedAt = sim.time;
  let furthest = 0;
  while (sim.time - clickedAt < 5) {
    sim.step();
    furthest = Math.max(furthest, along({ sim, handle: 'trolley' }) - startAlong);
  }
  return { furthest, end: along({ sim, handle: 'trolley' }) - startAlong };
}

/** The fork run out under the crate and raised: the solution's first two moves, and the trap. */
const RAISE_UNDER: SolutionStep[] = [{ click: 'trolley', times: 1 }, { click: 'fork', times: 1 }];

/** The hue (degrees) of a colour like '#ef8f5a'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'counterweight-crane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Set the crate down on the low plinth beside the crane',
        'Set the crate down on the square plate at the post\'s foot',
        'Set the crate down on the crane\'s base, between its feet',
        'Set the crate down on the floor under the crane\'s tail',
      ],
      answer: 0,
      witness: 'The solve: the trolley out, the fork up, the counterweight right out, the trolley in two stops and the fork down; the crate settles in the green outline on the low plinth just past the crane\'s front feet and the balloons fall. The goal is "Set the crate down in its outline on the plinth."',
      check: {
        witness: [],
        // Where the crate's outline stands, out from the mast along the crane: past its front feet on the jib's side and
        // short of the crate, on a low plinth (the plinth); between its feet (its base); behind them, under the tail and
        // short of its end at 1.87 m (the floor under the tail); or past the tail's end (the buffer post's plate).
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'crate')?.at;
          if (!outline) return -1;
          const outlineFromMast = outline[0] - sim.position('crane')[0], crateFromMast = sim.position('crate')[0] - sim.position('crane')[0];
          const outlineAboveCrate = outline[1] - sim.position('crate')[1];
          if (outlineFromMast > 0.42) return outlineFromMast < crateFromMast && outlineAboveCrate > 0.01 && outlineAboveCrate < 0.2 ? 0 : -1;
          if (outlineFromMast > -0.68) return 2;
          return outlineFromMast > -1.87 ? 3 : 1;
        },
      },
    },
    {
      id: 'fork-colour',
      kind: 'perception',
      text: 'What colour is the fork hanging under the jib?',
      options: ['Orange', 'Yellow', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view: the fork (and the trolley it hangs from) are orange, the crane yellow, the counterweight grey, the outline green. The fork is drawn in the sunroom palette\'s colour for worked parts, #ef8f5a.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const fork = sim.desc.bodies.find((body) => body.id === 'fork')!;
          const palette = paletteById(sim.desc.palette);
          const given = fork.parts[0].color;
          const color = typeof given === 'string' ? given : given === undefined && fork.role === 'worked' ? palette.worked : null;
          if (!color) return -1;
          const hue = hueOf({ color });
          if (hue >= 10 && hue < 35) return 0;
          if (hue >= 40 && hue < 65) return 1;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'counterweight-tips',
      kind: 'wiring',
      text: 'As first found, at which click out along the tail does the counterweight tip the crane?',
      options: ['The first click', 'The second click', 'The third click', 'None of them'],
      answer: 2,
      witness: 'The counterweight clicked out one stop at a time (three actions): at the first and second stops the crane stands on all four feet; at the third, the tail\'s end, it rocks back 2 degrees onto the buffer post, its front feet 4 cm off their pads and the jib\'s end 11 cm higher.',
      check: {
        witness: [{ click: 'counterweight', times: 1 }, { click: 'counterweight', times: 1 }, { click: 'counterweight', times: 1 }],
        read: ({ sim }) => {
          // The click it tipped at, and that it stands so now, rocked back with the jib's end visibly higher.
          const click = tippingClick({ desc: sim.desc });
          if (click === 0) return Math.abs(leanOf({ sim })) < LEANS ? 3 : -1;
          return leanOf({ sim }) >= LEANS && jibEndRise({ sim }) >= SEEN.metres ? click - 1 : -1;
        },
      },
    },
    {
      id: 'raise-under-crate',
      kind: 'intervention',
      text: 'If you run the trolley out to the crate, then raise the fork, what happens?',
      options: [
        'The crate lifts, the crane standing on all four feet',
        'The crane leans out, the crate left flat on the floor',
        'The crane leans out, the crate tipped up on one edge',
        'The fork stalls, the crane standing on all four feet',
      ],
      answer: 1,
      witness: 'The solution\'s first two moves (two actions), the trap: the trolley out takes the fork\'s lips in under the crate, and the fork raised tips the crane 4 degrees out onto the crate within a second, its back feet 7 cm off their pads and the jib\'s end 14 cm lower. It stays leaning so until another move undoes it. The crate stays flat where it stood, never turning more than a degree nor rising a centimetre.',
      check: {
        witness: RAISE_UNDER,
        read: ({ sim, motion }) => {
          // How far the crane leaned out and the crate turned over the fork's rise, watched on a fresh room, and how
          // they stand now: leaning out at the end, the crate tipped up at some time or never visibly moved.
          const { furthest, end, crateTilt } = overRaise({ desc: sim.desc });
          const lean = leanOf({ sim });
          if (Math.abs(end - lean) >= LEANS) return -1;
          if (lean <= -LEANS) {
            if (jibEndRise({ sim }) > -SEEN.metres) return -1;
            if (crateTilt >= SEEN.degrees) return 2;
            return visiblyMoved({ motion, body: 'crate' }) ? -1 : 1;
          }
          // Rocked back, or leaned out and stood again: neither is an option.
          if (lean >= LEANS || furthest <= -LEANS) return -1;
          if (crateClear({ sim })) return 0;
          return along({ sim, handle: 'fork' }) < SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'counterweight-first',
      kind: 'hidden',
      text: 'If you run the counterweight right out, then the trolley out toward the crate, what does the fork do?',
      options: [
        'It goes in under the crate and stops there',
        'It goes in under the crate and lifts it',
        'It runs into the crate and comes back',
        'It runs into the crate and shoves it along',
      ],
      answer: 2,
      witness: 'Two actions: the counterweight right out rocks the crane back onto the buffer post, which lifts the fork\'s lips 7 cm; the trolley clicked out runs 30 cm, the lips meet the edge of the crate\'s base board, and the trolley gives up ("Something is holding it back") and goes back to its stop. The crate does not move.',
      check: {
        witness: [{ click: 'counterweight', times: 3 }, { click: 'trolley', times: 1 }],
        read: ({ sim, motion }) => {
          const { furthest, end } = trolleyRun({ desc: sim.desc });
          // The trolley's next stop out is 0.67 m along: at it, the lips are in under the crate.
          if (end > 0.6) return crateClear({ sim }) ? 1 : 0;
          if (motion.get('crate')!.metres >= SEEN.metres) return 3;
          return end < SEEN.metres && furthest >= 0.1 ? 2 : -1;
        },
      },
    },
    {
      id: 'counterweight-to-lift',
      kind: 'hidden',
      text: 'How far out along the tail must the counterweight go, at least, for the fork to hold the crate clear of the floor?',
      options: [
        'Not at all: it can stay where it starts',
        'One stop out from where it starts',
        'All the way out to the end of the tail',
        'However far it goes, the crate stays down',
      ],
      answer: 2,
      witness: 'The trolley out and the fork up (the crane tips out onto the crate, which stays down), the counterweight one stop out (still tipped out, the crate down), then shift-clicked to the tail\'s end (four actions): the crane stands up on all four feet and the fork holds the crate 9.5 cm clear of the floor. At the stop the shift-click passes, two out, which no option names, it is still tipped out and the crate down.',
      check: {
        witness: [...RAISE_UNDER, { click: 'counterweight', times: 1 }, { click: 'counterweight', times: 2 }],
        read: ({ sim }) => {
          // Whether the crate was clear with the counterweight where it starts, one stop out, two out (the stop the
          // shift-click passes) and at the tail's end, as the witness went through them on a fresh room: the right
          // option is the first of them that holds it clear, and every one past it must too. Two out is no option.
          const watched = atStart({ sim: new Sim(sim.desc) });
          const clearAt: boolean[] = [];
          for (const steps of [RAISE_UNDER, ...[1, 2, 3].map(() => [{ click: 'counterweight', times: 1 }])] as SolutionStep[][]) {
            play({ sim: watched, steps });
            clearAt.push(crateClear({ sim: watched }));
          }
          if (clearAt[3] !== crateClear({ sim })) return -1;
          const first = clearAt.indexOf(true);
          if (first < 0) return 3;
          if (!clearAt.slice(first).every(Boolean)) return -1;
          return [0, 1, -1, 2][first];
        },
      },
    },
  ],
});
