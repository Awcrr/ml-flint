//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stacked drums: one crank winds two loads at once, and which coupling goes where decides everything.
//
// A crank turns a vertical shaft with two drums stacked on it, either way from the start. Neither drum is fixed to
// the shaft: each is joined to it only through whatever coupling sits in the gap on top of it, round the shaft's
// keys. One drum winds a light shutter on the left, which reaches its stop after four turns; the other winds a heavy
// portcullis on the right, which reaches its lintel after twelve. Each cable runs off its drum's barrel to a sheave
// beside it, up to the ceiling and across to its load. Neither load has a pawl, so a load holds only as long as its
// coupling does. On the bench lie a dog coupling, whose square jaws drop between the square dogs of a drum's crown
// and lock the drum to the shaft, and a friction clutch, whose lined pads rest by its weight on a drum's face and
// drag the drum round until the drum pulls back harder than that. The clutch carries the shutter easily but slips
// under the portcullis.
//
// So the clutch belongs on the light load that finishes first: once the shutter is up, the clutch slips and
// lets the shaft turn on, holding the shutter where it is, while the dog winds the portcullis the whole way.
// Swapped round (the trap, choosing the clutch to spare the crank the heavy portcullis), the clutch slips
// under the portcullis at once, and the dog stalls the crank as soon as the shutter is up. A coupling set
// in picks up from wherever its drum stands, and lifting one out lets its load run back down.
//
// Variants: which drum winds which load, and which way the crank winds them. The loads and their turns, the drums,
// the couplings and the crank are the same in all three; only the cables change.
//   v0: the upper drum winds the shutter and the lower the portcullis, both wound in by the crank's left clicks:
//       the clutch in the upper gap, the dog in the lower, twelve left clicks.
//   v1: the cables swapped between the drums, so the lower drum winds the shutter and the upper the portcullis:
//       the clutch in the lower gap, the dog in the upper, twelve left clicks.
//   v2: as v1, but both cables wound round their barrels the other way, so the crank's right clicks wind them in:
//       the clutch in the lower gap, the dog in the upper, twelve right clicks.
// So knowing that the clutch goes on the light load that finishes first is not the answer: which drum that is, and
// which way the crank winds, are found in the room. One variant's solution played on another either puts the clutch
// under the portcullis, where it slips at once while the dog lifts the shutter four turns and stalls the crank, or
// cranks the wrong way, where the dog's drum, its load resting on its sill, stalls the crank within 50 degrees and
// it springs back, while the clutch only slips: the portcullis never leaves its sill. Nothing but the answer opens
// any variant: only the dog holds the portcullis up, so the dog has to end on the portcullis's drum, the clutch then
// on the shutter's to hold it, and the crank has to turn the way that winds them. A player tells the variants apart
// by looking, at which drum's cable runs off to its sheave on the left and up to the shutter (the sheaves stand at
// the two drums' heights, the left one at the upper drum's in v0 and at the lower's in v1 and v2), and by trying,
// cheaply and undoably, for the way the cables are wound: one click with a coupling set in shows it, the load rising
// the right way, while the wrong way the dog stalls the crank at once and the clutch only slips. Each cable leaves
// its barrel on the side that turns away from its sheave as the shaft winds, the front or the back, but the barrels
// sit under the drums' faces, out of sight from where a player stands, so the way is found by turning the crank.
//
// Physics. The couplings are set square to the shaft's keys and drop onto the drum, so they go in at any angle the drum
// happens to stand: the clutch's pads land on the face, and the dog's jaws ride on the crown until a gap comes round
// and they fall in. The crown is a body of its own, welded to the drum, so that it can be slick (the jaws never hang on
// it) while the face it stands on grips. The keys are slick too, so the clutch's whole weight bears on the face: it
// slips at about 2.2 N m, as much as 14 kg on the cable, between the shutter's 0.8 and the portcullis's 6.2; the crank
// gives 13. The pads sit on one round face, with no seams to snag. The drums are heavy, so the clutch holds the shutter
// without creeping, and the crank turns slowly enough that the clutch hardly slips while it lifts. The cable to a load
// stretches under the crank's full torque, so each drum's turns are stopped where its load meets its stop by a slack
// line on its barrel that goes taut there; another stops it where its cable would run out with the load down, so a drum
// turned back never pays out slack nobody can see. Both lines wind the way their drum's cable does, so turned the wrong
// way a drum stops within 18 degrees, and the crank, with the dog's play in the crown, within 50. The crank's stops run
// forty turns either way from the start. The two drums are alike, so a load lifts the same on either: in v1 the dog in
// the upper gap winds the portcullis, and the clutch in the lower carries the shutter, just as in v0. The shaft runs
// through the upper drum in a bearing with a trace of friction: a passive joint with no friction at all locks solid.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const XC = -0.3, ZS = -1.9; // the shaft's axis
const LEAD = 0.36; // the lead sheaves beside the drums
const RW = 0.1 / (2 * Math.PI); // each drum winds 10 cm of cable a turn
const SLACK = 0.01; // each cable hangs a centimetre slack, so a load resting on its stop leaves its drum free
const CB_L = 0.45, CB_U = 1.15; // the drums' faces
const CROWN = 0.04; // height of the crown's dogs above the face
const DROP = 0.016; // a coupling is set down this far above the crown and drops onto it
const BORE = 0.026; // the couplings' bore, round the shaft (0.016) and its keys (out to 0.11)
const SHUTTER_TURNS = 4, PORT_TURNS = 12; // each load meets its stop after this many turns of its drum
const SHUTTER_RISE = SHUTTER_TURNS * 0.1 - SLACK, PORT_RISE = PORT_TURNS * 0.1 - SLACK;
// The shutter (left) and the portcullis (right), each in front of an opening in the back wall.
const XSH = -2.15, ZSH = -2.86, SH: Vec3 = [0.8, 0.5, 0.04], SH_Y = 1.25;
const XP = 0.95, ZP = -2.8, PW = 1.1, PH = 1.25, P_Y = 0.63;
const SHAFT_TOP = 1.46;
const IRON = '#5e5a57', JAW = 3, LINING = '#8a5f3c', WOOD = '#d7a464';

/** A sector of a ring about the local y axis, as convex pieces no wider than `step` degrees. Positive angles
 * turn the way a positive hinge does. */
function sector(r0: number, r1: number, a0: number, a1: number, y0: number, y1: number, o: { color?: number | string; visualOnly?: boolean; step?: number } = {}): PartDef[] {
  const n = Math.max(1, Math.ceil((a1 - a0) / (o.step ?? 30) - 1e-9));
  const out: PartDef[] = [];
  for (let i = 0; i < n; i++) {
    const b0 = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, b1 = ((a0 + ((a1 - a0) * (i + 1)) / n) * Math.PI) / 180;
    const pts: Vec3[] = [];
    for (const r of [r0, r1]) for (const b of [b0, b1]) for (const y of [y0, y1]) pts.push([r * trig.cos(b), y, -r * trig.sin(b)]);
    out.push(part.hull(pts, { color: o.color, visualOnly: o.visualOnly }));
  }
  return out;
}
/** A ring with slots for the shaft's two keys (at 0 and 180 degrees, 28 degrees wide; the keys are 20). */
const slotted = (r0: number, r1: number, y0: number, y1: number, color?: number | string) =>
  [0, 180].flatMap((a) => sector(r0, r1, a + 14, a + 166, y0, y1, { color, step: 40 }));
/** Euler angles (degrees) that turn a part's local y axis onto `n`. */
function yTo(n: Vec3): Vec3 {
  const l = trig.hypot(...n), [x, y, z] = n.map((v) => v / l);
  return [(trig.atan2(z, y) * 180) / Math.PI, 0, (-trig.asin(x) * 180) / Math.PI];
}
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unit = (a: Vec3): Vec3 => { const l = trig.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const pathLength = (pts: Vec3[]) => pts.slice(1).reduce((s, p, i) => s + trig.hypot(...sub(p, pts[i])), 0);

/** A version of the room: the drum whose cable runs to the shutter (the other drum's runs to the portcullis), and the
 * way the shaft turns to wind both cables in, +1 as the crank's left clicks turn it, -1 as its right clicks do. */
interface Variant { shutter: 'upper' | 'lower'; wind: 1 | -1 }
const VARIANTS: Variant[] = [
  { shutter: 'upper', wind: 1 }, // the upper drum winds the shutter
  { shutter: 'lower', wind: 1 }, // the cables swapped between the drums
  { shutter: 'lower', wind: -1 }, // swapped, and both cables wound round their drums the other way
];
const CRANK_TURNS = 40; // the crank's stops, each way from the start

export default defineRoom<Variant>({
  id: 'slip-where-it-stops',
  number: 132,
  title: 'Stacked drums',
  group: 'Ratchets and clutches',
  abilities: ['combined-mechanisms'],
  goal: 'Raise the shutter and the portcullis to their outlines.',
  notes: 'The crank turns the shaft; each drum turns only through the coupling set on top of it. The dog\'s square jaws drop between the crown\'s dogs. The clutch\'s lined pads rest on the drum\'s face and drag it round by the clutch\'s weight. The shutter is light, the portcullis heavy, and neither has a pawl.',
  palette: 'orchard',
  size: [7, 3.2, 6],
  spawn: { at: [-0.2, 1.0], look: [-0.35, 1.1, -2.0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // The clutch on the shutter's drum, the dog on the portcullis's, and the crank the way that winds them.
    const clutchFace = v.shutter === 'upper' ? CB_U : CB_L, dogFace = v.shutter === 'upper' ? CB_L : CB_U;
    return [
      { take: 'clutch' },
      { put: 'clutch', at: [XC + 0.06, clutchFace, ZS + 0.06] },
      { take: 'dog' },
      { put: 'dog', at: [XC + 0.06, dogFace, ZS + 0.06] },
      { click: 'crank', times: PORT_TURNS * v.wind },
    ];
  },
  build(r, v) {
    // The shaft: a rod with a pair of keys in each gap, a handwheel on top and the crank on that, which turns it
    // forty turns either way from the start.
    const sy = 0.85, bottom = CB_L + 0.015;
    const keys = (cb: number) => [0, 180].flatMap((a) => sector(0.015, 0.095, a - 10, a + 10, cb + CROWN + 0.008 - sy, cb + CROWN + 0.13 - sy, { color: IRON }));
    const shaft = r.body({
      name: 'shaft', at: [XC, sy, ZS], mass: 4, role: 'worked', friction: 0,
      parts: [
        part.cylinder(0.016, SHAFT_TOP - bottom, { at: [0, (SHAFT_TOP + bottom) / 2 - sy, 0], color: IRON }),
        part.cylinder(0.16, 0.03, { at: [0, SHAFT_TOP - 0.015 - sy, 0] }),
        ...[0, 60, 120].map((a) => part.box([0.3, 0.012, 0.02], { at: [0, SHAFT_TOP + 0.006 - sy, 0], rot: [0, a, 0], visualOnly: true })),
        ...keys(CB_L), ...keys(CB_U),
      ],
    });
    r.hinge(r.room, shaft, {
      at: [XC, sy, ZS], axis: [0, 1, 0], stops: Array.from({ length: 2 * CRANK_TURNS + 1 }, (_, i) => (i - CRANK_TURNS) * 2 * Math.PI), start: CRANK_TURNS,
      stiffness: 300, damping: 250, maxForce: 13,
      handle: { name: 'crank', at: [0, SHAFT_TOP + 0.012 - sy, 0], normal: [0, 1, 0], look: 'crank' },
    });

    // The drums: a lined face on top with a crown of six square dogs standing on it, the barrel the cable winds
    // on, and a heavy rim below. The crown is a body of its own, slick, welded to the drum.
    const drum = (name: string, cb: number) => {
      const d = r.body({
        name, at: [XC, cb, ZS], mass: 5, role: 'worked', friction: 1,
        parts: [
          part.cylinder(0.21, 0.025, { at: [0, -0.0125, 0], color: LINING }),
          part.cylinder(0.22, 0.02, { at: [0, -0.16, 0] }),
          part.cylinder(0.22, 0.014, { at: [0, -0.032, 0], visualOnly: true }),
          part.cylinder(0.022, 0.11, { at: [0, -0.094, 0], visualOnly: true, color: IRON }),
        ],
      });
      const crown = r.body({
        name: `${name} crown`, at: [XC, cb, ZS], mass: 1, role: 'worked', friction: 0, color: JAW,
        parts: [0, 1, 2, 3, 4, 5].flatMap((k) => sector(0.06, 0.12, 60 * k - 15, 60 * k + 15, 0, CROWN)),
      });
      r.weld(d, crown);
      const j = r.hinge(r.room, d, { at: [XC, cb, ZS], axis: [0, 1, 0], friction: 0.1 });
      return { d, j, yb: cb - 0.094 };
    };
    const upper = drum('upper drum', CB_U);
    const lower = drum('lower drum', CB_L);
    // The shaft runs through the upper drum in a free bearing (friction 0 would lock it).
    r.hinge(shaft, upper.d, { at: [XC, CB_U, ZS], axis: [0, 1, 0], friction: 0.0001 });
    // The drum whose cable runs to the shutter, on the left, and the one whose cable runs to the portcullis, on the
    // right. A cable leaves its barrel on the side that turns away from its lead sheave as the shaft winds: wound by
    // left clicks, the front for the shutter's, which runs left, and the back for the portcullis's; by right clicks,
    // the other way round.
    const shutterDrum = v.shutter === 'upper' ? upper : lower, portcullisDrum = v.shutter === 'upper' ? lower : upper;
    /** How far in front of the shaft's axis a cable running toward -x or +x leaves its barrel. */
    const leavesAt = ({ toward }: { toward: -1 | 1 }) => -toward * v.wind * RW;
    const shutterLeadZ = ZS + leavesAt({ toward: -1 }), portcullisLeadZ = ZS + leavesAt({ toward: 1 });

    // The frame: a post behind the shaft, an arm to the shaft's top bearing, an arm under the upper drum,
    // and a pedestal under the lower drum.
    const zPost = ZS - 0.35;
    // A lead sheave's arm: out from the post, then forward to the sheave's hub, which stands in from the cable's corner
    // and above it (see the sheaves, below), ending on the sheave's back face.
    const hubIn = 0.045 / Math.SQRT2;
    const leadArm = ({ side, y, leadZ }: { side: -1 | 1; y: number; leadZ: number }): PartDef[] => {
      const hubX = side * (LEAD - hubIn), forward = leadZ - 0.0125 - zPost;
      return [
        part.box([LEAD - hubIn, 0.04, 0.04], { at: [hubX / 2, y + hubIn, 0], visualOnly: true }),
        part.box([0.03, 0.03, forward], { at: [hubX, y + hubIn, forward / 2], visualOnly: true }),
      ];
    };
    r.body({
      at: [XC, 0, zPost], fixed: true,
      parts: [
        part.box([0.12, SHAFT_TOP - 0.04, 0.1], { at: [0, (SHAFT_TOP - 0.04) / 2, 0] }),
        part.box([0.3, 0.04, 0.24], { at: [0, 0.02, 0.05] }),
        part.box([0.06, 0.04, ZS - zPost + 0.02], { at: [0, SHAFT_TOP - 0.06, (ZS - zPost) / 2 - 0.01], visualOnly: true }),
        part.cylinder(0.04, 0.05, { at: [0, SHAFT_TOP - 0.06, ZS - zPost], visualOnly: true }),
        part.box([0.06, 0.04, ZS - zPost + 0.02], { at: [0, CB_U - 0.2, (ZS - zPost) / 2 - 0.01], visualOnly: true }),
        part.cylinder(0.04, 0.05, { at: [0, CB_U - 0.2, ZS - zPost], visualOnly: true }),
        ...leadArm({ side: -1, y: shutterDrum.yb, leadZ: shutterLeadZ }),
        ...leadArm({ side: 1, y: portcullisDrum.yb, leadZ: portcullisLeadZ }),
      ],
    });
    r.cylinder({ at: [XC, (CB_L - 0.19) / 2, ZS], radius: 0.15, height: CB_L - 0.19, fixed: true });

    // The shutter, in guides in front of a window, and the stop over it.
    const shutter = r.body({
      name: 'shutter', at: [XSH, SH_Y, ZSH], mass: 5, color: WOOD, friction: 0.3,
      parts: [
        part.box(SH),
        ...[-0.25, 0, 0.25].map((x) => part.box([0.012, SH[1] - 0.04, 0.006], { at: [x, 0, SH[2] / 2 + 0.003], color: '#b98a50', visualOnly: true })),
        part.box([0.05, 0.03, 0.02], { at: [0, SH[1] / 2 + 0.015, 0], color: IRON }),
      ],
    });
    r.slide(r.room, shutter, { at: [XSH, SH_Y, ZSH], axis: [0, 1, 0], limits: [0, SHUTTER_RISE + 0.003], friction: 80 });
    const shTop = SH_Y + SH[1] / 2 + SHUTTER_RISE;
    r.body({
      at: [XSH, 0, -2.95], fixed: true,
      parts: [
        ...[-1, 1].map((s) => part.box([0.05, shTop + 0.07 - 0.95, 0.16], { at: [s * (SH[0] / 2 + 0.035), (shTop + 0.07 + 0.95) / 2, 0.08] })),
        ...[-1, 1].map((s) => part.box([SH[0] / 2 + 0.01, 0.05, 0.16], { at: [s * (SH[0] / 4 + 0.055), shTop + 0.034, 0.08] })),
        part.box([SH[0] + 0.12, 0.04, 0.2], { at: [0, SH_Y - SH[1] / 2 - 0.022, 0.1] }),
        part.box([0.62, 0.3, 0.004], { at: [0, 1.215, 0.0], color: '#cfe6ee', visualOnly: true }),
        part.box([0.62, 0.02, 0.008], { at: [0, 1.215, 0.004], color: '#ffffff', visualOnly: true }),
        part.box([0.02, 0.3, 0.008], { at: [0, 1.215, 0.004], color: '#ffffff', visualOnly: true }),
      ],
    });

    // The portcullis: a heavy iron grille between two posts, in front of a low arch, with its lintel above.
    const bars: PartDef[] = [];
    for (let i = 0; i < 6; i++) bars.push(part.box([0.035, PH, 0.035], { at: [-PW / 2 + 0.06 + (i * (PW - 0.12)) / 5, 0, 0] }));
    for (const y of [-0.45, 0, 0.45]) bars.push(part.box([PW, 0.05, 0.03], { at: [0, y, 0.02] }));
    bars.push(part.box([PW, 0.06, 0.04], { at: [0, PH / 2 - 0.03, 0] }));
    bars.push(part.box([0.06, 0.04, 0.03], { at: [0, PH / 2 + 0.02, 0] }));
    const port = r.body({ name: 'portcullis', at: [XP, P_Y, ZP], mass: 40, color: IRON, friction: 0.3, parts: bars });
    r.slide(r.room, port, { at: [XP, P_Y, ZP], axis: [0, 1, 0], limits: [0, PORT_RISE + 0.003], friction: 500 });
    const pTop = P_Y + PH / 2 + PORT_RISE;
    r.body({
      at: [XP, 0, ZP], fixed: true, color: '#c9b79a',
      parts: [
        ...[-1, 1].map((s) => part.box([0.07, pTop + 0.15, 0.14], { at: [s * (PW / 2 + 0.055), (pTop + 0.15) / 2, 0] })),
        ...[-1, 1].map((s) => part.box([PW / 2 - 0.03, 0.12, 0.14], { at: [s * (PW / 4 + 0.045), pTop + 0.065, 0] })),
        part.box([0.86, 1.0, 0.004], { at: [0, 0.5, -0.155], color: '#3b2f28', visualOnly: true }),
        part.box([0.98, 0.08, 0.02], { at: [0, 1.04, -0.15], visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.06, 1.0, 0.02], { at: [s * 0.46, 0.5, -0.15], visualOnly: true })),
      ],
    });

    // The cables, over sheaves: from the shutter's drum to the shutter, from the portcullis's drum to the portcullis.
    // In v0, from the front of the upper drum and from the back of the lower one.
    const shutterPts: Vec3[] = [[XC, shutterDrum.yb, shutterLeadZ], [XC - LEAD, shutterDrum.yb, shutterLeadZ], [XC - LEAD, 3.0, shutterLeadZ], [XSH, 3.0, ZSH], [XSH, SH_Y + SH[1] / 2 + 0.03, ZSH]];
    const portPts: Vec3[] = [[XC, portcullisDrum.yb, portcullisLeadZ], [XC + LEAD, portcullisDrum.yb, portcullisLeadZ], [XC + LEAD, 3.06, portcullisLeadZ], [XP, 3.06, ZP], [XP, P_Y + PH / 2 + 0.04, ZP]];
    r.cable({ points: shutterPts.map((p, i) => [i === 4 ? shutter : r.room, p]), length: pathLength(shutterPts) + SLACK, drum: { joint: shutterDrum.j, radius: v.wind * RW } });
    r.cable({ points: portPts.map((p, i) => [i === 4 ? port : r.room, p]), length: pathLength(portPts) + SLACK, drum: { joint: portcullisDrum.j, radius: v.wind * RW } });
    // Each drum stops turning where its load meets its stop, and where its cable runs out with the load down:
    // lines on its barrel go taut there.
    for (const [dd, rise] of [[shutterDrum, SHUTTER_RISE], [portcullisDrum, PORT_RISE]] as const) {
      const ends: [null, Vec3][] = [[r.room, [XC, dd.yb, ZS]], [r.room, [XC, dd.yb + 0.001, ZS]]];
      r.cable({ points: ends, length: 0.001 + SLACK + rise, drum: { joint: dd.j, radius: v.wind * RW } });
      r.cable({ points: ends, length: 0.001 + SLACK / 2, drum: { joint: dd.j, radius: -v.wind * RW } });
    }
    // The sheaves: the lead sheaves beside the drums on the frame's arms, the rest hung from the ceiling.
    const sheaves: PartDef[] = [];
    for (const pts of [shutterPts, portPts]) {
      for (let i = 1; i <= 3; i++) {
        const a = unit(sub(pts[i - 1], pts[i])), b = unit(sub(pts[i + 1], pts[i]));
        const n = cross(a, b), inward = unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
        const c: Vec3 = [pts[i][0] + 0.045 * inward[0], pts[i][1] + 0.045 * inward[1], pts[i][2] + 0.045 * inward[2]];
        sheaves.push(part.cylinder(0.05, 0.025, { at: c, rot: yTo(n), color: 2, visualOnly: true }));
        if (c[1] > 2) sheaves.push(part.box([0.03, 3.2 - c[1], 0.03], { at: [c[0], (c[1] + 3.2) / 2, c[2]], visualOnly: true }));
      }
    }
    r.body({ at: [0, 0, 0], fixed: true, parts: sheaves });

    // The couplings, on a table: the dog, all square jaws, and the clutch, a heavy disc on lined pads.
    r.body({
      at: [-1.3, 0, -1.25], fixed: true, color: '#b48a5e',
      parts: [
        part.box([0.9, 0.05, 0.55], { at: [0, 0.695, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => part.box([0.05, 0.67, 0.05], { at: [x * 0.4, 0.335, z * 0.22] })),
      ],
    });
    r.body({
      name: 'dog', at: [-1.53, 0.722, -1.25], mass: 3.5, carry: true, friction: 0, color: JAW,
      parts: [
        ...[0, 1, 2, 3, 4, 5].flatMap((k) => sector(0.065, 0.115, 30 + 60 * k - 10, 30 + 60 * k + 10, 0, 0.038)),
        ...slotted(BORE, 0.12, 0.038, 0.078),
        ...slotted(BORE, 0.07, 0.078, 0.128),
      ],
    });
    r.body({
      name: 'clutch', at: [-1.05, 0.722, -1.25], mass: 2.8, carry: true, friction: 0, color: 4,
      parts: [
        ...[0, 1, 2, 3, 4, 5].flatMap((k) => sector(0.135, 0.19, 60 * k - 10, 60 * k + 10, 0, 0.055, { color: LINING })),
        ...slotted(BORE, 0.125, 0.05, 0.09),
        ...sector(0.125, 0.2, 0, 360, 0.05, 0.09),
        ...slotted(BORE, 0.07, 0.09, 0.13),
      ],
    });

    // The gaps the couplings go in, round the shaft's keys on top of each drum. Each piece goes in square to
    // the keys, wherever the shaft stands, and drops onto the drum.
    r.seat({ name: 'upper gap', body: shaft, at: [XC, CB_U + CROWN + DROP, ZS], radius: 0.22 });
    r.seat({ name: 'lower gap', body: shaft, at: [XC, CB_L + CROWN + DROP, ZS], radius: 0.22 });

    r.goal(
      r.outline(shutter, { at: [XSH, SH_Y + SHUTTER_RISE, ZSH] }),
      r.outline(port, { at: [XP, P_Y + PORT_RISE, ZP], vertical: 0.045 }),
    );
  },
});
