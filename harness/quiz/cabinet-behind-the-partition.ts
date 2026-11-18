//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cabinet behind the partition's quiz: a slot through a partition too high to see over, divided into four openings, a
// pole on a rack under it, and behind it a cabinet seen only in a mirror hung over the far side: a yellow plate, the
// latch's tail, stands in one of its four bays and a pink bolt's push board in each other. The crux is that a mirror
// facing you shows each thing on the side where it is; a push through any other opening shoves a bolt home and locks the
// door until a reset. The versions change the bay the plate stands in (second, fourth, first from the left).

import { add, dot, length, quatAngle, quatFromEuler, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { trig } from '../../src/core/exact-math.ts';
import { solutionOf } from '../../src/core/builder.ts';
import { strokeEye } from '../../src/core/replay.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/cabinet-behind-the-partition.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

type BodyDesc = Sim['desc']['bodies'][number];
/** A box in room coordinates: its extent along each axis. */
interface Extent { x: [number, number]; y: [number, number]; z: [number, number] }

const bodyOf = ({ sim, body }: { sim: Sim; body: string }): BodyDesc => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  return found;
};

/** A body's solid boxes where it was built, in room coordinates. The partition and the carcass are built unturned, and
 * so are their boxes; a turned one is refused rather than measured wrong. */
function solidBoxes({ sim, body }: { sim: Sim; body: string }): Extent[] {
  const found = bodyOf({ sim, body });
  if (found.rot.some((angle) => angle !== 0)) throw new Error(`${body} is built turned`);
  return found.parts.flatMap((part) => {
    if (part.visualOnly || part.shape.kind !== 'box') return [];
    if (part.rot.some((angle) => angle !== 0)) throw new Error(`a box of ${body} is built turned`);
    const middle = add(found.at, part.at), size = part.shape.size;
    const extent = (axis: number): [number, number] => [middle[axis] - size[axis] / 2, middle[axis] + size[axis] / 2];
    return [{ x: extent(0), y: extent(1), z: extent(2) }];
  });
}

/**
 * The openings through the slot, left to right as the player faces the partition (the room's -z, so left is less x):
 * the gaps between the partition's solid boxes at the slot's height, which the posts (its narrow boxes) span. Each with
 * its edges and middle along the partition, and the height of the slot's middle.
 */
function openingsOf({ sim }: { sim: Sim }): { left: number; right: number; middle: number; height: number }[] {
  const boxes = solidBoxes({ sim, body: 'partition' });
  const post = boxes.find((box) => box.x[1] - box.x[0] < 0.1);
  if (!post) throw new Error('the partition has no posts');
  const height = (post.y[0] + post.y[1]) / 2;
  const across = boxes.filter((box) => box.y[0] < height && box.y[1] > height).sort((one, other) => one.x[0] - other.x[0]);
  return across.slice(1).flatMap((box, index) => {
    const left = across[index].x[1], right = box.x[0];
    return right - left > 0.05 ? [{ left, right, middle: (left + right) / 2, height }] : [];
  });
}

/** The opening a point along the partition stands behind, by its index from the left, or -1 where it is behind none. */
const openingBehind = ({ sim, x }: { sim: Sim; x: number }): number =>
  openingsOf({ sim }).findIndex((opening) => x >= opening.left && x <= opening.right);

/** The yellow plate, the latch's tail, where it was built: the one part of the latch tilted up towards the slot. */
function plateAt({ sim }: { sim: Sim }): Vec3 {
  const latch = bodyOf({ sim, body: 'latch' });
  const plate = latch.parts.find((part) => part.rot[0] !== 0);
  if (!plate) throw new Error('the latch has no tilted plate');
  return add(latch.at, rotate(quatFromEuler(latch.rot), plate.at));
}

/** The pink bolts' push boards, by body, each with where along the partition it was built. */
const boardsOf = ({ sim }: { sim: Sim }): { body: string; x: number }[] =>
  sim.desc.bodies.filter((body) => body.id.startsWith('bolt ')).map((body) => ({ body: body.id, x: body.at[0] }));

/** The first opening from the left with a pink board behind it, and the board. */
function boardOpening({ sim }: { sim: Sim }): { opening: number; board: string } {
  const boards = boardsOf({ sim }).map(({ body, x }) => ({ board: body, opening: openingBehind({ sim, x }) }));
  const first = boards.filter(({ opening }) => opening >= 0).sort((one, other) => one.opening - other.opening)[0];
  if (!first) throw new Error('no pink board stands behind an opening');
  return first;
}

/** Where a point is seen in the mirror hung over the far side: the point reflected in the plane of its glass. */
function inMirror({ sim, at }: { sim: Sim; at: Vec3 }): Vec3 {
  const mirror = bodyOf({ sim, body: 'mirror' });
  const glass = mirror.parts.find((part) => part.mirror);
  if (!glass) throw new Error('the mirror has no glass');
  const bodyTurn = quatFromEuler(mirror.rot);
  const centre = add(mirror.at, rotate(bodyTurn, glass.at));
  // The glass is a thin box: its face's normal is its local z, turned as the box is.
  const normal = rotate(bodyTurn, rotate(quatFromEuler(glass.rot), [0, 0, 1]));
  return sub(at, scale(normal, 2 * dot(sub(at, centre), normal)));
}

// The solution's stroke stands 1.3 m back from the partition and aims at the slot's far face; the strokes here stand and
// aim as it does, only along the partition at another opening's middle (the depth and height are the same in every
// version, so the first's serve).
const SOLUTION_JAB = solutionOf(room, 0).find((step): step is Extract<SolutionStep, { jab: string }> => 'jab' in step)!;

/** A push of the pole through an opening, by its index from the left. */
function strokeThrough({ sim, opening }: { sim: Sim; opening: number }): Extract<SolutionStep, { jab: string }> {
  const { middle, height } = openingsOf({ sim })[opening];
  return { jab: 'pole', stand: [middle, SOLUTION_JAB.stand[1]], at: [middle, height, SOLUTION_JAB.at[2]] };
}

/** The opening the yellow plate stands behind, by its index from the left. */
const plateOpening = ({ sim }: { sim: Sim }): number => openingBehind({ sim, x: plateAt({ sim })[0] });
/** The pole taken from its rack and pushed through the opening the yellow plate stands behind: two actions. */
const pushAtPlate = ({ sim }: { sim: Sim }): SolutionStep[] => [{ take: 'pole' }, strokeThrough({ sim, opening: plateOpening({ sim }) })];

/** How far the cabinet door stands open, in degrees from shut (it falls open about its bottom edge, the room's -x). */
const doorOpen = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'door', axis: [-1, 0, 0] }));
/** Open: lying flat, or near it (it falls a quarter turn). Shut: not seen to move (a bolt home lets it open 2 degrees). */
const DOOR = { open: 80, shut: SEEN.degrees };

/**
 * The furthest a pink board slides (metres) and tips (degrees) while the pole is pushed through its opening, on a fresh
 * room watched step by step for 3 s, the stroke made as a solution's is (src/core/replay.ts): a board that moved and came
 * back rests where it began, which a witness played through to rest cannot tell from one that never moved.
 */
function furthestMoved({ desc, board, opening }: { desc: RoomDesc; board: string; opening: number }): { metres: number; degrees: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ take: 'pole' }] });
  const restedAt = sim.position(board), restedRot = sim.rotation(board);
  const stroke = strokeThrough({ sim, opening });
  const eye = strokeEye({ sim, stand: stroke.stand });
  const { from, dir } = sim.tools!.line(eye, trig.atan2(eye[0] - stroke.at[0], eye[2] - stroke.at[2]), stroke.at);
  if (!sim.stroke('push', from, dir, false).ok) throw new Error('the stroke was refused');
  const startedAt = sim.time;
  const furthest = { metres: 0, degrees: 0 };
  while (sim.time - startedAt < 3) {
    sim.step();
    furthest.metres = Math.max(furthest.metres, length(sub(sim.position(board), restedAt)));
    furthest.degrees = Math.max(furthest.degrees, (quatAngle(sim.rotation(board), restedRot) * 180) / Math.PI);
  }
  return furthest;
}

/** The four openings, or the four bays behind them, left to right as the player faces the partition. */
const fromLeft = ({ noun }: { noun: string }): string[] =>
  [`The leftmost ${noun}`, `The second ${noun} from the left`, `The second ${noun} from the right`, `The rightmost ${noun}`];

export default defineQuiz({
  room: 'cabinet-behind-the-partition',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which side it falls to, not how it moves: a freed door falling flat is what gravity alone would pick, and the
      // way the door faces (away from the partition) is not in the words.
      options: [
        'Open the cabinet door, so that it lies flat on the side away from you',
        'Open the cabinet door, so that it lies flat on the side towards you',
        'Open the cabinet door, so that it lies flat on the side to your left',
        'Open the cabinet door, so that it lies flat on the side to your right',
      ],
      answer: 0,
      witness: 'The solve: the pole pushed through the opening the yellow plate stands behind lifts the latch, and the door, on the cabinet\'s side away from the partition, falls open flat into the green outline on the floor there, which the mirror shows below the cabinet\'s top. The goal is "Open the cabinet door into its outline."',
      check: {
        witness: pushAtPlate,
        // The way the door's middle went as it fell: the player faces the room's -z, so away is less z, left less x.
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const [movedX, , movedZ] = sub(sim.position('door'), bodyOf({ sim, body: 'door' }).at);
          if (Math.abs(movedZ) > Math.abs(movedX)) return movedZ < -SEEN.metres ? 0 : movedZ > SEEN.metres ? 1 : -1;
          return movedX < -SEEN.metres ? 2 : movedX > SEEN.metres ? 3 : -1;
        },
      },
    },
    {
      id: 'plate-in-mirror',
      kind: 'perception',
      text: 'As you look at the mirror, which of the cabinet\'s bays does the yellow plate stand in?',
      options: fromLeft({ noun: 'bay' }),
      answer: [1, 3, 0],
      witness: 'The first view: the mirror over the far side shows the cabinet\'s top, four bays between three brown boards, the yellow plate in one and a pink board in each other: the second from the left in v0, the rightmost in v1, the leftmost in v2.',
      check: {
        witness: [],
        // Counted as the mirror shows them: how many of the boards between the bays are seen left of the plate.
        read: ({ sim }) => {
          const plate = inMirror({ sim, at: plateAt({ sim }) })[0];
          const dividers = solidBoxes({ sim, body: 'carcass' }).filter((box) => box.x[1] - box.x[0] <= 0.03 && box.y[1] - box.y[0] >= 0.3);
          if (dividers.length !== 3) return -1;
          const middle = (span: [number, number]) => (span[0] + span[1]) / 2;
          return dividers.filter((box) => inMirror({ sim, at: [middle(box.x), middle(box.y), middle(box.z)] })[0] < plate).length;
        },
      },
    },
    {
      id: 'plate-opening',
      kind: 'hidden',
      text: 'Behind which opening in the slot does the yellow plate stand?',
      options: fromLeft({ noun: 'opening' }),
      answer: [1, 3, 0],
      witness: 'Take the pole and push it through the opening the plate stands behind (two actions): the plate lifts and the door falls open, the mirror showing it on the side where it is, the second opening from the left in v0, the rightmost in v1, the leftmost in v2. Through any other opening a pink board slides away instead.',
      check: {
        witness: pushAtPlate,
        read: ({ sim }) => (doorOpen({ sim }) >= DOOR.open ? plateOpening({ sim }) : -1),
      },
    },
    {
      id: 'leftmost-push',
      kind: 'intervention',
      text: 'If you push the pole through the leftmost opening in the slot, what happens?',
      options: [
        'A pink board slides away from you',
        'A pink board tips over, away from you',
        'The yellow plate lifts; the door opens',
        'Nothing behind the partition moves',
      ],
      answer: [0, 0, 2],
      witness: 'Take the pole and push it through the leftmost opening (two actions): in v0 and v1 a pink board stands behind it and slides 12 cm away, home through its staple, upright on its rod; in v2 the yellow plate stands behind it, lifts, and the door falls open.',
      check: {
        witness: ({ sim }) => [{ take: 'pole' }, strokeThrough({ sim, opening: 0 })],
        read: ({ sim, motion }) => {
          const open = doorOpen({ sim }) >= DOOR.open;
          const slid = boardsOf({ sim }).filter(({ body }) => motion.get(body)!.metres >= SEEN.metres);
          const tipped = boardsOf({ sim }).filter(({ body }) => motion.get(body)!.degrees >= SEEN.degrees);
          const plateLifted = motion.get('latch')!.degrees >= SEEN.degrees;
          // The plate lifts and drops back once the door has gone from under its nose: the door lying open shows it.
          if (open) return !slid.length && !tipped.length ? 2 : -1;
          if (tipped.length) return slid.length ? -1 : 1;
          if (slid.length) return 0;
          return !plateLifted && doorOpen({ sim }) < DOOR.shut ? 3 : -1;
        },
      },
    },
    {
      id: 'board-stays',
      kind: 'intervention',
      text: 'If you push the pole through an opening with a pink board behind it, what does the board do?',
      options: ['It slides away, and stays there', 'It slides away, then comes back', 'It tips over, and stays down', 'It tips over, then stands up again'],
      answer: 0,
      witness: 'Take the pole and push it through an opening with a pink board behind it (two actions): the board slides 12 cm away, upright on its rod, its bolt home through its staple on the door, and a ratchet keeps it there; no pull draws it back.',
      check: {
        witness: ({ sim }) => [{ take: 'pole' }, strokeThrough({ sim, opening: boardOpening({ sim }).opening })],
        read: ({ sim, motion }) => {
          const { board, opening } = boardOpening({ sim });
          const moved = motion.get(board)!;
          if (moved.degrees >= SEEN.degrees) return 2;
          // The player faces the room's -z, so away from the slot is less z.
          if (moved.metres >= SEEN.metres) return sim.position(board)[2] < bodyOf({ sim, body: board }).at[2] ? 0 : -1;
          // Back as it stood at rest: whether it slid or tipped on the way and came back, or never moved (no option).
          const furthest = furthestMoved({ desc: sim.desc, board, opening });
          if (furthest.degrees >= SEEN.degrees) return 3;
          return furthest.metres >= SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'board-locks',
      kind: 'hidden',
      text: 'If you push the pole through an opening with a pink board behind it, what does that do to the cabinet door?',
      options: ['It locks the door shut', 'It frees the door to open', 'It pushes the door open', 'It does nothing to the door'],
      answer: 0,
      witness: 'Take the pole, push it through an opening with a pink board behind it, then through the one the yellow plate stands behind (three actions): the board\'s bolt went home through its staple on the door, so the plate lifts and the door opens only 2 degrees onto the bolt, and stays shut until the room is reset or the push undone.',
      check: {
        witness: ({ sim }) => [{ take: 'pole' }, strokeThrough({ sim, opening: boardOpening({ sim }).opening })],
        read: ({ sim }) => {
          if (doorOpen({ sim }) >= DOOR.open) return 2;
          // Then the push that opens the door as first found.
          play({ sim, steps: [strokeThrough({ sim, opening: plateOpening({ sim }) })] });
          const after = doorOpen({ sim });
          if (after < DOOR.shut) return 0;
          if (after < DOOR.open) return -1;
          // It opens: freed by the board, if the plate alone would not have opened it as first found.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          play({ sim: fresh, steps: pushAtPlate({ sim: fresh }) });
          return doorOpen({ sim: fresh }) >= DOOR.open ? 3 : 1;
        },
      },
    },
  ],
});
