//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sledge and winch's quiz: a sledge at the foot of a slope carries a winch and a crate, the winch's hook in the crate's
// eye; posts with eyes stand up both sides and at the top, where three stalls lie behind the crest. The crux is that the
// winch can haul its own sledge: wound in on the crate it only drags the crate, but paid out (as first found its hook
// reaches no post) and hooked into a post it drags the sledge toward that post. The versions move the outline from the
// left stall to the middle and the right, so whether the top post or the last left one hauls into it follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { Vec3 } from '../../src/core/math.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, tryPlay, visiblyMoved, type Motion } from '../quiz.ts';

/** Where the hook goes to sit in an eye: the eye's seat, as the room builds it. */
const eyeAt = ({ desc, seat }: { desc: RoomDesc; seat: string }): Vec3 => {
  const found = desc.seats.find((candidate) => candidate.name === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
};

/**
 * The haul to an eye, from the room as first found: the winch paid out so many clicks (a right click, one action), the
 * hook taken from the crate and put in the eye (two), and the winch wound in as far as it goes (two clicks past where it
 * started, one action of up to five clicks): four actions.
 */
const haulTo = ({ desc, seat, payOut }: { desc: RoomDesc; seat: string; payOut: number }): SolutionStep[] => [
  { click: 'winch', times: -payOut },
  { take: 'hook' },
  { put: 'hook', at: eyeAt({ desc, seat }) },
  { click: 'winch', times: payOut + 2 },
];

// The slope's crest, along the room's z (the slope rises toward -z); the deck behind it is the top, a step below.
const CREST_Z = -1.3;
// Half a stall's width at the top: the stalls' middles stand 1.2 m apart, so a sledge in a stall is within a few
// centimetres of its middle and 1.2 m or more from any other's.
const HALF_STALL = 0.45;

// What a haul to a post at the top does to the sledge and its crate, asked in the same words of each post, so that no
// question's options mark its post as the one that works; and in words of the outline's stall, not of the room's being
// solved, so that they do not say what the goal is: they name the sledge and the crate alike, so that what goes into
// the stall does not say whose outline it is, nor whether the crate must be off.
const HAUL = [
  'They are hauled to the top, into the stall with the outline',
  'They are hauled to the top, into a stall with no outline',
  'They are hauled partway up the slope, then stop',
  'They stay at the foot of the slope, unmoved',
];
// Half the sledge's length: a crate within it of the sledge's middle, across the floor, is still on its deck.
const HALF_SLEDGE = 0.65;
/** Which of HAUL's options a haul left: the crate still on the sledge, and the sledge unmoved, stopped short on the
 * slope, or on the deck behind the crest (30 cm past it, with margin) in the outline's stall or another. */
const haulOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  const [sledgeX, , sledgeZ] = sim.position('sledge'), [crateX, , crateZ] = sim.position('crate');
  if (Math.hypot(crateX - sledgeX, crateZ - sledgeZ) >= HALF_SLEDGE) return -1;
  if (!visiblyMoved({ motion, body: 'sledge' })) return 3;
  if (sledgeZ >= CREST_Z - 0.3) return 2;
  if (sim.desc.outlines.length !== 1) return -1;
  return Math.abs(sledgeX - sim.desc.outlines[0].at[0]) < HALF_STALL ? 0 : 1;
};

/** The hue (degrees), saturation (0 to 1, the spread of the channels) and lightness (0 to 1) of a colour like
 * '#e89a2c'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness };
};

/** The eyes on the posts, by their seats' names: one on the top post and on each of the ten side posts. */
const postEyes = ({ desc }: { desc: RoomDesc }): string[] =>
  desc.seats.filter((seat) => /post.* eye$/.test(seat.name)).map((seat) => seat.name);

/** The post's eye nearest the winch's hook where it starts, in the crate's eye: the lowest post on either side. */
const nearestPostEye = ({ sim }: { sim: Sim }): string => {
  const hookAt = sim.position('hook');
  const distanceTo = (seat: string) =>
    Math.hypot(...eyeAt({ desc: sim.desc, seat }).map((value, axis) => value - hookAt[axis]));
  return postEyes({ desc: sim.desc }).reduce((best, seat) => (distanceTo(seat) < distanceTo(best) ? seat : best));
};

/** Whether the winch's hook, taken from the crate as first found, goes into an eye: tried on a fresh room. */
const reachesAsFound = ({ desc, seat }: { desc: RoomDesc; seat: string }): boolean => {
  const fresh = atStart({ sim: new Sim(desc) });
  const { refused } = tryPlay({ sim: fresh, steps: [{ take: 'hook' }, { put: 'hook', at: eyeAt({ desc, seat }) }] });
  return !refused.length && fresh.held() !== 'hook';
};

export default defineQuiz({
  room: 'sledge-and-winch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option puts its outline at the top, as the haul questions' words do, so they leave all four standing: the
      // sledge's outline or the crate's, with the crate taken off the sledge or not.
      options: [
        'Bring the sledge into its outline at the top of the slope',
        'Bring the crate into its outline at the top of the slope',
        'Bring the sledge into its outline at the top, the crate off it',
        'Bring the crate into its outline at the top, off the sledge',
      ],
      answer: 0,
      witness: 'The first view, in every version: an orange outline of the sledge (its deck, the winch\'s cheeks, its headboard) in one of the three stalls behind the crest, none for the crate. The solve: three clicks out, the hook into the eye of the post that pulls into that stall, wound in; the sledge is dragged up into it, crate and all (the crate cannot be taken off), and the balloons fall. The goal is "Bring the sledge to its outline at the top of the slope."',
      // The room's goal as it gives it: one outline, whose it is, and where, by the slope's crest. Nothing in it asks
      // where the crate is.
      check: {
        witness: [],
        read: ({ sim }) => {
          if (sim.desc.checks.length !== 1 || sim.desc.outlines.length !== 1) return -1;
          const outline = sim.desc.outlines[0];
          if (outline.at[2] >= CREST_Z) return -1;
          if (outline.body === 'sledge') return 0;
          return outline.body === 'crate' ? 1 : -1;
        },
      },
    },
    {
      id: 'outline-colour',
      kind: 'perception',
      text: 'What colour is the outline at the top of the slope?',
      options: ['Orange', 'Green', 'Blue', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the sledge\'s outline in one of the stalls behind the crest is drawn in thin orange lines, the room\'s goal colour.',
      // An outline is drawn in its palette's goal colour (src/view/style.ts), named here by its hue.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation, lightness } = hueOf({ color: paletteById(sim.desc.palette).goal });
          if (saturation < 0.15) return lightness > 0.85 ? 3 : -1;
          if (hue >= 15 && hue < 45) return 0;
          if (hue >= 90 && hue < 185) return 1;
          return hue >= 190 && hue < 260 ? 2 : -1;
        },
      },
    },
    {
      id: 'first-wind',
      kind: 'wiring',
      text: 'As first found, what moves when you wind the winch in by one click?',
      options: [
        'The crate, slid along the sledge to the winch',
        'The sledge, crate and all, a little up the slope',
        'Nothing: the cable only takes up its slack',
        'Nothing: the winch will not turn that way',
      ],
      answer: 0,
      witness: 'Click the winch the way that winds its cable in (one action, or two where the first click pays out): the hook is in the crate\'s eye, so the cable drags the crate 30 cm along the deck toward the winch, and the sledge stays where it is, the pull being between two things on it. A second click brings the crate up against the winch\'s cheeks.',
      check: {
        witness: [{ click: 'winch', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return 3;
          // The crate rides on the sledge, so it moves whenever the sledge does: the sledge first. Up the slope is -z.
          if (visiblyMoved({ motion, body: 'sledge' })) {
            const start = sim.desc.bodies.find((body) => body.id === 'sledge')!.at, now = sim.position('sledge');
            return start[2] - now[2] >= SEEN.metres ? 1 : -1;
          }
          return visiblyMoved({ motion, body: 'crate' }) ? 0 : 2;
        },
      },
    },
    {
      id: 'top-post-haul',
      kind: 'intervention',
      text: 'If you hook the winch to the post at the top and wind in as far as it goes, what do the sledge and crate do?',
      options: HAUL,
      answer: [1, 0, 1],
      witness: 'Three clicks out (the hook reaches the top post only then: "Its cable does not reach that far" before), the hook taken from the crate into the top post\'s eye, a Shift-click in (four actions): the winch drags its own sledge, crate and all, straight up the middle and over the step into the middle stall against the kerb. That is the outline\'s stall in v1, solved; in v0 and v2 the outline is in the left or the right stall, 1.2 m beside it, and the sledge is held in the middle one.',
      check: {
        witness: ({ sim }) => haulTo({ desc: sim.desc, seat: 'top post eye', payOut: 3 }),
        read: haulOption,
      },
    },
    {
      id: 'last-left-post-haul',
      kind: 'intervention',
      text: 'If you hook the winch to the post furthest up the slope\'s left side and wind in as far as it goes, what do the sledge and crate do?',
      options: HAUL,
      answer: [0, 1, 1],
      witness: 'Three clicks out, the hook into the eye of the last post on the left, level with the kerb, a Shift-click in (four actions): the sledge is dragged sideways into the left rail, up along it and over the step into the left stall, against the kerb. That is the outline\'s stall in v0, solved; in v1 and v2 the outline is in the middle or right stall, and the sledge is held in the left one.',
      check: {
        witness: ({ sim }) => haulTo({ desc: sim.desc, seat: 'left post 5 eye', payOut: 3 }),
        read: haulOption,
      },
    },
    {
      id: 'pulley-rope-haul',
      kind: 'intervention',
      text: 'If you hook the winch to the rope\'s hook by the pulley frame and wind in as far as it goes, what does the sledge do?',
      options: [
        'It is dragged toward the pulley frame, then stops',
        'It is hauled partway up the slope, then stops',
        'It is hauled up the slope, right to the top',
        'It stays put as the rope runs out over the pulley',
      ],
      answer: 0,
      witness: 'Two clicks out (one action; one is not enough to reach), the winch\'s hook taken from the crate and put in the eye of the rope\'s hook on the floor by the trestle, four clicks in (four actions): the rope, made fast at the trestle\'s foot, draws tight over the pulley and the winch drags the sledge 65 cm sideways toward the trestle, slewed some 27 degrees, where it stalls at the foot of the slope, no higher up it. The pulley turns the pull, but toward the trestle beside the slope.',
      check: {
        witness: ({ sim }) => haulTo({ desc: sim.desc, seat: 'rope eye', payOut: 2 }),
        read: ({ sim, motion }) => {
          const start = sim.desc.bodies.find((body) => body.id === 'sledge')!.at, now = sim.position('sledge');
          if (!visiblyMoved({ motion, body: 'sledge' })) return visiblyMoved({ motion, body: 'rope' }) ? 3 : -1;
          if (now[2] < CREST_Z - 0.3) return 2;
          // Up the slope is toward -z; toward the frame, which stands off the slope's side, is toward its x.
          const up = start[2] - now[2];
          const toFrame = Math.sign(sim.position('frame')[0] - start[0]) * (now[0] - start[0]);
          if (up > 0.3) return 1;
          return toFrame > 0.3 ? 0 : -1;
        },
      },
    },
    {
      id: 'hook-reach',
      kind: 'hidden',
      text: 'As first found, which posts\' eyes can the winch\'s hook reach?',
      options: [
        'None of them, the lowest ones included',
        'Only the lowest ones, close to the sledge',
        'Those up the sides, but not the one at the top',
        'All of them, the one at the top too',
      ],
      answer: 0,
      witness: 'Take the hook from the crate and put it in the eye of the lowest post on either side, the nearest eye (two actions; the check tries the left one): "Its cable does not reach that far", and the hook stays in the hand. The cable hangs a metre slack from the drum as first found; the lowest two posts up each side want a click paid out, the next two two, the top post and the last side posts three. A player who first tries the post it means to haul on, the obvious first try with the hook, is told the same of it.',
      // The nearest post's eye refused, none is reached. Were it reached, fresh rooms say how far the hook goes: the top
      // post's eye, then the fourth side post's on the same side.
      check: {
        witness: ({ sim }) => [{ take: 'hook' }, { put: 'hook', at: eyeAt({ desc: sim.desc, seat: nearestPostEye({ sim }) }) }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1) && sim.held() === 'hook') return 0;
          if (reachesAsFound({ desc: sim.desc, seat: 'top post eye' })) return 3;
          return reachesAsFound({ desc: sim.desc, seat: 'right post 4 eye' }) ? 2 : 1;
        },
      },
    },
  ],
});
