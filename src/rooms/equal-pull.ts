//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sheaves on a beam: a winch draws one cable over two sheaves on a balance beam, and the beam must tip toward the
// winch's far side.
//
// A beam swings freely on a post, a weight hanging below its pivot pulling it back to level, and two pins either
// side of the weight's rod stop it ten degrees either way. A mirror stands on its middle, in a lamp's beam.
// Tipped right end down onto its stop, the mirror throws the light up onto a target high on the back wall;
// level, the light lands on the board under the target, and tipped the other way it lands lower still. Each arm
// carries a sheave on a carriage that slides in to three stops, 0.9, 0.6 and 0.3 m from the pivot; both start
// out at the ends. One cable runs from an eye under the left end, up over the left sheave, down under a sheave on
// the floor below the pivot, up over the right sheave and down to a hand winch on the floor at the right, a
// little slack at the start.
//
// The tension is the same all along the cable, so it pulls both sheaves down alike, and the beam turns only by
// the difference in their distances from the pivot: it tips toward the farther sheave, whichever end the winch
// is at. With both carriages out the winch draws the cable taut and stalls with the beam level. Bringing the
// right carriage in, as if the winch's side did the pulling, tips the beam left; bringing the left carriage in
// tips it right, onto its stop, and lights the target. Any setting with the left carriage nearer the pivot than
// the right one does it.
//
// Only the cable may tip the beam, so each carriage is balanced by an equal weight under its arm, joined to it by a
// cord loop over a pulley at either end of the arm: clicking the carriage turns its end pulley, which runs the carriage
// in and the weight out together, and the beam stays level however the carriages stand. (Heavy, balanced carriages take
// the cable's pull.) The weight under the pivot makes the beam half again stiffer than the winch's greatest pull can
// overcome with the carriages level, and three times weaker than that pull with them a step apart. The winch takes in
// 1.3 cm of cable a click. Bringing a carriage in slackens the cable some 7 cm, so after that the winch turns a dozen
// clicks before the beam moves; then each click tips it half a degree or more, the target lights from six degrees, and
// when the winch stalls with the beam on its stop it holds it there. The beam is damped, so it follows the cable
// without swinging past it: the cable keeps its length, and a beam swinging back on it would snatch the weak winch
// round.

import { defineRoom, part, volume, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const Z = -0.6; // the beam's plane
const ZC = Z + 0.15; // the cable's plane, in front of the beam
const ZW = Z - 0.06; // the balance weights' plane, behind the beam
const PY = 1.2; // the pivot, and the sheaves' axles
const HALF = 1.0; // half the beam's length
const BAR_H = 0.09, BAR_D = 0.07;
const OUT = 0.9; // where the carriages start, from the pivot; each steps in 0.3 m twice
const STEP = 0.3;
const TILT = 10 * D2R; // the beam's stops
const SHEAVE = 0.05; // the carriages' sheaves
const YF = 0.15, FLOOR_SHEAVE = 0.05; // the sheave on the floor under the pivot
const TIE_Y = 0.3; // the height the cable leaves the winch drum, and is tied to the eye
const EYE_X = OUT + SHEAVE; // the eye and the drum stand under the outer rims of the sheaves
const DRUM = 0.05; // winds in this much cable per radian: its barrel's radius
const CLICK = 15 * D2R; // the winch's stops: 1.3 cm of cable a click
const CLICKS = 36;
const STIFF = 8; // the beam's pull back to level, newton metres per radian of tilt
const PULL = 7.5; // the winch's greatest pull, newtons
const SLACK = 0.01;
const CARRIAGE = 1.5; // each carriage, and each balance weight, kg
const MIRROR_H = 0.45; // the mirror's centre above the pivot, and the lamp's height
const LAMP_Y = PY + MIRROR_H;
const BOARD_Z = -2.905; // the board's face, on the back wall
const AIM = 8.5; // the target is centred where the light lands with the beam tipped this far (degrees)
// The balance weights' cord loop: its top run at the carriage's lug, its bottom run through the weight.
const CORD_TOP = BAR_H / 2 + 0.025, CORD_BOT = -0.1;
const PULLEY = (CORD_TOP - CORD_BOT) / 2, PULLEY_Y = (CORD_TOP + CORD_BOT) / 2;
const PULLEY_OUT = HALF + 0.045, PULLEY_IN = 0.15;
const BRACKET_X = PULLEY_OUT - PULLEY - 0.02; // the end pulley's bracket comes back from the bar here, inboard of its rim
const IRON = '#6f6a66', DARK = '#3b3330', WOOD = '#c98a55', BRASS = 2, MIRROR = '#dcecf4';

/** Where the lamp's light lands on the board with the beam tipped `deg` degrees right end down. */
function landing(deg: number): Vec3 {
  const c = trig.cos(deg * D2R), s = trig.sin(deg * D2R);
  // The mirror faces the lamp and the back wall; tipping the beam turns it about the pivot.
  const n: Vec3 = [-c * Math.SQRT1_2, s * Math.SQRT1_2, -Math.SQRT1_2];
  const centre: Vec3 = [MIRROR_H * s, PY + MIRROR_H * c, Z];
  const hitX = centre[0] - (LAMP_Y - centre[1]) * n[1] / n[0];
  const r: Vec3 = [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[2]];
  const t = (BOARD_Z - Z) / r[2];
  return [hitX + t * r[0], LAMP_Y + t * r[1], BOARD_Z];
}

export default defineRoom({
  id: 'equal-pull',
  number: 99,
  title: 'Sheaves on a beam',
  group: 'Levers and weights',
  abilities: ['combined-mechanisms'],
  goal: 'Light the target high on the back wall.',
  notes: 'The beam swings freely on its post. Each sheave rides on a carriage that slides along its arm, balanced by a weight that runs the other way under the arm. One cable runs from the eye under the left end over all three sheaves to the winch.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [1.1, 2.2], look: [-0.35, 1.25, -1.0] },
  solution: [
    { click: 'left carriage', times: 2 },
    { click: 'winch', times: 22 },
  ],
  build(r) {
    // The post behind the beam, its pin, and the two stop pins either side of the weight's rod.
    const postZ = Z - 0.13;
    const PIN_Y = 0.3, ROD = 0.03;
    const pinX = PIN_Y * trig.sin(TILT) + ROD / 2 + 0.012;
    const post = r.body({
      at: [0, 0, postZ], fixed: true,
      parts: [
        part.box([0.4, 0.04, 0.34], { at: [0, 0.02, 0.05] }),
        part.box([0.1, PY + 0.06, 0.08], { at: [0, (PY + 0.06) / 2, 0] }),
        part.cylinder(0.022, Z - postZ + 0.05, { at: [0, PY, (Z - postZ + 0.05) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.box([2 * pinX + 0.08, 0.04, 0.03], { at: [0, PY - PIN_Y, 0.055], color: IRON, visualOnly: true }),
        ...[-1, 1].map((side) => part.cylinder(0.012, 0.1, { at: [side * pinX, PY - PIN_Y, Z - postZ - 0.01], rot: [90, 0, 0], color: DARK, visualOnly: true })),
      ],
    });

    // The beam: a bar, the mirror on a stalk at its middle, and the weight hanging below the pivot. The bar's
    // core, the mirror and the weight are solid and set where its mass lies; its mass is chosen so the beam,
    // with the balance weights under its arms, pulls back to level with STIFF newton metres a radian.
    const BOB_D = 0.42, BOB_R = 0.1;
    const solid: PartDef[] = [
      part.box([2 * HALF, 0.03, 0.03], { color: WOOD }),
      part.box([0.32, 0.24, 0.016], { at: [0, MIRROR_H, 0], rot: [0, 45, 0], mirror: true, color: MIRROR }),
      part.cylinder(BOB_R, 0.1, { at: [0, -BOB_D, 0], rot: [90, 0, 0], color: IRON }),
    ];
    const vol = solid.reduce((v, p) => v + volume(p.shape), 0);
    const drop = -solid.reduce((m, p) => m + volume(p.shape) * p.at[1], 0) / vol;
    const weightsK = 2 * CARRIAGE * 9.81 * -CORD_BOT; // the two balance weights hang below the pivot too
    const frame = (dy: number) => part.box([0.35, 0.022, 0.035], { at: [0, MIRROR_H + dy, 0], rot: [0, 45, 0], color: DARK, visualOnly: true });
    const beam = r.body({
      name: 'beam', at: [0, PY, Z], mass: (STIFF - weightsK) / (9.81 * drop), angularDamping: 5,
      parts: [
        ...solid,
        part.box([2 * HALF, BAR_H, BAR_D], { color: WOOD, visualOnly: true }),
        part.cylinder(0.055, BAR_D + 0.02, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.03, MIRROR_H - 0.13 - BAR_H / 2, 0.03], { at: [0, (MIRROR_H - 0.13 + BAR_H / 2) / 2, 0], color: IRON, visualOnly: true }),
        frame(-0.131), frame(0.131),
        part.box([ROD, BOB_D - BAR_H / 2, ROD], { at: [0, -(BOB_D + BAR_H / 2) / 2, 0], color: IRON, visualOnly: true }),
        ...[-1, 1].flatMap((side) => [
          part.box([0.03, BAR_H + 0.01, BAR_D + 0.01], { at: [side * (HALF - 0.015), 0, 0], color: DARK, visualOnly: true }),
          // Brackets carrying the balance weights' pulleys behind the bar.
          part.box([PULLEY_OUT - BRACKET_X + 0.0125, 0.025, 0.02], { at: [side * (PULLEY_OUT + BRACKET_X - 0.0125) / 2, PULLEY_Y, ZW - Z - 0.025], color: DARK, visualOnly: true }),
          part.box([0.025, 0.025, Z - ZW + 0.025], { at: [side * BRACKET_X, PULLEY_Y, (ZW - Z) / 2 - 0.0125], color: DARK, visualOnly: true }),
          part.cylinder(PULLEY, 0.02, { at: [side * PULLEY_IN, PULLEY_Y, ZW - Z], rot: [90, 0, 0], color: IRON, visualOnly: true }),
          part.cylinder(0.012, Z - ZW - 0.02, { at: [side * PULLEY_IN, PULLEY_Y, (ZW - Z) / 2 - 0.01], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        ]),
      ],
    });
    r.hinge(post, beam, { at: [0, PY, Z], axis: [0, 0, 1], limits: [-TILT, TILT], friction: 2 });

    // A carriage: a saddle on the bar, and a fork reaching forward with the sheave in the cable's plane. Its
    // mass is in the sheave, where the cable pulls. Under the arm runs its balance weight, and a cord loop joins
    // the two over a pulley at either end of the arm. Clicking the carriage turns the end pulley, which draws the
    // carriage and the weight along together, opposite ways. Both follow the pulley alike, so they stay balanced
    // while they move as well as when they stop.
    const carriage = (side: -1 | 1, name: string): BodyRef => {
      const x = side * OUT;
      const back = Z - ZC; // the bar's centre line, from the sheave
      const top = BAR_H / 2; // the bar's top face
      const c = r.body({
        name, at: [x, PY, ZC], mass: CARRIAGE, role: 'worked',
        parts: [
          part.cylinder(SHEAVE, 0.03, { rot: [90, 0, 0], color: BRASS }),
          part.cylinder(0.012, 0.07, { at: [0, 0, -0.01], rot: [90, 0, 0], color: DARK, visualOnly: true }),
          part.cylinder(0.02, 0.01, { at: [0, 0, 0.022], rot: [90, 0, 0], color: DARK, visualOnly: true }),
          part.box([0.1, 0.17, 0.012], { at: [0, 0.025, -0.03], visualOnly: true }),
          part.box([0.1, 0.02, -back + 0.04], { at: [0, top + 0.06, back / 2 + 0.01], visualOnly: true }),
          part.box([0.12, 0.05, ZW - ZC - back + 0.06], { at: [0, top + 0.025, (ZW - ZC + back) / 2 - 0.015], visualOnly: true }),
        ],
      });
      const wx = side * (2 * OUT - 2 * STEP - OUT); // the weight starts in, as the carriage starts out
      const w = r.body({
        name: `${name} weight`, at: [wx, PY + CORD_BOT, ZW], mass: CARRIAGE, color: IRON,
        parts: [part.box([0.1, 0.09, 0.05])],
      });
      const px = side * PULLEY_OUT, py = PY + PULLEY_Y;
      const p = r.body({
        name: `${name} pulley`, at: [px, py, ZW], mass: 0.1, role: 'worked',
        parts: [
          part.cylinder(PULLEY, 0.025, { rot: [90, 0, 0], color: IRON }),
          part.box([0.02, 2 * PULLEY - 0.02, 0.028], { color: DARK, visualOnly: true }),
        ],
      });
      // Turned positively the top of the pulley runs inward: in for the carriage, out for the weight.
      const turn = r.hinge(beam, p, {
        at: [px, py, ZW], axis: [0, 0, side], stops: [0, STEP / PULLEY, 2 * STEP / PULLEY], start: 0,
        stiffness: 10, damping: 3, maxForce: 2, handle: false,
      });
      const follow = { stiffness: 20000, damping: 300, maxForce: 80, limits: [0, 2 * STEP] as [number, number] };
      const slide = r.slide(beam, c, { at: [x, PY, Z], axis: [-side, 0, 0], ...follow });
      const run = r.slide(beam, w, { at: [wx, PY + CORD_BOT, ZW], axis: [side, 0, 0], ...follow });
      r.couple(turn, slide, PULLEY);
      r.couple(turn, run, PULLEY);
      r.handle(c, turn, { name, sign: 1, at: [0, top + 0.05, back], look: 'slide' });
      // The cord loop, from the carriage out over the end pulley to the weight, and from the weight in over the
      // inner pulley back to the carriage. Drawn slack enough never to pull: the pulley's turn moves both.
      const lug = (b: BodyRef, at: number, y: number, dx: number): [BodyRef, Vec3] => [b, [at + side * dx, y, ZW]];
      const yt = PY + CORD_TOP, yb = PY + CORD_BOT;
      r.cable({
        name: `${name} cord`, length: 20, straight: true,
        points: [
          lug(c, x, yt, 0.06),
          [beam, [px, yt, ZW]],
          [beam, [px, yb, ZW]],
          lug(w, wx, yb, 0.05),
          lug(w, wx, yb, -0.05),
          [beam, [side * PULLEY_IN, yb, ZW]],
          [beam, [side * PULLEY_IN, yt, ZW]],
          lug(c, x, yt, -0.06),
        ],
      });
      return c;
    };
    const left = carriage(-1, 'left carriage');
    const right = carriage(1, 'right carriage');

    // The eye on the floor under the left end: a ring on a short post.
    r.body({
      at: [-EYE_X, 0, ZC], fixed: true, color: IRON,
      parts: [
        part.box([0.2, 0.025, 0.2], { at: [0, 0.0125, 0] }),
        part.box([0.04, TIE_Y - 0.03, 0.04], { at: [0, (TIE_Y - 0.03) / 2, 0] }),
        part.cylinder(0.035, 0.015, { at: [0, TIE_Y, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });

    // The sheave on the floor under the pivot, in a bracket.
    r.body({
      at: [0, 0, ZC], fixed: true, color: IRON,
      parts: [
        part.box([0.24, 0.025, 0.1], { at: [0, 0.0125, 0] }),
        part.box([0.06, YF + 0.03, 0.012], { at: [0, (YF + 0.03) / 2, -0.03] }),
        part.box([0.06, YF + 0.03, 0.012], { at: [0, (YF + 0.03) / 2, 0.03] }),
        part.cylinder(FLOOR_SHEAVE + 0.008, 0.03, { at: [0, YF, 0], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
        part.cylinder(0.012, 0.075, { at: [0, YF, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });

    // The winch: a drum between two cheeks, its crank on the front. Damped, so a stalled drum sits still.
    const XD = EYE_X + DRUM;
    const winchFrame = r.body({
      at: [XD, 0, ZC], fixed: true, color: IRON,
      parts: [
        part.box([0.34, 0.03, 0.36], { at: [0.03, 0.015, 0] }),
        part.box([0.2, TIE_Y + 0.08, 0.025], { at: [0.02, (TIE_Y + 0.08) / 2, -0.12] }),
        part.box([0.2, TIE_Y + 0.08, 0.025], { at: [0.02, (TIE_Y + 0.08) / 2, 0.12] }),
      ],
    });
    const drum = r.body({
      name: 'winch', at: [XD, TIE_Y, ZC], mass: 1, role: 'worked', angularDamping: 25,
      parts: [
        part.cylinder(DRUM, 0.16, { rot: [90, 0, 0] }),
        part.cylinder(DRUM + 0.04, 0.02, { at: [0, 0, 0.09], rot: [90, 0, 0] }),
        part.cylinder(DRUM + 0.04, 0.02, { at: [0, 0, -0.09], rot: [90, 0, 0] }),
        part.cylinder(0.015, 0.3, { rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    const winch = r.hinge(winchFrame, drum, {
      at: [XD, TIE_Y, ZC], axis: [0, 0, 1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * CLICK),
      stiffness: 10, damping: 0.3, maxForce: PULL * DRUM,
      handle: { name: 'winch', at: [0, 0, 0.14], normal: [0, 0, 1] },
    });

    // The cable: off the drum, up over the right sheave, under the floor sheave, over the left one, to the eye.
    const pts: [BodyRef | null, Vec3][] = [
      [r.room, [XD - DRUM, TIE_Y, ZC]],
      [right, [OUT + SHEAVE, PY, ZC]],
      [right, [OUT - SHEAVE, PY, ZC]],
      [r.room, [FLOOR_SHEAVE, YF, ZC]],
      [r.room, [-FLOOR_SHEAVE, YF, ZC]],
      [left, [-OUT + SHEAVE, PY, ZC]],
      [left, [-OUT - SHEAVE, PY, ZC]],
      [r.room, [-EYE_X, TIE_Y, ZC]],
    ];
    let path = 0;
    for (let i = 0; i + 1 < pts.length; i++) path += trig.hypot(...pts[i + 1][1].map((v, k) => v - pts[i][1][k]) as Vec3);
    r.cable({ name: 'cable', points: pts, length: path + SLACK, drum: { joint: winch, radius: DRUM } });

    // The lamp on the left wall, level with the mirror.
    r.emitter({ name: 'lamp', at: [-3.3, LAMP_Y, Z], dir: [1, 0, 0] });

    // The target, high on the back wall over a tall board. The board hides the target's stand, so only light
    // reaching the round target lights it.
    const [tx, ty] = landing(AIM);
    const T_R = 0.12;
    const boardTop = ty - T_R - 0.012;
    r.body({
      name: 'board', at: [tx - 0.1, boardTop / 2, BOARD_Z - 0.009], fixed: true, color: '#efe4cc',
      parts: [part.box([0.9, boardTop, 0.018])],
    });
    const target = r.receiver({ name: 'target', at: [tx, ty, BOARD_Z - 0.045], facing: [0, 0, 1], radius: T_R });

    r.goal(target.lit);
  },
});
