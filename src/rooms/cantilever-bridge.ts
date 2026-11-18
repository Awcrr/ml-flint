//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Trench and ball lift: roll the steel ball across a trench on two planks that each hang out past a pier.
//
// Two platforms face each other across a trench, with a pier standing in the trench on each side. Each plank seats
// from a notch in its platform's edge out across its pier, so the two tips meet over the middle. Under each plank
// are three pins, 12, 41 and 62 cm back from its tip, and the one over the pier rests in the pier's saddle; the far
// plank sits 5 mm lower, so the ball steps down where they meet. A plank on its own stands: its weight lies between
// the notch and the pier. But the steel ball outweighs it, and once the ball rolls out past the pier the plank
// seesaws on its pin, its back end lifts out of the notch and the ball drops into the trench. Iron bricks on the
// pad at a plank's back end hold it down; there are two, and a pad takes both side by side. The far plank is the
// one that catches people out, because the ball arrives at its tip first, out past its pier, and tips it at once.
// No plank reaches across on its own. Both planks lie on the rack pointing the same way, so the far one goes into
// its notch only turned end for end, its tip to the middle and its pad on the notch's wide side.
//
// How much a plank needs turns on where its pier stands: the farther back from the tip, the farther out past the
// pier the ball comes, the less of the plank's own weight lies behind the pier, and the nearer the pad is to it. The
// bricks weigh 1.65 kg each, the planks 1.3. With the ball let go at the gate and brought round by the lift again and
// again (without the catch tray below, which a ball that crosses never meets):
//     pier under the front pin   the plank carries the ball bare, as it would if the planks weighed 0.36 to 0.48 kg
//     under the middle pin       it needs a brick, and carries the ball with 0.8 kg on its pad (0.6 kg never); bare,
//                                it tips
//     under the back pin         it needs both: two of 1.1 kg nearly always carry the ball across the near plank and
//                                two of 1.35 kg across the far, two of 1 and of 1.15 kg never; one brick alone never
//                                does, up to 2 kg on the near plank (2.2 kg nearly always does) and 2.4 on the far
// The variants stand the piers so that one sharing out of the two bricks carries the ball:
//     v0  both piers under the middle pins, half a metre out from the platforms    a brick on each plank
//     v1  the near pier under the back pin, 32 cm out from its platform, and the
//         far one under the front pin, 13 cm from the middle                       both bricks on the near plank
//     v2  the other way about                                                      both bricks on the far plank
// Both bricks can be shared out between the pads only these three ways, and each carries the ball in its own variant
// alone: one on each plank leaves a single brick on a plank pinned at the back (v1's near, v2's far), and both on one
// plank leave the other bare, which tips on its middle pin (v0) or its back pin. One brick, or none, never carries
// it. So the answers hold with bricks a fifth lighter, and a single brick a fifth heavier still never got the ball
// across a plank that needs two: about as far apart as one brick against two allows, the far plank needing a little
// more than the near because the ball comes onto it already rolling inwards. The answers are sharings out of
// the same two bricks, so none lies on the way to another, and a near miss puts a brick in its pad's other place,
// which changes nothing.
//
// But each answer is one brick's move from the other two, so a wrong try costs a reset. Under where the planks' tips
// meet stands a catch tray, and a ball that falls from a plank, whichever plank tips, drops into it and stays there
// until the reset. The lift still brings back a ball that runs off the near
// platform, sent before the near plank is laid: it lands on the trench floor short of the tray and rolls on under it.
// Bricks set in the tray do not let a ball out of it. (A plank laid across the tray is a plank not on the bridge, and
// every answer needs both planks and both bricks.)
//
// A player tells the variants apart by where the piers stand: both half a metre out, or one close by its platform
// and the other close by the middle. Or by trying, cheaply: a brick set in a bare plank's trough by its tip tips the
// plank onto its hoods unless its pier stands under the front pin, and lifted off again, the plank comes back to
// within 2 mm of where it was. So that brick tips both planks in v0, the near plank only in v1 and the far one only in
// v2. Sending the ball tells too: with a brick on each plank it crosses in v0, and tips the near plank in v1 and the
// far one in v2. But a wrong try costs a reset.
//
// A tipping plank comes to rest on hoods over its rails behind the pin, which drop the ball clear of the other
// plank's tip and press the pin into its saddle, and once the ball has gone it swings back to where it was. The pads
// are deep trays, so bricks ride a tipping plank and stay on it. The troughs are shallow Vs like the lane, and the
// far platform's run lies 6 mm under the far plank, so a ball that crosses slowly, over a plank that dipped under it,
// still runs on into the cup. The catch tray stands on two trestles outside the trench floor, between the piers'
// legs. Its rim is 3.6 cm under the lowest a tipped plank comes, and its underside is 4 cm over the top of a ball
// rolling along the trench floor.
//
// A ball that runs off the near platform rolls down the sloping trench floor, under the catch tray, and on under the
// near platform to the lift. Its fork waits under a comb; raised, it comes up through the comb and carries the ball,
// against a glass pane, up to a landing that runs it back to the gate. While the lift is up, a sprung stop rises out
// of the trench floor so a ball rolling down waits behind it instead of running in under the fork; the lift's foot
// holds the stop down again when the lift comes down.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.2; // the line the ball runs along
const EDGE = 0.95; // each platform's edge, either side of the trench's middle
const PL = 1.3; // plank length
const TH = 0.025; // plank floor thickness
const TIP = 0.01; // a seated plank's tip, out from the middle: the tips stand 2 cm apart
const PC = TIP + PL / 2; // a seated plank's centre, out from the middle
// The back of each notch, 8 mm behind a seated plank's back end, so the two never meet: pressed together by the ball,
// they held the plank's back end down by friction and it would not tip.
const NOTCH = PC + PL / 2 + 0.008;
// Each notch's width either side of the line: on the far side of its plank, and on its pad's side. A plank is 15 cm
// wide and its pad and the rib under its back end reach 20.5 cm out on one side; the notch leaves 3.5 to 4.5 cm
// more, so a plank that comes back from tipping a degree or two askew in its saddle still drops into its notch.
const NOTCH_IN = 0.11, NOTCH_OUT = 0.25;
// Each plank has three pins under it, these distances back from its tip; a pier stands under one of them.
const PIN_BACK = [0.12, 0.41, 0.62] as const;
const PIVOT = PC - (TIP + PIN_BACK[1]); // the middle pin, a plank's origin, from its centre
const PR = 0.012; // the pin's radius
const PIN_H = 0.038; // from the pin's centre up to the plank's underside
const PAD = -0.53; // the brick pad, from a plank's centre towards its back end
const R = 0.045; // the ball
const H = 0.65; // the platforms' tops
const NEAR = H - 0.003; // the near plank's floor, a step under its platform; the far one sits 5 mm lower
const FAR = NEAR - 0.005;
const RAIL = 0.065; // the lane's rails, either side of the line
const LANE = RAIL - 0.01; // half the lane's width between its rails
const deg = (d: number) => (d * Math.PI) / 180;
const BRICK: Vec3 = [0.12, 0.048, 0.04]; // an iron brick
const BRICK_KG = 1.65;
const PAD_LENGTH = BRICK[0] + 0.034; // a pad's length along its plank: 5 mm play at each end of a brick
const PAD_WALL_HEIGHT = BRICK[1] * 1.5; // the height of a pad's walls
const PAD_Z = [0.115, 0.165]; // a pad's two places for a brick, side by side, out from the plank's line

interface Variant {
  /** Which of its plank's pins each pier stands under, near and far (an index into PIN_BACK). */
  piers: [number, number];
  /** How many bricks each plank's pad needs, near and far, to hold the ball out at its tip: the answer. */
  bricks: [number, number];
}
const VARIANTS: Variant[] = [
  { piers: [1, 1], bricks: [1, 1] }, // both piers under the middle pins: a brick on each plank
  { piers: [2, 0], bricks: [2, 0] }, // the near pier far back, the far one near its tip: both on the near plank
  { piers: [0, 2], bricks: [0, 2] }, // the other way about: both on the far plank
];

// Along the near platform: the lift's shaft, the landing over it, the ramp with the gate, the flat, the notch.
const PLAT_X = -1.95; // the near platform's back edge
const SHAFT_X0 = PLAT_X - 0.285; // the shaft's end wall
const COMB_END = PLAT_X - 0.07; // past the comb, the trench floor resumes
const STOP_X = PLAT_X - 0.03; // the stop in the trench floor that the lift's foot holds down
const COMB_X = [0, 1, 2, 3].map((k) => SHAFT_X0 + 0.02 + 0.06 * k);
const TINE_X = [0, 1, 2].map((k) => SHAFT_X0 + 0.05 + 0.06 * k);
const RAMP_END = PLAT_X + 0.4;
const GATE_X = PLAT_X + 0.13;
const ZG = Z - 0.17; // the comb, the fork and the run along the back of the trench floor
const LAND = H + 0.05; // the landing, where it meets the glass pane

/** A box between two corners. */
const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string | number; clear?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

/** A lane rail from x0 to x1 on side s, its inner face splayed 1 cm outwards over the last 4 cm at either end. */
const rail = (x0: number, x1: number, y0: number, y1: number, s: number, splay0: boolean, splay1: boolean, at: Vec3): PartDef => {
  const inner = (splay: boolean) => LANE + (splay ? 0.01 : 0);
  const plan: [number, number][] = [
    [x0, RAIL + 0.01], [x1, RAIL + 0.01], [x0, inner(splay0)], [x0 + 0.04, LANE], [x1 - 0.04, LANE], [x1, inner(splay1)],
  ];
  return part.hull(plan.flatMap(([x, z]) => [y0, y1].map((y): Vec3 => [x, y, s * z])), { at });
};

/** A block from y0 up to a sloping top. */
const sloped = (x0: number, x1: number, z0: number, z1: number, y0: number, top: (x: number, z: number) => number): PartDef => part.hull([
  [x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1],
  [x0, top(x0, z0), z0], [x1, top(x1, z0), z0], [x0, top(x0, z1), z1], [x1, top(x1, z1), z1],
]);

// The trench floor falls 1.5 degrees towards the lift and 4 towards its back wall, which the ball runs along.
const TRAY_Z0 = ZG - 0.06, TRAY_Z1 = Z + 0.25;
const STEEP_X = STOP_X + 0.2; // from here to the comb it falls 10 degrees, so a ball let go at the stop rolls on
const baseTop = (x: number, z: number) => 0.2 + trig.tan(deg(1.5)) * (x - EDGE) + trig.tan(deg(4)) * (z - TRAY_Z0);
const trayTop = (x: number, z: number) => x >= STEEP_X ? baseTop(x, z) : baseTop(STEEP_X, z) + trig.tan(deg(10)) * (x - STEEP_X);
// The landing falls towards the lane and towards the player; the lane falls from the landing to the flat.
const landTop = (x: number, z: number) => LAND - 0.047 * (x - SHAFT_X0) - 0.052 * (z - (ZG + 0.06));
const rampTop = (x: number) => H + 0.028 - 0.028 * (x - PLAT_X) / (RAMP_END - PLAT_X);
// The comb's fingers, and the fork's tines under them, fall towards the glass pane.
const SLOPE_Z = 4;
const COMB_Y = trayTop(COMB_END, ZG - 0.015) - 0.007;
const combTop = (z: number) => COMB_Y - trig.tan(deg(SLOPE_Z)) * (z - (ZG - 0.015));
const TINE_DROP = 0.025;
// The fork rises until its tines stand 5 mm over the landing's edge.
const TRAVEL = LAND + 0.005 - (combTop(ZG + 0.055) - TINE_DROP);

export default defineRoom<Variant>({
  id: 'cantilever-bridge',
  number: 74,
  title: 'Trench and ball lift',
  group: 'Levers and weights',
  abilities: ['quantitative-reasoning'],
  goal: 'Roll the ball across the trench into the cup on the far platform.',
  notes: 'Each plank seats from a notch in its platform across a pier, pivoting on whichever of its three pins sits in the saddle on top. The steel ball outweighs a plank, and a brick; each plank has a pad at its back end that takes both bricks. A ball that falls from a plank drops into the tray under the tips and stays there; the lift brings one that runs off the near platform back up to the gate.',
  palette: 'sherbet',
  size: [6, 3, 5.6],
  spawn: { at: [-0.22, Z + 2.3], look: [-0.22, 0.42, Z + 0.1] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // Both planks laid, then the bricks: the first on the pad of the plank that needs one, the second on whichever
    // still needs one. Plank 1 goes in the near notch; the far plank lies turned round, so its pad is on the far side.
    // Each brick's plank (0 near, 1 far) and its place on that plank's pad (0 inner, 1 outer).
    const pads = [0, 1].flatMap((side) => Array.from({ length: v.bricks[side] }, (_, place): [number, number] => [side, place]));
    return [
      { take: 'plank 1' },
      { put: 'plank 1', at: [-(TIP + PIN_BACK[1]), NEAR - TH - PIN_H, Z] },
      { take: 'plank 2' },
      { put: 'plank 2', at: [TIP + PIN_BACK[1], FAR - TH - PIN_H, Z], rot: [0, 180, 0] },
      ...pads.flatMap(([side, place], index): SolutionStep[] => [
        { take: `brick ${index + 1}` },
        { put: `brick ${index + 1}`, on: `plank ${side + 1}`, offset: side === 0 ? [PAD - PIVOT, PAD_Z[place]] : [PIVOT - PAD, -PAD_Z[place]] },
      ]),
      { click: 'gate', times: 1 },
    ];
  },
  build(r, v) {
    const legs = (xs: number[], top: number): PartDef[] =>
      xs.flatMap((x) => [-1, 1].map((s) => slab(x - 0.03, x + 0.03, 0, top, Z + s * 0.31 - 0.03, Z + s * 0.31 + 0.03)));

    // --- The near platform: the ramp down from the landing, a flat run, and the notch at its edge. ---
    // The notch takes a plank with its pad, and is deep enough that a seated plank's floor lies a few millimetres
    // under the lane, so the ball steps down onto it. Past the strip the plank's rib rests on, its floor falls
    // towards the trench, so a ball never comes to rest in an empty notch. The strip runs on 12 mm past the rib, so
    // the rib, pushed along by the ball, never meets the edge where the floor falls away: pressed against it, the rib
    // held the plank's back end down by friction and the plank would not tip.
    const nearNotch = NEAR - TH - 0.006;
    const STRIP_LENGTH = 0.05;
    r.body({
      name: 'near platform', at: [0, 0, 0], fixed: true, friction: 0.5,
      parts: [
        // The lane is a shallow V, 2 mm deep, so the ball always comes to rest at the gate on the line.
        ...([[PLAT_X, RAMP_END], [RAMP_END, -NOTCH]] as const).flatMap(([x0, x1]) => {
          const top = (x: number) => (x0 === PLAT_X ? rampTop(x) : H);
          const v = (z: number) => 0.002 * Math.min(1, Math.abs(z - Z) / LANE);
          return [
            sloped(x0, x1, Z - 0.34, Z - LANE, H - 0.04, (x) => top(x) + 0.002),
            sloped(x0, x1, Z - LANE, Z, H - 0.04, (x, z) => top(x) + v(z)),
            sloped(x0, x1, Z, Z + LANE, H - 0.04, (x, z) => top(x) + v(z)),
            sloped(x0, x1, Z + LANE, Z + 0.35, H - 0.04, (x) => top(x) + 0.002),
          ];
        }),
        slab(-NOTCH, -EDGE, H - 0.04, H, Z - 0.34, Z - NOTCH_IN),
        slab(-NOTCH, -EDGE, H - 0.04, H, Z + NOTCH_OUT, Z + 0.35),
        slab(-NOTCH, -NOTCH + STRIP_LENGTH, H - 0.07, nearNotch, Z - NOTCH_IN, Z + NOTCH_OUT),
        sloped(-NOTCH + STRIP_LENGTH, -EDGE, Z - NOTCH_IN, Z + NOTCH_OUT, H - 0.07, (x) => nearNotch - 0.03 * (x + NOTCH - STRIP_LENGTH) / (NOTCH - STRIP_LENGTH - EDGE)),
        // Low rails along the lane, 3 cm proud of it, so the ball shows over them.
        ...[-1, 1].flatMap((s) => [
          sloped(PLAT_X, RAMP_END, Z + s * RAIL - 0.01, Z + s * RAIL + 0.01, H - 0.01, (x) => rampTop(x) + 0.03),
          slab(RAMP_END, -NOTCH, H - 0.01, H + 0.03, Z + s * RAIL - 0.01, Z + s * RAIL + 0.01),
        ]),
        ...legs([PLAT_X + 0.05, -EDGE - 0.05], H - 0.04),
      ],
    });

    // --- The far platform: its notch, a short run and the cup, a pit the ball cannot climb out of. ---
    const farNotch = FAR - TH - 0.006;
    const farTop = FAR - 0.006; // the run, 6 mm under the far plank, so a ball creeping off the plank still steps down onto it
    const CUP0 = NOTCH + 0.14, CUP1 = CUP0 + 0.18, PIT = farTop - 0.028, BACK = CUP1 + 0.09, UNDER = farTop - 0.065;
    r.body({
      name: 'far platform', at: [0, 0, 0], fixed: true, friction: 0.5,
      parts: [
        slab(EDGE, NOTCH, UNDER, farNotch, Z - NOTCH_OUT, Z + NOTCH_IN),
        slab(EDGE, NOTCH, UNDER, farTop, Z - 0.34, Z - NOTCH_OUT),
        slab(EDGE, NOTCH, UNDER, farTop, Z + NOTCH_IN, Z + 0.35),
        slab(NOTCH, CUP0, UNDER, farTop, Z - 0.34, Z + 0.35),
        slab(CUP0, CUP1, UNDER - 0.02, PIT, Z - 0.1, Z + 0.1),
        slab(CUP0, CUP1, UNDER, farTop, Z - 0.34, Z - 0.1),
        slab(CUP0, CUP1, UNDER, farTop, Z + 0.1, Z + 0.35),
        slab(CUP1, BACK, UNDER, farTop, Z - 0.34, Z + 0.35),
        // Rails along the run to the cup, splayed where they start so a ball a little off the line runs in.
        ...[-1, 1].map((s) => rail(NOTCH, CUP0, farTop, farTop + 0.035, s, true, false, [0, 0, Z])),
        ...legs([EDGE + 0.08, BACK - 0.05], UNDER),
      ],
    });
    // A rim round the far end and back of the cup, open towards the player so its floor shows.
    r.body({
      name: 'cup rim', at: [0, 0, 0], fixed: true, color: 2,
      parts: [
        slab(CUP1, CUP1 + 0.025, farTop, farTop + 0.04, Z - 0.125, Z + 0.1),
        slab(CUP0 + 0.02, CUP1, farTop, farTop + 0.04, Z - 0.125, Z - 0.1),
      ],
    });

    // --- The piers: a cap on two legs straddling the trench floor, and on top a saddle: a slot the plank's pin
    // drops into, between two cheeks that keep the plank square. The slot's walls rise just past the pin's
    // centre, so the pin turns freely in it but cannot slide out. Behind the pin each cheek carries a hood over the
    // plank's rail, which catches a tipping plank and presses its pin into the saddle, so a tipped plank swings back
    // to where it was: unstopped, its tip would meet the trench floor or its web the slot's wall, and either would
    // lever the pin out. The ball runs between the hoods. Under a middle pin the hoods catch the plank at 20 degrees,
    // its tip by then low enough that the ball always drops clear of the other plank's tip; under the back pin (and the
    // front pin) at 15, which is as low, and gentle enough that a single brick stays in its pad. Each variant stands
    // the piers under its pins. ---
    const HOOD_SPAN = [0.005, 0.04]; // the hoods, from the pin towards the plank's back end
    const STOP_DEGREES = [15, 20, 15]; // where the hoods catch a plank on each pin
    /** A pier under a plank's pin `pinIndex`: at `x`, the pin's centre at `pin`, the plank's tip towards `tipSide` (+1 or -1). */
    const pier = ({ x, pinIndex, pin, name, tipSide }: { x: number; pinIndex: number; pin: number; name: string; tipSide: number }) => {
      const bottom = pin - PR;
      const [hoodStart, hoodEnd] = HOOD_SPAN.map((d) => x - tipSide * d);
      // The hoods' undersides, over the pin: where the rail's top, turned about the pin, meets their far edge.
      const stop = deg(STOP_DEGREES[pinIndex]);
      const hoodHeight = (PIN_H + TH + 0.035) / trig.cos(stop) + HOOD_SPAN[1] * trig.tan(stop);
      r.body({
        name, at: [0, 0, 0], fixed: true,
        parts: [
          slab(x - 0.045, x + 0.045, bottom - 0.04, bottom, Z - 0.35, Z + 0.35),
          ...[-1, 1].map((s) => slab(Math.min(x + s * (PR + 0.0015), x + s * 0.025), Math.max(x + s * (PR + 0.0015), x + s * 0.025), bottom, pin + 0.005, Z - 0.08, Z + 0.08)),
          ...[-1, 1].map((s) => slab(x - 0.04, x + 0.04, bottom, pin + hoodHeight + 0.015, Z + s * 0.0835 - 0.0075, Z + s * 0.0835 + 0.0075)),
          ...[-1, 1].map((s) => slab(Math.min(hoodStart, hoodEnd), Math.max(hoodStart, hoodEnd), pin + hoodHeight, pin + hoodHeight + 0.015, Z + s * 0.074 - 0.017, Z + s * 0.074 + 0.017)),
          ...[-1, 1].map((s) => slab(x - 0.03, x + 0.03, 0, bottom - 0.04, Z + s * 0.31 - 0.03, Z + s * 0.31 + 0.03)),
        ],
      });
    };
    pier({ x: -(TIP + PIN_BACK[v.piers[0]]), pinIndex: v.piers[0], pin: NEAR - TH - PIN_H, name: 'near pier', tipSide: 1 });
    pier({ x: TIP + PIN_BACK[v.piers[1]], pinIndex: v.piers[1], pin: FAR - TH - PIN_H, name: 'far pier', tipSide: -1 });

    // --- The trench floor, walled, running on under the near platform to the shaft. A slot across it near the
    // shaft takes the stop. ---
    const shaftEndWallTop = trayTop(COMB_END, TRAY_Z1) + 0.06; // the wall at the shaft end, which the pane's end post stands on
    r.body({
      name: 'trench floor', at: [0, 0, 0], fixed: true, friction: 0.5, color: '#dcb3a6',
      parts: [
        ...([[STEEP_X, EDGE], [STOP_X + 0.005, STEEP_X], [COMB_END, STOP_X - 0.005]] as const).flatMap(([x0, x1]) => [
          sloped(x0, x1, TRAY_Z0, TRAY_Z1, 0, trayTop),
          // A wall along the back, which the ball runs along.
          sloped(x0, x1 === EDGE ? EDGE + 0.02 : x1, TRAY_Z0 - 0.02, TRAY_Z0, 0, (x) => trayTop(x, TRAY_Z0) + 0.12),
        ]),
        // A lip along the front, and a wall at each end.
        sloped(STEEP_X, EDGE + 0.02, TRAY_Z1, TRAY_Z1 + 0.02, 0, (x) => trayTop(x, TRAY_Z1) + 0.06),
        sloped(COMB_END - 0.015, STEEP_X, TRAY_Z1, TRAY_Z1 + 0.02, 0, (x) => trayTop(x, TRAY_Z1) + 0.06),
        slab(EDGE, EDGE + 0.02, 0, trayTop(EDGE, TRAY_Z1) + 0.06, TRAY_Z0, TRAY_Z1),
        slab(COMB_END - 0.015, COMB_END, 0, shaftEndWallTop, ZG + 0.06, TRAY_Z1),
      ],
    });

    // --- The catch tray: a deep tray under where the planks' tips meet, on two trestles that stand outside the trench
    // floor. A ball that falls from a plank, tipped or not, drops into it and stays there until the reset. A ball
    // that runs off the near platform with no plank laid lands on the trench floor short of it, rolls on under it and
    // comes back down to the lift. ---
    const CATCH_FLOOR = 0.33; // the tray floor's top: the ball rolling along the trench floor passes 4 cm or more under it
    const CATCH_WALL_HEIGHT = 0.06; // more than the ball's radius; the rim stands 3.6 cm under the lowest a tipped plank comes
    const CATCH_HALF_LENGTH = 0.36, CATCH_HALF_WIDTH = 0.1, CATCH_WALL = 0.012;
    const TRESTLE_X = 0.27, TRESTLE_Z = 0.3; // between the piers' legs at 13 and 42 cm out, outside the trench floor
    const catchRim = CATCH_FLOOR + CATCH_WALL_HEIGHT;
    /** A span from a face outwards by a thickness (negative for outwards the other way), lowest first. */
    const outward = ({ face, thickness }: { face: number; thickness: number }): [number, number] =>
      [Math.min(face, face + thickness), Math.max(face, face + thickness)];
    r.body({
      name: 'catch tray', at: [0, 0, 0], fixed: true, friction: 0.5, color: '#dcb3a6',
      parts: [
        slab(-CATCH_HALF_LENGTH, CATCH_HALF_LENGTH, CATCH_FLOOR - 0.01, CATCH_FLOOR, Z - CATCH_HALF_WIDTH, Z + CATCH_HALF_WIDTH),
        ...[-1, 1].flatMap((sign) => [
          // A long wall, behind or in front of the line, and an end wall.
          slab(-CATCH_HALF_LENGTH - CATCH_WALL, CATCH_HALF_LENGTH + CATCH_WALL, CATCH_FLOOR - 0.01, catchRim,
            ...outward({ face: Z + sign * CATCH_HALF_WIDTH, thickness: sign * CATCH_WALL })),
          slab(...outward({ face: sign * CATCH_HALF_LENGTH, thickness: sign * CATCH_WALL }), CATCH_FLOOR - 0.01, catchRim,
            Z - CATCH_HALF_WIDTH, Z + CATCH_HALF_WIDTH),
        ]),
        // Two trestles, one either side of the middle: each two legs from the room's floor, outside the trench floor,
        // and from each leg a bar in to the tray's long wall.
        ...[-1, 1].flatMap((xSign) => [-1, 1].flatMap((zSign) => {
          const legX = xSign * TRESTLE_X, legZ = Z + zSign * TRESTLE_Z;
          return [
            slab(legX - 0.015, legX + 0.015, 0, CATCH_FLOOR, legZ - 0.015, legZ + 0.015),
            slab(legX - 0.015, legX + 0.015, CATCH_FLOOR - 0.01, CATCH_FLOOR + 0.01,
              ...outward({ face: Z + zSign * CATCH_HALF_WIDTH, thickness: zSign * (TRESTLE_Z - CATCH_HALF_WIDTH) })),
          ];
        })),
      ],
    });

    // --- The shaft: an end wall, and a glass pane on the trench side with the comb's fingers along its foot.
    // The landing sits on the pane, with a rail on the player's side that turns the ball into the lane. ---
    const bar = (x: number, nearEnd: number, drop: number): PartDef => {
      const len = 0.12, mid = nearEnd - len / 2;
      return part.box([0.02, 0.02, len], { at: [x, combTop(mid) - drop - 0.01, mid], rot: [SLOPE_Z, 0, 0] });
    };
    r.body({
      name: 'shaft', at: [0, 0, 0], fixed: true, friction: 0.4,
      parts: [
        slab(SHAFT_X0 - 0.03, SHAFT_X0, 0, LAND + 0.2, ZG - 0.1, Z + 0.07),
        slab(SHAFT_X0, COMB_END - 0.015, 0, COMB_Y + 0.01, ZG + 0.06, ZG + 0.08),
        slab(SHAFT_X0, COMB_END - 0.015, COMB_Y + 0.01, LAND - 0.03, ZG + 0.06, ZG + 0.08, { clear: true }),
        slab(COMB_END - 0.015, COMB_END, shaftEndWallTop, LAND - 0.03, ZG + 0.06, ZG + 0.08),
        ...COMB_X.map((x) => bar(x, ZG + 0.06, 0)),
        sloped(SHAFT_X0, PLAT_X, ZG + 0.06, Z + 0.05, LAND - 0.03, landTop),
        slab(SHAFT_X0, PLAT_X, LAND - 0.05, landTop(SHAFT_X0, Z + 0.05) + 0.04, Z + 0.05, Z + 0.07),
      ],
    });
    // The lift: a tall carriage behind the comb, its fork's tines passing up between the fingers, and a foot
    // that reaches round behind the trench floor's back wall and holds the stop down while the lift is down.
    const plateBottom = combTop(ZG - 0.065) - TINE_DROP - 0.03, plateTop = LAND + 0.15;
    const stopTop = (x: number, z: number) => trayTop(x, z) - 0.004;
    const footY = stopTop(STOP_X + 0.003, ZG - 0.085);
    const lift = r.body({
      name: 'lift', at: [0, 0, 0], mass: 3, role: 'worked', friction: 0.3,
      parts: [
        slab(SHAFT_X0 + 0.005, COMB_END - 0.005, plateBottom, plateTop, ZG - 0.085, ZG - 0.065),
        ...TINE_X.map((x) => bar(x, ZG + 0.055, TINE_DROP)),
        slab(COMB_END - 0.03, STOP_X + 0.02, footY, footY + 0.02, ZG - 0.115, ZG - 0.085),
      ],
    });
    const liftTop: Vec3 = [(SHAFT_X0 + COMB_END) / 2, plateTop, ZG - 0.075];
    r.slide(r.room, lift, {
      // Stiff, so the fork stands within a few millimetres of its top stop with the ball on it, and damped so it
      // slows gently at the top instead of flinging the ball off.
      at: liftTop, axis: [0, 1, 0], stops: [0, TRAVEL + 0.004],
      stiffness: 20000, damping: 8000, maxForce: 100,
      handle: { name: 'lift', at: liftTop, normal: [0, 1, 0] },
    });
    // The stop: a plate across the trench floor in its slot, on a spring. Held flush while the lift is down; with
    // the lift up it springs up 6 cm, so a ball rolling down waits behind it instead of running in under the fork.
    const stopBottom = stopTop(STOP_X, TRAY_Z0) - 0.075;
    const stopPlate = (z0: number, z1: number): Vec3[] => [z0, z1].flatMap((z) => [-1, 1].flatMap((sx): Vec3[] => [
      [STOP_X + sx * 0.003, stopBottom, z], [STOP_X + sx * 0.003, stopTop(STOP_X + sx * 0.003, z), z],
    ]));
    const stop = r.body({
      name: 'stop', at: [0, 0, 0], mass: 0.2, role: 'cargo', friction: 0.3,
      parts: [
        part.hull(stopPlate(ZG - 0.115, TRAY_Z1 - 0.005)),
        // A fin that fills the back wall's slot, so a ball running along the wall never drops into it.
        part.box([0.006, trayTop(STOP_X, TRAY_Z0) + 0.12 - stopBottom, 0.019], { at: [STOP_X, (trayTop(STOP_X, TRAY_Z0) + 0.12 + stopBottom) / 2, TRAY_Z0 - 0.0105] }),
      ],
    });
    r.slide(r.room, stop, { at: [STOP_X, stopBottom, Z], axis: [0, 1, 0], limits: [0, 0.06], friction: 1 });
    r.spring(r.room, stop, { anchorA: [STOP_X, 0, ZG - 0.1], anchorB: [STOP_X, stopBottom, ZG - 0.1], rest: 0.12, stiffness: 300, damping: 15 });

    // --- The gate: a flap hung across the lane near the top of the ramp, swinging up and away. ---
    const axle = rampTop(GATE_X) + 0.13;
    r.body({
      name: 'gate post', at: [0, 0, 0], fixed: true,
      parts: [slab(GATE_X - 0.015, GATE_X + 0.015, rampTop(GATE_X), axle + 0.02, Z - 0.1 - 0.012, Z - 0.1 + 0.012)],
    });
    const gate = r.body({
      name: 'gate', at: [GATE_X, axle, Z], mass: 1.2, role: 'worked',
      parts: [part.box([0.012, 0.11, 0.1], { at: [0, -0.055, 0] }), part.cylinder(0.01, 0.1, { at: [0, 0, -0.04], rot: [90, 0, 0], visualOnly: true })],
    });
    // A light flap needs a firm motor with little damping to hold its stops.
    r.hinge(r.room, gate, {
      at: [GATE_X, axle, Z], axis: [0, 0, 1], stops: [0, 1.5], stiffness: 3000, damping: 60, maxForce: 4,
      handle: { name: 'gate', at: [0, 0.01, -0.06], normal: [0, 1, 0] },
    });

    // --- The ball, waiting at the gate. ---
    const bx = GATE_X - 0.006 - R - 0.002;
    const ball = r.ball({ name: 'ball', at: [bx, rampTop(bx) + R + 0.001, Z], radius: R, mass: 3, color: '#5f7c99', linearDamping: 0.02 });

    // --- The planks: troughs with rails, a pad at the back end, a rib under it, and three pins on webs underneath,
    // the one over the pier resting in its saddle. A plank's origin is its middle pin, which a notch's seat sets where
    // a pier under that pin would stand. Light, so the ball out past the pier tips a bare plank at once. ---
    const C = -PIVOT, F = PIN_H + TH / 2; // the floor's centre, from the pin
    const plank = (name: string, at: Vec3) => r.body({
      name, at, mass: 1.3, carry: true, friction: 0.6, color: '#e2b26a', angularDamping: 0.5,
      parts: [
        part.box([PL, TH, 0.15], { at: [C, F, 0] }),
        // The trough is a shallow V, 2 mm deep like the lane, so the ball runs down the middle clear of the rails,
        // and one that crosses slowly, over a plank that dipped under it, is not stopped rubbing along a rail.
        ...[-1, 1].map((s) => part.hull([C - PL / 2, C + PL / 2].flatMap((x): Vec3[] => [
          [x, F + TH / 2, 0], [x, F + TH / 2, s * (LANE + 0.01)], [x, F + TH / 2 + 0.002, s * LANE], [x, F + TH / 2 + 0.002, s * (LANE + 0.01)],
        ]))),
        // The rails stop short of the tip, so a tipping plank never catches its neighbour, and splay at both
        // ends, so a ball a little off the line runs in instead of striking an end.
        ...[-1, 1].map((s) => rail(C - PL / 2, C + PL / 2 - 0.02, F + TH / 2, F + TH / 2 + 0.035, s, true, true, [0, 0, 0])),
        // The pad: a tray that takes two bricks side by side, 5 mm clear of them all round, so a brick can neither tip
        // over nor wedge, its walls half as tall again as a brick, so a brick stays in it when the plank tips onto its
        // pier's hoods and when it falls back.
        part.box([PAD_LENGTH, TH, 0.13], { at: [C + PAD, F, 0.14] }),
        ...[PAD_Z[0] - BRICK[2] / 2 - 0.009, PAD_Z[1] + BRICK[2] / 2 + 0.009].map((z) =>
          part.box([PAD_LENGTH, PAD_WALL_HEIGHT, 0.008], { at: [C + PAD, F + TH / 2 + PAD_WALL_HEIGHT / 2, z] })),
        ...[-1, 1].map((s) => part.box([0.012, PAD_WALL_HEIGHT, 0.13], { at: [C + PAD + s * (PAD_LENGTH / 2 - 0.006), F + TH / 2 + PAD_WALL_HEIGHT / 2, 0.14] })),
        // A rib under the back end, as wide as the plank and its pad, that rests in the notch.
        part.box([0.03, 0.006, 0.28], { at: [C - PL / 2 + 0.015, F - TH / 2 - 0.003, 0.065] }),
        // The three pins, each on a web.
        ...PIN_BACK.flatMap((back) => {
          const pinX = PIN_BACK[1] - back; // from the middle pin, towards the tip
          return [part.box([0.008, PIN_H, 0.15], { at: [pinX, PIN_H / 2, 0] }), part.cylinder(PR, 0.15, { at: [pinX, 0, 0], rot: [90, 0, 0] })];
        }),
      ],
    });
    // A low rack on the floor in front of the trench, with a batten under each plank's back end so it lies level.
    const RACK = 0.1;
    const plankZ = [-0.62, -0.3];
    r.body({
      name: 'rack', at: [0, 0, 0], fixed: true,
      parts: [
        slab(-1.6, -0.1, 0, RACK, -0.74, -0.12),
        slab(-1.55, -1.45, RACK, RACK + PR + PIN_H - 0.006, -0.74, -0.12),
      ],
    });
    const p1 = plank('plank 1', [-0.85 + PIVOT, RACK + PR + 0.001, plankZ[0]]);
    const p2 = plank('plank 2', [-0.85 + PIVOT, RACK + PR + 0.001, plankZ[1]]);
    const notch = { radius: 0.7, accepts: [p1, p2] };
    r.seat({ name: 'near notch', at: [-(TIP + PIN_BACK[1]), NEAR - TH - PIN_H, Z], ...notch });
    r.seat({ name: 'far notch', at: [TIP + PIN_BACK[1], FAR - TH - PIN_H, Z], rot: [0, 180, 0], ...notch });

    // --- The bricks, cast iron, on a low shelf: lighter than the ball, so a plank pinned at the back needs both. ---
    const SHELF = 0.35;
    r.body({
      name: 'shelf', at: [0, 0, 0], fixed: true,
      parts: [slab(0.5, 1.1, SHELF - 0.04, SHELF, -0.66, -0.3), ...[0.55, 1.05].flatMap((x) => [-0.61, -0.35].map((z) => slab(x - 0.025, x + 0.025, 0, SHELF - 0.04, z - 0.025, z + 0.025)))],
    });
    const brick = (name: string, x: number) => r.body({
      name, at: [x, SHELF + BRICK[1] / 2 + 0.001, -0.48], mass: BRICK_KG, carry: true, ccd: true, friction: 0.8, color: '#6d6670', linearDamping: 0.5, angularDamping: 2,
      parts: [
        part.box(BRICK),
        part.box([0.06, 0.01, 0.01], { at: [0, BRICK[1] / 2 + 0.016, 0], visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.01, 0.022, 0.01], { at: [s * 0.03, BRICK[1] / 2 + 0.009, 0], visualOnly: true })),
      ],
    });
    const b1 = brick('brick 1', 0.66);
    const b2 = brick('brick 2', 0.94);
    // Each pad takes two bricks side by side.
    for (const [plankBody, plankNumber] of [[p1, 1], [p2, 2]] as const) {
      const plankAt = r.find(plankBody).at;
      PAD_Z.forEach((padZ, place) => r.seat({
        name: `pad ${plankNumber} ${place ? 'outer' : 'inner'}`, body: plankBody, radius: 0.15, accepts: [b1, b2],
        at: [plankAt[0] + C + PAD, plankAt[1] + F + TH / 2 + BRICK[1] / 2 + 0.001, plankAt[2] + padZ],
      }));
    }

    const cup = r.zone({ name: 'cup', at: [(CUP0 + CUP1) / 2, PIT + 0.03, Z], size: [CUP1 - CUP0, 0.06, 0.2] });
    r.goal(cup.holds(ball));
  },
});
