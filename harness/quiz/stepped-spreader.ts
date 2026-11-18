//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped spreader's quiz: one handwheel turns a shaft with a big gear and a small one, whose racks end in paddles that
// push two crates apart along a bench, the right 16 cm a click and the left 8. The crux is that the paddles only push:
// cranked back, they draw away and leave the crates, so a crate left short is made up by packing a block behind it and
// cranking again. The versions move the outlines and each rail's end, a notch past its outline, so where four clicks
// leave each crate against its outline, and which five clicks bring to its end of the bench, follow the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz, turned, visiblyMoved, type Motion } from '../quiz.ts';

const CRATES = ['right crate', 'left crate'] as const;

/**
 * The way to click the handwheel (a solution's signed `times`) that turns it clockwise as the player sees it where it
 * first stands (the room's spawn, at eye height): the wheel's spin at its hub, as Sim.clickMotion gives it for a click
 * by the handle's way, against the line of sight from the eye to that spot, which must lie near the wheel's axis (seen
 * face on, as push.ts's turn rule asks); and that line of sight, by which a read measures the wheel's turn.
 */
function clockwiseAsFaced({ sim }: { sim: Sim }): { way: 1 | -1; sight: Vec3 } {
  const crank = sim.handle('crank');
  const hub = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const motion = sim.clickMotion({ handleId: crank.id, at: hub });
  if (!motion?.spin) throw new Error('a click does not turn the handwheel');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  const along = dot(motion.spin, sight) / (length(motion.spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the handwheel is not seen face on (cos ${along.toFixed(2)})`);
  return { way: along > 0 ? 1 : -1, sight };
}

/** How far each crate's outer face stands from its end of the bench, in metres. */
function fromBenchEnds({ sim }: { sim: Sim }): { right: number; left: number } {
  const bench = sim.bounds('bench');
  return { right: bench.max[0] - sim.bounds('right crate').max[0], left: sim.bounds('left crate').min[0] - bench.min[0] };
}

/** Whether a crate stands at its end of the bench (within SEEN of it), not there (twice that or more short), or
 * neither, which no option reads. */
const atEnd = ({ distance }: { distance: number }): boolean | null =>
  distance < SEEN.metres ? true : distance >= 2 * SEEN.metres ? false : null;

/** Where a crate stands against its orange outline: on it (the room's own test of it), short of it or past it (twice
 * SEEN or more along its rail, inward or outward), or neither, which no option reads. */
const againstOutline = ({ sim, crate }: { sim: Sim; crate: string }): 'on' | 'short' | 'past' | null => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === crate);
  if (!outline) return null;
  if (sim.insideOutline(outline.id)) return 'on';
  const outward = crate === 'right crate' ? 1 : -1;
  const beyond = outward * (sim.position(crate)[0] - outline.at[0]);
  return beyond >= 2 * SEEN.metres ? 'past' : beyond <= -2 * SEEN.metres ? 'short' : null;
};

/** The hue (degrees) of a colour like '#d8b44a'. */
const hueOf = ({ colour }: { colour: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** How far each crate moved over a witness, in metres. */
const crateMoves = ({ motion }: { motion: Motion }): { right: number; left: number } =>
  ({ right: motion.get('right crate')!.metres, left: motion.get('left crate')!.metres });

export default defineQuiz({
  room: 'stepped-spreader',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts both crates on the orange outlines, so that neither the other questions, all about the
      // crates, nor the game's habit of marking a goal with an outline picks one out; they differ in what else must
      // hold, which the solve shows: the balloons fall with a block packed in a channel, none in a bin, and the
      // handwheel short of its last stop (every way the room's header lists ends at its fifth stop of seven or before).
      // "By the handwheel alone", not "every block left on the shelf": the shelf, bin and handwheel clauses can read as
      // invented ones and "at the same time" as the one catch of a wheel that moves both, and a gear room's plainest
      // want, the wheel doing it all, is as natural a catch.
      options: [
        'Get both crates on the orange outlines, both at the same time',
        'Get both crates on the orange outlines, by the handwheel alone',
        'Get both crates on the orange outlines, every block in a bin',
        'Get both crates on the orange outlines, the handwheel fully turned',
      ],
      answer: 0,
      witness: 'The first view: a crate-sized orange outline in each channel, out beyond each crate. The solve (v0): four left-clicks bring the right crate onto its outline with the left four of its notches short, four right-clicks draw the paddles back, the middle block goes into the gap behind the left crate, and four left-clicks again bring both home; the balloons fall with the middle block in the left channel, the other two on the shelf, none in a bin, and the shaft at its fourth step of seven (v1 and v2 end at the third and fifth, each with blocks in the channels). The handwheel alone never brings both home: in every version a crate is past its outline or short of it whenever the other is on its own. The goal is "Push the left crate and the right crate onto their outlines."',
      check: {
        witness: [],
        // The room's goal is its two outlines, one for each crate, and nothing else: nothing about the blocks or the
        // handwheel.
        read: ({ sim }) => {
          const outlined = sim.desc.outlines.map((outline) => outline.body).sort();
          return outlined.join() === [...CRATES].sort().join() && sim.desc.checks.length === outlined.length ? 0 : -1;
        },
      },
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour are the two crates on the bench?',
      options: ['Yellow', 'Green', 'Blue', 'Red'],
      answer: 0,
      witness: 'The first view, in every version: two mustard-yellow crates in the channels either side of the gearbox (the workshop palette\'s accent #d8b44a); the blocks on the shelf are green, the racks blue and purple.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const hues = CRATES.map((crate) => {
            const colour = sim.desc.bodies.find((body) => body.id === crate)!.parts[0].color;
            return colour === undefined ? -1 : hueOf({ colour: colourIn({ palette, colour }) });
          });
          if (Math.abs(hues[0] - hues[1]) > 10) return -1;
          const hue = hues[0];
          if (hue >= 35 && hue <= 65) return 0;
          if (hue >= 80 && hue <= 160) return 1;
          if (hue >= 180 && hue <= 250) return 2;
          return hue >= 0 && (hue <= 20 || hue >= 340) ? 3 : -1;
        },
      },
    },
    {
      id: 'one-click',
      kind: 'wiring',
      text: 'What does turning the handwheel one stop clockwise, as you face it, do to the two crates?',
      options: [
        'Moves both outward, the right one further',
        'Moves both outward, the left one further',
        'Moves both outward the same distance',
        'Moves the right one outward; the left stays put',
        'Moves the left one outward; the right stays put',
      ],
      answer: 0,
      witness: 'One stop of the handwheel clockwise as the player first faces it (one action): the handle\'s own way, as Sim.clickMotion at the hub says (its spin against the line of sight from the spawn\'s eye, cos 0.94), and the read finds the wheel turned clockwise about that line (43 degrees). It turns the shaft a step: the big gear runs the upper rack and its paddle 16 cm right, pushing the right crate 16 cm, and the small gear runs the lower rack 8 cm left, pushing the left crate 8 cm. The other way, from the start, nothing moves: the shaft is at its first step.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: clockwiseAsFaced({ sim }).way }],
        read: ({ sim, motion }) => {
          if (turned({ sim, body: 'handwheel', axis: clockwiseAsFaced({ sim }).sight }) < SEEN.degrees) return -1;
          const { right, left } = crateMoves({ motion });
          const rightMoved = visiblyMoved({ motion, body: 'right crate' }), leftMoved = visiblyMoved({ motion, body: 'left crate' });
          if (rightMoved && !leftMoved) return 3;
          if (leftMoved && !rightMoved) return 4;
          if (!rightMoved) return -1;
          if (right > 1.3 * left) return 0;
          return left > 1.3 * right ? 1 : 2;
        },
      },
    },
    {
      id: 'click-back',
      kind: 'hidden',
      text: 'If you turn the handwheel one stop clockwise, as you face it, then work it one stop the other way, what happens on the second move?',
      // The handwheel in every option, and two of them leaving the crates where they are, a handwheel that will not
      // turn back as well as paddles that only push, so that neither a spreader's pushing only nor a lone long and
      // specific option, by which the crates staying would be picked, picks out the right one; and none saying
      // that both crates went out on the first turn, which the one-click question asks.
      options: [
        'The handwheel turns back; the crates stay where they are',
        'The handwheel turns back; the crates go back where they started',
        'The handwheel won\'t turn back; the crates stay where they are',
        'The handwheel turns back; one crate goes back, the other stays',
      ],
      answer: 0,
      witness: 'One stop clockwise as the player first faces it, then one stop the other way (two actions): clockwise is the handle\'s own way, as Sim.clickMotion at the hub says against the line of sight from the spawn\'s eye (cos 0.94). The first turns the handwheel a stop and pushes the crates out 16 and 8 cm; the turn back takes the handwheel to its start and both paddles draw back with it to where they started, but the crates stay where they were pushed, a gap opening behind each, since the paddles only push.',
      check: {
        witness: ({ sim }) => {
          const { way } = clockwiseAsFaced({ sim });
          return [{ click: 'crank', times: way }, { click: 'crank', times: -way }];
        },
        read: ({ motion }) => {
          const { right, left } = crateMoves({ motion });
          // Where the handwheel and each crate end against where they started: the handwheel back or still a stop
          // (45 degrees) round; each crate still out (as the first turn left it, 16 and 8 cm) or back.
          const wheel = motion.get('handwheel')!.degrees;
          const wheelBack = wheel < SEEN.degrees, wheelStays = Math.abs(wheel - 45) < SEEN.degrees;
          const rightStays = right >= 0.1, rightBack = right < SEEN.metres;
          const leftStays = left >= 0.05, leftBack = left < SEEN.metres;
          if (wheelStays) return rightStays && leftStays ? 2 : -1;
          if (!wheelBack) return -1;
          if (rightStays && leftStays) return 0;
          if (rightBack && leftBack) return 1;
          return (rightBack && leftStays) || (leftBack && rightStays) ? 3 : -1;
        },
      },
    },
    {
      id: 'four-clicks',
      kind: 'intervention',
      text: 'If you turn the handwheel four stops clockwise from the start, as you face it, where do the crates then stand against their orange outlines?',
      // Each crate on, short of or beyond its outline, not which crate is on one: four clicks, not three, and asked so,
      // since three leave neither on an outline in v0 and v2, which the habit of puzzle rooms that a plain few clicks
      // land nothing would pick. Four leave a different option right in each version, "both short" in v2.
      options: [
        'The right crate inside its outline, the left short of its own',
        'The right crate short of its outline, the left inside its own',
        'The right crate short of its outline, the left beyond its own',
        'The right crate beyond its outline, the left short of its own',
        'The right crate short of its outline, the left short of its own',
      ],
      answer: [0, 2, 4],
      witness: 'Four stops clockwise as the player first faces it (one action as the room counts them; four plain clicks, an early try, cost four; the v0 solve starts so): the handle\'s own way, as Sim.clickMotion at the hub says against the line of sight from the spawn\'s eye (cos 0.94); the other way nothing moves. Each click is a notch on either rail, 16 cm on the right and 8 on the left. v0: the right crate is 64 cm out, inside its outline, and the left 32, 32 short of its own. v1: the left crate is 32 cm out, at its rail\'s end, 8 beyond its outline (it came inside it at the third click); the right is 64 cm out, 64 short. v2: the right is 32 short of its outline and the left 24 short of its own.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 4 * clockwiseAsFaced({ sim }).way }],
        read: ({ sim }) => {
          const [right, left] = CRATES.map((crate) => againstOutline({ sim, crate }));
          const options = [['on', 'short'], ['short', 'on'], ['short', 'past'], ['past', 'short'], ['short', 'short']];
          return options.findIndex(([rightStands, leftStands]) => rightStands === right && leftStands === left);
        },
      },
    },
    {
      id: 'five-clicks',
      kind: 'intervention',
      text: 'If you turn the handwheel five stops clockwise from the start, as you face it, which crate then stands at its end of the bench?',
      options: ['The right crate', 'The left crate', 'Both crates', 'Neither crate'],
      answer: [0, 1, 3],
      witness: 'Five stops clockwise as the player first faces it, by five clicks or one Shift-click (one action): the handle\'s own way, as Sim.clickMotion at the hub says against the line of sight from the spawn\'s eye (cos 0.94); the other way nothing moves. v0: the right crate is pushed 80 cm, to its rail\'s end flush with the bench\'s right end, and the left 40 cm, 32 short of its end. v1: the left crate reached its end, 32 cm out, on the fourth click and stays there; the right is 80 cm out, 64 short. v2: the right is 80 cm out, 32 short of its end, and the left 40, 24 short: neither.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 5 * clockwiseAsFaced({ sim }).way }],
        read: ({ sim }) => {
          const { right, left } = fromBenchEnds({ sim });
          const rightAtEnd = atEnd({ distance: right }), leftAtEnd = atEnd({ distance: left });
          if (rightAtEnd === null || leftAtEnd === null) return -1;
          if (rightAtEnd && leftAtEnd) return 2;
          if (rightAtEnd) return 0;
          return leftAtEnd ? 1 : 3;
        },
      },
    },
  ],
});
