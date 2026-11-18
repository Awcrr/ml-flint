//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Balance and water jar: an equal-arm balance on an iron post in a sunroom, a glass jar of water on its left pan and a
// brass weight on its right, and beside the jar a swing bracket whose hook reaches down into the water. Bring the
// balance to hang level.
//
// The brass beam is 56 cm long on a pin 1.8 m up, a 10 kg iron bob 30 cm under the pin, so it hangs level when balanced
// and leans about 4.1 degrees for each kilogram one pan outweighs the other (4.16 for a litre of water), up to its
// stops at 15. The bob's rod goes on below it as a pointer, to a brass scale with a tick every 5 degrees. From pins
// 25 cm either side the pans hang on stirrups: on the left a glass jar 24 cm wide, 42 cm from front to back and 40 cm
// deep inside, with 30.5 litres of water in it, 30 cm deep, and in its front half an iron stand, a disc on a post 15 cm
// high; on the right a tray with a brass weight bolted to it, as wide in every version so its height shows its mass,
// heavier than the jar's side, so the beam leans right as found. Left of the jar stands the bracket: an iron post, a
// heavy collar that lifts on it 38 cm, from down to up, and on the collar an iron arm that swings a quarter turn, from
// in over the jar to out toward the player, beside a rack and in line with its pegs. From the arm's tip a drop rod ends
// in a short pin, the hook: with the collar down and the arm in, the pin stands in the jar's back half, 26 cm above its
// floor and 4 cm under the water. A brass latch hangs across the pin's end, so that nothing goes on it, except with the
// arm swung out, where a trip hung from a stop arm on the post's top holds the latch aside. On the rack's three pegs
// hang three pieces by iron eyes on short stems: an iron weight (4 kg, half a litre, round), a granite block (4 kg,
// 1.5 litres) and a sandstone block (6 kg, 2.5 litres), the two stones square, so that each piece's size shows its
// bulk. A piece goes down only on a peg, on the hook or on the stand. Its eye goes onto a pin only with the hole along
// it, so a piece taken off the hook over the jar goes back on its peg only turned a quarter turn.
//
// The crux is Archimedes' principle with the third law. Water holds up what is in it by the weight of the water it
// displaces, and is pushed down just as hard. A piece hung from the bracket into the jar is held from outside, by the
// wall: the water takes its bulk off the hook and puts it on the jar, so the jar's side gains the piece's bulk,
// whatever it weighs: 0.5, 1.5 and 2.5 kg. Set on the jar's stand, a piece adds its whole weight, 4, 4 and 6 kg. So the
// answer is to hang the piece whose bulk is what the jar's side lacks, which the beam's lean shows.
//
// The box: what hangs on the bracket is carried by the wall, so it cannot weigh on the balance, and to make the jar's
// side heavier you put something in the jar. The trap: a stone set into the jar, too heavy by kilograms, which swings
// the beam over past level by 6.1 degrees or more, up to its other stop, and taken out again; then a piece hung,
// expected to do nothing. The distractors are the stones set in the jar, every one heavier than the jar's side lacks,
// and the iron and the granite, which weigh the same and do the same set in the jar, while hung the granite adds three
// times what the iron does.
//
// Variants: which piece hangs on the hook, as the brass weight asks.
//     v0  35.06 kg of brass, the beam 6.29 degrees over as found, 1.5 kg short: the granite block
//     v1  36.06 kg, 10.35 degrees, 2.5 kg short: the sandstone block
//     v2  34.05 kg, 2.16 degrees, half a kilogram short: the iron weight
// Each answer is the collar up, the arm out, the piece taken off its peg and hung on the hook, the arm in and the
// collar down, 6 actions; the beam comes to rest within 0.01 degrees of level, and the room opens 2.2 to 2.5 s after
// the last click. A player tells the versions apart by looking, at how far the beam leans as found (about 6, 10 and
// 2 degrees on the scale), or by trying: a piece hung and lowered shows at once how far off it is, 4.2 degrees a
// litre, and it reads the same whatever was hung before (below), so pieces can be tried in turn. No answer opens
// another: the pieces' bulks are a litre apart, so each answer played on another version leaves the beam about 4.1 or
// 8.2 degrees off level, where the goal asks for half a degree, and none lies on the way to another, each hanging its
// own piece. The goal, the notes, the jar's water, the bracket and the three pieces are the same in all three; only the
// brass weight differs, by a kilogram (9 mm of its height).
//
// Only the version's own piece hung opens it, because the jar's side can gain nothing but a hung piece's bulk and a
// stood piece's weight. The pieces go down only on seats (seatsOnly): the pegs, the hook, and the stand, which holds
// one piece, welded upright, and catches a piece set down over the jar's front half; with a piece on it a second is
// refused, and so is a piece set down anywhere else in the jar. A piece on the stand is 4.3 cm or more clear of a hung
// piece and 10 cm clear of the empty latched hook, and the stand's disc is 3.5 cm clear of a hung piece, however the
// beam leans (3.0 and 2.2 cm while a click on the arm with the collar down presses the arm on its fin, below). So no
// piece comes to rest against the hook, the latch or a hung piece, held partly by the bracket and partly by the jar,
// which would give any weight between a piece's bulk and its whole weight.
// Of every state the pieces can be put in, in either order (the stand first or the hook first): nothing, or each piece,
// on the hook, and nothing, or each other piece, on the stand, with the bracket down and in, up and in, and up and out,
// only the version's own piece hung and down, with the stand empty, opens it; every other state rests 2.16 degrees or
// more off level (v2's empty jar) and on the way there stays inside the goal's half degree for 8 steps at most, where
// the goal must hold for 60. The two orders read the same within 0.002 degrees.
//
// And each state reads the same however it was reached, because the jar's pin runs free (see the damping, below):
// friction there would hold the jar off plumb by whatever the last swing left, about a quarter of a degree, and the
// beam 2 to 3 degrees off with it until a reset. Every piece hung in every order on every version, each taken out
// again straight off the hook or the proper way, reads within 0.012 degrees of the same piece hung in a fresh room, and
// each answer opens whenever it is hung. Every state reached by a person's moves (hang a piece, take it out either way,
// set one on the stand or take it off, or click) reads within 0.07 degrees of the same state reached at once in a fresh
// room, the beam 30 s after each action.
//
// A piece goes on only with the arm swung out beside the rack. Anywhere else the
// latch hangs across the pin, a solid body in the space a hung piece's eye fills, so a put there is refused however the
// piece is turned. The arm swings only with the collar up: down, the arm stands 3 mm beside a fin on the post, on its
// outward side, and meets it within 1.2 degrees, the hook moving 1.4 cm and the beam 0.003 degrees at most, before the
// click gives up and the arm comes back; lifted, the arm swings over the fin. Swung out, its collar cannot come down (a
// ledge under a lug under the arm's root). So the answer is a short sequence, up, out,
// hang, in and down. Turned or tilted, a piece goes onto a seat upright, and a nudge never moves one, since every
// piece is always on a seat.
//
// How it is built:
// - The beam is built at its rest as found in each version, its bob and pans turned with it about the pivot, so that
//   the room starts all but still: the core's first step, taken as the room is built, is without the water's weight,
//   and dips the beam about 1.5 degrees toward the brass, back within half a degree in 1 s and within a tenth in
//   1.5 s. The goal reads the beam's long axis, since the beam is not built level.
// - Damping that leaves the balance true: friction 18 on the beam's pin and 0.5 on the brass pan's, the jar's pin free,
//   and angular damping 300 on the jar and 50 on the brass pan. The jar and the pan swing on their pins as pendulums,
//   which the beam's friction hardly reaches, and not at all with the beam on a stop. Friction on a pin is the engine's
//   joint motor run as a brake, and on the jar's pin it holds whatever turn the last swing left: at 10 there a quarter
//   of a degree off plumb, some 1.5 N·m into the beam and the beam 2 to 3 degrees off, as above (cut in that state, the
//   jar came back plumb and the beam level); at 0.5 a few hundredths of a degree, but the jar swung on for up to 20 s
//   after an action, most of all with a stone on the stand and the beam on its stop. Angular damping only slows a
//   body's turning, so it cannot hold the jar anywhere but plumb; but it works on the jar's turning about its own
//   middle, a small part of a swing hung 0.9 m under a pin, so it takes 300 to damp it: with the pin free and 10, the
//   room took up to 18 s to come to rest, and with 300 it is at rest within 6 s. With the jar's pin given friction, the
//   brass pan swung on for up to 11 s after a stone was set on the stand, hence its 50. Friction on the brass pan's pin
//   does not do: at 10 it moved every rest off the stops 1.3 to 2.5 degrees toward the brass, the answers too; at 0.5
//   it holds a few hundredths of a degree.
// - The beam's friction is set for the core's test of rest, which counts a body as still while it turns under
//   0.06 radians a second (3.4 degrees a second), and reads a turn that slow coarsely besides. The beam swings with a
//   period of about 2.7 s, so it turns that slowly whenever it is within a degree or two of its rest, swinging or
//   creeping. With friction 8 it swung past its rest and back, and the core called
//   the room at rest with the beam still up to 1.3 degrees from the rest it came to (1.5 as the room started, on v0):
//   on v0's answer 0.67 degrees off, outside the goal, 1.1 s before the room opened, and on every answer reached by
//   taking a stone off the stand 0.54 to 0.63 off, opening 1.1 s later. At 18 the beam is damped about as hard as
//   helps: it comes to its rest in one swing or none, and is all but there when the core calls the room at rest
//   (below). Below it the beam overshoots (at 12,
//   the answers by the stand still read 0.9 off at the core's rest), and above it the beam creeps the last degree too
//   slowly to be seen (at 22, v2's answer by the stand read 0.5 off, and at 30 every answer by the stand 1.0 to 1.1
//   off). Friction on the beam's pin also shrinks every lean from the statics' (4.8 degrees a kilogram near level), by
//   about a twenty-fifth at 8 and a seventh at 18, the same however the state was reached. The leans as found are set
//   to the rests as played at 18, and the brass weights, calibrated at 8, still bring each answer level within 0.01
//   degrees. Angular damping on the beam does not do: it
//   moves the rests toward the jar, the answers' by 0.3 degrees at 5 and 0.65 at 10. Linear damping on the jar ate part
//   of the water's weight, which the core puts on it as an impulse before each step, and a dashpot moved the rest as
//   well.
// - The collar weighs 6 kg and is 14 cm across: a light collar between the post's slide and the arm's hinge left the
//   arm's motor weak and slow (with a 1 kg collar the arm overshot its stop by 45 degrees and swung on for 10 s). Its
//   slide is damped (6000), so it comes down in about 1.3 s, at 1.2 m/s at most and under 0.1 m/s 2 cm from its stop,
//   where with 2000 it came down in 0.3 to 0.5 s, at up to 3.2 m/s, and was still moving at up to 0.84 m/s 2 cm from
//   its stop. With the fin 3 mm beside the arm, the faster collar had the engine's predicted contacts knock the arm in
//   by up to 6 degrees as its lower edge passed the fin's top: moving a centimetre or more a step, the arm's edge and
//   the fin's, a few millimetres apart, were taken to be closing. So too the fin rises only to the arm's top with the
//   collar down: up to just under the lug with the collar up, the arm would pass its top falling fastest.
// - The latch hangs on a hinge along the pin over its tip and reaches past it; the trip is a rod outside the arm's
//   sweep with a stub at its foot under the latch's outer edge, meeting only the latch's lower half. A trip that met
//   the latch near its hinge jammed the arm short of out.
// - With a piece on the hook the latch rests on its eye, under water. On a cork float held under it rattles for ever;
//   on a stone it comes to rest.
// - No piece floats. A cork float set loose floats just where the lowered hook comes down, and the hook pushes it
//   under, part of its bulk or all of it held from outside by however far the hook goes. So the third piece is a
//   stone, and sandstone at 6 kg.
// - The stand is three seats at one place, one for each piece, each with its piece's foot on the stand, so nothing
//   drops onto it, and welded, so nothing on it creeps or rocks. It stands in the jar's front half and the hook in its
//   back half, 18 cm apart. Its disc is 15 cm over the jar's floor, so that a piece on it stands high in the water, in
//   sight over the jar's front rim from close in front, where a player can take it out again. From the places a player
//   can walk to in front of the jar's middle, within 1.6 m of it (256 on a 10 cm grid), a left click at the piece takes
//   the iron back from 15 to 18, all within 20 cm of the nearest a player gets to the jar (z -0.85 to -0.65); the
//   granite from 35, out to 30 cm back, and the sandstone from 56, out to 40 cm. Set down from those places, aimed at
//   the stand or along the jar's middle behind it, a piece goes onto the stand from 222 or more. The stand is part of
//   the jar's body, whose own parts the water does not count as standing in it: its 0.3 litres would raise the level 3
//   mm. A stand under the hook that caught every piece set into the jar, with pieces still set down loose elsewhere,
//   would let a third piece lodge on a hung one, which opens v1 once the stone under it is taken out; and in a jar deep
//   enough for a stone to stand under a hung one, a piece on the stand could hardly be seen to be taken out. Set down
//   loose, the pieces are trouble besides: on the jar's floor a stone creeps a centimetre or so a minute and two rattle
//   against each other for ever, and on the room's floor the round iron rolls on its edge across the room for minutes
//   (a cylinder on a plane creeps).
// - At rest, every hung piece's foot stands 10 cm or more above the jar's floor, whatever else is in the jar; while the
//   collar lowers it, 10.0 cm or more, the collar slow enough that the jar comes down as the piece goes in (lowered
//   fast into a jar still risen at its lean as found, the sandstone came within 5.4 cm on v1), and it passes 3.5 cm or
//   more behind the stand's disc and 4.3 cm or more from a piece on the stand. Its
//   body stands 8 cm or more under the water at level; up, every piece is clear of the rim. A piece on the stand is
//   wholly under water, the top of its eye 1.2 cm or more under (the sandstone's; the granite's 1.5 cm, the iron's
//   3.9), and 8 cm or more under the rim. With a piece hung and another on the stand the water stands 5 cm or more
//   under the rim.
// - The jar's rim is an iron band over the glass's edges only. Drawn as one slab across the mouth, it would stop the
//   crosshair, so nothing in the jar could be taken out, and puts would go in only over its corners.
// - Only the jar's four walls are glass (clear parts); the jar body has no role 'glass', which draws every part of a
//   body as pale glass. With it, the base, the corner angles, the rim band, the stand and the stirrup up to the beam
//   would all be drawn as glass too, so the jar's link to the beam would show as two faint lines beside the brass pan's
//   iron stirrup. The role changes only how the jar is drawn: the crosshair
//   stops on every part, glass or not, and every aim and put into the jar and every take from its stand are the same
//   with it and without.
// - The core calls the room at rest within 5.0 s of every action, the longest the sandstone set on the stand, swinging
//   the beam onto its stop, and the collar lowered on an answer. The beam is then all but at its rest: a
//   reading taken at the core's rest is within 0.27 degrees of the rest the beam comes to (the most with the sandstone
//   set on v1's stand, back from 14.3 to 14.0), and within 0.07 after every lowering; and every answer has opened by
//   the time the core calls the room at rest, whether the last action lowers the collar or takes a stone off the
//   stand. Within 4.6 s of every action the beam was within a tenth of a degree of its rest, and off its stops within
//   0.02 by 11.7 s (on a stop, the jar quivering, it moves a few hundredths for half a minute and more). Only the start
//   is slower: the core's first step
//   (above) swings the beam back, and the core calls the room at rest 0.6 to 0.7 s in with the beam still a degree
//   short of its rest (scripted play's first look comes then), which it reaches, within a tenth, by 1.5 s.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const Z = -1.3; // the plane the beam swings in
/** The hook hangs this far behind the beam's plane, in the jar's back half, and the stand is as far in front. */
const SPLIT = 0.09;
const HOOK_Z = Z - SPLIT, STAND_Z = Z + SPLIT; // the bracket's post stands in the hook's plane
const deg = (d: number) => (d * Math.PI) / 180;

// The balance: a beam on an iron post, a heavy bob low under its pivot, a pan hung from each end.
const POST_X = 0.35, PIVOT_Y = 1.8, ARM = 0.25;
const JAR_X = POST_X - ARM, PAN_X = POST_X + ARM;
const BEAM_KG = 2, BOB_KG = 10, BOB_DROP = 0.3;
const LIMIT = deg(15);
/** The scale's ticks stand this far under the pivot, where the bob's pointer ends. */
const SCALE_R = 0.43;
/** The beam hangs level within this many degrees for the goal. */
const TOLERANCE = 0.5;
/** The friction on the beam's pin, which damps its swing about as hard as damping can help (see the header). */
const BEAM_FRICTION = 18;

// The jar: glass, 24 cm wide, 42 from front to back and 40 deep inside, its floor 70 cm up, 30.5 litres of water in
// it, 30 cm deep. The hook comes down into its back half, and the stand is in its front half.
const IN: Vec3 = [0.24, 0.4, 0.42];
const FLOOR_Y = 0.7;
const GLASS = 0.01, BASE = 0.02, JAR_KG = 4;
/** The jar's angular damping, which damps its swing on its free pin (see the header). */
const JAR_DAMPING = 300;
const LITRES = 30.5;
const JAR_MID = FLOOR_Y + IN[1] / 2;
/**
 * The stand on the jar's floor, an iron disc on a post on a foot: the disc's radius, its top's height over the floor,
 * high enough that a piece on it shows over the front rim from close in front and low enough that the tallest stays
 * under water (see the header), the disc's thickness, the post's radius, and the foot's thickness.
 */
const STAND_R = 0.07, STAND_H = 0.15, STAND_DISC = 0.01, STAND_POST_R = 0.015, STAND_FOOT = 0.006;

// The brass pan, its tray as high as the jar's floor.
const PAN_Y = FLOOR_Y - 0.03, PAN_KG = 1;
const BRASS_R = 0.065, BRASS_DENSITY = 8500;

// The bracket: an iron post left of the jar, a collar that lifts on it, an arm that swings on the collar from in over
// the jar to out toward the player, beside the rack and in line with its pegs, and at the arm's tip a drop rod with the
// hook's pin at its foot.
const REACH = 0.5;
const DAVIT_X = JAR_X - REACH;
const PIN_DOWN = FLOOR_Y + 0.262, PIN_UP = 1.345;
const LIFT = PIN_UP - PIN_DOWN;
const DROP = 0.27; // the arm's middle above the pin
const ARM_Y = PIN_DOWN + DROP; // the arm's height as built, down
const PIN_OFF = 0.03; // the drop rod stands this far inside the eye, along the arm
const ARM_W = 0.035, ARM_H = 0.04; // the arm's width and depth
const LUG_R = 0.075, LUG_DROP = 0.07; // the lug under the arm's root, which the post's ledge stops
const LEDGE_GAP = 0.025; // the lug's foot over the ledge, the collar up
/** The fin's thickness, how far it stands from the arm's side with the arm in, and how far it reaches out. */
const FIN_T = 0.012, FIN_PLAY = 0.003, FIN_L = 0.17;
/** The collar's slide damping, so that it comes onto its stops slowly enough to pass the fin cleanly (see the header). */
const COLLAR_DAMPING = 6000;
// The latch: hinged this far over the pin, as long and as wide (along the pin, from just inside the eye); the trip
// stands this far out from the post's axis toward the jar, with the bracket swung out.
const LATCH_UP = 0.03, LATCH_L = 0.062, LATCH_W = 0.03, TRIP_X = 0.05;
// The stop arm on the bracket's post that the trip hangs from, over the bracket's arm swung up.
const STOP_Y = 1.7;

// The pieces: an eye on top (its middle where it hangs, on a peg or the hook) and the body below it: the iron weight
// round, 10 cm across, the two stones square. Their bulk below the eye is 0.50, 1.50 and 2.50 litres; with the eye, 0.51,
// 1.51 and 2.51.
interface PieceDef { name: string; kg: number; round: boolean; w: number; h: number; color: string }
const PIECES: readonly PieceDef[] = [
  { name: 'sandstone block', kg: 6, round: false, w: 0.15, h: 0.0025 / (0.15 * 0.15), color: '#c9a46a' },
  { name: 'granite block', kg: 4, round: false, w: 0.124, h: 0.0015 / (0.124 * 0.124), color: '#9a958f' },
  { name: 'iron weight', kg: 4, round: true, w: 0.1, h: 0.0005 / (Math.PI * 0.05 * 0.05), color: '#4b4a5c' },
];
const EYE: Vec3 = [0.03, 0.03, 0.016];
const EYE_GAP = 0.04; // the eye's middle to the body's top

// The rack: three pegs pointing out toward the player, at the height of the hook swung out and up.
const RACK_Z = HOOK_Z + REACH;
const PEGS = [-1.3, -1.06, -0.82];

const IRON = '#4b4a5c', BRASS = '#d4a83c', OAK = '#a87b45', STEEL = '#aab5ba', DARK = '#2c2a33';

// Each version: the piece whose bulk the jar's side lacks, the brass weight (kg), and the beam's tilt where it rests as
// found (degrees, the brass side down), at which it is built. The brass is calibrated so that each answer rests level.
interface Variant { answer: string; brass: number; found: number }
const VARIANTS: readonly Variant[] = [
  { answer: 'granite block', brass: 35.055, found: -6.292 },
  { answer: 'sandstone block', brass: 36.055, found: -10.348 },
  { answer: 'iron weight', brass: 34.054, found: -2.156 },
];

/** The beam's tilt, degrees: positive with its right end up, the jar's side down. */
const tilt = (q: [number, number, number, number]): number => {
  const x = rotate(q, [1, 0, 0]);
  return (trig.asin(x[1]) * 180) / Math.PI;
};

export default defineRoom({
  id: 'balance-and-jar',
  number: 225,
  title: 'Balance and water jar',
  group: 'Water',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Bring the balance to hang level.',
  notes: 'The beam swings on its post, and the iron bob under it pulls it back toward level: let go, it leans about 4 degrees for each kilogram one pan outweighs the other, up to its stops at 15. The jar hangs free from its end of the beam, so whatever it holds counts. The bracket swings on its post between over the jar and out beside the rack, in line with its pegs, but only with its collar lifted, and swung out its collar stays up. The hook takes a piece only with the bracket swung out, where a stop holds its latch aside; anywhere else the latch hangs across the pin. A piece goes down only on a peg of the rack, on the hook, or on the stand in the jar, which takes one. The iron weight and the granite block weigh 4 kilograms each, the sandstone block 6.',
  palette: 'sunroom',
  size: [5, 3, 4.5],
  spawn: { at: [-0.35, 0.55], look: [-0.3, 1.15, Z] },
  variants: VARIANTS,
  solution: ({ answer }): SolutionStep[] => [
    { click: 'collar', times: 1 },
    { click: 'bracket', times: 1 },
    { take: answer },
    { put: answer, at: [DAVIT_X, PIN_UP, HOOK_Z + REACH] },
    { click: 'bracket', times: -1 },
    { click: 'collar', times: -1 },
  ],
  build(r, { brass, found }: Variant) {
    // The beam is built where it comes to rest as found, so the room starts still: turned by `found` about its pivot.
    const lean = deg(found);
    const turned = (x: number, y: number): Vec3 => {
      const dx = x - POST_X, dy = y - PIVOT_Y;
      return [POST_X + dx * trig.cos(lean) - dy * trig.sin(lean), PIVOT_Y + dx * trig.sin(lean) + dy * trig.cos(lean), Z];
    };
    const jarPin = turned(JAR_X, PIVOT_Y), panPin = turned(PAN_X, PIVOT_Y);
    // --- the balance ---
    const post = r.body({
      name: 'post', at: [POST_X, 0, Z], fixed: true, color: IRON,
      parts: [
        part.box([0.4, 0.04, 0.3], { at: [0, 0.02, -0.06] }),
        part.box([0.06, PIVOT_Y + 0.04, 0.06], { at: [0, (PIVOT_Y + 0.04) / 2, -0.07] }),
        part.box([0.1, 0.08, 0.05], { at: [0, PIVOT_Y, -0.045] }),
        part.cylinder(0.012, 0.09, { at: [0, PIVOT_Y, -0.03], rot: [90, 0, 0], visualOnly: true, color: STEEL }),
        // The scale under the bob, behind the tip of its pointer: a brass plate with a tick every 5 degrees, the
        // middle one long.
        part.box([2 * SCALE_R * trig.sin(deg(17)), 0.06, 0.004], { at: [0, PIVOT_Y - SCALE_R - 0.005, -0.036], visualOnly: true, color: BRASS }),
        ...[-15, -10, -5, 0, 5, 10, 15].map((a) => part.box([0.004, a === 0 ? 0.05 : 0.03, 0.002], {
          at: [SCALE_R * trig.sin(deg(a)), PIVOT_Y - SCALE_R * trig.cos(deg(a)) + (a === 0 ? 0.0 : 0.01), -0.033], rot: [0, 0, a], visualOnly: true, unlined: true, color: IRON,
        })),
      ],
    });
    const beam = r.body({
      name: 'beam', at: [POST_X, PIVOT_Y, Z], rot: [0, 0, found], mass: BEAM_KG, color: BRASS, angularDamping: 1,
      parts: [
        part.box([2 * ARM + 0.06, 0.035, 0.025]),
        ...[-1, 1].map((s) => part.cylinder(0.014, 0.04, { at: [s * ARM, 0, 0], rot: [90, 0, 0], visualOnly: true, color: STEEL })),
      ],
    });
    r.hinge(post, beam, { at: [POST_X, PIVOT_Y, Z], axis: [0, 0, 1], limits: [-LIMIT - lean, LIMIT - lean], friction: BEAM_FRICTION });
    // The bob, its rod going on below it as a pointer to the scale.
    const bob = r.body({
      name: 'bob', at: turned(POST_X, PIVOT_Y - BOB_DROP), rot: [0, 0, found], mass: BOB_KG, color: IRON,
      parts: [
        part.cylinder(0.07, 0.05, { rot: [90, 0, 0] }),
        part.box([0.012, BOB_DROP, 0.012], { at: [0, BOB_DROP / 2, 0], visualOnly: true }),
        part.box([0.006, SCALE_R + 0.02 - BOB_DROP, 0.006], { at: [0, -(SCALE_R + 0.02 - BOB_DROP) / 2, 0], visualOnly: true }),
      ],
    });
    r.weld(beam, bob);

    // The jar, its stirrup up to a crossbar on the pin at the beam's left end.
    const [w, h, d] = IN;
    /**
     * Two straps up from a body (`foot`, in its coordinates), just outside its front and back faces (`half` from its
     * middle), to a crossbar on the pin (`pin`).
     */
    const stirrup = (foot: number, pin: number, half: number): PartDef[] => [
      ...[-1, 1].map((k) => part.box([0.012, pin - foot, 0.006], { at: [0, (pin + foot) / 2, k * (half + 0.004)], visualOnly: true, color: IRON })),
      part.box([0.03, 0.02, 2 * half + 0.02], { at: [0, pin, 0], visualOnly: true, color: IRON }),
    ];
    const jar = r.body({
      name: 'jar', at: [jarPin[0], jarPin[1] - (PIVOT_Y - JAR_MID), Z], mass: JAR_KG, color: STEEL, angularDamping: JAR_DAMPING,
      parts: [
        part.box([w + 2 * GLASS, BASE, d + 2 * GLASS], { at: [0, -h / 2 - BASE / 2, 0], color: IRON }),
        ...[-1, 1].map((k) => part.box([GLASS, h, d + 2 * GLASS], { at: [k * (w + GLASS) / 2, 0, 0], clear: true })),
        ...[-1, 1].map((k) => part.box([w, h, GLASS], { at: [0, 0, k * (d + GLASS) / 2], clear: true })),
        // An iron band round the rim, over the glass's edges only, so the mouth stays open.
        ...[-1, 1].map((k) => part.box([w + 2 * GLASS + 0.008, 0.012, GLASS + 0.008], { at: [0, h / 2 - 0.006, k * (d + GLASS) / 2], visualOnly: true, color: IRON })),
        ...[-1, 1].map((k) => part.box([GLASS + 0.008, 0.012, d + 2 * GLASS + 0.008], { at: [k * (w + GLASS) / 2, h / 2 - 0.006, 0], visualOnly: true, color: IRON })),
        // The stand on the jar's floor that a piece set into the jar goes down on: a foot, a post and a disc on top.
        part.cylinder(STAND_R - 0.01, STAND_FOOT, { at: [0, -h / 2 + STAND_FOOT / 2, SPLIT], color: DARK }),
        part.cylinder(STAND_POST_R, STAND_H - STAND_DISC - STAND_FOOT, { at: [0, -h / 2 + (STAND_FOOT + STAND_H - STAND_DISC) / 2, SPLIT], color: DARK }),
        part.cylinder(STAND_R, STAND_DISC, { at: [0, -h / 2 + STAND_H - STAND_DISC / 2, SPLIT], color: DARK }),
        // Iron angles up the corners, so the glass shows.
        ...[-1, 1].flatMap((i) => [-1, 1].map((k) => part.box([0.016, h, 0.016], { at: [i * (w / 2 + GLASS - 0.004), 0, k * (d / 2 + GLASS - 0.004)], visualOnly: true, color: IRON }))),
        ...stirrup(h / 2, PIVOT_Y - JAR_MID, d / 2 + GLASS),
      ],
    });
    // The jar's pin runs free, so that it carries no turn into the beam: friction there held the jar off plumb by
    // whatever the last swing left, and the beam with it (see the header). The jar's swing is damped by its angular
    // damping, which only slows its turning and so cannot hold it anywhere but plumb.
    r.hinge(beam, jar, { at: jarPin, axis: [0, 0, 1], friction: 0 });
    r.tank({ name: 'jar', body: jar, at: [jarPin[0], jarPin[1] - (PIVOT_Y - JAR_MID), Z], size: IN, water: LITRES });

    // The pan, and the brass weight on it: as wide in every version, so its height shows its mass. Its swing is damped
    // by angular damping, not by friction on its pin, which would hold the beam off its rest (see the header).
    const pan = r.body({
      name: 'pan', at: [panPin[0], panPin[1] - (PIVOT_Y - PAN_Y), Z], mass: PAN_KG, color: IRON, angularDamping: 50,
      parts: [part.box([0.26, 0.015, 0.26]), ...stirrup(-0.0075, PIVOT_Y - PAN_Y, 0.13)],
    });
    r.hinge(beam, pan, { at: panPin, axis: [0, 0, 1], friction: 0.5 });
    const bh = brass / (BRASS_DENSITY * Math.PI * BRASS_R * BRASS_R);
    r.weld(pan, r.body({ name: 'brass weight', at: [panPin[0], panPin[1] - (PIVOT_Y - PAN_Y) + 0.0075 + bh / 2, Z], mass: brass, color: BRASS, parts: [part.cylinder(BRASS_R, bh)] }));

    // --- the bracket ---
    const lugUp = ARM_Y + LIFT - LUG_DROP; // the lug's foot, the collar up
    const finFoot = ARM_Y - LUG_DROP - 0.08, finTop = ARM_Y + ARM_H / 2; // the fin, beside the arm with the collar down
    const davit = r.body({
      name: 'bracket post', at: [DAVIT_X, 0, HOOK_Z], fixed: true, color: IRON,
      parts: [
        part.box([0.3, 0.04, 0.3], { at: [0, 0.02, 0] }),
        part.cylinder(0.03, 1.75, { at: [0, 0.875, 0] }),
        // The fin beside the arm's root on its outward side, FIN_PLAY clear of it, from under the lug up to the arm's
        // top with the collar down: there the arm meets it as soon as it starts out, and lifted, it swings over it.
        part.box([FIN_L, finTop - finFoot, FIN_T], { at: [0.03 + FIN_L / 2, (finTop + finFoot) / 2, ARM_W / 2 + FIN_PLAY + FIN_T / 2] }),
        // The ledge under the lug swung out, so the collar goes down only over the jar.
        part.box([0.012, 0.02, 0.07], { at: [0, lugUp - LEDGE_GAP - 0.01, 0.085] }),
      ],
    });
    // The collar, with a keyway down its side that the fin runs in as the collar slides; only drawn.
    const finAngle = trig.asin((ARM_W / 2 + FIN_PLAY + FIN_T / 2) / 0.07), keywayHalf = (FIN_T / 2 + 0.003) / 0.07;
    const keyway = [finAngle - keywayHalf, finAngle + keywayHalf].flatMap((angle) => [0.066, 0.072].flatMap((radius) =>
      [-0.06, 0.06].map((height): Vec3 => [radius * trig.cos(angle), height, radius * trig.sin(angle)])));
    const collar = r.body({
      name: 'collar', at: [DAVIT_X, ARM_Y, HOOK_Z], mass: 6, color: IRON,
      parts: [part.cylinder(0.07, 0.12), part.hull(keyway, { color: DARK, visualOnly: true })],
    });
    r.slide(davit, collar, {
      at: [DAVIT_X, ARM_Y, HOOK_Z], axis: [0, 1, 0], stops: [0, LIFT], stiffness: 20000, damping: COLLAR_DAMPING, maxForce: 300,
      handle: { name: 'collar', at: [-0.07, 0, 0], normal: [-1, 0, 0], along: [0, 0, 1], look: 'slide' },
    });
    const pinX = REACH; // the eye's middle, along the arm
    const rodX = REACH - PIN_OFF;
    const arm = r.body({
      name: 'bracket', at: [DAVIT_X, ARM_Y, HOOK_Z], mass: 1.2, color: IRON, friction: 0,
      parts: [
        part.box([REACH - PIN_OFF - 0.04, ARM_H, ARM_W], { at: [(REACH - PIN_OFF - 0.04) / 2 + 0.05, 0, 0] }),
        part.cylinder(0.05, 0.05, { visualOnly: true }),
        part.box([0.015, LUG_DROP, 0.015], { at: [LUG_R, -LUG_DROP / 2, 0] }),
        part.box([0.012, DROP, 0.012], { at: [rodX, -DROP / 2, 0] }),
        // The pin, out along the arm through the eye.
        part.cylinder(0.005, PIN_OFF + 0.012, { at: [rodX + (PIN_OFF + 0.012) / 2, -DROP, 0], rot: [0, 0, 90] }),
        // The latch's bracket, up off the drop rod over the pin.
        part.box([PIN_OFF, 0.008, 0.008], { at: [rodX + PIN_OFF / 2, -DROP + LATCH_UP + 0.006, 0] }),
      ],
    });
    r.hinge(collar, arm, {
      at: [DAVIT_X, ARM_Y, HOOK_Z], axis: [0, -1, 0], stops: [0, Math.PI / 2], stiffness: 400, damping: 120, maxForce: 60,
      handle: { name: 'bracket', at: [REACH * 0.6, 0.02, 0], normal: [0, 1, 0], look: 'grip' },
    });
    // The latch: a brass plate hung on a hinge along the pin, over the pin's tip and a little past it, down across
    // the eye's place, so that nothing goes on the pin while it hangs there; with a piece on, it rests against the eye.
    const latchHinge: Vec3 = [DAVIT_X + pinX, PIN_DOWN + LATCH_UP, HOOK_Z];
    const latch = r.body({
      name: 'latch', at: latchHinge, mass: 0.15, color: BRASS, friction: 0,
      parts: [part.box([LATCH_W, LATCH_L, 0.006], { at: [LATCH_W / 2 - 0.003, -LATCH_L / 2, 0] })],
    });
    r.hinge(arm, latch, { at: latchHinge, axis: [1, 0, 0], limits: [deg(-100), deg(100)], friction: 0.002 });
    // The trip: an iron rod hung from a stop arm on top of the bracket's post, where the bracket swings out beside the
    // rack. The latch's edge past the pin's tip comes up against it as the arm comes round, and is held aside while
    // the bracket stands out (and so up). It stands outside the arm's sweep, which ends short of it, and its foot is
    // above a hung piece.
    // The rod stands a little further out than the latch's edge reaches, and a stub at its foot turns back under it to
    // meet the latch's lower half only, so the latch turns on its hinge rather than jam.
    const tripAt: Vec3 = [DAVIT_X + TRIP_X, 0, HOOK_Z + pinX + LATCH_W - 0.009];
    const tripRod = tripAt[2] + 0.02, tripFoot = PIN_UP - 0.028, stub = 0.035;
    const stopArm = trig.hypot(TRIP_X, tripRod - HOOK_Z), stopTurn = (trig.atan2(tripRod - HOOK_Z, TRIP_X) * 180) / Math.PI;
    r.body({
      name: 'trip', at: [tripAt[0], 0, tripAt[2]], fixed: true, color: IRON,
      parts: [
        part.box([0.01, STOP_Y - tripFoot, 0.01], { at: [0, (STOP_Y + tripFoot) / 2, tripRod - tripAt[2]] }),
        part.box([0.01, stub, tripRod - tripAt[2] + 0.005], { at: [0, tripFoot + stub / 2, (tripRod - tripAt[2] - 0.005) / 2] }),
        // The stop arm, from the post's top out over the arm swung out.
        part.box([stopArm + 0.02, 0.025, 0.02], { at: [-TRIP_X / 2, STOP_Y + 0.0125, (HOOK_Z + tripRod) / 2 - tripAt[2]], rot: [0, -stopTurn, 0] }),
      ],
    });

    // --- the pieces, on the rack ---
    // The rack: an oak board on two legs, the pegs out of its face.
    const boardZ = RACK_Z - 0.05, legX = [PEGS[0] - 0.13, PEGS[2] + 0.13];
    const rack = r.body({
      name: 'rack', at: [0, 0, 0], fixed: true, color: OAK,
      parts: [
        part.box([legX[1] - legX[0] + 0.04, 0.12, 0.03], { at: [(legX[0] + legX[1]) / 2, PIN_UP + 0.04, boardZ] }),
        ...legX.map((x) => part.box([0.04, PIN_UP + 0.1, 0.04], { at: [x, (PIN_UP + 0.1) / 2, boardZ - 0.035] })),
        ...PEGS.map((x) => part.cylinder(0.005, 0.06, { at: [x, PIN_UP, boardZ + 0.035], rot: [90, 0, 0], color: IRON })),
      ],
    });
    const pieces: BodyRef[] = PIECES.map((p, i) => r.body({
      name: p.name, at: [PEGS[i], PIN_UP, RACK_Z], mass: p.kg, carry: true, seatsOnly: true, color: p.color,
      parts: [
        part.box(EYE, { color: IRON }),
        p.round ? part.cylinder(p.w / 2, p.h, { at: [0, -EYE_GAP - p.h / 2, 0] }) : part.box([p.w, p.h, p.w], { at: [0, -EYE_GAP - p.h / 2, 0] }),
        // The eye's hole, a dark spot either side.
        ...[-1, 1].map((k) => part.cylinder(0.007, 0.002, { at: [0, 0, k * (EYE[2] / 2 + 0.001)], rot: [90, 0, 0], visualOnly: true, unlined: true, color: DARK })),
        part.box([0.008, EYE_GAP - EYE[1] / 2, 0.008], { at: [0, -(EYE_GAP + EYE[1] / 2) / 2, 0], visualOnly: true, color: IRON }),
      ],
    }));
    // A piece's eye goes onto a peg or the hook with its hole along the pin, at any turn about it: it swings down to hang.
    PIECES.forEach((p, i) => r.seat({ name: `peg ${i + 1}`, body: rack, at: [PEGS[i], PIN_UP, RACK_Z], attach: 'weld', accepts: pieces, holding: pieces[i], radius: 0.06, orient: { spin: [0, 0, 1] } }));
    r.seat({ name: 'hook', body: arm, at: [DAVIT_X + pinX, PIN_DOWN, HOOK_Z], rot: [0, 90, 0], attach: 'weld', accepts: pieces, radius: 0.06, orient: { spin: [1, 0, 0] } });
    // The stand in the jar's front half: a piece set into the jar goes down on it, upright, and stays, clear of the hook
    // and of a piece on it in the back half. There is room for one, and the pieces go down nowhere but on the pegs, the
    // hook and the stand, so nothing comes to rest against the hook or a piece on it, partly held by the bracket and
    // partly by the jar. One seat for each piece, so that each stands with its foot on the stand, high in the water, in
    // sight over the front rim and in reach from close in front.
    const standTop = jarPin[1] - (PIVOT_Y - FLOOR_Y) + STAND_H;
    // The stand's top is a round disc, so a piece stands on it upright at any heading.
    PIECES.forEach((p, i) => r.seat({ name: `stand: ${p.name}`, body: jar, at: [jarPin[0], standTop + p.h + EYE_GAP, STAND_Z], attach: 'weld', accepts: [pieces[i]], radius: 0.12, orient: { spin: [0, 1, 0] } }));

    const level: Check = (s) => Math.abs(tilt(s.rotation(beam.id))) <= TOLERANCE;
    r.goal(level);
  },
});
