//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lift fork: two shutters on catches that let go only past the top notch and take hold again only at the
// bottom, like the click-clack catch of a sofa bed or the reversing latch of a high-lift jack.
//
// A lamp's beam runs along the back wall through two iron shutters to a target. Each shutter (15 kg) slides freely
// up and down in its frame and has one window, a slot through it, which has to stand level with the beam. A toothed
// strip runs up its outer edge, five notches 8 cm apart, and beside it a pawl swings on a pin: a nose at the top
// that reaches in under a tooth, a weight above the pin, and a finger reaching in across the strip. Leaning in, the
// pawl rests its nose in the teeth, and the shutter can be lifted past it tooth by tooth but settles back onto the
// notch below. Swung back past the point where its weight balances, the pawl rests on a peg clear of the teeth, and
// the shutter slides freely. Two brass dogs on the strip work the finger. The top dog, low on the strip, comes up
// under it only when the shutter is lifted past its top notch, and swings the pawl back; the foot dog, high on the
// strip, comes down on it only when the shutter lands at the bottom, and leans the pawl in again. The lift fork rides
// up the mast of a carriage parked between the shutters; the carriage clicks it under either one, and each click
// lifts a shutter a notch. It only pushes, and it has to end lowered back in its outline.
//
// Each window stands some notches above or below the beam. One below it is lifted to it: each stop of the fork up the
// mast lifts a shutter onto the notch of that number, so it takes as many clicks as its window's notch stands up from
// the bottom. One above it is the puzzle. Lowering the fork under that shutter does nothing: the pawl holds it.
// Taking it past the top and stopping the fork at the window's notch on the way down brings its window to the beam,
// but the fork is still up, and as soon as it comes down the shutter follows it to the bottom. That shutter has to go
// round: up past its top notch, down on the fork all the way to the bottom so that the foot dog sets its pawl again,
// and back up to its window's notch.
//
// The room has three variants, which keep the machine and move the windows and the notches the shutters start on
// (the window's notch is the one that brings it level with the beam):
//     v0  left on its fourth notch, window on its second (two notches above the beam): round, then two clicks;
//         right at the bottom, window on its third (three below): three clicks.
//     v1  left on its top notch, window on its first (four above): round, then one click;
//         right at the bottom, window on its fourth (four below): four clicks.
//     v2  left at the bottom, window on its fourth (four below): four clicks;
//         right on its third, window on its first (two above): round, then one click.
// So one shutter goes round in each, the left in v0 and v1 and the right in v2, and the answers, the shutters'
// notches, left and right, (2, 3), (1, 4) and (4, 1), each have one shutter higher and the other lower than any
// other's: none lies on the way to another by lifting alone, and from one to another a shutter has to go round first.
// Any two differ on both shutters, so no one notch wrong on one shutter turns one answer into another; v0's and v1's
// are the nearest, a notch apart on each. Played on another variant, a solution leaves both windows off the beam by a
// notch or more (8 cm, where the slot is 6 cm tall): a shutter it sends round comes back up to that solution's notch,
// and one it only lifts ends there, or where it started if that was higher. A player tells the variants apart by
// looking: where each window stands against the beam's line from the lamp to the target, above or below and by how
// many notches; or by trying, since a lifted shutter shows its window coming up to the beam, and the fork lowered
// under a shutter shows that it will not come down.
//
// How it is built. Everything is contact: the teeth are wedges, the nose a chamfered block, and the dogs blocks that
// meet the finger in a layer in front of the teeth, where nothing else on the pawl reaches. The pawl's two rests are
// the limits of its hinge. Leaning in, its nose stands 3 mm off the strip and a tooth resting on it turns it further
// in, so a loaded pawl never slips out. Its weight balances over the pin 26 degrees out from the teeth; a tooth
// pushes it out 12 at most, even with the fork lifting five notches at once, while the dogs carry it well past the
// balance either way and it swings 40 to its peg. There is one exception, low on the strip: from its bottom stop, the
// fork lifting five notches at once (or clicked five times quickly) strikes a shutter resting on its first notch (or
// its second, in a shutter whose window is on its first) hard enough that the next tooth knocks the pawl past its
// balance, and the shutter then rides the fork and, lowered, falls to the bottom as if sent round. No shutter starts
// on its first or second notch, and every one that has to come down starts on its third or higher, so this never
// stands in for going round. The pawls are heavy (4 kg), so a shutter resting on one does not set it chattering, and
// the stalk is drawn only, so the weight and the finger set the balance. The fork lifts a shutter 3 cm past each
// notch (2 cm under load), so the nose drops in under the tooth with room to spare. The shutters' slides are heavily
// damped: one dropped from the top falls at a quarter of a metre a second and lands softly enough for the foot dog to
// set the pawl. The pawls stand outside the shutters, the fork's tines between them, so nothing but the two dogs ever
// moves a pawl, and a raised fork driven sideways runs into the shutter's edge and stops rather than passing over it.
// The dogs are fixed, not hinged to fold aside, because the pawl's finger stands clear of the top dog once the pawl
// has swung back, and clear of the foot dog while it leans in.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

const ZF = -2.84; // the shutters' front faces
const ST = 0.08; // a shutter's thickness
const ZB = ZF - ST / 2; // the beam's line, through the middle of the shutters
const SW = 0.5, SH = 0.76; // a shutter's width and height
const YS = 0.45; // a shutter's underside at the bottom of its travel
const NOTCH = 0.08;
const LIFT = 0.03; // the fork lifts a shutter this far past each notch, so the pawl drops in under the tooth
const SMAX = 6 * NOTCH + LIFT + 0.012; // the top of a shutter's travel
const YT = YS + 0.7; // the top of a pawl's nose
const TD = 0.03, TH = 0.04; // a tooth's depth and height
const YB = YS + 0.64; // the beam
const SLOT = 0.06;
const PX = 0.055, PY = 0.16; // a pawl's pin, beyond the teeth's root and under its nose
const ON_OFF = deg(40); // the pawl's swing from on to off
const FINGER = 0.15, FINGER_A = deg(200);
const BOB: [number, number] = [-0.026, 0.115], BOB_R = 0.03; // the weight on the pawl's tail, in its frame (x away from the shutter)
const DOG_X0 = -0.06, DOG_X1 = -0.015; // the dogs, inside the teeth's root
const DOG_ON = 0.0; // the foot dog's underside above the pin, with the shutter at the bottom
const DOG_OFF = 0.026 - (6 * NOTCH + LIFT - 0.009); // the top dog's top above the pin, with the shutter at the bottom
const C0 = 0.04; // the lowered fork's tines stand this far under a shutter at the bottom
const FORK0 = YS - C0; // the tines' top, lowered
const FORK_STOPS = [0, ...[1, 2, 3, 4, 5, 6].map((k) => C0 + k * NOTCH + LIFT)];
const ZM = ZF + 0.17; // the carriage's mast

/** A shutter in one variant: the notch it starts on, and the notch that brings its window level with the beam. */
interface Shutter { start: number; window: number }
interface Variant { left: Shutter; right: Shutter }
const VARIANTS: Variant[] = [
  { left: { start: 4, window: 2 }, right: { start: 0, window: 3 } },
  { left: { start: 5, window: 1 }, right: { start: 0, window: 4 } },
  { left: { start: 0, window: 4 }, right: { start: 3, window: 1 } },
];

/**
 * The clicks that bring a shutter's window to the beam with the fork under it: past the top notch and ridden all the
 * way down first if its window stands above the beam, then up to its window's notch, and the fork lowered again.
 */
const bringToBeam = ({ start, window: windowNotch }: Shutter): SolutionStep[] => [
  ...(start > windowNotch ? [{ click: 'fork', times: 6 }, { click: 'fork', times: -6 }] : []),
  ...(windowNotch > 0 ? [{ click: 'fork', times: windowNotch }, { click: 'fork', times: -windowNotch }] : []),
];

const IRON = '#6d7180', DARK = '#3f4148', SLOTC = '#2a2b31', BRASS = '#f0b84a', PAWL = '#7f9fd0', BOARD = '#e2bdb0', TRIM = '#c49486', RAIL = '#8a7a82';

/** A box between two corners. */
const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef =>
  part.box([Math.abs(x1 - x0), y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

/** Parts given in world coordinates, moved into the frame of a body built at `o`. */
const rel = (o: Vec3, parts: PartDef[]): PartDef[] => parts.map((p) => ({ ...p, at: [p.at[0] - o[0], p.at[1] - o[1], p.at[2] - o[2]] }));

export default defineRoom<Variant>({
  id: 'past-the-top',
  number: 121,
  title: 'Lift fork',
  group: 'Ratchets and clutches',
  abilities: ['planning'],
  goal: 'Shine the lamp through the windows in both shutters onto the target, with the lift fork lowered in its outline.',
  notes: 'The lift fork rides up its mast and only pushes. Each shutter slides freely in its frame; the weighted pawl beside it either leans in on its teeth or rests swung back against a peg.',
  palette: 'sherbet',
  size: [7, 3, 6],
  spawn: { at: [0, -1.05], look: [0, 0.95, ZF] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: 'carriage', times: -1 },
    ...bringToBeam(v.left),
    { click: 'carriage', times: 2 },
    ...bringToBeam(v.right),
    { click: 'carriage', times: -1 },
  ],
  build(r, v) {
    // The frame: a board on the back wall, and for each shutter two rails behind its edges, a head across the
    // top, the stops its corners rest on at the bottom, and the plate its pawl's pin stands out from.
    const ZW = -2.975, ZR = ZF - ST - 0.004; // the board's face, and the rails' face
    const frameParts: PartDef[] = [
      box(-1.02, 1.02, 0.08, 1.9, -3.0, ZW, { color: BOARD }),
      box(-1.02, 1.02, 1.9, 1.95, -3.0, ZW + 0.02, { color: TRIM }),
      box(-1.02, 1.02, 0.03, 0.08, -3.0, ZW + 0.02, { color: TRIM }),
    ];
    for (const side of [-1, 1]) {
      const cx = side * 0.5, py = YT - PY, px = cx + side * (SW / 2 + PX);
      for (const e of [-1, 1]) {
        frameParts.push(box(cx + e * (SW / 2 - 0.025), cx + e * (SW / 2 + 0.035), 0.08, 1.8, ZW, ZR, { color: RAIL }));
        frameParts.push(box(cx + e * (SW / 2 - 0.035), cx + e * (SW / 2 + 0.005), YS - 0.035, YS, ZR, ZF, { color: RAIL, visualOnly: true }));
      }
      frameParts.push(box(cx - SW / 2 - 0.06, cx + SW / 2 + 0.06, 1.77, 1.83, ZW, ZF + 0.02, { color: RAIL }));
      frameParts.push(box(px - 0.045, px + 0.045, py - 0.1, py + 0.06, ZW, ZW + 0.012, { color: RAIL }));
      // The pin the pawl swings on, and the peg its weight rests against when it has swung off.
      const pin = (x: number, y: number, r: number, z1: number) =>
        frameParts.push(part.cylinder(r, z1 - ZW, { at: [x, y, (ZW + z1) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }));
      pin(px, py, 0.009, ZF + 0.094);
      frameParts.push(part.cylinder(0.015, 0.01, { at: [px, py, ZF + 0.088], rot: [90, 0, 0], color: DARK, visualOnly: true }));
      const [bx, by] = [trig.cos(ON_OFF) * BOB[0] + trig.sin(ON_OFF) * BOB[1], -trig.sin(ON_OFF) * BOB[0] + trig.cos(ON_OFF) * BOB[1]];
      const d = trig.hypot(bx, by), reach = BOB_R + 0.01;
      pin(px + side * (bx + (reach * by) / d), py + by - (reach * bx) / d, 0.01, ZF + 0.09);
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });

    /** A shutter, its strip on the edge on side `side`, with its pawl beyond. */
    const shutter = (name: string, side: 1 | -1, { start, window: target }: Shutter) => {
      const cx = side * 0.5;
      const xr = cx + side * SW / 2; // the teeth's root
      const X = (d: number) => xr + side * d; // a distance out from the root
      const o: Vec3 = [cx, YS + SH / 2, ZB];
      const slotY = YB - target * NOTCH;
      const parts: PartDef[] = [
        box(cx - SW / 2, cx + SW / 2, YS, slotY - SLOT / 2, ZF - ST, ZF),
        box(cx - SW / 2, cx + SW / 2, slotY + SLOT / 2, YS + SH, ZF - ST, ZF),
        box(cx - SW / 2, cx + SW / 2, slotY - SLOT / 2, slotY + SLOT / 2, ZF - ST, ZB - 0.02, { color: SLOTC }),
        // The toothed strip along the edge, the teeth facing the pawl.
        box(X(-0.09), X(0), YS + 0.01, YT + 0.03, ZF, ZF + 0.04, { color: DARK }),
      ];
      for (let k = 1; k <= 5; k++) {
        const u = YT - k * NOTCH;
        parts.push(part.wedge([TD, TH, 0.04], { at: [X(TD / 2), u + TH / 2, ZF + 0.02], rot: [0, side > 0 ? 0 : 180, 0], color: DARK }));
      }
      const py = YT - PY;
      // The foot dog over the pawl's finger, and the top dog under it.
      parts.push(box(X(DOG_X0), X(DOG_X1), py + DOG_ON, py + DOG_ON + 0.03, ZF + 0.04, ZF + 0.082, { color: BRASS }));
      parts.push(box(X(DOG_X0), X(DOG_X1), py + DOG_OFF - 0.03, py + DOG_OFF, ZF + 0.04, ZF + 0.082, { color: BRASS }));
      const body = r.body({
        name, at: [o[0], o[1] + start * NOTCH + 0.001, o[2]], mass: 15, color: IRON, friction: 0.3,
        parts: rel(o, parts),
      });
      r.slide(frame, body, { at: [cx, o[1] + start * NOTCH, ZB], axis: [0, 1, 0], limits: [-start * NOTCH - 0.001, SMAX - start * NOTCH], friction: 600 });

      // The pawl, built on: its nose under the teeth, its finger under the foot dog. In its own frame x points
      // away from the shutter, so the two pawls are mirror images.
      const P: Vec3 = [X(PX), py, ZF];
      const m = (x: number) => side * x;
      const a0 = 0.046, a1 = 0.082; // the pawl's plate, in front of the strip
      const nose = part.hull([
        [-PX + 0.003, PY], [-0.006, PY], [-0.006, PY - 0.016], [-PX + 0.013, PY - 0.016], [-PX + 0.003, PY - 0.008],
      ].flatMap(([x, y]) => [[m(x), y, 0.004], [m(x), y, 0.078]] as Vec3[]));
      const fc = FINGER / 2;
      const pawl = r.body({
        name: `${name} pawl`, at: P, mass: 4, color: PAWL, friction: 0.2,
        parts: [
          nose,
          part.box([0.02, PY - 0.008, a1 - a0], { at: [m(-0.006), (PY - 0.008) / 2, (a0 + a1) / 2], visualOnly: true }),
          part.cylinder(BOB_R, a1 - a0, { at: [m(BOB[0]), BOB[1], (a0 + a1) / 2], rot: [90, 0, 0], color: DARK }),
          part.cylinder(0.022, a1 - a0, { at: [0, 0, (a0 + a1) / 2], rot: [90, 0, 0] }),
          part.box([FINGER, 0.018, 0.024], { at: [m(fc * trig.cos(FINGER_A)), fc * trig.sin(FINGER_A), 0.062], rot: [0, 0, side * ((FINGER_A * 180) / Math.PI - 180)] }),
        ],
      });
      r.hinge(frame, pawl, { at: P, axis: [0, 0, side], limits: [-ON_OFF, 0], friction: 0.05 });
      return { body, pawl };
    };
    shutter('left shutter', -1, v.left);
    shutter('right shutter', 1, v.right);

    // The carriage, and the lift fork riding up its mast, its tines reaching back under the shutters.
    const carriage = r.body({
      name: 'carriage', at: [0, 0.07, ZM], mass: 15, role: 'worked',
      parts: [
        part.box([0.4, 0.1, 0.3], { at: [0, 0, 0.02] }),
        part.box([0.03, 0.95, 0.04], { at: [-0.08, 0.52, 0], color: DARK }),
        part.box([0.03, 0.95, 0.04], { at: [0.08, 0.52, 0], color: DARK }),
        part.box([0.19, 0.03, 0.04], { at: [0, 1.0, 0], color: DARK }),
      ],
    });
    r.slide(r.room, carriage, {
      at: [0, 0.07, ZM], axis: [1, 0, 0], stops: [-0.5, 0, 0.5], start: 1,
      stiffness: 9000, damping: 4000, maxForce: 200, handle: { name: 'carriage', at: [0, 0, 0.17], normal: [0, 0, 1] },
    });
    const tineZ0 = ZF - ST + 0.005, tineZ1 = ZM;
    const fork = r.body({
      name: 'fork', at: [0, FORK0, ZM], mass: 8, role: 'worked',
      parts: [
        part.box([0.12, 0.12, 0.05], { at: [0, -0.03, 0] }),
        ...[-0.05, 0.05].map((x) => part.box([0.03, 0.03, tineZ1 - tineZ0], { at: [x, -0.015, (tineZ0 + tineZ1) / 2 - ZM] })),
        // A plate across its face, in front of the mast, that its handle stands on.
        part.box([0.19, 0.06, 0.01], { at: [0, -0.03, 0.03], visualOnly: true }),
      ],
    });
    r.slide(carriage, fork, {
      at: [0, FORK0, ZM], axis: [0, 1, 0], stops: FORK_STOPS,
      stiffness: 90000, damping: 7500, maxForce: 400, handle: { name: 'fork', at: [0, -0.03, 0.035], normal: [0, 0, 1] },
    });

    r.emitter({ at: [-1.2, YB, ZB], dir: [1, 0, 0] });
    const target = r.receiver({ at: [1.2, YB, ZB], facing: [-1, 0, 0] });

    r.goal(target.lit, r.outline(fork, { at: [0, FORK0, ZM] }));
  },
});
