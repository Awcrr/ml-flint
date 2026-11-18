//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corbel: four long planks and a top piece built out from a stone shelf, course on course, until the top piece lies
// in its outline.
//
// A stone shelf runs out from the left wall and ends over open floor. Four identical 1.2 m pine planks lie in a pile
// on a bench by the back wall, and with them the top piece, cut from the same board: a fifth whole plank, a short
// plank or a block, by the variant. Set down on the shelf or on another piece, a piece sits square in a seat, in whole
// 2 cm steps along it, and it grips where it lies: it can tip off, but never slide. Each long face of a piece has a
// line painted every 10 cm, so a step can be read by eye. The outline is the top piece's shape and floats at the fifth
// course, so all five pieces go into one stack with the top piece on top. Each piece can reach out only as far as the
// weight of everything above it allows: the top piece can pass the plank below by nearly half its own length, and
// each plank under it can pass the one below by nearly half a plank's length times its own weight over its weight and
// all above it. That weight grows going down, so the steps shrink going down; how fast they shrink turns on what the
// top piece weighs, which goes with its length.
//
// The variants change the top piece, and so the outline, where it floats and every step of the answer:
//     v0  a fifth whole plank (6 kg)                   outline's end 1.18 m out, its middle 58 cm   50, 28, 18, 14, 8
//     v1  a short plank, 50 cm (2.5 kg)                outline's end 1.03 m out, its middle 78 cm   17, 38, 22, 16, 10
//     v2  a block, 10 cm (0.5 kg)                      outline's end 1.01 m out, its middle 96 cm    1, 50, 24, 18, 8
// each answer given from the top down: each piece's end past the end of the one below, the last past the shelf's edge,
// with 4 cm or more in hand at every course (5.8, 5.5 and 4.0 cm at the least). Under a whole plank the steps go as a
// harmonic series, a half, a quarter, a sixth, an eighth and a tenth of a plank; under a light piece the plank below
// it can go out much further, 38 cm or 50 where a whole plank allows 28, and the rest shrink faster. Each outline
// stands 16 to 19 cm short of the most its stack can reach (1.34, 1.20 and 1.20 m), and 12 to 14 cm short of the
// furthest a stack the seats allow stands with 6 mm in hand (1.30, 1.15 and 1.15 m). A player tells the variants
// apart by looking: the piece on top of the pile is a plank like the others, a 50 cm plank with four lines on its
// face, or a block; and the outline is that piece's shape, each at its own place.
//
// Of the 24 orders of the answer's four lower steps, nine stand in v0, five in v1 and six in v2. An even staircase
// fails both ways: in v0 18 cm steps stand but reach only 90 cm, and 20 cm steps topple off the shelf from the bottom
// course; in v1 no even staircase holds the short plank further out than 96 cm, and 22 cm steps topple; in v2 none
// holds the block past 84 cm, and 24 cm steps topple. Nor can the top plank of v0's 18 cm staircase be pushed out the
// missing 28 cm: the bottom course has 3 cm to spare, so the top goes out 12 cm more and no further. Building the lower
// four just past the outline's middle in whatever steps come to hand and dropping the top piece in the outline works in
// v0 four times in five, putting plank 2's end 60 cm out in steps of 2 to 24 cm; 2 cm further out, about seven times
// in ten. Steps of 12 cm or less never get plank 2 past the outline's middle. In v1, about one in four of the ways to
// put plank 2's end 80 cm out in steps of 2 to 24 cm stands, and in v2 no stack of steps up to 24 cm does it; with
// steps of up to 56 cm, about one in 2.3 of the ways to put plank 2's end just past the outline's middle stands in v0,
// one in 5.2 in v1 and one in 7.5 in v2.
// No variant's answer opens another, nor lies on the way to one: the outline wants the top piece's middle 58, 78 or
// 96 cm out, 18 cm or more apart, against the outline's 1.2 cm. Nor do one variant's lower four serve another's top
// piece in its outline: under v0's, plank 2's end stands at 68 cm, short of the short plank's and the block's middles,
// so they fall off; under v1's, at 86 cm, the whole plank topples the stack off the shelf, its weight 0.6 cm past where
// the shelf bears, and the block's middle is past plank 2's end; under v2's, the whole plank topples it by 5.5 cm and
// the short plank by 1.2 cm. Other lower fours do hold two variants' top pieces in their outlines with 4 mm in hand:
// steps of 10, 14, 22 and 38 cm hold both the whole plank and the short plank, and 10, 18, 24 and 48 both the short
// plank and the block. None holds the whole plank and the block: under a stack that holds the block, the whole plank
// topples it by 2.6 cm at the least, and over one that holds the whole plank, the block's middle lies past plank 2's
// end.
//
// The outlines stand well short of what the stacks can reach, and the answers are chosen to stand with a seat or two
// off at any course rather than with the most in hand: with the outline 2 cm from the limit, a stack within a seat of
// the answer at each of the lower four courses stands only 43% of the time, and a stack that is wrong lower down says
// so only when the top piece goes on and brings it all down. As built, such a stack, the top piece in the outline,
// stands 100%, 99% and 81% of the time (the block on top can only stand so far past the plank under it), and within two
// seats 93%, 83% and 68% (120 such stacks each). The scale lets a player see what each step is.
//
// The cap stone's end is rounded over 3 cm, so a stack bears no further out on the shelf than 3 cm short of its end.
// Each piece is three coincident boxes: a contact between two planks is soft, and with one box the answer sank 2 cm
// into itself and tipped a degree at the top; three times the contacts leave it within 3 mm of square. So the outline
// is drawn from a pattern of the top piece of one box, laid up out of sight inside the cap stone, and any piece of its
// length lying square in it counts, within 1.2 cm: less than a step, so a top piece one seat off does not. A seat sets
// a piece down half a millimetre above where it rests, so setting the top piece on does not rock a stack that is only
// just balanced. In v1 and v2 the top piece lies on top of the pile, and drops onto the next plank as each is taken.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { dot, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const SHELF_H = 0.9; // the shelf's top
const SHELF_Z = -1.2; // the line of the shelf, and of every course on it
const SHELF_D = 0.4; // front to back
const WALL_X = -3.5; // the left wall
const EDGE = -2.1; // the shelf's end
const PL = 1.2, PT = 0.06, PW = 0.2; // a plank: length, thickness, width
const PM = 6; // kg, a plank's; the top piece is cut from the same board, so it weighs as its length
const PINE = '#e9c48c';
const SCALE = 0.1, SCALE_INK = '#9c7444'; // a line on each long face of a piece every 10 cm
const STEP = 0.02; // seats every 2 cm
const NOSE = 0.03; // the radius the shelf's end is rounded over
const LIFT = 0.0005; // a piece set down in a seat drops this far
const COURSES = 5;
const TOL = 0.012; // the outline's sideways tolerance: less than a step

const BENCH_Y = 0.46; // the bench top
const BENCH_Z = -2.15;
const BENCH_X = 0.75; // the middle of the pile

interface Variant {
  /** The top piece's length: a whole plank, a short plank or a block, of the planks' width and thickness. */
  top: number;
  /** How far the outline's outer end stands past the shelf's edge. */
  reach: number;
  /** Each piece's end past the end of the one below it, bottom course first, the bottom one past the shelf's edge, in cm. */
  answer: number[];
}
const VARIANTS: Variant[] = [
  { top: PL, reach: 1.18, answer: [8, 14, 18, 28, 50] }, // five whole planks
  { top: 0.5, reach: 1.03, answer: [10, 16, 22, 38, 17] }, // a short plank on top
  { top: 0.1, reach: 1.01, answer: [8, 18, 24, 50, 1] }, // a block on top
];

/** Where plank k lies in the pile on the bench, counting up. Plank 1 is the top piece: on top of the pile when short. */
const pileLevel = (v: Variant, k: number) => (v.top === PL ? k - 1 : k === 1 ? COURSES - 1 : k - 2);

export default defineRoom<Variant>({
  id: 'corbel',
  number: 97,
  title: 'Corbel',
  group: 'Building and stacking',
  abilities: ['quantitative-reasoning'],
  goal: 'Build out from the shelf until the top piece lies in its outline.',
  notes: 'The planks and the top piece are cut from one pine board, so each weighs as its length, and they grip where they lie. Set down on the shelf or on another piece, a piece sits square to it, in whole 2 cm steps along it. The cap stone is rounded over at its end.',
  palette: 'sherbet',
  size: [7, 3, 5],
  spawn: { at: [-0.3, 1.9], look: [-1.3, 0.8, -1.4] },
  variants: VARIANTS,
  // Bottom course first: each piece set down with its end past the end of the one below by its step, the top piece last.
  solution: (v) => {
    const steps: SolutionStep[] = [];
    let end = 0;
    for (let c = 0; c < COURSES; c++) {
      end += v.answer[c] / 100;
      const name = `plank ${COURSES - c}`, pieceLength = c === COURSES - 1 ? v.top : PL;
      steps.push({ take: name }, { put: name, at: [EDGE + end - pieceLength / 2, SHELF_H + c * PT, SHELF_Z] });
    }
    return steps;
  },
  build(r, v) {
    const ghost: Vec3 = [EDGE + v.reach - v.top / 2, SHELF_H + (COURSES - 1) * PT + PT / 2, SHELF_Z];
    // The stone shelf, running out from the left wall: a cap stone over three courses of blocks.
    const len = EDGE - WALL_X;
    const cx = (WALL_X + EDGE) / 2;
    const CAP = 0.1, GAP = 0.006, INSET = 0.015, CAP_D = SHELF_D + 2 * INSET;
    // The cap stone's end is rounded over, so whatever rests on it bears no further out than NOSE short of its end.
    const nose: Vec3[] = [];
    for (const z of [-CAP_D / 2, CAP_D / 2]) {
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * (Math.PI / 2);
        nose.push([len / 2 - NOSE + NOSE * trig.sin(a), SHELF_H - NOSE + NOSE * trig.cos(a), z]);
      }
      nose.push([len / 2, SHELF_H - CAP, z], [len / 2 - NOSE, SHELF_H - CAP, z]);
    }
    const stone: PartDef[] = [
      part.box([len - NOSE, CAP, CAP_D], { at: [-NOSE / 2, SHELF_H - CAP / 2, 0], color: '#c9b8ab' }),
      part.hull(nose, { color: '#c9b8ab' }),
    ];
    const rows = 3, rowH = (SHELF_H - CAP) / rows;
    for (let row = 0; row < rows; row++) {
      const cuts = row % 2 === 0 ? [0, 0.46, 0.94, len] : [0, 0.22, 0.7, 1.16, len];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const x0 = cuts[i] + (i > 0 ? GAP / 2 : 0), x1 = cuts[i + 1] - (i + 2 < cuts.length ? GAP / 2 : 0);
        const shadeOf = ['#d8c9bd', '#cfbfb2', '#ddd0c5', '#d3c3b6'][(row * 3 + i) % 4];
        stone.push(part.box([x1 - x0, rowH - GAP, SHELF_D], { at: [-len / 2 + (x0 + x1) / 2, rowH * row + rowH / 2, 0], color: shadeOf }));
      }
    }
    r.body({ name: 'shelf', at: [cx, 0, SHELF_Z], fixed: true, friction: 1, parts: stone });
    // Seats along the shelf: a plank from its back end against the wall to its middle over the edge.
    const kLo = Math.ceil((PL - len + 0.01) / STEP), kHi = Math.floor(PL / 2 / STEP);
    for (let k = kLo; k <= kHi; k++) {
      r.seat({ name: `shelf ${k}`, at: [EDGE - PL / 2 + k * STEP, SHELF_H + PT / 2 + LIFT, SHELF_Z], radius: 0.21 });
    }
    // The outline is drawn from a pattern of the top piece laid up inside the cap stone, out of sight.
    const pattern = r.box({ name: 'pattern', at: [cx - NOSE / 2, SHELF_H - CAP / 2, SHELF_Z], size: [v.top, PT, PW], fixed: true });

    // A low bench by the back wall, and the four planks and the top piece in a pile on it.
    r.body({
      name: 'bench', at: [BENCH_X, 0, BENCH_Z], fixed: true,
      parts: [
        part.box([1.4, 0.05, 0.36], { at: [0, BENCH_Y - 0.025, 0] }),
        ...[-0.62, 0.62].flatMap((x) => [-0.13, 0.13].map((z) => part.box([0.06, BENCH_Y - 0.05, 0.06], { at: [x, (BENCH_Y - 0.05) / 2, z] }))),
      ],
    });
    // Plank 1 is the top piece; the rest are whole planks. Any piece of the top piece's length lying square in the
    // outline counts: in v0, any plank.
    const lengthOf = (k: number) => (k === 1 ? v.top : PL);
    const fits: BodyRef[] = [];
    for (let k = 1; k <= COURSES; k++) {
      const pieceLength = lengthOf(k), jHi = Math.floor(pieceLength / 2 / STEP + 1e-9);
      const at: Vec3 = [BENCH_X, BENCH_Y + PT / 2 + 0.001 + pileLevel(v, k) * (PT + 0.001), BENCH_Z];
      // A scale painted on each long face, a line every 10 cm, so how far a piece stands out past the one below can be
      // read by eye. Drawn only, and unlined, as paint is. Each line's face lies in the plank's, so it is drawn over it.
      const scale: PartDef[] = [];
      for (let i = 1; i < Math.round(pieceLength / SCALE); i++) {
        for (const z of [-PW / 2 + 0.001, PW / 2 - 0.001]) scale.push(part.box([0.004, PT * 0.45, 0.002], { at: [-pieceLength / 2 + i * SCALE, 0, z], color: SCALE_INK, visualOnly: true, unlined: true }));
      }
      // Three coincident boxes: three times the contacts, so a loaded stack does not sag into itself.
      const p = r.body({
        name: `plank ${k}`, at, mass: PM * (pieceLength / PL), carry: true, friction: 1, color: PINE,
        parts: [part.box([pieceLength, PT, PW]), part.box([pieceLength, PT, PW]), part.box([pieceLength, PT, PW]), ...scale],
      });
      if (pieceLength === v.top) fits.push(p);
      // Seats along its top, in whole steps from its middle.
      for (let j = -jHi; j <= jHi; j++) {
        r.seat({ name: `${p.id} ${j}`, body: p, at: [BENCH_X + j * STEP, at[1] + PT + LIFT, BENCH_Z], radius: 0.11 });
      }
    }

    // The ghost; any piece of its length lying square in it counts.
    r.outline(pattern, { at: ghost, horizontal: TOL, vertical: 0.012, angle: 3 });
    const axes: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const inGhost: Check = (s) => fits.some((p) => {
      if (s.held() === p.id) return false;
      const at = s.position(p.id), q = s.rotation(p.id);
      if (trig.hypot(at[0] - ghost[0], at[2] - ghost[2]) > TOL || Math.abs(at[1] - ghost[1]) > 0.012) return false;
      return axes.every((e) => Math.abs(dot(rotate(q, e), e)) >= trig.cos((3 * Math.PI) / 180));
    });
    r.goal(inGhost);
  },
});
