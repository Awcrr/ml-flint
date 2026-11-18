//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spring line: three hook plates hang one below another on identical coil springs. Load their trays so all
// three come down to their outlines at once.
//
// A steel guide rod stands in the middle of the room. Three hook plates ride it on free vertical guides, one
// above another. A coil spring round the rod hangs the top plate from the rod's head, a second hangs the
// middle plate from the top plate, and a third hangs the bottom plate from the middle one. Each plate carries
// a walled tray on a short arm, the three trays facing different ways (right, left, front) so each can be
// loaded without another in the way. On the bench stand four cylinders of one metal and one width, 1, 1, 2
// and 3 kg: each kilogram is one ring-marked disc, so height shows mass. A kilogram stretches a spring 7 cm.
// The ghost outlines sit some way below where the plates start; how far is what the variants change (below).
//
// Each spring carries everything hung below it, so the puzzle is worked from the bottom up. In v0 the outlines sit 28,
// 49 and 56 cm below where the top, middle and bottom plates start: the bottom tray alone sets how far the lowest
// spring opens (7 cm, so 1 kg), the bottom two trays together set the middle spring (21 cm, so 3 kg between them: the
// 2 kg on the middle tray), and the top spring opens 7 cm for every kilogram anywhere (28 cm: 1 kg more, on the top
// tray). The 3 kg cylinder is left over. The bottom plate must drop furthest, so the tempting move is to give it the
// biggest weight; but 3 kg there runs the bottom plate down onto its stop block, past its outline, whatever goes above.
// Setting the plates one at a time from the top fails too: every load added below pulls the plates already set further
// down. Every other way of loading the trays leaves some plate 5 cm or more from its outline, and the outlines are
// judged to 2.5 cm.
//
// Variants: how far below its plate each outline sits, and so which cylinder each tray takes. The cylinders, springs
// and plates are the same in all three, and the stop block stands 5.5 cm under the bottom tray's outline in each, so
// it is as much taller or shorter as that outline is higher or lower (21.5, 28.5 and 7.5 cm).
//   v0: outlines 28, 49 and 56 cm down (top, middle, bottom), so the springs open 28, 21 and 7 cm and carry 4, 3 and
//       1 kg: 1 kg on the top tray, the 2 kg on the middle, 1 kg on the bottom, the 3 kg left over.
//   v1: 28, 42 and 49 cm; springs 28, 14 and 7, carrying 4, 2 and 1 kg: the 2 kg on the top tray, 1 kg on the
//       middle, 1 kg on the bottom, the 3 kg left over.
//   v2: 42, 63 and 70 cm; springs 42, 21 and 7, carrying 6, 3 and 1 kg: the 3 kg on the top tray, the 2 kg on the
//       middle, 1 kg on the bottom, a 1 kg left over.
// So knowing that each spring carries everything below it is not the answer: how much each carries is read off the
// outlines, from the bottom up, in the room. The trap stands in all three (the 3 kg on the bottom tray runs its plate
// onto the block), and v2's answer is its very opposite, the heaviest cylinder on top. The bottom tray takes a 1 kg in
// every variant; the top and middle trays change. (With these cylinders, more on the bottom tray puts that plate's
// outline 8 cm or less above the floor, or, at 1, 1 and 2 kg, sets the block low enough that the spare 2 kg stood
// beside the rod props an overloaded bottom tray inside its outline.) Each answer puts one cylinder on each tray, so
// none lies on the way to another (on the way to one, a tray is still empty), and played on another variant each
// leaves a plate 5.5 cm or more off: v0's on v1 leaves the middle plate 6 cm low and the bottom one on its block, v1's
// on v0 the middle and bottom plates 7 cm high, v2's on either runs the bottom plate onto its block and the others 8 to
// 11 cm low, and v0's and v1's on v2 leave every plate 14 cm or more high. A player tells the variants apart by
// looking: set against v0's, v1's middle and bottom outlines (and the block) stand 7 cm higher and its top one where it
// was, and v2's three stand 14 cm lower, its top one just under where the bottom plate starts and its block a low
// step. Or by trying, cheaply and undoably: a cylinder on a tray brings each plate down 7 cm a kilogram for every
// spring above it, so where the plates settle against the outlines shows what is still missing, and where.
//
// The block under the bottom tray is its stop: an overloaded bottom plate rests on it 5.5 cm past the outline. A
// prop only takes load off a plate, so the other two trays must still hold their answers and the propped one at least
// its own. In v2 the answer takes 6 of the 7 kg, so overloading any tray takes the last 1 kg and leaves nothing to
// prop with. In v0 and v1 that leaves at most one cylinder spare, and a prop under the middle or top plate would have
// to stand 47 cm or more tall, more than any one cylinder reaches; so the one prop that could help is the spare 1 kg
// under the bottom plate, rescuing the 3 kg on the bottom tray. It finds nowhere to stand:
// - On the block: the block runs 4 cm past the tray at the sides and front, so a piece stood on it reaches at least
//   2.5 cm in under the tray and, being 11 cm or more in every direction, holds the plate at least 5 cm short.
// - On the floor or the rod's base disc: the plates hang high enough that the block stands taller (21.5 cm in v0,
//   28.5 in v1) than the 1 kg reaches from either in any pose (17 and 20 cm, on its diagonal), so a piece there never
//   meets the plate. (Hung 11 cm lower, the 1 kg stood on the disc under the bottom hub would hold the plate inside
//   its outline.)
// - Across the gap between the rod and the block, under the arm: the block starts 2 cm in from the tray's back edge,
//   so the gap is 18 cm, more than the 1 kg's diagonal, and nothing lodges there between the rod and the block's edge.
// The margins matter because a plate edge coming down a few millimetres over a piece's rim slides down its side and
// sticks there by friction at any height; every piece under the plate is at least 2.5 cm under it.
//
// The plates' own weight already hangs in the springs at the start, so the top spring starts the most
// stretched, and the top plate's ghost falls between the middle and bottom plates rather than over either (in v2,
// where the top plate drops furthest, just under where the bottom plate starts).
//
// Physics: the guides are frictionless but viscous and the springs undamped, so the plates settle in a few
// seconds to exactly the weight each spring carries (spring damping in this engine drags the rest point and
// makes pieces creep in the trays). Each guide is anchored at its plate's centre of mass, about 20 cm out
// towards the tray: a guide anchored on the rod instead makes the engine's springs read soft by centimetres
// under an off-centre load. The springs still pull on the rod's axis, 20 cm from the centre of mass; the solid
// hub keeps that distance down, and it costs under a millimetre. The middle and top guides have lower limits
// 17 and 32 cm past their outlines, far past any loading that could open the door, so nothing can run one plate
// into the next.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const Z = -0.7; // the rod's axis
const ROD = 0.02;
const PER_KG = 0.07; // one kilogram stretches a spring 7 cm
const K = 9.81 / PER_KG;
const REST = 0.067; // each spring's unstretched length, set so the top plate's ghost falls between the plates below
const PLATE = 0.6; // kg, each hook plate with its arm and tray
const HUB_R = 0.07, HUB_H = 0.05;
const Y_BOTTOM = 0.85; // high enough that nothing stood on the floor reaches the bottom plate (see the note at the top)
// Each spring starts stretched by the plates hanging below it.
const gap = (below: number) => HUB_H + REST + below * PLATE * PER_KG;
const Y_MIDDLE = Y_BOTTOM + gap(1);
const Y_TOP = Y_MIDDLE + gap(2);
const Y_HEAD = Y_TOP + HUB_H / 2 + REST + 3 * PLATE * PER_KG; // where the top spring hangs from
const TRAY = 0.3; // tray outside width
const TRAY_AT = 0.33; // tray centre from the rod
const WALL = 0.035; // wall height above the tray floor
const TRAY_UNDER = -HUB_H / 2 + 0.005; // the trays' undersides, below each plate's centre
// The cylinders: one width, 11 cm of height for each kilogram.
const PIECE_R = 0.065, DISC = 0.11;
// The block under the bottom tray: the tray comes to rest on it 5.5 cm past its outline (see the note at the top).
const GAP = DISC / 2;
// It runs 4 cm past the tray at the sides and front but starts 2 cm in from the tray's back edge, 18 cm from the rod.
const BLOCK_BACK = TRAY_AT - TRAY / 2 + 0.02, BLOCK_FRONT = TRAY_AT + TRAY / 2 + 0.04;
// The middle and top guides' lower limits stand 17 and 32 cm past their outlines, far past any loading, and high
// enough that the middle plate never reaches the bottom one resting on its block.
const MIDDLE_PAST = 17, TOP_PAST = 32;

type Piece = 'cylinder 1a' | 'cylinder 1b' | 'cylinder 2' | 'cylinder 3';
interface Variant {
  /** How far each plate's outline sits below where it starts, in cm: top, middle, bottom. */
  drops: [number, number, number];
  /** The cylinder each tray takes in the answer. */
  top: Piece; middle: Piece; bottom: Piece;
}
// A spring opens 7 cm for each kilogram hung below it, so the top plate drops 7 cm for every kilogram on the trays,
// the middle 7 cm more for each on the bottom two, and the bottom 7 cm more again for each on its own.
const VARIANTS: Variant[] = [
  { drops: [28, 49, 56], top: 'cylinder 1b', middle: 'cylinder 2', bottom: 'cylinder 1a' }, // 1, 2, 1 kg
  { drops: [28, 42, 49], top: 'cylinder 2', middle: 'cylinder 1b', bottom: 'cylinder 1a' }, // 2, 1, 1 kg
  { drops: [42, 63, 70], top: 'cylinder 3', middle: 'cylinder 2', bottom: 'cylinder 1a' }, // 3, 2, 1 kg
];

const PLATE_COLOUR = '#5f8fb0';
const TRAY_COLOUR = '#c9a77c';
const STEEL = '#8d949c';
const DARK = '#5d6168';

type Dir = 'right' | 'left' | 'front';

/** A plate's tray parts: an arm out from the hub and a walled tray, facing `dir`. */
function trayParts(dir: Dir): PartDef[] {
  const t = 0.008, w = 0.01, ty = TRAY_UNDER + t / 2;
  const arm = TRAY_AT - TRAY / 2 - HUB_R + 0.01;
  const local: [Vec3, Vec3, string][] = [
    [[arm, 0.03, 0.04], [HUB_R - 0.01 + arm / 2, ty + 0.01, 0], PLATE_COLOUR],
    [[TRAY, t, TRAY], [TRAY_AT, ty, 0], TRAY_COLOUR],
    [[w, WALL + t, TRAY], [TRAY_AT - TRAY / 2 + w / 2, ty + WALL / 2, 0], TRAY_COLOUR],
    [[w, WALL + t, TRAY], [TRAY_AT + TRAY / 2 - w / 2, ty + WALL / 2, 0], TRAY_COLOUR],
    [[TRAY - 2 * w, WALL + t, w], [TRAY_AT, ty + WALL / 2, TRAY / 2 - w / 2], TRAY_COLOUR],
    [[TRAY - 2 * w, WALL + t, w], [TRAY_AT, ty + WALL / 2, -TRAY / 2 + w / 2], TRAY_COLOUR],
  ];
  return local.map(([size, at, color]) => {
    if (dir === 'right') return part.box(size, { at, color });
    if (dir === 'left') return part.box(size, { at: [-at[0], at[1], -at[2]], color });
    return part.box([size[2], size[1], size[0]], { at: [at[2], at[1], at[0]], color });
  });
}

/** The centre of mass of a body's solid parts, which all share one density. */
function centroid(parts: PartDef[]): Vec3 {
  let v = 0;
  const c: Vec3 = [0, 0, 0];
  for (const p of parts.filter((q) => !q.visualOnly)) {
    const pv = volume(p.shape);
    v += pv;
    for (let i = 0; i < 3; i++) c[i] += pv * p.at[i];
  }
  return c.map((x) => x / v) as Vec3;
}

export default defineRoom<Variant>({
  id: 'spring-line',
  number: 30,
  title: 'Spring line',
  group: 'Springs',
  abilities: ['quantitative-reasoning'],
  goal: 'Bring all three hook plates down to their outlines at once.',
  notes: 'Each hook plate rides the rod freely and hangs from the spring above it; the three springs are alike. The cylinders on the bench are one metal and one width, so every disc weighs the same.',
  palette: 'workshop',
  size: [5, 3, 5],
  spawn: { at: [-0.1, 1.3], look: [-0.4, 0.7, Z] },
  variants: VARIANTS,
  // From the bottom up, as the room is worked out.
  solution: (variant) => [
    { take: variant.bottom },
    { put: variant.bottom, on: 'bottom plate', offset: [0, TRAY_AT] },
    { take: variant.middle },
    { put: variant.middle, on: 'middle plate', offset: [-TRAY_AT, 0] },
    { take: variant.top },
    { put: variant.top, on: 'top plate', offset: [TRAY_AT, 0] },
  ],
  build(r, { drops }) {
    const [dropTop, dropMiddle, dropBottom] = drops.map((centimetres) => centimetres / 100);
    // The block's top stands 5.5 cm under the bottom tray's underside when the plate is in its outline.
    const PLINTH = Y_BOTTOM - dropBottom + TRAY_UNDER - GAP;
    const postTop = Y_HEAD + 0.06;
    const post = r.body({
      name: 'rod', at: [0, 0, Z], fixed: true,
      parts: [
        part.cylinder(ROD, postTop, { at: [0, postTop / 2, 0], color: STEEL }),
        part.cylinder(0.1, 0.03, { at: [0, 0.015, 0], color: STEEL }),
        // The head the top spring hangs from.
        part.cylinder(0.075, 0.05, { at: [0, Y_HEAD + 0.025, 0], color: STEEL }),
        part.cylinder(0.035, 0.02, { at: [0, postTop - 0.01, 0], color: DARK }),
      ],
    });
    // The block the bottom tray comes to rest on.
    r.box({
      name: 'stop block', at: [0, PLINTH / 2, Z + (BLOCK_BACK + BLOCK_FRONT) / 2],
      size: [TRAY + 0.08, PLINTH, BLOCK_FRONT - BLOCK_BACK], fixed: true, color: '#a89c8a',
    });

    const plate = ({ name, y, dir, above, anchorY, drop, low }: {
      name: string; y: number; dir: Dir; above: typeof post; anchorY: number; drop: number; low: number;
    }) => {
      const parts = [
        part.cylinder(HUB_R, HUB_H, { color: PLATE_COLOUR }),
        ...trayParts(dir),
        // A hook ring on top and an eye underneath, where the springs are fixed.
        part.cylinder(0.045, 0.012, { at: [0, HUB_H / 2 + 0.006, 0], color: DARK, visualOnly: true }),
        part.cylinder(0.045, 0.012, { at: [0, -HUB_H / 2 - 0.006, 0], color: DARK, visualOnly: true }),
      ];
      const com = centroid(parts);
      const p = r.body({ name, at: [0, y, Z], mass: PLATE, role: 'cargo', friction: 0.9, parts });
      // The guide is anchored at the plate's centre of mass (see the note at the top).
      r.slide(post, p, { at: [com[0], y + com[1], Z + com[2]], axis: [0, 1, 0], limits: [low, 0.12], friction: 25 });
      r.spring(above, p, { anchorA: [0, anchorY, Z], anchorB: [0, y + HUB_H / 2, Z], rest: REST, stiffness: K, damping: 0 });
      r.goal(r.outline(p, { at: [0, y - drop, Z], vertical: 0.025 }));
      return p;
    };
    const top = plate({ name: 'top plate', y: Y_TOP, dir: 'right', above: post, anchorY: Y_HEAD, drop: dropTop, low: -(drops[0] + TOP_PAST) / 100 });
    const middle = plate({
      name: 'middle plate', y: Y_MIDDLE, dir: 'left', above: top, anchorY: Y_TOP - HUB_H / 2, drop: dropMiddle,
      low: -(drops[1] + MIDDLE_PAST) / 100,
    });
    // The bottom plate's limit is just past where its tray meets the block, which stops it first.
    plate({
      name: 'bottom plate', y: Y_BOTTOM, dir: 'front', above: middle, anchorY: Y_MIDDLE - HUB_H / 2, drop: dropBottom,
      low: -dropBottom - GAP - 0.015,
    });

    // The bench and the four cylinders, all one metal and one width, so a cylinder's height is its mass: each
    // kilogram is one ring-marked disc.
    const BX = -1.45, BZ = -0.55, BY = 0.7;
    r.body({
      at: [BX, 0, BZ], fixed: true,
      parts: [
        part.box([0.5, 0.05, 1.1], { at: [0, BY - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, BY - 0.05, 0.05], { at: [sx * 0.2, (BY - 0.05) / 2, sz * 0.48] })),
      ],
    });
    ([['cylinder 1a', 1, 0.36], ['cylinder 1b', 1, 0.14], ['cylinder 2', 2, -0.08], ['cylinder 3', 3, -0.32]] as const).forEach(([name, kg, dz]) => {
      const height = DISC * kg;
      const rings = Array.from({ length: kg - 1 }, (_, i) => part.cylinder(PIECE_R + 0.003, 0.008, { at: [0, -height / 2 + DISC * (i + 1), 0], color: '#3e4146', visualOnly: true }));
      r.body({
        name, at: [BX, BY + height / 2 + 0.002, BZ + dz], mass: kg, carry: true, color: DARK, friction: 0.9,
        parts: [part.cylinder(PIECE_R, height), ...rings],
      });
    });
  },
});
