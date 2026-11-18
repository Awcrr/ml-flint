//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch cover crane's quiz: a red carriage clicked along a beam 3 m up, a drum under it winding a crane hook, a blue
// hatch cover of two leaves hinged along their top faces on trestles, a ring on the floor for each leaf's legs, a purple
// spreader bar on a rack, and a grey coaming across the room. The crux is that both rings on the crane hook squeeze the
// lugs together below the hinge and fold the cover into a tent, while the hinge never folds the other way, so plumb legs
// (the spreader's) lift it flat. One version, so no answer follows the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, turned, type Motion } from '../quiz.ts';

/** The player's right as first found, along the floor: square to the way the spawn looks (the room's +x, near enough). */
function rightOf({ sim }: { sim: Sim }): [number, number] {
  const { at, look } = sim.desc.spawn;
  const ahead = [look[0] - at[0], look[2] - at[1]];
  const size = Math.hypot(ahead[0], ahead[1]);
  // Ahead turned a quarter turn to the right: (x, z) to (-z, x), so that looking along -z the right is +x.
  return [-ahead[1] / size, ahead[0] / size];
}

/** Where a body stood as the room was first found. */
const startOf = ({ sim, body }: { sim: Sim; body: string }): Vec3 => atStart({ sim: new Sim(sim.desc) }).position(body);

// What pushing either of the crane's two handles one stop away from you does, asked of each in the same words, so that
// neither question marks its handle by its options. The handles are named only by where they are on the carriage, never
// as a crank or by the drum, nor as upper and lower (the lower nearer the hook), so that their names do not say which
// winds the hook; and their way only as pushed away, never turned or slid, nor by a mouse button, since a click pushes
// a part at the spot clicked (src/play/push.ts), so which way it goes is the spot's, not the button's.
const CLICK = [
  'The carriage runs right along the beam',
  'The carriage runs left along the beam',
  'The hook winds up toward the carriage',
  'The hook winds down toward the floor',
];
/** Which of CLICK's options a click left: the carriage run along the beam (the player's right or left), or the hook
 * wound up or down under it; -1 for both or neither. */
const clickOption = ({ sim }: { sim: Sim }): number => {
  const carriageFrom = startOf({ sim, body: 'trolley' }), hookFrom = startOf({ sim, body: 'crane hook' });
  const carriageNow = sim.position('trolley'), hookNow = sim.position('crane hook');
  const [rightX, rightZ] = rightOf({ sim });
  const along = (carriageNow[0] - carriageFrom[0]) * rightX + (carriageNow[2] - carriageFrom[2]) * rightZ;
  const rise = hookNow[1] - hookFrom[1];
  const ran = Math.abs(along) >= SEEN.metres, wound = Math.abs(rise) >= SEEN.metres;
  if (ran === wound) return -1;
  if (ran) return along > 0 ? 0 : 1;
  return rise > 0 ? 2 : 3;
};

/**
 * Where each crane handle is gripped, from its point on its body (HandleDef.at), in that body's coordinates, as
 * src/view/handles.ts draws it: the hoist's crank by its knob, its arm hanging from its hub at the drum's right end (as
 * the first view shows), 0.085 m out from the end and 0.135 m below the hub; the trolley's T-handle by its bar, 0.075 m
 * out from the carriage's front plate.
 */
const GRIP: Record<'hoist' | 'trolley', Vec3> = { hoist: [0.085, -0.135, 0], trolley: [0, 0, 0.075] };

/**
 * The way to click a crane handle (a solution's signed `times`) that pushes its grip away from the player where they
 * first stand (the room's spawn, at eye height): the grip's velocity, as Sim.clickMotion gives it for a click by the
 * handle's way, against the line of sight from the eye to the grip, and plainly along it (SIGHT_SQUARE), so that a
 * plain click on the grip, a push, works it that way too (src/play/push.ts).
 */
function awayFromYou({ sim, handle }: { sim: Sim; handle: 'hoist' | 'trolley' }): 1 | -1 {
  const { id, body, at } = sim.handle(handle);
  const grip = add(sim.position(body), rotate(sim.rotation(body), add(at, GRIP[handle])));
  const motion = sim.clickMotion({ handleId: id, at: grip });
  if (!motion) throw new Error(`a click does not move the ${handle}'s grip`);
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(grip, eye);
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the ${handle}'s grip moves across the line of sight (cos ${away.toFixed(2)})`);
  return away > 0 ? 1 : -1;
}

// How the blue cover's two leaves stand, by their turns about the room's z axis, which points at the player as first
// found: the left leaf turned positive (its outer edge down) and the right negative fold the cover with its middle up,
// a tent; the other way, which the hinge's stop at flat refuses, with its middle down, a V. Both turned alike tilt it
// as one flat piece, its left side up for a negative turn.
const leafTurns = ({ sim }: { sim: Sim }): { left: number; right: number; fold: number; tilt: number } => {
  const left = turned({ sim, body: 'left leaf', axis: [0, 0, 1] }), right = turned({ sim, body: 'right leaf', axis: [0, 0, 1] });
  return { left, right, fold: left - right, tilt: (left + right) / 2 };
};

/** Whether neither leaf moved visibly over the witness. */
const coverStill = ({ motion }: { motion: Motion }): boolean =>
  ['left leaf', 'right leaf'].every((leaf) => motion.get(leaf)!.metres < SEEN.metres && motion.get(leaf)!.degrees < SEEN.degrees);

/** How far a body has risen since the room was first found. */
const risen = ({ sim, body }: { sim: Sim; body: string }): number => sim.position(body)[1] - startOf({ sim, body })[1];

/** A ring taken from the floor and set on the crane hook as it first hangs, a little to one side of its bowl so that
 * the second ring is aimed at the bowl's free place (the two sit side by side in it): two actions. */
const ontoHook = ({ sim, ring, aside }: { sim: Sim; ring: 'left ring' | 'right ring'; aside: number }): SolutionStep[] => {
  const hook = sim.position('crane hook');
  return [{ take: ring }, { put: ring, at: [hook[0] + aside, hook[1], hook[2]] }];
};

export default defineQuiz({
  room: 'spreader-bar',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two places by two ways round, so that a panel being a box's lid picks out two options, not one: which way round
      // it goes is shown only by the outline in the first view, whose middle line runs front to back as the panel's does.
      options: [
        'Lay the blue panel over the grey box, its middle line front to back',
        'Lay the blue panel over the grey box, its middle line side to side',
        'Lower the blue panel into the grey box, its middle line front to back',
        'Lower the blue panel into the grey box, its middle line side to side',
      ],
      answer: 0,
      witness: 'The first view and the solve: the cover\'s outline lies flat on top of the coaming (the grey box at the right), its two leaves side by side across the view so that the line between them runs front to back, as it does on the cover itself, and balloons fall when both leaves lie in it. The goal is "Lay the hatch cover flat over the hatch, in its outline."',
      // The two leaves' outlines: over the box if they lie at its top, into it if low inside it; and the middle line
      // between them runs front to back if the leaves stand side by side along the player's right.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outlineOf = (leaf: string) => sim.desc.outlines.find((outline) => outline.body === leaf)!.at;
          const left = outlineOf('left leaf'), right = outlineOf('right leaf');
          const middle = [0, 1, 2].map((axis) => (left[axis] + right[axis]) / 2);
          const box = sim.bounds('coaming');
          const overBox = middle[0] > box.min[0] && middle[0] < box.max[0] && middle[2] > box.min[2] && middle[2] < box.max[2];
          if (!overBox) return -1;
          // On top: above the box's half height (the outline 2 cm over its walls' top); into it: below, toward its floor.
          const onTop = middle[1] > (box.min[1] + box.max[1]) / 2;
          const [rightX, rightZ] = rightOf({ sim });
          const apart = [right[0] - left[0], right[2] - left[2]];
          const across = Math.abs(apart[0] * rightX + apart[1] * rightZ) / Math.hypot(apart[0], apart[1]);
          const frontToBack = across > 0.8, sideToSide = across < 0.6;
          if (!frontToBack && !sideToSide) return -1;
          return (onTop ? 0 : 2) + (frontToBack ? 0 : 1);
        },
      },
    },
    {
      id: 'bar-colour',
      kind: 'perception',
      text: 'What colour is the long bar lying on the wooden rack behind the blue panel?',
      options: ['Purple', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view: the spreader bar on its rack behind the cover, a mauve purple (#c07fc0), its dark hooks hanging from its ends.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const bar = sim.desc.bodies.find((body) => body.id === 'spreader bar')!;
          const colour = colourIn({ palette: paletteById(sim.desc.palette), colour: bar.parts[0].color! });
          const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
          const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
          if (spread < 0.1) return -1;
          const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
          const hue = (sector * 60 + 360) % 360;
          // #c07fc0 (hue 300) shows a mauve purple in the first view.
          if (hue >= 260 && hue <= 330) return 0;
          if (hue < 20 || hue > 340) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      text: 'If you push the handle at the right end of the red carriage one stop away from you, what happens?',
      options: CLICK,
      answer: 2,
      witness: 'The hoist, the crank at the right end of the drum under the carriage, worked one stop with its knob, hanging below its hub in the first view, going away from the player (one action): the handle\'s own way, as Sim.clickMotion at the knob says against the line of sight from the spawn\'s eye (cos 0.87), so a plain click on the knob, a push, does it (one above the axis goes the other way). The drum turns a quarter turn and the crane hook rises 15 cm; the carriage stays where it is.',
      check: { witness: ({ sim }) => [{ click: 'hoist', times: awayFromYou({ sim, handle: 'hoist' }) }], read: clickOption },
    },
    {
      id: 't-handle-click',
      kind: 'wiring',
      text: 'If you push the handle on the front of the red carriage one stop away from you, what happens?',
      options: CLICK,
      answer: 1,
      witness: 'The trolley, the T-handle on the carriage\'s front plate, facing the player, worked one stop with it going away from the player (one action): against the handle\'s own way, as Sim.clickMotion at its bar says against the line of sight from the spawn\'s eye (cos -0.51 the handle\'s way, the beam running off to the left), so a plain click anywhere on the carriage, a push, does it. The carriage runs 30 cm left along the beam, away from the coaming, the hook going with it at the same height. (Asked of a left click before, the check played the handle\'s way, right, which only a pull does.)',
      check: { witness: ({ sim }) => [{ click: 'trolley', times: awayFromYou({ sim, handle: 'trolley' }) }], read: clickOption },
    },
    {
      id: 'both-rings-on-hook',
      kind: 'intervention',
      text: 'If you hang both rings on the crane hook, what does the blue panel do?',
      options: [
        'It folds at the middle, the middle rising like a tent',
        'It folds at the middle, the middle sagging into a V',
        'It lifts level off its trestles, staying flat',
        'It stays lying flat on its trestles',
      ],
      answer: 0,
      witness: 'Both rings taken and set on the crane hook as it first hangs (four actions). The legs, 1.06 m, do not reach from the lugs to the hook at its first height, so their pull, sloping in at about 60 degrees, squeezes the lugs together below the hinge: the cover folds about 30 degrees into a tent on the trestles before the hook is wound at all, its middle up some 20 cm. (The header says it folds "as the hook rises"; in the simulator it starts as soon as the second ring goes on.) Wound up, it closes to a right-angled tent.',
      check: {
        witness: ({ sim }) => [...ontoHook({ sim, ring: 'left ring', aside: -0.03 }), ...ontoHook({ sim, ring: 'right ring', aside: 0.05 })],
        read: ({ sim, motion }) => {
          const { fold, tilt } = leafTurns({ sim });
          if (fold >= 10) return 0;
          if (fold <= -10) return 1;
          if (coverStill({ motion })) return 3;
          const lifted = ['left leaf', 'right leaf'].every((leaf) => risen({ sim, body: leaf }) >= SEEN.metres);
          return lifted && Math.abs(fold) < 3 && Math.abs(tilt) < SEEN.degrees ? 2 : -1;
        },
      },
    },
    {
      id: 'one-ring-wound-up',
      kind: 'hidden',
      text: 'If you hang one ring on the crane hook, then wind the hook well up, what does the blue panel do?',
      options: [
        'The ring\'s half swings up at the middle; the other half lies still',
        'The whole panel tilts up on the ring\'s side, without folding',
        'Nothing: the ring is pulled off the hook and drops',
        'Nothing: the hook stalls, the panel too heavy to lift',
      ],
      answer: 1,
      witness: 'One ring set on the crane hook, then the hoist Shift-clicked up five stops (three actions): that leaf\'s edge is lifted, but the hinge on the top faces stops at flat that way, so the whole cover tips up some 20 degrees on that side as one flat piece, sliding the other way along the trestles until its far lugs rest on the floor past their end.',
      check: {
        witness: ({ sim }) => [...ontoHook({ sim, ring: 'left ring', aside: -0.03 }), { click: 'hoist', times: 5 }],
        // The left ring's: its leaf's outer edge lifted is a negative turn of that leaf.
        read: ({ sim, motion }) => {
          const { left, right, fold, tilt } = leafTurns({ sim });
          if (left <= -SEEN.degrees && Math.abs(right) < 3) return 0;
          if (Math.abs(fold) < 3 && tilt <= -SEEN.degrees) return 1;
          if (!coverStill({ motion })) return -1;
          // The cover left lying: the ring gone from the hook's bowl, or the hook held down under it.
          const onHook = ['crane hook left', 'crane hook right'].some((seat) => sim.seated(seat) === 'left ring');
          if (!onHook) return 2;
          return risen({ sim, body: 'crane hook' }) < SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'hook-lowest',
      kind: 'hidden',
      text: 'If you wind the crane hook down as far as it will go, where does it stop?',
      // Two stops just above something, the floor by the rings as well as the panel, so that a hook made to stop
      // short of crushing what is under it, near the rings, picks out two options, not the right one alone.
      options: ['Just above the floor, by the rings', 'Just above the blue panel', 'Resting on the blue panel', 'Where it first hangs, no lower'],
      answer: 1,
      witness: 'The hoist right-clicked down (one action, a Shift-click): two stops, 30 cm, and it goes no further that way, its bowl 0.62 m up and its lowest point about 10 cm over the cover\'s top, so the rings on the floor must be carried up to it.',
      check: {
        witness: [{ click: 'hoist', times: -5 }],
        tolerant: true,
        read: ({ sim }) => {
          const dropped = startOf({ sim, body: 'crane hook' })[1] - sim.position('crane hook')[1];
          if (dropped < SEEN.metres) return 3;
          const lowest = sim.bounds('crane hook').min[1];
          if (lowest < 0.1) return 0;
          const panelTop = Math.max(sim.bounds('left leaf').max[1], sim.bounds('right leaf').max[1]);
          const gap = lowest - panelTop;
          if (gap < SEEN.metres) return 2;
          return gap < 0.35 ? 1 : -1;
        },
      },
    },
  ],
});
