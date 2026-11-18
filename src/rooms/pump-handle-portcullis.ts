//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pump-handle portcullis: a handle that only rocks through 83 degrees must lift a heavy portcullis a full metre.
//
// The portcullis hangs by a chain that runs over three sheaves to a drum beside it. The drum is turned by a gear on the
// same shaft, through a pin on the gear's arm that pushes a dog on the drum's arm: the gear can wind the drum, and only
// the portcullis's weight, pressing the dog back on the pin, can unwind it. Four axles stand in a ring round the drum
// gear, a low one and a high one on each side, and the loose gear set on any of them meshes the drum gear. The loose
// gear lies flat on a bracket and goes on an axle only stood up to face the board. The big gear on the pump handle's
// shaft turns an idler, and the idler a small idler, and the two stand on one side of the drum gear: the idler by that
// side's high axle, the small idler by its low axle. So the loose gear on the high axle drives the drum gear through
// one idler, and on the low axle through two, the other way; on the axles of the other side it meshes the drum gear
// alone and drives nothing. Either way a full stroke of the handle winds in a quarter of the climb and the return
// stroke lets it out: rocking the handle only bobs the portcullis. The trick is a commutator's: reverse the drive at
// each end of the stroke, so the return stroke lifts too. But while the gear is out nothing holds the drum gear, and
// the portcullis runs down to the sill; so first drop the pawl into the ratchet wheel on the drum, which lets the drum
// wind but not unwind. With the pawl in, a stroke the wrong way only swings the pin back off the dog, where it stays
// until a stroke the other way brings it home. Taking the gear out for every return stroke also works, at half the
// pace.
//
// Variants: which side the idlers stand on, and which side of the big gear the lever points to. The drum always
// winds clockwise, as seen from the room. Lifting the lever turns the big gear clockwise when it points left and
// anticlockwise when it points right; through two idlers the drum gear turns the way the big gear does, through one
// against it. So the stroke each live axle lifts on is:
//     v0  idlers on the right, lever on the left    lower right axle on the up stroke, upper right on the down
//     v1  idlers on the left, lever on the left     lower left axle on the up stroke, upper left on the down
//     v2  idlers on the left, lever on the right    upper left axle on the up stroke, lower left on the down
// (Idlers on the right with the lever on the right would make a fourth: upper right up, lower right down.) Each
// axle lifts on each stroke in at most one variant, so no variant's solution lifts the portcullis in another by a
// single stroke, however often it is played: v0's works the right axles, where in v1 and v2 the loose gear meshes the
// drum gear alone, and theirs the left, dead in v0; v1 and v2 share the left axles with the strokes swapped, so each
// one's solution puts the gear on every axle for the stroke that lets out, and the pin only swings back off the dog.
// Nor does the half-pace way, one axle on one stroke, open more than one variant. A player tells them apart by
// looking, at which side the idlers stand on (so which pair of axles drives the drum gear) and which way the lever
// points (so which way the big gear turns as it is lifted); or by trying: with the pawl in, one stroke with the gear
// on an axle shows whether that axle lifts on it, lets out (the pin swings back off the dog, and the stroke back on
// that axle brings it home) or turns nothing.
//
// Nothing turns the drum gear but the loose gear. A keeper that brought the pin home whenever the gear is out (a small
// weight on a barrel on the drum gear) would press the pin on the dog and wind the drum on through the engine's
// ratchet, which keeps every jolt forward, so a portcullis hanging on the pawl would creep up a millimetre or more a
// second, into its outline in 6 to 16 minutes from the sill and in 2 to 12 after one or two good strokes, the gear out,
// in every variant. Without one a pin swung back stays back, so a wrong stroke costs a stroke to undo.
//
// Engine notes. The drum is a flywheel, light enough that a released portcullis is back on its sill before anyone
// could set the gear on another axle (a swap without the pawl loses the whole stroke); it stops where its chain is
// all paid out, and its ratchet is damped so a portcullis hanging on the pawl stays put (see the drum's hinge). The
// drum gear is light and damped, so taking the gear out does not fling the pin back off the dog (see the drum gear).
// The pin and dog carry hidden counterweights so neither shaft has a heavy side. Every gear's teeth are phased to
// interleave at every stop of the handle: each stop is two teeth of the big gear, and the low axles sit where the
// small idler's and the drum gear's teeth both fall right. Gears mesh only with their pitch circles touching, within
// 6%: the two sides are mirror images, and each idler stands at least 6 cm (22%) clear, past the drawn teeth, of every
// axle it does not serve, of the drum gear, and (the small idler) of the big gear; a gear on a high axle stands 12 cm
// (26%) clear of the big gear. The handle's shaft stands 92 cm above the drum's to make room for that. The idlers
// follow the big gear tightly (see the idlers below). The high axles stand 32 cm apart and each low axle 18 cm out
// from its high one, so a gear set down goes on the axle aimed at.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

type V2 = [number, number];
type Side = 'left' | 'right';
/** A version of the room: the side of the drum gear the idlers stand on, and the side the handle's lever points to. */
interface Variant { idlers: Side; lever: Side }

const TAU = 2 * Math.PI;
const deg = (r: number) => (r * 180) / Math.PI;

// The gear train, in the plane ZG. Module 0.025 m: teeth = 80 x radius.
const ZG = -2.9;
const M = 0.0125; // half the module: radius = M x teeth
const NH = 26, NI = 19, NS = 11, NL = 15, NP = 13; // handle gear, idler, small idler, loose gear, drum gear
const RH = M * NH, RI = M * NI, RS = M * NS, RL = M * NL, RP = M * NP;
const MESH = 0.965; // centre distance as a share of the sum of the radii, so the drawn teeth interleave
const P: V2 = [-0.8, 0.876]; // the drum's shaft
const H: V2 = [P[0], 1.8]; // the handle's shaft, above it
const STOP = 2 * (TAU / NH); // one click of the handle: two teeth of the big gear (27.7 degrees)
const LEVER_DOWN = deg(1.5 * STOP); // the lever starts this far below level and ends as far above
const LEVER = 0.72;
const ZL = -2.835; // the lever, in front of the gears

/** The point at distance ra from a and rb from b, on the left (side 1) or right (side -1) of a to b. */
function meet(a: V2, ra: number, b: V2, rb: number, side: 1 | -1): V2 {
  const d = trig.hypot(b[0] - a[0], b[1] - a[1]);
  const x = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(ra * ra - x * x);
  const u: V2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return [a[0] + u[0] * x - side * u[1] * h, a[1] + u[1] * x + side * u[0] * h];
}
/** Tooth phase (radians) for gear b so its teeth fall between gear a's, a's teeth standing at phaseA. */
function phase(a: V2, na: number, phaseA: number, b: V2, nb: number): number {
  const along = trig.atan2(b[1] - a[1], b[0] - a[0]);
  const pa = TAU / na, pb = TAU / nb;
  const e = (((phaseA - along) % pa) + pa) % pa;
  return along + Math.PI + pb * (0.5 - e / pa);
}

// The axles, on the ring where the loose gear meshes the drum gear: a low and a high one on the right, and their
// mirror images on the left. The high axles stand well clear of the big gear, so the loose gear never meshes it.
const RING = MESH * (RL + RP);
const LOW_AT = 5.53, HIGH_AT = 62; // degrees round the drum's shaft from level; the low one where the teeth agree
const onRing = (a: number, side: Side): V2 => {
  const c = trig.cos((a * Math.PI) / 180) * RING, s = trig.sin((a * Math.PI) / 180) * RING;
  return [P[0] + (side === 'right' ? c : -c), P[1] + s];
};
const AXLE: Record<`${'lower' | 'upper'} ${Side}`, V2> = {
  'lower right': onRing(LOW_AT, 'right'), 'upper right': onRing(HIGH_AT, 'right'),
  'lower left': onRing(LOW_AT, 'left'), 'upper left': onRing(HIGH_AT, 'left'),
};

/** The idlers standing on one side: the idler meshing the big gear and that side's high axle, the small idler
 * meshing the idler and the low axle; and every gear's tooth phase, so all interleave. */
function train(side: Side) {
  const s = side === 'right' ? 1 : -1;
  const high = AXLE[`upper ${side}`], low = AXLE[`lower ${side}`];
  const idler = meet(H, MESH * (RH + RI), high, MESH * (RI + RL), s);
  const small = meet(idler, MESH * (RI + RS), low, MESH * (RS + RL), s);
  const phH = 0, phI = phase(H, NH, phH, idler, NI), phS = phase(idler, NI, phI, small, NS);
  const phHigh = phase(idler, NI, phI, high, NL), phLow = phase(small, NS, phS, low, NL);
  const phP = phase(high, NL, phHigh, P, NP);
  return { idler, small, phH, phI, phS, phP, axlePhase: { [`upper ${side}`]: phHigh, [`lower ${side}`]: phLow } as Record<string, number> };
}

// The drum winds the chain on its barrel. Four strokes of three clicks lift the portcullis a metre, and wind a fiftieth
// more, to spare for strokes cut short by taking the gear out a moment before the drum has finished.
const CLIMB = 1.0;
const R_DRUM = (1.02 * CLIMB) / (12 * STOP * (RH / RP)); // 8.8 cm
const R_WHEEL = 0.1; // the ratchet wheel, teeth to 12 cm
const ARM = 0.245; // radius of the drive pin and the dog, well outside the drum gear and the ratchet wheel
const LUG = 0.04;
const ZC = -2.78; // the drum's barrel, the chain and the portcullis
const ZR = -2.728; // the ratchet wheel and the pawl

// The portcullis in its frame, the sheaves its chain runs over.
const GX = 0.75, GW = 1.0, GH = 1.2, G0 = 0.02; // centre x, width, height, bottom just off the sill
const GY = G0 + GH / 2;
const EYE = GY + GH / 2 + 0.07; // the lifting eye on its head, where the chain is made fast
const SHEAVE = 0.06, SY = 2.92; // sheave radius; the top sheaves' height
const XV = GX - GW / 2 - 0.18; // the chain's run up beside the frame
const CHAIN_LOW = P[1] - R_DRUM; // the chain leaves the drum's underside, heading right
const TOP = CLIMB + 0.01; // the portcullis's upper limit in its frame, inside the outline's reach
const SHELF = 0.6; // the brackets under the low axles

const z3 = (p: V2, z: number): Vec3 => [p[0], p[1], z];
const disc = (r: number, h: number, o: { at?: Vec3; color?: number | string; visualOnly?: boolean; unlined?: boolean } = {}) =>
  part.cylinder(r, h, { rot: [90, 0, 0], ...o });
const gear = (r: number, n: number, ph: number, o: { at?: Vec3; color?: number | string } = {}) =>
  part.gear(r, 0.035, n, { rot: [90, deg(ph), 0], visualOnly: true, ...o });
/**
 * A radial arm from the shaft out to `ARM` at angle `a`, at depth z, with a lug there reaching from z to z + reach.
 * The lug's solid core, 3.5 cm square and the full 4.5 cm deep, is where the pin and dog meet. A hidden block
 * opposite (`back`: radius, radial size, depth size and depth, in the shaft's own frame) is sized to balance it, so
 * the shaft has no heavy side: the drum is so heavy that even a small imbalance would turn it.
 */
const CORE = 0.035;
const armWithLug = (a: number, z: number, reach: number, back: [number, number, number, number], color: string, lugColor: number): PartDef[] => {
  const [rb, dr, dz, zb] = back;
  const core = CORE * CORE * Math.abs(reach), dt = (core * ARM) / (rb * dr * dz);
  const at = (r: number, zz: number): Vec3 => [trig.cos(a) * r, trig.sin(a) * r, zz];
  return [
    part.box([ARM + 0.02, 0.044, 0.02], { at: at(ARM / 2, z), rot: [0, 0, deg(a)], color, visualOnly: true }),
    part.box([LUG, LUG, Math.abs(reach) + 0.004], { at: at(ARM, z + reach / 2), rot: [0, 0, deg(a)], color: lugColor, visualOnly: true }),
    part.box([CORE, CORE, Math.abs(reach)], { at: at(ARM, z + reach / 2), rot: [0, 0, deg(a)], color: lugColor, unlined: true }),
    part.box([dr, dt, dz], { at: at(-rb, zb), rot: [0, 0, deg(a)], color, unlined: true }),
  ];
};

export default defineRoom<Variant>({
  id: 'pump-handle-portcullis',
  number: 47,
  title: 'Pump-handle portcullis',
  group: 'Ratchets and clutches',
  abilities: ['combined-mechanisms'],
  goal: 'Raise the portcullis into its outline at the top of its frame.',
  notes: 'The pump handle turns the big gear, the big gear the idler, and the idler the small idler. The loose gear turns on any of the four axles and meshes the gears beside it. The pin on the drum gear\'s arm pushes the dog on the drum\'s arm, and the chain winds onto the drum. The pawl drops into the drum\'s ratchet wheel.',
  palette: 'harbour',
  size: [7, 3.2, 6.5],
  spawn: { at: [0.05, 0.45], look: [0.0, 1.45, -2.9] },
  variants: [
    { idlers: 'right', lever: 'left' },
    { idlers: 'left', lever: 'left' },
    { idlers: 'left', lever: 'right' },
  ],
  solution: (v) => {
    // The low axle drives the drum gear through both idlers, the way the big gear turns; the high axle through one,
    // against it. Lifting a lever on the left turns the big gear the drum's winding way, one on the right against it.
    const low = AXLE[`lower ${v.idlers}`], high = AXLE[`upper ${v.idlers}`];
    const [up, down] = v.lever === 'left' ? [low, high] : [high, low];
    const set = (at: V2): SolutionStep[] => [{ take: 'loose gear' }, { put: 'loose gear', at: [at[0], at[1], ZG], rot: [0, 0, 0] }];
    return [
      ...set(up), { click: 'pawl', times: 1 }, { click: 'pump handle', times: 3 },
      ...set(down), { click: 'pump handle', times: -3 },
      ...set(up), { click: 'pump handle', times: 3 },
      ...set(down), { click: 'pump handle', times: -3 },
    ];
  },
  build(r, v) {
    const dark = '#33404a', iron = '#56636d', wood = '#9a7b5c', steel = '#aab6bd', timber = '#a0764c';
    const t = train(v.idlers);

    // --- The works: one fixed body carrying the gear board, axles, brackets, the portcullis's frame and the sheave
    // brackets. Everything that moves is jointed to it, so nothing rubs on it. The board spans where the idlers
    // stand on either side, so it is the same in every variant.
    const reachX = Math.abs(train('right').idler[0] - P[0]) + RI, reachS = Math.abs(train('right').small[0] - P[0]) + RS;
    const half = Math.max(reachX, reachS) + 0.07;
    const bx0 = P[0] - half, bx1 = P[0] + half, by0 = SHELF - 0.04, by1 = H[1] + RH + 0.08;
    const lowL = AXLE['lower left'], lowR = AXLE['lower right'];
    const frame = r.body({
      name: 'works', at: [0, 0, 0], fixed: true,
      parts: [
        // The gear board on the wall.
        part.box([bx1 - bx0, by1 - by0, 0.04], { at: [(bx0 + bx1) / 2, (by0 + by1) / 2, -2.96], color: wood }),
        // The four axle pins the loose gear goes on.
        ...Object.values(AXLE).map((a) => disc(0.026, 0.13, { at: z3(a, ZG + 0.025), color: steel })),
        // A bracket under each low axle.
        part.box([0.22, 0.03, 0.26], { at: [lowL[0] - 0.04, SHELF - 0.015, -2.81], color: wood }),
        part.box([0.3, 0.03, 0.34], { at: [lowR[0] + 0.04, SHELF - 0.015, -2.77], color: wood }),
        // The dark archway behind the portcullis.
        part.box([GW - 0.04, GH + 0.06, 0.01], { at: [GX, (GH + 0.06) / 2, -2.995], color: dark, visualOnly: true }),
        // The frame: two posts, a sill and a head beam split for the chain.
        part.box([0.1, 2.72, 0.14], { at: [GX - GW / 2 - 0.06, 1.36, -2.88] }),
        part.box([0.1, 2.72, 0.14], { at: [GX + GW / 2 + 0.06, 1.36, -2.88] }),
        part.box([GW + 0.22, 0.02, 0.14], { at: [GX, 0.01, -2.88], visualOnly: true }),
        part.box([GW / 2 + 0.08, 0.1, 0.14], { at: [GX - GW / 4 - 0.07, 2.67, -2.88] }),
        part.box([GW / 2 + 0.08, 0.1, 0.14], { at: [GX + GW / 4 + 0.07, 2.67, -2.88] }),
        // Brackets for the three sheaves.
        part.box([0.05, 0.05, 0.2], { at: [XV - SHEAVE, CHAIN_LOW + SHEAVE, -2.9] }),
        part.box([0.05, 0.05, 0.2], { at: [XV + SHEAVE, SY, -2.9] }),
        part.box([0.05, 0.05, 0.2], { at: [GX - SHEAVE, SY, -2.9] }),
      ],
    });

    // --- The pump handle: the big gear on its shaft, the lever out to one side (`out`, -1 left or 1 right). Built at
    // the bottom of its swing, so it is lifted by turning clockwise with the lever on the left, anticlockwise on the
    // right. It reaches each stop in an eighth of a second, so little of a stroke is still to come when the gear is
    // moved to another axle straight after the clicks: with a drive four times as slow, the rest of a stroke the wrong
    // way, swapped onto the other axle, lifts the portcullis up to 7 cm.
    const out = v.lever === 'left' ? -1 : 1;
    const down = -out * LEVER_DOWN;
    const handle = r.body({
      name: 'pump handle', at: z3(H, ZG), rot: [0, 0, down], mass: 2, role: 'worked',
      parts: [
        gear(RH, NH, t.phH - (down * Math.PI) / 180),
        disc(0.07, 0.07),
        disc(0.04, 0.1, { at: [0, 0, ZL - ZG], visualOnly: true }),
        part.box([LEVER, 0.065, 0.035], { at: [(out * LEVER) / 2, 0, ZL - ZG] }),
        part.box([0.18, 0.075, 0.035], { at: [-out * 0.07, 0, ZL - ZG] }),
      ],
    });
    r.hinge(frame, handle, {
      at: z3(H, ZG), axis: [0, 0, 1], stops: [0, 1, 2, 3].map((k) => out * k * STOP || 0), start: 0,
      stiffness: 4000, damping: 150, maxForce: 80,
      handle: { name: 'pump handle', at: [out * (LEVER - 0.13), 0, ZL - ZG + 0.018], normal: [0, 0, 1], look: 'grip' },
    });

    // --- The idlers, on this variant's side: the idler always turned by the big gear, the small idler by the idler.
    // They follow the big gear tightly (a hundredth of a second behind, not a quarter), so no turn of a stroke is
    // left in them to come out through the axle the gear is moved to: swapped quickly, at the default lag, the rest of
    // a stroke the wrong way goes on through the other axle the right way and lifts the portcullis up to 19 cm.
    const TIGHT = { stiffness: 5000, damping: 60 };
    const idler = r.body({ name: 'idler', at: z3(t.idler, ZG), mass: 0.6, role: 'worked', parts: [gear(RI, NI, t.phI), disc(0.05, 0.06)] });
    r.hinge(frame, idler, { at: z3(t.idler, ZG), axis: [0, 0, 1], friction: 0.05, ...TIGHT });
    const small = r.body({ name: 'small idler', at: z3(t.small, ZG), mass: 0.3, role: 'worked', parts: [gear(RS, NS, t.phS), disc(0.04, 0.06)] });
    r.hinge(frame, small, { at: z3(t.small, ZG), axis: [0, 0, 1], friction: 0.05, ...TIGHT });

    // --- The drum gear, with an arm whose pin reaches forward to the drum's dog. It is light, and damped when nothing
    // drives it, so the dog does not fling the pin back: taken out from under a portcullis before the pawl has caught,
    // the gear swings back with the drum for a step, and at 6 kg it would go on another 0.37 radian, a third of a click
    // lost from the next stroke, with nothing to bring it home.
    const PIN_AT = -Math.PI / 2 + 0.25; // where the pin stands when the room is built: just behind the dog
    const driver = r.body({
      name: 'drum gear', at: z3(P, ZG), mass: 1, role: 'worked',
      parts: [
        gear(RP, NP, t.phP), disc(0.045, 0.06), disc(0.03, 0.04, { at: [0, 0, 0.03], visualOnly: true }),
        ...armWithLug(PIN_AT, 0.03, 0.045, [0.08, 0.06, 0.03, 0], steel, 5),
        disc(0.14, 0.03, { unlined: true }), // most of its weight, in a flywheel hidden in the gear
      ],
    });
    r.hinge(frame, driver, { at: z3(P, ZG), axis: [0, 0, 1], friction: 0.5, stiffness: 15000, damping: 100, maxForce: 40 });

    // --- The drum: an arm with the dog, the barrel the chain winds on, and the ratchet wheel in front. It winds
    // clockwise (seen from the room), so the dog stands just clockwise of the pin.
    const DOG_AT = PIN_AT - (LUG + 0.004) / ARM;
    const teeth = 14;
    const drum = r.body({
      name: 'drum', at: z3(P, ZC), mass: 22, role: 'worked', color: iron,
      parts: [
        ...armWithLug(DOG_AT, -0.045, -0.045, [0.045, 0.05, 0.066, 0], iron, 5),
        disc(R_DRUM, 0.07),
        disc(R_DRUM + 0.025, 0.008, { at: [0, 0, -0.039], visualOnly: true }),
        disc(R_DRUM + 0.025, 0.008, { at: [0, 0, 0.039], visualOnly: true }),
        disc(0.022, 0.07, { at: [0, 0, 0.05], color: steel, visualOnly: true }),
        disc(R_WHEEL, 0.024, { at: [0, 0, ZR - ZC] }),
        ...Array.from({ length: teeth }, (_, k) => {
          const a = (k / teeth) * TAU;
          return part.wedge([0.032, 0.026, 0.024], { at: [trig.cos(a) * (R_WHEEL + 0.006), trig.sin(a) * (R_WHEEL + 0.006), ZR - ZC], rot: [0, 0, deg(a) + 90], visualOnly: true });
        }),
      ],
    });

    // --- The pawl beside the ratchet wheel: up, it clears the teeth; dropped in, the drum can wind but not unwind.
    const pv: Vec3 = [P[0] - 0.215, P[1] - 0.05, ZR];
    const pawl = r.body({
      name: 'pawl', at: pv, rot: [0, 0, -40], mass: 0.3, role: 'worked',
      parts: [
        disc(0.03, 0.04),
        part.box([0.1, 0.03, 0.022], { at: [0.055, 0, 0], visualOnly: true }),
        part.wedge([0.03, 0.04, 0.022], { at: [0.11, 0.008, 0], rot: [0, 0, -90], visualOnly: true }),
        part.box([0.1, 0.028, 0.022], { at: [-0.055, 0, 0], visualOnly: true }),
      ],
    });
    const catchJoint = r.hinge(frame, pawl, {
      at: pv, axis: [0, 0, 1], stops: [0, 0.6], start: 0, stiffness: 200, damping: 20, maxForce: 20,
      handle: { name: 'pawl', at: [-0.09, 0, 0.012], normal: [0, 0, 1], look: 'crank' },
    });
    // The ratchet is damped hard. At a damping of 300 the drum, caught by the pawl, comes back a hair past where it was
    // caught, lets go, falls a step and is caught again ten times a second, and the engine's ratchet keeps every hair:
    // even with nothing pressing the pin on the dog, a portcullis hanging on the pawl creeps up a quarter of a
    // millimetre a second. The drum stops where its chain is all paid out with the portcullis on its sill (just past
    // where the room builds it, with the chain 4 mm slack), so a portcullis that drops leaves under a centimetre of
    // slack chain: without the stop the drum would spin on and run out up to 80 cm, with nothing to take it in. The
    // pin, swung right round onto the back of the dog, still pushes the drum up to 0.4 radian past the pawl or the stop
    // while a stroke drives it (the engine holds a drum before each step, and the pin pushes during it), and the drum
    // goes back when the drive lets go: a portcullis hanging on the pawl sinks 2.6 cm and comes back up.
    const winch = r.hinge(frame, drum, {
      at: z3(P, ZC), axis: [0, 0, 1], friction: 0.2, stiffness: 20000, damping: 1000, maxForce: 120,
      limits: [-(TOP + 0.2) / R_DRUM, 0.03],
      ratchet: { dir: -1, pawl: catchJoint, engaged: 1 },
    });

    // --- The loose gear, lying on the right bracket. Set on an axle it turns there and meshes its neighbours: on
    // this variant's side the drum gear and an idler, on the other side the drum gear alone.
    const loose = r.body({
      name: 'loose gear', at: [lowR[0] + 0.06, SHELF + 0.026, -2.73], rot: [-90, 0, 0], mass: 0.6, carry: true,
      parts: [gear(RL, NL, 0, { color: 1 }), disc(0.05, 0.05, { color: 1 })],
    });
    for (const [name, at] of Object.entries(AXLE)) {
      // The teeth of a gear set on an axle interleave with the idler's beside it, or else with the drum gear's.
      const ph = t.axlePhase[name] ?? phase(P, NP, t.phP, at, NL);
      r.seat({ name: `${name} axle`, body: frame, at: z3(at, ZG), rot: [0, 0, deg(ph)], radius: 0.14, accepts: [loose], attach: 'hinge', axis: [0, 0, 1] });
    }

    // --- The portcullis: a grate of timber bars with iron points, and a lifting eye on its head.
    const bars = [-0.45, -0.27, -0.09, 0.09, 0.27, 0.45];
    const gate = r.body({
      name: 'portcullis', at: [GX, GY, ZC], mass: 15, color: timber, linearDamping: 0.5, friction: 0.3,
      parts: [
        part.box([GW, 0.1, 0.06], { at: [0, GH / 2 - 0.05, 0] }),
        part.box([GW, 0.06, 0.05], { at: [0, 0.12, 0] }),
        part.box([GW, 0.06, 0.05], { at: [0, -GH / 2 + 0.18, 0] }),
        ...bars.map((x) => part.box([0.055, GH - 0.1, 0.045], { at: [x, 0.05, 0] })),
        ...bars.map((x) => part.hull([[-0.027, 0, -0.022], [0.027, 0, -0.022], [-0.027, 0, 0.022], [0.027, 0, 0.022], [0, -0.1, 0]], { at: [x, -GH / 2 + 0.1, 0], color: iron, visualOnly: true })),
        part.box([0.03, 0.09, 0.03], { at: [-0.035, GH / 2 + 0.04, 0], color: iron }),
        part.box([0.03, 0.09, 0.03], { at: [0.035, GH / 2 + 0.04, 0], color: iron }),
        part.box([0.1, 0.03, 0.03], { at: [0, GH / 2 + 0.085, 0], color: iron }),
      ],
    });
    const lift = r.slide(frame, gate, { at: [GX, GY, ZC], axis: [0, 1, 0], limits: [0, TOP], friction: 4 });

    // The chain: off the drum's underside, right to the first sheave, up beside the frame, across the top and down.
    // It is built 4 mm slack, with the portcullis standing on its sill; the first stroke takes that in.
    const S = SHEAVE;
    const run: Vec3[] = [
      [P[0], CHAIN_LOW, ZC], [XV - S, CHAIN_LOW, ZC], [XV, CHAIN_LOW + S, ZC], [XV, SY, ZC], [XV + S, SY + S, ZC],
      [GX - S, SY + S, ZC], [GX, SY, ZC], [GX, EYE, ZC],
    ];
    const span = run.slice(1).reduce((n, q, k) => n + trig.hypot(q[0] - run[k][0], q[1] - run[k][1], q[2] - run[k][2]), 0);
    r.cable({
      name: 'chain',
      points: run.map((q, k) => [k === run.length - 1 ? gate : r.room, q]),
      length: span + 0.004,
      drum: { joint: winch, radius: -R_DRUM },
    });

    // The sheaves turn with the chain.
    const sheaves: [Vec3, number][] = [[[XV - S, CHAIN_LOW + S, ZC], -1], [[XV + S, SY, ZC], 1], [[GX - S, SY, ZC], 1]];
    sheaves.forEach(([at, sign], k) => {
      const wheel = r.body({
        name: `sheave ${k + 1}`, at, mass: 0.2, color: steel,
        parts: [disc(S - 0.012, 0.03), disc(S + 0.012, 0.006, { at: [0, 0, 0.02], visualOnly: true }), disc(S + 0.012, 0.006, { at: [0, 0, -0.02], visualOnly: true })],
      });
      r.couple(lift, r.hinge(frame, wheel, { at, axis: [0, 0, 1], friction: 0.05 }), sign / S);
    });

    // A stroke settles about half a centimetre short of what the drum winds, so four reach the frame's head, where
    // the portcullis's slide stops it; with the gear taken out a few tenths of a second after each stroke they reach
    // 96 or 97 cm. The outline sits 2.5 cm under the full climb and takes the portcullis anywhere from 6.5 cm under it
    // up to the frame's head. Three strokes reach 76 cm.
    r.goal(r.outline(gate, { at: [GX, GY + CLIMB - 0.025, ZC], vertical: 0.04 }));
  },
});
