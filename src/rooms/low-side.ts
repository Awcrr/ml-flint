//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pillar jib crane: a jib crane whose post leans towards the east wall. Swing the crate across to the east stand.
//
// The post leans 8 degrees east, and a plumb line hanging beside it shows how far. The jib turns on it, on a hinge
// along the post's axis, between two stops, arm east and arm west; let go, it swings round until its heavier end is on
// the low, east side. At the tip of the 1.6 m arm a hoist ram slides in a sleeve and carries a fork; on the other side,
// 0.6 m out, an open box rides on a strut from the foot of the hub, and three iron blocks (5, 10 and 15 kg) wait on a
// bench. A fourth block of the same iron, as big as the small one, is strapped under the arm. Over the box hangs a
// bell, an open-bottomed box with a steep roof, on a slide; a catch on a gantry beside the box holds it up, and a tab
// along its ridge stands between two prongs on the gantry, which hold the jib where it starts, 71 degrees round from
// east, with 4 degrees of play either way. The crate stands on a narrow stand west of the post, at the arm's reach, on
// a base board that overhangs the stand; its outline is on the matching stand to the east, lower by as much as the
// tilted swing of the arm drops. The hoist raises the fork a click at a time and lets it down again.
//
// The way across is all balance: empty, the jib must be tail-heavy to bring the fork round under the crate; loaded, it
// must be fork-heavy to carry the crate back. The counterweight in the box has to lie between the two. With the bell
// up, a block in the box leans the jib against a prong, west if it outweighs the bare jib's lean towards the fork and
// east if not, and comes out again for nothing. Pulling the catch is the one try: the bell drops over the box and shuts
// it in, and only once it is down does the tab leave the prongs and the jib swing; nothing lifts the bell again until
// the reset. The right block swings the empty fork round, its lips sliding in under the board either side of the stand;
// a click lifts the crate, which makes the fork end the heavier, and the jib carries it east over its stand; a click
// down sets it there, and the emptied jib swings back. A block too light swings the jib east, the fork away from the
// crate. A block too heavy, the counterweight that looks proper, brings the fork round but then holds the loaded jib
// west, the crate hanging on the wrong side.
//
// Variants: where the strapped block sits, and so which block the box needs. Bare, with its ram, fork, box, bell and
// strapped block, the jib's arm side outweighs the box's side by 4.5, 1.5 or 7.5 kg m; the crate adds 3.2 on the fork;
// the blocks in the box give 3, 6 and 9 (at 0.6 m).
//     v0  strapped halfway out the arm, 0.8 m   bare 4.5   the middle block (6)
//     v1  strapped by the hub, 0.2 m out        bare 1.5   the small block (3)
//     v2  strapped near the tip, 1.4 m out      bare 7.5   the big block (9), or the small and the middle together
// Each is answered the same way: that block in the box, the catch pulled, wait for the fork, a click up, wait for the
// crossing, a click down. Each variant's window, from bare to loaded, holds only its own block, with 1.5 kg m to spare
// below and 1.7 above, and its neighbours lie outside it by 1.5 (the lighter, which swings the jib east) and 1.3 or
// more (the heavier, which holds the crate west). So no variant's answer opens another: played on another variant, a
// solution sends the jib east or holds the crate west, and each loading of the box, a block or a stack, opens one
// variant at most (the small with the middle, 9, balances v2 as the big block does; a stack with the big block in it is
// too heavy for all three). And a pull is one try that nothing changes afterwards, so no plan without a reset passes
// through more than one answer: tried lightest first, the first block too light swings the jib east, shut in under the
// bell. A player tells the variants apart by looking: the strapped block weighs as the small one does, and the further
// out along the arm it sits, the more the bare jib leans towards the fork and the heavier the block it needs. Or by
// trying, for nothing: with the bell up, the lightest block that leans the jib west is the one. Or a pull at a time,
// with a reset after each miss.
//
// How it is built. The masses are set so that every one of these cases tips by at least 1.3 kg m. The blocks are one
// iron, so size shows mass; the strapped block and the box are welded on as the room is built and a block set in the
// box is welded there, so their moments are exact; the bell slides along the post's axis, so where it stands does not
// change the balance. Dropped, the bell's walls come down outside the box's to below its rim, so no line of sight
// reaches a block in the box from anywhere a person can stand, and nothing can be taken out or put in: a person cannot
// lift the crate and then take the counterweight out, nor change the box's load on the way, as the jib swings or as it
// turns back. The tab leaves the prongs only when the bell is down past the box's rim; a load standing so high that the
// bell cannot come down that far would hold the bell up, and with it the jib, until it was taken off (the middle block
// on the big one stands 4 cm over the rim, and the bell still comes down past it; a third block will not stay on top).
// The catch can be pushed back, but under nothing. Nothing else on the jib holds a block: a person cannot set one on
// the bell's roof, the cone over the hub, the strut or the box's knife-edged rim, all too steep, and one set on the
// arm's round tube, the ram's ball top or the fork's round crossbar slides off; the blocks and the jib are slippery. A
// block on the fork's lips only weighs the fork end down further. (A script that takes and puts pieces by name is not
// held back by the bell.) The fork hangs from the ram's foot on a passive hinge along the swing,
// whose axis is square to the plumb line at both stops: on that one hinge the fork hangs plumb, lips level, over either
// stand, though the jib's plane is tilted. It cannot swing along the arc, only out and in, and its hinge damps that.
// The jib's hinge is damped enough that the answers bring the fork round in 7 to 9 s from the pull and carry the crate
// back in 10 to 12; its stops are the hinge's limits, drawn as rubber pegs on a ring under the hub. The ram's motor
// lifts the fork and crate with a margin but stalls under a block set on the crate, and lets the crate down. Raised too
// early, the fork comes round with its lips over the board instead of under it and rests on it; the jib cannot go back
// for another try without the reset.

import { defineRoom, part, volume } from '../core/builder.ts';
import { add, cross, normalize, quatAxisAngle, quatConj, quatMul, rotate, scale, sub, type Quat, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const rad = (d: number) => (d * Math.PI) / 180;
const LEAN = rad(8); // the post leans this far towards +x (east)
const AXIS: Vec3 = [trig.sin(LEAN), trig.cos(LEAN), 0];
const HY = 1.85; // the jib's hub, on the post's axis, over x = 0
const ZP = 0.1; // the post's plane
const X0 = -HY * trig.tan(LEAN); // the post's foot
const HUB: Vec3 = [0, HY, ZP];
const R = 1.6; // hub to the ram's sleeve at the jib's tip
const RT = 0.6; // hub to the counterweight box
const TH_E = rad(35); // the jib's stops: the arm's azimuth from east, through north
const TH_W = Math.PI - TH_E;
// Where the jib is built and held, nearer the east stop than the west, and how far it can lean either way before it
// is let go.
const TH_S = rad(71);
const PLAY = rad(4);
const HINGE = 0.6; // the fork's hinge, below the sleeve along the ram, with the hoist down
const ROD_TOP = 0.32; // the ram's top, above the sleeve, with the hoist down
const DROP = 0.56; // the fork: hinge to the lips' top
const CLEAR = 0.05; // the lips pass this far under the crate's base board
const STEP = 0.2; // ram travel per click of the hoist
const BEAM_R = 0.04; // the jib's arm is a round tube, so nothing set on it stays
const HUB_CAP_R = 0.3; // the cone over the hub, steep enough that nothing can be set on it
// The box rides on a strut from the foot of the hub; nothing of the jib is over it. Its walls' tops are knife edges,
// too steep to set anything on.
const BOX_DROP = 1.38;
const BOX_IN = 0.2;
const BOX_H = 0.3;
const BOX_WALL = 0.015, KNIFE = 0.012;
const BOX_MASS = 9;
// The bell: an open-bottomed box with a steep gable roof, on a slide over the box. Held up, it leaves room to put a
// block in; dropped, its walls come down outside the box's walls and shut it in. Its gap to the box's walls, its
// wall, how far its walls reach below the box's rim when it is down, how far it drops, and its mass.
const BELL_GAP = 0.01, BELL_WALL = 0.008, BELL_OVERLAP = 0.1, BELL_TRAVEL = 0.34, BELL_MASS = 2;
const ROOF_SLOPE = rad(60);
// The tab along the bell's ridge, reaching out past its outer wall, where two prongs either side of it hold the jib
// while the bell is up: it leaves them only once the bell has dropped this far, its walls already down past the box's
// rim. The catch, a bolt under the tab's tip, holds the bell up. The prongs and the catch hang from a gantry standing
// outside the box's path. How far the tab reaches past the bell, its height and thickness.
const TAB_OUT = 0.15, TAB_H = 0.08, TAB_T = 0.02, BELL_FREE = 0.3, CATCH_TRAVEL = 0.07, GANTRY_R = 1.1;

// Balance, in kg m about the post's axis, positive on the fork's side.
const RAM_MASS = 0.6;
const FORK_MASS = 0.8;
const BARE = 0.5; // the empty jib with its ram, fork and box, without the block strapped to it
const CRATE_MASS = 2;
const BLOCKS: [string, number][] = [['small block', 5], ['middle block', 10], ['big block', 15]];
const IRON_DENSITY = 2500; // kg/m3, not real iron's 7870: one density for all three blocks and the strapped one
const STRAPPED_MASS = 5; // the block strapped under the jib, as big as the small block
const JIB_FRICTION = 5;
// The blocks and the jib are slippery, so a block set on the jib anywhere but in the box slides off.
const BLOCK_FRICTION = 0.2, SLICK = 0.1;

interface Variant {
  /** Where the strapped block sits along the jib, from the post's axis (m), + on the arm's side. */
  strapped: number;
  /** The one block that, in the box, brings the empty fork round and lets the loaded jib carry the crate back. */
  answer: string;
}
// The strapped block's moment (5 kg at its place) sets the empty jib's balance: 4.5, 1.5 or 7.5 kg m fork-heavy, so
// the window between empty and loaded (that plus the crate's 3.2) holds the middle, the small or the big block's
// moment (6, 3 or 9) with 1.5 to spare below and 1.7 above.
const VARIANTS: Variant[] = [
  { strapped: 0.8, answer: 'middle block' }, // halfway out along the arm
  { strapped: 0.2, answer: 'small block' }, // by the hub
  { strapped: 1.4, answer: 'big block' }, // near the tip
];

const WOOD = '#c08d58', WOOD_DARK = '#8a6038', STEEL = '#5b5650', IRON = '#4d5157', RUBBER = '#2f2c2b', YELLOW = 2;

const qLean = quatAxisAngle([0, 0, 1], -LEAN);
/** The jib's orientation with its arm at azimuth `th`: x out along the arm, y up the post's axis. */
const jibQ = (th: number): Quat => quatMul(qLean, quatAxisAngle([0, 1, 0], th));
const jibPoint = (th: number, p: Vec3): Vec3 => add(HUB, rotate(jibQ(th), p));
/** A point on the post's axis at height y. */
const axisAt = (y: number): Vec3 => [X0 + y * trig.tan(LEAN), y, ZP];

/** Intrinsic XYZ Euler angles (degrees) of a quaternion, as the builder takes them. */
function euler(q: Quat): Vec3 {
  const [x, y, z, w] = q;
  const m11 = 1 - 2 * (y * y + z * z), m12 = 2 * (x * y - w * z), m13 = 2 * (x * z + w * y);
  const m22 = 1 - 2 * (x * x + z * z), m23 = 2 * (y * z - w * x), m32 = 2 * (y * z + w * x), m33 = 1 - 2 * (x * x + y * y);
  const ey = trig.asin(Math.max(-1, Math.min(1, m13)));
  const [ex, ez] = Math.abs(m13) < 0.9999999 ? [trig.atan2(-m23, m33), trig.atan2(-m12, m11)] : [trig.atan2(m32, m22), 0];
  return [ex, ey, ez].map((r) => (r * 180) / Math.PI) as Vec3;
}

/** A thin bar from p to q, both in the x-y plane of a body's frame. */
function bar(p: Vec3, q: Vec3, t: number, o: { color?: number | string; visualOnly?: boolean } = {}): PartDef {
  const d = sub(q, p);
  return part.box([trig.hypot(d[0], d[1]), t, t], { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2]], rot: [0, 0, (trig.atan2(d[1], d[0]) * 180) / Math.PI], ...o });
}

/** A round tube along x in a body's frame, from x0 to x1. */
const tube = ({ from, to }: { from: number; to: number }): PartDef => part.cylinder(BEAM_R, to - from, { at: [(from + to) / 2, 0, 0], rot: [0, 0, 90] });

// The fork's hinge axis, in the jib's frame: square to the plumb line at both stops, so on that one hinge the
// fork hangs plumb over either stand. It runs nearly along the swing.
const plumb = (th: number): Vec3 => rotate(quatConj(jibQ(th)), [0, 1, 0]);
const FORK_AXIS = normalize(cross(plumb(TH_E), plumb(TH_W)));

/** The fork with the jib at azimuth `th`: its hinge, its axis in the world and its yaw. */
function forkAt(th: number) {
  const axis = rotate(jibQ(th), FORK_AXIS);
  return { at: jibPoint(th, [R, -HINGE, 0]), axis, yaw: (trig.atan2(axis[0], axis[2]) * 180) / Math.PI };
}
const FORK_E = forkAt(TH_E);
const FORK_W = forkAt(TH_W);
const FORK_S = forkAt(TH_S);
const STAND_E = FORK_E.at[1] - DROP + CLEAR; // the stands' tops
const STAND_W = FORK_W.at[1] - DROP + CLEAR;
const BOARD = 0.03, CRATE_H = 0.32;
const CRATE_Y = BOARD + CRATE_H / 2; // the crate's centre, over the top of the stand it stands on
const BOX_AT = jibPoint(TH_S, [-RT, -BOX_DROP, 0]); // the box's floor, with the jib where it starts

export default defineRoom<Variant>({
  id: 'low-side',
  number: 125,
  title: 'Pillar jib crane',
  group: 'Cranes and grippers',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: 'Move the crate onto its outline on the east stand.',
  notes: "The post leans towards the east wall, and the jib turns on it between two stops. The box on the jib's strut takes iron blocks under a bell that a catch holds up; a tab on the bell sits between two prongs and holds the jib, with a little play either way. Pulled, the catch drops the bell over the box for good, and once it is down the jib turns freely. The hoist ram slides in its sleeve at the jib's tip and carries the fork. The blocks are all one iron, so bigger ones are heavier; one like the small block is strapped under the arm.",
  palette: 'meadow',
  size: [7, 3, 7],
  spawn: { at: [1.5, 3.05], look: [-0.35, 1.0, -0.7] },
  variants: VARIANTS,
  solution: ({ answer }) => [
    { take: answer },
    { put: answer, at: BOX_AT },
    { click: 'catch', times: 1 },
    { wait: 12 },
    { click: 'hoist', times: 1 },
    { wait: 12 },
    { click: 'hoist', times: -1 },
  ],
  build(r, { strapped }) {
    // The post: a leaning column on a base plate, bearing collars either side of the jib's hub, a stop ring
    // with a rubber peg where the jib meets it at each stop, and a plumb line hanging from an arm.
    const postTop = HY + 0.4;
    const postLen = postTop / trig.cos(LEAN);
    const lean = euler(qLean);
    const plumbY = HY + 0.36;
    const plumbX = axisAt(plumbY)[0] + 0.36;
    const bobY = 0.3;
    // The stop ring under the hub: a rubber peg at each end of the jib's swing. It is only the tail's half, so a block
    // strapped by the hub swings clear of it.
    const peg = (th: number, side: number) => part.box([0.05, 0.07, 0.035], { at: jibPoint(th, [-0.2, -0.035, side * 0.056]), rot: euler(jibQ(th)), color: RUBBER, visualOnly: true });
    const stopRing = Array.from({ length: 19 }, (_, step) => (step * Math.PI) / 18)
      .flatMap((angle) => [-0.01, 0.01].map((height): Vec3 => [0.3 * trig.cos(angle), height, 0.3 * trig.sin(angle)]));
    const post = r.body({
      name: 'post', at: [0, 0, 0], fixed: true, color: STEEL,
      parts: [
        part.box([0.12, postLen, 0.12], { at: axisAt(postTop / 2), rot: lean }),
        part.box([0.6, 0.05, 0.6], { at: [X0, 0.025, ZP] }),
        part.box([0.17, 0.05, 0.17], { at: add(axisAt(postTop), rotate(qLean, [0, 0.025, 0])), rot: lean }),
        part.cylinder(0.11, 0.04, { at: jibPoint(0, [0, 0.33, 0]), rot: lean, visualOnly: true }),
        part.cylinder(0.11, 0.04, { at: jibPoint(0, [0, -0.17, 0]), rot: lean, visualOnly: true }),
        part.cylinder(0.08, 0.04, { at: jibPoint(0, [0, -0.22, 0]), rot: lean, visualOnly: true }),
        part.hull(stopRing, { at: jibPoint(0, [0, -0.08, 0]), rot: lean, visualOnly: true }),
        peg(TH_E, -1),
        peg(TH_W, 1),
        // The plumb line: an arm off the post's east face, a cord and a brass bob.
        part.box([plumbX - axisAt(plumbY)[0], 0.03, 0.03], { at: [(plumbX + axisAt(plumbY)[0]) / 2, plumbY, ZP], visualOnly: true }),
        part.box([0.006, plumbY - bobY, 0.006], { at: [plumbX, (plumbY + bobY) / 2, ZP], color: '#3a332c', visualOnly: true }),
        part.cylinder(0.035, 0.06, { at: [plumbX, bobY - 0.01, ZP], color: '#d9a640', visualOnly: true }),
        part.hull([[-0.035, 0, -0.035], [0.035, 0, -0.035], [-0.035, 0, 0.035], [0.035, 0, 0.035], [0, -0.07, 0]], { at: [plumbX, bobY - 0.04, ZP], color: '#d9a640', visualOnly: true }),
      ],
    });

    // The jib: a hub round the post, the arm out to the ram's sleeve, braced by a tie rod from the hub's top, and a
    // strut from the foot of the hub down to the box's inner wall, steep and narrow. One body; its density is set so
    // that, with the ram and the fork at its tip and the box and its bell, the arm side outweighs the box's by BARE.
    const tail = -RT;
    const rim = -BOX_DROP + BOX_H;
    const inner = tail + BOX_IN / 2 + BOX_WALL; // the box's inner wall's face towards the hub
    const solid: PartDef[] = [
      part.cylinder(0.12, 0.42, { at: [0, 0.08, 0] }),
      tube({ from: 0.11, to: R - 0.05 }),
      part.box([0.1, 0.14, 0.1], { at: [R, 0, 0] }),
      bar([-0.11, -0.12, 0], [inner - 0.005, -BOX_DROP + 0.01, 0], 0.035),
    ];
    // The bell over the box, built held up: a top plate, four walls reaching down outside the box's, a gable roof too
    // steep to set anything on, and the tab along its ridge. It drops on a slide along the post's axis, by its own
    // weight, as far as its walls go down outside the box's; nothing lifts it again. Its walls' feet are below the
    // box's rim, so no line of sight reaches into the box once it is down.
    const bellHalf = BOX_IN / 2 + BOX_WALL + BELL_GAP + BELL_WALL;
    const plateY = rim + KNIFE + 0.01 + 0.005 + BELL_TRAVEL, wallTop = plateY - 0.005, wallFoot = rim - BELL_OVERLAP + BELL_TRAVEL;
    const roofH = bellHalf * trig.tan(ROOF_SLOPE), ridge = plateY + 0.005 + roofH;
    const tabLength = bellHalf + TAB_OUT, tabTip = tail - tabLength, tabTop = ridge + TAB_H;
    const bellParts: PartDef[] = [
      part.box([2 * bellHalf, 0.01, 2 * bellHalf], { at: [tail, plateY, 0] }),
      ...[-1, 1].flatMap((side) => [
        part.box([BELL_WALL, wallTop - wallFoot, 2 * bellHalf], { at: [tail + side * (bellHalf - BELL_WALL / 2), (wallTop + wallFoot) / 2, 0] }),
        part.box([2 * bellHalf - 2 * BELL_WALL, wallTop - wallFoot, BELL_WALL], { at: [tail, (wallTop + wallFoot) / 2, side * (bellHalf - BELL_WALL / 2)] }),
        part.wedge([bellHalf, roofH, 2 * bellHalf], { at: [tail, plateY + 0.005 + roofH / 2, side * bellHalf / 2], rot: [0, side > 0 ? -90 : 90, 0] }),
      ]),
      part.box([tabLength, TAB_H, TAB_T], { at: [tail - tabLength / 2, ridge + TAB_H / 2, 0] }),
    ];
    // Where the bell's weight bears along the jib: its parts are boxes, and wedges centred along it as their boxes are.
    const bellX = bellParts.reduce((total, bellPart) => total + volume(bellPart.shape) * bellPart.at[0], 0) / bellParts.reduce((total, bellPart) => total + volume(bellPart.shape), 0);
    let v = 0, q = 0;
    for (const p of solid) { v += volume(p.shape); q += volume(p.shape) * p.at[0]; }
    const density = (BARE - (RAM_MASS + FORK_MASS) * R - BOX_MASS * tail - BELL_MASS * bellX) / q;
    const jib = r.body({
      name: 'jib', at: HUB, rot: euler(jibQ(TH_S)), mass: density * v, color: YELLOW, friction: SLICK,
      parts: [
        ...solid,
        bar([0, 0.27, 0], [R - 0.04, 0.06, 0], 0.025, { visualOnly: true }),
        part.cylinder(0.125, 0.03, { at: [0, 0.29, 0], color: STEEL, visualOnly: true }),
      ],
    });
    r.hinge(post, jib, { at: HUB, axis: AXIS, limits: [TH_E - TH_S, TH_W - TH_S], friction: JIB_FRICTION });
    // A cone over the hub, down over the arm's root, too steep to set a block on, so that none can lodge in the corner
    // between the hub and the arm. Round the post's axis, it tips the jib neither way.
    const ring = ({ radius, height }: { radius: number; height: number }): Vec3[] => Array.from({ length: 24 }, (_, corner) => [radius * trig.cos((corner * Math.PI) / 12), height, radius * trig.sin((corner * Math.PI) / 12)] as Vec3);
    const hubCap = r.body({
      name: 'hub cap', at: HUB, rot: euler(jibQ(TH_S)), mass: 1, color: YELLOW,
      parts: [part.hull([...ring({ radius: 0.13, height: 0.29 }), ...ring({ radius: HUB_CAP_R, height: 0 })])],
    });
    r.weld(jib, hubCap);

    // The box, welded on: a floor, four walls with knife edges along their tops, of its own mass, centred on its seat.
    const knife = ({ at, along }: { at: Vec3; along: 'x' | 'z' }): PartDef[] => [-1, 1].map((side) => part.wedge(
      [BOX_WALL / 2, KNIFE, along === 'z' ? BOX_IN + 2 * BOX_WALL : BOX_IN],
      { at: add(at, along === 'z' ? [side * BOX_WALL / 4, KNIFE / 2, 0] : [0, KNIFE / 2, side * BOX_WALL / 4]), rot: along === 'z' ? [0, side > 0 ? 0 : 180, 0] : [0, side > 0 ? -90 : 90, 0], color: STEEL }));
    const box = r.body({
      name: 'counterweight box', at: HUB, rot: euler(jibQ(TH_S)), mass: BOX_MASS, color: STEEL, friction: SLICK,
      parts: [
        part.box([BOX_IN + 2 * BOX_WALL, 0.02, BOX_IN + 2 * BOX_WALL], { at: [tail, -BOX_DROP - 0.01, 0] }),
        ...[-1, 1].flatMap((side) => [
          part.box([BOX_WALL, BOX_H, BOX_IN + 2 * BOX_WALL], { at: [tail + side * (BOX_IN + BOX_WALL) / 2, -BOX_DROP + BOX_H / 2, 0] }),
          ...knife({ at: [tail + side * (BOX_IN + BOX_WALL) / 2, rim, 0], along: 'z' }),
          part.box([BOX_IN, BOX_H, BOX_WALL], { at: [tail, -BOX_DROP + BOX_H / 2, side * (BOX_IN + BOX_WALL) / 2] }),
          ...knife({ at: [tail, rim, side * (BOX_IN + BOX_WALL) / 2], along: 'x' }),
        ]),
      ],
    });
    r.weld(jib, box);

    const bell = r.body({ name: 'bell', at: HUB, rot: euler(jibQ(TH_S)), mass: BELL_MASS, color: STEEL, friction: 0.05, parts: bellParts });
    r.slide(jib, bell, { at: jibPoint(TH_S, [tail, plateY, 0]), axis: AXIS, limits: [-BELL_TRAVEL, 0], friction: 0.05 });

    // The gantry, fixed, standing outside the box's path where the jib is built: a post leaning with the crane's, an
    // arm in over the tab, and from it two prongs either side of the tab where it reaches out past the bell, as far
    // apart as the jib may lean. Their feet are as low as the tab's top once the bell has dropped BELL_FREE, and above
    // it once the bell is down.
    const prongIn = tail - bellHalf - 0.017, prongOut = tabTip + 0.04;
    const prongGap = TAB_T / 2 + PLAY * -prongOut;
    const armY = tabTop + 0.03;
    const gantryTop = jibPoint(TH_S, [-GANTRY_R, armY, 0]);
    const postLength = gantryTop[1] / AXIS[1];
    const gantryFoot = rotate(quatConj(jibQ(TH_S)), sub(sub(gantryTop, scale(AXIS, postLength)), HUB));
    r.body({
      name: 'gantry', at: HUB, rot: euler(jibQ(TH_S)), fixed: true, color: STEEL, friction: 0.05,
      parts: [
        part.box([0.05, postLength, 0.05], { at: [-GANTRY_R, armY - postLength / 2, 0] }),
        part.box([0.16, 0.012, 0.16], { at: add(gantryFoot, rotate(quatConj(jibQ(TH_S)), [0, 0.006, 0])), rot: euler(quatConj(jibQ(TH_S))) }),
        part.box([GANTRY_R + prongIn, 0.04, 0.18], { at: [(-GANTRY_R + prongIn) / 2, armY + 0.02, 0] }),
        ...[-1, 1].map((side) => part.box([prongIn - prongOut, armY - (tabTop - BELL_FREE), 0.02], { at: [(prongIn + prongOut) / 2, (armY + tabTop - BELL_FREE) / 2, side * (prongGap + 0.01)] })),
        // The catch's guide: two hangers from the arm down to the bolt.
        ...[-1, 1].map((side) => part.box([0.02, armY - ridge, 0.02], { at: [tabTip - 0.11, (armY + ridge) / 2, side * 0.09], visualOnly: true })),
      ],
    });
    // The catch: a bolt under the tab's tip, slid out by a click towards the gantry's post.
    const boltAt = jibPoint(TH_S, [tabTip + 0.025 - 0.05, ridge - 0.01, 0]);
    const bolt = r.body({
      name: 'catch', at: boltAt, rot: euler(jibQ(TH_S)), mass: 0.4, color: STEEL, friction: 0.05,
      parts: [part.box([0.1, 0.02, 0.16])],
    });
    r.slide(r.room, bolt, {
      at: boltAt, axis: rotate(jibQ(TH_S), [-1, 0, 0]), stops: [0, CATCH_TRAVEL], start: 0, stiffness: 2000, damping: 200, maxForce: 30,
      handle: { name: 'catch', at: [-0.03, -0.01, 0], normal: [0, -1, 0], look: 'slide' },
    });

    // The strapped block: iron like the blocks on the bench and as big as the small one, strapped under the jib's
    // beam where this version has it. Welded on as the room is built, it weighs exactly its mass.
    const strappedSide = trig.cbrt(STRAPPED_MASS / IRON_DENSITY);
    const strappedBlock = r.body({
      name: 'strapped block', at: jibPoint(TH_S, [strapped, -BEAM_R - strappedSide / 2, 0]), rot: euler(jibQ(TH_S)), mass: STRAPPED_MASS, color: IRON,
      parts: [
        part.box([strappedSide, strappedSide, strappedSide]),
        ...[-1, 1].map((s) => part.box([0.016, strappedSide + 0.05, strappedSide + 0.012], { at: [s * 0.035, 0.019, 0], color: STEEL, visualOnly: true })),
      ],
    });
    r.weld(jib, strappedBlock);

    // The hoist ram: a square bar through the sleeve, the fork's hinge block at its foot, the handle on a knob on top.
    const ramLen = ROD_TOP + HINGE;
    const ram = r.body({
      name: 'ram', at: jibPoint(TH_S, [R, (ROD_TOP - HINGE) / 2, 0]), rot: euler(jibQ(TH_S)), mass: RAM_MASS, role: 'worked',
      parts: [
        part.box([0.034, ramLen, 0.034]),
        part.ball(0.02, { at: [0, ramLen / 2, 0] }),
        part.box([0.07, 0.05, 0.1], { at: [0, -ramLen / 2 + 0.025, 0] }),
      ],
    });
    r.slide(jib, ram, {
      at: jibPoint(TH_S, [R, 0, 0]), axis: AXIS, stops: [0, STEP, 2 * STEP], start: 0,
      stiffness: 20000, damping: 8000, maxForce: 60,
      handle: { name: 'hoist', at: [0, ramLen / 2 + 0.02, 0], normal: [0, 1, 0], look: 'slide' },
    });

    // The fork: a round crossbar under the hinge, that nothing stays on, two arms and a lip at the foot of each,
    // running along the swing, with a low stop across each end of each lip. It is built where the jib is, turned
    // with the jib from how it hangs plumb at the east stop, so that at either stop it hangs plumb again, lips level.
    const forkRot = euler(quatMul(quatMul(jibQ(TH_S), quatConj(jibQ(TH_E))), quatAxisAngle([0, 1, 0], rad(FORK_E.yaw))));
    const fork = r.body({
      name: 'fork', at: FORK_S.at, rot: forkRot, mass: FORK_MASS, color: STEEL, friction: 0.8,
      parts: [
        part.box([0.06, 0.04, 0.1], { at: [0, -0.02, 0] }),
        part.cylinder(0.025, 0.82, { at: [0, -0.065, 0], rot: [0, 0, 90] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.04, DROP + 0.03 - 0.08, 0.06], { at: [s * 0.38, -0.08 - (DROP + 0.03 - 0.08) / 2, 0] }),
          part.box([0.21, 0.03, 0.46], { at: [s * 0.275, -DROP - 0.015, 0] }),
          ...[-1, 1].map((e) => part.box([0.21, 0.015, 0.02], { at: [s * 0.275, -DROP + 0.0075, e * 0.22] })),
        ]),
      ],
    });
    r.hinge(ram, fork, { at: FORK_S.at, axis: FORK_S.axis, friction: 0.4 });

    // The stands: a column under a top narrow enough to pass between the fork's lips.
    const stand = (f: typeof FORK_E, top: number) => r.body({
      at: [f.at[0], 0, f.at[2]], rot: [0, f.yaw, 0], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([0.2, 0.04, 0.3], { at: [0, top - 0.02, 0] }),
        part.box([0.1, top - 0.04, 0.1], { at: [0, (top - 0.04) / 2, 0] }),
        part.box([0.2, 0.03, 0.4], { at: [0, 0.015, 0] }),
      ],
    });
    stand(FORK_W, STAND_W);
    stand(FORK_E, STAND_E);

    // The crate on its base board, which overhangs the stand on both sides, over the lips.
    const crate = r.body({
      name: 'crate', at: [FORK_W.at[0], STAND_W + CRATE_Y, FORK_W.at[2]], rot: [0, FORK_W.yaw, 0], mass: CRATE_MASS, role: 'cargo', color: WOOD, friction: 0.8,
      parts: [
        part.box([0.3, CRATE_H, 0.32]),
        part.box([0.56, BOARD, 0.36], { at: [0, -CRATE_H / 2 - BOARD / 2, 0], color: WOOD_DARK }),
        ...[-0.08, 0.08].map((y) => part.box([0.305, 0.03, 0.325], { at: [0, y, 0], color: WOOD_DARK, visualOnly: true })),
      ],
    });

    // The bench with the three iron blocks, and the box's seat, which welds a block in.
    const blocks = BLOCKS.map(([name, mass], i) => {
      const side = trig.cbrt(mass / IRON_DENSITY);
      return r.body({
        name, at: [-1.52 + i * 0.29, 0.751, 1.0], mass, carry: true, friction: BLOCK_FRICTION, color: IRON,
        parts: [
          part.box([side, side, side], { at: [0, side / 2, 0] }),
          part.box([0.012, 0.03, 0.012], { at: [-0.025, side + 0.015, 0], color: STEEL, visualOnly: true }),
          part.box([0.012, 0.03, 0.012], { at: [0.025, side + 0.015, 0], color: STEEL, visualOnly: true }),
          part.box([0.062, 0.012, 0.012], { at: [0, side + 0.036, 0], color: STEEL, visualOnly: true }),
        ],
      });
    });
    r.box({ at: [-1.23, 0.375, 1.0], size: [0.95, 0.75, 0.4], fixed: true, color: WOOD_DARK });
    // The small block fits the box at any heading, so the box takes any block turned any way about the post's axis,
    // and sets it square.
    r.seat({ name: 'box', body: box, at: BOX_AT, rot: euler(jibQ(TH_S)), radius: 0.2, accepts: blocks, attach: 'weld', orient: { spin: AXIS } });

    // The outline: where the fork, raised a click on its slanting ram, carries the crate in over the stand.
    r.goal(r.outline(crate, { at: [FORK_E.at[0] + STEP * AXIS[0], STAND_E + CRATE_Y, FORK_E.at[2]], rot: [0, FORK_E.yaw, 0] }));
  },
});
