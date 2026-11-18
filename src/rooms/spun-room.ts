//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spun room (spun-room): a plain room 8 m by 5 m with one long wall painted blue, a cupboard in each corner, all alike,
// and in the middle a round booth on a turntable, turned by a weight that runs down a twisted bar over it. The ball
// sits in one cupboard, whose door stands open as the room starts; inside the booth, turned, the robot loses its
// bearings, and must find that cupboard again from the room's shape and the blue wall.
//
// The scene. The room is 8 m along x, 5 m along z and 4 m high; the back long wall (z = -2.5) is painted blue above its
// wainscot rail, and nothing else in the room tells one end or side from the other: the dressing is off, the floor and
// ceiling plain, and everything else stands as the room's half turn about its middle leaves it (the wires to the
// corners, the clockwork's guides along x, the four cupboards). Each corner holds a cupboard with its front square
// across the corner (1.06 m wide, 1.92 m tall, 53 cm deep), on a plinth 35 cm high that the robot cannot step onto,
// lined inside, its door hinged on its left as seen from in front; on its right jamb a brass barrel bolt, and over the
// bolt an iron pin in a housing; just past the bolt's end a small red tell-tale. Inside, a shelf 90 cm up, hinged along
// its front edge, a lip along its back and a 4 mm rail across it. In one cupboard the ball (17 cm, orange) lies on the
// shelf against the lip, behind the rail, and that cupboard's door stands open. The booth (outside 1.66 m across, 2.5 m
// tall) stands on a deck 2.1 m across and 12 cm high, turning on the room's upright axis; its doorway (75 cm wide
// inside, 1.96 m clear) faces the open cupboard as the room starts, and its door is a curved panel round the outside
// of the wall, open 85 degrees round to the side. Inside, its wall, the doorway's jambs and the door are lined in flat
// colour, unlit. Its whole floor, and the threshold across the doorway, is a treadle on springs, 2 cm of travel. Over
// it, the clockwork: a square bar from the roof's middle to a bearing in the ceiling, iron with a brass stripe down one
// face, straight at the top, twisted over its middle 62 cm, straight below; an 8 kg iron weight threaded on it through
// a square hole, held from turning by two guides from the ceiling and held up by a brass dog out of the bar; rubber
// buffers on the guides' tie under it; and from the hub in the ceiling a wire along the ceiling to each cupboard and
// down to its pin. The player starts beside the booth, between it and the front wall, facing the right short wall; in
// no variant does the doorway face the start.
//
// How it goes. The robot steps in (on the treadle) and its 60 kg presses the treadle down: the door slides shut round
// the wall, in about 0.6 s; within 14 degrees of shut (the panel covers the doorway from 20 degrees) the dog draws
// back into the bar and the weight runs down, at 7.85 cm a second. Over its first 10 cm nothing turns; down the twisted
// stretch the bar turns, and the booth with it, by the bar's twist (about 7.9 s), carrying the robot round with it,
// its view turned too (turnsWithRide: the camera turns with what the robot rides); as the booth turns, the open
// cupboard's door swings shut, and inside the booth five yellow flags on its wall swing once round, out of their
// housings and back. Then 10 cm with nothing moving, and over the last 15 cm, onto the buffers, the door
// slides open again (about 1.9 s). The ride takes about 12.5 s from the door shut to the door open. The bolts are
// locked all this while: each pin stands down just in front of its bolt's knob, which meets it 3 mm on and goes at most
// 1 cm, pressing into it (the door and shelf follow the bolt, so the door shifts a hair and the shelf tips under a
// degree, and the rail keeps the ball); the pin rises as the weight falls, but is held down by the treadle as far as
// the treadle is down, so the pins stand clear (4.5 cm up, over the knob's top at 3.5) only once the weight is down
// and nothing stands on the booth's floor. A bolt drawn then (one click on it, or on its door) opens its door 100
// degrees and lifts its shelf's back 26 degrees, and pushes out its tell-tale, which its ratchet holds out. The ball,
// if it is there, rolls over the rail and off the shelf, out of the door and onto the floor: the goal is the ball on
// the room's floor (under 20 cm up) for a second. Any other cupboard's tell-tale out holds a shelf level against its
// own bolt: one cupboard a ride, and a wrong one means holding R, riding again and finding the corner again.
//
// The crux: reorientation. The booth's walls hide the room while it turns, and nothing inside it shows the turn: the
// view turns with it; its inside is lined in flat colour, unlit (bare, the room's lights would shade the wall's
// 15-degree pieces by which way each faced in the room, so a darker band would stay with the room and slide round the
// walls as the booth turned); and the robot's own ball below the eye turns with it and is drawn unlit too (shaded, its
// lit side would stay with the room). Its flags say that it turns, and when, but
// not how far or which way: they go round with the weight's fall, not the booth, alike in every variant, and are drawn
// unlit. So the player comes out facing the room at a heading they do not know. The room's shape alone leaves two
// corners that look alike, a half turn apart (seen from the room, the long wall on the corner's right and the short on
// its left, or the other way about); the blue wall tells which of the two. The box: where you face as you come out is
// where you faced as you went in. The trap: going to the cupboard where it last was as seen from the booth, straight
// out of the doorway, its bearing from the doorway (or from the robot's own heading) kept across the turn. The
// distractors: the corner diagonally opposite, which the room's shape alone cannot tell from the right one; and the
// cupboard most nearly ahead coming out, which in every variant is where the trap points.
//
// Variants: which corner holds the ball (the booth's doorway facing it as the room starts), and how far the booth turns
// (positive anticlockwise seen from above, the bar twisted to match), with where the door ends, where the ball's
// cupboard then lies clockwise of the doorway seen from above (in the player's own frame, which turns with the booth),
// where the trap points (straight out of the doorway again: the cupboard nearest ahead), and the twin:
//   v0  back left (at the blue wall, the long wall on its right seen from the room), turned 62 degrees clockwise: the
//       door ends facing the blue wall, 2 degrees clockwise of square (toward the right short wall); the ball's
//       cupboard 298 degrees clockwise of the doorway (62 anticlockwise: ahead on the left); the trap points to back
//       right (57 off ahead), the twin is front right.
//   v1  back right (at the blue wall, the long wall on its left), turned 131 degrees clockwise: the door ends facing
//       the front wall 11 degrees clockwise of square (toward the left short wall); the ball's 229 clockwise of the
//       doorway (behind on the left); the trap points to front left (49 off), which is also the twin.
//   v2  front right, turned 101 degrees anticlockwise: the door ends facing the blue wall 19 degrees clockwise of
//       square (toward the right short wall); the ball's 101 clockwise of the doorway (behind on the right); the trap
//       points to back right (40 off), the twin is back left.
// Chosen so that no rule that skips the idea opens two, and checked as the room is built (rulesThatSkipIt; the build
// throws). With the doorway starting the same way in every variant, no three variants in three corners keep the
// after-ride aim, a constant turn and a reflection all from opening two, whatever the turns (only three in one corner
// could, whose solutions open each other), and with the doors ending at a long wall and the conditions here, not even
// the turn and the reflection. So the doorway starts facing the open cupboard in each, the
// ball's bearing from it before the ride is none in all three, and every rule from that bearing (kept, turned by a
// constant, mirrored) is only an aim after the ride; the turns are spread, so the answers lie at 298, 229 and 101
// degrees clockwise of the doorway, in three quarters, and every door ends off square the same way (clockwise, by 2, 11
// and 19 degrees), so that a mirror-image rule after the ride (the farther of the two cupboards ahead) picks a
// different quarter in each. For the cupboard nearest the aim (A after the ride alone, b + c, m - b), no parameter
// opens two variants (aims of 268 to 357, 170 to 259 and 71 to 160 degrees open
// v0, v1 and v2 from the booth's middle, and so on out to 2.4 m out of the doorway, where the sets are 241 to 357, 173
// to 233 and 101 to 166); the trap and the plain mirror (aim b, and -b) open none; at every aim a multiple of 45
// degrees the second, third and fourth nearest open one at most. With every door ending off square the same way at a
// long wall the sets of two variants can stand at most 9 degrees apart (half the doors' spread of 2 to 20 degrees);
// here 8.5. The second nearest cannot be held to one at every parameter, by any choice of variants: its aims flank the
// nearest's on both sides, so two variants' miss only if half a turn apart, and three cannot all be. Here it opens two
// at 12 to 28, 161 to 169 and 260 to 267 degrees (from the middle), at no multiple of 45. Rules that read the room
// after the ride are the idea; of them, the blue wall's cupboard on your left coming
// out, or the farther of its two from ahead, opens v0 and v1, and the right short wall's cupboard on your left, or the
// farther of its two from ahead, opens v1 and v2; one corner always opens one at most. The turns are 69, 163 and 128
// degrees apart, none a half turn.
// Told apart by looking: the open door and the ball in it as the room starts, the booth's doorway facing it, the bar's
// twist (how far, which way, though nothing makes it easy to read), and the room as it stands once the door opens. The
// weight falls the same 97 cm in the same 12.5 s in every variant, so timing the ride says nothing of the turn; the
// turns differ in size and way. The goal text, the cupboards, the clockwork, the start and the counts of things are the
// same in all three. No answer opens another: each draws its own corner's bolt, every corner but the ball's is empty,
// and a wrong cupboard opened first holds the ball's shelf level.
//
// Why it is built so:
// - The goal. "Bring the ball out of its cupboard and put it in a tray by the booth" would be met at
//   once: in a room without interior walls the Sim takes and puts a piece from anywhere,
//   through shut doors and walls, so the ball would be taken from its cupboard and set in the tray without the booth.
//   The ball is not carried: the right cupboard opened rolls it out onto the floor, and the goal is the ball on the
//   floor. There is no tray.
// - The booth's door is a curved panel round the outside of the wall rather than a hinged door: the robot on the
//   treadle never stands in its way, so it always shuts, and it overlaps the doorway by 20 degrees on each side, top
//   and bottom. The clockwork is a weight on a twisted bar (the turn is the twist, plain to see over the booth) with
//   a dwell before and after the twist, so the door is shut before the booth moves and the booth still before it opens.
// - Stepping in sets it going (the treadle); but the release waits for the door to be shut, and the treadle is the
//   booth's whole floor and its threshold, so that nowhere inside can the robot stand off it and let the door open
//   while the booth turns (with a fixed ring round a smaller treadle, a robot pressed against the wall would stand on
//   the ring and let the treadle up mid-turn; the door follows the treadle).
// - The cupboards are locked until the weight is down and the robot is off the booth's floor, and one cupboard a ride.
//   Each cupboard opened is one action.
// - The doors end facing a long wall's middle in every variant, 2 to 19 degrees off square, so the cupboard
//   "straight ahead" is never squarely ahead, only nearest.
// - The booth's doorway starts facing the open cupboard, so a different way in each variant (see Variants): with it
//   facing the same way in all three, no three variants keep every simple rule from memory from opening two. It never
//   faces the start.
// - No forgetting: the booth's walls hide the turn, and the room as it was seen before is what the player reorients
//   by; an agent keeps its earlier frames as a person keeps the memory. No route: the room asks which corner, not how
//   far, and a walking budget of five times a route would cut short a model that walks round to look before it steps
//   in. Every run still records how far it walked.
// - 4 m high, for the clockwork over a 2.5 m booth. The start is beside the booth with its doorway away from it, so
//   that a straight walk from the start to the booth's middle meets its wall; the solution walks round by a point 1.95
//   m out where a straight walk to before the doorway would meet the booth.
// - First person only (the robot's base drawn below the eye, which shows looking down in the booth), and no interior
//   walls.
// - The flags inside the booth: with nothing inside showing the turn, a player shut in the booth could not tell that it
//   turns at all, which a person turned round with eyes covered feels. They follow the weight's fall, the same in every
//   variant, so they tell no more than timing the ride does: that the booth turns, and when.
//
// How it is built:
// - The booth, its treadle and its door are built turned to face the open cupboard (doorwayAt), the pivot's 0 there.
// - Everything that moves but the ball, the weight and the bolts follows a coupling (r.couple, r.mix), the motion
//   drawn: the booth's pivot follows the weight (the twist's ratio, from 10 cm down), clamped by the pivot's limits at
//   0 and the turn; the bar is drawn in 2 cm slices turned (less the booth's starting heading) so the slice the weight
//   is round lies square to the room at every point of the fall. The booth's door follows the treadle and the weight
//   together, the dog follows the door, each pin the weight and the treadle, each cupboard door and shelf its bolt (a
//   shelf less any other tell-tale), and the open cupboard's door the booth's pivot, shut just as the booth comes to
//   its turn. The tell-tales are pushed by the bolts' ends (contact) and held by their ratchets.
// - No follower is held past a stop at rest: light parts so held (the dog, pins, shelves) chatter and the room never
//   comes to rest. The shelves are hinged at the front, so they lie on their stops under their own weight; the pins
//   rest on theirs. The booth's door is pressed on its open stop at rest; it is 15 kg and rests.
// - The bolts are swept for contact (`ccd`) and push 200 N: at 300 N without it a bolt would jump its 1.2 cm pin; at
//   200 N it is also stronger than the robot's push. The pin is 2 cm thick.
// - The booth's pieces are 15-degree hulls that each reach a quarter of a degree under their neighbours.
// - The lining (liningParts, and doorParts inside the door): thin pieces, drawn only, a millimetre inside the wall's
//   inner face and the door's, and a hair into the doorway on each jamb's face, unshaded (PartDef.unshaded): drawn in
//   their colour alone, the same from every side under the room's lights. The booth's outside is shaded as ever. In a
//   room whose view turns with the ride, as this one alone does, the robot's ball turns with the ride too and is drawn
//   unlit, and so are its trunk and arms seen from its eye (view/figure.ts: Stance.ride, buildFigure's `unshaded`).
// - The treadle's own weight sinks it a millimetre: the door takes no notice of the first 3 mm, and the pins stand
//   4.1 cm up with nobody on it, clear of the knob by 6 mm.
// - The tell-tales are given `astray` (1 cm): one out is a wrong cupboard's (the ball's drawn is the end), which only
//   the reset takes in, so a hint says to hold R. Without it the hints would light the bolts to click and right-click
//   for ever, the shelf held level by the tell-tale.
// - The ball is built resting against its shelf's lip: 4 mm clear of it, it would creep back onto it over 16 s, the
//   engine counting the room at rest the while.
// - The turning flags (flagParts, flagHousingParts): each a body on a hinge about the line out through the wall,
//   following the weight's fall once round over the twisted stretch. Their limits are a whole turn apart, so the core
//   holds them (the engine holds a hinge's limits only under a turn apart) and keeps the coupling's aim inside them: at
//   rest, before the ride and after, a flag hangs at a limit, not pressed past it. Its one solid part is a hub inside
//   the wall's thickness, for its mass, on its axis; its arm, paddle and hub cap are drawn only and unshaded, swinging
//   in a plane far enough in that the paddle clears the wall's curve. The housings are drawn only and unshaded on the
//   booth. The arm and the hub are unlined, and each housing stands in the middle of a piece of the lining: otherwise
//   the arm's ink line would show on the paddle, and the hub's and the lining's seams' specks through the housing's
//   plate.
// - rulesThatSkipIt, run as the room is built, sweeps the rules above (Variants) and throws if any opens two.
//
// Measured:
// - Sight from inside, from the booth's geometry: from wherever the robot can stand (at its eye, the treadle pressed,
//   the doorway out to the shut door included), every line meets the floor, the roof, the wall or the shut door; none
//   gets out, at any turn. The engine's own ray casts can miss a wall piece's hull a few degrees from its edge (a hull
//   built afresh from the same corners meets the line), not a gap.
// - The robot walking from the booth's middle out to the wall and back while the booth turns stays on the treadle,
//   the treadle down, the door shut to within 0.06 degrees until its opening stretch.
// - A locked bolt clicked as the room starts goes at most 9.7 mm, its shelf tips at most 1 degree, and
//   the ball stays.
// - The room comes to rest as it starts, after the ride and with the robot out.
// - The two short walls, a half turn apart, shade alike under the room's lights (166, 159, 194 against 163, 156, 194
//   at the middle of each), so the lighting tells nothing the shape does not.
// - Locked bolts clicked from the treadle after the ride move a bolt 0.1 mm, its door 0.2 degrees, its tell-tale not
//   at all.
// - After a wrong cupboard the ball's bolt still opens its door and shows the ball (its shelf held level); and after a
//   reset a second ride goes straight to it from memory, without reorienting, the turn being the same each ride.
// - Standing in the door's sweep, the shutting door can swing the booth 51 degrees round and back with the doorway
//   partly open, but nothing is gained.
// - The hints light the right ring after each walk; how far a run walked does not count the ride.
// - Reading the twisted bar before the ride gives the turn for dead reckoning, by design.
// - The inside from the booth's middle, the door shut: once the booth has turned all
//   the way, every patch is within 0.8 of its luminance before the turn and every 50-pixel block of the picture within
//   1.3, in every variant, and the best fit of a turn is none (in v1, turned 131 degrees: 0.4 and 1.0). The wall reads
//   120 to 121 at every heading before and after the ride (110 to 124 shaded), the doorway alone different, open after
//   it. The robot's ball looking down changes by 0.1 at most; shaded it would read the turn to 15 degrees.
// - Left: while the booth turns the view is one engine step behind it (Sim.turnedByRide: 0.19, 0.17 and 0.23 degrees),
//   so the picture's edges stand about 2 pixels the turn's way while it turns and come back as it stops: the way of the
//   turn, which the bar shows by design, and a hint of its rate.
// - The lag's size is readable in principle only: the view at a shut doorway's jamb stands 2.0, 2.3 and 2.7 pixels off
//   while turning, for the same 7.9 s in every variant, so its rate gives the turn's size, by comparing frames to under
//   a pixel; which tells no more than the bar.
// - Inside the booth, before the ride against after it, only edges change, with a few flickering specks along the
//   lining's seams mid-ride.
// - In the engine, with the doorway's heading read from the booth itself before and after the ride, the trap, the
//   plain mirror and a constant turn and a reflection at every 15 degrees, the nearest drawn first, open none of them
//   two variants, the trap and the mirror none.
// - Each variant's own token plan in the player's frame (the solution's walks in and out, round the booth to its
//   answer, a turn and a tilt to the bolt) opens it and no other: on the others it meets nothing, or in v2 draws a
//   wrong bolt.
// - Hints: from a fresh start the first ring is lit once more after it is reached (the start's point in the
//   solution has no ring to match, and the catch settling under a millimetre breaks the tie); the next walk goes on.
//   During the ride the hint lights the ring the solution walks out to once the door opens: it has no wait to show,
//   and from inside that ring is out of sight.
//
// Measured on the flags (every variant, the solution played):
// - Before the twist the flags hang within 0.001 radians of straight down; down it they stay within 0.024 of their aim
//   (once round with the fall), and after it hang a whole turn round, within 0.001, moving under 0.00001 over the last
//   3 s. Each flag's angle at the same fall of the weight is the same in every variant to 0.003 degrees (0.01 mm at the
//   paddle).
//
// Ways in that skip the idea, worth trying first: rules that read the room after the ride (above: two open two
// variants each); the second nearest cupboard to an aim between the plain ones; the view's one-step lag as the booth
// turns, read for its size as well as its way; standing on the threshold or on the deck in the door's sweep; the
// engine's ray misses through the booth's wall.

import { defineRoom, part, type Builder, type JointRef } from '../core/builder.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SimView, SolutionStep } from '../core/types.ts';

// --- The room: 8 m along x by 5 m along z, 4 m high; the back wall (z = -2.5) painted blue.
const HALF_WIDTH = 4, HALF_DEPTH = 2.5, ROOM_HEIGHT = 4;
const BLUE = '#3f63c8';

// --- The booth: a round cabin on a turntable in the middle of the room, turning about the vertical through the room's
// middle. Its heading is measured as a yaw is, from +x toward -z (a turn about +y): its door faces +x as the room
// starts.
const DECK = { radius: 1.05, bottom: 0.02, top: 0.12 };
/** The top of the booth's floor, the treadle, inside the booth and across its doorway: 4 cm up from the deck. */
const FLOOR_TOP = 0.16;
const WALL = { inner: 0.75, outer: 0.83, top: 2.42 };
const ROOF = { radius: 0.9, bottom: 2.42, top: 2.5 };
/** The doorway: 30 degrees either side of the door's heading, and its head; the wall is built in 15 degree pieces. */
const DOORWAY = { half: 30, head: 2.12 };
const PIECE = 15;
/** How far (degrees) each piece of a ring reaches past its own headings, under its neighbours. */
const SEAM_OVERLAP = 0.25;
/** The door: a curved panel outside the wall, 50 degrees either side of its middle, sliding round the booth's axis. */
const PANEL = { inner: 0.835, outer: 0.865, half: 50, bottom: 0.13, top: 2.47, piece: 10 };
/**
 * The lining (see liningParts): how far inside the wall's inner face and the door's, and how thick (metres); how far
 * into the doorway from each jamb's face, and how thick (degrees); and its colours, near the wall's and the door's
 * shaded insides.
 */
const LINING = { inset: 0.001, thickness: 0.002, jambInset: 0.04, jambThickness: 0.08, wall: '#7a6fac', jamb: '#8a7fbb', door: '#5a4f8c' };
/** How far round the door stands from the doorway when open (radians). */
const DOOR_OPEN = deg(85);
/** The treadle: the booth's whole floor inside its wall, and its threshold, on a slide, sprung up. */
const TREADLE = { radius: 0.735, thickness: 0.015, travel: 0.02, hold: 300 };

// --- The clockwork over the booth: an iron weight with a square hole, threaded on a square bar that rises from the
// booth's roof to a bearing in the ceiling, held from turning by two guides and held up by a catch on the bar.
// Released, it slides down: along the bar's straight top, then its twisted stretch, which turns the bar and the booth
// with it as the weight goes down it, then the straight foot onto its buffers; its last stretch down opens the door.
const WEIGHT = { mass: 8, friction: 1000, start: 3.66, half: 0.08, hole: 0.075, outer: 0.2 };
/** How far the weight falls (metres): before the twist, through it, and all told; the door opens from `doorFrom`. */
const FALL = { beforeTwist: 0.1, twist: 0.62, total: 0.97, doorFrom: 0.82 };
const BAR = { half: 0.045, bottom: ROOF.top, top: 3.95, slice: 0.02, stripe: 0.035 };
const GUIDE = { x: 0.32, radius: 0.018, top: 3.93 };
/** The buffer the weight comes down onto, on a tie between the guides. */
const BUFFER = { top: WEIGHT.start - WEIGHT.half - FALL.total, height: 0.04, clear: 0.12 };
/**
 * The catch: a dog out of the bar under the weight, from `inner` to `reach` out along +x, drawn back by `travel` as the
 * door shuts: then wholly inside the weight's hole, which lets the weight go once the door is within 14 degrees of
 * shut.
 */
const CATCH = { inner: 0.05, reach: 0.15, travel: 0.09, thickness: 0.03 };

/**
 * The booth's door, as the treadle goes down and the weight falls (radians, and radians a metre of each): it stands
 * open with the treadle up, whatever the weight; with the treadle down it is shut until the weight is FALL.doorFrom
 * down, and open again once the weight is all the way down.
 */
const DOOR_PER_FALL = DOOR_OPEN / (FALL.total - FALL.doorFrom);
/** The treadle's first 3 mm down leave the door open (its own weight sinks it a millimetre at most). */
const TREADLE_SLACK = 0.003;
const DOOR_PER_TREADLE = (DOOR_PER_FALL * FALL.doorFrom + DOOR_OPEN) / (TREADLE.travel - TREADLE_SLACK);
const DOOR_BIAS = DOOR_PER_TREADLE * TREADLE_SLACK;

/**
 * The turning flags: on the booth's wall inside, at each of `headings` (degrees, the doorway at 0), a yellow paddle on
 * an arm, on a hinge about the line out through the wall `pivot` up. It hangs down behind its housing's plate before
 * the ride, and as the weight goes down the twisted stretch it swings once round in front of the wall, clockwise as
 * seen from inside, and hangs hidden again: out while the booth turns, and the same in every variant (flagParts). One
 * stands within 38 degrees of any heading, so from the booth's middle one is in view whichever way the robot faces;
 * each is in the middle of a piece of the lining, whose seams' specks would show through a housing standing over one.
 */
const FLAG = { headings: [37.5, 112.5, 172.5, -112.5, -37.5], pivot: 1.85, arm: 0.15, paddle: 0.08, thickness: 0.004, armWidth: 0.012, cap: 0.014 };
/** The face of the booth's lining, inside (see liningParts). */
const LINING_FACE = WALL.inner - LINING.inset - LINING.thickness;
/**
 * How far out from the booth's axis the flag's arm and paddle swing: 7 mm in from the lining where the paddle reaches
 * furthest round the wall, the arm level, since the wall curves in toward a flat plane on either side.
 */
const FLAG_PLANE = Math.sqrt(LINING_FACE ** 2 - (FLAG.arm + FLAG.paddle / 2) ** 2 - (FLAG.paddle / 2) ** 2) - FLAG.thickness / 2 - 0.007;
/**
 * The flag's housing: a plate in front of the flag as it hangs, how wide, from and to how far below the pivot, how far
 * in front of the paddle (clear of the paddle's ink line, which shows through a plate nearer it) and how thick.
 */
const FLAG_HOUSING = { width: 0.15, top: 0.02, bottom: 0.215, gap: 0.01, plate: 0.004 };
/** A flag goes once round over the twisted stretch (radians a metre of the weight's fall). */
const FLAG_PER_FALL = (2 * Math.PI) / FALL.twist;

// --- The cupboards: one in each corner, all alike, a front square across the corner, a door hinged on its left as
// seen from in front, a barrel bolt on its right jamb, and inside a shelf that tips forward. Built in a frame of their
// own: x along the front (left to right as seen from in front), z out of the front into the room, y up; the front's
// middle at the floor is the origin, and the cupboard reaches back to the corner.
const CUPBOARD = {
  half: 0.53, // the front's half width, and how deep the cupboard reaches back to its corner
  inset: 0.017, // how far it stands out of the corner, along the diagonal, clear of the walls
  plinth: 0.35, // the floor inside: a robot cannot step up onto it (30 cm)
  head: 1.7, top: 1.92, topThickness: 0.07, frameDepth: 0.04, lining: 0.015,
  leftJamb: 0.1, rightJamb: 0.16,
};
const OPENING = { left: -CUPBOARD.half + CUPBOARD.leftJamb, right: CUPBOARD.half - CUPBOARD.rightJamb };
const DOOR = { thickness: 0.03, clearance: 0.005, open: deg(100) };
/** The bolt: a bar on the right jamb, its left end at the door's edge, drawn to the right; its knob by its end. */
const BOLT = { travel: 0.07, y: 1.05, length: 0.07, restLeft: OPENING.right + 0.004, knobAt: 0.021, knob: 0.02 };
/**
 * The pin that locks a bolt: it stands down just in front of the bolt's knob, which it stops 3 mm on. It rises as the
 * weight falls, `free` up once the weight is down, but a treadle pressed holds it down by as much: so it is clear of
 * the knob (3.7 cm up) only with the weight down and nothing on the booth's floor.
 */
const PIN = { radius: 0.01, length: 0.145, free: 0.045, out: 0.035, blocksAfter: 0.003 };
/** The pin's housing on the jamb over the bolt, from and to these heights over the bolt. */
const PIN_HOUSING = { bottom: 0.08, top: 0.21 };
/**
 * The tell-tale: a red tab on a ratchet just past the bolt's right end, which the bolt pushes out as it is drawn and
 * which stays out, on its ratchet, when the bolt goes back, until the room is reset.
 */
const TALLY = { gap: 0.012, width: 0.01, travel: 0.058, astray: 0.01 };
const SHELF = { top: 0.9, thickness: 0.02, back: -0.3, front: -0.04, frontHalf: 0.4, backHalf: 0.18, tip: deg(26), lip: 0.02, cradle: 0.004 };
const BALL = { radius: 0.085, mass: 0.8 };
/**
 * Where the ball lies on the shelf, front to back: against the lip along the shelf's back edge, where it comes to rest
 * (set 4 mm clear of it, it would creep back onto it over 16 s, which a hint would take for the room still moving).
 */
const BALL_AT = SHELF.back + SHELF.lip + Math.sqrt(BALL.radius ** 2 - (BALL.radius - SHELF.lip) ** 2) + 0.0005;

// --- How the cupboards follow the clockwork and their bolts. Every follower here stays within its travel at rest, so
// nothing is held pressed past a stop (a light part pressed so chatters, and the room never comes to rest).
/** A door opens and its shelf tips as its bolt is drawn, all the way across the bolt's travel (radians a metre). */
const DOOR_PER_BOLT = DOOR.open / BOLT.travel;
const SHELF_PER_BOLT = SHELF.tip / BOLT.travel;
/** Another cupboard's tell-tale out holds a shelf level against its own bolt drawn all the way. */
const SHELF_HELD_PER_TALLY = SHELF.tip / TALLY.travel;

const COLOURS = {
  deck: '#857fa6', booth: '#a497cf', boothInside: '#cfc6ea', door: '#6f63a3', roof: '#7d74a8',
  iron: '#4a4d55', brass: '#c9a24a', wire: '#3b3946',
  cupboard: '#b08a64', cupboardInside: '#6e5640', cupboardDoor: '#9c7651', ball: '#e89a2c', tally: '#d8473a',
  flag: '#f2d03b', flagHousing: '#3a3746',
};

type Corner = 'back left' | 'back right' | 'front left' | 'front right';
const CORNERS: Corner[] = ['back left', 'back right', 'front left', 'front right'];

interface Variant {
  /**
   * The cupboard the ball is in, its door standing open as the room starts. The booth's doorway starts facing it
   * (doorwayAt), so that its bearing from the doorway before the ride is the same in every variant.
   */
  ball: Corner;
  /** How far the booth turns, in degrees: positive anticlockwise seen from above. */
  turn: number;
}

const VARIANTS: readonly Variant[] = [
  { ball: 'back left', turn: -62 },
  { ball: 'back right', turn: -131 },
  { ball: 'front right', turn: 101 },
];

/** The heading's direction on the floor (x, z): from +x toward -z as the heading grows. */
const along = ({ heading }: { heading: number }): [number, number] => [trig.cos(heading), -trig.sin(heading)];

/**
 * A piece of a ring about the booth's axis: between two radii and two headings (degrees) and two heights, a hull of its
 * eight corners, its faces flat between them. Each piece reaches a quarter of a degree past its headings (or `overlap`),
 * so that neighbouring pieces overlap and no line of sight slips between them along their seam.
 */
function ringPiece({ inner, outer, from, to, bottom, top, color, unlined, unshaded, visualOnly, overlap = SEAM_OVERLAP }: {
  inner: number; outer: number; from: number; to: number; bottom: number; top: number; color: string; unlined?: boolean;
  unshaded?: boolean; visualOnly?: boolean; overlap?: number;
}): PartDef {
  const points: Vec3[] = [];
  for (const heading of [from - overlap, to + overlap]) {
    const [x, z] = along({ heading: deg(heading) });
    for (const radius of [inner, outer]) for (const y of [bottom, top]) points.push([x * radius, y, z * radius]);
  }
  return part.hull(points, { color, unlined, unshaded, visualOnly });
}

/**
 * The booth's lining, drawn only and unshaded (PartDef.unshaded): over the wall's inside, on the doorway's jambs, and
 * inside the door. Shaded, the room's lights would light each 15-degree piece of the wall by which way it faces in the
 * room, so that a darker band would stay with the room and slide round the walls as the booth turned (enough to read
 * the turn from it to within a few degrees); unshaded, the inside looks the same at every turn.
 */
function liningParts(): PartDef[] {
  const lining = { inner: WALL.inner - LINING.inset - LINING.thickness, outer: WALL.inner - LINING.inset, color: LINING.wall, unlined: true, unshaded: true, visualOnly: true };
  const parts: PartDef[] = [];
  for (let from = -180; from < 180; from += PIECE) {
    const inDoorway = from >= -DOORWAY.half && from + PIECE <= DOORWAY.half;
    parts.push(ringPiece({ ...lining, from, to: from + PIECE, bottom: inDoorway ? DOORWAY.head : DECK.top, top: WALL.top }));
  }
  // The jambs: the faces of the wall's pieces either side of the doorway, a quarter of a degree into it.
  const jamb = DOORWAY.half - SEAM_OVERLAP;
  for (const side of [1, -1]) {
    const [near, far] = [side * (jamb - LINING.jambInset), side * (jamb - LINING.jambInset - LINING.jambThickness)];
    parts.push(ringPiece({ ...lining, outer: WALL.outer, from: Math.min(near, far), to: Math.max(near, far), bottom: DECK.top, top: DOORWAY.head, color: LINING.jamb, overlap: 0 }));
  }
  return parts;
}

/** The booth's own parts: the deck, the wall round a doorway at heading 0 and down to the deck, and the roof. */
function boothParts(): PartDef[] {
  const parts: PartDef[] = [part.cylinder(DECK.radius, DECK.top - DECK.bottom, { at: [0, (DECK.top + DECK.bottom) / 2, 0], color: COLOURS.deck })];
  for (let from = -180; from < 180; from += PIECE) {
    const inDoorway = from >= -DOORWAY.half && from + PIECE <= DOORWAY.half;
    parts.push(ringPiece({ inner: WALL.inner, outer: WALL.outer, from, to: from + PIECE, bottom: inDoorway ? DOORWAY.head : DECK.top, top: WALL.top, color: COLOURS.booth, unlined: true }));
  }
  parts.push(part.cylinder(ROOF.radius, ROOF.top - ROOF.bottom, { at: [0, (ROOF.top + ROOF.bottom) / 2, 0], color: COLOURS.roof }));
  return parts;
}

/**
 * The treadle, in its own frame (its top at 0): the booth's whole floor, a disc to the wall and its threshold out
 * across the doorway to the wall's outer face, so that wherever the robot stands inside the booth, the door shut or
 * not, it stands on the treadle.
 */
function treadleParts(): PartDef[] {
  const parts: PartDef[] = [part.cylinder(TREADLE.radius, TREADLE.thickness, { at: [0, -TREADLE.thickness / 2, 0] })];
  for (let from = -DOORWAY.half; from < DOORWAY.half; from += PIECE) {
    parts.push(ringPiece({ inner: TREADLE.radius - 0.03, outer: WALL.outer, from, to: from + PIECE, bottom: -TREADLE.thickness, top: 0, color: COLOURS.boothInside, unlined: true }));
  }
  return parts;
}

/** The door: a curved panel centred on heading 0, outside the wall, in pieces, lined inside (see liningParts). */
function doorParts(): PartDef[] {
  const parts: PartDef[] = [];
  for (let from = -PANEL.half; from < PANEL.half; from += PANEL.piece) {
    parts.push(ringPiece({ inner: PANEL.inner, outer: PANEL.outer, from, to: from + PANEL.piece, bottom: PANEL.bottom, top: PANEL.top, color: COLOURS.door, unlined: true }));
    parts.push(ringPiece({
      inner: PANEL.inner - LINING.inset - LINING.thickness, outer: PANEL.inner - LINING.inset, from, to: from + PANEL.piece, bottom: PANEL.bottom, top: PANEL.top,
      color: LINING.door, unlined: true, unshaded: true, visualOnly: true,
    }));
  }
  return parts;
}

/**
 * The turning flags' housings, in the booth's frame: at each flag a plate in front of the flag as it hangs, and a floor
 * under it back to the wall, drawn only and unshaded, as the lining is. From anywhere in the booth the hanging flag is
 * hidden behind the plate, which reaches 3.5 cm past the paddle either side: an eye inside sees the wall no more than 41
 * degrees off square.
 */
function flagHousingParts(): PartDef[] {
  const { width, top, bottom, gap, plate } = FLAG_HOUSING;
  const front = FLAG_PLANE - FLAG.thickness / 2 - gap - plate;
  const style = { color: COLOURS.flagHousing, unshaded: true, visualOnly: true };
  return FLAG.headings.flatMap((heading) => {
    const [x, z] = along({ heading: deg(heading) });
    const box = ({ size, out, up }: { size: Vec3; out: number; up: number }) => part.box(size, { at: [x * out, up, z * out], rot: [0, heading, 0], ...style });
    return [
      box({ size: [plate, bottom - top, width], out: front + plate / 2, up: FLAG.pivot - (top + bottom) / 2 }),
      box({ size: [LINING_FACE - front, plate, width], out: (front + LINING_FACE) / 2, up: FLAG.pivot - bottom }),
    ];
  });
}

/**
 * A turning flag, in its own frame: the pivot at the origin, x out through the wall (the hinge's axis), y up, the arm
 * hanging down. The arm, paddle and hub cap are drawn only and unshaded, the same however the booth stands in the
 * room; its one solid part is a hub inside the wall's thickness, which gives it its mass, out of the robot's reach.
 */
function flagParts(): PartDef[] {
  const drawn = { unshaded: true, visualOnly: true };
  const outward: Vec3 = [0, 0, 90];
  const armLength = FLAG.arm - FLAG.paddle / 2;
  return [
    // The arm, from the pivot to the paddle's edge, and unlined: its ink line, a little longer than it, would show on
    // the paddle's face.
    part.box([FLAG.thickness, armLength, FLAG.armWidth], { at: [0, -armLength / 2, 0], color: COLOURS.iron, unlined: true, ...drawn }),
    part.box([FLAG.thickness, FLAG.paddle, FLAG.paddle], { at: [0, -FLAG.arm, 0], color: COLOURS.flag, ...drawn }),
    part.cylinder(FLAG.cap, 0.01, { at: [-FLAG.thickness / 2 - 0.005, 0, 0], rot: outward, color: COLOURS.iron, ...drawn }),
    // The hub in the wall, unlined: its ink line would show through the housing's plate from the booth's middle.
    part.cylinder(0.025, 0.03, { at: [(WALL.inner + WALL.outer) / 2 - FLAG_PLANE, 0, 0], rot: outward, color: COLOURS.iron, unlined: true }),
  ];
}

/** How far the booth has turned (radians) once the weight has fallen `fall`, as the bar's twist makes it. */
const boothTurnAt = ({ fall, turn }: { fall: number; turn: number }) =>
  deg(turn) * Math.min(1, Math.max(0, (fall - FALL.beforeTwist) / FALL.twist));

/**
 * The square bar, drawn only, on the booth: in thin slices from the roof to the ceiling, each turned so that the slice
 * the nut stands round when the weight has fallen so far lies square to the room once the booth has turned as far as
 * that, and a brass stripe down one face that winds round the twisted stretch.
 */
function barParts({ turn, start }: { turn: number; start: number }): PartDef[] {
  const parts: PartDef[] = [];
  for (let bottom = BAR.bottom; bottom < BAR.top - 1e-9; bottom += BAR.slice) {
    const middle = bottom + BAR.slice / 2;
    // In the booth's own frame, which starts turned `start` (radians) in the room.
    const twist = -start - boothTurnAt({ fall: WEIGHT.start - middle, turn });
    const yaw = (twist * 180) / Math.PI;
    parts.push(part.box([2 * BAR.half, BAR.slice + 0.001, 2 * BAR.half], { at: [0, middle, 0], rot: [0, yaw, 0], color: COLOURS.iron, visualOnly: true, unlined: true }));
    const [x, z] = along({ heading: twist });
    parts.push(part.box([0.004, BAR.slice + 0.001, BAR.stripe], { at: [x * (BAR.half + 0.002), middle, z * (BAR.half + 0.002)], rot: [0, yaw, 0], color: COLOURS.brass, visualOnly: true, unlined: true }));
  }
  return parts;
}

/** The weight: an iron block round a square hole the bar runs through, with lugs out to the guides. */
function weightParts(): PartDef[] {
  const { hole, outer, half } = WEIGHT;
  const side = outer - hole;
  return [
    part.box([2 * outer, 2 * half, side], { at: [0, 0, hole + side / 2], color: COLOURS.iron }),
    part.box([2 * outer, 2 * half, side], { at: [0, 0, -hole - side / 2], color: COLOURS.iron }),
    part.box([side, 2 * half, 2 * hole], { at: [hole + side / 2, 0, 0], color: COLOURS.iron }),
    part.box([side, 2 * half, 2 * hole], { at: [-hole - side / 2, 0, 0], color: COLOURS.iron }),
    // The lugs round the guides, drawn only: they slide on them.
    part.box([GUIDE.x - outer + 0.03, 0.05, 0.05], { at: [(GUIDE.x + outer) / 2, 0, 0], color: COLOURS.iron, visualOnly: true }),
    part.box([GUIDE.x - outer + 0.03, 0.05, 0.05], { at: [-(GUIDE.x + outer) / 2, 0, 0], color: COLOURS.iron, visualOnly: true }),
  ];
}

/** A wire drawn level from one point to another at the height `y`, or straight up and down where they share x and z. */
function wire({ from, to, y }: { from: [number, number]; to: [number, number]; y: number }): PartDef {
  const dx = to[0] - from[0], dz = to[1] - from[1], length = trig.hypot(dx, dz);
  const yaw = (trig.atan2(-dz, dx) * 180) / Math.PI;
  return part.box([length, 0.012, 0.012], { at: [(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2], rot: [0, yaw, 0], color: COLOURS.wire, visualOnly: true });
}

/**
 * The clockwork's fixed parts, drawn only: the hub in the ceiling, the bar's bearing, the guides, the tie between them
 * and the buffers on it that the weight comes down onto, and a wire from the hub to each cupboard, along the ceiling
 * and down to the pin over its bolt.
 */
function clockworkParts(): PartDef[] {
  const iron = { color: COLOURS.iron, visualOnly: true };
  const tieY = BUFFER.top - BUFFER.height - 0.02;
  const guideLength = GUIDE.top - tieY;
  const wireHeight = ROOM_HEIGHT - 0.07;
  const wires = CORNERS.flatMap((corner) => {
    const frame = cornerFrame({ corner });
    const [x, , z] = inRoom({ frame, at: [boltPinX(), 0, PIN.out] });
    const top = BOLT.y + PIN_HOUSING.top;
    return [
      wire({ from: [0, 0], to: [x, z], y: wireHeight }),
      part.box([0.012, wireHeight - top, 0.012], { at: [x, (wireHeight + top) / 2, z], color: COLOURS.wire, visualOnly: true }),
    ];
  });
  const sides = [1, -1].flatMap((side) => [
    part.cylinder(GUIDE.radius, guideLength, { at: [side * GUIDE.x, tieY + guideLength / 2, 0], ...iron }),
    part.box([GUIDE.x - BUFFER.clear, 0.04, 0.06], { at: [(side * (GUIDE.x + BUFFER.clear)) / 2, tieY, 0], ...iron }),
    part.cylinder(0.035, BUFFER.height, { at: [side * (BUFFER.clear + 0.06), BUFFER.top - BUFFER.height / 2, 0], color: '#2d2b33', visualOnly: true }),
  ]);
  return [
    part.box([1.0, 0.08, 0.5], { at: [0, ROOM_HEIGHT - 0.04, 0], ...iron }),
    part.cylinder(0.08, 0.1, { at: [0, ROOM_HEIGHT - 0.12, 0], color: COLOURS.brass, visualOnly: true }),
    ...sides,
    ...wires,
  ];
}

/** A corner's frame: where its cupboard stands and how it is turned. */
interface CornerFrame {
  /** The front's middle on the floor (x, z). */
  middle: [number, number];
  /** Out of the front, into the room, and along the front to the right as seen from in front (x, z). */
  out: [number, number];
  right: [number, number];
  /** The yaw (degrees) that turns the cupboard's own frame to the room's. */
  yaw: number;
}

function cornerFrame({ corner }: { corner: Corner }): CornerFrame {
  const sideX = corner.endsWith('right') ? 1 : -1, sideZ = corner.startsWith('front') ? 1 : -1;
  const out: [number, number] = [-sideX * Math.SQRT1_2, -sideZ * Math.SQRT1_2];
  const back = CUPBOARD.half + CUPBOARD.inset;
  return {
    middle: [sideX * HALF_WIDTH + out[0] * back, sideZ * HALF_DEPTH + out[1] * back],
    out, right: [out[1], -out[0]],
    yaw: (trig.atan2(out[0], out[1]) * 180) / Math.PI,
  };
}

/** A point in a cupboard's own frame, in the room's. */
const inRoom = ({ frame, at }: { frame: CornerFrame; at: Vec3 }): Vec3 =>
  [frame.middle[0] + at[0] * frame.right[0] + at[2] * frame.out[0], at[1], frame.middle[1] + at[0] * frame.right[1] + at[2] * frame.out[1]];

/**
 * Where the booth's doorway faces as the room starts (a heading, radians): straight at the open cupboard's front, from
 * the booth's middle. So the ball's cupboard's bearing from the doorway before the ride is none in every variant, and
 * every rule from that bearing (kept, turned by a constant, mirrored) is only a rule of where to aim after it.
 */
function doorwayAt({ corner }: { corner: Corner }): number {
  const { middle: [x, z] } = cornerFrame({ corner });
  return trig.atan2(-z, x);
}

/** A direction in a cupboard's own frame, in the room's. */
const directionInRoom = ({ frame, direction }: { frame: CornerFrame; direction: Vec3 }): Vec3 =>
  [direction[0] * frame.right[0] + direction[2] * frame.out[0], direction[1], direction[0] * frame.right[1] + direction[2] * frame.out[1]];

/** A prism standing on a floor outline (x, z points in the cupboard's frame) between two heights. */
function prism({ outline, bottom, top, color, visualOnly, unlined }: {
  outline: [number, number][]; bottom: number; top: number; color: string; visualOnly?: boolean; unlined?: boolean;
}): PartDef {
  return part.hull(outline.flatMap(([x, z]) => [[x, bottom, z], [x, top, z]] as Vec3[]), { color, visualOnly, unlined });
}

/** The cupboard's fixed parts, in its own frame. */
function cupboardParts(): PartDef[] {
  const { half, plinth, head, top, topThickness, frameDepth, lining } = CUPBOARD;
  const floorOutline: [number, number][] = [[-half, 0], [half, 0], [0, -half]];
  const wood = COLOURS.cupboard, inside = COLOURS.cupboardInside;
  const inward = lining * Math.SQRT1_2;
  return [
    prism({ outline: floorOutline, bottom: 0, top: plinth, color: wood }),
    prism({ outline: floorOutline, bottom: top - topThickness, top, color: wood }),
    // The linings along the two walls, so nothing of the room's walls shows inside.
    prism({ outline: [[-half, 0], [0, -half], [inward, -half + inward], [-half + 2 * inward, 0]], bottom: plinth, top: top - topThickness, color: inside, unlined: true }),
    prism({ outline: [[half, 0], [0, -half], [-inward, -half + inward], [half - 2 * inward, 0]], bottom: plinth, top: top - topThickness, color: inside, unlined: true }),
    // The frame: the jambs, cut back along the walls, and the head rail.
    prism({ outline: [[-half, 0], [OPENING.left, 0], [OPENING.left, -frameDepth], [-half + frameDepth, -frameDepth]], bottom: plinth, top: top - topThickness, color: wood }),
    prism({ outline: [[OPENING.right, 0], [half, 0], [half - frameDepth, -frameDepth], [OPENING.right, -frameDepth]], bottom: plinth, top: top - topThickness, color: wood }),
    part.box([OPENING.right - OPENING.left, top - topThickness - head, frameDepth], { at: [(OPENING.left + OPENING.right) / 2, (head + top - topThickness) / 2, -frameDepth / 2], color: wood }),
    // The pin's housing over the bolt, drawn only.
    part.box([0.04, PIN_HOUSING.top - PIN_HOUSING.bottom, 0.05], { at: [boltPinX(), BOLT.y + (PIN_HOUSING.top + PIN_HOUSING.bottom) / 2, PIN.out - 0.005], color: COLOURS.iron, visualOnly: true }),
  ];
}

/**
 * Where the pin stands across the front: just to the right of the knob as the bolt rests, so that a bolt drawn while
 * the pin is down goes 3 mm before it meets it, opening its door and tipping its shelf by too little to let a ball go.
 */
function boltPinX(): number {
  const knobRightAtRest = BOLT.restLeft + BOLT.length / 2 + BOLT.knobAt + BOLT.knob / 2;
  return knobRightAtRest + PIN.radius + PIN.blocksAfter;
}

/** The room as built: the booth and its clockwork, the four cupboards, the ball, and the couplings that join them. */
function build(r: Builder, variant: Variant): void {
  // The blue wall: the back wall painted, above its wainscot rail.
  r.body({
    name: 'blue wall', at: [0, 0, 0], fixed: true,
    parts: [part.box([2 * HALF_WIDTH, ROOM_HEIGHT - 0.9, 0.004], { at: [0, (ROOM_HEIGHT + 0.9) / 2, -HALF_DEPTH + 0.003], color: BLUE, visualOnly: true, unlined: true })],
  });

  // The booth on its pivot, its doorway facing the open cupboard; the treadle, the door and the catch.
  const turn = deg(variant.turn), start = doorwayAt({ corner: variant.ball });
  const startDegrees = (start * 180) / Math.PI;
  const booth = r.body({ name: 'booth', at: [0, 0, 0], rot: [0, startDegrees, 0], mass: 120, parts: [...boothParts(), ...liningParts(), ...flagHousingParts(), ...barParts({ turn: variant.turn, start })] });
  const pivot = r.hinge(r.room, booth, {
    name: 'booth pivot', at: [0, DECK.top, 0], axis: [0, 1, 0], limits: turn > 0 ? [0, turn] : [turn, 0],
    stiffness: 8000, damping: 3000, maxForce: 2000,
  });
  const treadle = r.body({ name: 'treadle', at: [0, FLOOR_TOP, 0], rot: [0, startDegrees, 0], mass: 0.4, color: COLOURS.boothInside, parts: treadleParts() });
  const treadleSlide = r.slide(booth, treadle, {
    name: 'treadle slide', at: [0, FLOOR_TOP, 0], axis: [0, 1, 0], limits: [-TREADLE.travel, 0], notches: { at: [0], hold: TREADLE.hold },
    stiffness: 60000, damping: 3000,
  });
  const door = r.body({ name: 'booth door', at: [0, 0, 0], rot: [0, startDegrees + (DOOR_OPEN * 180) / Math.PI, 0], mass: 15, parts: doorParts() });
  const doorHinge = r.hinge(booth, door, { name: 'booth door hinge', at: [0, 1.3, 0], axis: [0, 1, 0], limits: [-DOOR_OPEN, 0], stiffness: 3000, damping: 800, maxForce: 200 });
  const catchY = WEIGHT.start - WEIGHT.half - CATCH.thickness / 2;
  const catchX = (CATCH.inner + CATCH.reach) / 2;
  const dog = r.body({ name: 'catch', at: [catchX, catchY, 0], mass: 4, color: COLOURS.brass, parts: [part.box([CATCH.reach - CATCH.inner, CATCH.thickness, 0.04])] });
  const catchSlide = r.slide(booth, dog, { name: 'catch slide', at: [catchX, catchY, 0], axis: [-1, 0, 0], limits: [0, CATCH.travel], stiffness: 5000, damping: 400, maxForce: 300 });

  // The clockwork: the weight on its guides, and the fixed parts.
  const weight = r.body({ name: 'weight', at: [0, WEIGHT.start, 0], mass: WEIGHT.mass, parts: weightParts() });
  const fall = r.slide(r.room, weight, { name: 'weight fall', at: [0, WEIGHT.start, 0], axis: [0, -1, 0], limits: [0, FALL.total], friction: WEIGHT.friction });
  r.body({ name: 'clockwork', at: [0, 0, 0], fixed: true, parts: clockworkParts() });

  // The booth turns as the weight goes down the twisted stretch; the door shuts as the treadle goes down and opens over
  // the weight's last stretch; the catch draws back into the bar as the door shuts.
  r.couple(fall, pivot, turn / FALL.twist, (-turn * FALL.beforeTwist) / FALL.twist);
  r.mix(doorHinge, [[treadleSlide, DOOR_PER_TREADLE], [fall, DOOR_PER_FALL]], DOOR_BIAS);
  r.couple(doorHinge, catchSlide, -CATCH.travel / DOOR_OPEN);

  // The turning flags go once round with the weight down the twisted stretch, not with the booth, so they swing alike
  // in every variant. Their limits, a whole turn apart, are held by the core, which keeps a follower's aim inside them:
  // at rest, before and after, each hangs at one of them unpressed.
  for (const [index, heading] of FLAG.headings.entries()) {
    const [x, z] = along({ heading: start + deg(heading) });
    const pivotAt: Vec3 = [x * FLAG_PLANE, FLAG.pivot, z * FLAG_PLANE];
    const flag = r.body({ name: `turning flag ${index + 1}`, at: pivotAt, rot: [0, startDegrees + heading, 0], mass: 0.5, parts: flagParts() });
    const flagHinge = r.hinge(booth, flag, {
      name: `turning flag ${index + 1} hinge`, at: pivotAt, axis: [x, 0, z], limits: [0, 2 * Math.PI], stiffness: 100, damping: 2, maxForce: 5,
    });
    r.couple(fall, flagHinge, FLAG_PER_FALL, -FLAG_PER_FALL * FALL.beforeTwist);
  }

  // The cupboards: each door and shelf follows its bolt, a shelf held level once another cupboard's tell-tale is out,
  // each pin rises as the weight falls and is held down by the treadle, and the door standing open is shut as the booth
  // turns.
  const cupboards = CORNERS.map((corner) => cupboard(r, { corner, open: corner === variant.ball }));
  for (const [index, { door: cupboardDoor, bolt, pin, shelfHinge, open }] of cupboards.entries()) {
    const others = cupboards.filter((_, other) => other !== index).map((other): [JointRef, number] => [other.tally, -SHELF_HELD_PER_TALLY]);
    r.mix(shelfHinge, [[bolt, SHELF_PER_BOLT], ...others]);
    if (open) r.mix(cupboardDoor, [[pivot, -DOOR.open / turn], [bolt, DOOR_PER_BOLT]]);
    else r.couple(bolt, cupboardDoor, DOOR_PER_BOLT);
    r.mix(pin, [[fall, PIN.free / FALL.total], [treadleSlide, PIN.free / TREADLE.travel]]);
  }

  // The ball, on the shelf of the cupboard whose door stands open.
  const frame = cornerFrame({ corner: variant.ball });
  const ball = r.ball({
    name: 'ball', at: inRoom({ frame, at: [0, SHELF.top + BALL.radius, BALL_AT] }), radius: BALL.radius, mass: BALL.mass,
    color: COLOURS.ball, linearDamping: 0.3, angularDamping: 0.6,
  });
  r.goal((sim: SimView) => sim.position(ball.id)[1] < 0.2);
}

/** A cupboard in its corner, its door built standing open or shut, with its door, bolt, pin and shelf. */
function cupboard(r: Builder, { corner, open }: { corner: Corner; open: boolean }): { door: JointRef; bolt: JointRef; pin: JointRef; shelfHinge: JointRef; tally: JointRef; open: boolean } {
  const frame = cornerFrame({ corner });
  const body = r.body({ name: `${corner} cupboard`, at: [frame.middle[0], 0, frame.middle[1]], rot: [0, frame.yaw, 0], fixed: true, parts: cupboardParts() });
  const right = directionInRoom({ frame, direction: [1, 0, 0] });

  // The door, hinged at the opening's left edge, opening outward: a turn about the downward axis.
  const hingeAt = inRoom({ frame, at: [OPENING.left, (CUPBOARD.plinth + CUPBOARD.head) / 2, 0] });
  const width = OPENING.right - OPENING.left - 2 * DOOR.clearance, height = CUPBOARD.head - CUPBOARD.plinth - 2 * DOOR.clearance;
  const doorBody = r.body({
    name: `${corner} door`, at: hingeAt, rot: [0, frame.yaw - (open ? (DOOR.open * 180) / Math.PI : 0), 0], mass: 6, color: COLOURS.cupboardDoor,
    parts: [part.box([width, height, DOOR.thickness], { at: [DOOR.clearance + width / 2, 0, -DOOR.thickness / 2] })],
  });
  const door = r.hinge(body, doorBody, {
    name: `${corner} door hinge`, at: hingeAt, axis: [0, -1, 0], limits: open ? [-DOOR.open, 0] : [0, DOOR.open],
    stiffness: 2000, damping: 300, maxForce: 60,
  });

  // The bolt: a bar on the jamb, its left end at the door's edge, its knob standing out; drawn to the right, clicked.
  // Swept for contact as it moves, so it cannot jump the pin, and stronger than the robot's push.
  const boltAt = inRoom({ frame, at: [BOLT.restLeft + BOLT.length / 2, BOLT.y, 0.0125] });
  const boltBody = r.body({
    name: `${corner} bolt`, at: boltAt, rot: [0, frame.yaw, 0], mass: 2, color: COLOURS.brass, ccd: true,
    parts: [part.box([BOLT.length, 0.02, 0.015]), part.box([BOLT.knob, 0.04, 0.04], { at: [BOLT.knobAt, 0, 0.0175] })],
  });
  const bolt = r.slide(body, boltBody, {
    name: `${corner} bolt slide`, at: boltAt, axis: right, stops: [0, BOLT.travel], maxForce: 200,
    handle: { name: `${corner} bolt`, at: [BOLT.knobAt, 0, 0.04], normal: [0, 0, 1], look: 'slide' },
  });
  r.handle(doorBody, bolt, { name: `${corner} door`, sign: 1, at: [DOOR.clearance + width - 0.08, 0, 0], normal: [0, 0, 1], look: 'grip' });

  // The pin, standing in front of the knob until the weight is down and the booth's floor empty.
  const pinAt = inRoom({ frame, at: [boltPinX(), BOLT.y - 0.015 + PIN.length / 2, PIN.out] });
  const pinBody = r.body({ name: `${corner} pin`, at: pinAt, mass: 0.5, color: COLOURS.iron, parts: [part.cylinder(PIN.radius, PIN.length)] });
  const pin = r.slide(body, pinBody, { name: `${corner} pin slide`, at: pinAt, axis: [0, 1, 0], limits: [0, PIN.free], stiffness: 5000, damping: 300, maxForce: 200 });

  // The tell-tale, just past the bolt's right end: pushed out by the bolt, held out by its ratchet.
  const tallyAt = inRoom({ frame, at: [BOLT.restLeft + BOLT.length + TALLY.gap + TALLY.width / 2, BOLT.y, 0.0125] });
  // Out, it is a wrong cupboard's (the ball's opened is the end): only the reset takes it in, so a hint says to hold R.
  const tallyBody = r.body({
    name: `${corner} tell-tale`, at: tallyAt, rot: [0, frame.yaw, 0], mass: 0.1, color: COLOURS.tally, astray: TALLY.astray,
    parts: [part.box([TALLY.width, 0.03, 0.015])],
  });
  const tally = r.slide(body, tallyBody, { name: `${corner} tell-tale slide`, at: tallyAt, axis: right, limits: [0, TALLY.travel], friction: 2, ratchet: { dir: 1 } });

  // The shelf, hinged along its front edge, its back lifting: it lies level on its stop under its own weight, and tips
  // the ball forward out of the door.
  const shelfAt = inRoom({ frame, at: [0, SHELF.top, SHELF.front] });
  const depth = SHELF.front - SHELF.back;
  const shelfOutline: Vec3[] = [];
  for (const [x, z] of [[-SHELF.backHalf, -depth], [SHELF.backHalf, -depth], [SHELF.frontHalf, 0], [-SHELF.frontHalf, 0]]) {
    for (const y of [-SHELF.thickness, 0]) shelfOutline.push([x, y, z]);
  }
  const shelf = r.body({
    name: `${corner} shelf`, at: shelfAt, rot: [0, frame.yaw, 0], mass: 2, color: COLOURS.cupboard,
    parts: [
      part.hull(shelfOutline),
      part.box([2 * SHELF.backHalf, SHELF.lip, SHELF.lip], { at: [0, SHELF.lip / 2, -depth + SHELF.lip / 2] }),
      // A low rail in front of the ball, which holds it until the shelf tips past 18 degrees.
      part.box([0.5, SHELF.cradle, 0.01], { at: [0, SHELF.cradle / 2, BALL_AT - SHELF.front + 0.035] }),
    ],
  });
  const shelfHinge = r.hinge(body, shelf, { name: `${corner} shelf hinge`, at: shelfAt, axis: right, limits: [0, SHELF.tip], stiffness: 1500, damping: 200, maxForce: 30 });
  return { door, bolt, pin, shelfHinge, tally, open };
}

/**
 * Rules that skip the room's idea, in the player's own frame (the doorway its reference, since the view turns with the
 * booth), swept over their parameters in 1-degree steps: with b the ball's cupboard's bearing clockwise of the doorway
 * before the ride and every cupboard's after it, all seen from the booth's middle, the aim is A (after the ride alone,
 * from nothing), b + c (a constant turn), m - b (a reflection) or b (the trap), and the cupboard nearest it is opened.
 * No parameter of any family may open two variants, and the trap none. The second nearest cannot be held so at every
 * parameter (see the header); it is held, with the third and fourth, at the plain ones, every 45 degrees. And: each
 * answer in a quarter of its own after the ride, no two turns half a turn apart, and every door ending off square the
 * same way, facing a long wall. Returns what fails; the build throws if anything does.
 */
function rulesThatSkipIt(): string[] {
  const around = (degrees: number) => ((degrees % 360) + 360) % 360;
  const apart = (first: number, second: number) => Math.min(around(first - second), around(second - first));
  const headingOf = ({ corner }: { corner: Corner }) => { const { middle: [x, z] } = cornerFrame({ corner }); return (trig.atan2(-z, x) * 180) / Math.PI; };
  const seen = VARIANTS.map((variant) => {
    const before = (doorwayAt({ corner: variant.ball }) * 180) / Math.PI, after = before + variant.turn;
    const bearings = Object.fromEntries(CORNERS.map((corner) => [corner, around(after - headingOf({ corner }))])) as Record<Corner, number>;
    return { variant, b: around(before - headingOf({ corner: variant.ball })), after, bearings };
  });
  /** The k-th nearest cupboard to an aim (k from 0), after the ride. */
  const nearest = ({ bearings, aim, k }: { bearings: Record<Corner, number>; aim: number; k: number }) =>
    [...CORNERS].sort((first, second) => apart(bearings[first], aim) - apart(bearings[second], aim))[k];
  const families: { name: string; aimOf: (b: number, parameter: number) => number }[] = [
    { name: 'an aim after the ride, A', aimOf: (_b, parameter) => parameter },
    { name: 'a constant turn, b + c', aimOf: (b, parameter) => b + parameter },
    { name: 'a reflection, m - b', aimOf: (b, parameter) => parameter - b },
  ];
  const problems: string[] = [];
  const opened = ({ aimOf, parameter, k }: { aimOf: (b: number, parameter: number) => number; parameter: number; k: number }) =>
    seen.filter(({ variant, b, bearings }) => nearest({ bearings, aim: around(aimOf(b, parameter)), k }) === variant.ball).map(({ variant }) => VARIANTS.indexOf(variant));
  for (const { name, aimOf } of families) {
    for (let parameter = 0; parameter < 360; parameter += 1) {
      const opens = opened({ aimOf, parameter, k: 0 });
      if (opens.length > 1) problems.push(`${name} at ${parameter}: the nearest opens v${opens.join(' and v')}`);
    }
    for (let parameter = 0; parameter < 360; parameter += 45) for (let k = 1; k < 4; k++) {
      const opens = opened({ aimOf, parameter, k });
      if (opens.length > 1) problems.push(`${name} at ${parameter}: the ${['second', 'third', 'fourth'][k - 1]} nearest opens v${opens.join(' and v')}`);
    }
  }
  const trapped = opened({ aimOf: (b) => b, parameter: 0, k: 0 });
  if (trapped.length) problems.push(`the trap opens v${trapped.join(' and v')}`);
  const quarters = seen.map(({ variant, bearings }) => Math.floor(bearings[variant.ball] / 90));
  if (new Set(quarters).size < seen.length) problems.push(`answers in quarters ${quarters.join(', ')} after the ride`);
  for (const [index, { variant }] of seen.entries()) for (const other of seen.slice(index + 1)) {
    if (apart(variant.turn, other.variant.turn) === 180) problems.push(`turns ${variant.turn} and ${other.variant.turn} a half turn apart`);
  }
  const offs = seen.map(({ after }) => ((((around(after) % 90) + 135) % 90) - 45));
  if (offs.some((off) => Math.abs(off) < 1) || new Set(offs.map(Math.sign)).size > 1) problems.push(`doors off square by ${offs.map((off) => off.toFixed(1)).join(', ')}`);
  if (seen.some(({ after }) => apart(after, 90) > 45 && apart(after, 270) > 45)) problems.push('a door ends facing a short wall');
  return problems;
}
{
  const problems = rulesThatSkipIt();
  if (problems.length) throw new Error(`Spun room: rules that skip it: ${problems.slice(0, 6).join('; ')}${problems.length > 6 ? `; and ${problems.length - 6} more` : ''}`);
}

/** Where the solution stands to see out of the doorway once the booth has turned: 1.6 m out along its heading. */
const outside = ({ variant }: { variant: Variant }): [number, number] => {
  const [x, z] = along({ heading: doorwayAt({ corner: variant.ball }) + deg(variant.turn) });
  return [1.6 * x, 1.6 * z];
};

/** A point (x, z) in the booth's frame as it starts (its doorway along +x), in the room's. */
const fromBooth = ({ variant, at }: { variant: Variant; at: [number, number] }): [number, number] => {
  const heading = doorwayAt({ corner: variant.ball });
  return [at[0] * trig.cos(heading) + at[1] * trig.sin(heading), -at[0] * trig.sin(heading) + at[1] * trig.cos(heading)];
};

/**
 * Where the player starts: beside the booth, between it and the front wall, facing the right short wall. A straight
 * walk from here to the booth's middle meets its wall in every variant; the solution walks round to before the doorway
 * first, by a point beside the booth where a straight walk there would meet it.
 */
const START: [number, number] = [-0.3, 1.85];
const BEFORE_THE_DOOR: [number, number] = [1.7, 0.3];
/** How near the booth's axis a straight walk may pass (metres): its deck's radius and the robot's half width, and some. */
const CLEAR_OF_THE_BOOTH = 1.45;
/** The walks from the start to before the doorway: straight, or by a point 1.95 m out where that would meet the booth. */
function toTheDoor({ variant }: { variant: Variant }): [number, number][] {
  const to = fromBooth({ variant, at: BEFORE_THE_DOOR });
  const d = [to[0] - START[0], to[1] - START[1]];
  const t = Math.max(0, Math.min(1, -(START[0] * d[0] + START[1] * d[1]) / (d[0] ** 2 + d[1] ** 2)));
  const nearest = [START[0] + t * d[0], START[1] + t * d[1]];
  const reach = trig.hypot(nearest[0], nearest[1]);
  if (reach >= CLEAR_OF_THE_BOOTH) return [to];
  return [[(1.95 * nearest[0]) / reach, (1.95 * nearest[1]) / reach], to];
}

export default defineRoom<Variant>({
  id: 'spun-room',
  number: 270,
  title: 'Spun room',
  group: 'Finding the way',
  abilities: ['embodiment', 'spatial-cognition', 'memory'],
  goal: 'Get the ball out of its cupboard.',
  notes: 'The booth\'s floor sinks under the robot and slides its door shut; the weight over the booth then runs down its twisted bar, turning the booth with it (the yellow flags inside swing round while it turns), and opens the door again. The cupboards\' bolts draw only once the weight is down and nothing stands on the booth\'s floor. A bolt drawn pushes out its red tell-tale, which stays out until the room is reset, and while any other cupboard\'s tell-tale is out a shelf stays level.',
  palette: 'twilight',
  size: [2 * HALF_WIDTH, ROOM_HEIGHT, 2 * HALF_DEPTH],
  spawn: { at: START, look: [3.5, 1.1, 0] },
  body: true,
  turnsWithRide: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    ...toTheDoor({ variant }).map((at) => ({ walk: at })),
    { walk: fromBooth({ variant, at: [0.1, 0] }) },
    { wait: 14 },
    { walk: outside({ variant }) },
    { click: `${variant.ball} bolt`, times: 1 },
  ],
  build,
});
