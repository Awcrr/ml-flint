//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pin-tumbler lock's quiz: a cut-away lock in front of a purple-doored cupboard, its three teal key pins under pale
// drivers, a blue tray of three sockets under them raised by a bar handle, a crank on its right end that draws the
// cupboard's bolt, and four blocks on a bench. The crux is that each pin's top must come to the red line, the plug's
// surface, so each socket wants a block as tall as its pin is short. The versions change the pins' order, so where a
// given block in a given socket leaves its pin's top, and which block a socket wants, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, visiblyMoved } from '../quiz.ts';

const KEY_PINS = ['left key pin', 'middle key pin', 'right key pin'];
type Socket = 'left socket' | 'middle socket' | 'right socket';

/** The blocks on the bench, shortest first, by their height as the room builds them. */
const blocksByHeight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies
    .filter((body) => body.carry)
    .map((body) => ({ name: body.id, height: sim.bounds(body.id).max[1] - sim.bounds(body.id).min[1] }))
    .sort((first, second) => first.height - second.height)
    .map(({ name }) => name);

/** A block taken from the bench and set in a socket of the lowered tray, then the tray's handle clicked once: three
 * actions. */
const setAndRaise = ({ sim, block, socket }: { sim: Sim; block: string; socket: Socket }): SolutionStep[] => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === socket);
  if (!seat) throw new Error(`no seat ${socket}`);
  return [{ take: block }, { put: block, at: seat.at }, { click: 'key', times: 1 }];
};

/** The shear line: the plug's top, as the room first stands (the red line is drawn level with it). */
const shearLine = ({ sim }: { sim: Sim }): number => atStart({ sim: new Sim(sim.desc) }).bounds('plug').max[1];

const WHERE_TOP = ['It stops below the red line', 'It comes level with the red line', 'It goes up past the red line'];
/**
 * Which of WHERE_TOP's options a pin's top shows: where it stands against the shear line, binned with margins (the
 * right block leaves it 5 mm over the line, a block 4 cm short or tall 3.4 cm under or 4.5 cm over); -1 where the
 * block is not seated in its socket. A pin that did not rise stays below the line, as every pin stands at the start.
 */
const whereTopOption = ({ sim, pin, block, socket }: { sim: Sim; pin: string; block: string; socket: Socket }): number => {
  if (sim.seated(socket) !== block) return -1;
  return bin({ value: sim.bounds(pin).max[1] - shearLine({ sim }), edges: [-0.01, 0.015] });
};

/** How far a pin's top stands over the shear line once a block is set in a socket and the tray raised, on a fresh room. */
const topAfter = ({ sim, block, socket, pin }: { sim: Sim; block: string; socket: Socket; pin: string }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: setAndRaise({ sim: fresh, block, socket }) });
  return fresh.bounds(pin).max[1] - shearLine({ sim: fresh });
};

/** The one block that, set in the socket and raised, brings the pin's top to the line (within 1 cm), or null. */
const blockThatMeets = ({ sim, socket, pin }: { sim: Sim; socket: Socket; pin: string }): string | null => {
  const meeting = blocksByHeight({ sim }).filter((block) => Math.abs(topAfter({ sim, block, socket, pin })) <= 0.01);
  return meeting.length === 1 ? meeting[0] : null;
};

/** The hue (degrees), spread of the channels (0 to 1) and lightness (0 to 1) of a colour like '#a58fb8'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, spread, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread, lightness };
};

const DOOR_COLOURS = ['Purple', 'Brown', 'Green', 'Yellow'];
/** Which of DOOR_COLOURS the cupboard's doors are drawn in: the colour of its broad, thin upright panels, named by hue;
 * -1 where the panels differ or match none. */
const doorColourOption = ({ sim }: { sim: Sim }): number => {
  const cupboard = sim.desc.bodies.find((body) => body.id === 'cupboard');
  if (!cupboard) return -1;
  const palette = paletteById(sim.desc.palette);
  const panels = cupboard.parts.filter((cupboardPart) => cupboardPart.shape.kind === 'box'
    && cupboardPart.shape.size[2] < 0.05 && cupboardPart.shape.size[0] * cupboardPart.shape.size[1] > 0.3 && cupboardPart.color !== undefined);
  const names = new Set(panels.map((panel) => {
    const { hue, spread, lightness } = hueOf({ color: colourIn({ palette, colour: panel.color! }) });
    if (spread < 0.08) return -1;
    if (hue >= 250 && hue < 320) return 0;
    if (hue >= 15 && hue < 45 && lightness < 0.5) return 1;
    if (hue >= 80 && hue < 170) return 2;
    return hue >= 45 && hue < 70 ? 3 : -1;
  }));
  return panels.length >= 2 && names.size === 1 ? [...names][0] : -1;
};

export default defineQuiz({
  room: 'shear-line',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ways the bolt could slide by two ends, every one an unlocking, so that neither "a lock is for unlocking" nor
      // "a locked cupboard is for opening" picks one out ("slide", since "draw" would say toward you): the first view's
      // orange outline of the bolt, in front of it, tells the way, and the solve, the doors still shut, tells the end.
      options: [
        'Slide the bolt toward you, leaving the cupboard shut',
        'Slide the bolt to the left, leaving the cupboard shut',
        'Slide the bolt toward you and swing the cupboard open',
        'Slide the bolt to the left and swing the cupboard open',
      ],
      answer: 0,
      witness: 'The first view shows the bolt\'s orange outline a hand\'s breadth in front of the bolt, toward the player. The solve: the right block in each socket, the tray raised, the crank clicked; the plug turns 80 degrees and its tailpiece draws the bolt 12 cm toward the player, out of the doors\' keeper into its outline, and the room is solved with the doors still shut (they are part of the cupboard and never open). The goal is "Draw the cupboard bolt back into its outline, clear of the door."',
    },
    {
      id: 'door-colour',
      kind: 'perception',
      text: 'What colour are the cupboard\'s doors?',
      // Brown is what a wooden cupboard's doors are thought to be, and is the colour of this one's frame, but not of its
      // doors.
      options: DOOR_COLOURS,
      answer: 0,
      witness: 'The first view, in every version: the cupboard at the left, behind the lock, has a brown wooden frame and two broad purple doors with dark knobs.',
      check: { witness: [], read: doorColourOption },
    },
    {
      id: 'tray-handle',
      kind: 'wiring',
      text: 'What does one click on the blue tray\'s bar handle do, as first found?',
      // Two options fit "the blocks are the key" (the tray rises and lifts nothing; it will not rise without one), and
      // two fit a tray that pushes the pins up by itself, so neither puzzle logic nor a rising tray picks one out.
      options: [
        'The tray rises, and none of the teal pins moves',
        'The tray rises, lifting all three teal pins alike',
        'The tray rises, lifting only the longest teal pin',
        'The tray stays down until a block is set in it',
      ],
      answer: 0,
      witness: 'One click of the tray\'s handle (one action): the tray rises 13 cm up the keyway, nothing holding it, and stops just short of the pins, its sockets empty: the key pins hang 8 mm over an empty socket, so not one of them moves. Only a block in a socket lifts its pin.',
      check: {
        witness: [{ click: 'key', times: 1 }],
        read: ({ sim, motion }) => {
          const before = atStart({ sim: new Sim(sim.desc) }).position('key carriage');
          if (sim.position('key carriage')[1] - before[1] < SEEN.metres) return 3;
          const pinsMoved = KEY_PINS.filter((pin) => visiblyMoved({ motion, body: pin }));
          if (pinsMoved.length === 0) return 0;
          if (pinsMoved.length === KEY_PINS.length) return 1;
          const pinLength = (pin: string) => sim.bounds(pin).max[1] - sim.bounds(pin).min[1];
          const longest = [...KEY_PINS].sort((first, second) => pinLength(second) - pinLength(first))[0];
          return pinsMoved.length === 1 && pinsMoved[0] === longest ? 2 : -1;
        },
      },
    },
    {
      id: 'second-tallest-right',
      kind: 'intervention',
      text: 'If you set the second-tallest block in the tray\'s right socket, then click the tray\'s handle, where does the right teal pin\'s top go?',
      options: WHERE_TOP,
      answer: [0, 1, 2],
      witness: 'Take the second-tallest block (8 cm), set it in the right socket, click the tray\'s handle (three actions; the bench\'s first three blocks set left to right put it there): the right key pin rises 7 cm on it. It is 6 cm long in v0, so its top stops 3.5 cm under the line; 10 cm in v1, so it comes to the line; 14 cm in v2, so it goes 4.5 cm past it, up behind the glass.',
      check: {
        witness: ({ sim }) => setAndRaise({ sim, block: blocksByHeight({ sim })[2], socket: 'right socket' }),
        read: ({ sim }) => whereTopOption({ sim, pin: 'right key pin', block: blocksByHeight({ sim })[2], socket: 'right socket' }),
      },
    },
    {
      id: 'second-tallest-middle',
      kind: 'intervention',
      text: 'If you set the second-tallest block in the tray\'s middle socket, then click the tray\'s handle, where does the middle teal pin\'s top go?',
      options: WHERE_TOP,
      answer: [2, 0, 0],
      witness: 'Take the second-tallest block (8 cm), set it in the middle socket, click the tray\'s handle (three actions; the three tallest blocks set in the bench\'s order, or its reverse, put it there): the middle key pin rises 7 cm on it. It is 14 cm long in v0, so its top goes 4.6 cm past the line, up behind the glass; 6 cm in v1 and v2, so it stops 3.4 cm under the line.',
      check: {
        witness: ({ sim }) => setAndRaise({ sim, block: blocksByHeight({ sim })[2], socket: 'middle socket' }),
        read: ({ sim }) => whereTopOption({ sim, pin: 'middle key pin', block: blocksByHeight({ sim })[2], socket: 'middle socket' }),
      },
    },
    {
      // The middle socket, not the left: Q4 and Q5 try the second-tallest block in the middle and right sockets, which
      // read as if it were the left socket's (as it is in v0 and v2); in the middle it is wrong in every version.
      id: 'middle-socket-block',
      kind: 'hidden',
      text: 'Which block, set in the tray\'s middle socket, brings the middle teal pin\'s top to the red line when you click the tray\'s handle?',
      options: ['The shortest', 'The second-shortest', 'The second-tallest', 'The tallest'],
      answer: [1, 3, 3],
      witness: 'Set the block the middle socket wants in it and click the tray\'s handle (three actions), as a play that solves does: the middle key pin is 14 cm in v0, so the 4 cm block, the second-shortest, brings its top to the line; 6 cm in v1 and v2, so the 12 cm, the tallest. A wrong block tried there shows its miss: in v0 the shortest leaves it 1.4 cm under and a taller one 4.6 cm or more over; in v1 and v2 every other leaves it 3.4 cm or more under.',
      check: {
        // The block that does it, found by trying each on a fresh room; the read then checks it in the room.
        witness: ({ sim }) => setAndRaise({ sim, block: blockThatMeets({ sim, socket: 'middle socket', pin: 'middle key pin' }) ?? blocksByHeight({ sim })[0], socket: 'middle socket' }),
        read: ({ sim }) => {
          const block = sim.seated('middle socket');
          if (!block) return -1;
          if (whereTopOption({ sim, pin: 'middle key pin', block, socket: 'middle socket' }) !== 1) return -1;
          return blocksByHeight({ sim }).indexOf(block);
        },
      },
    },
  ],
});
