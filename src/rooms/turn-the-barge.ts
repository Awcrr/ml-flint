//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge basin: warp a barge a quarter turn round in its basin with two hawsers from one capstan.
//
// A square basin, 3 m inside, holds a 150 kg barge, 2.4 x 0.7 m, lying across the room; its slick bottom sits on
// the basin's slick steel floor, and its berth is the same spot turned a quarter turn. The barge has two eyes at
// each end, 24 cm either side of its middle line, and one on each long side. A capstan on the floor at the left winds
// two hawsers onto one barrel, so every quarter turn takes in both alike. One hawser leads to the far left corner,
// along the far quay and round a bollard on the far edge; the other along the near quay and round a bollard on the
// near edge. The two bollards stand 24 cm off the middles of their quays, both the same way. Each hawser ends in a
// hook, lying at the right-hand corner of its quay, that goes in any eye. Two timber piles stand in the basin, just
// off two opposite corners of the barge as it lies.
//
// Two equal pulls in opposite directions at opposite ends of the barge make a couple: with the far hawser on one
// end and the near hawser on the other, the barge turns about its middle, near enough, and goes nowhere, and it
// stops by itself where both hawsers are as short as they can be, pulling straight apart, with the two eyes they are
// hooked to on the line between the bollards: hooked rightly, in its berth, held there by the capstan. The trap is
// the breast lines: hooked to the side eyes facing their bollards, the hawsers pull straight apart from the first
// and the capstan stalls. Both hooks in one end eye drag the barge along its length into the basin wall. An end and
// a side eye turn it partway and pin it askew, off the middle; one hook alone tows the barge end first against its
// bollard's wall.
//
// Two things must be found, by looking or by winding and paying out again. Which way round it turns: the end with
// the far hook swings to the far quay, and the piles stand where the ends would swing one way round, one beside each
// end; so the far hook goes in the end the piles let swing to the far quay. Which pair of end eyes: turned that way
// into its berth, one long side of the barge faces the way the bollards stand off, and that side's two end eyes are
// the pair that come to rest on the bollards' line. The variants:
//     v0  bollards to the right, piles off the near right and far left corners: the right end swings to the far
//         quay, so the far hook in the right end's near eye and the near hook in the left end's near eye
//     v1  bollards to the left, the same piles: the right end swings far, so the far hook in the right end's far eye
//         and the near hook in the left end's far eye
//     v2  bollards to the left, piles off the far right and near left corners: the left end swings far, so the far
//         hook in the left end's near eye and the near hook in the right end's near eye
// Hooked the wrong way round, the barge turns 3.5 degrees at most before a pile holds each end, and the capstan
// stalls with the barge shoved along its length, as far as the basin's end wall. Hooked the right way round in the
// other side's end eyes, it comes round beside its berth, 36 to 38 cm aside against a pile; one end's near eye with
// the other's far eye leaves it 21 to 27 cm aside and 10 to 13 degrees askew. The answer settles within 3 cm and
// 1.5 degrees. Hooked from the start and wound a click at a time, no wrong hooking brings the barge nearer its berth
// than 14 cm or 14 degrees at any moment; clicked fast, hooked again after a first tow with one hook, or with a hook
// taken off or the capstan paid out in the middle of a swing, no nearer than 10 cm or 10 degrees. So no variant's
// answer opens another: v0's and v1's turn the same way and hook each other's other side, and v2's turns the way
// their piles forbid, as v2's piles forbid theirs. A player tells them apart by which way the bollards stand off,
// against the berth's outline, and which corners the piles stand off; or by winding: the barge either will not turn
// or comes round beside its berth, and paying out undoes either.
//
// How it is built. The room's floor is fixed, so the basin is walled rather than sunk: its walls' tops are the
// quay, flush with the deck, and keep the player out of the water. Hooks are welded into an eye where they are
// set; an eye takes two, side by side, which turns the berthed barge 1.5 degrees or sets it 3 cm aside at most.
// The side eyes stand 0.3 m toward the right end rather than at the very middle: hooked across, each hawser over
// the deck to the far side's eye, the lines also make a couple once the barge turns a little, and sweep it round;
// off the middle, that sweep turns it about a point 0.3 m from its middle, so it never passes through the outline,
// and the piles stop it a third of a turn round. The piles stand 5 cm off the barge's sides, 0.4 m in from its
// ends, so the wrong way round it meets both at once, one either side, and cannot slide clear along its length
// before an end meets the basin's wall; they keep 35 cm clear of it in its berth, and stand below the hawsers, which
// pass over them. The barge is damped (linear 3, angular 4) so that it follows the hawsers without coasting: it
// settles within moments of the capstan stopping, never drifts on the slick floor, does not swing past its berth
// when the capstan is clicked fast, and does not coast into it when a hook is taken off or the capstan paid out in
// the middle of a swing. The engine's cable pulls on the hook alone, so the hooks are heavy (8 kg) to give the
// hawsers a firm hold on the barge, and get continuous collision: a hook set down beyond its hawser's reach is
// snapped back at tens of metres a second. Each quarter turn takes in 30 cm; the seventh, hooked rightly, overwinds
// both hawsers by a centimetre, so the capstan holds the barge snug in its berth and further clicks stall and fall
// back to it. That leaves each hawser 12 cm to spare to the farthest eye. The hooks start with their hawsers laid
// along the quays, slack, so winding with nothing hooked plainly draws both hooks in alike, after two quarter turns
// where the bollards stand to the left and four where they stand to the right.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const CX = 0.4, CZ = -0.6; // the basin's centre
const H = 1.5; // half the basin's inside width
const WALL_T = 0.3;
const PLATE = 0.02; // the steel bottom's top face
const QUAY = 0.32; // the quay's top face: the basin's walls
const HULL_H = 0.3;
const HALF_L = 1.2, HALF_W = 0.35;
const DECK = 0.015; // the deck planking, drawn on top of the hull
const Y = 0.42; // the hawsers run level at this height
const EYE_END = 1.08, EYE_SIDE = 0.24; // the eyes' bars, from the barge's middle
const EYE_ACROSS = 0.24; // the end eyes stand in pairs, this far either side of the barge's middle line
const SIDE_X = 0.3; // the side eyes stand this far toward the right end from the middle
const OFF = EYE_ACROSS; // the bollards stand this far off the middles of their quays
const HOOK_OUT = 0.12; // a hook's eye, where its hawser is made fast, stands this far out from the barge's eye
const PAIR = 0.03; // two hooks can share an eye, this far either side of its middle
const BOLLARD = 0.07;
const BZ = H + WALL_T / 2; // the bollards and leads stand on the quay's middle line
const TURN = BOLLARD + 0.01; // the hawser turns round the bollard this far from its axis
const PER_CLICK = 0.3; // hawser taken in by a quarter turn of the capstan
const WIND = PER_CLICK / (Math.PI / 2); // per radian
const CLICKS = 7; // quarter turns of the capstan that bring the barge round, hooked rightly
const SNUG = (BZ - TURN) - (EYE_END + HOOK_OUT); // bollard to hook with the barge in its berth
const REACH = SNUG - 0.01 + CLICKS * PER_CLICK; // hawser from its bollard to its hook: the last quarter turn overwinds it a centimetre
const QUARTERS = 12;
const PULL = 40; // the capstan's greatest torque, N m
const CAP_X = CX - 2.6;
const DRUM = 0.16;
const BARGE_MASS = 150, HOOK_MASS = 8;
// The piles stand this far off the basin's centre along and across the barge as it lies: beside its sides 0.4 m in
// from its ends, 5 cm clear.
const PILE_X = 0.8, PILE_Z = 0.49, PILE_R = 0.09, PILE_TOP = 0.38;
const IRON = '#3b3a44', IRON_LIGHT = '#5d6070', HULL = '#3f5f73', STRAKE = '#2b3640', PLANK = '#c8a878', SEAM = '#8f7350';
const STONE = '#9690ad', COPING = '#c4bed8', STEEL = '#7c8aa6', STEEL_SEAM = '#66718a', TIMBER = '#7d6248';

/**
 * A hook, standing as it does in an eye: its own eye (where the hawser is made fast) at the origin, its shank
 * running back along -x, and its bill dropping down and turning back under the shank. Only the shank is solid.
 */
function hookParts(): PartDef[] {
  return [
    part.box([0.15, 0.03, 0.03], { at: [-0.085, 0, 0] }),
    part.cylinder(0.03, 0.022, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
    part.box([0.03, 0.08, 0.03], { at: [-0.155, -0.025, 0], visualOnly: true }),
    part.box([0.06, 0.026, 0.03], { at: [-0.125, -0.052, 0], visualOnly: true }),
  ];
}

/**
 * An eye: a staple on the deck, its bar standing across `out` (a unit vector in the deck plane) at `at`, in the
 * barge's frame, where the deck's face is at height `top` and the hawsers at `line`.
 */
function eyeParts(at: [number, number], out: [number, number], top: number, line: number): PartDef[] {
  const [x, z] = at, [ox, oz] = out;
  const yaw = (trig.atan2(-oz, ox) * 180) / Math.PI;
  const barY = line - 0.03, h = barY - top;
  const across = (d: number): Vec3 => [x - oz * d, 0, z + ox * d];
  const post = (d: number) => {
    const p = across(d);
    return part.box([0.022, h + 0.011, 0.022], { at: [p[0], top + (h + 0.011) / 2, p[2]], rot: [0, yaw, 0], color: IRON, visualOnly: true });
  };
  return [
    part.box([0.06, 0.008, 0.16], { at: [x, top + 0.004, z], rot: [0, yaw, 0], color: IRON, visualOnly: true }),
    post(-0.065), post(0.065),
    part.box([0.022, 0.022, 0.152], { at: [x, barY, z], rot: [0, yaw, 0], color: IRON, visualOnly: true }),
  ];
}

type Side = -1 | 1;
interface Variant {
  /** Which way both bollards stand off the middles of their quays: 1 to the right, -1 to the left. */
  bollards: Side;
  /** The corners of the barge the piles stand off: 1 the near right and far left, -1 the far right and near left. */
  piles: Side;
}
// v0, v1 and v2, as the header lists them.
const VARIANTS: Variant[] = [
  { bollards: 1, piles: 1 },
  { bollards: -1, piles: 1 },
  { bollards: -1, piles: -1 },
];
/**
 * The answer. The piles let the barge turn only one way round: `turn` 1 swings its right end to the far quay (piles
 * off the near right and far left), -1 its left end. Turned that way into its berth, one long side faces the way the
 * bollards stand off, and its end eyes come to rest on their line: `row` 1 the near side's pair, -1 the far side's.
 */
const answerOf = ({ bollards, piles }: Variant) => ({ turn: piles, row: (bollards * piles) as Side });

export default defineRoom<Variant>({
  id: 'turn-the-barge',
  number: 111,
  title: 'Barge basin',
  group: 'Pulleys and winches',
  abilities: ['spatial-cognition'],
  goal: 'Turn the barge into its berth, a quarter turn from where it lies.',
  notes: 'The capstan winds both hawsers in together, and pays both out. Each hawser runs round a bollard and ends in a hook that goes in any eye on the barge; an eye takes two hooks. The basin\'s bottom and the barge\'s are slick.',
  palette: 'twilight',
  size: [7, 3, 7],
  spawn: { at: [1.8, 2.6], look: [0.0, 0.2, -0.9] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // The far hook in the end that is to swing to the far quay, the near hook in the other, both in the row of eyes on
    // the bollards' line once turned; then wind.
    const { turn, row } = answerOf(v);
    return [
      { take: 'far hook' },
      { put: 'far hook', at: [CX + turn * (EYE_END + HOOK_OUT), QUAY, CZ + row * EYE_ACROSS - PAIR] },
      { take: 'near hook' },
      { put: 'near hook', at: [CX - turn * (EYE_END + HOOK_OUT), QUAY, CZ + row * EYE_ACROSS - PAIR] },
      { click: 'capstan', times: CLICKS },
    ];
  },
  build(r, v) {
    // The basin: a slick steel bottom inside four stone walls whose tops are the quay.
    const outer = H + WALL_T;
    const wall = (x: number, z: number, sx: number, sz: number): PartDef[] => [
      part.box([sx, QUAY - 0.05, sz], { at: [x, (QUAY - 0.05) / 2, z], color: STONE }),
      part.box([sx, 0.05, sz], { at: [x, QUAY - 0.025, z], color: COPING }),
    ];
    const seams: PartDef[] = [];
    for (const d of [-0.75, 0, 0.75]) {
      seams.push(part.box([2 * H, 0.002, 0.012], { at: [0, PLATE + 0.001, d], color: STEEL_SEAM, visualOnly: true }));
      seams.push(part.box([0.012, 0.002, 2 * H], { at: [d, PLATE + 0.001, 0], color: STEEL_SEAM, visualOnly: true }));
    }
    r.body({
      name: 'basin', at: [CX, 0, CZ], fixed: true, friction: 0,
      parts: [
        part.box([2 * H, PLATE, 2 * H], { at: [0, PLATE / 2, 0], color: STEEL }),
        ...wall(0, -BZ, 2 * outer, WALL_T),
        ...wall(0, BZ, 2 * outer, WALL_T),
        ...wall(-BZ, 0, WALL_T, 2 * H),
        ...wall(BZ, 0, WALL_T, 2 * H),
        ...seams,
      ],
    });

    // The barge, lying across the room: a flat-bottomed hull with raked ends, planked on top.
    const y0 = PLATE + HULL_H / 2 + 0.001;
    const hb = HULL_H / 2;
    const hull: Vec3[] = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      hull.push([sx * (HALF_L - 0.15), -hb, sz * (HALF_W - 0.02)]);
      hull.push([sx * HALF_L, hb, sz * HALF_W]);
    }
    const top = hb + DECK; // the deck's face, barge frame
    const eyes: [string, [number, number], [number, number]][] = [
      ['right near eye', [EYE_END, EYE_ACROSS], [1, 0]],
      ['right far eye', [EYE_END, -EYE_ACROSS], [1, 0]],
      ['left near eye', [-EYE_END, EYE_ACROSS], [-1, 0]],
      ['left far eye', [-EYE_END, -EYE_ACROSS], [-1, 0]],
      ['far side eye', [SIDE_X, -EYE_SIDE], [0, -1]],
      ['near side eye', [SIDE_X, EYE_SIDE], [0, 1]],
    ];
    const planks: PartDef[] = [part.box([2 * HALF_L - 0.06, DECK, 2 * HALF_W - 0.04], { at: [0, hb + DECK / 2, 0], color: PLANK, visualOnly: true })];
    for (const z of [-0.2, -0.067, 0.067, 0.2]) planks.push(part.box([2 * HALF_L - 0.08, 0.003, 0.008], { at: [0, top + 0.0015, z], color: SEAM, visualOnly: true }));
    const barge = r.body({
      name: 'barge', at: [CX, y0, CZ], mass: BARGE_MASS, friction: 0, restitution: 0,
      linearDamping: 3, angularDamping: 4, color: HULL,
      parts: [
        part.hull(hull),
        // A rubbing strake round the top of the hull.
        part.box([2 * HALF_L + 0.02, 0.04, 0.025], { at: [0, hb - 0.03, HALF_W], color: STRAKE, visualOnly: true }),
        part.box([2 * HALF_L + 0.02, 0.04, 0.025], { at: [0, hb - 0.03, -HALF_W], color: STRAKE, visualOnly: true }),
        part.box([0.025, 0.04, 2 * HALF_W], { at: [HALF_L, hb - 0.03, 0], color: STRAKE, visualOnly: true }),
        part.box([0.025, 0.04, 2 * HALF_W], { at: [-HALF_L, hb - 0.03, 0], color: STRAKE, visualOnly: true }),
        ...planks,
        ...eyes.flatMap(([, at, out]) => eyeParts(at, out, top, Y - y0)),
      ],
    });

    // The hooks, lying on the quay at the right-hand corners, their hawsers along the quay to the bollards.
    const hookY = QUAY + 0.015 + 0.001;
    const farHook = r.body({ name: 'far hook', at: [CX + BZ - 0.12, hookY, CZ - BZ], rot: [90, 180, 0], mass: HOOK_MASS, carry: true, friction: 0.5, ccd: true, parts: hookParts() });
    const nearHook = r.body({ name: 'near hook', at: [CX + BZ - 0.12, hookY, CZ + BZ], rot: [-90, 180, 0], mass: HOOK_MASS, carry: true, friction: 0.5, ccd: true, parts: hookParts() });

    // Each eye takes two hooks side by side, welded in where they are set: the hook's eye stands just outboard.
    for (const [name, [ex, ez], [ox, oz]] of eyes) {
      const yaw = (trig.atan2(-oz, ox) * 180) / Math.PI;
      for (const k of [-1, 1]) {
        const at: Vec3 = [CX + ex + ox * HOOK_OUT - oz * k * PAIR, Y, CZ + ez + oz * HOOK_OUT + ox * k * PAIR];
        r.seat({ name: `${name} ${k}`, body: barge, at, rot: [0, yaw, 0], radius: 0.15, accepts: [farHook, nearHook], attach: 'weld' });
      }
    }

    // A bollard on the far and the near quay, both off their middles the same way, and a lead at each corner by the
    // capstan.
    const bollardX = CX + v.bollards * OFF;
    for (const side of [-1, 1]) {
      r.body({
        at: [bollardX, QUAY, CZ + side * BZ], fixed: true, color: IRON,
        parts: [
          part.cylinder(BOLLARD, 0.2, { at: [0, 0.1, 0] }),
          part.cylinder(BOLLARD + 0.025, 0.035, { at: [0, 0.2, 0], color: IRON_LIGHT }),
          part.box([0.24, 0.012, 0.2], { at: [0, 0.006, 0], visualOnly: true }),
        ],
      });
      r.body({
        at: [CX - BZ, QUAY, CZ + side * BZ], fixed: true, color: IRON,
        parts: [
          part.cylinder(0.035, Y - QUAY + 0.05, { at: [0, (Y - QUAY + 0.05) / 2, 0] }),
          part.cylinder(0.06, 0.03, { at: [0, Y - QUAY, 0], color: IRON_LIGHT, visualOnly: true }),
          part.box([0.16, 0.012, 0.16], { at: [0, 0.006, 0], visualOnly: true }),
        ],
      });
    }

    // The capstan: a barrel on a vertical spindle, a drumhead with bars on top, and the crank above it.
    const frame = r.body({
      at: [CAP_X, 0, CZ], fixed: true, color: IRON,
      parts: [
        part.box([0.62, 0.05, 0.62], { at: [0, 0.025, 0] }),
        part.cylinder(0.2, 0.2, { at: [0, 0.15, 0], color: IRON_LIGHT }),
      ],
    });
    const barrel = 0.3, headY = barrel / 2 + 0.035;
    const drum = r.body({
      name: 'drum', at: [CAP_X, Y, CZ], mass: 20, role: 'worked',
      parts: [
        part.cylinder(DRUM, barrel),
        part.cylinder(DRUM + 0.06, 0.07, { at: [0, headY, 0] }),
        ...[0, 60, 120, 180, 240, 300].map((a) => part.box([0.03, barrel - 0.02, 0.05], {
          at: [trig.cos((a * Math.PI) / 180) * DRUM, 0, trig.sin((a * Math.PI) / 180) * DRUM], rot: [0, -a, 0], visualOnly: true,
        })),
        ...[45, 135, 225, 315].map((a) => part.box([0.3, 0.035, 0.035], {
          at: [trig.cos((a * Math.PI) / 180) * (DRUM + 0.2), headY, trig.sin((a * Math.PI) / 180) * (DRUM + 0.2)], rot: [0, -a, 0], color: PLANK, visualOnly: true,
        })),
      ],
    });
    const capstan = r.hinge(frame, drum, {
      at: [CAP_X, Y, CZ], axis: [0, 1, 0], stops: Array.from({ length: QUARTERS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 80, maxForce: PULL,
      handle: { name: 'capstan', at: [0, headY + 0.035, 0], normal: [0, 1, 0] },
    });

    // The hawsers: off the barrel, to the lead at the corner, along the quay, round the bollard and out to the hook.
    for (const [side, hook] of [[-1, farHook], [1, nearHook]] as const) {
      const bz = CZ + side * BZ;
      const exit: Vec3 = [CAP_X, Y, CZ + side * DRUM];
      const lead: Vec3 = [CX - BZ, Y, bz];
      const p1: Vec3 = [bollardX - TURN, Y, bz];
      const p2: Vec3 = [bollardX - TURN * Math.SQRT1_2, Y, bz - side * TURN * Math.SQRT1_2];
      const p3: Vec3 = [bollardX, Y, bz - side * TURN];
      const d = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const length = d(exit, lead) + d(lead, p1) + d(p1, p2) + d(p2, p3) + REACH;
      r.cable({
        name: side < 0 ? 'far hawser' : 'near hawser', length, drum: { joint: capstan, radius: WIND },
        points: [[r.room, exit], [r.room, lead], [r.room, p1], [r.room, p2], [r.room, p3], [hook, r.find(hook).at]],
      });
    }

    // Two timber piles in the basin, just off two opposite corners of the barge as it lies: in the way of its turning
    // one way, clear of it turning the other and in its berth. Below the hawsers, so they pass over.
    const pileHeight = PILE_TOP - PLATE;
    for (const end of [-1, 1]) {
      r.body({
        at: [CX + end * PILE_X, PLATE, CZ + end * v.piles * PILE_Z], fixed: true, friction: 0, color: TIMBER,
        parts: [
          part.cylinder(PILE_R, pileHeight, { at: [0, pileHeight / 2, 0] }),
          ...[0.1, pileHeight - 0.05].map((bandY) => part.cylinder(PILE_R + 0.008, 0.025, { at: [0, bandY, 0], color: IRON, visualOnly: true })),
        ],
      });
    }

    r.goal(r.outline(barge, { at: [CX, y0, CZ], rot: [0, 90, 0] }));
  },
});
