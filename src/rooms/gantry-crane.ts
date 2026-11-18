//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gantry crane: a lid rests on the cargo it covers. The cargo goes onto its stand first, then the lid back on top.
//
// One gantry: a carriage on an overhead rail, a crosspiece that rises and falls beneath it, and two jaws with
// lips that close together. The lips lift a load from below, so a load is only taken from a stand narrower
// than itself, and only set down on one. At the bottom of the lift the lips still hang 35 cm above the floor, just
// under the top of a stand, so a load let go anywhere but on a stand drops where they never get under it again. The
// jaws cannot close on the cargo while the lid sits on it, so the lid must come off first and wait somewhere it can
// be lifted from again; and a wall between the near and far stations has to be cleared at the top of the lift.
//
// The carriage stops over six stations in a row, 1.2 m apart: the near stand, where the cargo (a 26 cm cube) starts
// under its lid (60 cm across and 50 cm deep, its top pitched to a ridge); three stations between, with the wall
// between the second and the third; the far stand; and past it a bay, through a doorway whose posts stand 32 cm apart
// across the rail, so that the jaws (28 cm deep) and the cargo pass through it and the lid does not. The stands are
// 10 cm wide and 40 cm tall. Each of the three stations between, and the bay, holds a slab on the floor, 90 cm wide
// and 3 cm tall, which takes nothing, or a third stand, which takes either load; three of the four hold slabs. Where
// the third stand is, is the variant:
//     v0  at the first station          the lid onto it, the cargo across, the lid back on top of it
//     v1  at the third, past the wall   the same, the lid going over the wall to wait
//     v2  in the bay                    the lid cannot go through the doorway, so it waits on the far stand while
//                                       the cargo goes past it into the bay, then on the near stand while the
//                                       cargo comes back to the far one: the lid to the far stand, the cargo into
//                                       the bay, the lid back to the near stand, the cargo to the far stand, the
//                                       lid on top. Five carries for three.
// In v0 and v1 the cargo can go the long way round too, waiting on the third stand as it waits in v2's bay. The crux
// stands in all three: the lid comes off first and can only wait on a stand, in v2 first on the cargo's own goal and
// then where the cargo started.
//
// No variant's answer opens another. Nothing but a stand, or the cargo standing on one, holds a load where both lips
// can get under it: a load let go over a slab lies lower than the lips go (a cargo on a slab stands 29 cm high, a lid
// lies 19 cm high), where neither the jaws nor a load they carry can touch it, whatever the carriage and the jaws do;
// one that falls off a stand lies on the floor, or leans on the stand with an end on the floor, where no lip gets under
// it; and the cargo let go over the lid slides off its pitched top. So a plan that leaves a load at one variant's third
// stand loses it on a slab in the others, and a plan using only the near and far stands, which every variant has,
// cannot work: once the lid is off the cargo and on the far stand, the cargo has nowhere to go. The answers sit at the
// first station, the third and the bay, never neighbours. A wrong try spoils the room until it is reset.
// A player tells the variants apart by looking:
// where the third stand is. Or by trying, cheaply and undoably: lowered over a slab, a load hangs 35 cm above it at the
// bottom of the lift and lifts away again; and the lid carried at the doorway stops the carriage short, which goes back
// to the far stand.
//
// Physics. The jaws are slick (friction 0) and the loads nearly so (0.1), and the jaws press with at most 60 N, so a
// jaw pressed on a load's side pinches it with at most 6 N, less than either weighs (the lid 1.5 kg, the cargo 2 kg):
// only the lips lift. The jaws are stiff (6000 N/m), so that a carried load, pushed against one jaw as the carriage
// sets off, keeps 3.3 cm on the other's lip. The lid's top rises 10 cm over its 30 cm half-width, a slope of 1 in 3
// where the loads' friction holds 1 in 10. The lintel over the doorway is above the top of the lift. The stations that
// take nothing are low slabs, not blocks as tall as a stand with the cargo on it or posts 30 cm wide that take the lid
// but not the cargo, and the lid is pitched, not flat. A cargo left on a block can be pushed off its edge onto a lip
// beyond it and lifted; one left on a post is wedged up by the jaws snapping in over the post's top; and one let go on
// a flat lid rides on it when the lid is lifted, and can be taken off it again: each as the contacts happen to fall,
// unmarked and unlike from variant to variant.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';

const Z = -1; // the gantry's line across the room
const RAIL_Y = 2.45;
const JAW_TOP = 1.6; // jaw centre at the top of the lift
const JAW_HALF = 0.25;

// The carriage's stops along the rail: the near stand, three stations, the far stand, and the bay past it.
const STOPS = [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0];
const NEAR = 0, FAR = 4, BAY = 5, START = 2;
const MIDDLE = [1, 2, 3];
const WALL_X = 0; // the wall between the near and far stations
const DOOR_X = 2.4; // the doorway into the bay

// Sizes. The cargo is a 26 cm cube and the lid 60 cm across and 50 cm deep, its eaves 6 cm thick and its top pitched
// to a ridge 10 cm higher; the stands are 10 cm wide and 40 cm tall; a slab is 90 cm wide and 3 cm tall.
const CARGO = 0.26, LID: [number, number, number] = [0.6, 0.06, 0.5], RIDGE = 0.1;
const STAND_W = 0.1, STAND_H = 0.4;
const TOP_H = STAND_H + CARGO; // where a lid on the cargo on a stand sits
const SLAB_W = 0.9, SLAB_H = 0.03;
// The doorway's posts stand 32 cm apart across the rail: the jaws (28 cm deep) and the cargo pass, the lid does not.
const DOOR_GAP = 0.32, JAW_DEPTH = 0.28;

// The jaws: open, their inner faces stand 0.44 m either side of centre, and the lips reach 7 cm in from them. Closed on
// a load, a jaw stands 1.5 cm off its side, and its lip 5.5 cm under it.
const JAW_OPEN = 0.44, LIP = 0.07, GAP = 0.015;
// Stops, closed to open, as how far each jaw has closed: on the cargo, on the lid, open.
const JAW_STOPS = [JAW_OPEN - (CARGO / 2 + GAP), JAW_OPEN - (LID[0] / 2 + GAP), 0];
const J_CARGO = 0, J_LID = 1, J_OPEN = 2;
// The jaws are slick and press gently, and the loads nearly slick: a jaw pressed on a load's side cannot pinch it up.
const JAW_FORCE = 60, LOAD_FRICTION = 0.1;
// Jaw centre heights, low to high: a load on a stand, a lid on the cargo, carrying, the top. At the lowest the lips'
// undersides are 35 cm above the floor, higher than the top of a cargo lying on a slab (29 cm).
const LIFTS = [STAND_H + 0.2, TOP_H + 0.2, 1.2, JAW_TOP];
const L_STAND = 0, L_TOP = 1, L_UP = 3;

type Station = 'slab' | 'stand';
/** What stands at each of the three stations between, and in the bay. */
type Variant = readonly [Station, Station, Station, Station];

// From the solution's point of view: where each part stands now, so each step can be written as where it goes.
function planner() {
  const steps: SolutionStep[] = [];
  const at: Record<string, number> = { carriage: START, crosspiece: L_UP, 'left jaw': J_OPEN };
  const clickTo = ({ handle, stop }: { handle: string; stop: number }) => {
    if (stop !== at[handle]) steps.push({ click: handle, times: stop - at[handle] });
    at[handle] = stop;
  };
  /** Take a load from one stop to another: open jaws down round it, grip, up, across, down, let go, up. */
  const carry = ({ from, pickAt, to, dropAt, grip }: { from: number; pickAt: number; to: number; dropAt: number; grip: number }) => {
    clickTo({ handle: 'carriage', stop: from });
    clickTo({ handle: 'left jaw', stop: J_OPEN });
    clickTo({ handle: 'crosspiece', stop: pickAt });
    clickTo({ handle: 'left jaw', stop: grip });
    clickTo({ handle: 'crosspiece', stop: L_UP });
    clickTo({ handle: 'carriage', stop: to });
    clickTo({ handle: 'crosspiece', stop: dropAt });
    clickTo({ handle: 'left jaw', stop: J_OPEN });
    clickTo({ handle: 'crosspiece', stop: L_UP });
  };
  return { steps, carry };
}

export default defineRoom<Variant>({
  id: 'gantry-crane',
  number: 14,
  title: 'Gantry crane',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Stand the cargo block on the far stand, with its lid back on top of it, as the outlines show.',
  notes: 'The carriage runs along the rail, the crosspiece rises and falls, and the jaws open and close together. Their lips lift a load from underneath; the jaws are too slick to pinch one up.',
  palette: 'meadow',
  size: [8, 3.2, 6],
  spawn: { at: [0, 2.6], look: [0, 1.0, Z] },
  variants: [
    ['stand', 'slab', 'slab', 'slab'],
    ['slab', 'slab', 'stand', 'slab'],
    ['slab', 'slab', 'slab', 'stand'],
  ],
  solution: (variant) => {
    const { steps, carry } = planner();
    const spare = MIDDLE.find((_, index) => variant[index] === 'stand');
    if (spare !== undefined) {
      // The lid onto the spare stand, the cargo across, the lid back on top of it.
      carry({ from: NEAR, pickAt: L_TOP, to: spare, dropAt: L_STAND, grip: J_LID });
      carry({ from: NEAR, pickAt: L_STAND, to: FAR, dropAt: L_STAND, grip: J_CARGO });
      carry({ from: spare, pickAt: L_STAND, to: FAR, dropAt: L_TOP, grip: J_LID });
    } else {
      // Nothing between takes the lid: it waits on the far stand while the cargo waits in the bay, then on the near
      // stand while the cargo comes back to the far one.
      carry({ from: NEAR, pickAt: L_TOP, to: FAR, dropAt: L_STAND, grip: J_LID });
      carry({ from: NEAR, pickAt: L_STAND, to: BAY, dropAt: L_STAND, grip: J_CARGO });
      carry({ from: FAR, pickAt: L_STAND, to: NEAR, dropAt: L_STAND, grip: J_LID });
      carry({ from: BAY, pickAt: L_STAND, to: FAR, dropAt: L_STAND, grip: J_CARGO });
      carry({ from: NEAR, pickAt: L_STAND, to: FAR, dropAt: L_TOP, grip: J_LID });
    }
    return steps;
  },
  build(r, variant) {
    // The rail on two posts: two girders, with a slot between them that the crosspiece's post rises through.
    const girderDepth = 0.05, slot = 0.08;
    r.body({
      at: [0, RAIL_Y, Z], fixed: true,
      parts: [-1, 1].map((side) => part.box([7.5, 0.12, girderDepth], { at: [0, 0, side * (slot + girderDepth) / 2] })),
    });
    for (const x of [-3.75, 3.75]) r.box({ at: [x, RAIL_Y / 2, Z], size: [0.16, RAIL_Y, 0.2], fixed: true });

    // The carriage runs under the rail on two saddles, one either side of the post; the crosspiece hangs from it on a
    // telescoping post, its sleeve stopping short of the crosspiece at the top of the lift.
    const startX = STOPS[START];
    const carriage = r.body({
      name: 'carriage', at: [startX, RAIL_Y - 0.17, Z], role: 'worked', mass: 4,
      parts: [
        part.box([0.5, 0.16, 0.36]),
        ...[-0.15, 0.15].map((x) => part.box([0.06, 0.03, 0.3], { at: [x, 0.095, 0], visualOnly: true })),
        part.cylinder(0.045, 0.26, { at: [0, -0.21, 0], visualOnly: true }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [startX, RAIL_Y - 0.17, Z], axis: [1, 0, 0], stops: STOPS.map((x) => x - startX), start: START,
      stiffness: 300, damping: 110, maxForce: 70, handle: { name: 'carriage', at: [0, 0.08, 0.18], normal: [0, 0, 1] },
    });

    const crossY = JAW_TOP + JAW_HALF + 0.04;
    const crosspiece = r.body({
      name: 'crosspiece', at: [startX, crossY, Z], role: 'worked', mass: 2,
      parts: [part.box([1.0, 0.08, 0.22]), part.cylinder(0.03, 1.1, { at: [0, 0.59, 0], visualOnly: true })],
    });
    r.slide(carriage, crosspiece, {
      at: [startX, crossY, Z], axis: [0, 1, 0], stops: LIFTS.map((y) => y - JAW_TOP), start: LIFTS.length - 1,
      stiffness: 3000, damping: 700, maxForce: 300, handle: { name: 'crosspiece', at: [0.3, 0, 0.11], normal: [0, 0, 1] },
    });

    // Two jaws with inward lips at the bottom.
    const jawX = JAW_OPEN + 0.015;
    const jaw = ({ side, name }: { side: -1 | 1; name: string }) => r.body({
      name, at: [startX + side * jawX, JAW_TOP, Z], role: 'worked', mass: 0.8, friction: 0,
      parts: [part.box([0.03, 2 * JAW_HALF, JAW_DEPTH]), part.box([LIP, 0.03, JAW_DEPTH], { at: [-side * (0.015 + LIP / 2), -JAW_HALF + 0.015, 0] })],
    });
    const left = jaw({ side: -1, name: 'left jaw' }), right = jaw({ side: 1, name: 'right jaw' });
    const jawStiffness = 6000, jawDamping = 460;
    const leftJaw = r.slide(crosspiece, left, {
      at: [startX - jawX, JAW_TOP, Z], axis: [1, 0, 0], stops: JAW_STOPS, start: J_OPEN,
      stiffness: jawStiffness, damping: jawDamping, maxForce: JAW_FORCE, handle: { name: 'left jaw', at: [-0.015, 0.1, 0], normal: [-1, 0, 0] },
    });
    const rightJaw = r.slide(crosspiece, right, { at: [startX + jawX, JAW_TOP, Z], axis: [1, 0, 0], clicked: false, stiffness: jawStiffness, damping: jawDamping, maxForce: JAW_FORCE });
    r.couple(leftJaw, rightJaw, -1);
    r.handle(right, leftJaw, { name: 'right jaw', sign: 1, at: [0.015, 0.1, 0], normal: [1, 0, 0] });

    // The near and far stands: narrower than the cargo, so the lips get underneath it.
    stand({ builder: r, x: STOPS[NEAR] });
    stand({ builder: r, x: STOPS[FAR] });
    // The three stations between, and the bay.
    variant.forEach((kind, index) => station({ builder: r, kind, x: STOPS[index < MIDDLE.length ? MIDDLE[index] : BAY] }));
    // The wall between the near and far stations.
    r.box({ at: [WALL_X, 0.6, Z], size: [0.12, 1.2, 1.4], fixed: true });
    // The doorway into the bay: two posts across the rail, closer together than the lid is deep, and a lintel above
    // the top of the lift.
    r.body({
      at: [DOOR_X, 1.0, Z], fixed: true,
      parts: [
        ...[-1, 1].map((side) => part.box([0.06, 2.0, 0.06], { at: [0, 0, side * (DOOR_GAP / 2 + 0.03)] })),
        part.box([0.06, 0.08, DOOR_GAP + 0.12], { at: [0, 1.04, 0] }),
      ],
    });

    const cargo = r.box({ name: 'cargo', at: [STOPS[NEAR], STAND_H + CARGO / 2, Z], size: [CARGO, CARGO, CARGO], mass: 2, color: 0, friction: LOAD_FRICTION });
    // The lid's top is pitched, so that the cargo let go over it slides off rather than resting on it.
    const [lidW, lidT, lidD] = LID;
    const lidShape = [-1, 1].flatMap((side) => [
      [-lidW / 2, -lidT / 2, side * lidD / 2], [lidW / 2, -lidT / 2, side * lidD / 2],
      [-lidW / 2, lidT / 2, side * lidD / 2], [lidW / 2, lidT / 2, side * lidD / 2], [0, lidT / 2 + RIDGE, side * lidD / 2],
    ] as [number, number, number][]);
    const lid = r.body({ name: 'lid', at: [STOPS[NEAR], TOP_H + lidT / 2, Z], parts: [part.hull(lidShape)], mass: 1.5, color: 3, friction: LOAD_FRICTION });

    r.goal(
      r.outline(cargo, { at: [STOPS[FAR], STAND_H + CARGO / 2, Z] }),
      r.outline(lid, { at: [STOPS[FAR], TOP_H + LID[1] / 2, Z] }),
    );
  },
});

/** A stand narrower than the cargo. */
function stand({ builder, x }: { builder: Builder; x: number }): void {
  builder.box({ at: [x, STAND_H / 2, Z], size: [STAND_W, STAND_H, 0.3], fixed: true });
}

/** A station: a slab, below the lips' reach, or a stand. */
function station({ builder, kind, x }: { builder: Builder; kind: Station; x: number }): void {
  if (kind === 'slab') builder.box({ at: [x, SLAB_H / 2, Z], size: [SLAB_W, SLAB_H, 0.6], fixed: true });
  else stand({ builder, x });
}
