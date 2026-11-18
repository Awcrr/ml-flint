//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cork in the tube: Aesop's crow and the pitcher, in joined vessels. Four glass vessels stand in a row on a long table:
// from the left, a wide jar, a second like it, a tall narrow tube, and a third wide jar like the others, water standing
// at one level in all four. A cork float, its top painted red and a brass ring on it, floats well down inside the tube.
// The rims stand above the eye, and glass stops the crosshair, so the cork can be seen through the glass but taken only
// once it rides up out of the tube's mouth. Each jar has a copper pipe along the table top toward the foot of the tube:
// the left and right jars' run straight at the tube's sides, and the far left jar's comes out of its front, runs along
// the front of the table past the left jar, and turns in toward the tube's front. One of the three runs into the tube;
// the other two, the same to look at, end capped a hand's width short of it and join nothing. On a bench behind the
// player lie four iron ingots and three pale pine blocks. A piece set in a jar's mouth drops in. A peg on the wall
// beside the tube takes the cork by its ring.
//
// Crux: something sunk raises the water by its own volume, and water in joined vessels rises together; so an ingot in
// the jar whose pipe runs into the tube lifts the water in it and in the tube, and the cork with it, by 7.9 cm (its 2.74
// litres over the jar's and the tube's 349 square centimetres together). Three bring the cork's ring 3.6 cm out of the
// mouth and its top 1.6 cm, where it can be taken from anywhere in front of the table; two leave the ring 4.2 cm down
// inside, where it cannot. Ingots in a jar whose pipe is capped raise only that jar, 8.5 cm each, and the tube not at
// all. A pine block floats, so it displaces only its own 0.35 kg, 1 cm of rise; held under by an ingot dropped onto it,
// it counts its whole 2.7 litres, about an ingot's, so a block under two ingots, or two blocks under one, do what three
// ingots do, and one block under one ingot does what two do.
//
// Variants: which jar's pipe runs into the tube. v0 the left jar's, v1 the right jar's, v2 the far left jar's. Each is
// answered by three ingots set in that jar's mouth, then the cork taken and hung on the peg. A player tells them apart
// by tracing the pipes from the start: the joined one meets the tube with a flange, the capped ones stop short of it,
// the far left jar's short of its turn toward the tube; or by trying, since one ingot in the joined jar lifts the cork
// 7.9 cm and in any other leaves it where it was. No variant's answer opens another: the water reaches the tube only
// through its own pipe, so another variant's three ingots stand in a jar that joins nothing and leave the cork where it
// started, its ring 20 cm under the rim.
//
// Measured in the engine, alike in every variant; the ring's top over the tube's rim, after puts into the joined jar:
//   nothing -20.0         3 blocks -16.9        an ingot and 3 blocks -9.0     a block under an ingot -4.4
//   2 ingots -4.2         2 ingots, a block -3.2    and a second block -2.2 (a third will not go in: the two stand
//   out of the mouth, and one set on top falls off)    a block under an ingot, 2 more floating -2.4
//   3 ingots +3.6         a block under 2 ingots +3.5     2 blocks under an ingot +3.4
//   4 ingots, or 3 blocks under one: the tube runs over its rim, for minutes, and the ring stands 7.4 out.
// The player's own aim, with its assist, from in front of the table, takes the cork in every state that opens (from
// every place) and in none that stays shut.
//
// The goal asks also that the water in the tube stand where it does with the cork's ring level with the rim, as it must
// for any of the cork to show over the rim and be taken. A player can never take the cork lower, so this asks nothing
// more of a player.
//
// Pieces: the pine blocks are 16 x 10.5 x 16 cm, wider and flatter than the 14 cm ingots and about as big; light, so
// two or three floating with two ingots stay 2.2 cm short of showing the ring, and the size of an ingot, so held under
// one they do not open by themselves (with blocks 16 x 18 x 16 cm and 0.7 kg, a block under one ingot opens). The
// ingots weigh 12 kg, not solid iron's 21.6,
// so the light blocks squeezed under them give way 1.5 cm at most (3 to 7 cm under 21.6 kg: the engine's contacts are
// soft between bodies of very different masses).
//
// Heights: the table top is at 1.18 m, the vessels' floors at 1.20, the tube's rim at 1.75 and the jars' at 1.77, all
// above the 1.6 m eye, so no one sees into a mouth. Water
// starts 27.3 cm deep in all four. With three ingots in, the water stands 4.1 cm under the tube's rim. The cork weighs
// 5 g, so it draws 3 mm and floats upright.

import { defineRoom, part, type BodyRef, type Builder, type TankRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -2.72; // the vessels' row
const TABLE_TOP = 1.18, FLOOR = 1.2;
const JAR = 0.18, JAR_H = 0.57, JAR_X = 0.55, JAR_T = 0.012; // inner width and height, and where they stand
const FAR_JAR_X = -1.0; // the third jar, beyond the left one
const TUBE = 0.05, TUBE_H = 0.55, TUBE_T = 0.01;
const RIM_JAR = FLOOR + JAR_H, RIM_TUBE = FLOOR + TUBE_H;
// The cork: a cylinder floating upright, its ring standing on its top. Its origin is the ring's middle, which goes on
// the peg. It is light, 5 g, so it draws only 3 mm and floats upright, steady, 5.7 cm out of the water.
const CORK_R = 0.022, CORK_H = 0.06, CORK_KG = 0.005;
const RING_R = 0.0075, RING_WIRE = 0.0022, RING_UP = 0.0115; // the ring's middle stands RING_UP over the cork's top
const CORK_DRAW = CORK_KG / (1000 * Math.PI * CORK_R * CORK_R);
const RING_ABOVE = RING_UP + RING_R + RING_WIRE / 2; // the ring's top over the cork's
// Iron ingots and pine blocks: their origins at their feet, so one seat in a jar's mouth drops either in. A pine block
// is about an ingot's volume, so held under by an ingot it counts as much as one; it is light, so floating it counts
// for little. The ingots weigh 12 kg, not the 21.6 kg of solid iron, so the light blocks squeezed under them give way
// 1.5 cm at most (the engine's contacts are soft between bodies of very different masses).
const INGOT = 0.14, INGOT_KG = 12;
const PINE: Vec3 = [0.16, 0.1055, 0.16], PINE_KG = 0.35;
/** How far each ingot sunk in the jar joined to the tube raises it and the tube: its volume over their areas. */
const STEP = INGOT ** 3 / (JAR * JAR + TUBE * TUBE);
/**
 * Where the water starts, in all four vessels: so that two ingots in the joined jar leave the cork's ring this far down
 * inside the tube's mouth, and three bring it 3.6 cm out, the cork's top 1.6 cm.
 */
const RING_HIDDEN = 0.0425;
const WATER_Y = RIM_TUBE - RING_HIDDEN - RING_ABOVE - (CORK_H - CORK_DRAW) - 2 * STEP;
/**
 * The goal's water in the tube: as high as it stands with the cork's ring level with the rim, less 2 mm to spare. No
 * part of the cork shows over the rim below that, so no player can take it.
 */
const TAKEN_LEVEL = RIM_TUBE - RING_ABOVE - (CORK_H - CORK_DRAW) - 0.002;
// The pipes: drawn 2.4 cm round (a 1.2 cm bore), along the table top 3 cm over the vessels' floors.
const PIPE_Y = 1.23, BORE = 0.012, PIPE_R = BORE + 0.012;
/** Where a capped pipe ends, either side of the tube: a hand's width short of its side. */
const STUB_END = TUBE / 2 + TUBE_T + 0.1;
/** The far jar's pipe runs along the front of the table, in front of the left jar, to the tube's front. */
const FRONT_RUN_Z = -2.48;
const PEG: Vec3 = [0.27, 1.62, -2.92];
const BENCH: Vec3 = [0.9, 0.5, 1.3]; // the bench top's middle
const GLASS_EDGE = '#9cc7d6', WOOD = '#b98b55', WALNUT = '#7f5236', IRON = '#4a4d55', PINEWOOD = '#ecd6a4', CORK = '#c49a63';
const BRASS = '#d1a238', COPPER = '#b9784a', BASE = '#5d6b70', PAINT = '#d2402f';

/**
 * The three jars, left to right. Each has a pipe along the table toward the tube, from its port: `pipe` the way it runs
 * into the tube's foot, and `capped` the way it runs when it stops a hand's width short of the tube's side instead. The
 * far jar's comes along the front of the table and turns into the tube's front, or stops short of the turn.
 */
const JARS = [
  {
    name: 'far left jar', mouth: 'far left mouth', x: FAR_JAR_X,
    pipe: [[FAR_JAR_X, Z + JAR / 2 + JAR_T], [FAR_JAR_X, FRONT_RUN_Z], [0, FRONT_RUN_Z], [0, Z + TUBE / 2 + TUBE_T]],
    capped: [[FAR_JAR_X, Z + JAR / 2 + JAR_T], [FAR_JAR_X, FRONT_RUN_Z], [-STUB_END, FRONT_RUN_Z]],
    saddle: [-0.5, FRONT_RUN_Z],
  },
  {
    name: 'left jar', mouth: 'left mouth', x: -JAR_X,
    pipe: [[-JAR_X + JAR / 2 + JAR_T, Z], [-TUBE / 2 - TUBE_T, Z]],
    capped: [[-JAR_X + JAR / 2 + JAR_T, Z], [-STUB_END, Z]],
    saddle: [(-JAR_X + JAR / 2 + JAR_T - TUBE / 2 - TUBE_T) / 2, Z],
  },
  {
    name: 'right jar', mouth: 'right mouth', x: JAR_X,
    pipe: [[JAR_X - JAR / 2 - JAR_T, Z], [TUBE / 2 + TUBE_T, Z]],
    capped: [[JAR_X - JAR / 2 - JAR_T, Z], [STUB_END, Z]],
    saddle: [(JAR_X - JAR / 2 - JAR_T + TUBE / 2 + TUBE_T) / 2, Z],
  },
] as const;
type JarName = (typeof JARS)[number]['name'];

/** A variant: which jar's pipe runs into the foot of the tube. The other two are capped short of it. */
interface Variant { joined: JarName }
const VARIANTS: Variant[] = [{ joined: 'left jar' }, { joined: 'right jar' }, { joined: 'far left jar' }];

const onTable = ([x, z]: readonly [number, number]): Vec3 => [x, PIPE_Y, z];
const minus = (from: Vec3, take: Vec3): Vec3 => [from[0] - take[0], from[1] - take[1], from[2] - take[2]];
const along = (from: Vec3, direction: Vec3, distance: number): Vec3 =>
  [from[0] + direction[0] * distance, from[1] + direction[1] * distance, from[2] + direction[2] * distance];

/** A glass vessel: a base plate and four clear walls round an inner box `width` square and `height` tall, standing at (x, Z). */
function vessel(options: { r: Builder; name: string; x: number; width: number; height: number; wall: number; litres: number }): { body: BodyRef; tank: TankRef } {
  const { width, height, wall } = options;
  const at: Vec3 = [options.x, FLOOR + height / 2, Z];
  const wallMiddle = width / 2 + wall / 2;
  const parts: PartDef[] = [
    part.box([width + 2 * wall + 0.02, FLOOR - TABLE_TOP, width + 2 * wall + 0.02], { at: [0, -height / 2 - (FLOOR - TABLE_TOP) / 2, 0], color: BASE }),
    part.box([wall, height, width + 2 * wall], { at: [-wallMiddle, 0, 0], clear: true }),
    part.box([wall, height, width + 2 * wall], { at: [wallMiddle, 0, 0], clear: true }),
    part.box([width, height, wall], { at: [0, 0, -wallMiddle], clear: true }),
    part.box([width, height, wall], { at: [0, 0, wallMiddle], clear: true }),
    // A band round the rim, so the mouth reads; drawn only.
    ...[-1, 1].map((side) => part.box([wall + 0.002, 0.012, width + 2 * wall + 0.002], { at: [side * wallMiddle, height / 2 - 0.006, 0], color: GLASS_EDGE, visualOnly: true })),
    ...[-1, 1].map((side) => part.box([width, 0.012, wall + 0.002], { at: [0, height / 2 - 0.006, side * wallMiddle], color: GLASS_EDGE, visualOnly: true })),
  ];
  const body = options.r.body({ name: options.name, at, fixed: true, friction: 0, parts });
  return { body, tank: options.r.tank({ name: options.name, at, size: [width, height, width], water: options.litres }) };
}

/**
 * A pipe that joins nothing, drawn as the water pipe is (straight runs, a ball at each bend, a flange at the jar), with
 * a cap on its end. `path` runs from the jar's port to where it stops, along the table's length and depth only.
 */
function cappedPipe(options: { r: Builder; name: string; path: readonly Vec3[] }): void {
  const { path } = options;
  const origin = path[0];
  const local = (point: Vec3): Vec3 => minus(point, origin);
  /** A cylinder of radius `radius` from `from`, `length` along the unit `direction`. */
  const cylinder = (piece: { from: Vec3; direction: Vec3; length: number; radius: number }): PartDef =>
    part.cylinder(piece.radius, piece.length, {
      at: local(along(piece.from, piece.direction, piece.length / 2)), rot: piece.direction[0] !== 0 ? [0, 0, 90] : [90, 0, 0],
    });
  const parts: PartDef[] = [];
  const last = path.length - 1;
  for (let index = 0; index < last; index++) {
    const run = minus(path[index + 1], path[index]);
    const length = trig.hypot(...run);
    const direction: Vec3 = [run[0] / length, run[1] / length, run[2] / length];
    parts.push(cylinder({ from: path[index], direction, length, radius: PIPE_R }));
    if (index === 0) parts.push(cylinder({ from: path[0], direction, length: 0.02, radius: PIPE_R * 1.7 }));
    else parts.push(part.ball(PIPE_R * 1.12, { at: local(path[index]) }));
    if (index === last - 1) {
      parts.push(cylinder({ from: path[last], direction, length: 0.016, radius: PIPE_R * 1.3 }));
      parts.push(cylinder({ from: along(path[last], direction, 0.016), direction, length: 0.006, radius: PIPE_R * 0.7 }));
    }
  }
  options.r.body({ name: options.name, at: origin, fixed: true, color: COPPER, parts });
}

export default defineRoom<Variant>({
  id: 'cork-in-the-tube',
  number: 156,
  title: 'Cork in the tube',
  group: 'Water',
  abilities: ['quantitative-reasoning'],
  goal: 'Hang the cork on the peg by its ring.',
  notes: 'Each jar has a pipe along the table toward the tube: one that opens into the foot of the tube joins its jar to it, and one capped short of the tube joins nothing. Water in vessels joined by a pipe stands at one level. Iron sinks and pine floats: a thing sunk in water raises it by its own volume, a thing floating only by its weight. A piece set in a jar\'s mouth drops in. Glass stops the hand, so the cork can be taken once it stands out of the tube\'s mouth.',
  palette: 'orchard',
  size: [6.5, 3, 6],
  spawn: { at: [0.2, -1.25], look: [0, 1.45, Z] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const jar = JARS.find((candidate) => candidate.name === v.joined)!;
    return [
      ...[1, 2, 3].flatMap((i): SolutionStep[] => [{ take: `ingot ${i}` }, { put: `ingot ${i}`, at: [jar.x, RIM_JAR + 0.005, Z] }]),
      { take: 'cork' },
      { put: 'cork', at: PEG },
    ];
  },
  build(r, v) {
    // The table, against the back wall.
    r.body({
      at: [-0.15, 0, -2.7], fixed: true, color: WOOD,
      parts: [
        part.box([2.4, 0.05, 0.56], { at: [0, TABLE_TOP - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.06, TABLE_TOP - 0.05, 0.06], { at: [sx * 1.13, (TABLE_TOP - 0.05) / 2, sz * 0.22] })),
        part.box([2.3, 0.08, 0.02], { at: [0, TABLE_TOP - 0.09, 0.27], color: WALNUT }),
      ],
    });

    // The vessels, water standing at one level in all four; the tube's less what the cork displaces.
    const depth = WATER_Y - FLOOR;
    const jars = JARS.map((jar) => ({ jar, ...vessel({ r, name: jar.name, x: jar.x, width: JAR, height: JAR_H, wall: JAR_T, litres: JAR * JAR * depth * 1000 }) }));
    const tube = vessel({ r, name: 'tube', x: 0, width: TUBE, height: TUBE_H, wall: TUBE_T, litres: TUBE * TUBE * depth * 1000 - CORK_KG });

    // Each jar's pipe, along the table top toward the tube. The joined one runs into the tube's foot; the other two,
    // the same to look at, end capped a hand's width short of it and join nothing.
    for (const { jar, tank } of jars) {
      if (jar.name === v.joined) {
        const path = jar.pipe.map(onTable);
        r.pipe({ name: 'pipe', from: [tank, path[0]], to: [tube.tank, path[path.length - 1]], via: path.slice(1, -1), bore: BORE });
      } else cappedPipe({ r, name: `${jar.name} capped pipe`, path: jar.capped.map(onTable) });
      // A saddle under it, drawn only, in the same place whichever it is.
      r.body({
        at: [jar.saddle[0], TABLE_TOP, jar.saddle[1]], fixed: true, color: WALNUT,
        parts: [part.box([0.03, PIPE_Y - PIPE_R - TABLE_TOP + 0.004, 0.06], { at: [0, (PIPE_Y - PIPE_R - TABLE_TOP) / 2, 0], visualOnly: true })],
      });
    }

    // The cork: a cylinder with a brass eye on its top, floating in the tube. The eye is drawn only.
    const corkTop = WATER_Y + CORK_H - CORK_DRAW;
    const ring: PartDef[] = Array.from({ length: 8 }, (_, k) => {
      const a = (k * Math.PI) / 4;
      return part.box([RING_WIRE, 2 * RING_R * trig.tan(Math.PI / 8) + RING_WIRE * 0.6, RING_WIRE], {
        at: [RING_R * trig.cos(a), RING_R * trig.sin(a), 0], rot: [0, 0, (a * 180) / Math.PI], color: BRASS, visualOnly: true,
      });
    });
    const cork = r.body({
      name: 'cork', at: [0, corkTop + RING_UP, Z], mass: CORK_KG, carry: true, color: CORK, friction: 0.2,
      linearDamping: 0.5, angularDamping: 2,
      parts: [
        part.cylinder(CORK_R, CORK_H, { at: [0, -RING_UP - CORK_H / 2, 0] }),
        // Its top painted red, as a float's is, so it shows through the glass and over the rim.
        part.cylinder(CORK_R + 0.0008, 0.024, { at: [0, -RING_UP - 0.012 + 0.0004, 0], color: PAINT, visualOnly: true }),
        part.cylinder(0.0025, RING_UP - RING_R, { at: [0, -RING_UP + (RING_UP - RING_R) / 2, 0], color: BRASS, visualOnly: true }),
        ...ring,
      ],
    });

    // The peg on the back wall beside the tube, on a small board.
    r.body({
      name: 'peg', at: [PEG[0], PEG[1], -2.99], fixed: true, color: WALNUT,
      parts: [
        part.box([0.12, 0.16, 0.02], { at: [0, 0.03, 0] }),
        part.cylinder(0.005, 0.1, { at: [0, 0, 0.06], rot: [90, 0, 0], color: WOOD }),
        part.cylinder(0.008, 0.008, { at: [0, 0, 0.108], rot: [90, 0, 0], color: WOOD }),
      ],
    });
    const peg = r.seat({ name: 'peg seat', at: PEG, attach: 'hinge', axis: [0, 0, 1], accepts: [cork] });

    // The bench behind, with the ingots and the pine blocks on it.
    r.body({
      at: [BENCH[0], 0, BENCH[2]], fixed: true, color: WOOD,
      parts: [
        part.box([1.7, 0.05, 0.45], { at: [0, BENCH[1] - 0.025, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [sx * 0.78, (BENCH[1] - 0.05) / 2, sz * 0.18] })),
      ],
    });
    const pieces: BodyRef[] = [];
    [1, 2, 3, 4].forEach((i) => {
      pieces.push(r.body({
        name: `ingot ${i}`, at: [BENCH[0] + 0.12 + (i - 1) * 0.19, BENCH[1] + 0.002, BENCH[2]], mass: INGOT_KG, carry: true,
        color: IRON, friction: 0.3, parts: [part.box([INGOT, INGOT, INGOT], { at: [0, INGOT / 2, 0] })],
      }));
    });
    [1, 2, 3].forEach((i) => {
      pieces.push(r.body({
        name: `pine block ${i}`, at: [BENCH[0] - 0.7 + (i - 1) * 0.22, BENCH[1] + 0.002, BENCH[2]], mass: PINE_KG, carry: true,
        color: PINEWOOD, friction: 0.5, parts: [part.box(PINE, { at: [0, PINE[1] / 2, 0] })],
      }));
    });
    // A seat in each jar's mouth: a piece set there stands just over the rim, and drops in. It counts as taken while
    // the piece is within its radius, so the radius is small: a block floating near the top does not hold it.
    for (const { jar, body } of jars) r.seat({ name: jar.mouth, body, at: [jar.x, RIM_JAR + 0.005, Z], accepts: pieces, radius: 0.08 });

    r.goal(peg.holds(cork), tube.tank.surface(TAKEN_LEVEL), r.outline(cork, { at: PEG, angle: 30 }));
  },
});
