//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Carriage and portcullises: let a heavy portcullis down through a spring, hold the stretch, and spend it lifting a lighter one, which hangs on the spring as high as the pin lets it.
//
// Two portcullises stand in the back wall with a long bench running out from the wall between them. On the bench a coil
// spring pulls a carriage forward against its stop with 240 N, and 3 N more for every centimetre it stretches. The
// carriage bridges two slots, and in each slot rides a shuttle, the end of a cable that runs back along the slot, up
// the wall and over to one portcullis, so a portcullis hanging on its cable pulls its shuttle back towards the wall.
// The left portcullis (55 kg) is up, held by a pawl on its frame; the right one (30 kg) is down, and its outline stands
// some way up its frame with nothing there to hold it: only its cable can, up to the stops at the top of the frame. One
// pin, dropped through a hole in the carriage into the eye of the shuttle beneath, joins the carriage to that shuttle;
// it goes down only into a hole or its block. The carriage has one hole over the left slot and five in a row over the
// right, 10 cm apart, numbered here 1 to 5 from the front. The left shuttle's eye starts under the left hole; the right
// shuttle's eye is long and lies far back, where the right holes only come over it once the carriage has been drawn
// back most of its travel. The right shuttle runs on a rail that climbs 4 cm in a metre towards the front, and its eye
// has a floor, just under a seated pin's foot while the shuttle is home, behind a pocket at the front where the pin
// bears; a sprung plunger stands 2 cm out of the eye's front into that pocket until a pin pushes it in.
//
// The spring alone never lifts the right portcullis (240 N against its 294 N); it can only with energy taken from the
// left one's fall. So the left portcullis must come down through the spring: pin the left shuttle and lift the left
// pawl, and the portcullis sinks 87 cm to its sill, drawing the carriage back 82 cm and stretching the spring to about
// 487 N, still short of the portcullis's own 540 N. The carriage pawl, dropped into its rack, holds the stretch while
// the pin comes out and goes into a right hole; all five now stand over the right shuttle's eye. Lifting the carriage
// pawl lets the spring draw the carriage forward. The pin runs free along the eye until it meets the eye's front,
// pushing the plunger in, then drags the shuttle forward and up its rail, and the right portcullis rises until the
// spring has eased to the 300 N that just carries it and its shuttle, at 20 cm of stretch, and hangs there. So it rises
// as far as the carriage still had to go to that 20 cm when the pin met the eye, less a centimetre of the cable's slack
// and stretch: a pin in hole 1 meets it with the carriage 76 cm back and floats the portcullis 55 cm up, and each hole
// further back meets it 10 cm later and floats it 10 cm lower, at 45, 35, 25 and 15 cm.
//
// Variants: how high the outline stands, and so which hole the pin must go in to float the portcullis there.
//   v0  outline 35 cm up: hole 3
//   v1  outline 15 cm up: hole 5
//   v2  outline 55 cm up: hole 1
// The answers are every other hole, so none is next to another and a near miss finds none; the holes between are
// wrong in every variant. Another variant's hole leaves the portcullis 20 or 40 cm from this one's outline, and a hole
// either side of the answer 10 cm, where the goal holds it to 2 cm. A wrong hole spends the stretch, and only the reset
// gives it back: the left portcullis is already down, and pulling the pin from under the right one drops it and lets
// the carriage run forward to its stop. Nor can one stroke be stepped down from float to float: a pin moved back to
// another hole while the portcullis floats finds no room in the eye, with the floor up under every hole behind the
// pocket and the plunger out in the pocket itself, and by the time the shuttle is home again the eye's front has run
// back past every hole. Floating to a higher outline, the portcullis passes a lower one within 2 cm for a fifth of a
// second at most, and the carriage pawl cannot stop it on the way (see the physics notes), so no answer lies on the
// way to another's. A player tells the variants apart by the outline's height, the same portcullis's outline 35, 15 or
// 55 cm up its frame. Which hole gives that height is reckoned from the spring's numbers, as above (the notes leave out
// the shuttle's 6 N, which moves every float 2 cm), or found by trying: one hole floats the portcullis some whole number
// of 10 cm steps from the outline, which is how many holes the answer lies away, nearer the front if it hangs too low.
//
// The trap is lifting the left pawl first, since that portcullis has to come down anyway: it drops to its sill on its
// own, its shuttle runs back alone, and the spring is never stretched. Pinning a right hole first does nothing (no
// shuttle lies under it), and pulling the pin before the carriage pawl is down lets the spring snap the carriage back
// to its stop. The carriage pawl bites only in the teeth at the back of its rack, once the carriage stands 79 cm back
// or more; dropped sooner, it rests on the smooth rail ahead of them and lifts again. Each of these leaves the room
// needing a reset, as does a wrong hole.
//
// A carried ring on each cable's end, set on a hook on the carriage, each cable long enough to reach the hook wherever
// the carriage stood, would not do: a cable's slack at the hook changes one for one with the carriage's travel, so a
// right cable taut enough to lift its portcullis from the stretched position is some 65 cm short with the carriage
// forward, and a piece set down beyond its cable's reach is snapped taut at once: hooking the right ring early, or the
// left ring after its portcullis had dropped alone, would yank the carriage back and stretch the spring for nothing. So
// the cables end in shuttles that only their cables move, and the carried piece is a pin that joins the carriage to a
// shuttle by contact alone, only where the two already line up, and does no work of its own. The pin has to go in from
// above, below eye height, so the spring lies along a waist-high bench and the cables rise from its far end.
//
// The outline floats where the hole puts it, so the answer is not one fixed procedure that anyone who knew the trick of
// storing the fall could carry out without looking; the left portcullis is heavy and falls far enough to give the
// stroke room for five holes, and the carriage pawl bites only at the back of its rack. With the right shuttle running
// level and its eye open from end to end, one stroke could be stepped down through every answer: a pin taken from a
// hole while the portcullis floated and put straight into one further back would catch the falling shuttle at that
// hole's own float, and a plan that floated it at hole 1 and moved the pin to hole 3 and then to hole 5, each within 8
// frames (and in a solution's steps within none, as a take there runs no time before the put), would open v2, v0 and v1
// in turn. The climbing rail, the floor and the plunger leave the pin no way into the right eye but with the shuttle
// home, and a pin that goes down only into a seat cannot be stood loose in a hole instead.
//
// Physics. The cable solver sees only the mass of the body at a cable's end, and the spring's pull reaches a shuttle
// through the pin, so a light shuttle would let its cable stretch 6 cm; at 16 kg it stretches under 2 cm. The left
// shuttle's eye stands 1.5 cm ahead of the pin and its cable has 2 cm of slack, so the stroke leaves the carriage 82 to
// 83 cm back, and the ratchet gives half a centimetre when the pin comes out; the right shuttle's eye takes a pin in
// any right hole from 78 cm back (hole 1's pin must clear the plunger) to 90 cm, the carriage's back stop. Hole 1 meets
// the eye at 76.25 cm, the carriage comes to rest 20.3 cm back, and the cable's slack and stretch take 1 cm of the
// shuttle's 56 cm, so the portcullis floats at 55.0. Where the pin meets the eye, and so the float, does not depend on
// how long the stroke was. Damping brings the left portcullis down through the spring in about 2.8 s; alone, it falls
// at 1.8 m/s at most, and an unpinned carriage snaps back at 1.9 m/s. The right portcullis's slide is damped lightly
// and the carriage's more, so the rise is near critically damped: it overshoots its float by 1.2 cm at most and settles
// within 1 cm of it about 2 s after the release. The pin meets the eye's front at up to 1.9 m/s, and the front is 5 cm
// thick, so it cannot pass through. The rack is toothed only for the end of the stroke so that the pawl can never stop
// the rise part way and hold the portcullis at a lower outline: a pin first meets the eye with the carriage 76.25 cm
// back, the pawl bites only from 79 cm, and anywhere ahead of that its tooth lands on the rail, which holds it a third
// of the way down, nearer its raised stop, so the ratchet does not engage and the pawl lifts again. The rail is its own
// slick body and the pawl's motor gentle, so a tooth resting on it does not brake the carriage either. The carriage
// pawl turns about the line of the carriage's travel: a pawl turning across it would be knocked over its midpoint
// whenever the carriage jolted against a shuttle, and the ratchet would catch again.
//
// The right shuttle's rail climbs 4 cm in a metre: the shuttle rises 0.6 cm at the lowest float and 2.2 cm at the
// highest, its top still clear of the carriage, and its weight up the rail is the 6 N the spring carries over the
// portcullis's 294 N. Rising along the pin as it climbs, the eye's front would drag on it, and the drag would let the
// float stand anywhere within a couple of centimetres, so the right shuttle, its plunger and the pin are all slick. The
// floor stands 2 mm under a seated pin's foot with the shuttle home, and a piece is tried 2 mm up where it is set down,
// so the floor bars the pin once the shuttle has run 10 cm from home, short of the lowest float's 16 cm. The plunger is
// light and out of the load: pushed in, it stands flush with the eye's front and the pin bears on the front around it;
// drawn out with 60 N, it springs out within a frame of the pin's leaving, against the shuttle's lurch back. So a pin
// moved back while the portcullis floats has nowhere to go: it is refused until the eye's front has passed that hole,
// and then seats with nothing under it. The front passes before the floor drops because the carriage, unloaded,
// springs forward as the shuttle falls back. A pin that goes down only into a seat cannot instead be stood loose in a
// hole on the risen floor, to hang by its head once the floor ran out from under it and catch the front as a seated
// one does.
//
// Only hands far faster than a person's get round the pawl: the pin moved from the left hole straight into a right hole
// within 3 to 16 frames (from hole 1 to hole 5), before the carriage has run past, catches the portcullis with no pawl;
// in a solution's steps, where a take runs no time before the put, it always does. Either way the float is the hole's
// own, so it opens only that hole's variant. A load held against a stop by its cable (the left portcullis on its sill
// while pinned) buzzes by a millimetre, because the cable solver counts gravity's pull on a body its stop is holding;
// the goal tolerances are twenty times that.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

// The bench runs from the player towards the back wall. Everything on it moves along z; "back" is towards the wall.
const YB = 0.95; // the bench top
const SLOT_X = 0.12; // the two slots, either side of the middle board
const SLOT_W = 0.12;
const Z_FRONT = -0.1, Z_BACK = -2.6; // the bench's ends
const ZC0 = -1.25; // the carriage's centre (and its left hole) against its stop
const CW = 0.5, CD = 0.5; // the carriage's width across the bench and depth along it
const ZA = -0.15; // the spring's front anchor
const ZV = -2.78; // the plane the cables rise in and the portcullises hang in
const Y_TOP = 2.45; // the cables' run overhead
const PRELOAD = 240; // newtons
const RATE = 300; // newtons per metre
const DROP = 0.87; // the left portcullis's fall to its sill
const BACK = 0.9; // the carriage's travel to its back stop
const BITE = 0.79; // how far back the carriage must stand for its pawl's tooth to drop past the rail into the rack's teeth
const LIFT_MAX = 0.62; // the right portcullis's rise to the stops at the top of its frame
const PX = 1.35; // the portcullises' centres, either side of the bench
const W_L = 0.85, H_L = 1.0, M_L = 55;
const W_R = 0.75, H_R = 0.85, M_R = 30;
const SILL = 0.02;
const R = 0.06; // sheave radius
const ROD = 0.04; // the pin's square rod
const ROD_L = 0.12;
const HC = 0.05; // the carriage's holes, square
// The five holes over the right slot, numbered from the front: each one's place along the carriage from its centre.
const HOLE_STEP = 0.1;
const RIGHT_HOLES = [2, 1, 0, -1, -2].map((stepsFromCentre) => stepsFromCentre * HOLE_STEP);
// How far back the carriage stands when a pin in right hole 1 meets the front of the right shuttle's eye; each hole
// further back meets it a hole's step later.
const CATCH_1 = 0.7625;
const HOLE_X = 0.06; // a shuttle's eye: its width
const EYE_L = 0.12, EYE_R = 0.62; // the left and right shuttles' eyes: their length
const SH_W = 0.1, SH_H = 0.08, SH_BACK = 0.18; // a shuttle: width, height, solid length behind its eye
const YS = YB + 0.01 - SH_H / 2; // the left shuttle's centre, and its cable: its top stands just proud of the bench
const Y_PIN = YB + 0.055 - ROD_L / 2; // a seated pin's centre: its rod's top flush with the carriage's top
const SHUTTLE_M = 16, CARRIAGE_M = 12, PIN_M = 2;
// The right shuttle rides lower, on a rail that climbs CLIMB for every metre it runs towards the front, so it rises
// under the carriage as it is drawn forward. Its eye has a floor behind a pocket at the front, standing FLOOR_GAP under
// a seated pin's foot while the shuttle is home and coming up into the pin's way once it has left home. A plunger in
// the eye's front stands out PLUNGER_OUT into the pocket, drawn out with PLUNGER_HOLD; a pin bearing on the front has
// pushed it in flush.
const RIGHT_SINK = 0.015;
const YS_R = YS - RIGHT_SINK; // the right shuttle's centre, and its cable
const CLIMB = 0.04;
const FLOOR_GAP = 0.002;
const POCKET = ROD + 0.006; // the floorless front of the right eye: a pin bearing on the front, and a little room
const PLUNGER_W = 0.02, PLUNGER_H = 0.03, PLUNGER_L = 0.04, PLUNGER_M = 0.3; // across, up, and along the eye
const PLUNGER_OUT = 0.02;
const PLUNGER_HOLD = 60; // newtons
const CARRIAGE_DAMP = 200, RIGHT_DAMP = 20; // the carriage's and the right portcullis's slides: damping (N per m/s)

const IRON = '#5d6066', DARK = '#3b3a3f', TIMBER = '#b08a5e', STEEL = '#a9adb3', BRASS = '#e0b04a';
const rad = (d: number) => (d * Math.PI) / 180;

/** A version of the room: the height of the right portcullis's outline over its sill, and the hole that floats it there. */
interface Variant { lift: number; hole: number }

/** A portcullis grille w x h, its origin at its centre: stiles, rails, bars between and a lifting eye on top. */
function grille(w: number, h: number, t: number, bars: number): PartDef[] {
  const out: PartDef[] = [
    part.box([t, h, 0.05], { at: [-w / 2 + t / 2, 0, 0] }),
    part.box([t, h, 0.05], { at: [w / 2 - t / 2, 0, 0] }),
    part.box([w, t * 1.4, 0.05], { at: [0, h / 2 - t * 0.7, 0] }),
    part.box([w, t, 0.05], { at: [0, -h / 2 + t / 2, 0] }),
    part.box([0.05, 0.06, 0.03], { at: [0, h / 2 + 0.03, 0], color: DARK }),
  ];
  for (let i = 1; i < bars; i++) {
    const x = -w / 2 + (i * w) / bars;
    out.push(part.box([t * 0.7, h - t, 0.04], { at: [x, 0, 0], visualOnly: true }));
  }
  for (const f of [0.32, 0.64]) out.push(part.box([w - t, t * 0.6, 0.045], { at: [0, -h / 2 + f * h, 0], visualOnly: true }));
  return out;
}

const pathLength = (pts: Vec3[]) => pts.slice(1).reduce((s, p, i) => s + trig.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);

/** The stretches of the span `from` to `to` left between the cuts (each a pair of ends). */
const gapsBetween = ({ from, to, cuts }: { from: number; to: number; cuts: [number, number][] }): [number, number][] => {
  const gaps: [number, number][] = [];
  let gapStart = from;
  for (const [cutStart, cutEnd] of [...cuts].sort((first, second) => first[0] - second[0])) {
    if (cutStart > gapStart) gaps.push([gapStart, cutStart]);
    gapStart = cutEnd;
  }
  if (to > gapStart) gaps.push([gapStart, to]);
  return gaps;
};

export default defineRoom<Variant>({
  id: 'store-the-fall',
  number: 124,
  title: 'Carriage and portcullises',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Leave the left portcullis on its sill and raise the right portcullis into its outline.',
  notes: 'The spring pulls the carriage away from the wall with 240 N, and 3 N more for every centimetre it stretches. The left portcullis weighs 55 kg, the right one 30 kg, and nothing holds the right one up but its cable. Each portcullis\'s cable ends in a shuttle in a slot under the carriage. The pin, dropped through a hole in the carriage into the eye of the shuttle beneath, joins the two. The right shuttle climbs a little as it is drawn forward, and its eye then has no room for the pin. The carriage pawl, when down, lets the carriage move towards the wall but not back; it drops into its rack only where the rack is toothed, at the back. The left pawl holds the left portcullis up.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [1.1, 1.1], look: [-0.1, 1.2, -2.4] },
  variants: [
    { lift: 0.35, hole: 3 },
    { lift: 0.15, hole: 5 },
    { lift: 0.55, hole: 1 },
  ],
  solution: ({ hole }): SolutionStep[] => [
    { take: 'pin' },
    { put: 'pin', on: 'carriage', offset: [-SLOT_X - 0.045, 0] },
    { click: 'left pawl', times: 1 },
    { click: 'carriage pawl', times: 1 },
    { take: 'pin' },
    { put: 'pin', on: 'carriage', offset: [SLOT_X + 0.045, RIGHT_HOLES[hole - 1]] },
    { click: 'carriage pawl', times: -1 },
  ],
  build(r, { lift }) {
    const works: PartDef[] = [];
    const box = (size: Vec3, at: Vec3, o: { color?: string | number; visualOnly?: boolean } = {}) => works.push(part.box(size, { ...o, at }));

    // --- The bench: three boards with open slots between them, on legs, and a block at the front for the spring.
    const len = Z_FRONT - Z_BACK, zm = (Z_FRONT + Z_BACK) / 2;
    const mid = SLOT_X - SLOT_W / 2, side = SLOT_X + SLOT_W / 2;
    box([2 * mid, 0.05, len], [0, YB - 0.025, zm], { color: TIMBER });
    for (const s of [-1, 1]) {
      box([0.14, 0.05, len], [s * (side + 0.07), YB - 0.025, zm], { color: TIMBER });
      for (const z of [Z_FRONT - 0.08, Z_BACK + 0.08]) box([0.06, YB - 0.05, 0.06], [s * (side + 0.1), (YB - 0.05) / 2, z], { color: TIMBER });
      box([0.04, 0.06, len - 0.1], [s * (side + 0.1), 0.25, zm], { color: TIMBER });
    }
    box([2 * side + 0.28, 0.05, 0.16], [0, YB - 0.075, Z_FRONT - 0.08], { color: TIMBER });
    box([0.08, 0.1, 0.05], [0, YB + 0.05, ZA + 0.025], { color: IRON });
    // The carriage's stops, and the rack its pawl drops into, on a ledge outside the right board: toothed only at the
    // back, where the carriage stands once drawn back nearly its full travel; ahead of that a smooth rail stands proud
    // of the teeth, so a pawl dropped there rests on it, short of its stop, and does not bite.
    for (const s of [-1, 1]) box([0.05, 0.05, 0.03], [s * 0.21, YB + 0.025, ZC0 + CD / 2 + 0.015], { color: IRON, visualOnly: true });
    const PAWL_X = 0.29, PAWL_ARM = 0.13; // the carriage pawl's pivot, beside the carriage, and its reach out over the rack
    const rackX = PAWL_X + PAWL_ARM, rack0 = ZC0 + 0.08, rack1 = ZC0 - BACK - 0.05, railEnd = ZC0 - BITE + 0.015;
    box([0.035, 0.03, rack0 - rack1], [rackX, YB - 0.015, (rack0 + rack1) / 2], { color: IRON });
    for (let z = rack1 + 0.02; z < railEnd; z += 0.04) {
      works.push(part.wedge([0.04, 0.018, 0.03], { at: [rackX, YB + 0.009, z], rot: [0, 90, 0], color: IRON, visualOnly: true }));
    }
    // (The rail itself is a body of its own, built below, slick so that a tooth resting on it never brakes the carriage.)
    // The block the pin stands in, on the left board ahead of the carriage.
    const holder: Vec3 = [-0.25, YB, ZC0 + CD / 2 + 0.3];
    for (const [sx, sz, dx, dz] of [[0.11, 0.025, 0, 0.0425], [0.11, 0.025, 0, -0.0425], [0.025, 0.06, 0.0425, 0], [0.025, 0.06, -0.0425, 0]] as const) {
      box([sx, 0.06, sz], [holder[0] + dx, YB + 0.03, holder[2] + dz], { color: IRON });
    }

    // --- The back wall: a board behind the cables, the sheaves, and the portcullis frames.
    box([0.6, 1.7, 0.03], [0, 1.65, -2.98], { color: '#d9c6a5', visualOnly: true });
    const sheave = (c: Vec3, axis: 'x' | 'z') => {
      works.push(part.cylinder(R, 0.03, { at: c, rot: axis === 'x' ? [0, 0, 90] : [90, 0, 0], color: BRASS, visualOnly: true }));
      works.push(part.cylinder(0.012, 0.1, { at: c, rot: axis === 'x' ? [0, 0, 90] : [90, 0, 0], color: DARK, visualOnly: true }));
    };
    const frame = (px: number, w: number, top: number) => {
      box([0.09, top, 0.14], [px - w / 2 - 0.05, top / 2, ZV]);
      box([0.09, top, 0.14], [px + w / 2 + 0.05, top / 2, ZV]);
      box([w / 2 + 0.03, 0.08, 0.14], [px - w / 4 - 0.035, top + 0.04, ZV]);
      box([w / 2 + 0.03, 0.08, 0.14], [px + w / 4 + 0.035, top + 0.04, ZV]);
      box([w + 0.2, SILL, 0.16], [px, SILL / 2, ZV], { color: DARK, visualOnly: true });
      box([w - 0.02, top, 0.01], [px, top / 2, -2.995], { color: '#4b4038', visualOnly: true });
    };
    frame(-PX, W_L, 2.0);
    frame(PX, W_R, 1.6);
    for (const s of [-1, 1]) box([0.08, 0.06, 0.1], [PX + s * (W_R / 2 - 0.04), SILL + LIFT_MAX + H_R + 0.03, ZV], { color: DARK, visualOnly: true });

    // Each cable: along its slot, down under the lead sheave at the bench's back end, up the wall, over a corner sheave,
    // across to the sheave over its portcullis and down to the portcullis's eye.
    const rig = ({ s, ys }: { s: -1 | 1; ys: number }): Vec3[] => {
      const x = s * SLOT_X, zl = ZV + R;
      sheave([x, ys + R, zl], 'x');
      sheave([x + s * R, Y_TOP - R, ZV], 'z');
      sheave([s * PX - s * R, Y_TOP - R, ZV], 'z');
      // Each sheave up the wall on a bracket back to the wall; the lead sheave on a post up from the floor.
      box([0.04, 0.04, 0.2], [x + s * R, Y_TOP - R, ZV - 0.12], { color: IRON });
      box([0.04, 0.04, 0.2], [s * PX - s * R, Y_TOP - R, ZV - 0.12], { color: IRON });
      box([0.025, ys + R + 0.07, 0.025], [x + 0.04 * s, (ys + R + 0.07) / 2, zl], { color: IRON, visualOnly: true });
      return [[x, ys, zl], [x, ys + R, ZV], [x, Y_TOP - R, ZV], [x + s * R, Y_TOP, ZV], [s * PX - s * R, Y_TOP, ZV], [s * PX, Y_TOP - R, ZV]];
    };
    const runL = rig({ s: -1, ys: YS }), runR = rig({ s: 1, ys: YS_R });
    const fixed = r.body({ name: 'works', at: [0, 0, 0], fixed: true, parts: works });
    r.body({
      name: 'rail', at: [rackX, YB + 0.016, (rack0 + railEnd) / 2], fixed: true, friction: 0, color: STEEL,
      parts: [part.box([0.04, 0.032, rack0 - railEnd])],
    });

    // --- The left portcullis, up, held by the pawl on its frame, whose tooth rests on the rack up its right stile.
    const yL = SILL + DROP + H_L / 2;
    const rackL: PartDef[] = [];
    for (let y = -H_L / 2 + 0.03; y < H_L / 2 - 0.05; y += 0.05) {
      rackL.push(part.wedge([0.025, 0.05, 0.03], { at: [W_L / 2 - 0.03, y, 0.04], rot: [0, 180, 90], color: DARK, visualOnly: true }));
    }
    const left = r.body({ name: 'left portcullis', at: [-PX, yL, ZV], mass: M_L, color: 3, friction: 0.4, parts: [...grille(W_L, H_L, 0.06, 6), ...rackL] });
    const pawlAt: Vec3 = [-PX + W_L / 2 + 0.085, 0.95, ZV + 0.09];
    const lpawl = r.body({
      name: 'left pawl', at: pawlAt, mass: 1, role: 'worked',
      parts: [
        part.cylinder(0.03, 0.03, { rot: [90, 0, 0] }),
        part.box([0.15, 0.035, 0.02], { at: [-0.065, 0, 0], visualOnly: true }),
        part.box([0.03, 0.04, 0.02], { at: [-0.125, -0.03, 0], visualOnly: true }),
      ],
    });
    const lpawlJ = r.hinge(fixed, lpawl, {
      at: pawlAt, axis: [0, 0, -1], stops: [0, rad(25)], stiffness: 300, damping: 40, maxForce: 40,
      handle: { name: 'left pawl', at: [-0.058, 0, 0.01], normal: [0, 0, 1], look: 'lift' },
    });
    r.slide(fixed, left, {
      at: [-PX, yL, ZV], axis: [0, 1, 0], limits: [-DROP, 0.02], friction: 250,
      stiffness: 100000, damping: 5000, maxForce: 2500, ratchet: { dir: 1, pawl: lpawlJ, engaged: 0 },
    });

    // --- The right portcullis, down on its sill, hanging free on its cable up to the stops at the top of its frame.
    const yR = SILL + H_R / 2;
    const right = r.body({ name: 'right portcullis', at: [PX, yR, ZV], mass: M_R, color: 4, friction: 0.4, parts: grille(W_R, H_R, 0.045, 5) });
    r.slide(fixed, right, { at: [PX, yR, ZV], axis: [0, 1, 0], limits: [0, LIFT_MAX], friction: RIGHT_DAMP, maxForce: 2500 });

    // --- The shuttles, each in its slot: an eye at the front, a block behind it where the cable is tied, and in the right
    // one a floor behind the pocket at the front of the eye, and a square hole through the front for the plunger.
    const shuttle = ({ name, x, y, z, eyeLength, frontThickness, color, friction, floor, frontHole }: {
      name: string; x: number; y: number; z: number; eyeLength: number; frontThickness: number; color: number; friction: number;
      floor?: { top: number; pocket: number }; frontHole?: { width: number; height: number };
    }): BodyRef => r.body({
      name, at: [x, y, z], mass: SHUTTLE_M, color, friction,
      parts: [
        ...(frontHole
          ? [
            ...[-1, 1].map((side) => part.box([(SH_W - frontHole.width) / 2, SH_H, frontThickness], { at: [side * (SH_W + frontHole.width) / 4, 0, eyeLength / 2 + frontThickness / 2] })),
            ...[-1, 1].map((side) => part.box([frontHole.width, (SH_H - frontHole.height) / 2, frontThickness], { at: [0, side * (SH_H + frontHole.height) / 4, eyeLength / 2 + frontThickness / 2] })),
          ]
          : [part.box([SH_W, SH_H, frontThickness], { at: [0, 0, eyeLength / 2 + frontThickness / 2] })]),
        part.box([(SH_W - HOLE_X) / 2, SH_H, eyeLength], { at: [-(SH_W + HOLE_X) / 4, 0, 0] }),
        part.box([(SH_W - HOLE_X) / 2, SH_H, eyeLength], { at: [(SH_W + HOLE_X) / 4, 0, 0] }),
        part.box([SH_W, SH_H, SH_BACK], { at: [0, 0, -eyeLength / 2 - SH_BACK / 2] }),
        ...(floor ? [part.box([HOLE_X, floor.top - y + SH_H / 2, eyeLength - floor.pocket], { at: [0, (floor.top - y - SH_H / 2) / 2, -floor.pocket / 2] })] : []),
      ],
    });
    // The left shuttle's eye sits under the carriage's left hole, its front 1.5 cm ahead of a pin there. The right
    // shuttle's long eye lies far enough back that the carriage's right holes only come over it near the end of the
    // stroke, and its front is where a pin in right hole 1 meets it with the carriage CATCH_1 back. Its front is thick,
    // so a pin running free along the eye cannot pass through it. The right shuttle and its plunger are slick, and so is
    // the pin, so that the front rising along the pin as the shuttle climbs does not drag on it.
    const zShL = ZC0 + ROD / 2 + 0.015 - EYE_L / 2;
    const zShR = ZC0 + RIGHT_HOLES[0] + ROD / 2 - CATCH_1 - EYE_R / 2;
    const shL = shuttle({ name: 'left shuttle', x: -SLOT_X, y: YS, z: zShL, eyeLength: EYE_L, frontThickness: 0.03, color: 3, friction: 0.4 });
    const shR = shuttle({
      name: 'right shuttle', x: SLOT_X, y: YS_R, z: zShR, eyeLength: EYE_R, frontThickness: 0.05, color: 4, friction: 0,
      floor: { top: Y_PIN - ROD_L / 2 - FLOOR_GAP, pocket: POCKET }, frontHole: { width: PLUNGER_W + 0.004, height: PLUNGER_H + 0.004 },
    });
    r.slide(fixed, shL, { at: [-SLOT_X, YS, zShL], axis: [0, 0, -1], limits: [0, DROP + 0.1], friction: 15 });
    const climbAxis: Vec3 = [0, -CLIMB, -Math.sqrt(1 - CLIMB * CLIMB)]; // the right shuttle's rail, towards the wall
    r.slide(fixed, shR, { at: [SLOT_X, YS_R, zShR], axis: climbAxis, limits: [-(LIFT_MAX + 0.1), 0], friction: 15 });
    // The plunger, standing out of the eye's front; a pin bearing on the front pushes it in flush, and it can go 1 mm further.
    const plungerAt: Vec3 = [SLOT_X, YS_R, zShR + EYE_R / 2 - PLUNGER_OUT + PLUNGER_L / 2];
    const plunger = r.body({ name: 'plunger', at: plungerAt, mass: PLUNGER_M, color: STEEL, friction: 0, parts: [part.box([PLUNGER_W, PLUNGER_H, PLUNGER_L])] });
    r.slide(shR, plunger, {
      at: plungerAt, axis: climbAxis, limits: [-(PLUNGER_OUT + 0.001), 0], friction: 2, stiffness: 40000, damping: 100,
      notches: { at: [0], hold: PLUNGER_HOLD },
    });

    const cable = ({ from, x, y, tailZ, run, portcullis, headY, slack }: { from: BodyRef; x: number; y: number; tailZ: number; run: Vec3[]; portcullis: BodyRef; headY: number; slack: number }) => {
      const points: Vec3[] = [[x, y, tailZ], ...run, [run[run.length - 1][0], headY, ZV]];
      r.cable({
        points: points.map((at, index) => [index === 0 ? from : index === points.length - 1 ? portcullis : fixed, at] as [BodyRef, Vec3]),
        length: pathLength(points) + slack,
      });
    };
    cable({ from: shL, x: -SLOT_X, y: YS, tailZ: zShL - EYE_L / 2 - SH_BACK + 0.01, run: runL, portcullis: left, headY: SILL + DROP + H_L + 0.06, slack: 0.02 });
    cable({ from: shR, x: SLOT_X, y: YS_R, tailZ: zShR - EYE_R / 2 - SH_BACK + 0.01, run: runR, portcullis: right, headY: SILL + H_R + 0.06, slack: 0.01 });

    // --- The carriage: a plate bridging both slots, riding just clear of the bench, with one hole over the left slot
    // and five in a row over the right.
    const CT = 0.03, cy = YB + 0.025 + CT / 2;
    const leftHoleX = -SLOT_X, rightHoleX = SLOT_X;
    const holeSpan = ({ centre }: { centre: number }): [number, number] => [centre - HC / 2, centre + HC / 2];
    // The plate in strips along the bench, side by side: solid, the left hole's, solid, the right holes', solid.
    const columns: { fromX: number; toX: number; holes: [number, number][] }[] = [
      { fromX: -CW / 2, toX: leftHoleX - HC / 2, holes: [] },
      { fromX: leftHoleX - HC / 2, toX: leftHoleX + HC / 2, holes: [holeSpan({ centre: 0 })] },
      { fromX: leftHoleX + HC / 2, toX: rightHoleX - HC / 2, holes: [] },
      { fromX: rightHoleX - HC / 2, toX: rightHoleX + HC / 2, holes: RIGHT_HOLES.map((centre) => holeSpan({ centre })) },
      { fromX: rightHoleX + HC / 2, toX: CW / 2, holes: [] },
    ];
    const plate: PartDef[] = columns.flatMap(({ fromX, toX, holes }) => gapsBetween({ from: -CD / 2, to: CD / 2, cuts: holes }).map(([fromZ, toZ]) =>
      part.box([toX - fromX, CT, toZ - fromZ], { at: [(fromX + toX) / 2, 0, (fromZ + toZ) / 2] })));
    // A brass collar round each hole.
    const collar = ({ x, z }: { x: number; z: number }): PartDef[] => [
      part.box([HC + 0.04, 0.012, 0.02], { at: [x, CT / 2 + 0.006, z + HC / 2 + 0.01], color: BRASS, visualOnly: true }),
      part.box([HC + 0.04, 0.012, 0.02], { at: [x, CT / 2 + 0.006, z - HC / 2 - 0.01], color: BRASS, visualOnly: true }),
      part.box([0.02, 0.012, HC], { at: [x + HC / 2 + 0.01, CT / 2 + 0.006, z], color: BRASS, visualOnly: true }),
      part.box([0.02, 0.012, HC], { at: [x - HC / 2 - 0.01, CT / 2 + 0.006, z], color: BRASS, visualOnly: true }),
    ];
    plate.push(...collar({ x: leftHoleX, z: 0 }), ...RIGHT_HOLES.flatMap((offset) => collar({ x: rightHoleX, z: offset })));
    // The eye the spring is hooked to, and a lug on the right for the pawl.
    plate.push(part.box([0.04, 0.05, 0.03], { at: [0, CT / 2 + 0.02, CD / 2 - 0.015], color: DARK }));
    plate.push(part.box([PAWL_X - CW / 2 + 0.02, 0.04, 0.05], { at: [(CW / 2 + PAWL_X) / 2, 0.0, 0] }));
    const carriage = r.body({ name: 'carriage', at: [0, cy, ZC0], mass: CARRIAGE_M, color: STEEL, friction: 0.4, parts: plate });
    // The carriage pawl, pinned to the lug, raised; dropped, its tooth lies in the rack. It turns about the line of the
    // carriage's travel (see the physics notes). Its tooth is solid, to rest on the rail; its motor is gentle and the rail
    // slick, so a tooth resting there does not drag on the carriage.
    const cpAt: Vec3 = [PAWL_X, cy + 0.01, ZC0];
    const RAISE = 20;
    const cpawl = r.body({
      name: 'carriage pawl', at: cpAt, rot: [0, 0, RAISE], mass: 1, role: 'worked', friction: 0,
      parts: [
        part.cylinder(0.025, 0.05, { rot: [90, 0, 0] }),
        part.box([PAWL_ARM + 0.01, 0.025, 0.025], { at: [PAWL_ARM / 2, 0, 0], visualOnly: true }),
        part.box([0.025, 0.045, 0.03], { at: [PAWL_ARM, -0.025, 0] }),
      ],
    });
    const cpawlJ = r.hinge(carriage, cpawl, {
      at: cpAt, axis: [0, 0, 1], stops: [0, -rad(RAISE)], stiffness: 60, damping: 6, maxForce: 4,
      handle: { name: 'carriage pawl', at: [PAWL_ARM * 0.55 - 0.012, 0.0125, 0], normal: [0, 1, 0], look: 'lift' },
    });
    r.slide(fixed, carriage, {
      at: [0, cy, ZC0], axis: [0, 0, -1], limits: [0, BACK], friction: CARRIAGE_DAMP,
      stiffness: 40000, damping: 2500, maxForce: 1500, ratchet: { dir: 1, pawl: cpawlJ, engaged: 1 },
    });
    const sa: Vec3 = [0, cy + CT / 2 + 0.02, ZC0 + CD / 2];
    r.spring(fixed, carriage, { anchorA: [0, sa[1], ZA], anchorB: sa, stiffness: RATE, rest: ZA - sa[2] - PRELOAD / RATE });

    // --- The pin: a square rod with a round head, standing in its block.
    const pin = r.body({
      name: 'pin', at: [holder[0], YB + ROD_L / 2 + 0.001, holder[2]], mass: PIN_M, carry: true, seatsOnly: true, color: 2, friction: 0,
      parts: [part.box([ROD, ROD_L, ROD]), part.cylinder(0.035, 0.02, { at: [0, ROD_L / 2 + 0.01, 0] })],
    });
    r.seat({ name: 'pin block', at: [holder[0], YB + ROD_L / 2 + 0.001, holder[2]], accepts: [pin], radius: 0.1 });
    r.seat({ name: 'left hole', body: carriage, at: [leftHoleX, Y_PIN, ZC0], attach: 'weld', accepts: [pin], radius: 0.06 });
    RIGHT_HOLES.forEach((offset, index) => r.seat({ name: `right hole ${index + 1}`, body: carriage, at: [rightHoleX, Y_PIN, ZC0 + offset], attach: 'weld', accepts: [pin], radius: 0.06 }));

    r.goal(
      r.outline(left, { at: [-PX, yL - DROP, ZV] }),
      r.outline(right, { at: [PX, yR + lift, ZV], vertical: 0.02 }),
    );
  },
});
