//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge and anchor's quiz: a barge on rails along a glass-fronted harbour, warped along by an upright drum (the capstan)
// on lines to both quays, and a wheel (the windlass) whose chain runs down through a slot in the barge to an anchor in a
// rock pocket. The crux is that the anchor comes up only to a pull from straight above: heaved from the start it drags
// in under a ledge and sticks, the barge held by its lines. The versions lay the anchor 1, 2 or 3 m ahead, so where three
// clicks of the drum leave the slot, and whether the wheel's first click drags the anchor (the chain slack or not), follow.

import { add, cross, dot, length, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import type { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, defineQuiz, visiblyMoved, type Motion } from '../quiz.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';

/** Where a body stood as the room built it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }) => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/** The colour a body is drawn in: its first part's own, or else its palette's colour for its role (a worked part's). */
function drawnIn({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const palette = paletteById(sim.desc.palette);
  const own = found.parts[0].color;
  if (own !== undefined) return colourIn({ palette, colour: own });
  return found.role === 'worked' ? palette.worked : found.role === 'cargo' ? palette.cargo : palette.fixed;
}

/** The hue (degrees), lightness and spread (0 to 1: the largest channel less the smallest) of a colour like '#ef8f5a'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number; spread: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
}

/** The chain's last two points as it runs now: where it turns down through the slot in the barge, and the anchor's ring. */
function chainEnds({ sim }: { sim: Sim }) {
  const path = sim.cablePath('chain');
  return { slot: path[path.length - 2], ring: path[path.length - 1] };
}

/** How far the barge has moved along its rails since it was built, rightward positive (the room's +x is the player's
 * right as first found). */
const bargeShift = ({ sim }: { sim: Sim }): number => sim.position('barge')[0] - builtAt({ sim, body: 'barge' })[0];

/** How far the anchor has moved along the channel since it was built, rightward positive. */
const anchorShift = ({ sim }: { sim: Sim }): number => sim.position('anchor')[0] - builtAt({ sim, body: 'anchor' })[0];

/** What the anchor has done: come up (risen 0.4 m or more: it rests 0.06 m up and is housed at 0.85), lifted straight
 * up off the bottom, slid left or right (it rises a little as it slides up the pocket's floor), or stayed put (moved
 * under 1.5 cm); 'unclear' between. */
function anchorDid({ sim, motion }: { sim: Sim; motion: Motion }): 'up' | 'lifted' | 'left' | 'right' | 'stayed' | 'unclear' {
  const across = anchorShift({ sim }), rise = sim.position('anchor')[1] - builtAt({ sim, body: 'anchor' })[1];
  if (rise >= 0.4) return 'up';
  if (motion.get('anchor')!.metres < 0.015) return 'stayed';
  if (rise >= 0.1 && Math.abs(across) < 0.05) return 'lifted';
  if (across <= -SEEN.metres) return 'left';
  return across >= SEEN.metres ? 'right' : 'unclear';
}

/** How far the anchor must slide to have reached a rock wall of its pocket: each fluke's tip stands 0.2 m from the
 * lowest ledge's edge as it rests, so 0.15 m, short of the 0.24 to 0.29 m it slides before it sticks under the ledge. */
const TO_THE_WALL = 0.15;

/** Where the player's eye is as it first stands: the room's spawn, at eye height. */
const eyeOf = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/**
 * The way (a solution's signed `times`) that turns the capstan, the upright drum, clockwise seen from above, checked from
 * where the player first stands: where the line of sight from the spawn to the drum's middle meets it, on the side facing
 * the player, a click by the handle's way moves the spot (Sim.clickMotion's velocity) to the player's left, across that
 * line of sight, as a drum turning clockwise seen from above does. It is the handle's own way, +1, in every version; the
 * other way is refused from the start, the barge in its berth. A click's button says nothing of it: a left click on the
 * drum's right half, as seen, pushes that half away, the other way.
 */
function capstanClockwise({ sim }: { sim: Sim }): 1 | -1 {
  const capstan = sim.handle('capstan'), eye = eyeOf({ sim });
  const toMiddle = sub(sim.position(capstan.body), eye), sightDirection = scale(toMiddle, 1 / length(toMiddle));
  const hit = sim.firstHitAlong({ from: eye, dir: sightDirection, max: length(toMiddle) });
  if (!hit || hit.body !== capstan.body) throw new Error(`the line of sight to the capstan meets ${hit?.body ?? 'nothing'}`);
  const facing = add(eye, scale(sightDirection, hit.distance));
  const velocity = sim.clickMotion({ handleId: capstan.id, at: facing })?.velocity;
  if (!velocity) throw new Error('a click does not turn the capstan');
  const rightward = cross(sightDirection, [0, 1, 0]);
  const across = dot(velocity, rightward) / (length(velocity) * length(rightward));
  if (Math.abs(across) < 0.9) throw new Error(`the capstan's facing side does not move across the view (cos ${across.toFixed(2)})`);
  return across < 0 ? 1 : -1;
}

/**
 * The way that turns the windlass, the wheel on the barge, anticlockwise as the player faces it from where it first
 * stands: a click by the handle's way spins it (Sim.clickMotion's `spin`) about an axis pointing back along the line of
 * sight from the spawn to its face, which is toward the spawn, where a spin along that line is clockwise as seen
 * (src/play/push.ts). It is the handle's own way, +1, in every version, the way that winds the chain in; the other way is
 * refused from the start. From the spawn a left click anywhere on the wheel turns it clockwise, so it is refused.
 */
function windlassAnticlockwise({ sim }: { sim: Sim }): 1 | -1 {
  const windlass = sim.handle('windlass'), rotation = sim.rotation(windlass.body);
  const face = add(sim.position(windlass.body), rotate(rotation, windlass.at));
  const sight = sub(face, eyeOf({ sim }));
  if (dot(rotate(rotation, windlass.normal), sight) >= 0) throw new Error('the windlass\'s face is turned away from the spawn');
  const spin = sim.clickMotion({ handleId: windlass.id, at: face })?.spin;
  if (!spin) throw new Error('a click does not turn the windlass');
  const along = dot(spin, sight) / (length(spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the windlass turns across the line of sight (cos ${along.toFixed(2)})`);
  return along < 0 ? 1 : -1;
}

/** The wheel heaved in from the start, anticlockwise as the player faces it, a stop at a time until it can heave no
 * more: twenty stops, four Shift-clicks, four actions. It stalls with the anchor stuck after 2 to 14 of them, by how
 * slack the chain lies. */
const heave = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'windlass', times: 20 * windlassAnticlockwise({ sim }) }];

export default defineQuiz({
  room: 'heave-short',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option shares the slot clause, so that seamanship's housed anchor picks none out; where the barge ends
      // differs, and the room's name ("heave short") points to where the anchor lay, not to the start.
      options: [
        'Raise the anchor into the barge\'s slot, the barge back at its start',
        'Raise the anchor into the barge\'s slot, the barge at the far quay',
        'Raise the anchor into the barge\'s slot, the barge where the anchor lay',
      ],
      answer: 0,
      witness: 'The solve: the drum warps the barge over the anchor, the wheel heaves it up into the slot at the barge\'s right end (its green outline there), and the drum warps the barge back into its own outline at the start. The goal is "Raise the anchor all the way up into the slot at the barge\'s bow, then bring the barge back to where it started."',
    },
    {
      id: 'machines-colour',
      kind: 'perception',
      text: 'What colour are the upright drum and the wheel on the barge?',
      options: ['Orange', 'Blue', 'Green', 'Dark grey'],
      answer: 0,
      witness: 'The first view, in every version: the capstan at the barge\'s left end and the windlass near its right end are both orange (the sunroom palette\'s worked colour, #ef8f5a), against the tan deck and the dark grey anchor.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hues = ['capstan', 'windlass'].map((body) => hueOf({ color: drawnIn({ sim, body }) }));
          if (hues.every(({ lightness, spread }) => spread < 0.15 && lightness < 0.45)) return 3;
          if (hues.every(({ hue, spread }) => spread >= 0.25 && hue >= 10 && hue <= 45)) return 0;
          if (hues.every(({ hue, spread }) => spread >= 0.25 && hue >= 190 && hue <= 250)) return 1;
          return hues.every(({ hue, spread }) => spread >= 0.25 && hue >= 90 && hue <= 160) ? 2 : -1;
        },
      },
    },
    {
      id: 'drum-click',
      kind: 'wiring',
      // No question says which end of the barge is its bow or which side of it the anchor lies, so the words do not
      // say which way the barge goes; the first view does (the barge against the left quay, the anchor to its right). The
      // drum's way, clockwise seen from above, says nothing of it either: its two lines leave it straight out either side.
      text: 'What does turning the upright drum on the barge one stop clockwise, as seen from above, do?',
      options: [
        'It moves the barge along its rails to the right',
        'It moves the barge along its rails to the left',
        'It winds in the chain that runs down to the anchor',
        'It turns, but nothing else moves',
      ],
      answer: 0,
      witness: 'Turn the capstan one stop clockwise as seen from above (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: the side of the drum facing the spawn moves to the player\'s left across the line of sight; the other way is refused, the barge in its berth): it heaves in the line to the right-hand bollard and pays out the one to the left, and the barge runs half a metre to the right and stands there. The chain is not wound in.',
      check: {
        witness: ({ sim }) => [{ click: 'capstan', times: capstanClockwise({ sim }) }],
        read: ({ sim, motion }) => {
          const shift = bargeShift({ sim });
          if (shift >= SEEN.metres) return 0;
          if (shift <= -SEEN.metres) return 1;
          const chain = sim.desc.cables.find((cable) => cable.id === 'chain')!;
          if (sim.cableLength('chain') < chain.length - 0.05 || visiblyMoved({ motion, body: 'anchor' })) return 2;
          return 3;
        },
      },
    },
    {
      id: 'three-drum-clicks',
      kind: 'intervention',
      // Three clicks stand the slot over no version's anchor, so a count read as chosen to bring the barge over the
      // anchor ("straight down") is right in none.
      text: 'If you turn the upright drum on the barge three stops clockwise, as seen from above, how does the anchor chain then run from the barge?',
      options: [
        'Slanting down to the right, to the anchor',
        'Straight down to the anchor',
        'Slanting down to the left, to the anchor',
        'It is wound in, the anchor up at the barge',
      ],
      answer: [0, 2, 0],
      witness: 'Turn the capstan three stops clockwise as seen from above (one action, a click of three stops; +1, checked by Sim.clickMotion as for one stop): the barge runs 1.5 m to the right. In v0 (anchor 2 m ahead) the slot is still half a metre short of the anchor and the chain slants down to the right; in v1 (1 m ahead) it has passed the anchor by half a metre and the chain slants down to the left; in v2 (3 m ahead) it is 1.5 m short and the chain slants down to the right.',
      check: {
        witness: ({ sim }) => [{ click: 'capstan', times: 3 * capstanClockwise({ sim }) }],
        read: ({ sim }) => {
          if (sim.position('anchor')[1] - builtAt({ sim, body: 'anchor' })[1] >= 0.4) return 3;
          const { slot, ring } = chainEnds({ sim });
          // The anchor's ring half a metre or more off either side of the slot, or under it: binned at 0.2 and 0.3 m.
          const off = ring[0] - slot[0];
          if (Math.abs(off) < 0.2) return 1;
          if (off >= 0.3) return 0;
          return off <= -0.3 ? 2 : -1;
        },
      },
    },
    {
      id: 'wheel-once',
      kind: 'intervention',
      // The barge is an option, so that a reading of it as rolling on its rails more easily than the anchor drags (or
      // seamanship's vessel drawn up to its anchor) points to the barge drawn along, which its lines hold in every version.
      text: 'If you turn the wheel on the barge one stop anticlockwise, as you face it, what do the barge and the anchor do?',
      options: [
        'The barge and the anchor both stay put',
        'The barge is drawn a little along its rails',
        'The anchor slides a little to the left',
        'The anchor slides a little to the right',
        'The anchor lifts up off the bottom',
      ],
      answer: [0, 0, 2],
      witness: 'Turn the windlass one stop anticlockwise as you face it (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: its spin points back along the line of sight from the spawn to its face; the other way is refused from the start, and from the spawn a left click anywhere on the wheel turns it clockwise, so it is refused): it winds in 15 cm of chain. The chain is as long in every version, so it lies slack to the nearer anchors: in v0 (about 1 m slack) and v1 (1.8 m) the anchor does not move; in v2 (3 cm slack) the anchor is dragged 7 cm to the left, up the pocket\'s floor. The barge does not move in any, held both ways by the capstan\'s two lines.',
      check: {
        witness: ({ sim }) => [{ click: 'windlass', times: windlassAnticlockwise({ sim }) }],
        read: ({ sim, motion }) => {
          const did = anchorDid({ sim, motion });
          if (visiblyMoved({ motion, body: 'barge' })) return did === 'stayed' ? 1 : -1;
          return did === 'stayed' ? 0 : did === 'left' ? 2 : did === 'right' ? 3 : did === 'lifted' ? 4 : -1;
        },
      },
    },
    {
      id: 'heave-from-start',
      kind: 'hidden',
      // The trap, and what holds: the anchor caught by the rock, the barge by the drum's lines. Seamanship (heaving in
      // draws a vessel up to its anchor, which holds) points to the barge being drawn along, a plain reading of the wheel
      // to the anchor coming up; the right option has a mirror, and no question says which side of the barge the anchor
      // lies.
      text: 'If you keep turning the wheel on the barge anticlockwise, as you face it, what happens?',
      options: [
        'The anchor comes straight up, the barge staying put',
        'The barge is drawn along, the anchor staying put',
        'The anchor slides left to the rock wall, and sticks',
        'The anchor slides right to the rock wall, and sticks',
        'The barge is drawn along, then the anchor comes up',
      ],
      answer: 2,
      witness: 'Heave the windlass in from the start, anticlockwise as you face it (+1, checked by Sim.clickMotion as for one stop), Shift-click by Shift-click (four actions): once the slack is in, the slanting chain drags the anchor a quarter metre or so (0.24 to 0.29 m) left and up the pocket\'s floor until a fluke is in under the lowest ledge of the left rock wall, and there it sticks and the windlass stalls, in every version (the barge stands short of the anchor in all three). The barge does not move (under 1 cm), held both ways by the capstan\'s two lines, which pull harder than the windlass can.',
      check: {
        witness: heave,
        read: ({ sim, motion }) => {
          const did = anchorDid({ sim, motion }), across = anchorShift({ sim });
          if (visiblyMoved({ motion, body: 'barge' })) return did === 'stayed' ? 1 : did === 'up' ? 4 : -1;
          if (did === 'up') return 0;
          if (did === 'left' && across <= -TO_THE_WALL) return 2;
          return did === 'right' && across >= TO_THE_WALL ? 3 : -1;
        },
      },
    },
  ],
});
