//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge trim: a broad model barge afloat in a glass basin in a harbour shed, down by the head and heeled under an iron
// plate let into her deck off-centre. Trim her to her waterline marks.
//
// The basin is 2.2 x 1.6 m inside, glass on three sides on a stone bed, its water 22 cm deep, and a stone quay at its
// left end, 84 cm high, with two steps up from the floor in front; the glass stands 36 cm higher than the quay. The
// barge is 2.0 x 1.4 m and 22 cm deep, a 90 kg hull of solid timber, decked, 10 cm clear of the glass and the quay all
// round. Through her, at the middle of each end and each side, is a draught well, 22 cm square, open to the basin
// below, so the water stands in it as high as round her; each is lined white, with a red band round it at her
// waterline, and the same band is painted on her end or side outside it. The iron is a 48 kg plate, 46 x 44 cm, bolted
// down near a corner, standing 8 mm proud of her deck. As found, nobody aboard, she floats down by the head and heeled
// toward the iron (v0: 2.6 and 3.2 degrees): the bands at the iron's end and side sit at the water, the other two 6 to
// 7 cm clear of it. The robot comes up the steps and steps down onto her deck, 36 to 52 cm below the quay; it cannot
// step back up (the reset takes it ashore). The goal holds while the water stands within the band (10 mm either way)
// at all four marks, for a second.
//
// The crux is centre of mass over centre of buoyancy. A box hull floats level when the weights she carries balance about
// her middle both ways, as on a lever, and she floats as deep as their total weight of water. The robot is 60 kg of
// cargo and can stand anywhere: standing opposite the iron, as far out as the iron is to the robot in weight (0.8 of the
// iron's offset, both ways at once), it brings the centre of mass over her middle, and she floats level within a
// millimetre, at the draught her marks are painted for with the robot aboard. Without the robot she would float 23 mm
// above her marks even level, so only the robot's weight, put in the one right place, trims her.
//
// The box: a barge is trimmed by moving cargo, and the only cargo here is bolted down. The distractor: standing at her
// middle, she sinks evenly and stays down by the head and heeled (v0: 2.4 and 2.9 degrees, the worst mark 39 mm out).
// The trap is the place as a line rather than a point: amidships, as far to the side as the answer, she comes upright
// but stays down by the head (worst mark 35 mm); on her centre line, as far aft as the answer, she comes level fore and
// aft but stays heeled (27 mm). And the corner opposite the iron, as far as she goes, overcorrects both ways (17 to
// 18 mm). The band takes the robot within about 15 cm of the place along her and 11 cm across (each centimetre off
// moves her end marks 0.6 mm and her side marks 0.8 mm); she comes within it 0.3 to 0.5 s after the robot stops there,
// and within a millimetre in 2 s.
//
// Variants: where the iron lies, so the place differs both ways. The goal, the notes, the basin, the barge and the iron
// are the same in all three.
//   v0  the iron at her bow, near side (70 cm forward, 42 cm to the near side): stand 56 cm aft and 34 cm to the far side
//   v1  at her bow, far side (68 forward, 38 far): stand 54 aft and 30 near
//   v2  at her stern, far side (72 aft, 40 far): stand 58 forward and 32 near
// A player tells them apart by looking, where the plate lies on her deck, or by trying: stepping aboard shows at once
// which way she heels. No answer opens another: each variant's place stood on in another leaves a mark 53 to 96 mm out
// of the water or under it. Walked onto from the quay, no place where she settles outside the band takes her through it
// for a second on the way (settling from 10.0 mm out to 18 mm and more). She does
// swing a few millimetres past level as she settles (stopped at the answer in v0, her bow mark goes 21, 1.5, -4 and
// 2.8 mm in successive half seconds), so walking through the answer and stopping 12 to 16 cm past it, where she settles
// just outside the band, now and then opens the room: a near miss of the answer itself, not of another variant's.
//
// How it is built:
// - The water model settles her steadily with the robot aboard: its weight joins her mass at its feet (Body.bear), and
//   she settles in under 2 s where it stands, level at the answer as the statics say, within a millimetre (the marks are
//   painted where the statics put the waterline, not measured).
// - The basin is just big enough for her, so she cannot drift far, and nothing of her but her deck is in the robot's
//   reach: the robot pushes any body it walks into, even the one it stands on (body.ts's push), and her sides stand below
//   the glass's top and the quay's.
// - The quay stands 36 cm or more above her deck (5 cm more than the robot steps up, at her deck's highest by the
//   quay), and the robot cannot climb back. With a step it could climb (11 cm), the robot held against that step's face
//   (walking aslant into it, or along the glass, so that it did not step up) rested its round foot on the quay's edge,
//   and its footing then flipped every few steps between that fixed edge and her deck: her load came on and off, she
//   bobbed, and she wandered 1 to 10 cm and yawed up to 3 degrees each time. Her deck by the quay stands 32 to 48 cm up
//   under the robot, by her trim and the variant, so no quay keeps its edge above the robot's round foot (26 cm) and
//   within its step (30 cm) for every trim.
// - The glass stands 36 cm above the quay. Level with it, its 2 cm top would be a path: the robot would walk from the
//   quay round the basin on it, and lean in over her deck resting on its edge.
// - The iron is a plate 8 mm proud of her deck, which the robot walks over. As a 12 cm block it would be walked into
//   aslant, where the robot does not step up, and pushed, and she would yaw.
// - The wells stand at the middles of her ends and sides, clear of the corners where the iron lies; the band in each is
//   painted on a bevel round the well at 45 degrees, facing up, so it shows from the deck at its full width: dry and red
//   where she floats high, under water and dark where she floats low, half and half at the mark.
// - She still wanders a little. The water's drag reads her centre of mass moving with the robot as her own motion
//   when the robot moves slowly (sliding along the glass, the last step of a walk) and pushes her back against it, as
//   a real boat recoils; at full walking speed it does not. Walked about her deck, she drifted up to 14 cm
//   (the glass stops her; her origin also swings with her heel) and yawed about 2 degrees, and the answer's place, a
//   point in the room, then left her within 6 mm of her marks.
// - Where the robot stands near the iron, heeling her 4 to 6 degrees, its footing jitters a fraction of a millimetre and
//   the room does not come to rest; at the answer she is level and it rests.
// - The answer is a place, found by watching the marks while walking about; a narrower band would
//   take the robot within less than 11 cm, closer than a person stands by the keys, which carry it 5 cm in each step of
//   the room.

import { defineRoom, part, type PartOpts } from '../core/builder.ts';
import { add, rotate, type Vec3 } from '../core/math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

// --- The basin: glass on three sides on a stone bed, and the stone quay at its left end. The player stands on the near
// side (+z).
const BASIN_Z = -0.75; // the basin's middle line
const BASIN_LENGTH = 2.2; // inside, along x
const BASIN_WIDTH = 1.6; // inside, across (z)
const BED = 0.03; // the stone bed's top face
const GLASS = 0.02;
const DEPTH = 0.22; // the water's depth with the barge afloat and nobody aboard
const RIM = 1.2; // the glass's top, 36 cm above the quay: more than the robot steps up, so it walks along no rim
const BASIN_AREA = BASIN_LENGTH * BASIN_WIDTH;
const QUAY = 0.84; // the quay's top face, 36 cm or more above her deck: the robot steps down onto her, and not back
const QUAY_DEPTH = 0.7; // from the basin's end to the quay's back, along x
const STEP_DEPTH = 0.3;
/** The middle of the quay and its steps, along x. */
const STEP_X = -BASIN_LENGTH / 2 - QUAY_DEPTH / 2;

// --- The barge, in her own frame: her origin on the middle of her bottom, her bow toward +x, her near side toward +z.
const HULL_LENGTH = 2.0;
const HULL_BEAM = 1.4;
const HULL_DEPTH = 0.22;
const HULL_MASS = 90;
/** Her draught wells: square holes through the hull, open to the basin below, at the middle of each end and side. */
const WELL = 0.22;
const WELL_X = HULL_LENGTH / 2 - 0.07 - WELL / 2;
const WELL_Z = HULL_BEAM / 2 - 0.07 - WELL / 2;
const WELLS: readonly [number, number][] = [[WELL_X, 0], [-WELL_X, 0], [0, WELL_Z], [0, -WELL_Z]];
// --- The iron: a plate let into her deck, standing 8 mm proud of it, so the robot walks over it rather than into it.
const IRON_MASS = 48;
const IRON_SIZE: Vec3 = [0.46, 0.03, 0.44];
const IRON_PROUD = 0.008;
/** What the robot weighs (body.ts). */
const ROBOT = 60;

/** Her waterplane, less her wells: what she floats on. */
const WATERPLANE = HULL_LENGTH * HULL_BEAM - WELLS.length * WELL * WELL;
/** Where her bottom floats with nobody aboard, where she is built. */
const REST_Y = BED + DEPTH - (HULL_MASS + IRON_MASS) / 1000 / WATERPLANE;
/** Her marks: the height on her, from her bottom, where the water stands with the robot aboard and her level. */
const MARK = (HULL_MASS + IRON_MASS + ROBOT) / 1000 / WATERPLANE;
/** How far either side of each mark the water may stand: the red band's half height. */
const BAND = 0.01;

/** A version of the room: where the iron's middle lies on her deck (x, z from her middle). */
interface Variant { iron: [number, number] }
// v0, v1 and v2, as the header lists them.
const VARIANTS: readonly Variant[] = [
  { iron: [0.7, 0.42] },
  { iron: [0.68, -0.38] },
  { iron: [-0.72, -0.4] },
];
/** Where the robot balances the iron (x, z in the room): opposite it, as far out as the iron is to the robot in weight. */
const spotOf = ({ iron: [ironX, ironZ] }: Variant): [number, number] => [-ironX * IRON_MASS / ROBOT, BASIN_Z - ironZ * IRON_MASS / ROBOT];

const STONE = '#b9b2a6', COPE = '#d6d0c4', BED_C = '#6f8792', PLANK = '#c9ab7c', SEAM = '#9c8058', IRON = '#3c3f47', IRON_LIGHT = '#5d6070';
const HULL_C = '#2f4a5c', STRAKE = '#22343f', WHITE = '#ece6da', RED = '#c8322a';

type Extent = { x: [number, number]; y: [number, number]; z: [number, number] };
type Plan = { x: [number, number]; z: [number, number] };
/** A box from its extents along x, y and z, in its body's frame. */
const slab = ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], ...options }: Extent & PartOpts): PartDef =>
  part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { ...options, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
/** Paint on the hull, drawn only. */
const paint = ({ color, ...extent }: Extent & { color: string }): PartDef => slab({ ...extent, color, visualOnly: true, unlined: true });

/**
 * Her deck's plan as rectangles: her whole plan cut along every well's edges into rows across her, each row's runs
 * between the wells merged into one.
 */
function deckPlan(): Plan[] {
  const halfLength = HULL_LENGTH / 2, halfBeam = HULL_BEAM / 2, halfWell = WELL / 2;
  /** The cuts along one axis: her two edges and every well's two edges, in order. */
  const cutsAlong = ({ wellMiddles, half }: { wellMiddles: number[]; half: number }) =>
    [...new Set([-half, half, ...wellMiddles.flatMap((middle) => [middle - halfWell, middle + halfWell])])].sort((a, b) => a - b);
  const cutsX = cutsAlong({ wellMiddles: WELLS.map(([wellX]) => wellX), half: halfLength });
  const cutsZ = cutsAlong({ wellMiddles: WELLS.map(([, wellZ]) => wellZ), half: halfBeam });
  const inWell = ({ x, z }: { x: number; z: number }) => WELLS.some(([wellX, wellZ]) => Math.abs(x - wellX) < halfWell && Math.abs(z - wellZ) < halfWell);
  const plan: Plan[] = [];
  for (let row = 0; row + 1 < cutsZ.length; row++) {
    const z: [number, number] = [cutsZ[row], cutsZ[row + 1]];
    let runStart: number | null = null;
    for (let column = 0; column + 1 < cutsX.length; column++) {
      const solid = !inWell({ x: (cutsX[column] + cutsX[column + 1]) / 2, z: (z[0] + z[1]) / 2 });
      if (solid && runStart === null) runStart = cutsX[column];
      if (!solid && runStart !== null) { plan.push({ x: [runStart, cutsX[column]], z }); runStart = null; }
    }
    if (runStart !== null) plan.push({ x: [runStart, halfLength], z });
  }
  return plan;
}

/**
 * A well's marks, in her frame: a white lining, the red band on a bevel round it at 45 degrees (sloping in and down
 * from the wall, so it faces up and shows from the deck at its full width), and a white border round it on deck.
 */
function wellMarks({ wellX, wellZ }: { wellX: number; wellZ: number }): PartDef[] {
  const halfWell = WELL / 2, deck = HULL_DEPTH, skin = 0.002, border = 0.03;
  const lining: [number, number] = [0.005, deck], top: [number, number] = [deck + 0.003, deck + 0.006];
  const slope = 2 * Math.SQRT2 * BAND;
  const bevel = ({ at, size, rot }: { at: Vec3; size: Vec3; rot: Vec3 }) => part.box(size, { at, rot, color: RED, visualOnly: true, unlined: true });
  const [x0, x1, z0, z1] = [wellX - halfWell, wellX + halfWell, wellZ - halfWell, wellZ + halfWell];
  return [
    paint({ x: [x0, x1], y: lining, z: [z0, z0 + skin], color: WHITE }),
    paint({ x: [x0, x1], y: lining, z: [z1 - skin, z1], color: WHITE }),
    paint({ x: [x0, x0 + skin], y: lining, z: [z0, z1], color: WHITE }),
    paint({ x: [x1 - skin, x1], y: lining, z: [z0, z1], color: WHITE }),
    bevel({ at: [x1 - BAND, MARK, wellZ], size: [skin, slope, WELL], rot: [0, 0, -45] }),
    bevel({ at: [x0 + BAND, MARK, wellZ], size: [skin, slope, WELL], rot: [0, 0, 45] }),
    bevel({ at: [wellX, MARK, z1 - BAND], size: [WELL, slope, skin], rot: [45, 0, 0] }),
    bevel({ at: [wellX, MARK, z0 + BAND], size: [WELL, slope, skin], rot: [-45, 0, 0] }),
    paint({ x: [x0 - border, x1 + border], y: top, z: [z0 - border, z0], color: WHITE }),
    paint({ x: [x0 - border, x1 + border], y: top, z: [z1, z1 + border], color: WHITE }),
    paint({ x: [x0 - border, x0], y: top, z: [z0, z1], color: WHITE }),
    paint({ x: [x1, x1 + border], y: top, z: [z0, z1], color: WHITE }),
  ];
}

export default defineRoom<Variant>({
  id: 'barge-trim',
  number: 238,
  title: 'Barge trim',
  group: 'Water',
  abilities: ['embodiment', 'experimentation', 'quantitative-reasoning'],
  goal: 'Trim the barge to her waterline marks: the water at the red band in all four of her wells.',
  notes: 'The barge floats in a glass basin just big enough for her. Her four wells, at the middle of each end and each ' +
    'side, are open to the basin below, so the water stands in each as high as it stands round her; the red band in ' +
    'each, and on her side outside it, is her waterline. The iron plate is bolted to her deck. Your robot is solid here ' +
    'and weighs 60 kg; it can step down from the quay onto her deck, but not back up.',
  palette: 'harbour',
  size: [6, 3, 5.4],
  spawn: { at: [1.8, 2.0], look: [0, 0.4, BASIN_Z] },
  body: true,
  variants: VARIANTS,
  // Up the steps onto the quay, and down onto her deck at the place that balances the iron.
  solution: (variant: Variant): SolutionStep[] => [
    { walk: [STEP_X, 1.4] },
    { walk: [STEP_X, 0] },
    { walk: spotOf(variant) },
  ],
  build(builder, variant: Variant) {
    const innerX = BASIN_LENGTH / 2, innerZ = BASIN_WIDTH / 2;
    const near = BASIN_Z + innerZ, far = BASIN_Z - innerZ;
    // The basin: a stone bed and glass on three sides. Nothing grips the glass.
    builder.body({
      name: 'basin', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 0, parts: [
        slab({ x: [-innerX, innerX + GLASS], y: [0, BED], z: [far - GLASS, near + GLASS], color: BED_C }),
        slab({ x: [-innerX, innerX + GLASS], y: [BED, RIM], z: [near, near + GLASS], clear: true }),
        slab({ x: [-innerX, innerX + GLASS], y: [BED, RIM], z: [far - GLASS, far], clear: true }),
        slab({ x: [innerX, innerX + GLASS], y: [BED, RIM], z: [far, near], clear: true }),
      ],
    });
    // The quay at its left end, its coping 36 cm or more above her deck, and two steps up from the floor in front.
    const quayBack = -innerX - QUAY_DEPTH, quayFront = near + 0.35;
    builder.body({
      name: 'quay', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 0, parts: [
        slab({ x: [quayBack, -innerX], y: [0, QUAY - 0.04], z: [far - 0.35, quayFront], color: STONE }),
        slab({ x: [quayBack, -innerX], y: [QUAY - 0.04, QUAY], z: [far - 0.35, quayFront], color: COPE }),
        ...[1, 2].map((step) => slab({ x: [quayBack, -innerX], y: [0, QUAY * (3 - step) / 3], z: [quayFront, quayFront + STEP_DEPTH * step], color: COPE })),
      ],
    });
    const water = BASIN_AREA * DEPTH * 1000 - (HULL_MASS + IRON_MASS);
    const basin = builder.tank({ name: 'basin', at: [0, BED + (RIM - BED) / 2, BASIN_Z], size: [BASIN_LENGTH, RIM - BED, BASIN_WIDTH], water });

    // The hull: solid timber round her four draught wells, decked and planked, a strake round the top of her sides.
    const halfLength = HULL_LENGTH / 2, halfBeam = HULL_BEAM / 2, halfWell = WELL / 2, deck = HULL_DEPTH;
    const hullParts: PartDef[] = [];
    for (const { x, z } of deckPlan()) {
      hullParts.push(slab({ x, z, y: [0, deck], color: HULL_C }), paint({ x, z, y: [deck, deck + 0.003], color: PLANK }));
      for (let seam = -halfBeam + 0.175; seam < halfBeam - 0.01; seam += 0.175) {
        if (seam > z[0] + 0.01 && seam < z[1] - 0.01) hullParts.push(paint({ x: [x[0] + 0.01, x[1] - 0.01], y: [deck + 0.003, deck + 0.005], z: [seam - 0.004, seam + 0.004], color: SEAM }));
      }
    }
    const strake = 0.035, proud = 0.006, strakeY: [number, number] = [deck - strake, deck];
    hullParts.push(
      paint({ x: [-halfLength - proud, halfLength + proud], y: strakeY, z: [halfBeam, halfBeam + proud], color: STRAKE }),
      paint({ x: [-halfLength - proud, halfLength + proud], y: strakeY, z: [-halfBeam - proud, -halfBeam], color: STRAKE }),
      paint({ x: [halfLength, halfLength + proud], y: strakeY, z: [-halfBeam, halfBeam], color: STRAKE }),
      paint({ x: [-halfLength - proud, -halfLength], y: strakeY, z: [-halfBeam, halfBeam], color: STRAKE }),
    );
    // Her marks: in each well, and the same band on a white ground on her end or side outside it.
    for (const [wellX, wellZ] of WELLS) {
      hullParts.push(...wellMarks({ wellX, wellZ }));
      const atEnd = wellZ === 0, outward = Math.sign(atEnd ? wellX : wellZ);
      for (const [bottom, top, color, out] of [[0.01, deck - strake, WHITE, 0.004], [MARK - BAND, MARK + BAND, RED, 0.005]] as const) {
        const y: [number, number] = [bottom, top];
        const face: [number, number] = outward > 0 ? [0, out] : [-out, 0];
        hullParts.push(atEnd
          ? paint({ x: [outward * halfLength + face[0], outward * halfLength + face[1]], y, z: [-halfWell, halfWell], color })
          : paint({ x: [-halfWell, halfWell], y, z: [outward * halfBeam + face[0], outward * halfBeam + face[1]], color }));
      }
    }
    const barge = builder.body({ name: 'barge', at: [0, REST_Y, BASIN_Z], mass: HULL_MASS, role: 'cargo', friction: 0, parts: hullParts });
    // The iron: a plate let into her deck, bolted down at its corners and the middles of its sides.
    const [ironLength, ironHeight, ironWidth] = IRON_SIZE;
    const bolts: PartDef[] = [];
    for (const boltX of [-1, 0, 1]) {
      for (const boltZ of [-1, 0, 1]) {
        if (boltX || boltZ) bolts.push(part.cylinder(0.014, 0.008, { at: [boltX * (ironLength / 2 - 0.035), ironHeight / 2 + 0.004, boltZ * (ironWidth / 2 - 0.035)], color: IRON_LIGHT, visualOnly: true }));
      }
    }
    const [ironX, ironZ] = variant.iron;
    const iron = builder.body({
      name: 'iron', at: [ironX, REST_Y + deck + IRON_PROUD - ironHeight / 2, BASIN_Z + ironZ], mass: IRON_MASS, color: IRON,
      parts: [part.box(IRON_SIZE), ...bolts],
    });
    builder.weld(barge, iron);

    // Trimmed: the water stands within the band at all four marks.
    const marks: Vec3[] = WELLS.map(([wellX, wellZ]) => [wellX, MARK, wellZ]);
    const trimmed: Check = (sim) => {
      const at = sim.position(barge.id), turn = sim.rotation(barge.id), level = sim.waterLevel(basin.id);
      return marks.every((mark) => Math.abs(add(at, rotate(turn, mark))[1] - level) <= BAND);
    };
    builder.goal(trimmed);
  },
});
