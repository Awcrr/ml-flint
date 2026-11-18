//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cam sequencer: a ball waits at the top of a sloping channel, held by the first of three gates. Bring it
// down, gate by gate, to the cup at the bottom.
//
// One crank turns a camshaft that runs alongside the channel. It carries three cams, one under each gate's
// follower: a rod that rests on its cam and rises while the cam's lobe passes under it, lifting its gate.
// Each follower also carries, on a rail, the lid of a pit, so the lid closes the pit while its gate is down.
// The second gate's pit lies just below the first gate, the third's just below the second, and the first's,
// on a long rail down the far side of the channel, just below the third. So the ball, let through a gate,
// crosses at once the pit of the gate it goes on to (let through the third, the first gate's): if that gate
// is up the pit is open and the ball drops into the tray beneath; if not, the ball rolls on, to wait at the
// next gate or into the cup.
//
// The crank has twelve stops a turn. Each lobe is broad, more than half its cam, so a follower stands up for
// seven stops and down for five, and the three lobes stand side by side, a stop or two apart, so a gate is
// still up when its neighbour rises. A gate rises when its lobe's edge comes under its follower, whichever
// way the crank turns: one way the gates rise in one order, the other way in the other. The ball gets through
// a gate only while the gate whose pit lies below it is down, so each gate must be opened turning the crank
// the way in which that other gate's lobe comes round after its own; turned the other way, that lobe is under
// its follower already when the gate rises, and the ball drops. The player reads, gate by gate, which way
// that is, cranks that way until the gate lets the ball through, and turns back wherever the next gate wants
// the other way. Cranked straight on either way, the ball lands in a pit.
//
// Variants: which cam leads changes, and so which way each gate opens; the machine does not. In all three the
// lobes stand side by side, a stop apart, on the same shaft with the same counterweight (turned with them), and
// the pits, lids and rails are the same; only which follower each lobe lies under, and how far round the three
// stand at the start, differ. Forward is a left click, the cams' tops moving towards the player. Each variant
// below gives the gates in the order their lobes come round going forward, which gates stand up at the start,
// which way each gate opens and the clicks that open the door (stops counted from the start).
//   v0  1, 2, 3; the second and third gates up. The first and second gates open forward, the third back (the
//       first gate's lobe leads its own): forward 6 (the first gate rises at 5, the second at 6), back 5.
//   v1  3, 1, 2; no gate up. The first opens forward, the second back, the third forward: forward 4, back 5
//       (the second rises at -1), forward 4.
//   v2  2, 1, 3; the second gate up. The first opens back, the second forward, the third back: back 5, forward
//       5 (the second rises at 0), back 4.
// Turning back late drops the ball: in v0 a stop too far forward (7), in v1 a stop too far forward (5) or two
// too far back (-3), in v2 a stop too far back (-6) or two too far forward (2). No variant's answer opens
// another: played on another, each loses the ball in its first run of the crank, but for v1's on v0, which
// stops a stop short of the first gate and loses it in the run back. v0's and v1's first click forward on v2,
// v2's first click back on v0, v1's run back on v0 and v2's on v1 each raise the first gate with the second
// up; v0's run forward on v1 lets the ball through the first gate and raises the second with the third up.
// Which way the first gate opens
// tells v2 from the others, and whether the second then opens the same way tells v0 from v1, so no one way of
// cranking opens two of them. A player tells them apart by looking: which coloured lobe leads round the shaft,
// how far each stands from its follower, and which gates stand up at the start; or by trying, a stop at a
// time, watching which gate rises next and which lid it lifts, and resetting.
//
// With the first gate's pit above the first gate, where the ball would never go, and the last stretch unguarded, the
// lobes could ask for a turn back in only two ways, the first gate opening one way and the second the other, mirror
// images; with the first gate's lid below the third gate, the third gate has a pit to mind too, and there are six.
//
// Physics. The camshaft is heavy (25 kg) and turns stiffly (angular damping 60), so however fast the crank is
// clicked it turns no faster than about 85 degrees a second, while a single click settles in 1.3 s. A lobe
// turned the wrong way holds the next pit open for at least five stops, 150 degrees, nearly two seconds, and a
// ball let through drops into the pit 0.7 s after its gate is half up, so no burst of clicks carries a lid shut
// before the ball gets there. (Light, the shaft would run 310 degrees a second, and two quick Shift clicks would carry
// the ball past an open pit.) Each pit begins 14 mm below its gate and its lid stops 12 mm short of the gate:
// nearer, a lid would rub the gate beside it and drag it up. A follower whose lobe is under it at the start is
// built standing on it. Acting before the ball has crossed a pit costs too: clicked at an even pace faster than
// a click every 1.2 s (v0) or 1 s (v1, v2), even the right answer raises a gate while the ball is still over its
// pit, and drops it.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

// The channel runs from its top end, by the player, away along -x, falling gently. Distances down it are s.
const SLOPE = 3; // degrees
const A = (SLOPE * Math.PI) / 180;
const XT = 1.25; // the top end
const LEN = 2.75; // to where the floor ends, over the cup
const X = (s: number) => XT - s;
const Y0 = 0.82; // floor top at the top end
const floorY = (x: number) => Y0 - (XT - x) * trig.tan(A);
const ZC = -0.95; // the channel's centre line
const W = 0.12; // inside width
const WALL_H = 0.035; // low, so the ball and the lids show over the walls
const BALL = 0.035;

const GATES = [0.45, 1.2, 1.95].map(X); // top to bottom
// Each gate's pit lies just below the gate before it, and the first gate's just below the third, so the ball let
// through a gate crosses the next one's pit at once, and only how the gates stand at that moment matters.
const PIT = 0.12; // a pit's length
const pitAt = (g: number) => GATES[(g + 2) % 3] - 0.014 - PIT / 2;
const PITS = [0, 1, 2].map(pitAt).sort((a, b) => b - a); // top to bottom
const ARM = 0.085; // a follower's arm and rail, above the floor
const COLOURS = [5, 2, 4]; // each follower and its cam's lobe share a colour

// The camshaft, in front of the channel and below it, with a bearing at either end and the crank at the top.
const ZS = -0.5;
const YS = 0.36;
const TOP = XT; // the crank's end
const FOOT = GATES[2] - 0.3;
const R0 = 0.065; // base circle
const R1 = 0.155; // lobe
const CAM = 0.025; // a cam's thickness
const TIP = 0.006; // a follower's pointed tip, which meets a lobe only where the lobe is under it
const NECK = 0.11; // the thin rod above the tip, longer than the lift
const TURN = 12; // stops in a turn of the crank
const STEP = (2 * Math.PI) / TURN;
const UP = 7; // stops a follower stands up for
// Each lobe is a broad arc with steep flanks, so a follower is fully up for seven stops of the crank and
// fully down, on the base circle, for the other five.
const ARC = (97 * Math.PI) / 180; // half the arc
const FLANK = (18 * Math.PI) / 180;
// A variant: the stop, counted from the start, at which each gate rises when the crank is turned forward (a
// lobe's centre comes under its follower three stops later), and the answer, as clicks of the crank.
interface Variant { rise: [number, number, number]; legs: number[] }
const VARIANTS: Variant[] = [
  { rise: [5, 6, 7], legs: [6, -5] },
  { rise: [4, 5, 3], legs: [4, -5, 4] },
  { rise: [1, 0, 2], legs: [-5, 5, -4] },
];

/** A lobe's outline in the cam's plane, pointing along angle 0: the arc, its flanks, and the shaft centre. */
const LOBE: [number, number][] = (() => {
  const at = (r: number, a: number): [number, number] => [r * trig.cos(a), r * trig.sin(a)];
  const out: [number, number][] = [[0, 0], at(R0, -ARC - FLANK)];
  for (let i = 0; i <= 20; i++) out.push(at(R1, -ARC + (i * ARC) / 10));
  out.push(at(R0, ARC + FLANK));
  return out;
})();
/** The outline's first moment of area (area times centroid distance), for the counterweight. */
const LOBE_MOMENT = LOBE.reduce((s, [x0, y0], i) => {
  const [x1, y1] = LOBE[(i + 1) % LOBE.length];
  return s + ((x0 + x1) * (x0 * y1 - x1 * y0)) / 6;
}, 0);

/** The centre of a box of thickness t lying on the sloping floor at x. */
const onFloor = (x: number, t: number, z = ZC): Vec3 => [x + (t / 2) * trig.sin(A), floorY(x) - (t / 2) * trig.cos(A), z];
const tilt: Vec3 = [0, 0, SLOPE];

/** A slab at x along the shaft with the given outline (y, z) turned to angle a (radians, from straight up). */
const slab = (x: number, outline: [number, number][], a: number, thick: number) =>
  part.hull(outline.flatMap(([u, v]) => {
    const y = u * trig.cos(a) - v * trig.sin(a), z = u * trig.sin(a) + v * trig.cos(a);
    return [[-thick / 2, y, z], [thick / 2, y, z]] as Vec3[];
  }), { at: [x, 0, 0] });

export default defineRoom<Variant>({
  id: 'cam-sequencer',
  number: 19,
  title: 'Cam sequencer',
  group: 'Cams and linkages',
  abilities: ['planning'],
  goal: 'Bring the ball down the channel, through all three gates, to rest in the cup at the bottom.',
  notes: 'The crank turns the camshaft. Each cam lifts the follower of its colour resting on it, and the follower lifts its gate and, on a rail, the lid of a pit: the pit just below the gate above its own, or for the first gate, just below the third.',
  palette: 'harbour',
  size: [7, 3, 6],
  spawn: { at: [1.6, 1.0], look: [-0.4, 0.45, -0.8] },
  variants: VARIANTS,
  solution: (v) => v.legs.map((times) => ({ click: 'crank', times })),
  build(r, { rise }) {
    // The frame: the channel's floor (broken by the three pits), its walls and end, the camshaft's bearings
    // and the followers' guides, all one fixed body, so the moving parts it carries never rub on it.
    const parts = [];
    const breaks = [XT, ...PITS.flatMap((x) => [x + PIT / 2, x - PIT / 2]), X(LEN)];
    for (let i = 0; i < breaks.length; i += 2) {
      const [a, b] = [breaks[i], breaks[i + 1]];
      parts.push(part.box([a - b, 0.03, W + 0.04], { at: onFloor((a + b) / 2, 0.03), rot: tilt }));
    }
    for (const side of [-1, 1]) {
      const c = onFloor(X(LEN / 2), -WALL_H, ZC + side * (W / 2 + 0.01));
      parts.push(part.box([LEN, WALL_H + 0.03, 0.02], { at: [c[0], c[1] - 0.015, c[2]], rot: tilt }));
    }
    parts.push(part.box([0.02, WALL_H + 0.03, W + 0.04], { at: [XT + 0.01, floorY(XT) + WALL_H / 2 - 0.015, ZC] }));
    for (const x of [X(0.1), X(LEN - 0.1)]) {
      const h = floorY(x) - 0.03;
      parts.push(part.box([0.05, h, 0.05], { at: [x, h / 2, ZC - W / 2 - 0.08] }));
      parts.push(part.box([0.05, 0.03, W + 0.2], { at: [x, h - 0.015, ZC - 0.03] }));
    }
    // Bearings on stands, and a beam above them with a guide for each follower's rod.
    const yGuide = YS + 0.3;
    for (const x of [TOP, FOOT]) {
      parts.push(part.box([0.05, 0.1, 0.1], { at: [x, YS, ZS] }));
      parts.push(part.box([0.05, YS - 0.05, 0.06], { at: [x, (YS - 0.05) / 2, ZS] }));
      parts.push(part.box([0.04, yGuide - YS - 0.05, 0.04], { at: [x, (yGuide + YS + 0.05) / 2, ZS - 0.05] }));
    }
    parts.push(part.box([TOP - FOOT + 0.04, 0.04, 0.03], { at: [(TOP + FOOT) / 2, yGuide, ZS - 0.05] }));
    for (const x of GATES) parts.push(part.box([0.06, 0.04, 0.07], { at: [x, yGuide, ZS - 0.005] }));
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts });

    // The tray under the pits, where a ball that drops through stays. It leans towards the room, so a lost
    // ball rolls out to its front lip and shows.
    const tx0 = PITS[2] - PIT / 2 - 0.06, tx1 = PITS[0] + PIT / 2 + 0.06, tl = tx1 - tx0, tw = W + 0.14;
    r.body({
      name: 'tray', at: [(tx0 + tx1) / 2, floorY(GATES[2]) - 0.19, ZC + 0.04], rot: [6, 0, 0], fixed: true, color: '#9aabb5',
      parts: [
        part.box([tl, 0.02, tw]),
        part.box([tl, 0.05, 0.015], { at: [0, 0.035, tw / 2] }),
        part.box([tl, 0.07, 0.015], { at: [0, 0.045, -tw / 2] }),
        part.box([0.015, 0.07, tw], { at: [tl / 2, 0.045, 0] }),
        part.box([0.015, 0.07, tw], { at: [-tl / 2, 0.045, 0] }),
      ],
    });

    // The cup at the foot of the channel.
    const cupX = X(LEN + 0.1), cupY = floorY(X(LEN)) - 0.09;
    const staves = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return part.box([0.05, 0.09, 0.02], { at: [trig.cos(a) * 0.1, 0.045, trig.sin(a) * 0.1], rot: [0, (-a * 180) / Math.PI + 90, 0] });
    });
    r.body({ name: 'cup', at: [cupX, cupY, ZC], fixed: true, color: 1, parts: [part.cylinder(0.11, 0.02, { at: [0, -0.01, 0] }), ...staves] });
    const cup = r.zone({ name: 'in the cup', at: [cupX, cupY + 0.04, ZC], size: [0.18, 0.08, 0.18], look: 'none' });

    // The camshaft: a base disc and a lobe under each follower, and by the crank a counterweight that
    // balances the three lobes, so the shaft rests wherever it is turned to. It is heavy and turns stiffly, so
    // the crank never runs a lid shut before the ball reaches it (see the header).
    const lobeAt = (g: number) => -STEP * (rise[g] + (UP - 1) / 2);
    const pull = GATES.map((_, g) => [trig.cos(lobeAt(g)), trig.sin(lobeAt(g))]).reduce((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
    const RC = R1;
    const half: [number, number][] = Array.from({ length: 19 }, (_, i) => [RC * trig.sin((i * Math.PI) / 18), RC * trig.cos((i * Math.PI) / 18)]);
    const weight = (trig.hypot(pull[0], pull[1]) * LOBE_MOMENT * CAM) / ((2 / 3) * RC ** 3);
    const camshaft = r.body({
      name: 'camshaft', at: [0, YS, ZS], mass: 25, role: 'worked', friction: 0.1, angularDamping: 60,
      parts: [
        part.cylinder(0.02, TOP - FOOT + 0.24, { at: [(TOP + FOOT) / 2 + 0.07, 0, 0], rot: [0, 0, 90] }),
        ...GATES.flatMap((x, g) => [part.cylinder(R0, CAM, { at: [x, 0, 0], rot: [0, 0, 90] }), { ...slab(x, LOBE, lobeAt(g), CAM), color: COLOURS[g] }]),
        slab(TOP + 0.06 + weight / 2, half, trig.atan2(-pull[1], -pull[0]), weight),
      ],
    });
    // The crank clicks round without end either way, as a crank does: cranked straight on either way, the ball lands in
    // a pit all the same, so its travel need not end.
    const stops = Array.from({ length: TURN }, (_, i) => i * STEP);
    r.hinge(frame, camshaft, {
      name: 'crank', at: [(TOP + FOOT) / 2, YS, ZS], axis: [1, 0, 0], stops, start: 0, wrap: true,
      stiffness: 60, damping: 25, maxForce: 10,
      handle: { name: 'crank', at: [TOP + 0.19, 0, 0], normal: [1, 0, 0] },
    });

    // Three followers, each lifting a gate and, on a rail along the channel's far side, the lid of its pit. The
    // second's and third's rails run up the channel, inside its far wall; the first's runs down it, outside the
    // wall and beyond the other two's arms, and turns in over the wall to its lid, below the third gate.
    GATES.forEach((xg, g) => {
      const yTip = YS + R0 + TIP;
      const yArm = floorY(xg) + ARM;
      const xl = pitAt(g);
      const zc = ZC - ZS;
      const zp = zc - W / 2 + 0.008;
      const zr = g === 0 ? zc - W / 2 - 0.1 : zp; // where the rail runs
      const xm = (xl + xg) / 2;
      const armEnd = g === 0 ? zr - 0.006 : zc - W / 2 - 0.05;
      // A follower whose lobe is under it at the start is built standing up on it.
      const lift = (((-rise[g]) % TURN) + TURN) % TURN < UP ? R1 - R0 : 0;
      const f: BodyRef = r.body({
        name: `follower ${g + 1}`, at: [xg, yTip + lift, ZS], mass: 0.4, role: 'worked', friction: 0.1, color: COLOURS[g],
        parts: [
          part.ball(TIP),
          part.cylinder(0.005, NECK, { at: [0, NECK / 2, 0] }),
          part.box([0.024, yArm - yTip - NECK, 0.024], { at: [0, (yArm - yTip + NECK) / 2, 0] }),
          part.box([0.03, 0.024, -armEnd], { at: [0, yArm - yTip, armEnd / 2] }),
          part.box([0.012, yArm - floorY(xg) - 0.004, W - 0.008], { at: [0, (yArm + floorY(xg) + 0.004) / 2 - yTip, zc] }),
          part.box([Math.abs(xl - xg) / trig.cos(A) + 0.012, 0.016, 0.012], { at: [xm - xg, floorY(xm) + ARM - yTip, zr], rot: tilt }),
          ...(zr === zp ? [] : [part.box([0.012, 0.016, zp - zr + 0.012], { at: [xl - xg, floorY(xl) + ARM - yTip, (zp + zr) / 2] })]),
          part.box([0.012, ARM, 0.012], { at: [xl - xg, floorY(xl) + ARM / 2 - yTip, zp] }),
          part.box([PIT - 0.008, 0.012, W - 0.006], { at: [xl - xg, floorY(xl) - 0.0065 - yTip, zc], rot: tilt }),
        ],
      });
      r.slide(frame, f, { at: [xg, yTip + lift, ZS], axis: [0, 1, 0], limits: [-lift - 0.01, R1 - R0 - lift + 0.04], friction: 8 });
    });

    const at: Vec3 = [GATES[0] + 0.006 + BALL + 0.002, floorY(GATES[0] + 0.04) + BALL + 0.002, ZC];
    const ball = r.ball({ name: 'ball', at, radius: BALL, mass: 0.15, color: 3 });
    // A small core welded inside the ball, out of sight. A free body falls asleep the moment a gate it
    // has been waiting against lifts away, and would hang there; a jointed one never sleeps.
    r.weld(ball, r.ball({ name: 'ball core', at, radius: 0.01, mass: 0.005, color: 3 }));
    r.goal(cup.holds(ball));
  },
});
