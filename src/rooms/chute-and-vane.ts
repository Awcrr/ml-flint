//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Chute and vane: a ball flies off the end of a chute into a padded backstop; a vane at the chute's lip turns it
// aside; a cup stands on top of the backstop.
//
// The player stands in front. On the right a chute on trestles runs down to its lip, 0.85 m up, with a steel ball
// held near its head by a gate. Lifting the gate lets the ball slide down (the chute is slick) and fly off the lip to
// the left, the same way every time: 2.64 m/s, 25 degrees down. Past the lip a curved padded backstop, 0.45 m round,
// hangs from posts with its lower edge 0.24 m off the floor. The ball strikes it 0.42 m up, stops dead and drops to
// the floor at its foot. Beside the lip a vane, a short board faced with rubber on a pin, turns in 15-degree steps
// from lying along the ball's line to 45 degrees across it; a ball meeting it glances off, away from the player, at a
// little under twice its angle (28, 58 and 88 degrees). The backstop is centred where the shot off the middle stop
// leaves the ball's line, so the straight shot and that one both meet it square. A gold cup stands in a ring on top
// of the backstop, its front flush with the padding, on the middle stop's line.
//
// Crux: the cup is not part of the machine. Steering the ball into it cannot work: the vane only turns the ball in
// the level, without speeding it, and the ball falls 0.47 m on its way from the lip to the backstop, 0.52 m whichever
// way it goes, so it meets the padding 0.42 m up, 18 cm under the cup's foot and 30 cm under its rim (0.715 m). The
// middle stop puts it square under the cup, where it drops to the floor. But the cup lifts out of its ring, and set
// on the floor at the backstop's foot where the ball drops (straight on, in line with the chute; or under the cup's
// own place, with the vane at the middle stop) it catches the ball. The ball drops dead, so the place is easy to read
// and generous: the cup's middle anywhere from 10 cm short of where the ball lands to 6 cm past it, under the padding's
// edge, and 10 cm to either side. The same holds at the other two stops.
//
// The trap: aim the vane. Each click swings the shot further round the backstop, and the middle stop sends it
// straight at the cup, where it smacks into the padding just below the cup and falls at its foot. No stop puts it
// higher, and the vane cannot add height: it is upright, and its motor is weak and slow, so working it as the ball
// arrives only nudges the ball (the highest any timing gets it near the padding is 0.51 m, against a top of 0.57).
// Nor can the gate: dropped on the running ball and lifted again it adds at most 1% to its speed. The backstop stands
// 0.57 m tall with a rail to 0.595, so no ball goes over it, and the cup's rim is 12 cm higher still.
//
// Variants: where the ball drops, and so where the cup must go. The chute, gate, ball, vane, backstop and cup, the goal
// and the notes are the same in all three, and the ball leaves the lip and comes off the vane the same way in each. v0
// is the room described above. v1 is mirrored: the chute comes in from the left and the ball flies to the right, the
// vane still turning it away from the player, so the backstop and the cup stand at the back on the right, the
// backstop's centre 0.4 m right of v0's. In v2 the chute stands on taller trestles, its lip 1.2 m up, so the ball flies
// further before it comes down to the padding's height: the backstop is 0.69 m round, and every drop lies 24 cm further
// from its centre than in v0. The whole machine stands 0.5 m further back, so that the gate, high on its chute, is
// still in view from where the player starts. Each is answered as v0 is, with the cup on the floor at the backstop's
// foot where the ball drops: straight on, in line with the chute, 0.52 m past the lip in v0 and v1 (0.40 m left of the
// room's middle in v0, 0.80 m right of it in v1) and 0.76 m past it in v2; or at another stop's drop, the vane set to
// it. The gate's place does not vary: the backstop stops the ball dead wherever it meets it, so a faster or slower ball
// only meets it higher or lower, and the ball leaves the lip downwards, so a faster one barely reaches further. The
// lip's height is what moves the drop.
//
// The trick and the trap are the same in each. The cup stands on top of the backstop on the middle stop's line, and the
// ball meets the padding under it at every stop and drops to the floor: v2's falls 0.81 m over 0.76 m and meets it up
// to 2 cm lower than v0's (0.42 to 0.45 m up, where its flight reaches the padding, against 0.44 to 0.46). Neither the
// vane nor the gate lifts it much: the vane worked at any moment of the shot, or the gate dropped on the running ball
// and lifted again, has it meet the padding at most 0.48 m up in every variant, under a top of 0.57, and opens none.
// Set at the drop, the cup catches as generously as in v0: at 67 to 83 of a 2 cm grid of 169 places round each stop's
// drop, against 72 to 76. No variant's answer opens another: each variant's four drops lie at least 40 cm from every
// drop of the others (v0's and v1's 40 cm apart at the last stop, v0's and v2's 42 cm at the nearest, v1's and v2's
// 84), and the cup catches only within about 10 cm. v0's catch spot in v2 is open floor in front of the machine, half a
// metre to the player's side of the ball's line; v2's in v0 lies behind v0's backstop, at least 0.42 m from where any
// of its shots drops; v1's is on the other side of the room from both. A player tells them apart by looking: the chute
// on the right or the left, low or tall, and the backstop near and small or set back and wide. One shot, undone by the
// reset, shows where the ball drops.
//
// Built in a frame: u runs along the ball's flight from the lip (to the player's left, or right in v1), v across it
// towards the side the vane turns the ball (away from the player), y up. A body can only be turned, so mirrored, v runs
// along each body's -z: a part's place across the frame and its turn about the vertical change sign, and the vane turns
// about +y. Restitution is averaged between two bodies, so the ball has none, the vane 2 (an elastic glance), and
// everything else none. The ball and the chute are slick, so the ball slides without turning and the vane gives it no
// spin; its angular damping only makes it stop where it drops. The vane's pin stands 9.5 cm off the ball's line, far
// enough for the fast ball to pass the pin's hub when the vane lies along the line: at 7.5 cm the engine's speculative
// contact pushed it aside from 1.6 cm away. The vane is heavy (10 kg), so it barely yields to the blow, and its motor
// stiff but weak, so it turns slowly, 15 degrees in 0.8 s. The gate lifts slowly too, so dropping it again cannot
// squeeze the ball out faster.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SimView } from '../core/types.ts';
import { deg, quatConj, rotate, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/** A version of the room: the chute's side, where the backstop stands, the lip's height, the backstop's radius. */
interface Variant {
  /** 1 with the chute on the right and the ball flying left; -1 mirrored, the chute on the left. */
  side: 1 | -1;
  /** Where the backstop's centre stands, x and z in the room. */
  at: [number, number];
  /** The lip's height. */
  lip: number;
  /** The backstop's padded face, round its centre. */
  rb: number;
}
const VARIANTS: Variant[] = [
  // The chute on the right, the ball flying to the left.
  { side: 1, at: [0, -0.4], lip: 0.85, rb: 0.45 },
  // Mirrored about x = 0.2: the chute on the left, the ball flying to the right.
  { side: -1, at: [0.4, -0.4], lip: 0.85, rb: 0.45 },
  // The lip higher, so the ball flies further and meets a wider backstop; set 0.5 m further back, so the gate on its
  // taller chute is still in view from where the player starts.
  { side: 1, at: [0, -0.9], lip: 1.2, rb: 0.69 },
];
const [X0, Z0] = VARIANTS[0].at; // the player starts in front of v0's backstop, whatever the variant

const YAW = 178; // the heading of u, degrees about the vertical from the room's +x (mirrored, 180 - YAW)
const SLOPE = 25, CL = 1.0; // the chute's slope and length
const CW = 0.13, CT = 0.04, WALL = 0.05; // the chute's width inside, its floor's thickness, its walls' height
const R = 0.045; // the ball
const GATE_S = CL - 0.22; // the gate, this far up the chute from the lip
const PIN_U = 0.07, DELTA = 0.095; // the vane's pin: this far past the lip, and this far off the ball's line
const ANGLES = [0, 15, 30, 45];
const VANE = { len: 0.17, y0: 0.68, y1: 0.95, t: 0.025 }; // y0 and y1 for a lip 0.85 up
const CU = 0.12; // the backstop's centre, on the ball's line: where the shot off the vane's middle stop leaves it
const BS = { y0: 0.24, y1: 0.57, t: 0.03, rail: 0.025 };
const CUP_B = 57.6; // the bearing (degrees from u towards v) of the shot off the middle stop, where the cup stands
const CUP = { rin: 0.1, wall: 0.012, h: 0.12, base: 0.015 };
const CUP_R = CUP.rin + CUP.wall;

const WOOD = '#b98a5e', PAD = '#c96f5a', PALE = '#d9c7a6', STEEL = '#4a5560', RUBBER = '#7a3f35';

/**
 * The frame, built in for a variant: u runs along the ball's flight from the lip, v across it towards the side the vane
 * turns the ball (away from the player), y up. U and V are its axes in the room, C0 where the backstop's centre stands.
 */
function frame(v: Variant) {
  const U: Vec3 = [v.side * trig.cos(deg(YAW)), 0, -trig.sin(deg(YAW))];
  const V: Vec3 = [v.side * trig.sin(deg(YAW)), 0, trig.cos(deg(YAW))];
  const C0: Vec3 = [v.at[0], 0, v.at[1]];
  const HL = v.lip, RB = v.rb;
  /** A point in the room from the frame. */
  const W = (p: Vec3): Vec3 => {
    const du = p[0] - CU;
    return [C0[0] + du * U[0] + p[2] * V[0], p[1], C0[2] + du * U[2] + p[2] * V[2]];
  };
  const a = deg(SLOPE);
  /** A point (u, y, v) s up the chute from the lip, n above its floor, dv across it. */
  const ramp = (s: number, n: number, dv = 0): Vec3 => [-s * trig.cos(a) + n * trig.sin(a), HL + s * trig.sin(a) + n * trig.cos(a), dv];
  /** A point (u, y, v) round the backstop's centre: bearing b degrees from u towards v, r out, y up. */
  const round = (b: number, r: number, y: number): Vec3 => [CU + r * trig.cos(deg(b)), y, r * trig.sin(deg(b))];
  return { W, ramp, round, a, HL, RB };
}

/** Where the cup catches the straight shot: on the floor at the backstop's foot, in line with the chute. */
const catchAt = (v: Variant): Vec3 => {
  const { W, round, RB } = frame(v);
  return W(round(0, RB - R, 0));
};

export default defineRoom({
  id: 'chute-and-vane',
  number: 179,
  title: 'Chute and vane',
  group: 'Rolling balls',
  abilities: [],
  goal: 'Get the ball into the cup.',
  notes: 'Lifting the gate lets the ball run down the chute and off its lip, the same way every time. The vane turns on its pin in steps; a ball that meets it glances off without slowing. The backstop is padded: the ball stops against it and falls to the floor.',
  palette: 'sunroom',
  size: [6, 3, 6],
  spawn: { at: [X0, Z0 + 1.9], look: [X0 + 0.15, 0.55, Z0 - 0.2] },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'cup' },
    { put: 'cup', at: catchAt(v) },
    { click: 'gate', times: 1 },
  ],
  build(r, v) {
    const { W, ramp, round, a, HL, RB } = frame(v);
    const s = v.side;
    /** Where the frame's origin (the lip, on the floor) is in the room: fixed bodies are built there, turned. */
    const O = W([0, 0, 0]);
    // A body's own frame is the room's frame turned about the vertical; mirrored, v runs along its -z, so a part's
    // place across and its turn about the vertical change sign.
    const L = (p: Vec3): Vec3 => [p[0], p[1], s * p[2]];
    const yaw = (b: number): Vec3 => [0, -s * b, 0];
    const box = (size: Vec3, at: Vec3, o: { rot?: Vec3; color?: string | number; visualOnly?: boolean } = {}): PartDef => part.box(size, { at: L(at), ...o });
    /** A ring of n hull segments round the vertical through `at`, from radius r0 to r1 and height y0 to y1. */
    const ring = (at: Vec3, r0: number, r1: number, y0: number, y1: number, n: number, o: { color?: string | number } = {}): PartDef[] => {
      const c = L(at), out: PartDef[] = [];
      for (let k = 0; k < n; k++) {
        const pts: Vec3[] = [];
        for (const t of [k, k + 1]) {
          const ang = (2 * Math.PI * t) / n;
          for (const rr of [r0, r1]) for (const y of [y0, y1]) pts.push([c[0] + rr * trig.cos(ang), c[1] + y, c[2] + rr * trig.sin(ang)]);
        }
        out.push(part.hull(pts, o));
      }
      return out;
    };
    const turned: Vec3 = [0, s > 0 ? YAW : 180 - YAW, 0];
    const tilt: Vec3 = [0, 0, -SLOPE];
    const vane0 = VANE.y0 + (HL - 0.85), vane1 = VANE.y1 + (HL - 0.85);

    // The chute: one slick floor, low walls, a cap at its head, and two trestles.
    const trestles: PartDef[] = [];
    for (const st of [0.35, CL - 0.1]) {
      const p = ramp(st, -CT);
      for (const side of [-1, 1]) trestles.push(box([0.05, p[1], 0.05], [p[0], p[1] / 2, side * (CW / 2 + 0.06)], { color: PALE }));
      trestles.push(box([0.05, 0.04, CW + 0.17], [p[0], p[1] - 0.02, 0], { color: PALE }));
    }
    r.body({
      name: 'chute', at: O, rot: turned, fixed: true, friction: 0, restitution: 0, color: PALE,
      parts: [
        box([CL, CT, CW + 0.08], ramp(CL / 2, -CT / 2), { rot: tilt }),
        ...[-1, 1].map((side) => box([CL, WALL, 0.03], ramp(CL / 2, WALL / 2, side * (CW / 2 + 0.015)), { rot: tilt })),
        box([0.03, WALL, CW + 0.06], ramp(CL - 0.015, WALL / 2), { rot: tilt }),
        ...trestles,
      ],
    });

    // The gate: a blade across the chute on a vertical slide, lifted by a bar across its top.
    const gp = ramp(GATE_S, 0);
    const gate0 = W([gp[0], gp[1] + 0.07, 0]);
    const gate = r.body({
      name: 'gate', at: gate0, rot: turned, mass: 0.5, role: 'worked', friction: 0,
      parts: [part.box([0.02, 0.12, CW - 0.01]), part.box([0.03, 0.03, CW + 0.14], { at: [0, 0.075, 0] })],
    });
    r.slide(r.room, gate, {
      at: gate0, axis: [0, 1, 0], stops: [0, 0.14], stiffness: 3000, damping: 1500, maxForce: 20,
      handle: { name: 'gate', at: [0, 0.09, 0], normal: [0, 1, 0], along: [0, 0, 1] },
    });

    // The ball, resting against the gate's blade (which stands upright, 2 cm thick).
    const ballU = gp[0] - 0.01 - R - 0.001;
    const ball = r.ball({
      name: 'ball', at: W(ramp((R * trig.sin(a) - ballU) / trig.cos(a), R + 0.001)), radius: R, mass: 0.4, friction: 0, restitution: 0,
      linearDamping: 0.02, angularDamping: 30, color: STEEL,
    });

    // The vane: a short board on a pin beside the lip, its post standing clear of the ball's line.
    const pin = W([PIN_U, (vane0 + vane1) / 2, -DELTA]);
    const post = r.body({
      name: 'vane post', at: O, rot: turned, fixed: true, color: WOOD,
      parts: [
        box([0.05, vane0 - 0.01, 0.05], [PIN_U, (vane0 - 0.01) / 2, -DELTA - 0.06]),
        box([0.05, 0.03, 0.08], [PIN_U, vane0 - 0.025, -DELTA - 0.025]),
      ],
    });
    const vh = vane1 - vane0;
    const vane = r.body({
      name: 'vane', at: pin, rot: turned, mass: 10, role: 'worked', friction: 0, restitution: 2,
      parts: [
        box([VANE.len, vh, VANE.t], [VANE.len / 2 + 0.01, 0, 0]),
        box([VANE.len - 0.02, vh - 0.04, 0.004], [VANE.len / 2 + 0.01, 0, VANE.t / 2 + 0.002], { color: RUBBER, visualOnly: true }),
        part.cylinder(0.02, vh + 0.04, { at: [0, 0.02, 0] }),
      ],
    });
    r.hinge(post, vane, {
      at: pin, axis: [0, -s, 0], stops: ANGLES.map(deg), stiffness: 3000, damping: 600, maxForce: 0.6,
      handle: { name: 'vane', at: [0, vh / 2 + 0.04, 0], normal: [0, 1, 0] },
    });

    // The backstop: padded panels round the landing, one every 15 degrees, a rail along their tops, hung from posts
    // behind so the floor runs on under them.
    const panels: PartDef[] = [], rails: PartDef[] = [];
    const w = 2 * (RB + BS.t) * trig.tan(deg(7.5)) + 0.002;
    for (let b = 0; b <= 90; b += 15) {
      panels.push(box([BS.t, BS.y1 - BS.y0, w], round(b, RB + BS.t / 2, (BS.y0 + BS.y1) / 2), { rot: yaw(b) }));
      rails.push(box([BS.t + 0.01, BS.rail, w], round(b, RB + BS.t / 2, BS.y1 + BS.rail / 2), { rot: yaw(b) }));
    }
    for (const b of [-7.5, 15, 45, 75, 97.5]) {
      rails.push(box([0.04, BS.y1 + BS.rail, 0.04], round(b, RB + 0.13, (BS.y1 + BS.rail) / 2), { rot: yaw(b) }));
      rails.push(box([0.12, 0.03, 0.03], round(b, RB + 0.07, BS.y1 - 0.05), { rot: yaw(b) }));
    }
    r.body({ name: 'backstop', at: O, rot: turned, fixed: true, friction: 0.6, restitution: 0, color: PAD, parts: panels });
    r.body({ name: 'backstop frame', at: O, rot: turned, fixed: true, color: WOOD, parts: rails });

    // The cup's stand behind the backstop: a post, and a disc level with the rail with a ring the cup stands in.
    const top = BS.y1 + BS.rail;
    const seatAt = round(CUP_B, RB + CUP_R + 0.002, top + 0.001);
    const standAt = round(CUP_B, RB + CUP_R + 0.03, 0);
    r.body({
      name: 'cup stand', at: O, rot: turned, fixed: true, color: WOOD,
      parts: [
        box([0.05, top - 0.03, 0.05], [standAt[0], (top - 0.03) / 2, standAt[2]]),
        part.cylinder(CUP_R + 0.02, 0.03, { at: L([seatAt[0], top - 0.015, seatAt[2]]) }),
        ...ring([seatAt[0], top, seatAt[2]], CUP_R + 0.006, CUP_R + 0.018, 0, 0.022, 16),
      ],
    });

    // The cup: a base and sixteen staves.
    const cupAt = W(seatAt);
    const cup = r.body({
      name: 'cup', at: cupAt, rot: turned, mass: 1.2, carry: true, color: 2, friction: 0.6, restitution: 0,
      parts: [part.cylinder(CUP_R, CUP.base, { at: [0, CUP.base / 2, 0] }), ...ring([0, 0, 0], CUP.rin, CUP_R, CUP.base, CUP.h, 16)],
    });
    r.seat({ name: 'cup ring', at: cupAt, rot: turned, radius: 0.08, holding: cup });

    // The ball is in the cup: inside its staves, above its base, and the cup standing up.
    r.goal((sv: SimView) => {
      const q = sv.rotation(cup.id);
      if (rotate(q, [0, 1, 0])[1] < trig.cos(deg(20))) return false;
      const local = rotate(quatConj(q), sub(sv.position(ball.id), sv.position(cup.id)));
      return trig.hypot(local[0], local[2]) < CUP.rin && local[1] > CUP.base && local[1] < CUP.h + 0.01;
    });
  },
});
