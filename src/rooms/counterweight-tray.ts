//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Portcullis and lamp: a weak winch, a heavy portcullis, and a tray to hang iron bricks in.
//
// A portcullis slides freely up and down in a tall frame, with a slit of a window through it. A lamp on a stand
// shines across the room through the frame at a target on the back wall; the slit meets the beam only when the
// portcullis is raised 0.8 m, within a centimetre. A cable runs from a small hand winch, up over a sheave and down to
// the portcullis top. The winch is weak: it stalls whenever its cable must pull more than 2 kg, so cranking the bare
// portcullis takes up the slack in the cable and stops dead. A second cable runs from the portcullis top up over
// another sheave and down to a hanging tray (2 kg). Four iron bricks of 2, 4, 6 and 12 kg sit on a bench, smallest
// at the left, and the portcullis is 9 kg of planks with an iron plate across its foot. Bricks and plate are one
// iron, each as big as it is heavy.
//
// The winch only has to supply the difference between the portcullis and the tray. With too little in the tray
// the crank still stalls. With too much the tray outweighs the portcullis, which floats to the top of its frame
// with its window above the beam, and winding the crank back only slackens its cable, since a cable can only pull;
// taking a brick back out brings it down again. Only while the portcullis outweighs the tray by less than the
// winch's 2 kg does the crank wind it up, and its 11th stop holds the window on the beam.
//
// How much goes in the tray is what changes. The iron foot is a different size in each variant, and each is sized
// so that one pair of bricks, one small and one big, leaves the winch 1 kg to lift:
//     v0  foot 2 kg (5.5 cm tall), portcullis 11 kg    the 2 and 6 kg bricks
//     v1  foot 4 kg (11 cm),       portcullis 13 kg    the 4 and 6 kg bricks
//     v2  foot 8 kg (22 cm),       portcullis 17 kg    the 2 and 12 kg bricks
// Every set of bricks weighs an even number of kilograms and the portcullis an odd number more than the tray, so
// no set balances it: the answer leaves the winch 1 kg, and every other set is 2 kg or more off it either way,
// stalling the crank with 3 kg or more on it or floating the portcullis with a kilogram or more to spare. Each
// answer is the only set of its weight, and none holds another. Loading the bricks along the bench from either end
// and cranking after each (2, 6, 12 or 12, 18, 22 kg), or any one brick alone, opens no variant, and one variant's
// answer played on another stalls the crank (v0's on v1 and v2, v1's on v2) or floats the portcullis (v1's on v0,
// v2's on v0 and v1). The height of the iron foot tells the variants apart only side by side: a player sees one, and
// no mass is shown, so they find the answer by trying, cheaply and undoably: bricks in the tray and a turn of the crank
// show whether it stalls (more is wanted, by however much) or the portcullis floats (less, the faster the more). The
// bricks are graded in size, smallest at the left, so the tries can halve what is left: six at most.
//
// Physics. The winch's motor gives out at its strength and the portcullis's guide has no static friction, so in
// every variant the crank winds the window to the beam at any net load from 0.25 to 1.75 kg, stalls at 2 kg or more,
// and the portcullis floats as soon as the tray outweighs it. With the answer the 11th stop holds it 0.80 m up,
// within 4 mm, and the 10th and 12th stand 8 cm off. The window is a slit 2 cm high so that only the winch can hold
// it on the beam. Every load but the answer leaves the portcullis a kilogram or more out of balance, or the winch
// a kilogram or more overloaded, which accelerates it at 0.26 m/s² or more, so it passes the slit, or turns round
// in it when bricks go in or out under it, in under 0.8 s, short of the goal's second; with a taller window a
// portcullis floated hard, then lightened, could turn round on the beam slowly enough to light the target for a
// second. The bricks lie flat and low, so those left out of a load that floats the portcullis, stacked on the floor
// under the tray, hold it no lower than 0.98 m.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const ZG = -1.6; // the portcullis's plane, facing the player
const GX = 0; // its centre line
const YB = 1.3; // beam height
// The beam crosses the room at 45 degrees, from a lamp in front and to the left, past the tray, to a target on
// the back wall behind the winch, so it passes the window and lands where the player can see it.
const LAMP_RUN = 1.25;
const TARGET_RUN = ZG + 2.95;
const GT = 0.07, GW = 0.6, GH = 1.4, G_BOTTOM = 0.03;
// The window: a slit 2 cm high, narrower than any brick so none can sit in it, so the beam passes it only while the
// portcullis stands within a centimetre of one crank stop, and a portcullis moving past the beam, or turning round
// on it, lights the target for well under a second (see the header). The beam crosses the portcullis's thickness
// at 45 degrees, 7 cm sideways, well inside its width.
const WIN = 0.02, WIN_W = 0.11;
const R_DRUM = 0.1;
const PITCH = Math.PI / 4; // an eighth of a turn a click
const STEP = R_DRUM * PITCH; // cable wound in per click
const CLICKS = 14;
// The winch cable hangs a little slack, so a click turns the crank freely before it takes the load: an
// overloaded winch visibly turns, then stalls.
const SLACK = 0.75 * STEP;
// The window meets the beam at the 11th stop of the crank.
const WIN_LIFT = 11 * STEP - SLACK;
const TOP = CLICKS * STEP - SLACK + 0.03; // the portcullis's full travel
const RS = 0.22; // sheave radius
const YP = 2.9; // sheave axles
const EYE_X = 0.25; // the two cable eyes on the portcullis top, either side of centre
const EYE_Y = G_BOTTOM + GH + 0.03;
const YW = 1.0; // winch drum axle
const WINCH_X = GX + EYE_X + 2 * RS + R_DRUM; // the winch cable drops to the drum's left side
const TRAY_X = GX - EYE_X - 2 * RS;
const TRAY_Y = TOP + 0.06; // the tray floor's centre where the room builds it, with the portcullis down
const BAIL = 0.34; // the tray's bail, above its floor
const M_GATE = 9, M_TRAY = 2; // the portcullis without its iron foot, and the tray
const STALL = 2; // kg the winch can lift
const NET = STALL / 2; // what the winch is left to lift with the right bricks in the tray
// The bricks and the portcullis's iron foot are one iron, as heavy as they look.
const IRON_DENSITY = 2500;
// The four bricks along the bench, smallest first: kg, and height. They lie flat, every one wider than the window,
// and low enough that the bricks left out of a tray that floats the portcullis, stacked under the tray, stop it far
// above where the window meets the beam.
const BRICKS = [{ kg: 2, h: 0.04 }, { kg: 4, h: 0.05 }, { kg: 6, h: 0.055 }, { kg: 12, h: 0.09 }];
const brickSize = ({ kg, h }: { kg: number; h: number }): Vec3 => {
  const depth = Math.sqrt(kg / (IRON_DENSITY * h) / 1.25);
  return [1.25 * depth, h, depth];
};
const brickName = (index: number) => `brick ${index + 1}`;
interface Variant {
  /** The two bricks (by index, smallest first) that leave the winch NET kg to lift; the iron foot follows. */
  bricks: [number, number];
}
const VARIANTS: Variant[] = [
  { bricks: [0, 2] }, // 2 + 6 kg, under an 11 kg portcullis
  { bricks: [1, 2] }, // 4 + 6 kg, under a 13 kg portcullis
  { bricks: [0, 3] }, // 2 + 12 kg, under a 17 kg portcullis
];
/** The iron foot's mass: what makes the portcullis outweigh the tray and the variant's two bricks by NET. */
const footKg = (v: Variant) => v.bricks.reduce((total, index) => total + BRICKS[index].kg, 0) + M_TRAY + NET - M_GATE;
// A heavy drum, so the cable lifts the load through it rather than spinning it back against its motor.
const M_DRUM = 10;
// Damping on the guides: the winch lifts the portcullis no faster than about a quarter of a metre a second, so
// cranked in haste it stops with the drum, instead of running on, slackening its cable and snatching the drum back a
// stop. A portcullis that outweighs the tray, or is outweighed, by a kilogram moves about as fast.
const GATE_DAMP = 40, TRAY_DAMP = 2;
const CHECK_TOP = 2.0; // where the check chains hang from inside the posts, above the portcullis's highest reach
const IRON = '#565b63';

const span = (pts: Vec3[]) => pts.slice(1).reduce((n, p, i) => n + trig.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);

export default defineRoom<Variant>({
  id: 'counterweight-tray',
  number: 39,
  title: 'Portcullis and lamp',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: 'Light the target on the back wall through the window in the portcullis.',
  notes: 'The winch cable runs over a sheave to the portcullis top; a second cable runs from it over another sheave to the tray. The winch is weak, and a cable only pulls.',
  palette: 'meadow',
  size: [7, 3.4, 6],
  spawn: { at: [0.2, 2.2], look: [0, 1.3, ZG] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // The bigger brick to the tray's left, the smaller to its right, then the crank to the window.
    const [small, big] = v.bricks.map(brickName);
    return [
      { take: big },
      { put: big, on: 'tray', offset: [-0.11, 0] },
      { take: small },
      { put: small, on: 'tray', offset: [0.13, 0] },
      { click: 'crank', times: 11 },
    ];
  },
  build(r, v) {
    // The lamp and the target, either end of the beam.
    r.emitter({ at: [GX - LAMP_RUN, YB, ZG + LAMP_RUN], dir: [1, 0, -1] });
    const target = r.receiver({ name: 'target', at: [GX + TARGET_RUN, YB, ZG - TARGET_RUN], facing: [-1, 0, 1] });

    // The frame: two posts just behind the portcullis's edges, a headstock across their tops, and the cheeks
    // the two sheaves hang in.
    const postX = GW / 2 + 0.06, postZ = -0.1;
    const headY = YP + RS + 0.1;
    const LIP = YP - RS - 0.15; // the guide lips run from near the floor to just under the sheaves
    const cheeks = (x: number): PartDef[] => [-1, 1].map((sz) =>
      part.box([0.05, headY - YP, 0.02], { at: [x, (headY + YP) / 2, sz * 0.055], visualOnly: true }));
    const frame = r.body({
      name: 'frame', at: [GX, 0, ZG], fixed: true,
      parts: [
        part.box([0.08, headY, 0.08], { at: [-postX, headY / 2, postZ] }),
        part.box([0.08, headY, 0.08], { at: [postX, headY / 2, postZ] }),
        part.box([2 * (EYE_X + 2 * RS) + 0.2, 0.08, 0.24], { at: [0, headY + 0.04, -0.03] }),
        part.box([0.16, 0.04, 0.14], { at: [-postX, 0.02, postZ - 0.04] }),
        part.box([0.16, 0.04, 0.14], { at: [postX, 0.02, postZ - 0.04] }),
        // The sill the portcullis comes down to, ending inside the posts' width, clear of the tray guide's rod.
        part.box([2 * postX + 0.01, G_BOTTOM - 0.004, 0.16], { at: [0, (G_BOTTOM - 0.004) / 2, -0.03], color: '#9c8f7c', visualOnly: true }),
        // Guide lips wrapping the portcullis's edges, drawn only: the slide holds it true.
        ...[-1, 1].flatMap((s) => [
          part.box([0.05, LIP, 0.012], { at: [s * (GW / 2 - 0.005), LIP / 2 + 0.1, GT / 2 + 0.014], visualOnly: true }),
          part.box([0.012, LIP, 0.1], { at: [s * (GW / 2 + 0.025), LIP / 2 + 0.1, -0.02], visualOnly: true }),
        ]),
        ...cheeks(-EYE_X - RS),
        ...cheeks(EYE_X + RS),
      ],
    });

    // The portcullis: a heavy plank door with iron bands and a window, a ridge on top so nothing rests there.
    const gy = G_BOTTOM + GH / 2, h = GH / 2, w = GW / 2;
    const wy = YB - WIN_LIFT - gy;
    const lo = wy - WIN / 2, hi = wy + WIN / 2;
    const iron = (size: Vec3, at: Vec3) => part.box(size, { at, color: IRON, visualOnly: true });
    const gateParts = [
      part.box([GW, lo + h, GT], { at: [0, (lo - h) / 2, 0] }),
      part.box([GW, h - hi, GT], { at: [0, (hi + h) / 2, 0] }),
      part.box([w - WIN_W / 2, WIN, GT], { at: [-(w + WIN_W / 2) / 2, wy, 0] }),
      part.box([w - WIN_W / 2, WIN, GT], { at: [(w + WIN_W / 2) / 2, wy, 0] }),
      part.hull([[-w, h, -GT / 2], [-w, h, GT / 2], [-w, h + 0.06, 0], [w, h, -GT / 2], [w, h, GT / 2], [w, h + 0.06, 0]]),
    ];
    // The iron foot: a plate across each face from the bottom edge, as tall as the variant's iron is heavy.
    const footH = footKg(v) / (IRON_DENSITY * (GW + 0.004) * 2 * 0.012);
    for (const sz of [-1, 1]) {
      const z = sz * (GT / 2 + 0.006);
      gateParts.push(iron([GW + 0.004, footH, 0.012], [0, -h + footH / 2, z]));
      for (const y of [h - 0.12, hi + 0.2]) gateParts.push(iron([GW + 0.004, 0.05, 0.012], [0, y, z]));
      // A rim round the window.
      gateParts.push(iron([WIN_W + 0.06, 0.03, 0.014], [0, hi + 0.015, z]), iron([WIN_W + 0.06, 0.03, 0.014], [0, lo - 0.015, z]));
      gateParts.push(iron([0.03, WIN, 0.014], [WIN_W / 2 + 0.015, wy, z]), iron([0.03, WIN, 0.014], [-WIN_W / 2 - 0.015, wy, z]));
    }
    for (const x of [-EYE_X, EYE_X]) gateParts.push(part.box([0.05, 0.07, 0.03], { at: [x, h + 0.035, 0], color: IRON, visualOnly: true }));
    const gate = r.body({ name: 'portcullis', at: [GX, gy, ZG], mass: M_GATE + footKg(v), color: '#b07a4a', parts: gateParts });
    const lift = r.slide(r.room, gate, { at: [GX, gy, ZG], axis: [0, 1, 0], limits: [-0.03, TOP], friction: GATE_DAMP });

    // The winch: a drum between two uprights, cranked an eighth of a turn a click. Its motor gives out beyond
    // the torque that lifts STALL kg on the drum, so a heavier load stalls it.
    const stand = r.body({
      name: 'winch stand', at: [WINCH_X, 0, ZG], fixed: true,
      parts: [
        part.box([0.32, 0.04, 0.34], { at: [0, 0.02, 0] }),
        // Two uprights, a bearing block on each, and a stretcher between them low down.
        ...[-1, 1].flatMap((sz) => [
          part.box([0.07, YW, 0.025], { at: [0, YW / 2, sz * 0.095] }),
          part.box([0.1, 0.08, 0.035], { at: [0, YW, sz * 0.095], color: IRON }),
        ]),
        part.box([0.05, 0.05, 0.19], { at: [0, 0.3, 0] }),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [WINCH_X, YW, ZG], mass: M_DRUM, role: 'worked',
      parts: [
        part.cylinder(R_DRUM, 0.12, { rot: [90, 0, 0] }),
        part.cylinder(R_DRUM + 0.04, 0.014, { at: [0, 0, 0.067], rot: [90, 0, 0] }),
        part.cylinder(R_DRUM + 0.04, 0.014, { at: [0, 0, -0.067], rot: [90, 0, 0] }),
        part.cylinder(0.022, 0.36, { rot: [90, 0, 0], color: IRON }),
      ],
    });
    const winch = r.hinge(stand, drum, {
      at: [WINCH_X, YW, ZG], axis: [0, 0, 1], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * PITCH),
      stiffness: 300, damping: 80, maxForce: STALL * 9.81 * R_DRUM,
      handle: { name: 'crank', at: [0, 0, 0.18], normal: [0, 0, 1] },
    });

    // The sheaves, spoked so they are seen to turn as their cables run: the tray's with the portcullis, the
    // winch's with the drum.
    const sheave = (name: string, x: number) => {
      const wheel = r.body({
        name, at: [x, YP, ZG], mass: 0.5, role: 'fixed',
        parts: [
          part.cylinder(0.03, 0.06, { rot: [90, 0, 0], color: IRON }),
          part.cylinder(RS, 0.04, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
          part.cylinder(RS - 0.035, 0.046, { rot: [90, 0, 0], color: '#8a929c', visualOnly: true }),
          ...[0, 60, 120].map((a) => part.box([2 * RS - 0.06, 0.025, 0.052], { rot: [0, 0, a], color: IRON, visualOnly: true })),
          // The hub stands a little proud of the cheeks, so its ends don't lie flush with their faces.
          part.cylinder(0.04, 0.14, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
        ],
      });
      return r.hinge(frame, wheel, { at: [x, YP, ZG], axis: [0, 0, 1], friction: 0.1 });
    };
    r.couple(lift, sheave('tray sheave', GX - EYE_X - RS), 1 / RS);
    r.couple(winch, sheave('winch sheave', GX + EYE_X + RS), -R_DRUM / RS);

    // The tray, on a guide between two rails, and the four bricks on their bench.
    const tray = r.body({
      name: 'tray', at: [TRAY_X, TRAY_Y, ZG], mass: M_TRAY, color: 2,
      parts: [
        part.box([0.54, 0.025, 0.38]),
        part.box([0.54, 0.05, 0.02], { at: [0, 0.0375, 0.18] }),
        part.box([0.54, 0.05, 0.02], { at: [0, 0.0375, -0.18] }),
        part.box([0.02, 0.05, 0.34], { at: [0.26, 0.0375, 0] }),
        part.box([0.02, 0.05, 0.34], { at: [-0.26, 0.0375, 0] }),
        // The bail the cable hangs it by.
        part.box([0.02, BAIL - 0.06, 0.02], { at: [0.26, (BAIL + 0.06) / 2, 0], color: IRON, visualOnly: true }),
        part.box([0.02, BAIL - 0.06, 0.02], { at: [-0.26, (BAIL + 0.06) / 2, 0], color: IRON, visualOnly: true }),
        part.box([0.54, 0.02, 0.02], { at: [0, BAIL, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, tray, { at: [TRAY_X, TRAY_Y, ZG], axis: [0, 1, 0], limits: [-TOP - 0.03, 0.02], friction: TRAY_DAMP });
    r.body({
      name: 'tray guide', at: [TRAY_X, 0, ZG], fixed: true,
      parts: [-1, 1].map((s) => part.box([0.03, TRAY_Y + 0.2, 0.03], { at: [s * 0.3, (TRAY_Y + 0.2) / 2, 0] })),
    });

    const benchX = 1.55, benchZ = -0.5;
    r.body({
      name: 'bench', at: [benchX, 0, benchZ], fixed: true,
      parts: [
        part.box([1.1, 0.06, 0.45], { at: [0, 0.67, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, 0.64, 0.06], { at: [sx * 0.49, 0.32, sz * 0.17] }))),
      ],
    });
    // The bricks in a row along the bench, smallest at the left, 6 cm apart.
    const sizes = BRICKS.map(brickSize);
    const rowStart = benchX - (sizes.reduce((total, size) => total + size[0], 0) + 0.06 * (sizes.length - 1)) / 2;
    sizes.forEach((size, index) => {
      const brickX = rowStart + sizes.slice(0, index).reduce((total, before) => total + before[0] + 0.06, 0) + size[0] / 2;
      r.box({ name: brickName(index), at: [brickX, 0.7 + size[1] / 2 + 0.002, benchZ], size, mass: BRICKS[index].kg, carry: true, color: IRON, friction: 0.8 });
    });

    // The cables. The tray's runs from one eye on the portcullis top up over its sheave and down to the
    // tray's bail; the winch's leaves the drum's left side, runs up over its sheave and down to the other eye.
    r.cable({
      name: 'tray cable',
      points: [
        [gate, [GX - EYE_X, EYE_Y, ZG]],
        [r.room, [GX - EYE_X, YP, ZG]],
        [r.room, [GX - EYE_X - RS, YP + RS, ZG]],
        [r.room, [TRAY_X, YP, ZG]],
        [tray, [TRAY_X, TRAY_Y + BAIL, ZG]],
      ],
    });
    // At the bottom of its frame the portcullis hangs on a check chain inside each post, rather than resting on
    // a stop on its guide. Cables do not feel a stop, so against one an overloaded winch is jerked back and forth
    // and never reads as stalled; against a chain it stalls cleanly, and extra clicks do not pile up. Each is drawn
    // straight, so that gone slack under a raised portcullis it stays inside its post rather than sagging out of it.
    for (const sx of [-1, 1]) {
      r.cable({ name: `check chain ${sx < 0 ? 'left' : 'right'}`, straight: true, points: [[r.room, [GX + sx * postX, CHECK_TOP, ZG + postZ]], [gate, [GX + sx * postX, G_BOTTOM + 0.1, ZG + postZ]]] });
    }
    const winchPath: Vec3[] = [[WINCH_X - R_DRUM, YW, ZG], [WINCH_X - R_DRUM, YP, ZG], [GX + EYE_X + RS, YP + RS, ZG], [GX + EYE_X, YP, ZG], [GX + EYE_X, EYE_Y, ZG]];
    r.cable({
      name: 'winch cable', drum: { joint: winch, radius: R_DRUM }, length: span(winchPath) + SLACK,
      points: winchPath.map((p, i) => [i === winchPath.length - 1 ? gate : r.room, p]),
    });

    r.goal(target.lit);
  },
});
