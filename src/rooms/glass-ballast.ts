//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and shutter: weigh a tray down to open a shutter, with ballast that lets the light through.
//
// A lamp on the left wall shines along the room at a target in a hood on the right wall. On the way the beam
// passes under a tray and then meets a shutter. The tray hangs from the short end of a lever overhead and the
// shutter from its long end, and each rides a vertical guide. The shutter is the heavier side, so the tray
// stands at the top of its guide with its deck above the beam, and the shutter at the bottom of its frame with
// its window (a notch cut in from its front edge) below the beam, which ends on the shutter's face. The tray
// has six seats in a row along the beam. One glass block on it is not enough to tip the lever; two or more
// sink the tray to the bottom of its guide, and then every block on it stands in the beam, while the shutter
// rises to put its window on the beam. The tray hangs from a pin through the middle of its ridge, on a carriage
// that rides the guide, so it tips toward whichever end is loaded more, until its ridge meets a stop 8 degrees
// off level, and hangs level only when its load balances. A second target hangs in a hood on the back wall,
// square behind one of the seats: which one is what the variants change.
//
// Four glass blocks of one size and weight stand on a shelf: one with a core of pale wood, one plain, one with a
// mirror plate across its diagonal and one with a glass splitter plate. Ballast heavy enough to open the
// shutter always stands in the beam, so it has to let light through. The wooden block opens the shutter but
// blocks the beam. The mirror block in the seat in front of the back target lights it, but turns all of the
// beam, so none reaches the shutter. The splitter alone is too light to sink the tray. The plain glass adds
// weight without a shadow: with the splitter in the seat in front of the back target and the plain glass in
// the seat as far the other side of the tray's middle, the tray sinks level, half of the beam turns to the back
// target and half goes on through the window to the right one. The plain glass in any other seat leaves the
// tray tipped to a stop, and the half beam passes 24 cm or more from the target's centre, above or below it,
// or the beam meets the deck's raised end before it reaches the splitter; the pair balanced a seat or more
// along turns the half beam onto the back wall 23 cm or more beside the target's centre (it is 11 cm in
// radius), outside its hood.
// The wooden block is named the iron block, which recordings and solutions know it by. Its core is pale wood, which
// reads as opaque without looking heavier than the glass, as iron would. The core alone stops the beam, so only the
// core is drawn as wood: in the end seat of a tray tipped down to a stop, the block stands 8 cm low, and the beam
// passes through the clear glass above its core.
//
// Variants: which seat the back target hangs square behind, and so which seat the splitter goes in and, across
// the tray's middle from it, which the plain glass does. The lamp, the tray, its carriage and its seats, the
// lever, the shutter, the right target and the four blocks are the same in all three; only the back target and
// its hood move along the back wall. The seats are counted from the left, 24 cm apart:
//   v0  behind the third seat, just left of the middle: the splitter in the third, the plain glass in the fourth.
//   v1  behind the first, at the left end: the splitter in the first, the plain glass in the sixth.
//   v2  behind the fifth: the splitter in the fifth, the plain glass in the second.
// The crux is the same in each: the ballast that opens the shutter stands in the beam, so it has to be the
// splitter and the plain glass, and they have to balance. Of the 1,045 ways to put none to four of the blocks
// in the seats, each variant opens to one, its own answer: no other load lights both targets, since a third
// block is the wood or the mirror, and stands in the beam. No variant's answer opens another or lies on the way
// to one, and none sits by another: the answers' splitter seats are two apart (48 cm), and so are their plain
// glass seats, so to go from one answer to another both blocks move. The seats hold what is set in them, so a
// seated block cannot
// be pushed along the deck; a block gets to a seat only by being carried there and set down. Taking the wood or
// the mirror from beside the splitter lights both targets for a third of a second at most, while the tray tips
// and rises and the shutter falls, against the goal's one.
// A player tells the variants apart by looking: from in front of the tray the hood is seen square behind one
// seat, through the tray's open front, and the tray is seen to tip as each block goes in. (From where a player
// starts the back wall shifts against the tray, so the hood is read from in front.) Or by trying, cheaply and
// undoably: with the splitter and the plain glass balanced on the tray, the half beam turned to the back wall
// lands in the hood or beside it, and which side says which way the pair has to move.
//
// The lever hangs overhead and the tray and shutter hang from it on ropes, so there is no lever arm, foot or
// crossbar within reach to load a block onto. The tray has a roof just over the seated blocks, so nothing can be
// stacked on them, and the roof and the lever's top are pitched too steeply to set a block on; blocks go into the
// seats through the tray's open front. The carriage is drawn only, but for a rod down inside each guide post that
// carries its weight, so nothing can be set on it either. Every kilogram on the tray therefore stands in its
// seats. The roof is pitched at 70 degrees, where no put stands a block on it: at 60 a put could stand a block balanced
// on its ridge wherever no free seat is near, and with the splitter and a blocker in the seats holding the tray down, a
// block set on the ridge and the blocker taken out at once would leave the block holding the tray down for over a
// second, with the beam past the splitter clear, and the door would open. Its guide posts stand clear beyond the ends
// of the roof. The seats are 0.24 m apart rather than 0.2, so the blocks never touch.
// The shutter's window is a notch open to the room and the right target is turned half towards the room, so both
// can be read from the start. Six seats and a tray that has to balance keep the answers apart.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const W = 5.0, H = 3.0, D = 5.6;
const Y = 1.0; // beam height
const ZB = -1.0; // the beam's line along the room
const C = 0.2; // glass block size
const M_BLOCK = 3;
const SEATS = [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]; // along the tray from its middle, left to right
/** The seat as far the other side of the tray's middle: a block there balances one in `seat`. */
const across = (seat: number) => SEATS.length - 1 - seat;
const TRAVEL = 0.25; // how far the tray sinks
const A = 0.5, B = 0.75; // the lever's arms: tray side, shutter side
const LIFT = (TRAVEL * B) / A; // how far the shutter rises
const PHI = trig.asin(TRAVEL / 2 / A); // the lever swings this far either side of level
const XP = -0.45, YP = 2.3; // the lever's pivot
// The tray and shutter hang under where their ropes' ends sit on average over the lever's swing.
const XT = XP - (A * (1 + trig.cos(PHI))) / 2;
const XS = XP + (B * (1 + trig.cos(PHI))) / 2;
const DECK_UP = Y - C / 2 + TRAVEL; // the tray's deck top, up; sunk, the blocks are centred on the beam
const EAVE = C + 0.02; // the roof's underside above the deck
// The roof is pitched steeper than anything a block can be set down on, so it takes no ballast: a put stands a
// block only with something under it 3 cm out either side of its middle, and 3 cm off a 70-degree ridge is 8.2 cm
// down (off a 60-degree one only 5.2, so a block could be set balanced on the ridge).
const ROOF_RUN = 0.14, ROOF_PITCH = 70;
const RIDGE = EAVE + ROOF_RUN * trig.tan((ROOF_PITCH * Math.PI) / 180);
const TRAY_L = 1.48, TRAY_W = 0.25;
// The tray hangs from a pin through its ridge, 5 cm under the top, on a carriage that rides the guide posts. It tips
// either way until its ridge meets a stop on the carriage, TILT off level.
const PIN = RIDGE - 0.05, TILT = (8 * Math.PI) / 180;
// The carriage's crossbar stands this far over the pin, clear of the ridge's ends tipped to a stop.
const CROSS = 0.2;
// The shutter: a thick board across the beam with a window that stands LIFT below the beam when the tray is up.
const SH_T = 0.14, SH_W = 0.46, WIN = 0.13, SH_BELOW = 0.125, SH_ABOVE = 0.625;
const M_TRAY = 2.5, M_CARRIAGE = 0.5, M_LEVER = 2;
// The lever is a bar centred (B - A) / 2 out on the long side, and a hub on the pivot. The bar's top slopes
// back from its front edge, too steeply to set a block on.
const BAR: Vec3 = [0.05, 0.08, A + B + 0.1], HUB_R = 0.05, HUB_H = 0.08;
const BAR_V = (BAR[0] * BAR[1] * BAR[2]) / 2, HUB_V = Math.PI * HUB_R * HUB_R * HUB_H;
const LEVER_COM = (BAR_V * (B - A) / 2) / (BAR_V + HUB_V);
// The shutter outweighs the empty tray so that the lever tips at 4.5 kg on the tray: one block (3 kg) leaves the
// tray up, held there by 1.5 kg to spare, and two (6 kg) sink it with 1.5 kg to spare.
const TIP = 4.5;
const M_SHUTTER = ((M_TRAY + M_CARRIAGE + TIP) * A - M_LEVER * LEVER_COM) / B;
const IRON = '#454a55', LEAD = '#4d4868', WOOD = '#dcc49a', GRAIN = '#b08a5c';

// The variants: which seat the back target hangs square behind (an index into SEATS, left to right), and so where
// the splitter goes; the plain glass goes in the seat across the tray's middle from it, to hold the tray level.
type Variant = { target: number };
const VARIANTS: readonly Variant[] = [
  { target: 2 }, // behind the third seat, just left of the middle: the plain glass in the fourth
  { target: 0 }, // behind the first seat, at the left end: the plain glass in the sixth
  { target: 4 }, // behind the fifth seat: the plain glass in the second
];
/** A put onto the tray over seat `seat`. */
const ontoSeat = ({ piece, seat }: { piece: string; seat: number }): SolutionStep =>
  ({ put: piece, on: 'tray', offset: [SEATS[seat], 0] });

/** A world point on the lever, built tilted with its tray end up, from a point along it. */
const onLever = (x: number, y: number): Vec3 => {
  const c = trig.cos(-PHI), s = trig.sin(-PHI);
  return [XP + x * c - y * s, YP + x * s + y * c, ZB];
};

/**
 * The twelve lead cames along a glass block's edges: drawn only, so beams and hands pass them by. They lie just
 * inside the glass, so a block stands on its glass with none of them sunk in what it stands on.
 */
function cames(): PartDef[] {
  const t = 0.014, inset = 0.002, h = C / 2 - t / 2 - inset, run = C - 2 * inset, out: PartDef[] = [];
  for (const a of [-h, h]) for (const b of [-h, h]) {
    out.push(part.box([run, t, t], { at: [0, a, b], color: LEAD, visualOnly: true }));
    out.push(part.box([t, run, t], { at: [a, 0, b], color: LEAD, visualOnly: true }));
    out.push(part.box([t, t, run], { at: [a, b, 0], color: LEAD, visualOnly: true }));
  }
  return out;
}

/**
 * The core of the block that stops the beam: a 10 cm cube of pale wood in the middle of the glass, solid, so the beam
 * ends on it. Its grain is drawn along four faces and its end grain darker on the other two, so it reads as wood.
 */
function woodCore(): PartDef[] {
  const coreSize = 0.1, faceOut = coreSize / 2 + 0.0006;
  const out: PartDef[] = [part.box([coreSize, coreSize, coreSize], { color: WOOD })];
  const mark = ({ size, at }: { size: Vec3; at: Vec3 }) =>
    out.push(part.box(size, { at, color: GRAIN, visualOnly: true, unlined: true }));
  for (const across of [-0.026, 0.008, 0.03]) for (const side of [-1, 1]) {
    mark({ size: [coreSize * 0.9, 0.001, 0.003], at: [0, side * faceOut, across] });
    mark({ size: [coreSize * 0.9, 0.003, 0.001], at: [0, across, side * faceOut] });
  }
  for (const side of [-1, 1]) mark({ size: [0.001, coreSize - 0.016, coreSize - 0.016], at: [side * faceOut, 0, 0] });
  return out;
}

// A block with a plate across its diagonal: two clear halves either side of the plate, a millimetre clear of
// it, so a beam that passes the plate or turns off it is never inside the plate and a pane at once. The plate
// runs from the block's back-right edge to its front-left, so a beam along the room turns to the back wall.
const PLATE_T = 0.006;
const HALF = C - Math.SQRT2 * (PLATE_T / 2 + 0.001);
const halves = (): PartDef[] => [
  part.wedge([HALF, HALF, C], { at: [-C / 2 + HALF / 2, 0, -C / 2 + HALF / 2], rot: [90, 0, 0], clear: true }),
  part.wedge([HALF, HALF, C], { at: [C / 2 - HALF / 2, 0, C / 2 - HALF / 2], rot: [90, 0, 180], clear: true }),
];
const plate = (o: { mirror?: boolean; splitter?: boolean; color?: string }): PartDef =>
  part.box([C * Math.SQRT2 - 0.016, C - 0.012, PLATE_T], { rot: [0, 45, 0], ...o });

export default defineRoom<Variant>({
  id: 'glass-ballast',
  number: 89,
  title: 'Tray and shutter',
  group: 'Light and mirrors',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Light both targets at once: the one on the right wall and the one on the back wall.',
  notes: 'The tray and the shutter hang from the two ends of the lever overhead, the tray from a pin at the middle of its ridge. The four glass blocks weigh the same. A mirror turns all of a beam; a glass splitter lets half of it through and turns the other half.',
  palette: 'twilight',
  size: [W, H, D],
  spawn: { at: [1.3, 2.4], look: [0.4, 1.12, ZB] },
  variants: VARIANTS,
  solution: ({ target }) => [
    { take: 'splitter block' },
    ontoSeat({ piece: 'splitter block', seat: target }),
    { take: 'plain block' },
    ontoSeat({ piece: 'plain block', seat: across(target) }),
  ],
  build(r, { target }) {
    r.emitter({ name: 'lamp', at: [-W / 2 + 0.25, Y, ZB], dir: [1, 0, 0] });

    // The back target sits in a hood, a roof and two cheeks standing out from the wall, so a beam turned to the
    // back wall from the next seat lands beside it, and one turned from a tipped tray passes over or under it. The right target is turned half towards the room, where it can
    // be seen, under a roof of its own: the beam along the room still meets its face.
    const t = 0.025, half = 0.18, depth = 0.3;
    const backTargetX = XT + SEATS[target]; // square behind its seat
    const back = r.receiver({ name: 'back target', at: [backTargetX, Y, -D / 2 + 0.06], facing: [0, 0, 1] });
    r.body({
      name: 'back hood', at: [backTargetX, Y, -D / 2], fixed: true,
      parts: [
        part.box([2 * half + 2 * t, t, depth], { at: [0, half + t / 2, depth / 2] }),
        ...[-1, 1].map((s) => part.box([t, 2 * half + t, depth], { at: [s * (half + t / 2), 0, depth / 2] })),
        part.box([2 * half, 2 * half, 0.01], { at: [0, 0, 0.005], color: '#8d86a8' }),
      ],
    });
    const RX = W / 2 - 0.16;
    const right = r.receiver({ name: 'right target', at: [RX, Y, ZB], facing: [-1, 0, 1] });
    r.body({
      name: 'right hood', at: [W / 2, Y, ZB], fixed: true,
      parts: [
        part.box([depth, t, 2 * half + 0.1], { at: [-depth / 2, half + t / 2, 0.02] }),
        part.box([depth, 2 * half + t, t], { at: [-depth / 2, 0, -half - t / 2] }),
        part.box([0.01, 2 * half, 2 * half + 0.1], { at: [-0.005, 0, 0.02], color: '#8d86a8' }),
      ],
    });

    // The lever, hung from a bracket on the ceiling and built tilted with its tray end up.
    const bracket = r.body({
      name: 'lever bracket', at: [XP, YP, ZB], fixed: true,
      parts: [
        part.box([0.34, 0.03, 0.22], { at: [0, H - YP - 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([0.13, H - YP + 0.07, 0.014], { at: [0, (H - YP - 0.07) / 2, s * 0.05] })),
        part.cylinder(0.018, 0.13, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const lever = r.body({
      name: 'lever', at: [XP, YP, ZB], rot: [0, 0, (-PHI * 180) / Math.PI], mass: M_LEVER, color: 4,
      parts: [
        part.wedge(BAR, { at: [(B - A) / 2, 0.012, 0], rot: [0, 90, 0] }),
        part.cylinder(HUB_R, HUB_H, { rot: [90, 0, 0] }),
        ...[-A, B].map((x) => part.box([0.03, 0.05, 0.07], { at: [x, -0.045, 0], color: IRON, visualOnly: true })),
      ],
    });
    r.hinge(bracket, lever, { at: [XP, YP, ZB], axis: [0, 0, 1], limits: [-0.06, 2 * PHI + 0.08], friction: 1 });

    // The tray: a deck with a lip all round, six seats, four posts and a gabled roof. It hangs from a pin through its
    // ridge on a carriage that rides two posts standing beyond the ends of its roof, a little behind the beam, and
    // the rope is tied to the carriage. Hung from its middle, the tray tips toward whichever end is loaded more,
    // until its ridge meets one of the two stops that hang from the carriage's crossbar; it hangs level only when
    // its load balances. Nothing else stands within reach of its roof, so a block sliding off falls clear to the
    // floor, and the posts are closer to the tray's ends than a block is wide, so none can be wedged between.
    const GUIDE_X = TRAY_L / 2 + 0.17, GUIDE_Z = -0.1;
    const pinAt: Vec3 = [XT, DECK_UP + PIN, ZB];
    const guide = r.body({
      name: 'tray guide', at: [XT, 0, ZB], fixed: true,
      parts: [-1, 1].flatMap((s) => [
        part.box([0.035, 2.0, 0.035], { at: [s * GUIDE_X, 1.0, GUIDE_Z] }),
        part.box([0.14, 0.03, 0.14], { at: [s * GUIDE_X, 0.015, GUIDE_Z] }),
      ]),
    });
    // The carriage: a crossbar between two collars on the posts, a strap down each side of the ridge to the pin, and
    // a stop over each end of the ridge, where the ridge meets it tipped TILT. All of it is drawn only, so nothing
    // can be set on it; what carries its weight is a rod down inside each post, where nothing else reaches.
    const stopX = TRAY_L / 2 - 0.05;
    const stopGap = CROSS - (stopX * trig.sin(TILT) + (RIDGE - PIN) * trig.cos(TILT));
    const ROD = 0.36;
    const carriage = r.body({
      name: 'tray carriage', at: pinAt, mass: M_CARRIAGE, color: IRON,
      parts: [
        part.box([2 * GUIDE_X - 0.07, 0.04, 0.04], { at: [0, CROSS + 0.02, 0], visualOnly: true }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.02, ROD, 0.02], { at: [s * GUIDE_X, CROSS + 0.04 - ROD / 2, GUIDE_Z] }),
          part.box([0.04, 0.04, -GUIDE_Z], { at: [s * (GUIDE_X - 0.055), CROSS + 0.02, GUIDE_Z / 2], visualOnly: true }),
          part.box([0.07, 0.08, 0.07], { at: [s * GUIDE_X, CROSS + 0.02, GUIDE_Z], visualOnly: true }),
          part.box([0.03, CROSS + 0.02, 0.008], { at: [0, CROSS / 2 + 0.01, s * 0.03], visualOnly: true }),
          part.box([0.04, stopGap, 0.05], { at: [s * stopX, CROSS - stopGap / 2, 0], visualOnly: true }),
        ]),
        part.cylinder(0.012, 0.09, { rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.slide(guide, carriage, { at: pinAt, axis: [0, 1, 0], limits: [-TRAVEL, 0], friction: 20 });
    const roofHalf = (side: 1 | -1) => part.wedge([ROOF_RUN, RIDGE - EAVE, TRAY_L + 0.04], {
      at: [0, (EAVE + RIDGE) / 2, side * ROOF_RUN / 2], rot: [0, side * -90, 0], color: 5,
    });
    const tray = r.body({
      name: 'tray', at: [XT, DECK_UP, ZB], mass: M_TRAY, color: 2, friction: 0.5,
      parts: [
        part.box([TRAY_L, 0.03, TRAY_W], { at: [0, -0.015, 0] }),
        ...[-1, 1].map((s) => part.box([TRAY_L, 0.02, 0.012], { at: [0, 0.01, s * (TRAY_W / 2 - 0.006)] })),
        ...[-1, 1].map((s) => part.box([0.012, 0.015, TRAY_W - 0.024], { at: [s * (TRAY_L / 2 - 0.006), 0.0075, 0] })),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.024, EAVE, 0.024], { at: [sx * (TRAY_L / 2 - 0.012), EAVE / 2, sz * (TRAY_W / 2 - 0.012)] }))),
        roofHalf(1),
        roofHalf(-1),
        // The seats, marked on the deck.
        ...SEATS.map((x) => part.box([C + 0.012, 0.002, C + 0.012], { at: [x, 0.001, 0], color: '#6b6490', visualOnly: true })),
      ],
    });
    r.hinge(carriage, tray, { at: pinAt, axis: [0, 0, 1], limits: [-TILT, TILT], friction: 15 });
    // A block set in a seat is held there, so a seated block cannot be pushed along the deck to another seat.
    SEATS.forEach((x, i) => r.seat({
      name: `seat ${i + 1}`, body: tray, at: [XT + x, DECK_UP + C / 2 + 0.002, ZB], radius: 0.23, attach: 'weld',
    }));
    r.rope(lever, carriage, { anchorA: onLever(-A, -0.07), anchorB: [XT, DECK_UP + PIN + CROSS + 0.04, ZB] });

    // The shutter, built down with its window below the beam. The window is a notch cut in from the shutter's front
    // edge to just past the beam, so it can be seen from the room, beam and all. The frame's two posts stand either
    // side of the shutter's back half, behind the beam, leaving its front edge in plain view.
    const sy = Y - LIFT;
    const POST_X = SH_T / 2 + 0.03, POST_Z = -SH_W / 4 - 0.02;
    const frame = r.body({
      name: 'shutter frame', at: [XS, 0, ZB], fixed: true,
      parts: [-1, 1].flatMap((s) => [
        part.box([0.04, 1.75, 0.06], { at: [s * POST_X, 0.875, POST_Z] }),
        part.box([0.1, 0.03, 0.2], { at: [s * POST_X, 0.015, POST_Z] }),
      ]),
    });
    const NOTCH_BACK = 0.07; // how far the notch reaches past the beam
    const STRAP = 0.02, STRAP_PROUD = 0.002; // the straps lining the notch, and how far they stand into it
    const web = SH_W / 2 - NOTCH_BACK;
    const shutter = r.body({
      name: 'shutter', at: [XS, sy, ZB], mass: M_SHUTTER, color: 3,
      parts: [
        part.box([SH_T, SH_BELOW - WIN / 2, SH_W], { at: [0, -(SH_BELOW + WIN / 2) / 2, 0] }),
        part.box([SH_T, SH_ABOVE - WIN / 2, SH_W], { at: [0, (SH_ABOVE + WIN / 2) / 2, 0] }),
        part.box([SH_T, WIN, web], { at: [0, 0, -NOTCH_BACK - web / 2] }),
        // Iron straps along the notch's lips, a little proud of them, and the rope's eye on top.
        ...[-1, 1].map((s) => part.box([SH_T + 0.012, STRAP + STRAP_PROUD, SH_W / 2 + NOTCH_BACK + 0.012], { at: [0, s * (WIN / 2 + (STRAP - STRAP_PROUD) / 2), (SH_W / 2 - NOTCH_BACK) / 2], color: IRON, visualOnly: true })),
        part.box([SH_T + 0.012, WIN + 2 * STRAP, STRAP + STRAP_PROUD], { at: [0, 0, -NOTCH_BACK - (STRAP - STRAP_PROUD) / 2], color: IRON, visualOnly: true }),
        part.box([0.03, 0.05, 0.012], { at: [0, SH_ABOVE + 0.02, 0], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(frame, shutter, { at: [XS, sy, ZB], axis: [0, 1, 0], limits: [-0.02, LIFT + 0.02], friction: 16 });
    r.rope(lever, shutter, { anchorA: onLever(B, -0.07), anchorB: [XS, sy + SH_ABOVE + 0.04, ZB] });

    // The four blocks on their shelf.
    const SHELF: Vec3 = [0.55, 0.6, 0.75];
    r.body({
      name: 'shelf', at: [SHELF[0], 0, SHELF[2]], fixed: true,
      parts: [
        part.box([1.3, 0.05, 0.4], { at: [0, SHELF[1] - 0.025, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, SHELF[1] - 0.05, 0.05], { at: [sx * 0.6, (SHELF[1] - 0.05) / 2, sz * 0.16] }))),
      ],
    });
    const block = (name: string, i: number, inside: PartDef[], glass: PartDef[]) => r.body({
      name, at: [SHELF[0] - 0.48 + i * 0.32, SHELF[1] + C / 2 + 0.002, SHELF[2]], mass: M_BLOCK, carry: true, friction: 0.5,
      parts: [...glass, ...inside, ...cames()],
    });
    const pane = () => [part.box([C, C, C], { clear: true })];
    block('mirror block', 0, [plate({ mirror: true, color: '#eef3f7' })], halves());
    block('plain block', 1, [], pane());
    // Still named the iron block, as recordings and solutions know it, though its core is wood.
    block('iron block', 2, woodCore(), pane());
    block('splitter block', 3, [plate({ splitter: true })], halves());

    r.goal(right.lit, back.lit);
  },
});
