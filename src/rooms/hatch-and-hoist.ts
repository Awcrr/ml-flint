//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch and hoist: a floor hatch whose screw stands without its crank, a hoist beside it, and a workshop of machines
// that each have theirs.
//
// An oak hatch, 1 m square and 25 kg, lies shut on a low coaming over a dark opening, hinged along its back edge. To
// its right stands its screw: a gearbox on an iron column, the end of its shaft standing bare out of the gearbox's
// front, and down the column a screw that turns a worm wheel on the axle of an iron arm beside the hatch. The arm lies
// under a lug on the hatch's side and lifts it by the lug, 88 degrees in 8 quarter turns of the shaft; a worm holds
// its load, so nothing but the shaft moves the arm. Past upright the hatch leans back 2 degrees onto two stops behind
// its hinge. Its outline stands upright, 6 degrees either way. At the hatch's back left corner a hoist: a timber post,
// a jib that slews round it in seven stops, and on the post's front a drum, its crank on a square shaft end, that
// winds the cable in 7.9 cm a quarter turn and pulls at most 500 N, up to the post's crown and out along the jib over
// its sheave to a hook resting on a peg. The hook goes on the peg, on a ring at the hatch's front edge, or on an eye at
// the tip of the screw's arm. Front right a grindstone, its crank on a hexagonal shaft end; front left a forge blower,
// its crank on a triangular one, a fan before its case and a pipe back to the hearth. On the back wall a spare crank
// hangs on a nail. Every crank is an iron disc with its bore on its face and its arm and knob out past its rim; it
// lifts off its shaft, goes on any shaft whose end passes its bore, and turns the shaft it is on: where the crank sits
// on a shaft, the shaft's end shows through it, square, hexagonal or triangular. That is v0; the variants (below)
// change the shape of the hatch's shaft end.
//
// The crux: a working part of one machine is the missing part of another. The hatch's shaft end is square, and the
// only crank with a square bore is the hoist's, turning the hoist's drum. Take it off the drum, put it on the hatch's
// shaft and crank 8 quarter turns: the arm lifts the hatch to 87 degrees, in its outline.
//
// The box: each machine has its own crank and the hatch's is missing, so the hatch must be opened by something else,
// and the hoist beside it, whose hook reaches the hatch's ring, is plainly that. The trap is the hoist on the ring, a
// near miss tuned over many settings: each click lifts the hatch about 5 degrees until the hoist stalls, and where it
// stalls depends on the jib. At its seven stops, from the front round toward the hinge, the hatch stops at 36, 41,
// 43, 48 (where the jib starts), 55, 63 and 72 degrees; the outline wants 84. Far round, the cable pulls the hatch
// sideways and forward as much as up and the drum stalls at its 500 N with the hook well below the sheave; nearer
// the hinge it pulls more nearly up, and at the last stop the hook comes right up under the sheave, the drum fully
// wound. The jib is too low for more (its sheave 1.16 m over the hinge, with a 1 m hatch on the ring), and it cannot
// swing over or behind the hinge, where it would haul the hatch upright: at its last stop the sheave is 35 cm in
// front of the hinge.
//
// The decoys. The spare crank on its nail looks like the hatch's lost handle, hung up near it: its bore is a round
// hole 2.8 cm across, which fits the nail and no shaft end (the square is 5 cm a side). The two machine cranks whose
// bores are the wrong shape look as useful: a square end does not pass a hexagonal or triangular bore of its size, nor
// either of those a square one. Aimed at the hatch's shaft, each of these goes down loose on top of the gearbox, and
// its clicks turn nothing. The key piece is in use as something else, not laid out with the answer: each crank works
// its own machine (the hoist's winds the drum, the grindstone's turns the stone, the blower's spins the fan), and the
// hoist's is the one the trap needs. The false insight is to lift the arm instead of the hatch: the hook on the eye at
// the arm's tip, the hoist takes up its slack and stalls, and the arm, held by its worm, does not move. And with the
// hook left on the ring, the hoist wound up, and the right crank on the hatch's shaft (v1 and v2, where the hoist keeps
// its crank), the hoist holds the hatch: it stops at 77 degrees against the taut cable until the hoist is cranked back
// or the hook taken off, and then opens.
//
// Variants: the hatch's shaft end changes shape, and so which machine lends its crank.
//   v0  square       the hoist's crank, off the drum      take it, put it on the hatch's shaft, crank 8 quarter turns
//   v1  hexagonal    the grindstone's crank                as v0, with that crank
//   v2  triangular   the blower's crank                    as v0, with that crank
// The machines, their cranks, the spare, the trap and the false insight are the same in all three. A player tells
// them apart by looking (the hatch's shaft end against the ends showing through the three cranks) or by trying (the
// hatch's shaft takes only the crank that fits; the others go down beside it). No variant's answer opens another:
// each puts a crank on the hatch's shaft that does not fit it. Played one after another without a reset, in any of the
// six orders, the answers open each variant only on its own.
//
// Why it is built so. A clicked joint on a piece the player carries breaks (its parts fly apart when it is set down),
// so a crank carries no joint. Its handle works a clicked spindle of its own, hidden under the floor (a quarter turn
// a stop, 240 stops), and each shaft a crank can sit on follows that crank's spindle through a coupling clutched on
// the shaft's seat, which is out while the seat is empty. A seat takes only the cranks whose bore its end passes, so
// a seat's coupling is driven by the crank in it and no other. So a crank on a shaft is a handle turning that shaft,
// and a crank anywhere else turns nothing. The arm lifts the hatch by contact, so the hoist can lift the hatch off
// it (the near miss), and the arm is on a worm, so the hoist cannot lift the arm (the false insight). The arm stops
// at 88 degrees, where the hatch rests on it; cranked fast (Shift), the arm's stop flings the hatch over upright, so
// stops behind the hinge catch it at 92, inside the outline too. The drum stops winding with the hook's eye 8 cm under
// the sheave rather than jamming the hook against it. The jib holds its stop hard (10 kN m): held at 300 N m the
// cable would drag it round over the ring, and every stop give 72 degrees. The arm pushes with up to 3 kN m, far more
// than the hoist can hold back, but a drum held by its crank does not pay out, hence the stall at 77.
//
// One thing the core does that a player may meet: a crank whose shaft cannot turn on (the arm at its end, the drum
// stalled) still winds its spindle on, so as many clicks back then turn nothing before the shaft turns back.

import { defineRoom, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;
const QUARTER = Math.PI / 2;

type Drive = 'square' | 'hex' | 'tri';

const IRON = '#4f565e', STEEL = '#9aa2aa', DARK = '#1d1a18', OAK = '#9a6b3f', TIMBER = '#7a5a3a', STONE = '#b8b2a6';
const BRASS = '#b08d3c', BRICK = '#9c5a45';

// The floor hatch: an oak leaf 1 m square, hinged along its back edge at its top face, lying on a low coaming.
const ZH = -1.5; // the hinge line
const COAM = 0.08; // the coaming's height
const LT = 0.06; // the leaf's thickness
const YH = COAM + LT; // the hinge axis, along the leaf's top back edge
const LW = 1.0, LL = 1.0; // the leaf's width (x) and length (z)
const LEAN = deg(92); // past upright, the leaf leans back on its stops
const OPEN = deg(88); // how far the screw's arm lifts
const TURNS = 8; // quarter turns of a crank on the hatch's shaft to lift the arm that far
const XA = LW / 2 + 0.05; // the arm, beside the leaf's right edge
const XS = 0.8; // the hatch's screw and shaft
const YS = 0.86; // the hatch's shaft
const ZS = ZH + 0.26; // the front face of the hatch's gearbox

// Drive ends, standing out from a shaft's collar, and the cranks that go on them.
const STUB = 0.055; // through a crank's disc, and 3 mm proud of its face
const SQ = 0.05; // a square end's side
const HEX = 0.03; // a hexagonal end's corners from its middle (5.2 cm across the flats)
const TRI = 0.042; // a triangular end's corners from its middle (7.3 cm a side)
const NAIL = 0.009;
const DISC = 0.075, DISC_T = 0.052; // a crank's disc, its arm and knob out past its rim
const COLLAR = 0.03; // a shaft's collar, which a crank's disc rests against
const ON = COLLAR + DISC_T / 2; // from a shaft's shoulder to the middle of a crank on it

// The hoist: a post at the hatch's back left corner with a jib that slews round it, a drum on its front.
const PX = -1.05, PZ = -1.55;
const HJ = 1.3; // the jib's underside
const RJ = 1.05; // from the post's axis to the jib's sheave
const RD = 0.05; // the drum's radius
const YD = 0.85; // the drum's axle
const ZD = PZ + 0.12; // the drum's middle
const SLEW = [84, 72, 62, 52, 42, 32, 22]; // the jib's stops: its heading, degrees from +x round toward +z
const HEAD = 3; // the stop it starts at
const EXIT: Vec3 = [PX + RD, YD, ZD]; // where the cable leaves the drum
const CROWN: Vec3 = [PX, HJ + 0.04, PZ]; // the crown of the post, on the slewing axis
const CABLE = 3.1; // long enough to reach the ring from the jib's farthest stop
// The drum winds in until the hook's eye is 8 cm under the sheave.
const FIXED = trig.hypot(EXIT[0] - CROWN[0], EXIT[1] - CROWN[1], EXIT[2] - CROWN[2]) + trig.hypot(RJ - 0.06, 0.04) + 0.12;
const WOUND = (CABLE - FIXED - 0.08) / RD;
const PEG: Vec3 = [PX + 0.15, 1.03, PZ]; // the hook's peg on the post

// The grindstone, front right, and the blower, front left; the spare crank's nail on the back wall.
const GX = 2.0, GZ = 0.1, GY = 0.78;
const BX = -2.15, BZ = 0.0, BY = 0.8;
const NX = 1.6, NY = 1.35, NZ = -2.94;

// A drive end's cross-section, drawn along z from z0 to z1 (in a body's frame, centred on x, y).
function drivePart(shape: Drive | 'round', grow: number, z0: number, z1: number, at: [number, number], o: { color?: string; visualOnly?: boolean; unlined?: boolean } = {}): PartDef {
  const [x, y] = at;
  if (shape === 'square') return part.box([SQ + grow, SQ + grow, z1 - z0], { at: [x, y, (z0 + z1) / 2], ...o });
  if (shape === 'round') return part.cylinder(NAIL + grow, z1 - z0, { at: [x, y, (z0 + z1) / 2], rot: [90, 0, 0], ...o });
  const n = shape === 'hex' ? 6 : 3, R = (shape === 'hex' ? HEX : TRI) + grow;
  const start = shape === 'hex' ? 0 : 90;
  const pts: Vec3[] = [];
  for (const z of [z0, z1]) for (let k = 0; k < n; k++) {
    const a = deg(start + (360 / n) * k);
    pts.push([x + R * trig.cos(a), y + R * trig.sin(a), z]);
  }
  return part.hull(pts, o);
}

// An iron eye standing up from a face: two cheeks and a bar (body coordinates).
const eyeParts = (at: Vec3): PartDef[] => [
  part.box([0.09, 0.012, 0.03], { at, color: IRON }),
  ...[-1, 1].map((s) => part.box([0.012, 0.05, 0.03], { at: [at[0] + s * 0.04, at[1] + 0.025, at[2]], color: IRON, visualOnly: true })),
  part.box([0.09, 0.012, 0.03], { at: [at[0], at[1] + 0.05, at[2]], color: IRON, visualOnly: true }),
];

interface Version { hatch: Drive }
const VARIANTS: readonly Version[] = [{ hatch: 'square' }, { hatch: 'hex' }, { hatch: 'tri' }];
const KEY: Record<Drive, string> = { square: 'hoist crank', hex: 'grindstone crank', tri: 'blower crank' };

export default defineRoom({
  id: 'hatch-and-hoist',
  number: 193,
  title: 'Hatch and hoist',
  group: 'Gears and cranks',
  abilities: ['combined-mechanisms', 'out-of-the-box'],
  goal: 'Open the hatch to its outline.',
  notes: 'Each crank turns the shaft it is on, and lifts off it; it goes on any shaft whose end passes its bore. The hoist\'s crank winds the cable in on its drum, and the jib swings round the post. The hook goes on the hoist\'s peg, the hatch\'s ring or the eye at the tip of the screw\'s arm. The hatch\'s screw turns the arm beside the hatch, which lifts the hatch by its lug.',
  palette: 'workshop',
  size: [7, 3, 6],
  spawn: { at: [0.1, 2.6], look: [0.05, 0.55, -1.0] },
  dressing: { rug: false },
  variants: VARIANTS,
  solution: ({ hatch }) => [
    { take: KEY[hatch] },
    { put: KEY[hatch], at: [XS, YS, ZS + ON] },
    { click: KEY[hatch], times: TURNS },
  ],
  build(r, { hatch }) {
    // A crank: an iron disc with its bore on its face, and its arm and knob out past its rim, drawn as its handle
    // (whose hub hides inside the disc). Its handle turns a spindle of its own under the floor, and whatever shaft
    // the crank sits on follows that spindle through the seat (a coupling on a seat's joint is out while the seat is
    // empty), so the crank turns the shaft it is on and nothing else.
    const spindles = new Map<string, JointRef>();
    const crank = (name: string, bore: Drive | 'round', at: Vec3, rot: Vec3 = [0, 0, 0]): BodyRef => {
      const body = r.body({
        name, at, rot, mass: 1.5, carry: true, color: IRON, friction: 0.7,
        parts: [
          part.cylinder(DISC, DISC_T, { rot: [90, 0, 0] }),
          drivePart(bore, 0.005, DISC_T / 2 + 0.0004, DISC_T / 2 + 0.0012, [0, 0], { color: DARK, visualOnly: true, unlined: true }),
        ],
      });
      const x = -2.4 + 1.6 * spindles.size;
      const spindle = r.body({ name: `${name} spindle`, at: [x, -0.6, 0], mass: 2, parts: [part.cylinder(0.05, 0.05, { rot: [90, 0, 0] })] });
      const j = r.hinge(r.room, spindle, {
        at: [x, -0.6, 0], axis: [0, 0, 1], stops: Array.from({ length: 241 }, (_, i) => i * QUARTER),
        stiffness: 300, damping: 40, maxForce: 100, handle: false,
      });
      r.handle(body, j, { name, sign: 1, at: [0, 0, -DISC_T / 2], normal: [0, 0, 1], look: 'crank' });
      spindles.set(name, j);
      return body;
    };
    // A shaft's end with its crank on it: the crank is built in the shaft's seat, and the shaft follows the crank's
    // spindle while it is there.
    const fitted = (name: string, seatName: string, bore: Drive, shaft: BodyRef, turn: JointRef, at: Vec3): BodyRef => {
      const c = crank(name, bore, at);
      const seat = r.seat({ name: seatName, body: shaft, at, attach: 'weld', accepts: [c], holding: c });
      r.couple(spindles.get(name)!, turn, 1, 0, { clutch: { joint: { id: `seat:${seat.id}`, body: c.id }, engaged: 0 } });
      return c;
    };

    // --- The floor hatch, on its coaming over a dark opening, with two stops behind its hinge to lean back on.
    r.body({
      name: 'coaming', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        ...[-1, 1].map((s) => part.box([LW, COAM, 0.08], { at: [0, COAM / 2, ZH + LL / 2 + s * (LL / 2 - 0.04)] })),
        ...[-1, 1].map((s) => part.box([0.08, COAM, LL - 0.16], { at: [s * (LW / 2 - 0.04), COAM / 2, ZH + LL / 2] })),
        part.box([LW - 0.16, 0.004, LL - 0.16], { at: [0, 0.003, ZH + LL / 2], color: DARK, visualOnly: true, unlined: true }),
        // leant back past upright, the leaf's top face comes to rest 5 mm short of them, on its hinge's stop
        ...[-1, 1].map((s) => part.box([0.07, 0.62, 0.06], { at: [s * 0.36, 0.31, ZH + ((0.62 - YH) / trig.sin(LEAN)) * trig.cos(LEAN) - 0.005 - 0.03] })),
      ],
    });
    const leaf = r.body({
      name: 'hatch', at: [0, YH, ZH], mass: 25, color: OAK, friction: 0.6,
      parts: [
        part.box([LW, LT, LL], { at: [0, -LT / 2, LL / 2] }),
        ...[0.2, 0.8].map((z) => part.box([LW + 0.004, 0.006, 0.07], { at: [0, 0.003, z * LL], color: IRON, visualOnly: true })),
        ...[-0.3, 0.3].map((x) => part.cylinder(0.022, 0.16, { at: [x, -0.005, 0], rot: [0, 0, 90], color: IRON, visualOnly: true })),
        // the lug the screw's arm lifts it by, and the ring at its front edge
        part.box([0.1, LT, 0.12], { at: [XA, -LT / 2, 0.25], color: IRON }),
        ...eyeParts([0, 0.006, LL - 0.07]),
      ],
    });
    r.hinge(r.room, leaf, { name: 'hatch hinge', at: [0, YH, ZH], axis: [-1, 0, 0], limits: [-0.02, LEAN], friction: 3 });

    // The hatch's screw: a gearbox on a column right of the hinge, its shaft's end out of the front. Down the
    // column's front a screw turns a worm wheel on the arm's axle, and the arm lifts the leaf by its lug: 88 degrees
    // in 8 quarter turns. A worm holds its load, so nothing but the shaft moves the arm.
    const column = r.body({
      name: 'gearbox', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.box([0.12, YS + 0.1, 0.12], { at: [XS + 0.16, (YS + 0.1) / 2, ZH] }),
        part.box([0.2, 0.16, 0.2], { at: [XS, YS, ZS - 0.1] }),
        // The column's foot, clear of the worm wheel, and the arm's bearing on a pedestal between the arm and the wheel.
        part.box([0.2, 0.06, 0.24], { at: [XS + 0.1, 0.03, ZH + 0.06] }),
        part.box([0.08, YH + 0.05, 0.08], { at: [XS - 0.1, (YH + 0.05) / 2, ZH], visualOnly: true }),
      ],
    });
    const arm = r.body({
      name: 'arm', at: [XA, YH, ZH], mass: 6, color: IRON, friction: 0.6,
      parts: [
        part.box([0.08, 0.04, 0.4], { at: [0, -LT - 0.022, 0.2] }),
        part.cylinder(0.03, XS - XA - 0.05, { at: [(XS - XA - 0.05) / 2 + 0.02, 0, 0], rot: [0, 0, 90] }),
        part.gear(0.12, 0.03, 20, { at: [XS - XA - 0.02, 0, 0], rot: [0, 0, 90], visualOnly: true }),
        // the eye at its tip
        part.box([0.07, 0.012, 0.03], { at: [0, -LT + 0.004, 0.37], color: IRON }),
        ...[-1, 1].map((s) => part.box([0.012, 0.045, 0.03], { at: [s * 0.03, -LT + 0.026, 0.37], color: IRON, visualOnly: true })),
        part.box([0.07, 0.012, 0.03], { at: [0, -LT + 0.046, 0.37], color: IRON, visualOnly: true }),
      ],
    });
    const lift = r.hinge(column, arm, { name: 'lift', at: [XA, YH, ZH], axis: [-1, 0, 0], limits: [0, OPEN], stiffness: 60000, damping: 6000, maxForce: 3000 });
    const screw = r.body({
      name: 'screw', at: [XS, 0.47, ZH + 0.14], mass: 2, color: STEEL,
      parts: [
        part.cylinder(0.02, 0.62),
        ...Array.from({ length: 23 }, (_, i) => part.cylinder(0.03, 0.005, { at: [0, -0.275 + i * 0.025, 0], rot: [6, 0, 0], visualOnly: true })),
      ],
    });
    const spin = r.hinge(column, screw, { at: [XS, 0.47, ZH + 0.14], axis: [0, 1, 0], friction: 1, stiffness: 300, damping: 30, maxForce: 50 });
    const drive = r.body({
      name: 'hatch drive', at: [XS, YS, ZS], mass: 2, color: STEEL,
      parts: [
        part.cylinder(0.04, COLLAR, { at: [0, 0, COLLAR / 2], rot: [90, 0, 0], color: IRON }),
        drivePart(hatch, 0, COLLAR, COLLAR + STUB, [0, 0], { color: STEEL }),
      ],
    });
    const hatchTurn = r.hinge(column, drive, { name: 'hatch turn', at: [XS, YS, ZS], axis: [0, 0, 1], friction: 2, stiffness: 400, damping: 40, maxForce: 100 });
    r.couple(hatchTurn, spin, 1);
    r.couple(hatchTurn, lift, OPEN / (TURNS * QUARTER));

    // --- The hoist: a timber post, a jib that slews round it in seven stops, and a drum on its front whose crank
    // winds the cable in 7.9 cm a quarter turn, pulling at most 500 N, up to the crown of the post and out along the
    // jib over its sheave to the hook.
    const post = r.body({
      name: 'post', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        part.box([0.14, HJ - 0.02, 0.14], { at: [PX, (HJ - 0.02) / 2, PZ] }),
        part.box([0.4, 0.06, 0.4], { at: [PX, 0.03, PZ], color: STONE }),
        ...[-1, 1].map((s) => part.box([0.03, 0.22, ZD - PZ + 0.02], { at: [PX + s * 0.1, YD, (PZ + ZD) / 2 + 0.01], color: IRON })),
        part.cylinder(0.009, 0.09, { at: [PX + 0.11, PEG[1] + 0.02, PZ], rot: [0, 0, 90], color: IRON }),
        part.cylinder(0.05, 0.05, { at: [PX, HJ - 0.025, PZ], color: IRON }),
      ],
    });
    const jibAt: Vec3 = [PX, HJ, PZ];
    const h0 = deg(SLEW[HEAD]);
    const along = (d: number, y: number): Vec3 => [PX + trig.cos(h0) * d, y, PZ + trig.sin(h0) * d];
    const jib = r.body({
      name: 'jib', at: jibAt, rot: [0, -SLEW[HEAD], 0], mass: 8, color: TIMBER,
      parts: [
        part.box([RJ + 0.25, 0.08, 0.08], { at: [(RJ + 0.25) / 2 - 0.15, 0.04, 0] }),
        part.cylinder(0.06, 0.03, { at: [RJ, 0, 0], rot: [90, 0, 0], color: IRON }),
        ...[-1, 1].map((s) => part.box([0.16, 0.1, 0.008], { at: [RJ, 0.02, s * 0.022], color: IRON, visualOnly: true })),
        part.box([0.14, 0.1, 0.1], { at: [-0.1, 0.05, 0], color: IRON }),
      ],
    });
    r.hinge(post, jib, {
      name: 'slew', at: jibAt, axis: [0, 1, 0], stops: SLEW.map((h) => deg(SLEW[HEAD] - h)), start: HEAD,
      stiffness: 40000, damping: 6000, maxForce: 10000,
      handle: { name: 'jib', at: [RJ * 0.5, 0.04, 0.04], normal: [0, 0, 1], look: 'grip' },
    });
    const drum = r.body({
      name: 'drum', at: [PX, YD, ZD], mass: 30, color: TIMBER, angularDamping: 2,
      parts: [
        part.cylinder(RD, 0.12, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(0.08, 0.015, { at: [0, 0, s * 0.06], rot: [90, 0, 0], color: IRON })),
        part.cylinder(0.035, COLLAR, { at: [0, 0, 0.06 + COLLAR / 2], rot: [90, 0, 0], color: IRON }),
        drivePart('square', 0, 0.06 + COLLAR, 0.06 + COLLAR + STUB, [0, 0], { color: STEEL }),
      ],
    });
    const wind = r.hinge(post, drum, { name: 'wind', at: [PX, YD, ZD], axis: [0, 0, 1], friction: 4, stiffness: 2000, damping: 200, maxForce: 25, limits: [-40, WOUND] });
    const hoistCrank = fitted('hoist crank', 'hoist shaft', 'square', drum, wind, [PX, YD, ZD + 0.06 + ON]);
    const hook = r.body({
      name: 'hook', at: PEG, mass: 2, carry: true, seatsOnly: true, color: IRON,
      parts: [
        part.box([0.05, 0.03, 0.03], { at: [0, 0.015, 0] }),
        part.box([0.03, 0.12, 0.03], { at: [0.025, 0.07, 0] }),
        part.box([0.07, 0.07, 0.05], { at: [0.02, 0.16, 0] }),
      ],
    });
    r.seat({ name: 'hook peg', body: post, at: PEG, attach: 'weld', accepts: [hook], holding: hook });
    // The hatch's ring and the eye on the screw's arm take it too, and it swings on them.
    r.seat({ name: 'ring', body: leaf, at: [0, YH + 0.012, ZH + LL - 0.07], attach: 'hinge', axis: [1, 0, 0], accepts: [hook] });
    r.seat({ name: 'arm eye', body: arm, at: [XA, YH - LT + 0.01, ZH + 0.37], attach: 'hinge', axis: [1, 0, 0], accepts: [hook] });
    r.cable({
      points: [[post, EXIT], [post, CROWN], [jib, along(RJ - 0.06, HJ)], [jib, along(RJ + 0.06, HJ)], [hook, [PEG[0] + 0.02, PEG[1] + 0.2, PEG[2]]]],
      length: CABLE, drum: { joint: wind, radius: RD },
    });

    // --- The grindstone on its trestle, a trough under it.
    r.body({
      name: 'trestle', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        ...[-1, 1].map((s) => part.box([0.08, GY - 0.04, 0.08], { at: [GX, (GY - 0.04) / 2, GZ + s * 0.18] })),
        ...[-1, 1].map((s) => part.box([0.1, 0.02, 0.1], { at: [GX, GY - 0.035, GZ + s * 0.18], color: IRON, visualOnly: true })),
        part.box([0.5, 0.12, 0.3], { at: [GX, 0.06, GZ], color: STONE }),
        part.box([0.44, 0.1, 0.14], { at: [GX, 0.4, GZ], color: TIMBER }),
      ],
    });
    const stone = r.body({
      name: 'grindstone', at: [GX, GY, GZ], mass: 14, color: STONE,
      parts: [
        part.cylinder(0.32, 0.08, { rot: [90, 0, 0] }),
        part.cylinder(0.025, 0.44, { rot: [90, 0, 0], color: STEEL }),
        part.cylinder(0.035, COLLAR, { at: [0, 0, 0.22 + COLLAR / 2], rot: [90, 0, 0], color: IRON }),
        drivePart('hex', 0, 0.22 + COLLAR, 0.22 + COLLAR + STUB, [0, 0], { color: STEEL }),
      ],
    });
    const grind = r.hinge(r.room, stone, { at: [GX, GY, GZ], axis: [0, 0, 1], friction: 1.5, stiffness: 600, damping: 60, maxForce: 60 });
    const grindCrank = fitted('grindstone crank', 'grindstone shaft', 'hex', stone, grind, [GX, GY, GZ + 0.22 + ON]);

    // --- The forge blower: a fan before its case, a pipe to the hearth.
    r.body({
      name: 'blower case', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.cylinder(0.26, 0.14, { at: [BX, BY, BZ - 0.12], rot: [90, 0, 0] }),
        part.box([0.1, BY - 0.2, 0.1], { at: [BX, (BY - 0.2) / 2, BZ - 0.12] }),
        part.box([0.4, 0.05, 0.3], { at: [BX, 0.025, BZ - 0.12] }),
        part.box([0.08, 0.08, 0.5], { at: [BX, 0.55, BZ - 0.42] }),
      ],
    });
    r.body({
      name: 'hearth', at: [0, 0, 0], fixed: true, color: BRICK,
      parts: [
        part.box([0.6, 0.6, 0.5], { at: [BX, 0.3, BZ - 0.92] }),
        part.box([0.5, 0.01, 0.4], { at: [BX, 0.605, BZ - 0.92], color: DARK, visualOnly: true, unlined: true }),
      ],
    });
    const fan = r.body({
      name: 'fan', at: [BX, BY, BZ], mass: 3, color: BRASS,
      parts: [
        part.cylinder(0.05, 0.03, { rot: [90, 0, 0] }),
        ...[0, 60, 120].map((a) => part.box([0.44, 0.04, 0.012], { rot: [0, 0, a] })),
        part.cylinder(0.025, 0.1, { at: [0, 0, 0.05], rot: [90, 0, 0], color: STEEL }),
        part.cylinder(0.035, COLLAR, { at: [0, 0, 0.1 + COLLAR / 2], rot: [90, 0, 0], color: IRON }),
        drivePart('tri', 0, 0.1 + COLLAR, 0.1 + COLLAR + STUB, [0, 0], { color: STEEL }),
      ],
    });
    const blow = r.hinge(r.room, fan, { at: [BX, BY, BZ], axis: [0, 0, 1], friction: 0.5, stiffness: 200, damping: 20, maxForce: 20 });
    const blowCrank = fitted('blower crank', 'blower shaft', 'tri', fan, blow, [BX, BY, BZ + 0.1 + ON]);

    // --- The spare crank on its nail.
    const board = r.body({
      name: 'board', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        part.box([0.3, 0.4, 0.03], { at: [NX, NY, -2.985] }),
        drivePart('round', 0, -2.97, NZ + 0.02 + DISC_T / 2 + 0.006, [NX, NY], { color: STEEL }),
      ],
    });
    const spare = crank('spare crank', 'round', [NX, NY, NZ + 0.02], [0, 0, -90]);
    r.seat({ name: 'nail', body: board, at: [NX, NY, NZ + 0.02], rot: [0, 0, -90], attach: 'weld', accepts: [hoistCrank, grindCrank, blowCrank, spare], holding: spare });

    // The hatch's shaft takes the one crank whose bore fits its end, and turns with it there.
    const key = { square: hoistCrank, hex: grindCrank, tri: blowCrank }[hatch];
    const socket = r.seat({ name: 'hatch shaft', body: drive, at: [XS, YS, ZS + ON], attach: 'weld', accepts: [key] });
    r.couple(spindles.get(key.id)!, hatchTurn, 1, 0, { clutch: { joint: { id: `seat:${socket.id}`, body: key.id }, engaged: 0 } });

    r.goal(r.outline(leaf, { at: [0, YH, ZH], rot: [-90, 0, 0], horizontal: 0.05, vertical: 0.05, angle: 6 }));
  },
});
