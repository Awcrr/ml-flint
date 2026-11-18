//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Net chute: a flat net of wooden plates on a low tilted frame, to be folded into a walled chute that takes a ball from a
// hopper round two corners into a cup.
//
// The frame falls 6 degrees along the first leg of the run and 5 across it, down toward the cup, which stands on a post
// below the far end. On it lies the run's floor: pale boards 2.5 cm thick, fixed, in a staircase of three legs, the
// first 56 cm along the fall, a corner square 14 cm across, the second leg 42 cm across the fall, a second corner, the
// third leg 42 cm along the fall again. At the head of the first leg a hopper holds a steel ball, 10 cm across, behind a
// gate that lifts. Round the floor lie nine thinner plates, each hinged to an edge of a board or of another plate, with
// knuckles drawn along the hinge and a handle on its free edge (a rail, or a T on a short edge). A left click folds a
// plate up a quarter turn, toward the face that is on top as the net lies; a right click folds it down; it stands up,
// flat or down. The ramp at the end of the run folds down only 50 degrees; v0's apron, resting on a ledge, folds only
// up. A plate hinged to a plate turns with it. Flat, the net is a board, and the ball let out of the hopper runs off
// its downhill edge at once. Behind the net a pane of glass stands open on two posts: lifting the gate tips a brass-
// knobbed catch on the hopper's wall, and the glass comes down over the whole net and stays there until the reset.
// From the moment the catch tips, before the ball has moved, every plate holds its stop: the ball runs on the net as it
// was set.
//
// The crux: mental folding. The answer is a set of fold directions, read off the flat net by seeing the chute it folds
// into. The ball runs against the downhill side of each leg (the frame's tilt across it presses it there), so the
// strip along each leg's downhill edge folds up into a wall; at each corner something must stand across the end of the
// leg so that the ball turns down the next; the ramp at the end of the run folds down into the cup; and some plates
// must not fold up, because folded up they shut the chute. Which plate makes a corner's end wall, and how, is what the
// three nets change, so each is read afresh.
//
// The trap: folding every hinge up. It puts the ramp (in v0 the apron) across the end of the run and lays the lid over
// a leg: in v0 the ball waits under its lid on the first leg, in v1 under its lid on the second. In v2 the end tab,
// folded up, swings out of the first corner's end and the ball runs on off the frame there. Folding everything up but
// the ramp and the lid still fails in every net: v0 stops at its first corner and v1 at its second (the corner plates'
// flaps shut the turns), and v2 runs off at its first corner as before.
//
// The distractors, and why each fails:
// - The lid: a plate hinged along the top edge of a wall (the first wall in v0, the second in v1, the third in v2), as
//   wide as the channel. Folded up with its wall standing, it lies across the leg 7.5 cm up, under the ball's top, and
//   the ball stops against it. Flat it stands on as a taller wall; down it sticks out sideways. Either is fine.
// - Two hinges that fold into a channel the wrong way round a corner. The corner plate (v0's first corner, v1's
//   second) is floor-sized and lies in line with the leg it ends, like the floor running straight on; its flap along its
//   downhill edge folded up makes it a channel straight on past the corner, which runs off the end of the frame. The
//   plate itself must fold up into the corner's end wall, and then its flap, folded up too, swings across the turn 8.5
//   cm up and shuts it. A corner's back flap (v1's first corner, v2's second) carries a tab on its end: folded up with
//   the flap standing, the tab swings round across the end of the leg; folded down it swings out the other way, a
//   corner turned the wrong way, and the ball runs off. v2's end tab, on the end of the second wall, rides up with the
//   wall into the first corner's end wall left flat; folded up or down it swings out of the end, and the ball runs on
//   off the frame there.
// - v0's apron: a plate on the board at the end of the third leg, in line with it, the ramp hinged to its far edge. A
//   plate on the board there is what the ramp is in the other nets, and folded up it stands across the end of the run
//   as the ramp does; it must stay flat, a shelf the ball drops onto and runs along to the ramp.
// - The back wall (v2, along the first leg's uphill edge): a channel's other wall, which the ball never touches. Any
//   fold of it works.
//
// Variants: three nets on the same floor, frame, hopper and glass cover, each of nine plates, the same goal: what makes
// each corner's end wall, where the lid is, and in v0 the run-out. A player tells them apart by the plates' shapes in
// plain sight.
//   v0  first corner: the corner plate, in line with the first leg, folded up (its flap flat or down); second corner:
//       an end flap on the corner's far edge, folded up. The lid on the first wall. The ramp on an apron at the end of
//       the third leg, left flat, so the cup stands 14 cm further out than in the other nets.
//   v1  first corner: the corner's back flap and its tab, both folded up; second corner: the corner plate, in line
//       with the second leg, folded up (its flap flat or down). The lid on the second wall.
//   v2  first corner: the end tab on the second wall's end, left flat as the wall folds up; second corner: the back
//       flap and its tab, both folded up. The lid on the third wall; a back wall on the first leg.
// Every net folds its three walls up and its ramp down; in v0 a plate on the board, the apron, stays flat, and in v1 and
// v2 a plate on a plate, a corner tab, folds up, so neither "every plate on the board up" nor "every plate on a plate
// flat or down" holds in all three. The solutions are six folds and the gate (seven in v1). Each net's corner plates
// are its own, by name and by place, so no net's answer folds another's corners.
//
// Choices:
// - The run's floor is fixed. A floor plate hinged mid-run could only break the run when folded, and would carry every
//   plate beyond it; the plates that are hinged and look like floor are the ones with a job: the ramp, which folds
//   down, the corner plates, which fold up, and v0's apron, which stays flat.
// - Two corners rather than one, so each net differs at two places and its answer needs six or seven folds.
// - Which hinges fold, up or down, is a matter of which plates fold up and which must stay flat or go down
//   (lids, corner plates' flaps, v2's end tab and v0's apron, which must stay flat).
// - The ball's run is played on the net as it was set: an interlock, the catch and the glass cover, holds every plate
//   from the moment the gate lets the ball go until the reset (see "The interlock" below). So
//   a trap watched from "all up", the ball waiting under the lid, is undone only by the reset, and so is the ramp left
//   up with the ball against it.
// - The ball slides: friction 0 on it and on every plate and board, damped 0.3. A ball with friction 0.5 would roll the
//   run at two thirds the speed, climb 1.6 mm up the first corner's end wall and not reach the cup 10 s after the
//   gate.
// - The frame tilts both ways so that a leg's walls matter one side at a time and each corner turns downhill; the tilt
//   is the same in every net and shows in the legs and in the hopper standing highest, and one run shows it.
//
// How it is built. Each net is a list of Plate records in the flat net's own terms (along the
// first leg and across it, both downhill; onBoard puts a point on the tilted frame): a hinge from `hingeFrom` to
// `hingeTo` along an edge of the board or of the `parent` plate, the way it lies from that edge (`outward`), and its
// `reach`. Every plate is built flat, hinged about its edge with its stops at -90 (the ramp -50; v0's apron none),
// 0 and +90 degrees, up being toward its top face; the solution and the counts below come from each plate's `want`.
// The floor boards are 2.5 cm thick and the plates 1.2 cm, hinged at the boards' lower edge: a plate folded up stands
// 7.5 cm above the floor and covers the board's edge, and a plate lying flat is a shelf 2.5 cm below the floor. That is
// what keeps a flat wall from being a floor: in a staircase each leg's downhill wall lies flat in the inside of the next
// turn, and built flush with the boards, a flat second wall would carry the ball diagonally onto the third leg
// (settings of v1 would solve it with the second wall and the whole second corner needless), and a lid standing on a
// flat first wall would make a wider first leg that ran straight onto the second, past the first corner. As built,
// the ball drops onto a shelf and never climbs back onto a board. Each floor board the ball runs onto lies half a
// millimetre below the one it leaves and runs on under it, and each wall it runs onto stands 3 mm further out than
// the one it leaves, so the ball only ever steps down or out.
//
// The interlock. The catch is a passive hinge with two stops (for its stop index) that follows the gate by a coupling
// clutched on its own first stop, so the coupling is in from the start and never takes up an offset. It is driven half
// way as the gate passes 2.5 cm (GATE_TRIP) and gets there a step or two later, 0.04 s after the gate's click, the gate
// 4 cm up and the ball not yet moved; that drops the coupling, and it falls the rest of the way onto its stop by its
// weight, a ratchet keeping it there. The glass cover is a
// passive hinge that follows the catch. Each plate has a second, passive hinge to what it hangs on, on the same line,
// with sprung notches at the plate's stops: until the catch trips it follows the plate with a motor of 0.001 N·m, and
// once the catch is over its notches draw the plate into the stop nearest where it stands and hold it there (8 N·m),
// while the plate's own hinge follows it. Three things about the engine shaped this. A coupling that comes in takes up
// its follower wherever it is (Sim.updateFollows), so a plain hold on a plate would freeze one still swinging between
// stops, and a wall caught 24 degrees short of up would let the ball cut v2's second corner; the plate's own hinge can
// follow the second hinge because the two measure the same turn between the same two bodies, so the offset it takes up
// is nil. Two motors pulling one hinge against each other settle where the solver balances them, not by their strengths
// (a notch of 30 N·m against a plate's 3 leaves it at 68 degrees), hence the plate's own hinge follows rather than
// fights. And a clicked plate on a plate swung over by its parent more than 0.4 of its stops' spacing gives up at once
// to the nearest stop if it has stood still half a second (Sim.step's give-up counts from its last progress): the ramp
// on the apron, 0.35 kg, would be thrown flat by the apron folding up, so it has a 3 N·m motor; lids are left at 1.5
// (below).
//
// The engine and joined bodies: two bodies joined by a hinge (or a slide or weld) never collide with each other
// (Sim.addJoint turns their contacts off); each still collides with everything else. So a plate hinged to the board
// passes through the frame under it (the rails stand 2 cm or more in from every edge a plate hangs from), and a plate
// hinged to a plate collides with the board: a tab clicked down into the end face of the board it is not hinged to
// stays at 0 degrees. Hence the end tab starts 2.8 cm up its wall from the wall's hinge, so that it swings
// across the turn clear of the floor (starting from the hinge, it could not fold up with its wall standing, so its
// up stop would be as good as flat and the tab a free choice), and each back flap reaches 3 mm past the floor's end, so
// that its tab swings beside the board's end face, not into it. Neighbouring plates stand 4 mm in from their hinge's
// ends, so that they never touch. The frame's legs stand clear of every plate folded down under the board (the second
// at 60 cm along the first leg, the last 29 cm before the end of the third).
//
// Seams: the ball rides every floor seam and wall seam of the folded chute without leaving the boards. Through each
// net's answer it never rises above its resting height on the board under it, meets the first corner's end wall 4 cm
// in from the turn at 1.07 m/s and the second's 3.7 cm in at 0.85 m/s, drops the 2.5 cm onto the folded-down ramp (in
// v0 onto the apron, then onto the ramp, flush with it) and slides into the cup 3.6 s after the gate (v1, v2) or 3.8 s
// (v0). A ball on a shelf never climbs back onto a board.
//
// Motors: a light plate hinged at an edge sags under its clicked motor by the ratio of damping to stiffness (a 0.3 kg
// plate 7 cm deep carrying a 0.15 kg tab, at stiffness 3000: 0.4 degrees at damping 10, 4 at 150, 7.8 at 300; at
// stiffness 6000 and damping 300, 4 again). At stiffness 3000 and damping 60 the walls stand at 89.6 to 89.9 degrees,
// the flat plates lie within 1 degree, and a plate folds in about 0.1 s. A corner plate's flap starts 11 cm out along
// its plate, as far in as the flat second wall beside it allows, so that folded up with its plate it hangs 8.5 cm up
// across the turn, below the ball's top.
//
// The cup is 17 cm across inside and 14 deep, on a post 8 cm beyond the ramp's foot and 4 cm below it, on the line the
// ball leaves the foot by (CUP_ACROSS): the answer's ball reaches the rim's height 1 cm from the cup's middle in v1 and
// 3.5 cm in v0. The ramp left flat sends the ball off its end and over the cup, crossing the rim's height 28 to 31 cm
// beyond its middle; in v0 the ramp folded up drops the ball off the apron's side, 31 cm short. v0's apron folds only
// up: folded down it would let the ball fly off the end of the third leg and reach the rim's height 14 cm short of
// v0's cup, and now and then bounce in.
//
// In each net:
// - Of every setting of its nine plates (3^9 = 19,683; v0's apron has two stops, so 13,122 distinct), folded in any
//   order, these open it: v0 4 (the lid flat or down, the flap flat or down), v1 4 (the lid and the flap flat or down),
//   v2 6 (the lid flat or down, the back wall any). No other setting leaves the ball in the cup.
//   A plate stops short of its stop only with its wall (or the wall's lid) folded down, settings that fail anyway: a
//   plate on a wall folded down meets the board when folded down too, and a lid swung over by its wall gives up.
// - However a plate is clicked about the time of the gate's click, only an answer's net opens, and no plate is left
//   between stops. A click from 0.05 s after the gate on turns its plate at most 6 degrees and back.
// - No answer, nor any of its one-plate near misses, opens another net, by name or by place (plates on the same
//   hinge).
// - The gate clicked down again at once: up to 0.02 s the catch has not tripped and the ball is still in the hopper;
//   from 0.04 s every plate holds, and the ball stays in the hopper until the reset if the gate came down within 0.3 s.
//
// Shortcuts the interlock and the apron close:
// - Cutting both corners by timed folds, one plan for every net: the three walls up, the ramp down, the gate, then the
//   first wall flattened 0.8 to 1.0 s after the gate and the second 1.6 to 1.85 s after, would let the ball drift
//   across each corner square onto the next leg (v2 would need only its second wall dropped at 2.0 to 2.2 s). And in
//   v0, in a 20 ms window, only the third wall up and the ramp down, the first lid clicked up 1.15 s after the gate
//   would flip the ball over the second leg onto the third. The interlock closes both: the catch trips before the ball
//   moves, the plates hold from then until the reset, and the glass shows it. Holding each plate where it stands when
//   the catch trips would leave a plate clicked within a tenth of a second of the gate part-way, and a wall 20 to 35
//   degrees short of up makes a gutter that skips a corner (v2 would open from walls up and ramp down with its second
//   wall clicked down 0.03 s after the gate); the notched second hinges take every plate to a stop instead.
// - A regularity: were every plate on the board folded up and the ramp down in every answer, "plates on the board up,
//   ramp down, plates on plates flat or down" would be v0's answer outright. So v0 has the apron, a plate on the board
//   that must stay flat, with the ramp on it.

import { defineRoom, part } from '../core/builder.ts';
import type { BodyRef, JointRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { add, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

/** A point or a direction in the flat net: [along, across], along the first leg and across it, downhill both ways. */
type Flat = [number, number];

/**
 * A hinged plate of the net, as it lies flat. Its hinge runs from `hingeFrom` to `hingeTo` along an edge of what it is
 * hinged to (the board, or the plate named `parent`), and it lies `outward` of that edge, reaching `reach` from it. Its
 * ends stand `insets` in from the hinge's ends.
 */
interface Plate {
  name: string;
  parent?: string;
  hingeFrom: Flat;
  hingeTo: Flat;
  outward: Flat;
  reach: number;
  insets?: [number, number];
  /** How far it folds down, degrees: 90, or less for a ramp; 0 for one that folds only up, from a ledge under it. */
  foldDown?: number;
  /** Its motor's most torque, N·m: 3 for a plate on the board, 1.5 for one on a plate, unless given. */
  strength?: number;
  mass: number;
  /** Where along its free edge its handle stands, 0 to 1 (0.5), and how it looks: a rail, or a T on a short edge. */
  handleAlong?: number;
  handleLook?: 'grip' | 'slide';
  /** What solves the room: 1 up, -1 down, 0 flat, 'lid' flat or down, null any. */
  want: 1 | 0 | -1 | 'lid' | null;
}

// The net's sizes (metres). The run is CHANNEL_WIDTH wide. Its floor boards are BOARD_THICKNESS thick; the plates hinged
// to them are PLATE_THICKNESS thick, hinged at the boards' lower edge, so a plate lying flat is a shelf a board's
// thickness below the floor, and a side plate folded up stands PLATE_DEPTH - BOARD_THICKNESS above it. A plate on a
// plate is hinged at that plate's edge, at the same level.
const CHANNEL_WIDTH = 0.14, PLATE_DEPTH = 0.1, PLATE_THICKNESS = 0.012, BOARD_THICKNESS = 0.025;
const BALL_RADIUS = 0.05; // 10 cm across, taller than a wall stands, so a lid laid over a channel shuts it
const WALL_STEP = 0.003; // each wall the ball runs onto stands this much further out than the one it leaves
const END_INSET = 0.004; // a plate's ends stand this far in from its hinge's ends
const BACK_FLAP_PAST = 0.003; // a corner's back flap reaches this far past the floor's end, so its tab swings clear of it
const CORNER_PLATE_REACH = 1.5 * CHANNEL_WIDTH; // folded up, a corner plate is the corner's end wall
const CORNER_FLAP_START = 0.11; // a corner plate's flap starts this far out: folded up with it, it hangs across the turn under the ball's top
const RAMP_FOLD_DEGREES = 50; // the ramp's fold down
const APRON_REACH = CHANNEL_WIDTH; // v0's apron, between the end of the third leg and the ramp
const RAMP_ON_APRON_STRENGTH = 3; // N·m: the heavy ramp on the apron holds its stop while the apron swings it
// The interlock (see build): the gate, the catch it tips, and the glass cover the catch lets down over the net.
const GATE_LIFT = 0.13; // how far the gate lifts
const GATE_TRIP = 0.025; // the gate's lift that drives the catch half way over; it gets there a step or two later, before the ball moves
const CATCH_SWING = Math.PI / 3, CATCH_LEAN = Math.PI / 9; // how far the catch turns, and how far back from upright it starts
const CATCH_LENGTH = 0.07, CATCH_ALONG = -0.12, CATCH_BLOCK = 0.012; // its arm, and the block it turns on, on the hopper's uphill wall
const LOCK_HOLD = 8; // N·m: once the catch is over, how hard each plate is held in its stop (its own motor pushes 3 at most)
// The cover's hinge stands this high over the net, behind its uphill edge; it reaches this far along and across.
const COVER_HEIGHT = 0.5, COVER_HINGE_ACROSS = -0.16, COVER_ALONG_FROM = -0.3, COVER_ALONG_TO = 1.62, COVER_WIDTH = 1.15;
const TILT_ALONG_DEGREES = 6, TILT_ACROSS_DEGREES = 5; // the frame falls this much along the first leg, and across it

// The run, in the flat net: the first leg along to the first corner, the second leg across, the third along again.
const FIRST_LEG_END = 4 * CHANNEL_WIDTH, FIRST_CORNER_END = 5 * CHANNEL_WIDTH, THIRD_LEG_END = 8 * CHANNEL_WIDTH; // along
const SECOND_LEG_START = CHANNEL_WIDTH, SECOND_LEG_END = 4 * CHANNEL_WIDTH, SECOND_CORNER_END = 5 * CHANNEL_WIDTH; // across
const CUP_ACROSS = SECOND_CORNER_END - 0.01; // the line the ball leaves the ramp's foot on, drifting downhill across it
const HOPPER_LENGTH = 1.45 * CHANNEL_WIDTH; // behind the first leg's head
const LID_REACH = CHANNEL_WIDTH - 0.012; // across the channel, short of its far side
const FIRST_WALL_TOP = SECOND_LEG_START + WALL_STEP + PLATE_DEPTH; // the first wall's free edge, across
const SECOND_WALL_TOP = FIRST_CORNER_END + WALL_STEP + PLATE_DEPTH; // the second wall's free edge, along
const THIRD_WALL_TOP = SECOND_CORNER_END + WALL_STEP + PLATE_DEPTH; // the third wall's free edge, across

// The plates every net has: a wall along each leg's downhill edge, and the ramp at the end of the run. A wall that
// carries a lid has its handle clear of the lid.
const firstWall: Plate = {
  name: 'first wall', hingeFrom: [0, SECOND_LEG_START + WALL_STEP], hingeTo: [FIRST_LEG_END, SECOND_LEG_START + WALL_STEP], outward: [0, 1],
  reach: PLATE_DEPTH, mass: 0.3, handleAlong: 0.21, want: 1,
};
const secondWall: Plate = {
  name: 'second wall', hingeFrom: [FIRST_CORNER_END + WALL_STEP, SECOND_LEG_START], hingeTo: [FIRST_CORNER_END + WALL_STEP, SECOND_LEG_END], outward: [1, 0],
  reach: PLATE_DEPTH, mass: 0.25, want: 1,
};
const thirdWall: Plate = {
  name: 'third wall', hingeFrom: [FIRST_CORNER_END, SECOND_CORNER_END + WALL_STEP], hingeTo: [THIRD_LEG_END, SECOND_CORNER_END + WALL_STEP], outward: [0, 1],
  reach: PLATE_DEPTH, mass: 0.25, want: 1,
};
const ramp: Plate = {
  name: 'ramp', hingeFrom: [THIRD_LEG_END, SECOND_LEG_END], hingeTo: [THIRD_LEG_END, SECOND_CORNER_END + WALL_STEP], outward: [1, 0],
  reach: 2 * CHANNEL_WIDTH, foldDown: RAMP_FOLD_DEGREES, mass: 0.35, want: -1,
};
const firstBackWall: Plate = { name: 'first back wall', hingeFrom: [0, 0], hingeTo: [FIRST_LEG_END, 0], outward: [0, -1], reach: PLATE_DEPTH, mass: 0.3, want: null };
// v0's run-out: an apron hinged to the end of the third leg, in line with it, with the ramp on its far edge. Left flat it
// carries the run on, a shelf below the floor as any flat plate is; folded up it stands across the end of the run, as
// the ramp does in the other nets. It folds only up, from a ledge under it: folded down it would let the ball fly
// straight off the third leg toward v0's cup, which stands 14 cm further out than the others, and now and then the
// ball would bounce in. The ramp on it leaves its uphill end clear for the apron's grip.
const apron: Plate = {
  name: 'apron', hingeFrom: [THIRD_LEG_END, SECOND_LEG_END], hingeTo: [THIRD_LEG_END, SECOND_CORNER_END + WALL_STEP], outward: [1, 0],
  reach: APRON_REACH, foldDown: 0, mass: 0.3, handleAlong: 0.12, want: 0,
};
const rampOnApron: Plate = {
  ...ramp, parent: 'apron', hingeFrom: [THIRD_LEG_END + APRON_REACH, SECOND_LEG_END + 0.04],
  hingeTo: [THIRD_LEG_END + APRON_REACH, SECOND_CORNER_END + WALL_STEP - END_INSET], insets: [0, 0], strength: RAMP_ON_APRON_STRENGTH,
};

const VARIANTS: Plate[][] = [
  // v0: the first corner's end wall is a floor-sized plate in line with the first leg, folded up; the second's a flap.
  // The lid is on the first wall; the ramp hangs on an apron, left flat.
  [
    firstWall,
    {
      name: 'first lid', parent: 'first wall', hingeFrom: [0.27, FIRST_WALL_TOP], hingeTo: [FIRST_LEG_END - 0.02, FIRST_WALL_TOP], outward: [0, 1],
      reach: LID_REACH, mass: 0.25, want: 'lid',
    },
    apron,
    { name: 'first corner plate', hingeFrom: [FIRST_CORNER_END, 0], hingeTo: [FIRST_CORNER_END, SECOND_LEG_START], outward: [1, 0], reach: CORNER_PLATE_REACH, mass: 0.35, want: 1 },
    {
      name: 'first corner plate flap', parent: 'first corner plate',
      hingeFrom: [FIRST_CORNER_END + CORNER_FLAP_START, SECOND_LEG_START - END_INSET], hingeTo: [FIRST_CORNER_END + CORNER_PLATE_REACH, SECOND_LEG_START - END_INSET],
      outward: [0, 1], reach: PLATE_DEPTH, insets: [0, END_INSET], mass: 0.12, handleLook: 'slide', want: 'lid',
    },
    { ...secondWall, handleAlong: 0.6 },
    { name: 'second end flap', hingeFrom: [FIRST_LEG_END, SECOND_CORNER_END], hingeTo: [FIRST_CORNER_END, SECOND_CORNER_END], outward: [0, 1], reach: PLATE_DEPTH, mass: 0.15, handleLook: 'slide', want: 1 },
    thirdWall,
    rampOnApron,
  ],
  // v1: the first corner's end wall is a tab on the corner's back flap; the second's a floor-sized plate. The lid is
  // on the second wall.
  [
    firstWall,
    {
      name: 'first corner back flap', hingeFrom: [FIRST_LEG_END, 0], hingeTo: [FIRST_CORNER_END + BACK_FLAP_PAST + END_INSET, 0], outward: [0, -1],
      reach: PLATE_DEPTH, mass: 0.15, handleLook: 'slide', want: 1,
    },
    {
      name: 'first corner tab', parent: 'first corner back flap',
      hingeFrom: [FIRST_CORNER_END + BACK_FLAP_PAST, -PLATE_DEPTH], hingeTo: [FIRST_CORNER_END + BACK_FLAP_PAST, 0], outward: [1, 0],
      reach: CHANNEL_WIDTH - 0.006, insets: [0, 0.003], mass: 0.12, handleLook: 'slide', want: 1,
    },
    { ...secondWall, handleAlong: 0.2, handleLook: 'slide' },
    {
      name: 'second lid', parent: 'second wall', hingeFrom: [SECOND_WALL_TOP, SECOND_LEG_START + 0.19], hingeTo: [SECOND_WALL_TOP, SECOND_LEG_END - 0.01], outward: [1, 0],
      reach: LID_REACH, mass: 0.2, want: 'lid',
    },
    { name: 'second corner plate', hingeFrom: [FIRST_LEG_END, SECOND_CORNER_END], hingeTo: [FIRST_CORNER_END, SECOND_CORNER_END], outward: [0, 1], reach: CORNER_PLATE_REACH, mass: 0.35, want: 1 },
    {
      name: 'second corner plate flap', parent: 'second corner plate',
      hingeFrom: [FIRST_CORNER_END - END_INSET, SECOND_CORNER_END + CORNER_FLAP_START], hingeTo: [FIRST_CORNER_END - END_INSET, SECOND_CORNER_END + CORNER_PLATE_REACH],
      outward: [1, 0], reach: PLATE_DEPTH, insets: [0, END_INSET], mass: 0.12, handleLook: 'slide', want: 'lid',
    },
    { ...thirdWall, handleAlong: 0.6 },
    ramp,
  ],
  // v2: the first corner's end wall is a tab on the end of the second wall, left flat; the second's a tab on the
  // corner's back flap. The lid is on the third wall.
  [
    firstWall,
    firstBackWall,
    secondWall,
    {
      name: 'first corner end tab', parent: 'second wall',
      hingeFrom: [FIRST_CORNER_END + WALL_STEP, SECOND_LEG_START + END_INSET], hingeTo: [SECOND_WALL_TOP, SECOND_LEG_START + END_INSET], outward: [0, -1],
      reach: SECOND_LEG_START + END_INSET - 0.004, insets: [BOARD_THICKNESS + 0.003, 0], mass: 0.1, handleLook: 'slide', want: 0,
    },
    {
      name: 'second corner back flap', hingeFrom: [FIRST_LEG_END, SECOND_LEG_END], hingeTo: [FIRST_LEG_END, SECOND_CORNER_END + BACK_FLAP_PAST + END_INSET], outward: [-1, 0],
      reach: PLATE_DEPTH, mass: 0.15, handleLook: 'slide', want: 1,
    },
    {
      name: 'second corner tab', parent: 'second corner back flap',
      hingeFrom: [FIRST_LEG_END - PLATE_DEPTH, SECOND_CORNER_END + BACK_FLAP_PAST], hingeTo: [FIRST_LEG_END, SECOND_CORNER_END + BACK_FLAP_PAST], outward: [0, 1],
      reach: CHANNEL_WIDTH - 0.006, insets: [0, 0.003], mass: 0.12, handleLook: 'slide', want: 1,
    },
    { ...thirdWall, handleAlong: 0.15, handleLook: 'slide' },
    {
      name: 'third lid', parent: 'third wall', hingeFrom: [FIRST_CORNER_END + 0.16, THIRD_WALL_TOP], hingeTo: [THIRD_LEG_END - 0.01, THIRD_WALL_TOP], outward: [0, 1],
      reach: LID_REACH, mass: 0.2, want: 'lid',
    },
    ramp,
  ],
];

// The board: where the net's corner at the hopper's mouth stands, and how the frame tilts it.
const TILT: Vec3 = [TILT_ACROSS_DEGREES, 0, -TILT_ALONG_DEGREES];
const BOARD_TURN = quatFromEuler(TILT);
const BOARD_ORIGIN: Vec3 = [-0.75, 0.78, -0.62];
/** A point on the board: `along` the first leg, `out` of its face, `across` it. */
const onBoard = ({ along, out, across }: { along: number; out: number; across: number }): Vec3 => add(BOARD_ORIGIN, rotate(BOARD_TURN, [along, out, across]));
/** A direction on the board, in the same terms. */
const boardDirection = ({ along, out, across }: { along: number; out: number; across: number }): Vec3 => rotate(BOARD_TURN, [along, out, across]);

/** The ramp's lower end, folded down with its hinge at `hingeAlong` (and its parent, if any, flat): where the ball leaves it. */
const rampFoot = ({ hingeAlong, across }: { hingeAlong: number; across: number }): Vec3 => {
  const fold = (RAMP_FOLD_DEGREES * Math.PI) / 180;
  return onBoard({ along: hingeAlong + 2 * CHANNEL_WIDTH * trig.cos(fold), out: -BOARD_THICKNESS - 2 * CHANNEL_WIDTH * trig.sin(fold), across });
};

const PALE = '#e6d3ad', WOOD = '#c39a66', DARK = '#7a5a3c', STEEL = '#4a5560', BRASS = '#c8a24a';

export default defineRoom({
  id: 'net-chute',
  number: 259,
  title: 'Net chute',
  group: 'Turning and folding',
  abilities: ['combined-mechanisms', 'spatial-cognition'],
  goal: 'Roll the ball from the hopper into the cup.',
  notes: 'Each plate turns on its hinged edge, a quarter turn a click: up, flat or down; the plate at the end of the run goes down only part way, and a plate resting on a ledge folds only up. A plate hinged to another plate turns with it. The gate lifts to let the ball out of the hopper, and tips a catch that lets a glass cover down over the net: from then on nothing under it turns until the reset. The frame leans down toward the cup.',
  palette: 'sherbet',
  size: [5, 3, 5],
  spawn: { at: [-0.15, 0.9], look: [-0.15, 0.5, -0.25] },
  variants: VARIANTS,
  solution: (plates: Plate[]) => [
    ...plates.filter((plate) => plate.want === 1 || plate.want === -1).map((plate) => ({ click: plate.name, times: plate.want as number })),
    { click: 'gate', times: 1 },
  ],
  build(r, plates: Plate[]) {
    // The board: the floor of the run, the hopper and the frame, one fixed body. Each floor board the ball runs onto
    // lies half a millimetre below the one it leaves and runs on under it, so the ball only ever steps down.
    const boardBox = ({ alongFrom, alongTo, acrossFrom, acrossTo, top, thickness, color }: {
      alongFrom: number; alongTo: number; acrossFrom: number; acrossTo: number; top: number; thickness: number; color?: string;
    }): PartDef => part.box([alongTo - alongFrom, thickness, acrossTo - acrossFrom], {
      at: [(alongFrom + alongTo) / 2, top - thickness / 2, (acrossFrom + acrossTo) / 2], color,
    });
    const floor: PartDef[] = [
      boardBox({ alongFrom: -HOPPER_LENGTH, alongTo: FIRST_CORNER_END, acrossFrom: 0, acrossTo: SECOND_LEG_START + WALL_STEP, top: 0, thickness: BOARD_THICKNESS }),
      boardBox({ alongFrom: FIRST_LEG_END, alongTo: FIRST_CORNER_END + WALL_STEP, acrossFrom: SECOND_LEG_START - 0.02, acrossTo: SECOND_CORNER_END, top: -0.0005, thickness: BOARD_THICKNESS }),
      boardBox({ alongFrom: FIRST_CORNER_END - 0.02, alongTo: THIRD_LEG_END, acrossFrom: SECOND_LEG_END, acrossTo: SECOND_CORNER_END + WALL_STEP, top: -0.001, thickness: BOARD_THICKNESS }),
    ];
    // The hopper: three walls round the head of the first leg.
    const HOPPER_WALL_HEIGHT = 0.075, HOPPER_WALL_THICKNESS = 0.02;
    const hopperWall = ({ alongFrom, alongTo, acrossFrom, acrossTo }: { alongFrom: number; alongTo: number; acrossFrom: number; acrossTo: number }): PartDef =>
      boardBox({ alongFrom, alongTo, acrossFrom, acrossTo, top: HOPPER_WALL_HEIGHT, thickness: HOPPER_WALL_HEIGHT + BOARD_THICKNESS });
    const hopper: PartDef[] = [
      hopperWall({ alongFrom: -HOPPER_LENGTH - HOPPER_WALL_THICKNESS, alongTo: -HOPPER_LENGTH, acrossFrom: -HOPPER_WALL_THICKNESS, acrossTo: SECOND_LEG_START + HOPPER_WALL_THICKNESS }),
      hopperWall({ alongFrom: -HOPPER_LENGTH, alongTo: 0, acrossFrom: -HOPPER_WALL_THICKNESS, acrossTo: 0 }),
      hopperWall({ alongFrom: -HOPPER_LENGTH, alongTo: 0, acrossFrom: SECOND_LEG_START, acrossTo: SECOND_LEG_START + HOPPER_WALL_THICKNESS }),
      // The block the catch turns on.
      boardBox({
        alongFrom: CATCH_ALONG - 0.015, alongTo: CATCH_ALONG + 0.015, acrossFrom: -HOPPER_WALL_THICKNESS, acrossTo: 0,
        top: HOPPER_WALL_HEIGHT + CATCH_BLOCK, thickness: CATCH_BLOCK, color: DARK,
      }),
    ];
    // The frame: a rail under each floor board, well in from its edges.
    const RAIL_DEPTH = 0.04;
    const rail = ({ alongFrom, alongTo, acrossFrom, acrossTo }: { alongFrom: number; alongTo: number; acrossFrom: number; acrossTo: number }): PartDef =>
      boardBox({ alongFrom, alongTo, acrossFrom, acrossTo, top: -BOARD_THICKNESS, thickness: RAIL_DEPTH, color: DARK });
    const secondCornerMiddle = (SECOND_LEG_END + SECOND_CORNER_END) / 2;
    const frame: PartDef[] = [
      rail({ alongFrom: -HOPPER_LENGTH + 0.04, alongTo: FIRST_CORNER_END - 0.05, acrossFrom: CHANNEL_WIDTH / 2 - 0.02, acrossTo: CHANNEL_WIDTH / 2 + 0.02 }),
      rail({ alongFrom: FIRST_LEG_END + 0.05, alongTo: FIRST_CORNER_END - 0.05, acrossFrom: SECOND_LEG_START + 0.02, acrossTo: SECOND_CORNER_END - 0.05 }),
      rail({ alongFrom: FIRST_CORNER_END + 0.03, alongTo: THIRD_LEG_END - 0.05, acrossFrom: secondCornerMiddle - 0.02, acrossTo: secondCornerMiddle + 0.02 }),
    ];
    // A plate that folds only up (v0's apron) rests on a ledge under its hinge.
    const LEDGE_WIDTH = 0.05, LEDGE_THICKNESS = 0.015;
    const ledges: PartDef[] = plates.filter((plate) => plate.foldDown === 0 && !plate.parent).map((plate) => {
      const alongs = [plate.hingeFrom[0], plate.hingeTo[0], plate.hingeFrom[0] + plate.outward[0] * LEDGE_WIDTH];
      const acrosses = [plate.hingeFrom[1], plate.hingeTo[1], plate.hingeFrom[1] + plate.outward[1] * LEDGE_WIDTH];
      return boardBox({
        alongFrom: Math.min(...alongs), alongTo: Math.max(...alongs), acrossFrom: Math.min(...acrosses), acrossTo: Math.max(...acrosses),
        top: -BOARD_THICKNESS - PLATE_THICKNESS, thickness: LEDGE_THICKNESS, color: DARK,
      });
    });
    const board = r.body({ name: 'board', at: BOARD_ORIGIN, rot: TILT, fixed: true, friction: 0, restitution: 0, color: PALE, parts: [...floor, ...hopper, ...frame, ...ledges] });
    // Its legs, upright, down from the rails; and the cover's two posts, up from the floor to its hinge.
    const legAt = ({ along, across }: { along: number; across: number }): PartDef => {
      const top = onBoard({ along, out: -BOARD_THICKNESS - RAIL_DEPTH + 0.005, across });
      return part.box([0.04, top[1], 0.04], { at: [top[0], top[1] / 2, top[2]] });
    };
    const coverPostAt = ({ along }: { along: number }): PartDef => {
      const top = onBoard({ along, out: COVER_HEIGHT + 0.02, across: COVER_HINGE_ACROSS });
      return part.box([0.04, top[1], 0.04], { at: [top[0], top[1] / 2, top[2]] });
    };
    r.body({
      name: 'legs', at: [0, 0, 0], fixed: true, color: DARK,
      parts: [
        legAt({ along: -HOPPER_LENGTH + 0.06, across: CHANNEL_WIDTH / 2 }), legAt({ along: FIRST_LEG_END + 0.04, across: CHANNEL_WIDTH / 2 }),
        legAt({ along: (FIRST_LEG_END + FIRST_CORNER_END) / 2, across: SECOND_CORNER_END - 0.08 }), legAt({ along: THIRD_LEG_END - 0.29, across: secondCornerMiddle }),
        coverPostAt({ along: COVER_ALONG_FROM - 0.03 }), coverPostAt({ along: COVER_ALONG_TO + 0.03 }),
      ],
    });

    // The plates, each hinged along its edge, built flat. Up is toward the face that is on top as the net lies.
    const bodies = new Map<string, BodyRef>();
    // Each plate's joint, what it hangs on and its hinge line, for the interlock below.
    const hinged: { joint: JointRef; body: BodyRef; parent: BodyRef; hinge: Vec3; axis: Vec3; stops: number[] }[] = [];
    for (const plate of plates) {
      const [hingeAlong, hingeAcross] = plate.hingeFrom;
      const [outAlong, outAcross] = plate.outward;
      const edge: Flat = [Math.sign(plate.hingeTo[0] - hingeAlong), Math.sign(plate.hingeTo[1] - hingeAcross)];
      const hingeLength = trig.hypot(plate.hingeTo[0] - hingeAlong, plate.hingeTo[1] - hingeAcross);
      const [startInset, endInset] = plate.insets ?? [END_INSET, END_INSET];
      // Two opposite corners of it in the flat net, and the box between them.
      const nearCorner: Flat = [hingeAlong + edge[0] * startInset, hingeAcross + edge[1] * startInset];
      const farCorner: Flat = [
        hingeAlong + edge[0] * (hingeLength - endInset) + outAlong * plate.reach,
        hingeAcross + edge[1] * (hingeLength - endInset) + outAcross * plate.reach,
      ];
      const alongFrom = Math.min(nearCorner[0], farCorner[0]), alongTo = Math.max(nearCorner[0], farCorner[0]);
      const acrossFrom = Math.min(nearCorner[1], farCorner[1]), acrossTo = Math.max(nearCorner[1], farCorner[1]);
      const hinge = onBoard({ along: hingeAlong, out: -BOARD_THICKNESS, across: hingeAcross });
      // Knuckles along its hinge, drawn only, so a player sees which edge it turns on.
      const plateLength = hingeLength - startInset - endInset;
      const knuckles: PartDef[] = (plateLength > 0.2 ? [0.15, 0.5, 0.85] : [0.25, 0.75]).map((fraction) => part.cylinder(0.008, 0.03, {
        at: [edge[0] * (startInset + plateLength * fraction), 0, edge[1] * (startInset + plateLength * fraction)],
        rot: edge[0] ? [0, 0, 90] : [90, 0, 0], color: DARK, visualOnly: true,
      }));
      const body = r.body({
        name: plate.name, at: hinge, rot: TILT, mass: plate.mass, role: 'worked', friction: 0, restitution: 0, color: WOOD,
        parts: [
          part.box([alongTo - alongFrom, PLATE_THICKNESS, acrossTo - acrossFrom], {
            at: [(alongFrom + alongTo) / 2 - hingeAlong, -PLATE_THICKNESS / 2, (acrossFrom + acrossTo) / 2 - hingeAcross],
          }),
          ...knuckles,
        ],
      });
      bodies.set(plate.name, body);
      const handleAlong = plate.handleAlong ?? 0.5;
      const handleAt: Vec3 = [
        edge[0] * hingeLength * handleAlong + outAlong * plate.reach, -PLATE_THICKNESS / 2, edge[1] * hingeLength * handleAlong + outAcross * plate.reach,
      ];
      const parent = plate.parent ? bodies.get(plate.parent)! : board;
      const axis = boardDirection({ along: -outAcross, out: 0, across: outAlong });
      const stops = plate.foldDown === 0 ? [0, Math.PI / 2] : [-((plate.foldDown ?? 90) * Math.PI) / 180, 0, Math.PI / 2];
      const joint = r.hinge(parent, body, {
        at: hinge, axis, stops, start: stops.indexOf(0),
        stiffness: 3000, damping: 60, maxForce: plate.strength ?? (plate.parent ? 1.5 : 3),
        handle: { name: plate.name, at: handleAt, normal: [outAlong, 0, outAcross], along: [edge[0], 0, edge[1]], look: plate.handleLook ?? 'grip' },
      });
      hinged.push({ joint, body, parent, hinge, axis, stops });
    }

    // The gate: a bar across the hopper's mouth, between its walls, that lifts clear of the ball.
    const gateAt = onBoard({ along: -0.018, out: 0, across: CHANNEL_WIDTH / 2 });
    const uprightHeight = HOPPER_WALL_HEIGHT + 0.02 - 0.06, uprightMiddle = (0.06 + HOPPER_WALL_HEIGHT + 0.02) / 2;
    const gate = r.body({
      name: 'gate', at: gateAt, rot: TILT, mass: 0.5, role: 'worked', friction: 0, restitution: 0,
      parts: [
        part.box([0.03, 0.05, CHANNEL_WIDTH - 0.006], { at: [0, 0.035, 0] }),
        part.box([0.03, 0.03, CHANNEL_WIDTH + 2 * HOPPER_WALL_THICKNESS], { at: [0, HOPPER_WALL_HEIGHT + 0.03, 0] }),
        part.box([0.03, uprightHeight, 0.012], { at: [0, uprightMiddle, CHANNEL_WIDTH / 2 - 0.006] }),
        part.box([0.03, uprightHeight, 0.012], { at: [0, uprightMiddle, -CHANNEL_WIDTH / 2 + 0.006] }),
      ],
    });
    const gateJoint = r.slide(board, gate, {
      at: gateAt, axis: boardDirection({ along: 0, out: 1, across: 0 }), stops: [0, GATE_LIFT], stiffness: 3000, damping: 300, maxForce: 60,
      handle: { name: 'gate', at: [0, HOPPER_WALL_HEIGHT + 0.045, 0], normal: [0, 1, 0], along: [0, 0, 1], look: 'lift' },
    });

    // The interlock: lifting the gate tips a catch on the hopper's uphill wall, and the catch lets a glass cover down
    // over the whole net. The catch follows the gate until it has turned half way, 0.04 s after the gate's click and
    // before the ball has moved; then it falls the rest of the way by its weight onto its stop, and a ratchet keeps it
    // there. From then on every plate holds a stop (a click on it turns nothing) and the cover lies shut over the net,
    // until the reset: the ball runs on the net as it was set.
    const catchPivot = onBoard({ along: CATCH_ALONG, out: HOPPER_WALL_HEIGHT + CATCH_BLOCK, across: -HOPPER_WALL_THICKNESS / 2 });
    const catchBody = r.body({
      name: 'catch', at: catchPivot, rot: TILT, mass: 0.08, role: 'worked', friction: 0, restitution: 0, color: DARK,
      parts: [
        part.box([0.012, CATCH_LENGTH, 0.012], {
          at: [(-trig.sin(CATCH_LEAN) * CATCH_LENGTH) / 2, (trig.cos(CATCH_LEAN) * CATCH_LENGTH) / 2, 0], rot: [0, 0, (CATCH_LEAN * 180) / Math.PI],
        }),
        part.ball(0.013, { at: [-trig.sin(CATCH_LEAN) * CATCH_LENGTH, trig.cos(CATCH_LEAN) * CATCH_LENGTH, 0], color: BRASS }),
      ],
    });
    const catchJoint = r.hinge(board, catchBody, {
      at: catchPivot, axis: boardDirection({ along: 0, out: 0, across: 1 }), stops: [0, CATCH_SWING], clicked: false,
      stiffness: 300, damping: 0.5, maxForce: 2, friction: 0, ratchet: { dir: 1 },
    });
    r.couple(gateJoint, catchJoint, CATCH_SWING / 2 / GATE_TRIP, 0, { clutch: { joint: catchJoint, engaged: 0 } });
    // How the catch holds the plates: each plate has a second hinge to what it hangs on, on the same line, with sprung
    // notches at its stops. Until the catch trips that hinge only turns with the plate, its motor too weak to matter;
    // once the catch is over, its notches draw the plate into the stop nearest where it stands and hold it there, and
    // the plate's own hinge follows it (the two measure the same turn, so it takes up the plate where it is). So a
    // plate still swinging as the catch trips goes on, or back, to a stop, a click on a plate after that turns
    // nothing, and the ball never runs on a plate between stops.
    for (const { joint, body, parent, hinge, axis, stops } of hinged) {
      const lock = r.hinge(parent, body, {
        at: hinge, axis, clicked: false, limits: [stops[0], stops[stops.length - 1]], notches: { at: stops, hold: LOCK_HOLD }, stiffness: 3000, damping: 60,
        maxForce: 0.001, friction: 0,
      });
      r.couple(joint, lock, 1, 0, { clutch: { joint: catchJoint, engaged: 0 } });
      r.couple(lock, joint, 1, 0, { clutch: { joint: catchJoint, engaged: 1 } });
    }
    // The cover: a pane of glass framed along its hinge and its ends, hinged along the frame's back on two posts, built
    // standing open. It follows the catch, and is shut once the catch is over.
    const coverLength = COVER_ALONG_TO - COVER_ALONG_FROM, COVER_RIM = 0.03, COVER_PANE = 0.006;
    const coverHinge = onBoard({ along: (COVER_ALONG_FROM + COVER_ALONG_TO) / 2, out: COVER_HEIGHT, across: COVER_HINGE_ACROSS });
    const cover = r.body({
      name: 'cover', at: coverHinge, rot: TILT, mass: 2, color: DARK, friction: 0.3, restitution: 0,
      parts: [
        part.box([coverLength, COVER_WIDTH, COVER_PANE], { at: [0, COVER_WIDTH / 2, 0], clear: true }),
        part.box([coverLength, COVER_RIM, 0.012], { at: [0, COVER_RIM / 2, 0] }),
        ...[-1, 1].map((end) => part.box([COVER_RIM, COVER_WIDTH, 0.012], { at: [(end * (coverLength - COVER_RIM)) / 2, COVER_WIDTH / 2, 0] })),
      ],
    });
    const coverJoint = r.hinge(board, cover, {
      at: coverHinge, axis: boardDirection({ along: 1, out: 0, across: 0 }), limits: [0, Math.PI / 2], stiffness: 300, damping: 60, maxForce: 200,
    });
    r.couple(catchJoint, coverJoint, Math.PI / 2 / CATCH_SWING);

    // The ball, in the hopper against the gate and its downhill wall.
    const ball = r.ball({
      name: 'ball', at: onBoard({ along: -0.033 - BALL_RADIUS - 0.002, out: BALL_RADIUS + 0.0005, across: SECOND_LEG_START - BALL_RADIUS - 0.001 }),
      radius: BALL_RADIUS, mass: 0.25, friction: 0, restitution: 0, linearDamping: 0.3, angularDamping: 0.5, color: STEEL,
    });

    // The cup, on a post under the ramp's foot, a little beyond it, where the ball falls from the foot.
    const rampPlate = plates.find((plate) => plate.name === 'ramp')!;
    const foot = rampFoot({ hingeAlong: rampPlate.hingeFrom[0], across: CUP_ACROSS });
    const CUP = { innerRadius: 0.085, wall: 0.012, height: 0.14, base: 0.015 };
    const cupAt: Vec3 = [foot[0] + 0.08, foot[1] - 0.04 - CUP.height, foot[2]];
    const STAVES = 20;
    const staves: PartDef[] = Array.from({ length: STAVES }, (_, stave) => {
      const corners: Vec3[] = [];
      for (const side of [stave, stave + 1]) {
        const angle = (2 * Math.PI * side) / STAVES;
        for (const radius of [CUP.innerRadius, CUP.innerRadius + CUP.wall]) {
          for (const height of [CUP.base, CUP.height]) corners.push([radius * trig.cos(angle), height, radius * trig.sin(angle)]);
        }
      }
      return part.hull(corners);
    });
    r.body({
      name: 'cup', at: cupAt, fixed: true, color: 2, friction: 0.6, restitution: 0,
      parts: [
        part.cylinder(CUP.innerRadius + CUP.wall, CUP.base, { at: [0, CUP.base / 2, 0] }), ...staves,
        part.box([0.05, cupAt[1], 0.05], { at: [0, -cupAt[1] / 2, 0], color: DARK }),
      ],
    });
    const inCup = r.zone({ name: 'cup inside', at: [cupAt[0], cupAt[1] + CUP.base + 0.05, cupAt[2]], size: [2 * CUP.innerRadius, 0.1, 2 * CUP.innerRadius] });
    r.goal(inCup.holds(ball));
  },
});
