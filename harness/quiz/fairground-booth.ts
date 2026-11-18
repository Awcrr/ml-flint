//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fairground booth's quiz: through a long window at eye height, three barrels on the stage of a striped booth look one
// size, and a gap in the glass holds a barrel's outline; three cranks under the window each wind one barrel (left crank,
// left barrel) straight to the gap. The crux is depth seen by moving: the booth is an Ames room, each barrel stands as
// far back as it is big, and only the biggest, furthest back, fills the gap. The versions change which barrel is which
// size, so which is largest and which stands nearest follow the version; the wiring and the cranks' stops do not.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { atStart, defineQuiz, visiblyMoved, whichMoved } from '../quiz.ts';

/** The barrels and their cranks, left to right as the player first faces the window: each crank winds its own barrel. */
const BARRELS = ['left barrel', 'middle barrel', 'right barrel'];
const CRANKS = ['left crank', 'middle crank', 'right crank'];

/** A Shift-click (five clicks) on each crank, left to right: three actions, each barrel drawn 30 cm toward the gap. */
const SHIFT_CLICK_EACH: SolutionStep[] = CRANKS.map((crank) => ({ click: crank, times: 5 }));

/** Where the player's eye is as first found: at the window's middle, 2 m back from the glass. */
const startEye = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/**
 * The way to click a crank (a solution's signed `times`) that turns its hand wheel clockwise as the player sees it from
 * where it first stands (the room's spawn, at eye height): the wheel's spin for a click by the handle's way, as
 * Sim.clickMotion gives it at the crank's grip, against the line of sight from the eye to the grip. The wheels stand
 * face on to the player, so their turn about the line of sight is what the eye sees.
 */
function clockwiseWay({ sim, crank }: { sim: Sim; crank: string }): 1 | -1 {
  const handle = sim.handle(crank);
  const grip = add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
  const motion = sim.clickMotion({ handleId: handle.id, at: grip });
  if (!motion?.spin) throw new Error(`a click does not turn the ${crank}`);
  const sight = sub(grip, startEye({ sim }));
  const along = dot(motion.spin, sight) / (length(motion.spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the ${crank}'s wheel is not seen face on (cos ${along.toFixed(2)})`);
  // Clockwise as the eye sees it, looking along the line of sight, is a right-handed turn about that line.
  return along > 0 ? 1 : -1;
}

/** The middle of the gap in the glass, where a barrel ends: its outline's place. */
const gapAt = ({ sim }: { sim: Sim }): Vec3 => sim.desc.outlines[0].at;

/** How far behind the glass a barrel stands (metres): the player faces the room's -z, so behind is less z. */
const behindGlass = ({ sim, barrel }: { sim: Sim; barrel: string }): number => gapAt({ sim })[2] - sim.position(barrel)[2];

/** A barrel's radius as the room builds it: its widest cylinder. */
function radiusOf({ sim, barrel }: { sim: Sim; barrel: string }): number {
  const found = sim.desc.bodies.find((body) => body.id === barrel);
  if (!found) throw new Error(`no body ${barrel}`);
  return Math.max(...found.parts.map((piece) => (piece.shape.kind === 'cylinder' ? piece.shape.radius : 0)));
}

/** The angle (degrees) between the lines of sight from an eye to two points: how far a thing moving between them
 * slides across the view. */
function sightTurn({ eye, from, to }: { eye: Vec3; from: Vec3; to: Vec3 }): number {
  const before = [from[0] - eye[0], from[1] - eye[1], from[2] - eye[2]], after = [to[0] - eye[0], to[1] - eye[1], to[2] - eye[2]];
  const cosine = (before[0] * after[0] + before[1] * after[1] + before[2] * after[2]) / (Math.hypot(...before) * Math.hypot(...after));
  return (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
}

/** A point's bearing about the vertical from an eye (degrees, rightward positive as the player faces the window). */
const bearingFrom = ({ eye, at }: { eye: Vec3; at: Vec3 }): number => (Math.atan2(at[0] - eye[0], eye[2] - at[2]) * 180) / Math.PI;

/** How far each barrel, standing still, slides across the view as the eye walks along the window from 1.8 m left of
 * where it starts to 1.8 m right (degrees): the parallax that tells how far back each stands. */
function slideOnWalking({ sim }: { sim: Sim }): number[] {
  const eye = startEye({ sim });
  return BARRELS.map((barrel) => {
    const at = sim.position(barrel);
    const fromAlong = ({ along }: { along: number }) => bearingFrom({ eye: [eye[0] + along, eye[1], eye[2]], at });
    return Math.abs(fromAlong({ along: -1.8 }) - fromAlong({ along: 1.8 }));
  });
}

/** The barrel seen through the gap from where the player starts: the one whose bearing is nearest the gap's. */
function barrelThroughGap({ sim }: { sim: Sim }): string {
  const eye = startEye({ sim }), gapBearing = bearingFrom({ eye, at: gapAt({ sim }) });
  const offGap = BARRELS.map((barrel) => Math.abs(bearingFrom({ eye, at: sim.position(barrel) }) - gapBearing));
  return BARRELS[offGap.indexOf(Math.min(...offGap))];
}

/** The colour's hue (degrees) and lightness (0 to 1, the mean of its largest and smallest channel), for '#8fa8d8'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
}

export default defineQuiz({
  room: 'fairground-booth',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option is one barrel wound toward the gap, ending in, through, beside or just behind it, so that the other
      // questions' words (one barrel seen through the gap, barrels wound toward the window) pick out none.
      options: [
        'Wind one barrel into the gap, to stand in the window',
        'Wind one barrel out through the gap, to stand by you',
        'Wind one barrel up to the glass, to stand beside the gap',
        'Wind one barrel up to the gap, to stand just behind it',
      ],
      answer: 0,
      witness: 'The solve: the biggest barrel (the left in v0, the middle in v1, the right in v2) wound 56 or 58 clicks comes into the gap and stands in its teal outline, half through the glass, and the balloons fall. The goal is "Fill the gap in the window with a barrel from the booth."',
    },
    {
      id: 'ceiling',
      kind: 'perception',
      text: 'What is on the ceiling of the booth, seen through the window?',
      options: ['Blue and white chequers', 'Red and white stripes', 'Red and blue diamonds on gold', 'Plain cream boards'],
      answer: 0,
      witness: 'The first view, the same in every version: the booth\'s ceiling chequered blue (#8fa8d8) and cream over the barrels, its walls striped red and cream, the gold sign board with red and blue diamonds over the window.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The ceiling and its chequers: the booth's faces lying wholly above the barrels' tops.
          const booth = sim.desc.bodies.find((body) => body.id === 'booth')!;
          const overhead = booth.parts.flatMap((piece) => (piece.shape.kind === 'hull' && piece.shape.points.every((point) => point[1] > EYE + 0.85) && typeof piece.color === 'string' ? [hueOf({ color: piece.color })] : []));
          const pale = overhead.filter(({ lightness }) => lightness > 0.85), marked = overhead.filter(({ lightness }) => lightness <= 0.85);
          if (!overhead.length) return -1;
          if (!marked.length) return 3;
          if (!pale.length) return -1;
          if (marked.every(({ hue }) => hue >= 190 && hue <= 250)) return 0;
          return marked.every(({ hue }) => hue <= 20 || hue >= 340) ? 1 : -1;
        },
      },
    },
    {
      id: 'gap-barrel-crank',
      kind: 'wiring',
      text: 'Which crank moves the barrel you first see through the gap in the glass?',
      options: ['The left crank', 'The middle crank', 'The right crank'],
      answer: 1,
      witness: 'One left click of the middle crank (one action): the barrel seen through the gap from where you start, the middle one, comes 6 cm straight toward the gap; the other two stay. Each crank winds its own barrel, left to right, but all three ropes run into the booth through one hole under the gap, so the first view does not say which is whose.',
      check: {
        witness: [{ click: 'middle crank', times: 1 }],
        read: ({ sim, motion }) => {
          const moved = whichMoved({ motion, options: BARRELS.map((barrel) => [barrel]) });
          // The click moved one barrel: the middle crank is the answer if it is the one seen through the gap.
          return moved >= 0 && BARRELS[moved] === barrelThroughGap({ sim: atStart({ sim: new Sim(sim.desc) }) }) ? 1 : -1;
        },
      },
    },
    {
      id: 'largest',
      kind: 'hidden',
      text: 'Which of the three barrels in the booth is the largest?',
      options: ['The left barrel', 'The middle barrel', 'The right barrel', 'All three are the same size'],
      answer: [0, 1, 2],
      witness: 'Walk along the window (free): the barrels slide across the view by how near they stand (from 1.8 m left of the start to 1.8 m right, the furthest 36 or 37 degrees, the next 47 or 48, the nearest 67), and since all three look one size from the middle, the one furthest back is the largest: the left in v0, the middle in v1, the right in v2. A Shift-click on each crank (three actions) shows the nearest, half size, sliding 4 degrees against the others\' 1 or less, which leaves two: from the middle the far two slide and grow within 0.3 degrees of each other, so it takes the walk. Its rope wound 56 or 58 clicks fills the gap\'s outline.',
      check: {
        witness: SHIFT_CLICK_EACH,
        read: ({ sim }) => {
          const radii = BARRELS.map((barrel) => radiusOf({ sim, barrel }));
          if (Math.max(...radii) < 1.05 * Math.min(...radii)) return 3;
          const largest = radii.indexOf(Math.max(...radii));
          // As the room stood before the clicks: the largest stands furthest back, the gap's outline is its, and a walk
          // along the window shows it sliding least, by a margin a frame shows.
          const first = atStart({ sim: new Sim(sim.desc) });
          const depths = BARRELS.map((barrel) => behindGlass({ sim: first, barrel }));
          const slides = slideOnWalking({ sim: first });
          const plainlyLeast = slides.every((slide, index) => index === largest || slide >= slides[largest] + 5);
          const outlined = sim.desc.outlines.some((outline) => outline.body === BARRELS[largest]);
          return depths.indexOf(Math.max(...depths)) === largest && outlined && plainlyLeast ? largest : -1;
        },
      },
    },
    {
      id: 'nearest',
      kind: 'hidden',
      text: 'Which of the three barrels stands nearest the window?',
      options: ['The left barrel', 'The middle barrel', 'The right barrel', 'All three stand equally far back'],
      answer: [2, 2, 0],
      witness: 'A Shift-click on each crank (three actions), watched from where you start: the nearest barrel, the half-size one 0.6 m behind the glass, slides 4.2 degrees across the view as it comes 30 cm, the others 1.2 degrees or less (the right in v0 and v1, the left in v2). Walking along the window (free) shows it sliding fastest and crossing in front of another.',
      check: {
        witness: SHIFT_CLICK_EACH,
        read: ({ sim }) => {
          const first = atStart({ sim: new Sim(sim.desc) });
          const depths = BARRELS.map((barrel) => behindGlass({ sim: first, barrel }));
          if (Math.max(...depths) - Math.min(...depths) < 0.2) return 3;
          const nearest = depths.indexOf(Math.min(...depths));
          // Seen from where the player starts, over the clicks: the nearest slides plainly further than either other.
          const eye = startEye({ sim });
          const slides = BARRELS.map((barrel) => sightTurn({ eye, from: first.position(barrel), to: sim.position(barrel) }));
          const others = slides.filter((_, index) => index !== nearest);
          return slides[nearest] >= 2 && slides[nearest] >= 2 * Math.max(...others) ? nearest : -1;
        },
      },
    },
    {
      id: 'right-click-first',
      kind: 'intervention',
      text: 'If you turn the middle crank one stop clockwise, as you face it, what happens?',
      options: [
        'A barrel comes a little toward the window',
        'A barrel moves a little back, away from the window',
        'The crank turns, but nothing else moves',
        'The crank will not turn that way',
      ],
      answer: 3,
      witness: 'One click of the middle crank as first found, turning it clockwise as you face it (one action): refused, "It goes no further that way", since each crank starts at the end of its travel, its rope all paid out; only anticlockwise winds in. The way is checked by Sim.clickMotion at the crank\'s grip: the handle\'s own way, which winds in, spins the wheel against the line of sight from the spawn\'s eye (cos -0.94), anticlockwise as seen, so clockwise is times -1. The same for every crank in every version.',
      check: {
        witness: ({ sim }) => [{ click: 'middle crank', times: clockwiseWay({ sim, crank: 'middle crank' }) }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return 3;
          const moved = BARRELS.filter((barrel) => visiblyMoved({ motion, body: barrel }));
          if (moved.length === 0) return visiblyMoved({ motion, body: 'middle crank shaft' }) ? 2 : -1;
          if (moved.length > 1) return -1;
          const first = atStart({ sim: new Sim(sim.desc) });
          return behindGlass({ sim, barrel: moved[0] }) < behindGlass({ sim: first, barrel: moved[0] }) ? 0 : 1;
        },
      },
    },
  ],
});
