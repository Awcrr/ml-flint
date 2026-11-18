//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Serpentine drive: one belt snaking along a row of shafts on a shed wall, and a sliding gate run by a pinion that goes
// on the end of any one of them. Slide the gate into its outline.
//
// A pale board on the back wall carries a crank's pulley (10 cm) at its left end, with a ratchet wheel on its shaft and
// a pawl over it, so the crank turns one way only, and four shafts in a row to its right, 40 cm apart and at one
// height. One flat belt snakes along them: over three big pulleys (12 cm) inside its loop, under one small one (6 cm)
// between two of them, which it runs on with its back, round the last shaft's end and back under them all to the
// crank. Every pulley has a painted spoke, so which way each turns shows. Each shaft runs on 36 cm past its pulley to a
// square end at the front. The brass pinion (4 cm), on a peg on the board, fits any of the four ends, and there meshes
// with the rack along the gate's top rail, which slides in a guide channel under the shafts' ends; the gate's leaf
// hangs from the rail's right end and runs on a floor track. Its outline is a metre to the right, where it shuts
// against its post.
//
// The crux: an open belt turns its pulleys the same way, a crossed one turns them opposite
// ways, and a serpentine belt does both at once: the pulleys inside its loop turn with the one that drives it, and a
// pulley it bears on with its back turns against them, the faster the smaller it is. A click of the crank turns its
// pulley a sixteenth of a turn clockwise. The big pulleys turn clockwise with it, and the pinion on one of their shafts
// runs the gate left, 1.3 cm a click; the small one turns anticlockwise, twice as fast, and the pinion on its shaft
// runs the gate right, 2.6 cm a click: 38 clicks to the post (seven Shift clicks and three). The obvious approach:
// every pulley on one belt turns the way the belt runs, the way the crank turns, so any shaft will do. The trap: the
// pinion on the nearest shaft, or a big one, and the crank turned: the gate slides away from its outline, and the pawl
// will not let the crank back. The distractors are the three big pulleys, the obvious shafts, which run the gate the
// wrong way at half the pace. Moving the pinion to the small pulley's shaft then runs the gate back and on into its
// outline: the crank has turns enough for any number of wrong tries, and turned on past the outline the gate stays
// there, against its post.
//
// The pawl lets the crank turn only one way. With only a pin stopping it at its start, a crank turned on with the
// pinion on its peg, then turned back with the pinion on a big shaft, would run the gate right by as much, and done
// twice it would reach the outline on a big shaft alone, with no thought of which way any pulley turns. A crank that
// never turns back cannot do that: on a big shaft the gate only ever goes left, and the only way right is the small
// pulley's shaft. The crank has no end that matters (400 stops), so there is no count of turns to show.
//
// Variants: which shaft carries the small pulley, the belt's line showing it:
//     v0  the second shaft: the pinion on its end, then 38 clicks.
//     v1  the third shaft: the same there.
//     v2  the first shaft, between the crank and the second: the same there.
// The last shaft is always big, the belt going round its end. The crank, the three big pulleys, the pinion, the gate,
// its outline, the goal and the notes are the same in all three. A player tells them apart by looking, at where the
// belt dips under the small pulley, or by trying, cheaply: the pinion on an end and one click show which way that shaft
// runs the gate, and a wrong click costs nothing that cranking on with the right shaft does not make up. No answer
// opens another: on the other two boards that shaft carries a big pulley inside the loop, and 38 clicks there run the
// gate 49.7 cm left. The answers stand on neighbouring shafts, but the shaft next to each answer carries a big pulley,
// which runs the gate the other way, so a near miss never finds another variant's answer; trying each end in turn is
// working it out by trying.
//
// How it is built. The pawl is a ratchet (stiffness 20000) on a second hinge of the crank's body. A right click drives
// the crank back against it for a tenth of a second or less, a single one by 0.08 of a stop and a Shift one by 0.36
// (8 degrees), before the ratchet catches it; the clicked hinge (30 N m) gives up after half a second, and the crank
// comes to rest within a few thousandths of a radian of its stop. The shafts follow the belt with a lag, so in that
// kick the gate moves at most 2 mm and comes back. The ratchet is made before the clicked hinge, which keeps a single
// right click's kick to a third of what it is made after (0.22 of a stop, the gate 6.5 mm); at this stiffness the
// order changes nothing else, and made either way the crank comes to rest on its stop, click after click. Only a softer
// ratchet needs to be made first: made after, a right click took the crank three quarters of a stop back at 5000, and
// nearly a whole stop at 1000; made first, both held. The pulleys follow the belt with stiff motors
// (1000, damping 60), so a click comes to rest in 1.4 s and a Shift click in 1.7. With three big pulleys in a row at
// one height (v2) the belt only touches the middle one, and the core leaves a pulley it is tangent to out of its path,
// so that one would stand still: the third shaft stands 2 mm higher, enough for the belt to bear on it, too little to
// see, and well within what the rack's mesh takes (4.8 mm). The crank's shaft stands 5 cm lower than the row, so the
// belt's return run clears the big pulleys under it. The shafts run 36 cm forward of the belt so that from where a
// player stands the belt's dip under the small pulley shows above the rack. The rack and the long rail are drawn only,
// so the outline is the leaf's alone; the slide's limits are the stop at the track's left end (50 cm, which a big shaft
// reaches in 39 clicks) and the post, and at either the pinion's drawn teeth pass the rack's, as a follower held fast
// does in the core; at the post the room is solved first. The peg's rod is drawn only: solid, it stood inside the
// pinion's hub and kept the room from ever coming to rest.

import { defineRoom, part, type JointRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const ZW = -2.5; // the back wall
const ZP = -2.36; // the plane the belt runs in, through the pulleys' grooves
const ZG = -2.0; // the plane of the shafts' square ends, the pinion on one of them and the gate's rack
const Y = 1.0; // the four shafts' height
const XC = -1.7, YC = Y - 0.05; // the crank's shaft, a little lower, so the belt's return run clears the big pulleys
const XS = [-1.3, -0.9, -0.5, -0.1]; // the four shafts, 40 cm apart
// Their heights: the third 2 mm up, so that with three big pulleys in a row the belt still bears on the middle one.
const YS = [Y, Y, Y + 0.002, Y];
const RC = 0.1, RB = 0.12, RS = 0.06; // the crank's pulley, the big pulleys and the small one
const RP = 0.04, TEETH = 12; // the pinion
const PITCH = (2 * Math.PI * RP) / TEETH; // its teeth's spacing, and the rack's
const CLICK = Math.PI / 8; // a sixteenth of a turn a click
const TURNS = 25; // stops enough that the crank never runs out
/** How far the gate runs for a click of the crank with the pinion on the small pulley's shaft. */
const FAST = CLICK * (RC / RS) * RP;
const CLICKS = 38; // to the outline
const SHUT = CLICKS * FAST; // where the gate shuts against its post, 99.5 cm to the right
const BACK = 0.5; // how far its track lets it run left
// The gate: a leaf on a floor track, hung from a long top rail with the rack along it, its pitch line just under the
// pinion. The rail runs left under every shaft, far enough that its teeth stay under each from where the track's left
// end stops the gate to where it shuts.
const RACK_TOP = Y - RP;
const LEAF_W = 0.8, LEAF_Y0 = 0.06, LEAF_Y1 = RACK_TOP - 0.052;
const LEAF_X0 = XS[3] + BACK + 0.08; // the leaf's left edge at the start
const RAIL_X0 = XS[0] - SHUT - 0.04, RAIL_X1 = LEAF_X0 + LEAF_W; // the rail's ends at the start
const GATE_AT: Vec3 = [LEAF_X0 + LEAF_W / 2, (LEAF_Y0 + LEAF_Y1) / 2, ZG]; // the gate's origin, the leaf's middle
const PEG: Vec3 = [0.3, Y + 0.2, ZG]; // where the pinion starts
const IRON = '#59544f', STEEL = '#8e8b86', WOOD = '#a77b4d', PLANK = '#b88a5a', BOARD = '#e3d2ad', BELT = '#3d3430', PAINT = '#f6efe0';
const flat = { rot: [90, 0, 0] as Vec3 };

/** Which shaft carries the small pulley the belt runs on with its back: 0 the first, 1 the second, 2 the third. */
interface Variant { small: number }

/** A pulley on one of the four shafts: the wheel with a painted spoke, its shaft out to the square end. */
function shaftParts(radius: number): PartDef[] {
  const length = ZG - ZP;
  return [
    part.pulley(radius, 0.04, { ...flat, visualOnly: true }),
    part.box([0.006, radius - 0.02, 0.004], { at: [0, radius / 2 + 0.006, 0.022], color: PAINT, visualOnly: true, unlined: true }),
    part.cylinder(0.022, 0.05, flat),
    part.cylinder(0.011, length - 0.02, { at: [0, 0, length / 2 - 0.01], ...flat, color: STEEL }),
    part.box([0.026, 0.026, 0.05], { at: [0, 0, length], color: IRON }),
  ];
}

export default defineRoom<Variant>({
  id: 'serpentine-drive',
  number: 221,
  title: 'Serpentine drive',
  group: 'Belts and chains',
  abilities: [],
  goal: 'Slide the gate into its outline.',
  notes: 'The crank turns the pulley at the left end of the board, and the belt turns every pulley it runs on. A pawl lets the crank turn only one way. The brass pinion fits the square end of any of the four shafts, and there meshes with the rack along the gate\'s top rail.',
  palette: 'orchard',
  size: [7, 3, 5],
  spawn: { at: [0.1, 0.7], look: [0.1, 0.8, -2.3] },
  variants: [{ small: 1 }, { small: 2 }, { small: 0 }],
  solution: (v) => [
    { take: 'pinion' },
    { put: 'pinion', at: [XS[v.small], YS[v.small], ZG] },
    { click: 'crank', times: CLICKS },
  ],
  build(r, v) {
    // The board on the wall, with a bearing for each shaft.
    r.body({
      name: 'board', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([2.5, 0.6, 0.04], { at: [-0.75, Y + 0.02, ZW + 0.02], color: BOARD }),
        ...[XC, ...XS].map((x, k) => part.cylinder(0.04, ZP - 0.03 - (ZW + 0.04), { at: [x, k ? YS[k - 1] : YC, (ZP - 0.03 + ZW + 0.04) / 2], ...flat, color: IRON })),
      ],
    });

    // The crank: its pulley, a ratchet wheel in front of it and the handle. A pawl on the board drops into the
    // ratchet's teeth, so it turns on and never back.
    const ratchet: PartDef[] = [part.cylinder(0.045, 0.02, { at: [0, 0, 0.045], ...flat, color: IRON })];
    for (let i = 0; i < 16; i++) {
      const a = 90 + 11.25 + i * 22.5;
      const c = trig.cos((a * Math.PI) / 180), s = trig.sin((a * Math.PI) / 180);
      ratchet.push(part.wedge([0.02, 0.014, 0.02], { at: [0.05 * c, 0.05 * s, 0.045], rot: [0, 0, a - 90], color: IRON, visualOnly: true }));
    }
    const crank = r.body({
      name: 'crank', at: [XC, YC, ZP], mass: 6, role: 'worked',
      parts: [
        part.pulley(RC, 0.04, { ...flat, visualOnly: true }),
        part.box([0.006, RC - 0.02, 0.004], { at: [0, RC / 2 + 0.006, 0.022], color: PAINT, visualOnly: true, unlined: true }),
        part.cylinder(RC - 0.02, 0.03, flat),
        ...ratchet,
        part.cylinder(0.014, 0.08, { at: [0, 0, 0.07], ...flat, color: IRON }),
      ],
    });
    // The pawl is a ratchet on a second hinge, made before the crank's own, which keeps a right click's kick back small.
    r.hinge(r.room, crank, { at: [XC, YC, ZP], axis: [0, 0, -1], ratchet: { dir: 1 }, stiffness: 20000, damping: 400, maxForce: 2000, friction: 0.001 });
    const turn = r.hinge(r.room, crank, {
      at: [XC, YC, ZP], axis: [0, 0, -1],
      stops: Array.from({ length: 16 * TURNS + 1 }, (_, i) => i * CLICK), start: 0,
      stiffness: 300, damping: 60, maxForce: 30,
      handle: { name: 'crank', at: [0, 0, 0.11], normal: [0, 0, 1] },
    });
    // The pawl, on a pin on the board above the ratchet, its nose down between two teeth.
    r.body({
      name: 'pawl', at: [XC, YC, ZP + 0.045], fixed: true, color: IRON,
      parts: [
        part.box([0.075, 0.014, 0.012], { at: [-0.03, 0.078, 0], rot: [0, 0, -20], visualOnly: true }),
        part.cylinder(0.012, 0.03, { at: [-0.064, 0.09, -0.01], ...flat, visualOnly: true }),
      ],
    });

    // The four shafts, each with its pulley, in a row to the crank's right.
    const shafts: JointRef[] = [];
    const bodies = XS.map((x, k) => {
      const radius = k === v.small ? RS : RB;
      const body = r.body({ name: `shaft ${k + 1}`, at: [x, YS[k], ZP], mass: 1.5, color: 2, parts: shaftParts(radius) });
      shafts.push(r.hinge(r.room, body, { at: [x, YS[k], ZP], axis: [0, 0, -1], friction: 0.1, stiffness: 1000, damping: 60 }));
      return body;
    });

    // The belt: over the crank's pulley and the big ones, under the small one, round the last shaft's end and back
    // under them all.
    r.belt({
      name: 'belt', width: 0.03, color: BELT,
      pulleys: [{ joint: turn, radius: RC }, ...XS.map((_, k) => ({ joint: shafts[k], radius: k === v.small ? RS : RB, wrap: (k === v.small ? -1 : 1) as 1 | -1 }))],
    });

    // The pinion, on a peg on the board; it goes on any shaft's square end, or back on its peg, and nowhere else: strict
    // (`seatsOnly: 'strict'`), not even set down on the floor, where other seat-only pieces may go, since round, laid
    // loose on the floor it rolls to and fro and does not come to rest (tests/floor-rest.test.ts).
    const pinion = r.body({
      name: 'pinion', at: PEG, mass: 0.4, carry: true, seatsOnly: 'strict', metal: true,
      parts: [
        part.gear(RP, 0.024, TEETH, { ...flat, visualOnly: true }),
        part.cylinder(0.02, 0.03, flat),
      ],
    });
    r.body({
      name: 'bracket', at: [PEG[0], PEG[1], ZW], fixed: true, color: IRON,
      parts: [part.cylinder(0.01, ZG - ZW - 0.01, { at: [0, 0, (ZG - ZW) / 2], ...flat, visualOnly: true }), part.box([0.08, 0.08, 0.02], { at: [0, 0, 0.01] })],
    });
    r.seat({ name: 'peg', at: PEG, attach: 'weld', accepts: [pinion], holding: pinion });
    bodies.forEach((body, k) => r.seat({ name: `end ${k + 1}`, body, at: [XS[k], YS[k], ZG], attach: 'weld', accepts: [pinion] }));

    // The gate: a leaf of planks on a track along the floor, hung from its long top rail, which carries the rack and
    // slides in a channel under the shafts' ends. The rail and rack are only drawn, so the outline is the leaf's alone.
    const railLength = RAIL_X1 - RAIL_X0, railMiddle = (RAIL_X0 + RAIL_X1) / 2 - GATE_AT[0];
    const leafH = LEAF_Y1 - LEAF_Y0;
    const planks: PartDef[] = [];
    for (let k = 0; k < 5; k++) {
      planks.push(part.box([LEAF_W / 5 - 0.006, leafH - 0.01, 0.006], { at: [-LEAF_W / 2 + (k + 0.5) * (LEAF_W / 5), 0, 0.017], color: PLANK, visualOnly: true }));
    }
    const brace = trig.atan2(leafH - 0.2, LEAF_W - 0.1);
    const gate = r.body({
      name: 'gate', at: GATE_AT, mass: 12, color: WOOD,
      parts: [
        part.box([LEAF_W, leafH, 0.03]),
        ...planks,
        ...[-1, 1].map((sy) => part.box([LEAF_W, 0.06, 0.012], { at: [0, sy * (leafH / 2 - 0.08), 0.026], visualOnly: true })),
        part.box([trig.hypot(LEAF_W - 0.1, leafH - 0.2), 0.06, 0.012], { at: [0, 0, 0.026], rot: [0, 0, (brace * 180) / Math.PI], visualOnly: true }),
        part.box([railLength, 0.04, 0.03], { at: [railMiddle, RACK_TOP - 0.032 - GATE_AT[1], 0], color: IRON, visualOnly: true }),
        part.rack([railLength, 0.012, 0.022], { at: [railMiddle, RACK_TOP - 0.006 - GATE_AT[1], 0], pitch: PITCH, color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, gate, { at: GATE_AT, axis: [1, 0, 0], limits: [-BACK, SHUT], damping: 150, maxForce: 400, friction: 1 });
    // The rail's guide, a channel it slides in on two posts; the floor track; the stop at its left end and the post
    // the gate shuts against at its right.
    const left = LEAF_X0 - BACK, right = LEAF_X0 + LEAF_W + SHUT;
    const guide = [RAIL_X0 - BACK - 0.05, LEAF_X0 - BACK - 0.05], guideY = RACK_TOP - 0.06;
    r.body({
      name: 'track', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.box([guide[1] - guide[0], 0.016, 0.05], { at: [(guide[0] + guide[1]) / 2, guideY, ZG], visualOnly: true }),
        ...[-1, 1].map((side) => part.box([guide[1] - guide[0], 0.03, 0.006], { at: [(guide[0] + guide[1]) / 2, guideY + 0.015, ZG + side * 0.022], visualOnly: true })),
        ...[guide[0] + 0.05, guide[1] - 0.05].map((x) => part.box([0.05, guideY - 0.008, 0.05], { at: [x, (guideY - 0.008) / 2, ZG] })),
        part.box([right - left + 0.1, 0.03, 0.08], { at: [(left + right) / 2, 0.015, ZG], visualOnly: true }),
        part.box([0.04, 0.2, 0.08], { at: [left - 0.025, 0.1, ZG] }),
        part.box([0.1, 1.2, 0.14], { at: [right + 0.055, 0.6, ZG], color: WOOD }),
      ],
    });
    r.goal(r.outline(gate, { at: [GATE_AT[0] + SHUT, GATE_AT[1], ZG], horizontal: 0.015 }));
  },
});
