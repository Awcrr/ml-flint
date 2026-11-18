//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cellar slab: a stone slab over a cellar hatch, a screw jack at its front edge and a chain hoist over it, in a
// storeroom with a shelf of tins on the wall and a short plank, a brick and a log on the floor.
//
// A stone slab (90 by 70 cm, 6 cm thick, 75 kg) lies flush on a stone kerb 25 cm high round a cellar hatch, hinged
// along its back edge. Bolted on its top at the front left is an iron lifting dog: a tall riser, an arm 40 cm over the
// slab's underside reaching out past the front edge, and from the arm's end a thin drop bar (2 by 1 cm) whose foot is
// the nose; an eye with a ring on the arm. How far out the arm reaches and how low the nose hangs differ between the
// variants (below). Before the slab's front right stands a screw jack: its long saddle (10 by 70 cm) reaches back 5 cm
// into a pocket in the kerb, 2 cm under the slab's front edge, and its crank screws it up a centimetre a quarter turn,
// six quarter turns in all. A chain hoist hangs from a beam under the ceiling, over the dog's eye: each quarter turn of
// its wheel lets the hook down 27 cm, five in all. On the left wall an oak board (2.4 m by 12 by 5 cm, 13.5 kg) lies on
// two iron brackets as a shelf, three tins standing on it. On the floor to the left lie a short plank (80 cm) and a
// brick; to the right, a hewn oak log (38 cm across, 55 long, 46 kg).
//
// The crux. The jack is the machine for lifting the slab, so the answer looks like getting more out of the jack. It is
// not: the shelf board is a lever, the jack its fulcrum and the log its weight. Laid across the jack's saddle along the
// front of the slab, under the dog's nose, set down level and centred as any piece is, the board runs under the nose
// and on past it at one end, and out over the floor at the other. The log set on the far half tips it: the near half
// lifts the nose, and the slab with it, until the board's far end comes down on the floor, and there the slab stays,
// propped by the board. How high it stays is set by three things. How high the saddle stands: 0.9 to 1.4 cm more for
// each quarter turn of the crank, wound before the board goes on or after, the log on. Where along its length the board
// lies across the saddle's 10 cm: up to 0.3 cm either way in v0, 0.5 in v1, 0.8 in v2. And how far it is pushed along
// its length before the log goes on (with the log on it, it cannot be pushed): 10 cm toward the nose lifts the slab 0.7
// to 1.5 cm more, 30 cm 2.5 to 4.7 cm (though at the top stop a push of 20 or 30 cm can leave the slab where the jack
// put it); 10 to 30 cm away from the nose, 0.5 to 3.0 cm lower. Where the log lies decides only whether the slab lifts:
// it goes all the way with the log from 29 to 41 cm out along the board in v0, 35 to 47 in v1, 46 to 59 in v2 (by where
// across the saddle the board lies), and nearer not at all, but for a rare part lift within a few centimetres of that
// point. Laid under no nose, the board lifts nothing.
//
// The trap is the jack, cranked to its top. Two quarter turns take up the gap under the slab, the next four lift the
// front edge 0.9, 1.9, 3.0 and 4.0 cm, each visibly nearer the outline, and there the crank stops, 2.1 cm short in v0,
// 5.3 in v1 and 9.0 in v2. Packing cannot make up the rest: the pocket takes the saddle and nothing beside it, the gap
// over the saddle at the start is 2 cm and no piece is thinner than 5 cm, and the slab is flush with its kerb all
// round, so nothing stands under its edge, and the jack never opens more than 4 cm over the kerb's top, too little for
// any piece to go in and hold the slab while the jack is wound down and packed (the crib of Weir gate has nowhere to
// start).
// The distractors, each failing for a reason in plain view:
//   - The hoist, a second machine for lifting it: its hook comes down to 7 cm over the ring and no further, however the
//     wheel is turned, and nothing hangs on it. (Left down, it is only pushed up off the eye when the slab rises.)
//   - The short plank: on the saddle it ends short of the dog's nose, wherever it lies there: the saddle's near edge is
//     51 cm from the nose, further than half the short plank, and no other fulcrum near the dog is the right height.
//   - The brick, the false insight: on the saddle's back, under the slab, it does not fit (2 cm); on its front it lifts
//     nothing; as a fulcrum it is too low, the board on it far under the nose (on the short plank too). The log as a
//     fulcrum is too tall: the board cannot be set on it under the dog.
//   - Too little weight: the board under the nose with nothing on it, the brick, the short plank or both on its far end
//     lifts nothing.
//   - The key piece is in use: the board is the shelf, the tins on it. Taken, it leaves them to drop to the floor by
//     the wall. The tins cannot be carried, so they cannot be stacked into a fulcrum.
//
// Variants. The dog and the outline change, and so where the board must lie and how far the jack is wound. v0: the arm
// reaches 59 cm out from the slab's face and the nose hangs to 3.9 cm over the slab's underside; the jack is not
// turned; the outline floats 6.1 cm over the front edge. v1: 35 cm out, 6.0 cm; three quarter turns; 9.3 cm. v2: 10 cm
// out, 9.7 cm; six quarter turns, the jack at its top; 13.1 cm. Each solution winds the jack, lays the board centred on
// the saddle under the nose, and puts the log 95 cm out along it. The slab, the jack, the hoist and every piece are the
// same in all three, and so are the trick and the trap. A player tells them apart by looking: the dog's arm long,
// middling or short over the saddle, its nose at a different height, the outline 6.1, 9.3 or 13.1 cm up. What v0's
// notes leave to work out afresh in the others is where across the saddle the board must lie, under this nose, and how
// far to wind the jack for this outline.
// No variant's answer opens another, and no sweep passes through two:
//   - The noses stand 24 and 25 cm apart, the board is 12 cm wide and each nose's foot 2 cm along it, so the board lies
//     under one nose or none, however it is turned on the saddle. Laid square, it passes 5 cm or more from a second
//     nose. Turned, it crosses the dog's line on a slant, the wider the more it turns, but it must still lie on the
//     saddle and clear the kerb: turned 15 or 30 degrees off square, it passes 3 cm or more from a second nose; turned
//     some 45 degrees, its far end toward the room, it can reach the noses only from the corner of the saddle's front
//     end, and still passes 2 cm clear of the second; turned the other way, its far end toward the slab, its far half
//     runs into the kerb before it can take in two. (With the board 16 cm wide, the nose 6 cm wide and the noses 20 cm
//     apart, the board turned 30 degrees off square lies under two noses, and one lay with the jack swept opens two
//     variants.) Every other part of the dog stands out of the lever's reach (with the arm lower, a board under the arm
//     of a longer dog lifts it by the arm, and one lay opens two variants). A board under no nose lifts the slab no
//     more than a millimetre past the jack's own 4.0 cm. So every sweep that leaves the board where it lies, at
//     whatever turn, the crank wound either way, the log set anywhere along it, a push along its length before the log
//     goes on, works on one variant only.
//   - The one sweep that moves the board from nose to nose, at a given stop, push and log place, meets slabs lifted to
//     within about a centimetre of each other (the farther nose hangs lower, which offsets its shorter leverage over
//     the front edge), while the outlines lie three quarter turns apart: wherever that sweep opens one variant, the
//     others stand at least 1.9 cm outside their own outlines.
//   - A slow or part lift, the log at its tipping point, comes in one variant at a time: the nearer the nose, the
//     harder the slab bears on it and the farther out its tipping point (6 to 12 cm apart from one variant to the
//     next), and the variant that bears harder needs the higher lift. Where a log makes one variant lift slowly, the
//     lighter ones lift all the way to below their outlines and the heavier ones do not lift.
//   - What is not ruled out: a board laid under one nose and the jack then wound opens only that variant, but a player
//     who lays the board under each nose in turn and winds the jack each time passes every variant's answer, a search
//     over two things (where the board lies and how far the jack is wound).
//
// Why it is built so. A carried piece cannot take a clicked joint of its own with it in this core (carried, a jack's
// head on its slide fell where it stood, and both flew 3 m when the base was set down), so the jack stays where it
// stands and the board comes to it: the saddle's back end lifts the slab directly, which is the decoy, and its front
// part, clear of the slab, is the fulcrum, long enough to reach under every variant's nose, its screw under its middle.
// A carried piece is set down level and centred where it is aimed, so a plank on a fulcrum always lies with its middle
// over it (Gate and windlass): the lever's near half must have somewhere to go past the point it lifts. So the dog's
// nose stands out in front of the slab and the board runs along the slab's front under it, free above; laid in under
// the slab, the rising board would bear on the slab's underside at its far tip, as far from the fulcrum as the weight.
// The variants differ in where the nose stands out, not only in how high the outline floats: when they differed only in
// the outline, one lever laid and the crank swept passed through every variant's answer, and so did a push or the log's
// place. The nose is a thin bar (1 cm deep across the board), so it bears on the board at one point and the board does
// not roll under it; a deeper nose, tilting with the slab, bore on the board's edge, rolled it and shed the log. It is
// narrow along the board too (2 cm), and the board only 12 cm wide, so that a board turned on the saddle still lies
// under one nose at most (above). The board and the slab are slick (friction 0), so the nose slides freely across the
// board as the slab turns about its hinge: with ordinary friction there the slab stopped part way wherever the log lay
// within 15 cm of its tipping point, and a sweep of the log passed through every outline. The log and the saddle are
// rough (1.4, 1.6), so against the slick board they still grip as wood and iron do. The board is damped as it turns
// (angular damping 6), and the log is hewn, sixteen-sided: undamped, the slick lever slammed down and the log slid
// along the board and off its end, and a round log (32 sides) under the nearest nose crept off the board's side in
// seconds. The slab is flush with its kerb, and the pocket fits the saddle, so packing has no footing. The board's far
// end landing on the floor sets the height, not the slab's weight; the log beats each slab well inside the board's far
// half. The jack's slide has its limits a centimetre past its first and last stops: standing at its bottom stop on its
// limit, the loaded lever crept 5 mm a minute (as Gate and windlass found for a load pressed against a slide's limit).
// The hook hangs on a guide under the chain, so the chain only pulls it up, and the eye rising under it pushes it up.
// The log lies along the front of the room, as the board does once laid, so it goes on lying along the board; turned
// across, it rolls off the tilting board.
//
// Built so:
//   - The jack alone lifts the front edge 0.89, 1.93, 2.96 and 4.02 cm at its third to sixth quarter turns; a seventh
//     is refused.
//   - The lever, the board centred on the saddle under the nose and the log 95 cm out, for 0 to 6 quarter turns: v0
//     6.09 cm (at 1 to 4 the board cannot be set under its nose, which it meets), 10.46, 11.33; v1 6.13, 7.19, 8.26,
//     9.32, 10.40, 11.50, 12.57; v2 4.59, 6.00, 7.40, 8.80, 10.22, 11.63, 13.04.
//   - Its windows: the board's middle anywhere across the saddle and the log 65, 80, 95 or 110 cm out: v0 5.73 to 6.46
//     cm, v1 8.84 to 9.79, v2 12.23 to 13.87, against outlines 1 cm either way; every such lay opens its variant.
//   - Its slack within a variant: v1 also opens at two or four quarter turns with the board at the saddle's edge or
//     middle, and at others with the board pushed (at none to two with it pushed 20 or 30 cm toward the nose, at up to
//     six with it pushed 30 cm away); v2 at five with the board at the saddle's edge, or as few as two with it pushed
//     30 cm toward the nose; v0 only unwound, pushed or not. And a log right at its tipping point can carry the slab
//     slowly through its own outline from a higher stop (in v1 at four and six quarter turns).
//   - With the board under a variant's own nose, 0 to 6 quarter turns wound first, the board at the middle or either
//     edge of the saddle, pushed up to 30 cm either way, the log 30 to 110 cm out, no lay opens two variants, and where
//     one opens, the others stand at least 1.89 cm outside their outlines. The board laid square at any variant's nose,
//     between them or anywhere from 5 to 65 cm out, the jack wound before or after, opens a variant only under that
//     variant's own nose, and elsewhere the slab rises no higher than the jack's own 4.03 cm.
//   - The board turned at any angle through a half turn, its line crossing the dog's anywhere from 5 cm behind the
//     slab's face to 80 cm out, its middle over the saddle's middle or either edge, pushed up to 30 cm either way along
//     its length, the jack at any of its stops as it goes down, the log 55 to 95 cm out along it, lying as it came or
//     turned along the board, and then the jack swept to its top and back: no lay that would bring the board within
//     4 cm of two noses opens any variant, and wherever the settled board lies within 3 cm of two noses, it has slid
//     off the saddle to the floor or lies on the slab. A turned board opens a variant only within 30 degrees of
//     square, and never two; and a board more than 3 cm from a variant's nose never lifts its slab past 4.08 cm.
//   - These plans open nothing: the lever laid 12 cm out and the crank clicked four times; the board pushed 20 or 30 cm
//     before the log; the jack at its top with the log 45 or 50 cm out.
//   - Packing: the brick, the short plank, the board and the log, turned two ways, with the jack at 4 to 6 quarter
//     turns, on the floor under and beside the nose and at the kerb's face, on the saddle, in the pocket and on the
//     slab's edge, and the jack then wound right down and up again, open no variant; packing holds the slab 3.6 cm up
//     at most as the jack goes down (the log under the nose), no higher than the jack alone, and the jack then lifts it
//     4.25 cm at most.
//   - The decoy levers: the short plank on the saddle under the nose at 0, 3 or 6 quarter turns, at either edge or the
//     middle, the log on it: the slab only where the jack's own lift puts it. The board under the nose with nothing,
//     the brick, the short plank or both on its far end: nothing, or the jack's own lift. The board on the log, set
//     about the dog, goes down on the log at times, never under the nose. The board on the brick, or the brick on the
//     short plank, past the dog: nothing moves.
//   - The hoist: the hook's tip stops 7.0 cm over the eye in every variant; left right down, each answer still opens.
//   - Left alone for 60 s, nothing moves 0.01 mm. Opened, over 180 s the slab and the board move under 0.01 mm.
//   - Not waiting for the room: each answer with 6, 12 or 30 steps between actions opens its variant, and v0's and v2's
//     with 1 (v1's board is refused while the saddle and the slab still rise).

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const P = {
  G: 0.25, // the kerb's top, the slab's underside at rest
  TS: 0.06, // the slab's thickness
  D: 0.7, // the slab's depth, hinge to front face
  SW: 0.9, // the slab's width
  SLAB_KG: 75,
  XJ: 0.27, // the jack's axis
  XL: -0.28, // the lifting dog's middle
  ARM_UP: 0.4, // the dog's arm's underside over the slab's underside: out of the lever's reach
  NOSE_T: 0.01, // the nose's depth across the board: thin, so it bears on the board at one point
  NOSE_W: 0.02, // the nose's width along a square board: narrow, so a board turned across lies under no more of it
  GAP: 0.02, // between the jack's saddle and the slab at the start
  STOPS: 6, // the jack's crank: quarter turns, a centimetre each
  SADDLE: [0.1, 0.04, 0.7] as Vec3, // across, thick, long: its back 5 cm in the pocket, the rest a fulcrum under every nose
  SADDLE_KG: 20, // heavy, so its contacts are stiff under the lever
  BOARD: [2.4, 0.05, 0.12] as Vec3, // the shelf's board: long, thick, wide; narrow, so even turned it lies under one nose
  BOARD_KG: 13.5,
  LOG_R: 0.19, LOG_L: 0.55, LOG_KG: 46, LOG_SIDES: 16, // the log: hewn, so it does not roll along a tilted board's width
  JACK_K: 2e6, JACK_C: 6e4, JACK_F: 6000, // the screw's motor: stiff, and far stronger than any load it meets
  HINGE_F: 0.5, SLAB_DAMP: 1, BOARD_DAMP: 6,
  // The board and the slab (its dog's nose) are slick, so the nose slides across the board freely; the log and the
  // saddle are rough, so against the slick board they still grip (friction is the mean of the two).
  SLAB_FR: 0, BOARD_FR: 0, SADDLE_FR: 1.6, LOG_FR: 1.4,
};

const ZH = -2.2; // the hinge line, the slab's back edge
const ZF = ZH + P.D; // the slab's front face, flush with the kerb's

/**
 * Each version: how far out from the slab's front face the dog's nose stands (m), how high its foot stands over the
 * slab's underside (m), how many quarter turns the jack is wound, and how far over the front edge the outline floats
 * (m). The noses stand 24 and 25 cm apart, so the board (12 cm wide) lies under one at most, however it is turned on
 * the saddle. The nearer the nose, the harder the slab bears on it and the more turns its lever needs.
 */
interface Variant { reach: number; up: number; clicks: number; rise: number }
const VARIANTS: readonly Variant[] = [
  { reach: 0.59, up: 0.0389, clicks: 0, rise: 0.0613 },
  { reach: 0.35, up: 0.0600, clicks: 3, rise: 0.0932 },
  { reach: 0.10, up: 0.0973, clicks: 6, rise: 0.1306 },
];

const STONE = '#bdb5a6', SLAB = '#a59e90', IRON = '#5d6168', DARK = '#2e2724', OAK = '#b07f4e', TIMBER = '#8a6a4c';

/** A box between two corners. */
const box = (a: Vec3, b: Vec3, o: { color?: string; visualOnly?: boolean; unlined?: boolean } = {}): PartDef =>
  part.box([b[0] - a[0], b[1] - a[1], b[2] - a[2]], { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ...o });
/** A prism of `n` sides standing on local y = 0, radius r, height h. */
const prismY = (r: number, h: number, n: number, o: { at?: Vec3; color?: string } = {}): PartDef => {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / n;
    for (const y of [0, h]) pts.push([r * trig.cos(a), y, r * trig.sin(a)]);
  }
  return part.hull(pts, o);
};
/** A prism of `n` sides lying along x, radius r, length l, centred: a log that lies still. */
const prismX = (r: number, l: number, n: number, o: { at?: Vec3; color?: string } = {}): PartDef => {
  const pts: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / n;
    for (const x of [-l / 2, l / 2]) pts.push([x, r * trig.cos(a), r * trig.sin(a)]);
  }
  return part.hull(pts, o);
};
/** A ring drawn of short bars, round `c`, radius r, in the plane normal to x. */
const ringX = (c: Vec3, r: number, t: number, color: string): PartDef[] => Array.from({ length: 12 }, (_, i) => {
  const a = (2 * Math.PI * i) / 12;
  return part.box([t, t, (2 * Math.PI * r) / 12 + 0.004], { at: [c[0], c[1] + r * trig.sin(a), c[2] + r * trig.cos(a)], rot: [(-a * 180) / Math.PI, 0, 0], color, visualOnly: true });
});

export default defineRoom({
  id: 'cellar-slab',
  number: 184,
  title: 'Cellar slab',
  group: 'Levers and weights',
  abilities: ['combined-mechanisms', 'out-of-the-box'],
  goal: 'Raise the front edge of the cellar slab to its outline.',
  notes: 'The slab is hinged along its back edge and rests on its kerb. The jack\'s crank screws its saddle up a centimetre a quarter turn. The hoist\'s wheel lets its hook down on its chain and winds it up. The shelf\'s board, the short plank, the brick and the log can be carried; the tins cannot.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [0.5, 1.1], look: [-0.1, 0.75, -1.5] },
  variants: VARIANTS,
  solution: (v) => [
    ...(v.clicks ? [{ click: 'jack', times: v.clicks }] : []),
    { take: 'shelf board' },
    { put: 'shelf board', at: [P.XJ, P.G - P.GAP + 0.01 * v.clicks, ZF + v.reach] as Vec3, yaw: 90 },
    { take: 'log' },
    { put: 'log', on: 'shelf board', offset: [0.95, 0] as [number, number] },
  ],
  build(r, v) {
    const { G, TS, D, SW, XJ, XL, GAP } = P;
    const KW = 0.1, hx = SW / 2;

    // The kerb round the hatch: four stone walls the slab rests on, flush with it all round, the hatch dark inside.
    // A pocket in the front wall under the slab's front edge takes the jack's saddle, and nothing beside it.
    const pw = P.SADDLE[0] / 2 + 0.005, pd = 0.06, ph = 0.09;
    r.body({
      name: 'kerb', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        box([-hx, 0, ZF - KW], [XJ - pw, G, ZF]),
        box([XJ + pw, 0, ZF - KW], [hx, G, ZF]),
        box([XJ - pw, 0, ZF - KW], [XJ + pw, G - ph, ZF]),
        box([XJ - pw, G - ph, ZF - KW], [XJ + pw, G, ZF - pd]),
        box([-hx, 0, ZH], [hx, G, ZH + KW]),
        box([-hx, 0, ZH + KW], [-hx + KW, G, ZF - KW]),
        box([hx - KW, 0, ZH + KW], [hx, G, ZF - KW]),
        box([-hx + KW, 0, ZH + KW], [hx - KW, 0.004, ZF - KW], { color: DARK, visualOnly: true, unlined: true }),
        // the courses of the stonework, drawn on the front face
        ...[-0.25, 0.05].map((x) => box([x - 0.003, 0.02, ZF + 0.0005], [x + 0.003, G - 0.02, ZF + 0.002], { color: '#9d9586', visualOnly: true, unlined: true })),
        box([-hx + 0.02, G / 2 - 0.003, ZF + 0.0005], [XJ - pw - 0.02, G / 2 + 0.003, ZF + 0.002], { color: '#9d9586', visualOnly: true, unlined: true }),
      ],
    });
    // The hinges: iron knuckles behind the slab's back edge, on the line it turns about.
    const hinges = r.body({
      name: 'hinges', at: [0, G, ZH], fixed: true, color: IRON,
      parts: [-0.28, 0.28].flatMap((x) => [
        box([x - 0.06, -0.035, -0.035], [x + 0.06, 0.0, 0.0]),
        part.cylinder(0.018, 0.13, { at: [x, 0, 0], rot: [0, 0, 90], visualOnly: true }),
      ]),
    });

    // The slab, its origin at the middle of its front edge, underneath. On it, near the front, the lifting dog: a tall
    // riser, a high arm reaching out past the front edge, a thin drop bar from its end whose foot is the nose, an eye and
    // a ring on the arm for a hook. Only the nose comes within the lever's reach. The drop bar stands at the arm's outer
    // side, where the rising board bears on its foot.
    const nz = v.reach, ny = v.up;
    const armY = P.ARM_UP; // the arm's underside, over the slab's underside
    const eyeZ = nz - 0.04, eyeTop = armY + 0.11;
    const slab = r.body({
      name: 'slab', at: [0, G, ZF], mass: P.SLAB_KG, color: SLAB, friction: P.SLAB_FR, angularDamping: P.SLAB_DAMP,
      parts: [
        part.box([SW, TS, D], { at: [0, TS / 2, -D / 2] }),
        box([XL - 0.035, TS, -0.12], [XL + 0.035, armY, -0.02], { color: IRON }),
        box([XL - 0.03, armY, -0.125], [XL + 0.03, armY + 0.02, nz + P.NOSE_T / 2], { color: IRON }),
        box([XL - 0.03, ny, nz - P.NOSE_T / 2], [XL - 0.03 + P.NOSE_W, armY, nz + P.NOSE_T / 2], { color: IRON }),
        box([XL - 0.007, armY + 0.02, eyeZ - 0.035], [XL + 0.007, eyeTop, eyeZ + 0.035], { color: IRON }),
        ...ringX([XL, eyeTop - 0.02, eyeZ], 0.045, 0.012, '#4a4d54'),
        // the hinge straps over the back of the slab
        ...[-0.28, 0.28].map((x) => box([x - 0.04, TS, -D - 0.005], [x + 0.04, TS + 0.006, -D + 0.22], { color: IRON, visualOnly: true })),
        // tooling on the stone
        ...[-0.2, 0.2].map((x) => box([x - 0.002, TS, -D + 0.04], [x + 0.002, TS + 0.001, -0.04], { color: '#958e81', visualOnly: true, unlined: true })),
      ],
    });
    r.hinge(hinges, slab, { at: [0, G, ZH], axis: [-1, 0, 0], limits: [-0.02, 1.0], friction: P.HINGE_F });

    // The screw jack before the slab: a long saddle on its screw reaches back into the pocket, under the slab's front
    // edge, and forward under every variant's nose. The crank on the gearbox's side screws it up a centimetre a quarter
    // turn.
    const [sx, sy, sz] = P.SADDLE;
    const zs = ZF - 0.05 + sz / 2; // the saddle's middle, its back end 5 cm into the pocket
    const zc = zs; // the screw, under the saddle's middle
    const s0 = G - GAP - sy / 2; // the saddle's middle at the start
    const colTop = s0 - sy / 2 - 0.07;
    const housing = r.body({
      name: 'jack', at: [XJ, 0, zc], fixed: true, color: '#6f7c8c',
      parts: [
        box([-0.12, 0, -0.1], [0.12, 0.04, 0.14]),
        part.cylinder(0.06, colTop - 0.03, { at: [0, (colTop + 0.03) / 2, 0] }),
        box([0, 0.07, -0.05], [0.075, 0.17, 0.05]),
      ],
    });
    const crankAt: Vec3 = [XJ + 0.09, 0.12, zc];
    const crankBody = r.body({
      name: 'crank', at: crankAt, mass: 1, role: 'worked',
      parts: [part.cylinder(0.045, 0.03, { rot: [0, 0, 90] })],
    });
    const crank = r.hinge(housing, crankBody, {
      at: crankAt, axis: [1, 0, 0], stops: Array.from({ length: P.STOPS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 30, maxForce: 200,
      handle: { name: 'jack', at: [0.015, 0, 0], normal: [1, 0, 0] },
    });
    const saddle = r.body({
      name: 'saddle', at: [XJ, s0, zs], mass: P.SADDLE_KG, role: 'worked', friction: P.SADDLE_FR, color: IRON,
      parts: [
        part.box([sx, sy, sz]),
        part.cylinder(0.032, 0.12, { at: [0, -sy / 2 - 0.06, zc - zs], color: '#8d949c', visualOnly: true }),
        ...Array.from({ length: 11 }, (_, i) => ((i - 5) * (sz - 0.06)) / 10).map((z) => box([-sx / 2, sy / 2, z - 0.004], [sx / 2, sy / 2 + 0.002, z + 0.004], { color: '#474a50', visualOnly: true, unlined: true })),
      ],
    });
    const screw = r.slide(housing, saddle, {
      at: [XJ, s0, zs], axis: [0, 1, 0], limits: [-0.01, 0.01 * P.STOPS + 0.01], stiffness: P.JACK_K, damping: P.JACK_C, maxForce: P.JACK_F,
    });
    r.couple(crank, screw, 0.01 / (Math.PI / 2));

    // The chain hoist under the ceiling beam, over the dog: each quarter turn of its wheel lets the hook down 27 cm,
    // and at the last its tip hangs 7 cm over the ring. The hook rides a guide, so the chain only ever pulls it up.
    const beamZ = ZF + eyeZ + 0.01, beamY = 2.78;
    const blockY = beamY - 0.24;
    const hoist = r.body({
      name: 'hoist', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        box([-3, beamY - 0.08, beamZ - 0.07], [3, beamY + 0.08, beamZ + 0.07]),
        box([XL - 0.08, blockY - 0.12, beamZ - 0.07], [XL + 0.08, blockY + 0.12, beamZ + 0.07], { color: '#b9473a' }),
        box([XL - 0.01, blockY + 0.12, beamZ - 0.01], [XL + 0.01, beamY - 0.08, beamZ + 0.01], { color: IRON, visualOnly: true }),
      ],
    });
    const wheelAt: Vec3 = [XL, blockY, beamZ + 0.09];
    const wheel = r.body({
      name: 'hoist wheel', at: wheelAt, mass: 6, role: 'worked', angularDamping: 10,
      parts: [
        part.cylinder(0.11, 0.022, { rot: [90, 0, 0] }),
        ...[0, 60, 120].map((a) => part.box([0.2, 0.012, 0.012], { at: [0, 0, 0.012], rot: [0, 0, a], color: IRON, visualOnly: true })),
      ],
    });
    const PAY = 0.27, HOOK_STOPS = 5;
    const wind = r.hinge(hoist, wheel, {
      at: wheelAt, axis: [0, 0, 1], stops: Array.from({ length: HOOK_STOPS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 400, damping: 120, maxForce: 60,
      handle: { name: 'hoist', at: [0, 0, 0.012], normal: [0, 0, 1] },
    });
    const hookLow = G + eyeTop + 0.07; // the hook's tip at its lowest
    const eye0 = hookLow + 0.13 + PAY * HOOK_STOPS; // the hook's eye at its highest
    const hook = r.body({
      name: 'hook', at: [XL, eye0, beamZ], mass: 1.5, role: 'cargo', color: IRON, linearDamping: 2, angularDamping: 2,
      parts: [
        box([-0.015, -0.1, -0.015], [0.015, 0, 0.015]),
        box([-0.015, -0.13, -0.015], [0.055, -0.1, 0.015]),
        box([0.035, -0.1, -0.012], [0.055, -0.07, 0.012], { visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [0, 0.01, 0], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.slide(hoist, hook, { at: [XL, eye0, beamZ], axis: [0, 1, 0], limits: [-PAY * HOOK_STOPS, 0], friction: 1 });
    r.cable({ points: [[hoist, [XL, blockY - 0.12, beamZ]], [hook, [XL, eye0 + 0.02, beamZ]]], drum: { joint: wind, radius: -PAY / (Math.PI / 2) } });

    // The shelf on the left wall: an oak board on two iron brackets, three tins standing on it.
    const shelfY = 1.1, wallX = -3;
    const [bl, bt, bw] = P.BOARD;
    r.body({
      name: 'brackets', at: [wallX, 0, -1.0], fixed: true, color: IRON,
      parts: [-0.8, 0.8].flatMap((z) => [
        box([0, shelfY - 0.03, z - 0.02], [0.2, shelfY, z + 0.02]),
        box([0, shelfY - 0.3, z - 0.02], [0.02, shelfY, z + 0.02]),
        part.box([0.02, 0.3, 0.03], { at: [0.09, shelfY - 0.15, z], rot: [0, 0, 34], visualOnly: true }),
      ]),
    });
    const bx = wallX + bw / 2 + 0.005;
    r.body({
      name: 'shelf board', at: [bx, shelfY + bt / 2, -1.0], mass: P.BOARD_KG, carry: true, friction: P.BOARD_FR, angularDamping: P.BOARD_DAMP, color: OAK,
      parts: [part.box([bw, bt, bl])],
    });
    ['#c7462f', '#3f6fa6', '#d9b23a'].forEach((c, i) => {
      const h = 0.12 + 0.02 * i;
      r.body({
        name: `tin ${i + 1}`, at: [bx, shelfY + bt + 0.001, -1.7 + i * 0.6], mass: 0.6, friction: 0.6, color: c, angularDamping: 2, linearDamping: 0.5,
        parts: [prismY(0.055, h, 16), part.cylinder(0.057, 0.012, { at: [0, h - 0.006, 0], color: '#c9ccd1', visualOnly: true })],
      });
    });

    // The loose things on the floor.
    r.body({
      name: 'short plank', at: [-1.25, 0.025, -0.75], rot: [0, 12, 0], mass: 4.5, carry: true, friction: 0.7, color: '#c49a64',
      parts: [part.box([0.8, 0.05, 0.18])],
    });
    r.body({
      name: 'brick', at: [-0.85, 0.0325, -0.4], rot: [0, -20, 0], mass: 3.2, carry: true, friction: 0.7, color: '#b5523b',
      parts: [part.box([0.215, 0.065, 0.103])],
    });
    r.body({
      name: 'log', at: [1.95, P.LOG_R, -0.35], mass: P.LOG_KG, carry: true, friction: P.LOG_FR, color: '#8a6440', angularDamping: 1,
      parts: [
        prismX(P.LOG_R, P.LOG_L, P.LOG_SIDES),
        ...[-1, 1].map((e) => part.cylinder(P.LOG_R - 0.03, 0.004, { at: [e * (P.LOG_L / 2 + 0.002), 0, 0], rot: [0, 0, 90], color: '#cfa871', visualOnly: true, unlined: true })),
      ],
    });

    // A barrel and two crates along the back wall, for the scene.
    r.body({
      name: 'barrel', at: [2.45, 0, -2.1], fixed: true, color: '#9a6b42',
      parts: [prismY(0.28, 0.82, 20), ...[0.12, 0.7].map((y) => part.cylinder(0.285, 0.04, { at: [0, y, 0], color: IRON, visualOnly: true }))],
    });
    r.body({
      name: 'crates', at: [1.45, 0, -2.15], fixed: true, color: '#c8a36b',
      parts: [box([-0.3, 0, -0.25], [0.3, 0.5, 0.25]), box([-0.2, 0.5, -0.2], [0.2, 0.84, 0.2], { color: '#b8915b' })],
    });

    // The outline: the slab turned about its hinge until its front edge has risen v.rise.
    const ang = trig.asin(v.rise / D);
    r.goal(r.outline(slab, { at: [0, G + D * trig.sin(ang), ZH + D * trig.cos(ang)], rot: [(-ang * 180) / Math.PI, 0, 0], vertical: 0.01, angle: 2 }));
  },
});
