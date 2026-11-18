//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bar on key blocks: a heavy iron bar lies on two key blocks. Draw both keys out from under it.
//
// The bar lies along a low deck that runs away from the player, sitting in a shallow saddle on top of each
// key, 0.5 m either side of its middle. Two knife-edge rests stand 12 mm under the bar, one on each side of its
// middle, carrying nothing while the bar lies level. Each key is drawn sideways by a soft coil spring that runs
// between two posts to a carriage on a rail, and each click draws the carriage a notch further away. A key
// with the bar in its saddle cannot slide: drawing its carriage only stretches the spring. Guide posts at the
// bar's sides keep it from being dragged along. The bar has a socket cup at each end and one in the middle,
// and two weights of the bar's own iron stand on the floor, alike, each 1.6 times the bar's mass. A weight in the
// middle presses both keys harder. A weight in an end socket tips the bar about that end's key (16 x 0.47 kg m
// against the bar's 10 x 0.55, about the outer edge of the key's saddle), lifting it out of the other key only, until
// the bar comes down on that side's rest, if the rest stands beyond the key, or on the deck. The bar leaves both keys
// at once only by turning about a rest beyond a key, with iron enough in that end's socket to outweigh the bar about
// it; and once one key is out, it leaves the other by turning about whatever rest it then lies on, with a weight
// beyond that rest. So the answer is how much iron goes in which socket, or which key comes out first, and where the
// rests stand says which.
//
// Variants: where the rests stand. Every rest stands 12 mm under the bar; only where differs. Moments are about the
// rest the bar would turn on, in kg m, the weights' against the bar's:
//   v0  the near rest 0.72 m out, beyond its key; the far one 1.08 m out, at the bar's far end. Both weights in the
//       near socket, one on the other, outweigh the bar about the near rest (32 x 0.3 = 9.6 against 10 x 0.72 = 7.2):
//       it tips down at the near end until its tip meets the deck, 20 degrees, and rises out of both saddles at once.
//       One weight there (4.8) only tips it about the near key onto the rest, freeing the far key. A weight at the
//       far end, or both, tips it about the far key onto the far rest, so far out that it lifts the near key only
//       22 mm, short of the 32.5 it must rise to leave its saddle; and the weights stand inside that rest, so nothing
//       tips the bar about it. With the far key drawn, a weight moved to the far end still cannot lift the bar off
//       the near one.
//   v1  the near rest 0.35 m out, inside its key; the far one 0.87 m out, under the far socket. No iron lifts the bar
//       out of both saddles at once. A weight at the far end tips it about the far key onto the far rest, which lifts
//       the near key 38 mm, out of its saddle; drawn out, it leaves the bar lying on the far key and the inside rest,
//       and a weight moved to the near end (16 x 0.67 = 10.7 against 10 x 0.35 = 3.5) tips the bar about the inside
//       rest off the far key. The other way round fails: a weight at the near end tips the bar about the near key,
//       the inside rest rising with it, down to the deck (15 degrees), freeing the far key; drawn out, it leaves the
//       bar on the near key and the far rest, which nothing outweighs it about (both weights 32 x 0.15 = 4.8 against
//       10 x 0.87 = 8.7, and 7.7 with the top one set out toward the end as far as it will stand, 18 cm), and the room
//       must be put back.
//   v2  the mirror of v1: the far rest inside its key, the near one out; the far key first, from the near end.
// No variant's answer opens another. v0's, both weights in the near socket, frees only the far key in v1, where it
// is the wrong key first, and in v2, where the near rest is too far out for them. v1's and v2's, one weight at one
// end and then moved to the other, never lift the bar off both keys in v0, where one weight is too little about the
// near rest and nothing at the far end frees the near key, and each frees only the wrong key first in the other.
// Played with both weights, one on the other, v1's answer ends in v0's (both weights in the near socket, both keys
// drawn), and v0's answer with both weights then moved to the far end is v2's: more iron at an end only adds moment
// about whatever the bar turns on, so a variant that needs both weights at one end is opened by any plan that ends
// with both there, and the two orders end at the two ends. That is trying the answers in turn; the order still has
// to be found, since the wrong key first leaves a bar nothing lifts. A player tells the variants apart by where the
// rests stand, both beyond the keys or one inside a key and on which side: each rest's block runs out across the deck
// under the bar, wider than the cups. Or by trying: one weight at an end shows at once which key it frees.
//
// Built for robustness: each rest is a knife edge in a notch in the bar's underside, so a tipped bar cannot creep
// along; the sockets are cups the weights rest in (a welded weight would make the tipped bar chatter); and a free key
// comes to rest where its spring does, so only the last notch of its carriage brings it out against its posts. The
// saddle has nothing level a bar could stand on (see SLOPE): with walls, a key drawn a notch or two while the bar was
// off it would be left part way out with a wall under the bar's edge, 18 mm up, and the bar tipped about that wall
// would free the other key, so one weight would open v0. A bar coming down on a key part way out pushes it home or out,
// and a key is in its saddle or out of it: a free key drawn even one notch passes its ridge's peak and comes out, so
// which key comes first turns on whether it is drawn before the weight moves, never on how far. Each key has a slick
// ridge across its top standing up into a notch in the bar, so a bar tipped about a key down to the deck, where no rest
// catches it, turns on the ridge instead of sliding along (sliding, it would go 8 cm and then sit on the rests' edges,
// out of their notches) and comes back to its place. v0's far rest stands at the bar's end so that no weight frees the
// near key first: with only the far key left, the bar swinging down onto the near rest, 1.2 m from it, would fling it
// free. The weights are squat plates, so one stands steady on the other on the tipped bar, and thinner than the gap
// under the level bar, so a plate slid under a raised half of it is never a rest it can be tipped about. The bar is
// damped hard (10 angular, 6 linear), and the weights more (16 linear): a weight moved from one end to the other swings
// the bar over, and damped less it would fling the key at the other end up past the saddle's ridges.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const X0 = -0.8; // the line the bar lies on
const DECK = 0.3; // deck top
const TRACK = 0.01; // the slick strip each key slides on
const KEY: Vec3 = [0.2, 0.14, 0.1]; // a key's base, below its saddle
const KEY_Y = DECK + TRACK + KEY[1] / 2;
const YB = DECK + TRACK + KEY[1]; // the bar's underside, lying in the saddles
const BAR: Vec3 = [0.07, 0.06, 2.24];
const M_BAR = 10;
const SIDE = 0.006; // clearance between the bar and the guide posts
const KEY_Z = 0.5;
// Each rest is a knife edge standing up into a notch with 45 degree sides cut in the bar's underside. Lying
// level, the bar clears the edge by 12 mm, well over the few millimetres a loaded contact gives; a bar that
// comes down on a rest slides into the flat top of the notch and cannot slide along.
const NOTCH_D = 0.02;
const NOTCH_TOP = 0.012; // a little wider than the edge's flat tip
const DROP = 0.012; // how far the bar comes down onto a rest
const BLADE_H = 0.05; // tall enough that the tipped bar never meets the block under it
const TIP = 0.003;
// Each key has a slick ridge across its top with 45 degree sides, standing up into a notch like a rest's in the
// bar's underside, with 4 mm to spare either way and 3 mm under the notch's top: a bar that tips on a key turns on
// the ridge rather than sliding along, and one coming down into a saddle is brought back to its place.
const RIDGE_H = 0.017, RIDGE_TOP = 0.005; // the ridge's height, and half its flat top
// The saddle has no flat top anywhere a bar could stand on. The bar's underside is a shallow V, its keel along the
// middle and its sides NOTCH_D higher; each key's top is two slick ridges running along the bar, one either side of
// it, their inner faces the V's own slope to a little past the bar's sides, then a step at 70 degrees up to their
// peaks PEAK high and a long fall to the key's edges. A key leaves only when the bar rises more than PEAK off it, and
// a bar coming down on a key part way out meets nothing level and nothing steep enough to hold it by friction: on a
// ridge before its peak reaches the keel it pushes the key home, past that it pushes it out, so a key is never left
// part way with the bar raised on it.
const SLOPE = NOTCH_D / (BAR[0] / 2); // the V's rise across the bar
const PEAK = 0.0325;
const FOOT = BAR[0] / 2 + 0.003; // where each ridge's step begins, out from the middle: 3 mm clear of the bar's side
const PEAK_X = FOOT + (PEAK - SLOPE * FOOT) / trig.tan((70 * Math.PI) / 180); // and its peak
const SADDLE_Z = 0.024; // the saddle ridges stand clear of the notch over the key's own ridge
const SOCKET_Z = 1.02;
// The two weights: plates of the bar's own iron (1111 kg/m3, so size shows mass), each 1.6 times its mass. Squat, so
// one stands steady on the other on the tipped bar, and thinner than the gap under the level bar, so one slid under
// it never holds it up.
const W_MASS = 16, W_THICK = 0.13;
const W_SIZE: Vec3 = [Math.sqrt(W_MASS / 1111 / W_THICK), W_THICK, Math.sqrt(W_MASS / 1111 / W_THICK)];
const PAD: Vec3 = [W_SIZE[0] + 0.03, 0.02, W_SIZE[2] + 0.03]; // a socket: a shallow cup on the bar that a weight just fits
const RIM = 0.03;
const GUIDE_Z = 0.27;
const GUIDE_H = 0.42;
const SPRING = 0.6; // the spring's length where the room builds it, key face to carriage face
// The carriage draws in fine notches. A free key comes to rest where its spring does, so it reaches its posts
// only with the carriage at the end of its rail.
const NOTCH = 0.05;
const STOPS = 10;
const TRAVEL = STOPS * NOTCH; // a key's slide out to its posts
const CAR: Vec3 = [0.1, 0.1, 0.12];
const IRON = '#5d6470', STEEL = '#8a929e';

/**
 * Each variant's rest on the near side and on the far side: its distance from the bar's middle. Every rest stands
 * DROP under the level bar, so where it stands is all that differs.
 */
interface Variant { near: number; far: number }
const INSIDE = 0.35; // inside its key, 15 cm in from it
const OUT = 0.87; // out under an end socket, too far out for both weights together, however they stand
const VARIANTS: Variant[] = [
  // the near rest beyond its key, where one weight cannot outweigh the bar and two can; the far one at the bar's end
  { near: 0.72, far: 1.08 },
  { near: INSIDE, far: OUT }, // the near rest inside its key
  { near: OUT, far: INSIDE }, // the far rest inside its key
];

export default defineRoom<Variant>({
  id: 'unload-the-key',
  number: 58,
  title: 'Bar on key blocks',
  group: 'Levers and weights',
  abilities: ['quantitative-reasoning'],
  goal: 'Draw both key blocks out into their outlines.',
  notes: 'The iron bar lies loose in the saddles of the two key blocks; two knife-edge rests stand a little under it. Each key is drawn by a coil spring from its carriage. The weights are the bar\'s own iron, so size shows mass; each fits a socket cup on the bar.',
  palette: 'meadow',
  size: [7, 3, 7],
  spawn: { at: [-2.1, 1.9], look: [-0.2, 0.3, -0.3] },
  variants: VARIANTS,
  solution: ({ near, far }): SolutionStep[] => {
    // Both rests beyond their keys: both weights in the near socket, one on the other, tip the bar about the near
    // rest off both keys at once.
    if (near > KEY_Z && far > KEY_Z) {
      return [
        { take: 'weight 1' },
        { put: 'weight 1', on: 'iron bar', offset: [0, SOCKET_Z] },
        { take: 'weight 2' },
        { put: 'weight 2', on: 'weight 1' },
        { click: 'near carriage', times: 10 },
        { click: 'far carriage', times: 10 },
      ];
    }
    // One rest inside its key: a weight at the other end tips the bar about that end's key and frees the key by the
    // inside rest; with that key drawn, the weight moved to its end tips the bar about the inside rest off the other.
    const inside = near < KEY_Z ? { end: SOCKET_Z, carriage: 'near carriage' } : { end: -SOCKET_Z, carriage: 'far carriage' };
    const other = near < KEY_Z ? { end: -SOCKET_Z, carriage: 'far carriage' } : { end: SOCKET_Z, carriage: 'near carriage' };
    return [
      { take: 'weight 1' },
      { put: 'weight 1', on: 'iron bar', offset: [0, other.end] },
      { click: inside.carriage, times: 10 },
      { take: 'weight 1' },
      { put: 'weight 1', on: 'iron bar', offset: [0, inside.end] },
      { click: other.carriage, times: 10 },
    ];
  },
  build(r, { near: nearRest, far: farRest }) {
    // Each rest's place along the bar, and the height of its edge.
    const rests = [{ z: -farRest, tip: YB + NOTCH_D - DROP }, { z: nearRest, tip: YB + NOTCH_D - DROP }];
    // The deck, with the posts each key stops against and the carriages' rails.
    const deckParts = [part.box([0.9, DECK, 2.7], { at: [X0 + 0.22, DECK / 2, 0] })];
    const postX = X0 + KEY[0] / 2 + TRAVEL + 0.002 + 0.015;
    const railEnd = X0 + KEY[0] / 2 + SPRING + CAR[0] + TRAVEL + 0.06;
    for (const s of [-1, 1]) {
      const z = s * KEY_Z;
      for (const side of [-1, 1]) deckParts.push(part.box([0.03, 0.16, 0.03], { at: [postX, DECK + 0.08, z + side * 0.055] }));
      deckParts.push(part.box([railEnd - X0 - 0.6, DECK, 0.14], { at: [(X0 + 0.6 + railEnd) / 2, DECK / 2, z] }));
      deckParts.push(part.box([0.04, 0.14, 0.16], { at: [railEnd + 0.02, DECK + 0.07, z] }));
    }
    const deck = r.body({ name: 'deck', at: [0, 0, 0], fixed: true, friction: 0.9, parts: deckParts });

    // The rests: a knife edge on a block. Smooth, so a bar landing to one side slides into its notch. The block runs
    // out wider than the cups either side of the bar, so where each rest stands shows from above.
    const bw = BLADE_H * trig.tan((20 * Math.PI) / 180);
    r.body({
      name: 'rests', at: [0, 0, 0], fixed: true, friction: 0.3,
      parts: rests.flatMap(({ z, tip }) => [
        part.box([PAD[0] + 0.08, tip - BLADE_H - DECK, 0.04], { at: [X0, (tip - BLADE_H + DECK) / 2, z] }),
        part.hull([-1, 1].flatMap((x) => [[x * 0.06, -BLADE_H, -bw], [x * 0.06, -BLADE_H, bw], [x * 0.06, 0, -TIP], [x * 0.06, 0, TIP]] as Vec3[]), { at: [X0, tip, z] }),
      ]),
    });

    // Slick strips under the keys, and the posts that keep the bar from being dragged sideways.
    r.body({
      name: 'guides', at: [0, 0, 0], fixed: true, friction: 0,
      parts: [-1, 1].flatMap((s) => [
        part.box([KEY[0] + TRAVEL + 0.04, TRACK, KEY[2] + 0.02], { at: [X0 + TRAVEL / 2, DECK + TRACK / 2, s * KEY_Z], color: '#c9bda4' }),
        part.box([0.16, 0.02, 0.05], { at: [X0, DECK + 0.01, s * GUIDE_Z] }),
        ...[-1, 1].map((side) => part.box([0.03, GUIDE_H, 0.03], { at: [X0 + side * (BAR[0] / 2 + SIDE + 0.015), DECK + GUIDE_H / 2, s * GUIDE_Z] })),
      ]),
    });

    // The iron bar: a solid top, and under it runs with notches between them, over the rests and the keys' ridges;
    // a socket cup at each end and in the middle. Each run is a V, its keel along the middle and its sides at the
    // top of the notches.
    const run = (z0: number, z1: number, c0: number, c1: number) => part.hull([
      ...[-1, 1].flatMap((x) => [[x * BAR[0] / 2, -BAR[1] / 2 + NOTCH_D, z0], [x * BAR[0] / 2, -BAR[1] / 2 + NOTCH_D, z1]] as Vec3[]),
      [0, -BAR[1] / 2, z0 + c0], [0, -BAR[1] / 2, z1 - c1],
    ]);
    const half = BAR[2] / 2, c = NOTCH_D, n = NOTCH_TOP / 2;
    const notches = [...rests.map((rest) => rest.z), -KEY_Z, KEY_Z].sort((a, b) => a - b);
    const ends = [-half - n, ...notches, half + n]; // each run lies between two of these
    const plate = BAR[1] / 2 + PAD[1] / 2, rimY = plate + (PAD[1] + RIM) / 2;
    const socket = (z: number) => [
      part.box(PAD, { at: [0, plate, z], color: STEEL }),
      ...[-1, 1].flatMap((e) => [
        part.box([PAD[0], RIM, 0.012], { at: [0, rimY, z + e * (PAD[2] / 2 - 0.006)], color: STEEL }),
        part.box([0.012, RIM, PAD[2] - 0.024], { at: [e * (PAD[0] / 2 - 0.006), rimY, z], color: STEEL }),
      ]),
    ];
    const bar = r.body({
      name: 'iron bar', at: [X0, YB + BAR[1] / 2, 0], mass: M_BAR, color: IRON, friction: 0.2,
      angularDamping: 10, linearDamping: 6,
      parts: [
        part.box([BAR[0], BAR[1] - NOTCH_D, BAR[2]], { at: [0, NOTCH_D / 2, 0] }),
        ...ends.slice(0, -1).map((z0, i) => run(z0 + n, ends[i + 1] - n, i > 0 ? c : 0, i + 2 < ends.length ? c : 0)),
        ...[-SOCKET_Z, 0, SOCKET_Z].flatMap((z) => socket(z)),
      ],
    });
    const top = YB + BAR[1] + PAD[1];
    for (const [z, name] of [[-SOCKET_Z, 'far socket'], [0, 'middle socket'], [SOCKET_Z, 'near socket']] as const) {
      r.seat({ name, body: bar, at: [X0, top, z], radius: 0.24 });
    }

    // The keys, each on its slick strip, drawn by a spring from a carriage on its rail.
    const key = (s: -1 | 1, name: string, carriage: string): BodyRef => {
      const z = s * KEY_Z;
      // The key's ridge across its top, standing in the bar's notch.
      const ridge = part.hull([-1, 1].flatMap((x) => [
        [x * BAR[0] / 2, 0, -(RIDGE_TOP + RIDGE_H)], [x * BAR[0] / 2, 0, RIDGE_TOP + RIDGE_H],
        [x * BAR[0] / 2, RIDGE_H, -RIDGE_TOP], [x * BAR[0] / 2, RIDGE_H, RIDGE_TOP],
      ] as Vec3[]), { at: [0, KEY[1] / 2, 0] });
      // The saddle: either side of the notch, two ridges running along the bar, each rising from the trough the keel
      // lies in up the V's slope to its foot, stepping up to its peak and falling to the key's edge (two hulls, since
      // the step makes it hollow).
      const foot = SLOPE * FOOT;
      const saddle = [-1, 1].flatMap((zs) => [-1, 1].flatMap((xs) => {
        const across = (pts: [number, number][]) => part.hull([zs * SADDLE_Z, zs * KEY[2] / 2].flatMap((zz) =>
          pts.map(([x, y]) => [xs * x, y, zz] as Vec3)), { at: [0, KEY[1] / 2, 0] });
        return [across([[0, 0], [FOOT, foot], [FOOT, 0]]), across([[FOOT, 0], [FOOT, foot], [PEAK_X, PEAK], [KEY[0] / 2, 0]])];
      }));
      const k = r.body({ name, at: [X0, KEY_Y, z], mass: 3.5, color: 2, friction: 0, parts: [part.box(KEY), ridge, ...saddle] });
      r.slide(r.room, k, { at: [X0, KEY_Y, z], axis: [1, 0, 0], limits: [0, TRAVEL], friction: 8 });
      const cx = X0 + KEY[0] / 2 + SPRING + CAR[0] / 2;
      const cart = r.body({ name: carriage, at: [cx, KEY_Y, z], mass: 2, role: 'worked', parts: [part.box(CAR)] });
      r.slide(deck, cart, {
        at: [cx, KEY_Y, z], axis: [1, 0, 0], stops: Array.from({ length: STOPS + 1 }, (_, i) => i * NOTCH), start: 0,
        stiffness: 4000, damping: 900, maxForce: 120,
        handle: { name: carriage, at: [0, CAR[1] / 2, 0], normal: [0, 1, 0] },
      });
      r.spring(k, cart, { anchorA: [X0 + KEY[0] / 2, KEY_Y, z], anchorB: [cx - CAR[0] / 2, KEY_Y, z], stiffness: 8, damping: 2 });
      return k;
    };
    const near = key(1, 'near key', 'near carriage');
    const far = key(-1, 'far key', 'far carriage');

    // The weights, standing on the floor beside the deck.
    const weight = (name: string, z: number) => r.body({
      name, at: [X0 - 0.6, 0.001, z], mass: W_MASS, carry: true, color: IRON, friction: 0.8, linearDamping: 16, angularDamping: 2,
      parts: [part.box(W_SIZE, { at: [0, W_SIZE[1] / 2, 0] })],
    });
    weight('weight 1', 0.75);
    weight('weight 2', 0.25);

    r.goal(
      r.outline(near, { at: [X0 + TRAVEL, KEY_Y, KEY_Z], horizontal: 0.025 }),
      r.outline(far, { at: [X0 + TRAVEL, KEY_Y, -KEY_Z], horizontal: 0.025 }),
    );
  },
});
