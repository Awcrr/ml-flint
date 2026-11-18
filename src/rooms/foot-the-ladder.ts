//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ladder and lantern: a lantern must hang from the top of a ladder that leans on a slick steel panel, with a heavy
// sandbag hung where it lets the ladder stand.
//
// The ladder leans at 53 degrees against a steel panel with no grip at all, so the panel can only push its top
// straight out from the wall, and that push has to be held by the grip of its rubber feet in their grooves. What the
// top pushes is the turning of every weight on the ladder about its feet: a weight hung out toward the wall pushes
// hard, one hung over the feet barely at all, one hung behind the feet turns the ladder back off the panel, and every
// weight presses the feet down, adding grip. The bare ladder stands. The lantern hung at the top on its own makes the
// panel push harder than the feet can grip, and the ladder slips at once. The heavy sandbag hangs from any of three red
// hooks, each at the end of a steel arm reaching back from a rung (the sixth, the seventh and the eighth). Hung where
// it comes down over the feet, it adds grip and next to no push, and the ladder then holds the lantern. Hung out toward
// the wall, it adds more push than grip and the ladder slips; hung behind the feet, it topples the ladder back away
// from the wall, past upright. A fallen ladder lies on the floor until the reset.
//
// Variants: the panel stands out from the wall on a timber block, a different depth in each, so the ladder stands
// nearer the wall or farther from it. The three hooks hang at the same places in the room in every variant, each
// right over the feet of one variant, their arms as long as it takes.
//     v0  the block 0.1 m deep: the high hook (eighth rung) over the feet, the other two behind them
//     v1  0.52 m: the middle hook (seventh rung); the low one behind the feet, the high one out toward the wall
//     v2  0.94 m: the low hook (sixth rung); the other two out toward the wall
// The hooks are 0.42 m apart, measured out from the wall, and the ladder moves on by as much from one variant to the
// next, so a variant's own hook hangs 0.42 or 0.84 m out toward the wall or behind the feet in each other variant, and
// every hook but the variant's own brings the ladder down for good before the lantern goes on. It does so fast, even
// with the lantern hung in the same instant: a wrong hook taken off again within a quarter of a second leaves the
// ladder in its outline, and within 0.4 s near enough that the lantern alone, hung for just so long, slips it back in;
// from 0.45 s on the ladder is lost, and from half a second on it goes down on the floor whatever is done. So no wrong
// hook can be held for the second the door needs and then undone. The hooks hang high so that a sandbag behind the feet
// reaches the floor only once the ladder has gone past upright: hung from the third rung, it would prop the ladder up off
// the panel, and taken off, let it swing back into its outline. The lantern alone slips too, out of the outline in
// under half a second. So the door opens only with the sandbag on the variant's own hook when the lantern goes on:
// nothing tried on the way to one variant's answer leaves another standing, and because the hooks are at the same
// places, a sandbag put where one variant's answer hangs goes onto that same hook in the others. A player tells the
// variants apart by looking, at which hook comes down over the feet. The answer is the high hook, the middle one and
// the low one in turn; each hook, with its height and the length of its arm against the others', is the same in every
// variant, so no rule of height or of shape finds the answer in more than one. The sandbag goes down only onto a hook
// or back into its cradle on the bench, which it cannot be nudged out of, so it cannot be left resting on the rungs or
// the floor, where it would serve as a hook or a chock.
//
// Physics. The grip is all in the steel strips along the grooves' floors: the ladder itself is slick, and the engine
// averages the two. The grooves are cut in a slick floor plate. The ladder is 3 kg of wood with a 6 kg iron shoe
// welded over each foot (the engine spreads a body's mass by volume), which keep its weight low and its joints with
// the 60 kg sandbag firm; the shoes are round on top. The rubber feet are short, 10 cm, so the ladder rocks back on
// their back edges as soon as the weights' turning about them goes behind, and a sandbag behind the feet throws it
// over hard. The lantern is 2 kg. The feet grip at 0.09. In the engine, the ladder needs a grip of 0.055 bare
// and 0.048 with the sandbag on its variant's hook, with or without the lantern; 0.128 with the lantern alone; with
// the sandbag on the nearer hook out toward the wall 0.14, and 0.15 once the lantern is up; on the farther one 0.34.
// On a hook behind the feet it topples whatever the grip, even with the lantern hung in the same instant as the
// sandbag. The room works its engine harder (pgsIterations 4): at the default, the joints give under the sandbag on
// its arm, and the ladder needs 0.123 to stand on its answer in v0.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D = 6; // room depth; the back wall is at z = -D / 2
const BACK = -D / 2;
const PANEL_T = 0.02;
const LX = -0.8; // the ladder's middle, across the room
const L = 3.0; // feet to the top roller's centre
const LEAN_DEGREES = 53; // from the floor
const LEAN = deg(LEAN_DEGREES);
const UP: Vec3 = [0, trig.sin(LEAN), -trig.cos(LEAN)]; // up the ladder, towards the wall
const OUT: Vec3 = [0, trig.cos(LEAN), trig.sin(LEAN)]; // out of the ladder's face, away from the wall
const STRIP = 0.01; // the steel strips in the grooves' floors, which the feet grip
const PLATE = 0.04; // the slick floor plate the grooves are cut in
const R_TOP = 0.02; // the roller across the top, which rests on the panel
const RAIL_X = 0.25, RAIL_W = 0.04, RAIL_D = 0.06;
const PAD: Vec3 = [0.07, 0.07, 0.1]; // the rubber feet, short, so the ladder rocks back on them readily
const SHOE_R = 0.038, SHOE_LENGTH = 0.1; // the iron shoes, round bars along each foot
const GROOVE_W = 0.08;
const RUNG_R = 0.015, RUNG_STEP = 0.3; // nine rungs a foot apart
const HOOK_DROP = 0.04; // a hook's eye hangs this far under its arm
const MU = 0.09; // the feet's grip in their grooves (the ladder itself is slick: grip is the average of the two)

// Masses, kg.
const WOOD = 3, IRON_SHOE = 6, LANTERN = 2, SANDBAG = 60;

// The red hooks: on which rung each arm sits (so how high the hook hangs), and across the ladder from its middle. Each
// hangs at the same place in the room in every variant, right over the feet of the variant whose answer it is.
type HookName = 'low' | 'middle' | 'high';
const HOOK_NAMES: readonly HookName[] = ['low', 'middle', 'high'];
const HOOKS: Record<HookName, { rung: number; across: number }> = {
  low: { rung: 6, across: 0.1 },
  middle: { rung: 7, across: -0.1 },
  high: { rung: 8, across: 0.1 },
};

interface Variant {
  /** How far the timber block holds the panel out from the wall, m. */
  block: number;
  /** The hook that comes down over the feet. */
  answer: HookName;
}
const VARIANTS: Variant[] = [
  { block: 0.1, answer: 'high' },
  { block: 0.52, answer: 'middle' },
  { block: 0.94, answer: 'low' },
];

/** Where the ladder stands in a variant: its feet, and points up its middle line. */
function stand({ block }: { block: number }) {
  const face = BACK + block + PANEL_T; // the panel's face
  const footZ = face + R_TOP + L * trig.cos(LEAN);
  const along = (up: number): Vec3 => [LX, STRIP + up * UP[1], footZ + up * UP[2]];
  return { face, footZ, along };
}

/** The brass hook's eye, under the top rung on the left: where the lantern hangs in a variant. */
function lanternEye({ block }: { block: number }): Vec3 {
  const topRung = stand({ block }).along(2.7);
  return [LX - 0.12, topRung[1] - HOOK_DROP * OUT[1], topRung[2] - HOOK_DROP * OUT[2]];
}

/** A red hook's eye: under the end of its arm, which leaves its rung level and runs back to it. */
function hookEye(name: HookName): Vec3 {
  const hook = HOOKS[name];
  const overFeet = stand(VARIANTS.find((variant) => variant.answer === name)!).footZ;
  return [LX + hook.across, STRIP + RUNG_STEP * hook.rung * UP[1] - HOOK_DROP, overFeet];
}

const RED = '#c4513f'; // the sandbag's hooks, band and loop
const BRASS = '#d1a238'; // the lantern's hook and bail
const STEEL = '#8d969c', IRON = '#4a4a52', TIMBER = '#9c7a55';
const BENCH: Vec3 = [1.0, 0.45, -1.8];

export default defineRoom<Variant>({
  id: 'foot-the-ladder',
  number: 80,
  title: 'Ladder and lantern',
  group: 'Levers and weights',
  abilities: [],
  goal: 'Hang the lantern in its outline at the top of the ladder, with the ladder still standing in its outline.',
  notes: 'The rubber feet grip the steel strips in their grooves; the steel panel at the top has no grip. The sandbag hangs from any of the three red hooks, the lantern from the brass one.',
  palette: 'orchard',
  size: [6, 3.2, D],
  spawn: { at: [2.0, 0.0], look: [-0.8, 1.1, -2.2] },
  physics: { pgsIterations: 4 },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { take: 'sandbag' },
    { put: 'sandbag', at: hookEye(variant.answer) },
    { take: 'lantern' },
    { put: 'lantern', at: lanternEye(variant) },
  ],
  build(r, variant) {
    const pose = stand(variant);
    const MID = pose.along(L / 2);
    const fromMid = (point: Vec3): Vec3 => [point[0] - MID[0], point[1] - MID[1], point[2] - MID[2]];
    const TILT: Vec3 = [-(90 - LEAN_DEGREES), 0, 0]; // a part's local y runs up the ladder, its local z out of the face
    const brassEye = lanternEye(variant);

    // The slick steel floor plate, the grooves cut in it with the gripping strips along their floors, and a
    // kerb across its far end.
    const plateEnd = pose.footZ + 1.75;
    const plateMidZ = (pose.face + plateEnd) / 2, plateLength = plateEnd - pose.face;
    const edges = [-0.55, -RAIL_X - GROOVE_W / 2, -RAIL_X + GROOVE_W / 2, RAIL_X - GROOVE_W / 2, RAIL_X + GROOVE_W / 2, 0.55];
    const plate: PartDef[] = [[0, 1], [2, 3], [4, 5]].map(([from, to]) =>
      part.box([edges[to] - edges[from], PLATE, plateLength], { at: [(edges[from] + edges[to]) / 2, PLATE / 2, 0] }));
    plate.push(part.box([1.1, 0.14, 0.06], { at: [0, 0.07, plateLength / 2 + 0.03] }));
    r.body({ name: 'plate', at: [LX, 0, plateMidZ], fixed: true, friction: 0, color: '#a3aeb5', parts: plate });
    r.body({
      name: 'grooves', at: [LX, 0, plateMidZ], fixed: true, friction: 2 * MU, color: '#5d6870',
      parts: [-1, 1].map((side) => part.box([GROOVE_W, STRIP, plateLength], { at: [side * RAIL_X, STRIP / 2, 0] })),
    });
    // The timber block on the back wall, and the slick steel panel on it, with a lip either side to keep the roller
    // square to it.
    const panelH = 3.0 - PLATE;
    r.body({
      name: 'block', at: [LX, 1.5, BACK + variant.block / 2], fixed: true, color: TIMBER,
      parts: [part.box([1.0, 3.0, variant.block])],
    });
    r.body({
      name: 'panel', at: [LX, PLATE + panelH / 2, pose.face - PANEL_T], fixed: true, friction: 0, color: '#b3bec4',
      parts: [
        part.box([0.9, panelH, PANEL_T], { at: [0, 0, PANEL_T / 2] }),
        ...[-1, 1].map((side) => part.box([0.035, panelH, 0.05], { at: [side * 0.345, 0, PANEL_T + 0.025] })),
      ],
    });

    // The ladder: two rails, nine rungs a foot apart, a roller across the top, rubber feet in iron shoes, the brass
    // hook and the three red ones on their arms.
    const parts: PartDef[] = [];
    const railFrom = 0.03, railTo = L - R_TOP - 0.005;
    for (const side of [-1, 1]) {
      const railMid = pose.along((railFrom + railTo) / 2);
      parts.push(part.box([RAIL_W, railTo - railFrom, RAIL_D], { at: fromMid([LX + side * RAIL_X, railMid[1], railMid[2]]), rot: TILT }));
      parts.push(part.box(PAD, { at: fromMid([LX + side * RAIL_X, STRIP + PAD[1] / 2, pose.footZ]), color: '#3b3632' }));
    }
    for (let rung = 1; rung <= 9; rung++) parts.push(part.cylinder(RUNG_R, 2 * RAIL_X, { at: fromMid(pose.along(RUNG_STEP * rung)), rot: [0, 0, 90] }));
    parts.push(part.cylinder(R_TOP, 2 * RAIL_X + 0.1, { at: fromMid(pose.along(L)), rot: [0, 0, 90], color: STEEL }));
    const hookParts = (eye: Vec3, colour: string): PartDef[] => [
      part.box([0.14, 0.03, 0.03], { at: fromMid(eye), visualOnly: true, color: colour }),
      ...[-1, 1].map((side) => part.box([0.028, 0.06, 0.028], { at: fromMid([eye[0] + side * 0.07, eye[1] + 0.022, eye[2]]), visualOnly: true, color: colour })),
    ];
    for (const name of HOOK_NAMES) {
      const eye = hookEye(name);
      const rungCentre = pose.along(RUNG_STEP * HOOKS[name].rung);
      const reach = eye[2] - rungCentre[2];
      // The arm, a steel bar from the rung back to the hook, and the hook's stem down from its end.
      parts.push(part.box([0.03, 0.03, reach + 0.03], { at: fromMid([eye[0], rungCentre[1], rungCentre[2] + reach / 2]), visualOnly: true, color: STEEL }));
      parts.push(part.box([0.022, HOOK_DROP, 0.022], { at: fromMid([eye[0], eye[1] + HOOK_DROP / 2, eye[2]]), visualOnly: true, color: RED }));
      parts.push(...hookParts(eye, RED));
    }
    const brassStem: Vec3 = [brassEye[0], brassEye[1] + (HOOK_DROP / 2) * OUT[1], brassEye[2] + (HOOK_DROP / 2) * OUT[2]];
    parts.push(part.box([0.035, 0.035, HOOK_DROP], { at: fromMid(brassStem), rot: TILT, visualOnly: true, color: BRASS }));
    parts.push(...hookParts(brassEye, BRASS));
    const ladder = r.body({ name: 'ladder', at: MID, mass: WOOD, friction: 0, color: '#cf9e5c', parts });
    // The iron shoes, welded on over the rubber feet: round on top, so nothing set on them stays.
    for (const side of [-1, 1]) {
      const shoe = r.body({
        name: `${side < 0 ? 'left' : 'right'} shoe`, at: [LX + side * RAIL_X, STRIP + PAD[1] + SHOE_R * 0.6, pose.footZ],
        mass: IRON_SHOE, friction: 0, color: IRON, parts: [part.cylinder(SHOE_R, SHOE_LENGTH, { rot: [90, 0, 0] })],
      });
      r.weld(ladder, shoe);
    }

    // The lantern and the sandbag, each hanging by its bail or loop from its origin, which goes on a hook.
    const lanternTop = 0.33;
    const lantern = r.body({
      name: 'lantern', at: [BENCH[0], BENCH[1] + lanternTop, BENCH[2] - 0.25], mass: LANTERN, carry: true, friction: 0.5, angularDamping: 3,
      parts: [
        part.cylinder(0.055, 0.18, { at: [0, -0.19, 0], color: '#f6d36b' }),
        part.cylinder(0.065, 0.04, { at: [0, -0.305, 0], color: '#2f4a3f' }),
        part.cylinder(0.05, 0.045, { at: [0, -0.0775, 0], color: '#2f4a3f' }),
        part.cylinder(0.022, 0.03, { at: [0, -0.04, 0], color: '#2f4a3f', visualOnly: true }),
        ...[0, 90].flatMap((bearing) => [-1, 1].map((side) => part.box([0.01, 0.18, 0.01], {
          at: [side * 0.058 * trig.cos(deg(bearing)), -0.19, side * 0.058 * trig.sin(deg(bearing))], color: '#2f4a3f', visualOnly: true,
        }))),
        // The bail.
        ...[-1, 1].map((side) => part.box([0.01, 0.075, 0.01], { at: [side * 0.035, -0.0375, 0], color: BRASS, visualOnly: true })),
        part.box([0.08, 0.01, 0.01], { at: [0, 0, 0], color: BRASS, visualOnly: true }),
      ],
    });
    const BAG: Vec3 = [0.26, 0.28, 0.26], DROP = 0.34; // the bag, and its loop down to its underside
    const bagOnBench: Vec3 = [BENCH[0], BENCH[1] + DROP + 0.001, BENCH[2] + 0.22];
    const sandbag = r.body({
      name: 'sandbag', at: bagOnBench, mass: SANDBAG, carry: true, seatsOnly: true, friction: 0, angularDamping: 3,
      parts: [
        part.box(BAG, { at: [0, -DROP + BAG[1] / 2, 0], color: '#cdb487' }),
        part.box([0.09, 0.04, 0.09], { at: [0, -DROP + BAG[1] + 0.02, 0], color: '#b39a6a' }),
        part.box([BAG[0] + 0.005, 0.035, BAG[2] + 0.005], { at: [0, -DROP + BAG[1] * 0.4, 0], color: RED, visualOnly: true }),
        // The loop.
        ...[-1, 1].map((side) => part.box([0.014, 0.02, 0.014], { at: [side * 0.03, -0.01, 0], color: RED, visualOnly: true })),
        part.box([0.074, 0.014, 0.014], { at: [0, 0, 0], color: RED, visualOnly: true }),
      ],
    });
    // The bench they start on, with a low cradle the sandbag sits in.
    const cradle = BAG[0] / 2 + 0.025, lip = 0.04;
    r.body({
      at: [BENCH[0], BENCH[1] / 2, BENCH[2]], fixed: true,
      parts: [
        part.box([0.45, BENCH[1], 0.95]),
        ...[-1, 1].flatMap((side) => [
          part.box([2 * cradle + 0.02, lip, 0.02], { at: [0, BENCH[1] / 2 + lip / 2, bagOnBench[2] - BENCH[2] + side * (cradle + 0.01)] }),
          part.box([0.02, lip, 2 * cradle], { at: [side * (cradle + 0.01), BENCH[1] / 2 + lip / 2, bagOnBench[2] - BENCH[2]] }),
        ]),
      ],
    });

    r.seat({ name: 'lantern hook', body: ladder, at: brassEye, attach: 'hinge', axis: [1, 0, 0], accepts: [lantern], radius: 0.18 });
    for (const name of HOOK_NAMES) {
      r.seat({ name: `${name} hook`, body: ladder, at: hookEye(name), attach: 'hinge', axis: [1, 0, 0], accepts: [sandbag], radius: 0.18 });
    }
    // The sandbag goes down only on a hook or back where it started on the bench, where it sits in a cradle and cannot
    // be nudged off.
    r.seat({ name: 'bench', at: bagOnBench, accepts: [sandbag], radius: 0.18, attach: 'weld', holding: sandbag });

    // The ghosts: the lantern on its hook, and the ladder where it stands.
    r.goal(
      r.outline(lantern, { at: brassEye }),
      r.outline(ladder, { at: MID, horizontal: 0.025, vertical: 0.025, angle: 1.5 }),
    );
  },
});
