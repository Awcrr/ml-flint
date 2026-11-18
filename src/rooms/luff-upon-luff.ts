//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rings and channels: raise a portcullis with a winch that pulls a fraction of its weight, by clapping a tackle onto
// the hauling part of another; which of three spare blocks to clap on is set by how heavy the portcullis is and how far
// it has to rise.
//
// The portcullis hangs on its cable just clear of its sill, in a frame on the back wall, its outline above it. Its
// cable is tied under the lintel, runs down round a sheave on the portcullis's head, up over two sheaves under the
// lintel, down the right post to a floor sheave and along a floor channel to a red ring (ring A) riding on a shoe: a
// tackle of two falls, so hauling ring A a metre along its channel lifts the portcullis half a metre with twice the
// pull. The winch at the far end pulls at most 120 N and turns ten quarter turns, 2.36 m of cable; its cable runs under
// a lead sheave to a hook on a stand. Hooked into ring A, the plain way to work a tackle, it puts 240 N on the
// portcullis and stalls: every portcullis here is heavier than that.
//
// The spare tackle lies beside the first: three blocks on one cable, cable B, each on its own shelf of a rack behind
// the first channel. Cable B is tied to the becket block, runs out to a fixed block at the far end of the channel and
// back round each block's sheaves in turn, then round sheave B, back along the floor to sheave T by the frame, and out
// along a second channel to a second red ring (ring B). Any one of the blocks goes into ring A. There it is hauled
// toward the fixed block by every strand it has there, so with the hook in ring B the winch pulls the portcullis's
// hauling part with that many times its pull, and the portcullis's tackle doubles it again; a block left on its shelf
// is only a turn of the cable. The spare block has one sheave, two strands: four times the winch, 480 N on the
// portcullis. The becket block has one sheave and the end of the cable tied to it, three strands: six times, 720 N. The
// treble block has three sheaves, six strands: twelve times, 1440 N. What a block gains in pull it gives up in travel:
// ring B must run four, six or twelve times as far as the portcullis rises, and the winch's ten quarter turns run it
// 2.32 m at most, to just short of the stop at the end of its channel.
//
// The variants change the portcullis's weight, shown by the thickness of its bars (iron throughout, so its mass goes
// with its size), and the height of its outline, where it stops; and so the one block that lifts it there:
//     v0  40 kg, bars 5 cm, outline 50 cm up    spare block    becket block runs out of turns at 39 cm, treble at 19
//     v1  60 kg, bars 6 cm, outline 33 cm up    becket block   spare block stalls, treble runs out of turns at 19 cm
//     v2  100 kg, bars 8 cm, outline 17 cm up   treble block   spare block and becket block stall
// Each answer takes ring B 2 m: its block in ring A, the hook in ring B and the winch wound in, the portcullis in its
// outline from the eighth click (the seventh for the treble block); the solution winds all ten. Measured, the spare
// block lifts up to 49 kg, the becket block 73 kg and the treble block 146 kg, and the hook straight in ring A 23 kg:
// each answer lifts a fifth more than its portcullis or better, and each portcullis is a fifth or more heavier than the
// next weaker way lifts.
//
// No variant's solution opens another: each puts a different block in ring A, and played on another variant it either
// stalls with the portcullis at the foot of its frame (fewer strands than a heavier portcullis needs) or runs the winch
// out of turns 11.6 cm or more below the outline (more strands than a higher outline leaves travel for). The height of
// the outline against ring B's channel reads in any one variant, and so how many strands are few enough; the
// portcullis's heft, in its bars' thickness, only beside another variant, and no mass is shown. So a player finds how
// many strands are enough by trying, cheaply and undoably: a block too weak leaves the winch stalled and the
// portcullis where it hangs, one too strong runs the winch out of turns with ring B at the end of its channel and the
// portcullis short of its outline, by how far it shows. Every variant still turns on the
// luff upon luff: the hook straight in ring A stalls in all three.
//
// Physics. The rings ride on slides, so they never swing or tip, and the hook and the blocks are welded into them. The
// engine closes any excess length of a cable at once, so a hook set into a ring beyond its cable's reach snaps taut
// with whatever it is in. Both rings and the hook's stand are therefore the same length of cable from the lead sheave,
// and each shelf holds its block as much cable from the fixed block as ring A at rest does: whatever the winch takes in
// while nothing moves is the 3.5 cm of slack, and the hook and the blocks go between home and a ring whenever the rings
// are at rest. Cable A is cut 9 mm short, so the portcullis hangs on it 5 mm above the foot of its slide and holds ring
// A hard against its stop, with no play there for the treble block's six strands to multiply. Standing on its foot
// under a pull weaker than its weight, the portcullis would read to the cable solve as held fast, a hundred times its
// mass: a winch stalled on too weak a block would jolt it a centimetre up, and when it fell back the cable would catch
// it as if it weighed that much and throw it higher, a few times over, as far as the top of its slide. Hanging, it is
// always on its cable and read at its mass; ring A, held by its stop, takes the stall, and the portcullis rises at most
// 2.1 cm (the spare block on v1, heaved by the drum as it comes taut through the winch cable's slack). The stand holds
// the hook against the winch, so winding with the hook at home does nothing. The hook and the blocks go down only into
// seats: set down anywhere but a ring, the hook goes back onto its stand and a block onto its shelf, and where its
// cable will not reach so far it stays in the hand. So neither ever lies loose. A block set down on the floor ahead of
// ring A would leave cable B slack, by as much as 1.4 m, and the drum, spun up through that slack, would heave whatever
// block was then in ring A, too weak or not: the spare block would throw v2's portcullis 10.9 cm up, 1.5 cm short of
// its outline. The hook starts held by its shape, a toggle dropped into a pocket at the end of a shelf, and the blocks
// start welded on their shelves, as all are when put back (a block of many strands held only by its shape reads to the
// cable solve as giving way, and the cable creeps). A cable is too short for a piece's seats only when the piece is
// taken from a ring that has been hauled along: the hook then goes home once the winch is unwound, but a block, whose
// cable has no free end, will not go down again until the room is reset. So unwind before taking out a block that has
// raised the portcullis; a block that stalls hauls ring A up to 4 cm along in the second after a click (the spare block
// on v1), and taken out then it is held the same way. Ring A has one eye, one seat that takes any of the three blocks,
// so only one block is ever in it. A seat for each at the one pose would keep a second block out only by the overlap
// test, which sees the world as at the last step: two blocks put in within one step would both go in and lift more than
// either, the spare and becket blocks opening v2. (The hook has its own seat there, turned to the winch, and put in
// within one step of a block it can still go in beside it; but the two are only the hook straight in ring A, and
// stall.) Two blocks on one cable welded into one ring would also set the cable solve rattling and flinging the
// portcullis. For the same reason every block is hauled level and low: the fixed block's sheaves are stacked 1.5 cm
// apart down from the height of the rings, and each block's sheaves stand on a cranked shank at the height of the
// strands they lead to, since strands that slope, or a pull more than about 8 cm above ring A, leave a block near its
// full load creeping or flung. The becket block, which stalls under the heaviest portcullis, is the one hauled at the
// rings' height: with its strands 6 cm above its toggle it would let cable B creep there, ring B running on with ring A
// held, by as much as 30 cm, and the winch would then spin through that slack and fling the portcullis when next wound.
// The winch's ten quarter turns stop ring B 3 cm short of its stop: wound hard against it, the winch would leave the
// hook reading as held fast, and the next block wound near its load would creep. The cable solver sees only the bodies
// on a cable, so a light piece welded to a heavily loaded one lets the cable stretch by about 4 T dt^2 / m: the rings
// (8 kg), the blocks (6 kg, the treble 8) and the hook (2 kg) keep that to a few centimetres. The portcullis stops 4 mm
// above its outline; a winch stalled there may ease back to the stop below, which leaves the portcullis at most 2.8 cm
// under the middle of its outline (the becket block on v1), inside its 4.5 cm.
// Cable A runs round the pin of the sheave on the portcullis's head, a 2 kg body of its own (SHEAVE_PIN_MASS) on a
// hinge with a hundredth of a radian of play, and the portcullis is 2 kg lighter, so the two weigh the variant's mass.
// Run round the portcullis itself, the cable would meet it at the top of its slide, held there by the winch, and the
// room would never come to rest: the cable solve goes by how a body has lately answered its pulls, and against its stop
// the portcullis answers otherwise every step. Round the pin, the solve meets the portcullis only through the pin's
// hinge, and every answer comes to rest. A 1 kg pin would leave v2's answer flickering half a millimetre on its stop.

import { defineRoom, part, type CablePointOpt } from '../core/builder.ts';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

type Block = 'spare block' | 'becket block' | 'treble block';

const Y0 = 0.18; // every floor cable runs at this height
const ZP = -2.6; // the portcullis's plane, and the first lane
const XP = -2.65; // the portcullis's centre
const PW = 1.0, PH = 1.1, SILL = 0.08;
const PY = SILL + 0.003 + PH / 2; // the portcullis's centre as built, its slide's foot 2 mm below
const HANG = 0.009; // cable A is cut this much short, so the portcullis hangs on it 5 mm above its slide's foot
const UP = 0.005; // its outline and the top of its slide stand as much higher, as high above it as above the foot
const LIFT = 0.5; // the highest outline, v0's: the first lane is laid out for it
const BAR = 0.05; // the 40 kg portcullis's bars; a heavier one's are thicker by the square root of how much heavier
const LINTEL = 2.25; // the lintel's underside
const XC = XP + PW / 2 + 0.24; // cable A comes down outside the right post here
const RF = 0.08; // the floor sheave at the post's foot
const XA0 = XC + RF + 0.36; // ring A's ring, resting
const RING = 0.075, RING_BAR = 0.02; // the rings
const HEAD = 0.18; // the toggle bar on the hook and on the blocks, taller than a ring is wide
const RS = 0.07; // a spare block's sheaves: their two strands run this far either side of the lane
const BS = 0.28; // a spare block's toggle to its sheaves' pin
const BECKET = BS + 0.14; // the becket block's toggle to its becket, where cable B is tied, beyond the sheave
const RSB = 0.14, RT = 0.14; // sheave B, at the far end of the spare tackle, and sheave T, by the frame
const XS = XA0 + 2 * LIFT + BS + 0.11 + RSB + 0.14; // the far end of the spare tackle: its fixed block and sheave B
// The fixed block at the far end turns cable B back from each block's sheave to the next, its sheaves one under the
// other T apart: the becket block's strands at the top, level with the rings, the treble block's three pairs below, the
// spare block's at the bottom. Each block's sheaves stand as low under its toggle as the strands they lead to, so a
// block in ring A is hauled level.
const T = 0.015;
const LEVELS = [Y0, Y0 - T, Y0 - 2 * T, Y0 - 3 * T, Y0 - 4 * T];
const SHEAVES: Record<Block, number[]> = { 'spare block': [-4 * T], 'treble block': [-T, -2 * T, -3 * T], 'becket block': [0] };
const Z2 = ZP + RS + 2 * RSB; // the return run of cable B
const Z3 = Z2 + 2 * RT; // ring B's lane
const HOOK_L = 0.19; // from a toggle to where the hook's cable is tied
const REACH_B = 2.8; // ring B's ring, resting, to the winch's lead sheave
const XW = XA0 + Math.sqrt(REACH_B ** 2 - (Z3 - ZP) ** 2); // the lead sheave: ring A is as far from it as ring B
const XB0 = XW - REACH_B; // ring B's ring, resting
const TRAVEL_B = 2.35; // ring B runs this far along its lane, to the stop at its end
const TIE = 0.16; // a ring's cable is tied this far behind it
const XT = XB0 - TIE - 0.15; // sheave T
const RL = 0.07; // the lead sheave
const R = 0.15; // the winch drum
const XD = XW + 0.45, YD = 0.6;
const PULL = 120; // the most the winch pulls, newtons
const QUARTERS = 10; // the drum's quarter turns: all the cable it winds in, bringing ring B just short of its stop
const SLACK = 0.035; // the winch cable comes taut this far in, wherever the hook is
const RING_MASS = 8, BLOCK_MASS = 6, TREBLE_MASS = 8, HOOK_MASS = 2;
// The pin of the sheave on the portcullis's head, a body of its own that cable A runs round (see Physics), and the
// radians it may turn in the portcullis either way: 0.8 mm at the sheave's rim. The portcullis is as much lighter.
const SHEAVE_PIN_MASS = 2, SHEAVE_PIN_PLAY = 0.01;

const IRON = '#5d5a57', DARK = '#3a3431', TIMBER = '#a7794f', STONE = '#b9ae9c', BRASS = '#d9a441';

/** A version of the room: how heavy the portcullis is, how far it rises, and the one spare block that lifts it there. */
interface Variant {
  /** The portcullis's mass, kg. */
  mass: number;
  /** How far up its outline is, where it stops, m. */
  lift: number;
  /** The spare block that goes into ring A. */
  block: Block;
}
// The variants: the portcullis heavier and its outline lower in turn, so that it takes more strands to lift and
// leaves less travel for them.
const VARIANTS: readonly Variant[] = [
  { mass: 40, lift: 0.5, block: 'spare block' },
  { mass: 60, lift: 1 / 3, block: 'becket block' },
  { mass: 100, lift: 1 / 6, block: 'treble block' },
];

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Heading (degrees about y) that points a piece's +x along (dx, dz). */
const yaw = (dx: number, dz: number) => (trig.atan2(-dz, dx) * 180) / Math.PI;

/** A ring of eight bars round the x axis, centred at `at` (body coordinates), drawn only. */
function ring(at: Vec3, radius = RING, bar = RING_BAR, color = IRON): PartDef[] {
  const out: PartDef[] = [];
  const side = 2 * radius * trig.tan(Math.PI / 8) + bar * 0.4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    out.push(part.box([bar, side, bar], {
      at: add(at, [0, trig.sin(a) * radius, trig.cos(a) * radius]), rot: [(-a * 180) / Math.PI, 0, 0], color, visualOnly: true,
    }));
  }
  return out;
}

/** A wheel on an axle along `axis`, drawn only. */
function wheel(at: Vec3, radius: number, axis: 'x' | 'y' | 'z', color = BRASS): PartDef[] {
  const rot: Vec3 = axis === 'x' ? [0, 0, 90] : axis === 'z' ? [90, 0, 0] : [0, 0, 0];
  return [
    part.cylinder(radius, 0.035, { at, rot, color, visualOnly: true }),
    part.cylinder(0.018, 0.06, { at, rot, color: DARK, visualOnly: true }),
  ];
}

/**
 * A cradle for a piece with a toggle (in the piece's frame: a bar HEAD tall at x = -0.035): a shelf the piece rests
 * on at y = `rest`, as far as x = `length`, `width` across, with a pocket the toggle drops into, so a pull along +x
 * presses the toggle against the shelf's end and the piece stays. For a block whose cheeks stand `drop` lower on a
 * cranked shank, the shelf under them is that much lower. On a post down to the floor, `height` below, or with no post
 * (`height` 0) for one held from the wall.
 */
function cradle(rest: number, length: number, width: number, height: number, drop = 0): PartDef[] {
  const floor = -HEAD / 2 - 0.0025, under = rest - drop, low = Math.min(floor, under), base = low - 0.02, w = width / 2;
  const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
  return [
    slab(-0.07, length, base, low, -w, w),
    ...(low < floor ? [slab(-0.07, -0.02, low, floor, -w, w)] : []),
    ...(drop > 0
      ? [slab(-0.02, 0.02, low, rest, -w, w), ...(under > low ? [slab(BS - 0.11, length, low, under, -w, w)] : [])]
      : [slab(-0.02, length, floor, rest, -w, w)]),
    slab(-0.07, -0.05, floor, rest, -w, w),
    slab(-0.05, -0.02, floor, rest, 0.026, w),
    slab(-0.05, -0.02, floor, rest, -w, -0.026),
    ...(height > 0 ? [part.box([0.05, height + base, 0.05], { at: [length / 2, (base - height) / 2, 0] })] : []),
  ];
}

/** The toggle a hook or block goes into a ring by: a bar behind the ring, a tongue through it. */
const toggle = (): PartDef[] => [
  part.box([0.022, HEAD, 0.034], { at: [-0.035, 0, 0] }),
  part.box([0.08, 0.022, 0.022], { at: [0.005, 0, 0] }),
];

/**
 * A spare block, in its own frame: the toggle through a ring at the origin, a shank along +x to its sheaves, each
 * lying flat at one of the heights `sheaves` between cheeks above and below; cranked up to them where they stand
 * higher than the toggle.
 */
const blockParts = (sheaves: number[]): PartDef[] => {
  const hi = Math.max(...sheaves), lo = Math.min(...sheaves), mid = (hi + lo) / 2;
  const top = hi + 0.032, bottom = lo - 0.032, thick = sheaves.length > 1 ? T - 0.004 : 0.05;
  return [
    ...toggle(),
    ...(mid !== 0 ? [part.box([0.03, Math.abs(mid) + 0.015, 0.03], { at: [0.06, mid / 2, 0] })] : []),
    part.box([0.1, 0.03, 0.03], { at: [0.095, mid, 0] }),
    part.box([0.22, 0.014, 0.19], { at: [BS, top, 0] }),
    part.box([0.22, 0.014, 0.19], { at: [BS, bottom, 0] }),
    ...sheaves.map((y) => part.cylinder(RS - 0.004, thick, { at: [BS, y, 0], color: BRASS, visualOnly: true })),
    part.cylinder(0.016, top - bottom + 0.026, { at: [BS, mid, 0], color: DARK, visualOnly: true }),
  ];
};

export default defineRoom<Variant>({
  id: 'luff-upon-luff',
  number: 134,
  title: 'Rings and channels',
  group: 'Pulleys and winches',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: 'Raise the portcullis to its outline.',
  notes: 'The winch is weak; it winds in its cable and pays it out. The hook on its cable goes into either red ring, and back onto its stand when set down anywhere else. Any one of the three spare blocks goes into the ring on the portcullis\'s cable, and back onto its shelf when set down anywhere else. The rings slide along their channels.',
  palette: 'orchard',
  size: [7, 3.2, 6],
  spawn: { at: [-0.5, 1.0], look: [-0.55, 0.62, -2.4] },
  variants: VARIANTS,
  solution: ({ block }) => [
    { take: block },
    { put: block, at: [XA0, Y0 - 0.085, ZP] },
    { take: 'hook' },
    { put: 'hook', at: [XB0, Y0 - 0.085, Z3] },
    { click: 'winch', times: 10 },
  ],
  build(r, { mass, lift }) {
    // ---- The portcullis in its frame on the back wall.
    const back = -3.0;
    const postX = PW / 2 + 0.015 + 0.06; // the posts clear the portcullis by 1.5 cm
    const depth = ZP + 0.1 - back, zMid = (back + ZP + 0.1) / 2 - ZP; // from the wall to just in front of it
    const lx0 = XP - postX - 0.06, lx1 = XC + 0.12; // the lintel runs on over cable A's down-run
    r.body({
      at: [XP, 0, ZP], fixed: true, color: STONE,
      parts: [
        ...[-1, 1].map((k) => part.box([0.12, LINTEL, depth], { at: [k * postX, LINTEL / 2, zMid] })),
        part.box([lx1 - lx0, 0.18, depth], { at: [(lx0 + lx1) / 2 - XP, LINTEL + 0.09, zMid] }),
        part.box([PW + 0.2, SILL, 0.3], { at: [0, SILL / 2, 0] }),
        // The dark passage behind the portcullis, and the lips of the grooves it runs in.
        part.box([PW + 0.03, LINTEL - SILL, 0.01], { at: [0, (LINTEL + SILL) / 2, back - ZP + 0.006], color: '#2f2a2a', visualOnly: true }),
        ...[-1, 1].map((k) => part.box([0.05, LINTEL - SILL, 0.02], { at: [k * (PW / 2 - 0.005), (LINTEL + SILL) / 2, 0.06], visualOnly: true })),
      ],
    });

    // Its bars are iron, as thick as its mass makes them.
    const t = BAR * Math.sqrt(mass / 40);
    const RH = 0.08; // the sheave on the portcullis's head
    const HY = SILL + 0.003 + PH + 0.1; // its axle, resting
    const bars: PartDef[] = [];
    for (const x of [-0.4, -0.2, 0, 0.2, 0.4]) bars.push(part.box([t, PH, t], { at: [x, 0, 0] }));
    for (const y of [-0.3, 0.1]) bars.push(part.box([PW, t, 1.2 * t], { at: [0, y, 0] }));
    bars.push(part.box([PW, 1.6 * t, 1.4 * t], { at: [0, PH / 2 - 0.8 * t, 0] }));
    for (const x of [-0.4, -0.2, 0, 0.2, 0.4]) bars.push(part.box([0.7 * t, 0.7 * t, 0.7 * t], { at: [x, -PH / 2, 0], rot: [0, 45, 45], visualOnly: true }));
    const portcullis = r.body({
      name: 'portcullis', at: [XP, PY, ZP], mass: mass - SHEAVE_PIN_MASS, color: '#4f4c55', friction: 0.4,
      parts: [
        ...bars,
        part.box([0.03, 0.12, 0.06], { at: [0, PH / 2 + 0.06, 0], color: IRON, visualOnly: true }),
        // The sheave itself; its pin is a body of its own.
        part.cylinder(RH, 0.035, { at: [0, HY - PY, 0], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
      ],
    });
    r.slide(r.room, portcullis, { at: [XP, PY, ZP], axis: [0, 1, 0], limits: [-0.002, UP + lift + 0.004], friction: 30 });
    // The sheave's pin through the portcullis's head, which cable A runs round: see Physics.
    const sheaveAt: Vec3 = [XP, HY, ZP];
    const sheavePin = r.body({
      name: 'sheave pin', at: sheaveAt, mass: SHEAVE_PIN_MASS, color: DARK,
      parts: [part.cylinder(0.018, 0.06, { rot: [90, 0, 0] })],
    });
    r.hinge(portcullis, sheavePin, { at: sheaveAt, axis: [0, 0, 1], limits: [-SHEAVE_PIN_PLAY, SHEAVE_PIN_PLAY], friction: 2, maxForce: 2000 });

    // The sheaves under the lintel, and the floor sheave at the right post's foot.
    const r1 = 0.06, YC1 = LINTEL - 0.12;
    const S1: Vec3 = [XP + RH + r1, YC1, ZP], S2: Vec3 = [XC - r1, YC1, ZP];
    const FA: Vec3 = [XC + RF, Y0 + RF, ZP];
    r.body({
      at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        ...wheel(S1, r1, 'z'), ...wheel(S2, r1, 'z'),
        part.box([0.03, LINTEL - YC1, 0.04], { at: [S1[0], (LINTEL + YC1) / 2, ZP - 0.04], visualOnly: true }),
        part.box([0.03, LINTEL - YC1, 0.04], { at: [S2[0], (LINTEL + YC1) / 2, ZP - 0.04], visualOnly: true }),
        part.box([0.03, 0.05, 0.03], { at: [XP - RH, LINTEL - 0.025, ZP], visualOnly: true }),
        ...wheel(FA, RF, 'z'),
        part.box([0.2, 0.02, 0.2], { at: [FA[0], 0.01, ZP] }),
        part.box([0.04, FA[1] + 0.03, 0.02], { at: [FA[0], (FA[1] + 0.03) / 2, ZP - 0.05] }),
        part.box([0.04, FA[1] + 0.03, 0.02], { at: [FA[0], (FA[1] + 0.03) / 2, ZP + 0.05] }),
      ],
    });

    // ---- The two floor channels, and the rings riding in them on shoes, their cables tied to a lug behind. Ring B's
    // lane ends in a stop.
    const channel = (x0: number, x1: number, z: number) => r.body({
      at: [(x0 + x1) / 2, 0, z], fixed: true, color: IRON, friction: 0.3,
      parts: [
        part.box([x1 - x0, 0.02, 0.18], { at: [0, 0.01, 0] }),
        part.box([x1 - x0, 0.05, 0.02], { at: [0, 0.025, 0.08] }),
        part.box([x1 - x0, 0.05, 0.02], { at: [0, 0.025, -0.08] }),
      ],
    });
    const laneA = channel(XA0 - 0.24, XA0 + 2 * LIFT + 0.42, ZP);
    const laneB = channel(XB0 - 0.24, XW - 0.12, Z3);
    const shoeY = -(RING + RING_BAR / 2) - 0.025;
    const ringBody = (name: string, x: number, z: number) => r.body({
      name, at: [x, Y0, z], mass: RING_MASS, color: '#c2553f', friction: 0.4,
      parts: [
        part.box([0.3, 0.05, 0.11], { at: [-0.05, shoeY, 0] }),
        part.box([0.03, 0.015 - shoeY - 0.025, 0.03], { at: [-TIE, (shoeY + 0.025 + 0.015) / 2, 0], visualOnly: true }),
        ...ring([0, 0, 0], RING, RING_BAR, '#c2553f'),
      ],
    });
    const ringA = ringBody('ring A', XA0, ZP);
    // Ring A rests against its stop, held there by the portcullis hanging on cable A.
    r.slide(laneA, ringA, { at: [XA0, Y0, ZP], axis: [1, 0, 0], limits: [-0.005, 2 * LIFT + 0.15], friction: 10 });
    const ringB = ringBody('ring B', XB0, Z3);
    r.slide(laneB, ringB, { at: [XB0, Y0, Z3], axis: [1, 0, 0], limits: [-0.01, TRAVEL_B], friction: 10 });
    // The stop at the end of ring B's travel, just clear of its shoe there.
    const stopX = XB0 + TRAVEL_B + 0.1 + 0.002;
    r.body({ at: [stopX + 0.03, 0, Z3], fixed: true, color: IRON, parts: [part.box([0.06, 0.1, 0.14], { at: [0, 0.07, 0] })] });

    // ---- Cable A: tied under the lintel, down round the portcullis's sheave, up over the lintel's two sheaves,
    // down the post to the floor sheave, and along the first lane to ring A. It is HANG shorter than its run as built,
    // so the portcullis hangs on it just clear of its sill, with ring A pulled back against its stop.
    const s = Math.SQRT1_2;
    const pointsA: CablePointOpt[] = [
      [r.room, [XP - RH, LINTEL, ZP]],
      [sheavePin, [XP - RH, HY, ZP]], [sheavePin, [XP, HY - RH, ZP]], [sheavePin, [XP + RH, HY, ZP]],
      [r.room, [S1[0] - r1, YC1, ZP]], [r.room, [S1[0], YC1 + r1, ZP]],
      [r.room, [S2[0], YC1 + r1, ZP]], [r.room, [S2[0] + r1, YC1, ZP]],
      [r.room, [XC, FA[1], ZP]], [r.room, [FA[0] - RF * s, FA[1] - RF * s, ZP]], [r.room, [FA[0], Y0, ZP]],
      [ringA, [XA0 - TIE, Y0, ZP]],
    ];
    const runA = pointsA.reduce((sum, [, at], i) => (i ? sum + dist(pointsA[i - 1][1], at) : 0), 0);
    r.cable({ name: 'cable A', points: pointsA, length: runA - HANG });

    // ---- The spare tackle: three blocks on one cable, cable B, each lying on its own shelf on a rack behind the first
    // lane. Cable B is tied to the becket block's becket and runs out to the fixed block at the far end of the first
    // lane, back round the becket block's sheave, out again, back round each of the treble block's three sheaves in
    // turn, out again, back round the spare block's sheave, out round sheave B, back along the return run to sheave
    // T by the frame, and out along ring B's lane. A block in ring A is hauled toward the far end by every strand it
    // has there; a block on its shelf is only a turn of the cable.
    const [LY, LZa, LZb, LZc, LX] = LEVELS;
    // A sheave of the fixed block, on edge in the lane's plane at z: down from the strand going out at yTop to the
    // one coming back at yFoot.
    const turn = (z: number, yTop: number, yFoot: number): Vec3[] => [[XS, yTop, z], [XS + (yTop - yFoot) / 2, (yTop + yFoot) / 2, z], [XS, yFoot, z]];
    const F0: Vec3[] = [[XS, LY, ZP], [XS + RS / 2, LY, ZP - RS / 2], [XS, LY, ZP - RS]]; // lying flat, from the becket strand
    const F1 = turn(ZP + RS, LY, LZa), F2 = turn(ZP - RS, LZa, LZb), F3 = turn(ZP + RS, LZb, LZc), F4 = turn(ZP - RS, LZc, LX);
    const intoSB: Vec3 = [XS, LX, ZP + RS];
    // Where cable B passes each block, in its frame, and the fixed points either side: a list of runs, each a polyline
    // of fixed points (world) and the block's points (in its frame, marked by `on`).
    type Run = ({ at: Vec3 } | { on: Vec3 })[];
    const sheave = (y: number, inZ: number): { on: Vec3 }[] => [{ on: [BS, y, inZ] }, { on: [BS - RS, y, 0] }, { on: [BS, y, -inZ] }];
    const runs: Record<Block, Run[]> = {
      'becket block': [[{ on: [BECKET, LY - Y0, 0] }, { at: F0[0] }], [{ at: F0[2] }, ...sheave(LY - Y0, -RS), { at: F1[0] }]],
      'treble block': [
        [{ at: F1[2] }, ...sheave(LZa - Y0, RS), { at: F2[0] }],
        [{ at: F2[2] }, ...sheave(LZb - Y0, -RS), { at: F3[0] }],
        [{ at: F3[2] }, ...sheave(LZc - Y0, RS), { at: F4[0] }],
      ],
      'spare block': [[{ at: F4[2] }, ...sheave(LX - Y0, -RS), { at: intoSB }]],
    };
    const place = (e: { at: Vec3 } | { on: Vec3 }, at: Vec3, rot: Vec3): Vec3 => ('at' in e ? e.at : add(at, rotate(quatFromEuler(rot), e.on)));
    const runLength = (block: Block, at: Vec3, rot: Vec3) => runs[block].reduce((sum, run) =>
      sum + run.reduce((l, e, i) => (i ? l + dist(place(run[i - 1], at, rot), place(e, at, rot)) : 0), 0), 0);
    // Each shelf holds its block pointing at the far end, where it takes as much cable as in ring A at rest.
    const ZG = ZP - 0.27; // the rack, behind the first lane
    const shelfFor = (block: Block, y: number) => {
      const pose = (x: number) => ({ at: [x, y, ZG] as Vec3, rot: [0, yaw(XS - x, ZP - ZG), 0] as Vec3 });
      const inRing = runLength(block, [XA0 - 0.005, Y0, ZP], [0, 0, 0]); // ring A rests back against its stop
      let lo = XA0 - 0.5, hi = XA0 + 0.5;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2, p = pose(mid);
        if (runLength(block, p.at, p.rot) > inRing) lo = mid; else hi = mid;
      }
      return pose(lo);
    };
    // The rack: the spare block's shelf on a post, the treble block's over it and the becket block's on top,
    // held from the wall on brackets.
    const shelves: Record<Block, { at: Vec3; rot: Vec3 }> = {
      'spare block': shelfFor('spare block', 0.38),
      'treble block': shelfFor('treble block', 0.65),
      'becket block': shelfFor('becket block', 0.99),
    };
    const spare = r.body({ name: 'spare block', ...shelves['spare block'], mass: BLOCK_MASS, carry: true, seatsOnly: true, ccd: true, color: 2, friction: 0.6, parts: blockParts(SHEAVES['spare block']) });
    const becket = r.body({
      name: 'becket block', ...shelves['becket block'], mass: BLOCK_MASS, carry: true, seatsOnly: true, ccd: true, color: 2, friction: 0.6,
      parts: [
        ...blockParts(SHEAVES['becket block']),
        // The becket: a lug past the sheave with an eye the cable is tied to.
        part.box([0.05, 0.014, 0.03], { at: [BS + 0.12, LY - Y0, 0] }),
        part.cylinder(0.018, 0.016, { at: [BECKET - 0.005, LY - Y0, 0], color: DARK, visualOnly: true }),
      ],
    });
    const treble = r.body({ name: 'treble block', ...shelves['treble block'], mass: TREBLE_MASS, carry: true, seatsOnly: true, ccd: true, color: 2, friction: 0.6, parts: blockParts(SHEAVES['treble block']) });
    const bodies: Record<Block, typeof spare> = { 'spare block': spare, 'becket block': becket, 'treble block': treble };
    for (const block of ['spare block', 'becket block', 'treble block'] as const) {
      const shelf = shelves[block], body = bodies[block];
      const rest = -0.041; // under a block's lower cheek
      const onWall = block !== 'spare block';
      r.body({ ...shelf, fixed: true, color: TIMBER, parts: cradle(rest, 0.43, 0.11, onWall ? 0 : shelf.at[1], -Math.min(...SHEAVES[block])) });
      if (onWall) {
        r.body({
          at: [shelf.at[0] + 0.2, shelf.at[1] - HEAD / 2 - 0.0225 - 0.025, (back + ZG) / 2], fixed: true, color: TIMBER,
          parts: [part.box([0.05, 0.05, ZG - back + 0.03], {})],
        });
      }
      r.seat({ name: `${block} shelf`, ...shelf, radius: 10, accepts: [body], attach: 'weld', holding: body });
    }
    // One seat in ring A for all three blocks: its own check, not the overlap test, keeps a second block out. A block's
    // toggle drops through the ring at any heading, and its strands draw it into line.
    r.seat({ name: 'ring A for a block', body: ringA, at: [XA0, Y0, ZP], radius: 0.18, accepts: [spare, becket, treble], attach: 'weld', orient: { spin: [0, 1, 0] } });

    // Sheave B lies as low as the spare block's strands, which lead out to it level, and the return run climbs from
    // there to sheave T, at the height of the rings.
    const SB: Vec3 = [XS, LX, ZP + RS + RSB];
    const TT: Vec3 = [XT, Y0, Z2 + RT];
    const pin = (at: Vec3): PartDef[] => [
      part.box([0.12, 0.02, 0.12], { at: [at[0], 0.01, at[2]] }),
      part.cylinder(0.02, at[1] - 0.02, { at: [at[0], (at[1] - 0.02) / 2 + 0.02, at[2]], color: DARK }),
    ];
    r.body({
      at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        // The fixed block: an iron case on a post, cable B going into it at each sheave's height.
        part.box([0.16, 0.02, 0.2], { at: [XS + 0.05, 0.01, ZP] }),
        part.box([0.04, LX - 0.03, 0.04], { at: [XS + 0.05, (LX - 0.03) / 2 + 0.02, ZP] }),
        part.box([0.07, LY - LX + 0.05, 2 * RS + 0.03], { at: [XS + 0.033, (LY + LX) / 2, ZP - 0.005] }),
        // Sheave B and sheave T, lying flat on pins.
        ...pin(SB), ...wheel(SB, RSB, 'y'),
        ...pin(TT), ...wheel(TT, RT, 'y'),
      ],
    });
    const along = (block: Block, run: Run) => run.map((e): [typeof spare | typeof r.room, Vec3] =>
      ('at' in e ? [r.room, e.at] : [bodies[block], place(e, shelves[block].at, shelves[block].rot)]));
    const [toF0, fromF0] = runs['becket block'];
    const [ta, tb, tc] = runs['treble block'];
    r.cable({
      name: 'cable B',
      points: [
        ...along('becket block', toF0).slice(0, 1),
        ...F0.map((p): [typeof r.room, Vec3] => [r.room, p]),
        ...along('becket block', fromF0).slice(1, -1),
        ...F1.map((p): [typeof r.room, Vec3] => [r.room, p]),
        ...along('treble block', ta).slice(1, -1),
        ...F2.map((p): [typeof r.room, Vec3] => [r.room, p]),
        ...along('treble block', tb).slice(1, -1),
        ...F3.map((p): [typeof r.room, Vec3] => [r.room, p]),
        ...along('treble block', tc).slice(1, -1),
        ...F4.map((p): [typeof r.room, Vec3] => [r.room, p]),
        ...along('spare block', runs['spare block'][0]).slice(1, -1),
        [r.room, intoSB], [r.room, [XS + RSB, LX, SB[2]]], [r.room, [XS, LX, Z2]],
        [r.room, [XT, Y0, Z2]], [r.room, [XT - RT, Y0, TT[2]]], [r.room, [XT, Y0, Z3]],
        [ringB, [XB0 - TIE, Y0, Z3]],
      ],
    });

    // ---- The winch: a heavy drum between two cheeks, the cable off its back under a lead sheave on the floor.
    const winchFrame = r.body({
      at: [XD, 0, Z3], fixed: true, color: IRON,
      parts: [
        part.box([0.56, 0.04, 0.62], { at: [0, 0.02, 0] }),
        part.box([0.4, YD + 0.12, 0.04], { at: [0, (YD + 0.12) / 2, 0.23] }),
        part.box([0.4, YD + 0.12, 0.04], { at: [0, (YD + 0.12) / 2, -0.23] }),
        ...wheel([XW - XD, Y0 + RL, 0], RL, 'z'),
        part.box([0.04, Y0 + RL + 0.03, 0.02], { at: [XW - XD, (Y0 + RL + 0.03) / 2, 0.04] }),
        part.box([0.04, Y0 + RL + 0.03, 0.02], { at: [XW - XD, (Y0 + RL + 0.03) / 2, -0.04] }),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [XD, YD, Z3], mass: 60, angularDamping: 0.3,
      parts: [
        part.cylinder(R, 0.34, { rot: [90, 0, 0], color: TIMBER }),
        part.cylinder(0.23, 0.035, { at: [0, 0, 0.17], rot: [90, 0, 0], color: IRON }),
        part.cylinder(0.23, 0.035, { at: [0, 0, -0.17], rot: [90, 0, 0], color: IRON }),
        part.box([0.03, 0.36, 0.012], { at: [0, 0, 0.19], visualOnly: true, color: '#e89a2c' }),
      ],
    });
    const winch = r.hinge(winchFrame, drum, {
      at: [XD, YD, Z3], axis: [0, 0, -1], stops: Array.from({ length: QUARTERS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 60, maxForce: PULL * R,
      handle: { name: 'winch', at: [0, 0, 0.28], normal: [0, 0, 1] },
    });

    // ---- The hook, resting on its stand in front of ring B's lane, as much cable from the lead sheave as either ring.
    const hookParts: PartDef[] = [
      ...toggle(),
      part.box([0.1, 0.034, 0.03], { at: [0.095, 0, 0] }),
      part.box([0.045, 0.05, 0.016], { at: [0.165, 0, 0], visualOnly: true }),
    ];
    const W: Vec3 = [XW, Y0, Z3];
    const reach = REACH_B - HOOK_L; // lead sheave to the hook's tie, hooked in either ring
    const ZH = Z3 + 1.2, YH = 0.45;
    const rho = HOOK_L + Math.sqrt(reach ** 2 - (YH - Y0) ** 2);
    const XH = XW - Math.sqrt(rho ** 2 - (ZH - Z3) ** 2);
    const hookRot: Vec3 = [0, yaw(XW - XH, Z3 - ZH), 0];
    const hookAt: Vec3 = [XH, YH, ZH];
    const hook = r.body({ name: 'hook', at: hookAt, rot: hookRot, mass: HOOK_MASS, carry: true, seatsOnly: true, ccd: true, color: '#6b93c9', friction: 0.6, parts: hookParts });
    r.body({ at: hookAt, rot: hookRot, fixed: true, color: TIMBER, parts: cradle(-0.019, 0.17, 0.06, YH) });
    r.seat({ name: 'stand', at: hookAt, rot: hookRot, radius: 10, accepts: [hook], attach: 'weld' });
    // The hook's toggle drops through either ring at any heading, and its cable draws it into line.
    r.seat({ name: 'ring A for the hook', body: ringA, at: [XA0, Y0, ZP], rot: [0, yaw(XW - XA0, Z3 - ZP), 0], radius: 0.18, accepts: [hook], attach: 'weld', orient: { spin: [0, 1, 0] } });
    r.seat({ name: 'ring B for the hook', body: ringB, at: [XB0, Y0, Z3], radius: 0.18, accepts: [hook], attach: 'weld', orient: { spin: [0, 1, 0] } });

    const exit: Vec3 = [XD - R, YD, Z3];
    const under: Vec3 = [XW + RL * s, Y0 + RL - RL * s, Z3];
    const tie = add(hookAt, rotate(quatFromEuler(hookRot), [HOOK_L, 0, 0]));
    r.cable({
      name: 'winch cable',
      points: [[r.room, exit], [r.room, under], [r.room, W], [hook, tie]],
      length: dist(exit, under) + dist(under, W) + dist(W, tie) + SLACK,
      drum: { joint: winch, radius: R },
    });

    r.goal(r.outline(portcullis, { at: [XP, PY + UP + lift, ZP], vertical: 0.045 }));
  },
});
