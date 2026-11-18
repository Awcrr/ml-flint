//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Terminal board: a cell, two lamps and a row of brass posts on a shed wall, and four brass links to join the posts.
//
// A plywood board hangs on the back wall at chest height. A 1.5 V cell lies on a block in the middle of it, + end to the
// right, and two lamps stand out from the board on wooden pads above it, one each side. Along the bottom runs a terminal
// strip with eight brass posts in a row, 14 cm apart. Eight insulated wires come down to them, one to each post, crossing
// on the way: two red ones from the cell's + end, two black ones from its - end, and one from each post of each lamp,
// yellow and blue from the right lamp's, green and white from the left lamp's. Which post each wire comes down on is what
// the variants change (below). Four brass links lie in a tray at the right end of the strip. Each drops into a seat
// between two neighbouring posts and joins them. Nothing else on the strip conducts, and a link set down anywhere else
// joins no more than a seat would: it is too short to reach past a post, and has nowhere else to lie across two pieces of
// metal.
//
// A lamp with the whole cell across it glows near white: 94% of full alone, 88% with both side by side. Two in one loop
// through the cell share its 1.5 V and glow a dull orange, 24% each. Lit is half of full, so both margins are wide.
// Joining the cell's two ends shorts it: 15 A runs round the short and everything goes dark.
//
// The answer gives each lamp the whole cell: one of its posts joined to a red post, the other to a black one, and no red
// post joined to a black one. Links join only neighbouring posts, so posts joined make runs along the strip. Each of the
// four lamp posts has to be brought into a run with a cell post, and each link brings in one, so none can be spared:
// which four seats do it turns on where both lamps' wires and both ends' wires come down, and the wires have to be
// traced. The first loop through both lamps is the series one: three links taking the current from a red post through
// one lamp, across to the other and on to a black post, and both glow a dull orange. A fourth link to finish it off
// either shorts the cell (all dark), or shorts one lamp and sends the other white, or joins the two black posts and does
// nothing. From the second, moving one link a seat over lights both.
//
// Every post has a wire and each end of the cell has two, so no post is bare, and a lamp post can reach the cell at
// either of two posts of each end; which seats light both depends on which lamp each wire is from. With six wires, one
// from each end of the cell and each lamp post, on six of the eight posts, side by side could only be the three wired
// posts at each end joined in a run, so the answer would follow from which two posts were bare: a fixed slide of the
// links (four in a row in the seats between the wired posts, the right-hand one a seat right, then the next) would open
// every variant on its 12th action, with no wire traced and no series loop seen.
//
// Variants: which post each wire comes down on, and so which four seats take the links. Posts are counted from the left,
// 1 to 8, and a seat by the two posts it joins; + and - are the red and black wires, left and right the lamps':
//   v0  +, -, left, left, right, +, right, -: links in 2-3, 4-5, 5-6 and 7-8. Series is 2-3, 4-5, 6-7; then 1-2 or 7-8
//       shorts the cell, and 3-4 or 5-6 sends one lamp white; from 5-6, moving 6-7 to 7-8 lights both.
//   v1  +, left, left, right, -, -, right, +: links in 1-2, 3-4, 4-5 and 7-8. Series is 1-2, 3-4, 6-7; then 7-8 shorts
//       the cell, 2-3 or 4-5 sends one lamp white and 5-6 does nothing; from 4-5, moving 6-7 to 7-8 lights both.
//   v2  +, left, right, right, -, -, left, +: links in 1-2, 2-3, 4-5 and 6-7. Series is 2-3, 4-5, 7-8; then 6-7 shorts
//       the cell, 1-2 or 3-4 sends one lamp white and 5-6 does nothing; from 1-2, moving 7-8 to 6-7 lights both.
// Each wire goes from its own end of the cell or post of a lamp in every variant, in the same colour; only where it comes
// down changes. Where the red and black wires come down leaves two sets of seats that give two lamp posts to each end of
// the cell (in v0, its answer or 2-3, 3-4, 5-6 and 6-7; in v1 and v2, v1's answer or v2's), and only the lamps' wires,
// traced, say which: v1 and v2 have the red and black wires on the same posts (the two ends, and 5 and 6) and differ only
// in which lamp's wires come down on 2, 3, 4 and 7. Each answer is the only set of links that lights both in its own
// variant, no three links light both in any, and any two answers share at most two seats, so no answer lies on the way
// to another's or a link's move from it. Played on v0, v1's and v2's links leave both dark; on v1, v0's send the right
// lamp white and v2's leave both dark; on v2, v0's make the series loop and v1's leave both dark. The three answers are
// three different shapes, none a slide or a mirror of another, so no fixed slide or sweep of the links opens the
// variants: the slide above opens none, and of the sweeps through every set of four seats in turn from either end, the
// quickest to open any variant takes 20 actions (the solution takes 8) and opens that one only, and none opens all three
// in fewer than 68. In each variant, of the 99 ways to lay up to four links, one lights both, one or two are series
// loops, 9 (v0) or 14 light one lamp and the rest none. A player tells the variants apart by looking, tracing each
// coloured wire to its post, or by trying: each variant's series loop glows dull orange, and a fourth link shows what it
// joins.
//
// A link can short the cell. In v0 a red post and a black one stand side by side (1 and 2), and a link between them
// does; in v1 and v2 none do, and the short comes of a link that joins the series loop's two ends. Two black posts side
// by side (5 and 6 in v1 and v2) are one end of the cell, and a link between them changes nothing.
//
// The wires hang in planes parallel to the board, one for each end of the cell and each lamp, so where two cross one
// passes in front of the other: the cell's - wires nearest the board, then its + wires, then the right lamp's, and the
// left lamp's, both in front of the cell. The two wires in one plane never cross: the cell's two from one end leave it
// together and part, and each lamp's left post is wired to the left one of its two posts on the strip. Each post has a
// brass bar running back along the strip to the board, so a wire comes down onto it at its own depth, from above, in
// plain view; the wires are cut just long enough to bow a little and not lie along the strip.
//
// With the goal hidden (default) the room shows its goal: both lamps are goal bulbs, each with a ring in the goal's
// colour round its glass, pale until the lamp counts as lit (half of full) and solid from there, the same in every
// variant. The series loop's dull orange glow, 24% each, looks lit and does not count; its rings stay pale, so it
// reads as not yet.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const SIZE: Vec3 = [3.6, 2.5, 3.4];
const ZB = -SIZE[2] / 2 + 0.03; // the board's front face, on the back wall
const YS = 1.0; // the terminal strip's top
const STRIP_DEPTH = 0.3; // how far the strip stands out from the board
const ZP = ZB + 0.24; // the posts' line
const PITCH = 0.14; // between posts
const POSTS = 8;
const PX = Array.from({ length: POSTS }, (_, i) => (i - (POSTS - 1) / 2) * PITCH); // -0.49 .. 0.49
const POST_R = 0.016, POST_H = 0.03;
const BAR: [number, number] = [0.016, 0.006]; // each post's bar back to the board: width, height
const LINK: Vec3 = [PITCH - 2 * POST_R - 0.003, 0.016, 0.03]; // 1.5 mm clear of each post: touching within 3 mm
const LINK_Y = YS + LINK[1] / 2 + 0.0005;
const YC = 1.33; // the cell's axis
const YL = 1.62; // the lamps' middles
const LAMP_X = 0.34;
// Each end's and each lamp's wires' depth out from the board, a plane of their own.
const DEPTH = { minus: 0.058, plus: 0.086, right: 0.138, left: 0.164 };
const CELL_Z = ZB + 0.075; // the cell's axis, on a block 3 cm out from the board
// How far each wire hangs below the straight line between its ends, whatever its span: enough to bow a little, little
// enough that the long ones out across the strip still come down onto their posts from above rather than along it.
const SAG = { cell: 0.03, lamp: 0.05 };
const BOARD = '#d9cdb0', STRIP = '#c4b18e', PAD = '#9c8566', TRAY = '#8c7b62';
const WIRE = { plus: '#c8322b', minus: '#2a2b30', rightA: '#e2b23a', rightB: '#2f6fbd', leftA: '#3c9a4f', leftB: '#ece7dc' };
/** A seat between post i and post i + 1. */
const seatAt = (i: number): Vec3 => [(PX[i] + PX[i + 1]) / 2, LINK_Y, ZP];

/**
 * A version of the room: the posts (0 to 7, from the left) each wire comes down on, the cell's two ends two each, and
 * the four seats (seat i between post i and post i + 1) the links go in to light both lamps, in the order the solution
 * lays them. A lamp's A wire is from its left post, and comes down left of its B wire.
 */
interface Variant {
  posts: { plus: [number, number]; minus: [number, number]; rightA: number; rightB: number; leftA: number; leftB: number };
  links: [number, number, number, number];
}

export default defineRoom<Variant>({
  id: 'terminal-board',
  number: 152,
  title: 'Terminal board',
  group: 'Circuits',
  abilities: [],
  goal: 'Light both lamps.',
  notes: 'A brass link laid in the gap between two neighbouring posts joins them. The wires run from the cell\'s ends and the lamps\' posts to the posts along the bottom. A lamp with the whole cell across it glows near white, and counts as lit; two lamps in one loop with the cell share it and glow a dull orange. Joining the cell\'s two ends shorts it, and everything goes dark.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.2, ZB + 1.5], look: [0.15, 1.3, ZB] },
  variants: [
    // +, -, left, left, right, +, right, -.
    { posts: { plus: [0, 5], minus: [1, 7], leftA: 2, leftB: 3, rightA: 4, rightB: 6 }, links: [1, 3, 4, 6] },
    // +, left, left, right, -, -, right, +.
    { posts: { plus: [0, 7], minus: [4, 5], leftA: 1, leftB: 2, rightA: 3, rightB: 6 }, links: [0, 2, 3, 6] },
    // +, left, right, right, -, -, left, +.
    { posts: { plus: [0, 7], minus: [4, 5], leftA: 1, leftB: 6, rightA: 2, rightB: 3 }, links: [0, 1, 3, 5] },
  ],
  solution: (v) => v.links.flatMap((seat, k) => [{ take: `link ${k + 1}` }, { put: `link ${k + 1}`, at: seatAt(seat) }]),
  build(r, v) {
    // The board on the wall, and the terminal strip along its bottom, running on to the right for the tray.
    const x0 = -0.72, x1 = 1.22;
    r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([x1 - x0, 1.0, 0.03], { at: [(x0 + x1) / 2, 1.42, ZB - 0.015], color: BOARD }),
        part.box([x1 - 0.06 - (x0 + 0.06), 0.07, STRIP_DEPTH], { at: [(x0 + x1) / 2, YS - 0.035, ZB + STRIP_DEPTH / 2], color: STRIP }),
        // Brackets under the strip.
        ...[x0 + 0.2, (x0 + x1) / 2, x1 - 0.2].map((x) => part.box([0.03, 0.12, 0.16], { at: [x, YS - 0.13, ZB + 0.08], color: PAD })),
      ],
    });

    // The posts: a brass stud with a knurled cap, and a bar running back along the strip to the board.
    const bar = ZP - (ZB + 0.012);
    const posts: BodyRef[] = PX.map((x, i) => r.body({
      name: `post ${i + 1}`, at: [x, YS, ZP], fixed: true, metal: true,
      parts: [
        part.cylinder(POST_R, POST_H, { at: [0, POST_H / 2, 0] }),
        part.cylinder(POST_R + 0.004, 0.008, { at: [0, POST_H + 0.004, 0] }),
        part.box([BAR[0], BAR[1], bar], { at: [0, BAR[1] / 2, -bar / 2] }),
      ],
    }));
    /** Where a wire comes down onto post i's bar, at its depth. */
    const onPost = (i: number, depth: number): [BodyRef, Vec3] => [posts[i], [PX[i], YS + BAR[1], ZB + depth]];

    // The cell on its block, + to the right. The block is shorter than the cell, so the wires leave its ends clear.
    const cell = r.battery({ name: 'cell', at: [0, YC, CELL_Z] });
    const block = CELL_Z - 0.045 - ZB;
    r.body({ name: 'cell block', at: [0, YC, ZB + block / 2], fixed: true, color: PAD, parts: [part.box([0.12, 0.07, block])] });

    // The lamps, standing out from the board on pads, the left one further out: goal bulbs, ringed in the goal's colour.
    const lamp = (name: string, x: number, depth: number) => {
      const pad = depth - 0.04; // the lamp's foot stands this far out; the wires leave its posts' tips
      r.body({ name: `${name} pad`, at: [x, YL, ZB + pad / 2], fixed: true, color: PAD, parts: [part.box([0.2, 0.13, pad])] });
      const b = r.bulb({ name, at: [x, YL, ZB + pad], rot: [90, 0, 0], goal: true });
      const tip = (side: -1 | 1): [BodyRef, Vec3] => [b, [x + side * 0.058, YL - 0.006, ZB + depth]];
      return { lamp: b, tip };
    };
    const left = lamp('left lamp', -LAMP_X, DEPTH.left);
    const right = lamp('right lamp', LAMP_X, DEPTH.right);

    // The wires, each down to the post the variant gives it (numbered from 0 here). Each is a little longer than its
    // span, so it bows gently and comes down onto its post's bar from above, rather than lying along the strip: a
    // parabola sagging d below a span s is s + 8d² / 3s long, near enough. The two from each end of the cell leave it
    // at one point.
    const wire = (from: [BodyRef, Vec3], to: [BodyRef, Vec3], color: string, sag: number) => {
      const span = trig.hypot(...([0, 1, 2] as const).map((k) => to[1][k] - from[1][k]));
      r.wire({ from, to, color, length: span + (8 * sag * sag) / (3 * span) });
    };
    for (const post of v.posts.plus) wire([cell, [0.103, YC - 0.006, ZB + DEPTH.plus]], onPost(post, DEPTH.plus), WIRE.plus, SAG.cell);
    for (const post of v.posts.minus) wire([cell, [-0.103, YC - 0.012, ZB + DEPTH.minus]], onPost(post, DEPTH.minus), WIRE.minus, SAG.cell);
    wire(right.tip(-1), onPost(v.posts.rightA, DEPTH.right), WIRE.rightA, SAG.lamp);
    wire(right.tip(1), onPost(v.posts.rightB, DEPTH.right), WIRE.rightB, SAG.lamp);
    wire(left.tip(-1), onPost(v.posts.leftA, DEPTH.left), WIRE.leftA, SAG.lamp);
    wire(left.tip(1), onPost(v.posts.leftB, DEPTH.left), WIRE.leftB, SAG.lamp);

    // The tray, and the four links in it.
    const tx = 0.93, tw = 0.3, td = 0.19, tz = ZB + 0.11;
    r.body({
      name: 'tray', at: [tx, YS, tz], fixed: true, color: TRAY,
      parts: [
        part.box([tw, 0.01, td], { at: [0, 0.005, 0] }),
        ...[-1, 1].map((s) => part.box([0.012, 0.035, td], { at: [s * (tw / 2 - 0.006), 0.0175, 0] })),
        ...[-1, 1].map((s) => part.box([tw, 0.035, 0.012], { at: [0, 0.0175, s * (td / 2 - 0.006)] })),
      ],
    });
    const links = [0, 1, 2, 3].map((k) => r.body({
      name: `link ${k + 1}`, at: [tx, YS + 0.01 + LINK[1] / 2 + 0.001, tz - 0.06 + k * 0.04], mass: 0.08, carry: true, metal: true,
      parts: [part.box(LINK)],
    }));
    for (let i = 0; i < POSTS - 1; i++) r.seat({ name: `gap ${i + 1}`, at: seatAt(i), radius: 0.065, accepts: links, attach: 'weld' });

    r.goal(left.lamp.lit, right.lamp.lit);
  },
});
