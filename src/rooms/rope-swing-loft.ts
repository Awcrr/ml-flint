//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rope swing and loft: a wicker crate of lamp glasses on a swing in a barn, a tag winch on a post on the near side that
// hauls it back up its swing, and a hay loft on the far side with a sprung catch at its lip and a low tie-beam over it.
//
// The crate (3 kg, 32 cm across the swing, 36 tall, 30 deep, its glasses cracking at a knock of 90 N) hangs on two
// ropes from two hooks 0.9 m apart under the ridge beam, 3 m up, meeting in a V at two eyes on its lid 2 m below the
// beam. An iron handle stands 9 cm out from its front and its back at its middle, and an eye on its near side, also at
// its middle, takes the tag line, which runs up to a sheave at the top of the post and down to the winch's drum. A
// click of the winch's crank winds in 12 cm of line, up to 18 clicks; the crate starts drawn back 22 degrees on it, and
// each click lifts it 4.5 to 16 cm up its swing, more the higher it is. The crank turns the drum only through the dog,
// an iron block in a bracket outside the winch's left cheek: a jab of the pole (it lies on two pegs on the left wall)
// knocks the dog out, the drum runs free and the crate swings across, its line running out after it. The cheek is a
// solid iron plate between the dog and the drum, standing 2.5 cm proud of the dog's front and 15 cm over its top, and
// an iron hood over the drum runs from it to the line, so the pole reaches the dog only from in front of the winch or
// from behind its post. At the loft's lip two iron arms, one each side of the crate's path, stand on pivots below its
// sweep and lean out toward the ridge beam, their tips 10 cm past the track of the crate's handles. A handle pushing an
// arm folds it back easily (0.2 N·m and its own weight), and a light spring brings it up again against its stop;
// pushed outward it leans off its stop on a soft, strong spring (12.5 N·m at most); folded 30 degrees past upright it
// leans on a stop on a post behind it. So the handles ride over the arms going in, the arms spring up behind them once
// the crate has climbed far enough past, and coming back the handles land on the arms, which give a little and hold
// the crate hanging at the loft's edge in its outline, along its rope. A round log, the tie-beam, crosses the barn over
// the loft, just past where the right swing reaches.
//
// The crux: a swing keeps its energy, trading height for speed and back, so it rises on the far side nearly as high as
// it started (here 89 to 94 per cent of its drop when it touches nothing, a little less when it pushes the arms aside):
// so the crate must be let go from somewhat higher than it has to reach, the handles climbing just far enough past the
// arms' tips for the arms to spring up behind them, and its top stopping short of the log. That is one stop of the
// winch, found by judging the heights across the barn and by trying. The obvious approach is to haul it back as far as
// it goes, so that it is sure to get across: that is the trap. From 18 clicks, or anything over the right one, the
// crate rises into the log and the glasses crack (137 to 212 N one click over, 320 to 650 N at the top of the travel).
// The false insight is to let go with the handles level with the arms' tips, where they have to get to: a swing rises a
// little less than it fell, and the arms take some of it too, so that falls short by three to five clicks, the crate
// barely touching the arms. The near-miss gradient: each click lower and the crate rises 4 to 9 cm less on the far
// side, pushes the arms a little less far, and drops back off them to swing to and fro in the middle; each click higher
// strikes the log harder.
//
// Variants: the loft's height, with its catch and its log, each on the swing's arc; the crate, the ropes, the winch,
// the dog, the pole and the catch itself are the same in all three. The log stands 31, 38 and 47 cm over the arms'
// tips, as the crate swings higher past them the higher they are.
//   v0  the deck at 0.97 m, the arms' tips at 1.34 m, the log at 1.65: 10 clicks
//   v1  the deck at 1.23 m, the tips at 1.56 m, the log at 1.95: 13 clicks
//   v2  the deck at 1.56 m, the tips at 1.83 m, the log at 2.31: 16 clicks
// Each solution: the clicks, take the pole, jab the dog. One click fewer falls back off the arms; one more cracks the
// glasses on the log. The variants are told apart by looking at the loft, 26 and 32 cm apart in height, and by trying:
// a swing that falls short shows by how far it pushed the arms, and one that strikes the log costs the reset (which
// mends the glasses and puts the dog back). Looking, a player may judge the release against the log as well as against
// the arms: at each answer the crate's middle, drawn back, stands about 3 cm over the log's axis, the stop under 7 to
// 9 cm below it and the stop over 12 to 17 cm over it; letting it go a little higher than where it is to stop, as the
// swing rises a little less than it fell, is the insight either way. No answer opens another: the answers are three
// clicks apart, so another variant's answer falls short of this loft's arms by three or six clicks or strikes its log
// three or six clicks too high; and nothing is released until the dog is knocked out, so hauling past one answer on the
// way to another releases nothing.
//
// Why it is built so. A crate on a rope of fixed length from a fixed pivot can never come to rest on a floor beyond a
// lip it has swung over: past the lip its arc only rises above the floor, so it is caught as it swings back and hangs
// at the edge. Caught at its bottom corner it would tip over the catch (it would turn 130
// degrees and escape); caught by handles at its middle it hangs along its rope without turning. The catch cannot be a
// hard stop: a crate stopped dead at a metre a second is knocked with 180 N, so the arms give on a soft spring and
// knock each handle with 44 to 61 N; and they are two arms on two pivots, each taking one handle, since the core adds
// up a brittle body's knocks body by body and one fork taking both handles would go past 100 N in single steps. Folded
// back by the crate going in, an arm sweeps its tip along the arc, so the crate must climb some way past before the arm
// can spring up behind it and then falls back that far onto it: the catch's hold is set for that. The log is round and
// at the crate's middle height, where the crate strikes it squarely (a square beam's corner would give knocks from 52
// to 195 N for the same overshoot). It stands just past where the right swing reaches (it can come 0.3 to 0.5 degrees
// nearer along the arc before the right swing touches it), so that one click more strikes it at 137 N or more,
// whenever, from wherever and however the dog is knocked out. Standing 1.0 to 1.3 degrees farther, it would be struck
// by one click more at only 64 to 139 N in v1: the crate, rocking a little on its lines, meets it at a slightly
// different tilt each time, its knock now in one step of the engine and now split over two, so that the same play would
// crack the glasses or open the room depending only on the moment the dog is knocked out. Nearer, the stop over meets
// it fast enough that its knock is well over 90 N however it lands (and in v0 and v1 it throws the crate back off the
// arms besides). The winch's cheek and hood keep the pole off the drum and out of the swing. Without them the dog would
// stand open on every side but the wall's, and a stroke along the swing's plane from the floor between the winch and
// the drawn-back crate, or from close in front of the winch, would reach it with the pole lying over the drum and its
// back end, 1.8 m behind its tip, in the crate's path at the height of the hand. Once the dog dropped, the pole's dip
// and draw-back would lay it on the free drum's flange for about a second, a brake as the line ran out (in v2 from 18
// clicks the drum turns 23 rad in its first 2 s, against 43), or the crate, swinging down past, would meet its back end
// (knocks of 40 to 80 N): the swing would lose one to three stops of energy, so that which stop opened would depend on
// where the player stood (18 clicks open v2, 15 v1 and 12 v0, and the answers fall short). With the cheek between the
// dog and the drum, a stroke along the swing meets the cheek and leaves the dog in; the pole reaches the dog only from
// in front of the winch, no nearer the swing's plane than about 20 degrees, or from behind the post, and from there
// nothing of it comes over the drum or near the crate (the hood keeps any pole off the drum besides). The arms' light
// spring draws each arm back against its stop, where the soft one takes over. Drawn to a notch 1.15 degrees short of
// the stop, an arm as built would be carried past the notch onto the stop by its weight, but folded back and let go (as
// a pole pushes or pulls at it) it would come to rest in the notch, 1.2 degrees back, and in v0 that moves the window
// down a stop (9 clicks open it, and 10 crack the glasses at 145 to 200 N). And an arm folded back past lying level (a
// push at its foot does it) would stay down, its weight beating the light spring. With the notch at the stop an arm
// always comes to rest where it was built, and the stop behind it holds a folded arm 30 degrees past upright, where its
// weight (0.14 N·m) is less than the spring's 0.2 N·m; the crate folds the arms 41 to 42 degrees at the answers, and
// meets that stop only from the stops that crack the glasses anyway (14 and 16 up in v0, 18 in v1). The ropes are a V
// so that the crate swings in its plane: on one rope it swayed sideways and fouled the arms. The release is a dog that
// frees the drum, so the line stays on the crate and runs out after it over a free, light drum (it drags at 0.1 N): a
// ring on a hook in the line, held only by contact between two cables, would slip off in the first quarter second, as
// the core's cable solve does not pull through a light piece held only by touch. The crate starts drawn back on a taut
// line. Its rocking on the two lines is damped (angular damping 2) so that it comes to rest after each click, still for
// half a second 1.5 to 4.5 s after it (the first clicks from the start the slowest, 2.4 s at
// click 18) and up to 6.0 s after a Shift click; and the arms' springs are damped so they come to
// rest under it. The swing itself is not damped beyond what it must lose, so a swing that falls short goes on swinging
// to and fro in the middle for over two minutes (it is still for good about 160 s after the dog is knocked out). Play
// that acts while it still swings is not a way in (a player acts once the room has come to rest), and nothing the winch
// does reaches it then: the dog stays out until the reset.
//
// Built so: left alone it stays shut; its solution opens it, the crate coming to rest in its outline (2 to 4 cm off
// the swing's plane, as it twists a little between the two arms, and within 2 degrees) and then moving under 4 mm in
// 40 s. Released by the dog at any stop of the winch, however the dog is knocked out and however long the wait before
// the pole is taken, each variant opens at its own stop alone: below it the crate falls back, and above it the glasses
// crack on the log (149 to 676 N); the catch knocks each handle with 44 to 61 N at the answers. Swinging free the
// crate rises to 89 to 94 per cent of its drop. The dog can be knocked out only from in front of the winch or behind
// its post, and no stroke that knocks it out touches the drum or comes within 2 cm of the crate; strokes from along the
// swing meet the cheek and leave the dog in. No push or pull at an arm leaves it anywhere but where it was built, and
// with both arms pushed or pulled first each answer opens, the stop under falls short and the stop over cracks.

import { defineRoom, intact, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const DEG = Math.PI / 180;

// The barn and the swing.
const W = 7.2, H = 3.3, D = 5.2; // the barn inside
const ZS = -0.6; // the plane the crate swings in
const PY = 3.0; // the swing's pivot: the line through its two hooks on the ridge beam
const L = 2.0; // from the pivot to the eyes on the crate's lid
const HZ = 0.45; // the hooks either side of the swing's plane, under the ridge beam
const LZ = 0.12; // the eyes on the crate's lid either side of the plane

// The crate of lamp glasses: wicker, 3 kg, brittle at three times its weight.
const CW = 0.32, CH = 0.36, CD = 0.3; // across the swing, tall, deep
const LUG = 0.05; // the eyes over the lid
const CRATE_M = 3;
const BRITTLE = 90;
const MID = LUG + CH / 2; // from the eyes down to the crate's middle
const STUD_R = 0.016, STUD = 0.09; // the iron handles on its front and back, at its middle, and how far they stand out

// The tag winch on its post on the near (left) side: its line from the drum up the post, over a sheave at the top and
// down to the eye on the crate's near side. A click winds in 12 cm.
const POST_X = -3.0;
const SHEAVE: Vec3 = [-2.82, 3.08, ZS];
const DRUM_Y = 1.05, DRUM_R = 0.12, DRUM_M = 0.02, DRUM_FRICTION = 0.0003;
const CLICK = 0.12;
const CLICKS = 18;
const START = 22; // degrees the crate starts drawn back on its tag line
const DOG_BREAKS = 50;
const DOG_AT: Vec3 = [POST_X - 0.25, DRUM_Y + 0.2, ZS + 0.06]; // the dog on the winch, knocked out to free the drum
// The winch's guard: a solid iron cheek between the dog and the drum, standing proud of the dog's front face and over
// its top, and a hood over the drum from the cheek to the line. So the pole can reach the dog only from in front or
// from behind the post, never along the swing from the crate's side, and nothing it does reaches the drum.
const CHEEK_X = DOG_AT[0] + 0.055, CHEEK_T = 0.015; // the cheek's middle, 2.25 cm clear of the dog's side
const GUARD_Z0 = ZS - 0.1, GUARD_Z1 = DOG_AT[2] + 0.05; // from the post's face to 2.5 cm in front of the dog
const CHEEK_Y0 = DRUM_Y - 0.19, CHEEK_Y1 = DOG_AT[1] + 0.17; // its foot, below the drum, and its top, 15 cm over the dog's
const HOOD_Y = DRUM_Y + DRUM_R + 0.03 + 0.015, HOOD_X1 = POST_X + DRUM_R - 0.01; // over the flanges, short of the line

// The catch at the loft's lip: two sprung iron arms, one each side of the crate's path, hinged below its sweep and
// reaching up toward the pivot 10 cm past the handles' track. Each folds back under a push for 0.2 N·m (and its own
// weight), springs back, and leaning outward from its stop holds with up to 12.5 N·m.
const ARM = 0.42;
const REACH_IN = 0.1;
const STUD_TRACK = L + MID;
const ARM_TIP = STUD_TRACK + STUD_R - REACH_IN;
const ARM_ROOT = ARM_TIP + ARM;
const ARM_Z = CD / 2 + 0.045; // the arms' middles, each side of the plane
const ARM_HOLD = 0.2, ARM_K = 30, ARM_C = 4, ARM_MAX = 12.5;
const ARM_STOP = 0.02; // the arm's stop, 1.15 degrees out from where it is built, and its light spring's notch
const FOLD_STOP = 30; // degrees past upright, toward the loft, that a folded arm leans on its stop
const LIP_R = L + trig.hypot(LUG + CH, CW / 2) + 0.05; // the loft's lip, clear of the crate's sweep
const LOG_R = 0.11; // the tie-beam, a round log

// Where a point at radius r from the pivot, at angle t from straight down (positive toward the loft), is.
const at = (r: number, t: number, z = ZS): Vec3 => [r * trig.sin(t), PY - r * trig.cos(t), z];
const turn = (p: [number, number], t: number): [number, number] => [p[0] * trig.cos(t) - p[1] * trig.sin(t), p[0] * trig.sin(t) + p[1] * trig.cos(t)];

interface Version {
  /** Where the catch's arms stand, as an angle from straight down. */
  latch: number;
  /** Where the tie-beam's axis stands, as an angle, 2.3 m from the pivot. */
  beam: number;
  clicks: number;
  outline: { at: Vec3; rot: Vec3 };
}
const VARIANTS: readonly Version[] = [
  { latch: 39.5, beam: 54.2, clicks: 10, outline: { at: [1.379, 1.25, ZS], rot: [0, 0, 39] } },
  { latch: 48, beam: 62.8, clicks: 13, outline: { at: [1.609, 1.46, ZS], rot: [0, 0, 47] } },
  { latch: 57.1, beam: 72.5, clicks: 16, outline: { at: [1.816, 1.722, ZS], rot: [0, 0, 56] } },
];
const BEAM_R = 2.3;

const OAK = '#a8794c', PINE = '#d2ab70', DARK = '#6b4a2e', IRON = '#4a4f57', WICKER = '#c9a46a', WEAVE = '#a9834c', STRAW = '#e8d27c', HAY = '#e4cf7a', SACK = '#d8c9a3', GLASS = '#dceff6';

export default defineRoom<Version>({
  id: 'rope-swing-loft',
  number: 208,
  title: 'Rope swing and loft',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'experimentation'],
  goal: 'Swing the crate of lamp glasses up into its outline at the loft.',
  notes: 'The crate hangs on two ropes from the ridge beam. The tag winch hauls it back up its swing by the line to the eye on its near side, 12 cm of line a click, and pays it out again. The crank turns the drum only while the dog is in: knocked out with the pole, the dog drops, the drum runs free and the crate swings. Its two iron handles ride over the sprung arms at the loft\'s lip, which fold back under them and spring up again behind, and hold it when it swings back onto them. The lamp glasses crack at a hard knock. The pole can be carried; pushed, it thrusts out from the hand and back.',
  palette: 'sunroom',
  size: [W, H, D],
  spawn: { at: [-0.3, 2.3], look: [-0.4, 1.45, ZS] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: 'tag winch', times: v.clicks },
    { take: 'pole' },
    { jab: 'pole', stand: [POST_X + 0.25, ZS + 1.3], at: DOG_AT },
  ],
  build(r, v) {
    const latchAngle = v.latch * DEG;

    // The ridge beam along the barn, the swing's two hooks under it.
    r.body({ name: 'ridge beam', at: [0, 0, 0], fixed: true, color: OAK, parts: [
      part.box([0.2, 0.2, D], { at: [0, PY + 0.12, 0] }),
      ...[-1, 1].flatMap((s) => [
        part.box([0.05, 0.012, 0.05], { at: [0, PY + 0.02, ZS + s * HZ], color: IRON, visualOnly: true }),
        part.cylinder(0.018, 0.008, { at: [0, PY, ZS + s * HZ], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ]),
    ] });

    // The crate: a wicker box with lamp glasses standing up out of straw in it, two iron eyes on its lid for the rope, an
    // iron handle on its front and back at its middle, and an eye for the tag line on its near side. It starts drawn
    // back a little on its tag line, hanging along its rope.
    const a0 = -START * DEG;
    const eyesAt = at(L, a0);
    const onCrate = (x: number, y: number): Vec3 => { const q = turn([x, y - MID], a0); return [eyesAt[0] + q[0], eyesAt[1] + q[1], ZS]; };
    const crateParts: PartDef[] = [
      part.box([CW, CH, CD], { color: WICKER }),
      ...[-1, 1].map((s) => part.cylinder(STUD_R, STUD, { at: [0, 0, s * (CD / 2 + STUD / 2)], rot: [90, 0, 0], color: IRON })),
    ];
    // The weave: bands round it, and the rim.
    for (const y of [-0.12, -0.04, 0.04, 0.12]) {
      crateParts.push(part.box([CW + 0.006, 0.012, CD + 0.006], { at: [0, y, 0], visualOnly: true, unlined: true, color: WEAVE }));
    }
    crateParts.push(part.box([CW + 0.012, 0.02, CD + 0.012], { at: [0, CH / 2 - 0.01, 0], visualOnly: true, color: WEAVE }));
    crateParts.push(part.box([CW - 0.02, 0.004, CD - 0.02], { at: [0, CH / 2 + 0.002, 0], visualOnly: true, unlined: true, color: STRAW }));
    // The glasses: lamp chimneys standing in the straw.
    for (const [x, z] of [[-0.08, -0.07], [0.0, -0.07], [0.08, -0.07], [-0.08, 0.07], [0.0, 0.07], [0.08, 0.07]] as const) {
      crateParts.push(part.cylinder(0.026, 0.09, { at: [x, CH / 2 + 0.03, z], visualOnly: true, color: GLASS }));
      crateParts.push(part.cylinder(0.018, 0.02, { at: [x, CH / 2 + 0.085, z], visualOnly: true, color: GLASS }));
    }
    // The eyes on the lid, each on an iron strap down the side, and the handles' plates.
    for (const s of [-1, 1]) {
      crateParts.push(part.box([0.03, CH * 0.6, 0.008], { at: [0, CH / 2 - CH * 0.3, s * (CD / 2 + 0.004)], visualOnly: true, color: IRON }));
      crateParts.push(part.box([0.03, 0.012, 0.03], { at: [0, CH / 2 + 0.006, s * LZ], visualOnly: true, color: IRON }));
      crateParts.push(part.cylinder(0.02, 0.008, { at: [0, CH / 2 + LUG - 0.012, s * LZ], visualOnly: true, color: IRON }));
      crateParts.push(part.cylinder(0.026, 0.01, { at: [0, 0, s * (CD / 2 + STUD - 0.005)], rot: [90, 0, 0], visualOnly: true, color: IRON }));
    }
    crateParts.push(part.cylinder(0.02, 0.008, { at: [-CW / 2 - 0.006, 0, 0], rot: [0, 0, 90], visualOnly: true, color: IRON }));
    const crate = r.body({ name: 'crate', at: onCrate(0, 0), rot: [0, 0, -START], mass: CRATE_M, brittle: BRITTLE, angularDamping: 2, role: 'cargo', friction: 0.5, color: WICKER, parts: crateParts });
    for (const s of [-1, 1]) {
      const e = onCrate(0, MID);
      r.cable({ name: s < 0 ? 'rope' : 'rope 2', points: [[r.room, [0, PY, ZS + s * HZ]], [crate, [e[0], e[1], ZS + s * LZ]]] });
    }

    // The tag winch on its post: a crank, and on the same shaft behind it a drum that the crank turns only while the
    // dog is in; the line from the drum up the post, over the sheave and down to the crate's eye.
    const post = r.body({ name: 'post', at: [0, 0, 0], fixed: true, color: OAK, parts: [
      part.box([0.14, H - 0.02, 0.14], { at: [POST_X - 0.05, (H - 0.02) / 2, ZS - 0.16] }),
      // The sheave at the top, in an iron yoke.
      part.box([0.26, 0.03, 0.2], { at: [SHEAVE[0] - 0.08, SHEAVE[1] + 0.1, ZS - 0.06], color: IRON, visualOnly: true }),
      ...[-1, 1].map((s) => part.box([0.16, 0.12, 0.01], { at: [SHEAVE[0], SHEAVE[1] + 0.04, ZS + s * 0.025], color: IRON, visualOnly: true })),
      part.cylinder(0.075, 0.03, { at: [SHEAVE[0], SHEAVE[1], ZS], rot: [90, 0, 0], color: '#d9c38a', visualOnly: true }),
      // The winch's guard: a solid cheek between the dog and the drum, and a hood over the drum, bolted to the post; and
      // a cheek on the far side of the drum.
      part.box([CHEEK_T, CHEEK_Y1 - CHEEK_Y0, GUARD_Z1 - GUARD_Z0], { at: [CHEEK_X, (CHEEK_Y0 + CHEEK_Y1) / 2, (GUARD_Z0 + GUARD_Z1) / 2], color: IRON }),
      part.box([HOOD_X1 - CHEEK_X, 0.015, GUARD_Z1 - GUARD_Z0], { at: [(CHEEK_X + HOOD_X1) / 2, HOOD_Y, (GUARD_Z0 + GUARD_Z1) / 2], color: IRON }),
      part.box([0.06, 0.4, 0.02], { at: [POST_X + 0.17, DRUM_Y - 0.06, ZS - 0.02], color: IRON, visualOnly: true }),
      part.box([0.4, 0.04, 0.12], { at: [POST_X, DRUM_Y - 0.25, ZS - 0.04], color: IRON, visualOnly: true }),
      // The dog's seat: a bracket over the drum's front flange.
      part.box([0.03, 0.02, 0.1], { at: [DOG_AT[0], DOG_AT[1] - 0.035, ZS + 0.03], color: IRON, visualOnly: true }),
      part.box([0.03, 0.2, 0.02], { at: [DOG_AT[0], DOG_AT[1] - 0.14, ZS - 0.02], color: IRON, visualOnly: true }),
    ] });
    const drumAt: Vec3 = [POST_X, DRUM_Y, ZS];
    const drum = r.body({ name: 'drum', at: drumAt, mass: DRUM_M, role: 'worked', parts: [
      part.cylinder(DRUM_R, 0.12, { rot: [90, 0, 0], color: OAK }),
      ...[-1, 1].map((s) => part.cylinder(DRUM_R + 0.03, 0.015, { at: [0, 0, s * 0.06], rot: [90, 0, 0], color: IRON })),
      // Spokes on its front flange, so a still frame shows it turn.
      ...[0, 60, 120].map((a) => part.box([2 * DRUM_R + 0.04, 0.02, 0.006], { at: [0, 0, 0.069], rot: [0, 0, a], visualOnly: true, color: DARK })),
    ] });
    const drumHinge = r.hinge(post, drum, { at: drumAt, axis: [0, 0, 1], friction: DRUM_FRICTION, stiffness: 600, damping: 60, maxForce: 15 });
    const crankAt: Vec3 = [POST_X, DRUM_Y, ZS + 0.12];
    const crank = r.body({ name: 'crank', at: crankAt, mass: 0.6, role: 'worked', color: IRON, parts: [
      part.cylinder(0.02, 0.1, { rot: [90, 0, 0] }),
      part.box([0.16, 0.025, 0.02], { at: [0.08, 0, 0.04] }),
    ] });
    const winch = r.hinge(post, crank, {
      at: crankAt, axis: [0, 0, 1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => (i * CLICK) / DRUM_R), start: 0,
      stiffness: 300, damping: 60, maxForce: 20,
      handle: { name: 'tag winch', at: [0.16, 0, 0.06], normal: [0, 0, 1], look: 'crank' },
    });
    // The dog: an iron block dropped into the drum's front flange, held in its bracket; knocked out, it falls, and the
    // drum runs free of the crank.
    const dog = r.body({ name: 'dog', at: DOG_AT, mass: 0.3, color: 2, parts: [
      part.box([0.05, 0.05, 0.05]),
      // Its tongue, through a slot in the cheek to the drum's flange.
      part.box([0.04, 0.016, 0.016], { at: [0.045, -0.01, 0], visualOnly: true }),
    ] });
    const dogWeld = r.weld(post, dog, { breaks: DOG_BREAKS });
    r.couple(winch, drumHinge, 1, 0, { clutch: { joint: dogWeld, engaged: 0 } });
    const line: [BodyRef | null, Vec3][] = [
      [r.room, [POST_X + DRUM_R, DRUM_Y, ZS]], [r.room, [SHEAVE[0] - 0.06, SHEAVE[1], ZS]], [r.room, [SHEAVE[0], SHEAVE[1] + 0.06, ZS]],
      [r.room, [SHEAVE[0] + 0.06, SHEAVE[1], ZS]], [crate, onCrate(-CW / 2 - 0.01, 0)],
    ];
    let len = 0;
    for (let i = 1; i < line.length; i++) len += trig.hypot(...[0, 1, 2].map((k) => line[i][1][k] - line[i - 1][1][k]));
    r.cable({ name: 'tag line', points: line, length: len, drum: { joint: drumHinge, radius: DRUM_R } });

    // The pole, lying on two pegs on the left wall.
    const rackZ = 0.9;
    r.body({ name: 'rack', at: [0, 0, 0], fixed: true, color: OAK, parts: [
      ...[rackZ - 0.55, rackZ + 0.55].map((z) => part.box([0.12, 0.03, 0.04], { at: [-W / 2 + 0.06, 1.3, z] })),
      ...[rackZ - 0.55, rackZ + 0.55].map((z) => part.box([0.02, 0.06, 0.04], { at: [-W / 2 + 0.11, 1.33, z] })),
    ] });
    r.body({ name: 'pole', at: [-W / 2 + 0.07, 1.3 + 0.015 + 0.0175, rackZ - 0.6], rot: [0, -90, 0], mass: 0.6, tool: { maxForce: 100 }, color: '#b98a4e', parts: [
      part.box([1.8, 0.035, 0.035], { at: [0.6, 0, 0] }),
      part.box([0.05, 0.04, 0.04], { at: [1.48, 0, 0], color: IRON, visualOnly: true }),
    ] });

    // The loft: a pine deck on oak posts, its lip outside the crate's sweep, hay and sacks stored on it, and a ladder.
    const root = at(ARM_ROOT, latchAngle);
    const floorY = root[1] - 0.05;
    const lipX = Math.sqrt(LIP_R * LIP_R - (PY - floorY) ** 2);
    const deck = W / 2 - lipX;
    const loftParts: PartDef[] = [
      part.box([deck, 0.1, D - 1.2], { at: [(W / 2 + lipX) / 2, floorY - 0.05, -0.6] }),
      part.box([0.06, 0.16, D - 1.2], { at: [lipX + 0.03, floorY - 0.12, -0.6], color: OAK }),
      part.box([0.12, floorY - 0.2, 0.12], { at: [lipX + 0.1, (floorY - 0.2) / 2, ZS - 0.9], color: OAK }),
      part.box([0.12, floorY - 0.2, 0.12], { at: [lipX + 0.1, (floorY - 0.2) / 2, ZS + 0.9], color: OAK }),
      part.box([0.12, floorY - 0.2, 0.12], { at: [lipX + 0.1, (floorY - 0.2) / 2, -2.4], color: OAK }),
      // The catch's two brackets on the deck at the lip.
      ...[-1, 1].map((s) => part.box([0.08, 0.04, 0.03], { at: [root[0] + 0.02, floorY + 0.02, ZS + s * (ARM_Z + 0.03)], color: IRON, visualOnly: true })),
      // Behind each arm a stop on a post, which a folded arm leans on 30 degrees past upright, so that its spring always
      // brings it back up (lying flat on the deck, its weight beat the spring and it stayed down).
      ...[-1, 1].flatMap((s) => {
        const fold = FOLD_STOP * DEG, along = 0.2, out = 0.032;
        const stopMiddle: Vec3 = [root[0] + along * trig.sin(fold) + out * trig.cos(fold), root[1] + along * trig.cos(fold) - out * trig.sin(fold), ZS + s * ARM_Z];
        return [
          part.box([0.03, 0.05, 0.03], { at: stopMiddle, rot: [0, 0, -FOLD_STOP], color: IRON }),
          part.box([0.02, stopMiddle[1] - 0.025 - floorY, 0.02], { at: [stopMiddle[0] + 0.01, (stopMiddle[1] - 0.025 + floorY) / 2, stopMiddle[2]], color: IRON, visualOnly: true }),
        ];
      }),
      // Hay and sacks at the back of the deck.
      part.box([0.9, 0.5, 1.1], { at: [W / 2 - 0.5, floorY + 0.25, -1.85], color: HAY }),
      part.box([0.9, 0.5, 1.1], { at: [W / 2 - 0.5, floorY + 0.75, -1.85], color: HAY }),
      part.box([0.8, 0.5, 1.0], { at: [W / 2 - 0.45, floorY + 0.25, 0.6], color: HAY }),
      part.cylinder(0.2, 0.55, { at: [W / 2 - 0.35, floorY + 0.275, 1.25], color: SACK }),
    ];
    // The seams between its boards, up to its front edge.
    for (let z = -2.9 + 0.6; z < -0.6 + (D - 1.2) / 2; z += 0.3) {
      loftParts.push(part.box([deck - 0.02, 0.004, 0.006], { at: [(W / 2 + lipX) / 2, floorY + 0.001, z], visualOnly: true, unlined: true, color: DARK }));
    }
    r.body({ name: 'loft', at: [0, 0, 0], fixed: true, color: PINE, parts: loftParts });
    // The ladder up to it, at the front.
    const ladderParts: PartDef[] = [];
    const lean = trig.atan2(0.35, floorY);
    for (const s of [-1, 1]) ladderParts.push(part.box([0.04, floorY / trig.cos(lean) + 0.3, 0.04], { at: [0, 0, s * 0.2], rot: [0, 0, -lean / DEG] }));
    for (let y = 0.25; y < floorY + 0.2; y += 0.28) ladderParts.push(part.box([0.025, 0.025, 0.42], { at: [-(floorY / 2 - y) * trig.tan(lean), y - floorY / 2, 0], visualOnly: true }));
    r.body({ name: 'ladder', at: [lipX - 0.2, floorY / 2 + 0.1, 1.3], fixed: true, color: OAK, parts: ladderParts });

    // The catch: two arms, one each side of the crate's path, each on its own pivot and spring, so each takes one
    // handle. The light spring draws an arm back against its stop, where the soft one takes over, so that wherever it
    // has been folded to it comes to rest in the one place (with its notch short of the stop, an arm folded back and
    // let go would come to rest in it, a degree back from where it was built).
    for (const side of [-1, 1]) {
      const pivot: Vec3 = [root[0], root[1], ZS + side * ARM_Z];
      const arm = r.body({ name: side < 0 ? 'back arm' : 'front arm', at: pivot, rot: [0, 0, v.latch], mass: 0.15, color: IRON, friction: 0, angularDamping: 10, parts: [
        part.box([0.03, ARM, 0.025], { at: [0, ARM / 2, 0] }),
        part.box([0.03, 0.03, 0.025], { at: [0, -0.02, 0] }),
        part.cylinder(0.022, 0.035, { rot: [90, 0, 0], visualOnly: true }),
      ] });
      r.hinge(r.room, arm, { at: pivot, axis: [0, 0, 1], limits: [ARM_STOP - 6.4, ARM_STOP], notches: { at: [ARM_STOP], hold: ARM_HOLD }, stiffness: ARM_K, damping: ARM_C, maxForce: ARM_MAX, friction: 0.1 });
    }

    // The tie-beam over the loft, a round log across the barn.
    const b = at(BEAM_R, v.beam * DEG);
    r.body({ name: 'tie-beam', at: [b[0], b[1], 0], fixed: true, color: OAK, parts: [part.cylinder(LOG_R, D, { rot: [90, 0, 0] })] });

    // The barn's back wall: boards above the wainscot, so heights can be read across it.
    const boards: PartDef[] = [];
    for (let y = 0.9; y < H; y += 0.3) boards.push(part.box([W - 0.04, 0.01, 0.006], { at: [0, y, -D / 2 + 0.003], visualOnly: true, unlined: true, color: DARK }));
    r.body({ name: 'boards', at: [0, 0, 0], fixed: true, color: DARK, parts: boards });

    r.goal(r.outline(crate, { at: v.outline.at, rot: v.outline.rot, horizontal: 0.07, vertical: 0.07, angle: 15 }), intact(crate));
  },
});
