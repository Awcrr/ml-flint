//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Linkage and push rod's quiz: a Watt linkage on the wall board (a long arm hanging, a short arm standing, cranked, a
// blue bar pinned to their tips) and a yellow push rod whose plate stands before the bar, joined to it only by a pin
// set through one of the plate's seven holes. The crux is that only the hole a quarter of the way from the long arm's
// tip keeps to the rod's line: pinned elsewhere the crank stalls with the crate short. The versions move the arms along
// the bar and mirror it, so which hole works, what the fourth does, which end of the bar drops and which arm's side the
// bar moves toward follow the version.

import type { SolutionStep } from '../../src/core/types.ts';
import type { Sim } from '../../src/core/sim.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, defineQuiz, goalHolds, turned, visiblyMoved } from '../quiz.ts';

/** The plate's holes, by their number from the left: the seats on the push rod, "hole 1" to "hole 7". */
const plateHoles = ({ sim }: { sim: Sim }) => sim.desc.seats.filter((seat) => seat.body === 'push rod');

/** The pin taken from the bench and set through the plate's hole of that number, tipped to point its shank into the
 * plate as the room's solution sets it: two actions. */
const pinAt = ({ sim, hole }: { sim: Sim; hole: number }): SolutionStep[] => {
  const seat = plateHoles({ sim }).find((candidate) => candidate.id === `hole ${hole}`);
  if (!seat) throw new Error(`no hole ${hole} in the plate`);
  return [{ take: 'pin' }, { put: 'pin', at: seat.at, rot: [0, 0, 0] }];
};

/**
 * The hole the linkage keeps to the rod's line, by its number from the left, read off the linkage as it stands: the
 * point dividing the span between the arms' tips in the inverse ratio of the arms (each arm's length its pivot's
 * height off the bar's line), and the plate's hole nearest it. The read then plays it, so the room says whether it is.
 */
const straightHole = ({ sim }: { sim: Sim }): number => {
  const barHeight = sim.position('coupler')[1];
  const [longX, longY] = sim.position('long arm'), [shortX, shortY] = sim.position('short arm');
  const longLength = Math.abs(longY - barHeight), shortLength = Math.abs(shortY - barHeight);
  const straightX = longX + ((shortX - longX) * shortLength) / (longLength + shortLength);
  const holes = plateHoles({ sim });
  const nearest = holes.reduce((best, seat) => (Math.abs(seat.at[0] - straightX) < Math.abs(best.at[0] - straightX) ? seat : best));
  return Number(nearest.id.replace('hole ', ''));
};

/** The hole the pin stands in, by its number from the left, or null. */
const pinnedHole = ({ sim }: { sim: Sim }): number | null => {
  const seat = plateHoles({ sim }).find((candidate) => sim.seated(candidate.id) === 'pin');
  return seat ? Number(seat.id.replace('hole ', '')) : null;
};

/** The crank's hinge, and whether it stands at the last of its stops (six clicks from its start). */
const crankJoint = ({ sim }: { sim: Sim }): string => sim.handle('short arm').joint;
const crankAtEnd = ({ sim }: { sim: Sim }): boolean => {
  const joint = sim.desc.joints.find((candidate) => candidate.id === crankJoint({ sim }))!;
  return sim.stop(joint.id) === joint.stops!.length - 1;
};

/** The colour an arm is drawn in: its bar's own, or its role's in the room's palette (src/view/scene.ts's colourOf). */
const armColour = ({ sim, arm }: { sim: Sim; arm: string }): string => {
  const body = sim.desc.bodies.find((candidate) => candidate.id === arm)!;
  const bar = body.parts[0], palette = paletteById(sim.desc.palette);
  if (bar.color !== undefined) return colourIn({ palette, colour: bar.color });
  return body.role === 'worked' ? palette.worked : body.role === 'fixed' ? palette.fixed : palette.cargo;
};

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#e0736f'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
};

export default defineQuiz({
  room: 'straight-from-arcs',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Where along the bench the crate is to go, each option one plain end, none a finish added after it: the right
      // one names the place by the bench, not by the dark block that marks it, which reads blind as a target; the block
      // is named only in a distractor, as something to knock off.
      options: [
        'Push the crate along to the middle of the bench',
        'Push the crate along to the far end of the bench',
        'Push the crate along and off the far end of the bench',
        'Push the crate along to knock the dark block off the bench',
      ],
      answer: 0,
      witness: 'The solve: the pin through the hole that keeps to the rod\'s line and six clicks of the crank push the crate 19 cm into the clear outline beside it, whose far end stands at the bench\'s middle by the dark block (the buffer, fixed, a centimetre past it), well short of the bench\'s far end; balloons fall then, the block still standing. The goal is "Push the crate onto its outline with the push rod."',
    },
    {
      id: 'arm-colour',
      kind: 'perception',
      text: 'What colour are the long arm and the short arm on the wall board?',
      options: ['Red', 'Green', 'Grey', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the long arm hanging from high on the board and the short arm standing below the yellow plate are both red (the room\'s worked colour, #e0736f), their counterweights dark.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colours = ['long arm', 'short arm'].map((arm) => armColour({ sim, arm }));
          if (colours[0] !== colours[1]) return -1;
          const { hue, saturation, lightness } = hueOf({ color: colours[0] });
          if (lightness > 0.92) return 3;
          if (saturation < 0.15) return 2;
          if (hue < 20 || hue > 340) return 0;
          return hue >= 90 && hue <= 160 ? 1 : -1;
        },
      },
    },
    {
      id: 'crank-moves',
      kind: 'wiring',
      text: 'If you click the crank five times as first found, which way does the blue bar move?',
      // Only which way, not whether the long arm swings with it: an arm pinned to the bar must, as any linkage shows.
      // The way is told by the arms, not by left and right, which would read blind as the way a push along the bench
      // runs.
      options: [
        'It moves toward the short arm\'s side',
        'It moves toward the long arm\'s side',
        'It only tips, moving neither way',
        'It does not move at all',
      ],
      answer: [0, 0, 1],
      witness: 'One Shift-click of the crank (one action): the short arm turns 25 degrees and the blue bar pinned to its tip shifts 17 cm to the right in every version, tipping 7 to 8 degrees as it goes, the long arm swinging with it. The short arm stands right of the long arm in v0 and v1 (at holes 7 and 5 against 3 and 1), so the bar moves toward its side, and left of it in v2 (at hole 3 against 7), so toward the long arm\'s. The yellow rod, not pinned to the bar, stays put.',
      check: {
        witness: [{ click: 'short arm', times: 5 }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'coupler' })) return 3;
          // The bar stands where it was built until the crank moves it, and the arms' pivots are fixed where they were
          // built, so the built positions say which way the bar went and which side each arm stands on.
          const builtX = ({ body }: { body: string }) => sim.desc.bodies.find((candidate) => candidate.id === body)!.at[0];
          const shift = sim.position('coupler')[0] - builtX({ body: 'coupler' });
          if (Math.abs(shift) < SEEN.metres) return 2;
          const shortArmSide = Math.sign(builtX({ body: 'short arm' }) - builtX({ body: 'long arm' }));
          return Math.sign(shift) === shortArmSide ? 0 : 1;
        },
      },
    },
    {
      id: 'bar-end-drops',
      kind: 'intervention',
      text: 'If you click the crank five times as first found, which end of the blue bar drops?',
      options: ['Its left end', 'Its right end', 'Neither: it stays level'],
      answer: [1, 1, 0],
      witness: 'One Shift-click of the crank (one action): the end over the short arm, whose tip swings down its small arc, drops and the end at the long arm rises, the bar tilting 7 to 8 degrees. The short arm stands right of the long arm in v0 and v1 (at holes 7 and 5), so the right end drops, and left of it in v2 (at hole 3), the linkage mirrored, so the left end drops.',
      check: {
        witness: [{ click: 'short arm', times: 5 }],
        // The bar is built level, so its turn about the room's z axis (toward the player) is its tilt: clockwise as the
        // player faces it, a negative turn, drops its right end.
        read: ({ sim }) => {
          const tilt = turned({ sim, body: 'coupler', axis: [0, 0, 1] });
          if (tilt <= -3) return 1;
          return tilt >= 3 ? 0 : 2;
        },
      },
    },
    {
      id: 'fourth-hole',
      kind: 'intervention',
      text: 'If you set the pin through the fourth hole of the yellow plate from the left, then click the crank six times, what does the crate do?',
      options: [
        'It is pushed all the way, the crank turning to its end',
        'It is pushed a little way, then the crank stops turning',
        'It is not pushed at all, and the crank turns to its end',
        'It is not pushed at all, and the crank will not turn',
      ],
      answer: [0, 1, 1],
      witness: 'The pin taken and set in the fourth hole, the plate\'s middle, then six clicks (four actions). In v0 it is the hole a quarter of the way from the long arm\'s tip (hole 3) to the short arm\'s (hole 7), keeps to the rod\'s line, and carries the crate 19 cm home; in v1 and v2 it is two holes off the straight one (2 and 6), binds, and the crank stalls on its second click with the crate 6 to 7 cm along.',
      check: {
        witness: ({ sim }) => [...pinAt({ sim, hole: 4 }), { click: 'short arm', times: 6 }],
        read: ({ sim, motion }) => {
          if (pinnedHole({ sim }) !== 4) return -1;
          const crateMoved = visiblyMoved({ motion, body: 'crate' }), atEnd = crankAtEnd({ sim });
          if (crateMoved && atEnd && motion.get('crate')!.metres > 0.15) return 0;
          if (crateMoved && !atEnd) return 1;
          if (!crateMoved) return atEnd ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'which-hole',
      kind: 'hidden',
      text: 'Counting from the left, through which hole of the yellow plate does the pin let the crank push the crate furthest?',
      options: ['The second', 'The third', 'The fourth', 'The fifth', 'The sixth'],
      answer: [2, 0, 4],
      witness: 'The pin set through the hole a quarter of the way from the long arm\'s tip to the short arm\'s, then six clicks (four actions): the crate goes 19 cm onto its outline, where every other hole binds and stops it 11 cm along or less. That hole is the fourth in v0 (the arms at holes 3 and 7), the second in v1 (1 and 5), the sixth in v2 (7 and 3, mirrored).',
      check: {
        witness: ({ sim }) => [...pinAt({ sim, hole: straightHole({ sim }) }), { click: 'short arm', times: 6 }],
        // Only the straight hole carries the crate onto its outline (16.7 cm along); a bound pin carries it 14.3 at most.
        read: ({ sim }) => {
          const hole = pinnedHole({ sim });
          if (hole === null || !goalHolds({ sim })) return -1;
          return hole >= 2 && hole <= 6 ? hole - 2 : -1;
        },
      },
    },
    {
      id: 'pin-out',
      kind: 'hidden',
      text: 'If you take the pin back out of the yellow plate after cranking, what does the yellow rod do?',
      options: [
        'It springs back to where it started',
        'It stays where the crank left it',
        'It goes back only as the crank is turned back',
        'It slides on a little, pushing the crate further',
      ],
      answer: 0,
      witness: 'The pin set in the fourth hole, three clicks, and the pin taken again (four actions): the rod, 6 to 10 cm out, springs back to its stop against the guide at once, drawn by its spring, and the crate stays where it was pushed.',
      check: {
        witness: ({ sim }) => [...pinAt({ sim, hole: 4 }), { click: 'short arm', times: 3 }, { take: 'pin' }],
        read: ({ sim, motion }) => {
          if (sim.held() !== 'pin') return -1;
          // The crate stays where the paddle left it, so how far it went is how far out the rod stood when the pin was
          // taken: the rod back home sprang back, level with the crate stayed, past it slid on.
          const rodOut = motion.get('push rod')!.metres, crateMoved = motion.get('crate')!.metres;
          if (crateMoved < SEEN.metres) return -1;
          if (rodOut < 0.01) return 0;
          if (rodOut > crateMoved + 0.01) return 3;
          return Math.abs(rodOut - crateMoved) <= 0.01 ? 1 : -1;
        },
      },
    },
  ],
});
