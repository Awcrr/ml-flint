//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Arch and centering: lower the centering post from under a small arch and leave the arch standing.
//
// Two light timber piers stand on stone plinths, each hinged along its outer foot so it stands plumb but can lean
// outward onto a stone block beside it. Two half-arch ribs hinge on the piers' inner top edges and meet at the crown,
// which rests on the head of a centering post. The post stands on a timber prop on its sleeve: take the prop out and
// the post sinks into the sleeve, and nothing raises it again, as centering is struck once. An arch pushes its piers
// outward as well as down. While the post holds the crown there is no push; strike it and the ribs lean on each other
// at the crown and thrust the piers apart. Bare, the piers lean out onto their blocks and the arch sags. Weight on top
// of a pier presses it down onto its outer foot and keeps it plumb: two iron pinnacles wait on a table, and each pier's
// top has two seats for them, one behind the other. The iron keystone boss looks as if it locks the arch, but weight on
// the crown makes the arch push harder, and the small boss there overturns a pier however the pinnacles stand. Answer:
// set the pinnacles where the piers need them, keep the boss off the crown, then take out the prop.
//
// Where they are needed is what changes. A pier turns over about its outer foot: the arch's push at its top turns it
// out, and each weight on it holds it by how far in from the foot it bears, the pier's own and a pinnacle's at its
// middle, the rib's at its inner edge. So the thicker a pier, the more it holds by itself and the more a pinnacle on it
// holds. The piers come in three thicknesses, timber frames as heavy as they are thick, and the variants pair them:
//     v0  stout (13 cm) and stout             one pinnacle on each pier
//     v1  slender (8 cm) and broad (28 cm)    both pinnacles on the slender left pier, none on the broad one
//     v2  broad and slender                   both on the slender right pier
// Bare, a pier stands under the arch only from 19 cm thick, so the broad one stands alone and a stout one falls. One
// pinnacle holds a stout pier from 0.52 of its weight. The slender pier needs both, which hold it from 0.69 of their
// weight, while one alone would have to weigh 1.37 to 1.39 times as much. So each way of setting the two pinnacles on
// the piers opens one variant only: one on each leaves the slender pier of v1 or v2 with one, and it leans out; both on
// the left leaves the right pier bare, stout in v0 and slender in v2; both on the right leaves the left pier bare,
// stout in v0 and slender in v1. Every wrong way leaves a pier on its block, 4 degrees out; each answer stands plumb.
// And once the post is down it stays down, and the arch's push with it, so moving the pinnacles afterwards never brings
// a leaned pier back: a wrong try needs the reset, and tries made one after another without it pass through one
// variant's answer at most. A player tells the variants apart by looking at the piers, alike or not and which is the
// slender one, or by trying: with one pinnacle on each, the struck post leaves the arch standing in v0 and leans the
// slender pier out in v1 and v2, which shows which pier needs both, and the reset sets the post back on its prop. On
// the crown the boss overturns the answer of v0 from 0.34 of its weight, the slender pier with both pinnacles from
// 0.25, and the broad pier bare from 0.47.
//
// Physics. The ribs only meet once the post sinks (their crown ends stand 4 mm apart while it holds them), so the piers
// stand plumb at the start. The crown ends meet in a ridge-and-notch joggle, so a lopsided push cannot slide one rib
// down past the other, and the ribs are slick, so they slide across the post's head as the piers settle. A pier leans
// at most 4 degrees, stopping 2 mm short of its block on its hinge's limit, which takes the rib's hinge 5 cm out where
// the outline allows 2. Nothing raises the post again: raised, it would take the push away and a bare pier would swing
// back plumb, so one fixed list of the three ways of setting the pinnacles, the post raised and the pinnacles lifted
// back to the table after each, would open every variant at its own answer. Its slide is free, damped so that it sinks
// its 32 cm in under 2 s, and it stands on the prop, which goes down only in a seat: under the head, where it never
// goes back once taken (the head rests on it, so even at once there is no room for it), or on its stand on the table.
// With the post down, a pier that has leaned stays on its block whatever is then set on it or lifted off it, the
// slender pier held over by a pinnacle on it, the stout one no longer helped by one. The blocks are not shelves: their
// tops fall away from the piers at 50 degrees and they run past the piers' ends, so a pinnacle set on one tips and
// slides off to the floor, and nothing can be propped against a pier's outer face to buttress it (a pinnacle pushed
// against one would hold its pier by friction alone). The boss goes down only in a seat, on the crown or back on its
// stand, so it is never a third weight on a pier. The pinnacles (16 kg) are slim, 6 cm square, so that one seated on
// the slender pier clears the rib by a centimetre; each seat takes a pinnacle set down anywhere on its half of the
// pier's top.

import { defineRoom, part, type BodyRef, type PartOpts } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.7; // the arch stands across x in this plane
const PLINTH = 0.18; // the plinths' height
const PIER_H = 0.75;
const PIER_D = 0.28; // pier depth (z)
const IN = 0.38; // the piers' inner faces stand at x = +-IN
const YS = PLINTH + PIER_H; // the springing: the piers' tops, where the ribs hinge
const B = IN; // the ribs' extrados radius about (0, YS): their outer corners hinge on the piers' inner top edges
const A = 0.32; // the ribs' intrados radius
const RIB_D = 0.18;
const N = 6; // voussoirs per rib
const SOFFIT = YS + A * trig.sin((1 - 1 / N) * Math.PI / 2); // the flat underside of the crown
const TOP = YS + B; // the flat top of the crown, where the boss sits
const PAD = 0.05; // the top's half-width
const GAP = 0.004; // between the crown ends while the post holds them
const JOG = 0.02; // the joggle: the ridge reaches this far either side of the middle
const TILT = 4; // degrees a pier can lean out before it meets its block
const BLOCK_H = 0.42; // the stone blocks: height of the inner top edge the pier leans onto
const BLOCK_W = 0.12;
const BLOCK_D = PIER_D + 0.04; // they run 2 cm past the pier's ends
const WEATHER = 50; // degrees their tops fall away from the pier

/** A pier's thickness (x), from its inner face to its outer foot, where it is hinged. */
const PIERS = { slender: 0.08, stout: 0.13, broad: 0.28 } as const;
type Pier = keyof typeof PIERS;
/** How many pinnacles each kind of pier needs to stand under the arch. */
const NEEDS: Record<Pier, number> = { slender: 2, stout: 1, broad: 0 };
interface Variant {
  /** The left pier and the right pier. */
  piers: [Pier, Pier];
}
const VARIANTS: Variant[] = [
  { piers: ['stout', 'stout'] }, // a pinnacle on each pier
  { piers: ['slender', 'broad'] }, // both on the left pier
  { piers: ['broad', 'slender'] }, // both on the right pier
];

const FRAME = 3.5 / 0.13; // a timber pier's mass per metre of thickness (kg/m): the stout pier weighs 3.5 kg
const RIB_MASS = 4;
const PINNACLE_MASS = 16;
const BOSS_MASS = 5;

const PIN: Vec3 = [0.06, 0.3, 0.06]; // a pinnacle's shaft; a spire on top
const SPIRE = 0.1;
const SEAT_Z = 0.07; // each pier top has two pinnacle seats, this far in front of and behind its middle
const BOSS: [number, number, number, number] = [0.07, 0.11, 0.075, 0.1]; // bottom and top widths, height, depth

// The centering post: a shaft that slides down into a fixed sleeve, its head just under the crown. It stands on a
// timber prop, a fork round the shaft from the sleeve's cap to the head; without it the post sinks into the sleeve.
const HEAD_TOP = SOFFIT - 0.0005;
const HEAD = 0.05;
const SINK = 0.32; // how far the post sinks
const SLEEVE_TOP = HEAD_TOP - HEAD - SINK - 0.04;
const SHAFT_FOOT = SLEEVE_TOP - 0.1;
const CAP = 0.02; // the plate on the sleeve's top that the prop stands on
const PROP_H = HEAD_TOP - HEAD - (SLEEVE_TOP + CAP); // from the cap to the head's underside
const PROP_MASS = 1.5;
const SINKING = 120; // the damping on the post's slide (N per m/s), so it sinks its 32 cm in under 2 s

const TABLE: Vec3 = [1.3, 0.6, -0.5]; // its top centre
const PROP_STAND: Vec3 = [TABLE[0] - 0.2, TABLE[1], TABLE[2] + 0.14]; // where the prop stands on the table, its foot

const rad = (d: number) => (d * Math.PI) / 180;
const IRON = '#5d6168';
const TIMBER = '#c8955c';
const STONE = '#d9cdb8';

type Side = -1 | 1; // left, right
type End = -1 | 1; // back, front
const sideName = (side: Side) => (side < 0 ? 'left' : 'right');
/** The kind of pier a variant stands on a side. */
const pierOn = ({ variant, side }: { variant: Variant; side: Side }): Pier => variant.piers[side < 0 ? 0 : 1];
/** Where a pinnacle stands in a seat on a pier's top: over the middle of its thickness, at its back or front. */
const seatAt = ({ variant, side, end }: { variant: Variant; side: Side; end: End }): Vec3 =>
  [side * (IN + PIERS[pierOn({ variant, side })] / 2), YS + PIN[1] / 2, Z + end * SEAT_Z];

/**
 * A convex polygon (x, y corners in order) extruded `depth` along z, as a hull part centred on its own origin (so its
 * outline ghost is drawn in place).
 */
function prism(poly: [number, number][], depth: number, o: PartOpts = {}): PartDef {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const pts = [-depth / 2, depth / 2].flatMap((z) => poly.map(([x, y]) => [x - cx, y - cy, z] as Vec3));
  return part.hull(pts, { ...o, at: [cx, cy, 0] });
}

/**
 * One rib's voussoirs, in its body frame (origin at its hinge on the pier's inner top edge). side: +1 right, -1 left.
 * The crown voussoirs have flat soffits, which rest on the post's head, and flat tops, where the boss sits. They meet
 * in a joggle: the right one ends in a ridge that fits a notch in the left one with a few millimetres to spare.
 */
function ribParts(side: 1 | -1): PartDef[] {
  const local = (poly: [number, number][]): [number, number][] => poly.map(([x, y]) => [x - side * B, y - YS]);
  const at = (rho: number, th: number): [number, number] => [side * rho * trig.cos(th), YS + rho * trig.sin(th)];
  const colour = (i: number) => (i % 2 ? '#b07a48' : '#bd8752');
  const parts: PartDef[] = [];
  for (let i = 0; i < N - 1; i++) {
    const t0 = (i / N) * Math.PI / 2, t1 = ((i + 1) / N) * Math.PI / 2;
    parts.push(prism(local([at(A, t0), at(A, t1), at(B, t1), at(B, t0)]), RIB_D, { color: colour(i) }));
  }
  const t = (1 - 1 / N) * Math.PI / 2, mid = (SOFFIT + TOP) / 2;
  const [ax, , bx, by] = [...at(A, t), ...at(B, t)];
  const jx = side * (A + ((mid - SOFFIT) / (by - SOFFIT)) * (B - A)) * trig.cos(t); // the radial joint at mid height
  const c = { color: colour(N - 1) };
  // Half of the boss's seat on top of the crown.
  parts.push(part.box([PAD - 0.004, 0.006, BOSS[3] + 0.02], { at: [side * (PAD / 2 + 0.002) - side * B, TOP + 0.003 - YS, 0], color: IRON, visualOnly: true }));
  if (side > 0) {
    parts.push(prism(local([[ax, SOFFIT], [JOG + GAP / 2, SOFFIT], [-JOG + GAP / 2, mid], [JOG + GAP / 2, TOP], [PAD, TOP], [bx, by]]), RIB_D, c));
  } else {
    parts.push(prism(local([[ax, SOFFIT], [JOG - GAP / 2, SOFFIT], [-JOG - GAP / 2, mid], [jx, mid]]), RIB_D, c));
    parts.push(prism(local([[jx, mid], [-JOG - GAP / 2, mid], [JOG - GAP / 2, TOP], [-PAD, TOP], [bx, by]]), RIB_D, c));
  }
  return parts;
}

export default defineRoom<Variant>({
  id: 'pinnacles',
  number: 81,
  title: 'Arch and centering',
  group: 'Building and stacking',
  abilities: ['quantitative-reasoning'],
  goal: 'Lower the centering post into its sleeve and leave the arch standing in its outline.',
  notes: 'Each timber pier is hinged along its outer foot and can lean out onto the stone block beside it. The two ribs hinge on the piers and meet at the crown, which rests on the centering post. The post stands on a timber prop; without it the post sinks into its sleeve. The iron pinnacles, the keystone boss and the prop can be carried and set in their seats.',
  palette: 'sunroom',
  size: [6, 3, 5.5],
  spawn: { at: [0.5, 1.35], look: [0.45, 0.88, Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    // On each pier as many pinnacles as it needs, in its back seat first, then the prop out from under the post.
    const seats = ([-1, 1] as const).flatMap((side) => Array.from({ length: NEEDS[pierOn({ variant, side })] },
      (_, k) => seatAt({ variant, side, end: k ? 1 : -1 })));
    return [
      ...(['pinnacle A', 'pinnacle B'] as const).flatMap((name, i): SolutionStep[] =>
        [{ take: name }, { put: name, at: [seats[i][0], YS, seats[i][2]] }]),
      { take: 'prop' },
      { put: 'prop', at: PROP_STAND },
    ];
  },
  build(r, variant) {
    const ribs: BodyRef[] = [];
    const piers: BodyRef[] = [];
    for (const side of [-1, 1] as const) {
      const name = sideName(side);
      const thickness = PIERS[pierOn({ variant, side })];
      const cx = side * (IN + thickness / 2), foot = side * (IN + thickness);
      const plinth = r.box({ name: `${name} plinth`, at: [cx, PLINTH / 2, Z], size: [thickness, PLINTH, PIER_D], fixed: true, color: STONE });
      // The block the pier leans out onto: its top inner edge meets the pier's outer face at the pier's full lean. Its
      // top is weathered, falling steeply away from the pier, so nothing set on it stays there to prop the pier, and it
      // runs past the pier's ends, so nothing on the floor reaches the pier's outer face either.
      const xb = IN + thickness + (BLOCK_H - PLINTH) * trig.tan(rad(TILT)) + 0.002, xo = xb + BLOCK_W;
      const fall = BLOCK_W * trig.tan(rad(WEATHER));
      r.body({
        name: `${name} block`, at: [side * (xb + xo) / 2, 0, Z], fixed: true, color: STONE, friction: 0.4,
        parts: [prism([[xb, 0], [xo, 0], [xo, BLOCK_H - fall], [xb, BLOCK_H]].map(([x, y]) => [side * (x - (xb + xo) / 2), y] as [number, number]), BLOCK_D)],
      });

      // A light timber frame (two posts, a cap, a sill and a cross brace), as heavy as it is thick, hinged along its
      // outer foot. Its two pinnacle seats are marked on its cap.
      const post = (z: number) => part.box([thickness, PIER_H - 0.08, 0.05], { at: [0, 0, z] });
      const pier = r.body({
        name: `${name} pier`, at: [cx, PLINTH + PIER_H / 2, Z], mass: FRAME * thickness, color: TIMBER, friction: 0.6,
        parts: [
          part.box([thickness, 0.04, PIER_D], { at: [0, PIER_H / 2 - 0.02, 0] }),
          part.box([thickness, 0.04, PIER_D], { at: [0, -PIER_H / 2 + 0.02, 0] }),
          post(PIER_D / 2 - 0.025), post(-PIER_D / 2 + 0.025),
          ...[-1, 1].map((s) => part.box([thickness - 0.04, 0.72, 0.03], { rot: [s * 18.5, 0, 0], color: '#b9864f' })),
          part.cylinder(0.018, PIER_D + 0.03, { at: [side * thickness / 2, -PIER_H / 2, 0], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          ...[-1, 1].map((end) => part.box([PIN[0] + 0.02, 0.008, PIN[2] + 0.02], { at: [0, PIER_H / 2 + 0.004, end * SEAT_Z], color: IRON, visualOnly: true })),
        ],
      });
      r.hinge(plinth, pier, { at: [foot, PLINTH, Z], axis: [0, 0, -side], limits: [0, rad(TILT)], friction: 3 });
      piers.push(pier);

      const rib = r.body({ name: `${name} rib`, at: [side * B, YS, Z], friction: 0.1, mass: RIB_MASS, parts: ribParts(side) });
      r.hinge(pier, rib, { at: [side * B, YS, Z], axis: [0, 0, -side], limits: [-1.6, 0.05], friction: 1 });
      ribs.push(rib);
    }

    // The pinnacles and the boss, on a table to one side. The boss goes down only in a seat: on the crown, or back on
    // its stand on the table.
    r.box({ name: 'table', at: [TABLE[0], TABLE[1] / 2, TABLE[2]], size: [0.62, TABLE[1], 0.42], fixed: true, color: TIMBER });
    const pinnacle = (name: string, x: number) => r.body({
      name, at: [x, TABLE[1] + PIN[1] / 2 + 0.002, TABLE[2]], carry: true, color: IRON, friction: 0.8,
      mass: PINNACLE_MASS,
      parts: [
        part.box(PIN),
        part.hull([
          ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx * PIN[0] * 0.4, -SPIRE / 4, sz * PIN[2] * 0.4] as Vec3)),
          [0, (3 * SPIRE) / 4, 0],
        ], { at: [0, PIN[1] / 2 + SPIRE / 4, 0] }),
        part.ball(0.012, { at: [0, PIN[1] / 2 + SPIRE + 0.004, 0], visualOnly: true }),
      ],
    });
    const pinnacles = [pinnacle('pinnacle A', TABLE[0] - 0.2), pinnacle('pinnacle B', TABLE[0] - 0.05)];
    const [w0, w1, bh, bd] = BOSS;
    const bossAt: Vec3 = [TABLE[0] + 0.15, TABLE[1] + bh / 2 + 0.002, TABLE[2]];
    const boss = r.body({
      name: 'boss', at: bossAt, carry: true, seatsOnly: true, color: IRON, friction: 0.8,
      mass: BOSS_MASS,
      parts: [
        prism([[-w0 / 2, -bh / 2], [w0 / 2, -bh / 2], [w1 / 2, bh / 2], [-w1 / 2, bh / 2]], bd),
        part.cylinder(0.022, 0.012, { at: [0, 0.003, bd / 2 + 0.006], rot: [90, 0, 0], color: '#e8c34a', visualOnly: true }),
      ],
    });
    r.seat({ name: 'boss stand', at: bossAt, accepts: [boss], holding: boss, radius: 0.1 });

    piers.forEach((pier, i) => {
      const side: Side = i ? 1 : -1;
      for (const end of [-1, 1] as const) {
        r.seat({
          name: `${sideName(side)} pier ${end > 0 ? 'front' : 'back'}`, body: pier, at: seatAt({ variant, side, end }),
          accepts: pinnacles, attach: 'weld', radius: 0.07,
        });
      }
    });
    r.seat({ name: 'crown', body: ribs[1], at: [0, TOP + BOSS[2] / 2, Z], accepts: [boss], radius: 0.1 });

    // The centering post. Its head is slick, so the ribs slide across it as the piers settle.
    const sleeve = r.body({
      name: 'sleeve', at: [0, 0, Z], fixed: true, color: '#9a7b5a',
      parts: [
        part.box([0.08, SLEEVE_TOP, 0.08], { at: [0, SLEEVE_TOP / 2, 0] }),
        part.box([0.24, 0.03, 0.24], { at: [0, 0.015, 0] }),
        part.box([0.16, CAP, 0.14], { at: [0, SLEEVE_TOP + CAP / 2, 0] }),
      ],
    });
    const shaft = HEAD_TOP - HEAD - SHAFT_FOOT;
    const centering = r.body({
      name: 'centering post', at: [0, HEAD_TOP, Z], mass: 2, role: 'worked', friction: 0,
      parts: [
        part.box([0.15, HEAD, RIB_D - 0.02], { at: [0, -HEAD / 2, 0] }),
        part.box([0.05, shaft, 0.05], { at: [0, -HEAD - shaft / 2, 0] }),
      ],
    });
    // Free to sink, slowly, to the bottom of its travel, and nothing in the room lifts it again.
    r.slide(sleeve, centering, { at: [0, HEAD_TOP, Z], axis: [0, -1, 0], limits: [0, SINK], friction: SINKING });

    // The prop: two timber legs either side of the shaft, joined behind it, standing on the sleeve's cap under the
    // head. It goes down only in a seat: under the head, where it never fits again once taken (the head rests on it),
    // or on its stand on the table.
    const propAt: Vec3 = [0, SLEEVE_TOP + CAP + PROP_H / 2, Z];
    const prop = r.body({
      name: 'prop', at: propAt, carry: true, seatsOnly: true, color: TIMBER, friction: 0.6, mass: PROP_MASS,
      parts: [
        ...[-1, 1].map((legSide) => part.box([0.03, PROP_H - 0.001, 0.12], { at: [legSide * 0.045, 0, 0] })),
        part.box([0.12, PROP_H - 0.001, 0.024], { at: [0, 0, -0.048] }),
      ],
    });
    r.seat({ name: 'under the post', body: sleeve, at: propAt, accepts: [prop], holding: prop, attach: 'weld', radius: 0.08 });
    r.seat({ name: 'prop stand', at: [PROP_STAND[0], PROP_STAND[1] + PROP_H / 2 + 0.002, PROP_STAND[2]], accepts: [prop], radius: 0.1 });

    r.goal(
      r.outline(ribs[0], { at: [-B, YS, Z], horizontal: 0.02, vertical: 0.02, angle: 3 }),
      r.outline(ribs[1], { at: [B, YS, Z], horizontal: 0.02, vertical: 0.02, angle: 3 }),
      r.outline(centering, { at: [0, HEAD_TOP - SINK, Z], horizontal: 0.03, vertical: 0.03 }),
    );
  },
});
