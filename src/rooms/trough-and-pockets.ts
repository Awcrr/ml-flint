//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Trough and pockets: a long trough in an orchard shed, open-topped and wide enough to stand in, sloping down from the
// back wall toward the room; a heavy ball behind a gate at its high end; and along it three iron trapdoor pockets that
// the ball, let go, rolls over, one of them painted green.
//
// The trough is 4.6 m long and 62 cm wide inside, its floor falling 4 degrees. Its walls stand 35 cm over its floor
// (more than a step) and its floor 0.42 to 0.74 m over the room's, so the way in is a door in its right wall near the
// low end, with two steps up to it outside; the low end is walled. The ball, 20 cm across and 5 kg, runs in a channel
// 24 cm wide sunk 3.5 cm along the left wall, which is glass above the channel's floor, so the channel and its flaps
// show from the room; the robot walks on the floor beside the channel, and its middle, which stands within 4 cm of the
// trough's middle line, never comes over it, so it never stands on a flap. The gate is a paddle hanging into the
// channel below the ball from an axle across the trough, cranked open from outside the right wall; opened, the ball
// rolls the trough's length over all three pockets and drops through a hole at the channel's end into the bin under
// it. Each pocket is a flap of iron 45 cm long (8 kg) in the channel's floor over a pit glazed in front, hinged at its
// high end and sprung shut (a notch holding the flap's own weight and 10.8 N·m more): a ball rolling over it runs off
// its low end before it gives way, and a ball resting on it more than 22 cm down from its hinge, on its lower half,
// opens it and drops into the pit. The flaps' hinges stand 1.9, 2.5 and 3.1 m down the floor, 15 cm of channel between
// one pocket and the next. Nothing can be carried.
//
// The crux: nothing in the trough can stop the ball over a pocket, and the robot, standing in the trough, can: its
// body is a stop that can stand anywhere. The ball rolls up against it and comes to rest a body's radius ahead of its
// middle, not at its feet: it meets the robot's round foot low on its side, and rests with its middle 17 to 26 cm up the
// trough from the robot's (22 cm on the trough's middle line, less the further from the channel the robot stands). So
// the robot stands just past the green pocket's low end, 1 to 25 cm past it on the middle line, and the ball comes to
// rest on the flap's lower half, which gives way. The box: to drop a rolling ball into a pocket on its way you time its
// release or slow it down, and the trough has nothing to slow it with, and the gate only lets it go.
//
// The trap is the radius. Beside the green pocket's high end, the robot stops the ball on the lower half of the pocket
// before it, which drops it there; beside the green flap's middle it stops it on the flap near the hinge, where the flap
// only leans (the near miss), and a step back lets the ball roll slowly down the flap and drop; beside its high end
// the ball stops in the channel short of it, and let go it gathers speed and runs over every pocket to the bin; and more
// than 25 cm past the green pocket the ball stops beyond it, and runs on to the bin when let go. The distractor is the
// gate, which only lets the ball go, early or late.
//
// Variants: which pocket is green. v0 the middle one, v1 the first, v2 the last; each solution walks round to the door,
// in, and up the trough to stand 10 cm past the green flap's low end (3.05, 2.45 and 3.65 m down the floor), and opens
// the gate. The trough, the flaps, the ball and the goal are the same in all three; a player tells them apart by looking
// at which flap is green, plainly, from the room through the glass or from inside. No answer opens another: each drops
// the ball into its own pocket, and the places on the middle line where the robot stops the ball over each pocket's
// lower half (2.40 to 2.60 m, 2.96 to 3.20 and 3.60 to 3.80), or near its hinge for a step back (from 2.15, 2.81 and
// 3.35 m), lie 15 cm or more apart.
//
// How it is built:
// - The robot's body (core/body.ts) is a stop the ball rests against without lifting or shifting it. Its support, found
//   by a cast of its capsule down from 5 cm over its feet, is a part it meets under its feet, never a moving part met
//   at its side, and standing still it is never moved out of what has come into it; were it to stand on whatever the
//   cast met first, a ball pressed against the robot's foot (or its shin: anything touching it below the waist) would
//   be met before the floor, so the robot would stand on the ball, ride it and be shoved along with it, and the ball
//   would end in whichever pocket that carried it to.
// - The channel runs along the left wall so that the robot never stands on a flap, and so that the ball meets the
//   robot's foot from the side, its middle 7 cm over the robot's floor: a ball in a slot under the robot's middle would
//   meet its foot from underneath, its surface there nearly flat enough to stand on.
// - The flaps are heavy and stiffly sprung: a light flap would sit soft in its notch, dip under a passing ball, and the
//   ball, running off its low end, strike the lip beyond and stop. Hinged at the high end, a passing ball crosses the
//   half that holds it first; the lip past each flap slopes down 1.5 cm to it, so a ball running off a flap that has
//   dipped meets a ramp, not a corner, and each pit runs on 10 cm under the lip, so a ball falling from the flap's low end
//   falls clear. Hinged at the low end instead, a passing ball would meet the flap's weakest point first and drop into
//   the first pocket. At 4 degrees the ball leaves each flap at 0.85 m/s or more and gathers speed again before the
//   next; at 3 it would leave the third at half a metre a second, and with a light flap stick there.
// - The door is in the right wall, away from where the robot starts.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// --- The trough: its floor falls SLOPE degrees from its high end (by the back wall) toward its low end. Everything
// along it is placed by `along`: u down the floor from the high end, v off the floor, w across it.
const SLOPE = 4;
const SIN = trig.sin(deg(SLOPE)), COS = trig.cos(deg(SLOPE));
const Z_HIGH = -3.2; // the high end
const LENGTH = 4.6; // the floor, high end to low end
const Y_LOW = 0.42; // the floor at the low end, over the room's
const Y_HIGH = Y_LOW + LENGTH * SIN;
const WIDTH = 0.62; // inside, wall to wall: the robot's middle stands within 4 cm of the trough's middle
const WALL = 0.05, WALL_HIGH = 0.35; // the walls stand higher than a step above the floor
// The ball's channel, sunk along the left wall: the robot's middle never comes over it, so it never stands on a flap.
const CHANNEL = 0.24, CHANNEL_DEEP = 0.035;
const CHANNEL_W = -WIDTH / 2 + CHANNEL / 2; // its middle, across the trough
const PLINTH = 0.9; // how far the trough's body reaches down from its floor (below the room's floor everywhere)
// The way in: a gap in the right wall near the low end, with two steps up to it outside; the low end is walled.
const DOOR_FROM = 3.85, DOOR_TO = 4.45, TREAD = 0.3;

// --- The ball and the gate.
const BALL = 0.1, BALL_KG = 5;
const GATE_AT = 0.45, GATE_AXLE = 0.45; // the gate's axle, along the floor and over it

// --- The pockets: a flap in the channel's floor over a pit, hinged at its high end. Each pit runs on past its flap's
// low end under a lip of the channel's floor, so a ball falling from the flap's low end falls clear; the lip's edge
// slopes down to the flap, so a ball rolling off a flap that has dipped meets a ramp rather than a corner.
const POCKET = 0.45, POCKET_GAP = 0.15, FIRST_POCKET = 1.9;
const PIT_DEEP = 0.3, PIT_RUN = 0.1;
const LIP = 0.03, CHAMFER = 0.04, CHAMFER_DROP = 0.015;
const END_HOLE = 4.1, END_HOLE_LENGTH = 0.3; // the hole at the channel's end, over the bin
const FLAP_KG = 8, FLAP_THICK = 0.025, FLAP_GAP = 0.006, FLAP_OPEN = 60;
/** A ball resting further than this down a flap from its hinge gives it way; the hold also carries the flap itself. */
const HOLD_AT = 0.22;
const HOLD = BALL_KG * 9.81 * HOLD_AT + FLAP_KG * 9.81 * (POCKET / 2);

const WOOD = '#a8794e', PALE_WOOD = '#cfae84', IRON = '#6c6f75', BALL_COLOR = '#4b3a2e';

/** Where a point given along the trough stands in the room: u down its floor, v off it, w across it. */
const along = ({ u, v = 0, w = 0 }: { u: number; v?: number; w?: number }): Vec3 =>
  [w, Y_HIGH + v * COS - u * SIN, Z_HIGH + v * SIN + u * COS];

/** A box in the trough's frame, from u0 to u1 along it, v0 to v1 off its floor and w0 to w1 across it. */
const slab = ({ u0, u1, v0, v1, w0, w1, color, clear }: { u0: number; u1: number; v0: number; v1: number; w0: number; w1: number; color?: string; clear?: boolean }): PartDef =>
  part.box([w1 - w0, v1 - v0, u1 - u0], { at: [(w0 + w1) / 2, (v0 + v1) / 2, (u0 + u1) / 2], color, clear });

/** Where a pocket's flap starts, at its hinge (pockets counted from 0, at the high end). */
const pocketAt = ({ pocket }: { pocket: number }) => FIRST_POCKET + pocket * (POCKET + POCKET_GAP);

/** Where the robot stands for a pocket: its middle 10 cm past the flap's low end, on the trough's middle line. */
const standFor = ({ pocket }: { pocket: number }): [number, number] => {
  const at = along({ u: pocketAt({ pocket }) + POCKET + 0.1 });
  return [at[0], at[2]];
};
/** The way in: the door's middle, down the trough, and where the walk to it starts, outside the foot of the steps. */
const doorZ = along({ u: (DOOR_FROM + DOOR_TO) / 2 })[2];
const STEPS_FOOT = WIDTH / 2 + WALL + 2 * TREAD + 0.35;

interface Variant {
  /** Which pocket is green, from the high end. */
  green: number;
}

export default defineRoom<Variant>({
  id: 'trough-and-pockets',
  number: 243,
  title: 'Trough and pockets',
  group: 'Rolling balls',
  abilities: ['combined-mechanisms', 'embodiment'],
  goal: 'Drop the ball into the green pocket.',
  notes: 'Your robot is solid here and weighs 60 kg: a ball rolling into it stops against it. The way into the trough is the door in its right wall. The gate holds the ball at the trough\'s high end. Each pocket is a flap hinged at its high end and sprung shut: it holds a ball rolling over it, and gives way under one resting on its lower half.',
  palette: 'orchard',
  size: [6, 3.2, 7],
  spawn: { at: [-1.6, 2.6], look: [0, 0.5, -0.8] },
  body: true,
  variants: [{ green: 1 }, { green: 0 }, { green: 2 }],
  solution: (v) => [
    { walk: [STEPS_FOOT, 2.4] },
    { walk: [STEPS_FOOT, doorZ] },
    { walk: [0, doorZ] },
    { walk: standFor({ pocket: v.green }) },
    { click: 'gate', times: 1 },
  ],
  build(r, v) {
    const rot: Vec3 = [SLOPE, 0, 0];
    const left = -WIDTH / 2, right = WIDTH / 2, channelEdge = left + CHANNEL;
    const parts: PartDef[] = [];
    // The floor the robot walks on, right of the channel, all the way down; the right wall, but for the door, where it
    // stops at the floor; the left wall above the channel's floor, glass, so the channel shows from the room; and the
    // walls at either end.
    parts.push(slab({ u0: 0, u1: LENGTH, v0: -PLINTH, v1: 0, w0: channelEdge, w1: right }));
    parts.push(slab({ u0: 0, u1: DOOR_FROM, v0: -PLINTH, v1: WALL_HIGH, w0: right, w1: right + WALL, color: PALE_WOOD }));
    parts.push(slab({ u0: DOOR_FROM, u1: DOOR_TO, v0: -PLINTH, v1: 0, w0: right, w1: right + WALL, color: PALE_WOOD }));
    parts.push(slab({ u0: DOOR_TO, u1: LENGTH, v0: -PLINTH, v1: WALL_HIGH, w0: right, w1: right + WALL, color: PALE_WOOD }));
    parts.push(slab({ u0: 0, u1: LENGTH, v0: -CHANNEL_DEEP, v1: WALL_HIGH, w0: left - WALL, w1: left, clear: true }));
    parts.push(slab({ u0: -WALL, u1: 0, v0: -PLINTH, v1: WALL_HIGH, w0: left - WALL, w1: right + WALL, color: PALE_WOOD }));
    parts.push(slab({ u0: LENGTH, u1: LENGTH + WALL, v0: -PLINTH, v1: WALL_HIGH, w0: left - WALL, w1: right + WALL, color: PALE_WOOD }));
    // Under the channel: solid, but for a pit under each pocket and the bin under the end hole, each glazed in front.
    const pits = [0, 1, 2].map((pocket) => ({ u0: pocketAt({ pocket }), u1: pocketAt({ pocket }) + POCKET + PIT_RUN }));
    pits.push({ u0: END_HOLE, u1: END_HOLE + END_HOLE_LENGTH });
    let from = 0;
    for (const pit of pits) {
      parts.push(slab({ u0: from, u1: pit.u0, v0: -PLINTH, v1: -CHANNEL_DEEP, w0: left - WALL, w1: channelEdge }));
      parts.push(slab({ u0: pit.u0, u1: pit.u1, v0: -PLINTH, v1: -CHANNEL_DEEP - PIT_DEEP, w0: left - WALL, w1: channelEdge }));
      parts.push(slab({ u0: pit.u0, u1: pit.u1, v0: -CHANNEL_DEEP - PIT_DEEP, v1: -CHANNEL_DEEP, w0: left - WALL, w1: left, clear: true }));
      from = pit.u1;
    }
    parts.push(slab({ u0: from, u1: LENGTH, v0: -PLINTH, v1: -CHANNEL_DEEP, w0: left - WALL, w1: channelEdge }));
    // Each pocket's lip, its edge sloping down to the flap.
    for (let pocket = 0; pocket < 3; pocket++) {
      const u = pocketAt({ pocket }) + POCKET, top = -CHANNEL_DEEP, under = top - LIP;
      const points: Vec3[] = [];
      for (const w of [left, channelEdge]) {
        points.push([w, top - CHAMFER_DROP, u], [w, under, u], [w, top, u + CHAMFER], [w, top, u + PIT_RUN], [w, under, u + PIT_RUN]);
      }
      parts.push(part.hull(points));
    }
    const trough = r.body({ name: 'trough', at: along({ u: 0 }), rot, fixed: true, color: WOOD, parts });

    // The steps up to the door, outside the right wall: the top one a step below the trough's floor there, the bottom
    // one a step above the room's.
    const doorFrom = along({ u: DOOR_FROM })[2], doorTo = along({ u: DOOR_TO })[2];
    for (const [step, top] of [[0, 0.3], [1, 0.15]] as const) {
      r.box({ at: [right + WALL + (step + 0.5) * TREAD, top / 2, (doorFrom + doorTo) / 2], size: [TREAD, top, doorTo - doorFrom], fixed: true, color: PALE_WOOD });
    }

    // The flaps: iron plates, the green pocket's painted green, each hinged at its high end and sprung shut.
    for (let pocket = 0; pocket < 3; pocket++) {
      const hinge = pocketAt({ pocket });
      const flap = r.body({
        name: `flap ${pocket + 1}`, at: along({ u: hinge + POCKET / 2, v: -CHANNEL_DEEP - FLAP_THICK / 2, w: CHANNEL_W }), rot, mass: FLAP_KG,
        role: 'worked', color: pocket === v.green ? 1 : IRON,
        parts: [part.box([CHANNEL - 2 * FLAP_GAP, FLAP_THICK, POCKET - 2 * FLAP_GAP])],
      });
      r.hinge(trough, flap, {
        at: along({ u: hinge + FLAP_GAP, v: -CHANNEL_DEEP - FLAP_THICK / 2, w: CHANNEL_W }), axis: [1, 0, 0],
        limits: [0, deg(FLAP_OPEN)], notches: { at: [0], hold: HOLD }, stiffness: 20000, damping: 30,
      });
    }

    // The gate: a bar across the channel at the height of the ball's middle, on an arm hanging from an axle across the
    // trough, swung up toward the low end by a crank outside the right wall. The ball shows over and under the bar.
    const axle = along({ u: GATE_AT, v: GATE_AXLE, w: CHANNEL_W });
    const arm = GATE_AXLE + CHANNEL_DEEP - BALL;
    const gate = r.body({
      name: 'gate', at: axle, rot, mass: 1, role: 'worked',
      parts: [
        part.box([0.025, arm, 0.025], { at: [CHANNEL / 2 - 0.03, -arm / 2, 0] }),
        part.box([CHANNEL - 0.02, 0.03, 0.03], { at: [0, -arm, 0] }),
        part.cylinder(0.015, WIDTH + 2 * WALL + 0.06, { rot: [0, 0, 90], at: [-CHANNEL_W, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.hinge(trough, gate, {
      at: axle, axis: [-1, 0, 0], stops: [0, deg(100)], start: 0, maxForce: 30,
      handle: { name: 'gate', at: [right + WALL + 0.03 - CHANNEL_W, 0, 0], normal: [1, 0, 0] },
    });

    const ball = r.ball({
      name: 'ball', at: along({ u: GATE_AT - 0.015 - BALL - 0.003, v: -CHANNEL_DEEP + BALL + 0.002, w: CHANNEL_W }),
      radius: BALL, mass: BALL_KG, friction: 0.6, restitution: 0.02, linearDamping: 0.02, color: BALL_COLOR,
    });

    const green = pocketAt({ pocket: v.green });
    const pit = r.zone({ name: 'green pit', at: along({ u: green + (POCKET + PIT_RUN) / 2, v: -CHANNEL_DEEP - PIT_DEEP / 2, w: CHANNEL_W }), size: [CHANNEL, PIT_DEEP, POCKET + PIT_RUN] });
    r.goal(pit.holds(ball));
  },
});
