//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cart and three carriages: a cart, a spacer, a chock and three pushing carriages round a slick deck; push a low iron
// block down a lane and along the near row into its outline.
//
// A lane runs along the deck toward the player, between a curb on its left and the cart's rail on its right. The
// iron block stands in the lane some way in front of the back row. The cart rides the rail behind it, its pusher a
// bar across the lane; nothing moves the cart but the side carriage's bar, which stands behind it, and the cart
// stays wherever it is left. Three carriages run on floor tracks round the deck, 15 cm a click, each with a stout
// bar reaching over the deck: the far carriage's beside the tall oak spacer, which stands beside the lane at the
// back row; the side carriage's behind the cart; the near carriage's at the left end of the near row, behind a low
// walnut chock that stands there just left of the lane, and it sweeps the row to the right. A bar pushes whatever
// stands in its way and pulls nothing.
//
// The pusher clears the block by 4 cm: driven down the lane, the cart rides straight over it. The spacer is tall
// enough to catch. So the push has to reach the block through the spacer: the far carriage slides the spacer into
// the lane at the back row (its track ends there) while the cart is still behind it; the side carriage closes the
// click between the cart and the spacer and then shoves the spacer, and the block in front of it, down the lane
// onto the near row, in line with the chock; four clicks of the near carriage push the chock, and the chock the
// block, along the row into its outline. Driving the cart first, as it stands right behind the block, takes it over
// the block and past the back row; the spacer slid in afterwards stands behind it, and nothing brings the cart back
// but the reset.
//
// Variants: how long the spacer is, and so how many clicks of the side carriage bring the block to the near row.
// The spacer grows forward from the same back face, so the cart meets it at the same click in each, and the block
// stands 27 cm in front of it in each; every 15 cm of spacer carries the block a click further for the same push,
// and takes a click off the side carriage's count:
//   v0: a 20 cm spacer, the block a third of the way along: far 2, side 9, near 4.
//   v1: a 50 cm spacer, the block just past halfway: far 2, side 7, near 4.
//   v2: an 80 cm spacer, the block two clicks from the near row: far 2, side 5, near 4.
// The answers are two clicks apart, and the cart only goes forward, so a smaller count lies on the way to a larger
// one; what keeps them apart is that the near carriage is no free test. A sweep made before the block is on the row
// carries the chock across alone, and nothing brings it back: it moves only to the right, ahead of the bar, or
// forward, ahead of the block. The block brought onto the row afterwards is met by the bar itself, or by the chock
// from in front of it, and stops 12 cm, a chock's width, short of its outline, against the goal's 6. So pushing a
// click at a time and sweeping at each count, running the bar back each time, spends the chock at the first count
// that is not this variant's answer, and so does a sweep clicked while the block is still on its way to the row. A
// click short, the block's front stops 3 cm short of the chock's reach and the chock passes it by; a click too far,
// the chock jams against the spacer's front end behind the block (in v0 the short spacer has come almost past the
// ends of the curb and the rail, so the chock sweeps it aside and the block goes off the front of the deck); two or
// more, the spacer shoves the block off the front of the deck (in v0 the cart's rail ends first). So a variant's
// solution played on another leaves the block two or four clicks short of the near row with the chock swept past
// it, or shoves it off the deck. In each the far bar reaches 4 cm past the spacer's front and the curb starts 6 cm
// past it, and the spacer is as heavy as it looks (2, 5 and 8 kg); the deck, the cart and its rail, the three
// carriages and their stops, the chock, the near row and the outline are the same in all three. A player tells them
// apart by looking, at the spacer's length and how far down the lane the block stands; or by pushing a click at a
// time and watching the block come onto the near row, in line with the chock, before sweeping it. Each still needs
// the spacer put in first.
//
// How it is built. The cart starts a click and 2 cm behind the spacer's place, so one exploratory click of the side
// carriage costs nothing and a second already stands its pusher in the spacer's way. The chock, and the near bar
// behind it, reach back over only the near part of the row, so a block pushed a click short is passed by, and a
// block pushed a click too far leaves the spacer's front end in the chock's way. The cart's rail ends one click past
// v0's answer, and the near track ends where the chock has pushed the block into its outline. Since the pusher meets
// the spacer's upper third, the deck is slick (friction is the average of the two bodies') and the blocks are held
// back by damping rather than grip, so the pushed spacer never tips; the damping also stops the blocks where the
// pusher stops, at any speed of clicking. The lane is 1 cm wider each side than the spacer, and the far bar leaves
// it 1 cm from the curb, so it runs straight. The far carriage clicked once leaves the spacer half in the lane,
// where the cart jams it against the curb's end until the far carriage's second click finishes putting it in.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

const LX = -0.1; // the lane's centre line; the lane runs toward the player, along +z
const HALF = 0.15; // half the lane's width
const Y0 = 0.2; // the deck's top
const DECK = { x0: LX - 0.8, x1: LX + 0.8, z0: -1.0, z1: 1.0 };
const STEP = 0.15; // one click of any carriage
const ZB = -0.66; // the back row: the shortest spacer's middle once it is in the lane
const ZN = 0.71; // the near row: the cargo's middle in its outline
const CARGO: Vec3 = [0.18, 0.12, 0.18];
const CARGO_Z = -0.2; // a third of the way from the back row to the near row, in front of the shortest spacer
const SPACER: Vec3 = [0.28, 0.24, 0.2]; // the shortest spacer; a longer one grows forward from the same back face
const SPACER_MASS = 2; // the shortest spacer's; a longer one is as heavy as it looks
// The cart's pusher: its underside clears the cargo by 4 cm and meets the spacer's upper third.
const PUSH = { lo: Y0 + 0.16, hi: Y0 + 0.235, depth: 0.05, left: LX - HALF + 0.04 };
const CART_FRONT = ZB - SPACER[2] / 2 - STEP - 0.02; // a click, and a little more, behind the spacer's place
const CART_LEN = 0.3;
const CART_X: [number, number] = [LX + HALF + 0.02, LX + HALF + 0.15];
const RAIL = { x0: LX + HALF, x1: LX + HALF + 0.06, top: Y0 + 0.06, z0: CART_FRONT - CART_LEN - 0.12, z1: ZN - 0.11 };
const CURB = { z1: ZN - 0.11, h: 0.06, t: 0.04 }; // it starts just in front of the spacer's place
const SIDE_CLICKS = 10; // the cart's rail ends a click past the shortest spacer's answer
const BAR = 0.06; // a carriage bar's width
const FAR_X0 = LX - HALF - 0.29; // the far bar's right face where it starts: two clicks from the lane, less 1 cm
// The chock, a low block on the near row just left of the lane, in front of the near bar. It reaches back only over
// the cargo's near part, so a cargo pushed a click short is passed by; and since nothing brings it back, a sweep made
// before the cargo is on the row spends it.
const CHOCK: Vec3 = [0.12, 0.1, 0.14];
const CHOCK_X1 = LX - HALF - 0.01; // its right face where it starts, just left of the lane
const CHOCK_BACK = ZN - 0.04; // its back face
const NEAR_X0 = CHOCK_X1 - CHOCK[0] - 0.01; // the near bar's right face where it starts, 1 cm left of the chock
const NEAR_BACK = CHOCK_BACK; // the near bar reaches back as far as the chock
const SIDE_X = DECK.x1 + 0.2; // the side carriage's track
const FAR_Z = DECK.z0 - 0.23, NEAR_Z = DECK.z1 + 0.19; // the far and near carriages' tracks
const OAK = '#c99a5c', WALNUT = '#7a5434', IRON = '#5d6470', STEEL = '#8a929e', DARK = '#3d3a38', DECK_TOP = '#efe6d2', LANE_PAINT = '#e3d6b8';

/**
 * A version of the room: how many clicks longer than the shortest the spacer is, along the lane. It grows forward
 * from the same back face, so the cart meets it at the same click, and the block stands as far in front of it; each
 * click of length carries the block a click further for the same push, and takes one off the side carriage's count.
 */
interface Variant { longer: number }
const VARIANTS: Variant[] = [{ longer: 0 }, { longer: 2 }, { longer: 4 }];
/** The side carriage's clicks that bring the block to the near row. */
const sideClicks = (v: Variant) => 9 - v.longer;
/** The spacer's length along the lane, and where its middle and front face stand at the back row. */
const spacerLength = (v: Variant) => SPACER[2] + v.longer * STEP;
const spacerMid = (v: Variant) => ZB + (spacerLength(v) - SPACER[2]) / 2;
const spacerFront = (v: Variant) => spacerMid(v) + spacerLength(v) / 2;

export default defineRoom<Variant>({
  id: 'cart-and-three-carriages',
  number: 138,
  title: 'Cart and three carriages',
  group: 'Cams and linkages',
  abilities: ['planning'],
  goal: 'Push the iron block into its outline.',
  notes: 'The cart rides its rail and stays wherever it is left: only the side carriage\'s bar moves it. Each carriage\'s bar pushes whatever stands in its way and pulls nothing. The blocks slide freely on the slick deck.',
  palette: 'orchard',
  size: [7, 3, 7],
  spawn: { at: [-0.7, 2.4], look: [0.05, 0.2, -0.35] },
  variants: VARIANTS,
  solution: (v) => [
    { click: 'far carriage', times: 2 },
    { click: 'side carriage', times: sideClicks(v) },
    { click: 'near carriage', times: 4 },
  ],
  build(r, v) {
    const { x0, x1, z0, z1 } = DECK;
    const box = (size: Vec3, at: Vec3, o: Partial<PartDef> = {}) => part.box(size, { at, ...o });
    const span = (a: number, b: number) => [b - a, (a + b) / 2] as const;
    const curbZ0 = spacerFront(v) + 0.06;

    // The deck, slick, with the curb along the lane's left and the cart's rail along its right; the rail runs back
    // past the deck on a stand of its own.
    const [rw, rx] = span(RAIL.x0, RAIL.x1);
    const [cl, cz] = span(curbZ0, CURB.z1);
    const curbX = LX - HALF - CURB.t / 2;
    const deck = r.body({
      name: 'deck', at: [0, 0, 0], fixed: true, friction: 0.05, color: DECK_TOP,
      parts: [
        box([x1 - x0, Y0, z1 - z0], [(x0 + x1) / 2, Y0 / 2, (z0 + z1) / 2]),
        box([0.12, Y0, z0 - RAIL.z0], [rx + 0.02, Y0 / 2, (RAIL.z0 + z0) / 2]),
        box([rw, RAIL.top - Y0, RAIL.z1 - RAIL.z0], [rx, (Y0 + RAIL.top) / 2, (RAIL.z0 + RAIL.z1) / 2], { color: STEEL }),
        box([CURB.t, CURB.h, cl - 0.03], [curbX, Y0 + CURB.h / 2, cz + 0.015], { color: '#a3855f' }),
        // A lead-in at the curb's back end.
        part.hull([-1, 1].flatMap((s) => [[-CURB.t / 2, s * CURB.h / 2, 0], [-CURB.t / 2, s * CURB.h / 2, 0.03], [CURB.t / 2, s * CURB.h / 2, 0.03], [CURB.t / 2 - 0.025, s * CURB.h / 2, 0]] as Vec3[]), { at: [curbX, Y0 + CURB.h / 2, curbZ0], color: '#a3855f' }),
        // The lane, painted a shade darker.
        box([2 * HALF, 0.002, CURB.z1 - z0], [LX, Y0 + 0.0005, (z0 + CURB.z1) / 2], { color: LANE_PAINT, visualOnly: true }),
      ],
    });

    // The cargo, a low iron block in the lane, and the spacer, a tall oak block beside the lane at the back row, as
    // long as this version has it, with the cargo as far in front of it as ever.
    const cargo = r.body({
      name: 'iron block', at: [LX, Y0 + CARGO[1] / 2, CARGO_Z + v.longer * STEP], mass: 3, friction: 0.2, color: IRON,
      linearDamping: 3, angularDamping: 3, parts: [box(CARGO, [0, 0, 0])],
    });
    const spacerSize: Vec3 = [SPACER[0], SPACER[1], spacerLength(v)];
    r.body({
      name: 'spacer', at: [FAR_X0 + 0.01 + SPACER[0] / 2, Y0 + SPACER[1] / 2, spacerMid(v)], mass: SPACER_MASS * (spacerSize[2] / SPACER[2]),
      friction: 0.2, color: OAK, linearDamping: 3, angularDamping: 3, parts: [box(spacerSize, [0, 0, 0])],
    });
    // The chock, a low walnut block on the near row in front of the near bar: the bar pushes it, and it the cargo.
    r.body({
      name: 'chock', at: [CHOCK_X1 - CHOCK[0] / 2, Y0 + CHOCK[1] / 2, CHOCK_BACK + CHOCK[2] / 2], mass: 1, friction: 0.2,
      color: WALNUT, linearDamping: 3, angularDamping: 3, parts: [box(CHOCK, [0, 0, 0])],
    });

    // The cart: a block riding the rail, with its pusher across the lane at its front. Its slide's friction holds
    // it wherever the side carriage leaves it.
    const [cw, cx] = span(CART_X[0], CART_X[1]);
    const cy0 = RAIL.top + 0.005, cy1 = PUSH.hi;
    const [ch, cy] = span(cy0, cy1);
    const cartZ = CART_FRONT - CART_LEN / 2;
    const [pw, px] = span(PUSH.left, CART_X[1]);
    const cart = r.body({
      name: 'cart', at: [cx, cy, cartZ], mass: 3, friction: 0.2, color: 3,
      parts: [
        box([cw, ch, CART_LEN], [0, 0, 0]),
        box([pw, PUSH.hi - PUSH.lo, PUSH.depth], [px - cx, (PUSH.lo + PUSH.hi) / 2 - cy, CART_LEN / 2 - PUSH.depth / 2]),
        ...[-1, 1].map((s) => part.cylinder(0.022, cw + 0.01, { at: [0, cy0 + 0.022 - cy, s * 0.1], rot: [0, 0, 90], color: DARK, visualOnly: true })),
      ],
    });
    r.slide(deck, cart, { at: [cx, cy, cartZ], axis: [0, 0, 1], limits: [0, SIDE_CLICKS * STEP], friction: 15 });

    const stops = (n: number) => Array.from({ length: n + 1 }, (_, i) => i * STEP);
    const motor = { stiffness: 3000, damping: 1200, maxForce: 80 };
    const wheels = (w: number, d: number, y: number): PartDef[] => [-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
      part.cylinder(0.035, 0.02, { at: [sx * (w / 2 - 0.03), y, sz * (d / 2 + 0.012)], rot: [90, 0, 0], color: DARK, visualOnly: true })));
    const rails = (len: number, gap: number, along: 'x' | 'z'): PartDef[] => [-1, 1].map((s) => along === 'x'
      ? box([len, 0.02, 0.03], [0, 0.01, s * gap / 2], { color: STEEL })
      : box([0.03, 0.02, len], [s * gap / 2, 0.01, 0], { color: STEEL }));

    // The far carriage, on a track across the back; its bar reaches forward over the deck, just left of the spacer,
    // to just past its front.
    {
      const bx = FAR_X0 - BAR / 2, top = Y0 + 0.05;
      const [bl, bz] = span(FAR_Z - 0.05, spacerFront(v) + 0.04);
      const body = r.body({
        name: 'far carriage', at: [bx, 0, FAR_Z], mass: 8, role: 'worked', friction: 0.2,
        parts: [
          box([0.2, top - 0.03, 0.26], [0, 0.03 + (top - 0.03) / 2, 0]),
          box([BAR, 0.1, bl], [0, top + 0.05, bz - FAR_Z]),
          ...wheels(0.2, 0.26, 0.035),
        ],
      });
      const track = r.body({ name: 'far track', at: [bx + 0.22, 0, FAR_Z], fixed: true, parts: rails(0.78, 0.2, 'x') });
      r.slide(track, body, { at: [bx, 0.15, FAR_Z], axis: [1, 0, 0], stops: stops(2), ...motor, handle: { name: 'far carriage', at: [0, top, -0.09], normal: [0, 1, 0] } });
    }

    // The side carriage, on a track along the right; its bar reaches over the deck, just behind the cart.
    {
      const sz = CART_FRONT - CART_LEN - 0.01 - BAR / 2, top = Y0 + 0.08;
      const [bl, bx] = span(CART_X[0] + 0.02, SIDE_X + 0.1);
      const body = r.body({
        name: 'side carriage', at: [SIDE_X, 0, sz], mass: 8, role: 'worked', friction: 0.2,
        parts: [
          box([0.22, top - 0.03, 0.28], [0, 0.03 + (top - 0.03) / 2, -0.11]),
          box([bl, 0.1, BAR], [bx - SIDE_X, top + 0.05, 0]),
          ...wheels(0.22, 0.28, 0.035).map((p) => ({ ...p, at: [p.at[2] > 0 ? 0.13 : -0.13, p.at[1], p.at[0] - 0.11] as Vec3, rot: [0, 0, 90] as Vec3 })),
        ],
      });
      const len = SIDE_CLICKS * STEP + 0.5;
      const track = r.body({ name: 'side track', at: [SIDE_X, 0, sz + len / 2 - 0.35], fixed: true, parts: rails(len, 0.2, 'z') });
      r.slide(track, body, { at: [SIDE_X, 0.15, sz], axis: [0, 0, 1], stops: stops(SIDE_CLICKS), ...motor, handle: { name: 'side carriage', at: [0.03, top, -0.18], normal: [0, 1, 0] } });
    }

    // The near carriage, on a track across the front; its bar reaches back over the near row, just left of the chock.
    {
      const bx = NEAR_X0 - BAR / 2, top = Y0 + 0.02;
      const [bl, bz] = span(NEAR_BACK, NEAR_Z + 0.05);
      const body = r.body({
        name: 'near carriage', at: [bx, 0, NEAR_Z], mass: 8, role: 'worked', friction: 0.2,
        parts: [
          box([0.2, top - 0.03, 0.24], [0, 0.03 + (top - 0.03) / 2, 0]),
          box([BAR, 0.08, bl], [0, top + 0.04, bz - NEAR_Z]),
          ...wheels(0.2, 0.24, 0.035),
        ],
      });
      const track = r.body({ name: 'near track', at: [bx + 0.3, 0, NEAR_Z], fixed: true, parts: rails(0.92, 0.2, 'x') });
      r.slide(track, body, { at: [bx, 0.15, NEAR_Z], axis: [1, 0, 0], stops: stops(4), ...motor, handle: { name: 'near carriage', at: [0, top, 0.07], normal: [0, 1, 0] } });
    }

    r.goal(r.outline(cargo, { at: [NEAR_X0 + 4 * STEP + CHOCK[0] + CARGO[0] / 2, Y0 + CARGO[1] / 2, ZN], angle: 8 }));
  },
});
