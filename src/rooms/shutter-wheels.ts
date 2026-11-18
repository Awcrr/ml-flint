//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Shutter wheels: a lamp's beam along a slanting row of three slotted wheels to a target, the wheels turned one to one
// from one crank, one by a roller chain and two by flat belts, and a steel pin that holds a wheel by its slot.
//
// A lamp at the front left shines along a line that slants back to the right across the room, 1.385 m up, to a round
// target in a hood at the back right. Three slotted wheels stand on that line, 0.55 m apart across the room and each
// 0.385 m further back than the last, facing the player on short shafts from posts behind them: a thin disc 15 cm round
// with a yellow band round its rim, and through the band a slot 3.5 cm wide cut straight down to a vee. The beam
// crosses each wheel's band slantwise just under its top, so the rim stops it except where the wheel's slot stands at
// the top: it passes with the slot up to 5.5 degrees one way and 4.5 the other off its stop, and with the slot a click
// (15 degrees) off, the slot's edge stands 1.3 cm clear of the beam. At waist height in front, a hand wheel turns the
// countershaft that runs back under the row, through a rubber coupling behind the hand wheel's pedestal, a click at a
// time (15 degrees), round and round either way, and the countershaft turns each wheel one to one, in front of the
// wheel's face where it all shows: one by a roller chain on two sprockets, the other two by flat leather belts on
// pulleys of the same size (7 cm), each belt with a laced seam and a clip. A belt grips until it pulls 20 N (1.4 N m at
// its wheel) and the travel it slips is lost; a wheel needs a fraction of that to turn, so cranked freely all three
// turn together and keep their places. As built the three slots come to the top at three stops of the crank, never two
// at once, so the target stays dark however far the crank is turned, either way. Behind each wheel's top a backing
// plate has a hole on the slot's line, and the steel pin (3 cm round, 18 cm long, a kilogram, a ring at its head) goes
// through the slot into the hole while the slot stands within a degree of the top, drops a few millimetres into the vee
// at the slot's foot, which squares the wheel to its stop, and locks the wheel there; seated, it stands in the slot,
// and so in the beam. The pin starts in the crank's lock, through a notch in the hand wheel's rim into its pedestal, so
// at first the crank will not turn: a click swings the hand wheel into the pin, gives up and comes back, and the wheels
// end where they were. A brass drift, fatter than a slot, stands in a rack of two holes by the crank, and fits the rack
// and the crank's lock, where it locks the crank as the pin does. Under the chain wheel a brake lever carries a shoe
// under the wheel's drum (every wheel has one) and an iron weight on its other arm: a click lets the weight down and
// the shoe presses up into the drum, which is smooth, so the shoe drags on it; a click back lifts it off.
//
// Crux: a belt drives by friction and keeps the travel it slips; a chain never slips. Hold a belt wheel with the pin
// and turn the crank, and the belt slips round its pulley, its seam running while the wheel stands, so the wheel is
// retimed against the other two by every click turned while it is held, and keeps its new place when the pin comes
// out. Hold the chain wheel the same way and it stands while the belt wheels turn on, but the moment the pin comes out
// it springs round to where the chain puts it, the whole way; braked, it does not even stand, the chain carrying it
// round under the shoe with the others. So: crank a belt wheel's slot to the top, pin it, crank until the chain
// wheel's slot comes up, pull the pin; the same with the other belt wheel. All three slots then stand at the top
// together at the chain wheel's stop, and the beam reaches the target.
//
// The obvious approach: three wheels driven from one crank keep their places relative to each other, so they are timed
// by finding the stop where they line up, or by resetting a wheel on its shaft. The trap: cranking round and round for
// a stop where the slots line up; braking the chain wheel and watching it turn on regardless, or pinning it and
// cranking, then watching it spring back. The distractors: the key piece in use (the pin is the crank's lock, must come
// out before anything turns, and looks like a lock pin, not a tool); the false insight, holding the chain wheel; the
// decoy machine, the brake, the obvious way to hold a wheel, which is on the chain wheel and cannot hold it: braked, it
// turns with the others to within a fiftieth of a degree, the chain carrying it round; the near-miss gradient, the
// crank alone bringing each slot to the top in turn and lining the beam up with one wheel at a time (it stops at the
// next wheel's rim); and the decoy piece, the drift, which looks like a timing pin and fits only the lock and the rack.
//
// Variants: which wheel the chain drives, and how far round the other two stand from it. Counted in clicks of the crank
// from where it starts (left clicks up), the stops at which each slot stands at the top as built:
//   v0  the chain on the left wheel, at -3; the middle at +2 (75 degrees behind it), the right at +8 (165 behind).
//       Take the pin; crank 2 on, pin the middle, crank 5 back, pull the pin; 11 on, pin the right, 11 back, pull it:
//       all three at the top at -3.
//   v1  the chain on the middle wheel, at +3; the left at -5 (120 ahead), the right at +6 (45 behind). Pin the left at
//       -5 and crank 8 on, pin the right at +6 and crank 3 back: all at +3.
//   v2  the chain on the right wheel, at -2; the left at +8 (150 behind), the middle at -6 (60 ahead). Pin the left at
//       +8 and crank 10 back, pin the middle at -6 and crank 4 on: all at -2.
// The lamp, target, wheels, pulleys, sprockets, pin, drift, brake and crank are the same in each, the goal and notes
// too, and the brake always stands under the chain wheel. A player tells the variants apart by looking: which wheel's
// drive is a chain of links on toothed sprockets and which two are flat belts with seams, the brake under the first,
// and where each slot stands; or by cheap trying: pin a wheel, crank a click and pull the pin, and a belt wheel stays
// where it was held, where the chain wheel jumps back; pinned again and cranked a click back, the belt wheel is where
// it began, the vee squaring it each time, so trying, or retiming in stages, costs nothing and strands no wheel; and
// clicking the locked crank, with the pin or the drift in its lock, moves no wheel against another, however often.
// Holding a belt wheel with the pin while the crank turns is the only way to retime one.
// Played on another variant, each solution comes to its puts at stops where that variant's slot is not at the top (one
// to eleven clicks off), so they are refused, and its clicks only turn all three together: the slots end as built, out
// of line, and the target stays dark. The answers retime different wheels by different numbers of clicks, so none lies
// on the way to another, and a plan written as clicks lines up nothing elsewhere. Retimed a click too far or too
// short, a wheel stands 15 degrees off and stops the beam.
//
// Design choices, and why:
// 1. The row slants back across the room at 35 degrees, the beam along it, instead of standing along a bench against
//    the back wall. A beam running along a row of wheels that face the player lies in their planes, and passes a rim
//    near its top along a chord of 13 cm, which only a notch half the rim wide would let through (and a pin would not
//    hold a wheel in such a notch). Slanting, it crosses each 6 mm disc 9 mm along it, and a slot 3.5 cm wide lets it
//    through at one stop. So the countershaft runs back under the row from the hand wheel in front, a drive plane at
//    each wheel's depth, and the goal says "beyond the wheels", there being no bench.
// 2. The brake is a shoe on a weighted lever pressing up into a drum on the wheel's hub, not a band on its rim, and it
//    only drags: the chain carries its wheel round under it, rather than letting it creep or strain. A brake that held
//    the chain wheel at all would hold it in the beam, where the pin cannot, while the pin retimed one belt wheel to
//    the other, and the beam would pass with the brake still on: a way in with one retiming and no notion that the
//    chain keeps time. See the engine notes.
// 3. The pin is 3 cm round and weighs a kilogram, and the slot's foot is a vee: the pin goes into its hole level, a
//    little above where it lies in the vee, and tips about the bottom of the hole as it drops into it. So a seated pin
//    squares its wheel to its stop, and a wheel retimed in stages, or tried and put back, always takes it again. A
//    level pin with play in a plain slot left a wheel leaning on it past its play (see the engine notes).
// 4. The wheels weigh 1.5 kg, not 0.6: the pin sinks half a degree further into a 0.6 kg wheel's vee, and a pinned
//    wheel leans twice as far.
// 5. There is no short peg to hold a wheel: the pin and the drift go only into seats (round pieces set down loose roll
//    away), and a peg resting loose in a slot 6 mm thick is not a pose the controls can give.
// 6. The chain wheel strains only a tenth of a degree into the pin: it is driven with at most 1.5 N m, and the vee
//    holds it without play.
// 7. The countershaft is a shaft of its own, turned by the hand wheel's shaft through a rubber coupling, not part of
//    the crank: a hand wheel stopped dead by the drift in its lock would slip the belts (see the engine notes).
//
// Engine notes.
// - The wheels are hinged to the frame that carries their posts and plates, so nothing of the frame touches them. Their
//   followers are stiff (3000 N m a radian) and lightly damped (60), so a belt that has slipped leaves its wheel within
//   a quarter of a degree of where the pin let it go. Damped at 800, a follower trails so far behind a jerk of the
//   crank that its belt slips: a third of a degree at every click of the locked crank (which swings 4.6 degrees into
//   the lock pin and back) and a twentieth at every Shift click, against the way clicked, so clicking the locked crank
//   one way would creep both belt wheels off their stops, past where the pin takes them in three clicks. At 60 neither
//   creeps: 0.04 degrees over 30 locked clicks one way, 0.01 over 30 Shift clicks. Damping of 20 to 40, or 80 to 150,
//   creeps again: the engine's test for a slipping belt is touchy about how far a follower trails.
// - The countershaft follows the hand wheel through the coupling by its motor (stiffness 300 N m a radian, damping 60),
//   so it eases after the hand wheel however the hand wheel stops, and the belts' driver never jerks. Built as one with
//   the hand wheel, it would slip the belts whenever the hand wheel is stopped dead: the drift has a millimetre each
//   side in the lock's 46 mm notch, so a click of the hand wheel locked by it stops 0.6 degrees on within a step, and
//   the engine's test for a slipping belt (a follower further behind its driver than its motor would trail at the speed
//   either turns, past its grip) finds the belt wheels a step behind a driver standing still and slips them a third to
//   half a degree against the click, at every click, plain or Shift, either way: 120 such clicks move them two clicks'
//   worth, retiming both belt wheels together against the chain wheel. The pin, with 8 mm each side, swings the hand
//   wheel 4.6 degrees over five steps and creeps them a thousandth of a degree a click. Widening the notch only moves
//   the trouble (with 3 mm of play the drift creeps 0.3 degrees a click, with 11 mm Shift clicks creep 1.4): how far
//   the wheels trail a hand wheel that stops within a step or two is chance. Through the coupling the test never comes
//   within a belt's grip of a slip through any click, free or locked by either piece, plain or Shift: 300 locked
//   clicks each way, plain and Shift, move the belt wheels under a ten-thousandth of a degree against the chain wheel,
//   and 300 free ones under a hundredth. A countershaft that
//   follows faster (damping 20 at stiffness 300, or 40 at 600) slips the belts itself on free Shift clicks: the engine
//   reads a follower whose motor works mostly through its stiffness as turning slower than it does, and the test then
//   finds its wheels further behind than it allows. Damped as it is, it trails the hand wheel by up to 5 degrees
//   through a click and 25 through a Shift click, which the rubber between the coupling's jaws stands for, and is
//   within a tenth of a degree of it once the room is at rest.
// - Each hole's seat hinges the pin across the room about the bottom of the hole, 5.8 cm behind the wheel, and takes it
//   level 4 mm above where it lies in the vee. It drops by its weight, pressing about 15 N at the wheel, and the vee's
//   sides, 30 degrees off the slot's line, push the wheel to its stop, slipping a belt or straining the chain. Seated,
//   it tips 4.4 degrees and holds a wheel within a tenth of a degree of its stop against a belt slipping (1.4 N m) or
//   the chain (1.5 N m), which push it up the vee with under half its weight; the pin is smooth (0.1) and the wheels
//   nearly so (0.2), so it slides down a side readily. A wheel within a degree of its stop takes it (the slot's sides
//   clear it by 2.5 mm, the vee's by 2), and a belt wheel let go stands within 0.3 degrees, so it always takes it
//   again: a wheel retimed six times running the same way still stands within 0.3 degrees of its stop. A level pin with
//   play in a plain slot would hold a wheel 1.35 degrees off, leaning on it past its play (1.06 degrees), and leave it
//   there: each retiming the same way walks it a seat further, and after two no seat takes it.
// - The beam's window is lopsided, 5.5 degrees one way and 4.5 the other, though the slot is square to it: the engine's
//   ray stops at a slot's edge about a millimetre behind the disc's back face.
// - The brake's shoe presses up into the drum by its 2 kg weight and its lever's motor (5 N m, enough to lift the
//   weight off), about 70 N, and the shoe is slick (friction 0, so 0.1 against the drum's 0.2): it drags at most 0.6 N
//   m where the chain drives with 1.5, and a braked chain wheel keeps within a fiftieth of a degree of the belt wheels
//   over 20 clicks. A 4 kg weight, a 12 N m motor and a grippy shoe would hold the chain wheel within half a degree. At
//   the engine's default the weighted lever chatters on the drum, 4 to 8 mm at the shoe, and after four seconds gives
//   up its click and lifts itself off, so the room has the engine work harder (pgsIterations 12), at which the shoe
//   settles on the drum within a second and lies still, for about a sixth more time a step.
// - The crank turns only itself (couplings and belts carry no load back), so its strength is 4 N m: at 15 the lock
//   pin's seat would give 6 degrees, the click stop inside the give-up rule's dead zone, and the crank push on, and go
//   on when the pin was taken.
// - A chain whose wheel is held is drawn running with its driving sprocket, as a slipping belt is: the core advances a
//   belt's travel with the pulley that drives it. So a pinned chain wheel's links run past it as the belt's seam does,
//   and the difference shows when the pin comes out.

import { defineRoom, part, type JointRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const DEGREE = Math.PI / 180;
/** Degrees a click of the crank turns it, and every wheel with it. */
const CLICK_DEGREES = 15;
/** Clicks in a turn. */
const CLICKS_PER_TURN = 360 / CLICK_DEGREES;
/** The beam's line, degrees round from the x axis, running right and back. */
const BEAM_SLANT = 35;
const BEAM_DIRECTION: Vec3 = [trig.cos(BEAM_SLANT * DEGREE), 0, -trig.sin(BEAM_SLANT * DEGREE)];
const WHEEL_X = [-0.55, 0, 0.55]; // the wheels' axles, left to right
const MIDDLE_WHEEL_Z = -1.3; // the middle wheel's face
/** Each wheel's face, so that its top stands on the beam's line. */
const WHEEL_Z = WHEEL_X.map((wheelX) => MIDDLE_WHEEL_Z - wheelX * trig.tan(BEAM_SLANT * DEGREE));
const AXLE_Y = 1.25; // the wheels' axles
const RIM_RADIUS = 0.15; // a wheel's rim
const WEB_RADIUS = 0.113; // the web inside the band, where the slot stops
const BEAM_RADIUS = 0.135; // where the beam passes a wheel's top, the middle of its band
const BEAM_Y = AXLE_Y + BEAM_RADIUS; // the beam's height
const WHEEL_THICKNESS = 0.006;
const WHEEL_MASS = 1.5, WHEEL_FRICTION = 0.2;
const SLOT_WIDTH = 0.035; // the slot, cut straight down through the band
// The steel pin: 3 cm round and 18 cm long, so it weighs a kilogram, and smooth.
const PIN_RADIUS = 0.015, PIN_LENGTH = 0.18, PIN_MASS = 1, PIN_FRICTION = 0.1;
const DRIFT_RADIUS = 0.022, DRIFT_LENGTH = 0.16;
const PLATE_GAP = 0.03; // between a wheel's back and its backing plate
const PLATE_DEPTH = 0.04;
const PIN_INTO_HOLE = 0.025; // how far a seated pin's tail goes into its hole
// The slot's floor is a vee, its sides V_ANGLE degrees off the slot's line, and a pin lying in it has its axis
// PIN_REST out from the wheel's axle; a pin goes into a hole PIN_DROP above that and drops into the vee.
const V_ANGLE = 30, PIN_REST = 0.131, PIN_DROP = 0.004;
const V_APEX = PIN_REST - PIN_RADIUS / trig.sin(V_ANGLE * DEGREE); // where the vee's sides would meet, inside the web
const V_TOP = V_APEX + SLOT_WIDTH / 2 / trig.tan(V_ANGLE * DEGREE); // where they meet the slot's sides
const DRIVE_Z = 0.045; // the drives' plane, in front of each wheel's face
// Every wheel has a brake drum on its hub, in front of its face.
const DRUM_RADIUS = 0.09, DRUM_LENGTH = 0.02, DRUM_Z = 0.016;
// The brake: a lever in front of the chain wheel, pivoted beside it, the shoe on its inner arm under the drum and an
// iron weight on its outer arm. Off, the lever's click holds the weight up and the shoe BRAKE_GAP under the drum; on,
// it lets the weight down and the shoe presses up into the drum by the weight, the click aimed past where it meets it.
const SHOE_ARM = 0.13, WEIGHT_ARM = 0.2, BRAKE_GAP = 0.012, BRAKE_ON = 0.13, BRAKE_MASS = 2, BRAKE_STRENGTH = 5;
const SHOE_HEIGHT = 0.025;
const BRAKE_PIVOT_Y = AXLE_Y - DRUM_RADIUS - BRAKE_GAP - SHOE_HEIGHT - 0.003;
const PULLEY_RADIUS = 0.07; // every pulley and sprocket
const BELT_GRIP = 20; // newtons a belt passes on before it slips: 1.4 N m at its wheel
// The hand wheel's shaft and the countershaft behind it, along z at waist height.
const SHAFT_X = 0, SHAFT_Y = 0.85, HAND_WHEEL_Z = -0.4;
const HAND_WHEEL_INNER = 0.075, HAND_WHEEL_OUTER = 0.13, HAND_WHEEL_THICKNESS = 0.022; // its ring
const LOCK_NOTCH = 0.046; // the lock notch in the hand wheel's ring, wide enough for the drift
const LOCK_RADIUS = 0.1; // where the lock pin passes the hand wheel
const PEDESTAL_GAP = 0.019; // between the hand wheel's back and its pedestal
const DRIVE_PLANE_Z = WHEEL_Z.map((wheelZ) => wheelZ + DRIVE_Z);
const SHAFT_END_Z = DRIVE_PLANE_Z[2] - 0.03;
/**
 * Where the hand wheel's shaft meets the countershaft, behind the pedestal, in a flexible coupling: an iron hub on each
 * shaft, three jaws on each reaching across a rubber disc between them.
 */
const COUPLING_Z = -0.56, HUB_RADIUS = 0.04, HUB_LENGTH = 0.016, RUBBER_RADIUS = 0.036, RUBBER_THICKNESS = 0.014;
const RUBBER = '#3a3633';
// The countershaft follows the hand wheel through the coupling by its motor, damped so that it never jerks (see the
// header's engine notes).
const SHAFT_STIFFNESS = 300, SHAFT_DAMPING = 60, SHAFT_STRENGTH = 4, SHAFT_MASS = 1.5;

const FRAME = '#8a8178', IRON = '#5b5753', STEEL = '#9aa3ab', DARK = '#2c2724', OAK = '#8f6a43', LEATHER = '#7a4a2a';
const WEB = '#e8dcc4', BAND = '#d8b44a', CRANK_BLUE = '#5f8fb0', BRAKE_RED = '#d9645f', BRASS = '#c9a648';
const WHEEL_NAMES = ['left wheel', 'middle wheel', 'right wheel'];

/**
 * A version of the room: which wheel the chain drives (0 left, 1 middle, 2 right), and for each wheel the stop of the
 * crank, counted in clicks from where it starts, at which that wheel's slot stands at the top as the room is built.
 */
interface Variant { chain: number; tops: number[] }

const VARIANTS: Variant[] = [
  { chain: 0, tops: [-3, 2, 8] }, // the middle wheel 75 degrees behind the chain's, the right 165
  { chain: 1, tops: [-5, 3, 6] }, // the left 120 degrees ahead, the right 45 behind
  { chain: 2, tops: [8, -6, -2] }, // the left 150 degrees behind, the middle 60 ahead
];

// The pin and the drift are held by the end of their tails, which a seat puts at the bottom of its hole.
/** The bottom of the hole behind a wheel's slot, where a pin seated in it pivots as it drops into the vee. */
const holeBottom = ({ wheel }: { wheel: number }): Vec3 =>
  [WHEEL_X[wheel], AXLE_Y + PIN_REST + PIN_DROP, WHEEL_Z[wheel] - WHEEL_THICKNESS / 2 - PLATE_GAP - PIN_INTO_HOLE];
/** Where a player puts the pin into a wheel's hole: through the slot, at the wheel's face. */
const pinPut = ({ wheel }: { wheel: number }): Vec3 => [WHEEL_X[wheel], AXLE_Y + PIN_REST + PIN_DROP, WHEEL_Z[wheel]];
/** The bottom of the crank's lock hole, in its pedestal. */
const LOCK_AT: Vec3 = [SHAFT_X, SHAFT_Y + LOCK_RADIUS, HAND_WHEEL_Z - HAND_WHEEL_THICKNESS / 2 - PEDESTAL_GAP - PIN_INTO_HOLE];

/** A point `angle` degrees round from local +y towards -x, `radius` out, `depth` out of the face. */
const polar = ({ angle, radius, depth = 0 }: { angle: number; radius: number; depth?: number }): Vec3 =>
  [-radius * trig.sin(angle * DEGREE), radius * trig.cos(angle * DEGREE), depth];

/**
 * A ring between radii `inner` and `outer`, `thickness` along z, with a gap `gap` wide cut straight down through it at
 * the top (local +y): convex sectors whose inner edges are buried `bury` inside `inner`, the two by the gap squared off
 * to its sides.
 */
function slottedRing({ inner, outer, thickness, gap, color, bury }: {
  inner: number; outer: number; thickness: number; gap: number; color: string; bury: number;
}): PartDef[] {
  const gapEdgeAngle = (trig.asin(gap / 2 / outer) * 180) / Math.PI;
  const sectorCount = 12, sectorSpan = (360 - 2 * gapEdgeAngle) / sectorCount, arcSteps = 5;
  const buriedRadius = inner - bury;
  const sectors: PartDef[] = [];
  for (let sector = 0; sector < sectorCount; sector++) {
    const startAngle = gapEdgeAngle + sector * sectorSpan, endAngle = startAngle + sectorSpan;
    const outline: Vec3[] = [];
    for (let arcStep = 0; arcStep <= arcSteps; arcStep++) {
      outline.push(polar({ angle: startAngle + (arcStep * sectorSpan) / arcSteps, radius: outer }));
    }
    // Beside the gap the sector's inner corner stands under the gap's edge, so the gap's side is straight.
    outline.push(sector === 0 ? [-gap / 2, buriedRadius, 0] : polar({ angle: startAngle, radius: buriedRadius }));
    outline.push(sector === sectorCount - 1 ? [gap / 2, buriedRadius, 0] : polar({ angle: endAngle, radius: buriedRadius }));
    const corners = outline.flatMap(([cornerX, cornerY]) => [[cornerX, cornerY, -thickness / 2], [cornerX, cornerY, thickness / 2]] as Vec3[]);
    sectors.push(part.hull(corners, { color }));
  }
  return sectors;
}

/**
 * One side of the flexible coupling, drawn only: an iron hub on the shaft and three jaws reaching from it across the
 * rubber disc, whose middle stands `at` along the shaft; `side` +1 has the hub in front of the disc, -1 behind, and its
 * jaws between the other side's.
 */
const couplingHub = ({ at, side }: { at: number; side: 1 | -1 }): PartDef[] => [
  part.cylinder(HUB_RADIUS, HUB_LENGTH, { at: [0, 0, at + side * (RUBBER_THICKNESS + HUB_LENGTH) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
  ...[0, 120, 240].map((jawAngle) => part.box([0.016, 0.02, RUBBER_THICKNESS], {
    at: [...polar({ angle: jawAngle + (side > 0 ? 0 : 60), radius: 0.034 }).slice(0, 2), at] as Vec3,
    rot: [0, 0, jawAngle + (side > 0 ? 0 : 60)], color: IRON, visualOnly: true,
  })),
];

export default defineRoom<Variant>({
  id: 'shutter-wheels',
  number: 204,
  title: 'Shutter wheels',
  group: 'Belts and chains',
  abilities: ['out-of-the-box'],
  goal: 'Light the target beyond the wheels.',
  notes: 'The crank turns the countershaft, and the countershaft turns each slotted wheel one to one: one by a roller chain on two sprockets, two by flat leather belts on pulleys of the same size. A belt grips only so hard: past that it slips, running round while its wheel stands, and the travel slipped is lost. A chain never slips. The steel pin goes through a wheel\'s slot into the hole behind it while the slot stands at the top, and drops into the vee at the slot\'s foot, or through the notch in the crank\'s hand wheel into its pedestal; the drift fits only the pedestal and the rack. The brake\'s weight presses its shoe up into the drum of the wheel above it.',
  palette: 'workshop',
  size: [5, 3, 5],
  // The brake's weighted lever chatters on its drum and lifts off unless the engine works harder (see the header).
  physics: { pgsIterations: 12 },
  spawn: { at: [0.4, 1.1], look: [0, AXLE_Y - 0.05, MIDDLE_WHEEL_Z] },
  variants: VARIANTS,
  // For each belt wheel: crank its slot to the top, pin it, crank until the chain wheel's slot is up, pull the pin.
  solution: (variant) => {
    const steps: SolutionStep[] = [{ take: 'pin' }];
    let crankStop = 0;
    for (const beltWheel of [0, 1, 2].filter((wheel) => wheel !== variant.chain)) {
      steps.push({ click: 'crank', times: variant.tops[beltWheel] - crankStop }, { put: 'pin', at: pinPut({ wheel: beltWheel }) });
      steps.push({ click: 'crank', times: variant.tops[variant.chain] - variant.tops[beltWheel] }, { take: 'pin' });
      crankStop = variant.tops[variant.chain];
    }
    return steps;
  },
  build(r, variant) {
    // --- The frame: a post behind each wheel carrying its axle and, behind its top, the backing plate with the pin's
    // hole; the crank's pedestal and the countershaft's bearings. One fixed body, so the wheels and the crank, jointed
    // to it, turn through it freely.
    const frameParts: PartDef[] = [];
    WHEEL_X.forEach((wheelX, wheel) => {
      const plateFace = WHEEL_Z[wheel] - WHEEL_THICKNESS / 2 - PLATE_GAP;
      const plateMiddle = plateFace - PLATE_DEPTH / 2;
      // The plate: left of the slot's line and up to its right edge only, so the beam, crossing slantwise behind the
      // wheel to the right, passes it.
      frameParts.push(part.box([0.13, 0.12, PLATE_DEPTH], { at: [wheelX - 0.04, BEAM_Y, plateMiddle] }));
      frameParts.push(part.cylinder(PIN_RADIUS + 0.004, 0.004, {
        at: [wheelX, holeBottom({ wheel })[1], plateFace + 0.001], rot: [90, 0, 0], color: DARK, visualOnly: true, unlined: true,
      }));
      // The post, under the plate's left end, and the axle's bearing on it.
      frameParts.push(part.box([0.05, BEAM_Y - 0.06, PLATE_DEPTH], { at: [wheelX - 0.08, (BEAM_Y - 0.06) / 2, plateMiddle] }));
      frameParts.push(part.box([0.12, 0.05, PLATE_DEPTH], { at: [wheelX - 0.04, AXLE_Y, plateMiddle], visualOnly: true }));
      frameParts.push(part.box([0.16, 0.02, 0.16], { at: [wheelX - 0.08, 0.01, plateMiddle] }));
    });
    // The crank's pedestal, behind the hand wheel, with the lock's hole above the shaft; a bearing between the drives
    // and one at the back.
    const pedestalZ = HAND_WHEEL_Z - HAND_WHEEL_THICKNESS / 2 - PEDESTAL_GAP - 0.02;
    frameParts.push(part.box([0.1, SHAFT_Y + 0.16, 0.04], { at: [SHAFT_X, (SHAFT_Y + 0.16) / 2, pedestalZ] }));
    frameParts.push(part.cylinder(PIN_RADIUS + 0.004, 0.004, {
      at: [SHAFT_X, SHAFT_Y + LOCK_RADIUS, pedestalZ + 0.021], rot: [90, 0, 0], color: DARK, visualOnly: true, unlined: true,
    }));
    frameParts.push(part.box([0.22, 0.02, 0.2], { at: [SHAFT_X, 0.01, pedestalZ] }));
    for (const bearingZ of [(DRIVE_PLANE_Z[0] + DRIVE_PLANE_Z[1]) / 2, SHAFT_END_Z + 0.005]) {
      frameParts.push(part.box([0.06, SHAFT_Y + 0.04, 0.04], { at: [SHAFT_X, (SHAFT_Y + 0.04) / 2, bearingZ] }));
      frameParts.push(part.box([0.18, 0.02, 0.14], { at: [SHAFT_X, 0.01, bearingZ] }));
    }
    // The pin rack by the crank: a block with two holes, on a post.
    const rackTop: Vec3 = [-0.5, 1.0, -0.3];
    frameParts.push(part.box([0.16, 0.06, 0.08], { at: [rackTop[0], rackTop[1] - 0.03, rackTop[2]], color: OAK }));
    frameParts.push(part.box([0.04, rackTop[1] - 0.06, 0.04], { at: [rackTop[0], (rackTop[1] - 0.06) / 2, rackTop[2]] }));
    frameParts.push(part.box([0.16, 0.02, 0.16], { at: [rackTop[0], 0.01, rackTop[2]] }));
    const rackHole = ({ hole }: { hole: number }): Vec3 =>
      [rackTop[0] + (hole ? 0.04 : -0.04), rackTop[1] - PIN_INTO_HOLE, rackTop[2]];
    // The brake's stand, in front of its lever beside the chain wheel, on the side away from the countershaft.
    const brakeSide = variant.chain === 0 ? -1 : 1;
    const brakePivot: Vec3 = [WHEEL_X[variant.chain] + brakeSide * SHOE_ARM, BRAKE_PIVOT_Y, WHEEL_Z[variant.chain] + DRUM_Z];
    frameParts.push(part.box([0.04, brakePivot[1] + 0.02, 0.025], { at: [brakePivot[0], (brakePivot[1] + 0.02) / 2, brakePivot[2] + 0.022] }));
    frameParts.push(part.box([0.14, 0.02, 0.14], { at: [brakePivot[0], 0.01, brakePivot[2] + 0.022] }));
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, color: FRAME, parts: frameParts });

    // --- The wheels: a web, the slotted band, a hub, a brake drum, and a sprocket or a pulley in front.
    const wheelHinges: JointRef[] = WHEEL_X.map((wheelX, wheel) => {
      const onChain = wheel === variant.chain;
      const wheelBody = r.body({
        name: WHEEL_NAMES[wheel], at: [wheelX, AXLE_Y, WHEEL_Z[wheel]], rot: [0, 0, -CLICK_DEGREES * variant.tops[wheel]],
        mass: WHEEL_MASS, role: 'worked', friction: WHEEL_FRICTION,
        parts: [
          // The web, drawn without its ink line: on a disc this thin the line stands out past both faces and would show
          // as a ring across the band, which with the vee in the slot gives the wheel its edges.
          part.cylinder(WEB_RADIUS, WHEEL_THICKNESS, { rot: [90, 0, 0], color: WEB, unlined: true }),
          ...slottedRing({ inner: WEB_RADIUS, outer: RIM_RADIUS, thickness: WHEEL_THICKNESS, gap: SLOT_WIDTH, color: BAND, bury: 0.015 }),
          // The vee in the slot's floor: a block each side, from the slot's side down to the middle, sunk in the web.
          ...[-1, 1].map((side) => part.hull(([[side * SLOT_WIDTH / 2, V_TOP], [0, V_APEX], [side * SLOT_WIDTH / 2, V_APEX - 0.005]] as const)
            .flatMap(([cornerX, cornerY]) => [[cornerX, cornerY, -WHEEL_THICKNESS / 2], [cornerX, cornerY, WHEEL_THICKNESS / 2]] as Vec3[]), { color: WEB })),
          part.cylinder(0.025, 0.08, { at: [0, 0, 0.02], rot: [90, 0, 0], color: IRON }),
          part.cylinder(DRUM_RADIUS, DRUM_LENGTH, { at: [0, 0, DRUM_Z], rot: [90, 0, 0], color: IRON }),
          part.cylinder(0.012, PLATE_GAP + 0.01, { at: [0, 0, -(PLATE_GAP + 0.01) / 2], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          onChain ? part.sprocket(PULLEY_RADIUS, 0.012, { at: [0, 0, DRIVE_Z], rot: [90, 0, 0], color: IRON, visualOnly: true })
            : part.pulley(PULLEY_RADIUS, 0.036, { at: [0, 0, DRIVE_Z], rot: [90, 0, 0], color: STEEL, visualOnly: true }),
        ],
      });
      return r.hinge(frame, wheelBody, { at: [wheelX, AXLE_Y, WHEEL_Z[wheel]], axis: [0, 0, 1], stiffness: 3000, damping: 60, maxForce: 1.5 });
    });

    // --- The brake under the chain wheel. Off, its click holds the weight up and the shoe clear of the drum; on, the
    // weight presses the shoe up into the drum, and a click back lifts it off.
    const brakeLever = r.body({
      name: 'brake', at: brakePivot, mass: BRAKE_MASS, role: 'worked', color: BRAKE_RED, friction: 0,
      parts: [
        part.box([0.07, SHOE_HEIGHT, 0.016], { at: [-brakeSide * SHOE_ARM, 0.003 + SHOE_HEIGHT / 2, 0], color: DARK }),
        part.box([0.075, 0.075, 0.05], { at: [brakeSide * WEIGHT_ARM, 0, 0], color: IRON }),
        part.box([SHOE_ARM + WEIGHT_ARM + 0.05, 0.02, 0.016], { at: [brakeSide * (WEIGHT_ARM - SHOE_ARM) / 2, -0.007, 0], visualOnly: true }),
        part.cylinder(0.016, 0.03, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(frame, brakeLever, {
      at: brakePivot, axis: [0, 0, 1], stops: [0, -brakeSide * BRAKE_ON], start: 0, stiffness: 3000, damping: 300, maxForce: BRAKE_STRENGTH,
      handle: { name: 'brake', at: [brakeSide * WEIGHT_ARM, 0, 0.026], normal: [0, 0, 1] },
    });

    // --- The crank: a hand wheel with a lock notch in its ring, its shaft running back through the pedestal to the
    // coupling, and the countershaft beyond it, which carries a sprocket or a pulley in each wheel's drive plane.
    const crankParts: PartDef[] = [
      ...slottedRing({ inner: HAND_WHEEL_INNER, outer: HAND_WHEEL_OUTER, thickness: HAND_WHEEL_THICKNESS, gap: LOCK_NOTCH, color: CRANK_BLUE, bury: 0.01 }),
    ];
    for (const spokeAngle of [60, 180, 300]) {
      crankParts.push(part.box([0.016, HAND_WHEEL_INNER - 0.02, 0.012], {
        at: polar({ angle: spokeAngle, radius: (HAND_WHEEL_INNER + 0.02) / 2 + 0.005 }), rot: [0, 0, spokeAngle], visualOnly: true,
      }));
    }
    crankParts.push(part.cylinder(0.035, 0.05, { rot: [90, 0, 0], color: IRON }));
    // Its shaft, back through the pedestal to the coupling's front hub.
    const stubLength = HAND_WHEEL_Z - COUPLING_Z - 0.0025;
    crankParts.push(part.cylinder(0.02, stubLength, { at: [0, 0, -stubLength / 2], rot: [90, 0, 0], color: IRON }));
    crankParts.push(...couplingHub({ at: COUPLING_Z - HAND_WHEEL_Z, side: 1 }));
    // The knob on the rim, at the side away from the notch.
    crankParts.push(part.cylinder(0.015, 0.08, { at: [0, -0.105, 0.05], rot: [90, 0, 0], color: OAK, visualOnly: true }));
    const crank = r.body({ name: 'crank', at: [SHAFT_X, SHAFT_Y, HAND_WHEEL_Z], mass: 3, role: 'worked', color: CRANK_BLUE, parts: crankParts });
    const crankHinge = r.hinge(frame, crank, {
      at: [SHAFT_X, SHAFT_Y, HAND_WHEEL_Z], axis: [0, 0, 1], wrap: true, start: 0,
      stops: Array.from({ length: CLICKS_PER_TURN }, (_, stop) => stop * CLICK_DEGREES * DEGREE),
      maxForce: 4, handle: { name: 'crank', at: [0, 0, 0.026], normal: [0, 0, 1] },
    });
    // The countershaft, from the coupling's back hub and its rubber disc to its end behind the last drive, turned by the
    // hand wheel through the coupling, one to one.
    const countershaftLength = COUPLING_Z - 0.0025 - SHAFT_END_Z;
    const countershaftParts: PartDef[] = [
      part.cylinder(0.02, countershaftLength, { at: [0, 0, -0.0025 - countershaftLength / 2], rot: [90, 0, 0], color: IRON }),
      part.cylinder(RUBBER_RADIUS, RUBBER_THICKNESS, { rot: [90, 0, 0], color: RUBBER, visualOnly: true }),
      ...couplingHub({ at: 0, side: -1 }),
    ];
    DRIVE_PLANE_Z.forEach((drivePlaneZ, wheel) => {
      const at: Vec3 = [0, 0, drivePlaneZ - COUPLING_Z];
      countershaftParts.push(wheel === variant.chain
        ? part.sprocket(PULLEY_RADIUS, 0.012, { at, rot: [90, 0, 0], color: IRON, visualOnly: true })
        : part.pulley(PULLEY_RADIUS, 0.036, { at, rot: [90, 0, 0], color: STEEL, visualOnly: true }));
    });
    const countershaft = r.body({ name: 'countershaft', at: [SHAFT_X, SHAFT_Y, COUPLING_Z], mass: SHAFT_MASS, color: IRON, parts: countershaftParts });
    const countershaftHinge = r.hinge(frame, countershaft, {
      at: [SHAFT_X, SHAFT_Y, COUPLING_Z], axis: [0, 0, 1], stiffness: SHAFT_STIFFNESS, damping: SHAFT_DAMPING, maxForce: SHAFT_STRENGTH,
    });
    r.couple(crankHinge, countershaftHinge, 1);

    // --- The drives: one chain, two belts, each from the countershaft up to its wheel.
    WHEEL_X.forEach((wheelX, wheel) => {
      const pulleys = [
        { joint: countershaftHinge, radius: PULLEY_RADIUS, at: [SHAFT_X, SHAFT_Y, DRIVE_PLANE_Z[wheel]] as Vec3 },
        { joint: wheelHinges[wheel], radius: PULLEY_RADIUS, at: [wheelX, AXLE_Y, DRIVE_PLANE_Z[wheel]] as Vec3 },
      ];
      if (wheel === variant.chain) r.belt({ name: 'chain', kind: 'chain', pulleys });
      else r.belt({ name: `belt ${wheel}`, pulleys, grip: BELT_GRIP, width: 0.03, color: LEATHER });
    });

    // --- The pin, in the crank's lock; the drift on the rack. Both go only into seats, strict (`seatsOnly: 'strict'`),
    // not even set down on the floor, where other seat-only pieces may go: round, laid loose on the floor the pin would
    // roll to and fro and never come to rest (tests/floor-rest.test.ts). Each is
    // held by the end of its tail, its body running from there along +z to its head.
    const pin = r.body({
      name: 'pin', at: LOCK_AT, mass: PIN_MASS, friction: PIN_FRICTION, carry: true, seatsOnly: 'strict', color: STEEL,
      parts: [
        part.cylinder(PIN_RADIUS, PIN_LENGTH, { at: [0, 0, PIN_LENGTH / 2], rot: [90, 0, 0] }),
        // A ring at its head, standing up off its end.
        part.cylinder(0.024, 0.007, { at: [0, 0, PIN_LENGTH + 0.02], rot: [0, 0, 90], visualOnly: true }),
        part.cylinder(0.012, 0.008, { at: [0, 0, PIN_LENGTH + 0.02], rot: [0, 0, 90], color: DARK, visualOnly: true, unlined: true }),
      ],
    });
    const drift = r.body({
      name: 'drift', at: rackHole({ hole: 1 }), rot: [-90, 0, 0], mass: 0.45, carry: true, seatsOnly: 'strict', color: BRASS,
      parts: [
        part.cylinder(DRIFT_RADIUS, DRIFT_LENGTH, { at: [0, 0, DRIFT_LENGTH / 2], rot: [90, 0, 0] }),
        part.cylinder(DRIFT_RADIUS + 0.006, 0.02, { at: [0, 0, DRIFT_LENGTH - 0.01], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.seat({ name: 'crank lock', body: frame, at: LOCK_AT, accepts: [pin, drift], attach: 'weld', radius: 0.08, holding: pin });
    // Each wheel's hole takes the pin level, a little above where it lies in the vee, and lets it tip about the bottom
    // of the hole: it drops into the vee by its weight, and the vee squares the wheel up to its stop.
    WHEEL_X.forEach((_, wheel) => r.seat({
      name: `hole ${wheel}`, body: frame, at: holeBottom({ wheel }), accepts: [pin], attach: 'hinge', axis: [1, 0, 0], radius: 0.08,
    }));
    [0, 1].forEach((hole) => r.seat({
      name: `rack ${hole}`, body: frame, at: rackHole({ hole }), rot: [-90, 0, 0], accepts: [pin, drift], attach: 'weld', radius: 0.06,
      ...(hole === 1 ? { holding: drift } : {}),
    }));

    // --- The lamp and the target, on the beam's line, and the target's hood, open to the line: drawn only, so it
    // stops nothing.
    const lampAt: Vec3 = [WHEEL_X[0] - 0.9 * BEAM_DIRECTION[0], BEAM_Y, WHEEL_Z[0] - 0.9 * BEAM_DIRECTION[2]];
    const targetAt: Vec3 = [WHEEL_X[2] + 0.9 * BEAM_DIRECTION[0], BEAM_Y, WHEEL_Z[2] + 0.9 * BEAM_DIRECTION[2]];
    r.emitter({ name: 'lamp', at: lampAt, dir: BEAM_DIRECTION });
    const target = r.receiver({ name: 'target', at: targetAt, facing: [-BEAM_DIRECTION[0], 0, -BEAM_DIRECTION[2]], radius: 0.08 });
    r.body({
      name: 'hood', at: targetAt, rot: [0, 180 + BEAM_SLANT, 0], fixed: true, color: FRAME,
      parts: [
        part.box([0.02, 0.26, 0.26], { at: [-0.05, 0, 0], visualOnly: true }),
        ...[-1, 1].map((sign) => part.box([0.2, 0.02, 0.26], { at: [0.04, sign * 0.13, 0], visualOnly: true })),
        ...[-1, 1].map((sign) => part.box([0.2, 0.26, 0.02], { at: [0.04, 0, sign * 0.13], visualOnly: true })),
      ],
    });
    r.goal(target.lit);
  },
});
