//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter and mirror's quiz: a lamp shines along a table through a glass splitter plate to a mirror plate, each on a
// yellow geared turntable, each plate's reflection able to light one of two targets behind the table. The crank turns
// the left turntable and a green idler gear the right one with it, the same way, so cranking never changes the angle
// between the plates; lifting the idler lets the crank turn the left plate alone. The versions change how each plate
// faces at the start, so which target two clicks of the crank light, either way, follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { length, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import room from '../../src/rooms/phase-the-pair.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, turned, type Motion } from '../quiz.ts';

/** The turntables turn about the room's vertical: a positive turn is anticlockwise as seen from above. */
const VERTICAL: [number, number, number] = [0, 1, 0];

/** A CSS colour's hue (degrees), saturation (the spread of its channels, 0 to 1) and lightness (its brightest channel). */
function hueOf({ color }: { color: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness: most };
}

/** How far a turntable has turned since the room was first found, in degrees, anticlockwise from above positive. */
function turnSinceStart({ sim, body }: { sim: Sim; body: string }): number {
  const startYaw = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body, axis: VERTICAL });
  const nowYaw = turned({ sim, body, axis: VERTICAL });
  return ((nowYaw - startYaw + 540) % 360) - 180;
}

// What a click of the crank turns: the splitter's turntable (the left plate) and the mirror's (the right one). "Neither"
// is there so that a handle read as a clutch does not narrow lifted-crank-turns to the two one-plate options: a clutch
// may as well cut the crank from both.
const PLATES = ['Only the left plate', 'Only the right plate', 'Both plates, the same way', 'Both plates, opposite ways', 'Neither plate'];
/** Which of PLATES's options a witness left: each plate turned or not by SEEN, and, where both did, which ways. */
function platesOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const leftTurned = motion.get('splitter')!.degrees >= SEEN.degrees, rightTurned = motion.get('mirror')!.degrees >= SEEN.degrees;
  if (leftTurned && rightTurned) {
    const sameWay = Math.sign(turnSinceStart({ sim, body: 'splitter' })) === Math.sign(turnSinceStart({ sim, body: 'mirror' }));
    return sameWay ? 2 : 3;
  }
  if (leftTurned) return 0;
  return rightTurned ? 1 : 4;
}

// Which of the two targets on the wall behind the table is lit.
const TARGETS = ['The left target', 'The right target', 'Both targets', 'Neither target'];
function targetsOption({ sim }: { sim: Sim }): number {
  const leftLit = sim.lit('left target'), rightLit = sim.lit('right target');
  if (leftLit && rightLit) return 2;
  if (leftLit) return 0;
  return rightLit ? 1 : 3;
}

/** Which plate sends the beam that ends on a target: the one at that beam's last bend, told by which side of the
 * table's middle (x 0) the bend is, or null where no beam ends within 20 cm of the target. */
function plateLighting({ sim, target }: { sim: Sim; target: string }): 'left' | 'right' | null {
  const targetAt = sim.position(target);
  for (const beamPath of sim.beams) {
    const end = beamPath[beamPath.length - 1], lastBend = beamPath[beamPath.length - 2];
    if (lastBend && length(sub(end, targetAt)) < 0.2) return lastBend[0] < 0 ? 'left' : 'right';
  }
  return null;
}

/**
 * Which target two clicks of the crank light, turning the plates the way asked as seen from above (anticlockwise is the
 * handle's own way, +1): -1 unless the left plate went round that way by about two stops (30 degrees), so a click that
 * went the other way fails the check rather than answering the other question.
 */
function twoClicksOption({ sim, anticlockwise }: { sim: Sim; anticlockwise: boolean }): number {
  const turn = turnSinceStart({ sim, body: 'splitter' }) * (anticlockwise ? 1 : -1);
  return turn > 20 && turn < 40 ? targetsOption({ sim }) : -1;
}

export default defineQuiz({
  room: 'phase-the-pair',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lights both targets at once, so that two targets read as "light both at once" (a light puzzle's
      // habit) picks out none: they differ only in which plate lights which target, as a solve or a few clicks of the
      // crank show. Against options that each add a condition, one alone saying "at the same time" would read as the
      // plain goal and the others as distractors.
      options: [
        'Light both targets at once, each from the plate on its side',
        'Light both targets at once, each from the plate on the other side',
        'Light both targets at once, both from the left plate',
        'Light both targets at once, both from the right plate',
      ],
      answer: 0,
      witness: 'The solve (four actions): lift the idler, crank the left plate alone round to the angle the version needs, lower the idler and crank the pair until both reflections land on their targets at once, the left plate\'s on the left target and the right plate\'s on the right. The goal is "Light both targets at the same time"; cranking the pair, the trap, lights them one after the other, each from the plate on its side too, and solves nothing.',
      check: {
        // The room's own solution in this version, the read then finding both targets lit together (the goal holds),
        // and which plate's beam ends on each; or nothing it can tell.
        witness: ({ sim }) => solutionOf(room, sim.desc.variant),
        read: ({ sim }) => {
          if (targetsOption({ sim }) !== 2 || !goalHolds({ sim })) return -1;
          const leftFrom = plateLighting({ sim, target: 'left target' });
          const rightFrom = plateLighting({ sim, target: 'right target' });
          if (!leftFrom || !rightFrom) return -1;
          if (leftFrom === rightFrom) return leftFrom === 'left' ? 2 : 3;
          return leftFrom === 'left' ? 0 : 1;
        },
      },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      // The lamp's colour, not its place: the other questions' plates suggest a beam run along the table from one
      // end, and the left end is where such a beam is taken to start. No question's words name a colour but
      // the yellow gears', which is not an option.
      text: 'What colour is the lamp?',
      options: ['Blue', 'Red', 'White', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a blue lamp (palette accent #3f8fc4) on a grey post at the table\'s left end, its red beam running right along the back of the table.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lampBody = sim.desc.bodies.find((body) => body.id === sim.desc.emitters[0].body);
          const colour = lampBody?.parts[0]?.color;
          if (colour === undefined) return -1;
          const { hue, saturation, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (saturation < 0.15) return lightness > 0.8 ? 2 : -1;
          if (hue >= 190 && hue < 250) return 0;
          if (hue >= 340 || hue < 15) return 1;
          return hue >= 90 && hue < 170 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-turns',
      kind: 'wiring',
      // The crank's place goes unsaid (the first view shows it on top of the left plate): said, it would tell a reader
      // of lifted-crank-turns that a clutch at the middle leaves the crank its own plate, the left. The yellow gears
      // are said, as the first view shows them: unsaid, the plates read as a linked pair turned the same way, as by a
      // belt; two gears side by side may as well mesh and turn opposite ways, and only the view shows the green gear
      // between them.
      text: 'The plates stand on yellow gears. What does one click of the crank turn?',
      options: PLATES,
      answer: 2,
      witness: 'One click of the crank on top of the left plate (one action), either way: the left turntable steps 15 degrees, and the green idler gear meshed between the two yellow gears steps the right one 15 degrees the same way.',
      check: { witness: [{ click: 'crank', times: 1 }], read: platesOption },
    },
    {
      id: 'lifted-crank-turns',
      kind: 'hidden',
      text: 'If you move the T-handle, what does one click of the crank then turn?',
      options: PLATES,
      answer: 0,
      // "Move", not "lift": that it lifts something out of the way would say what the crank then turns. Its place goes
      // unsaid too: "at the middle of the table" would say it is a clutch between the plates, cutting off the far one
      // and leaving the crank its own; unplaced, it may as well cut the crank from both ("Neither plate").
      // The first view shows one T-handle, its dark bar on the green gear at the table's middle.
      witness: 'Move the T-handle on the idler\'s collar, which goes only up from the start (one action: from where the player stands a right click pulls it up, a left click pushes it against its bottom stop and is refused), then one click of the crank (one action): the green idler gear rides 12 cm up its axle, clear of the yellow gears, so the left turntable steps 15 degrees and the right one, on its stiff pivot with no drive of its own, stays where it is.',
      check: { witness: [{ click: 'idler', times: 1 }, { click: 'crank', times: 1 }], read: platesOption },
    },
    {
      id: 'anticlockwise-two',
      kind: 'intervention',
      text: 'If you turn the crank two clicks anticlockwise, as seen from above, which target lights?',
      options: TARGETS,
      answer: [0, 3, 1],
      witness: 'Two clicks of the crank turning the pair anticlockwise from above (the handle\'s own way, as the header counts left clicks; one action as counted): in v0 the left plate\'s reflection lands on the left target (it lights at +2 stops); in v1 neither lights (the left target at 6 stops either way, the right at +4); in v2 the right plate\'s lands on the right target (at +2).',
      check: { witness: [{ click: 'crank', times: 2 }], read: ({ sim }) => twoClicksOption({ sim, anticlockwise: true }) },
    },
    {
      id: 'clockwise-two',
      kind: 'intervention',
      text: 'If you turn the crank two clicks clockwise, as seen from above, which target lights?',
      options: TARGETS,
      answer: [1, 3, 0],
      witness: 'Two clicks of the crank turning the pair clockwise from above (one action as counted): in v0 the right plate\'s reflection lands on the right target (it lights at -2 stops); in v1 neither lights (the left target at 6 stops either way, the right at -8); in v2 the left plate\'s lands on the left target (at -2).',
      check: { witness: [{ click: 'crank', times: -2 }], read: ({ sim }) => twoClicksOption({ sim, anticlockwise: false }) },
    },
  ],
});
