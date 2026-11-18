//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Serpentine drive's quiz: a crank and four pulleys in a row on a wall board, one belt over three big ones and under a
// small one, and a brass pinion that goes on any shaft's square end to run a gate along its track. The crux is that the
// pulley the belt runs on with its back turns against the crank, so only its shaft runs the gate right, to its outline
// at the post; a pawl keeps the crank from turning back. The versions move the small pulley (the second, third or first
// shaft), so which pulley turns the other way, and what the gate does on the third shaft, follow the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, tryPlay, turned } from '../quiz.ts';

/** The shafts' axis as the room builds them: a positive turn about it is clockwise as the player faces the board, the
 * crank's handle's own way (`times` +1). */
const AXIS: Vec3 = [0, 0, -1];
/** The four shafts, left to right from the crank. */
const SHAFTS = ['shaft 1', 'shaft 2', 'shaft 3', 'shaft 4'];

/**
 * The way to click the crank (a solution's signed `times`) that turns it clockwise as the player sees it where it first
 * stands (the room's spawn, at eye height): the crank's spin at its hub, as Sim.clickMotion gives it for a click by the
 * handle's way, against the line of sight from the eye to that spot, which must lie near the crank's axis (seen face on,
 * as push.ts's turn rule asks), and the line of sight to the crank too, by which the read measures its turn.
 */
function clockwiseAsFaced({ sim }: { sim: Sim }): { way: 1 | -1; sight: Vec3 } {
  const crank = sim.handle('crank');
  const hub = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const motion = sim.clickMotion({ handleId: crank.id, at: hub });
  if (!motion?.spin) throw new Error('a click does not turn the crank');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  const along = dot(motion.spin, sight) / (length(motion.spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the crank is not seen face on (cos ${along.toFixed(2)})`);
  return { way: along > 0 ? 1 : -1, sight };
}

/** Where the pinion goes on a shaft's square end: that shaft's seat, as the room lays it. */
function endOf({ sim, shaft }: { sim: Sim; shaft: string }): Vec3 {
  const seat = sim.desc.seats.find((candidate) => candidate.body === shaft);
  if (!seat) throw new Error(`no seat on ${shaft}`);
  return seat.at;
}

/** The pinion taken from its peg and set on a shaft's end, then the crank Shift-clicked once (five stops): three
 * actions. */
const gearOnThenCrank = ({ sim, shaft }: { sim: Sim; shaft: string }): SolutionStep[] => [
  { take: 'pinion' }, { put: 'pinion', at: endOf({ sim, shaft }) }, { click: 'crank', times: 5 },
];

const GATE = ['It slides right', 'It slides left', 'It does not move'];
/** Which of GATE's options the gate's travel along its track gives, from where it stood as first found: 6.5 cm left on a
 * big pulley's shaft for five clicks, 13 cm right on the small one's. */
const gateOption = ({ sim }: { sim: Sim }): number => {
  const travel = sim.position('gate')[0] - atStart({ sim: new Sim(sim.desc) }).position('gate')[0];
  if (travel >= SEEN.metres) return 0;
  if (travel <= -SEEN.metres) return 1;
  return Math.abs(travel) < 0.01 ? 2 : -1;
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#c85f52'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
};

export default defineQuiz({
  room: 'serpentine-drive',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Slide the gate right until it shuts against the post',
        'Slide the gate left until it stands open against its stop',
        'Slide the gate right until it stands halfway to the post',
        'Slide the gate left until it stands halfway to its stop',
      ],
      answer: 0,
      witness: 'The first view and the solve: the gate\'s green outline stands a metre to its right, against the tall post at its track\'s right end, and balloons fall when 38 clicks on the small pulley\'s shaft shut the gate there. The goal is "Slide the gate into its outline."',
    },
    {
      id: 'crank-colour',
      kind: 'perception',
      text: 'What colour is the crank at the left end of the board?',
      options: ['Red', 'Yellow', 'Grey', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the crank\'s wheel at the board\'s left end is brick red (the orchard palette\'s worked colour, #c85f52), the four pulleys right of it yellow.',
      check: {
        witness: [],
        // Drawn as the scene draws the crank's wheel, its first part: its own colour, else its body's role's.
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const crank = sim.desc.bodies.find((body) => body.id === 'crank')!;
          const given = crank.parts[0].color;
          const color = given !== undefined ? colourIn({ palette, colour: given }) : crank.role === 'worked' ? palette.worked : palette.fixed;
          const { hue, saturation } = hueOf({ color });
          if (saturation < 0.15) return 2;
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 40 && hue <= 70) return 1;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'pulley-turns-against',
      kind: 'wiring',
      text: 'When you turn the crank one stop clockwise, as you face it, which of the four pulleys to its right turns the other way round from it?',
      options: ['The first from the crank', 'The second from the crank', 'The third from the crank', 'The fourth from the crank', 'None of the four'],
      answer: [1, 2, 0],
      witness: 'One stop of the crank clockwise as the player first faces it (one action): the handle\'s own way, as Sim.clickMotion at the crank\'s hub says (its spin against the line of sight from the spawn\'s eye, cos 0.84), and the read finds the crank turned clockwise about that line (19 degrees). A push at its top would turn it the other way, which the pawl refuses. The painted spokes show the three big pulleys turning clockwise with it (19 degrees about their axis) and the small one the belt runs under turning anticlockwise (38 degrees): the second in v0, the third in v1, the first in v2.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: clockwiseAsFaced({ sim }).way }],
        read: ({ sim }) => {
          // The pulleys are built unturned and stand so at the start, so their turn now is the click's; the crank's must
          // be clockwise about the line of sight from where the player first stands.
          const asSeen = turned({ sim, body: 'crank', axis: clockwiseAsFaced({ sim }).sight });
          if (asSeen < SEEN.degrees) return -1;
          const crank = turned({ sim, body: 'crank', axis: AXIS });
          if (Math.abs(crank) < SEEN.degrees) return -1;
          const turns = SHAFTS.map((shaft) => turned({ sim, body: shaft, axis: AXIS }));
          if (turns.some((turn) => Math.abs(turn) < SEEN.degrees)) return -1;
          const against = turns.flatMap((turn, index) => (Math.sign(turn) !== Math.sign(crank) ? [index] : []));
          if (against.length === 0) return 4;
          return against.length === 1 ? against[0] : -1;
        },
      },
    },
    {
      id: 'gear-on-far-right',
      kind: 'intervention',
      text: 'If you set the small brass gear on the square end of the far right shaft and click the crank a few times, what does the gate do?',
      options: GATE,
      answer: 1,
      witness: 'Take the gear from its peg, set it on the far right shaft\'s end, the nearest to the peg, and Shift-click the crank (three actions): the last pulley is always a big one inside the belt\'s loop, turning with the crank, and the gear on its shaft runs the gate 6.5 cm left, away from its outline. The trap.',
      check: { witness: ({ sim }) => gearOnThenCrank({ sim, shaft: 'shaft 4' }), read: gateOption },
    },
    {
      id: 'gear-on-third',
      kind: 'intervention',
      text: 'If you set the small brass gear on the square end of the third shaft from the crank and click the crank a few times, what does the gate do?',
      options: GATE,
      answer: [1, 0, 1],
      witness: 'Take the gear, set it on the third shaft\'s end, and Shift-click the crank (three actions): in v1 the third pulley is the small one, turning against the crank, and the gate slides 13 cm right; in v0 and v2 it is a big one, and the gate slides 6.5 cm left.',
      check: { witness: ({ sim }) => gearOnThenCrank({ sim, shaft: 'shaft 3' }), read: gateOption },
    },
    {
      id: 'crank-ways',
      kind: 'hidden',
      text: 'Which ways will clicks of the crank run the belt?',
      // Two ways the belt could be kept from running back, a catch on the crank or a freewheel in it, both of the same
      // form, so that a puzzle's need for a move that cannot be undone does not pick out the one the room has.
      options: [
        'Both ways, as far as you like either way',
        'Both ways, but never back past where it began',
        'One way only: turned back, the crank holds fast',
        'One way only: turned back, the crank spins free',
      ],
      answer: 2,
      witness: 'Left-click the crank once, then right-click it once (two actions): the left click turns it a stop on, the pulleys with it; the right click is held by the pawl on the ratchet, and the crank and the pulleys stay where the left click left them. The same with the gear on any shaft, the gate not coming back; and a right click as first found is refused ("It goes no further that way"). Had both come back, a third click, right, would tell "as far as you like" from "never back past where it began".',
      check: {
        witness: [{ click: 'crank', times: 1 }, { click: 'crank', times: -1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          // A stop of the crank is 22.5 degrees, and the far right pulley, always a big one, turns 18.75 with it: the
          // belt's run.
          const crank = turned({ sim, body: 'crank', axis: AXIS });
          const belt = turned({ sim, body: 'shaft 4', axis: AXIS });
          const beltOn = belt > 10, beltBack = Math.abs(belt) < SEEN.degrees;
          if (crank > 15 && crank < 30 && beltOn) return 2;
          if (Math.abs(crank) < SEEN.degrees && beltOn) return 3;
          if (Math.abs(crank) >= SEEN.degrees || !beltBack) return -1;
          // Back where it began, the belt with it: a right click more (a third action) is refused at the start, or turns
          // it back past it.
          const { refused: past } = tryPlay({ sim, steps: [{ click: 'crank', times: -1 }] });
          if (past.length) return 1;
          return turned({ sim, body: 'crank', axis: AXIS }) < -15 ? 0 : -1;
        },
      },
    },
  ],
});
