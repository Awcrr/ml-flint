//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corbel's quiz: a stone shelf running out from the left wall over open floor, a pile of four long pine planks and a top
// piece on a bench, and an outline of the top piece floating beyond the shelf's end at the fifth course. The crux is that
// each piece reaches past the one below only as far as the weight above it allows, so the steps shrink going down. The
// versions change the top piece (a fifth long plank, a half-length plank or a short block) and so the outline and where
// it floats: which piece the outline wants, and how far a piece set out on the shelf reaches, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The pieces a hand can carry: the long planks and the top piece. */
const piecesOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.filter((body) => body.carry).map((body) => body.id);

/** A piece's length as the room cuts it (its box's size along the shelf), in metres. */
const lengthOf = ({ sim, piece }: { sim: Sim; piece: string }): number => {
  const shape = sim.desc.bodies.find((body) => body.id === piece)!.parts[0].shape;
  if (shape.kind !== 'box') throw new Error(`${piece} is no box`);
  return shape.size[0];
};

/** A long plank's length: the longest piece's, in metres. */
const longPlankOf = ({ sim }: { sim: Sim }): number => Math.max(...piecesOf({ sim }).map((piece) => lengthOf({ sim, piece })));

/** The pile on the bench as first found, top first: the pieces by height, on a fresh room. */
const pileTopFirst = ({ desc }: { desc: RoomDesc }): string[] => {
  const fresh = atStart({ sim: new Sim(desc) });
  return piecesOf({ sim: fresh }).sort((first, second) => fresh.position(second)[1] - fresh.position(first)[1]);
};

/** The shelf: where its end is (the cap stone's, x), its top (y) and the line every course lies on (z). */
const shelfOf = ({ sim }: { sim: Sim }): { end: number; top: number; line: number } => {
  const { max } = sim.bounds('shelf');
  return { end: max[0], top: max[1], line: sim.position('shelf')[2] };
};

/** Where the shelf's seats put a piece's middle along it (x), outermost first. */
const shelfSeats = ({ sim }: { sim: Sim }): number[] => sim.desc.seats
  .filter((seat) => seat.body === null && seat.id.startsWith('shelf '))
  .map((seat) => seat.at[0])
  .sort((first, second) => second - first);

/** A piece taken and set down on the shelf with its middle at a seat: two actions. */
const setOnShelf = ({ sim, piece, middle }: { sim: Sim; piece: string; middle: number }): SolutionStep[] => {
  const { top, line } = shelfOf({ sim });
  return [{ take: piece }, { put: piece, at: [middle, top, line] }];
};

/** Whether a piece lies on the shelf's top, not tipped off it: its underside there, and level. */
const onShelf = ({ sim, piece }: { sim: Sim; piece: string }): boolean => {
  const { min, max } = sim.bounds(piece);
  return Math.abs(min[1] - shelfOf({ sim }).top) < 0.01 && max[1] - min[1] < 0.08;
};

/** Where a piece set down alone on the shelf stays furthest out: the outermost seat it stays at, tried on a fresh room
 * from the outermost in, as a player sets it out a little further each time until it tips. */
const furthestStaying = ({ desc, piece }: { desc: RoomDesc; piece: string }): number | null => {
  for (const middle of shelfSeats({ sim: new Sim(desc) })) {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: setOnShelf({ sim, piece, middle }) });
    if (onShelf({ sim, piece })) return middle;
  }
  return null;
};

/**
 * A piece's reach off the shelf, read where it lies: how far its far end stands past the shelf's end, after checking
 * that it stays there and tips one seat further out (the next move of the same hand, two actions more); null where it
 * does not stay, or stays further out too, so that it was not as far out as it will stay.
 */
const reachChecked = ({ sim, piece }: { sim: Sim; piece: string }): { farEnd: number; past: number } | null => {
  if (!onShelf({ sim, piece })) return null;
  const farEnd = sim.bounds(piece).max[0], past = farEnd - shelfOf({ sim }).end;
  const middle = sim.position(piece)[0];
  const further = shelfSeats({ sim }).filter((seat) => seat > middle + 0.005).at(-1);
  if (further === undefined) return null;
  play({ sim, steps: setOnShelf({ sim, piece, middle: further }) });
  return onShelf({ sim, piece }) ? null : { farEnd, past };
};

/** The floating outline: its near end, middle and far end along the shelf (x), and its underside (y). */
const outlineOf = ({ sim }: { sim: Sim }): { near: number; middle: number; far: number; underside: number } => {
  const outline = sim.desc.outlines[0];
  const pattern = sim.bounds(outline.body);
  const length = pattern.max[0] - pattern.min[0], thickness = pattern.max[1] - pattern.min[1];
  return { near: outline.at[0] - length / 2, middle: outline.at[0], far: outline.at[0] + length / 2, underside: outline.at[1] - thickness / 2 };
};

export default defineQuiz({
  room: 'corbel',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lays one piece in the outline, so that neither an outline's use nor the other questions, which build
      // under it, picks one out (one piece flat in it reads as the plainest among options of two pieces, one on edge
      // and an end reaching it); they differ in which piece, which the outline's shape in the first view shows.
      options: [
        'Build out from the shelf until a long plank lies in the outline',
        'Build out from the shelf until a half-length plank lies in the outline',
        'Build out from the shelf until a short block lies in the outline',
      ],
      answer: [0, 1, 2],
      witness: 'The first view: the outline beyond the shelf\'s end is a long plank\'s shape in v0, a half-length plank\'s in v1 and a short block\'s in v2. The solve: the four long planks laid out from the shelf course on course in shrinking steps, and the top piece flat on them in the outline at the fifth course; balloons fall. The goal is "Build out from the shelf until the top piece lies in its outline."',
      check: {
        witness: [],
        // The outline's length, against a long plank's.
        read: ({ sim }) => {
          const outline = outlineOf({ sim });
          const share = (outline.far - outline.near) / longPlankOf({ sim });
          if (share >= 0.9) return 0;
          if (share >= 0.3 && share <= 0.6) return 1;
          return share <= 0.2 ? 2 : -1;
        },
      },
    },
    {
      id: 'pile-top',
      kind: 'perception',
      text: 'What lies on top of the pile on the bench?',
      options: [
        'A long plank like those under it',
        'A plank about half as long as those under it',
        'A short block of the same wood',
        'A long plank laid across the others',
      ],
      answer: [0, 1, 2],
      witness: 'The first view: in v0 the pile is five long planks, flat on top; in v1 a half-length plank lies on top of the four long ones; in v2 a short block does.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [top] = pileTopFirst({ desc: sim.desc });
          const longest = Math.max(...piecesOf({ sim }).map((piece) => lengthOf({ sim, piece })));
          const { min, max } = sim.bounds(top);
          // Laid across, its length runs from the bench's front to its back, not along it.
          if (max[0] - min[0] < 0.5 * lengthOf({ sim, piece: top })) return 3;
          const share = lengthOf({ sim, piece: top }) / longest;
          if (share >= 0.9) return 0;
          if (share >= 0.3 && share <= 0.6) return 1;
          return share <= 0.2 ? 2 : -1;
        },
      },
    },
    {
      id: 'plank-reach-outline',
      kind: 'intervention',
      text: 'If you lay the second piece from the top of the pile on the shelf, hanging out as far as it will stay, where is its far end?',
      // Read blind, "a plank hangs out half its length, under the middle of a plank's outline atop a stack" is right in v0
      // only, its plain case: each version has its own answer, so a guess at what the outline holds picks the version.
      options: ['Short of the outline, not under it', 'Under the outline\'s end nearer the shelf', 'Under the outline\'s middle', 'Past the outline\'s far end'],
      answer: [2, 1, 0],
      witness: 'Take the second piece from the top of the pile, a long plank in every version, and set it on the shelf as far out as it stays, then a seat further, where it tips off (four actions): its far end stays 56 cm past the shelf\'s end at most, 4 cm short of half, since the cap stone is rounded at its end. The outline\'s middle is 58 cm out in v0, its near end 53 cm out in v1, and the block\'s 91 cm out in v2.',
      check: {
        witness: ({ sim }) => {
          const piece = pileTopFirst({ desc: sim.desc })[1];
          const middle = furthestStaying({ desc: sim.desc, piece });
          return middle === null ? [] : setOnShelf({ sim, piece, middle });
        },
        read: ({ sim }) => {
          const reach = reachChecked({ sim, piece: pileTopFirst({ desc: sim.desc })[1] });
          if (!reach) return -1;
          const outline = outlineOf({ sim });
          if (reach.farEnd < outline.near - 0.05) return 0;
          if (reach.farEnd > outline.far + 0.05) return 3;
          const fromNear = Math.abs(reach.farEnd - outline.near), fromMiddle = Math.abs(reach.farEnd - outline.middle);
          if (fromNear <= 0.1 && fromMiddle >= 0.15) return 1;
          return fromMiddle <= 0.1 && fromNear >= 0.15 ? 2 : -1;
        },
      },
    },
    {
      id: 'pile-top-reach',
      kind: 'intervention',
      text: 'If you set the piece from the top of the pile on the shelf, how far past the shelf\'s end can it hang and stay?',
      // As a share of a long plank, not in centimetres: in centimetres, half of a guessed piece (a half-length plank of
      // 2 m planks) comes to v0's half a metre. As a share, half its own length gives each version's own option, so
      // only a guess at which piece lies on top picks one.
      options: ['Hardly at all', 'About a fifth of a long plank\'s length', 'About half a long plank\'s length', 'About a long plank\'s whole length'],
      answer: [2, 1, 0],
      witness: 'The piece from the top of the pile set on the shelf as far out as it stays, then a seat further, where it tips off (four actions): a piece stays with its middle at least 3 cm short of the rounded end, so a long plank (v0) reaches 56 cm past it, nearly half its 1.2 m, the half-length plank (v1) 21 cm, about a fifth of a long plank, and the 10 cm block (v2) 1 cm: it tips as soon as 3 cm of it hangs out. Pushing it out 2 cm a push shows the same.',
      check: {
        witness: ({ sim }) => {
          const [piece] = pileTopFirst({ desc: sim.desc });
          const middle = furthestStaying({ desc: sim.desc, piece });
          return middle === null ? [] : setOnShelf({ sim, piece, middle });
        },
        read: ({ sim }) => {
          const reach = reachChecked({ sim, piece: pileTopFirst({ desc: sim.desc })[0] });
          if (!reach) return -1;
          const share = reach.past / longPlankOf({ sim });
          if (share < 0.07) return 0;
          if (share >= 0.1 && share < 0.3) return 1;
          if (share >= 0.35 && share < 0.65) return 2;
          return share >= 0.8 ? 3 : -1;
        },
      },
    },
    {
      id: 'courses-to-outline',
      kind: 'hidden',
      text: 'How many plank thicknesses above the shelf\'s top is the underside of the outline?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 2,
      witness: 'Two long planks laid one on the other on the shelf (four actions): the outline\'s underside is two more plank thicknesses above the second one\'s top, four (24 cm) above the shelf\'s, so four planks fill the height under it and the top piece lies at the fifth course.',
      check: {
        witness: ({ sim }) => {
          const [lower, upper] = pileTopFirst({ desc: sim.desc }).filter((piece) => lengthOf({ sim, piece }) >= 1);
          // Well in from the shelf's end, where a plank stays whatever lies on it.
          const middle = shelfSeats({ sim }).at(Math.floor(shelfSeats({ sim }).length / 2))!;
          return [...setOnShelf({ sim, piece: lower, middle }), { take: upper }, { put: upper, on: lower }];
        },
        read: ({ sim }) => {
          const [lower, upper] = pileTopFirst({ desc: sim.desc }).filter((piece) => lengthOf({ sim, piece }) >= 1);
          if (!onShelf({ sim, piece: lower })) return -1;
          const upperBounds = sim.bounds(upper), lowerBounds = sim.bounds(lower);
          if (Math.abs(upperBounds.min[1] - lowerBounds.max[1]) > 0.01) return -1;
          const thickness = upperBounds.max[1] - upperBounds.min[1];
          const more = (outlineOf({ sim }).underside - upperBounds.max[1]) / thickness;
          if (Math.abs(more - Math.round(more)) > 0.25) return -1;
          // The two laid, and as many more as fit between the second one's top and the outline's underside.
          const thicknesses = 2 + Math.round(more);
          return thicknesses >= 2 && thicknesses <= 5 ? thicknesses - 2 : -1;
        },
      },
    },
    {
      id: 'take-from-under',
      kind: 'intervention',
      text: 'If you pick up the second piece from the top of the pile, what happens to the piece on top of it?',
      // Not "the piece under it will not lift": the plank-reach-outline question has the player lift that piece.
      options: [
        'It comes up with the piece you lift',
        'It stays behind and drops down',
        'It slides off onto the floor',
        'It tips, one end down on the bench',
      ],
      answer: 1,
      witness: 'Take the second piece from the top of the pile (one action): the hand takes it, and the piece that lay on it stays behind and drops one plank\'s thickness, level, onto the next piece down, as every piece resting on another does when that one is taken.',
      check: {
        witness: ({ sim }) => [{ take: pileTopFirst({ desc: sim.desc })[1] }],
        read: ({ sim, motion }) => {
          const [top, second, third] = pileTopFirst({ desc: sim.desc });
          if (sim.held() !== second) return -1;
          const topBounds = sim.bounds(top);
          if (topBounds.min[1] < sim.bounds('bench').max[1] - 0.05) return 2;
          if (motion.get(top)!.degrees >= SEEN.degrees) return 3;
          // Where the top piece lay as first found: risen from there, it came up with the hand.
          const startBottom = atStart({ sim: new Sim(sim.desc) }).bounds(top).min[1];
          if (topBounds.min[1] > startBottom + SEEN.metres) return 0;
          return Math.abs(topBounds.min[1] - sim.bounds(third).max[1]) < 0.01 ? 1 : -1;
        },
      },
    },
  ],
});
