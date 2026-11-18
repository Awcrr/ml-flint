//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Packing shed's quiz: a heavy oak crate on a shed's boards, a winch cabled to it, a jack under it worked by a crank on
// an iron post in front of it, and a toy wagon of play logs. The crux is that the logs are rollers: the winch cannot
// drag the crate on the boards or lifted on the jack, but laid under the lifted crate across the cable's line, the crate
// let down onto them, they roll it in. The versions change only which way the cable leads (straight back to the winch,
// or round a pulley on the right or the left wall), so that follows the version; the rest is the same in all three.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved, type Motion } from '../quiz.ts';

/** How far the crate leans from upright, in degrees, however it is turned about the vertical. */
const crateTilt = ({ sim }: { sim: Sim }): number => {
  const [x, , z] = sim.rotation('crate');
  return (Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (x * x + z * z)))) * 180) / Math.PI;
};

/** How far the crate stands above where it stood as first found, in metres. */
const crateRise = ({ sim }: { sim: Sim }): number =>
  sim.position('crate')[1] - atStart({ sim: new Sim(sim.desc) }).position('crate')[1];

/** The hue (degrees) of a colour like '#c85f52'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/**
 * The most the winch's drum turns over a click on it as first found (degrees), on a fresh room watched step by step for
 * 4 s: held back by the crate it turns 14 degrees, then gives up and pays its cable back out, so it rests where it
 * began, which a witness played through to rest cannot tell from a drum that never turned.
 */
function drumSwing({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAngle = turned({ sim, body: 'winch drum', axis: [1, 0, 0] });
  if (!sim.click(sim.handle('winch').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, Math.abs(turned({ sim, body: 'winch drum', axis: [1, 0, 0] }) - startAngle));
  }
  return most;
}

/**
 * A click on a handle one way (`dir`, 1 the handle's way), as the page works it (Player.work): on a part of two stops
 * standing at its end that way, the other way, as a switch goes. Which way a player's click goes hangs on the spot it
 * is made at (src/play/push.ts), so a question that names no way is checked both ways.
 */
const clickAsPage = ({ sim, handle, dir }: { sim: Sim; handle: string; dir: 1 | -1 }): SolutionStep =>
  ({ click: handle, times: sim.bounces({ handleId: sim.handle(handle).id, dir, n: 1 }) ? -dir : dir });

/** What one click on the jack's crank did (crank-click's options), by what moved. */
function crankClickOutcome({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const rise = crateRise({ sim }), tilt = crateTilt({ sim });
  if (rise >= 0.1 && tilt < 3) return 0;
  if (tilt >= 5) return 1;
  if (visiblyMoved({ motion, body: 'winch drum' })) return 2;
  return visiblyMoved({ motion, body: 'crate' }) ? -1 : 3;
}

/**
 * What a second click on the jack's crank does straight after the first (second-crank-click's options), on a fresh
 * room, each click made one way (`first`, `second`) as the page works it: by which way the crank turned against the
 * first click's turn (back, further, or not at all), and where that left the crate.
 */
function secondCrankClickOutcome({ desc, first, second }: { desc: RoomDesc; first: 1 | -1; second: 1 | -1 }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const crankJoint = sim.handle('jack').joint;
  const startAngle = sim.jointPosition(crankJoint), startAt = sim.position('crate');
  play({ sim, steps: [clickAsPage({ sim, handle: 'jack', dir: first })] });
  const firstTurn = sim.jointPosition(crankJoint) - startAngle, lifted = sim.position('crate')[1] - startAt[1];
  if (lifted < 0.1 || (Math.abs(firstTurn) * 180) / Math.PI < SEEN.degrees) return -1;
  const { refused } = tryPlay({ sim, steps: [clickAsPage({ sim, handle: 'jack', dir: second })] });
  // The second click's turn, in degrees, counted on the way the first turned: below zero is back, above it further.
  const secondTurn = ((sim.jointPosition(crankJoint) - startAngle - firstTurn) * Math.sign(firstTurn) * 180) / Math.PI;
  const endAt = sim.position('crate');
  const rise = endAt[1] - startAt[1];
  const stayedUp = Math.abs(rise - lifted) < SEEN.metres;
  if (refused.length || Math.abs(secondTurn) < SEEN.degrees) return stayedUp ? 3 : -1;
  if (secondTurn > 0) return rise > lifted + 0.1 ? 2 : -1;
  const shift = Math.hypot(endAt[0] - startAt[0], endAt[2] - startAt[2]);
  if (Math.abs(rise) < SEEN.metres && shift < SEEN.metres && crateTilt({ sim }) < 2) return 0;
  return stayedUp ? 1 : -1;
}

/** The one answer all the ways gave, or -1 where they differ. */
const agreed = ({ answers }: { answers: number[] }): number => (answers.every((answer) => answer === answers[0]) ? answers[0] : -1);

export default defineQuiz({
  room: 'heavy-crate',
  fewerFollowVersion: 'The versions change only which way the winch\'s cable leads from the crate (straight back to the '
    + 'winch, or round the pulley on the right or the left wall), which the first view and a click of the winch show '
    + '(cable-way), and with it which way the logs must lie under the crate for it to roll. That shows only once the '
    + 'crate is on logs: the crank to lift it, two logs taken and laid under it, the crank to let it down and the winch, '
    + 'seven actions. In four or fewer the crate moves along the boards in no version (the winch is held back as first '
    + 'found, with the crate lifted on the jack, and with one log under one half of it), so every other short move does '
    + 'the same in all three.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts the crate into an outline, so that neither the genre's target (a heavy thing into an outline)
      // nor the crate being every other question's subject picks one out; they differ only in where the outline is
      // drawn, which the first view shows. No colour is named, since the perception question asks one.
      options: [
        'Get the crate into the outline drawn on the boards',
        'Get the crate into the outline drawn on the sledge',
        'Get the crate into the outline drawn on the workbench',
        'Get the crate into the outline drawn on the little wagon',
      ],
      answer: 0,
      witness: 'The first view, in every version: one green outline, the crate\'s size and shape, standing on the boards a crate\'s length or so from it, where its cable leads (behind it, to its right or to its left); none on the sledge by the right wall, the workbench or the toy wagon of logs by the left wall. The solve: the crate lifted, four logs laid across the cable\'s line, the crate let down and wound in; it rolls into the outline upright and the balloons fall. The goal is "Drag the crate into its outline."',
    },
    {
      id: 'crank-colour',
      kind: 'perception',
      text: 'What colour is the crank in front of the crate?',
      options: ['Red', 'Green', 'Blue', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a red crank on the face of the dark iron post that stands in front of the crate, nearest the player.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The crank's disc is drawn in the palette's colour for parts a click works, its handle a shade darker.
          const crank = sim.desc.bodies.find((body) => body.id === 'jack crank')!;
          if (crank.role !== 'worked' || crank.parts[0].color !== undefined) return -1;
          const hue = hueOf({ color: paletteById(sim.desc.palette).worked });
          if (hue < 20 || hue > 340) return 0;
          if (hue >= 90 && hue <= 160) return 1;
          if (hue >= 190 && hue <= 250) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'What does one click on the crank in front of the crate do?',
      options: [
        'The whole crate rises straight up, level',
        'The crate\'s near side rises, tipping it back',
        'The winch\'s drum turns, winding in its cable',
        'The crank turns, and nothing else moves',
      ],
      answer: 0,
      witness: 'One click on the jack\'s crank (one action), wherever on it and with either button: as first found it stands at its bottom stop, so a click the way it cannot go works it the other, as a switch goes (Player.work). The crank winds two turns, the round iron head under the crate\'s middle rises 20 cm and lifts the whole crate with it, level within a degree, and the winch does not turn. The check plays the click both ways, each on a fresh room, as the page works it, and both lift the crate.',
      check: {
        witness: [{ click: 'jack', times: 1 }],
        read: ({ sim }) => agreed({
          answers: ([1, -1] as const).map((dir) => {
            const fresh = atStart({ sim: new Sim(sim.desc) });
            const motion = play({ sim: fresh, steps: [clickAsPage({ sim: fresh, handle: 'jack', dir })] });
            return crankClickOutcome({ sim: fresh, motion });
          }),
        }),
      },
    },
    {
      id: 'cable-way',
      kind: 'wiring',
      text: 'As you first face the room, how does the winch\'s cable run from the crate?',
      // Every option ends at the winch, so that where the winch stands (past the crate, the crank being in front of it)
      // does not pick the straight run; they differ in what the cable goes round on the way.
      options: [
        'To the winch, straight back from the crate',
        'To the winch, round a pulley on the right wall',
        'To the winch, round a pulley on the left wall',
      ],
      answer: [0, 1, 2],
      witness: 'The first view shows it in v1 and v2, where the cable runs off to a side wall; one click of the winch (one action) draws it taut from the eye on the crate to the drum in every version, the way the winch would drag it. In v0 it runs straight from the eye on the crate\'s back face to the winch at the far wall, behind the crate as first seen, and the pulleys on both side walls stand bare; in v1 from the eye on its right face to the pulley on the right wall, and round it back to the winch; in v2 from its left face round the pulley on the left wall.',
      check: {
        witness: [{ click: 'winch', times: 1 }],
        read: ({ sim }) => {
          // The cable's path from the drum to the crate's eye, and its last run, from the eye to the drum or to what it
          // goes round. The player first faces the room's -z (the far wall), its +x on the right.
          const path = sim.cablePath('winch cable');
          const drum = path[0], eye = path[path.length - 1], before = path[path.length - 2];
          if (drum[2] > eye[2] - 1) return -1;
          const across = before[0] - eye[0], along = before[2] - eye[2];
          const fromDrum = Math.hypot(before[0] - drum[0], before[1] - drum[1], before[2] - drum[2]);
          if (along < 0 && Math.abs(along) > 2 * Math.abs(across) && fromDrum < 0.2) return 0;
          // A run across to a turn by a side wall (the room is 7 m wide), and from there on to the drum.
          if (Math.abs(across) > 2 * Math.abs(along) && Math.abs(before[0]) > 2.5 && fromDrum > 1) return across > 0 ? 1 : 2;
          return -1;
        },
      },
    },
    {
      id: 'winch-click',
      kind: 'intervention',
      text: 'If you click the winch as you first find it, what happens?',
      options: [
        'The crate stays put, and holds the winch\'s drum back',
        'The crate slides a short way, then the winch stalls',
        'The crate stays put, and the winch drags itself toward it',
        'The crate stays put, and the cable slips round the drum',
        'The crate stays put, and the cable snaps',
      ],
      answer: 0,
      witness: 'One click of the winch (one action): the game says "Something is holding it back". The winch pulls 140 N and the crate grips the boards with 590 N, so the crate stays within a centimetre of where it stood and holds the drum, which turns only the 14 degrees that take up the cable\'s slack, then pays it back out; the winch is fixed to the floor and the cable holds, on the drum and whole.',
      check: {
        witness: [{ click: 'winch', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return -1;
          if (motion.get('crate')!.metres >= SEEN.metres) return 1;
          if (motion.get('winch drum')!.metres >= SEEN.metres) return 2;
          // A drum that wound on with the crate unmoved has its cable slipping; one held back has the crate holding it.
          if (Math.abs(turned({ sim, body: 'winch drum', axis: [1, 0, 0] })) >= 45) return 3;
          if (sim.broken('winch cable') || sim.burnt('winch cable')) return 4;
          const heldBack = sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === 'winch drum');
          return heldBack && drumSwing({ desc: sim.desc }) >= SEEN.degrees ? 0 : -1;
        },
      },
    },
    {
      id: 'second-crank-click',
      kind: 'hidden',
      text: 'What does a second click on the crank in front of the crate do, straight after the first?',
      // The crank back, further or not at all, and the rest with it or not, so that a puzzle's habit of a second click
      // working a control back (which would pick an option alone undoing the first) leaves two options standing, not
      // one: the crank back with all else held where the first left it, as a pawl holds a jack's load, is the other. No
      // option says what the crank moves, which crank-click asks.
      options: [
        'The crank turns back, and all else goes back with it',
        'The crank turns back, but all else stays as it is',
        'The crank turns further, and all else goes as far again',
        'The crank will not turn, and all else stays as it is',
      ],
      answer: 0,
      witness: 'Click the jack\'s crank twice (two actions), wherever on it and with either button. The first winds it its two turns to its top stop, whichever way it was pushed (it stands at its bottom stop, and the page takes a click at a stop as a switch\'s: Sim.bounces, Player.work), and the crate rises 20 cm. The crank has two stops, so the second, either way, winds it its two turns back, and the crate comes down with it onto the boards where it stood, level: nothing but the jack\'s screw holds it up. The witness plays the second as the page does, a click the other way; the check plays both clicks each way, four fresh rooms, as the page works them, reads which way the crank turned against the first and where the crate ended, and all four agree.',
      check: {
        witness: [{ click: 'jack', times: 1 }, { click: 'jack', times: -1 }],
        read: ({ sim }) => {
          // The witness as played: the crate back down where it stood. Then every way of making the two clicks.
          if (Math.abs(crateRise({ sim })) >= SEEN.metres || crateTilt({ sim }) >= 2) return -1;
          return agreed({
            answers: ([1, -1] as const).flatMap((first) => ([1, -1] as const).map((second) => secondCrankClickOutcome({ desc: sim.desc, first, second }))),
          });
        },
      },
    },
  ],
});
