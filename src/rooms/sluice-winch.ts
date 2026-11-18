//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sluice winch: a gate over a culvert, lifted by a crank through a pair of gears; spare gears on a pegboard, a stud with
// an idler on it, a pawl, and a water gauge on the wall.
//
// A stone headwall stands against the back wall with a culvert through it, its mouth shut by the gate: a heavy shutter
// of planks hung on an iron arm from a shaft above, which swings up and to the right as the shaft turns. The shaft comes
// out of the wall to a gear on its end. To its left, on a board, the crank turns a shaft of its own, a quarter turn a
// click and only so hard (4.8 N·m), and the gear on it meshes the gate's. Above them stands a stud with an idler on it,
// meshing the crank's gear. A pawl on a bracket drops into a ratchet wheel on the gate's shaft behind its gear. On the
// right a pegboard holds four more gears on seven pegs, and on the left of the wall a water gauge has a gear on its
// arbor, meshing the rack of its float rod. There are eight gears, of 10 to 50 teeth and all of one tooth size, so
// two mesh when their teeth add up to their shafts' spacing in teeth. Every one, the gauge's too, lifts off and goes on
// either shaft, the stud, the gauge's arbor or a peg. In the room as built (v0; the variants are below) the shafts stand
// 54 teeth apart, the crank carries the 34, the gate the 20, the stud the 30, and the gauge a pinion, the 10.
//
// The gate weighs on its shaft as a pendulum does: nothing while it hangs, its whole 14 N·m once it lies out level. So
// any pair lifts it some way and stops where its weight balances what the crank puts through the gears, 4.8 N·m times
// the gate's gear over the crank's: the crank stalls, and the gate stays up as far as it got (the pawl holds it). The
// outline wants the gate swung up 70 to 102 degrees, which takes about three times the crank's turning force at the
// gate's shaft. A gear on a shaft turns with it, so the gate's gear and the crank's are the whole story of the force.
//
// The crux: turn the sizes round. A big wheel on the crank driving a small pinion on the gate turns the gate fast and
// weakly, and v0's 34 driving the 20 stalls it 15 degrees up. A small pinion on the crank driving a big wheel on the
// gate gives up speed for force: the 10 on the crank and the 44 on the gate (4.4 times over) swing it up in four clicks.
// The 10 is the gauge's pinion, at work there; the 44 hangs on the pegboard among the others. Eight actions put them on
// (the two old gears go on pegs), and four clicks raise the gate.
//
// The obvious approach: a machine that stalls wants a bigger gear, or a stronger crank. The trap is bigger gears on the
// crank, and idlers, and the room's distractors each fail in sight:
// - The false insight. A bigger wheel on the crank only makes it worse. The one that meshes at this spacing, the 44,
//   first hits the stud's idler and then the gate's 20 (its pale copy shows red); with the idler off and the gauge's 10
//   on the gate it goes on, and lifts the gate 5 degrees, a third of what the gears it started with did.
// - The near-miss gradient. Six pairs mesh at v0's spacing, either way round, and cranked on they stall the gate at 5,
//   15, 21, 31 and 36 degrees (44 to 10, 34 to 20, 30 to 24, 24 to 30, 20 to 34), each plainly higher, before the sixth
//   (10 to 44) lifts it. Swapping the two gears the winch starts with is the fifth: 36 degrees, a big step that stops.
// - Decoy pieces. A gear whose teeth add up short of the spacing goes on a shaft and turns alone, meshing nothing; one
//   too big for the spacing, or too big beside the stud, will not go on.
// - The idler. The stud's 30 turns with the crank's wheel and changes nothing. In no variant can a gear on the stud mesh
//   both shafts' gears without those two meeting, so three gears on the crank, the stud and the gate lift the gate only
//   as far as the two on the shafts would alone, and cranked the other way not at all.
// - The pawl. It lets the gate rise and holds it wherever it gets, so each lift looks like progress kept, and lifted it
//   lets the gate fall back. But each pair stalls at its own height, and nothing adds up: cranked on slowly, quickly,
//   five clicks at once, rocked back and forth, or with the pawl lifted and dropped between clicks, the best short pair
//   in each variant ends at most 10 degrees over where it stalls when cranked slowly (56 degrees at most, in v1).
//
// Variants: the spacing between the shafts, and so which pair meshes and gives enough; and where that pair's two gears
// are found. The crank's shaft stands 54, 64 or 44 teeth from the gate's (32.4, 38.4 or 26.4 cm), the stud placed in
// each so that its idler meshes the crank's starting wheel and clears the answer's wheel, and the winch starts with a
// step-up pair whose swap is the best near miss:
//   v0  54 teeth: crank 34, gate 20, stud 30, gauge 10   the gauge's 10 on the crank, the 44 from peg 2 on the gate
//   v1  64 teeth: crank 44, gate 20, stud 14, gauge 10   the stud's 14 on the crank, the 50 from peg 6 on the gate
//   v2  44 teeth: crank 30, gate 14, stud 44, gauge 20   the 10 from peg 4 on the crank, the 34 from peg 0 on the gate
// The pegs count along the top row from the left (0 to 3), then along the bottom (4 to 6), and hold:
//   v0  14  -  44 50 / 24  -  -    the winch's own two gears go on pegs 1 and 6; four clicks
//   v1   - 34  24 30 /  -  - 50    on pegs 0 and 4; four clicks (in at three)
//   v2  34 50   -  - / 10  - 24    on pegs 2 and 3; three clicks
// In each the answer is the smallest pinion and the biggest wheel that mesh at that spacing, but which gears those are
// and where they hang is read off the room: the pinion is at work on the gauge in v0 and as the stud's idler in v1, and
// hangs on the pegboard in v2, where the gauge carries a 20; v1's gauge carries the 10, which meshes nothing at 64. The
// trick, the trap and every distractor are v0's: the false insight is the answer's pair the wrong way round (50 to 14
// lifts the gate 7 degrees in v1, 34 to 10 lifts it 7 in v2), and the gradients climb as v0's does (v1: 7, 12, 23, 30,
// 50 degrees; v2: 7, 12, 21, 29, 50). No variant's answer opens another, told by its gears or by their places. Its pair
// adds up to its own spacing, 10 or 20 teeth short of or over the others', so where it falls short the gears turn apart
// and where it is over the second will not go on, and the winch's own gears are left to stall the gate where they do.
// And no two variants take the answer from the same places or put the old gears in the same ones: the pinion comes from
// the gauge, the stud or a peg, the wheel from peg 2, 6 or 0, and the winch's own gears go on pegs taken in the other
// two. So v0's moves told by place ("the gauge's gear to the crank, the third peg's on the top row to the gate") put
// v1's 10 on the crank and its 24 on the gate, and in v2 the gauge's 20 on the crank and nothing on the gate. A player
// tells the variants apart by looking: how far the crank stands from the gate's shaft, and the gears in the winch, on
// the gauge and on the pegboard. Or by trying, cheaply: a pair meshes at this spacing or it does not, and the pale copy
// shows red where one is too big.
//
// Why it is built so. The engine's own meshing turns a follower gear at the right speed but passes no load back, so a
// held gate would never stall the crank; here the gears have real involute teeth and the gate's weight comes back
// through them, so force is traded for speed by the physics, not by a rule. The gate is hung as a pendulum, not on a
// chain, so that its load grows as it rises and every pair stops it at its own height: a gate on a chain weighs the
// same all the way up, and a pair would lift it all the way or not at all, with no near misses. The gear set and the
// three spacings give the widest gap between the answer and the best short pair in every variant (the
// weakest answer, 3.4 times, against the strongest near miss, 2.2), with a gradient of pairs below. Teeth must fall
// between their neighbours' to go on, so each place takes a gear turned any of six ways within a tooth, as a gear slid
// onto a shaft is turned until it meshes: the gear goes on in the first that clears. A gear going on where it meshes two
// gears at once must clear both, and may not at every turn, so the stud is placed where its idler clears the answer's
// gears (in v1, where the idler is the answer's pinion, its wheel), and putting the answer on never asks for that. The
// gate's stop stands inside its outline, so cranking on past it never takes the gate out. Gears go only into seats, not
// loose on the floor where they would roll.
//
// Built so: the gate is 3.5 kg with its centre 41 cm below its shaft, 14.0 N·m lying level, against the crank's 4.8.
// Every pair that meshes, cranked eight clicks and let settle with the stud bare, stalls the gate at: v0 5, 15, 21, 31,
// 36 degrees (44 to 10, 34 to 20, 30 to 24, 24 to 30, 20 to 34); v1 7, 12, 23, 30, 50 (50 to 14, 44 to 20, 34 to 30, 30
// to 34, 20 to 44); v2 7, 12, 21, 29, 50 (34 to 10, 30 to 14, 24 to 20, 20 to 24, 14 to 30); and each answer lifts it
// into its outline. Every other pair either will not go on or meshes nothing (the gate stays within 1 degree), cranked
// either way. Of the 336 ways to put three gears on the crank, the stud and the gate, 45, 43 and 40 go on, and cranked
// eight clicks each way none lifts the gate further than its two on the shafts would meshed straight, nor at all
// cranked back. Pumped in any rhythm, with five-stop clicks, rocking, or the pawl lifted and dropped between clicks,
// the best short pair ends at most 46, 56 and 52 degrees. Each answer opens in four clicks or three (v0 81 degrees
// after four, v1 75 after three, v2 78 after three), however far the crank is turned before the gears go on, either
// gear first, the pawl in or up, and in any rhythm of clicks. Each variant's solution played on the other two, by gear
// name or by place (whatever is at the places its gears came from, put where it put them), as listed or with the old
// gears on any free peg and four clicks more, leaves the gate at most 16 degrees up. The gears are 8 cm thick because
// the engine's contacts between thin convex hulls go wrong: two of these gears turned together at their exact ratio,
// their drive flanks overlapping 2 mm, give 116 manifolds in 1,200 steps that are up to 21 mm off the true distance
// between the shapes when 4 cm thick, and in the room one answer in 100 to 300 would jam on such a phantom contact,
// v1's own solution among them; at 8 cm, 0 to 2 in 1,500 steps, and no answer jams. The pawl holds the gate stiffly
// but with little damping: damped as a clicked part is, it would brake the rising gate, and an answer would stall at
// 61 degrees. Left alone for 60 s nothing moves 0.02 mm; solved, the gate moves under half a millimetre in 60 s.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const rad = (d: number) => (d * Math.PI) / 180;
const DEG = 180 / Math.PI;

// The gears: one tooth size for all, so a gear of N teeth has a pitch radius of N tooth units, and two gears mesh when
// their shafts stand as many units apart as they have teeth between them.
const M = 0.012; // module
const U = M / 2; // a tooth unit
const GT = 0.08; // gear thickness: thick, so the engine meets their teeth truly (see Built so)
const PA = rad(25); // pressure angle of the involute teeth
const ADD = 0.8; // addendum, in modules: short teeth, so a ten-tooth pinion meshes clean
const DED = 1.0; // dedendum, in modules
const TOOTH = 0.38; // a tooth's thickness at the pitch circle, as a share of the pitch: the rest is play
const TEETH = [10, 14, 20, 24, 30, 34, 44, 50];
const PHASES = 6; // each place takes a gear turned any of this many ways within one tooth (see the seats)
const CATCH = 0.02; // how near a place a gear set down must be, sideways: the stud stands almost over the crank in v2
const gearName = (n: number) => `gear ${n}`;
const gearMass = (n: number) => 0.4 + 0.07 * n;
const GEAR_FRICTION = 0.1;
const IRON = '#4d4a46';

// The room. A stone headwall stands against the back wall on the left, a culvert through it; the gate, a heavy shutter
// hung on its shaft, covers the culvert's mouth. The gate's shaft comes out of the wall toward the player; the crank's
// shaft stands to its left on a board, and the stud above between them.
const WALL = -3;
const HW = -2.72; // the headwall's face
const X0 = -2.95, X1 = 0.05; // its ends
const HW_TOP = 1.95;
const Y = 1.3; // the shafts' height
const XG = -1.0; // the gate's shaft
const RL = 0.48; // the shutter's middle, below its shaft
const SW = 0.5, SH = 0.48, ST = 0.05; // the shutter: width, height, thickness
const ZS = HW + 0.02 + ST / 2; // its middle plane, 2 cm off the wall
const ZG = -2.42; // the plane the gears turn in
const BOARD = 0.04; // the gear board's thickness
const ZB = ZG - GT / 2 - 0.02 - BOARD / 2; // the board's middle plane, 2 cm behind the gears
const STUB = ZG + GT / 2 + 0.015; // where the shafts and the stud end, just in front of a gear on them
const ZR = HW + 0.13; // the ratchet wheel on the gate's shaft, between the shutter's arm and the gears, and the pawl
const TOP = rad(100); // the gate's stop, up from hanging: inside its outline, so a gate cranked on to it is still in
const GOAL = 86, GOAL_WITHIN = 16; // the outline: the gate raised this far (degrees), and how far either way

// The gauge on the headwall, left: a dial, and a pinion on its arbor meshing the rack of a float rod.
const XA = -2.3, YA = 1.34; // its arbor
const ZA = HW + 0.03 + GT / 2; // the plane its pinion turns in

// Strength: the crank pulls at most CRANK_MAX (N·m); the gate weighs GATE_MASS, nearly all of it in its shutter.
const GATE_MASS = 3.5;
const CRANK_MAX = 4.8;
const CRANK_K = 300, CRANK_C = 300;
const CRANK_MASS = 3;
const STOP = rad(90); // a click turns the crank a quarter turn
const GATE_FRICTION = 2;
const RATCHET_K = 1500, RATCHET_C = 30; // how stiffly the pawl holds the gate (low damping: see Built so)

// The pegboard on the back wall, right of the headwall: seven pegs, four over three.
const PEG_Z = WALL + 0.05 + 0.02 + GT / 2;
const PEGS: [number, number][] = [
  [0.75, 1.9], [1.45, 1.9], [2.15, 1.9], [2.85, 1.9],
  [1.1, 1.08], [1.8, 1.08], [2.5, 1.08],
];

interface Version {
  /** Shaft to shaft, crank to stud, gate to stud, in tooth units. */
  D: number; dc: number; dg: number;
  /** The gears at the start: on the crank's shaft, the gate's, the stud, the gauge, and each peg (0 for none). */
  crank: number; gate: number; stud: number; gauge: number; pegs: number[];
  /** The solution: the gears for the crank and the gate, the pegs the old ones go on, and how many clicks. */
  answer: [number, number]; spare: [number, number]; clicks: number;
}
const VARIANTS: readonly Version[] = [
  { D: 54, dc: 64, dg: 78, crank: 34, gate: 20, stud: 30, gauge: 10, pegs: [14, 0, 44, 50, 24, 0, 0], answer: [10, 44], spare: [1, 6], clicks: 4 },
  { D: 64, dc: 58, dg: 72, crank: 44, gate: 20, stud: 14, gauge: 10, pegs: [0, 34, 24, 30, 0, 0, 50], answer: [14, 50], spare: [0, 4], clicks: 4 },
  { D: 44, dc: 74, dg: 84, crank: 30, gate: 14, stud: 44, gauge: 20, pegs: [34, 50, 0, 0, 10, 0, 24], answer: [10, 34], spare: [2, 3], clicks: 3 },
];

/** Where the crank's shaft and the stud stand: the crank to the gate's left, the stud above between them. */
function layout(v: Version): { C: [number, number]; S: [number, number] } {
  const C: [number, number] = [XG - v.D * U, Y];
  const sx = (v.dg ** 2 - v.dc ** 2 + v.D ** 2) / (2 * v.D); // from the gate's shaft toward the crank's
  const sy = Math.sqrt(v.dg ** 2 - sx ** 2);
  return { C, S: [XG - sx * U, Y + sy * U] };
}

const inv = (a: number) => trig.tan(a) - a;

/** A spur gear with involute teeth, its axis along its local z, a tooth centred on its local +x. */
function gearParts(n: number): PartDef[] {
  const R = n * U, rb = R * trig.cos(PA), ra = R + ADD * M, rf = R - DED * M;
  const half = (TOOTH * Math.PI * M) / (2 * R);
  const psi = (r: number) => half + inv(PA) - inv(trig.acos(Math.min(1, rb / r)));
  const r0 = Math.max(rf, rb);
  const flank = n > 30 ? 3 : 4;
  const parts: PartDef[] = [part.cylinder(rf - 0.001, GT, { rot: [90, 0, 0] })];
  for (let i = 0; i < n; i++) {
    const a0 = (2 * Math.PI * i) / n;
    const pts: Vec3[] = [];
    const at = (r: number, ang: number) => { for (const z of [-GT / 2, GT / 2]) pts.push([r * trig.cos(ang), r * trig.sin(ang), z]); };
    at(rf - 0.003, a0 + psi(r0)); at(rf - 0.003, a0 - psi(r0));
    for (let k = 0; k <= flank; k++) {
      const r = r0 + ((ra - r0) * k) / flank;
      at(r, a0 + psi(r)); at(r, a0 - psi(r));
    }
    parts.push(part.hull(pts));
  }
  // The boss round the bore, proud of both faces; big wheels have a web inside a rim, drawn darker on each face.
  parts.push(part.cylinder(0.04, GT + 0.012, { rot: [90, 0, 0], color: '#2f2c29', visualOnly: true }));
  if (n >= 24) for (const z of [-1, 1]) parts.push(part.cylinder(rf - 0.025, 0.003, { at: [0, 0, z * (GT / 2 + 0.0015)], rot: [90, 0, 0], color: '#3c3935', visualOnly: true, unlined: true }));
  return parts;
}

/**
 * The phase a gear of `n` teeth turned `turn` (radians) shows toward direction `dir`: 0 with a tooth pointing that
 * way, a half with a gap. Two gears mesh cleanly when their phases toward each other add up to a half.
 */
const phase = (n: number, turn: number, dir: number) => {
  const f = ((dir - turn) * n) / (2 * Math.PI);
  return f - Math.floor(f);
};
/** The turn that gives a gear of `n` teeth phase `f` toward `dir`. */
const turnFor = (n: number, f: number, dir: number) => dir - ((((f % 1) + 1) % 1) * 2 * Math.PI) / n;
const toward = (a: [number, number], b: [number, number]) => trig.atan2(b[1] - a[1], b[0] - a[0]);

export default defineRoom({
  id: 'sluice-winch',
  number: 192,
  title: 'Sluice winch',
  group: 'Gears and cranks',
  abilities: ['out-of-the-box', 'quantitative-reasoning'],
  goal: 'Raise the sluice gate to its outline.',
  notes: 'The crank turns its shaft, a quarter turn a click, and pulls only so hard. A gear on a shaft turns with it; a gear on the stud turns freely. Gears whose teeth meet turn each other. Every gear lifts off, the gauge\'s too, and goes on either shaft, the stud, the gauge\'s arbor or a peg. The pawl lets the gate rise and holds it where it has risen; lifted, it lets the gate down.',
  palette: 'meadow',
  size: [7, 3.2, 6],
  spawn: { at: [0.0, 0.4], look: [-1.15, 1.15, -2.5] },
  variants: VARIANTS,
  solution: (v) => {
    const { C } = layout(v);
    const peg = (i: number): Vec3 => [PEGS[i][0], PEGS[i][1], PEG_Z];
    return [
      { take: gearName(v.crank) },
      { put: gearName(v.crank), at: peg(v.spare[0]) },
      { take: gearName(v.gate) },
      { put: gearName(v.gate), at: peg(v.spare[1]) },
      { take: gearName(v.answer[1]) },
      { put: gearName(v.answer[1]), at: [XG, Y, ZG] },
      { take: gearName(v.answer[0]) },
      { put: gearName(v.answer[0]), at: [C[0], C[1], ZG] },
      { click: 'crank', times: v.clicks },
    ];
  },
  build(r, v) {
    const { C, S } = layout(v);
    const G: [number, number] = [XG, Y];
    const stone = '#cfc4ae', timber = '#9a7450', dark = '#3a3330', water = '#7fa9c9';

    // The culvert's sill: a stone block the hanging shutter rests against on its left. A body of its own, so the gate,
    // hinged to the frame, rests against it by contact. With the apron below the culvert and the water in it.
    r.body({
      name: 'culvert sill', at: [XG, 0, HW], fixed: true, color: stone,
      parts: [
        part.box([0.07, 0.16, 0.09], { at: [-SW / 2 - 0.003 - 0.035, Y - RL - SH / 2 + 0.1, 0.045] }),
        part.box([0.52, 0.24, 0.3], { at: [0, 0.12, 0.15] }),
        part.box([0.46, 0.03, 0.26], { at: [0, 0.235, 0.15], color: water, visualOnly: true, unlined: true }),
      ],
    });

    // The frame: the headwall with the culvert's dark mouth, the bosses the gate's shaft turns in, the gear board on
    // its standoffs with the crank's bearing and the stud, the gauge's dial and arbor, and the pawl's bracket. One fixed
    // body, so the gate and the crank, hinged to it, turn in it freely.
    const top = Math.max(S[1] + 0.13, Y + 0.17);
    const bx0 = C[0] - 0.13, bx1 = XG - 0.13; // the board, from left of the crank to left of the gate's ratchet wheel
    // The dial's scale stands just clear of the gauge's gear, so a bigger one (v2's 20) leaves it in sight.
    const ds = Math.max(1, (v.gauge * U + ADD * M + 0.012) / 0.105);
    const dialTicks: PartDef[] = Array.from({ length: 9 }, (_, i) => {
      const a = rad(210 - i * 30);
      return part.box([0.018, 0.006, 0.004], { at: [XA + 0.105 * ds * trig.cos(a), YA + 0.105 * ds * trig.sin(a), HW + 0.012], rot: [0, 0, a * DEG], color: dark, visualOnly: true, unlined: true });
    });
    const by = (Y - 0.2 + top) / 2, bh = top - (Y - 0.2);
    const frame = r.body({
      name: 'winch frame', at: [0, 0, 0], fixed: true, color: stone,
      parts: [
        part.box([X1 - X0, HW_TOP, HW - WALL], { at: [(X0 + X1) / 2, HW_TOP / 2, (HW + WALL) / 2] }),
        part.box([X1 - X0 + 0.06, 0.08, HW - WALL + 0.06], { at: [(X0 + X1) / 2, HW_TOP + 0.04, (HW + WALL) / 2 + 0.03], color: '#bfb39a' }),
        // the culvert's mouth behind the shutter, and the water standing in it
        part.box([SW - 0.08, SH - 0.08, 0.01], { at: [XG, Y - RL, HW + 0.004], color: '#1f1c1a', visualOnly: true, unlined: true }),
        part.box([SW - 0.1, 0.05, 0.012], { at: [XG, Y - RL - SH / 2 + 0.09, HW + 0.008], color: water, visualOnly: true, unlined: true }),
        // the bosses the gate's shaft turns in
        part.cylinder(0.06, 0.03, { at: [XG, Y, HW + 0.015], rot: [90, 0, 0], color: dark, visualOnly: true }),
        // the gear board on two standoffs
        part.box([bx1 - bx0, bh, BOARD], { at: [(bx0 + bx1) / 2, by, ZB], color: timber }),
        ...[bx0 + 0.08, bx1 - 0.08].map((x) => part.box([0.06, 0.06, ZB - HW - BOARD / 2], { at: [x, by, (ZB - BOARD / 2 + HW) / 2], color: timber })),
        // the stud, and the boss the crank's shaft turns in
        part.cylinder(0.016, STUB - ZB, { at: [S[0], S[1], (STUB + ZB) / 2], rot: [90, 0, 0], color: IRON }),
        part.cylinder(0.04, 0.02, { at: [S[0], S[1], ZB + BOARD / 2 + 0.01], rot: [90, 0, 0], color: dark, visualOnly: true }),
        part.cylinder(0.05, 0.02, { at: [C[0], C[1], ZB + BOARD / 2 + 0.01], rot: [90, 0, 0], color: dark, visualOnly: true }),
        // the pawl's bracket, off the headwall right of the gate's shaft
        part.box([0.05, 0.05, ZR - HW], { at: [XG + 0.17, Y + 0.13, (ZR + HW) / 2 - 0.02], color: timber }),
        // the gauge: the dial with its scale and needle on the wall, and the arbor
        part.cylinder(0.14 * ds, 0.01, { at: [XA, YA, HW + 0.005], rot: [90, 0, 0], color: '#efe6d2', visualOnly: true }),
        ...dialTicks,
        part.box([0.008, 0.11 * ds, 0.004], { at: [XA - 0.03 * ds, YA + 0.04 * ds, HW + 0.014], rot: [0, 0, 37], color: '#b8402c', visualOnly: true, unlined: true }),
        part.cylinder(0.012, ZA + GT / 2 + 0.015 - HW, { at: [XA, YA, (ZA + GT / 2 + 0.015 + HW) / 2], rot: [90, 0, 0], color: IRON }),
      ],
    });

    // The gauge's float rod, rising from its well at the wall's foot, with a rack along it that meshes the arbor's
    // pinion.
    const RA = v.gauge * U; // the rack's pitch line, right of the arbor
    const pitch = Math.PI * M;
    const rackTeeth: PartDef[] = [];
    for (let k = -5; k <= 5; k++) {
      const yc = YA + (k + 0.5) * pitch; // a gap faces the arbor's height, where the pinion's tooth points
      const w = (TOOTH * pitch) / 2, t = trig.tan(PA);
      const pts: Vec3[] = [];
      for (const x of [XA + RA - ADD * M, XA + RA + DED * M + 0.003]) {
        const half = w + (x - (XA + RA)) * t; // wider toward the rack's back
        for (const z of [-GT / 2, GT / 2]) { pts.push([x, yc - half, ZA + z]); pts.push([x, yc + half, ZA + z]); }
      }
      rackTeeth.push(part.hull(pts));
    }
    const rackX = XA + RA + DED * M + 0.003 + 0.0125;
    r.body({
      name: 'gauge rack', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        ...rackTeeth,
        part.box([0.025, YA + 0.3, 0.03], { at: [rackX, (YA + 0.3) / 2, ZA] }),
        part.box([0.05, 0.03, 0.05], { at: [rackX, YA + 0.31, ZA], color: '#b8402c', visualOnly: true }),
        part.box([0.12, 0.3, 0.12], { at: [rackX, 0.15, ZA], color: stone }),
      ],
    });

    // The gate: a shutter of planks with iron straps, hung from its shaft by two iron arms over the culvert's mouth. It
    // swings up to the right as its shaft turns anticlockwise (from the front). Its origin is the shutter's middle, so
    // its outline is judged by where the shutter is.
    const go: Vec3 = [XG, Y - RL, ZS];
    const rel = (x: number, y: number, z: number): Vec3 => [x - go[0], y - go[1], z - go[2]];
    const shaftLen = STUB - (WALL + 0.08);
    const armLen = RL - SH / 2 + 0.2;
    const arms: PartDef[] = [part.box([0.07, armLen, 0.03], { at: rel(XG, Y - armLen / 2 + 0.04, ZS + ST / 2 + 0.015), color: IRON })];
    const planks: PartDef[] = [-1.5, -0.5, 0.5, 1.5].map((k) =>
      part.box([SW / 4 - 0.006, SH, ST + 0.004], { at: [k * (SW / 4), 0, 0], visualOnly: true }));
    const straps: PartDef[] = [-1, 1].map((k) =>
      part.box([SW + 0.01, 0.035, 0.006], { at: [0, k * 0.15, ST / 2 + 0.003], color: IRON, visualOnly: true }));
    // The ratchet wheel on the shaft, behind the gear: saw teeth that let it turn anticlockwise past the pawl.
    const ratchet: PartDef[] = [part.cylinder(0.075, 0.03, { at: rel(XG, Y, ZR), rot: [90, 0, 0], color: IRON, visualOnly: true })];
    for (let i = 0; i < 16; i++) {
      const a = (2 * Math.PI * i) / 16, b = a + (2 * Math.PI) / 16;
      const p = (rr: number, t: number): [number, number] => [XG + rr * trig.cos(t), Y + rr * trig.sin(t)];
      const pts: Vec3[] = [p(0.07, a), p(0.1, b - 0.02), p(0.07, b)].flatMap(([x, y]) => [rel(x, y, ZR - 0.015), rel(x, y, ZR + 0.015)]);
      ratchet.push(part.hull(pts, { color: IRON, visualOnly: true }));
    }
    const gate = r.body({
      name: 'sluice gate', at: go, mass: GATE_MASS, role: 'cargo', color: '#8a6a4a',
      parts: [
        part.box([SW, SH, ST]),
        part.cylinder(0.03, shaftLen, { at: rel(XG, Y, (STUB + WALL + 0.08) / 2), rot: [90, 0, 0], color: IRON }),
        ...arms, ...planks, ...straps, ...ratchet,
      ],
    });

    // The pawl: a lever on the bracket whose nose drops onto the ratchet wheel's teeth. Clicked up, it lets the gate
    // fall back. The nose rests on the teeth's tips, so it never sinks into a tooth wherever the gate has stopped.
    const PV: Vec3 = [XG + 0.17, Y + 0.13, ZR];
    const pawlBody = r.body({
      name: 'pawl', at: PV, mass: 0.6, role: 'worked',
      parts: [
        part.cylinder(0.022, 0.03, { rot: [90, 0, 0] }),
        part.box([0.08, 0.025, 0.02], { at: [-0.0555, -0.0238, 0], rot: [0, 0, 30], visualOnly: true }),
        part.box([0.019, 0.022, 0.02], { at: [-0.0949, -0.0489, 0], rot: [0, 0, 47.2], visualOnly: true }),
        part.box([0.2, 0.024, 0.02], { at: [0.095, 0.03, 0], rot: [0, 0, 18], visualOnly: true }),
      ],
    });
    const pawl = r.hinge(frame, pawlBody, {
      name: 'pawl pivot', at: PV, axis: [0, 0, 1], stops: [0, rad(-30)], stiffness: 400, damping: 40, maxForce: 30,
      handle: { name: 'pawl', at: [0.095, 0.03, 0.01], normal: [0, 0, 1], along: [trig.cos(rad(18)), trig.sin(rad(18)), 0], look: 'lift' },
    });
    r.hinge(frame, gate, {
      name: 'gate shaft', at: [XG, Y, ZS], axis: [0, 0, 1], friction: GATE_FRICTION, stiffness: RATCHET_K, damping: RATCHET_C,
      limits: [-0.03, TOP], ratchet: { dir: 1, pawl, engaged: 0 },
    });

    // The crank: a heavy boss on its shaft, the handle in front of the gears. A left click turns it clockwise (from
    // the front), which turns a gear meshed on the gate's shaft anticlockwise and lifts the gate.
    const crank = r.body({
      name: 'crank', at: [C[0], C[1], ZG], mass: CRANK_MASS, role: 'worked', color: IRON,
      parts: [
        part.cylinder(0.02, STUB - ZB, { at: [0, 0, (STUB + ZB) / 2 - ZG], rot: [90, 0, 0] }),
        part.cylinder(0.055, 0.03, { at: [0, 0, STUB + 0.016 - ZG], rot: [90, 0, 0] }),
      ],
    });
    r.hinge(frame, crank, {
      name: 'crank axle', at: [C[0], C[1], ZG], axis: [0, 0, 1], stops: [0, STOP, 2 * STOP, 3 * STOP], wrap: true,
      stiffness: CRANK_K, damping: CRANK_C, maxForce: CRANK_MAX,
      handle: { name: 'crank', at: [0, 0, STUB + 0.031 - ZG], normal: [0, 0, 1], sign: -1 },
    });

    // The pegboard.
    const pegboard = r.body({
      name: 'pegboard', at: [1.8, 1.5, WALL + 0.025], fixed: true, color: '#b89468',
      parts: [
        part.box([2.9, 1.64, 0.05]),
        ...PEGS.map(([x, y]) => part.cylinder(0.016, PEG_Z + GT / 2 + 0.015 - (WALL + 0.05), { at: [x - 1.8, y - 1.5, (PEG_Z + GT / 2 + 0.015 + WALL + 0.05) / 2 - (WALL + 0.025)], rot: [90, 0, 0], color: IRON })),
      ],
    });

    // The gears, and where each starts. The gate's gear stands square; the crank's is turned to mesh with it, the
    // stud's to mesh with the crank's, and the gauge's to mesh with its rack.
    const startTurn = new Map<number, number>([[v.gate, 0], [v.gauge, 0]]);
    startTurn.set(v.crank, turnFor(v.crank, 0.5 - phase(v.gate, 0, toward(G, C)), toward(C, G)));
    startTurn.set(v.stud, turnFor(v.stud, 0.5 - phase(v.crank, startTurn.get(v.crank)!, toward(C, S)), toward(S, C)));
    const startAt = new Map<number, Vec3>([[v.crank, [C[0], C[1], ZG]], [v.gate, [XG, Y, ZG]], [v.stud, [S[0], S[1], ZG]], [v.gauge, [XA, YA, ZA]]]);
    v.pegs.forEach((n, i) => { if (n) startAt.set(n, [PEGS[i][0], PEGS[i][1], PEG_Z]); });
    const gears = new Map<number, BodyRef>();
    for (const n of TEETH) {
      gears.set(n, r.body({
        name: gearName(n), at: startAt.get(n)!, rot: [0, 0, (startTurn.get(n) ?? 0) * DEG], mass: gearMass(n), carry: true, seatsOnly: true,
        role: 'loose', color: IRON, friction: GEAR_FRICTION, parts: gearParts(n),
      }));
    }

    // Seats. Each shaft, the stud and the gauge's arbor take any gear, turned any of PHASES ways within one tooth: a
    // gear goes on in the first of them where its teeth fall clear of its neighbours', as a gear slid onto a shaft is
    // turned by hand until it meshes. A gear on a shaft turns with it; on the stud or the arbor it turns freely. They
    // and the pegs take a gear at any turn about its axle, its teeth all alike, so long as its face is square to it.
    const places: { name: string; body: BodyRef; at: Vec3; attach: 'weld' | 'hinge'; start: number }[] = [
      { name: 'crank shaft', body: crank, at: [C[0], C[1], ZG], attach: 'weld', start: v.crank },
      { name: 'gate shaft', body: gate, at: [XG, Y, ZG], attach: 'weld', start: v.gate },
      { name: 'stud', body: frame, at: [S[0], S[1], ZG], attach: 'hinge', start: v.stud },
      { name: 'gauge arbor', body: frame, at: [XA, YA, ZA], attach: 'hinge', start: v.gauge },
    ];
    for (const p of places) {
      for (const n of TEETH) {
        const base = p.start === n ? startTurn.get(n)! : 0;
        for (let k = 0; k < PHASES; k++) {
          r.seat({
            name: `${p.name} ${n}/${k}`, body: p.body, at: p.at, rot: [0, 0, (base + (k * 2 * Math.PI) / (n * PHASES)) * DEG],
            radius: CATCH, accepts: [gears.get(n)!], attach: p.attach, axis: [0, 0, 1], orient: { spin: [0, 0, 1] },
            ...(p.start === n && k === 0 ? { holding: gears.get(n)! } : {}),
          });
        }
      }
    }
    PEGS.forEach(([x, y], i) => {
      const n = v.pegs[i];
      r.seat({ name: `peg ${i}`, body: pegboard, at: [x, y, PEG_Z], attach: 'weld', axis: [0, 0, 1], orient: { spin: [0, 0, 1] }, ...(n ? { holding: gears.get(n)! } : {}) });
    });

    const t = rad(GOAL);
    r.goal(r.outline(gate, { at: [XG + RL * trig.sin(t), Y - RL * trig.cos(t), ZS], rot: [0, 0, GOAL], horizontal: 0.2, vertical: 0.2, angle: GOAL_WITHIN }));
  },
});
