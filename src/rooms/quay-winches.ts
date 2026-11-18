//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Quay winches: a crate in a loading pit, three hand winches that serve it from three heights, each drum held to its
// shaft by a brass shear pin; which winch can hoist this crate to the loading shelf without shearing its pin.
//
// The crate, open, with a bail over its top and one lifting eye on the bail, which takes one hook, stands in a pit in
// front of the warehouse wall and rises in a guide, two iron rails on a frame behind it. Inside, four cradles across it
// each hold an iron casting standing up, its top near the rim, or a wisp of straw. On the pit's right a timber shelf is
// bolted to an upright rail drilled every 10 cm, and the crate's outline hangs beside it, its floor level with the
// shelf's top. Three winches serve the pit. The low crane: a timber post on the pit's left, its jib 1.2 m above the
// eye. The davit: an iron post on the right, its gooseneck arm 1.75 m above the eye. The warehouse beam: fixed, jutting
// from the wall over the pit 2.45 m above the eye, its winch on the wall to the left with a gear case and a gear lever,
// direct drive (upright) or low gear (pulled back, three turns of the crank to one of the drum). The three drums are
// 3.5, 6 and 10 cm, one on each winch, their ends pale discs 7, 12 and 20 cm across facing the room, each in front of a
// hand wheel or crank 30 cm across. Each cable runs from its drum up over the head sheave at the jib's, arm's or beam's
// end to a snap hook, the colour of its winch, hanging on a cleat (on the crane's post, or the guide frame's left post
// for the beam's), its cable sagging. Under each head sheave an iron plate on two hangers is the stop the hook block
// meets: the low crane's after 0.8 m of lift, the davit's after 1.3 m, the beam's after 2.0 m. The low crane's jib and
// the davit's arm swing half a turn at a click, round by the front of their posts, between over the pit and away from
// it (the jib along the left, the arm out over the quay's edge), where both start. Every crank turns its shaft an
// eighth of a turn a click with 15 N·m at most against a heavy hand wheel; every drum turns on its shaft, held to it
// only by a brass pin through the shaft's arm and the drum's end, 12 N·m strong. Past that the pin shears and drops
// out, the drum spins free and the crate drops back into the pit. The crate weighs 3 kg empty, each casting 6 kg and a
// hook 0.6 kg.
//
// The crux is the wheel and axle: the pin between a drum and its shaft carries the rope's pull times the drum's radius,
// so a smaller drum spares it and a gear in front of it does not; but a smaller drum winds less a turn, and its hoist
// must still reach. On the 3.5, 6 and 10 cm drums, four castings (27.6 kg on the hook) put 9.5, 16.2 and 27.1 N·m on
// the pin, two (15.6 kg) 5.4, 9.2 and 15.3. So each crate wants the smallest drum whose stop is high enough for the
// shelf: the answers stand at 77 to 79% of the pin, and every drum too big for its crate at 128% or more, sheared
// within the first click with the crate still on the floor. A pin holds to 88% of its
// strength cranked and shears from 92 to 96% (the bigger drum the sooner). The drums change winches from variant to
// variant, and a higher winch may carry a smaller drum than a lower one: in v1 and v2 the lowest hoist whose stop
// clears the shelf carries a drum too big for the crate and shears, so neither the shelf alone nor the crate alone
// tells which.
//
// The obvious approach: the beam's winch is the strong one and reaches every shelf; if its pin is at risk, put it in
// low gear so the crank goes gently on it. The trap is that winch geared down: the crank turns three times as far for
// the same lift and the pin carries the same, and shears at the first click under v0's and v2's crates (in v1 it holds:
// the beam is the answer, in either gear). The near-miss gradient: in v1 the low crane's small drum lifts the crate,
// but its hook block jams under its stop at 0.8 m, short of the shelf, and cranked on, the jam sends the crank's 15 N·m
// through the pin, which shears. The decoy machine: in v1 the davit reaches the shelf but carries the big drum and
// shears, in v0 its middle drum shears under the four castings. A crane swung in over the pit stands in the way of a
// higher one: its stop catches any hook block, so the davit's or the beam's hook jams at 0.8 m under the low crane's
// stop, and the beam's at 1.3 m under the davit's. A hook left on its cleat while its winch is cranked takes up its
// slack and jams there, shearing the pin.
//
// Variants: the crate's load, the shelf's height and which winch carries which drum (low crane, davit, beam), and so
// which winch.
//   v0  four castings (27.6 kg), shelf 0.55 m, drums 3.5, 6, 10 cm: swing the low crane in, its hook in the eye, 20
//       clicks (9.5 N·m, 79%). The davit and the beam reach too, and shear.
//   v1  two castings (15.6 kg), shelf 1.04 m, drums 3.5, 10, 6 cm: the beam's hook in the eye, 22 clicks, or 66 in low
//       gear (9.2 N·m, 77%). The low crane jams 24 cm short; the davit reaches, and shears.
//   v2  four castings (27.6 kg), shelf 0.44 m, drums 10, 3.5, 6 cm: swing the davit in, its hook in the eye, 16 clicks
//       (9.5 N·m, 79%). The low crane and the beam reach too, and shear.
// The winches, pins, hooks, cleats, gear lever, rail and outline are the same in all, and every crank has as many stops
// in each; only the castings in the cradles (straw in the rest), the shelf's place on its rail and the drums change. A
// player tells them apart by looking: the drums' ends against their wheels, the castings standing in the crate, counted
// over its rim or through its slats, and the shelf's height against the three stops. Or by trying, each undone by the
// reset: a drum too big for the crate shears its pin at the first click, and a hoist whose stop is too low jams short
// of the shelf. No answer opens another: v0's low crane lifts v1's crate only to 0.55 m, 0.49 m under its outline, and
// shears under v2's; v1's beam shears under v0's and v2's crates in either gear; v2's davit shears under v0's and v1's.
// The answers are 16 or more clicks on three different winches, and a click either side stands outside the outline,
// which allows 2 cm (2.7 cm off on the small drums, 4.7 cm on the beam's in direct drive); in low gear the beam's drum
// winds 1.6 cm a click, so 65 and 67 clicks hold v1's crate in its outline as 66 does.
//
// How it is built. Each cable is as long as it takes for its hook, in the eye with its crane swung in, to be just taut:
// slack taken up by a turning drum jerks the pin (as in Portcullis and bucket), so the hooks cannot lie on the quay,
// out of their cables' reach, and hang instead on cleats near their cranes, each within its cable's reach in every
// place its crane swings to, its cable slack by 6 to 77 cm. A hook carried to the eye with its crane swung out cannot
// reach it. The cranes swing so that only the one in use stands over the pit: one eye means every hook block rises up
// one line, so three sheaves and stops stacked over the crate would let no hoist pass the lowest stop, and the crate
// would meet the lower sheaves. Each crane's cable runs up its post to a fairlead and into the jib at the post's axis,
// so swinging changes none of its length. They swing round by the front: swung the short way, the jib and arm would
// meet the guide frame's posts. The low crane's and davit's cranks are their drums' shafts, each with a 43 kg rim 15 cm
// round behind the drum (about 1 kg m²), which takes the crank's push as a click starts, so the pin feels the load and
// little more; the shaft stands its drum's radius left of the post's axis, so the cable leaves the drum straight up the
// post whichever drum it carries. The beam winch's crank is a body of its own (an 8 kg disc: a light one overshoots its
// stops) driving the drum's shaft through two couplings, 1 to 1 with the lever upright and 1 to 3 pulled back, each
// clutched by the lever. Couplings drive one way, so the drum's shaft is turned by its own motor, given the cranks' own
// 15 N·m, with the heavy rim inside the gear case: so low gear moves the drum a third as far a click and nothing else,
// and lifts v1's crate with the same 0.1° of slip in the pin as direct drive (at 73% of a pin's strength, a
// coupling holds at 1 to 1 and 1 to 3 whichever shaft carries the heavy wheel, with this motor on the follower or the
// default one). That motor is stiff (6000, damped 400): the clutch that takes over on a change of gear picks up the
// shaft where it stands, sagged under the load by its motor's give, so each change loses that much of the lift: under
// 0.1 mm, where stiffness 300 would lose 1.8 mm a change under v1's crate (3 mm under 9.6 kg on the big drum). The
// crate's outline allows 2 cm up or down; each solution leaves the crate within 2 mm of it, holding there. The cleats
// stand clear of the shelf at every height: a hook on a cleat touching it jitters and the room never comes to rest. A
// click takes 2.2 to 3 s to come to rest, a five-stop click up to 3.5 and a swing 3.

import { defineRoom, intact, part, type BodyRef } from '../core/builder.ts';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// --- The pit, the crate and its eye --------------------------------------------------------------------------------
const WALL = -3.2; // the warehouse wall at the back
const Z0 = -1.75; // the pit's middle: the crate, its eye and every cable's drop stand in this plane
const CRATE: Vec3 = [0.56, 0.42, 0.44];
const Y_CRATE = CRATE[1] / 2 + 0.002; // the crate's middle, standing in the pit
const Y_RING = CRATE[1] + 0.002 + 0.12; // the middle of the eye's ring, on the bail over the crate
const HOOK_UP = 0.15; // a hook's block (its origin, where its cable is tied) over the ring it hangs in
const Y_TIE = Y_RING + HOOK_UP;
const BLOCK = 0.07; // the hook block, a cube
const M_EMPTY = 3, M_CASTING = 6, M_HOOK = 0.6;
const SLOTS = 4; // the crate's cradles, each holding a casting or a wisp of straw

// --- The winches ----------------------------------------------------------------------------------------------------
const PIN = 12; // N·m every pin holds
const CRANK_MAX = 15; // N·m every crank (and the beam winch's drum shaft) turns with: past a pin
const STEP = Math.PI / 4; // an eighth of a turn a click
const RS = 0.05; // the head sheaves and the sheaves the cables turn over
const Y_WINCH = 1.0; // the crane and davit winches' shafts
const POST = 0.12; // the crane and davit posts, square
const Z_DRUM = POST / 2 + 0.13; // their drums' middles, in front of the post's axis
const CLEAT = 0.1; // how far out from its post's axis the cleat a hook hangs on stands
const Y_CLEAT_LOW = 1.56, Y_CLEAT_DAVIT = 1.8, Y_CLEAT_BEAM = 1.56; // the cleats' tops
interface Hoist { above: number; reach: number }
/** The head sheave's drop over the eye's ring, and how far the hook block rises before it meets its stop. */
const LOW: Hoist = { above: 1.2, reach: 0.8 };
const DAVIT: Hoist = { above: 1.75, reach: 1.3 };
const BEAM: Hoist = { above: 2.45, reach: 2.0 };
const yDrop = (h: Hoist) => Y_RING + h.above; // where its cable leaves the head sheave, going down
const yStop = (h: Hoist) => Y_TIE + BLOCK / 2 + h.reach; // the underside of the stop under its head sheave
// The three drums, 7, 12 and 20 cm across; which winch carries which is the variant's.
const SMALL = 0.035, MIDDLE = 0.06, LARGE = 0.1;

// The low crane: a pillar on the pit's left, its jib swinging from along the wall to over the pit.
const XL = -0.88, JL = 0.86;
// The davit: a post on the pit's right, its arm swinging from along the wall to over the pit.
const XD = 1.3, JD = 1.28;
// The beam winch on the warehouse wall, its cable up the wall and out along the beam.
const XB = -2.6, ZB = WALL + 0.32, YB = 1.15, YB_CRANK = 0.78;
const LOW_GEAR = 3;
const BEAM_SHAFT_STIFFNESS = 6000, BEAM_SHAFT_DAMPING = 400; // stiff, so a change of gear loses next to nothing of the lift

// --- Variants: the crate's load, the shelf's height and which winch carries which drum ------------------------------
type WinchName = 'low crane' | 'davit' | 'beam';
interface Variant { castings: 2 | 4; filled: number[]; drums: Record<WinchName, number>; winch: WinchName; clicks: number }
const VARIANTS: Variant[] = [
  { castings: 4, filled: [0, 1, 2, 3], drums: { 'low crane': SMALL, davit: MIDDLE, beam: LARGE }, winch: 'low crane', clicks: 20 },
  { castings: 2, filled: [0, 2], drums: { 'low crane': SMALL, davit: LARGE, beam: MIDDLE }, winch: 'beam', clicks: 22 },
  { castings: 4, filled: [0, 1, 2, 3], drums: { 'low crane': LARGE, davit: SMALL, beam: MIDDLE }, winch: 'davit', clicks: 16 },
];
const liftOf = (v: Variant) => v.clicks * STEP * v.drums[v.winch];
// Each crank's stops reach past where its hook block meets its stop with the smallest drum it ever carries, in either
// gear: the low crane's at 29 clicks, the davit's at 47, the beam's at 42 direct and 127 in low gear.
const LOW_STOPS = 31, DAVIT_STOPS = 50, BEAM_STOPS = 132;

// --- Colours ---------------------------------------------------------------------------------------------------------
const IRON = '#3e4249', STEEL = '#a9b1b8', BRASS = '#c9a043', DARK = '#2a2622', TIMBER = '#a77a4c', OAK = '#8a6040';
const CRATE_WOOD = '#c9a26a', STRAW = '#e2c86a', STONE = '#b9b2a6', BRICK = '#b5735a';
const LOW_PAINT = '#3f8fc4', DAVIT_PAINT = '#5fc2b0', BEAM_PAINT = '#f4a259';

const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean; rot?: Vec3 } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual, rot: o.rot });
/** A disc or rod whose axis runs along z. */
const rodZ = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });
const rodX = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, rot: [0, 0, 90], color: o.color, visualOnly: o.visual });
const rodY = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, color: o.color, visualOnly: o.visual });
const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const pathLength = (pts: Vec3[]) => pts.slice(1).reduce((n, q, i) => n + dist(q, pts[i]), 0);
/** A point of a body built at `at`, turned `rot`, in the world. */
const world = (at: Vec3, rot: Vec3, p: Vec3): Vec3 => add(at, rotate(quatFromEuler(rot), p));

/** A sheave in a stirrup, turning in the plane of `along` (x or z) and vertical, centred at `at` (body coordinates). */
function sheave(at: Vec3, along: 'x' | 'z', color: string): PartDef[] {
  const disc = along === 'x' ? rodZ : rodX;
  const side = (s: number): Vec3 => (along === 'x' ? [at[0], at[1] + 0.02, at[2] + s * 0.024] : [at[0] + s * 0.024, at[1] + 0.02, at[2]]);
  const plate: Vec3 = along === 'x' ? [0.05, RS * 2 + 0.04, 0.008] : [0.008, RS * 2 + 0.04, 0.05];
  return [
    disc(RS, 0.03, at, { color: STEEL, visual: true }),
    disc(RS - 0.012, 0.034, at, { color: DARK, visual: true }),
    disc(0.012, 0.06, at, { color: IRON, visual: true }),
    box(plate, side(-1), { color, visual: true }),
    box(plate, side(1), { color, visual: true }),
  ];
}

/** A heavy hand wheel (a cast rim, all the shaft's weight) of radius `r`, standing `z` in front of its shaft's origin. */
function handWheel(r: number, z: number, color: string): PartDef[] {
  const parts: PartDef[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * 360) / 16, rad = (a * Math.PI) / 180;
    parts.push(box([0.04, 2 * trig.tan(Math.PI / 16) * r + 0.004, 0.04], [trig.cos(rad) * r, trig.sin(rad) * r, z], { color, rot: [0, 0, a] }));
  }
  for (let i = 0; i < 3; i++) parts.push(box([2 * r, 0.022, 0.016], [0, 0, z], { color, visual: true, rot: [0, 0, i * 60] }));
  parts.push(rodZ(0.04, 0.06, [0, 0, z], { color: IRON, visual: true }));
  return parts;
}

/**
 * A winch drum on its shaft (drum coordinates, about its axis): a pale barrel whose end shows in front, ringed by a thin
 * iron front flange set just behind it, so the barrel's size reads from the front; a painted spoke that shows it turn,
 * and a brass ring round the pin's hole; a broad flange behind in the winch's paint.
 */
function drumParts(r: number, width: number, pinAt: number, color: string): PartDef[] {
  return [
    rodZ(0.02, width + 0.02, [0, 0, 0]),
    rodZ(r, width, [0, 0, 0], { color: '#e9d6ab', visual: true }),
    rodZ(r + 0.014, 0.008, [0, 0, width / 2 - 0.01], { color: IRON, visual: true }),
    rodZ(r + 0.035, 0.01, [0, 0, -width / 2 - 0.005], { color, visual: true }),
    box([r * 0.9, 0.012, 0.003], [-r * 0.5, 0, width / 2 + 0.002], { color: '#d2463c', visual: true }),
    rodZ(0.011, 0.003, [0, pinAt, width / 2 + 0.002], { color: BRASS, visual: true }),
    rodZ(0.006, 0.004, [0, pinAt, width / 2 + 0.003], { color: DARK, visual: true }),
  ];
}

/** The shaft's driving arm out across the drum's end to the brass boss the pin passes through (shaft coordinates). */
function drivingArm(pinAt: number, z: number): PartDef[] {
  return [
    box([0.016, pinAt + 0.012, 0.01], [0, (pinAt + 0.012) / 2 - 0.006, z], { color: IRON, visual: true }),
    rodZ(0.012, 0.014, [0, pinAt, z], { color: BRASS, visual: true }),
    rodZ(0.006, 0.018, [0, pinAt, z], { color: DARK, visual: true }),
    rodZ(0.012, 0.016, [0, 0, z], { color: STEEL, visual: true }),
  ];
}

export default defineRoom<Variant>({
  id: 'quay-winches',
  number: 201,
  title: 'Quay winches',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: "Hoist the crate into its outline level with the loading shelf without shearing a winch's pin.",
  notes: "Each winch's drum turns on its crank's shaft and is held to it only by a brass shear pin through the shaft's arm and the drum's flange; the three pins are alike. Past its strength a pin shears and drops out, and the drum spins free. A crank turns an eighth of a turn a click. A winch hoists until its hook block meets the stop under its head sheave. The low crane's jib and the davit's arm swing half a turn at a click, between over the pit and away from it. The beam winch's lever puts it in direct drive or in low gear, three turns of the crank to one of the drum. A hook goes on any cleat or in the crate's eye, which takes one. The crate weighs 3 kg empty and each iron casting in it 6 kg.",
  palette: 'harbour',
  size: [7.2, 3.6, 6.4],
  spawn: { at: [0.3, 2.2], look: [-0.15, 1.35, Z0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const eye: Vec3 = [0, Y_TIE, Z0];
    const swing: SolutionStep[] = v.winch === 'low crane' ? [{ click: 'low crane jib', times: 1 }] : v.winch === 'davit' ? [{ click: 'davit arm', times: 1 }] : [];
    return [
      ...swing,
      { take: `${v.winch} hook` },
      { put: `${v.winch} hook`, at: eye },
      { click: `${v.winch} crank`, times: v.clicks },
    ];
  },
  build(r, v) {
    const hooks: BodyRef[] = [];
    const eyeTie: Vec3 = [0, Y_TIE, Z0];

    /** A snap hook on its cable: the hook block (solid, where the cable is tied), a swivel, the hook and its gate. */
    const makeHook = (name: string, at: Vec3, color: string): BodyRef => {
      const hook = r.body({
        name, at, mass: M_HOOK, carry: true, seatsOnly: true, color, friction: 0.5, linearDamping: 2, angularDamping: 2,
        parts: [
          box([BLOCK, BLOCK, 0.06], [0, 0, 0], { color }),
          rodY(0.012, 0.05, [0, -0.06, 0], { color: STEEL, visual: true }),
          box([0.016, 0.07, 0.016], [-0.03, -0.115, 0], { color: STEEL, visual: true }),
          box([0.076, 0.016, 0.016], [0, -0.158, 0], { color: STEEL, visual: true }),
          box([0.016, 0.04, 0.016], [0.03, -0.135, 0], { color: STEEL, visual: true }),
          box([0.008, 0.06, 0.008], [0.012, -0.11, 0], { color: BRASS, visual: true, rot: [0, 0, 28] }),
          box([0.05, 0.012, 0.012], [0, -0.085, 0], { color: STEEL, visual: true }),
        ],
      });
      hooks.push(hook);
      return hook;
    };

    // --- The quay: the pit's kerb, a strip of water along the right, bollards -----------------------------------
    r.body({
      name: 'quay', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        // The pit: a dark well floor framed by kerb stones, only drawn.
        box([1.3, 0.003, 0.95], [0.12, 0.0015, Z0 - 0.05], { color: '#5d6b72', visual: true }),
        box([1.5, 0.06, 0.1], [0.12, 0.03, Z0 + 0.45], { color: STONE, visual: true }),
        box([0.1, 0.06, 1.05], [-0.58, 0.03, Z0 - 0.05], { color: STONE, visual: true }),
        box([0.1, 0.06, 1.05], [0.82, 0.03, Z0 - 0.05], { color: STONE, visual: true }),
        // The quay's edge and the harbour water beyond it, on the right.
        box([0.25, 0.08, 6.4], [2.9, 0.04, 0], { color: STONE, visual: true }),
        box([0.55, 0.004, 6.4], [3.3, 0.002, 0], { color: '#4f8fae', visual: true }),
        ...[-1.2, 1.4].flatMap((z) => [
          rodY(0.09, 0.32, [2.6, 0.16, z], { color: IRON }),
          rodY(0.13, 0.05, [2.6, 0.345, z], { color: IRON, visual: true }),
        ]),
        // The warehouse's brick wall behind, and its goods door.
        box([7.2, 3.6, 0.02], [0, 1.8, WALL + 0.01], { color: BRICK, visual: true }),
        box([1.5, 2.4, 0.03], [1.9, 1.2, WALL + 0.02], { color: '#6b4a32', visual: true }),
        box([1.6, 0.12, 0.05], [1.9, 2.46, WALL + 0.03], { color: STONE, visual: true }),
      ],
    });

    // --- The guide frame behind the crate, its rails, and the beam hook's cleat ------------------------------------
    const ZG = Z0 - CRATE[2] / 2 - 0.06; // the frame's posts
    const guide = r.body({
      name: 'guide frame', at: [0, 0, ZG], fixed: true, color: OAK,
      parts: [
        box([0.09, 2.9, 0.07], [-0.36, 1.45, -0.02]),
        box([0.09, 2.9, 0.07], [0.36, 1.45, -0.02]),
        box([0.82, 0.08, 0.07], [0, 2.9, -0.02], { visual: true }),
        // Ties back to the wall.
        box([0.06, 0.06, ZG - WALL], [-0.36, 2.7, (WALL - ZG) / 2], { visual: true }),
        box([0.06, 0.06, ZG - WALL], [0.36, 2.7, (WALL - ZG) / 2], { visual: true }),
        // The two iron rails the crate's shoes run in, and their cross ties.
        box([0.035, 2.85, 0.03], [-0.2, 1.43, 0.025], { color: IRON, visual: true }),
        box([0.035, 2.85, 0.03], [0.2, 1.43, 0.025], { color: IRON, visual: true }),
        ...[0.4, 1.2, 2.0, 2.7].map((y) => box([0.8, 0.05, 0.03], [0, y, -0.005], { color: OAK, visual: true })),
        // The cleat for the beam's hook, on the left post's face, clear of the shelf at every height.
        box([0.04, 0.025, 0.1], [-0.33, Y_CLEAT_BEAM - 0.0125, 0.045], { color: IRON, visual: true }),
      ],
    });

    // --- The loading shelf on its rail, at this variant's height ----------------------------------------------------
    const lift = liftOf(v);
    const shelfTop = 0.002 + lift;
    const XS0 = CRATE[0] / 2 + 0.025, XS1 = 0.78, XR = 0.835; // the shelf's inner and outer edges, its rail
    const holes: PartDef[] = [];
    for (let y = 0.2; y < 2.0; y += 0.1) holes.push(rodZ(0.009, 0.004, [XR, y, Z0 - 0.074], { color: DARK, visual: true }));
    r.body({
      name: 'shelf', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        box([XS1 - XS0, 0.05, CRATE[2] + 0.06], [(XS0 + XS1) / 2, shelfTop - 0.025, Z0]),
        // Its bracket under it, clamped to the rail.
        box([0.06, 0.22, 0.06], [XR, shelfTop - 0.12, Z0 - 0.1], { color: IRON, visual: true }),
        box([0.38, 0.03, 0.03], [XS1 - 0.14, shelfTop - 0.14, Z0 - 0.1], { color: IRON, visual: true, rot: [0, 0, -28] }),
        // The rail: an upright iron bar with a bolt hole every 10 cm.
        box([0.05, 2.0, 0.05], [XR, 1.0, Z0 - 0.1], { color: IRON }),
        ...holes,
      ],
    });

    // --- The crate: an open crate in the guide, a bail and its eye over the top, the castings in its cradles ---------
    const [cw, ch, cd] = CRATE;
    const crateParts: PartDef[] = [
      box([cw, 0.05, cd], [0, -ch / 2 + 0.025, 0]),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => box([0.05, ch, 0.05], [sx * (cw / 2 - 0.025), 0, sz * (cd / 2 - 0.025)]))),
      box([cw, 0.04, 0.03], [0, ch / 2 - 0.02, cd / 2 - 0.015]),
      box([cw, 0.04, 0.03], [0, ch / 2 - 0.02, -cd / 2 + 0.015]),
      box([0.03, 0.04, cd], [cw / 2 - 0.015, ch / 2 - 0.02, 0]),
      box([0.03, 0.04, cd], [-cw / 2 + 0.015, ch / 2 - 0.02, 0]),
    ];
    // Side slats with gaps between, so what is packed shows.
    for (const y of [-0.1, 0.03]) {
      crateParts.push(box([cw - 0.02, 0.07, 0.016], [0, y, cd / 2 - 0.008], { color: CRATE_WOOD, visual: true }));
      crateParts.push(box([cw - 0.02, 0.07, 0.016], [0, y, -cd / 2 + 0.008], { color: CRATE_WOOD, visual: true }));
      crateParts.push(box([0.016, 0.07, cd - 0.02], [cw / 2 - 0.008, y, 0], { color: CRATE_WOOD, visual: true }));
      crateParts.push(box([0.016, 0.07, cd - 0.02], [-cw / 2 + 0.008, y, 0], { color: CRATE_WOOD, visual: true }));
    }
    // The cradles across the crate, each with an iron casting standing in it or a wisp of straw.
    const slotW = (cw - 0.08) / SLOTS;
    for (let i = 0; i < SLOTS; i++) {
      const x = -cw / 2 + 0.04 + slotW * (i + 0.5);
      crateParts.push(box([slotW - 0.012, 0.05, cd - 0.08], [x, -ch / 2 + 0.075, 0], { color: OAK, visual: true }));
      if (v.filled.includes(i)) {
        crateParts.push(box([slotW - 0.03, 0.29, 0.16], [x, -ch / 2 + 0.245, 0], { color: IRON, visual: true }));
        crateParts.push(box([slotW - 0.05, 0.02, 0.12], [x, -ch / 2 + 0.4, 0], { color: '#555b63', visual: true }));
      } else {
        crateParts.push(box([slotW - 0.03, 0.07, 0.2], [x, -ch / 2 + 0.135, 0], { color: STRAW, visual: true }));
      }
    }
    // The bail: straps up the crate's ends, a bar over the top, the eye's ring on the bar's middle.
    const barY = Y_RING - Y_CRATE - 0.035;
    crateParts.push(
      box([0.025, barY + ch / 2, 0.04], [-cw / 2 - 0.0125, (barY - ch / 2) / 2, 0], { color: IRON, visual: true }),
      box([0.025, barY + ch / 2, 0.04], [cw / 2 + 0.0125, (barY - ch / 2) / 2, 0], { color: IRON, visual: true }),
      box([cw + 0.05, 0.025, 0.04], [0, barY, 0], { color: IRON, visual: true }),
      rodZ(0.03, 0.012, [0, Y_RING - Y_CRATE, 0], { color: STEEL, visual: true }),
      rodZ(0.02, 0.008, [0, Y_RING - Y_CRATE, 0], { color: DARK, visual: true }),
      // The shoes behind that run in the guide's rails.
      box([0.05, ch - 0.04, 0.03], [-0.2, 0, -cd / 2 - 0.015], { color: IRON, visual: true }),
      box([0.05, ch - 0.04, 0.03], [0.2, 0, -cd / 2 - 0.015], { color: IRON, visual: true }),
    );
    const crate = r.body({
      name: 'crate', at: [0, Y_CRATE, Z0], mass: M_EMPTY + v.castings * M_CASTING, color: CRATE_WOOD, friction: 0.6, parts: crateParts,
    });
    r.slide(r.room, crate, { name: 'crate guide', at: [0, Y_CRATE, Z0], axis: [0, 1, 0], limits: [0, 2.4], friction: 0.5 });

    // --- The winches ------------------------------------------------------------------------------------------------
    /**
     * A winch whose crank is its drum's shaft (the low crane's and the davit's), on a post standing on the crane's axis.
     * The shaft comes out of the post's face: on it the heavy hand wheel with the crank on its rim, then the drum, its
     * end to the room, with the driving arm and the pin across it. The cable leaves the drum's side straight up the
     * post's face to a fairlead under the jib, and from there to the jib's root on the axis.
     */
    const pillarWinch = (o: { name: string; post: BodyRef; x: number; h: Hoist; radius: number; stops: number; color: string }) => {
      const R = o.radius;
      const at: Vec3 = [o.x - R, Y_WINCH, Z0];
      const zWheel = POST / 2 + 0.035, zFace = Z_DRUM + 0.043;
      const pinAt = Math.max(0.022, 0.62 * R);
      const shaft = r.body({
        name: `${o.name} wheel`, at, mass: 43, color: o.color, role: 'worked',
        parts: [
          ...handWheel(0.15, zWheel, o.color),
          ...drivingArm(pinAt, zFace),
          rodZ(0.014, zFace + POST / 2 + 0.02, [0, 0, (zFace - POST / 2 - 0.02) / 2], { color: STEEL, visual: true }),
        ],
      });
      const crank = r.hinge(o.post, shaft, {
        name: `${o.name} shaft`, at, axis: [0, 0, -1], stops: Array.from({ length: o.stops + 1 }, (_, i) => i * STEP),
        stiffness: 300, damping: 150, maxForce: CRANK_MAX,
        handle: { name: `${o.name} crank`, at: [0, 0.11, zWheel + 0.02], normal: [0, 0, 1], look: 'crank' },
      });
      const drumAt: Vec3 = [at[0], at[1], Z0 + Z_DRUM];
      const drum = r.body({ name: `${o.name} drum`, at: drumAt, mass: 1.5, color: o.color, parts: drumParts(R, 0.08, pinAt, o.color) });
      const onShaft = r.hinge(shaft, drum, { name: `${o.name} drum hinge`, at: drumAt, axis: [0, 0, -1], friction: 0.3 });
      const pin = r.pin(onShaft, { name: `${o.name} pin`, at: [at[0], at[1] + pinAt, Z0 + zFace], length: 0.04, radius: 0.008, breaks: PIN });
      const tangent: Vec3 = [o.x, Y_WINCH, Z0 + Z_DRUM];
      const fairlead: Vec3 = [o.x, yDrop(o.h) - 0.16, Z0 + Z_DRUM];
      return { crank, onShaft, pin, lead: [tangent, fairlead] };
    };

    /** A post on a crane's axis at (x, Z0), its base, its cap, the fairlead on its face and the cleat for its hook. */
    const postParts = (o: { h: Hoist; radius: number; height: number; side: 1 | -1; color: string; cleat: number }): PartDef[] => {
      const zDrum = Z_DRUM;
      return [
        box([POST, o.height, POST], [0, o.height / 2, 0], { color: o.color }),
        box([0.4, 0.06, 0.4], [0, 0.03, 0], { color: IRON }),
        box([POST + 0.04, 0.04, POST + 0.04], [0, o.height - 0.02, 0], { color: IRON, visual: true }),
        // The fairlead: an eye on a bracket off the post's face.
        box([0.02, 0.02, zDrum - POST / 2 + 0.02], [0, yDrop(o.h) - 0.16, (zDrum + POST / 2) / 2], { color: IRON, visual: true }),
        rodY(0.018, 0.02, [0, yDrop(o.h) - 0.16, zDrum], { color: STEEL, visual: true }),
        // The winch's bearing plates, either side of the post.
        box([0.14, 0.2, 0.012], [-o.radius, Y_WINCH, POST / 2 + 0.006], { color: IRON, visual: true }),
        box([0.14, 0.2, 0.012], [-o.radius, Y_WINCH, -POST / 2 - 0.006], { color: IRON, visual: true }),
        // The cleat its hook hangs on, on the face toward the pit.
        box([CLEAT - POST / 2 + 0.03, 0.025, 0.05], [o.side * (CLEAT + POST / 2) / 2, o.cleat, 0], { color: IRON, visual: true }),
      ];
    };

    /**
     * A swinging jib or arm on top of a post at (x, Z0): built swung out away from the pit (pointing -dir along x) and
     * swung half a turn, round by the front, to over the pit at a click. Its parts are given as they stand over the pit
     * (`dir` the way it points there), about its root on the post's axis at the level the cable runs along it. Returns
     * the cable's points along it, where the room builds them and where they stand over the pit.
     */
    const swinging = (o: { name: string; post: BodyRef; x: number; h: Hoist; reach: number; dir: 1 | -1; color: string; parts: PartDef[]; handleAt: Vec3 }) => {
      const yRun = yDrop(o.h) + RS;
      const at: Vec3 = [o.x, yRun, Z0];
      const rot: Vec3 = [0, 180, 0];
      const d = o.dir;
      const stopY = yStop(o.h) - yRun;
      const parts: PartDef[] = [
        ...o.parts,
        // The head sheave and the root sheave, and the stop under the head sheave: an iron plate on two hangers.
        ...sheave([d * (o.reach - RS), -RS, 0], 'x', o.color),
        ...sheave([d * RS, -RS, 0], 'x', o.color),
        box([0.16, 0.03, 0.12], [d * (o.reach + 0.01), stopY + 0.015, 0], { color: IRON }),
        box([0.012, -stopY - 0.02, 0.012], [d * (o.reach + 0.01) - 0.05, stopY / 2, 0.05], { color: IRON, visual: true }),
        box([0.012, -stopY - 0.02, 0.012], [d * (o.reach + 0.01) + 0.05, stopY / 2, -0.05], { color: IRON, visual: true }),
        // The tiller it is swung by, hanging under it near the post, its grip along it.
        box([0.03, 0.04 - o.handleAt[1], 0.03], [o.handleAt[0], (o.handleAt[1] + 0.04) / 2, 0], { color: IRON, visual: true }),
      ];
      const arm = r.body({ name: o.name, at, rot, mass: 8, color: o.color, parts });
      // Half a turn the way that swings it round by the front of the post, clear of the guide frame behind the pit.
      const slew = r.hinge(o.post, arm, {
        name: `${o.name} slew`, at, axis: [0, 1, 0], stops: [0, d * Math.PI], stiffness: 600, damping: 300, maxForce: 40,
        handle: { name: o.name, at: [o.handleAt[0], o.handleAt[1] + 0.12, -0.015], normal: [0, 0, -1], along: [0, 1, 0], look: 'grip' },
      });
      const local: Vec3[] = [[0, -RS, 0], [d * RS, 0, 0], [d * (o.reach - RS), 0, 0], [d * o.reach, -RS, 0]];
      return { arm, slew, points: local.map((p) => world(at, rot, p)), overPit: local.map((p) => add(at, p)) };
    };

    // --- The low crane: a timber post, a straight jib with a brace, its winch on the post ---------------------------
    const lowR = v.drums['low crane'], davitR = v.drums.davit, RB = v.drums.beam;
    const lowPost = r.body({ name: 'low crane post', at: [XL, 0, Z0], fixed: true, color: OAK, parts: postParts({ h: LOW, radius: lowR, height: yDrop(LOW) - 0.03, side: 1, color: OAK, cleat: Y_CLEAT_LOW }) });
    const lowWinch = pillarWinch({ name: 'low crane', post: lowPost, x: XL, h: LOW, radius: lowR, stops: LOW_STOPS, color: LOW_PAINT });
    const lowJib = swinging({
      name: 'low crane jib', post: lowPost, x: XL, h: LOW, reach: JL, dir: 1, color: LOW_PAINT, handleAt: [0.3, -0.3, 0],
      parts: [
        box([JL + 0.14, 0.09, 0.07], [JL / 2 + 0.02, 0.07, 0], { color: LOW_PAINT }),
        box([0.05, 0.42, 0.05], [0.2, -0.1, 0], { color: LOW_PAINT, visual: true, rot: [0, 0, -50] }),
        rodY(0.07, 0.06, [0, -0.02, 0], { color: IRON, visual: true }),
      ],
    });

    // --- The davit: an iron post, a gooseneck arm curving over, its winch on the post -------------------------------
    const yRunD = yDrop(DAVIT) + RS;
    const davitTop = 1.95;
    const davitPost = r.body({ name: 'davit post', at: [XD, 0, Z0], fixed: true, color: IRON, parts: postParts({ h: DAVIT, radius: davitR, height: davitTop, side: -1, color: IRON, cleat: Y_CLEAT_DAVIT }) });
    const davitWinch = pillarWinch({ name: 'davit', post: davitPost, x: XD, h: DAVIT, radius: davitR, stops: DAVIT_STOPS, color: DAVIT_PAINT });
    const neck: PartDef[] = [];
    const neckBase = davitTop - yRunD; // the post's top, in the arm's frame
    const bend = 0.32;
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * (Math.PI / 2);
      const x = -(bend - bend * trig.cos(a)), y = 0.07 - bend + bend * trig.sin(a);
      neck.push(box([0.08, 0.1, 0.08], [x, y, 0], { color: DAVIT_PAINT, visual: true, rot: [0, 0, (a * 180) / Math.PI] }));
    }
    const davitArm = swinging({
      name: 'davit arm', post: davitPost, x: XD, h: DAVIT, reach: JD, dir: -1, color: DAVIT_PAINT, handleAt: [-0.6, -0.3, 0],
      parts: [
        box([0.09, 0.07 - neckBase - bend + 0.02, 0.09], [0, (neckBase + 0.07 - bend) / 2, 0], { color: DAVIT_PAINT }),
        ...neck,
        box([JD - bend + 0.1, 0.08, 0.07], [-(bend + JD) / 2 - 0.03, 0.07, 0], { color: DAVIT_PAINT }),
        rodY(0.07, 0.06, [0, neckBase + 0.03, 0], { color: IRON, visual: true }),
      ],
    });

    // --- The warehouse beam, its head sheave, and its winch on the wall -------------------------------------------
    const yRunB = yDrop(BEAM) + RS;
    r.body({
      name: 'beam', at: [0, 0, 0], fixed: true, color: OAK,
      parts: [
        box([0.16, 0.18, Z0 + 0.12 - WALL], [0, yRunB + 0.15, (Z0 + 0.12 + WALL) / 2]),
        box([0.4, 0.4, 0.04], [0, yRunB + 0.1, WALL + 0.04], { color: IRON, visual: true }),
        // The head sheave hung under its end, and the stop under it.
        ...sheave([0, yDrop(BEAM), Z0 - RS], 'z', BEAM_PAINT),
        box([0.012, yRunB + 0.06 - yDrop(BEAM), 0.06], [0.026, (yRunB + 0.06 + yDrop(BEAM)) / 2, Z0 - RS], { color: IRON, visual: true }),
        box([0.012, yRunB + 0.06 - yDrop(BEAM), 0.06], [-0.026, (yRunB + 0.06 + yDrop(BEAM)) / 2, Z0 - RS], { color: IRON, visual: true }),
        box([0.14, 0.03, 0.16], [0, yStop(BEAM) + 0.015, Z0 + 0.01], { color: IRON }),
        box([0.012, yRunB + 0.06 - yStop(BEAM), 0.012], [0.05, (yRunB + 0.06 + yStop(BEAM)) / 2, Z0 + 0.06], { color: IRON, visual: true }),
        box([0.012, yRunB + 0.06 - yStop(BEAM), 0.012], [-0.05, (yRunB + 0.06 + yStop(BEAM)) / 2, Z0 - 0.04], { color: IRON, visual: true }),
        // The corner sheave at the beam's root, and the lead sheave over the winch, each on a bracket off the wall.
        rodY(RS, 0.03, [-RS, yRunB, ZB + RS], { color: STEEL, visual: true }),
        rodY(0.012, 0.12, [-RS, yRunB + 0.04, ZB + RS], { color: IRON, visual: true }),
        ...sheave([XB + RB + RS, yRunB - RS, ZB], 'x', BEAM_PAINT),
        box([0.05, 0.05, ZB - WALL], [XB + RB + RS, yRunB + 0.02, (ZB + WALL) / 2], { color: IRON, visual: true }),
        box([0.05, 0.05, ZB - WALL], [-RS, yRunB + 0.08, (ZB + WALL) / 2], { color: IRON, visual: true }),
      ],
    });

    // The beam winch on the wall: a gear case on a back plate, the drum on its shaft in front of the case (the shaft's
    // heavy wheel inside it), the crank on a shaft of its own below, and the gear lever on the case's top.
    const ZC = ZB - 0.18; // the gear case's middle
    const frame = r.body({
      name: 'beam winch frame', at: [XB, 0, ZC], fixed: true, color: BEAM_PAINT,
      parts: [
        box([0.56, 1.5, 0.03], [0, 0.75, WALL + 0.015 - ZC], { color: IRON }),
        box([0.5, 0.06, 0.34], [0, 0.03, 0.06], { color: IRON }),
        box([0.5, 0.86, 0.18], [0, 0.95, 0], { color: BEAM_PAINT, visual: true }),
        box([0.52, 0.04, 0.2], [0, 1.4, 0], { color: IRON, visual: true }),
        // The lever's quadrant on the case's top, notched for its two places.
        box([0.012, 0.1, 0.18], [0.21, 1.47, 0], { color: IRON, visual: true }),
        // Bosses where the shafts come out of the case.
        rodZ(0.05, 0.03, [0, YB, 0.1], { color: IRON, visual: true }),
        rodZ(0.05, 0.03, [0, YB_CRANK, 0.1], { color: IRON, visual: true }),
      ],
    });
    const beamShaftAt: Vec3 = [XB, YB, ZB];
    const beamPinAt = 0.62 * RB;
    const zBeamFace = 0.079;
    const beamShaft = r.body({
      name: 'beam wheel', at: beamShaftAt, mass: 22, color: IRON,
      parts: [...handWheel(0.2, ZC - ZB, IRON), ...drivingArm(beamPinAt, zBeamFace)],
    });
    const beamShaftHinge = r.hinge(frame, beamShaft, { name: 'beam shaft', at: beamShaftAt, axis: [0, 0, -1], stiffness: BEAM_SHAFT_STIFFNESS, damping: BEAM_SHAFT_DAMPING, maxForce: CRANK_MAX, friction: 0.05 });
    const beamDrum = r.body({ name: 'beam drum', at: beamShaftAt, mass: 2, color: BEAM_PAINT, parts: drumParts(RB, 0.14, beamPinAt, BEAM_PAINT) });
    const beamOnShaft = r.hinge(beamShaft, beamDrum, { name: 'beam drum hinge', at: beamShaftAt, axis: [0, 0, -1], friction: 0.3 });
    const beamPin = r.pin(beamOnShaft, { name: 'beam pin', at: [XB, YB + beamPinAt, ZB + zBeamFace], length: 0.04, radius: 0.008, breaks: PIN });
    const crankAt: Vec3 = [XB, YB_CRANK, ZB];
    const beamCrankBody = r.body({
      name: 'beam crank', at: crankAt, mass: 8, color: BEAM_PAINT, role: 'worked',
      parts: [
        rodZ(0.15, 0.03, [0, 0, 0], { color: BEAM_PAINT }),
        rodZ(0.11, 0.034, [0, 0, 0], { color: IRON, visual: true }),
        rodZ(0.03, 0.1, [0, 0, -0.05], { color: STEEL, visual: true }),
        box([0.03, 0.17, 0.016], [0, 0.07, 0.03], { color: IRON, visual: true }),
      ],
    });
    const beamCrank = r.hinge(frame, beamCrankBody, {
      name: 'beam crank axle', at: crankAt, axis: [0, 0, -1], stops: Array.from({ length: BEAM_STOPS + 1 }, (_, i) => i * STEP),
      stiffness: 300, damping: 150, maxForce: CRANK_MAX,
      handle: { name: 'beam crank', at: [0, 0.14, 0.04], normal: [0, 0, 1], look: 'crank' },
    });
    const leverAt: Vec3 = [XB + 0.17, 1.42, ZC];
    const lever = r.body({
      name: 'gear lever', at: leverAt, mass: 0.6, color: IRON, role: 'worked',
      parts: [box([0.025, 0.26, 0.025], [0, 0.13, 0]), part.ball(0.03, { at: [0, 0.27, 0], color: '#2b2b2b', visualOnly: true })],
    });
    const gear = r.hinge(frame, lever, {
      name: 'gear lever pivot', at: leverAt, axis: [1, 0, 0], stops: [0, -0.7], stiffness: 200, damping: 20, maxForce: 10,
      handle: { name: 'gear lever', at: [0, 0.15, 0.0125], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
    });
    // Direct drive with the lever upright, the crank turning the drum's shaft as one; low gear with it pulled back,
    // three turns of the crank to one of the shaft. Either way the shaft turns with the same 15 N·m at most.
    r.couple(beamCrank, beamShaftHinge, 1, 0, { clutch: { joint: gear, engaged: 0 } });
    r.couple(beamCrank, beamShaftHinge, 1 / LOW_GEAR, 0, { clutch: { joint: gear, engaged: 1 } });

    // --- The hooks, each on its cleat, and the cables ----------------------------------------------------------------
    const hookOnCleat = (x: number, side: 1 | -1, top: number): Vec3 => [x + side * CLEAT, top - 0.0125 - BLOCK / 2, Z0];
    const lowHookAt = hookOnCleat(XL, 1, Y_CLEAT_LOW);
    const davitHookAt = hookOnCleat(XD, -1, Y_CLEAT_DAVIT);
    const beamHookAt: Vec3 = [-0.33, Y_CLEAT_BEAM - 0.0125 - BLOCK / 2, ZG + 0.075];
    const lowHook = makeHook('low crane hook', lowHookAt, LOW_PAINT);
    const davitHook = makeHook('davit hook', davitHookAt, DAVIT_PAINT);
    const beamHook = makeHook('beam hook', beamHookAt, BEAM_PAINT);
    r.seat({ name: 'low crane cleat', body: lowPost, at: lowHookAt, accepts: hooks, attach: 'weld', holding: lowHook });
    r.seat({ name: 'davit cleat', body: davitPost, at: davitHookAt, accepts: hooks, attach: 'weld', holding: davitHook });
    r.seat({ name: 'beam cleat', body: guide, at: beamHookAt, accepts: hooks, attach: 'weld', holding: beamHook });
    r.seat({ name: 'eye', body: crate, at: eyeTie, accepts: hooks, attach: 'hinge', axis: [0, 0, 1], radius: 0.07 });

    // Each cable is as long as it takes for its hook in the eye, its crane swung over the pit, to be just taut: slack
    // taken up by a turning drum jerks the pin.
    const cableFor = (o: { name: string; drums: { joint: ReturnType<typeof r.hinge>; radius: number }[]; fixed: [BodyRef | null, Vec3][]; fixedOverPit: Vec3[]; hook: BodyRef; hookAt: Vec3 }) => {
      const run = pathLength(o.fixedOverPit);
      const length = run + dist(o.fixedOverPit[o.fixedOverPit.length - 1], eyeTie);
      r.cable({ name: o.name, length, points: [...o.fixed, [o.hook, o.hookAt]], drums: o.drums });
    };
    cableFor({
      name: 'low crane cable', hook: lowHook, hookAt: lowHookAt,
      drums: [{ joint: lowWinch.crank, radius: lowR }, { joint: lowWinch.onShaft, radius: lowR }],
      fixed: [...lowWinch.lead.map((p) => [r.room, p] as [BodyRef | null, Vec3]), ...lowJib.points.map((p) => [lowJib.arm, p] as [BodyRef, Vec3])],
      fixedOverPit: [...lowWinch.lead, ...lowJib.overPit],
    });
    cableFor({
      name: 'davit cable', hook: davitHook, hookAt: davitHookAt,
      drums: [{ joint: davitWinch.crank, radius: davitR }, { joint: davitWinch.onShaft, radius: davitR }],
      fixed: [...davitWinch.lead.map((p) => [r.room, p] as [BodyRef | null, Vec3]), ...davitArm.points.map((p) => [davitArm.arm, p] as [BodyRef, Vec3])],
      fixedOverPit: [...davitWinch.lead, ...davitArm.overPit],
    });
    const beamRun: Vec3[] = [
      [XB + RB, YB, ZB],
      [XB + RB, yRunB - RS, ZB],
      [XB + RB + RS, yRunB, ZB],
      [-RS, yRunB, ZB],
      [0, yRunB, ZB + RS],
      [0, yRunB, Z0 - RS],
      [0, yDrop(BEAM), Z0],
    ];
    cableFor({
      name: 'beam cable', hook: beamHook, hookAt: beamHookAt,
      drums: [{ joint: beamShaftHinge, radius: RB }, { joint: beamOnShaft, radius: RB }],
      fixed: beamRun.map((p) => [r.room, p] as [null, Vec3]),
      fixedOverPit: beamRun,
    });

    r.goal(
      r.outline(crate, { at: [0, Y_CRATE + lift, Z0], horizontal: 0.06, vertical: 0.02 }),
      intact(lowWinch.pin), intact(davitWinch.pin), intact(beamPin),
    );
  },
});
