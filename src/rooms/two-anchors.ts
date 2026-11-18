//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Forecastle windlass: house both anchors with a windlass whose two wildcats turn on one crank.
//
// A forecastle deck runs along the back wall with a windlass on it. A handwheel crank turns one shaft, and each end
// of the shaft carries four dogs. Beside each end a wildcat turns loose on a carriage that slides along its axle,
// in until the wildcat's four dogs sit between the shaft's, or out until they clear them. Each clutch lever moves a
// collar along the same rail: a rod from the collar pulls the carriage out, and a coil spring on the rod, between
// collar and carriage, is all that presses it back in. In gear, the shaft drives the wildcat through the dogs, a
// quarter turn and 12 cm of chain a click; out of gear, the wildcat turns freely. Inboard of each clutch the shaft
// carries a locking ring, slotted at every click, and the collar and the carriage each reach a finger to it, the
// collar's round behind the wildcat and the carriage's over it. A finger passes through its ring as its part goes
// in or out, and while it is in the ring it stands in a slot and holds the shaft: the crank turns only with each
// clutch right in or right out. And a lever moves only with the crank at rest on a click: its collar's finger waits
// at the ring for a slot to stand still in front of it, and gives up after half a second. Each wildcat's chain runs
// straight down through a hawse pipe to a 25 kg anchor below, behind a low glass rail: one lies on the sea floor
// 1.2 m (ten clicks) down, the other higher, on a rock ledge under its hawse. Each chain is just long enough to
// reach its anchor where it lies, its bitter end made fast in the wildcat: with the anchor on the bottom the chain
// is all out, and the wildcat turns no further that way. An anchor drawn up into its hawse fetches up against the
// pipe's flange and, through its chain, its wildcat and the dogs, stalls the crank. An anchor hanging from a
// wildcat thrown out of gear runs back down to the bottom, and throwing the clutch back in on the way does not stop
// it: the spring only presses the dogs together, they clatter over each other while the spring takes up the
// carriage's kick, and they drop into gear once the anchor has landed.
//
// So with both clutches in, the anchor on the ledge houses first and stalls the crank with the other still short,
// and throwing its clutch out to go on drops it back onto its ledge. Housing the deep anchor alone first strands it
// the same way. A wildcat out of gear holds nothing, so an anchor can only be left behind while it rests on the
// bottom: throw the ledge anchor's clutch out, raise the deep anchor as many clicks as the ledge stands above the
// sea floor, until both hang equally far below their hawses, put the clutch back in, and as many more clicks as the
// ledge anchor lay below its hawse house both together. Chain cannot be let out instead: while an anchor in gear
// lies on the bottom the crank will not turn back, so the crank lowers an anchor only as far as it has raised it.
//
// Variants: which hawse the ledge stands under and how high it stands, and so which clutch is thrown out and how
// far the deep anchor is raised alone. The other anchor always lies on the sea floor, ten clicks down.
//   v0: the ledge under the right hawse, its anchor six clicks down: right clutch out, four clicks, right clutch
//       in, six more.
//   v1: a tall ledge under the left hawse, its anchor three clicks down: left clutch out, seven clicks, left
//       clutch in, three more.
//   v2: a taller ledge under the right hawse, its anchor two clicks down: right clutch out, eight clicks, right
//       clutch in, two more.
// So knowing that the deep anchor must be raised while the other rests is not the answer: which clutch, and how
// far, are found in the room. With no chain to let out, every way of working the windlass houses both only by
// raising the deep anchor alone until it hangs as far down as the ledge anchor lies, four, seven or eight clicks,
// and one variant's solution played on another houses one anchor and stalls the crank with the other four to ten
// clicks (48 cm to 1.2 m) short. The chains are short for this. With chain to spare, the trap would undo itself without
// the ledge's height: crank until the ledge anchor houses, throw the deep anchor's clutch out, crank back ten and the
// housed anchor's chain hangs ten clicks out, as the sea floor lies, clutch in and ten more house both; ten is the same
// in every variant, so that one play would open both ledges on one side. The two ledges on one side stand four clicks
// apart, and the locking rings keep haste from carrying one answer to the other: the clutch takes about a third of a
// second to drop the dogs in, and without the rings, while the shaft turned, they would clatter and miss every click
// until it paused, however many, so v0's answer clicked in haste could raise the deep anchor eight alone, which is
// v2's. The deep anchor is raised alone by just the clicks made while the lever stands out: a click made while a clutch
// goes in waits for it and then lifts both anchors, and a lever thrown while the crank still turns stays out, in plain
// sight, until the crank comes to rest on a click. If the crank is kept turning the lever gives up after half a second
// and stays out, and in that half second the crank turns two clicks at most, so a lever thrown too soon can lengthen
// the raise by two clicks, never four. No way of solving a variant up to six actions dearer than its answer, nor the
// named ways (raising first or after part of a raise with both in, from the trap, housing the deep anchor first),
// each a click or two off, and cranked on into the stall, opens another variant but one: raising v2's deep anchor in
// two goes of four with a test between passes v0's answer on the way, as any room that asks how far passes the
// smaller amount on the way to the larger. Timed (the clutch put in settled or while the raise still ran, the first
// click after it 0.05 to 0.3 s later, then clicks 0.1 to 0.45 s apart, all of them or some, a pause and the rest, and
// a Shift-click), no answer and no one-click miss opens another; v0's raise miscounted two over, its lever thrown
// while the crank still turned and two clicks more before it stopped, opens v2, which takes both mistakes. A player
// tells the variants apart by looking: the ledge stands under one hawse or the other, and its anchor sits four, seven
// or eight clicks (48, 84 or 96 cm) higher than the one on the sea floor. Or by trying, cheaply and undoably: with
// both clutches in the ledge anchor houses first, and the other is left hanging as many clicks short as it must be
// raised alone.
//
// How it is built. The dogs are solid, 38 degrees wide with wedge tips on both sets, so a wildcat pressed in is turned
// to the nearest quarter turn and only ever goes into gear in step with the clicks: every hanging anchor hangs a whole
// number of clicks below its hawse, and the counts always add up. The spring presses with 30 N with the rod tight and
// about 70 N at most, with the carriage held right out. Tip on tip, the wedges turn that into far less torque than a
// hanging anchor puts on its wildcat (19 N m), so the tips can neither hold nor lift an anchor, only turn a slack
// wildcat into gear; the dogs begin to catch a running anchor part way down only past about 120 N. That is the point of
// the spring: driven straight from the lever, a clutch put back in on a turning wildcat would either catch its anchor
// part way down or ride tip on tip as a slip clutch that lifted one anchor but slipped past a housed one, and either
// way an anchor could be left behind while it hung. The price is that a carriage takes about a third of a second to go
// in, and the locking rings hold the crank meanwhile. A finger stands in its ring from 12 mm of its part's travel out,
// where the dogs bear on their straight faces alone, to 87 mm, 12 mm before the dogs' tips could meet and 3 mm short of
// right out. The collar's finger is in the ring a twentieth of a second after a click on the lever and holds the shaft
// until the collar is in; the carriage's, which lags behind the collar, takes over until the dogs are in. A slot leaves
// 1.4 degrees either side of a finger, centred a degree back, where the shaft stands with an anchor hanging from it,
// and the dogs have 7 degrees of play either side, so a crank pushing on a finger never brings the dogs' tips to bear
// on each other; with 3 degrees of play it would, and the carriage would stick a quarter of the way out. The collar is
// heavy (8 kg) and its slide pushes with 120 N at most, and the slots' edges are chamfered 3 mm, so its finger gets
// past the chamfer into a slot standing still in front of it in a twentieth of a second, and a slot sweeping past with
// the crank turning puts it back out: a lever thrown while the crank turns waits, and its clutch goes in at the stop
// the crank comes to rest on, never one it passes. The lever's handle works the collar's slide and the lever follows
// the collar, so a collar held at its ring holds the lever too. Pushed with 600 N, a light collar's finger would dive
// into a passing slot and stop the crank there, cutting a raise short; with a finger on the carriage alone, a lever
// thrown while the crank still turned would go in at once and its carriage wait at the ring, missing every click made
// before the crank stopped. The rod pulls the carriage out rigidly, so a clutch thrown out under load comes out as fast
// as the collar. Clicked back with an anchor in gear on the bottom, the crank gives about half a click against that
// wildcat's chain end, which the core holds softly on a drum, and stays there off its stop until clicked on; the levers
// wait for it meanwhile. The wildcats are light (0.1 kg m2) with friction on their axles. A wildcat turns only as far
// as its anchor travels: the core holds its hinge between its chain all out, half a centimetre past taut on the anchor
// at rest, and nine degrees past its anchor's housing stop, at 2000 N m a radian. Without the first, cranking back with
// a clutch in would pay out slack chain; without the second, a housed anchor alone in gear would not stall the crank:
// the cable would give, and the crank wind on, to be wound back before the anchor came down. An anchor running back
// down stops its wildcat at the first, and putting the clutch back in takes up what is left. The crank's 50 N m lifts
// both anchors steadily, and a housed anchor holds it to about ten degrees past its stop, so it gives up and falls back
// to the stop. The chains are tied to the deck where they leave the wildcats in gear: tied to the light carriage
// instead, the cable solver spends its pull on the carriage, which its slide then cancels, and the anchors never rise.
// At the housing stop an anchor hangs about a centimetre short of its flange, the dogs' play taken up, inside its
// outline, so it rests there instead of buzzing against the flange.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const D2R = Math.PI / 180;
const STEP = 0.12; // chain taken in by a click on each wildcat in gear
const PITCH = Math.PI / 2; // a click turns the shaft a quarter turn
const R = STEP / PITCH; // the wildcats' working radius
const DEEP = 10; // clicks from the sea floor to housed
const SNUG = 0.01; // an anchor fetches up this far before its stop

// The anchors and where they rest.
const A = 0.42; // an anchor's base to the top of its head
const SEABED = 0.04;
const Y_LIP = SEABED + A + DEEP * STEP - SNUG; // the underside of the hawse flanges
/** The rock ledge's top, for an anchor resting on it `clicks` clicks below its hawse. */
const ledgeTop = (clicks: number): number => Y_LIP - A - clicks * STEP + SNUG;
const FLANGE = 0.03;
const Y_DECK = Y_LIP + FLANGE + 0.12;
const YA = Y_DECK + 0.27; // the shaft's axis

// Depths: the deck's front edge, the hawse pipes and chains, the shaft, the hull under the deck, the rail.
const ZF = -1.75;
const ZH = ZF - 0.15;
const ZW = ZH - R;
const ZHULL = ZH - 0.25;
const ZRAIL = -1.2;

// The dog clutches. Four dogs a side, each 38 degrees wide between radii R1 and R2, with wedge tips: 7 degrees of
// play either side in gear.
const R1 = 0.055, R2 = 0.115, HALF = 19 * D2R;
const LT = 0.055, TIP = 0.028; // a dog's straight length and its tip
const CLEAR = 0.008; // in gear, each tip stands this far off the other side's face
const GAP = 0.015; // out of gear, the tips stand this far apart
const S = 0.6; // the shaft's dog faces, either side of the middle
const W_FACE = S + LT + TIP + CLEAR; // a wildcat's dog face, in gear
const TRAVEL = LT + TIP + GAP - CLEAR; // how far a clutch throws its wildcat out
const XW = W_FACE + 0.075; // the wildcats' centres in gear; the hawse pipes stand under them
// The spring-loaded throw: each lever's handle drives a collar along the rail, and the lever follows it. A rod from
// the collar pulls the wildcat's carriage out; a coil spring on the rod, between collar and carriage, is all that
// pushes it in.
const CX = XW + 0.19; // the carriage's centre, in gear
const ROD = 0.2; // the carriage's face to the collar's, the rod drawn tight
const K_SPRING = 450, PRELOAD = 30; // the spring: N/m, and N with the rod tight; pressing a wildcat in, 70 N at most
const XC = CX + 0.03 + ROD + 0.025; // the collar's centre, in gear
const EAR = 0.075; // the collar's pin above the shaft's axis
const RHO = 0.16; // a lever's pivot to its clevis pin
const THROW = 2 * trig.asin(TRAVEL / (2 * RHO)); // a lever's swing, radians, either side of upright by half
const X_LEVER = XC + RHO * trig.sin(THROW / 2);
const YP_OFF = EAR + RHO * trig.cos(THROW / 2); // the pivot above the shaft's axis
const LEVER = 0.52; // pivot to the lever's top
// The locking rings. Inboard of each clutch the shaft carries a ring of four teeth, slotted at every click, and the
// clutch's collar and carriage each carry a finger to it: the collar's at the back, on an arm reaching in behind the
// carriage and the wildcat, the carriage's at the top, on an arm over the wildcat. A finger passes through the ring as
// its part goes in or out; while it is in the ring it stands in a slot and holds the shaft, and while the slot is not
// in front of it, it waits at the ring's face, its dogs still clear.
const FINGER_T = 0.028, FINGER_W = 0.024; // a finger: thickness along the shaft, and width
const RING_IN = 0.15, RING_OUT = 0.2; // the ring's teeth, between these radii
// A slot's angle: the finger, where it reaches into the teeth, and SLOT_PLAY either side, centred SLOT_AT round from
// the finger's place at a stop: the shaft stands that far back with an anchor hanging from it.
const SLOT_PLAY = 1.4 * D2R, SLOT_AT = -1 * D2R;
const SLOT = 2 * (trig.atan(FINGER_W / 2 / (RING_IN + 0.002)) + SLOT_PLAY);
const CHAMFER = 0.003; // the chamfer on a slot's edges, either face
const XR = S - 0.07; // the ring's centre, out from the middle
// The travel out over which a finger stands in its ring: from 12 mm, where the dogs bear on their straight faces
// alone, to 87 mm, 12 mm before their tips could meet (75 mm) and 3 mm short of right out.
const LOCK_FROM = 0.012, LOCK_TO = 0.087;
const RING_T = LOCK_TO - LOCK_FROM - FINGER_T; // the ring's thickness along the shaft
const XF = XR - (LOCK_FROM + LOCK_TO) / 2; // a finger's centre, out from the middle, with its clutch in
const RING_MASS = 1.5;
// The collar's slide: 120 N at most, enough to press the spring right in and to draw a loaded wildcat out of gear,
// on a collar heavy enough (8 kg) that its finger takes a twentieth of a second to get past the chamfer into a slot
// standing in front of it, longer than one sweeping past with the crank turning stays there.
const COLLAR_MASS = 8, COLLAR_FORCE = 120, COLLAR_K = 4000, COLLAR_C = 150;

const BACK = 6, FWD = 20; // crank stops behind and ahead of the start
const WHEEL = 0.2; // the crank's handwheel
const CRANK_FORCE = 50; // N m: enough to lift both anchors, and a housed anchor stalls it
const W_MASS = 15, W_FLANGE = 0.16, W_FRICTION = 3; // a light wildcat with a little friction on its axle
// A wildcat turns only as far as its anchor travels. Each chain is just long enough to reach its anchor where it
// lies, and its bitter end, made fast in the wildcat, stops the wildcat ALL_OUT (radians) past where the chain comes
// taut on the anchor at rest: half a centimetre of slack. The other way it is held HOUSED_OVER past its anchor's
// housing stop, so a housed anchor stalls the crank even alone in gear.
const ALL_OUT = 0.06, HOUSED_OVER = 0.15;
const STOP_STIFFNESS = 2000, STOP_DAMPING = 60; // how hard those ends hold: 50 N m gives under 2 degrees
const ANCHOR_MASS = 25;
const IRON = '#585e66', DARK = '#3b3f45', WOOD = '#b48a5c', PLANK = '#9c7448', HULL = '#6d9cb6', BOOT = '#2f5068', STRAKE = '#f2ead8', WEED = '#6f9f58', SAND = '#dcc79a', ROCK = '#8d8a84';

/** A dog standing off a face at axial position x0 (body coordinates), towards dir, centred on angle `at`. */
function dog(x0: number, dir: number, at: number, color?: string): PartDef {
  const pts: Vec3[] = [];
  for (const r of [R1, R2]) {
    for (const a of [at - HALF, at + HALF]) for (const x of [x0, x0 + dir * LT]) pts.push([x, r * trig.cos(a), r * trig.sin(a)]);
    pts.push([x0 + dir * (LT + TIP), r * trig.cos(at), r * trig.sin(at)]);
  }
  return part.hull(pts, { color });
}

const along = (radius: number, len: number, x: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef =>
  part.cylinder(radius, len, { at: [x, 0, 0], rot: [0, 0, 90], ...o });

/**
 * One of a locking ring's four teeth, centred `x` along the shaft: the ring between slot `k` and slot `k + 1`, the
 * slot's edges chamfered on both faces, so a finger only just into a slot sweeping past is put back out.
 */
function tooth(x: number, k: number): PartDef {
  const pts: Vec3[] = [];
  const a0 = k * PITCH + SLOT_AT + SLOT / 2, a1 = (k + 1) * PITCH + SLOT_AT - SLOT / 2, n = 8;
  for (const r of [RING_IN, RING_OUT]) {
    const c = CHAMFER / r;
    const arc = [a0, ...Array.from({ length: n + 1 }, (_, i) => a0 + c + (a1 - a0 - 2 * c) * i / n), a1];
    arc.forEach((a, i) => {
      const half = i === 0 || i === arc.length - 1 ? RING_T / 2 - CHAMFER : RING_T / 2;
      for (const dx of [-half, half]) pts.push([x + dx, r * trig.cos(a), r * trig.sin(a)]);
    });
  }
  return part.hull(pts, { color: DARK });
}

/** A version of the room: which hawse the rock ledge stands under, and how many clicks its anchor rests below it. */
interface Variant { ledge: 'left' | 'right'; clicks: number }

export default defineRoom<Variant>({
  id: 'two-anchors',
  number: 129,
  title: 'Forecastle windlass',
  group: 'Ratchets and clutches',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'House both anchors in their hawse pipes.',
  notes: 'The crank turns the shaft. Each wildcat is joined to the shaft only by the dogs of its clutch: its lever pulls it out of gear by a rod and presses it back in by a spring. Out of gear, a wildcat turns freely. While a clutch goes in or out, fingers on its collar and carriage hold the shaft by its locking ring, and a lever moves only while the crank is at rest. Each chain is just long enough to reach its anchor where it lies.',
  palette: 'sunroom',
  size: [7, 3.3, 6],
  spawn: { at: [0.9, 0.9], look: [0.1, 1.4, ZH] },
  variants: [
    { ledge: 'right', clicks: 6 },
    { ledge: 'left', clicks: 3 },
    { ledge: 'right', clicks: 2 },
  ],
  solution: (v) => [
    { click: `${v.ledge} clutch`, times: 1 },
    { click: 'crank', times: DEEP - v.clicks },
    { click: `${v.ledge} clutch`, times: -1 },
    { click: 'crank', times: v.clicks },
  ],
  build(r, v) {
    const ledgeY = ledgeTop(v.clicks);
    const ledgeSide = v.ledge === 'left' ? -1 : 1;
    const xL = -3.5, xR = 1.9;
    const frame = r.body({
      name: 'forecastle', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        // The deck, the hull under it and the sea floor in front of the hull.
        part.box([xR - xL, Y_DECK - Y_LIP - FLANGE, ZF + 3], { at: [(xL + xR) / 2, (Y_DECK + Y_LIP + FLANGE) / 2, (ZF - 3) / 2] }),
        part.box([xR - xL, Y_LIP + FLANGE, ZHULL + 3], { at: [(xL + xR) / 2, (Y_LIP + FLANGE) / 2, (ZHULL - 3) / 2], color: HULL }),
        part.box([xR - xL, SEABED, ZRAIL - ZHULL], { at: [(xL + xR) / 2, SEABED / 2, (ZRAIL + ZHULL) / 2], color: SAND }),
        // Paint: a dark boot-top along the bottom of the hull, a pale strake under the deck, a cap on its edge.
        part.box([xR - xL, 0.3, 0.006], { at: [(xL + xR) / 2, 0.15, ZHULL + 0.003], color: BOOT, visualOnly: true }),
        part.box([xR - xL, 0.06, 0.006], { at: [(xL + xR) / 2, Y_LIP - 0.06, ZHULL + 0.003], color: STRAKE, visualOnly: true }),
        part.box([xR - xL + 0.02, 0.035, 0.05], { at: [(xL + xR) / 2, Y_DECK - 0.0175, ZF - 0.02], color: PLANK, visualOnly: true }),
        // Pebbles and weed on the sea floor.
        ...([[-2.9, -1.5, 0.07], [-2.6, -1.75, 0.05], [-1.5, -1.45, 0.06], [-0.2, -1.8, 0.05], [0.15, -1.45, 0.07], [1.45, -1.6, 0.06]] as const).map(([x, z, rr]) =>
          part.ball(rr, { at: [x, SEABED, z], color: ROCK, visualOnly: true })),
        ...([[-2.3, -1.95, 8, 0.42], [-2.22, -1.9, -12, 0.34], [-1.25, -2.0, 6, 0.38], [0.0, -2.0, -8, 0.4], [0.07, -1.97, 10, 0.32], [1.62, -1.95, -7, 0.36]] as const).map(([x, z, lean, h], k) =>
          part.hull([[-0.02, 0, -0.004], [0.02, 0, -0.004], [-0.02, 0, 0.004], [0.02, 0, 0.004], [0.004, h, 0]], { at: [x, SEABED, z], rot: [0, 25 * k, lean], color: WEED, visualOnly: true })),
        // The hawse flanges under the deck, and the pipes' collars on it.
        ...[-1, 1].flatMap((s) => [
          part.cylinder(0.085, FLANGE, { at: [s * XW, Y_LIP + FLANGE / 2, ZH], color: IRON }),
          part.cylinder(0.04, 0.04, { at: [s * XW, Y_DECK + 0.02, ZH], color: IRON, visualOnly: true }),
        ]),
        // The shaft's two plummer blocks.
        ...[-0.32, 0.32].flatMap((x) => [
          part.box([0.1, YA - Y_DECK, 0.16], { at: [x, (YA + Y_DECK) / 2, ZW], color: IRON, visualOnly: true }),
          part.box([0.12, 0.04, 0.26], { at: [x, Y_DECK + 0.02, ZW], color: DARK, visualOnly: true }),
        ]),
        // Each side's rail for its carriage and collar, and each lever's post.
        ...[-1, 1].flatMap((s) => [
          part.box([XC + TRAVEL + 0.07 - (CX - 0.12), 0.03, 0.12], { at: [s * (XC + TRAVEL + 0.07 + CX - 0.12) / 2, Y_DECK + 0.015, ZW], color: DARK, visualOnly: true }),
          part.box([0.05, YA + YP_OFF + 0.03 - Y_DECK, 0.05], { at: [s * X_LEVER, (YA + YP_OFF + 0.03 + Y_DECK) / 2, ZW - 0.06], color: IRON, visualOnly: true }),
        ]),
      ],
    });

    // The rock ledge under one hawse, the same rock mirrored on the left.
    r.body({
      name: 'ledge', at: [ledgeSide * XW, 0, ZH], fixed: true, color: ROCK,
      parts: [
        part.box([0.56, ledgeY - SEABED, 0.5], { at: [0, (ledgeY + SEABED) / 2, 0.02] }),
        part.hull(([[-0.34, SEABED, -0.2], [0.36, SEABED, -0.22], [0.38, SEABED, 0.3], [-0.3, SEABED, 0.32], [-0.26, ledgeY - 0.08, -0.15], [0.3, ledgeY - 0.06, 0.24]] as Vec3[])
          .map(([x, y, z]): Vec3 => [ledgeSide * x, y, z]), { visualOnly: true }),
      ],
    });

    // The glass rail along the sea, with a return at its right end.
    r.body({
      name: 'rail', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [
        part.box([xR - xL, 0.8, 0.03], { at: [(xL + xR) / 2, SEABED + 0.4, ZRAIL] }),
        part.box([0.03, 0.8, ZRAIL - ZHULL], { at: [xR - 0.015, SEABED + 0.4, (ZRAIL + ZHULL) / 2] }),
      ],
    });

    // The shaft: four dogs on each end, the crank on its middle.
    const shaft = r.body({
      name: 'shaft', at: [0, YA, ZW], mass: 14, role: 'worked', friction: 0.2,
      parts: [
        along(0.035, 2 * S - 0.04, 0),
        along(0.06, 0.1, 0),
        // The crank's handwheel: a rim on four spokes.
        ...Array.from({ length: 16 }, (_, k) => part.box([0.03, 0.032, 2 * WHEEL * trig.tan(Math.PI / 16) + 0.004], {
          at: [0, WHEEL * trig.cos(k * Math.PI / 8), WHEEL * trig.sin(k * Math.PI / 8)], rot: [k * 22.5, 0, 0], visualOnly: true,
        })),
        ...[0, 1].map((k) => part.box([0.022, 2 * WHEEL, 0.022], { rot: [45 + k * 90, 0, 0], visualOnly: true })),
        ...[-1, 1].flatMap((s) => [
          along(R2 + 0.005, 0.03, s * (S - 0.015)),
          ...[0, 1, 2, 3].map((k) => dog(s * S, s, k * PITCH)),
          along(0.025, XW + 0.12 - S, s * (S + XW + 0.12) / 2, { color: IRON, visualOnly: true }),
        ]),
      ],
    });
    r.hinge(frame, shaft, {
      at: [0, YA, ZW], axis: [-1, 0, 0], stops: Array.from({ length: BACK + FWD + 1 }, (_, i) => (i - BACK) * PITCH), start: BACK,
      stiffness: 1500, damping: 150, maxForce: CRANK_FORCE,
      handle: { name: 'crank', at: [0.05, 0, 0], normal: [1, 0, 0] },
    });

    const goals = [-1, 1].map((s) => {
      const side = s < 0 ? 'left' : 'right';
      // The carriage: a bearing on a rail beside the wildcat. It slides freely between its stops; the rod and
      // the spring are all that move it.
      const cx = s * CX;
      const armX0 = s * (XF - FINGER_T / 2 - CX), armX1 = -s * 0.03; // the arm, from the finger to the carriage
      const carriage = r.body({
        name: `${side} carriage`, at: [cx, YA, ZW], mass: 6, color: IRON, friction: 0.02,
        parts: [
          part.box([0.06, 0.13, 0.13]),
          part.box([0.06, YA - Y_DECK - 0.03, 0.09], { at: [0, -(YA - Y_DECK - 0.03) / 2, 0] }),
          part.box([0.14, 0.025, 0.15], { at: [0, Y_DECK + 0.03 + 0.0125 - YA, 0], color: DARK, visualOnly: true }),
          part.cylinder(0.045, 0.012, { at: [s * 0.036, 0, 0], rot: [0, 0, 90], color: DARK, visualOnly: true }),
          // The finger, at the top, and its arm over the wildcat.
          part.box([FINGER_T, RING_OUT + 0.015 - (RING_IN + 0.002), FINGER_W], { at: [s * (XF - CX), (RING_OUT + 0.015 + RING_IN + 0.002) / 2, 0], color: DARK }),
          part.box([Math.abs(armX1 - armX0), 0.03, FINGER_W], { at: [(armX0 + armX1) / 2, RING_OUT + 0.03, 0], visualOnly: true }),
          part.box([0.04, RING_OUT + 0.045 - 0.065, FINGER_W], { at: [-s * 0.01, (RING_OUT + 0.045 + 0.065) / 2, 0], visualOnly: true }),
        ],
      });
      r.slide(frame, carriage, { at: [cx, YA, ZW], axis: [s, 0, 0], limits: [-0.003, TRAVEL + 0.003], friction: 60 });

      // The locking ring on the shaft, inboard of the wildcat.
      const ring = r.body({
        name: `${side} locking ring`, at: [0, YA, ZW], mass: RING_MASS, color: DARK, friction: 0.02,
        parts: [
          ...[0, 1, 2, 3].map((k) => tooth(s * XR, k)),
          along(RING_IN, RING_T * 0.8, s * XR, { color: IRON, visualOnly: true }),
        ],
      });
      r.weld(shaft, ring);

      // The collar: a block on the same rail, with an ear and a pin for the lever's clevis, and a finger at the back
      // on an arm reaching in behind the carriage and the wildcat. Its foot on the rail is narrow, so it slides by in
      // front of the lever's post.
      const xc = s * XC;
      const backX0 = s * (XF - FINGER_T / 2 - XC), backX1 = -s * 0.025; // the arm, from the finger to the collar
      const collar = r.body({
        name: `${side} collar`, at: [xc, YA, ZW], mass: COLLAR_MASS, color: IRON, friction: 0.02,
        parts: [
          part.box([0.05, 0.1, 0.05]),
          part.cylinder(0.045, 0.012, { at: [-s * 0.031, 0, 0], rot: [0, 0, 90], color: DARK, visualOnly: true }),
          part.box([0.03, EAR - 0.03, 0.018], { at: [0, 0.05 + (EAR - 0.05) / 2, 0], visualOnly: true }),
          part.cylinder(0.011, 0.075, { at: [0, EAR, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
          part.box([0.04, YA - Y_DECK - 0.08, 0.03], { at: [0, -0.05 - (YA - Y_DECK - 0.08) / 2, 0], visualOnly: true }),
          part.box([0.1, 0.025, 0.064], { at: [0, Y_DECK + 0.03 + 0.0125 - YA, 0], color: DARK, visualOnly: true }),
          part.box([FINGER_T, FINGER_W, RING_OUT + 0.015 - (RING_IN + 0.002)], { at: [s * (XF - XC), 0, -(RING_OUT + 0.015 + RING_IN + 0.002) / 2], color: DARK }),
          part.box([Math.abs(backX1 - backX0), FINGER_W, 0.03], { at: [(backX0 + backX1) / 2, 0, -(RING_OUT + 0.03)], visualOnly: true }),
          part.box([0.03, FINGER_W, RING_OUT + 0.045 - 0.025], { at: [0, 0, -(RING_OUT + 0.045 + 0.025) / 2], visualOnly: true }),
        ],
      });
      // The lever's handle works the collar, and the lever follows it: a collar held at the ring holds the lever too.
      const collarSlide = r.slide(frame, collar, {
        at: [xc, YA, ZW], axis: [s, 0, 0], stops: [0, TRAVEL], stiffness: COLLAR_K, damping: COLLAR_C, maxForce: COLLAR_FORCE, handle: false,
      });
      // The rod pulls the carriage out with the collar; the spring, preloaded against the rod, pushes it in.
      const faceC: Vec3 = [s * (XC - 0.037), YA, ZW], faceW: Vec3 = [s * (CX + 0.042), YA, ZW];
      r.rope(collar, carriage, { anchorA: faceC, anchorB: faceW, length: XC - 0.037 - CX - 0.042 });
      r.spring(collar, carriage, { anchorA: faceC, anchorB: faceW, rest: XC - 0.037 - CX - 0.042 + PRELOAD / K_SPRING, stiffness: K_SPRING, damping: 40 });

      // The wildcat: four dogs on its inner face, the sprocket the chain runs over, and a flange.
      const wildcat = r.body({
        name: `${side} wildcat`, at: [s * XW, YA, ZW], mass: W_MASS, color: IRON, friction: 0.2,
        parts: [
          along(R2 + 0.005, 0.03, -s * 0.06),
          ...[0, 1, 2, 3].map((k) => dog(-s * 0.075, -s, PITCH / 2 + k * PITCH)),
          along(0.045, 0.16, s * 0.02),
          along(0.072, 0.07, 0, { color: '#e8c34a' }),
          along(W_FLANGE, 0.025, s * 0.05),
          ...[0, 1, 2, 3, 4].map((k) => part.box([0.05, 0.03, 0.03], {
            at: [0, 0.075 * trig.cos(k * 72 * D2R), 0.075 * trig.sin(k * 72 * D2R)], rot: [k * 72, 0, 0], color: '#e8c34a', visualOnly: true,
          })),
        ],
      });
      const turn = r.hinge(carriage, wildcat, {
        at: [s * XW, YA, ZW], axis: [-1, 0, 0], friction: W_FRICTION,
        limits: [-ALL_OUT, (s === ledgeSide ? v.clicks : DEEP) * PITCH + HOUSED_OVER], stiffness: STOP_STIFFNESS, damping: STOP_DAMPING,
      });

      // The clutch lever: pivoted on its post, its clevis round the collar's pin.
      const pivot: Vec3 = [s * X_LEVER, YA + YP_OFF, ZW];
      const lever = r.body({
        name: `${side} clutch`, at: pivot, rot: [0, 0, -s * THROW / 2 / D2R], mass: 2, role: 'worked',
        parts: [
          part.cylinder(0.03, 0.04, { rot: [90, 0, 0], color: DARK }),
          part.box([0.04, LEVER, 0.025], { at: [0, LEVER / 2, 0], visualOnly: true }),
          part.box([0.04, RHO - 0.05, 0.025], { at: [0, -(RHO - 0.05) / 2, 0], visualOnly: true }),
          part.box([0.04, 0.014, 0.058], { at: [0, -RHO + 0.05, 0], visualOnly: true }),
          ...[-1, 1].map((k) => part.box([0.04, 0.075, 0.01], { at: [0, -RHO + 0.0125, k * 0.024], visualOnly: true })),
        ],
      });
      const throwJ = r.hinge(frame, lever, { at: pivot, axis: [0, 0, s], limits: [0, THROW], stiffness: 300, damping: 40, maxForce: 100 });
      r.couple(collarSlide, throwJ, THROW / TRAVEL);
      r.handle(lever, collarSlide, { name: `${side} clutch`, sign: 1, at: [0, LEVER - 0.12, 0.0125], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' });

      // The anchor, resting on the sea floor or the ledge, its head under the hawse.
      const base = s === ledgeSide ? ledgeY : SEABED;
      const fluke = (f: number): PartDef => part.hull([
        [f * 0.05, 0, -0.04], [f * 0.05, 0, 0.04], [f * 0.18, 0, -0.04], [f * 0.18, 0, 0.04],
        [f * 0.205, 0.08, -0.035], [f * 0.205, 0.08, 0.035], [f * 0.17, 0.26, -0.012], [f * 0.17, 0.26, 0.012],
        [f * 0.07, 0.08, -0.04], [f * 0.07, 0.08, 0.04],
      ]);
      const anchor: BodyRef = r.body({
        name: `${side} anchor`, at: [s * XW, base, ZH], mass: ANCHOR_MASS, color: DARK, friction: 0.7, restitution: 0,
        linearDamping: 0.8, angularDamping: 3,
        parts: [
          part.box([0.34, 0.07, 0.13], { at: [0, 0.035, 0] }),
          fluke(-1), fluke(1),
          part.box([0.055, 0.32, 0.05], { at: [0, 0.07 + 0.16, 0] }),
          part.box([0.1, 0.03, 0.08], { at: [0, A - 0.015, 0] }),
          part.box([0.014, 0.05, 0.045], { at: [0, A + 0.02, 0], visualOnly: true }),
        ],
      });
      r.cable({
        name: `${side} chain`,
        points: [[r.room, [s * XW, YA, ZH]], [r.room, [s * XW, Y_DECK + 0.04, ZH]], [anchor, [s * XW, base + A, ZH]]],
        drum: { joint: turn, radius: R },
      });
      return r.outline(anchor, { at: [s * XW, Y_LIP - A, ZH] });
    });

    r.goal(...goals);
  },
});
