//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slewing crane's quiz: a loose crane on a narrow footprint, its jib out over a crate on a stand, the trolley run in,
// a second stand round beyond the far end, and a post on each side. The crux is that the crate held out at the jib's
// end leans the crane over two clicks round, short of square across its narrow side, and that the leaning crane holds
// its jib fast. The versions put the other stand left of the crane or behind it, and set one post close in, where it
// stops the fork run in, so the goal's stand and where the empty jib stops, swung toward either post, follow them.

import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

/** Where the slewing axis stands on the floor: the crane's base, as built. */
const axisOf = ({ sim }: { sim: Sim }): Vec3 => sim.desc.bodies.find((body) => body.id === 'base')!.at;

/** A point's bearing round the slewing axis, in degrees from the crate's stand, positive the way a positive click swings
 * the jib (the hinge turns about +y, so from +x toward -z): the jib's own angle, `turned` about +y, is its bearing. */
const bearingOf = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const axis = axisOf({ sim });
  return (Math.atan2(-(at[2] - axis[2]), at[0] - axis[0]) * 180) / Math.PI;
};
const jibBearing = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'jib', axis: [0, 1, 0] });

/** How far a point stands out from the slewing axis, across the floor (m). */
const outFromAxis = ({ sim, at }: { sim: Sim; at: Vec3 }): number => {
  const axis = axisOf({ sim });
  return Math.hypot(at[0] - axis[0], at[2] - axis[2]);
};

/** How far a point stands to the left of the crane as the player first faces it, in degrees round from the line of
 * sight to the slewing axis (negative to the right), and whether it stands beyond the axis. */
const fromFirstView = ({ sim, at }: { sim: Sim; at: Vec3 }): { left: number; beyond: boolean } => {
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const axis = axisOf({ sim });
  const ahead = Math.atan2(axis[2] - spawnZ, axis[0] - spawnX), toward = Math.atan2(at[2] - spawnZ, at[0] - spawnX);
  const left = -((((toward - ahead) * 180) / Math.PI + 540) % 360 - 180);
  return { left, beyond: Math.hypot(at[0] - spawnX, at[2] - spawnZ) > Math.hypot(axis[0] - spawnX, axis[2] - spawnZ) };
};

/**
 * The two posts, one each side of the crane square to the crate's stand: the fixed bodies standing on that line, clear
 * of the crane. As the player first faces the crane, the nearer of them stands at the left, the other behind the crane.
 */
function postsOf({ sim }: { sim: Sim }): { left: Vec3; behind: Vec3 } {
  const axis = axisOf({ sim });
  const found = sim.desc.bodies.filter((body) => body.fixed && Math.abs(body.at[0] - axis[0]) < 0.05 && Math.abs(body.at[2] - axis[2]) > 0.5);
  if (found.length !== 2) throw new Error(`found ${found.length} posts, not two`);
  const [spawnX, spawnZ] = sim.desc.spawn.at;
  const fromSpawn = (at: Vec3) => Math.hypot(at[0] - spawnX, at[2] - spawnZ);
  const [left, behind] = found.map((body) => body.at).sort((first, second) => fromSpawn(first) - fromSpawn(second));
  return { left, behind };
}

/** Five clicks of the jib round toward a post, as one Shift-click: one action. */
const swingToward = ({ sim, post }: { sim: Sim; post: 'left' | 'behind' }): SolutionStep[] =>
  [{ click: 'jib', times: 5 * Math.sign(bearingOf({ sim, at: postsOf({ sim })[post] })) }];

/** How far the crane's base leans from upright, in degrees. It leans about 3 degrees onto a buffer, which shows plainly
 * at the top of its mast, 9 cm over, and in the crate dropping 4 cm; a crane standing leans well under one. */
const leanOf = ({ sim }: { sim: Sim }): number => {
  const up = rotate(sim.rotation('base'), [0, 1, 0]);
  return (Math.acos(Math.min(1, up[1])) * 180) / Math.PI;
};
const LEANING = 1.5, STANDING = 0.75;

/** Whether the crate rides round on the fork: off its stand, swung round with the jib (its bearing within 15 degrees of
 * the jib's), and up off the floor (its middle stands 0.76 m up on a stand, about 0.3 m on the floor). */
const crateCarried = ({ sim }: { sim: Sim }): boolean => {
  const crate = sim.position('crate'), built = sim.desc.bodies.find((body) => body.id === 'crate')!.at;
  const off = Math.abs(((bearingOf({ sim, at: crate }) - jibBearing({ sim }) + 540) % 360) - 180);
  return Math.hypot(crate[0] - built[0], crate[2] - built[2]) > 0.2 && off < 15 && crate[1] > 0.6;
};

/** Whether the room has said, since it was last asked, that something held the jib back short of where a click sent it. */
const jibHeldBack = ({ sim }: { sim: Sim }): boolean =>
  sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === 'jib');

/** Whether the post standing at a point has been knocked from where it was built (posts are fixed, so never). */
const postMoved = ({ sim, at }: { sim: Sim; at: Vec3 }): boolean => {
  const post = sim.desc.bodies.find((body) => body.at === at)!;
  const now = sim.position(post.id);
  return Math.hypot(now[0] - at[0], now[1] - at[1], now[2] - at[2]) > 0.03;
};

// Where the empty jib stops, five clicks round toward a post, as first found. Past the post means past its bearing, a
// quarter turn round, by 20 degrees or more (the jib swings on to 150 degrees, clear of a post beyond its tip); level
// with it means held back within 7.5 degrees of its bearing; short of it means held back 7.5 to 40 degrees before (the
// fork, run in and wide, meets a post close in and the jib is held back at 60 to 75 degrees round). A fork caught on a
// post could stop short, come level or shove past, so the options split that guess three ways.
const SWING = [
  'Held back short of the post',
  'Held back level with the post',
  'Swung on past the post, clear of it',
  'Swung on, knocking the post over',
];
const swingOption = ({ sim, post }: { sim: Sim; post: 'left' | 'behind' }): number => {
  const postAt = postsOf({ sim })[post], postBearing = bearingOf({ sim, at: postAt });
  const reached = jibBearing({ sim }) * Math.sign(postBearing), quarter = Math.abs(postBearing);
  const heldBack = jibHeldBack({ sim });
  if (leanOf({ sim }) >= LEANING) return -1;
  if (reached >= quarter + 20) return postMoved({ sim, at: postAt }) ? 3 : 2;
  // The end of the jib's travel would refuse the click, which the strict witness would not pass over.
  if (!heldBack || postMoved({ sim, at: postAt })) return -1;
  if (Math.abs(reached - quarter) < 7.5) return 1;
  // Held back short, with the post standing where the fork run in sweeps (the trolley 0.7 m out, the lips 0.5 to 0.9).
  return reached >= quarter - 40 && reached <= quarter - 7.5 && outFromAxis({ sim, at: postAt }) < 1.1 ? 0 : -1;
};

/** The hue (degrees) and spread (the largest channel less the smallest, 0 to 1) of a colour like '#5f8fb0'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};
/** A body's colour as the room draws it: its role's in the palette. */
const colourOf = ({ sim, body }: { sim: Sim; body: string }): string => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const palette = paletteById(sim.desc.palette);
  return found.role === 'worked' ? palette.worked : found.role === 'cargo' ? palette.cargo : palette.fixed;
};

/** Where the trolley stands out from the slewing axis now, against where it was built (m). */
const trolleyMoved = ({ sim }: { sim: Sim }): number => {
  const built = sim.desc.bodies.find((body) => body.id === 'trolley')!.at;
  return outFromAxis({ sim, at: sim.position('trolley') }) - outFromAxis({ sim, at: built });
};

export default defineQuiz({
  room: 'slew-it-short',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which side: the other stand stands left of the crane in v0 and v2 and behind it in v1. Every option is a stand,
      // on each side of the crane, so neither a stand named elsewhere in the quiz nor a guess at the shorter swing (a
      // quarter turn either way) picks one out.
      options: [
        'Set the crate down on the stand left of the crane',
        'Set the crate down on the stand behind the crane',
        'Set the crate down on the stand right of the crane',
        'Set the crate down on the stand in front of the crane',
      ],
      answer: [0, 1, 0],
      witness: 'The first view shows the orange outline on the other stand, left of the crane in v0 and v2 and behind it (seen past the mast) in v1; the crate\'s own stand is at the crane\'s right front, and nothing stands in front of it. The solve sets the crate down in the outline: the crate lifted, carried round with the trolley run in, run out over that stand and let down. The goal is "Move the crate onto its outline on the other stand."',
      // The outline stands where the crate stands on a stand (its middle 0.76 m up, 0.3 m on the floor), 15 degrees left
      // of the line of sight to the crane in v0 and v2 and on it, beyond the crane, in v1.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0].at;
          const { left, beyond } = fromFirstView({ sim, at: outline });
          if (outline[1] < 0.5) return -1;
          if (left >= 7.5 && left < 45) return 0;
          if (left <= -7.5 && left > -45) return 2;
          if (Math.abs(left) < 7.5) return beyond ? 1 : 3;
          return -1;
        },
      },
    },
    {
      id: 'trolley-colour',
      kind: 'perception',
      text: 'What colour are the trolley on the jib and the fork under it?',
      options: ['Blue', 'Yellow', 'Grey', 'Red'],
      answer: 0,
      witness: 'The first view, in every version: a steel-blue trolley on the pale yellow jib, the fork the same blue (the workshop palette\'s worked colour, #5f8fb0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const trolley = colourOf({ sim, body: 'trolley' });
          if (trolley !== colourOf({ sim, body: 'fork' })) return -1;
          const { hue, spread } = hueOf({ color: trolley });
          if (spread < 0.1) return 2;
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 40 && hue <= 70) return 1;
          return hue < 20 || hue > 340 ? 3 : -1;
        },
      },
    },
    {
      id: 'trolley-ways',
      kind: 'wiring',
      text: 'As first found, which way will a click send the trolley along the jib?',
      options: ['Only out, toward the jib\'s tip', 'Only in, toward the mast', 'Either way, in or out', 'Neither, until the fork is raised'],
      answer: 0,
      witness: 'A click on the trolley (one action, the solution\'s first): it runs out half a metre to its stop near the jib\'s tip. It starts at its inner stop, and a part of two stops clicked toward the end it stands at goes to its other stop, so a click either way sends it out (one more action and a reset to see). The check plays the click out, and asks the room whether a click in would go out instead.',
      check: {
        witness: [{ click: 'trolley', times: 1 }],
        read: ({ sim }) => {
          const goesOut = trolleyMoved({ sim }) > 0.1;
          // The other way, on the room as first found: a part of two stops at its end that way goes to its other stop.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const handleId = fresh.handle('trolley').id;
          let otherWayOut = false, otherWayIn = false;
          if (fresh.bounces({ handleId, dir: -1, n: 1 })) otherWayOut = goesOut;
          else {
            fresh.click(handleId, -1, 1);
            fresh.settle(12);
            otherWayIn = trolleyMoved({ sim: fresh }) < -0.1;
            otherWayOut = trolleyMoved({ sim: fresh }) > 0.1;
          }
          if (goesOut) return otherWayIn ? 2 : 0;
          if (otherWayIn) return 1;
          return otherWayOut ? -1 : 3;
        },
      },
    },
    {
      id: 'swing-toward-behind',
      kind: 'intervention',
      text: 'If you swing the jib five clicks round toward the post behind the crane, where does it stop?',
      options: SWING,
      answer: [0, 2, 2],
      witness: 'One Shift-click on the jib, toward the post behind the crane (the far side). In v0 that post stands close in, and the wide fork, run in, meets it some 15 degrees before the jib comes level with it: the jib is held back ("held back") and comes to rest at 60 degrees, 30 short of the post\'s quarter turn; in v1 and v2 the post stands beyond the jib\'s tip and the jib swings on clear of it to 150 degrees, over the other stand in v1, over bare floor in v2. The posts are fixed, so none is ever knocked over. Single clicks end the same way.',
      check: { witness: ({ sim }) => swingToward({ sim, post: 'behind' }), read: ({ sim }) => swingOption({ sim, post: 'behind' }) },
    },
    {
      id: 'swing-toward-left',
      kind: 'intervention',
      text: 'If you swing the jib five clicks round toward the post at the left, where does it stop?',
      options: SWING,
      answer: [2, 0, 0],
      witness: 'One Shift-click on the jib, toward the post at the left (the near side). In v0 that post stands beyond the jib\'s tip and the jib swings on to 150 degrees, over the other stand; in v1 and v2 it stands close in, and the fork, run in, meets it 75 degrees round and the jib is held back there ("held back"). Single clicks end the same way.',
      check: { witness: ({ sim }) => swingToward({ sim, post: 'left' }), read: ({ sim }) => swingOption({ sim, post: 'left' }) },
    },
    {
      id: 'click-that-leans',
      kind: 'hidden',
      text: 'The jib swings 30 degrees a click. With the crate lifted off its stand, at which click round does the crane first lean over?',
      options: ['The first', 'The second', 'The third', 'The fourth'],
      answer: 1,
      witness: 'The trolley out, the fork up, then the jib a click round and a click more (four actions): a click round, 30 degrees, the crane stands; at the second, 60 degrees, short of square across its narrow side, the crate outweighs it and it leans about 3 degrees onto the buffer on that side, its mast top 9 cm over and the crate 4 cm lower, and a further click is held back. Either way round, in every version.',
      check: {
        witness: [{ click: 'trolley', times: 1 }, { click: 'fork', times: 1 }, { click: 'jib', times: 1 }],
        read: ({ sim }) => {
          if (!crateCarried({ sim })) return -1;
          const first = leanOf({ sim });
          if (first >= LEANING) return 0;
          if (first > STANDING) return -1;
          play({ sim, steps: [{ click: 'jib', times: 1 }] });
          return leanOf({ sim }) >= LEANING ? 1 : -1;
        },
      },
    },
    {
      id: 'held-while-leaning',
      kind: 'hidden',
      text: 'If the crane leans over as the jib swings the crate round, what does one more click the same way do?',
      // Held back or swung on, by whether the crate stays on the fork: a guess that a leaning crane jams its slewing
      // picks two options, not one.
      options: [
        'The jib held back, the crate kept on the fork',
        'The jib held back, the crate tipped off the fork',
        'The jib swung on, the crate kept on the fork',
        'The jib swung on, the crate tipped off the fork',
      ],
      answer: 0,
      witness: 'The trolley out, the fork up, then a Shift-click of the jib round (three actions): at its second click, 60 degrees, the crane leans onto its buffer, and the clicks after it are held back there ("held back"), the buffer gripping the turntable; the crate stays on the fork, its cleats straddling the lips, the crane still leaning. Either way round, in every version.',
      check: {
        witness: [{ click: 'trolley', times: 1 }, { click: 'fork', times: 1 }, { click: 'jib', times: 5 }],
        read: ({ sim }) => {
          // The premise: the crane leaning, as it does at the second click.
          if (leanOf({ sim }) < LEANING) return -1;
          const bearing = Math.abs(jibBearing({ sim })), kept = crateCarried({ sim });
          // Held at 60 degrees, short of the next stop (90); swung on is 90 degrees or more.
          if (jibHeldBack({ sim }) && bearing > 45 && bearing < 80) return kept ? 0 : 1;
          if (bearing >= 80) return kept ? 2 : 3;
          return -1;
        },
      },
    },
  ],
});
