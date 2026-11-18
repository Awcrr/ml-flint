//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Magnet crane: a small jib crane lifts an iron casting with an electromagnet on its hook. Its current comes from three
// cells in a holder at the post's foot, through a knife switch; the casting goes from its pallet onto a plinth.
//
// The crane: a post, a jib that slews round it (a lever on its sleeve, 30 degrees a click), a trolley that runs along the
// jib (four stops) and a drum on the trolley that winds the hook up and down on a cable (five stops, 40 cm apart). Under
// the hook block hangs an electromagnet, upside down, with a broad shoe round its pole. Its two wires run along the jib
// and down the sleeve to the bench at the post's foot: the red one to the knife switch and on to a clip of the holder,
// the black one to another clip. The holder has three places side by side, back, middle and front, each a cell's length
// between two brass clips and each a seat that takes a cell either way round and keeps it the way it was set. Nothing
// joins one place to another but two copper straps, one along each end of the holder 3.5 cm out from the clips: each
// has a stub in to the clips of two places at its end, and passes the third place's clip there, if it passes one, 3 cm
// clear. So the red lead, the three places and the two straps make one chain from clip to clip, to the black lead.
// Cells lie in the back and middle places, the front place is empty, and the spare cell lies in a tray beside it on the
// left: all three the same way, their + ends (the brass cap by the red band) to the right. A pilot lamp stands between
// the holder and the switch, wired across the holder's output (from the red lead's clip to the black wire's terminal
// on the sleeve): a 3 V lamp of 12 ohms, so it shows what the cells give, switch open or shut.
//
// The crux: cells in a chain add only when the current goes into each one's - and out of its +, so where a strap joins
// two cells it must join one's + to the other's -; lying the same way, as in a torch, is not what counts. In every
// variant the straps run one place backwards to the other two, so the spare set in as it lies leaves one cell working
// against another: one cell's worth, 1.33 V across the coil with the lamp drawing too. The magnet then pulls 57 N at the
// casting (73 N rated, 0.79 of it at 0.89 of a cell's volts, 0.98 of that across the shoe's half millimetre) against
// the casting's 88 N: it clings but cannot lift it, the hoist draws the magnet off it, and the lamp glows a dull orange
// (0.2 of full). With the cell in the backward place turned round the three add: 4.0 V across the coil, the pull at its
// cap, 2.25 times the rated pull, 161 N, and it lifts the casting easily; the lamp burns white (past full). With a place
// empty there is no circuit: the lamp is dark and the magnet pulls nothing. Opening the switch drops whatever the magnet
// holds; dropped from over the plinth, the casting bounces off it. The cable hoist jolts a little as it takes up the
// load, so lifting takes more than the casting's weight. Measured by changing the rated pull: three cells that add carry
// the casting to the plinth from 56 N (54 lifts it and drops it), so 73 is 30% clear of that; on one cell's worth the
// magnet barely stirs the casting at 130 N and carries it only from 160 N (155 lifts it and drops it), 2.2 times what
// it has.
//
// The variants are which clips the straps join, and so which place runs backwards and which cell is turned:
//     v0  right strap back to front, past the middle; left strap front to middle; the red lead in at the middle's
//         right clip, the black out at the back's left. The front place runs backwards: the spare goes in turned.
//     v1  right strap back to middle; left strap middle to front; red in at the front's right, black out at the back's
//         left. The middle runs backwards: the spare goes in as it lies, and the middle cell is turned.
//     v2  right strap middle to back; left strap back to front, past the middle; red in at the front's right, black
//         out at the middle's left. The back runs backwards: the spare goes in as it lies, and the back cell is turned.
// Each opens too with the other two turned and the backward one left (v0: the spare in as it lies, the back and middle
// cells turned), since the magnet pulls the same whichever way the current goes. Of the eight ways the three cells can
// lie, in each variant only that variant's two lift the casting; the other
// six leave it on its pallet. Up to turning all three, the cells lie four ways, and each variant's straps make one of
// them add, a different one in each: any other gives one cell's worth. So no variant's answer opens another (played on
// another, it turns a cell that should stay, or leaves the backward one), and nothing on the way to one is another's:
// the spare set in as it lies, the first step of v1's and v2's answers, gives one cell's worth in all three. A player
// tells the variants apart by looking, at which clips each strap's stubs reach and where the leads come in, and so at
// which cells a strap joins + to + or - to -; or by trying, cheaply and undoably: set the spare in, then turn one cell
// at a time and watch the lamp, which burns white only when the backward one is turned and stays a dull orange
// otherwise.
//
// Lowered from the top, the fourth stop sets the magnet on the casting with the cable slack; the second stop carries it
// clear of the plinth, and from there one stop down sets it on the plinth in its outline. The casting and the plinth's
// outline both stand where a stop of the jib and one of the trolley meet, so the magnet comes down on the middle of the
// casting and sets it down in the middle of the outline. The hook block and the casting are heavily damped (as if in
// thick air), so the load hangs still within a few seconds of a slew or a trolley move, and lands within a centimetre.
// The hoist is slow (15 cm a second), so it takes up the load gently. The magnet hangs on a single cable, so the casting
// keeps its own heading as the jib slews: the outline is turned as the casting starts. The jib never slews towards the
// player, so it never swings the load over the bench, and a lip round the bench stops a cell set down loose there from
// rolling off it (a round cell on a flat top creeps sideways in the engine). The black lead runs nearly taut up to the
// sleeve, so it stands clear of the cells rather than lying across them.
//
// With two cells end to end and the spare turned the other way, the answer would always be to turn the spare, which
// whoever knows that cells add + to - can do without looking.
//
// The core's magnet pull is a force over the step, across from the pole's middle (src/core/circuit.ts;
// tests/circuit.test.ts has it), so a light magnet resting on the casting with its pull on does not walk off it.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The post, and the jib that slews round it. The jib is built pointing back to the right; on it, r runs out along the
// jib from the post's axis and t across it (-t towards the player, as built).
const PX = 0, PZ = -0.9;
const POST = 0.16;
const BEAM_Y = 2.42, BEAM_H = 0.14, BEAM_W = 0.1;
const JIB_L = 2.35;
const BUILT = 120; // which way the jib points as built: degrees round from +z (towards the player) through +x
const SLEWS = [-90, -60, -30, 0, 30, 60, 90, 120, 150]; // from there, 30 degrees a click, never towards the player
const REACH = [0.9, 1.3, 1.7, 2.1]; // trolley stops, out from the post
const TROLLEY_Y = BEAM_Y - BEAM_H / 2 - 0.045;
const DRUM_R = 0.08, DRUM_Y = TROLLEY_Y - 0.12;
// The magnet's pole face at each stop of the hoist, from the top down to below the top of the casting on its pallet.
const FACES = [1.65, 1.25, 0.85, 0.45, 0.05];
const FACE0 = FACES[0];

// The electromagnet, upside down under the hook block, with a broad shoe round its pole.
const PULL = 73; // N at the pole's face on one cell's rated volts; with the square of the current, up to 2.25 times
const REACH_MAG = 0.06; // a lifting magnet's broad face reaches further than the core's 4 cm
const POLE_DROP = 0.107; // from the device's origin down to its pole's face, upside down
const SHOE_R = 0.11;

// The casting on its pallet, back left of the crane, and the plinth its outline is on, back right.
const CAST: Vec3 = [0.3, 0.12, 0.22];
const M_CAST = 9;
const PALLET_TOP = 0.12;
const CAST_SLEW = 120, CAST_R = 1.7;
const PLINTH_TOP = 0.8;
const PLINTH_SLEW = 30, PLINTH_R = 1.3;

// The bench at the post's foot: the holder of three cells side by side, the tray with the spare cell beside it, the
// pilot lamp and the knife switch.
const TOP = 0.8;
const BENCH_Z = -0.56;
const HX = -0.15; // the holder's middle, across the room
const PLACES = [-0.685, -0.575, -0.465]; // its three places, back to front, each a cell lying across the room
const PLACE_NAMES = ['back', 'middle', 'front'];
const CELL_L = 0.2, CELL_R = 0.045;
const CELL_Y = TOP + 0.04 + Math.sqrt(CELL_R ** 2 - 0.022 ** 2);
const CLIP_X = CELL_L / 2 + 0.001 + 0.008; // each clip's middle from the holder's middle: a millimetre off a cell's end
const STRAP_X = CLIP_X + 0.008 + 0.035; // the strap along each end of the holder, 3.5 cm out from the clips
const TX = -0.456, TZ = PLACES[2]; // the tray, beside the front place
const SX = 0.2, SZ = -0.6; // the knife switch's hinge
const LAMP_X = 0.085, LAMP_Z = -0.65; // the pilot lamp, between the holder and the switch

// What varies: which clips the two straps join, and so which place's cell must run the other way to the others.
/** A copper strap along one end of the holder (side -1 left, 1 right), with a stub to each of two places' clips there. */
interface Strap { side: -1 | 1; joins: [number, number] }
/** A clip: its place (0 back, 1 middle, 2 front) and its end of the holder. */
type Clip = [number, -1 | 1];
interface Wiring {
  straps: [Strap, Strap];
  /** The clip the red lead from the switch comes to, and the clip the black lead to the magnet leaves. */
  red: Clip;
  black: Clip;
  /** The place whose cell must lie the other way to the other two's. */
  odd: number;
}
const VARIANTS: Wiring[] = [
  // The front place runs backwards: the spare goes in turned.
  { straps: [{ side: 1, joins: [0, 2] }, { side: -1, joins: [2, 1] }], red: [1, 1], black: [0, -1], odd: 2 },
  // The middle: the spare goes in as it lies, and the middle cell is turned.
  { straps: [{ side: 1, joins: [0, 1] }, { side: -1, joins: [1, 2] }], red: [2, 1], black: [0, -1], odd: 1 },
  // The back: the spare goes in as it lies, and the back cell is turned.
  { straps: [{ side: 1, joins: [1, 0] }, { side: -1, joins: [0, 2] }], red: [2, 1], black: [1, -1], odd: 0 },
];
/** Where a cell in a place rests: the surface point under its middle, for a solution's put. */
const restAt = (place: number): Vec3 => [HX, CELL_Y - CELL_R, PLACES[place]];

const STEEL = '#5b5650', YELLOW = 3, WOOD = '#b98a57', WOOD_DARK = '#8a6038', STONE = '#a59d90', SLATE = '#4a4d52', SHOE = '#3f4448';
const RED = '#c8322b', BLACK = '#2a2b30';

/** A point on the jib slewed `slew` degrees from where it is built: r out along it, t across it, at height y. */
const onJib = (r: number, y: number, t = 0, slew = 0): Vec3 => {
  const a = deg(BUILT + slew);
  return [PX + t * trig.cos(a) + r * trig.sin(a), y, PZ - t * trig.sin(a) + r * trig.cos(a)];
};
const JIB_ROT: Vec3 = [0, BUILT, 0];
const ALONG: Vec3 = [trig.sin(deg(BUILT)), 0, trig.cos(deg(BUILT))];

export default defineRoom({
  id: 'magnet-crane',
  number: 162,
  title: 'Magnet crane',
  group: 'Circuits',
  abilities: [],
  goal: 'Set the iron casting on the plinth in its outline.',
  notes: 'The lever on the post slews the jib, the trolley runs along it, and the crank on the trolley winds the magnet up and down. The magnet pulls iron only while a current flows round its circuit, through the knife switch and the holder, and pulls harder the more current there is. A cell drives current out of its + end, the brass cap by the red band. Each place in the holder takes a cell either way round, between two brass clips; a copper strap joins the clips its stubs reach, and nothing else joins one place to another. The pilot lamp is wired across the holder, and glows by the voltage the cells give it.',
  palette: 'workshop',
  size: [7, 3.2, 7],
  spawn: { at: [0.3, 2.4], look: [-0.2, 1.35, -1.4] },
  variants: VARIANTS,
  solution: ({ odd }) => [
    { take: 'spare cell' },
    { put: 'spare cell', at: restAt(2), rot: [0, odd === 2 ? 180 : 0, 0] },
    ...(odd === 2 ? [] : [
      { take: `${PLACE_NAMES[odd]} cell` },
      { put: `${PLACE_NAMES[odd]} cell`, at: restAt(odd), rot: [0, 180, 0] as Vec3 },
    ]),
    { click: 'switch', times: 1 },
    { click: 'slewing lever', times: 4 },
    { click: 'trolley', times: 2 },
    { click: 'hoist', times: 4 },
    { click: 'hoist', times: -3 },
    { click: 'slewing lever', times: -3 },
    { click: 'trolley', times: -1 },
    { click: 'hoist', times: 1 },
  ],
  build(r, { straps, red, black }) {
    // The post, on a base plate.
    const post = r.body({
      name: 'post', at: [PX, 0, PZ], fixed: true, color: STEEL,
      parts: [
        part.box([POST, BEAM_Y + 0.1, POST], { at: [0, (BEAM_Y + 0.1) / 2, 0] }),
        part.box([0.5, 0.03, 0.5], { at: [0, 0.015, 0] }),
      ],
    });

    // The jib: a collar on the post's top, the beam out over the room, a counterweight behind, a tie from a king post,
    // and a sleeve down the post with the slewing lever at chest height, pointing the other way to the beam. One body.
    const kingTop = 3.0, tieAt = 1.7;
    const tie = (z0: number, y0: number, z1: number, y1: number): PartDef => {
      const dz = z1 - z0, dy = y1 - y0;
      return part.box([0.02, 0.02, trig.hypot(dz, dy)], { at: [0, (y0 + y1) / 2, (z0 + z1) / 2], rot: [(-trig.atan2(dy, dz) * 180) / Math.PI, 0, 0], color: STEEL, visualOnly: true });
    };
    const LEVER_Y = 1.25, LEVER_R = 0.5;
    const flange = (y: number) => part.box([BEAM_W + 0.04, 0.015, JIB_L - 0.12], { at: [0, y, (JIB_L + 0.12) / 2], visualOnly: true });
    const jib = r.body({
      name: 'jib', at: [PX, 0, PZ], rot: JIB_ROT, mass: 20, color: YELLOW, angularDamping: 6,
      parts: [
        part.box([BEAM_W, BEAM_H, JIB_L - 0.12], { at: [0, BEAM_Y, (JIB_L + 0.12) / 2] }),
        part.box([0.14, 0.18, 0.5], { at: [0, BEAM_Y, -0.3] }),
        part.box([0.26, 0.26, 0.22], { at: [0, BEAM_Y, -0.5], color: STONE }),
        part.cylinder(0.12, 0.2, { at: [0, BEAM_Y, 0] }),
        part.box([0.08, kingTop - BEAM_Y, 0.08], { at: [0, (kingTop + BEAM_Y) / 2, 0], visualOnly: true }),
        tie(0, kingTop, tieAt, BEAM_Y + BEAM_H / 2),
        tie(0, kingTop, -0.45, BEAM_Y + 0.13),
        flange(BEAM_Y + BEAM_H / 2 - 0.0075),
        flange(BEAM_Y - BEAM_H / 2 + 0.0075),
        part.box([0.03, 0.18, 0.03], { at: [0, BEAM_Y, JIB_L - 0.02], visualOnly: true }),
        part.cylinder(0.11, BEAM_Y - 0.1 - 1.05, { at: [0, (BEAM_Y - 0.1 + 1.05) / 2, 0], visualOnly: true }),
        part.box([0.05, 0.05, LEVER_R - 0.08], { at: [0, LEVER_Y, -(LEVER_R + 0.08) / 2] }),
        part.cylinder(0.025, 0.16, { at: [0, LEVER_Y + 0.06, -LEVER_R], color: STEEL }),
      ],
    });
    r.hinge(post, jib, {
      at: [PX, BEAM_Y, PZ], axis: [0, 1, 0], stops: SLEWS.map(deg), start: SLEWS.indexOf(0),
      stiffness: 1500, damping: 500, maxForce: 40,
      handle: { name: 'slewing lever', at: [0, LEVER_Y + 0.14, -LEVER_R], normal: [0, 1, 0], look: 'crank' },
    });

    // The trolley under the beam, and the hoist drum it carries.
    const r0 = REACH[0];
    const trolley = r.body({
      name: 'trolley', at: onJib(r0, TROLLEY_Y), rot: JIB_ROT, mass: 5, color: STEEL,
      parts: [
        part.box([0.16, 0.07, 0.26]),
        ...[-1, 1].map((s) => part.box([0.012, 0.2, 0.24], { at: [s * 0.072, 0.06, 0], visualOnly: true })),
        // Its wheels run on the beam's bottom flange, either side of the web.
        ...[-1, 1].flatMap((s) => [-1, 1].map((e) => part.cylinder(0.028, 0.014, { at: [s * (BEAM_W / 2 + 0.008), BEAM_Y - BEAM_H / 2 + 0.015 + 0.028 - TROLLEY_Y, e * 0.08], rot: [0, 0, 90], visualOnly: true }))),
        ...[-1, 1].map((s) => part.box([0.012, 0.16, 0.2], { at: [s * 0.085, DRUM_Y - TROLLEY_Y + 0.03, -DRUM_R], visualOnly: true })),
      ],
    });
    r.slide(jib, trolley, {
      at: onJib(r0, TROLLEY_Y), axis: ALONG, stops: REACH.map((x) => x - r0),
      stiffness: 2500, damping: 900, maxForce: 60,
      handle: { name: 'trolley', at: [-0.08, 0, 0], normal: [-1, 0, 0] },
    });
    const drum = r.body({
      name: 'drum', at: onJib(r0 - DRUM_R, DRUM_Y), rot: JIB_ROT, mass: 2, color: WOOD_DARK,
      parts: [
        part.cylinder(DRUM_R, 0.13, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(DRUM_R + 0.02, 0.012, { at: [s * 0.07, 0, 0], rot: [0, 0, 90], color: STEEL, visualOnly: true })),
      ],
    });
    const hoist = r.hinge(trolley, drum, {
      at: onJib(r0 - DRUM_R, DRUM_Y), axis: [ALONG[2], 0, -ALONG[0]],
      stops: FACES.map((f) => -(FACE0 - f) / DRUM_R),
      stiffness: 300, damping: 400, maxForce: 14,
      handle: { name: 'hoist', at: [-0.08, 0, 0], normal: [-1, 0, 0], look: 'crank' },
    });

    // The magnet: an electromagnet hung upside down under a hook block, a broad shoe round its pole, standing 0.5 mm
    // proud of it, so the casting sits flat on the shoe.
    const mAt: Vec3 = onJib(r0, FACE0 + POLE_DROP);
    const magnet = r.electromagnet({ name: 'magnet', at: [mAt[0], mAt[1], mAt[2] + 0.008], rot: [0, 0, 180], fixed: false, mass: 0.8, pull: PULL, reach: REACH_MAG });
    const blockY = mAt[1] + 0.05, bailY = mAt[1] + 0.14;
    const hook = r.body({
      name: 'hook block', at: [mAt[0], blockY, mAt[2]], mass: 2.2, color: YELLOW, linearDamping: 2.5, angularDamping: 6,
      parts: [
        part.box([0.09, 0.1, 0.1]),
        part.box([0.02, 0.05, 0.02], { at: [0, 0.07, 0], color: STEEL }),
        part.cylinder(SHOE_R, 0.012, { at: [0, FACE0 - 0.0005 + 0.006 - blockY, 0], color: SHOE }),
      ],
    });
    r.weld(hook, magnet);
    r.cable({ points: [[trolley, onJib(r0, DRUM_Y)], [hook, [mAt[0], bailY, mAt[2]]]], drum: { joint: hoist, radius: DRUM_R } });

    // The casting on its pallet, and the plinth.
    r.body({
      at: onJib(CAST_R, 0, 0, CAST_SLEW), rot: [0, BUILT + CAST_SLEW, 0], fixed: true, color: WOOD,
      parts: [
        part.box([0.6, 0.03, 0.7], { at: [0, PALLET_TOP - 0.015, 0] }),
        ...[-1, 0, 1].map((k) => part.box([0.08, PALLET_TOP - 0.03, 0.7], { at: [k * 0.26, (PALLET_TOP - 0.03) / 2, 0], color: WOOD_DARK })),
      ],
    });
    const casting = r.body({
      name: 'casting', at: onJib(CAST_R, PALLET_TOP + CAST[1] / 2, 0, CAST_SLEW), rot: [0, BUILT + CAST_SLEW, 0], mass: M_CAST, friction: 0.6,
      linearDamping: 2, angularDamping: 3,
      parts: [
        part.box(CAST, { metal: 'iron' }),
        part.box([CAST[0] + 0.04, 0.025, CAST[2] + 0.04], { at: [0, -CAST[1] / 2 + 0.0125, 0], metal: 'iron', visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.03, CAST[1] - 0.02, CAST[2] + 0.02], { at: [s * 0.08, -0.01, 0], metal: 'iron', visualOnly: true })),
      ],
    });
    r.body({
      at: onJib(PLINTH_R, 0, 0, PLINTH_SLEW), rot: [0, BUILT + PLINTH_SLEW, 0], fixed: true, color: STONE,
      parts: [part.box([0.46, PLINTH_TOP, 0.4], { at: [0, PLINTH_TOP / 2, 0] })],
    });

    // The bench, with the holder at the back, the tray to its left, the lamp and the switch to its right.
    r.body({
      at: [0, 0, BENCH_Z], fixed: true, color: WOOD,
      parts: [
        part.box([1.2, 0.04, 0.4], { at: [0, TOP - 0.02, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, TOP - 0.04, 0.05], { at: [sx * 0.55, (TOP - 0.04) / 2, sz * 0.16], color: WOOD_DARK }))),
        // A lip round the top, so a cell set down loose rolls no further than the edge.
        ...[-1, 1].map((sz) => part.box([1.2, 0.025, 0.02], { at: [0, TOP + 0.0125, sz * 0.19], color: WOOD_DARK })),
        ...[-1, 1].map((sx) => part.box([0.02, 0.025, 0.36], { at: [sx * 0.59, TOP + 0.0125, 0], color: WOOD_DARK })),
      ],
    });
    // The holder: three places side by side on one plate, each two slate rails a cell lies in across the room. The tray
    // beside it is one more such place, with slate stops at its ends.
    const rails = (x: number, z: number): PartDef[] => [-1, 1].map((s) => part.box([CELL_L, 0.02, 0.02], { at: [x, TOP + 0.03, z + s * 0.032] }));
    r.body({
      at: [0, 0, 0], fixed: true, color: SLATE,
      parts: [
        part.box([2 * STRAP_X + 0.04, 0.02, PLACES[2] - PLACES[0] + 0.12], { at: [HX, TOP + 0.01, (PLACES[0] + PLACES[2]) / 2], color: WOOD_DARK }),
        ...PLACES.flatMap((z) => rails(HX, z)),
        part.box([CELL_L + 0.06, 0.02, 0.12], { at: [TX, TOP + 0.01, TZ], color: WOOD_DARK }),
        ...rails(TX, TZ),
        ...[-1, 1].map((s) => part.box([0.016, 0.06, 0.06], { at: [TX + s * CLIP_X, TOP + 0.05, TZ] })),
      ],
    });
    // A brass clip at each end of each place, a cell's end a millimetre off it, each clip its own body.
    const clips = PLACES.map((z, k) => ([-1, 1] as const).map((s) =>
      r.box({ name: `${PLACE_NAMES[k]} ${s < 0 ? 'left' : 'right'} clip`, at: [HX + s * CLIP_X, TOP + 0.06, z], size: [0.016, 0.08, 0.06], fixed: true, metal: true })));
    const clip = ([k, s]: Clip) => clips[k][s < 0 ? 0 : 1];
    const clipTop = ([k, s]: Clip): Vec3 => [HX + s * CLIP_X, TOP + 0.1, PLACES[k]];
    // Two copper straps, one along each end of the holder 3.5 cm out from the clips, each with a stub in to the clips
    // of the two places it joins and none to the place it passes, so it joins those two clips and nothing else.
    for (const { side, joins } of straps) {
      const [z0, z1] = [PLACES[Math.min(...joins)], PLACES[Math.max(...joins)]];
      const inner = CLIP_X + 0.008, outer = STRAP_X + 0.006;
      r.body({
        at: [HX, TOP + 0.07, 0], fixed: true, metal: 'copper',
        parts: [
          part.box([0.012, 0.04, z1 - z0 + 0.024], { at: [side * STRAP_X, 0, (z0 + z1) / 2] }),
          ...[z0, z1].map((z) => part.box([outer - inner, 0.04, 0.024], { at: [(side * (inner + outer)) / 2, 0, z] })),
        ],
      });
    }

    // The cells: two in the holder's back and middle places and the spare in the tray, all lying the same way, + to the
    // right. The front place is empty.
    const back = r.battery({ name: 'back cell', at: [HX, CELL_Y, PLACES[0]], carry: true });
    const middle = r.battery({ name: 'middle cell', at: [HX, CELL_Y, PLACES[1]], carry: true });
    const spare = r.battery({ name: 'spare cell', at: [TX, CELL_Y, TZ], carry: true });
    const cells = [back, middle, spare];
    const orient = { tolerance: 10, symmetry: [[15, 0, 0], [0, 180, 0]] as Vec3[] };
    PLACES.forEach((z, k) => r.seat({ name: `holder ${PLACE_NAMES[k]}`, at: [HX, CELL_Y, z], radius: 0.05, accepts: cells, orient, holding: [back, middle, undefined][k] }));
    r.seat({ name: 'tray', at: [TX, CELL_Y, TZ], radius: 0.09, accepts: cells, orient, holding: spare });

    // The knife switch: a brass blade hinged on a brass post, clicked down onto a copper jaw.
    r.box({ at: [SX + 0.125, TOP + 0.01, SZ], size: [0.36, 0.02, 0.1], fixed: true, color: SLATE });
    const swPost = r.box({ at: [SX, TOP + 0.02 + 0.035, SZ], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
    const jaw = r.box({ at: [SX + 0.25, TOP + 0.02 + 0.03, SZ], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
    const pivot: Vec3 = [SX, TOP + 0.02 + 0.065, SZ];
    const blade = r.body({
      name: 'blade', at: pivot, rot: [0, 0, 60], mass: 0.2, color: BLACK,
      parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
    });
    r.hinge(swPost, blade, { at: pivot, axis: [0, 0, 1], stops: [0, deg(-60)], handle: { name: 'switch', at: [0.27, 0.025, 0] } });

    // Terminals, each its own brass block, along the side of the crane facing the player as built: a pair on the
    // trolley, a pair on the collar and a pair at the foot of the sleeve.
    const term = (name: string, at: Vec3, on: typeof jib) => { const b = r.box({ name, at, size: [0.025, 0.025, 0.025], metal: true }); r.weld(on, b); return b; };
    const tAt = (s: number) => onJib(r0 + s * 0.05, TROLLEY_Y, -0.095);
    const jAt = (s: number) => onJib(s * 0.045, BEAM_Y, -0.135);
    const kAt = (s: number) => onJib(s * 0.045, 1.12, -0.122);
    const [tOut, tIn] = [term('trolley terminal out', tAt(1), trolley), term('trolley terminal in', tAt(-1), trolley)];
    const [jOut, jIn] = [term('collar terminal out', jAt(1), jib), term('collar terminal in', jAt(-1), jib)];
    const [kOut, kIn] = [term('sleeve terminal out', kAt(1), jib), term('sleeve terminal in', kAt(-1), jib)];
    const up = (p: Vec3): Vec3 => [p[0], p[1] + 0.0125, p[2]];
    const wire = (from: [typeof jib, Vec3], to: [typeof jib, Vec3], color: string, length?: number) => r.wire({ from, to, color, length });
    // Out to the magnet through the switch, in red; back from it in black.
    wire(magnet.a, [tOut, up(tAt(1))], RED, 0.62);
    wire([tOut, up(tAt(1))], [jOut, up(jAt(1))], RED, 0.95);
    wire([jOut, up(jAt(1))], [kOut, up(kAt(1))], RED, 1.32);
    wire([kOut, up(kAt(1))], [swPost, [SX, TOP + 0.09, SZ + 0.02]], RED, 0.6);
    wire([jaw, [SX + 0.25, TOP + 0.08, SZ + 0.02]], [clip(red), clipTop(red)], RED);
    // Short enough that it runs up to the sleeve clear of the cells, rather than lying across them.
    const sleeveIn = up(kAt(-1)), blackAt = clipTop(black);
    wire([clip(black), blackAt], [kIn, sleeveIn], BLACK, 1.05 * trig.hypot(blackAt[0] - sleeveIn[0], blackAt[1] - sleeveIn[1], blackAt[2] - sleeveIn[2]));
    wire([kIn, up(kAt(-1))], [jIn, up(jAt(-1))], BLACK, 1.32);
    wire([jIn, up(jAt(-1))], [tIn, up(tAt(-1))], BLACK, 0.95);
    wire([tIn, up(tAt(-1))], magnet.b, BLACK, 0.62);

    // The pilot lamp, standing between the holder and the switch, wired across the holder's output: from the red lead's
    // clip to the black wire's terminal on the sleeve. A 3 V lamp: lit white on three cells that add, a dull orange on
    // three of which one runs against the others, dark with a place empty, whether the switch is open or shut.
    const lamp = r.bulb({ name: 'pilot lamp', at: [LAMP_X, TOP, LAMP_Z], rot: [0, 90, 0], volts: 3, ohms: 12 });
    wire([clip(red), clipTop(red)], lamp.a, RED);
    wire(lamp.b, [kIn, up(kAt(-1))], BLACK, 0.42);

    r.goal(r.outline(casting, { at: onJib(PLINTH_R, PLINTH_TOP + CAST[1] / 2, 0, PLINTH_SLEW), rot: [0, BUILT + CAST_SLEW, 0], angle: 10 }));
  },
});
