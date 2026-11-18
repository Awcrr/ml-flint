//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Arm and casting's quiz: a timber arm swings freely on a post, a yellow sheave at its left end over an iron casting and
// an open box hanging from its right end, and a winch on the floor whose cable runs up over the sheave and down to the
// casting, so both strands pull the arm's left end down. The crux is that the box must hold twice the casting's weight:
// winding swings the arm over onto its left stop, the casting still on the floor, with any one block in the box. The
// versions change only the casting (15, 18 or 21 kg, as tall as the block of its mass), so which block it matches follows.

import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { add, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, massOf, play, turned } from '../quiz.ts';

/** The blocks on the bench, by their names in the room. */
const BLOCKS = ['low block', 'square block', 'tall block', 'taller block', 'tallest block'];

/** How far the arm has turned from as built, in degrees: positive with its left end (the sheave's, as the player first
 * faces the room) down, negative with its right end (the box's) down. The stops are at 12 degrees either way. */
const armAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'arm', axis: [0, 0, 1] });

/** Where a place (a seat) takes a piece, as the room builds it. */
const seatAt = ({ sim, seat }: { sim: Sim; seat: string }): Vec3 => {
  const found = sim.desc.seats.find((candidate) => candidate.id === seat);
  if (!found) throw new Error(`no seat ${seat}`);
  return found.at;
};

/** A block from the bench set down in the middle of the box's three places: two actions. */
const intoBox = ({ sim, block }: { sim: Sim; block: string }): SolutionStep[] => [
  { take: block },
  { put: block, at: seatAt({ sim, seat: 'box place 2' }) },
];

/** How tall a body built of one box stands, as the room builds it (the casting's block, under its bail, or a block). */
const builtHeight = ({ desc, body }: { desc: RoomDesc; body: string }): number => {
  const shape = desc.bodies.find((candidate) => candidate.id === body)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${body} is not built of a box`);
  return shape.size[1];
};

/** The block on the bench that weighs as much as the casting, by the masses the room gives them, or null. */
const matchingBlock = ({ sim }: { sim: Sim }): string | null =>
  BLOCKS.find((block) => massOf({ sim, body: block }) === massOf({ sim, body: 'casting' })) ?? null;

/** The line of sight from where the player starts (the room's spawn, at eye height) to the winch's hub, the middle of
 * the crank drawn on its front, as a unit vector; and the hub. */
const sightToWinch = ({ sim }: { sim: Sim }): { hub: Vec3; sight: Vec3 } => {
  const winch = sim.handle('winch');
  const hub = add(sim.position(winch.body), rotate(sim.rotation(winch.body), winch.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  return { hub, sight: normalize(sub(hub, eye)) };
};

/**
 * The way of a click on the winch, in Sim.click's terms (1, the handle's own way, or -1), that turns it anticlockwise
 * as the player sees it from where it starts, face on to its crank: by the drum's spin for a click by the handle's way
 * (Sim.clickMotion) against the line of sight, a turn right-handed about which is clockwise as seen (src/play/push.ts).
 * It is the way that winds the cable in; the other is refused from the start, the drum on its first stop.
 */
function anticlockwiseWay({ sim }: { sim: Sim }): 1 | -1 {
  const winch = sim.handle('winch');
  const { hub, sight } = sightToWinch({ sim });
  const spin = sim.clickMotion({ handleId: winch.id, at: hub })?.spin;
  if (!spin) throw new Error('the winch has no turn to read');
  const along = dot(normalize(spin), sight);
  // Face on, as push.ts's clockwise rule asks, or its way would not be plain to see.
  if (Math.abs(along) < TURN_SQUARE) throw new Error('the winch is not seen face on from the start');
  return along < 0 ? 1 : -1;
}

/**
 * What moves first as the winch is turned anticlockwise, as the player first faces it, a stop at a time on a fresh room
 * as first found, up to so many clicks (a witness played through to rest keeps no order of events): the casting rising
 * (0), the arm's left end going down (1) or its right end (2), or both on the same click (3); -1 where nothing moves
 * visibly, or the first click did not turn the drum anticlockwise about the line of sight.
 */
function firstToMove({ desc, clicks }: { desc: RoomDesc; clicks: number }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const way = anticlockwiseWay({ sim }), { sight } = sightToWinch({ sim });
  const armFrom = armAngle({ sim }), castingFrom = sim.position('casting')[1];
  for (let click = 0; click < clicks; click++) {
    const drumFrom = turned({ sim, body: 'drum', axis: sight });
    play({ sim, steps: [{ click: 'winch', times: way }] });
    // Anticlockwise as seen is left-handed about the line of sight: a quarter turn of the drum reads about -80 degrees.
    if (click === 0 && turned({ sim, body: 'drum', axis: sight }) - drumFrom > -SEEN.degrees) return -1;
    const armTurn = armAngle({ sim }) - armFrom;
    const armMoved = Math.abs(armTurn) >= SEEN.degrees;
    const castingMoved = sim.position('casting')[1] - castingFrom >= SEEN.metres;
    if (armMoved && castingMoved) return 3;
    if (castingMoved) return 0;
    if (armMoved) return armTurn > 0 ? 1 : 2;
  }
  return -1;
}

/** The colour of a CSS colour '#rrggbb' as a hue (degrees), and how far its channels spread, 0 to 1 (0 is a grey). */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'both-strands',
  fewerFollowVersion: 'The versions change only what the casting weighs (15, 18 or 21 kg), which a short move shows only as '
    + 'its height against the blocks\' (casting-matches). What that changes in the arm, which two blocks hold it level as '
    + 'the casting rises, takes two blocks in the box and ten clicks of the winch, six actions. With one block in the box '
    + 'or none, the winch swings the arm onto its left stop before the casting leaves the floor, and it ends there, the '
    + 'same in every version (one block of 27 kg, the most, is 3 kg short of v0\'s 30).',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two places by two ends of the arm, so that neither the level arm a balance suggests nor a box option that the
      // matching-block question marks as the trap picks one out.
      options: [
        'Raise the casting into its outline, with the arm level',
        'Raise the casting up to the wheel, with the arm level',
        'Raise the casting into its outline, with the arm on a stop',
        'Raise the casting up to the wheel, with the arm on a stop',
      ],
      answer: 0,
      witness: 'The solve: the two blocks that make twice the casting\'s mass in the box, then ten clicks of the winch; the casting comes into its outline 1.2 m up, well below the wheel, and the arm into its ghost, level. The goal is "Raise the casting into its outline, with the arm level." Any other set in the box, or none, leaves the arm on a stop as the casting rises, which does not open the room.',
    },
    {
      id: 'wheel-colour',
      kind: 'perception',
      text: 'What colour is the wheel hanging at one end of the arm?',
      options: ['Yellow', 'Red', 'Grey', 'Blue'],
      answer: 0,
      witness: 'The first view, in every version: a brass-yellow sheave hangs under the arm\'s left end, over the casting, the cable over it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The sheave: the arm's widest solid cylinder.
          const wheels = sim.desc.bodies.find((body) => body.id === 'arm')!.parts
            .filter((part) => part.shape.kind === 'cylinder' && !part.visualOnly);
          const widest = wheels.reduce((best, part) => ((part.shape as { radius: number }).radius > (best.shape as { radius: number }).radius ? part : best));
          if (typeof widest.color !== 'string' || !widest.color.startsWith('#')) return -1;
          const { hue, spread } = hueOf({ color: widest.color });
          if (spread < 0.12) return 2;
          if (hue >= 40 && hue <= 70) return 0;
          if (hue <= 20 || hue >= 340) return 1;
          return hue >= 190 && hue <= 260 ? 3 : -1;
        },
      },
    },
    {
      id: 'winding-moves-first',
      kind: 'wiring',
      text: 'If you keep turning the winch anticlockwise, as you face it, from the start, which moves first?',
      options: [
        'The casting, lifting off the floor',
        'The arm, its left end going down',
        'The arm, its right end going down',
        'The casting and the arm, together',
      ],
      answer: 1,
      witness: 'Five clicks of the winch anticlockwise as the player first faces it (one action), the way that winds the cable in; the other is refused from the start. The way is checked by the drum\'s spin for the click (Sim.clickMotion) against the line of sight from the spawn, at eye height, to the crank\'s hub, and by the drum\'s turn about that line on the first click. The first three take up the cable\'s slack, then the arm\'s left end, the sheave\'s, comes down 8 degrees while the casting stays on the floor; on the sixth click the arm is on its stop and only then the casting rises.',
      check: {
        witness: ({ sim }) => [{ click: 'winch', times: 5 * anticlockwiseWay({ sim }) }],
        read: ({ sim }) => firstToMove({ desc: sim.desc, clicks: 5 }),
      },
    },
    {
      id: 'block-in-box',
      kind: 'intervention',
      text: 'If you set the shortest block in the box, what does the arm do?',
      options: [
        'Its left end goes down onto its stop',
        'Its left end dips part way and holds',
        'Its right end goes down onto its stop',
        'Its right end dips part way and holds',
      ],
      answer: 2,
      witness: 'Take the shortest block from the bench and set it in the box (two actions): the box end, the right, goes down onto its stop, 12 degrees, in every version: the bob under the pivot is far too light to hold even the lightest block part way. Taken out again, the block leaves the arm back level.',
      check: {
        witness: ({ sim }) => intoBox({ sim, block: 'low block' }),
        read: ({ sim }) => {
          const angle = armAngle({ sim });
          if (angle >= 10) return 0;
          if (angle >= 3) return 1;
          if (angle <= -10) return 2;
          return angle <= -3 ? 3 : -1;
        },
      },
    },
    {
      id: 'tallest-then-wind',
      kind: 'intervention',
      text: 'If you set the tallest block in the box, then turn the winch ten stops anticlockwise, as you face it, how does the arm end up?',
      options: ['It comes to rest level', 'It comes to rest, left end down', 'It comes to rest, right end down', 'It keeps rocking and never rests'],
      answer: 1,
      witness: 'The tallest block into the box, then ten clicks of the winch anticlockwise as the player first faces it, the way that winds the cable in (four actions), the way checked by the drum\'s spin for the click (Sim.clickMotion) against the line of sight from the spawn to the crank\'s hub: the block takes the arm\'s right end down onto its stop, then the winch swings it over, 4 degrees a click, onto its left stop before the casting leaves the floor, and it rests there (11.5 degrees in v0, whose double is 3 kg more than the block; on the stop in v1 and v2).',
      check: {
        witness: ({ sim }) => [...intoBox({ sim, block: 'tallest block' }), { click: 'winch', times: 10 * anticlockwiseWay({ sim }) }],
        read: ({ sim }) => {
          if (!sim.atRest()) return 3;
          const angle = armAngle({ sim });
          if (Math.abs(angle) < 2) return 0;
          if (angle >= SEEN.degrees) return 1;
          return angle <= -SEEN.degrees ? 2 : -1;
        },
      },
    },
    {
      id: 'casting-matches',
      kind: 'hidden',
      text: 'Which of the blocks on the bench weighs the same as the casting?',
      // All five blocks, so that a double on the bench (the shortest's is a block too) picks out no one of them.
      options: ['The shortest', 'The second shortest', 'The middle one', 'The second tallest', 'The tallest'],
      answer: [1, 2, 3],
      witness: 'Stand a block in the place on the floor beside the casting (two actions, two more for each other block tried): the casting and the blocks are one iron on one footprint, and the one as tall as the casting is its mass: the second shortest, the cube (15 kg), in v0; the middle one (18 kg) in v1; the second tallest (21 kg) in v2. The shortest and the tallest are never its match.',
      check: {
        witness: ({ sim }) => {
          const block = matchingBlock({ sim }) ?? 'square block';
          return [{ take: block }, { put: block, at: seatAt({ sim, seat: 'beside the casting' }) }];
        },
        read: ({ sim }) => {
          const block = matchingBlock({ sim });
          if (!block || sim.seated('beside the casting') !== block) return -1;
          // Stood side by side, the two stand as tall as each other, to a centimetre: height shows mass.
          const stood = sim.bounds(block);
          if (Math.abs(stood.max[1] - stood.min[1] - builtHeight({ desc: sim.desc, body: 'casting' })) > 0.01) return -1;
          const byHeight = [...BLOCKS].sort((first, second) => builtHeight({ desc: sim.desc, body: first }) - builtHeight({ desc: sim.desc, body: second }));
          // The options are the blocks shortest to tallest.
          return byHeight.indexOf(block);
        },
      },
    },
  ],
});
