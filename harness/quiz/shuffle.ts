//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shuttle and sled's quiz: a bench of three lanes, a blue plank sliding a half-metre stroke in one by the handle at its
// near end, fixed rails in the other two, and a sled across all three with an iron weight in one of its three trays. The
// crux is that the runner under the weight grips hardest, so the weight over the plank going out and over a rail coming
// back walks the sled; a first stroke out with it over a rail drops a knob into the plank's slot and drags the sled out
// askew. The versions move the plank (left, middle, right lane), so which plank slides, and what a stroke does, follow.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, tryPlay, turned, visiblyMoved, type Motion } from '../quiz.ts';

/**
 * How far the blue plank has gone away from the player since the room was first found, the way the questions name its
 * stroke out ("away from you"): its travel, where that runs away from the eye along the line of sight from where the
 * player first stands (the spawn at eye height) to the handle on its post as first found, by SIGHT_SQUARE or more, as a
 * push there must (src/play/push.ts); 0 where it went no way, or another.
 */
const awayFromPlayer = ({ sim }: { sim: Sim }): number => {
  const first = atStart({ sim: new Sim(sim.desc) });
  const handle = first.handle('shuttle');
  const spot = add(first.position(handle.body), rotate(first.rotation(handle.body), handle.at));
  const eye: Vec3 = [first.desc.spawn.at[0], EYE, first.desc.spawn.at[1]];
  const sight = sub(spot, eye), went = sub(sim.position('shuttle'), first.position('shuttle'));
  const away = dot(went, sight) / ((length(went) || 1) * (length(sight) || 1));
  return away >= SIGHT_SQUARE ? length(went) : 0;
};

/** What a stroke out leaves the sled doing: gone down the bench with the plank or not, and square or askew. */
const SLED = [
  'It goes down the bench with the blue plank, and stays square',
  'It goes down the bench with the blue plank, but turns askew',
  'It stays put as the blue plank slides under it, and stays square',
  'It stays put as the blue plank slides under it, but turns askew',
];
/**
 * Which of SLED's options a stroke out left: the sled gone 25 cm or more down the bench (a ridden stroke takes it 50,
 * a dragged one 38 to 43) or under 10 cm, and turned about the upright under 2.5 degrees (a ridden stroke leaves it
 * under 1) or 4 or more (a dragged one twists it 6 to 9 in its lanes); -1 between, or where the plank did not go 40 cm
 * or more out, away from the player (awayFromPlayer).
 */
const sledOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  if (awayFromPlayer({ sim }) < 0.4) return -1;
  const went = motion.get('sled')!.metres;
  const twist = Math.abs(turned({ sim, body: 'sled', axis: [0, 1, 0] }));
  const along = went >= 0.25 ? 0 : went < 0.1 ? 2 : -1;
  const askew = twist >= 4 ? 1 : twist < 2.5 ? 0 : -1;
  return along < 0 || askew < 0 ? -1 : along + askew;
};

/** The lane a body runs in, as the player faces down the bench (left is less x): by where it stands across the sled,
 * whose middle runner is in the middle lane, 27 cm from each of the others. */
const laneOf = ({ sim, body }: { sim: Sim; body: string }): number => {
  const across = sim.position(body)[0] - sim.position('sled')[0];
  if (Math.abs(across) < 0.1) return 1;
  return across < 0 ? 0 : 2;
};

/** A point on the room's floor beside the bench's near end, on the player's side. */
const FLOOR: Vec3 = [0.3, 0, 0.6];

/** A colour like '#e07a4a' as its hue (degrees, -1 for a grey), its lightness (0 to 1) and how far its brightest and
 * dimmest channels are apart (0 for a grey). */
const colourOf = ({ color }: { color: string }): { hue: number; lightness: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: -1, lightness, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness, spread };
};

export default defineQuiz({
  room: 'shuffle',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All three go down the bench onto an outline there, since the other questions' plank sliding down the bench from
      // the handle, and a sled on a bench, would tell which way and where. They differ only in whose outline it is,
      // among the three things the other questions move, which the first view shows by its shape.
      options: [
        'Move the sled down the bench onto its outline',
        'Move the iron weight down the bench onto its outline',
        'Move the blue plank down the bench onto its outline',
      ],
      answer: 0,
      witness: 'The solve, and the first view: the outline across the bench\'s three lanes, down the bench beyond the sled away from the handle, is the sled\'s ghost, three trays and all, with no weight in it and nothing of a plank\'s length; the room is solved when the sled sits in it. The goal is "Walk the sled down the runway onto its outline."',
      // Whose the one outline is, where it is down the bench at the bench's height, farther along it from the handle by
      // 30 cm or more than the thing it is of (the sled's is 1.5 m farther).
      check: {
        witness: [],
        read: ({ sim }) => {
          if (sim.desc.outlines.length !== 1) return -1;
          const [outline] = sim.desc.outlines;
          const option = ['sled', 'weight', 'shuttle'].indexOf(outline.body);
          if (option < 0) return -1;
          const handle = sim.handle('shuttle');
          const handleZ = sim.position(handle.body)[2] + handle.at[2];
          const bodyFromHandle = Math.abs(sim.position(outline.body)[2] - handleZ), outlineFromHandle = Math.abs(outline.at[2] - handleZ);
          return outlineFromHandle > bodyFromHandle + 0.3 && outline.at[1] > 0.5 ? option : -1;
        },
      },
    },
    {
      id: 'outline-colour',
      kind: 'perception',
      // Not where the outline is, which the goal question asks; and no blue, which the other questions' "blue plank"
      // would rule out.
      text: 'What colour is the outline in this room?',
      options: ['Orange', 'White', 'Green', 'Purple'],
      answer: 0,
      witness: 'The first view, in every version: a translucent orange ghost of the sled across the three lanes, down the bench beyond the sled (the workshop palette\'s goal colour, #e07a4a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          if (!sim.desc.outlines.length) return -1;
          const { hue, lightness, spread } = colourOf({ color: paletteById(sim.desc.palette).goal });
          if (spread < 0.15) return lightness > 0.8 ? 1 : -1;
          if (hue >= 5 && hue <= 45) return 0;
          if (hue >= 90 && hue <= 160) return 2;
          return hue >= 260 && hue <= 320 ? 3 : -1;
        },
      },
    },
    {
      id: 'handle-slides',
      kind: 'wiring',
      text: 'Which plank does a click on the handle at the bench\'s near end slide?',
      options: ['The one in the left lane', 'The one in the middle lane', 'The one in the right lane'],
      answer: [0, 1, 2],
      witness: 'One left click of the handle (one action): the blue plank under the handle\'s post slides 10 cm down the bench, in the left lane in v0, the middle in v1, the right in v2; the planks in the other two lanes are fixed rails and never move.',
      check: {
        witness: [{ click: 'shuttle', times: 1 }],
        // The rails are one fixed body, so a plank that moved is the blue one, in whichever lane it stands.
        read: ({ sim, motion }) => (visiblyMoved({ motion, body: 'shuttle' }) && !visiblyMoved({ motion, body: 'rail' }) ? laneOf({ sim, body: 'shuttle' }) : -1),
      },
    },
    {
      id: 'stroke-as-found',
      kind: 'intervention',
      text: 'If you slide the handle at the bench\'s near end five stops away from you, what does the sled do?',
      options: SLED,
      answer: [0, 1, 1],
      witness: 'Five stops of the handle away from you, or one Shift-click (one action): the handle\'s own way, +1, which from the spawn is a push on it (a left click), since it moves away from the eye; the other way is refused at the start. The read checks the way, taking the answer only where the blue plank went 40 cm or more away along the line of sight from the spawn at eye height to the handle. In v0 the weight already sits over the blue plank, and the sled rides the whole 50 cm stroke out with it, square. In v1 and v2 the weight sits over a fixed rail, which holds the sled while the plank slides 2.5 cm under it; then the knob over the plank drops into the slot across its top, and the plank drags the sled out 38 to 43 cm, twisted 6 to 9 degrees in its lanes.',
      check: { witness: [{ click: 'shuttle', times: 5 }], read: sledOption },
    },
    {
      id: 'middle-tray-stroke',
      kind: 'hidden',
      text: 'If you move the iron weight to the middle tray, then slide the handle five stops away from you, what does the sled do?',
      options: SLED,
      answer: [1, 0, 1],
      witness: 'Take the weight, set it in the middle tray, then five stops of the handle away from you (three actions; +1, the way checked as for stroke-as-found, by where the blue plank went against the line of sight from the spawn). The runner under the weight grips hardest: in v1 that runner is on the blue plank, and the sled rides the stroke out square; in v0 and v2 it is on the fixed middle rail, which holds the sled until the knob over the plank drops into its slot, and the sled is dragged out 38 cm, twisted 9 degrees.',
      check: {
        witness: [{ take: 'weight' }, { put: 'weight', on: 'sled', offset: [0, 0] }, { click: 'shuttle', times: 5 }],
        read: ({ sim, motion }) => (laneOf({ sim, body: 'weight' }) === 1 ? sledOption({ sim, motion }) : -1),
      },
    },
    {
      id: 'weight-goes-down',
      kind: 'hidden',
      text: 'Apart from in the sled\'s trays, can you set the iron weight down on the bench, or on the floor?',
      options: [
        'On the floor, but not on the bench',
        'On the bench, but not on the floor',
        'Both on the bench and on the floor',
        'Neither on the bench nor on the floor',
      ],
      answer: 0,
      witness: 'Take the weight and try to set it on the blue plank behind the sled ("It does not fit there": it is wider than a lane), then on the top of a guide wall ("It goes only in its place, or on the floor"); then set it on the floor beside the bench, where it goes down (four actions). It goes down only into a tray or flat on the room\'s floor, so it can be neither stood on the plank to push the sled nor set behind it as a chock. Refused on the wall top, where it would fit, the screen says the floor will do.',
      check: {
        tolerant: true,
        witness: [
          { take: 'weight' },
          // The blue plank 45 cm behind the sled's back end, and the guide wall between the middle and right lanes there.
          { put: 'weight', on: 'shuttle', offset: [0, 1.3] },
          { put: 'weight', on: 'runway', offset: [-0.265, 0.6] },
          { put: 'weight', at: FLOOR },
        ],
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (!refused.includes(1) || !refused.includes(2)) {
            // Down on the bench, nothing was held for the floor: try the floor on a fresh room.
            const fresh = atStart({ sim: new Sim(sim.desc) });
            return tryPlay({ sim: fresh, steps: [{ take: 'weight' }, { put: 'weight', at: FLOOR }] }).refused.length ? 1 : 2;
          }
          const onFloor = !refused.includes(3) && sim.held() === null && sim.position('weight')[1] < 0.2;
          return onFloor ? 0 : 3;
        },
      },
    },
  ],
});
