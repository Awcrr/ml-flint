//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Machine bed and ram's quiz: a heavy machine bed on a greased plate, a ram on its right that pushes only what lies in
// its slot, a split stop of two brown blocks on its left, and four wedges on a bench. The crux is that a wedge lifts only
// what cannot slide away from it: one in the ram's slot just shoves the bed along the plate, and the bed rises level only
// with a second wedge in the gap against the stop, the one that fills it end to end. The versions move the stop and
// widen or narrow its split, so which wedge fills the gap, and what the bench's right-hand one does there, follow them.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** The wedges on the bench, by id, as the room builds them, left to right in the first view. */
const WEDGES = ['short wedge', 'wedge 1', 'wedge 2', 'long wedge'];
/** One of the two middle-sized wedges. */
const MIDDLE = 'wedge 1';
/** The shortest wedge, at the bench's left end. */
const SHORTEST = 'short wedge';

/** Where a seat holds a piece, by its id ('slot', the ram's; 'gap', against the stop). */
const seatAt = ({ sim, seat }: { sim: Sim; seat: string }): Vec3 => sim.desc.seats.find((candidate) => candidate.id === seat)!.at;

/** A wedge taken from the bench and set in the ram's slot, as it lay (thick end to the right): two actions. */
const inSlot = ({ sim, wedge }: { sim: Sim; wedge: string }): SolutionStep[] => [{ take: wedge }, { put: wedge, at: seatAt({ sim, seat: 'slot' }) }];
/** A wedge taken from the bench and set in the gap against the stop, turned end for end so its thin end goes under the
 * bed (the room's solution sets it so; set as it lay, the room refuses it, "It goes in there turned another way"): two
 * actions. */
const inGap = ({ sim, wedge }: { sim: Sim; wedge: string }): SolutionStep[] => [{ take: wedge }, { put: wedge, at: seatAt({ sim, seat: 'gap' }), rot: [0, 0, 0] }];

/** The plate's top, above which the stop's two blocks stand. */
const PLATE_TOP = 0.8;
/** The face of the brown blocks toward the bed, along the machine (x): the plate's parts that stand above its top. */
function stopFace({ sim }: { sim: Sim }): number {
  const plate = sim.desc.bodies.find((body) => body.id === 'plate')!;
  const blocks = plate.parts.filter((piece) => piece.at[1] > PLATE_TOP && piece.shape.kind === 'box');
  return Math.max(...blocks.map((piece) => plate.at[0] + piece.at[0] + (piece.shape as { size: Vec3 }).size[0] / 2));
}

/** How far a wedge's thick end (its left end, set in the gap) stands short of the blocks' face: positive with daylight
 * between, about nothing butting against them, negative run on past their face between the two. */
const shortOfStop = ({ sim, wedge }: { sim: Sim; wedge: string }): number => sim.bounds(wedge).min[0] - stopFace({ sim });

/** How far an offset along the floor (x, z) points to the right as the player first faces the room, in metres (negative
 * to the left): the player stands at the spawn looking toward its `look`, and right of that is its cross with up. */
function rightward({ sim, offset }: { sim: Sim; offset: [number, number] }): number {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn;
  const [facingX, facingZ] = [look[0] - eyeX, look[2] - eyeZ];
  return (offset[0] * -facingZ + offset[1] * facingX) / Math.hypot(facingX, facingZ);
}

/** The wedges on the bench, left to right as the player first faces them, by where the room sets them down. */
function benchOrder({ sim }: { sim: Sim }): string[] {
  const across = (wedge: string): number => {
    const at = sim.desc.bodies.find((body) => body.id === wedge)!.at;
    return rightward({ sim, offset: [at[0], at[2]] });
  };
  return [...WEDGES].sort((first, second) => across(first) - across(second));
}

/** The wedge at the bench's right end in the first view. */
const rightEnd = ({ sim }: { sim: Sim }): string => benchOrder({ sim }).at(-1)!;

/** The wedge that fills the gap against the stop, butting against both blocks once set there, as found by setting each
 * in turn on a fresh room, left to right along the bench, so the first of the two alike; null if none does. */
function fillingWedge({ sim }: { sim: Sim }): string | null {
  for (const wedge of benchOrder({ sim })) {
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps: inGap({ sim: trial, wedge }) });
    if (Math.abs(shortOfStop({ sim: trial, wedge })) < 0.02) return wedge;
  }
  return null;
}

/** How far the bed has turned so that its end by the ram rises, in degrees (negative where that end goes down): the bed
 * turns about the room's z axis, and the ram stands on the side of it where `ramSide` says. */
function ramEndUp({ sim, ramSide }: { sim: Sim; ramSide: number }): number {
  return turned({ sim, body: 'machine bed', axis: [0, 0, 1] }) * ramSide;
}

/** The hue (degrees) and saturation (0 to 1, the spread of the channels over the largest) of a colour like '#e9b84a'. */
function hueOf({ colour }: { colour: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

export default defineQuiz({
  room: 'wedge-against-the-stop',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All three raise the bed level, so that knowing wedges lift level picks none of them out: they differ in where the
      // outline stands, which the first view shows plainly. Its side is told as left or right as the first view shows
      // it, not as toward the ram or the brown blocks: that the ram drives the bed away from it, toward the blocks, then
      // picks neither side, since no question's words say on which side of the bed the ram stands. (A fourth, "up onto
      // the brown blocks", is not plainly wrong there: in v2 the near block meets the outline's lower corner in the
      // picture, and the far one shows through it.)
      options: [
        'Raise the bed level into the outline, up and over to the left',
        'Raise the bed level into the outline, up and over to the right',
        'Raise the bed level into the outline, straight up from where it sits',
      ],
      answer: 0,
      witness: 'The first view: the bed\'s outline floats level 4 cm above the bed and 13.5 cm along from it to the left, toward the brown blocks (the red ram is on the bed\'s right); the solve lifts the bed into it on two wedges. The goal is "Raise the machine bed level into its outline, 4 cm up."',
      // The outline as the room places it, against the bed as first found: raised and level, then straight above it, or
      // over to the left or the right as the player first faces the room.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'machine bed')!;
          const bedAt = sim.position('machine bed');
          const rise = outline.at[1] - bedAt[1];
          const shift = rightward({ sim, offset: [outline.at[0] - bedAt[0], outline.at[2] - bedAt[2]] });
          if (Math.abs(outline.rot[2]) > 2 || rise < 0.02) return -1;
          if (Math.abs(shift) < 0.03) return 2;
          if (Math.abs(shift) < 0.06) return -1;
          return shift < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'wedge-colour',
      kind: 'perception',
      text: 'What colour are the wedges lying on the bench?',
      options: ['Yellow', 'Grey', 'Blue', 'Red'],
      answer: 0,
      witness: 'The first view, in every version: four golden-yellow wedges on the bench behind the machine table (the orchard palette\'s third accent, #e9b84a), beside the red ram and the dark grey bed.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = colourIn({ palette: paletteById(sim.desc.palette), colour: sim.desc.bodies.find((body) => body.id === MIDDLE)!.parts[0].color! });
          const { hue, saturation } = hueOf({ colour });
          if (saturation < 0.15) return 1;
          // A golden yellow (#e9b84a, hue 41) shows yellow in the first view, beside the ram's brick red (hue 6).
          if (hue >= 30 && hue <= 70) return 0;
          if (hue >= 190 && hue <= 250) return 2;
          return hue <= 15 || hue >= 345 ? 3 : -1;
        },
      },
    },
    {
      id: 'bare-ram',
      kind: 'wiring',
      text: 'If you click the ram all the way in, what does its head do?',
      // Two ways for the bare ram to fall short, both of which leave a wedge to do the work (that the ram has a place
      // for one picks neither), and two ways for it to work the bed.
      options: [
        'It stops short of the bed, never touching it',
        'It just reaches the bed as it stops, shifting nothing',
        'It shoves the bed a way along the plate',
        'It tips the bed up at the end it meets',
      ],
      answer: 0,
      witness: 'Click the ram in nine stops (two actions, a Shift-click and four, the obvious first try): its bare head runs 27 cm along its slot and stops 4.9 cm short of the bed\'s end, never touching it, and the bed does not move. The ram works the bed only through a wedge in its slot.',
      check: {
        witness: [{ click: 'ram', times: 9 }],
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'machine bed' })) return Math.abs(turned({ sim, body: 'machine bed', axis: [0, 0, 1] })) >= SEEN.degrees ? 3 : 2;
          const clearance = sim.bounds('ram').min[0] - sim.bounds('machine bed').max[0];
          if (clearance >= SEEN.metres) return 0;
          return clearance < 0.01 ? 1 : -1;
        },
      },
    },
    {
      id: 'wedge-in-slot',
      kind: 'intervention',
      text: 'If you set the shortest wedge between the ram and the bed and click the ram all the way in, what does the bed do?',
      // Two by two, slides or stays, flat or its end by the ram up: that the bed is free to slide points to two options,
      // and that a wedge lifts what it is driven under to two others.
      options: [
        'It slides along the plate, both ends staying down',
        'It slides along the plate, its end by the ram rising',
        'It stays put, its end by the ram lifted by the wedge',
        'It stays put, both ends down, the wedge jammed',
      ],
      answer: 0,
      witness: 'The shortest wedge from the bench\'s left end into the ram\'s slot as it lies, then the ram clicked in nine stops (four actions, the obvious first try with a wedge): the head runs 10 cm to the wedge and drives it 17 cm in under the bed\'s chamfer, and the bed slides 15 cm along the greased plate toward the brown blocks, flat (under a tenth of a degree), without rising; in v2 it ends 4 cm short of them. Nothing holds the bed, so the wedge cannot lift it.',
      check: {
        witness: ({ sim }) => [...inSlot({ sim, wedge: SHORTEST }), { click: 'ram', times: 9 }],
        read: ({ sim }) => {
          const start = atStart({ sim: new Sim(sim.desc) });
          const ramSide = Math.sign(start.position('ram')[0] - start.position('machine bed')[0]);
          const slid = Math.abs(sim.position('machine bed')[0] - start.position('machine bed')[0]);
          const rise = sim.position('machine bed')[1] - start.position('machine bed')[1];
          const lift = ramEndUp({ sim, ramSide });
          const flat = Math.abs(lift) < 2 && rise < 0.01;
          if (slid >= SEEN.metres) return flat ? 0 : lift >= 3 ? 1 : -1;
          if (slid < 0.01) return flat ? 3 : lift >= 3 ? 2 : -1;
          return -1;
        },
      },
    },
    {
      id: 'right-end-wedge-in-gap',
      kind: 'intervention',
      text: 'If you set the wedge at the bench\'s right end in the gap by the brown blocks, thin end toward the bed, where does its thick end lie?',
      // Four places for the thick end, one form; set thin end toward the bed the gap takes it in every version, so a
      // refusal is no option. The wedge is named by its place on the bench, not its size: named by size, a middle-sized
      // one reads as the one meant for the gap and so as fitting it, a short one as falling short, a long one as
      // running on, and each is right in v0.
      options: [
        'Up against the faces of both brown blocks',
        'Short of the brown blocks, a gap before them',
        'Past the blocks\' faces, in between the two',
        'Against one brown block, past the other',
      ],
      answer: [2, 0, 2],
      witness: 'The wedge at the bench\'s right end (the longest, 50 cm long and 20 wide) taken from the bench and set in the gap, turned end for end so its thin end goes under the bed (two actions; set as it lay, the room refuses it, "It goes in there turned another way"). The gap is 40 cm in v0, where the blocks stand 25 cm apart, so it runs on 10 cm between them; 50 cm in v1, so it butts against both blocks; 30 cm in v2, where they stand 35 cm apart, so it runs on 20 cm between them. The gap\'s seat sets it square on the machine\'s centre line, so it meets both blocks or neither.',
      check: {
        witness: ({ sim }) => inGap({ sim, wedge: rightEnd({ sim }) }),
        read: ({ sim }) => {
          const wedge = rightEnd({ sim });
          if (sim.seated('gap') !== wedge) return -1;
          // The seat sets it square on the centre line, between the two blocks, so it never meets one and not the other.
          if (Math.abs(sim.position(wedge)[2] - sim.position('machine bed')[2]) > 0.01) return -1;
          const short = shortOfStop({ sim, wedge });
          if (short >= 0.03) return 1;
          if (short <= -0.03) return 2;
          return Math.abs(short) < 0.01 ? 0 : -1;
        },
      },
    },
    {
      id: 'fills-the-gap',
      kind: 'hidden',
      text: 'Which wedge from the bench exactly fills the gap between the bed and the brown blocks?',
      // The wedges named by their places on the bench, not their sizes: "a middle-sized wedge" tells that two are of a
      // size, and a matched pair, one under each end, reads as the way to lift the bed level. The bench's two middle
      // wedges are alike, so only the one second from its left is an option.
      options: ['The one at the bench\'s left end', 'The second from the bench\'s left', 'The one at the bench\'s right end', 'None of them'],
      answer: [1, 2, 0],
      witness: 'Set wedges in the gap, turned end for end (two actions each; the solution\'s first two steps set the one that fills it): a longer one runs on between the blocks, a shorter one stops short of them, and the one that fills it butts against both: in v0 (a 40 cm gap) either middle one, the second or third from the bench\'s left; in v1 (50) the longest, at its right end; in v2 (30) the shortest, at its left end. The thin end tucks under the bed, so by eye the gap looks shorter than it is.',
      check: {
        // The wedge that fills it, found by trying each on a fresh room: its two actions are the move that shows it.
        witness: ({ sim }) => inGap({ sim, wedge: fillingWedge({ sim }) ?? MIDDLE }),
        read: ({ sim }) => {
          const wedge = sim.seated('gap');
          if (!wedge || Math.abs(shortOfStop({ sim, wedge })) >= 0.01) return 3;
          // Where it lay on the bench, left to right in the first view; the third from the left is no option.
          const place = benchOrder({ sim }).indexOf(wedge);
          if (place === 0) return 0;
          if (place === 1) return 1;
          return place === WEDGES.length - 1 ? 2 : -1;
        },
      },
    },
  ],
});
