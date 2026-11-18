//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scale and shelf: a beam scale stands under a high shelf, a ball in its left pan (in v0; v1 is the mirror image) and
// a basket on the shelf above the scale's middle. Get the ball into the basket.
//
// The scale is an equal-armed balance: a round brass bar 2.88 m long on a pin 1.1 m up, a pan 1.4 m out at each end,
// free to swing 35 degrees either way until the bar comes down on one of the two posts on the plinth, which stop it
// dead. The pin is damped. The ball (0.15 kg) sits on a low ring in the middle of the left pan. With it there the right
// side is still 0.05 kg the heavier, so a catch on a post by the right arm holds the beam level: its two lips close
// round the bar from the front, so it holds either way, and it slides out towards the room on a T-handle. The ball
// cannot be carried. On a table are three iron weights, sized by their mass: 0.25 kg, 0.5 kg and 5 kg.
//
// The obvious way up is the scale itself: pull the catch and the heavier right side sinks, lifting the ball. But the
// beam creeps there (it meets its stop at 0.36 rad/s) and the ball only rides up to the top of the left pan's swing,
// 1.94 m up and 1.0 m left of the middle, where it rolls against the pan's rim and stays: 0.6 m short of the basket's
// near wall, whose top is higher still (2.10 m). No load put on the pan already down, and no counterweight, lifts it
// any further: the stop is the top of the lift.
//
// The crux: a lever moves fast as well as strong, and a scale held level and overloaded is a lever ready to throw. Set
// the 5 kg weight on the right pan while the catch holds the beam, then pull the catch: the right side drops, the beam
// meets its stop at about 2.3 rad/s, and the left pan flings the ball off at about 3.2 m/s, 40 degrees off the vertical
// towards the middle. It rises to 2.32 m over the middle of the left arm, crosses the basket's near wall with its centre
// at 2.23 to 2.33 m (it needs 2.145 m to clear it), and comes down inside, where the basket's taller back stops
// anything that runs on. Three actions.
//
// Why the obvious approach cannot be tuned into it. Loads added after the catch is pulled meet a beam already on its
// stop. Only a load the catch holds in place gets the whole swing, and it has to be heavy: the throw clears the near
// wall from about 2.5 kg (3 kg always). A small weight, or both together (0.75 kg), tosses the ball out of its pan, up
// to 2.14 m at most and 0.85 m left of the middle, and it drops past the arm, 0.5 m under what it needs to clear the
// wall, to the floor. The 5 kg weight does not fit beside the ball in the left pan, and the small ones there only make
// the ball side heavier. Of the 54 ways of leaving each weight on the table or setting it in either pan, with the catch
// pulled after or before, all that solve have the 5 kg weight in the right pan, the catch holding the beam until it is
// in. The scale can also be cocked, which is the same throw: with the catch out, a small weight
// set in the raised left pan (aimed at its rim) tips the ball's side down, and the 5 kg weight then set in the raised
// right pan, where at some aims it fits, swings the beam through its whole 70 degrees.
//
// Variants: the side, and so the pan the weight goes in. v0 is the room as above. In v1 the scale is its mirror image:
// the ball sits in the right pan, the catch is on a post by the left arm, and the basket leans the other way over the
// middle, its taller back on the left; the table and its three weights stand where they were, to the right. So v1 is
// answered by the 5 kg weight set in the left pan while the catch holds the beam, then the catch pulled. Measured from
// the ball's side the two play alike, so the trick and the trap are the same in both: pulled empty, the catch lets the
// ball ride up to the top of its pan's swing, 0.6 m short of the near wall and below its top; both small weights toss
// it out to pass 0.5 m under the wall's top and drop to the floor; a load set in after the catch is out meets a beam
// on its stop; and the 5 kg weight throws the ball over the wall 10 to 23 cm clear in v0 and 10 to 22 in v1, wherever
// it is set in its pan. Of the 54 ways of leaving each weight on the table or setting it in either pan, catch pulled
// after or before, v1 is solved only by those with the 5 kg weight in the left pan and the catch pulled after, as v0
// only by it in the right. So neither answer opens the other: played on the other variant, the 5 kg weight goes in the
// ball's pan, where it does not fit beside the ball, and ends on the plinth (v1's on v0) or knocks the ball out to the
// floor (v0's on v1), and the catch then lets go of a beam that lifts nothing. A player tells them apart at a glance:
// the pan with the ball, the arm with the catch, and the side of the basket's tall back.
//
// Only two, because the throw cannot be made to differ any other way. It saturates: the falling pan can go no faster
// than free fall, so 3 kg throws about as far as 5 kg and nothing throws farther, and a basket only a heavy load
// reaches is reached by the same move from the same side. A third answer would need a softer throw into a nearer,
// lower basket (1.25 kg, with the 5 kg weight flying over a low back). Built, its answers cleared their walls by 9 to
// 15 cm, but such a basket also takes the weak tosses the scale makes by chance. With the catch slid back in after a
// release, the 5 kg weight dropped in the raised ball's pan swings the beam into the catch, which throws it back onto
// its stop (the bar springs off the lip; the catch moves under a millimetre) and tosses the ball, at best nearly as
// hard as that answer's own throw: into the nearer basket at a few aims, into this one at very few (v0; none in
// v1).
//
// Physics. A round part on a hinged body is stopped by the parts of its own hinge partner (box parts pass through it),
// so nothing of the stand comes within reach of the bar as it swings: the post stops 8 cm under the pin and the pin's
// bracket stands behind the beam. The stops are posts of their own, with no bounce: the hinge's limits, set a little
// beyond them, throw a beam back like a spring (15 degrees from this one, and the 5 kg weight out of its pan). The pans'
// floors are cylinders: a weight on a thin many-sided hull would sink 4 cm into it. The weights have continuous
// collision detection and the pans 7 cm rims, or the 5 kg weight, meeting its pan as the beam stops, sinks into the
// floor and is spat out over the rim (eight times in nine without it). The right side's 0.05 kg surplus and the pin's
// damping keep the lift slow enough that the ball never leaves its pan. The catch is heavy so the loaded beam rests
// still on it; light, it shook. The ball's spin is damped so it soon lies still.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const Z = -2.6; // the plane the beam swings in
const PY = 1.1; // the pin
const ARM = 1.4; // pin to each pan's centre
const STOP = (35 * Math.PI) / 180; // the beam's swing either way, to its stops
const BAR_R = 0.022; // the beam is a round bar
const PAN_R = 0.15, PAN_UP = 0.05, PAN_T = 0.03, RIM_H = 0.07, RIM_T = 0.012; // pans: radius, floor's underside over the bar, thickness, rim
const FLOOR = PAN_UP + PAN_T; // a pan's floor, over the bar's axis
const COLLAR_R = 0.032, COLLAR_H = 0.02; // the ring the ball sits on: the inner radius of its top edge, its height
const BALL_R = 0.045, BALL_KG = 0.15;
const BEAM_KG = 1.2, BALL_PAN_KG = 0.35, FAR_PAN_KG = 0.55; // with the ball, the far side 0.05 kg the heavier
const REST_X = 0.8, REST_TRAVEL = 0.12; // the catch: this far out along the far arm, and how far it slides out
const SHELF_TOP = 1.94;
// The basket: its near wall's and its back's outer faces, measured from the middle towards the far side (the near
// wall stands on the ball's side of the middle), its width (z), its walls' height and its back's.
const BX0 = -0.4, BX1 = 0.2, BW = 0.56, WALL_H = 0.16, BACK_H = 0.26;
const WEIGHTS = [0.25, 0.5, 5];
const IRON_DENSITY = 3000; // kg per cubic metre: the weights are drawn large

/** A version of the room: the side the ball sits on, -1 left or 1 right. Everything about the beam is mirrored with it. */
interface Version { ball: -1 | 1 }
const VARIANTS: readonly Version[] = [{ ball: -1 }, { ball: 1 }];

const BRASS = '#c9a13b', IRON = '#4b4a5c', WOOD = '#a7845e', WICKER = '#c79a5b', BAND = '#a5793f';

/** A ring of `n` boxes, radius r (outer), height h, thickness t, its foot at y0, centred on the y axis. */
const ring = (r: number, y0: number, h: number, t: number, n: number): PartDef[] => {
  const out: PartDef[] = [];
  const seg = 2 * (r - t / 2) * trig.tan(Math.PI / n) + 0.002;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 2 * Math.PI;
    out.push(part.box([t, h, seg], { at: [(r - t / 2) * trig.cos(a), y0 + h / 2, (r - t / 2) * trig.sin(a)], rot: [0, (-a * 180) / Math.PI, 0] }));
  }
  return out;
};

export default defineRoom({
  id: 'scale-and-shelf',
  number: 177,
  title: 'Scale and shelf',
  group: 'Levers and weights',
  abilities: ['out-of-the-box'],
  goal: 'Get the ball into the basket on the high shelf.',
  notes: 'The beam swings on its pin between two stops. With the ball in its pan the other side is a little the heavier, so the catch by the other arm holds the beam level until it is slid out. The weights are iron, so size shows weight; they go in either pan. The ball cannot be carried.',
  palette: 'orchard',
  size: [7, 3, 6],
  spawn: { at: [0.5, 1.0], look: [0.1, 1.4, Z] },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'weight 5' },
    { put: 'weight 5', on: v.ball < 0 ? 'right pan' : 'left pan' },
    { click: 'arrest', times: 1 },
    { wait: 3 },
  ],
  build(r, v) {
    const f = -v.ball; // the far side: the catch's arm, and the side the basket's back stands on
    // The stand: a plinth, a post stopping short of the beam, and a bracket behind the beam carrying its pin, all clear
    // of the bar's sweep. The dial behind the pointer's tip is drawn only.
    const stopY = PY - ARM * trig.sin(STOP) - BAR_R / trig.cos(STOP);
    const POST_TOP = PY - 0.08;
    const stand = r.body({
      name: 'stand', at: [0, 0, Z], fixed: true, color: WOOD,
      parts: [
        part.box([3.3, 0.08, 0.5], { at: [0, 0.04, 0] }),
        part.box([0.1, POST_TOP - 0.08, 0.1], { at: [0, 0.08 + (POST_TOP - 0.08) / 2, 0] }),
        part.box([0.1, PY + 0.05 - POST_TOP, 0.03], { at: [0, (PY + 0.05 + POST_TOP) / 2, -0.05], color: IRON }),
        part.cylinder(0.012, 0.05, { at: [0, PY, -0.025], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.34, 0.07, 0.008], { at: [0, PY - 0.5, 0.056], color: '#efe6cf', visualOnly: true }),
        ...[-2, -1, 0, 1, 2].map((k) => part.box([0.006, k ? 0.025 : 0.04, 0.004], { at: [k * 0.06, PY - 0.48 - (k ? 0 : 0.007), 0.061], color: IRON, visualOnly: true })),
      ],
    });

    // The beam: a round bar with a block at the pin and a pointer hanging in front of the post (drawn only).
    const beam = r.body({
      name: 'beam', at: [0, PY, Z], mass: BEAM_KG, color: BRASS,
      parts: [
        part.cylinder(BAR_R, 2 * ARM + 0.08, { rot: [0, 0, 90] }),
        part.box([0.1, 0.07, 0.06]),
        part.box([0.012, 0.5, 0.01], { at: [0, -0.25, 0.065], visualOnly: true }),
        part.box([0.03, 0.03, 0.04], { at: [0, -0.02, 0.045], visualOnly: true }),
      ],
    });
    r.hinge(stand, beam, { at: [0, PY, Z], axis: [0, 0, 1], limits: [-STOP - 0.03, STOP + 0.03], friction: 2 });
    // The stops: a post under each end of the bar, which meets it 35 degrees down and stops it dead. (The hinge's own
    // limits, a little further on, would throw it back like a spring.)
    r.body({
      name: 'stops', at: [0, 0, Z], fixed: true, color: WOOD, restitution: 0,
      parts: [-1, 1].map((s) => part.box([0.06, stopY - 0.08, 0.06], { at: [s * ARM * trig.cos(STOP), 0.08 + (stopY - 0.08) / 2, 0] })),
    });

    // The pans, welded on: a disc on a stem, with a rim. The ball's has the ring the ball sits on.
    const pan = (side: -1 | 1, name: string, kg: number, collar: boolean) => {
      const body = r.body({
        name, at: [side * ARM, PY, Z], mass: kg, color: BRASS, friction: 0.7,
        parts: [
          part.cylinder(0.014, PAN_UP, { at: [0, PAN_UP / 2, 0] }),
          part.cylinder(PAN_R, PAN_T, { at: [0, PAN_UP + PAN_T / 2, 0] }),
          ...ring(PAN_R, FLOOR, RIM_H, RIM_T, 12),
          ...(collar ? ring(COLLAR_R + 0.012, FLOOR, COLLAR_H, 0.012, 10) : []),
        ],
      });
      r.weld(beam, body);
    };
    pan(-1, 'left pan', v.ball < 0 ? BALL_PAN_KG : FAR_PAN_KG, v.ball < 0);
    pan(1, 'right pan', v.ball > 0 ? BALL_PAN_KG : FAR_PAN_KG, v.ball > 0);

    const ballY = PY + FLOOR + COLLAR_H + Math.sqrt(BALL_R ** 2 - COLLAR_R ** 2) + 0.001;
    const ball = r.ball({ name: 'ball', at: [v.ball * ARM, ballY, Z], radius: BALL_R, mass: BALL_KG, restitution: 0, angularDamping: 2, color: 3 });

    // The arrest: a catch on a post beside the far arm, its two lips closing round the bar from the front, so it holds
    // the beam level either way. It slides out towards the room, and the lips leave the bar.
    const cz = Z + 0.06; // the catch's origin: level with the pin, in front of the bar
    const LIP = 0.07; // the lips' width along the bar
    const lower = PY - BAR_R, upper = PY + BAR_R + 0.003; // the lower lip's top, the upper lip's underside
    r.body({
      name: 'catch post', at: [f * REST_X, 0, Z + 0.12], fixed: true, color: WOOD,
      parts: [part.box([0.08, lower - 0.033 - 0.08, 0.06], { at: [0, 0.08 + (lower - 0.033 - 0.08) / 2, 0] })],
    });
    const latch = r.body({
      name: 'arrest', at: [f * REST_X, PY, cz], mass: 8, role: 'worked', friction: 0,
      parts: [
        part.box([LIP, 0.03, 0.2], { at: [0, lower - 0.015 - PY, 0] }),
        part.box([LIP, 0.025, 0.1], { at: [0, upper + 0.0125 - PY, -0.05] }),
        part.box([LIP, upper + 0.025 - (lower - 0.03), 0.03], { at: [0, (upper + 0.025 + lower - 0.03) / 2 - PY, -0.01] }),
      ],
    });
    r.slide(r.room, latch, {
      at: [f * REST_X, PY, cz], axis: [0, 0, 1], stops: [0, REST_TRAVEL],
      handle: { name: 'arrest', at: [0, 0, 0.005], normal: [0, 0, 1] },
    });

    // The shelf on the back wall over the middle of the scale, on two brackets, and the basket on it, with a taller back
    // on the far side. Along the bar they are measured from the middle towards the far side, so x is f times that.
    const SHELF_D = Z + BW / 2 + 0.06 + 3; // from the back wall to just in front of the basket
    const u0 = BX0 - 0.04, u1 = BX1 + 0.16;
    const bracket = (x: number): PartDef => part.hull(
      ([[0, -0.02], [0, -0.32], [SHELF_D - 0.08, -0.02]] as [number, number][]).flatMap(([z, y]) => [[x - 0.015, y, z], [x + 0.015, y, z]]),
    );
    r.body({
      name: 'shelf', at: [0, SHELF_TOP, -3], fixed: true, color: WOOD,
      parts: [part.box([u1 - u0, 0.04, SHELF_D], { at: [(f * (u0 + u1)) / 2, -0.02, SHELF_D / 2] }), bracket(f * (u0 + 0.08)), bracket(f * (u1 - 0.08))],
    });
    const xc = (f * (BX0 + BX1)) / 2, xw = BX1 - BX0;
    r.body({
      name: 'basket', at: [0, SHELF_TOP, 0], fixed: true, color: WICKER, restitution: 0, friction: 0.8,
      parts: [
        part.box([xw, 0.02, BW], { at: [xc, 0.01, Z] }),
        part.box([0.02, WALL_H, BW], { at: [f * (BX0 + 0.01), WALL_H / 2, Z] }),
        part.box([0.02, BACK_H, BW], { at: [f * (BX1 - 0.01), BACK_H / 2, Z] }),
        ...[-1, 1].map((s) => part.box([xw, WALL_H, 0.02], { at: [xc, WALL_H / 2, Z + s * (BW / 2 - 0.01)] })),
        ...[0.05, 0.11].map((y) => part.box([xw + 0.008, 0.018, BW + 0.008], { at: [xc, y, Z], color: BAND, visualOnly: true })),
      ],
    });
    const inBasket = r.zone({ name: 'basket floor', at: [xc, SHELF_TOP + 0.08, Z], size: [xw - 0.04, 0.12, BW - 0.04], look: 'none' });

    // The weights on a table: iron, so size shows weight, each a squat cylinder with a knob on top.
    const TX = 1.75, TZ = -1.25;
    r.box({ name: 'table', at: [TX, 0.4, TZ], size: [0.8, 0.8, 0.5], fixed: true, color: WOOD });
    WEIGHTS.forEach((kg, i) => {
      const rad = trig.cbrt(kg / IRON_DENSITY / (0.6 * Math.PI)), h = 0.6 * rad;
      r.body({
        name: `weight ${kg}`, at: [TX - 0.26 + [0, 0.15, 0.4][i], 0.8 + h / 2 + 0.001, TZ], mass: kg, carry: true, color: IRON, friction: 0.9, ccd: true,
        parts: [part.cylinder(rad, h), part.cylinder(0.3 * rad, 0.35 * rad, { at: [0, h / 2 + 0.175 * rad, 0] })],
      });
    });

    r.goal(inBasket.holds(ball));
  },
});
