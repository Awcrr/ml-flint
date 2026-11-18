//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stair lamp's quiz: a lamp over a stair, a tall door on the left and a hatch at its top, each door's brass tongue a
// change-over switch (open on a wall contact, the two joined by a white wire; shut on a bracket contact), the contacts
// wired in four colours to a square of brass pads in a box, and a loose brass bar. The crux: either door shut puts the
// lamp out and the second leaves it out, till the bar joins the shut contacts' pads. The versions change each shut
// contact's colour, so it, and what the bar across the front or back pads does as the doors shut, follow the version.

import { add, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

const DOORS = { tall: 'cellar door', hatch: 'hatch' } as const;
type Door = (typeof DOORS)[keyof typeof DOORS];
/** The pads by the room's names: 1 back left, 2 back right, 3 front left, 4 front right, the player facing the wall. */
const PADS = { backLeft: 'pad 1', backRight: 'pad 2', frontLeft: 'pad 3', frontRight: 'pad 4' };

/** The hue (degrees), lightness (0 to 1, the mean of the largest and smallest channel) and spread of a colour like
 * '#dcd6f0'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
};

/** The four colours the pads' wires come in, and which of them a wire's colour is, as a player names it: -1 for any
 * other (white, black). */
const WIRE_COLOURS = ['Red', 'Blue', 'Green', 'Yellow'];
const colourOption = ({ color }: { color: string }): number => {
  const { hue, spread } = hueOf({ color });
  if (spread < 0.25) return -1;
  if (hue < 20 || hue >= 340) return 0;
  if (hue >= 190 && hue < 250) return 1;
  if (hue >= 90 && hue < 160) return 2;
  return hue >= 30 && hue < 70 ? 3 : -1;
};

/** Where the end of a door's brass tongue (its one metal part) is now, in the room. */
function tongueEnd({ sim, door }: { sim: Sim; door: Door }): Vec3 {
  const tongue = sim.desc.bodies.find((body) => body.id === door)!.parts.find((part) => part.metal)!;
  if (tongue.shape.kind !== 'box') throw new Error(`${door}'s tongue is no box`);
  const local: Vec3 = [tongue.at[0], tongue.at[1], tongue.at[2] + tongue.shape.size[2] / 2];
  return add(sim.position(door), rotate(sim.rotation(door), local));
}

/** The contact a door's tongue rests on now: the fixed metal body named for the door that its end lies within 8 cm of,
 * or null where it lies near none. */
function contactUnder({ sim, door }: { sim: Sim; door: Door }): string | null {
  const end = tongueEnd({ sim, door });
  const contacts = sim.desc.bodies.filter((body) => body.fixed && body.id.startsWith(`${door} `) && body.id.endsWith('contact'));
  const near = contacts.filter((contact) => {
    const at = sim.position(contact.id);
    return Math.hypot(at[0] - end[0], at[1] - end[1], at[2] - end[2]) < 0.08;
  });
  return near.length === 1 ? near[0].id : null;
}

/** The wires tied to a body, either end. */
const wiresOn = ({ desc, body }: { desc: RoomDesc; body: string }) =>
  desc.electric.wires.filter((wire) => wire.from.body === body || wire.to.body === body);

/** Which of WIRE_COLOURS leads from the contact a door's tongue rests on after a click shut: the one wire on that
 * contact, which a contact on the wall, with the white wire on it too, is not. */
const shutColourOption = ({ sim, door }: { sim: Sim; door: Door }): number => {
  const contact = contactUnder({ sim, door });
  const wires = contact ? wiresOn({ desc: sim.desc, body: contact }) : [];
  return wires.length === 1 ? colourOption({ color: wires[0].color }) : -1;
};

/** The pad a door's shut contact leads to, by the room's wiring: the contact its tongue rests on shut (found by
 * shutting it on a fresh room), its wire on to a stud in the box's canopy, and the stud's wire down to a pad. */
function shutPad({ desc, door }: { desc: RoomDesc; door: Door }): string {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ click: door, times: 1 }] });
  const contact = contactUnder({ sim, door });
  if (!contact) throw new Error(`${door} rests on no contact shut`);
  const [toStud] = wiresOn({ desc, body: contact });
  const stud = toStud.from.body === contact ? toStud.to.body : toStud.from.body;
  const toPad = wiresOn({ desc, body: stud }).find((wire) => wire !== toStud)!;
  return toPad.from.body === stud ? toPad.to.body : toPad.from.body;
}

/** The bar taken and laid across two pads, on their tops midway between them, turned along the line from one to the
 * other: two actions. */
function barAcross({ sim, first, second }: { sim: Sim; first: string; second: string }): SolutionStep[] {
  const [one, two] = [sim.position(first), sim.position(second)];
  const at: Vec3 = [(one[0] + two[0]) / 2, one[1] + 0.012, (one[2] + two[2]) / 2];
  // A body turned by an angle about y lays its length along (cos, 0, -sin) of it.
  const turn = (Math.atan2(-(two[2] - one[2]), two[0] - one[0]) * 180) / Math.PI;
  return [{ take: 'brass bar' }, { put: 'brass bar', at, rot: [0, turn, 0] }];
}

/** Whether the lamp is lit (glowing over half, as the goal counts it), out (under a tenth), or neither. */
const lampState = ({ sim }: { sim: Sim }): 'lit' | 'out' | null => {
  const glow = sim.glow('stair lamp');
  return glow >= 0.5 ? 'lit' : glow < 0.1 ? 'out' : null;
};

// What the lamp does as the tall door and then the hatch are shut, as a play's frames show it after each click.
const SEQUENCE = [
  'The tall door puts it out, and the hatch leaves it out',
  'The tall door puts it out, and the hatch lights it again',
  'The tall door leaves it lit, and the hatch puts it out',
  'The tall door leaves it lit, and so does the hatch',
];
/** The tall door clicked shut, then the hatch: two actions. */
const shutInTurn = (): SolutionStep[] => [{ click: DOORS.tall, times: 1 }, { click: DOORS.hatch, times: 1 }];
/**
 * Which of SEQUENCE's options the moves of a setup and then the two doors shut in turn gave, as the frames after each
 * click show it: played again on a fresh room one move at a time and the lamp read after each, since a witness played
 * through to rest leaves its read only the end. The lamp must be lit before the first door, as the options have it, and
 * end as the witness left it.
 */
function sequenceOption({ sim, setup }: { sim: Sim; setup: SolutionStep[] }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: setup });
  const before = lampState({ sim: fresh });
  const [afterTall, afterHatch] = shutInTurn().map((step) => { play({ sim: fresh, steps: [step] }); return lampState({ sim: fresh }); });
  if (before !== 'lit' || !afterTall || !afterHatch || lampState({ sim }) !== afterHatch) return -1;
  return afterTall === 'out' ? (afterHatch === 'out' ? 0 : 1) : (afterHatch === 'out' ? 2 : 3);
}
/** A sequence question's check: its setup, then the two doors shut in turn, read by sequenceOption. */
const sequenceCheck = ({ setup }: { setup: ({ sim }: { sim: Sim }) => SolutionStep[] }) => ({
  witness: ({ sim }: { sim: Sim }) => [...setup({ sim }), ...shutInTurn()],
  read: ({ sim }: { sim: Sim }) => sequenceOption({ sim, setup: setup({ sim }) }),
});

export default defineQuiz({
  room: 'stair-lamp',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two door states by two lamp states, so that neither "both doors" (the bar questions shut both) nor "lit" picks
      // one out alone, and "either door alone" fits a lamp worked from either end of the stair as well as "both doors"
      // does. The first options, one door alone twice and "lit" three times, made the right one their centroid.
      options: [
        'Shut both doors, with the lamp lit',
        'Shut both doors, with the lamp out',
        'Shut either door alone, with the lamp lit',
        'Shut either door alone, with the lamp out',
      ],
      answer: 0,
      witness: 'The solve: the bar across the two pads the doors\' shut contacts are wired to, then both doors shut; the lamp goes out with the first and lights again with the second, its ring turns solid, and both doors meet their outlines, which stand shut in the doorways from the first view. The goal is "Shut the cellar door and the hatch, with the stair lamp lit."',
      check: {
        // The room's own solution, worked out from its wiring: the bar across the pads the shut contacts lead to.
        witness: ({ sim }) => [
          ...barAcross({ sim, first: shutPad({ desc: sim.desc, door: DOORS.tall }), second: shutPad({ desc: sim.desc, door: DOORS.hatch }) }),
          ...shutInTurn(),
        ],
        read: ({ sim }) => {
          const shut = [DOORS.tall, DOORS.hatch].every((door) => contactUnder({ sim, door })?.endsWith('bracket contact'));
          return shut && lampState({ sim }) === 'lit' && goalHolds({ sim }) ? 0 : -1;
        },
      },
    },
    {
      id: 'wall-colour',
      kind: 'perception',
      text: 'What colour are the walls of the room?',
      options: ['Pale purple', 'Pale green', 'Pale yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: a greyish lavender inner wall across the back (#b8b2ce) between paler lavender side walls (the twilight palette\'s #dcd6f0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const inner = sim.desc.bodies.find((body) => body.id === 'inner wall')!.parts[0].color as string;
          const options = [inner, paletteById(sim.desc.palette).wall].map((color) => {
            const { hue, lightness } = hueOf({ color });
            if (lightness > 0.97) return 3;
            if (lightness < 0.6) return -1;
            if (hue >= 225 && hue <= 320) return 0;
            if (hue >= 90 && hue <= 160) return 1;
            return hue >= 40 && hue <= 70 ? 2 : -1;
          });
          return options.every((option) => option === options[0]) ? options[0] : -1;
        },
      },
    },
    {
      id: 'tall-door-shut-wire',
      kind: 'wiring',
      text: 'Once the tall door on the left is shut, what colour is the wire leading from the contact its brass tongue rests on?',
      options: WIRE_COLOURS,
      answer: [1, 1, 0, 0],
      witness: 'Click the tall door shut (one action): the brass tongue over its hinge swings out from the wall onto the contact on the bracket beside it, from which a blue wire runs down to the box in v0 and v1, a red one in v2 and v3 (the red and blue wires both come from this door, the other from the contact on the wall the tongue left).',
      check: { witness: [{ click: DOORS.tall, times: 1 }], read: ({ sim }) => shutColourOption({ sim, door: DOORS.tall }) },
    },
    {
      id: 'hatch-shut-wire',
      kind: 'wiring',
      text: 'Once the hatch at the top of the stair is shut, what colour is the wire leading from the contact its brass tongue rests on?',
      options: WIRE_COLOURS,
      answer: [3, 2, 3, 2],
      witness: 'Click the hatch shut (one action): the brass tongue over its hinge swings out from the wall onto the contact on the bracket beside it, from which a yellow wire runs down to the box in v0 and v2, a green one in v1 and v3.',
      check: { witness: [{ click: DOORS.hatch, times: 1 }], read: ({ sim }) => shutColourOption({ sim, door: DOORS.hatch }) },
    },
    // No question asks the trap alone (both doors shut, no bar): its answer, that the doors alone leave the lamp out, is
    // what a puzzle's genre says of the obvious first try and what the bar questions' words imply. The bar questions
    // show the same, out with the tall door and still out with the hatch, where the bar does not help that order: the
    // front pads in v2 and v3, the back in v0 and v1.
    {
      id: 'bar-front-then-shut',
      kind: 'intervention',
      text: 'If you lay the brass bar across the two front pads in the box, then shut the tall door, then the hatch, what does the lamp do?',
      options: SEQUENCE,
      answer: [1, 2, 0, 0],
      witness: 'Take the bar, lay it along the wall across the front two pads (yellow and blue), shut the tall door, then the hatch (four actions; v0\'s solution). In v0 those are the two shut contacts\' pads: out with the tall door, lit again with the hatch. In v1 they join the tall door\'s shut contact to the hatch\'s open one: lit with the tall door, out with the hatch. In v2 they join the hatch\'s shut contact to the tall door\'s open one, in v3 the two open contacts the white wire already joins: out with the tall door, and still out with the hatch, as with no bar at all (the trap).',
      check: sequenceCheck({ setup: ({ sim }) => barAcross({ sim, first: PADS.frontLeft, second: PADS.frontRight }) }),
    },
    {
      id: 'bar-back-then-shut',
      kind: 'hidden',
      text: 'If you lay the brass bar across the two back pads in the box, then shut the tall door, then the hatch, what does the lamp do?',
      options: SEQUENCE,
      answer: [0, 0, 2, 1],
      witness: 'Take the bar, lay it along the wall across the back two pads (red and green), shut the tall door, then the hatch (four actions; v3\'s solution). In v0 those are the two open contacts\' pads, which the white wire already joins: out with the tall door, and still out with the hatch, as with no bar at all (the trap). In v1 they join the tall door\'s open contact to the hatch\'s shut one: out, and still out. In v2 they join the tall door\'s shut contact to the hatch\'s open one: lit with the tall door, out with the hatch. In v3 they are the two shut contacts\' pads: out with the tall door, lit again with the hatch.',
      check: sequenceCheck({ setup: ({ sim }) => barAcross({ sim, first: PADS.backLeft, second: PADS.backRight }) }),
    },
  ],
});
