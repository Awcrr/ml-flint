//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gate and windlass's quiz: a heavy oak gate standing on a stone step in a gatehouse, a windlass on top wound to the
// gate's top, and a plank, a round block and an iron weight on the floor. The crux is that the windlass pulls only so
// hard and stalls once its rope is taut, while the loose parts are a lever: the block before the gate, the plank on it
// through the gap under the gate, the weight on its outer end. The versions change the weight (24 or 81 kg), how high
// the outline floats and how far the gate can rise, which tell only once the lever is laid, six actions.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, type Motion, turned } from '../quiz.ts';

/** The windlass's drum turns about the room's -x axis, a turn by the handle's own way winding the rope in (a positive
 * turn, the drum's top going toward the back wall); it is built unturned, so its turn as built is its turn from the
 * start. */
const DRUM_AXIS: [number, number, number] = [-1, 0, 0];

/**
 * The way (a solution's signed `times`) that turns the windlass so the top of its drum goes away from the player as it
 * first stands, the spawn at eye height, facing the gatehouse: a click by the handle's way moves the drum's top as
 * Sim.clickMotion's `velocity` says, and that is away where it runs along the line of sight from the eye to the top,
 * plainly (within 60 degrees of it), the drum's axle lying across that line. It is the handle's own way, +1, in every
 * version, the rope winding in on the drum's front. A click's button says nothing of it, since a click pushes the drum
 * at the spot clicked (src/play/push.ts): a left click on its top turns it this way, and one on its underside the other.
 */
function topAwayWay({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('windlass');
  const shape = sim.desc.bodies.find((body) => body.id === handle.body)!.parts[0].shape;
  if (shape.kind !== 'cylinder') throw new Error('the windlass\'s drum is no cylinder');
  const top = add(sim.position(handle.body), rotate(sim.rotation(handle.body), [0, shape.radius, 0]));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(top, eye);
  const velocity = sim.clickMotion({ handleId: handle.id, at: top })?.velocity;
  if (!velocity || length(velocity) === 0) throw new Error('the windlass does not turn');
  const along = dot(velocity, sight) / (length(velocity) * length(sight));
  if (Math.abs(along) < 0.5) throw new Error('the windlass\'s top does not move plainly toward or away from the spawn');
  return along > 0 ? 1 : -1;
}

/** The rope from the windlass to the gate's top: the room's cable that ends on the gate. */
const gateRope = ({ sim }: { sim: Sim }): string => {
  const rope = sim.desc.cables.find((cable) => cable.points.some((point) => point.body === 'gate'));
  if (!rope) throw new Error('no rope to the gate');
  return rope.id;
};

/** How much slack the rope to the gate has (metres): its length less the path it runs now. It hangs 5 cm slack as
 * first found, and none once the windlass has wound it taut. */
const ropeSlack = ({ sim }: { sim: Sim }): number => {
  const rope = gateRope({ sim });
  const path = sim.cablePath(rope);
  const pathLength = path.slice(1).reduce((sum, point, index) => sum + Math.hypot(
    point[0] - path[index][0], point[1] - path[index][1], point[2] - path[index][2]), 0);
  return sim.cableLength(rope) - pathLength;
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#c85f52'. */
const hueOf = ({ colour }: { colour: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

/** The colour the windlass's drum is drawn in: its own, or its role's in the room's palette (src/view/scene.ts). */
const drumColour = ({ sim }: { sim: Sim }): string | null => {
  const drum = sim.desc.bodies.find((body) => body.id === 'windlass');
  if (!drum) throw new Error('no windlass');
  const palette = paletteById(sim.desc.palette);
  const given = drum.parts[0].color;
  if (given !== undefined) return colourIn({ palette, colour: given });
  return drum.role === 'worked' ? palette.worked : null;
};

/** How far the gate rose over a witness (metres, a fall negative): its height now less its height in a fresh room come
 * to rest as the player first finds it. It slides only up and down. */
const gateRise = ({ sim }: { sim: Sim }): number =>
  sim.position('gate')[1] - atStart({ sim: new Sim(sim.desc) }).position('gate')[1];

/** How far the plank leans from level (degrees), about either of the room's level axes. */
const plankTilt = ({ sim }: { sim: Sim }): number => Math.max(
  Math.abs(turned({ sim, body: 'plank', axis: [1, 0, 0] })), Math.abs(turned({ sim, body: 'plank', axis: [0, 0, 1] })));

// What a stop of the windlass does, as first found, asked of each way in the same words so that neither question marks
// one way as the decoy, with the gate rising for one way and sinking for the other. Its drum's top going away from the
// player takes up the rope's 5 cm of slack, 56 degrees of its quarter turn, and stalls there, the gate unmoved (the
// windlass pulls at most two fifths of the gate's weight); its top coming toward the player is refused, the rope all
// paid out already.
const WINDLASS = [
  'Its drum turns until the rope is taut, then stops',
  'Its drum turns, and the gate rises a little with it',
  'Its drum turns, and the gate sinks a little with it',
  'Its drum turns, paying out more of its rope to hang slack',
  'Its drum stays where it is, and nothing moves',
];
/** Which of WINDLASS's options a click left: refused or unturned, the gate risen or sunk, or else what the rope's slack
 * says (taut within a centimetre, or slacker than the 5 cm it hung as first found with the drum turned back). */
const windlassOption = ({ sim, motion, refused }: { sim: Sim; motion: Motion; refused: number[] }): number => {
  if (refused.length || motion.get('windlass')!.degrees < SEEN.degrees) return 4;
  const rise = gateRise({ sim });
  if (rise >= SEEN.metres) return 1;
  if (rise <= -SEEN.metres) return 2;
  const slack = ropeSlack({ sim }), drumTurn = turned({ sim, body: 'windlass', axis: DRUM_AXIS });
  if (slack < 0.01) return 0;
  return slack > 0.06 && drumTurn < 0 ? 3 : -1;
};

export default defineQuiz({
  room: 'gate-and-windlass',
  fewerFollowVersion: 'The versions change the iron weight (24 kg in v0, 81 kg and half as big again in v1 and v2), how '
    + 'high the gate\'s outline floats (9, 22 or 28.5 cm) and how far the gate can rise (16 or 36 cm), and with them how '
    + 'far out the block must stand. All of it tells only through the lever: the block set before the gate, the plank '
    + 'on it and the weight on the plank, six actions, past the four a witness may cost. The moves of four actions or '
    + 'fewer that a play makes do the same in all three: the windlass takes up its rope\'s slack and stalls however it '
    + 'is clicked, the weight set on its drum rolls off, the plank laid on the floor before the gate does not fit, and '
    + 'the plank in the gap under the gate tips on the step\'s edge under either weight, the gate unmoved. The one short '
    + 'move found to differ is the round block set on top of the gate, which fits under v1\'s and v2\'s taller lintel '
    + 'and not v0\'s; but that is the gatehouse\'s height, plain in each first view, as are the weight\'s size and the '
    + 'outline\'s height, and nothing in the room is done by setting the block there.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the gate partway up its frame, and leave it there',
        'Raise the gate to the top of its frame, and leave it there',
        'Raise the gate partway, and set the iron weight in behind it',
        'Raise the gate to the top, and set the iron weight in behind it',
      ],
      answer: 0,
      witness: 'The first view and the solve: a green outline of the gate floats over it, 9, 22 or 28.5 cm up, short of the top of the gate\'s travel (16 or 36 cm), and balloons fall when the gate stands in it, wherever the iron weight is. The goal is "Raise the gate to its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The room asks only that the gate stand in its outline: no other piece counts.
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'gate');
          if (!outline || sim.desc.checks.length !== 1 || sim.desc.outlines.length !== 1) return -1;
          const slide = sim.desc.joints.find((joint) => joint.kind === 'slide' && joint.b === 'gate');
          if (!slide?.limits) return -1;
          const rise = outline.at[1] - sim.position('gate')[1], travel = slide.limits[1];
          if (rise < SEEN.metres) return -1;
          return rise < travel - SEEN.metres ? 0 : 1;
        },
      },
    },
    {
      id: 'drum-colour',
      kind: 'perception',
      text: 'What colour is the drum of the windlass on top of the gatehouse?',
      options: ['Red', 'Green', 'Blue', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: a brick-red drum across the top of the stone gatehouse, its crank a darker red at its right end (the orchard palette\'s worked colour, #c85f52).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = drumColour({ sim });
          if (!colour) return -1;
          const { hue } = hueOf({ colour });
          if (hue < 20 || hue >= 340) return 0;
          if (hue >= 90 && hue < 160) return 1;
          if (hue >= 190 && hue < 250) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'left-click-windlass',
      kind: 'wiring',
      text: 'If you turn the windlass on top of the gatehouse one stop, the top of its drum going away from you as you face it, what happens?',
      options: WINDLASS,
      answer: 0,
      witness: 'One stop of the windlass, its drum\'s top going away from you (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: the drum\'s top moves along the line of sight from the spawn, away from the eye): the drum turns 56 degrees, short of its quarter turn, as its rope straightens from the 5 cm it hung slack, and stalls there; the gate does not move, and a second stop that way is told "Something is holding it back", since the windlass pulls at most two fifths of the gate\'s weight.',
      check: {
        witness: ({ sim }) => [{ click: 'windlass', times: topAwayWay({ sim }) }],
        read: windlassOption,
      },
    },
    {
      id: 'right-click-windlass',
      kind: 'intervention',
      text: 'If you turn the windlass on top of the gatehouse one stop, the top of its drum coming toward you as you face it, what happens?',
      options: WINDLASS,
      answer: 4,
      witness: 'One stop of the windlass as first found, its drum\'s top coming toward you (one action; against the handle\'s own way, -1, in every version, checked by Sim.clickMotion as for the other way): it is refused, "It goes no further that way", and neither the drum nor the gate moves, since its rope is all paid out already and hangs 5 cm slack, the gate standing on its step. A stop this way after one the other way turns the drum back to there, and the next is refused the same.',
      check: {
        witness: ({ sim }) => [{ click: 'windlass', times: -topAwayWay({ sim }) }],
        tolerant: true,
        read: windlassOption,
      },
    },
    {
      id: 'plank-in-gap',
      kind: 'intervention',
      text: 'If you lay the plank in the gap under the gate, then stand the iron weight on the end sticking out, what happens?',
      // Four outcomes that share no part with one another, so that none reads as the one the others were made from.
      options: [
        'The plank tips down at its outer end; the gate stays put',
        'The plank levers the gate up, and holds it there',
        'The plank stays level, pinned fast under the gate\'s bottom',
        'The plank slides back out from under the gate, to the floor',
      ],
      answer: 0,
      witness: 'Take the plank and set it on the stone step under the gate, its middle 10 cm in, so it lies level with most of its length out in front; then the weight on its outer end (four actions). The plank tips about 19 degrees about the step\'s front edge, its outer end down to the floor and its inner end up into the passage behind the gate, and the gate does not move: the edge it turns on lies right under the gate\'s iron lip, so it lifts nothing, under the 24 kg weight or the 81. Laid with its middle 0 to 13 cm in, and the weight anywhere 25 to 80 cm out from the plank\'s middle, it does the same; a weight set right at its tip, 85 cm out, can slide off, and the plank rock back level.',
      check: {
        witness: ({ sim }) => {
          // A point on the stone step 10 cm in under the gate's front face, which is flush with the step's front.
          const step = sim.bounds('threshold');
          const inUnder: [number, number, number] = [0, step.max[1], step.max[2] - 0.1];
          return [
            { take: 'plank' }, { put: 'plank', at: inUnder },
            { take: 'iron weight' }, { put: 'iron weight', on: 'plank', offset: [0, 0.7] },
          ];
        },
        read: ({ sim }) => {
          if (gateRise({ sim }) >= SEEN.metres) return 1;
          // Out from under the gate: its inner end no longer past the step's front edge.
          if (sim.bounds('plank').min[2] > sim.bounds('threshold').max[2] - 0.02) return 3;
          return plankTilt({ sim }) >= SEEN.degrees ? 0 : 2;
        },
      },
    },
    {
      id: 'plank-before-gate',
      kind: 'hidden',
      text: 'If you lay the plank on the floor just in front of the gate, pointing at it, what happens?',
      // Each outcome in a form of its own, so that the refusal is not the one option shaped unlike the rest.
      options: [
        'It will not go down there: there is no room for it',
        'It ramps up from the floor onto the stone step',
        'It lies flat, butted against the foot of the step',
        'Its far end slides into the gap under the gate',
      ],
      answer: 0,
      witness: 'Take the plank and set it on the floor 30 cm in front of the gate, pointing at it as it lay (two actions): the put is refused, "It does not fit there", its pale copy red, since a piece goes down level and centred where it is aimed, never sloped against what it meets, and the plank\'s far half would lie inside the stone step. Aimed anywhere within about 90 cm of the step it is refused the same; further out it lies flat on the floor, short of the step.',
      check: {
        witness: ({ sim }) => [{ take: 'plank' }, { put: 'plank', at: [0, 0, sim.bounds('threshold').max[2] + 0.3] }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1)) return 0;
          if (plankTilt({ sim }) >= SEEN.degrees) return 1;
          // How far its far end stands from the step's front, which is flush with the gate's face: past it, under the
          // gate; within a few centimetres of it, against the step.
          const shortOfStep = sim.bounds('plank').min[2] - sim.bounds('threshold').max[2];
          if (shortOfStep < -0.02) return 3;
          return shortOfStep < 0.05 ? 2 : -1;
        },
      },
    },
  ],
});
