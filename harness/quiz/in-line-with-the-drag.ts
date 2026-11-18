//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ram and vault's quiz: a wide, shallow tray between greased guides, a ram that pushes its front rim off to one side
// into a glass case with the tray's outline at its back, and two iron ingots, thick and thin, for its four sockets. The
// crux: a tray drags where its weight bears, so a push off the line of its load turns it, and it slides on askew and
// sticks at the back of the case, short of its outline. The versions move the ram (right, a little left, further left),
// so where it presses and which end of the empty tray runs ahead follow it.

import type { Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import type { SeatDef, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz, turned, type Motion } from '../quiz.ts';

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }): Vec3 => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** The tray's base plate, across, thick and front to back, in metres: its first part, as the room builds it. */
function trayBase({ sim }: { sim: Sim }): Vec3 {
  const base = sim.desc.bodies.find((candidate) => candidate.id === 'tray')!.parts[0].shape;
  if (base.kind !== 'box') throw new Error('the tray\'s first part is not its base plate');
  return base.size;
}

/** The tray's outline in the case. */
const trayOutline = ({ sim }: { sim: Sim }) => sim.desc.outlines.find((outline) => outline.body === 'tray')!;

/** How far apart the tray's two ends stand, front to back, in metres: positive where its right end is the further into
 * the case. The tray turns about the room's y axis, and a positive turn sends its right end (+x) toward the case (-z),
 * which the player faces from the start. */
function endsApart({ sim }: { sim: Sim }): number {
  const [across] = trayBase({ sim });
  return across * Math.sin((turned({ sim, body: 'tray', axis: [0, 1, 0] }) * Math.PI) / 180);
}

/**
 * Which end of the tray a push sent ahead: 'square' where neither did, 'left' or 'right', or null where the tray has
 * not gone well into the case or stands too little askew to tell. Pushed off the line of its load, the tray turns about
 * 3 degrees in the greased guides, its ends then 6 cm apart front to back, and on to 4 degrees where it sticks, 8 cm;
 * on the line it stays within the outline's 1.5 degrees.
 */
function endAhead({ sim, motion }: { sim: Sim; motion: Motion }): 'square' | 'left' | 'right' | null {
  if (motion.get('tray')!.metres < 0.3) return null;
  const apart = endsApart({ sim });
  if (Math.abs(apart) < 0.01) return 'square';
  if (Math.abs(apart) < SEEN.metres) return null;
  return apart > 0 ? 'right' : 'left';
}

/** Which end of the tray the ingots' stand stands nearer, as the player faces the case: the right, in every version. */
function standSide({ sim }: { sim: Sim }): 'left' | 'right' {
  return builtAt({ sim, body: 'big ingot' })[0] < builtAt({ sim, body: 'tray' })[0] ? 'left' : 'right';
}

/** Which end of the tray the ram presses nearer, as the player faces it: where its pusher meets the front rim, 5 cm or
 * more off the rim's middle (it presses 15 cm or more off it in every version). */
function ramSide({ sim }: { sim: Sim }): 'left' | 'right' | null {
  const off = sim.position('ram')[0] - sim.position('tray')[0];
  if (Math.abs(off) < 0.05) return null;
  return off < 0 ? 'left' : 'right';
}

/** The socket of the tray that takes the thick ingot nearest where it stands on its stand, as the room builds them (the
 * far right one, the stand standing right of the tray). */
function socketNearestStand({ sim }: { sim: Sim }): SeatDef {
  const ingot = builtAt({ sim, body: 'big ingot' });
  const sockets = sim.desc.seats.filter((seat) => seat.body === 'tray' && seat.accepts?.includes('big ingot'));
  const distance = (seat: SeatDef) => Math.hypot(seat.at[0] - ingot[0], seat.at[2] - ingot[2]);
  return sockets.reduce((nearest, seat) => (distance(seat) < distance(nearest) ? seat : nearest));
}

/** The thick ingot taken from its stand and set in a socket of the tray (two actions), at the socket's place on the tray
 * as built. */
function setThickIn({ sim, socket }: { sim: Sim; socket: SeatDef }): SolutionStep[] {
  const tray = builtAt({ sim, body: 'tray' });
  return [{ take: 'big ingot' }, { put: 'big ingot', on: 'tray', offset: [socket.at[0] - tray[0], socket.at[2] - tray[2]] }];
}

/** The hue (degrees) and lightness (0 to 1, the mean of the largest and smallest channel) of a colour like '#3f8fc4'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

export default defineQuiz({
  room: 'in-line-with-the-drag',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Both, neither, or one of the two ingots: one form, so that no option alone speaks of the tray's sockets.
      options: [
        'Push the tray into its outline, both ingots in it',
        'Push the tray into its outline, neither ingot in it',
        'Push the tray into its outline, only the thicker ingot in it',
        'Push the tray into its outline, only the thinner ingot in it',
      ],
      answer: 0,
      witness: 'The solve: the ingots set in the one pair of sockets whose load lies on the ram\'s line, and the ram clicked fourteen times; the tray slides square into its outline and the room is solved. The goal is "Push the tray, with both ingots in its sockets, square into its outline in the vault." Every ingot alone in every socket turns the tray, so it never comes square into its outline with one.',
    },
    {
      id: 'ram-colour',
      kind: 'perception',
      text: 'What colour is the ram?',
      options: ['Blue', 'Orange', 'Black', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the ram, a blue block on the floor plate with a blue rod to the tray\'s front rim (the harbour palette\'s worked colour, #3f8fc4). The outline in the case is orange, the ingots near black.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const ram = sim.desc.bodies.find((candidate) => candidate.id === 'ram')!;
          // A part given no colour of its own is drawn in its body's role's colour (src/view/scene.ts).
          if (ram.parts.some((part) => part.color !== undefined) || ram.role !== 'worked') return -1;
          const { hue, lightness } = hueOf({ color: paletteById(sim.desc.palette).worked });
          if (lightness < 0.2) return 2;
          if (hue >= 190 && hue <= 250) return 0;
          if (hue >= 15 && hue <= 45) return 1;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'ram-presses-where',
      kind: 'wiring',
      text: 'Where along the tray\'s front rim does the ram press?',
      options: ['Left of its middle', 'At its middle', 'Right of its middle'],
      answer: [2, 0, 0],
      witness: 'One click of the ram (one action): its pusher meets the tray\'s front rim and pushes it 8 cm on, 36.8 cm right of the rim\'s middle in v0, 15 cm left of it in v1 and 29.5 cm left in v2. Where its rod meets the rim is in the first view too.',
      check: {
        witness: [{ click: 'ram', times: 1 }],
        read: ({ sim, motion }) => {
          // The ram has to have reached the tray and pushed it.
          if (motion.get('tray')!.metres < SEEN.metres) return -1;
          return { left: 0, right: 2, none: 1 }[ramSide({ sim }) ?? 'none'];
        },
      },
    },
    {
      id: 'empty-tray-ends',
      kind: 'hidden',
      text: 'If you click the ram again and again with the tray empty, where does the tray end up?',
      options: [
        'In its outline, at the back of the case',
        'In the case, short of its outline',
        'Half in the case\'s mouth, stuck there',
        'Short of the case, outside it',
      ],
      answer: 1,
      witness: 'Fourteen clicks of the ram (three actions, Shift-clicked): the empty tray, its weight at its middle and the push off to one side, turns in its guides, slides on askew through the greased guides into the case, and sticks where they turn dry at its back, 13 to 22 cm short of its outline (22 clicked one at a time, 13 to 21 Shift-clicked five at a time); the ram gives up ("Something is holding it back"), in every version.',
      check: {
        witness: [{ click: 'ram', times: 14 }],
        read: ({ sim }) => {
          const outline = trayOutline({ sim });
          if (sim.insideOutline(outline.id)) return 0;
          // The tray's back and front rims, against the case's front face.
          const at = sim.position('tray')[2], half = trayBase({ sim })[2] / 2;
          const mouth = sim.bounds('vault').max[2];
          if (at - half > mouth) return 3;
          if (at + half > mouth) return 2;
          // Short of its outline by 5 cm or more, and not in it.
          return at > outline.at[2] + 0.05 ? 1 : -1;
        },
      },
    },
    {
      id: 'empty-tray-turns',
      kind: 'intervention',
      text: 'If you click the ram again and again with the tray empty, which end of the tray runs ahead?',
      // The ends are named by the stand, not by side: in left and right, the pushed side leading would carry the answer
      // over from where the ram presses, so one guess of that side would answer both blind.
      options: ['Neither: it stays square', 'The end nearer the ingots\' stand', 'The end further from the stand'],
      answer: [1, 2, 2],
      witness: 'Fourteen clicks of the ram (three actions): the empty tray drags at its middle, so the push turns it, the end on the ram\'s side running ahead, 3 degrees at once and 4 where it sticks, its ends 6 to 8 cm apart front to back against the square outline: the right end, nearer the ingots\' stand, in v0, where the ram presses right of the middle, the left, further from the stand, in v1 and v2.',
      check: {
        witness: [{ click: 'ram', times: 14 }],
        read: ({ sim, motion }) => {
          const ahead = endAhead({ sim, motion });
          if (ahead === null) return -1;
          if (ahead === 'square') return 0;
          return ahead === standSide({ sim }) ? 1 : 2;
        },
      },
    },
    {
      id: 'thick-ingot-turns',
      kind: 'intervention',
      // The socket is named by the stand, not by a side, so the premise says nothing of where the ram presses.
      text: 'If you set the thicker ingot in the socket nearest the ingots\' stand and click the ram ten times, which end of the tray runs ahead?',
      options: ['Neither: it stays square', 'Its left end', 'Its right end'],
      answer: 1,
      witness: 'The thick ingot taken from its stand and set in the nearest socket, the far right one, then ten clicks of the ram (four actions, the obvious first try with an ingot): the tray drags where the ingot bears, 50 cm right of the middle, and the ram presses left of that in every version, so the tray turns its left end ahead, about 3 degrees, its ends 6 cm apart front to back. In v0, where the empty tray runs its right end ahead, the ingot turns it the other way.',
      check: {
        witness: ({ sim }) => [...setThickIn({ sim, socket: socketNearestStand({ sim }) }), { click: 'ram', times: 10 }],
        read: ({ sim, motion }) => {
          if (sim.seated(socketNearestStand({ sim }).id) !== 'big ingot') return -1;
          const ahead = endAhead({ sim, motion });
          return ahead === null ? -1 : { square: 0, left: 1, right: 2 }[ahead];
        },
      },
    },
  ],
});
