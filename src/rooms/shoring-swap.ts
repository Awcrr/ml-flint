//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Deck and trolley jack: a heavy deck stands on two stone posts. Take both posts away to the rack and leave the deck where it is.
//
// The deck is far too heavy to carry, and a post pulled out from under it lets that end drop. Under the deck
// a jack rolls along a floor rail and its head lifts, but only with about four fifths of the deck's weight.
// Under the middle it would have to carry the whole deck, so it stalls. Under one end it lifts that end,
// because the deck tips about the far post and the far post takes the rest. So the posts go one at a time:
// roll the jack beside a post, lift, take the post, stand a replacement as tall as it in its socket, lower the
// head onto it, then the same at the other end. The bench has a timber post as tall as a stone post on a low
// footing, a short post 5 cm shorter, and two blocks that stack 10 cm shorter.
//
// Variants: how high each footing stands, and so which replacement goes where. A footing stands low, a step (5 cm)
// higher or two steps higher, and its stone post is as much shorter, so the deck stands level at the same height in
// all three, and each end takes a replacement as tall as the post that comes out of it: the timber post for a low
// footing, the short post for one a step up, the two blocks stacked for one two steps up. The two footings never
// stand alike, and each height comes once at the left and once at the right:
//   v0  the left footing low, the right a step up: the timber post on the left, the short post on the right.
//   v1  the left a step up, the right two: the short post on the left, the blocks on the right.
//   v2  the left two steps up, the right low: the blocks on the left, the timber post on the right.
// So no two variants put the same piece at either end, and going from one answer to another changes both ends.
// The pieces stand 0.55 m tall (the timber post), 0.50 (the short post), 0.45 (the blocks stacked), or 0.25 and 0.20
// (a block alone), so each way of filling the two sockets fits one variant at most. Every wrong filling leaves the
// deck at least 1.4 degrees out of level, or level 5 cm too high, or with both ends low (one of them on the jack)
// 4 cm under its outline, against the outline's 0.7 degrees and 0.8 cm; the right ones hold it within 2 mm and 0.11
// degrees. A piece too tall does not go in under an end lifted one stop, which raises it 5 cm; under one lifted two
// stops it goes in and leaves that end high. So one variant's solution played on another stands a piece the wrong
// height at both ends, or cannot stand it at all, and since the door opens only with both posts in the rack and the
// deck down on both ends, no answer lies on the way to another's. The bench pieces go down only into a seat: a
// socket, the top of the other block, or a place on the bench, welded on the bench and on the other block so that
// none can be nudged off loose. So under the deck they stand only in the sockets, square on a socket's floor. Set
// down loose, one could stand on a socket's rim, the collar's top a step above its floor, and do the work of a piece
// a step taller, so that one variant's answer set a few centimetres off its sockets would open another; or, set by a
// socket's inner edge, topple against the jack's column, where the deck coming down would wedge it at whatever
// height its lean gave. A player tells them apart by looking: the two footings differ in thickness and their stone
// posts in height, each post as tall as one of the replacements on the bench, and the rack's outlines show the two
// heights too. Or by trying, cheaply and undoably: a replacement too tall will not go in under the end lifted one
// stop, and one too short leaves the deck tipped when the head comes down; lifting that end again undoes it.
//
// The deck's ends ride in guides, a pin between two uprights, so it can rise and tip but never slide off its
// posts or creep while the jack holds it. It tips about an axle level with the posts' tops, so its bearers
// do not scrub the posts, and it is slick, so it drags nothing. The jack pushes with a slick ball, so it can
// roll along under the deck. The head's force cap decides everything: the head is stiff, so below the
// cap it holds its stop under load, and above it, it stalls and drops back to the stop below.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const Z = -0.9; // the deck's line across the room
const PX = 0.9; // the posts stand at x = -PX and +PX
const FOOT = 0.06; // a low footing's height: the floor of its socket
const POST: Vec3 = [0.22, 0.55, 0.22]; // a stone post on a low footing
const STEP = 0.05; // how much higher a footing stands for each step, and how much shorter its stone post
const DECK: Vec3 = [2.2, 0.1, 0.45];
const PAD = 0.015; // a bearer under the deck over each post, so the load goes down the post's middle
const UNDER = FOOT + POST[1] + PAD; // the deck's underside
const GUIDE_X = 1.14; // the guides the deck's end pins ride in, just past its ends
const DECK_M = 30; // with its axle
const AXLE_M = 10; // heavy and broad, so the guide joints stay stiff against the deck
const G = 9.81;
const JACK_X = 0.5; // the carriage's stops either side of the middle
const GAP = 0.03; // the head starts this far under the deck
const BALL = 0.045; // the head pushes with a ball
const HEAD_M = 2;
// The head's force as a share of the deck's weight. At x = 0.5 it must carry 0.65 of it (the deck tips about
// the far bearer's edge, 0.925 from the middle); under the middle, all of it.
const LIFT = 0.82;
const HOLE = POST[0] + 0.03; // a socket's opening
const COLLAR = 0.025;
const RACK_X = [-2.5, -2.0];
const RACK_Z = -1.0;
const RACK_FOOT = 0.08;
const BENCH: Vec3 = [2.15, 0.45, -0.85];

type Side = -1 | 1; // left, right
type Steps = 0 | 1 | 2;
/** A version of the room: how many steps higher than a low footing each end's footing stands, its stone post as much shorter. */
interface Variant { left: Steps; right: Steps }
// Each height once at the left and once at the right, and never at both ends at once.
const VARIANTS: Variant[] = [{ left: 0, right: 1 }, { left: 1, right: 2 }, { left: 2, right: 0 }];
const stepsOf = ({ variant, side }: { variant: Variant; side: Side }): Steps => (side === -1 ? variant.left : variant.right);
/** The floor of an end's socket: the top of its footing. */
const footOf = ({ variant, side }: { variant: Variant; side: Side }): number => FOOT + stepsOf({ variant, side }) * STEP;
const LONG_BLOCK = 0.25, SHORT_BLOCK = 0.2; // stacked, as tall as a stone post two steps up

/** The four walls of a socket standing on a floor at height `foot`, centred at (x, z) in body coordinates. */
function collar(x: number, z: number, foot: number): PartDef[] {
  const h = 0.05, c = (HOLE + COLLAR) / 2, w = HOLE + 2 * COLLAR;
  return [
    part.box([COLLAR, h, w], { at: [x - c, foot + h / 2, z] }),
    part.box([COLLAR, h, w], { at: [x + c, foot + h / 2, z] }),
    part.box([HOLE, h, COLLAR], { at: [x, foot + h / 2, z - c] }),
    part.box([HOLE, h, COLLAR], { at: [x, foot + h / 2, z + c] }),
  ];
}

/** A bearer across the underside of the deck at x (deck coordinates), resting on a post. */
const bearer = (x: number): PartDef => part.box([0.05, PAD, DECK[2] - 0.03], { at: [x, -DECK[1] / 2 - PAD / 2, 0] });

export default defineRoom<Variant>({
  id: 'shoring-swap',
  number: 59,
  title: 'Deck and trolley jack',
  group: 'Building and stacking',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Move both stone posts from under the deck into their outlines in the rack, with the deck in its outline.',
  notes: 'The jack rolls along its rail under the deck, and its head lifts. The deck is too heavy to carry; its ends ride up and down in guides. The posts and the pieces on the bench can be carried and stood in the sockets.',
  palette: 'sherbet',
  size: [6.4, 3, 6.2],
  spawn: { at: [0, 2.3], look: [0, 0.45, Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    // Each end in turn: the jack beside its post, the head up a stop, the stone post to the rack, a replacement as
    // tall as it in its socket, the head down. The right end first, then the carriage across to the left.
    // The replacement as tall as an end's stone post: the timber post for a low footing, the short post for one a
    // step up, the two blocks stacked for one two steps up.
    const replacement = ({ side }: { side: Side }): SolutionStep[] => {
      const socket: Vec3 = [side * PX, footOf({ variant, side }), Z];
      const steps = stepsOf({ variant, side });
      if (steps === 2) {
        return [
          { take: 'long block' }, { put: 'long block', at: socket },
          { take: 'short block' }, { put: 'short block', on: 'long block' },
        ];
      }
      const name = steps === 0 ? 'timber post' : 'short post';
      return [{ take: name }, { put: name, at: socket }];
    };
    return [
      { click: 'jack carriage', times: 1 },
      { click: 'jack head', times: 1 },
      { take: 'right stone post' },
      { put: 'right stone post', at: [RACK_X[1], RACK_FOOT, RACK_Z] },
      ...replacement({ side: 1 }),
      { click: 'jack head', times: -1 },
      { click: 'jack carriage', times: -2 },
      { click: 'jack head', times: 1 },
      { take: 'left stone post' },
      { put: 'left stone post', at: [RACK_X[0], RACK_FOOT, RACK_Z] },
      ...replacement({ side: -1 }),
      { click: 'jack head', times: -1 },
    ];
  },
  build(r, variant) {
    // A post or block, its origin at its foot so that one socket stands any of them upright.
    const piece = ({ name, size, at, mass, color, seatsOnly = false }: { name: string; size: Vec3; at: Vec3; mass: number; color: string; seatsOnly?: boolean }): BodyRef =>
      r.body({ name, at, mass, carry: true, seatsOnly, color, friction: 0.6, parts: [part.box(size, { at: [0, size[1] / 2, 0] })] });

    // The two footings, each with a socket and a stone post standing in it, and a guide for the deck's end pin:
    // two uprights the pin rides up and down between. A footing a step or two higher has its stone post as much
    // shorter, so the deck stands level and at the same height in every version.
    for (const [sx, name] of [[-1, 'left socket'], [1, 'right socket']] as const) {
      const g = sx * (GUIDE_X - PX), foot = footOf({ variant, side: sx });
      const footing = r.body({
        at: [sx * PX, 0, Z], fixed: true,
        parts: [
          part.box([0.52, foot, 0.4], { at: [sx * 0.06, foot / 2, 0] }),
          ...collar(0, 0, foot),
          part.box([0.05, 1.0 - foot, 0.05], { at: [g, (1.0 + foot) / 2, -0.075] }),
          part.box([0.05, 1.0 - foot, 0.05], { at: [g, (1.0 + foot) / 2, 0.075] }),
          part.box([0.07, 0.05, 0.22], { at: [g, 1.025, 0] }),
        ],
      });
      r.seat({ name, body: footing, at: [sx * PX, foot, Z], radius: 0.13 });
    }
    // A stone post on a higher footing is as much shorter, and weighs as much less as it is shorter.
    const stone = '#aaa49f';
    const stonePost = ({ name, side }: { name: string; side: Side }): BodyRef => {
      const steps = stepsOf({ variant, side });
      return piece({ name, size: [POST[0], POST[1] - steps * STEP, POST[2]], at: [side * PX, footOf({ variant, side }), Z], mass: 24 - 2 * steps, color: stone });
    };
    const left = stonePost({ name: 'left stone post', side: -1 });
    const right = stonePost({ name: 'right stone post', side: 1 });

    // The deck, with a bearer under it over each post.
    const deckAt: Vec3 = [0, UNDER + DECK[1] / 2, Z];
    const deck = r.body({
      name: 'deck', at: deckAt, mass: DECK_M - AXLE_M, color: '#dc8246', friction: 0, angularDamping: 0.5,
      parts: [
        part.box(DECK),
        bearer(-PX),
        bearer(PX),
        // A pin out of each end, between its guide's uprights, with a collar outside them.
        ...[-1, 1].flatMap((sx) => [
          part.cylinder(0.03, 0.11, { at: [sx * (DECK[0] / 2 + 0.055), 0, 0], rot: [0, 0, 90], color: '#8a7a6c', visualOnly: true }),
          part.cylinder(0.045, 0.015, { at: [sx * (GUIDE_X + 0.04), 0, 0], rot: [0, 0, 90], color: '#8a7a6c', visualOnly: true }),
        ]),
        ...[-0.75, -0.25, 0.25, 0.75].map((x) => part.box([0.012, 0.004, DECK[2] - 0.02], { at: [x, DECK[1] / 2 + 0.001, 0], color: '#a87c4f', visualOnly: true })),
      ],
    });

    // The joints do what the guides show: the deck rises and falls, and turns on an axle. The axle sits level with
    // the posts' tops, so the deck tips about the line its bearers rest on and does not scrub them sideways. It is
    // hidden inside the deck. Passive joints need a little friction: with none at all they lock.
    const axleAt: Vec3 = [0, UNDER - PAD, Z];
    const axle = r.body({ at: axleAt, mass: AXLE_M, parts: [part.box([0.06, 0.03, DECK[2] - 0.08], { at: [0, PAD + DECK[1] / 2, 0] })] });
    r.slide(r.room, axle, { at: axleAt, axis: [0, 1, 0], limits: [-0.7, 0.3], friction: 1e-4 });
    r.hinge(axle, deck, { at: axleAt, axis: [0, 0, 1], limits: [-0.6, 0.6], friction: 1e-4 });

    // The jack: a carriage on a floor rail under the deck, and a head that rises up its column.
    const railY = 0.04;
    const rail = r.body({
      at: [0, 0, Z], fixed: true,
      parts: [
        part.box([1.36, railY, 0.14], { at: [0, railY / 2, 0] }),
        part.box([0.04, 0.07, 0.18], { at: [-0.66, 0.035, 0] }),
        part.box([0.04, 0.07, 0.18], { at: [0.66, 0.035, 0] }),
      ],
    });
    const baseY = railY + 0.004 + 0.03;
    const carriage = r.body({
      name: 'jack carriage', at: [0, baseY, Z], mass: 4, role: 'worked',
      parts: [
        part.box([0.22, 0.06, 0.3]),
        part.box([0.1, 0.36, 0.1], { at: [0, 0.21, 0] }),
        // A tongue out from under the deck for the grip; drawn only, so the carriage stays balanced on its rail.
        part.box([0.05, 0.04, 0.16], { at: [0, 0, 0.23], visualOnly: true }),
      ],
    });
    r.slide(rail, carriage, {
      at: [0, baseY, Z], axis: [1, 0, 0], stops: [-JACK_X, 0, JACK_X], start: 1,
      stiffness: 3000, damping: 2500, maxForce: 40,
      handle: { name: 'jack carriage', at: [0, 0, 0.31], normal: [0, 0, 1] },
    });
    // A ball on a ram, slick, so it meets the deck at one point and rolls along under it. Only the ball is
    // solid; the cup, the ram and the arm that brings the grip out from under the deck are drawn.
    const headY = UNDER - GAP - BALL;
    const head = r.body({
      name: 'jack head', at: [0, headY, Z], mass: HEAD_M, role: 'worked', friction: 0,
      parts: [
        part.ball(BALL),
        part.cylinder(0.065, 0.04, { at: [0, -BALL + 0.005, 0], visualOnly: true }),
        part.cylinder(0.03, 0.34, { at: [0, -0.2, 0], visualOnly: true }),
        part.box([0.05, 0.04, 0.32], { at: [0, -0.07, 0.17], visualOnly: true }),
      ],
    });
    // Stiff, so it holds its stop under load; its force cap is what decides whether the deck rises. Overloaded,
    // it sinks a little below its lowest stop.
    r.slide(carriage, head, {
      at: [0, headY, Z], axis: [0, 1, 0], stops: [0, 0.08, 0.16], start: 0, limits: [-0.06, 0.16],
      stiffness: 300000, damping: 30000, maxForce: LIFT * DECK_M * G + HEAD_M * G,
      handle: { name: 'jack head', at: [0, -0.05, 0.24], normal: [0, 1, 0], along: [0, 0, 1] },
    });

    // The bench, with the replacements standing on it, each in its place.
    const [bx, by, bz] = BENCH;
    const bench = r.body({
      at: [bx, 0, bz], fixed: true,
      parts: [
        part.box([1.34, 0.05, 0.5], { at: [0, by - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, by - 0.05, 0.06], { at: [sx * 0.6, (by - 0.05) / 2, sz * 0.19] }))),
      ],
    });
    const timber = '#c98d4f', yellow = '#e8b44a';
    const at = (i: number): Vec3 => [bx - 0.48 + i * 0.32, by, bz];
    // They go down only into a seat: a socket, the top of the other block, or a place on the bench, welded on the
    // bench and on the other block so that none can be nudged off loose. So under the deck each stands square in a
    // socket, never on a socket's rim (a step higher) or toppled against the jack (wedged at any height).
    const replacements = [
      piece({ name: 'timber post', size: POST, at: at(0), mass: 16, color: timber, seatsOnly: true }),
      piece({ name: 'short post', size: [POST[0], POST[1] - STEP, POST[2]], at: at(1), mass: 14, color: timber, seatsOnly: true }),
      piece({ name: 'long block', size: [POST[0], LONG_BLOCK, POST[2]], at: at(2), mass: 10, color: yellow, seatsOnly: true }),
      piece({ name: 'short block', size: [POST[0], SHORT_BLOCK, POST[2]], at: at(3), mass: 8, color: yellow, seatsOnly: true }),
    ];
    replacements.forEach((holding, i) => r.seat({ name: `bench place ${i + 1}`, body: bench, at: at(i), accepts: replacements, attach: 'weld', holding }));
    const [, , long, short] = replacements;
    // Either block stands squarely on the other.
    r.seat({ name: 'top of the long block', body: long, at: [at(2)[0], by + LONG_BLOCK, bz], accepts: [short], attach: 'weld' });
    r.seat({ name: 'top of the short block', body: short, at: [at(3)[0], by + SHORT_BLOCK, bz], accepts: [long], attach: 'weld' });

    // The rack by the left wall: a plinth with two sockets, a rail behind, and the stone posts' outlines.
    const rx = (RACK_X[0] + RACK_X[1]) / 2;
    const rack = r.body({
      at: [rx, 0, RACK_Z], fixed: true,
      parts: [
        part.box([1.1, RACK_FOOT, 0.42], { at: [0, RACK_FOOT / 2, 0] }),
        ...RACK_X.flatMap((x) => collar(x - rx, 0, RACK_FOOT)),
        part.box([0.05, 0.8, 0.05], { at: [-0.52, 0.4, -0.18] }),
        part.box([0.05, 0.8, 0.05], { at: [0.52, 0.4, -0.18] }),
        part.box([1.12, 0.06, 0.05], { at: [0, 0.78, -0.18] }),
      ],
    });
    RACK_X.forEach((x, i) => r.seat({ name: `rack ${i + 1}`, body: rack, at: [x, RACK_FOOT, RACK_Z], radius: 0.13, accepts: [left, right] }));
    r.outline(left, { at: [RACK_X[0], RACK_FOOT, RACK_Z] });
    r.outline(right, { at: [RACK_X[1], RACK_FOOT, RACK_Z] });

    // A stone post stands in a rack socket: either post in either socket, upright, within 6 cm of its outline.
    const stands = (post: BodyRef, x: number): Check => (s) => {
      if (s.held() === post.id) return false;
      const p = s.position(post.id), q = s.rotation(post.id);
      const up = 1 - 2 * (q[0] * q[0] + q[2] * q[2]);
      return trig.hypot(p[0] - x, p[2] - RACK_Z) <= 0.06 && Math.abs(p[1] - RACK_FOOT) <= 0.03 && up >= trig.cos((6 * Math.PI) / 180);
    };
    const [x1, x2] = RACK_X;
    r.goal(
      (s) => (stands(left, x1)(s) && stands(right, x2)(s)) || (stands(left, x2)(s) && stands(right, x1)(s)),
      // Tight in height and tilt: a short post, or the deck left on the jack, is 2 cm low and a degree or more out.
      r.outline(deck, { at: deckAt, vertical: 0.008, angle: 0.7 }),
    );
  },
});
