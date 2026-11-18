//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Viaduct and tow lane's quiz: a crank at the back drives a rack whose head pushes two dark caps along two stone ledges
// and on onto planks laid out from the ledges' ends, and a cart on rails tows a grey block on a chain along a lane
// under the planks into its outline under the left one. The crux is that the planks' far ends must be held up from the
// low platform beyond the lane, where only a low wooden block fits, since a block in the lane stops the grey block. The
// versions change which blocks are low (the widest, both narrow ones, or the far-right one), so what a plank does laid
// over each block, on the platform or in the lane, follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { add, cross, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, tryPlay, turned, visiblyMoved } from '../quiz.ts';

// Where the room's build sets things (src/rooms/viaduct-and-tow-lane.ts): the ledges 40 cm either side of the rack, and
// the lane's middle, halfway between the curb and the footing.
const STATION_X = 0.4;
const LANE_Z = -1.05;

/** Where a seat takes what is set in it, by its name in the room's build. */
const seatAt = ({ sim, seat }: { sim: Sim; seat: string }): Vec3 => {
  const found = sim.desc.seats.find((candidate) => candidate.name === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
};

/** A wooden block set down at a point (in a footing seat or in the lane), then a plank laid on a ledge's corbel: four
 * actions. */
const blockThenPlank = ({ sim, block, at, plank, corbel }: { sim: Sim; block: string; at: Vec3; plank: string; corbel: string }): SolutionStep[] => [
  { take: block }, { put: block, at },
  { take: plank }, { put: plank, at: seatAt({ sim, seat: corbel }) },
];

// What a plank laid out from a ledge's end does over a block: lies level on it (a post in the lane, a low block on the
// platform), tips down onto it (a low block in the lane: about 9 degrees), or is refused ("in the way"), the block too
// tall under it. Asked of three blocks in the same words, so that no question marks one block as the answer.
const PLANK = ['It lies level on the block', 'It tips down until it rests on the block', 'It will not go down over the block'];
/** Which of PLANK's options a block-then-plank witness left. A plank with nothing under its far end tips about 16
 * degrees onto the platform, so one resting on a block tilts between 4 and 13 degrees. */
const plankOption = ({ sim, plank, refused }: { sim: Sim; plank: string; refused: number[] }): number => {
  // The plank's put is the witness's last step (index 3); a refusal of any other step is no option.
  if (refused.length === 1 && refused[0] === 3 && sim.held() === plank) return 2;
  if (refused.length) return -1;
  if (sim.position(plank)[1] < 0.3) return -1;
  const tilt = Math.abs(turned({ sim, body: plank, axis: [1, 0, 0] }));
  if (tilt < 2) return 0;
  return tilt >= 4 && tilt < 13 ? 1 : -1;
};

/** Where the player first stands, at eye height: the room's spawn. */
const eyeAtStart = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/** Where a handle stands on its part, in the room. */
const handleSpot = ({ sim, name }: { sim: Sim; name: string }): Vec3 => {
  const handle = sim.handle(name);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
};

/**
 * The way to click the crank (a solution's signed `times`) that turns it with its top going away from the player where
 * it first stands (the room's spawn, at eye height): the velocity of the top of the crank's shaft, as Sim.clickMotion
 * gives it for a click by the handle's way, against the line of sight from the eye to that spot. By its top, not
 * clockwise or not: the shaft lies across the view, so the crank is seen side on, its top plainly going away or nearer.
 */
const crankTopAway = ({ sim }: { sim: Sim }): 1 | -1 => {
  const crank = sim.handle('crank');
  const shaftEnd = handleSpot({ sim, name: 'crank' });
  // The shaft's top: where a line straight down just inside the shaft's end meets it.
  const from: Vec3 = [shaftEnd[0] - 0.02, shaftEnd[1] + 0.5, shaftEnd[2]];
  const hit = sim.firstHitAlong({ from, dir: [0, -1, 0], max: 1 });
  if (!hit || hit.body !== crank.body) throw new Error(`a look down at the crank's top meets ${hit?.body ?? 'nothing'}`);
  const top: Vec3 = [from[0], from[1] - hit.distance, from[2]];
  const motion = sim.clickMotion({ handleId: crank.id, at: top });
  if (!motion) throw new Error('a click does not move the crank\'s top');
  const sight = sub(top, eyeAtStart({ sim }));
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the crank's top moves across the line of sight (cos ${away.toFixed(2)})`);
  return away > 0 ? 1 : -1;
};

/**
 * The way to click the cart that slides it to the left as the player first sees it: its handle's velocity, as
 * Sim.clickMotion gives it for a click by the handle's way, against the view's right there (the line of sight from the
 * spawn's eye to the handle, crossed with up). The track runs across the view, so the cart plainly goes left or right.
 */
const cartLeft = ({ sim }: { sim: Sim }): 1 | -1 => {
  const cart = sim.handle('carriage');
  const spot = handleSpot({ sim, name: 'carriage' });
  const motion = sim.clickMotion({ handleId: cart.id, at: spot });
  if (!motion) throw new Error('a click does not move the cart');
  const sight = sub(spot, eyeAtStart({ sim }));
  const toward = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(toward) >= SIGHT_SQUARE) throw new Error(`the cart moves along the line of sight (cos ${toward.toFixed(2)})`);
  return dot(motion.velocity, cross(sight, [0, 1, 0])) < 0 ? 1 : -1;
};

/** The hue of a colour like '#e0736f', in degrees. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

/** A body's colour as the view draws its first part: the part's own colour, or its body's role's (src/view/scene.ts). */
const drawnColour = ({ sim, body }: { sim: Sim; body: string }): string => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const palette = paletteById(sim.desc.palette);
  const first = found.parts[0];
  if (first.color !== undefined) return colourIn({ palette, colour: first.color });
  const byRole: Record<string, string> = { fixed: palette.fixed, worked: palette.worked, loose: palette.accents[2], cargo: palette.cargo };
  return byRole[found.role ?? ''] ?? '';
};

export default defineQuiz({
  room: 'viaduct-and-tow-lane',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two places for the caps by two for the grey block, so that no option says the caps must all be moved, which
      // with a single crank would give away "both caps" as what one click moves.
      options: [
        'Both caps on the laid planks, the grey block under the left plank',
        'Both caps on the laid planks, the grey block under the right plank',
        'Both caps still on the ledges, the grey block under the left plank',
        'Both caps still on the ledges, the grey block under the right plank',
      ],
      answer: 0,
      witness: 'The solve: the planks laid level over low blocks on the platform (or one on a post in the lane once the grey block is past it), eight crank clicks push both caps into their outlines on the planks, and fifteen cart clicks tow the grey block into its outline in the lane under the left plank. The goal is "Leave both caps in their outlines on the slabs and the cargo in its outline in the lane."',
    },
    {
      id: 'gear-colour',
      kind: 'perception',
      text: 'What colour is the large toothed wheel above the ledges at the back?',
      options: ['Red', 'Blue', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the gear stands upright between the two ledges, coral red like its axle, the crank and the rack (the palette\'s worked colour, #e0736f).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: drawnColour({ sim, body: 'gear' }) });
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 190 && hue < 250) return 1;
          if (hue >= 40 && hue < 70) return 2;
          return hue >= 90 && hue < 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-back',
      kind: 'wiring',
      text: 'If you turn the crank at the back one stop, its top going away from you as you first stand, what does turning it a stop back then do?',
      // Not which caps one left click moves: asked so, the goal's "both caps on the laid planks" and a single crank
      // would give away "both". Here no option singles out a cap, and two of the three leave the caps put.
      options: ['Turns the crank back; the dark caps stay where they are', 'Turns the crank back, and the dark caps slide back with it', 'Nothing: the crank will not turn back that way'],
      answer: 0,
      witness: 'Two stops of the crank (two actions). The first, its top going away from the player at the start, is the handle\'s own way, as Sim.clickMotion at the top of the crank\'s shaft says against the line of sight from the spawn\'s eye (cos 0.99, the shaft lying across the view): it turns the gear a stop and runs the rack 9 cm toward the player, its head pushing both caps about 8 cm along their ledges. The stop back turns the gear and the rack back to where they started, and the caps stay where they were pushed, since the head only pushes.',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: crankTopAway({ sim }) }],
        read: ({ sim, motion }) => {
          const caps = ['left cap', 'right cap'];
          // The first stop pushed both caps along their ledges, 69 cm up; the stop back is the question.
          if (!caps.every((cap) => visiblyMoved({ motion, body: cap }) && sim.position(cap)[1] > 0.6)) return -1;
          const pushedTo = caps.map((cap) => sim.position(cap)[2]);
          const away = crankTopAway({ sim: atStart({ sim: new Sim(sim.desc) }) });
          const back = tryPlay({ sim, steps: [{ click: 'crank', times: -away }] });
          if (back.refused.length) return 2;
          if (!visiblyMoved({ motion: back.motion, body: 'gear' })) return -1;
          // The player faces the room's -z, the back wall: a cap that slid back went toward it.
          const slidBack = caps.map((cap, index) => visiblyMoved({ motion: back.motion, body: cap }) && sim.position(cap)[2] < pushedTo[index]);
          if (slidBack.every(Boolean)) return 1;
          return caps.some((cap) => visiblyMoved({ motion: back.motion, body: cap })) ? -1 : 0;
        },
      },
    },
    {
      id: 'cart-tows',
      kind: 'wiring',
      text: 'If you slide the cart on the dark rails one stop to the left, where does the grey block go?',
      // Two ways along the lane and two of its not moving, each named by a thing, not a side: block-in-lane's "towed"
      // says the grey block goes along the lane, which ruled out the options across it, and a side would echo the
      // text's "to the left".
      options: ['Along the lane, toward the rack of planks', 'Along the lane, toward the widest wooden block', 'Nowhere: the chain goes slack', 'Nowhere: the cart will not go that way'],
      answer: 0,
      witness: 'One stop of the cart to the left as the player first sees it (one action): the handle\'s own way, as Sim.clickMotion at the cart\'s handle says against the view\'s right there, the line of sight from the spawn\'s eye crossed with up (cos -0.99; the track runs across the view). The chain from its front pulls the grey block, parked at the lane\'s right end, about 7 cm along the lane toward its left end and the rack of planks by the left wall beyond it.',
      check: {
        tolerant: true,
        witness: ({ sim }) => [{ click: 'carriage', times: cartLeft({ sim }) }],
        read: ({ sim, motion, refused }) => {
          if (refused.length) return 3;
          if (!visiblyMoved({ motion, body: 'cargo' })) return visiblyMoved({ motion, body: 'carriage' }) ? 2 : -1;
          const start = atStart({ sim: new Sim(sim.desc) }).position('cargo'), now = sim.position('cargo');
          const across = now[0] - start[0], toward = now[2] - start[2];
          // The player faces the room's -z, with +x on the right; the lane runs along x, the rack of planks beyond its
          // left end and the widest wooden block beyond its right. A grey block that went across the lane is no option.
          if (Math.abs(across) < SEEN.metres || Math.abs(toward) >= Math.abs(across)) return -1;
          return across < 0 ? 0 : 1;
        },
      },
    },
    {
      id: 'widest-on-platform',
      kind: 'intervention',
      text: 'If you stand the widest wooden block on the middle of the low platform, then lay a plank out from the left ledge, what does the plank do?',
      options: PLANK,
      answer: [0, 2, 2],
      witness: 'Four actions: the widest block into the platform\'s middle square, then a plank from the rack onto the left ledge\'s corbel. In v0 the block is low (43 cm on the 16 cm platform) and the plank lies level on it; in v1 (60 cm) and v2 (76 cm) it is too tall and the plank is refused ("in the way").',
      check: {
        tolerant: true,
        witness: ({ sim }) => blockThenPlank({ sim, block: 'wide upright', at: seatAt({ sim, seat: 'footing middle' }), plank: 'slab 1', corbel: 'left corbel' }),
        read: ({ sim, refused }) => plankOption({ sim, plank: 'slab 1', refused }),
      },
    },
    {
      id: 'second-left-on-platform',
      kind: 'intervention',
      text: 'If you stand the second wooden block from the left on the platform, in line with the left ledge, then lay a plank out from that ledge, what does the plank do?',
      options: PLANK,
      answer: [2, 0, 2],
      witness: 'Four actions: the second block from the left into the platform\'s left square, then a plank onto the left ledge\'s corbel. In v0 and v2 the block is a 60 cm post, too tall on the platform, and the plank is refused; in v1 it is low (43 cm) and the plank lies level on it.',
      check: {
        tolerant: true,
        witness: ({ sim }) => blockThenPlank({ sim, block: 'narrow upright 1', at: seatAt({ sim, seat: 'footing left' }), plank: 'slab 1', corbel: 'left corbel' }),
        read: ({ sim, refused }) => plankOption({ sim, plank: 'slab 1', refused }),
      },
    },
    {
      id: 'far-right-in-lane',
      kind: 'intervention',
      text: 'If you stand the far-right wooden block in the lane, in line with the right ledge, then lay a plank out from that ledge, what does the plank do?',
      options: PLANK,
      answer: [0, 1, 1],
      witness: 'Four actions: the far-right block stood in the lane in front of the right ledge, just left of the parked grey block, then a plank onto the right ledge\'s corbel. In v0 the block is a 60 cm post, reaching exactly from the lane\'s floor to the plank, which lies level on it (the trap); in v1 and v2 it is a low 43 cm block and the plank tips about 9 degrees down onto it.',
      check: {
        tolerant: true,
        witness: ({ sim }) => blockThenPlank({ sim, block: 'narrow upright 2', at: [STATION_X, 0, LANE_Z], plank: 'slab 2', corbel: 'right corbel' }),
        read: ({ sim, refused }) => plankOption({ sim, plank: 'slab 2', refused }),
      },
    },
    {
      id: 'block-in-lane',
      kind: 'hidden',
      text: 'If a wooden block stands in the lane, what happens when the grey block is towed into it?',
      options: ['The grey block stops against it', 'The grey block shoves it along the lane', 'The grey block slides past beside it', 'The grey block knocks it over'],
      answer: 0,
      witness: 'Four actions: the second block from the left stood in the middle of the lane, then the cart left-clicked ten times. The grey block comes about 40 cm along and stops against the wooden block, and the cart stalls: the lane leaves no room beside a block, and the blocks are too heavy for the cart to shove.',
      check: {
        witness: [{ take: 'narrow upright 1' }, { put: 'narrow upright 1', at: [0, 0, LANE_Z] }, { click: 'carriage', times: 10 }],
        read: ({ sim, motion }) => {
          const block = sim.position('narrow upright 1'), cargo = sim.position('cargo');
          // The block was set down at the lane's middle: tipped, or moved off that spot, it was knocked or shoved.
          const tipped = [[1, 0, 0], [0, 0, 1]].some((axis) => Math.abs(turned({ sim, body: 'narrow upright 1', axis: axis as Vec3 })) > 20);
          if (tipped) return 3;
          if (Math.hypot(block[0], block[2] - LANE_Z) > SEEN.metres) return 1;
          // The grey block (30 cm) is past once it is left of the wooden block (32 cm wide).
          if (cargo[0] < block[0]) return 2;
          const gap = (cargo[0] - 0.15) - (block[0] + 0.16);
          return visiblyMoved({ motion, body: 'cargo' }) && gap < 0.05 ? 0 : -1;
        },
      },
    },
  ],
});
