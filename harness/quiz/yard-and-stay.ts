//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Masts and wall's quiz: a crate on the floor hangs by two pairs of ropes from the arms of two carriages, one riding up
// each mast either side of a low wall, the right pair run through a slot in the wall too narrow for the crate. The crux
// is that the crate hangs wherever its ropes let it fall lowest: hauled first, the right carriage drags it into the
// wall's face, and with the left at the top the right one takes it over only at the very top of its own mast. One
// version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

const LEFT = 'left carriage', RIGHT = 'right carriage';

/** A click on a carriage, so many stops up (down if negative). */
const raise = ({ carriage, stops }: { carriage: string; stops: number }): SolutionStep => ({ click: carriage, times: stops });

/**
 * A fresh room, as first found, after clicks as a player's Shift-click makes them: each one click of so many stops,
 * which goes on to the end of travel where fewer are left, come to rest as a replay lets it. `play` makes a click of
 * five stops five single clicks, each let settle, and refuses the one past the end; a read checks the two agree.
 */
const shiftClicked = ({ sim, clicks }: { sim: Sim; clicks: { carriage: string; stops: number }[] }): Sim => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  for (const { carriage, stops } of clicks) {
    const result = fresh.click(fresh.handle(carriage).id, stops > 0 ? 1 : -1, Math.abs(stops));
    if (!result.ok) throw new Error(`${carriage} refused: ${result.reason}`);
    fresh.settle(10);
  }
  fresh.run(1.5);
  return fresh;
};

/** The wall: the one fixed body that stands lower than the masts. */
const wallOf = ({ sim }: { sim: Sim }): string =>
  sim.desc.bodies.find((body) => body.fixed && sim.bounds(body.id).max[1] < 2)!.id;

/** Where the tips of a carriage's arm hang its ropes from, across the room: the ropes' upper ends. */
const armTipX = ({ sim, carriage }: { sim: Sim; carriage: string }): number => {
  const rope = sim.desc.joints.find((joint) => joint.kind === 'rope' && joint.a === carriage)!;
  return sim.tetherEnds(rope.id)[0][0];
};

/** How far the crate is tipped from flat, either way, in degrees (it tips about the room's z, the swing plane's normal). */
const crateTilt = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'crate', axis: [0, 0, 1] }));

/** Whether the crate is clear of the floor: its lowest corner 3 cm or more up. */
const crateClear = ({ sim }: { sim: Sim }): boolean => sim.bounds('crate').min[1] >= SEEN.metres;

// Where the crate ends up, as a frame shows it against the wall: hanging free (touching nothing) on its own side (the
// left mast's), over the wall's top or on the far side, or pinned against the wall's face, tipped or flat on the floor.
// Two pinned options, so that "the far ropes drag it into the wall" does not pick out the right one; "free", since a
// crate pinned tipped is off the floor too.
const WHERE = [
  'Hanging free, on its own side of the wall',
  'Hanging free, right over the top of the wall',
  'Hanging free, on the far side of the wall',
  'Pinned against the wall\'s face, tipped up',
  'Pinned against the wall\'s face, flat on the floor',
];
/** Which of WHERE's options the crate is in now, or -1 where it is in none plainly. A Shift-click (one click of five
 * stops) leaves the crate pinned tipped 21 degrees against the face, five single clicks as `play` makes them 45. */
const whereOption = ({ sim }: { sim: Sim }): number => {
  const crate = sim.position('crate'), box = sim.bounds('crate'), wall = sim.bounds(wallOf({ sim }));
  const wallMiddle = (wall.min[0] + wall.max[0]) / 2, tilt = crateTilt({ sim });
  // The crate starts on the wall's low-x side, the left mast's.
  const ownSide = box.max[0] < wall.min[0] + 0.06, farSide = box.min[0] > wall.max[0] - 0.06;
  // Against the face: its wall side within 3 cm of the coping's overhang (the panel's face is 5 cm further in), low down.
  const againstFace = ownSide && box.max[0] > wall.min[0] - 0.03 && box.min[1] < wall.max[1] - 0.1;
  if (tilt >= 10) return againstFace ? 3 : -1;
  if (!crateClear({ sim })) return againstFace && tilt < SEEN.degrees ? 4 : -1;
  // Hanging free: clear of the wall too, by a plain gap beside it or over its top.
  const overTop = box.min[1] > wall.max[1] + SEEN.metres;
  if (!(overTop || box.max[0] < wall.min[0] - SEEN.metres || box.min[0] > wall.max[0] + SEEN.metres)) return -1;
  if (Math.abs(crate[0] - wallMiddle) < 0.15 && overTop) return 1;
  if (ownSide && Math.abs(crate[0] - armTipX({ sim, carriage: LEFT })) < 0.2) return 0;
  return farSide ? 2 : -1;
};

/** An option reader's option after the witness as played (WHERE's by default), where Shift-clicks as a player makes
 * them leave the crate in the same one; -1 where the two differ. */
const whereShifted = ({ clicks, optionOf = whereOption }: { clicks: { carriage: string; stops: number }[]; optionOf?: ({ sim }: { sim: Sim }) => number }) =>
  ({ sim }: { sim: Sim }): number => {
    const asPlayed = optionOf({ sim });
    return optionOf({ sim: shiftClicked({ sim, clicks }) }) === asPlayed ? asPlayed : -1;
  };

// Where a haul on the right carriage alone leaves the crate: WHERE's three hanging free, or pinned against the wall's
// face, low by the floor or high under the coping. Pinned by height, not by tilt as WHERE has it: hauled by its top up
// through the slot, a pinned crate is tipped, as the pull alone tells, but how far up the face the
// haul drags it is what the room's ropes and stops decide.
const HAULED = [
  WHERE[0],
  WHERE[1],
  WHERE[2],
  'Pinned against the wall\'s face, down near the floor',
  'Pinned against the wall\'s face, up under its top',
];
/** Which of HAULED's options the crate is in now, or -1 where it is in none plainly. */
const hauledOption = ({ sim }: { sim: Sim }): number => {
  const box = sim.bounds('crate'), wall = sim.bounds(wallOf({ sim }));
  // Against the face, on its own side: its wall side within 3 cm of the coping's overhang, or under it.
  const againstFace = box.max[0] < wall.min[0] + 0.06 && box.max[0] > wall.min[0] - SEEN.metres;
  if (againstFace && box.min[1] < 0.2 && box.max[1] < wall.max[1] - 0.3) return 3;
  if (againstFace && box.min[1] > 0.3 && box.max[1] > wall.max[1] - 0.25) return 4;
  const where = whereOption({ sim });
  return where <= 2 ? where : -1;
};

// What one stop up on the right carriage does to the crate on the floor: tips it up onto an edge or lifts it off the
// floor, either clear of the wall or brought against it. Two of each, so that reasoning that a pull from its top tips
// it before it lifts leaves two; whether the crate's top reaches the wall is how far it stands from it.
const NUDGED = [
  'It tips up onto an edge, clear of the wall',
  'It tips up onto an edge, against the wall',
  'It lifts off the floor, clear of the wall',
  'It lifts off the floor, against the wall',
];
/** Which of NUDGED's options the crate did, or -1 where it did none plainly. */
const nudgedOption = ({ sim }: { sim: Sim }): number => {
  const box = sim.bounds('crate'), wall = sim.bounds(wallOf({ sim }));
  // The gap between the crate's wall side and the coping's overhang, the wall's nearest part: 6 cm or more is clear of
  // it, under 3 cm against it.
  const gap = wall.min[0] - box.max[0];
  const wallSide = gap >= 2 * SEEN.metres ? 0 : gap < SEEN.metres ? 1 : -1;
  if (wallSide < 0) return -1;
  if (crateClear({ sim })) return 2 + wallSide;
  return crateTilt({ sim }) >= 10 ? wallSide : -1;
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#e8c552'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: -1, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'yard-and-stay',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two set it down on the floor past the wall, so that "a rig sets its cargo down on the far side", the words'
      // own pick, leaves two: short of the right mast or beyond it, which the outline in the first view tells.
      options: [
        'Land the crate on the floor between the wall and the right mast',
        'Land the crate on the floor beyond both the wall and the right mast',
        'Land the crate on top of the wall, across its two panels',
        'Hang the crate just above the top of the wall, clear of it',
      ],
      answer: 0,
      witness: 'The solve, and the outline: an orange outline on the floor between the wall and the right mast, under the right arm\'s tip, none beyond the mast; the crate set down in it lights the goal. The goal is "Land the crate on its outline on the far side of the wall."',
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour is the crate?',
      options: ['Yellow', 'Blue', 'Red', 'Brown'],
      answer: 0,
      witness: 'The first view: a yellow crate on the floor at the foot of the left mast (the harbour palette\'s sixth accent, #e8c552), the carriages blue.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const crate = sim.desc.bodies.find((body) => body.id === 'crate')!;
          const colour = crate.parts[0].color;
          if (colour === undefined) return -1;
          const { hue, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue >= 40 && hue <= 70 && lightness >= 0.45) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 340 || (hue >= 0 && hue <= 15)) return 2;
          return hue > 15 && hue < 40 && lightness < 0.45 ? 3 : -1;
        },
      },
    },
    {
      id: 'right-up-one',
      kind: 'wiring',
      text: 'If you click the carriage on the right mast up one stop, what does the crate do?',
      options: NUDGED,
      answer: 0,
      witness: 'One click up on the right carriage (one action): its ropes, slack by a few centimetres as first found, come taut through the slot in the wall and tip the crate 27 degrees up onto its edge nearer the wall, that edge still on the floor where it stood and its top 13 cm short of the coping. (A click up on the left carriage lifts it straight up instead, 21 cm clear; a second click up on the right drags it against the wall.)',
      check: { witness: [raise({ carriage: RIGHT, stops: 1 })], read: nudgedOption },
    },
    {
      id: 'right-up-five',
      kind: 'intervention',
      text: 'If you click the carriage on the right mast up five stops, where does the crate end up?',
      options: HAULED,
      answer: 3,
      witness: 'One Shift-click up on the right carriage (one action, the trap): its ropes, run through the slot in the wall, tip the crate and drag it across the floor to the wall, where it is pinned against the face low down, tipped 21 degrees, its low corner 12 cm off the floor and its top half way up the wall, well under the coping; the carriage stops 60 cm up, level with the left one ("Something is holding it back"). Clicked up a stop at a time, the crate is pinned there after two stops, tipped 45 degrees, its low corner 4 cm up. The check reads both.',
      check: {
        witness: [raise({ carriage: RIGHT, stops: 5 })],
        read: whereShifted({ clicks: [{ carriage: RIGHT, stops: 5 }], optionOf: hauledOption }),
      },
    },
    {
      id: 'both-up-five',
      kind: 'intervention',
      text: 'If you click the carriage on the left mast up five stops, then the right one up five, where does the crate end up?',
      options: WHERE,
      answer: 0,
      witness: 'One Shift-click up on each carriage, the left first, as the solution starts (two actions). The left one goes the four stops it has to the top of its mast (the check plays those four, then reads the two Shift-clicks as a player makes them too), and the crate rises to hang under its arm, clear of the wall\'s top; the right one, five stops up from its lowest, is one short of the top, and its ropes draw the crate only 7 cm toward the wall, hanging free (three stops up leave it as it was, those ropes slack). One stop more swings it over to hang above the wall. (The header has one stop short of the top jam the crate against the wall: that is so of the left carriage one short with the right at the top, not of the right one short.)',
      check: {
        witness: [raise({ carriage: LEFT, stops: 4 }), raise({ carriage: RIGHT, stops: 5 })],
        read: whereShifted({ clicks: [{ carriage: LEFT, stops: 5 }, { carriage: RIGHT, stops: 5 }] }),
      },
    },
    {
      id: 'which-lowers',
      kind: 'hidden',
      text: 'As first found, which carriage can be lowered?',
      options: ['Only the one on the left mast', 'Only the one on the right mast', 'Both of them', 'Neither of them'],
      answer: 0,
      witness: 'Lower each carriage one stop (two actions): the left one drops 25 cm, the crate staying flat on the floor as its ropes go slack; the right one is refused ("It goes no further that way"), since it starts at the bottom of its travel.',
      check: {
        witness: [raise({ carriage: LEFT, stops: -1 }), raise({ carriage: RIGHT, stops: -1 })],
        tolerant: true,
        read: ({ motion, refused }) => {
          // Lowered: the click not refused, and the carriage seen to go down.
          const left = !refused.includes(0) && motion.get(LEFT)!.metres >= SEEN.metres;
          const right = !refused.includes(1) && motion.get(RIGHT)!.metres >= SEEN.metres;
          if (left && right) return 2;
          if (left) return 0;
          return right ? 1 : 3;
        },
      },
    },
  ],
});
