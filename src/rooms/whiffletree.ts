//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Whiffletree: one pull, two crates that look alike. The pull goes to whichever drags less.
//
// A carriage pulls the middle of a bar that swivels on it, and each end of the bar is roped to a crate on its
// own lane. Pulled through the middle, the bar shares the pull equally between its ends, so the crate that
// slides more easily moves, 30 cm a click, twice as far as the carriage, and the other stays put; the bar just
// swings. Both crates stand short of their outlines, so pulling on runs the easy crate past its outline while the
// stiff one never stirs, until the bar meets its stop with the easy crate a metre ahead and both come on together.
// To move the stiff one, the easy crate must be held back on its outline: the heavy chock set down in front of it
// there takes its share and lets the pull build until the stiff crate gives, and the stiff crate then comes on 30 cm
// a click, the bar swinging about the held end. (Setting the chock on the easy crate once it stands on its outline
// works too: it is the drag that decides, not which crate is which. So does holding the easy crate back short of its
// outline until the stiff one is home, then taking the chock away and pulling the easy one on; and so does holding
// each crate in turn, whichever first, for a crate held sends the whole pull to the other whatever it weighs.)
//
// Variants: where the outlines lie, and which crate drags less. The crates weigh 3 and 12 kg and look alike in every
// variant, and both start short of their outlines, so no answer is the easy crate chocked where it stands; in every
// variant the outlines ask 120 cm of travel between the two, the carriage's four clicks, shared out differently:
//     v0  both outlines 60 cm ahead              the left crate drags less    the chock in front of the left outline
//     v1  the left outline 90 cm, the right 30   the right crate drags less   the chock in front of the right outline
//     v2  the left outline 30 cm, the right 90   the left crate drags less    the chock in front of the left outline
// and in each the carriage four clicks on: the easy crate comes up to the chock in two (one in v1 and v2), and the
// stiff one home in two more (three). The trap stands in each: pulled on, the easy crate runs past its outline, and
// the chock set in front of the stiff crate holds back nothing. A player tells the variants apart by their outlines,
// and finds out which crate drags less by trying, cheaply and undoably: the first click moves it 30 cm and the other
// not at all. Knowing that, one setting of the chock does; not knowing it, holding each crate in turn does too, so
// long as it is aimed at the outlines this variant has.
//
// No plan opens two variants, let alone one variant's answer another. A crate never goes back, the chock, in front of
// a crate or on it, holds back one lane at a time, and every goal lies at the carriage's fourth stop, where the
// crates' travels add up to 120 cm (clicked back and on again, the carriage moves no crate until it passes the
// furthest it has been). Where the same crate drags less, v0 and v2, a plan moves the crates alike in both, and they
// cannot pass through 60/60 and 30/90 both, for to reach the one after the other a crate would have to go back.
// Where different crates drag less, v1 against v0 and v2, the left crate goes at least as far at each click in v0 or
// v2, where it is the easy one, as in v1, where it is the stiff one: with the chock on the right lane, or nowhere, it
// is free in v0 and v2 and takes the whole pull, 30 cm; with the chock on the left lane, in front of the left crate
// or on it, the easy right crate is free in v1 and takes it all, and the left one stays put. (The bar's stop, which
// would share the pull out otherwise, lies at a metre's difference, past every goal.) So at the fourth stop the left
// crate stands at least as far on in v0 or v2 as in v1, but v1 wants it 90 cm on where they want 60 and 30. That is why
// each crate's outline lies nearer where it drags less than where it drags more: with both outlines at 60 in v0 and v1,
// holding the left crate where it starts for two clicks and then the right one on its outline for two more would open
// both, never asking which drags less. Each variant's answer played on another leaves a crate 30 cm or more off its
// outline, and an outline takes 6.
//
// Physics. The carriage's motor is stiff and heavily damped (30000 and 18000): it hauls at a pace that falls off as it
// nears its stop, about two seconds a click, so a crate pulled alone comes to rest where the carriage puts it rather
// than sliding on as much as 8 cm past, and a rope gone slack is taken up gently rather than snatched taut. With a
// quicker pull, the chock set 2 cm in front of the easy crate would be shoved 2 cm as the crate slammed into it,
// leaving the crate 4 cm past its outline and the stiff crate 5 cm off its own, and the easy crate with the chock set
// on it would be jerked along all the same. The chock grips the floor at friction 2, so it does not move as the easy
// crate is held against it click by click, and under a centimetre when the carriage is clicked on without waiting. With
// the carriage at a stop, the two crates' travels add up to twice its travel, less a centimetre or so it lags under the
// stiff crate's load, so the further the easy crate runs before the chock stops it, the shorter the stiff one comes:
// the chock does its job set anywhere from 5 cm inside the outline's front edge to 4 cm short of it, and set against
// the easy crate standing on its outline it puts both within 2 cm. The bar's stops let the crates differ by a metre;
// the answers ask at most 60 cm, where the ropes' slant pulls the crates under 2 cm off their lanes' middle.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';

const LANE_X = 0.6;
const LANE_TOP = 0.08;
const CRATE = 0.36;
const START_Z = 0.6;
const BAR_Y = 0.29;
const ROPE = 1.0;
/** The carriage's stops apart: a crate pulled alone, the bar swinging about the other, goes twice as far. */
const STEP = 0.15;
const LIGHT = 3, HEAVY = 12;
const CHOCK = 0.2; // the chock's depth along the lane

type Side = -1 | 1; // left, right
interface Variant {
  /** The crate that drags less. */
  light: Side;
  /** How far ahead of each crate's start its outline lies (m): left, right. */
  ahead: [number, number];
}
const VARIANTS: Variant[] = [
  { light: -1, ahead: [0.6, 0.6] },
  { light: 1, ahead: [0.9, 0.3] },
  { light: -1, ahead: [0.3, 0.9] },
];
/** How far ahead of the crate on `side` its outline lies. */
const aheadOf = (variant: Variant, side: Side) => variant.ahead[side < 0 ? 0 : 1];

export default defineRoom<Variant>({
  id: 'whiffletree',
  number: 15,
  title: 'Whiffletree',
  group: 'Levers and weights',
  abilities: ['experimentation'],
  goal: 'Pull both crates onto their outlines.',
  notes: 'The carriage pulls the middle of the swivelling bar; each end is roped to a crate. The chock is heavy and grips the floor.',
  palette: 'orchard',
  size: [7, 3, 7],
  spawn: { at: [1.6, 2.6], look: [0.2, 0.2, -0.2] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // The chock against the front of the easy crate's outline, then the carriage on until the stiff crate is home.
    const easy = aheadOf(v, v.light), stiff = aheadOf(v, -v.light as Side);
    return [
      { take: 'chock' },
      { put: 'chock', at: [v.light * LANE_X, LANE_TOP, START_Z - easy - CRATE / 2 - CHOCK / 2 - 0.005] },
      { click: 'carriage', times: Math.round((easy + stiff) / 2 / STEP) },
    ];
  },
  build(r, v) {
    // Two raised lanes with guide walls, which stand on the floor against the lanes' sides.
    const lane = (x: number) => {
      const parts = [part.box([0.5, LANE_TOP, 3.1], { at: [0, LANE_TOP / 2, (START_Z + 0.9 - 1.6) / 2] })];
      for (const side of [-1, 1]) parts.push(part.box([0.04, LANE_TOP + 0.15, 2.5], { at: [side * 0.27, (LANE_TOP + 0.15) / 2, (START_Z + 0.9 - 1.6) / 2] }));
      r.body({ at: [x, 0, 0], fixed: true, parts, friction: 0.7 });
    };
    lane(-LANE_X);
    lane(LANE_X);

    // The puller: a carriage on a rail between the lanes, and the bar swivelling on it. The motor eases into each
    // stop, so a crate pulled alone stops where the carriage does rather than sliding on.
    const barZ = START_Z - CRATE / 2 - ROPE;
    r.box({ at: [0, 0.09, barZ - 0.9], size: [0.16, 0.18, 2.2], fixed: true });
    const carriage = r.box({ name: 'carriage', at: [0, 0.23, barZ], size: [0.26, 0.08, 0.3], role: 'worked', mass: 3 });
    r.slide(r.room, carriage, {
      at: [0, 0.23, barZ], axis: [0, 0, -1], stops: Array.from({ length: 11 }, (_, i) => i * STEP), start: 0,
      stiffness: 30000, damping: 18000, maxForce: 190, handle: { name: 'carriage', at: [0, 0.04, 0.15], normal: [0, 0, 1] },
    });
    const bar = r.body({
      name: 'bar', at: [0, BAR_Y, barZ], role: 'cargo', mass: 1,
      parts: [part.box([2 * LANE_X + 0.08, 0.05, 0.06]), part.cylinder(0.04, 0.06, { at: [0, -0.02, 0] })],
    });
    r.hinge(carriage, bar, { at: [0, BAR_Y, barZ], axis: [0, 1, 0], limits: [-1.0, 1.0], friction: 0.2 });

    // Two crates that look alike, side by side; one is four times as heavy as the other.
    const crate = (side: Side, name: string): BodyRef => {
      const x = side * LANE_X;
      const c = r.box({ name, at: [x, LANE_TOP + 0.152, START_Z], size: [CRATE, 0.3, CRATE], mass: side === v.light ? LIGHT : HEAVY, color: 3, friction: 0.6 });
      r.rope(bar, c, { anchorA: [x, BAR_Y, barZ], anchorB: [x, LANE_TOP + 0.05, START_Z - CRATE / 2] });
      return c;
    };
    const left = crate(-1, 'left crate');
    const right = crate(1, 'right crate');

    // The chock, waiting on a low shelf by the wall.
    r.box({ at: [-2.4, 0.2, 0.6], size: [0.5, 0.4, 0.5], fixed: true });
    r.box({ name: 'chock', at: [-2.4, 0.511, 0.6], size: [0.4, 0.22, CHOCK], mass: 12, carry: true, color: 2, friction: 2 });

    r.goal(
      r.outline(left, { at: [-LANE_X, LANE_TOP + 0.152, START_Z - aheadOf(v, -1)] }),
      r.outline(right, { at: [LANE_X, LANE_TOP + 0.152, START_Z - aheadOf(v, 1)] }),
    );
  },
});
