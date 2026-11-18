//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Puck and winch's quiz: a puck on a slick pad, drawn in a step a click of a lever toward a weight-driven winch, and a
// low rail pinned at the middle of the puck's outline, turned a stop a click of either grip. The crux: a puck pressed
// against the rail slides along it to where the cable stands square to it, which only a fifth click shows. The versions
// move the outline (and in v2 the winch), so which side of the outline the puck's path passes, and whether the rail as
// first found stops the puck within four clicks, follow them.

import { add, length, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** So many clicks of the lever, rocking it to and fro, one each way in turn: in the room's terms a click the way it has
 * just gone is refused, the lever being on its stop, but on the page a click there works it back, as a switch goes. */
const rocks = ({ count }: { count: number }): SolutionStep[] =>
  Array.from({ length: count }, (_, index) => ({ click: 'lever', times: index % 2 ? -1 : 1 }));

/** The room as first found, beside the one a check has played on: where things stood before its witness. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Distance across the floor between two points, metres. */
const across2d = ({ from, to }: { from: Vec3; to: Vec3 }): number => Math.hypot(to[0] - from[0], to[2] - from[2]);

/**
 * Where the puck stands against the rail: how far along it from the pin at the outline's centre, positive toward the
 * rail's left grip, and how far out from the pin toward the rail's face. The face stands the puck's radius beyond the
 * pin, so a puck touching the rail has its centre on the pin's line (out about 0), and one short of it has out below 0.
 */
function againstRail({ sim }: { sim: Sim }): { along: number; out: number } {
  const turn = sim.rotation('rail'), pin = sim.position('rail'), puck = sim.position('puck');
  const offset = sub(puck, pin);
  const along = rotate(turn, [1, 0, 0]), outward = rotate(turn, [0, 0, 1]);
  return { along: offset[0] * along[0] + offset[2] * along[2], out: offset[0] * outward[0] + offset[2] * outward[2] };
}

/** Which way along the rail its right grip lies: the sign of its place along the rail's length. */
const rightGripSide = ({ sim }: { sim: Sim }): number => Math.sign(sim.handle('rail right end').at[0]);

export default defineQuiz({
  room: 'square-to-the-cable',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // An outline is a place a piece goes, so every option draws the puck onto it, and each adds one thing, the right
      // one too, so that it is not the plain "leave it there" a puzzle's habit picks: up against the rail (the rail is
      // pinned at the outline's centre, so a puck on the outline lies against it), on to the winch after it, the rail
      // left as it was, the rail moved out of its way ("moved", not "turned", which would tell the rail-turns-about
      // question). The solve (the rail turned, the puck meeting it and sliding along it onto the outline, the balloons
      // as it comes to rest there) rules out the last three.
      options: [
        'Draw the puck onto the orange outline, up against the rail',
        'Draw the puck onto the orange outline, then on to the winch',
        'Draw the puck onto the orange outline, the rail as you found it',
        'Draw the puck onto the orange outline, the rail moved out of its way',
      ],
      answer: 0,
      witness: 'The solve: the rail clicked round to stand square to the line from the outline to the winch (3, 1 or 5 stops), then the lever clicked five times; the puck meets the rail, slides along it onto the outline and the balloons fall as it comes to rest there. The goal is "Draw the puck onto its outline." No version is solved with the rail as first found, and in every one the puck comes to rest on the outline pressed against the rail: the rail turns on a pin at the outline\'s centre, its face a puck\'s radius from the pin, so it can never be moved out of the way of a puck on the outline. The first view shows the outline drawn up against the rail.',
    },
    {
      id: 'puck-start',
      kind: 'perception',
      text: 'Where on the pad does the puck stand as you first see it?',
      options: ['Toward its front right corner', 'Toward its front left corner', 'Toward its far right corner', 'Toward its far left corner'],
      answer: 0,
      witness: 'The first view, in every version: the dark puck with its short mast near the pad\'s right edge, on the near half, the cable running from it to the winch at the far left.',
      // The player first faces the room's -z, so the front of the pad is +z from its middle and the right +x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const puck = sim.position('puck'), pad = sim.position('pad');
          const right = puck[0] - pad[0], front = puck[2] - pad[2];
          if (Math.abs(right) < 0.3 || Math.abs(front) < 0.3) return -1;
          if (front > 0) return right > 0 ? 0 : 1;
          return right > 0 ? 2 : 3;
        },
      },
    },
    {
      id: 'rail-turns-about',
      kind: 'wiring',
      text: 'What does one click on the grip at the rail\'s right end do?',
      options: [
        'Turns the rail a step about its middle',
        'Turns the rail a step about its left end',
        'Slides the rail a step along its length',
        'Lifts the rail\'s right end a step',
      ],
      answer: 0,
      witness: 'One click of the rail\'s right grip (one action): the rail turns 15 degrees, to the next of the blue marks beyond its ends, about a pin at its middle, the orange outline\'s centre. The left grip turns it about the same pin.',
      check: {
        witness: [{ click: 'rail right end', times: 1 }],
        read: ({ sim, motion }) => {
          const start = firstFound({ sim });
          // Where a grip stands, before the click and after it.
          const gripAt = ({ room, grip }: { room: Sim; grip: string }): Vec3 =>
            add(room.position('rail'), rotate(room.rotation('rail'), room.handle(grip).at));
          const before = gripAt({ room: start, grip: 'rail right end' }), after = gripAt({ room: sim, grip: 'rail right end' });
          if (after[1] - before[1] >= SEEN.metres) return 3;
          const rail = motion.get('rail')!;
          if (rail.degrees < SEEN.degrees) return rail.metres >= SEEN.metres ? 2 : -1;
          if (rail.metres < SEEN.metres) return 0;
          const leftEndMoved = length(sub(gripAt({ room: sim, grip: 'rail left end' }), gripAt({ room: start, grip: 'rail left end' })));
          return leftEndMoved < SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'lever-back',
      kind: 'hidden',
      text: 'If you click the lever on the winch once, then click it back where it was, what does that second click do?',
      // Its options say nothing of what the first click did, so that none tells how far one click draws the puck.
      options: [
        'It draws the puck in a little more',
        'It lets the puck back out a little',
        'It leaves the puck where it is',
        'It lets the puck back out to where it began',
      ],
      answer: 0,
      witness: 'Two clicks of the lever, one each way (two actions): each rock lets the escape wheel, and the drum after it, run on half a turn, and the pawl never lets the drum pay out, so the puck comes in 40 cm (30 of cable, and it coasts some 12 cm on over the slick pad, the cable slack behind it), then 30 cm more. On the page a second click on the lever, at its stop, works it back.',
      check: {
        witness: rocks({ count: 2 }),
        read: ({ sim }) => {
          const drum = sim.position('drum');
          const start = firstFound({ sim });
          const atFirst = start.position('puck');
          play({ sim: start, steps: rocks({ count: 1 }) });
          const afterOne = start.position('puck'), afterTwo = sim.position('puck');
          const first = across2d({ from: atFirst, to: drum }) - across2d({ from: afterOne, to: drum });
          const second = across2d({ from: afterOne, to: drum }) - across2d({ from: afterTwo, to: drum });
          // The question takes it that the first click draws the puck in.
          if (first < SEEN.metres) return -1;
          if (second >= SEEN.metres) return 0;
          if (second > -SEEN.metres) return 2;
          return across2d({ from: afterTwo, to: atFirst }) < 0.1 ? 3 : 1;
        },
      },
    },
    {
      id: 'first-step-line',
      kind: 'intervention',
      text: 'If you click the lever on the winch once, which way does the puck set off, as seen from where you start?',
      options: [
        'Toward the winch, passing in front of the orange outline',
        'Toward the winch, passing behind the orange outline',
        'Toward the winch, straight over the orange outline',
      ],
      answer: [0, 1, 0],
      witness: 'One click of the lever (one action): the puck comes 40 cm straight along its cable toward the winch, on a line that misses the outline by 41 cm: in front of it (between it and where the player starts) in v0 and v2, behind it in v1, where the outline lies on the near side of the cable. The first view shows the cable on that line.',
      check: {
        witness: rocks({ count: 1 }),
        read: ({ sim }) => {
          const from = firstFound({ sim }).position('puck'), to = sim.position('puck'), drum = sim.position('drum');
          const heading = normalize([to[0] - from[0], 0, to[2] - from[2]]), toDrum = normalize([drum[0] - from[0], 0, drum[2] - from[2]]);
          // Set off toward the winch, within 10 degrees of straight at its drum.
          if (heading[0] * toDrum[0] + heading[2] * toDrum[2] < Math.cos((10 * Math.PI) / 180)) return -1;
          const outline = sim.desc.outlines[0].at;
          const offLine = Math.abs((outline[0] - from[0]) * heading[2] - (outline[2] - from[2]) * heading[0]);
          if (offLine < 0.15) return 2;
          // Where the puck's line crosses the line of sight from where the player starts to the outline: short of the
          // outline (u below 1) is in front of it.
          const [eyeX, eyeZ] = sim.desc.spawn.at;
          const sight = [outline[0] - eyeX, outline[2] - eyeZ];
          const denominator = sight[0] * heading[2] - sight[1] * heading[0];
          const u = ((from[0] - eyeX) * heading[2] - (from[2] - eyeZ) * heading[0]) / denominator;
          return u < 1 ? 0 : 1;
        },
      },
    },
    {
      id: 'four-steps',
      kind: 'intervention',
      text: 'If you click the lever on the winch four times, touching nothing else, where is the puck then?',
      options: ['Still clear of the rail', 'Against the rail\'s right half', 'Against the rail\'s left half', 'On the orange outline'],
      answer: [0, 1, 0],
      witness: 'Four clicks of the lever, to and fro (four actions; on the page each click on the lever works it the other way from the last), the rail untouched: the puck comes in 1.3 m along its cable. In v1 its path crosses the rail\'s right half and it comes against it there, 42 cm right of the outline\'s centre, on the fourth click; in v0 it is still 32 cm short of the rail (it meets the left half on the fifth), and in v2 42 cm short (its path runs past the rail\'s left end).',
      check: {
        witness: rocks({ count: 4 }),
        read: ({ sim }) => {
          if (across2d({ from: sim.position('puck'), to: sim.desc.outlines[0].at }) < 0.06) return 3;
          const { along, out } = againstRail({ sim });
          if (out < -0.08) return 0;
          if (out > 0.03 || Math.abs(along) > 0.82) return -1;
          return Math.sign(along) === rightGripSide({ sim }) ? 1 : 2;
        },
      },
    },
  ],
});
