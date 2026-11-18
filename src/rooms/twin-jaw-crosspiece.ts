//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin-jaw crosspiece: two iron blocks hang from one crosspiece, each in its own pair of jaws, and have to hang at
// two heights one station nearer the player.
//
// A crosspiece runs across the room in front of the player, carried at its middle by an upright carriage on a short
// floor track that runs toward the player (two stations 0.4 m apart, starting at the far one). The crosspiece rises
// and falls on the carriage in twelve stops 5 cm apart, from resting on its stop. It carries two pairs of flat jaws
// 1.6 m apart, each pair closed together by a click on either of its jaws (open 0.44 m apart, or closed). Each jaw
// is a pad 10 cm tall at the foot of an arm. Between the left pair stands a short iron block (0.24 m square, 0.14 m
// tall, 3.5 kg), between the right pair a tall one (0.34 m tall, 9 kg), so size shows mass. Each block's sides are
// straight up to 5.5 cm under its top, which is bevelled all round. Each block stands on a bed, a plate 0.36 m up
// that runs under its path from the far station to the near one, on two plungers: the bed holds its block up, gives
// way under any harder push, its plungers sinking into the floor, and comes back up when let go. With the crosspiece
// down, a pad's foot is 1 cm over its bed. The outlines stand one station nearer, at heights that change with the
// variant (below; heights here are over the beds' tops).
//
// A pair grips its block wherever its pads stand when it closes, and the block then moves with the crosspiece. So a
// block taken once the crosspiece has risen is held that much higher up its sides, and hangs that much lower than one
// taken at the bottom, all the way up. The pads reach the short block's straight sides only from the bottom stop or the
// next (from the third they close round its bevel), the tall block's from any of the lowest six. In v0 the short
// block's outline has its foot 0.35 m up and the tall block's 0.2 m, 15 cm lower: grip the short block at the bottom,
// raise the crosspiece three stops, grip the tall block, raise four more and bring the carriage forward. Gripping both
// at the bottom lifts them with their feet level, and no stop fits both outlines. Taking the tall block first fails
// another way: three stops up, the short block is out of the pads' reach, so the order of the grips follows from what
// the jaws can reach. Every grip and the final stop one higher also works.
//
// Variants: the outlines' heights change, and with them which block is taken first and how many stops later the
// other. The blocks, the beds, the jaws, the crosspiece and the carriage are the same in all three:
//   v0  the short block's foot 0.35 m up, the tall block's 0.2 m   the short block at the bottom, three stops, the
//                                                                  tall block, four more (or each a stop higher)
//   v1  0.45 m and 0.2 m                                           the short block at the bottom, five stops, the
//                                                                  tall block, four more
//   v2  0.2 m and 0.25 m                                           the tall block at the bottom, one stop, the short
//                                                                  block, four more
// Each is worked out as v0 is, from the gap between the outlines' feet: the block whose outline stands higher is
// taken first, and the other as many stops later as the gap has 5 cm steps. In v1 the gap is 25 cm, and the tall
// block is taken at the sixth stop, the last its pads reach, so the short block has to be taken from the very
// bottom: v0's other way, every grip a stop higher, would want the tall block from the seventh. In v2 the tall
// block's outline stands 5 cm over the short block's, so the order turns round, and the order v0 takes is the mistake:
// the tall block goes first, at the bottom, and the short block one stop later, the last stop its pads reach its
// straight sides from. No variant's answer opens another or lies on the way to another's. The gap between the two
// grips is fixed once the second pair closes: a gripped block let down onto its bed presses the bed down and stays
// where it was taken in its jaws, so no lowering, lifting, carrying or waiting changes the gap. Only opening a pair
// and taking its block again does, which takes that grip back. Each variant's outlines take only their own gap
// (three stops, five, and one the other way), so another variant's grips leave a block 4.9 cm or more off its
// outline at every stop, and the nearest wrong grips 4.7 cm or more, against the outlines' 2 cm. A player tells the
// variants apart by looking at the outlines, which one's foot stands higher and by how much (15 cm, 25 cm, or 5 cm
// the other way), or by trying, cheaply and undoably: close both pairs at the bottom, bring the carriage forward and
// raise the crosspiece a stop at a time, and the short block meets its outline three stops after the tall block in
// v0, five after it in v1, and one before it in v2. Let down onto the beds and let go, the blocks can be taken again
// at either station.
//
// How it is built. The grip is friction alone. Each jaw's motor drives its pad toward a face 2 cm inside the
// block's side and squeezes it with about 300 N, so a pair holds either block with room to spare. The two jaws of a
// pair step together with `with`, both motors squeezing and the block centred, and the room asks the engine for 12
// PGS iterations a pass, so a block held from the crosspiece, on the carriage, stays where it was taken, to under half
// a millimetre through carries and five-stop lifts, a block taken at the last stop its pads reach, held by
// the lowest 2.5 cm of its sides (v1's tall block, v2's short block), as well. Square-topped blocks would not do: a
// pad holds by friction on any overlap, so the short block could be taken from the third stop (3 cm of its side) and
// the tall one from the seventh. The bevel is 45 degrees, steeper than the blocks' friction can climb, so a pad
// closed on it presses the block down and can never lift it. A pad's arm stands 3.5 cm back from its face, so only
// the pad meets a block.
//
// The beds keep the gap fixed. On the floor, a gripped block pressed into it by the crosspiece would slip up its jaws a
// stop at a time, toward the other block's grip: v1's grips pressed two stops into the floor would be v0's, so v1's
// answer would lie on the way to v0's, and pressed to the bottom both grips would meet, one re-grip of a resting block
// short of v2's. A bed is drawn up to its top by a notch, never harder than its block's weight and its own and 50 N,
// over 0.32 m of travel, further than a block can be pressed down (a tall block taken at the sixth stop and lowered to
// the bottom, 0.25 m; closed pads let down onto its bevel from the top, 0.3 m). A block on a bed that gives way pushes
// up on its jaws with those 50 N and what it takes to start the bed moving, which the pads' squeeze holds: presses of
// five stops at once and back move a grip 0.6 mm at most. Closed pads let down onto a bevel press the block
// and its bed down against those 50 N and nothing more, and never creep onto the straight sides, as pressed by the
// whole crosspiece they would in half a minute. The beds run the length of the carriage's travel, so a block let down
// anywhere meets a bed, never an edge that would push it up its jaws. The crosspiece's end stop lies 3 cm under its
// bottom stop, so its motor sets it down there: brought up short by the end stop it would jolt the blocks on their beds
// in their jaws, 0.7 mm each time. The crosspiece's motor is stiff, 5 mm of sag under both blocks, and the outlines
// stand where the blocks hang, held to 2 cm in height, under half a stop.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';

const ZC = -0.9; // the crosspiece's line, at the far station
const CARRY = 0.4; // the carriage's travel toward the player
const ZK = ZC - 0.15; // the carriage's column, behind the crosspiece's middle
const PAIR = 0.8; // each pair of jaws' centre, either side of the middle
const STEP = 0.05; // between the crosspiece's stops
const STOPS = 12;
// The beds the blocks stand on: each a long plate under its block's path, from the far station to the near one, on
// two plungers that give way into the floor.
const PLAT = 0.36; // a bed's top over the floor
const PLATE = 0.03, BED_W = 0.22, PLUNGER = 0.07; // a bed narrower than a block, so a pad never meets it
const BED_D = CARRY + 0.24 + 0.04; // under a block at either station, and between
const ZB = ZC + CARRY / 2; // a bed's centre
const TRAVEL = 0.32; // how far a bed gives way: further than a block can be pressed down (0.3 m)
const BED_MASS = 1;
const GIVE = 50; // how much more than its block and itself a bed holds up before it gives way (N)
const Y_CROSS = PLAT + 0.48; // the crosspiece's centre, down on its stop
const BEAM_H = 0.1, BEAM_D = 0.12;

// The jaws. Each is a pad at the foot of an arm hung from the crosspiece; only the pad's face meets a block.
const FOOT = 0.01; // a pad's underside above the beds' tops, the crosspiece down
const PAD_H = 0.1, PAD_T = 0.06, PAD_D = 0.2;
const ARM_T = 0.025, ARM_D = 0.05;
const Y_PAD = PLAT + FOOT + PAD_H / 2;
const ARM_LEN = Y_CROSS - Y_PAD - PAD_H / 2;
const OPEN = 0.22; // a pad's face from its pair's centre, open
const W = 0.24; // the blocks' width and depth
const SQUEEZE = 0.02; // closed, each face stands this far inside a block's side, so each motor squeezes it
const CLOSE = OPEN - (W / 2 - SQUEEZE); // how far a jaw travels to close
const JAW_MASS = 1.5;
const tune = { stiffness: 15000, damping: 500, maxForce: 400 }; // squeezing a block with 300 N

// The blocks: straight sides, then a bevel round the top that the pads cannot hold.
const BEVEL = 0.055;
const H_SHORT = 0.14, H_TALL = 0.34;
const IRON = '#5d646c';

// The variants: which block the jaws take first, at the bottom; how many stops later they take the other; and how
// many more stops then lift both into their outlines, one station nearer. Each outline stands where its block then
// hangs.
type Variant = { first: 'short' | 'tall'; later: number; more: number };
const VARIANTS: readonly Variant[] = [
  { first: 'short', later: 3, more: 4 }, // the short block's foot 0.35 m up, the tall block's 0.2 m
  { first: 'short', later: 5, more: 4 }, // 0.45 and 0.2
  { first: 'tall', later: 1, more: 4 }, // 0.2 and 0.25
];
// Where a block hangs under the lift's motor, which sags a few millimetres under both blocks: the block taken first
// sinks with the second's weight too, the second only with its own.
const SAG_FIRST = 0.007, SAG_SECOND = 0.004;
const pairOf = (block: 'short' | 'tall') => (block === 'short' ? 'left' : 'right');

export default defineRoom<Variant>({
  id: 'twin-jaw-crosspiece',
  number: 140,
  title: 'Twin-jaw crosspiece',
  group: 'Cranes and grippers',
  abilities: ['planning', 'quantitative-reasoning'],
  goal: 'Hold both iron blocks in their outlines at once.',
  notes: 'The carriage runs along its track, the crosspiece rises and falls on it, and each pair of jaws opens and closes together. Closed, a pair holds its block by friction wherever its pads meet the block\'s straight sides. Each block\'s bed holds it up, gives way under any harder push, and comes back up.',
  palette: 'harbour',
  size: [7, 3, 6],
  spawn: { at: [1.4, 1.5], look: [0, PLAT + 0.4, ZC + 0.1] },
  physics: { pgsIterations: 12 },
  variants: VARIANTS,
  solution: ({ first, later, more }): SolutionStep[] => [
    { click: `${pairOf(first)} outer jaw`, times: 1 },
    { click: 'crosspiece', times: later },
    { click: `${pairOf(first === 'short' ? 'tall' : 'short')} outer jaw`, times: 1 },
    { click: 'crosspiece', times: more },
    { click: 'carriage', times: 1 },
  ],
  build(r, { first, later, more }) {
    // The track the carriage runs on, toward the player.
    const t0 = ZK - 0.3, t1 = ZK + CARRY + 0.3;
    r.body({
      name: 'track', at: [0, 0, 0], fixed: true,
      parts: [
        ...[-0.2, 0.2].map((x) => part.box([0.05, 0.01, t1 - t0], { at: [x, 0.005, (t0 + t1) / 2] })),
        // The sockets the beds' plungers sink into.
        ...[-PAIR, PAIR].flatMap((x) => [ZC, ZC + CARRY].map((z) =>
          part.box([PLUNGER + 0.05, 0.012, PLUNGER + 0.05], { at: [x, 0.006, z], color: '#2f4f66', visualOnly: true }),
        )),
      ],
    });

    // The carriage: a column on a foot, behind the crosspiece's middle.
    const COL = 0.14, COL_H = PLAT + 1.3;
    const carriage = r.body({
      name: 'carriage', at: [0, 0, ZK], mass: 40, role: 'worked',
      parts: [
        part.box([COL, COL_H, COL], { at: [0, 0.06 + COL_H / 2, 0] }),
        part.box([0.5, 0.05, 0.36], { at: [0, 0.04, 0] }),
        // The stop the crosspiece's sleeve rests on, down.
        part.box([COL + 0.05, 0.03, COL + 0.05], { at: [0, Y_CROSS - 0.115, 0], color: '#2f4f66', visualOnly: true }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, 0.5, ZK], axis: [0, 0, 1], stops: [0, CARRY], start: 0,
      stiffness: 6000, damping: 2500, maxForce: 300,
      handle: { name: 'carriage', at: [0, PLAT + 1.26, COL / 2], normal: [0, 0, 1] },
    });

    // The crosspiece: a beam across the room, its sleeve round the column.
    const crosspiece = r.body({
      name: 'crosspiece', at: [0, Y_CROSS, ZC], mass: 12, role: 'worked',
      parts: [
        part.box([2.4, BEAM_H, BEAM_D]),
        part.box([COL + 0.06, 0.2, COL + 0.06], { at: [0, 0, ZK - ZC], visualOnly: true }),
        part.box([0.1, 0.08, ZC - ZK], { at: [0, 0, (ZK - ZC) / 2], visualOnly: true }),
      ],
    });
    r.slide(carriage, crosspiece, {
      at: [0, Y_CROSS, ZC], axis: [0, 1, 0], stops: Array.from({ length: STOPS }, (_, i) => i * STEP), start: 0,
      // Its end stop 3 cm under the bottom stop, so the motor sets it down there: brought up short by its end stop,
      // the crosspiece jolts the blocks on their beds in their jaws.
      limits: [-0.03, (STOPS - 1) * STEP],
      stiffness: 60000, damping: 12000, maxForce: 450,
      handle: { name: 'crosspiece', at: [0, 0, BEAM_D / 2], normal: [0, 0, 1] },
    });

    // Two pairs of jaws. `side` is which side of its pair's centre a jaw stands.
    const jaw = (name: string, xc: number, side: -1 | 1) => r.body({
      name, at: [xc + side * (OPEN + PAD_T / 2), Y_PAD, ZC], mass: JAW_MASS, role: 'worked', friction: 0.8,
      parts: [
        part.box([PAD_T, PAD_H, PAD_D]),
        part.box([ARM_T, ARM_LEN, ARM_D], { at: [side * (PAD_T - ARM_T) / 2, PAD_H / 2 + ARM_LEN / 2, 0] }),
        part.box([0.07, BEAM_H + 0.05, BEAM_D + 0.04], { at: [side * (PAD_T - ARM_T) / 2, Y_CROSS - Y_PAD, 0], visualOnly: true }),
      ],
    });
    const pair = (label: string, xc: number) => {
      const so = xc < 0 ? -1 : 1;
      const si = -so as -1 | 1;
      const outer = jaw(`${label} outer jaw`, xc, so as -1 | 1), inner = jaw(`${label} inner jaw`, xc, si);
      const handleAt = (s: number): Vec3 => [s * (PAD_T - ARM_T) / 2, PAD_H / 2 + ARM_LEN * 0.55, ARM_D / 2];
      const lead = r.slide(crosspiece, outer, {
        at: [xc + so * (OPEN + PAD_T / 2), Y_PAD, ZC], axis: [-so, 0, 0], stops: [0, CLOSE], start: 0, ...tune,
        handle: { name: `${label} outer jaw`, at: handleAt(so), normal: [0, 0, 1] },
      });
      r.slide(crosspiece, inner, {
        at: [xc + si * (OPEN + PAD_T / 2), Y_PAD, ZC], axis: [-si, 0, 0], stops: [0, CLOSE], start: 0, with: lead, ...tune,
        handle: { name: `${label} inner jaw`, at: handleAt(si), normal: [0, 0, 1] },
      });
    };
    pair('left', -PAIR);
    pair('right', PAIR);

    // The beds. Each is held up at its top by its plungers' spring, which gives way under a push harder than its
    // block's weight and the bed's, the plungers sinking into their sockets, and brings it back up when let go.
    const bed = (name: string, x: number, load: number) => {
      const plunger = PLAT - PLATE;
      const body = r.body({
        name, at: [x, PLAT - PLATE / 2, ZB], mass: BED_MASS, color: '#6f8796',
        parts: [
          part.box([BED_W, PLATE, BED_D]),
          ...[-CARRY / 2, CARRY / 2].map((dz) =>
            part.box([PLUNGER, plunger, PLUNGER], { at: [0, -PLATE / 2 - plunger / 2, dz] })),
        ],
      });
      r.slide(r.room, body, {
        at: [x, PLAT - PLATE / 2, ZB], axis: [0, 1, 0], limits: [-TRAVEL, 0],
        notches: { at: [0], hold: (load + BED_MASS) * 9.81 + GIVE }, stiffness: 100000, damping: 3000,
      });
    };
    bed('short block\'s bed', -PAIR, 3.5);
    bed('tall block\'s bed', PAIR, 9);

    // The blocks, standing between the jaws: the same iron, so size shows mass.
    const block = (name: string, x: number, h: number, mass: number) => {
      const a = W / 2, b = W / 2 - BEVEL;
      const pts: Vec3[] = [];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) pts.push([sx * a, -h / 2, sz * a], [sx * a, h / 2 - BEVEL, sz * a], [sx * b, h / 2, sz * b]);
      return r.body({ name, at: [x, PLAT, ZC], mass, color: IRON, friction: 0.8, parts: [part.hull(pts, { at: [0, h / 2, 0] })] });
    };
    const short = block('short block', -PAIR, H_SHORT, 3.5);
    const tall = block('tall block', PAIR, H_TALL, 9);

    // Each outline stands where its block hangs, the lift's motor a few millimetres short of its stop under both.
    const firstFoot = (later + more) * STEP - SAG_FIRST, secondFoot = more * STEP - SAG_SECOND;
    const [shortFoot, tallFoot] = first === 'short' ? [firstFoot, secondFoot] : [secondFoot, firstFoot];
    r.goal(
      r.outline(short, { at: [-PAIR, PLAT + shortFoot, ZC + CARRY], vertical: 0.02, angle: 8 }),
      r.outline(tall, { at: [PAIR, PLAT + tallFoot, ZC + CARRY], vertical: 0.02, angle: 8 }),
    );
  },
});
