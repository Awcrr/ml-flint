//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sledge and winch: a heavy sledge at the foot of a stone slope carries a winch and a crate, and has to go up to the
// top.
//
// The slope rises 0.85 m over 3.6 m (13 degrees) toward the back of the room, between two timber rails 3.2 m apart that
// run on across an iron deck at the top. The deck lies 5 cm below the slope's crest, a step down, and has an iron kerb
// across its back 1.48 m from the crest. Two iron dividers, pointed at the front, run 0.65 m forward from the kerb and
// make the top three stalls, each 0.9 m wide: one against the left rail, one in the middle, one against the right rail.
// The sledge (110 kg, 1.3 by 0.8 m, on iron runners turned up at the bow and square at the tail) stands at the foot of
// the slope, a winch near its bow and a 50 kg crate on its deck behind the winch. The winch's drum winds in or pays out
// 1.15 m of cable a click (six clicks out from where it starts, two in), and pulls up to 1,500 N. The cable ends in a
// hook, which starts in an eye on the crate's face, the cable a metre slack. Posts stand all round, alike, each with an
// eye a hook goes in: one at the top behind the kerb, in line with the middle stall, and five up each side on ledges
// outside the rails, from a little ahead of the sledge's bow to the last, level with the kerb's face. A hook goes into
// an eye however it is carried, and hangs pointing into it, the way the eye faces. To the left, beside the middle of the
// slope, a trestle hangs a pulley from its crossbar; a rope made fast at the trestle's foot runs over it and ends in a
// hook, its slack coiled on the floor. The sledge's outline is in one of the stalls, square against the kerb: the left
// one in v0, the room as built.
//
// The crux: the winch can haul its own sledge. A winch hauls whatever its hook is in toward itself; hooked to something
// that cannot move, it hauls itself there instead. Paid out three clicks (from the foot the hook reaches the top post
// and the last side posts only then), the hook carried up to the eye of the post that pulls into the outline's stall,
// and wound in four clicks, the winch drags the sledge up the slope, crate and all (it takes about 920 N of the 1,500),
// over the step and into its stall against the kerb. In v0 that post is the last on the left: its pull drags the sledge
// into the left rail, up along it and into the corner of the rail and the kerb. Nine actions.
//
// The trap is the winch's own load. The hook is in the crate, so the winch drags the crate: 0.30 m along the deck at
// the first click and 0.40 m at the second, where it fetches up against the winch's cheeks. The pull is between two
// things on the sledge, and the sledge stays where it is. The room then offers things to pull the sledge with, and each
// fails for a reason in plain sight.
// - The lower side posts, a near miss by degrees. Hooked to one, the sledge is dragged sideways into the rail and up
//   along it until its winch is nearly abeam the post, and stalls there against the rail: the lowest post leaves its
//   bow 3.18 m short of the kerb, the next 2.50, the third 1.80 and the fourth 1.37, at the crest. Each post up is
//   closer, and each wants more cable paid out to reach (one click for the lowest two, two for the next two, three for
//   the last and the top), so the next always looks like the way on. A post beside the slope can only pull the sledge
//   across it.
// - The pulley on its frame. The winch's hook goes in the rope's hook, and winding then hauls on the rope over the
//   pulley to the trestle's foot: the sledge is dragged toward the trestle, 0.64 m to the left at the foot, slewed 28
//   degrees, and stalls. The pulley turns the pull, but toward the trestle, which stands beside the slope.
// - The coiled rope. Its hook reaches 2 m from the pulley: the four lower posts on the left and the floor round the
//   trestle, nothing on the sledge at the foot, nothing at the top. Set toward the top, its pale copy stops at the end
//   of the rope. Tied from the trestle to a side post it holds nothing, and the winch hooked into it there pulls as
//   that post does.
// - The false insight is the pulley again, as the way a winch hauls itself, by its line led out round something and
//   back: through the rope it does move the sledge, as nothing before it did, but toward the trestle.
// - The other two anchors at the top, the right side's last post and the top post, haul the sledge into their own
//   stalls, 2.4 m and 1.2 m beside the outline, and there it stays (see Variants).
// The answer's pieces are apart and in other use: the hook is holding the crate, on the sledge at the foot, and the
// post stands among ten like it. The sledge has no eye of its own, so the cable cannot be hooked back onto it.
//
// Variants. The outline is in the left stall in v0, the middle one in v1 and the right one in v2, and each is reached
// by a different pull. v0: three clicks out, the hook into the last left post's eye, beside the deck, four in, and the
// sledge is dragged sideways into the left rail and along it into the corner. v1: the same clicks to the top post
// behind the kerb, a straight pull up the middle into the middle stall. v2: the last right post, into the right corner.
// A player tells them apart by looking, at which stall the outline is in and which post pulls there; following one
// variant's answer in another puts the sledge in the wrong stall, 1.2 or 2.4 m beside the outline. And there it is held
// until a reset: its square tails have dropped over the step, which they cannot climb back, and the dividers stand
// either side of its bow, so whatever it is then hooked to it moves at most 0.25 m, sideways to a divider or back to
// the step. So no variant's answer opens another, and nothing passes through two: a sweep from one stall to the next,
// answer after answer without a reset, opens only the variant whose answer it starts with.
//
// Why it is built so. The sledge starts on the slope, not on the floor before it: pulled at an angle from the floor,
// its runners' noses rode up onto the slope sideways and slewed it 0.4 m off its line. A pull from a post abeam the bow
// slews the sledge too (45 degrees, from a post level with it), so the lowest side posts stand ahead of the bow and the
// trestle beside the middle of the slope, and every side pull is partly up the slope. The deck at the top is smoother
// than the stone (0.15 against 0.3 with the runners): there the cable's sideways pull squares the sledge onto its line.
// Three top posts 0.95 m apart along the kerb would let four actions take the sledge along the kerb from one to the
// next once it is up, so one sweep would open all three; hence the step and the stalls, and anchors that pull
// differently. The step is where the tails are 12 cm past it with the bow at the kerb, so the sledge is inside an
// outline (10 cm) only once they have dropped. The dividers run 0.65 m: at 0.45, a sledge in the middle stall pulled by
// a side post behind it yawed out of it (33 degrees) and back over the step, and at 0.5 with wider corner stalls one
// yawed out of a corner stall broadside; at 0.9 the points caught a sledge coming up from a side post. The stalls are
// 0.9 m wide: in a wider middle one, the sledge dropping over the step drifted 9 cm sideways and took seconds to
// square. The side posts stand where they leave the sledge low enough that the top post still squares it into the
// middle stall; a fourth post beside the deck left it at the crest, where the top post's pull caught its bow on a
// divider's point. The rails stand 24 cm high and their faces are smooth (0.2): on 14 cm rails the bow of a sledge
// dragged along the rail to the corner would ride up onto it at the crest, and against stone-rough rails the corner
// haul would take twice as long as the middle one. The cable's length is set so a haul's last click to the top post
// stalls 0.15 of a click short at the kerb (to a corner it reaches its stop), and the drum goes on pulling and holds
// the sledge in; and so the crate, wound in, fetches up just past a stop, where the drum gives up and slackens, since
// held at full pull against the crate the sledge would creep down the slope a millimetre a second. The sledge has no
// eye: a hook in a ring at its bow, the false insight of the winch pulling on itself, would drive the sledge back down
// the slope 0.7 m in 20 s, a closed loop the cable solve does not hold still. The winch's hook goes only into eyes, so
// the only anchors are the posts. The pull is 0.42 m above the runners: dragged into a rail at full pull, the sledge
// leans on it with 270 N m against the 700 that would tip it.
//
// Built so: left alone it stays shut, and opened by its solution in each variant it is still held 10 s later; no
// variant's solution opens another. Left alone a minute, nothing moves 0.03 mm. Solved and left two minutes, the
// sledge stays in (within 1.3 cm). In the trap the sledge shifts a centimetre as the crate fetches up, then 0.1 mm in
// three minutes. After the trap, the rope or any of the eight lower side posts, the answer still opens the room; the
// rope's hook in the crate's eye after a side post, then the answer, opens v0, and in v1 and v2 the rope holds the
// crate back and slews the sledge onto a divider's point, a reset; a Shift-click out and a Shift-click in leave the
// cable where it started, the sledge 0.9 or 1.3 m short, and one click more opens it. From each variant's answer, the
// hook paid out three or six clicks into any eye or the rope's hook and wound in moves the sledge at most 0.25 m, and
// it stays 1.07 m or more from any other outline; every order of the three anchors without a reset, paid out three or
// six clicks between, opens only the variant its first anchor answers.
//
// Which way a hook goes in an eye is no part of the puzzle. Every eye takes a hook however it is carried and hangs it
// pointing in (orient 'any'): taken from the crate the hook points along the slope.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

// The slope: up toward the back of the room, from its foot to its crest, then a level deck a step below the crest.
const FOOT = 2.3, CREST = -1.3, TOP = 0.85, BACK = -3.25;
const PITCH = trig.atan2(TOP, FOOT - CREST);
const HALF = 1.95; // the slope's half width, the ledges outside the rails included
// The rails: inner face, thickness, height over the crest, friction.
const RAIL_IN = 1.6, RAIL_T = 0.1, RAIL_H = 0.24, RAIL_F = 0.2;
const DROP = 0.05; // the deck lies this far below the slope's crest, a step down the sledge's square tails cannot climb
const KERB = CREST - 1.48, KERB_T = 0.14, KERB_H = 0.16; // the kerb across the top: its front face
const POST_Z = KERB - KERB_T - 0.07; // the top post
const SIDE_X = 1.83; // the side posts, on the ledges
const EYE_H = 0.45; // a post's eye over the surface it stands on
const POST = 0.1, POST_H = 0.62;
const EYE_OUT = POST / 2 + 0.02; // an eye's middle, out from its post's middle
const SIDE_ZS = [0.4, -0.3, -1.0, -1.6, KERB]; // the side posts, up each side: the last level with the kerb's face
// The dividers between the stalls: middle, thickness, depth from the kerb, height, and the length of the point.
const STALL = 0.575, STALL_T = 0.25, STALL_D = 0.65, STALL_H = 0.2, STALL_TIP = 0.2;

// The sledge: its origin at the middle of its runners' undersides.
const SL = 1.3, SW = 0.8; // length and width
const RUN_H = 0.1, DECK_T = 0.04, DECK_Y = RUN_H + DECK_T; // the deck's top
const DR = 0.12; // the winch drum's radius
const DRUM_Z = -0.45, DRUM_Y = DECK_Y + 0.16; // its axle, from the sledge's origin
const PER_CLICK = 1.15; // cable a click winds in or pays out
const CLICK = PER_CLICK / DR; // radians of drum a click
const PAYOUT = 6, WIND = 2; // clicks out and in from where it starts
const CRATE = 0.48, CRATE_D = 0.45, CRATE_Z = 0.345; // the crate: width and height, depth, middle
const SLEDGE_MASS = 110, CRATE_MASS = 50, DRUM_MASS = 20, PULL = 1500;
const HOOK_MASS = 6; // the winch's hook and the rope's
const Z0 = FOOT - 0.1 - SL / 2; // the sledge's origin where it starts, on the slope
const HOOK_OUT = 0.06; // a hook's eye, where its line is made fast, out from the eye it is in

// The frame to the left, its pulley, and the rope over it.
const FX = -2.9, FZ = -0.4; // the frame's middle
const FH = 1.15, PY = 0.95, PR = 0.08; // its crossbar's height, and its pulley's axle and radius
const ROPE_REACH = 2.0; // how far the rope's hook reaches from the pulley

const surface = (z: number) => (z >= FOOT ? 0 : z >= CREST ? (TOP * (FOOT - z)) / (FOOT - CREST) : TOP - DROP);
const DECK = TOP - DROP; // the deck's top

const TIMBER = '#8a6a50', TIMBER_DARK = '#5e4636', IRON = '#3d3f4a', IRON_LIGHT = '#6d7080', ROPE = '#c9b48a', CABLE = '#2f3138';
const STONE = '#b0a28c', STONE_DARK = '#958772', DECK_IRON = '#5f6270';

// The three stalls at the top: against the left rail, in the middle, against the right rail.
const STALL_XS = [-(RAIL_IN - SW / 2), 0, RAIL_IN - SW / 2];
interface Variant { stall: number }
const VARIANTS: readonly Variant[] = [{ stall: 0 }, { stall: 1 }, { stall: 2 }];
/** The eye that hauls the sledge into each stall: the left post level with the kerb, the top post, the right one. */
const ANCHORS: { x: number; z: number; out: [number, number] }[] = [
  { x: -SIDE_X, z: KERB, out: [1, 0] }, { x: 0, z: POST_Z, out: [0, 1] }, { x: SIDE_X, z: KERB, out: [-1, 0] },
];

/** An eye on a post's face, `out` the way it faces. */
const eyeAt = (x: number, z: number, out: [number, number]): Vec3 => [x + out[0] * EYE_OUT, surface(z) + EYE_H, z + out[1] * EYE_OUT];
/** Where a hook in that eye has its own eye. */
const hookIn = (e: Vec3, out: [number, number]): Vec3 => [e[0] + out[0] * HOOK_OUT, e[1], e[2] + out[1] * HOOK_OUT];
const yawOf = (out: [number, number]) => (trig.atan2(out[0], out[1]) * 180) / Math.PI;

/** A hook: its own eye at the origin, its shank running back along -z to the bill that goes in an eye. */
const hookParts = (accent: string): PartDef[] => [
  part.box([0.026, 0.026, 0.09], { at: [0, -0.012, -0.045] }),
  part.cylinder(0.022, 0.014, { rot: [0, 0, 90], color: accent, visualOnly: true }),
  part.box([0.026, 0.07, 0.026], { at: [0, -0.04, -0.09], visualOnly: true }),
  part.box([0.026, 0.026, 0.05], { at: [0, -0.07, -0.065], visualOnly: true }),
];

export default defineRoom({
  id: 'sledge-and-winch',
  number: 180,
  title: 'Sledge and winch',
  group: 'Pulleys and winches',
  abilities: ['out-of-the-box'],
  goal: 'Bring the sledge to its outline at the top of the slope.',
  notes: 'The winch winds its cable in onto its drum, and pays it out. The cable\'s hook goes in any eye: on a post, on the crate, or on the rope\'s hook. The rope is made fast at the foot of the frame and runs over the frame\'s pulley. The sledge\'s iron runners slide on the stone slope, and more easily on the iron deck at the top.',
  palette: 'twilight',
  size: [8, 3, 7],
  spawn: { at: [2.5, 3.1], look: [-0.4, 0.6, -1.0] },
  variants: VARIANTS,
  solution: ({ stall }: Variant) => [
    { click: 'winch', times: -3 },
    { take: 'hook' },
    { put: 'hook', at: eyeAt(ANCHORS[stall].x, ANCHORS[stall].z, ANCHORS[stall].out), rot: [0, yawOf(ANCHORS[stall].out), 0] as Vec3 },
    { click: 'winch', times: 4 },
  ],
  build(r, { stall }: Variant) {
    // The slope, stone; a timber rail along each side runs on along the top.
    const prism = (x0: number, x1: number, pts: [number, number][]): PartDef => part.hull(pts.flatMap(([z, y]) => [[x0, y, z], [x1, y, z]] as Vec3[]));
    const rail = (s: 1 | -1) => prism(s * RAIL_IN, s * (RAIL_IN + RAIL_T), [[FOOT, 0], [FOOT, RAIL_H], [CREST, TOP + RAIL_H], [BACK, TOP + RAIL_H], [BACK, 0]]);
    const tilt = (PITCH * 180) / Math.PI, run = trig.hypot(FOOT - CREST, TOP);
    const course = (t: number): PartDef => part.box([2 * HALF - 0.02, 0.004, 0.035], {
      at: [0, t * TOP + 0.002 / trig.cos(PITCH), FOOT - t * (FOOT - CREST)], rot: [tilt, 0, 0], color: STONE_DARK, visualOnly: true, unlined: true,
    });
    r.body({
      name: 'slope', at: [0, 0, 0], fixed: true, color: STONE, friction: 0.6,
      parts: [
        prism(-HALF, HALF, [[FOOT, 0], [CREST, TOP], [CREST, 0]]),
        ...Array.from({ length: Math.floor(run / 0.45) }, (_, i) => course((i + 1) * 0.45 / run)),
      ],
    });
    // The rails, a separate body for their inner faces worn smooth.
    r.body({ name: 'rails', at: [0, 0, 0], fixed: true, color: TIMBER_DARK, friction: RAIL_F, parts: [rail(-1), rail(1)] });
    // The top: an iron deck, smoother than the stone, a step below the crest, with an iron kerb across its back and two
    // iron dividers running forward from the kerb, pointed at the front, so the top is three stalls: against the left
    // rail, in the middle and against the right rail.
    const divider = (x: number): PartDef => part.hull([
      ...[DECK, DECK + STALL_H].flatMap((y) => [[x - STALL_T / 2, y, KERB], [x + STALL_T / 2, y, KERB], [x - STALL_T / 2, y, KERB + STALL_D - STALL_TIP], [x + STALL_T / 2, y, KERB + STALL_D - STALL_TIP], [x, y, KERB + STALL_D]] as Vec3[]),
    ], { color: IRON });
    r.body({
      name: 'top', at: [0, 0, 0], fixed: true, color: DECK_IRON, friction: 0.3,
      parts: [
        prism(-HALF, HALF, [[CREST, 0], [CREST, DECK], [BACK, DECK], [BACK, 0]]),
        part.box([2 * RAIL_IN, KERB_H, KERB_T], { at: [0, DECK + KERB_H / 2, KERB - KERB_T / 2], color: IRON }),
        divider(-STALL), divider(STALL),
        part.box([2 * HALF - 0.02, 0.004, 0.012], { at: [0, DECK + 0.002, CREST - 0.15], color: IRON, visualOnly: true, unlined: true }),
      ],
    });

    // The posts: one at the top behind the kerb, and five up each side on the ledges outside the rails, the last level
    // with the kerb's face, all alike, each with an eye a hook goes in.
    const posts: { name: string; x: number; z: number; out: [number, number]; ref?: BodyRef }[] = [
      { name: 'top post', x: 0, z: POST_Z, out: [0, 1] },
      ...SIDE_ZS.flatMap((z, i) => [
        { name: `left post ${i + 1}`, x: -SIDE_X, z, out: [1, 0] as [number, number] },
        { name: `right post ${i + 1}`, x: SIDE_X, z, out: [-1, 0] as [number, number] },
      ]),
    ];
    for (const p of posts) {
      const y = surface(p.z + POST / 2);
      p.ref = r.body({
        name: p.name, at: [p.x, y, p.z], fixed: true, color: TIMBER,
        parts: [
          part.box([POST, POST_H, POST], { at: [0, POST_H / 2, 0] }),
          part.box([POST + 0.02, 0.03, POST + 0.02], { at: [0, POST_H + 0.015, 0], color: IRON }),
          part.cylinder(0.035, 0.012, { at: [p.out[0] * EYE_OUT, surface(p.z) + EYE_H - y, p.out[1] * EYE_OUT], rot: [p.out[1] ? 90 : 0, 0, p.out[0] ? 90 : 0], color: IRON, visualOnly: true }),
        ],
      });
    }

    // The sledge: two iron runners turned up at the front, a deck with a bow beam and a headboard, and the winch near
    // the bow between two cheeks.
    const runner = (x: number): PartDef => part.hull([
      ...[x - 0.035, x + 0.035].flatMap((u) => [[u, 0, -SL / 2 + 0.1], [u, 0, SL / 2], [u, RUN_H, SL / 2], [u, RUN_H, -SL / 2]] as Vec3[]),
    ], { color: IRON });
    // The sledge stands on the slope at its foot, pitched with it: `on` takes a point from its frame to the room's.
    const cp = trig.cos(PITCH), sp = trig.sin(PITCH), y0 = surface(Z0);
    const on = ([x, y, z]: Vec3): Vec3 => [x, y0 + y * cp - z * sp, Z0 + y * sp + z * cp];
    const sledge = r.body({
      name: 'sledge', at: [0, y0, Z0], rot: [tilt, 0, 0], mass: SLEDGE_MASS, friction: 0, color: TIMBER,
      parts: [
        runner(-0.32), runner(0.32),
        part.box([SW, DECK_T, SL], { at: [0, RUN_H + DECK_T / 2, 0] }),
        ...[-1, 1].map((s) => part.box([0.04, 0.32, 0.3], { at: [s * 0.25, DECK_Y + 0.16, DRUM_Z], color: TIMBER_DARK })),
        part.box([SW, 0.3, 0.04], { at: [0, DECK_Y + 0.15, SL / 2 - 0.02], color: TIMBER_DARK }),
        ...[-1, 1].map((s) => part.box([0.03, 0.08, SL - 0.5], { at: [s * (SW / 2 - 0.015), DECK_Y + 0.04, 0.2], color: TIMBER_DARK })),
        part.box([SW, 0.12, 0.06], { at: [0, 0.1, -SL / 2 - 0.03], color: TIMBER_DARK }),
        ...[-0.2, 0, 0.2].map((x) => part.box([0.006, 0.003, SL - 0.02], { at: [x, DECK_Y + 0.0015, 0], color: TIMBER_DARK, visualOnly: true, unlined: true })),
        ...[-1, 1].map((s) => part.cylinder(0.025, 0.06, { at: [s * 0.3, DRUM_Y, DRUM_Z], rot: [0, 0, 90], color: IRON, visualOnly: true })),
      ],
    });
    const drum = r.body({
      name: 'winch', at: on([0, DRUM_Y, DRUM_Z]), rot: [tilt, 0, 0], mass: DRUM_MASS, role: 'worked', color: IRON_LIGHT,
      parts: [
        part.cylinder(DR, 0.42, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(DR + 0.04, 0.02, { at: [s * 0.2, 0, 0], rot: [0, 0, 90], color: IRON })),
        part.cylinder(DR + 0.008, 0.3, { rot: [0, 0, 90], color: CABLE, visualOnly: true }),
      ],
    });
    const stops = Array.from({ length: PAYOUT + WIND + 1 }, (_, i) => (i - PAYOUT) * CLICK);
    const wind = r.hinge(sledge, drum, {
      at: on([0, DRUM_Y, DRUM_Z]), axis: [1, 0, 0], stops, start: PAYOUT,
      stiffness: 200, damping: 200, maxForce: PULL * DR,
      handle: { name: 'winch', at: [0.3, 0, 0], normal: [1, 0, 0] },
    });

    // The crate on the deck behind the winch, an eye on its face toward the winch.
    const crateY = DECK_Y + CRATE / 2 + 0.002;
    const crateEye: Vec3 = [0, DRUM_Y + DR, CRATE_Z - CRATE_D / 2 - 0.02]; // in the sledge's frame
    const crate = r.body({
      name: 'crate', at: on([0, crateY, CRATE_Z]), rot: [tilt, 0, 0], mass: CRATE_MASS, friction: 0.7, color: '#b08a5a',
      parts: [
        part.box([CRATE, CRATE, CRATE_D]),
        ...[-0.13, 0.13].map((y) => part.box([CRATE + 0.01, 0.05, CRATE_D + 0.01], { at: [0, y, 0], color: '#8c6a42', visualOnly: true })),
        part.cylinder(0.035, 0.012, { at: [0, crateEye[1] - crateY, -CRATE_D / 2 - 0.006], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });

    // The winch's hook, in the crate's eye.
    const hookAt = on(hookIn(crateEye, [0, -1]));
    const hook = r.body({ name: 'hook', at: hookAt, rot: [tilt, 180, 0], mass: HOOK_MASS, carry: true, seatsOnly: true, color: IRON, parts: hookParts(IRON_LIGHT) });

    // The frame to the left: a trestle, its pulley hanging from the crossbar. The rope is made fast to a ring bolt in
    // the frame's foot, runs up over the pulley and ends in a hook, its slack lying coiled on the floor.
    const frame = r.body({
      name: 'frame', at: [FX, 0, FZ], fixed: true, color: TIMBER,
      parts: [
        ...[-0.45, 0.45].flatMap((dz) => [-1, 1].map((sx) => part.box([0.07, 1.22, 0.07], { at: [sx * 0.17, 0.58, dz], rot: [0, 0, sx * 16] }))),
        part.box([0.09, 0.09, 1.04], { at: [0, FH, 0] }),
        part.box([0.7, 0.04, 1.1], { at: [0, 0.02, 0], color: TIMBER_DARK }),
        part.box([0.02, FH - PY - 0.02, 0.05], { at: [0, (FH + PY) / 2, 0], color: IRON, visualOnly: true }),
        part.cylinder(PR, 0.035, { at: [0, PY, 0], rot: [90, 0, 0], color: IRON_LIGHT, visualOnly: true }),
        part.cylinder(0.025, 0.02, { at: [-PR, 0.05, 0], color: IRON, visualOnly: true }),
        // The slack's coil, on the floor clear of the foot, by the hook.
        ...[0, 1].flatMap((k) => Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * 2 * Math.PI, rr = 0.15 - 0.035 * k;
          return part.box([0.03, 0.028, 0.07], { at: [0.6 + rr * trig.cos(a), 0.014 + 0.028 * k, 0.35 + rr * trig.sin(a)], rot: [0, (-a * 180) / Math.PI, 0], color: ROPE, visualOnly: true });
        })),
      ],
    });
    const ropeYaw = 60, ropeHookAt: Vec3 = [FX + 0.42, 0.017, FZ + 0.12];
    const ropeHook = r.body({ name: 'rope', at: ropeHookAt, rot: [0, ropeYaw, 90], mass: HOOK_MASS, carry: true, color: IRON, parts: hookParts(ROPE) });
    const bolt: Vec3 = [FX - PR, 0.06, FZ], left: Vec3 = [FX - PR, PY, FZ], right: Vec3 = [FX + PR, PY, FZ];
    const d = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    r.cable({ name: 'rope line', points: [[frame, bolt], [frame, left], [frame, right], [ropeHook, ropeHookAt]], length: d(bolt, left) + d(left, right) + ROPE_REACH });

    // Seats: every post's eye, the crate's eye, and the rope hook's own eye, which takes the winch's hook. A hook goes
    // into an eye however it is carried, and hangs pointing into it: which way it goes in is no part of the puzzle.
    for (const p of posts) {
      r.seat({ name: `${p.name} eye`, body: p.ref, at: hookIn(eyeAt(p.x, p.z, p.out), p.out), rot: [0, yawOf(p.out), 0], accepts: [hook, ropeHook], attach: 'weld', orient: 'any' });
    }
    r.seat({ name: 'crate eye', body: crate, at: hookAt, rot: [tilt, 180, 0], accepts: [hook, ropeHook], attach: 'weld', holding: hook, orient: 'any' });
    const ry = (ropeYaw * Math.PI) / 180;
    r.seat({ name: 'rope eye', body: ropeHook, at: [ropeHookAt[0] + HOOK_OUT * trig.sin(ry), ropeHookAt[1], ropeHookAt[2] + HOOK_OUT * trig.cos(ry)], rot: [0, ropeYaw, 90], accepts: [hook], attach: 'weld', orient: 'any' });

    // The winch's cable, from the top of its drum to the hook: 0.85 of a click longer than it is from the drum to a
    // top post's eye with the sledge's bow against the kerb, so the last click of a haul there stalls 0.15 short and
    // goes on pulling (a haul into a corner reaches its stop and pulls on), and the crate wound in to the winch stalls
    // just past a stop, where the drum gives up and slackens.
    const from = on([0, DRUM_Y + DR, DRUM_Z]);
    const home = KERB + 0.06 + SL / 2; // the sledge's origin with its bow against the kerb
    const end = trig.hypot(hookIn(eyeAt(0, POST_Z, [0, 1]), [0, 1])[2] - (home + DRUM_Z), EYE_H - DRUM_Y - DR);
    r.cable({ name: 'cable', points: [[sledge, from], [hook, hookAt]], length: end + 0.85 * PER_CLICK, drum: { joint: wind, radius: DR } });

    r.goal(r.outline(sledge, { at: [STALL_XS[stall], DECK, home], horizontal: 0.1 }));
  },
});
