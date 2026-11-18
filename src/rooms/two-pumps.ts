//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two pumps: a hydraulic jack under a 60 kg anvil, fed by a fat pump and a thin one.
//
// The anvil sits on a platform that rests on two brackets between vertical guides. Pawls on the platform's sleeves
// ride toothed racks up the front of the posts, so the platform rises freely and holds at the highest point it has
// reached. Under the platform stands a ram whose head starts 39 cm below it (31 cm in v2, whose ram is longer). Two
// pump cylinders stand in front, one either side of a manifold that pipes both to the ram, each with a T-handle on its
// plunger; the handles are named for their side, the left pump and the right pump. The fat pump has 48 cm of plunger
// and moves the ram 1 cm per cm; the thin pump has 60 cm and moves it 1 cm per 4 cm, so its whole stroke raises the
// ram only 15 cm. The ram stands at the sum of the two. Both handles push equally hard, so at the ram the thin pump
// pushes four times as hard as the fat one. The fat line has a check valve: drawing the fat plunger back leaves the
// ram where it is, while drawing the thin one back takes the ram down with it. The goal is the anvil in its outline
// with the ram let right down: the thin pump drawn all the way back, the lowest the ram goes (what the fat pump put in
// stays), and the ram's head clear under the platform, so that the anvil stands on the pawls and not on the ram.
//
// The crux: a small piston gives a big push but little travel. The fat pump runs the empty ram up quickly but stalls as
// soon as the ram meets the loaded platform (111 kg on its stage against the 66 it can lift), while the thin pump lifts
// the anvil. So the fat pump has to spend its travel on the empty gap, and the thin pump its strength on the lift.
// Pumping the thin one first wastes its stroke on the gap: the fat pump then stalls with the thin one already in, and
// the thin plunger has to be drawn back and the job redone in the right order. Only the thin pump can let the ram down
// again.
//
// Variants: which side the fat pump stands on, and the ram's length and the outline's height, that is the gap the fat
// pump closes and the lift the thin one makes, so that the answer is no fixed procedure that whoever knew a small
// piston pushes harder could play without looking:
//     v0  fat pump on the left, ram's head 39 cm under the platform, outline 12 cm up    left 10, right 12, back 12
//     v1  fat pump on the right, ram's head 39 cm under the platform, outline 12 cm up   right 10, left 12, back 12
//     v2  fat pump on the right, ram's head 31 cm under the platform, outline 6 cm up    right 8, left 6, back 6
// The anvil is the same 60 kg in all three, so in each the fat pump stalls against the loaded platform, the thin pump
// does the lifting, and pumping the thin one first wastes its stroke. (With a light anvil the fat pump would lift it by
// itself, the thin pump's strength never needed, and the trap no trap.) The fat pump run on past the platform does no
// harm: stalled there, it gives up at its nearest stop. The outline holds 1 cm either way (1.5 would let more random
// play in): in v0 and v1 the thin pump's 12th and 13th clicks after the fat pump's 10 to 12 (11.7 and 12.7 cm up), or
// its 15th after 9; in v2 its 6th and 7th after the fat pump's 8 to 12 (5.7 and 6.7 cm), its 9th and 10th after 7, or
// its 13th and 14th after 6.
//
// Why no answer opens another. v0 and v1 are each other's mirror: played on the other, an answer pumps the thin pump
// first (the trap), the fat one then stalls against the platform, and the clicks that would let the ram down draw the
// fat pump back, which lets nothing down. The thin pump is left in, so the ram is never let down, however the clicks
// are timed. v0's and v2's answers on each other do the same. v1 and v2 have the fat pump on the same side, and there
// the gap and the outline tell them apart. v1's answer lifts v2's anvil 11.7 cm, past its outline, where the pawls keep
// it until the reset. v2's answer leaves v1's anvil where it stands: its 8 fat clicks leave the ram 7 cm short of v1's
// platform, which the thin pump's 6 cannot even close. The other strokes that open v2, 6 or 7 clicks after 8 or more of
// the fat pump, lift v1's anvil 7 cm at most however they are timed. Pumping the right pump any number of clicks and
// then the left one up and all the way back opens v1 or
// v2, never both: at each count of the right pump their openings lie at least five clicks of the left apart (v2's 6th
// and 7th, v1's 12th and 13th). Lifting through an outline on the way up does not open it, since the ram still bears
// the platform.
//
// Played quicker than the room follows, the thin pump's stroke can be turned back before its stage has risen all the
// way, so v1's answer clicked fast stops v2's anvil short of 11.7 cm, and some speeds stop it in v2's outline (with
// Shift clicks 0.1 s apart, 5.9 cm). It still does not open v2: v1's 10 fat clicks reach 9 cm past v2's platform, and
// the fat pump, still pushing, follows the ram back up under the platform as the thin pump lets it down. With every
// click the same time apart, from none to 0.6 s, singly or with Shift, no answer opens another variant. It takes the
// fat clicks let settle, so the fat pump stalls and gives up at its 8th stop, and only then the thin pump's 12 up and
// back in 0.4 s (single clicks a frame apart, or Shift clicks three frames apart) for v1's answer to open v2: faster
// than a hand clicks, and beyond scripted play that lets the room come to rest after every action. No layout of this
// machine closes that. Of two variants with the fat pump on one side, one has the higher outline, and its answer's thin
// stroke, turned back early enough, stops wherever the other's outline is.
//
// A player tells them apart by looking: which side the fat cylinder and its check valve stand on, how far the ram's
// head stands under the platform, and how high the outline is. Or by trying: in v2 the fat pump brings the ram to the
// platform in 8 clicks, and v1's answer lifts the anvil past its outline.
//
// How it is built. The engine's couplings never carry load back, so the pipes are not couplings. Each pump's push is
// a hidden stage in the foot of the ram cylinder, driven by its handle with the force that handle gives at the ram,
// and the visible plunger follows its stage by its ratio. A blocked ram therefore holds its plunger back, and each
// push meets the anvil's real weight. The fat line has a check valve (a ratchet), since the heavy anvil weighs more
// than the fat pump can hold: without it, the thin pump's lift would drive the fat plunger back out. Drawing the fat
// plunger back therefore leaves the ram where it is; pushed in again, its stage comes back up to the ram and goes no
// further. The fat stage is damped hard enough that, run up from far below, it does not slam the ram into the platform
// and knock the loaded platform up its pawls: with three eighths of the damping, the fat pump Shift-clicked to its end
// across v2's gap would knock the anvil up 2.3 cm, against 0.2 as damped. The pawls are a ratchet on the platform's
// slide; the racks and pawls are drawn only.
//
// So the room can be played with its goal hidden, the thin plunger has a ghost where it starts, drawn right back.
// Otherwise only the words would say the ram must be let down after the lift, and an anvil raised into its ghost with
// the ram still under the platform never opens, on purpose: that is what keeps v1's answer, clicked fast, from opening
// v2. The ghost draws what the goal checks, the thin pump's stroke given back, and it asks nothing new: the thin stage
// back within its 2 mm puts the plunger in it. It sits on the thin pump, whose side the cylinders show in every
// variant, and says nothing of the order or the clicks; that only the thin pump lets the ram down is in the notes, and
// the fat line's check valve shows it. It is met before anything is touched, as the goal asks for the plunger back
// where it was.

import { defineRoom, part } from '../core/builder.ts';
import type { Check, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const JZ = -1.45; // the jack
const PZ = -0.7; // the pumps and the manifold
const PUMP_X = 0.85; // each pump stands this far to one side of the manifold
const PIPE_Y = 0.08;

const CYL = 0.68; // top of the ram cylinder
const BORE = 0.08; // the ram piston's radius
const THIN_Y = 0.015; // the thin pump's stage, at the cylinder's foot
const FAT_Y = 0.04; // the fat pump's stage on it; its ball's top is 3 cm higher
const PISTON_BOTTOM = 0.0705;
const HEAD_T = 0.04; // the ram's head
const DECK_BOTTOM = 1.15; // the platform's underside, 39 cm over the head of v0's and v1's ram
const DECK_T = 0.07;
const DECK_TOP = DECK_BOTTOM + DECK_T;
const POST_X = 0.5;
const RAISE = 0.3; // how far the platform's slide and the pawls' racks reach
// The ram is let right down with the thin pump's stage back within THIN_BACK of its start and the ram's head CLEAR
// under the platform.
const THIN_BACK = 0.002;
const CLEAR = 0.005;

const FAT_TRAVEL = 0.48;
const THIN_TRAVEL = 0.6;
const CLICK = 0.04;
const stops = (travel: number, step: number) => Array.from({ length: Math.round(travel / step) + 1 }, (_, i) => +(i * step).toFixed(4));

// Both handles push with the same force; at the ram the thin pump's is multiplied by four.
const HAND = 650;

const BRASS = '#c98a4b';
const STEEL = '#aeb4ba';
const IRON = '#565c64';

type Side = -1 | 1; // left, right
interface Variant {
  /** The side the fat pump stands on; the thin one stands on the other. */
  fat: Side;
  /** How far the ram's head starts below the platform: the ram is longer where it is less. */
  gap: number;
  /** How far up the anvil's outline stands. */
  lift: number;
}
const VARIANTS: Variant[] = [
  { fat: -1, gap: 0.39, lift: 0.12 },
  { fat: 1, gap: 0.39, lift: 0.12 },
  { fat: 1, gap: 0.31, lift: 0.06 },
];
const pumpName = (side: Side) => (side < 0 ? 'left pump' : 'right pump');

export default defineRoom<Variant>({
  id: 'two-pumps',
  number: 29,
  title: 'Two pumps',
  group: 'Screws and wedges',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Raise the anvil to its outline, then let the ram right down.',
  notes: 'Both pumps are piped to the one ram under the platform, and both handles push equally hard. The fat pump\'s line has a check valve: drawing its plunger back leaves the ram where it is. Pawls on the platform catch in racks on the guide posts, so it holds at the highest point it has been raised to.',
  palette: 'sunroom',
  size: [6.5, 3, 6],
  spawn: { at: [0, 1.75], look: [0, 0.95, -1.1] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const fat = pumpName(v.fat), thin = pumpName(-v.fat as Side);
    // The fat pump runs the ram up to its first stop past the platform and stalls there, under the loaded platform;
    // the thin one lifts the anvil a centimetre a click and is drawn back to let the ram down.
    const fatClicks = Math.ceil(v.gap / CLICK), thinClicks = Math.round(v.lift / (CLICK / 4));
    return [{ click: fat, times: fatClicks }, { click: thin, times: thinClicks }, { click: thin, times: -thinClicks }];
  },
  build(r, v) {
    const fatX = v.fat * PUMP_X, thinX = -v.fat * PUMP_X;

    // --- The ram cylinder. Drawn round; its solid walls stand clear of the piston inside.
    const wall = 0.03, inner = BORE + 0.02, wallH = CYL - 0.02;
    const cylinder = r.body({
      name: 'ram cylinder', at: [0, 0, JZ], fixed: true, color: STEEL,
      parts: [
        part.cylinder(0.18, CYL, { at: [0, CYL / 2, 0], visualOnly: true }),
        part.cylinder(0.205, 0.04, { at: [0, CYL - 0.02, 0], visualOnly: true }),
        part.cylinder(0.23, 0.05, { at: [0, 0.025, 0], visualOnly: true }),
        part.box([wall, wallH, 2 * inner], { at: [inner + wall / 2, wallH / 2, 0] }),
        part.box([wall, wallH, 2 * inner], { at: [-inner - wall / 2, wallH / 2, 0] }),
        part.box([2 * inner, wallH, wall], { at: [0, wallH / 2, inner + wall / 2] }),
        part.box([2 * inner, wallH, wall], { at: [0, wallH / 2, -inner - wall / 2] }),
      ],
    });

    // Hidden in the cylinder's foot, from the bottom: the thin pump's stage, which the thin handle raises 1 cm a
    // click against the cylinder; on it, the fat pump's stage, which the fat handle raises 4 cm a click; and on
    // that, through a ball on its axis, the ram. The ram rides the thin stage on a check valve (a ratchet): it
    // can rise on it but not fall back, so whatever the fat pump has pushed in stays in. Drawn back, the thin
    // stage takes the ram down with it; the fat stage leaves it where it is.
    const thinStage = r.body({ name: 'thin stage', at: [0, THIN_Y, JZ], mass: 40, color: STEEL, parts: [part.box([0.2, 0.02, 0.2])] });
    const thin = r.slide(cylinder, thinStage, {
      at: [0, THIN_Y, JZ], axis: [0, 1, 0], stops: stops(THIN_TRAVEL / 4, CLICK / 4),
      stiffness: 3000000, damping: 600000, maxForce: 4 * HAND, handle: false,
    });
    const fatStage = r.body({ name: 'fat stage', at: [0, FAT_Y, JZ], mass: 6, color: STEEL, parts: [part.box([0.14, 0.02, 0.14]), part.ball(0.02, { at: [0, 0.01, 0] })] });
    const fat = r.slide(thinStage, fatStage, {
      at: [0, FAT_Y, JZ], axis: [0, 1, 0], stops: stops(FAT_TRAVEL, CLICK),
      stiffness: 200000, damping: 40000, maxForce: HAND, handle: false,
    });
    const pistonLen = DECK_BOTTOM - v.gap - HEAD_T - PISTON_BOTTOM;
    const ramY = PISTON_BOTTOM;
    const ram = r.body({
      name: 'ram', at: [0, ramY, JZ], mass: 15, color: STEEL,
      parts: [
        part.cylinder(BORE, pistonLen, { at: [0, pistonLen / 2, 0] }),
        part.cylinder(0.14, HEAD_T, { at: [0, pistonLen + HEAD_T / 2, 0] }),
      ],
    });
    r.slide(thinStage, ram, {
      at: [0, ramY, JZ], axis: [0, 1, 0], limits: [-0.003, 0.56], friction: 50,
      stiffness: 3000000, damping: 60000, maxForce: 8000, ratchet: { dir: 1 },
    });
    // A second guide, straight to the cylinder, keeps the loaded ram square. (A passive slide with no friction at
    // all locks solid, so it gets a little.) The thin stage is heavy and moves slowly, so the solver keeps the
    // stack stiff and the ram never floats up off it on its check valve when it is drawn back.
    r.slide(cylinder, ram, { at: [0, ramY, JZ], axis: [0, 1, 0], limits: [-0.01, 0.7], friction: 1 });

    // --- The pumps. Each plunger follows its stage by its ratio; the T-handle on top works the stage.
    const pump = (o: { name: string; x: number; radius: number; height: number; rod: number; reach: number; travel: number }) => {
      const body = r.body({
        name: `${o.name} cylinder`, at: [o.x, 0, PZ], fixed: true, color: BRASS,
        parts: [
          part.box([o.radius * 2 + 0.12, 0.04, o.radius * 2 + 0.12], { at: [0, 0.02, 0], color: STEEL }),
          part.cylinder(o.radius, o.height - 0.04, { at: [0, 0.04 + (o.height - 0.04) / 2, 0] }),
          part.cylinder(o.radius + 0.02, 0.035, { at: [0, o.height - 0.0175, 0] }),
          part.cylinder(o.radius + 0.015, 0.03, { at: [0, 0.055, 0] }),
        ],
      });
      // The rod stands `reach` above the cap; a piston hides inside the cylinder just under the cap.
      const y = o.height - 0.05;
      const plunger = r.body({
        name: `${o.name} plunger`, at: [o.x, y, PZ], mass: 1, color: STEEL,
        parts: [
          part.cylinder(o.radius - 0.012, 0.03),
          part.cylinder(o.rod, o.reach + 0.05, { at: [0, (o.reach + 0.05) / 2, 0] }),
          part.cylinder(o.rod + 0.012, 0.03, { at: [0, o.reach + 0.05 - 0.015, 0] }),
        ],
      });
      const joint = r.slide(body, plunger, {
        at: [o.x, y, PZ], axis: [0, -1, 0], limits: [0, o.travel], stiffness: 30000, damping: 1500, maxForce: 400,
      });
      return { plunger, joint, top: o.reach + 0.05, drawnBack: [o.x, y, PZ] as Vec3 };
    };
    const FAT_R = 0.13, THIN_R = 0.045;
    const fatPump = pump({ name: 'fat', x: fatX, radius: FAT_R, height: 0.66, rod: 0.035, reach: 0.54, travel: FAT_TRAVEL });
    const thinPump = pump({ name: 'thin', x: thinX, radius: THIN_R, height: 0.74, rod: 0.014, reach: 0.66, travel: THIN_TRAVEL });
    r.couple(fat, fatPump.joint, 1);
    r.couple(thin, thinPump.joint, 4);
    r.handle(fatPump.plunger, fat, { name: pumpName(v.fat), sign: 1, at: [0, fatPump.top, 0], normal: [0, 1, 0], look: 'slide' });
    r.handle(thinPump.plunger, thin, { name: pumpName(-v.fat as Side), sign: 1, at: [0, thinPump.top, 0], normal: [0, 1, 0], look: 'slide' });

    // --- The pipes: each pump's foot to the manifold block, and the manifold to the foot of the ram. The fat line,
    // on whichever side the fat pump stands, carries the check valve.
    const pipe = (a: Vec3, b: Vec3) => {
      const len = trig.hypot(b[0] - a[0], b[2] - a[2]);
      const mid: Vec3 = [(a[0] + b[0]) / 2, PIPE_Y, (a[2] + b[2]) / 2];
      const along = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]);
      return part.cylinder(0.026, len, { at: mid, rot: along ? [0, 0, 90] : [90, 0, 0], color: BRASS });
    };
    const fatSide = v.fat, thinSide = -v.fat;
    r.body({
      name: 'pipes', at: [0, 0, 0], fixed: true, color: BRASS,
      parts: [
        pipe([fatX - fatSide * FAT_R, 0, PZ], [fatSide * 0.11, 0, PZ]),
        pipe([thinSide * 0.11, 0, PZ], [thinX - thinSide * THIN_R, 0, PZ]),
        pipe([0, 0, PZ - 0.08], [0, 0, JZ + 0.17]),
        part.box([0.22, 0.15, 0.16], { at: [0, 0.075, PZ], color: STEEL }),
        part.box([0.26, 0.02, 0.2], { at: [0, 0.16, PZ], color: STEEL }),
        part.cylinder(0.04, 0.04, { at: [fatX - fatSide * (FAT_R + 0.02), PIPE_Y, PZ], rot: [0, 0, 90] }),
        // The fat line's check valve.
        part.cylinder(0.045, 0.1, { at: [fatSide * 0.42, PIPE_Y, PZ], rot: [0, 0, 90], color: STEEL }),
        part.box([0.05, 0.05, 0.05], { at: [fatSide * 0.42, PIPE_Y + 0.055, PZ], color: STEEL }),
        part.cylinder(0.04, 0.04, { at: [thinX - thinSide * (THIN_R + 0.02), PIPE_Y, PZ], rot: [0, 0, 90] }),
        part.cylinder(0.04, 0.04, { at: [0, PIPE_Y, JZ + 0.19], rot: [90, 0, 0] }),
      ],
    });

    // --- The guides, the brackets, the pawls' racks and the platform.
    const postH = 1.95;
    const TOOTH = 0.02;
    const teeth = Math.round((RAISE + 0.04) / TOOTH);
    r.body({
      name: 'guides', at: [0, 0, JZ], fixed: true,
      parts: [
        part.box([0.08, postH, 0.08], { at: [-POST_X, postH / 2, 0] }),
        part.box([0.08, postH, 0.08], { at: [POST_X, postH / 2, 0] }),
        part.box([2 * POST_X + 0.16, 0.08, 0.1], { at: [0, postH + 0.04, 0] }),
        part.box([0.2, 0.03, 0.2], { at: [-POST_X, 0.015, 0] }),
        part.box([0.2, 0.03, 0.2], { at: [POST_X, 0.015, 0] }),
        // The brackets the platform rests on.
        part.box([0.1, 0.06, 0.14], { at: [-POST_X + 0.09, DECK_BOTTOM - 0.03, 0], color: 2 }),
        part.box([0.1, 0.06, 0.14], { at: [POST_X - 0.09, DECK_BOTTOM - 0.03, 0], color: 2 }),
        // A toothed rack up the front of each post, for the platform's pawls.
        ...[-1, 1].flatMap((side) => [
          part.box([0.05, RAISE + 0.12, 0.012], { at: [side * POST_X, DECK_BOTTOM + (RAISE + 0.12) / 2 - 0.02, 0.046], color: STEEL, visualOnly: true }),
          ...Array.from({ length: teeth }, (_, tooth) => part.wedge([0.012, TOOTH * 0.8, 0.05], {
            at: [side * POST_X, DECK_BOTTOM + 0.02 + tooth * TOOTH, 0.058], rot: [0, 90, 0], color: STEEL, visualOnly: true,
          })),
        ]),
      ],
    });
    const deckY = DECK_BOTTOM + DECK_T / 2;
    const deck = r.body({
      name: 'platform', at: [0, deckY, JZ], mass: 30, color: '#b98756', friction: 0.8,
      parts: [
        part.box([2 * (POST_X - 0.08), DECK_T, 0.46]),
        // Sleeves round the guides, drawn only: the slide keeps it square. They stop at the deck's underside, so they sit
        // on the brackets rather than in them.
        ...[-1, 1].map((s) => part.box([0.14, 0.05 + DECK_T / 2, 0.14], { at: [s * POST_X, (0.05 - DECK_T / 2) / 2, 0], visualOnly: true })),
        ...[-1, 1].map((s) => part.box([0.06, 0.05, 0.08], { at: [s * (POST_X - 0.07), 0, 0], visualOnly: true })),
        // A pawl on the front of each sleeve, its tip in the rack.
        ...[-1, 1].map((side) => part.box([0.03, 0.08, 0.016], { at: [side * POST_X, 0.07, 0.078], rot: [-12, 0, 0], color: IRON, visualOnly: true })),
      ],
    });
    // The pawls: the platform rises freely and holds at the highest point it has reached.
    r.slide(r.room, deck, {
      at: [0, deckY, JZ], axis: [0, 1, 0], limits: [-0.005, RAISE], friction: 2,
      ratchet: { dir: 1 }, stiffness: 3000000, damping: 60000, maxForce: 6000,
    });

    // --- The anvil: 60 kg of iron, origin at the middle of its foot.
    const anvilAt: Vec3 = [0, DECK_TOP + 0.002, JZ];
    const anvil = r.body({
      name: 'anvil', at: anvilAt, mass: 60, color: IRON, friction: 0.8,
      parts: [
        part.box([0.46, 0.08, 0.28], { at: [0, 0.04, 0] }),
        part.box([0.26, 0.1, 0.17], { at: [0, 0.13, 0] }),
        part.box([0.5, 0.12, 0.21], { at: [-0.04, 0.24, 0] }),
        // The horn, its points about its own middle so its ghost grows evenly round it.
        part.hull([[-0.125, -0.06, -0.08], [-0.125, -0.06, 0.08], [-0.125, 0.06, -0.1], [-0.125, 0.06, 0.1], [0.125, 0.045, 0], [0.125, 0.06, 0]], { at: [0.335, 0.24, 0] }),
      ],
    });

    // Welded, so the anvil cannot creep on the platform as the jack works.
    r.weld(deck, anvil);

    // The ram is right down once the thin pump has given back all it put in, the lowest the ram can go (what the fat
    // pump put in stays, behind its check valve), and its head stands clear under the platform, which the pawls hold.
    const headAbove = pistonLen + HEAD_T;
    const ramDown: Check = (sim) => sim.jointPosition(thin.id) <= THIN_BACK
      && sim.position(deck.id)[1] - DECK_T / 2 - (sim.position(ram.id)[1] + headAbove) >= CLEAR;
    // A ghost of the thin plunger drawn right back, where it starts, shows the ram let down. It holds 12 mm, a third
    // of one of the plunger's 4 cm clicks: the thin stage back within its 2 mm puts the plunger in it, and one click
    // in takes it out.
    r.goal(
      r.outline(anvil, { at: [anvilAt[0], anvilAt[1] + v.lift, anvilAt[2]], vertical: 0.01 }),
      ramDown,
      r.outline(thinPump.plunger, { at: thinPump.drawnBack, vertical: 0.012 }),
    );
  },
});
