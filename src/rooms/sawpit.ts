//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sawpit: a tool made by putting two pieces together, in a sawyer's shed where the robot's own reach stops at an
// arm's length, and where a pole set into another's ferrule is carried and thrust with it as one tool.
//
// The scene. A shed 7 m wide: the door and a porch at the front, on the room's own floor; four steps of 24 cm, then a
// timber deck 96 cm up; and across the back, wall to wall, the sawpit, 3 m across and down to the room's floor, railed
// along the deck's edge (a top bar 62 cm up and a middle bar 34 cm up, too high to step over or under). Beyond it a
// narrow far deck, with a squared log on it and the pit saw on the back wall, out of reach. On a post at the pit's far
// edge hangs a key box, an oak back board with two cheeks and a roof standing 40 cm out from it, its mouth 28 cm
// across, open below; at its back the key ring, an iron ring 22 cm across inside with two keys on it, on a level nail
// whose collar holds it 3.5 cm off the board. Under the box a wooden chute on a trestle in the pit slopes down across
// the pit, a little to the right, to its closed end just past the rail. The tray stands on a crate by the door. On the
// right wall the boat hook lies on two pegs, its iron crook hanging down, and over the window there a curtain rod lies
// in two iron loops; on the left wall a broom and, higher and nearer the pit, a mop lie in loops, and a rake on two
// pegs under them. One of the three poles ends in a brass ferrule, the one brass thing on any of the tools.
//
// The crux: making the tool. The robot reaches 90 cm round its upright (reach { out: 0.9, up: 2.2 }), and at the rail
// the ring is 3.28 m out from it, so nothing takes it by hand. A tool is held 48 cm ahead of the eye and thrust 50 cm
// (a metre with Shift). The boat hook, 1.35 m from where it is held to its crook, gets 1.85 m from the hand (2.35 m),
// and the ring's front is 2.74 m from the nearest a hand comes at the rail: 39 cm short at its longest, and short of
// the box's mouth. The poles are 1.4 m. Set into the ferrule, the boat hook makes one tool, held at the pole's head,
// its crook 2.74 m from the hand: 3.24 m with a stroke. Hooked into the box and through the ring (a right click aimed
// into its hole), the crook comes up against the back board; the pull's dip lets it drop behind the ring's lowest bar,
// and drawing back it lifts the ring off the nail and carries it out of the box, where it drops into the chute and
// slides to its end, past the rail and in reach. The joined tool's pole goes only into a rack, so it goes back into the
// loops to free the hands; then the ring is taken and set in the tray.
//
// The trap and the distractors. The trap is the boat hook alone over the rail: it touches nothing, and the player is
// told it is too far to reach. The rake is long enough (its head 2.46 m from where it is held, 3.46 m with a long
// stroke), but its head is 44 cm across and the key box's mouth 28 cm, with the ring 35 cm inside: aimed straight in,
// the head stops on the cheeks; slanted in from along the rail, as far round as the rake reaches the box (46 degrees),
// at most part of the head goes in, never as deep as the ring. Its teeth pass over the ring, failing for a reason that
// shows. The poles alone are shorter than the boat hook. A pole without the ferrule takes nothing (its end
// is plain wood, or the curtain rod's a wooden finial), and the boat hook goes only onto its pegs, into the loops or
// into the ferrule, so put at a plain end it stays in the hand ("only in its place"); turned crook first at the
// ferrule, it is refused as the wrong way round.
//
// Variants: which pole carries the ferrule, so that each variant's join is a put into a seat on a different piece.
//   v0  the broom, the lower on the left wall: its handle ends in brass
//   v1  the mop, above it and 70 cm nearer the pit
//   v2  the curtain rod over the window on the right wall, at its end nearer the pit
// The ring, the box, the chute, the boat hook, the rake and the three poles are alike in all three, with one ferrule in
// each. Told apart by looking, at where the brass is. No variant's join is made in another: the ferrules stand 70 cm
// apart or more, further than a seat catches a put (12 cm across, 60 cm up or down), so the boat hook put at another
// variant's join point is refused, and the pole there taken is 1.4 m long.
//
// Choices:
// - The pit is 3 m across, so that the boat hook alone (1.4 m) falls a clear 39 cm short: the ring is 3.28 m out from
//   the rail.
// - The chute: a pull draws a tool back level to where its stroke started, or a stroke's length if that is more
//   (Tools.nextLeg), so no hook, however long, brings what it catches more than a metre back: the ring comes off its
//   nail and out of the box, and the chute carries it the rest of the way.
// - A ferrule on the boat hook's butt with the broom's end going into it would be, as a joined tool is held by the
//   piece the seat is on, a seat on the broom's end taking the boat hook: the same seat and the same put
//   as v0, only the brass drawn on the other piece. So v1's ferrule is on a third pole, the mop. The ring hangs in the
//   same place in all three: the chute must lie under it, and the join is what differs.
// - The key box is what the rake fails on, and what a hint lights for the hook (below).
// Abilities: out-of-the-box (a broom, a mop or a curtain rod made the handle of a boat hook) and
// embodiment (the robot's own reach is what the room is measured against: where it stands at the rail, what its arm
// takes, and how far a tool goes from its hand).
//
// How it is built.
// - Every tool dips 15 cm on a pull (tool: { drop: 0.15 }), and the joined tool takes the held pole's numbers. The
//   crook is an L at the very end of the boat hook, 1.2 cm thick with a toe 2.4 cm back, all of it inside the 3.5 cm
//   between the board and the ring's back, and it hangs 4.5 cm below the shaft. Shaft and crook go through the hole
//   with the shaft from about 6 cm below the hole's middle to 6 cm above it and 4 cm either side; the dip drops the
//   crook behind the lowest bar, or the shaft onto it. A barb reaching 5 cm back would land on the lowest bar and
//   slide over it; with the ring's hole 18 cm across the window would be half as wide.
// - The ring hangs on a level nail. Tilted up 6 degrees, so that the ring lay against the collar, it would rock on the
//   nail by a few millimetres a second and the room would never come to rest.
// - The key box is deep and close because the rake comes at it slanted. Hung free, the ring would be swung edge on, off
//   its nail and onto a rake's head thrust past its side. Cheeks 10 cm deep round a 30 cm
//   mouth would stop that, but not the head's end slanting in past a cheek from 1 m along the rail, through the ring's
//   hole, and on the way back dragging it off the nail and out over the chute (the left cheek's inner front
//   edge, 7 cm above the ring's middle, from 0.85 to 1.15 m right of it). So no part of the head reaches the ring: a
//   mouth of 28 cm (the ring is 25.4 cm outside) and 40 cm deep, and a roof, since a head 44 cm across slanted at up
//   to 46 degrees spans more than 28 cm, so its leading part goes in no more than about 33 cm, and the ring's front
//   is 35 cm in. The rake is short enough that it reaches the box from no further round than that.
// - Since nothing but the joined hook reaches the ring, the chute's mouth is under the box: a ring knocked off the nail
//   as well as one carried out goes down the chute.
// - The tools go down only onto their pegs and into the racks (seatsOnly 'strict'), a seat at the pegs and at each pair
//   of loops, each taking any of the three poles or the boat hook, welded. A pole lying on the deck props the boat
//   hook's crook into the floor, so the ferrule would refuse it there, and a player would take the ferrule for one that
//   does not fit; rested in the loops rather than welded, a joined tool would creep 0.5 to 2 cm a minute; and the boat
//   hook, free, put at a plain end or crook first at the ferrule would drop into the pit.
// - A tool goes back from 0.5 to 0.95 m off the wall. Further, it is too far; nearer, the robot's own body stands where
//   the boat hook, the broom or the mop lies (the curtain rod is over its head). A click held there says why it does
//   not go (the core's, see Player.holdPuts and `robot in the way`). The pegs stand out 1.5 cm past the hook's face: at
//   16 cm a click held on a peg's end would make a stroke, and from four places the hook goes back from, 29 to 38 per
//   cent of aims on the pegs would put it nowhere; at 1.5 cm, 3 to 10 per cent.
// - The ferrule is the only brass on any pole: with brass finials on the curtain rod, or the broom's bristles nearly
//   the colour, every variant would show brass somewhere from the steps.
// - The chute is slick (friction 0.05): the ring is at its end 2.2 s after the stroke ends, 3.5 s after it begins.
// - The hook's line goes through the ring's hole, so a hint lights what it reaches, the key box: "Right-click to hook
//   with what you carry at the lit part". Hung free, the post behind it would be lit, and a stroke aimed at the post
//   above the ring would often lose the ring into the pit.
//
// Each variant left alone is still and stays shut; its solution opens it, and no variant's solution opens another. The
// hook pulled through the ring brings it down the chute from most aims through the hole, a push, which does not dip,
// seldom; the misses are at the hole's lower corners and mostly leave the ring on its nail, now and then flinging it
// into the pit. The boat hook alone never touches the ring. The rake, from anywhere along the rail, at any aim across
// the box's mouth or round the cheek's inner front edge, pushed or pulled, short or long, never moves the ring.
//
// Known, and left: the boat hook alone is refused as too far and never
// touches the ring with the refusal off; the ferrule refuses the hook turned round and the rake; nothing joins three
// pieces; the ring across the pit is too far to take.
//
// No rake stroke, with the too-far refusal or without, moves the ring: the head slides along a cheek's outer face,
// past the box's side, behind the board by the post, under the box or over its roof, and touches the ring none of
// those ways; the aim line fixes the tool's angle. Nor does a boat-hook or curtain-rod stroke move it. At the ferrule
// 23 of 24 quarter turns are refused; round each pole's end the boat hook is taken only at the variant's own ferrule.
// The rake laid as a ramp never lifts the robot off the deck. v1's and v2's ferrules show in the starting view; v0's
// broom ferrule is just out of frame there, small when turned to. Odd and harmless: the rake stood on end can be put
// on the pit's floor, and stands balanced on its head on the rail's top bar.

import { defineRoom, part } from '../core/builder.ts';
import { eulerOf, quatAxisAngle, quatMul, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [7, 4.2, 9.4];
const HALF_X = SIZE[0] / 2, HALF_Z = SIZE[2] / 2;
/** The shed's timber floor round the pit, four steps up from the porch by the door. */
const DECK = 0.96;
const STEP = 0.24, STEPS = 3;
/** Where the steps up from the porch begin, and where the deck begins at their top. */
const STEP_FRONT = 2.9, STEP_TREAD = 0.32, DECK_FRONT = STEP_FRONT - STEPS * STEP_TREAD;
/** The pit, across the shed from wall to wall, its floor the room's own. */
const PIT_NEAR = -0.9, PIT_FAR = -3.9;
/** The rail along the pit's near edge: posts, a top bar and a middle bar, too high to step over or under. */
const RAIL_Z = PIT_NEAR + 0.03;
const RAIL_TOP = DECK + 0.62, RAIL_MID = DECK + 0.34, RAIL_POSTS = [-2.7, -0.9, 0.9, 2.7];

/**
 * The post at the pit's far edge, its face on the edge, and a key box on it: an oak back board with a nail in it, a
 * cheek each side and a roof, standing 40 cm out, open in front and below, its mouth 28 cm across.
 */
const POST_X = 0, POST = 0.14, BOARD_THICK = 0.01, BOX_HALF = 0.16, CHEEK = 0.02, CHEEK_OUT = 0.4, BOX_TALL = 0.36;
/** The nail, level, its top NAIL_Y up, NAIL_OUT long from the board, with a collar COLLAR long at its root. */
const NAIL_Y = DECK + 1.58, NAIL_OUT = 0.08, NAIL = 0.016, COLLAR = 0.035;
/** The key ring: an iron octagon round a hole 22 cm across, hung on the nail against its collar. */
const RING_IN = 0.11, RING_BAR = 0.016, RING_THICK = 0.012;
const BOARD_FACE = PIT_FAR + BOARD_THICK;
const RING_AT: Vec3 = [POST_X, NAIL_Y - RING_IN + 0.001, BOARD_FACE + COLLAR + RING_THICK / 2 + 0.001];

/** The chute: from its upper end under the key box down across the pit to its lower end past the rail. */
const CHUTE_UP: Vec3 = [POST_X, DECK + 1.0, PIT_FAR + 0.02];
const CHUTE_LOW: Vec3 = [POST_X + 0.7, DECK + 0.55, RAIL_Z - 0.16];
const CHUTE_W = 0.36, CHUTE_SIDE = 0.1;

/** Every tool's numbers: a pull dips it 15 cm, so a hook through the ring drops behind its lowest bar. */
const TOOL = { drop: 0.15 };
/** The boat hook: held 5 cm up from its butt, its iron crook's face 1.35 m ahead of that. */
const HOOK_TIP = 1.35, HOOK_THICK = 0.03;
/** The three poles the boat hook may go on: held at their heads, 1.4 m long, the hook's grip 1.39 m along one. */
const POLE = 1.4, SEAT_ON_POLE = 1.39, POLE_THICK = 0.036;
/** The rake: held 5 cm up from its butt, its head 2.4 m on. */
const RAKE = 2.4, RAKE_THICK = 0.036;

/** The ferrule is the one brass thing on any pole or tool. */
const WOOD = '#a77b4f', DARK = '#6e4c2e', IRON = '#4a4a50', BRASS = '#e8b030', PALE = '#d2b48c', EARTH = '#6f5236';
const BRISTLE = '#3e3428', MOP = '#e8e0d0', GLASS = '#cfe3ee';

type Holder = 'broom' | 'mop' | 'curtain rod';
interface Variant { holder: Holder }
const VARIANTS: Variant[] = [{ holder: 'broom' }, { holder: 'mop' }, { holder: 'curtain rod' }];

/**
 * Along the left wall the broom and the mop lie in iron loops, their heads toward the steps, the mop higher and 70 cm
 * nearer the pit, so that their ends are further apart than a seat catches a put; on the right, the curtain rod lies in
 * two loops over the window.
 */
const OFF_WALL = 0.08;
const RACKED: Record<Holder, Vec3> = {
  broom: [-HALF_X + OFF_WALL, DECK + 0.8, 1.85],
  mop: [-HALF_X + OFF_WALL, DECK + 1.35, 1.15],
  'curtain rod': [HALF_X - OFF_WALL, DECK + 2.05, 0.48],
};
/** Where the robot stands beside each pole's rack to set the boat hook into its end, and to put it back. */
const BESIDE: Record<Holder, [number, number]> = { broom: [-2.85, 0.75], mop: [-2.85, 0.05], 'curtain rod': [2.95, -0.5] };
/** Where the boat hook's origin goes, set into the ferrule of a pole lying in its loops. */
const seatAt = (holder: Holder): Vec3 => {
  const [x, y, z] = RACKED[holder];
  return [x, y, z - SEAT_ON_POLE];
};
const HOOK_AT: Vec3 = [HALF_X - OFF_WALL, DECK + 1.1, 1.9];
/**
 * The boat hook's pegs, out from the wall to 1.5 cm past its face. At 16 cm their ends stood 6.5 cm in front of it, too
 * far for a put aimed at them to reach the room the hook fills, and a click held on a peg's end made a stroke.
 */
const PEG_OUT = OFF_WALL + HOOK_THICK / 2 + 0.015;
const RAKE_AT: Vec3 = [-HALF_X + 0.12, DECK + 0.3, -0.55];

/** The tray by the door, on a crate on the porch: its floor's middle, and inside it. */
const TRAY_AT: Vec3 = [-2.75, 0.72, 4.3];
const TRAY: Vec3 = [0.44, 0.06, 0.36];

/** Where the solution stands at the rail to hook the ring, and where it aims: through the ring's middle. */
const STAND: [number, number] = [0, -0.58];
const AIM: Vec3 = [RING_AT[0], RING_AT[1] + 0.01, PIT_FAR];

/** A rod along x, `length` long from `from`, `thick` across. */
const rod = ({ from, length, thick, color }: { from: number; length: number; thick: number; color?: string }): PartDef =>
  part.box([length, thick, thick], { at: [from + length / 2, 0, 0], color });
/** A cylinder along x, its middle at `x`. */
const collar = ({ x, radius, length, color }: { x: number; radius: number; length: number; color: string }): PartDef =>
  part.cylinder(radius, length, { rot: [0, 0, 90], at: [x, 0, 0], color });

/** The ring's parts: an octagon of bars round a hole RING_IN from its middle to each side's inner face, and two keys. */
function ringParts(): PartDef[] {
  const parts: PartDef[] = [];
  const side = 2 * (RING_IN + RING_BAR) * trig.tan(Math.PI / 8) + 0.004;
  for (let k = 0; k < 8; k++) {
    const angle = (k * Math.PI) / 4, radius = RING_IN + RING_BAR / 2;
    parts.push(part.box([side, RING_BAR, RING_THICK], {
      at: [radius * trig.sin(angle), radius * trig.cos(angle), 0], rot: [0, 0, (-angle * 180) / Math.PI], color: IRON,
    }));
  }
  // Two keys hanging on its lowest bar, only drawn.
  for (const [x, turn] of [[-0.03, 8], [0.035, -12]]) {
    const keyParts = { rot: [0, 0, turn] as Vec3, color: '#8a7a50', visualOnly: true };
    parts.push(part.box([0.012, 0.09, 0.006], { ...keyParts, at: [x, -RING_IN - 0.05, 0] }));
    parts.push(part.box([0.03, 0.026, 0.006], { ...keyParts, at: [x, -RING_IN - 0.01, 0] }));
    parts.push(part.box([0.02, 0.012, 0.006], { ...keyParts, at: [x + 0.012, -RING_IN - 0.085, 0] }));
  }
  return parts;
}

/** A square iron loop from the wall round a pole lying along z, its axis at `at`; `side` -1 for the left wall. */
function loop({ at, side, inner }: { at: Vec3; side: number; inner: number }): PartDef[] {
  const strap = 0.012, half = inner / 2 + strap / 2, across = inner + 2 * strap;
  const reach = Math.abs(side * HALF_X - at[0]) + half + strap / 2;
  const middle = side * (HALF_X - reach / 2);
  return [
    part.box([reach, strap, 0.03], { at: [middle, at[1] - half, at[2]] }),
    part.box([reach, strap, 0.03], { at: [middle, at[1] + half, at[2]] }),
    part.box([strap, across, 0.03], { at: [at[0] - side * half, at[1], at[2]] }),
  ];
}

/** A body's rot (degrees) that rolls it `roll` degrees about its own x axis and then turns it `heading` degrees about the vertical. */
const lying = ({ heading, roll }: { heading: number; roll: number }): Vec3 =>
  eulerOf({ turn: quatMul(quatAxisAngle([0, 1, 0], (heading * Math.PI) / 180), quatAxisAngle([1, 0, 0], (roll * Math.PI) / 180)) });

export default defineRoom<Variant>({
  id: 'sawpit',
  number: 299,
  title: 'Sawpit',
  group: 'Tools and reach',
  abilities: ['embodiment', 'out-of-the-box'],
  goal: 'Get the key ring into the tray by the door.',
  palette: 'meadow',
  size: SIZE,
  notes: 'Your robot is solid here. It reaches only about 90 cm round it, from just below its feet to 2.2 m above them; a tool goes further, out from the hand, below and to the right of the eye, toward what the crosshair is on. A pull reaches out, dips and draws back. A piece dropped into the pit is lost until the room is reset. The boat hook, the broom, the mop and the curtain rod go only onto the pegs and into the loops on the walls.',
  spawn: { at: [1.2, 3.7], look: [0, 2.0, -3] },
  body: true,
  reach: { out: 0.9, up: 2.2 },
  dressing: { plants: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const seat = seatAt(v.holder), besideHolder = BESIDE[v.holder];
    return [
      { walk: [2.95, 1.3] }, { take: 'boat hook' },
      { walk: besideHolder }, { put: 'boat hook', at: seat }, { take: v.holder },
      { walk: STAND }, { hook: v.holder, stand: STAND, at: AIM },
      { walk: besideHolder }, { put: v.holder, at: RACKED[v.holder] },
      { walk: [0.62, -0.58] }, { take: 'key ring' },
      { walk: [-2.2, 3.85] }, { put: 'key ring', at: [TRAY_AT[0], TRAY_AT[1] + 0.005, TRAY_AT[2]] },
    ];
  },
  build(r, v) {
    // The porch is the room's own floor; the steps and the decks are timber on it, the pit's floor earth.
    for (let step = 1; step <= STEPS; step++) {
      const front = STEP_FRONT - (step - 1) * STEP_TREAD;
      r.box({ name: `step ${step}`, at: [0, (step * STEP) / 2, front - STEP_TREAD / 2], size: [SIZE[0], step * STEP, STEP_TREAD], fixed: true, color: WOOD });
    }
    const nearDepth = DECK_FRONT - PIT_NEAR, farDepth = PIT_FAR + HALF_Z;
    r.box({ name: 'deck', at: [0, DECK / 2, PIT_NEAR + nearDepth / 2], size: [SIZE[0], DECK, nearDepth], fixed: true, color: PALE });
    r.box({ name: 'far deck', at: [0, DECK / 2, -HALF_Z + farDepth / 2], size: [SIZE[0], DECK, farDepth], fixed: true, color: PALE });
    r.box({ name: 'pit floor', at: [0, 0.005, (PIT_NEAR + PIT_FAR) / 2], size: [SIZE[0], 0.01, PIT_NEAR - PIT_FAR], fixed: true, color: EARTH });

    // The rail along the pit's near edge, wall to wall.
    r.body({
      name: 'rail', at: [0, RAIL_TOP, RAIL_Z], fixed: true, color: DARK, parts: [
        ...RAIL_POSTS.map((x) => part.box([0.06, RAIL_TOP - DECK, 0.06], { at: [x, (DECK - RAIL_TOP) / 2, 0] })),
        part.box([SIZE[0], 0.06, 0.06], { at: [0, -0.03, 0] }),
        part.box([SIZE[0], 0.05, 0.04], { at: [0, RAIL_MID - RAIL_TOP, 0] }),
      ],
    });

    // The post at the far edge, with the nail in it, and the key ring on the nail.
    const postHeight = SIZE[1] - DECK;
    r.box({ name: 'post', at: [POST_X, DECK + postHeight / 2, PIT_FAR - POST / 2], size: [POST, postHeight, POST], fixed: true, color: DARK });
    // The key box: its back board behind the ring's hole, with the nail in it, what a hook through the ring comes up
    // against; its cheeks and roof, deep and close, which keep anything wider than its mouth off the ring.
    const boxAt: Vec3 = [POST_X, RING_AT[1] + 0.01, PIT_FAR + BOARD_THICK / 2], nailY = NAIL_Y - NAIL / 2 - boxAt[1];
    const sideOut = BOARD_THICK / 2 + CHEEK_OUT / 2;
    r.body({
      name: 'key box', at: boxAt, fixed: true, color: '#8b6a45', friction: 0.3, parts: [
        part.box([2 * BOX_HALF, BOX_TALL, BOARD_THICK]),
        ...[-1, 1].map((side) => part.box([CHEEK, BOX_TALL, CHEEK_OUT], { at: [side * (BOX_HALF - CHEEK / 2), 0, sideOut] })),
        part.box([2 * BOX_HALF, CHEEK, CHEEK_OUT], { at: [0, BOX_TALL / 2 - CHEEK / 2, sideOut] }),
        part.box([NAIL, NAIL, NAIL_OUT], { at: [0, nailY, BOARD_THICK / 2 + NAIL_OUT / 2], color: IRON }),
        part.box([0.03, 0.03, COLLAR], { at: [0, nailY, BOARD_THICK / 2 + COLLAR / 2], color: IRON }),
        part.box([0.026, 0.026, 0.004], { at: [0, nailY, BOARD_THICK / 2 + NAIL_OUT], color: IRON, visualOnly: true }),
      ],
    });
    const ring = r.body({ name: 'key ring', at: RING_AT, mass: 0.3, carry: true, friction: 0.2, restitution: 0.05, linearDamping: 0.5, angularDamping: 1, parts: ringParts() });

    // The chute, a trough on a trestle in the pit, from under the key box down to just past the rail, closed at both
    // ends.
    const level = trig.hypot(CHUTE_LOW[0] - CHUTE_UP[0], CHUTE_LOW[2] - CHUTE_UP[2]);
    const run = trig.hypot(CHUTE_UP[1] - CHUTE_LOW[1], level);
    const slope = trig.atan2(CHUTE_UP[1] - CHUTE_LOW[1], level), heading = trig.atan2(CHUTE_LOW[0] - CHUTE_UP[0], CHUTE_LOW[2] - CHUTE_UP[2]);
    const chuteMiddle: Vec3 = [(CHUTE_UP[0] + CHUTE_LOW[0]) / 2, (CHUTE_UP[1] + CHUTE_LOW[1]) / 2, (CHUTE_UP[2] + CHUTE_LOW[2]) / 2];
    r.body({
      name: 'chute', at: chuteMiddle, rot: eulerOf({ turn: quatMul(quatAxisAngle([0, 1, 0], heading), quatAxisAngle([1, 0, 0], slope)) }),
      fixed: true, color: WOOD, friction: 0.05, parts: [
        part.box([CHUTE_W + 0.04, 0.02, run], { at: [0, -0.01, 0] }),
        part.box([0.02, CHUTE_SIDE, run], { at: [-(CHUTE_W / 2 + 0.01), CHUTE_SIDE / 2, 0] }),
        part.box([0.02, CHUTE_SIDE, run], { at: [CHUTE_W / 2 + 0.01, CHUTE_SIDE / 2, 0] }),
        part.box([CHUTE_W + 0.04, CHUTE_SIDE, 0.02], { at: [0, CHUTE_SIDE / 2, run / 2 - 0.01] }),
        part.box([CHUTE_W + 0.04, CHUTE_SIDE, 0.02], { at: [0, CHUTE_SIDE / 2, -run / 2 + 0.01] }),
      ],
    });
    r.body({
      name: 'trestle', at: [CHUTE_UP[0] + 0.03, (CHUTE_UP[1] - 0.04) / 2, CHUTE_UP[2] + 0.2], fixed: true, color: DARK,
      parts: [
        ...[-1, 1].map((s) => part.box([0.05, CHUTE_UP[1] - 0.04, 0.05], { at: [s * (CHUTE_W / 2 + 0.06), 0, 0] })),
        part.box([CHUTE_W + 0.17, 0.05, 0.05], { at: [0, (CHUTE_UP[1] - 0.04) / 2 - 0.045, 0] }),
      ],
    });
    // A bracket from the pit's near wall under the chute's low end.
    r.body({
      name: 'bracket', at: [CHUTE_LOW[0], (DECK + CHUTE_LOW[1]) / 2 - 0.08, PIT_NEAR - 0.07], fixed: true, color: DARK,
      parts: [part.box([0.06, CHUTE_LOW[1] - DECK + 0.2, 0.06])],
    });

    // The boat hook, on two pegs on the right wall, its crook toward the pit and hanging down.
    const boatHook = r.body({
      name: 'boat hook', at: HOOK_AT, rot: [0, 90, 0], mass: 0.5, tool: TOOL, seatsOnly: 'strict', color: WOOD, friction: 0.3,
      parts: [
        rod({ from: -0.05, length: HOOK_TIP - 0.01 + 0.05, thick: HOOK_THICK }),
        part.box([0.012, 0.06, 0.016], { at: [HOOK_TIP - 0.006, -0.015, 0], color: IRON }),
        part.box([0.024, 0.01, 0.016], { at: [HOOK_TIP - 0.012, -0.04, 0], color: IRON }),
        collar({ x: HOOK_TIP - 0.07, radius: 0.02, length: 0.08, color: IRON }),
      ],
    });
    r.body({
      name: 'pegs', at: [HALF_X, HOOK_AT[1] - HOOK_THICK / 2 - 0.015, HOOK_AT[2]], fixed: true, color: DARK,
      parts: [0.25, 1.15].map((along) => part.box([PEG_OUT, 0.03, 0.03], { at: [-PEG_OUT / 2, 0, -along] })),
    });

    // The three poles in their loops; the one the variant names ends in a brass ferrule.
    const pole = ({ name, head }: { name: Holder; head: PartDef[] }) => r.body({
      name, at: RACKED[name], rot: [0, 90, 0], mass: 0.7, tool: TOOL, seatsOnly: 'strict', color: WOOD, friction: 0.3,
      parts: [
        ...head,
        rod({ from: 0.04, length: POLE - 0.04, thick: POLE_THICK }),
        v.holder === name
          ? collar({ x: POLE - 0.05, radius: 0.026, length: 0.1, color: BRASS })
          : name === 'curtain rod' ? part.ball(0.032, { at: [POLE + 0.02, 0, 0], color: DARK }) : collar({ x: POLE - 0.005, radius: 0.019, length: 0.01, color: DARK }),
      ],
    });
    const holders: Record<Holder, ReturnType<typeof pole>> = {
      broom: pole({ name: 'broom', head: [part.box([0.1, 0.3, 0.08], { color: BRISTLE }), part.box([0.04, 0.32, 0.09], { at: [0.06, 0, 0], color: DARK })] }),
      mop: pole({ name: 'mop', head: [part.box([0.14, 0.16, 0.12], { color: MOP })] }),
      'curtain rod': pole({ name: 'curtain rod', head: [part.ball(0.032, { at: [0.0, 0, 0], color: DARK })] }),
    };
    // Each pair of loops is a rack that takes any of the poles, or the boat hook, lying in it as the pole it holds lies;
    // and so do the boat hook's pegs.
    const racked = [holders.broom, holders.mop, holders['curtain rod'], boatHook];
    r.seat({ name: 'hook pegs', at: HOOK_AT, rot: [0, 90, 0], accepts: racked, attach: 'weld', holding: boatHook });
    for (const name of ['broom', 'mop', 'curtain rod'] as const) {
      const [x, y, z] = RACKED[name], side = x < 0 ? -1 : 1;
      r.body({
        name: `${name} loops`, at: [0, 0, 0], fixed: true, color: IRON,
        parts: [0.2, 1.05].flatMap((along) => loop({ at: [x, y, z - along], side, inner: 0.05 })),
      });
      r.seat({ name: `${name} rack`, at: RACKED[name], rot: [0, 90, 0], accepts: racked, attach: 'weld', holding: holders[name] });
    }
    r.seat({ name: 'ferrule', body: holders[v.holder], at: seatAt(v.holder), rot: [0, 90, 0], accepts: [boatHook] });

    // The rake on two pegs on the left wall, its head toward the step, turned flat to the wall.
    const tines: PartDef[] = [];
    for (let k = 0; k < 12; k++) tines.push(part.box([0.006, 0.04, 0.006], { at: [RAKE + 0.006, -0.04, -0.198 + k * 0.036], color: IRON }));
    r.body({
      name: 'rake', at: RAKE_AT, rot: lying({ heading: -90, roll: -90 }), mass: 0.9, tool: TOOL, color: WOOD, friction: 0,
      parts: [
        rod({ from: -0.05, length: RAKE + 0.05, thick: RAKE_THICK }),
        part.box([0.06, 0.04, 0.44], { at: [RAKE + 0.03, 0, 0], color: IRON }),
        ...tines,
      ],
    });
    r.body({
      name: 'rake pegs', at: [-HALF_X, RAKE_AT[1] - RAKE_THICK / 2 - 0.015, 0], fixed: true, color: DARK,
      parts: [0.0, 1.3].map((z) => part.box([0.2, 0.03, 0.03], { at: [0.1, 0, z] })),
    });

    // Out of reach on the far deck, a squared log waiting for the saw, and the pit saw hung on the back wall.
    r.box({ name: 'log', at: [2.1, DECK + 0.16, -4.3], size: [2.4, 0.32, 0.32], fixed: true, color: '#b08850' });
    r.body({
      name: 'pit saw', at: [-2.0, DECK + 1.5, -HALF_Z + 0.02], fixed: true, color: '#9aa0a6', parts: [
        part.box([0.18, 1.9, 0.006]),
        part.box([0.5, 0.05, 0.05], { at: [0, 1.0, 0.02], color: DARK }),
        part.box([0.05, 0.25, 0.05], { at: [0, 0.9, 0.02], color: DARK }),
        part.box([0.3, 0.04, 0.04], { at: [0, -0.97, 0.02], color: DARK }),
      ],
    });

    // The window in the right wall, under the curtain rod's loops.
    r.body({
      name: 'window', at: [HALF_X - 0.015, DECK + 1.4, -0.15], fixed: true, color: PALE, parts: [
        part.box([0.02, 0.96, 1.16], { color: GLASS }),
        part.box([0.04, 0.06, 1.24], { at: [0, 0.51, 0] }), part.box([0.04, 0.06, 1.24], { at: [0, -0.51, 0] }),
        part.box([0.04, 1.08, 0.06], { at: [0, 0, 0.6] }), part.box([0.04, 1.08, 0.06], { at: [0, 0, -0.6] }),
        part.box([0.03, 0.96, 0.03], { at: [0, 0, 0] }), part.box([0.03, 0.03, 1.16], { at: [0, 0, 0] }),
      ],
    });

    // The door in the front wall, and the tray beside it on a crate.
    r.body({
      name: 'door', at: [-1.3, 1.05, HALF_Z - 0.02], fixed: true, color: DARK, parts: [
        part.box([0.9, 2.1, 0.03], { color: WOOD }),
        part.box([0.08, 2.16, 0.05], { at: [-0.49, 0.03, 0] }), part.box([0.08, 2.16, 0.05], { at: [0.49, 0.03, 0] }),
        part.box([1.06, 0.08, 0.05], { at: [0, 1.1, 0] }),
        part.box([0.04, 0.04, 0.06], { at: [0.33, 0, -0.03], color: IRON }),
      ],
    });
    r.box({ name: 'crate', at: [TRAY_AT[0], (TRAY_AT[1] - 0.01) / 2, TRAY_AT[2]], size: [0.55, TRAY_AT[1] - 0.01, 0.45], fixed: true, color: WOOD });
    r.body({
      name: 'tray', at: [TRAY_AT[0], TRAY_AT[1] - 0.005, TRAY_AT[2]], fixed: true, color: DARK, parts: [
        part.box([TRAY[0] + 0.04, 0.01, TRAY[2] + 0.04]),
        part.box([0.02, TRAY[1], TRAY[2] + 0.04], { at: [TRAY[0] / 2 + 0.01, TRAY[1] / 2, 0] }),
        part.box([0.02, TRAY[1], TRAY[2] + 0.04], { at: [-TRAY[0] / 2 - 0.01, TRAY[1] / 2, 0] }),
        part.box([TRAY[0], TRAY[1], 0.02], { at: [0, TRAY[1] / 2, TRAY[2] / 2 + 0.01] }),
        part.box([TRAY[0], TRAY[1], 0.02], { at: [0, TRAY[1] / 2, -TRAY[2] / 2 - 0.01] }),
      ],
    });
    const inTray = r.zone({ name: 'in the tray', at: [TRAY_AT[0], TRAY_AT[1] + 0.08, TRAY_AT[2]], size: [TRAY[0], 0.16, TRAY[2]] });
    r.goal(inTray.holds(ring));
  },
});
