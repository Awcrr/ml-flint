//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Timber deck and ram: raise a heavy deck level by driving wedges under its ends, with one ram that can only
// be in one place.
//
// A timber deck lies across the back of the room on two sills, each end held between upright guide pins so it
// can only rise and tip. Its outline floats over it, level, 6 cm above the deck's middle. A slot runs front to
// back through each sill, between low cheeks in front of the deck and, under it, a block either side that the
// deck rests on; a hardwood shoe hangs from the deck's end into the slot, its edge just clear of the floor. A ram
// rides a carriage that clicks along a floor rail from one slot to the other, and drives whatever lies in the slot in
// front of it backwards, 4 cm a click over 48 cm; it only pushes. Once its head is out it sits between the slot's
// cheeks, so the carriage cannot move until the ram is drawn right back. On the bench lie two short steep wedges
// (35 degrees, 10.4 cm tall) and two long shallow ones (8 degrees, 6.8 cm tall). Set in a slot's mouth, either
// kind is driven under the shoe by the full stroke: the steep one slides along the slot and lifts its end 9 cm in
// the last three clicks, the shallow one lifts it 6 cm, a little (5.6 mm) with every click, so it raises its end
// to any height up to 6 cm, wherever the ram stops.
//
// Wedge faces, shoes and slot floors grip at 0.15. A wedge with friction on both faces holds by itself only
// when its slope is gentler than about twice the friction angle (17 degrees here). So the steep wedge lifts
// its end cleanly, but the moment the ram draws back to cross to the other slot, the deck squeezes it
// straight back out and the end drops. The shallow wedge stays wherever it is driven, as a fine screw holds
// its load. So one end must be raised first, with a shallow wedge, and then the ram drawn back and brought
// across to raise the other, last; a steep wedge counts there, as long as the ram is left pressing it.
//
// Variants: whether the sills stand level, or which is the lower, and so how far each end must rise. The outline
// is level and 6 cm over the deck's middle in all three, but the deck lies as its sills let it, and the answer
// turns on which end a shallow wedge can raise, and how far to drive it:
//     v0  level: the deck lies level, each end 6 cm under the outline. A shallow wedge driven home (10 to 12
//         clicks, 12 in the solution) at either end, the ram drawn back and brought across, and the other shallow
//         wedge driven home at the other end (or a steep one driven 11 clicks and left pressed).
//     v1  the right sill lower: the deck lies 2.5 degrees down to the right, its left end 3 cm under the outline and its
//         right end 9 cm. No shallow wedge reaches 9 cm, so the right end needs a steep one, pressed, and goes last.
//         A shallow wedge driven only 5 to 8 clicks (6 in the solution; 8 counts once the deck has settled a few
//         seconds) at the left, where it stays 3 cm up, the ram drawn back and brought across, and a steep wedge driven
//         home at the right and left pressed.
//     v2  the left sill lower: the mirror image. The carriage crosses first, a shallow wedge goes 6 clicks at the right
//         (4 to 7 count, 4 once the deck has settled), and the carriage comes back for a steep wedge at the left.
// A player tells them apart by looking: which way the deck leans, and how far each end lies under its outline,
// the blocks under its low end standing 6 cm lower than at the other and the shoe there shorter. Or by trying: a
// shallow wedge driven home at a low end stops 3 cm short of the outline, and at a leaning deck's high end it
// reaches the outline in six or seven clicks and goes on past it. A shallow wedge driven too far stays there, until
// it is taken out again.
//
// No variant's answer opens another, and none lies on the way to another's: the end done first is left 6 cm up
// in v0 and 3 cm up in v1 and v2, where its shallow wedge stays, and the second end cannot then bring the deck
// level at the outline in any other variant. A shallow wedge stops 3 cm short at a low end, and a steep one
// driven home at an end that needs 6 cm overshoots by 2.2 to 2.4 cm. Of every way of driving a shallow or steep wedge
// 0 to 12 clicks at either end and then either kind at the other, v0 opens only with a shallow wedge driven 10 to 12
// clicks first, v1 only with one driven 5 to 8 at its high end and v2 4 to 7 at its, each with a steep one home at
// its low end (the 8 and the 4 only once the deck has settled), and 9 clicks first opens nothing anywhere. The
// outline holds the deck to 1 cm in height and half a degree of tilt (1.2 cm between the ends).
//
// Physics. The guide pins are a slide and a hinge on a body hidden inside the deck. The shoes sit at the deck's
// front edge, so that hidden body is broad and heavy enough to keep the deck from pitching. The deck and its
// slider weigh 24 kg together, and the wedges are heavy: with a heavier deck the solver lets the ram stall
// short of its last stop against the steep wedge, and light wedges sink into their contacts. Even so a steep
// wedge driven home lifts its end 8.7 of its 9 cm and a shallow one 5.9 of 6, which is why the high end is
// driven 6 clicks rather than 7. The shoe's underside rises steeply behind its edge, and the blocks under the
// deck stand 15 cm high under a level deck, 12 and 18 cm under a leaning one, so a wedge shoved right under the shoe
// by another wedge is squeezed on through and passes under the deck instead of propping it on its corner. The
// ram's head pushes low on a wedge's thick end, so a short wedge is not tipped up over its nose, and its upper
// part, 3 mm back, backs a tall steep wedge up to its top: loaded near its top corner, the steep wedge would otherwise
// tip back over the head and stand propped at a gentle slope, holding its end up without the ram.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const DEG = Math.PI / 180;
const X_S = 0.68; // the slots' centre lines, either side
const SLOT_W = 0.14; // between the cheeks
const CHEEK_W = 0.07;
const Y_F = 0.03; // the slot floor (the sill's base plate)
const GUIDE_H = 0.08; // the cheeks in front of the deck, above the slot floor
const BED_H = 0.15; // the blocks the deck rests on, above the slot floor, under a level deck
const DECK: Vec3 = [1.6, 0.1, 0.5];
const Z_D = -2.3; // the deck's centre line
const Z_E = Z_D + DECK[2] / 2; // its front edge, and the shoes' front faces
const GAP = 0.006; // the shoe's edge over the slot floor
const SHOE_D = 0.07; // the shoe's depth, front to back
const SHOE_BACK = 35; // its underside rises at this slope behind the edge
const LIFT = 0.06; // the deck's middle, from where it lies up to its outline
const SAG = 0.03; // a leaning deck's low end lies this much below level, and its high end as much above
const CLICK = 0.04;
const STROKE = 12; // clicks
const MARGIN = 0.012; // at full stroke the ram's face stops this far in front of the shoe's edge
const HEAD_Z = Z_E + MARGIN + STROKE * CLICK; // the ram's face at rest
const MOUTH = HEAD_Z - 0.008; // a set-down wedge's thick end
const SILL_BACK = -2.98;
const WEDGE_W = 0.11;
// Each wedge, driven home, has the shoe's edge MARGIN down from its top corner, `lift` up: the steep ones a
// low end's 9 cm, the shallow ones 6 cm.
const wedgeSize = (angle: number, lift: number) => {
  const h = lift + GAP + MARGIN * trig.tan(angle * DEG);
  return { length: h / trig.tan(angle * DEG), height: h };
};
const STEEP = wedgeSize(35, LIFT + SAG);
const SHALLOW = wedgeSize(8, LIFT);
const CARRIAGE_Z = HEAD_Z + 0.24;
const ROD = 0.82; // the ram's rod: it stays in the carriage's sleeves over the whole stroke
const RAIL_Y = 0.03;
const BENCH: Vec3 = [1.55, 0.55, -2.15];

type Side = -1 | 1; // left, right
interface Variant {
  /** The sill that stands lower, 2 SAG below the other, so the deck leans down to that end; 0 for level sills. */
  low: Side | 0;
}
const VARIANTS: Variant[] = [{ low: 0 }, { low: 1 }, { low: -1 }];
/** How far the deck's end over a slot must rise to its outline. */
const liftAt = (v: Variant, s: Side) => LIFT + SAG * s * v.low;
/** The end done first: the high end, where a shallow wedge can raise it to its outline; the left, on a level deck. */
const firstEnd = (v: Variant): Side => (v.low === 0 ? -1 : (-v.low as Side));
/**
 * The ram's clicks that drive the shallow wedge at the first end up to its outline. Each lifts it 5.6 mm, so 3 cm
 * takes 5.3 fewer than the full stroke; the steep wedge at the low end stops a few millimetres short of its 9 cm,
 * so the high end is driven to match it, 6 of 12.
 */
const firstClicks = (v: Variant) => Math.floor(STROKE - (LIFT - liftAt(v, firstEnd(v))) / (CLICK * trig.tan(8 * DEG)));

const mouth = (s: Side): Vec3 => [s * X_S, Y_F, MOUTH - 0.1];

export default defineRoom<Variant>({
  id: 'wedges-that-stay',
  number: 117,
  title: 'Timber deck and ram',
  group: 'Screws and wedges',
  abilities: ['planning'],
  goal: 'Raise the deck level into its outline.',
  notes: 'Set a wedge in a slot\'s mouth and the ram drives it under the shoe at that end of the deck. The ram only pushes, and while its head is in a slot the carriage cannot move. Wedges, shoes and slot floors are slick hardwood.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [0.45, -0.15], look: [0.2, 0.12, -2.1] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // A shallow wedge first, driven up to the outline at the high end (the left, on a level deck), where it stays;
    // then the ram drawn back and brought across, and the other end driven home: on a level deck with the other
    // shallow wedge, and at a leaning deck's low end with a steep one, which the ram is left pressing.
    const first = firstEnd(v);
    const clicks = firstClicks(v);
    const cross = (s: Side): SolutionStep[] => (s > 0 ? [{ click: 'carriage', times: 1 }] : []);
    const back = (s: Side): SolutionStep[] => [{ click: 'carriage', times: s > 0 ? -1 : 1 }];
    const second = v.low === 0 ? 'shallow wedge 2' : 'steep wedge 1';
    return [
      ...cross(first),
      { take: 'shallow wedge 1' },
      { put: 'shallow wedge 1', at: mouth(first) },
      { click: 'ram', times: clicks },
      { click: 'ram', times: -clicks },
      ...back(first),
      { take: second },
      { put: second, at: mouth(-first as Side) },
      { click: 'ram', times: STROKE },
    ];
  },
  build(r, v) {
    // Where the deck lies: its underside over each slot, its tilt, and its middle. Its outline is level, LIFT above
    // the middle, so each end must rise liftAt(v, s).
    const under0 = Y_F + BED_H; // the underside's middle
    const sinTilt = (SAG * -v.low) / X_S, tilt = trig.asin(sinTilt), cosTilt = trig.cos(tilt);
    const deckY = under0 + (DECK[1] / 2) * cosTilt;
    /** The underside's height at world x. */
    const underAt = (x: number) => under0 + (x - (DECK[1] / 2) * sinTilt) * trig.tan(tilt);
    /** A world point (x, y) in the deck's frame. */
    const toDeck = (x: number, y: number): [number, number] => [cosTilt * x + sinTilt * (y - deckY), -sinTilt * x + cosTilt * (y - deckY)];

    // The sills: a slick base plate under each slot, a low cheek either side in front of the deck to guide the
    // wedge and hold the ram's head, and under the deck a block either side, topped to its underside.
    for (const s of [-1, 1] as Side[]) {
      const len = MOUTH - SILL_BACK;
      const zc = (MOUTH + SILL_BACK) / 2;
      const guideLen = MOUTH - Z_E, guideZ = (MOUTH + Z_E) / 2 - zc;
      const bedLen = Z_E - SILL_BACK - 0.005, bedZ = (Z_E + SILL_BACK) / 2 - 0.0025 - zc;
      const parts: PartDef[] = [part.box([SLOT_W + 2 * CHEEK_W, Y_F, len + 0.02], { at: [0, Y_F / 2, 0.01] })];
      for (const k of [-1, 1]) {
        const xc = k * (SLOT_W + CHEEK_W) / 2;
        parts.push(part.box([CHEEK_W, GUIDE_H, guideLen - 0.005], { at: [xc, Y_F + GUIDE_H / 2, guideZ - 0.0025] }));
        const corners: Vec3[] = [];
        for (const x of [xc - CHEEK_W / 2, xc + CHEEK_W / 2]) {
          for (const z of [bedZ - bedLen / 2, bedZ + bedLen / 2]) corners.push([x, Y_F, z], [x, underAt(s * X_S + x), z]);
        }
        parts.push(part.hull(corners));
      }
      r.body({ name: s < 0 ? 'left sill' : 'right sill', at: [s * X_S, 0, zc], fixed: true, friction: 0.15, color: '#cbbfa6', parts });
    }

    // The deck, a shoe under each end and a tenon at each end between the guide pins. Each shoe's edge stands GAP
    // over its slot floor, level, whatever the deck's tilt.
    const shoe = (s: Side): PartDef => {
      const top = -DECK[1] / 2 + 0.002, z0 = Z_E - Z_D, z1 = z0 - SHOE_D;
      const corners: Vec3[] = [];
      for (const x of [-0.06, 0.06]) {
        const [edgeX, edgeY] = toDeck(s * X_S + x, Y_F + GAP);
        const [backX, backY] = toDeck(s * X_S + x, Y_F + GAP + SHOE_D * trig.tan(SHOE_BACK * DEG));
        corners.push([edgeX, top, z0], [edgeX, edgeY, z0], [backX, top, z1], [backX, backY, z1]);
      }
      return part.hull(corners, { color: '#5e4030' });
    };
    const deckParts: PartDef[] = [
      part.box(DECK),
      shoe(-1), shoe(1),
      ...[-1, 1].map((s) => part.box([0.1, 0.08, 0.12], { at: [s * (DECK[0] / 2 + 0.05), 0.005, 0] })),
    ];
    for (let i = 1; i < 5; i++) deckParts.push(part.box([DECK[0] - 0.02, 0.004, 0.006], { at: [0, DECK[1] / 2, -DECK[2] / 2 + (i * DECK[2]) / 5], color: '#6f7b87', visualOnly: true }));
    const deck = r.body({ name: 'deck', at: [0, deckY, Z_D], rot: [0, 0, tilt / DEG], mass: 14, friction: 0.15, color: '#8d9aa6', parts: deckParts });
    // Hidden inside the deck: the slider the guide pins amount to, so the deck only rises and tips.
    const slider = r.body({ name: 'deck slider', at: [0, deckY, Z_D], mass: 10, parts: [part.box([1.1, 0.03, 0.4])] });
    r.slide(r.room, slider, { at: [0, deckY, Z_D], axis: [0, 1, 0], limits: [-0.01, 0.16], friction: 0.5 });
    r.hinge(slider, deck, { at: [0, deckY, Z_D], axis: [0, 0, 1], limits: [-0.12, 0.12], friction: 0.5 });
    // The guide pins, standing either side of each tenon.
    for (const s of [-1, 1]) {
      r.body({
        at: [s * (DECK[0] / 2 + 0.05), 0, Z_D], fixed: true, color: '#7d8a92',
        parts: [
          // The base plate stops short of the sill's, so their tops do not overlap.
          part.box([0.1, 0.03, 0.3], { at: [s * 0.025, 0.015, 0] }),
          ...[-1, 1].map((k) => part.cylinder(0.018, 0.5, { at: [0, 0.25, k * (0.06 + 0.015 + 0.018)] })),
        ],
      });
    }

    // The rail, the carriage on it, and the ram on the carriage. The ram's head pushes low on a wedge's thick
    // end (its upper half stands a few millimetres back), so a short wedge is not tipped up over its nose.
    const rail = r.body({ name: 'rail', at: [0, RAIL_Y / 2, CARRIAGE_Z], fixed: true, color: '#7d8a92', parts: [part.box([2.0, RAIL_Y, 0.14])] });
    const plateY = RAIL_Y + 0.004 + 0.01;
    const rodY = Y_F + 0.046;
    const carriage = r.body({
      name: 'carriage', at: [-X_S, plateY, CARRIAGE_Z], mass: 30, role: 'worked',
      parts: [
        part.box([0.24, 0.02, 0.32]),
        ...[-0.1, 0.1].map((z) => part.box([0.08, 0.05, 0.06], { at: [0, rodY - plateY + 0.003, z] })),
        part.box([0.035, 0.16, 0.035], { at: [0.095, 0.09, 0] }),
      ],
    });
    // Two stops, one at each slot: a stop between them would reach no slot, and a push on the rail or the sills would
    // go nowhere while it stood there.
    r.slide(rail, carriage, {
      at: [-X_S, plateY, CARRIAGE_Z], axis: [1, 0, 0], stops: [0, 2 * X_S],
      stiffness: 6000, damping: 2500, maxForce: 160,
      handle: { name: 'carriage', at: [0.095, 0.17, 0], normal: [0, 1, 0] },
    });
    const ramY = Y_F + 0.04, ramZ = HEAD_Z + 0.025;
    const ram = r.body({
      name: 'ram head', at: [-X_S, ramY, ramZ], mass: 10, role: 'worked', friction: 0.4,
      parts: [
        part.box([0.1, 0.024, 0.05], { at: [0, Y_F + 0.004 + 0.012 - ramY, 0] }),
        part.box([0.1, 0.085, 0.047], { at: [0, Y_F + 0.028 + 0.0425 - ramY, 0.0015] }),
        part.box([0.03, 0.03, ROD], { at: [0, rodY - ramY, 0.025 + ROD / 2] }),
      ],
    });
    r.slide(carriage, ram, {
      at: [-X_S, ramY, ramZ], axis: [0, 0, -1], stops: Array.from({ length: STROKE + 1 }, (_, i) => i * CLICK),
      stiffness: 200000, damping: 50000, maxForce: 450,
      handle: { name: 'ram', at: [0, rodY - ramY + 0.015, 0.025 + ROD - 0.02], normal: [0, 1, 0] },
    });

    // The bench and the wedges. Each wedge's origin is the bottom of its thick end, so any wedge set in a
    // slot's mouth lies with its thick end against the ram's face.
    r.body({
      at: BENCH, fixed: true,
      parts: [
        part.box([1.0, 0.05, 0.62], { at: [0, -0.025, 0] }),
        ...[-0.44, 0.44].flatMap((x) => [-0.25, 0.25].map((z) => part.box([0.05, BENCH[1] - 0.05, 0.05], { at: [x, -(BENCH[1] + 0.05) / 2, z] }))),
      ],
    });
    const wedges: BodyRef[] = [];
    const wedge = (name: string, size: { length: number; height: number }, x: number, mass: number, color: string) => {
      const b = r.body({
        name, at: [BENCH[0] + x, BENCH[1] + 0.002, BENCH[2] + 0.26], mass, carry: true, friction: 0.15, color,
        parts: [part.wedge([size.length, size.height, WEDGE_W], { rot: [0, 90, 0], at: [0, size.height / 2, -size.length / 2] })],
      });
      wedges.push(b);
    };
    wedge('steep wedge 1', STEEP, -0.4, 8, '#d0743c');
    wedge('steep wedge 2', STEEP, -0.25, 8, '#d0743c');
    wedge('shallow wedge 1', SHALLOW, 0.1, 10, '#e3b54a');
    wedge('shallow wedge 2', SHALLOW, 0.3, 10, '#e3b54a');
    for (const s of [-1, 1]) {
      r.seat({ name: s < 0 ? 'left slot' : 'right slot', at: [s * X_S, Y_F + 0.002, MOUTH], radius: 0.25, accepts: wedges });
    }

    r.goal(r.outline(deck, { at: [0, under0 + LIFT + DECK[1] / 2, Z_D], vertical: 0.01, angle: 0.5 }));
  },
});
