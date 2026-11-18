//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tilt table and turntables: one oak block must reach the low end of a tilting table standing, the other lying.
//
// A steel table tilts along its length on an axle under its middle, four degrees a click, right end down, from level
// to 28 degrees, with a lift bar at each end. A low divider splits it into two lanes, each with a padded end wall at
// the right and, near its left end, an iron turntable that a crank on its rim turns a quarter turn either way. Two
// identical oak blocks, 0.4 m tall on a foot 0.3 x 0.1 m, each with an iron plate 3 cm thick over one end, stand on
// the turntables. The iron outweighs the oak three to one and brings the block's centre of mass 10 cm towards that
// end, 5 cm short of it. Every face grips the steel so that a block slips at 22 degrees, and a block tips over its
// downhill edge once the slope carries its centre of mass past that edge, so which way a block faces decides what it
// does. Along its lane with its iron end uphill it would tip only at 51 degrees, and at 24 it slides down upright.
// Along its lane with its iron end downhill it topples forward at 10, onto that end, and is left standing on end,
// neither upright nor lying. Across its lane it topples at 14 onto its side, and at 24 slides down lying. The
// outlines against the pads want the far block standing and the near one lying.
//
// So the far block must go down along its lane with its iron end uphill, and the near one across its lane. The near
// block stands along its lane with its iron end uphill in every variant, and either turn of its crank sets it
// across. The far block stands as the variant has it:
//   v0  along its lane, iron end uphill: leave it be
//   v1  across its lane, iron end towards the player: one left click on its crank swings the iron end uphill
//   v2  across its lane, iron end away from the player: one right click on its crank does
// Then tilt to 24 degrees and level the table again. Turning a crank with the table already tipped comes to the
// same: the far block's up to 12 degrees (across its lane it topples at 14), and the near block's up to 20 (past 14
// the turn topples it on the spot).
//
// The trap: tilting the blocks as they stand slides both down upright in v0, and in v1 and v2 does the reverse of
// the goal, the far block toppling and the near one sliding down upright; tilting on to 28 only slides them faster.
// Turning both cranks in v0 lays both down. Turning the far crank the wrong way in v1 or v2 brings its iron end
// downhill, and the block topples onto it at 10 degrees.
//
// No variant's answer opens another. The far block's answer is one pose, along its lane with its iron end uphill,
// reached from three starts, and the near block's is the same in all three. Played on another variant, each one's
// far crank (left alone, one left click, one right click) leaves that far block across its lane, to topple and slide
// down lying, or along it with its iron end downhill, to topple onto that end: v0's leaves v1's and v2's across,
// v1's turns v0's across and v2's iron end downhill, and v2's turns v0's across and v1's iron end downhill. So each
// turn of the far crank opens one variant only. The three answers are the far crank's three stops, but no two can be
// tried in one go: the tilt that shows what a block does sends it down the table, and only the reset brings it back.
// The goal, the notes, the parts and their counts are the same in all three.
//
// A player tells them apart by looking: the far block stands along its lane or across it, and the dark iron plate,
// the whole of one end and a strip across the top, shows which end is heavy and which way it points. Or by trying: a
// click of a crank shows which way its iron end swings, and a tilt shows what each block does, which the reset puts
// back.
//
// The blocks are not carried: a seat sets a piece down at its own fixed turn, and a piece set down freely keeps
// whatever pose it was carried in, so a block knocked over anywhere could be carried to its lane lying and the crux
// skipped. The blocks stay on the table, and the turntables are the rest seats that keep the turn.
//
// Physics. Friction combines as the average of the two surfaces, so the steel, the iron and the oak all carry tan 22
// degrees; a block slips between 21.75 and 22.25 degrees, one across its lane tips at 14, and one with its
// iron end downhill at 10, so every stop is about two degrees clear of each. (On its turntable the engine tips a
// block over its heavy end three degrees sooner than its proportions say, as if the foot stopped a centimetre short
// of that end; the iron is sized for what it does.) The table is heavy and driven slowly, so a click never jolts a
// block, and a keel puts its own weight on the axle: held off a stop against its own weight, the motor never quite
// settles and a block resting on the deck slowly walks. The iron is a body welded on when the room is built, so it
// weighs exactly its mass; its weight is in a core inside the oak and its plate is drawn a millimetre proud of it,
// so the block's faces are the plain box's, and so is its outline, which says nothing of the iron and takes the
// block either way round (it can only arrive standing with its iron end uphill). Each turntable is heavier than its
// block (on a lighter plate a standing block creeps downhill), stands 4 mm proud of the deck so a block slides off
// it onto the steel without meeting an edge, and turns gently enough that its block turns with it. One under a block
// standing across its lane is built a quarter turn round, so its crank starts beside the block's broad face, uphill,
// as the crank of one under a block along its lane starts in front. On a tipped table a block whose iron end is off
// the fall line pulls its turntable round; its crank still turns the far block up to 12 degrees, but a turn made in
// the same moment as a quick tilt can leave it askew as it starts down, and it arrives off its outline. A crank
// turned while its block slides off the turntable swings the block askew too, and one that arrives askew can topple
// sideways over the rim. The rims stand 8 cm, so a block toppled by a turntable turned on a tipped table falls back
// into its lane. The pads stand taller than a block, so one arriving upright leans its whole face on the pad and
// stays upright.

import { defineRoom, level, part, volume } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { add, deg, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const TZ = -0.55; // the table's centre line
const Y = 0.9; // the deck's top
const AXLE = Y - 0.11; // the axle runs across under the middle of the table
const DECK_T = 0.05;
const INNER = 1.87; // a lane's length between the left end wall and the pad
const LANE = 0.38; // a lane's width between its walls
const WALL = 0.03; // the side rims and the divider
const RIM_H = 0.08;
const END = 0.05; // the end walls
const PAD = 0.03; // the padding on the right end wall
const PAD_H = 0.46; // the right end wall stands taller than a block
const LOW_END = 0.1; // the left end wall
const LEN = INNER + 2 * END + PAD;
const DEPTH = 2 * LANE + 3 * WALL;
const BLOCK: Vec3 = [0.3, 0.4, 0.1]; // foot 0.3 x 0.1, 0.4 tall
const MU = trig.tan(deg(22)); // each surface's friction: the average of two equal values is the same
const STOPS = Array.from({ length: 8 }, (_, i) => deg(4 * i)); // level to 28 degrees, right end down
const PLATE_R = 0.18;
const PLATE_T = 0.02;
const PROUD = 0.004; // the turntables stand this far above the deck
const PLATE_X = -0.55; // the turntables' centres along the table
const FACE = INNER / 2; // the pad's face, from the axle
const NEAR_Z = TZ + WALL / 2 + LANE / 2;
const FAR_Z = TZ - WALL / 2 - LANE / 2;

// The iron plate on one end of each block, its full height and thickness: 3 cm of iron, 9.4 kg against the oak's 3,
// which brings the block's centre of mass 10 cm towards that end.
const IRON_END = 0.03;
const IRON_KG = 7800 * IRON_END * BLOCK[1] * BLOCK[2];
const PLATE_KG = 15; // an iron turntable, heavier than the block on it

const STEEL = '#cfd3da';
const OAK = '#c8955a';
const IRON = '#4d535c';

// Each variant: how far the far block stands turned (degrees, about the vertical) from along its lane with its iron
// end uphill; a left click on its crank takes 90 off, a right click adds 90. The near block stands along its lane
// with its iron end uphill in every variant.
interface Variant { far: 0 | 90 | -90 }
const VARIANTS: Variant[] = [{ far: 0 }, { far: 90 }, { far: -90 }];

export default defineRoom<Variant>({
  id: 'tip-or-slide',
  number: 112,
  title: 'Tilt table and turntables',
  group: 'Building and stacking',
  abilities: ['combined-mechanisms', 'spatial-cognition'],
  goal: 'Leave the far block standing and the near block lying in their outlines at the low end of the table, with the table level.',
  notes: 'Each lift bar raises or lowers its end of the table, four degrees a click, up to 28 degrees. Each crank turns its turntable, and the block standing on it, a quarter turn either way. The oak blocks slip on the steel past 22 degrees; the plate on one end of each is iron, and outweighs the oak.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [0.2, 1.15], look: [0.1, 0.8, TZ] },
  variants: VARIANTS,
  solution: ({ far }) => [
    { click: 'near turntable', times: 1 },
    ...(far ? [{ click: 'far turntable', times: far / 90 }] : []),
    { click: 'left lift bar', times: 6 },
    { click: 'right lift bar', times: 6 },
  ],
  build(r, { far }) {
    // The stand, under the table: a foot on the floor, two posts and the axle across their heads.
    const postZ = 0.3;
    const postH = AXLE - 0.05 - 0.03;
    const stand = r.body({
      name: 'stand', at: [0, 0, TZ], fixed: true,
      parts: [
        part.box([0.5, 0.05, 2 * postZ + 0.2], { at: [0, 0.025, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.1, postH, 0.08], { at: [0, 0.05 + postH / 2, s * postZ] }),
          part.cylinder(0.04, 0.09, { at: [0, AXLE, s * postZ], rot: [90, 0, 0] }),
        ]),
        part.cylinder(0.025, 2 * postZ + 0.14, { at: [0, AXLE, 0], rot: [90, 0, 0], visualOnly: true, color: '#6d727c' }),
      ],
    });

    // The table, in its own frame with the axle at the origin.
    const top = Y - AXLE;
    const parts: PartDef[] = [
      part.box([LEN, DECK_T, DEPTH], { at: [PAD / 2, top - DECK_T / 2, 0], color: STEEL }),
      // The left end wall, low; the right end wall, tall, with a pad on its face.
      part.box([END, LOW_END, DEPTH], { at: [-INNER / 2 - END / 2, top + LOW_END / 2, 0] }),
      part.box([END, PAD_H, DEPTH], { at: [FACE + PAD + END / 2, top + PAD_H / 2, 0] }),
      ...[-1, 1].map((s) => part.box([PAD, PAD_H - 0.04, LANE - 0.01], { at: [FACE + PAD / 2, top + (PAD_H - 0.04) / 2, s * (WALL + LANE) / 2], color: '#5a4636' })),
      // The side rims and the low divider.
      ...[-1, 0, 1].map((s) => part.box([INNER + PAD, RIM_H, WALL], { at: [PAD / 2, top + RIM_H / 2, s * (LANE + WALL)] })),
    ];
    // A keel under the deck that puts the table's own weight on the axle. (Left off the axle, a body's own
    // weight against the motor that holds it sets the motor creeping, and anything resting on the deck walks.)
    const [kx, kz] = [1.2, 0.34], under = top - DECK_T;
    const mx = parts.reduce((m, p) => m + volume(p.shape) * p.at[0], 0);
    const my = parts.reduce((m, p) => m + volume(p.shape) * p.at[1], 0);
    const kh = under + Math.sqrt(under * under + (2 * my) / (kx * kz)); // kx·kz·kh·(kh/2 - under) = my
    parts.push(part.box([kx, kh, kz], { at: [-mx / (kx * kh * kz), under - kh / 2, 0], color: '#6f7580' }));
    // Two lugs under the deck that hang the table on the axle.
    parts.push(...[-1, 1].map((s) => part.box([0.09, under + 0.035, 0.04], { at: [0, (under - 0.035) / 2, s * 0.22], visualOnly: true })));
    const table = r.body({ name: 'table', at: [0, AXLE, TZ], mass: 400, role: 'worked', color: '#8f96a3', friction: MU, restitution: 0, parts });
    const tilt = r.hinge(stand, table, {
      at: [0, AXLE, TZ], axis: [0, 0, -1], stops: STOPS, start: 0,
      stiffness: 3e5, damping: 1.5e5, maxForce: 400, handle: false,
    });
    // A lift bar on the front of each end: the left one lifts the left end, the right one the right end.
    const barAt = (s: number): Vec3 => [s * (INNER / 2 - 0.12), top - DECK_T / 2, DEPTH / 2];
    r.handle(table, tilt, { name: 'left lift bar', sign: 1, at: barAt(-1), normal: [0, 0, 1], look: 'lift' });
    r.handle(table, tilt, { name: 'right lift bar', sign: -1, at: barAt(1), normal: [0, 0, 1], look: 'lift' });

    // A turntable in each lane, a crank on its rim; a block standing on each, its iron end uphill along the lane, or
    // for the far one turned as the variant has it.
    const blocks = ([[NEAR_Z, 0], [FAR_Z, far]] as const).map(([z, turn], i) => {
      const name = i === 0 ? 'near' : 'far';
      // Under a block standing across its lane, built a quarter turn round, so its crank stands clear of it, uphill.
      const plate = r.body({
        name: `${name} turntable`, at: [PLATE_X, Y + PROUD - PLATE_T / 2, z], rot: [0, turn ? -90 : 0, 0],
        mass: PLATE_KG, role: 'worked', friction: MU, restitution: 0, parts: [part.cylinder(PLATE_R, PLATE_T)],
      });
      // A quarter turn either way; the crank swings round beside the block.
      r.hinge(table, plate, {
        at: [PLATE_X, Y, z], axis: [0, -1, 0], stops: [-deg(90), 0, deg(90)], start: 1,
        stiffness: 300, damping: 300, maxForce: 4,
        handle: { name: `${name} turntable`, at: [0, PLATE_T / 2, 0.11], normal: [0, 1, 0] },
      });
      const at: Vec3 = [PLATE_X, Y + PROUD + BLOCK[1] / 2 + 0.001, z];
      const block = r.box({
        name: `${name} block`, at, rot: [0, turn, 0], size: BLOCK, mass: 3, color: OAK,
        friction: MU, restitution: 0, linearDamping: 0.1, angularDamping: 0.2,
      });
      // The iron, welded on: its weight in a core inside the oak, and drawn a millimetre proud of it (half of one
      // under the foot), so the block's faces, and its outline, are the plain box's.
      const ironAt = add(at, rotate(quatFromEuler([0, turn, 0]), [-(BLOCK[0] - IRON_END) / 2, 0, 0]));
      const iron = r.body({
        name: `${name} iron`, at: ironAt, rot: [0, turn, 0], mass: IRON_KG, color: IRON,
        parts: [
          part.box([IRON_END - 0.004, BLOCK[1] - 0.004, BLOCK[2] - 0.004]),
          part.box([IRON_END + 0.001, BLOCK[1] + 0.0015, BLOCK[2] + 0.002], { at: [-0.0005, 0.00025, 0], visualOnly: true }),
        ],
      });
      r.weld(block, iron);
      return block;
    });

    // Judged with the table level, against the pads: the far block standing, the near one lying along its lane.
    // A block lying flat can sit up to 11 degrees askew between its lane's walls, hence the angle allowed.
    const x = FACE;
    r.goal(
      r.outline(blocks[1], { at: [x - BLOCK[0] / 2, Y + BLOCK[1] / 2, FAR_Z], angle: 12 }),
      r.outline(blocks[0], { at: [x - BLOCK[1] / 2, Y + BLOCK[2] / 2, NEAR_Z], rot: [90, 0, 90], angle: 12 }),
      level(table, 1.5),
    );
  },
});
