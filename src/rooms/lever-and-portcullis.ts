//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lever and portcullis: a 60 kg iron grille, a 3 m lever, and a crank that can only be turned so hard.
//
// The beam's left end is pinned in a slotted yoke on top of the portcullis; the yoke rides 8 cm up its guide post
// before it takes the grille along. The beam's right end rides a sleeve down a guide post to a stop block, hauled
// down by the cable from the crank drum. In between, the beam runs through a cage of rollers on the fulcrum carriage,
// which clicks along a floor rail to seven stops, the middle one under the beam's middle. Cranking pulls the right
// end down and the grille up, as far as the lintel. A lever trades force for travel: the right end can only drop to
// its block, and the crank stalls when the cable has to pull more than the crank, turning its drum, can give. Each
// stop toward the portcullis gives more advantage and less travel, so at the stops on the portcullis side of the
// answer the right end lands on its block with the grille short of its outline, at the stops past it the crank stalls
// as soon as the yoke takes up the grille, and only the answer gives enough travel for little enough pull. The
// carriage starts on the portcullis side of the answer, where the crank turns easily and leaves the grille short. The
// tempting move, more advantage, makes it worse.
//
// Three variants change the three things that set the answer, all in plain view: how far the right end can drop (the
// stop block's height), how far the grille must rise (the lintel, with the outline under it), and how hard the cable
// pulls (the drum: the crank turns only so hard, 64 N m, so a thin drum pulls hard and a fat one gently).
//         block  end drops  lintel  drum      pull     starts  answer
//     v0  32 cm  56 cm      50 cm   5 cm      1280 N   stop 2  stop 4: the 12th of 14 clicks puts it at the lintel
//     v1  16 cm  72 cm      30 cm   11.5 cm    556 N   stop 1  stop 2: the 21st of 24 (in the outline from the 20th)
//     v2  51 cm  37 cm      50 cm   3.25 cm   1965 N   stop 1  stop 5: the 15th of 17
// A crank click winds in 4, 3 and 2.2 cm of cable, so that each answer takes 12 to 21 clicks.
// The pull that just starts the grille up is 434, 687, 1040, 1570 and 2450 N at stops 2 to
// 6, so v1's crank lifts it at stop 2 with 28% to spare and stalls at stop 3, which needs 24% more; v0's lifts at 4
// (23% to spare) and stalls at 5 (23% more); v2's lifts at 5 (25% to spare) and stalls at 6 (25% more). With the runner
// on its block, the stops short of the answer leave the grille (cm)
//     v0  8, 16, 27, 40 of 50 at stops 0 to 3      stops 5 and 6 stall
//     v1  11, 21 of 30 at stops 0 and 1            stops 3 to 6 stall
//     v2  4, 9, 17, 26, 39 of 50 at stops 0 to 4   stop 6 stalls
// so the nearest miss in each stops 9 to 11 cm short, 6 to 8 cm outside the outline's tolerance. In every variant the
// carriage starts with a stop on its portcullis side, so more advantage can be tried, and the answer has a stop past
// it that stalls, so travel has to be weighed against pull: no answer is at an end of the rail. No variant's answer
// opens another: each has the one stop, and every
// other answer lies short of it, where the grille falls short, or past it, where the crank stalls. Played on another,
// v0's solution (two clicks on) stalls in v1 and leaves the grille at 17 cm in v2; v1's (one click) leaves it at
// 40 cm in v0 and 17 cm in v2; v2's (four clicks on) stalls in v0 and in v1. v2's answer is the stop past v0's,
// which the rail forces: with seven stops and v0's answer at stop 4, three answers two stops apart would put one at an
// end, and there the puzzle goes (at the far end no stop stalls, so more travel is always better; at the near end
// more advantage always is). The two still do not meet: v0's answer leaves v2's grille 11 cm short and v2's stalls
// v0's crank, and counted from their starts they lie two clicks apart, v0's two on from stop 2 and v2's four on from
// stop 1. The pawl holds the carriage from the first crank click, so no solution runs on into another's without the
// crank wound back. A player tells the variants apart by looking: the block's height, the lintel's, the drum's girth
// and where the carriage starts. Or by trying: a crank to the block that leaves the grille short says move away from
// the portcullis, at the cost of a winding, and a crank that stalls says move toward it, at the cost of a click or
// three wound back.
//
// The carriage commits at the first crank click. A pawl on the cage drops into the comb behind it as soon as the beam
// tips a click's worth, at any stop, so the carriage cannot be walked along while the crank is worked; to try another
// stop the crank has to be wound back until the beam lies level. The yoke's slack lets the beam tip a little even
// where the crank stalls, so the pawl holds the carriage there too, and feeling back from the far end for the first
// stop where the crank turns costs a click or three wound back at every stop. Only at v1's far stop is its fat drum
// too weak to lift even the yoke (690 N against its 556 N): there the crank does not turn and the carriage stays
// free, which saves nothing, since a stalled click gives up within half a second.
//
// How it is built. The pin slides in its slot and the right end only goes up and down, so where the cage sits sets
// the lever's ratio; pullFor() gives the pull that just starts the grille up, and v0's crank limit sits midway in
// ratio between the stop past the middle (which lifts) and the next (which stalls); the others follow from their
// drums. The crank works the runner's slide directly, a stiff motor whose force limit is the stall, and the drum
// follows the runner, turning a click's cable onto its rim; the cable is drawn but kept slack, because the engine's
// cable stretches tens of centimetres under a load this heavy. The motor is as stiff for its click and its limit as
// v0's, so it sags a sixth of a click under the load at each answer (7, 5 and 4 mm), which the blocks allow for: at
// the three answers the grille meets the lintel with the runner still 8, 9 and 4 cm above its block. A stiffness that
// left it sagging more than half a click would have it give up the click it was given. The pawl reaches a long way
// out along the beam, so one click drops its tip 5 to 25 mm while it clears the comb by 4 mm, and sits a little above
// the pivot so that as it drops it stays near the left side of its notch: the loaded beam pushes the carriage toward
// the portcullis, and the pawl catches it within 2 cm of its stop. The carriage's motor is soft and well damped so
// the tip passes the notches slowly and the comb's edges do not knock it in, and the yoke's slide is damped so taking
// up the slack does not snap the grille up. A burst of Shift clicks on the crank can still fling the grille up past
// where the beam holds it, the yoke's slack letting it ride up off the cap: by 5 cm at v0's stop 3, and by 11 cm at
// v2's stop 4, nearly to the lintel, inside the outline's band for at most 0.12 s, never for the second the goal
// needs. A crank click while the carriage is still moving catches it at whichever notch it reaches, so that is
// timing, not a way round choosing the stop. The heavy cage, trestle, beam and pin keep the chain of joints stiff
// when the crank pulls the grille against the lintel. The beam tips at most 0.36 radians (v0's answer), the comb's
// notches take the pawl's swing to 0.38, and the frame's posts stand as far above the lintel in every variant.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const L = 3.0; // the beam, pin to pin
const Y_B = 1.0; // its centre line at rest, level
const BH = 0.08; // its depth
const BD = 0.08; // its thickness
const Z_W = -1.45; // the low wall, and the grille running in its frame
const Z_B = -1.0; // the plane of the beam, the fulcrum and the cable
const X_P = -2.35; // the beam's left pin at rest; it slides right in its slot as the beam tips
const X_R = X_P + L; // the beam's right pin, on the runner: it only goes up and down
const RISE = 0.5; // the grille's travel up to the lintel, its outline, in v0
const SLACK = 0.08; // how far the beam's end lifts the yoke before it takes up the grille
const Z_GP = Z_W + 0.2; // the yoke's guide post, in front of the lintel
const A0 = [0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25]; // left pin to fulcrum at each carriage stop
const HAUL = 0.04; // cable wound in by a crank click, in v0
const DRUM = 0.05; // the crank drum's radius in v0
const W_G = 0.96; // grille width (its edges run in the posts' grooves)
const H_G = 0.9;
const SILL = 0.04;
const X_G = X_P + 0.12;
const Y_G = SILL + H_G / 2;
const RAIL_TOP = 0.1;
const FOOT = 0.5; // the trestle's sled
const Z_POST = Z_B - 0.16; // the runner's guide post, behind the beam
const X_T = X_R + 0.1; // where the cable is tied to the runner
const X_D = X_R + 0.8; // the crank drum
const Y_D = 0.8;
const PAWL = 0.55; // the cage's pivot to the pawl's tip, along the beam
const PAWL_UP = 0.1; // and above it, clear over the beam where it can be seen
const CLEAR = 0.004; // the pawl's tip above the comb while the beam lies level
const TILT = 0.38; // radians: the comb's notches take the pawl's swing this far, past the beam's steepest (0.36, v0's answer)
const Z_C = Z_B - 0.2; // the comb, standing out from the wall behind the beam
const M_GRILLE = 60, M_YOKE = 10, M_PIN = 10, M_BEAM = 20, M_RUNNER = 10, M_TRESTLE = 40, M_CAGE = 30;
// The pull on the cable that just starts the grille up with the fulcrum a0 from the left pin, the beam level.
const pullFor = (a0: number) => (9.81 * ((M_GRILLE + M_YOKE + M_PIN) * a0 + M_BEAM * (a0 - L / 2))) / (L - a0) - 9.81 * M_RUNNER;
// The crank's limit in v0, on its 5 cm drum: midway in ratio between the stop past the middle, which lifts (1040 N),
// and the next (1570 N). The crank turns only so hard, PULL * DRUM (64 N m), so a drum of radius d pulls
// PULL * DRUM / d.
const PULL = Math.sqrt(pullFor(A0[4]) * pullFor(A0[5]));

interface Variant {
  /** The carriage's stop when the room starts. */
  start: number;
  /** Cable wound in by a crank click. */
  perClick: number;
  /** Crank clicks from the beam level to the runner on its block: how tall the block stands. */
  clicks: number;
  /** The grille's travel up to the lintel, where its outline is. */
  rise: number;
  /** The crank drum's radius. */
  drum: number;
  /** The one stop that lifts the grille to its outline. */
  answer: number;
  /** The crank click that brings the grille against the lintel there. */
  cranks: number;
}

// v0, a middling block and drum; v1, a low lintel, a low block and a fat drum; v2, a tall block and a thin drum.
const VARIANTS: Variant[] = [
  { start: 2, perClick: HAUL, clicks: 14, rise: RISE, drum: DRUM, answer: 4, cranks: 12 },
  { start: 1, perClick: 0.03, clicks: 24, rise: 0.3, drum: 0.115, answer: 2, cranks: 21 },
  { start: 1, perClick: 0.022, clicks: 17, rise: RISE, drum: 0.0325, answer: 5, cranks: 15 },
];

export default defineRoom<Variant>({
  id: 'lever-and-portcullis',
  number: 40,
  title: 'Lever and portcullis',
  group: 'Levers and weights',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: 'Raise the portcullis to its outline.',
  notes: 'The beam is pinned in the yoke on top of the portcullis, which rides a little way up its post before the grille comes too, and runs through the rollers on the fulcrum carriage; when it tips, the pawl on the rollers drops into the comb behind. Its right end rides down a post to a stop block, hauled by the cable from the crank. The crank can only be turned so hard.',
  palette: 'workshop',
  size: [7, 3.2, 6],
  spawn: { at: [-0.7, 1.75], look: [-0.7, 0.72, Z_B] },
  variants: VARIANTS,
  solution: (v) => [
    { click: 'fulcrum carriage', times: v.answer - v.start },
    { click: 'crank', times: v.cranks },
  ],
  build(r, v) {
    const { start, perClick, clicks, rise, drum: drumRadius } = v;
    const drop = perClick * clicks; // the runner's travel
    const pull = PULL * (DRUM / drumRadius); // the crank's limit on this drum
    // The runner's motor sags as much of a click under its crank's limit as v0's does.
    const stiffness = 150000 * (pull / PULL) * (HAUL / perClick);
    const iron = '#4d5560';
    const timber = '#a8794f';
    const stone = '#c9bda8';
    const steel = '#c8ccd0';
    const frameWood = '#8a7a66';

    // The low wall, and the frame set in it: two grooved posts, a sill, and the lintel the grille stops under. The
    // posts stand as far above the lintel in every variant.
    const wallH = 1.05;
    const wl = X_G - 0.59 + 3.5;
    const postH = 1.78 - (RISE - rise);
    r.body({
      at: [0, 0, Z_W], fixed: true, color: stone,
      parts: [
        part.box([wl, wallH, 0.24], { at: [-3.5 + wl / 2, wallH / 2, 0] }),
        part.box([1.41, wallH, 0.24], { at: [X_G + 1.295, wallH / 2, 0] }),
        part.box([wl, 0.05, 0.3], { at: [-3.5 + wl / 2, wallH + 0.025, 0], color: '#b3a68f' }),
        part.box([1.45, 0.05, 0.3], { at: [X_G + 1.315, wallH + 0.025, 0], color: '#b3a68f' }),
      ],
    });
    const frame = r.body({
      at: [X_G, 0, Z_W], fixed: true, color: '#9a8a74',
      parts: [
        part.box([0.14, postH, 0.28], { at: [-(W_G / 2 + 0.04), postH / 2, 0] }),
        part.box([0.14, postH, 0.28], { at: [W_G / 2 + 0.04, postH / 2, 0] }),
        part.box([W_G + 0.36, 0.16, 0.3], { at: [0, SILL + H_G + rise + 0.003 + 0.08, 0] }),
        part.box([W_G + 0.08, SILL, 0.28], { at: [0, SILL / 2, 0] }),
      ],
    });

    // The portcullis: an iron grille with pointed feet. It slides in the frame from its sill up to the lintel.
    const gParts: PartDef[] = [
      part.box([W_G, 0.06, 0.05], { at: [0, H_G / 2 - 0.03, 0] }),
      part.box([W_G, 0.05, 0.05], { at: [0, -H_G / 2 + 0.1, 0] }),
      part.box([W_G, 0.035, 0.04], { at: [0, 0.12, 0] }),
    ];
    for (let i = 0; i < 7; i++) {
      const x = -0.39 + i * 0.13;
      gParts.push(part.box([0.035, H_G - 0.06, 0.035], { at: [x, 0, 0] }));
      gParts.push(part.hull([[x - 0.02, -H_G / 2 + 0.03, -0.02], [x + 0.02, -H_G / 2 + 0.03, -0.02], [x - 0.02, -H_G / 2 + 0.03, 0.02], [x + 0.02, -H_G / 2 + 0.03, 0.02], [x, -H_G / 2, 0]], { visualOnly: true }));
    }
    // A stub forward from the top bar, under the lintel, and a guide post rising from it in front of the frame.
    const ys = Y_B - Y_G; // the pin's height, in the grille's frame
    const xa = X_P - 0.095 - X_G; // the guide post and the yoke's arm, just left of the beam's end
    const zg = Z_GP - Z_W;
    const y0 = H_G / 2 - 0.05, yTop = ys + 0.06 + SLACK + 0.02;
    gParts.push(part.box([0.04, 0.04, zg + 0.02], { at: [xa, H_G / 2 - 0.03, zg / 2], visualOnly: true }));
    gParts.push(part.box([0.024, yTop - y0, 0.024], { at: [xa, (yTop + y0) / 2, zg], color: steel, visualOnly: true }));
    gParts.push(part.box([0.05, 0.02, 0.05], { at: [xa, ys - 0.01, zg], visualOnly: true })); // the collar the yoke rests on
    gParts.push(part.box([0.05, 0.02, 0.05], { at: [xa, ys + 0.07 + SLACK, zg], visualOnly: true })); // the cap that catches it
    const grille = r.body({ name: 'portcullis', at: [X_G, Y_G, Z_W], mass: M_GRILLE, color: iron, parts: gParts });
    r.slide(frame, grille, { at: [X_G, Y_G, Z_W], axis: [0, 1, 0], limits: [0, rise], friction: 20 });
    // The yoke: a sleeve on the guide post, an arm out past the beam's end, and a slotted plate either side of the
    // beam for its end pin. It rides SLACK up the post before the cap catches it and the grille comes too.
    const yParts: PartDef[] = [
      part.box([0.05, 0.06, 0.05], { at: [xa + X_G - X_P, 0.03, Z_GP - Z_B], visualOnly: true }),
      part.box([0.04, 0.04, Z_B + 0.07 - Z_GP], { at: [xa + X_G - X_P, 0.03, (Z_B + 0.07 + Z_GP) / 2 - Z_B], visualOnly: true }),
    ];
    const xs0 = -0.06, xs1 = 0.3; // the slots' ends, from the pin
    for (const dz of [-0.058, 0.058]) {
      for (const dy of [-0.034, 0.034]) yParts.push(part.box([xs1 - xs0 + 0.05, 0.026, 0.014], { at: [(xs0 + xs1) / 2 - 0.01, dy, dz] }));
      yParts.push(part.box([0.025, 0.094, 0.014], { at: [xs1 + 0.0125, 0, dz], visualOnly: true }));
    }
    const yoke = r.body({ name: 'yoke', at: [X_P, Y_B, Z_B], mass: M_YOKE, color: iron, parts: yParts });
    r.slide(grille, yoke, { at: [X_P, Y_B, Z_B], axis: [0, 1, 0], limits: [0, SLACK], friction: 2000 });
    const pin = r.body({
      name: 'pin', at: [X_P, Y_B, Z_B], mass: M_PIN, color: steel,
      parts: [part.cylinder(0.016, 0.15, { rot: [90, 0, 0] }), part.cylinder(0.028, 0.012, { at: [0, 0, 0.072], rot: [90, 0, 0], visualOnly: true })],
    });
    r.slide(yoke, pin, { at: [X_P, Y_B, Z_B], axis: [1, 0, 0], limits: [-0.04, 0.28], friction: 5 });

    // The lever beam.
    const beam = r.body({ name: 'beam', at: [X_P + L / 2, Y_B, Z_B], mass: M_BEAM, color: timber, parts: [part.box([L + 0.12, BH, BD])] });
    r.hinge(pin, beam, { at: [X_P, Y_B, Z_B], axis: [0, 0, 1], friction: 0.5 });

    // The right end: a sleeve on a guide post, the stop block at the post's foot, and a lug for the cable.
    const sleeveBottom = Y_B - 0.12;
    const post = r.body({
      at: [X_R, 0, Z_POST], fixed: true, color: frameWood,
      parts: [
        part.box([0.06, 1.4, 0.06], { at: [0, 0.7, 0] }),
        part.box([0.2, 0.03, 0.2], { at: [0, 0.015, 0] }),
        part.box([0.18, sleeveBottom - drop, 0.18], { at: [0, (sleeveBottom - drop) / 2, 0], color: '#b0563a' }),
      ],
    });
    const runner = r.body({
      name: 'runner', at: [X_R, Y_B, Z_POST], mass: M_RUNNER, color: iron,
      parts: [
        part.box([0.12, 0.2, 0.12], { at: [0, -0.02, 0] }),
        part.box([0.06, 0.06, 0.1], { at: [0, 0, 0.1], visualOnly: true }),
        part.box([0.06, 0.12, 0.015], { at: [0, -0.02, Z_B - Z_POST - BD / 2 - 0.012], visualOnly: true }),
        part.box([0.06, 0.12, 0.015], { at: [0, -0.02, Z_B - Z_POST + BD / 2 + 0.012], visualOnly: true }),
        part.box([0.06, 0.025, BD + 0.04], { at: [0, -0.09, Z_B - Z_POST], visualOnly: true }),
        part.box([X_T - X_R + 0.02, 0.025, 0.025], { at: [(X_T - X_R) / 2, -0.09, Z_B - Z_POST], visualOnly: true }),
      ],
    });
    // Hauled down a click at a time by the crank; it stalls, holding where it is, when the pull it needs passes the
    // crank's limit.
    const haul = r.slide(post, runner, {
      at: [X_R, Y_B, Z_POST], axis: [0, 1, 0], stops: Array.from({ length: clicks + 1 }, (_, i) => -i * perClick), start: 0,
      stiffness, damping: 8000 * Math.sqrt(stiffness / 150000), maxForce: pull, handle: false,
    });
    r.hinge(runner, beam, { at: [X_R, Y_B, Z_B], axis: [0, 0, 1], friction: 0.5 });

    // The fulcrum carriage: a trestle on the floor rail, and on top the cage of rollers the beam runs through,
    // free to tip with it.
    const xf = X_P + A0[start];
    const rail = r.body({ at: [X_P + L / 2, RAIL_TOP / 2, Z_B], fixed: true, color: frameWood, parts: [part.box([1.6 + FOOT, RAIL_TOP, 0.16])] });
    const footY = RAIL_TOP + 0.033;
    const legH = Y_B - footY;
    const tParts: PartDef[] = [part.box([FOOT, 0.06, 0.18])];
    // Two A-frames, one either side of the beam, splayed from the sled up to the cage's axle.
    const splay = trig.atan2(0.1, legH) * (180 / Math.PI);
    for (const z of [-0.1, 0.1]) {
      for (const s of [-1, 1]) tParts.push(part.box([0.04, trig.hypot(legH, 0.1), 0.03], { at: [s * 0.06, legH / 2, z], rot: [0, 0, s * splay], visualOnly: true }));
      tParts.push(part.box([0.16, 0.03, 0.03], { at: [0, legH * 0.4, z], visualOnly: true }));
    }
    const trestle = r.body({ name: 'trestle', at: [xf, footY, Z_B], mass: M_TRESTLE, role: 'worked', parts: tParts });
    r.slide(rail, trestle, {
      at: [xf, footY, Z_B], axis: [1, 0, 0], stops: A0.map((a) => a - A0[start]), start,
      stiffness: 150000, damping: 40000, maxForce: 300,
      handle: { name: 'fulcrum carriage', at: [0, 0.33, 0.115], normal: [0, 0, 1] },
    });
    const cage = r.body({
      name: 'cage', at: [xf, Y_B, Z_B], mass: M_CAGE, color: iron,
      parts: [
        part.box([0.14, 0.2, 0.02], { at: [0, 0, 0.06] }),
        part.box([0.14, 0.2, 0.02], { at: [0, 0, -0.06] }),
        part.cylinder(0.028, 0.1, { at: [0, BH / 2 + 0.03, 0], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.cylinder(0.028, 0.1, { at: [0, -BH / 2 - 0.03, 0], rot: [90, 0, 0], color: steel, visualOnly: true }),
        part.cylinder(0.02, 0.24, { rot: [90, 0, 0], color: steel, visualOnly: true }),
        // The pawl: an arm back from the cage and along over the beam, then back into the comb at its tip.
        part.box([0.025, 0.025, 0.045], { at: [0, PAWL_UP, -0.0825], visualOnly: true }),
        part.box([PAWL + 0.0125, 0.025, 0.025], { at: [PAWL / 2, PAWL_UP, -0.105], visualOnly: true }),
        part.box([0.025, 0.025, Z_B - 0.105 - Z_C], { at: [PAWL, PAWL_UP, (Z_C - Z_B - 0.105) / 2], visualOnly: true }),
        part.box([0.03, 0.03, 0.04], { at: [PAWL, PAWL_UP, Z_C - Z_B] }),
      ],
    });
    r.hinge(trestle, cage, { at: [xf, Y_B, Z_B], axis: [0, 0, 1], friction: 0.05 });
    r.slide(cage, beam, { at: [xf, Y_B, Z_B], axis: [1, 0, 0], friction: 0.5 });
    // The comb: a deep notch under the pawl's tip at every stop, the tip CLEAR above it while the beam lies level,
    // so one crank click drops it in at any stop. Each notch takes the tip's whole swing down to the steepest tilt.
    const combTop = Y_B + PAWL_UP - 0.015 - CLEAR;
    let lo = 0, hi = 0, deep = 0;
    for (let i = 0; i <= 40; i++) {
      const t = (TILT * i) / 40, half = 0.015 * (trig.cos(t) + trig.sin(t));
      const dx = PAWL * (trig.cos(t) - 1) + PAWL_UP * trig.sin(t), dy = -PAWL * trig.sin(t) + PAWL_UP * (trig.cos(t) - 1);
      lo = Math.min(lo, dx - half); hi = Math.max(hi, dx + half); deep = Math.max(deep, half - dy);
    }
    const notchD = deep - 0.015 + CLEAR + 0.02;
    const xs = A0.map((a) => X_P + a + PAWL);
    const cParts: PartDef[] = [part.box([xs[6] - xs[0] + 0.2, 0.04, 0.04], { at: [(xs[0] + xs[6]) / 2, combTop - notchD - 0.02, 0] })];
    const edges = [xs[0] - 0.1, ...xs.flatMap((x) => [x + lo - 0.006, x + hi + 0.006]), xs[6] + 0.08];
    for (let i = 0; i < edges.length; i += 2) cParts.push(part.box([edges[i + 1] - edges[i], notchD, 0.04], { at: [(edges[i] + edges[i + 1]) / 2, combTop - notchD / 2, 0] }));
    for (const x of [xs[0] - 0.06, xs[6] + 0.05]) cParts.push(part.box([0.04, 0.04, Z_C - Z_W - 0.14], { at: [x, combTop - 0.1, (Z_W + 0.14 - Z_C) / 2], visualOnly: true }));
    r.body({ at: [0, 0, Z_C], fixed: true, color: frameWood, parts: cParts });

    // The floor pulley, and the crank drum on its stand. The drum turns with the cable it winds in.
    const pw = 0.06;
    const pc: Vec3 = [X_T + pw, 0.08 + pw, Z_B];
    r.body({
      at: pc, fixed: true, color: frameWood,
      parts: [part.cylinder(pw, 0.03, { rot: [90, 0, 0], color: steel }), part.box([0.04, pc[1], 0.08], { at: [0, -pc[1] / 2, -0.06] })],
    });
    const stand = r.body({
      at: [X_D, 0, Z_B], fixed: true, color: frameWood,
      parts: [part.box([0.08, Y_D + 0.06, 0.06], { at: [0, (Y_D + 0.06) / 2, -0.11] }), part.box([0.3, 0.04, 0.3], { at: [0, 0.02, -0.04] })],
    });
    const drum = r.body({
      name: 'drum', at: [X_D, Y_D, Z_B], mass: 2, role: 'worked',
      parts: [
        part.cylinder(drumRadius, 0.14, { rot: [90, 0, 0] }),
        part.cylinder(drumRadius + 0.04, 0.015, { at: [0, 0, 0.075], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(drumRadius + 0.04, 0.015, { at: [0, 0, -0.075], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    const turn = r.hinge(stand, drum, { at: [X_D, Y_D, Z_B], axis: [0, 0, 1], friction: 0.5 });
    r.couple(haul, turn, -1 / drumRadius);
    r.handle(drum, haul, { name: 'crank', sign: 1, at: [0, 0, 0.085], normal: [0, 0, 1], look: 'crank' });

    // The cable: from the runner's lug straight down to the floor pulley, under it, and up onto the drum. It is
    // given a little more length than its path, so it is drawn but never pulls: the runner's slide does.
    const al = trig.atan2(Y_D - pc[1], X_D - pc[0]);
    const under = (c: [number, number], rad: number): Vec3 => [c[0] + rad * trig.sin(al), c[1] - rad * trig.cos(al), Z_B];
    const pts: Vec3[] = [under([X_D, Y_D], drumRadius), under([pc[0], pc[1]], pw), [pc[0], pc[1] - pw, Z_B], [X_T, pc[1], Z_B], [X_T, Y_B - 0.09, Z_B]];
    const path = pts.slice(1).reduce((n, p, i) => n + trig.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    r.cable({
      name: 'cable',
      points: [[r.room, pts[0]], [r.room, pts[1]], [r.room, pts[2]], [r.room, pts[3]], [runner, pts[4]]],
      length: path + 0.4,
      straight: true,
      drum: { joint: turn, radius: drumRadius },
    });

    r.goal(r.outline(grille, { at: [X_G, Y_G + rise, Z_W] }));
  },
});
