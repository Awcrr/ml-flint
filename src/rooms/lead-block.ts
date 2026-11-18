//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Walled yard: drag a heavy crate out of a pen, through the one doorway in its front wall, and round into the end
// corner of the yard's lane with a winch, by moving the block its cable runs through.
//
// The yard is a lane along its outer wall with a pen behind its inner wall, all walled shin high: the crate cannot
// cross a wall, but the cable passes over one. A doorway in that wall, 0.9 wide and so 0.1 clear of the crate either
// side, leads from the pen into the lane, a stone cap on the wall's end either side of it. The crate is far too heavy
// to carry and stands at the back of the pen on its centre line, its front 2.0 from the doorway's wall; its outline is
// in the end corner of the lane. The winch stands beyond that end. Its cable runs along the outer wall to a snatch
// block, and from the block to the crate's bail. The block hangs from a traveller on a rail over the outer wall, which
// runs from beside the winch to behind the pen, with twelve stops 0.43 apart. A hauled crate heads straight for the
// last block its cable passes through, not for the winch. With the block anywhere but on the line from the crate
// through the doorway, the crate meets the wall beside the doorway and jams against it. Run the block to the stop on
// that line first, and the crate comes out through the doorway and across the lane to the outer wall; then run the
// block back to the winch, and it comes down the lane into its outline. Running the block back before the crate has
// cleared the doorway drags it against the wall's end.
//
// Variants: the doorway stands at the far end of the wall (v0, the block ten clicks out), in its middle (v1, seven) or
// at its near end (v2, four), 0.6 apart; the pen, the crate, the rail and its stops are the same in all three. A player
// tells them apart by looking: the doorway is a plain gap in the wall, capped either side. The middle doorway's line
// runs straight out from the crate; a side doorway's runs out at 16.7 degrees, through the doorway's middle where the
// crate's front reaches the wall, and meets the rail three stops from the middle one's. A stop one off the line brings
// the crate to the wall 0.2 off the doorway's middle, twice its clearance. A crate left there on the side away from the
// winch can be worked into the doorway by a long haul from the winch's stop, which finds only that variant's answer.
//
// No variant's solution opens another, and nothing short of hours of hauling opens two. Everything in the yard but the
// doorway is the same in every variant, and the crate starts in the same place on the same cable, so it takes the same
// path in all three until its front first reaches the doorway's wall. If it goes through one variant's doorway there,
// it is against the wall in the other two, its middle half a metre or more from their doorways' middles, and a crate
// against that wall stays there: it is only ever pulled toward the rail, never back, and the winch cannot slide it
// along the wall (below). Played on another variant, one after another in any order, twice over, or after turns of the
// winch, the other variants' solutions leave the crate against the wall.
//
// The cable starts with enough slack for the block to run out to the end of the rail without dragging the crate, so a
// winch turned first only takes up slack before the crate moves. The crate is tied on top, at its centre, so it never
// turns to follow the pull; the cable runs low, at 0.21, over walls 0.16 high, the crate's bail just above its top, so
// a crate pressed against a wall does not rock on it. The walls are slick, so no jam rests on their friction. The
// winch's motor caps the pull at 1.1 times what the crate needs to slide on the paving. That brings it through a side
// doorway, rubbing the far wall's end on its slant (which takes 1.05 times), and along the outer wall into the end
// corner (1.05 times, the block's stop beside the winch standing 1.0 beyond the end), but cannot slide a crate pressed
// against the doorway's wall along it from any stop. The crate never strays behind the line from the last stop through
// its start, so it meets that wall no further back than 0.8 behind the middle doorway's middle; the lane is 1.8 wide,
// so the rail stands well off the wall; and the steepest pull along the wall, from there to the stop beside the winch,
// is 58.9 degrees off square, which would take 1.17 times. The paving's friction lets such a crate creep: one standing
// partly over a neighbouring doorway's place, as another variant's answer leaves it, turns a degree or two and slides
// about 0.1 toward the doorway before it holds, and after that none creeps faster than 0.07 mm a second, so the rest of
// the way to another variant's doorway takes hours of hauling. The traveller is heavy and held hard, so the cable never
// drags it.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const W = 1.8; // the lane along the outer wall, inside the walls
const T = 0.12; // wall thickness
const H = 0.16; // wall height
const XO = 1.0; // the outer wall (inner face)
const XI = XO - W; // the lane's inner wall, its lane face; the pen stands behind it
const XW = XI - T; // the same wall's face inside the pen
const C = 0.7; // the crate, square
const CH = 0.18;
const MASS = 15;
const Y = 0.21; // the cable's height: the crate's bail, the block's sheave, the drum's lead
const DOOR = 0.9; // the doorway, 0.1 clear of the crate either side
const SIDE = 0.6; // how far the doorway stands off the pen's centre line at either end of the wall
const ENTRY = 2.0; // from the crate's start to where its front reaches the doorway's wall
const XC = XW - C / 2 - ENTRY; // the crate's start, at the back of the pen
const XB = XC - C / 2 - 0.05; // the pen's back wall (inner face)
const PW = SIDE + DOOR / 2 + 0.17; // half the pen's width, inside its walls: 0.17 of wall beyond a doorway at its end
const XR = XO + 0.03; // the block's line, over the outer wall
// The traveller's stops, spaced so that a side doorway's line meets the rail three stops from the middle one's.
const STEP = (SIDE * (XR - XC)) / (3 * ENTRY);
const NEAR = 4; // the traveller's stop on the near doorway's line
const NSTOPS = NEAR + 2 * 3 + 2; // one beyond the far doorway's line
const END = 1.0; // from the lane's end to the block's stop beside the winch
const DEPTH = 8.4; // the yard stands at the back of the room, the player in front of it
const ZB = -DEPTH / 2 + 0.3 + T; // the lane's back end (inner face)
const ZC = ZB + 2.1; // the pen's centre line
const doorZ = (k: number) => ZC + (k - 1) * SIDE; // the doorway's middle, in each place it stands, from the back
const Z0 = ZC + (NEAR + 3) * STEP; // the block beside the winch
const ZE = Z0 - END; // the lane's front end
const R = 0.12; // the drum's radius
const ZD = Z0 + 0.45; // where the cable leaves the drum
const RAIL_Y = 1.05;
const DRAG = 0.4 * MASS * 9.81; // the crate's drag on the paving (friction 0.7 against its 0.1)
const PULL = 1.1 * DRAG; // the most the winch pulls

const IRON = '#4a4458';
const PAVING = '#9a95bd';
const STONE = '#8d86ad';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Each version: where the doorway stands (0 at the far end of the wall), and the winch's turns for each haul.
const VARIANTS = [{ door: 0, hauls: [15, 12] }, { door: 1, hauls: [19, 10] }, { door: 2, hauls: [22, 8] }] as const;
const stopOf = (door: number) => NEAR + (2 - door) * 3; // the traveller's stop on a doorway's line

export default defineRoom({
  id: 'lead-block',
  number: 44,
  title: 'Walled yard',
  group: 'Pulleys and winches',
  abilities: ['planning'],
  goal: 'Drag the crate round the corner onto its outline.',
  notes: 'The winch winds in the cable, which runs from the drum through the block to the crate and starts out slack. The block hangs from a traveller on the rail over the outer wall.',
  palette: 'twilight',
  size: [8.0, 3, DEPTH],
  spawn: { at: [-2.2, DEPTH / 2 - 0.6], look: [0.35, -0.3, -1.0] },
  variants: VARIANTS,
  solution: ({ door, hauls }) => [
    { click: 'traveller', times: stopOf(door) },
    { click: 'winch', times: hauls[0] },
    { click: 'traveller', times: -stopOf(door) },
    { click: 'winch', times: hauls[1] },
  ],
  build(r, { door }) {
    // The yard: low walls round a lane along the outer wall and a pen behind its inner wall, one body, with one
    // doorway in that wall.
    const wall = (x0: number, x1: number, z0: number, z1: number) =>
      part.box([x1 - x0, H, z1 - z0], { at: [(x0 + x1) / 2, H / 2, (z0 + z1) / 2] });
    const d0 = doorZ(door) - DOOR / 2, d1 = doorZ(door) + DOOR / 2;
    const ZP0 = ZC - PW, ZP1 = ZC + PW; // the pen's side walls (inner faces)
    const jamb = (z: number) => // a stone cap on the wall's end either side of the doorway, drawn only
      part.box([T + 0.03, 0.03, 0.15], { at: [XI - T / 2, H + 0.015, z], visualOnly: true, color: STONE });
    r.body({
      name: 'yard', at: [0, 0, 0], fixed: true, friction: 0,
      parts: [
        wall(XI - T, XO + T, ZB - T, ZB), // the lane's back end
        wall(XO, XO + T, ZB - T, ZE + T), // outer
        wall(XI - T, XO, ZE, ZE + T), // the lane's front end
        wall(XW, XI, ZB, d0), // the lane's inner wall, either side of the doorway
        wall(XW, XI, d1, ZE),
        jamb(d0 - 0.075), jamb(d1 + 0.075),
        wall(XB - T, XW, ZP0 - T, ZP0), // the pen's far side
        wall(XB - T, XW, ZP1, ZP1 + T), // the pen's near side
        wall(XB - T, XB, ZP0, ZP1), // the pen's back
        part.box([W, 0.006, ZE - ZB], { at: [XO - W / 2, 0.003, (ZB + ZE) / 2], visualOnly: true, color: PAVING }),
        part.box([XW - XB, 0.006, 2 * PW], { at: [(XB + XW) / 2, 0.003, ZC], visualOnly: true, color: PAVING }),
      ],
    });

    // The crate: a heavy, low box with iron bands, and a bail on top at its centre that the cable is tied to.
    const c0: Vec3 = [XC, CH / 2, ZC];
    const top = CH / 2, tie = Y - CH / 2;
    const crate = r.body({
      name: 'crate', at: c0, mass: MASS, friction: 0.1, linearDamping: 0.5, angularDamping: 2, color: '#c08a58',
      parts: [
        part.box([C, CH, C]),
        ...[-0.22, 0.22].flatMap((d) => [
          part.box([C + 0.012, CH + 0.012, 0.07], { at: [0, 0, d], visualOnly: true, color: IRON }),
          part.box([0.07, CH + 0.012, C + 0.012], { at: [d, 0, 0], visualOnly: true, color: IRON }),
        ]),
        part.box([0.03, tie - top, 0.03], { at: [-0.08, (top + tie) / 2, 0], visualOnly: true, color: IRON }),
        part.box([0.03, tie - top, 0.03], { at: [0.08, (top + tie) / 2, 0], visualOnly: true, color: IRON }),
        part.box([0.19, 0.03, 0.03], { at: [0, tie, 0], visualOnly: true, color: IRON }),
      ],
    });

    // The rail over the outer wall, on brackets from two posts outside it, beyond either end of the
    // traveller's run so it never passes through one.
    const zFar = Z0 - (NSTOPS - 1) * STEP;
    const z0 = zFar - 0.32, z1 = Z0 + 0.3;
    const rail = r.body({
      at: [0, 0, 0], fixed: true,
      parts: [
        part.box([0.07, 0.12, z1 - z0], { at: [XR, RAIL_Y, (z0 + z1) / 2] }),
        ...[z0 + 0.04, z1 - 0.04].flatMap((z) => [
          part.box([0.08, RAIL_Y + 0.13, 0.08], { at: [XR + 0.45, (RAIL_Y + 0.13) / 2, z] }),
          part.box([0.53, 0.06, 0.06], { at: [XR + 0.215, RAIL_Y + 0.08, z] }),
        ]),
      ],
    });

    // The traveller: a carriage riding the rail, and the snatch block hanging from it at the cable's height.
    // It is heavy and held hard at its stops, so the cable's pull never drags it; all of the block is drawn
    // only, so it never touches the wall it hangs over.
    const hang = RAIL_Y - 0.08 - Y; // from the sheave up to the carriage's underside
    const trolley = r.body({
      name: 'traveller', at: [XR, Y, Z0], mass: 30, role: 'worked',
      parts: [
        part.box([0.15, 0.16, 0.3], { at: [0, RAIL_Y - Y, 0] }),
        part.cylinder(0.04, 0.03, { at: [0, RAIL_Y - Y + 0.09, 0.09], rot: [0, 0, 90], visualOnly: true, color: IRON }),
        part.cylinder(0.04, 0.03, { at: [0, RAIL_Y - Y + 0.09, -0.09], rot: [0, 0, 90], visualOnly: true, color: IRON }),
        part.cylinder(0.014, hang - 0.06, { at: [0, 0.06 + (hang - 0.06) / 2, 0], visualOnly: true, color: IRON }),
        part.box([0.05, 0.03, 0.05], { at: [0, 0.055, 0], visualOnly: true, color: IRON }),
        part.cylinder(0.11, 0.014, { at: [0, 0.033, 0], visualOnly: true }),
        part.cylinder(0.11, 0.014, { at: [0, -0.033, 0], visualOnly: true }),
        part.cylinder(0.085, 0.05, { visualOnly: true, color: IRON }),
      ],
    });
    r.slide(rail, trolley, {
      at: [XR, Y, Z0], axis: [0, 0, -1], stops: Array.from({ length: NSTOPS }, (_, i) => i * STEP), start: 0,
      stiffness: 9000, damping: 4000, maxForce: 900,
      handle: { name: 'traveller', at: [-0.075, RAIL_Y - Y - 0.02, 0], normal: [-1, 0, 0] },
    });

    // The winch beyond the end of the lane: an upright drum on a pedestal, the crank on top. The cable
    // leaves the drum's side, on the block's line.
    const DX = XR + R;
    const frame = r.body({
      at: [DX, 0, ZD], fixed: true,
      parts: [
        part.box([0.44, 0.05, 0.44], { at: [0, 0.025, 0] }),
        part.cylinder(0.06, Y - 0.13, { at: [0, (Y - 0.13) / 2, 0] }),
        part.cylinder(R + 0.07, 0.03, { at: [0, Y - 0.125, 0] }),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [DX, Y, ZD], mass: 4, role: 'worked',
      parts: [
        part.cylinder(R, 0.2),
        part.cylinder(R + 0.05, 0.025, { at: [0, -0.1, 0] }),
        part.cylinder(R + 0.05, 0.025, { at: [0, 0.1, 0] }),
        part.box([0.03, 0.17, 0.05], { at: [R, 0, 0], visualOnly: true, color: '#e89a2c' }),
        part.box([0.03, 0.17, 0.05], { at: [-R, 0, 0], visualOnly: true, color: '#e89a2c' }),
      ],
    });
    const winch = r.hinge(frame, drum, {
      at: [DX, Y, ZD], axis: [0, 1, 0], stops: Array.from({ length: 41 }, (_, i) => (i - 10) * Math.PI), start: 10,
      stiffness: 60, damping: 50, maxForce: PULL * R,
      handle: { name: 'winch', at: [0, 0.1125, 0], normal: [0, 1, 0], look: 'crank' },
    });

    // The cable: from the drum, through the block, to the crate's bail. Long enough for the block to reach the
    // far end of the rail before it pulls.
    const D: Vec3 = [XR, Y, ZD];
    const B1: Vec3 = [XR, Y, Z0], far: Vec3 = [XR, Y, zFar];
    const bail: Vec3 = [c0[0], Y, c0[2]];
    r.cable({ points: [[r.room, D], [trolley, B1], [crate, bail]], length: dist(D, far) + dist(far, bail) + 0.1, drum: { joint: winch, radius: R } });

    // The outline, in the end corner of the lane. The crate is square and pressed into the corner, so any
    // quarter turn of it fits.
    r.goal(r.outline(crate, { at: [XO - C / 2, CH / 2, ZE - C / 2], horizontal: 0.08, angle: 90 }));
  },
});
