//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Arm and casting: hoist an iron casting up into its outline under the tip of a balanced arm, and keep the arm level.
//
// A timber arm swings freely on a post, two equal halves either side of the pivot, between stops 12 degrees
// either way; a bob under the pivot settles it towards level. At its tip hangs a sheave. The casting stands on
// the floor under it, too heavy to carry: a cable tied to its bail runs straight up over the sheave and
// straight back down to a hand winch bolted to the floor beside it, so both strands hang plumb. An open iron
// box hangs from the arm's other end, and a bench holds five iron blocks, of 12, 15, 18, 21 and 27 kg. A block goes
// down only in a place: back on the bench, in the box, or on the floor beside the casting. The casting and the
// blocks are all one iron on one square footprint, so height shows mass: the 15 kg block is a cube, the 12 kg one
// 14 cm tall and the 27 kg one 31 cm, and the casting stands as tall as the block of its mass. Empty, the arm hangs
// within half a degree of level.
//
// The obvious counterweight is the block that matches the casting. It tips the arm back onto its stop, and as
// the winch takes up, the tip comes down past level while the casting is still on the floor, onto its lower
// stop: the sheave carries both strands, the casting's weight and the winch's equal pull on the other one, so
// the tip is loaded with twice the casting's weight. Only blocks of twice its mass hold the arm level while the
// casting rises. Level, the casting comes into its outline after ten quarter turns.
//
// Variants: the casting weighs 15, 18 or 21 kg, and stands as tall as the square, the tall or the taller block.
// The five blocks make up each double one way only, always two blocks, never the one that matches the casting:
//     v0  15 kg casting, 17 cm   the low and the tall block         12 + 18 = 30
//     v1  18 kg casting, 20 cm   the square and the taller block    15 + 21 = 36
//     v2  21 kg casting, 24 cm   the square and the tallest block   15 + 27 = 42
// Every other set the box holds is 3 kg or more off, and the other variants' answers 6 kg or more, so with the
// casting hung the arm lies on a stop or leans at least 9 degrees, against the goal's third of a degree. No
// answer contains another, so filling the box a block at a time, or emptying it, passes through no other
// variant's answer. A player tells the variants apart by the casting's height against the blocks' (one stood in
// the place beside it shows it plainly), or by trying: with the casting hung, the arm leans to whichever end is
// heavier.
//
// How it is built. The box hangs on a hinge, so its load always acts at the arm's end wherever the blocks sit, and a
// block set in it welds into one of three places, so nothing creeps; each block's origin is at its foot, so a place
// takes any of them. The blocks go down only in places (seatsOnly): the five on the bench they start in, the box's
// three, and one on the floor beside the casting, far enough off that the casting rises clear of a block stood there.
// Set down loose, a block would rest on the arm itself, on its beam or its cap, and there it would be a counterweight
// at any lever arm, slid along it 2 cm at a time or set down again a little further on: one block so swept from the tip
// towards the box would pass every variant's balance in turn and open each, and a block put where the arm read level
// would answer with sets that are not the answer, without the two strands. With the blocks only in places, the
// counterweight is only ever whole blocks at the arm's end. The box's hinge is nearly free and the box damped in
// itself: friction in that hinge held the box a little off plumb, and through it the arm up to half a degree off level.
// The casting's bail is solid, so a block on the casting would fall off rather than add to its weight. The arm is heavy
// and has no body damping, and the casting only a little: damping a load the cable pulls on eats part of the pull, and
// the casting's tipped the loaded arm a sixth of a degree towards the box, so the arm is trimmed as much towards the
// tip (TRIM). The sheave's axle hangs 0.3 m below the pivot, which with the bob gives the loaded arm about 175 N m per
// radian back towards level under the 15 kg casting, and 195 and 215 under the 18 and 21 kg ones: the right blocks
// settle it within a fifth of a degree, and 3 kg too much or too little leans it 9.4 to 12 degrees, 6 kg or more onto a
// stop.
// The cable's two turns over the sheave are tied not to the arm but to the sheave's pin, a light body of its own
// (PIN_MASS) on a hinge through the cheeks that lets it turn only a hundredth of a radian, and the cap balances the box
// less the pin. The cable's solve goes by how a body has lately answered its pulls, and tied to the arm it would take
// the arm, held at its pivot, for 25 to 100 times as heavy as it is, on top of counting its hinge. With too heavy a set
// in the box and the casting wound up to its outline, the arm would lie on its upper stop yet never come to rest
// there: it would keep jumping off the stop, by up to 3.4 degrees, and the cable would let the casting drop and catch
// it again, bobbing it as much as 15 cm in and out of its outline without end, so that a wrong set looked nearly right
// and unable to settle. Tied to the pin, the solve meets the arm only through the pin's hinge, at its own mass: a few
// seconds after the last click a wrong set's arm lies on its stop moving under a tenth of a degree, the casting under
// 4 mm, and the right set's arm and casting come to rest too.
// The goal holds the arm within 0.35 degrees of level, much tighter than it needs for the blocks at rest, for play
// that changes the blocks while the arm still swings: blocks 3 kg off turn the loaded arm only slowly near level, and
// with a 2 degree band, timed changes would leave a wrong set turning round inside it for as long as 1.6 s, enough to
// open. The arm's hinge is damped (friction 200) for the same reason. The goal also wants the hand empty, which the
// answer never needs. The loaded arm is so slow that a block clicked in and out of the box in a steady rhythm weighs
// on it only for the share of the time it is in, any mass between two sets: one block so clicked would hold the arm
// level with sets that are not the answer and open every variant (27 kg in the box and the 12 kg block in for a
// quarter of every 0.7 s opens v0, three quarters of every 0.6 s v1). With the hand empty for the whole second, the box
// holds one set throughout. Swaps from the answer at rest, each block carried 6 or 12 frames and the two 0 to 1.5 s
// apart, hold a wrong set in the goal 0.13 s at most. The winch jogs the arm too, the casting's
// pull rising as it is wound and falling as it is let out: a click undone a few frames later kicks the arm a fifth of
// a degree or more. Clicked at a person's pace (undone a tenth of a second later at the soonest), that throws a wrong
// set out of the band sooner. The casting's height says less: the winch's drum stands as far short of its stop as its
// motor gives under the load, half a centimetre of cable, and the slow arm holds the casting a little lower for a
// while after quick winding, so the outline sits in the middle of where ten quarter turns leave the casting (HANGS)
// and allows 7 cm, and takes the casting turned any way on its cable.
//
// Played with its goal hidden. The casting's outline shows where it must hang, but not that the arm must be level: too
// heavy a set in the box brings the casting up through its outline with the arm on its upper stop, which looks nearly
// right. So the arm has a ghost too, level as it is built, judged within 0.35 degrees. Empty, the arm hangs 0.4 degrees
// off it, so the ghost is not met untouched; it asks the arm to be kept as it stands, and says nothing of which blocks,
// or that the winch's strand weighs on the arm too. The empty hand stays a check unseen: the answer never needs a block
// held, and it only stops a block clicked in and out in a rhythm from passing for a set.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.9; // the plane of the arm, the cable and the casting
const PY = 2.4; // the pivot on top of the post
const L = 1.2; // each half of the arm: pivot to sheave (towards -x), pivot to the box's hook (towards +x)
const STOP = (12 * Math.PI) / 180;
const HS = 0.3; // the sheave's axle, below the arm's centre line
const RS = 0.15; // the sheave's radius: the two strands hang 0.3 m apart
const XC = -(L + RS); // the casting's strand
const XW = -(L - RS); // the winch's strand
const SIDE = 0.17; // the casting's and every block's square footprint
const IRON = 15 / SIDE ** 3; // one iron for the casting and the blocks: a cube of it weighs 15 kg
/** How tall the casting or a block of this many kilograms stands on its footprint, so that height shows mass. */
const heightFor = ({ kg }: { kg: number }) => kg / (IRON * SIDE * SIDE);
// The blocks on the bench, front to back, the same in every variant.
const BLOCKS = [
  { name: 'low block', kg: 12 },
  { name: 'square block', kg: 15 },
  { name: 'tall block', kg: 18 },
  { name: 'taller block', kg: 21 },
  { name: 'tallest block', kg: 27 },
] as const;
type BlockName = (typeof BLOCKS)[number]['name'];
interface Variant {
  /** The casting, kg: as tall as the block of its mass. */
  casting: number;
  /** The only blocks that make up twice its mass. */
  answer: BlockName[];
}
const VARIANTS: Variant[] = [
  { casting: 15, answer: ['low block', 'tall block'] }, // 12 + 18 = 30
  { casting: 18, answer: ['square block', 'taller block'] }, // 15 + 21 = 36
  { casting: 21, answer: ['square block', 'tallest block'] }, // 15 + 27 = 42
];
const BAIL = 0.08; // the bail's bar, above the casting's top
const LIFT = 1.2; // the outline, above where the casting stands
// Where ten quarter turns really leave the casting, with the right blocks in, against LIFT: at rest 2 or 3 mm below in
// every variant, the winch's drum standing half a centimetre of cable short of its stop under the load; 8 s after the
// last click, however it was wound, 1.5 cm below to a millimetre above, the arm being slow to settle after quick
// winding. The outline sits in the middle of that.
const HANGS = -0.005;
const TAKE_UP = 0.52; // slack in the cable with the arm level: a little more than tipping it onto its upper stop takes up
const CLICKS = 10; // quarter turns of the winch that hang the casting in its outline with the arm level
const PER_CLICK = (TAKE_UP + LIFT) / CLICKS; // cable wound in by a quarter turn, about 17 cm
const WIND = PER_CLICK / (Math.PI / 2); // per radian: the drum's radius
const YD = 0.45; // the winch drum's axle
const XD = XW + WIND; // the drum's centre: the cable leaves its side straight up
const PAN_DROP = 1.45; // the box's floor, below its hook
const PAN_MASS = 12;
const ARM_MASS = 50;
// The sheave's pin, its own light body, which the cable's two turns over the sheave are tied to (see How it is built).
const PIN_MASS = 1;
const PIN_PLAY = 0.01; // radians the pin may turn in the cheeks either way: 1.5 mm at the sheave's rim
const KEEL = 0.42; // the bob, below the pivot
// N m the arm leans towards the tip, empty: as much as the casting's damping takes off the pull on the tip (see How it
// is built), so that with the right blocks in, the arm settles level. Empty, it hangs half a degree tip-down.
const TRIM = 0.5;

const TIMBER = '#b98352', DARK_TIMBER = '#8d5f3a', IRON_C = '#5d6168', IRON_DARK = '#3d3b3a', RUBBER = '#2f2c2b';
const BRASS = '#e8c34a', BOX = '#8a8f96';

/** Volume and volume-weighted centre (x) of a body's solid parts. */
function centre(parts: PartDef[]): { v: number; x: number } {
  let v = 0, x = 0;
  for (const p of parts) {
    if (p.visualOnly) continue;
    v += volume(p.shape);
    x += volume(p.shape) * p.at[0];
  }
  return { v, x: x / v };
}

export default defineRoom<Variant>({
  id: 'both-strands',
  number: 79,
  title: 'Arm and casting',
  group: 'Cranes and grippers',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Raise the casting into its outline, with the arm level.',
  notes: "The arm swings freely on its post between two stops. The cable is tied to the casting's bail and runs up over the sheave at the end over the casting and back down to the winch. The iron blocks on the bench go in the box hanging from the arm's other end, or one on the floor beside the casting, and nowhere else. The casting and the blocks are all one iron on one footprint, so taller ones are heavier.",
  palette: 'sunroom',
  size: [7, 3.4, 6],
  spawn: { at: [0.3, 2.1], look: [0.15, 1.25, Z] },
  variants: VARIANTS,
  solution: ({ answer }): SolutionStep[] => [
    // The two blocks in the box's outer places, then the winch wound.
    ...answer.flatMap((name, i): SolutionStep[] => [
      { take: name },
      { put: name, at: [L, PY - PAN_DROP, Z + (i ? 0.2 : -0.2)] },
    ]),
    { click: 'winch', times: CLICKS },
  ],
  build(r, { casting: castingKg }) {
    // The post, its yoke round the arm, and a stop bar under the arm with a rubber pad at each end, where the
    // arm comes to rest 12 degrees either way.
    const padX = 0.32, padTop = PY - padX * trig.sin(STOP) - 0.05 / trig.cos(STOP);
    const post = r.body({
      at: [0, 0, Z], fixed: true, color: DARK_TIMBER,
      parts: [
        part.box([0.5, 0.05, 0.5], { at: [0, 0.025, 0], color: IRON_DARK }),
        part.box([0.16, PY - 0.12, 0.16], { at: [0, (PY - 0.12) / 2, 0] }),
        part.box([0.2, 0.04, 0.2], { at: [0, PY - 0.14, 0], color: IRON_DARK }),
        ...[-1, 1].map((s) => part.box([0.12, 0.2, 0.02], { at: [0, PY - 0.04, s * 0.06], color: IRON_DARK, visualOnly: true })),
        part.cylinder(0.022, 0.2, { at: [0, PY, 0.04], rot: [90, 0, 0], color: IRON_DARK, visualOnly: true }),
        part.box([2 * padX + 0.1, 0.04, 0.05], { at: [0, padTop - 0.09, -0.08], color: IRON_DARK, visualOnly: true }),
        part.box([0.04, 0.12, 0.05], { at: [0, padTop - 0.13, -0.08], color: IRON_DARK, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.07, 0.07, 0.07], { at: [s * padX, padTop - 0.035, -0.07], color: RUBBER, visualOnly: true })),
      ],
    });

    // The arm: a timber beam, the sheave hanging at its tip, a bob under the pivot, and an iron cap at its
    // other end that the box hangs from. Its own weight balances the empty box about the pivot.
    const armParts: PartDef[] = [
      part.box([2 * L + 0.16, 0.1, 0.08], { color: TIMBER, visualOnly: true }),
      part.box([2 * L + 0.16, 0.06, 0.05], { color: TIMBER }),
      part.cylinder(0.05, 0.2, { at: [0, 0, 0.06], rot: [90, 0, 0], color: IRON_C, visualOnly: true }),
      // The bob, in front of the post on a rod from the pin.
      part.box([0.025, KEEL - 0.05, 0.025], { at: [0, -(KEEL - 0.05) / 2, 0.15], color: IRON_C, visualOnly: true }),
      part.cylinder(0.065, 0.11, { at: [0, -KEEL, 0.15], color: IRON_C }),
      part.cylinder(0.07, 0.015, { at: [0, -KEEL + 0.055, 0.15], color: IRON_DARK, visualOnly: true }),
      // The sheave's cheeks and wheel.
      ...[-1, 1].map((s) => part.box([0.1, HS + 0.06, 0.014], { at: [-L, -HS / 2 - 0.02, s * 0.04], color: IRON_C })),
      part.cylinder(RS, 0.05, { at: [-L, -HS, 0], rot: [90, 0, 0], color: BRASS }),
      ...[-1, 1].map((s) => part.cylinder(RS + 0.022, 0.012, { at: [-L, -HS, s * 0.026], rot: [90, 0, 0], color: '#d4ad35', visualOnly: true })),
      part.box([0.08, 0.11, 0.09], { at: [-L - 0.04, 0, 0], color: IRON_C, visualOnly: true }),
    ];
    // The cap: as much iron as brings the arm's centre of mass far enough towards the tip to balance the empty box, less
    // the sheave's pin, and lean it TRIM towards the tip.
    const c0 = centre(armParts);
    const xt = (-(PAN_MASS - PIN_MASS) * L - TRIM / 9.81) / ARM_MASS, capX = L + 0.05;
    const capV = (c0.v * (xt - c0.x)) / (capX - xt);
    armParts.push(part.box([capV / (0.11 * 0.09), 0.11, 0.09], { at: [capX, 0, 0], color: IRON_C }));
    const arm = r.body({ name: 'arm', at: [0, PY, Z], mass: ARM_MASS, role: 'cargo', color: TIMBER, parts: armParts, linearDamping: 0, angularDamping: 0 });
    r.hinge(post, arm, { at: [0, PY, Z], axis: [0, 0, 1], limits: [-STOP, STOP], friction: 200, maxForce: 2000 });
    // The sheave's pin through the cheeks, its own light body, which the cable runs over: see How it is built.
    const pin = r.body({
      name: 'sheave pin', at: [-L, PY - HS, Z], mass: PIN_MASS, role: 'cargo', color: IRON_DARK,
      parts: [part.cylinder(0.02, 0.11, { rot: [90, 0, 0] })],
    });
    r.hinge(arm, pin, { at: [-L, PY - HS, Z], axis: [0, 0, 1], limits: [-PIN_PLAY, PIN_PLAY], friction: 2, maxForce: 2000 });

    // The open iron box, hanging by its bail from a hook through the arm's end.
    const panW = 0.34, panD = 0.62, wall = 0.12, t = 0.025, floor = 0.03;
    const strapRise = PAN_DROP - wall - 0.07, strapRun = panW / 2 - 0.05;
    const strapLen = trig.hypot(strapRun, strapRise), strapTilt = (trig.atan2(strapRun, strapRise) * 180) / Math.PI;
    const box = r.body({
      name: 'box', at: [L, PY, Z], mass: PAN_MASS, role: 'fixed', color: BOX, friction: 0.8, angularDamping: 3,
      parts: [
        part.box([panW, floor, panD], { at: [0, -PAN_DROP - floor / 2, 0] }),
        ...[-1, 1].map((s) => part.box([panW, wall, t], { at: [0, -PAN_DROP + wall / 2, s * (panD / 2 - t / 2)] })),
        ...[-1, 1].map((s) => part.box([t, wall, panD], { at: [s * (panW / 2 - t / 2), -PAN_DROP + wall / 2, 0] })),
        ...[-1, 1].map((s) => part.box([0.03, strapLen, 0.016], {
          at: [s * (strapRun / 2 + 0.025), -PAN_DROP + wall + strapRise / 2, 0], rot: [0, 0, s * strapTilt], color: IRON_DARK, visualOnly: true,
        })),
        part.box([0.09, 0.035, 0.03], { at: [0, -0.075, 0], color: IRON_DARK, visualOnly: true }),
        part.box([0.03, 0.08, 0.03], { at: [0, -0.04, 0.055], color: IRON_DARK, visualOnly: true }),
        part.box([0.03, 0.08, 0.03], { at: [0, -0.04, -0.055], color: IRON_DARK, visualOnly: true }),
        part.cylinder(0.018, 0.14, { rot: [90, 0, 0], color: IRON_DARK, visualOnly: true }),
      ],
    });
    r.hinge(arm, box, { at: [L, PY, Z], axis: [0, 0, 1], limits: [-0.7, 0.7], friction: 2, maxForce: 2000 });
    for (const [i, dz] of [-0.2, 0, 0.2].entries()) {
      r.seat({ name: `box place ${i + 1}`, body: box, at: [L, PY - PAN_DROP + 0.002, Z + dz], radius: 0.14, attach: 'weld' });
    }

    // The bench and its blocks.
    const benchX = 2.05, benchZ = Z + 0.35, benchTop = 0.72;
    r.body({
      at: [benchX, 0, benchZ], fixed: true, color: DARK_TIMBER,
      parts: [
        part.box([0.55, 0.06, 1.0], { at: [0, benchTop - 0.03, 0], color: TIMBER }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, benchTop - 0.06, 0.06], { at: [sx * 0.21, (benchTop - 0.06) / 2, sz * 0.42] }))),
      ],
    });
    // Each block stands on its footprint, its origin at its foot, so any place takes any of them; the shortest at the
    // front. A block goes down only in a place, one on the bench, one in the box or the one beside the casting,
    // never loose on the arm, where it would be a counterweight slid to any lever arm.
    for (const [i, { name, kg }] of BLOCKS.entries()) {
      const at: Vec3 = [benchX, benchTop + 0.001, benchZ + 0.4 - i * 0.2];
      const block = r.body({
        name, at, mass: kg, carry: true, seatsOnly: true, color: IRON_C, friction: 0.8,
        parts: [part.box([SIDE, heightFor({ kg }), SIDE], { at: [0, heightFor({ kg }) / 2, 0] })],
      });
      r.seat({ name: `bench place ${i + 1}`, at, holding: block });
    }
    // On the floor beside the casting, clear of it as it rises, a place to stand a block against it.
    r.seat({ name: 'beside the casting', at: [XC - 0.3, 0.001, Z], radius: 0.2 });

    // The casting: an iron block on the blocks' footprint, as tall as the block of its mass, with a solid bail on top
    // that nothing set there rests on, the cable tied to the middle of its bar.
    const castingHeight = heightFor({ kg: castingKg });
    const casting = r.body({
      name: 'casting', at: [XC, castingHeight / 2 + 0.001, Z], mass: castingKg, color: IRON_C, friction: 0.7, linearDamping: 0.2, angularDamping: 2,
      parts: [
        part.box([SIDE, castingHeight, SIDE]),
        ...[-1, 1].map((s) => part.box([0.018, BAIL, 0.018], { at: [s * 0.06, castingHeight / 2 + BAIL / 2, 0], color: IRON_DARK })),
        part.cylinder(0.012, 0.14, { at: [0, castingHeight / 2 + BAIL, 0], rot: [0, 0, 90], color: IRON_DARK }),
      ],
    });

    // The winch: a drum between two cheeks on a base plate, its crank outside the front cheek.
    const frame = r.body({
      at: [XD, 0, Z], fixed: true, color: IRON_DARK,
      parts: [
        part.box([0.42, 0.04, 0.44], { at: [0, 0.02, 0] }),
        ...[-1, 1].map((s) => part.box([0.3, YD + 0.1, 0.03], { at: [0, (YD + 0.1) / 2, s * 0.17] })),
      ],
    });
    const drum = r.body({
      name: 'drum', at: [XD, YD, Z], mass: 6, role: 'worked',
      parts: [
        part.cylinder(WIND, 0.3, { rot: [90, 0, 0] }),
        ...[-1, 1].map((s) => part.cylinder(WIND + 0.035, 0.02, { at: [0, 0, s * 0.14], rot: [90, 0, 0], visualOnly: true })),
        part.cylinder(0.025, 0.12, { at: [0, 0, 0.2], rot: [90, 0, 0], color: IRON_DARK, visualOnly: true }),
      ],
    });
    const winch = r.hinge(frame, drum, {
      at: [XD, YD, Z], axis: [0, 0, 1], stops: Array.from({ length: CLICKS + 2 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 400, damping: 120, maxForce: 400 * WIND,
      handle: { name: 'winch', at: [0, 0, 0.26], normal: [0, 0, 1] },
    });

    // The cable: off the drum, up over the sheave (its two turns tied to the pin, not the arm), down to the casting's bail.
    const pts: Vec3[] = [[XW, YD, Z], [XW, PY - HS, Z], [XC, PY - HS, Z], [XC, castingHeight + BAIL, Z]];
    let path = 0;
    for (let i = 0; i + 1 < pts.length; i++) path += trig.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    r.cable({ points: [[r.room, pts[0]], [pin, pts[1]], [pin, pts[2]], [casting, pts[3]]], length: path + TAKE_UP, drum: { joint: winch, radius: WIND } });

    // The casting may hang turned any way on its cable, which nothing a player can do turns back, so its outline takes it
    // at any angle. And nothing in the hand, which the answer never needs, its blocks set down before the winch: the arm
    // is slow, so a block clicked in and out of the box in a steady rhythm weighs on it as a share of the block, any mass
    // between two sets, and holds it level with sets that are not the answer. With the hand empty the box keeps one set
    // for the whole second, and left alone, a wrong set carries the arm out of the goal's band within it.
    // The arm level is drawn, a ghost of it as built, and judged within 0.35 degrees of it, its pivot
    // where its hinge holds it.
    const handEmpty: Check = (s) => s.held() === null;
    const hung = r.outline(casting, { at: [XC, castingHeight / 2 + LIFT + HANGS, Z], vertical: 0.07, angle: 90 });
    r.goal(hung, r.outline(arm, { at: [0, PY, Z], angle: 0.35 }), handEmpty);
  },
});
