//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin davits: swing a lifeboat out over the ship's side between two davits that stand closer
// together than the boat is long.
//
// A bulwark 0.6 m high crosses the room; beyond it is the sea. Two davits stand in its line, 1.9 m apart: each a
// round post that turns in a collar on the bulwark, with an arm reaching 0.75 m from its top. From each arm's
// head a fall of fixed length hangs to a lifting ring on the boat. The rings are 1.9 m apart too, so the boat
// hangs inboard with both arms pointing at the deck, and arms and boat make a parallelogram that keeps the boat
// square to the bulwark whenever the two arms point the same way. A crank on each post turns its davit 15 degrees
// a click, up to two thirds of a turn either way. The boat hangs below the middle of the two arm heads, along the
// line between them, so the arms steer it. It is longer than the gap between the posts, so it can never go out
// broadside: it has to go out end first. An arm swung round the outside of its post carries its end of the boat
// out round that post, and the hull fetches up against it. An arm swung the inside way, its head passing through
// the gap between the posts, takes its end of the boat out through the gap and leaves the boat slanting across
// it, clear of both posts. Then the other arm goes the inside way too and the boat follows its first end out, to
// hang square to the side over the sea once both arms point the same way; turned on a click each, the two carry
// it along the side. Cranked round together, the arms close on each other, the falls splay and the boat would
// have to be lifted on them; the davits' gentle motors cannot do that, so the second crank stalls and the boat
// stays inboard until one arm has led its end out.
//
// A boom stands out a metre from the bulwark over the sea: a spar level with the boat's gunwale, on a stanchion on
// the rail. The boat cannot pass it. The variants differ in where it stands, and so in which arm has to lead, how
// far each turns and where the boat must hang, as its outline shows.
//     v0  the boom off to the left, beyond the left davit, where the boat never goes; the outline straight out from the
//         gap, both arms pointing straight out at the sea. Either arm leads a half turn (12 clicks) the inside way and
//         the other follows it a half turn.
//     v1  the boom in front of the left half of the gap, 15 cm in from the left davit; the outline to the right of
//         it, the boat hanging 53 cm along towards the right davit, both arms pointing out and 45 degrees towards
//         it (135 degrees from the deck). Only the right arm can lead. Led by the left, the boat's left end swings
//         out to the left, meets the boom a click short of straight out and stays there as the arm comes straight
//         out; pinned so, the boat cannot follow the right arm round, which stalls three clicks in. The right can
//         lead only with the left within a click of the deck. It leads a half turn, straight out; the left follows
//         9 clicks, its end against the boom for the last two; and the right swings on 3 more, past straight out,
//         which carries the boat along the side off the boom and square in its outline, 14 cm from the boom and
//         18 from the right davit.
//     v2  v1 mirrored: the boom before the right half of the gap; the left leads 12, the right follows 9, and the
//         left swings on 3.
// So the cranks take 12 and 12 clicks in v0, 9 and 15 in v1, 15 and 9 in v2, each solution 24 in all.
//
// No variant's solution opens another, and no plan opens both v1 and v2 without bringing the boat back in between.
// Played on another variant, a solution pins the boat against that variant's boom, or (v1's and v2's on v0) leaves it
// hanging out on its own side, 57 cm from v0's outline. v0, whose boat either arm may lead out, stands three clicks
// on each crank from both side answers: a side's solution and three on each crank opens it, and v0's, led by the arm
// a side variant needs, and three on each crank opens that one. v1 needs the right arm to lead with the left at home,
// v2 the left with the right at home, and whichever arm leads first pins the boat against the other variant's boom,
// where the other arm cannot lead until the first is cranked home again. So a plan that opens both swings the boat
// out, back and out again: the shortest found that opens all three takes 60 clicks (v1's solution, the left 2 back
// and the right 11 home, then the left 11, the right 9 and the left 3, which opens v0 on the way), against 72 for the
// three solutions one after another. A player tells the variants apart by looking, at where the boom stands and the
// outline hangs; or by trying, as an arm led towards the boom pins the boat against it, which cranking back undoes.
//
// The arms are 0.75 m long, which slants the boat as it crosses the gap: the hull passes the posts with 18 cm to spare.
// The cranks click 15 degrees; with the outline judged to 1.5 cm, which only both arms exactly right meet (a click off
// on either leaves the boat 10 cm out), random cranking rarely finds the way. Two thirds of a turn lets an arm swing on
// past straight out, as v1's right and v2's left do, and leaves no answer at a crank's end stop, where random cranking
// piles up.
// The boat is damped to stop swinging within a second or two. The motors give 25 N m: enough to lead one end out
// (that takes about 20), too little to lift the boat more than 12 cm on splayed falls or against a post, so a
// crank stalls as the hull meets a post and a fall never swings across a post. Against the boom a crank goes on
// to about straight out, its fall slanting and the boat lifted a few centimetres, before it stalls. A stiff motor
// holds each davit at its stop; a jammed boat can still drag the other davit round a click by its fall. Cranking
// back undoes everything, the crank turned last first.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const ZB = -2.0; // the bulwark's line: the deck is on +z, the sea on -z
const BULWARK_H = 0.6;
const PX = 0.95; // the davits stand at x = -PX and +PX
const POST_R = 0.065;
const POST_H = 2.6;
const ARM = 0.75; // from the post's axis to the block at the arm's head
const HEAD_Y = POST_H - 0.16; // where the fall leaves the block
const FALL = 1.2;
const RING_Y = HEAD_Y - FALL;
const CLICK = Math.PI / 12;
const RANGE = 16; // clicks either way from where the davit is built: two thirds of a turn
const STOPS = Array.from({ length: 2 * RANGE + 1 }, (_, i) => (i - RANGE) * CLICK);
// The boat: a double-ended hull, its two lifting rings PX either side of its middle.
const RING_UP = 0.13; // the rings stand this far above the gunwale
const TOP = 0.18, KEEL = -0.22; // the gunwale and keel, from the boat's origin
const BOAT_Y = RING_Y - RING_UP - TOP;
// Half the plan of the hull at the gunwale and at the keel: (along, across).
const GUNWALE: [number, number][] = [[1.15, 0], [1.0, 0.17], [0.75, 0.26], [0.4, 0.28]];
const KEEL_PLAN: [number, number][] = [[0.95, 0], [0.75, 0.1], [0.35, 0.13]];
const PAINT = '#f2f0ea', BAND = '#e2686f', WOOD = '#b98b5e', THWART = '#a0764c', DARK = '#3f4a52';
const SEA = '#4f8db0', CREST = '#8fc3da', COLLAR = '#e8eef2';

// The boom: a spar standing out from the bulwark over the sea, level with the boat's gunwale, on a stanchion on the
// rail.
const BOOM_Y = 1.0, BOOM_LENGTH = 1.0, BOOM_RADIUS = 0.045, STANCHION_RADIUS = 0.035;

/**
 * A variant: where the boom stands along the bulwark (x, metres), and how far round from the deck both arms point when
 * the boat hangs in its outline (clicks, + towards the right davit; 12 is straight out at the sea).
 */
interface Variant { boom: number; out: number }
const VARIANTS: Variant[] = [{ boom: -2.2, out: 12 }, { boom: -0.8, out: 9 }, { boom: 0.8, out: 15 }];

/** A half plan mirrored into the whole outline, at height y, scaled across and along by s. */
const plan = (half: [number, number][], y: number, s = 1): Vec3[] =>
  half.flatMap(([u, v]) => (v === 0 ? [[u, 0], [-u, 0]] : [[u, v], [u, -v], [-u, v], [-u, -v]]).map(([a, b]) => [a * s, y, b * s] as Vec3));

export default defineRoom<Variant>({
  id: 'through-the-davits',
  number: 122,
  title: 'Twin davits',
  group: 'Cranes and grippers',
  abilities: ['spatial-cognition', 'planning'],
  goal: 'Swing the boat out over the side, hanging square to the bulwark in its outline.',
  notes: 'Each crank turns its davit about its post, two thirds of a turn either way. Each davit\'s fall holds one end of the boat.',
  palette: 'harbour',
  size: [7, 3.3, 7],
  spawn: { at: [2.3, 0.7], look: [-0.35, 1.25, -2.3] },
  dressing: { rug: false },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    // Every click the inside way: left clicks on the left davit, right clicks on the right.
    const inside = ({ davit, clicks }: { davit: 'left' | 'right'; clicks: number }): SolutionStep =>
      ({ click: `${davit} davit`, times: davit === 'left' ? clicks : -clicks });
    // The arm on the side away from the boom leads a half turn, straight out at the sea; the other follows until its
    // end comes against the boom, and the first swings on to stand the same way, carrying the boat along the side off
    // the boom into its outline. In v0, with the boom out of the way, the left leads a half turn and the right follows.
    const pastStraightOut = Math.abs(variant.out - 12);
    if (variant.out < 12) {
      return [
        inside({ davit: 'right', clicks: 12 }),
        inside({ davit: 'left', clicks: variant.out }),
        inside({ davit: 'right', clicks: pastStraightOut }),
      ];
    }
    if (variant.out > 12) {
      return [
        inside({ davit: 'left', clicks: 12 }),
        inside({ davit: 'right', clicks: 24 - variant.out }),
        inside({ davit: 'left', clicks: pastStraightOut }),
      ];
    }
    return [inside({ davit: 'left', clicks: 12 }), inside({ davit: 'right', clicks: 12 })];
  },
  build(r, variant) {
    // The sea, painted on the floor beyond the bulwark and running in under it, with crests. The sea and its crests,
    // on the floor and on the wall, are slabs sunk deep in what they lie on with only their faces proud of it: drawn
    // paper-thin, their long edges would show through the bulwark in specks.
    const seaDepth = 0.1, crestDepth = 0.03;
    const crests: PartDef[] = [];
    for (let i = 0; i < 9; i++) {
      for (let k = 0; k < 3; k++) crests.push(part.box([0.5, crestDepth, 0.05], { at: [-3 + i * 0.75 + (k % 2) * 0.35, 0.006 - crestDepth / 2, ZB - 0.35 - k * 0.42], color: CREST }));
    }
    // On the wall the sea runs up to a horizon a little under eye height, either side of the door.
    const back = -3.425; // the panels' backs, just proud of the wall's rail
    const panel = 0.03, horizon = 1.45;
    for (let i = 0; i < 7; i++) {
      for (let k = 0; k < 4; k++) {
        const x = -2.9 + i * 0.75 + (k % 2) * 0.36;
        if (x < 1.6) crests.push(part.box([0.5 - k * 0.08, 0.018, 0.02], { at: [x, 0.3 + k * 0.3, back + panel + 0.003 - 0.01], color: CREST }));
      }
    }
    r.body({
      at: [0, 0, 0], fixed: true,
      parts: [
        part.box([6.96, seaDepth, 1.48], { at: [0, 0.003 - seaDepth / 2, ZB - 0.74], color: SEA }),
        part.box([5.3, horizon, panel], { at: [-0.77, horizon / 2, back + panel / 2], color: SEA }),
        part.box([0.36, horizon, panel], { at: [3.3, horizon / 2, back + panel / 2], color: SEA }),
        ...crests,
      ].map((p) => ({ ...p, visualOnly: true })),
    });

    // The bulwark, the ship's side, with a collar on its rail for each davit.
    const bulwark = r.body({
      name: 'bulwark', at: [0, 0, ZB], fixed: true,
      parts: [
        part.box([6.96, BULWARK_H, 0.12], { at: [0, BULWARK_H / 2, 0] }),
        part.box([6.96, 0.04, 0.2], { at: [0, BULWARK_H + 0.02, 0], color: WOOD }),
        ...[-PX, PX].map((x) => part.cylinder(0.1, 0.08, { at: [x, BULWARK_H + 0.08, 0], color: DARK, visualOnly: true })),
      ],
    });

    // A davit: a round post turning in its collar, an arm from its top with a brace under it, and a block at the
    // arm's head. It turns on the bulwark, so the two never touch; the boat meets only its post.
    const davit = (side: -1 | 1, name: string) => {
      const x = side * PX;
      const brace = trig.hypot(0.42, 0.5);
      const d = r.body({
        name, at: [x, 0, ZB], mass: 10, role: 'worked', friction: 0.4,
        parts: [
          part.cylinder(POST_R, POST_H - 0.66, { at: [0, (POST_H + 0.66) / 2, 0] }),
          part.box([0.07, 0.08, ARM + 0.06], { at: [0, POST_H - 0.04, ARM / 2] }),
          part.box([0.04, 0.04, brace], { at: [0, POST_H - 0.29, 0.25], rot: [-(trig.atan2(0.42, 0.5) * 180) / Math.PI, 0, 0] }),
          part.box([0.07, 0.09, 0.08], { at: [0, POST_H - 0.12, ARM], color: DARK }),
          part.cylinder(0.085, 0.06, { at: [0, POST_H - 0.02, 0], color: DARK, visualOnly: true }),
          part.cylinder(0.12, 0.04, { at: [0, 1.56, 0], color: COLLAR, visualOnly: true }),
        ],
      });
      r.hinge(bulwark, d, {
        at: [x, 1.3, ZB], axis: [0, 1, 0], stops: STOPS, start: RANGE,
        stiffness: 1500, damping: 200, maxForce: 25,
        handle: { name, at: [0, 1.58, 0], normal: [0, 1, 0] },
      });
      return d;
    };
    const left = davit(-1, 'left davit');
    const right = davit(1, 'right davit');

    // The boom, where the variant puts it: the stanchion stands on the rail, the spar runs out from its head.
    const railTop = BULWARK_H + 0.04, stanchionHeight = BOOM_Y + 0.05 - railTop;
    r.body({
      name: 'boom', at: [variant.boom, 0, ZB], fixed: true, color: WOOD,
      parts: [
        part.cylinder(STANCHION_RADIUS, stanchionHeight, { at: [0, railTop + stanchionHeight / 2, 0], color: DARK }),
        part.cylinder(BOOM_RADIUS, BOOM_LENGTH, { at: [0, BOOM_Y, -BOOM_LENGTH / 2], rot: [90, 0, 0] }),
        part.box([0.1, 0.1, 0.1], { at: [0, BOOM_Y, 0], color: DARK }),
        part.cylinder(BOOM_RADIUS + 0.01, 0.04, { at: [0, BOOM_Y, -BOOM_LENGTH], rot: [90, 0, 0], color: DARK }),
      ],
    });

    // The boat, hanging inboard from both falls: a white hull with a red strake, bottom boards and thwarts, and a
    // lifting ring on a post at each end.
    const boatZ = ZB + ARM;
    const boat = r.body({
      name: 'boat', at: [0, BOAT_Y, boatZ], mass: 25, color: PAINT, friction: 0.4, linearDamping: 1.5, angularDamping: 3,
      parts: [
        part.hull([...plan(GUNWALE, TOP), ...plan(KEEL_PLAN, KEEL)]),
        part.hull([...plan(GUNWALE, TOP - 0.03, 1.012), ...plan(GUNWALE, TOP - 0.09)], { color: BAND, visualOnly: true }),
        part.hull([...plan(GUNWALE, TOP + 0.002, 0.9), ...plan(GUNWALE, TOP + 0.004, 0.9)], { color: WOOD, visualOnly: true }),
        ...[-0.5, 0, 0.5].map((u) => part.box([0.12, 0.03, 0.46], { at: [u, TOP + 0.02, 0], color: THWART, visualOnly: true })),
        ...[-PX, PX].flatMap((u) => [
          part.box([0.03, RING_UP, 0.03], { at: [u, TOP + RING_UP / 2, 0], color: DARK, visualOnly: true }),
          part.cylinder(0.035, 0.012, { at: [u, TOP + RING_UP, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        ]),
      ],
    });
    for (const [d, x] of [[left, -PX], [right, PX]] as const) {
      r.rope(d, boat, { anchorA: [x, HEAD_Y, boatZ], anchorB: [x, RING_Y, boatZ], length: FALL });
    }

    // Swung out, the boat hangs square to the side with both arms pointing the variant's way, clear of its boom.
    // Judged closely: an arm a click off leaves it 10 cm out.
    const outAngle = variant.out * CLICK;
    const outlineAt: Vec3 = [ARM * trig.sin(outAngle), BOAT_Y, ZB + ARM * trig.cos(outAngle)];
    r.goal(r.outline(boat, { at: outlineAt, horizontal: 0.015, vertical: 0.01 }));
  },
});
