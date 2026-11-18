//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Steelyard: hang two iron blocks from a steelyard and bring its beam level with the sliding poise.
//
// The steelyard hangs from a ceiling bracket by an eye above the beam, so it swings freely on the pin and, its
// weight hanging under the pin, settles back towards level; stops hold it to 12 degrees either way. Its short arm
// carries three hooks, the near one 0.2 m from the pin, the middle one 0.4 m and the far one 0.6 m out. The long arm
// carries the poise, a 4.5 kg iron collar that steps along it in 0.2 m notches from 0.2 m to 1.2 m, six notches, and
// ends in a brass knob. Each notch the poise moves out balances 0.9 kg m, as much as a load of the poise's own weight
// on the near hook, so a block counts its weight in poises times its hook's number (near 1, middle 2, far 3), in
// notches. The knob makes the long arm the heavier: bare, the beam rests down on the long side even with the poise at
// its first notch, which balances a load of four notches, and the last balances nine. The two blocks are of one iron
// with the poise, so size shows weight, and each weighs a whole number of half poises. A stool stands under each
// hook, the big block on the far one and the small block on the near one.
//
// A load counts by its distance from the pin, and the beam levels only if the two blocks count a whole number of
// notches from four to nine: a load half way between two notches leaves the beam on a stop at both, and one outside
// the poise's reach leaves it on a stop at every notch. The goal also wants the poise on a notch (within 1 cm) and
// the beam within half a degree of level: clicked left and right in turn, the poise can be kept hovering half way
// between two notches, where it would level a load of a whole number of half notches.
// Variants: the blocks' weights change, and with them the one way of hanging them that levels the beam. The notches
// each way counts (* the answer; the poise reaches from 4 to 9):
//                               v0  9 + 2.25 kg        v1  20.25 + 2.25 kg    v2  15.75 + 4.5 kg
//                                   (2 and 1/2 poise)      (4 1/2 and 1/2)        (3 1/2 and 1)
//     big near,   small middle      3                      5 1/2                  5 1/2
//     big near,   small far         3 1/2                  6 *                    6 1/2
//     big middle, small near        4 1/2                  9 1/2                  8 *
//     big middle, small far         5 1/2                  10 1/2                 10
//     big far,    small near        6 1/2                  14                     11 1/2
//     big far,    small middle      7 *                    14 1/2                 12 1/2
// So v0 is answered with the big block on the far hook, the small one on the middle hook and the poise at its fourth
// notch (0.8 m); v1 with the big block near, the small one far and the poise at its third (0.6 m); v2 with the big
// block on the middle hook, the small one near and the poise at its fifth (1.0 m). Each answer puts each block on a
// different hook from the other two answers, so any two answers are both blocks' moves apart: a near miss of one
// answer, a block on the wrong hook or the poise a notch off, is no other's, and a plan that plays every answer in
// turn hangs both blocks afresh for each (16 actions, against 6, 7 and 8 for the answers alone). Hanging each block
// straight up from its stool, the obvious move, counts 6 1/2, 14 and 11 1/2: half a notch off in v0, and past the
// end of the arm in v1 and v2. The heavy block nearest the pin is right only in v1; in v0 the heavy block goes far
// out, and in v2 on the middle hook. Each way of hanging the blocks levels the beam in one variant at most, so no
// variant's answer opens another or lies on the way to one: played on another variant, each leaves the beam on a
// stop at every notch. A player tells the variants apart by the blocks against the poise (v0 and v1 have the same
// small block, half the poise, and big blocks plainly apart, twice the poise and four and a half times; in v2 the
// small block is the poise's twin and the big one three and a half poises), or by weighing them: a block hung alone
// levels the beam at the notch that balances its count, sends it from one stop to the other between two notches if
// it counts a half more, and leaves it down on the long side at every notch if it counts less than four.
//
// Each hook's seat is a free hinge in the line of the beam, so a load counts at its hook however the beam tilts or
// the block swings, and the beam's only steadying is its weight hanging 5 cm under the pin: half a notch
// (0.45 kg m) is more than it can take within its stops even with the heaviest blocks hung, so every wrong way lies
// on a stop at every notch, and the answers settle level. With the poise on a notch, a wrong way's beam swings
// through level too quickly to stay within half a degree for the goal's second, however the poise is clicked. The
// stools stand 14 cm under the heaviest block hung level, so no hung block reaches its stool even with the beam on a
// stop (the far hook drops 12.5 cm there) and the stools never prop the beam. A block's bail is too short for the
// other block to be squeezed onto it under the beam. The blocks are small enough to hang on neighbouring hooks in
// either order.
//
// So that it can be played with its goal hidden, both blocks start hung, each straight up from its stool, the big one
// on the far hook and the small one on the near hook, and a block goes down only on a hook, never loose. Both blocks
// hung is a part of the goal the room would not otherwise show: a block weighed alone levels the beam at a notch, and
// with the other on its stool the room would stay shut with no sign why. So a block is always on a hook or in the
// hand, and the start is the obvious move made, which counts 6 1/2, 14 and 11 1/2, wrong in every variant, so the beam
// lies on a stop at every notch until the blocks are moved. A block can still be weighed alone, by holding the other.
// The answers are 5, 8 and 6 actions: v0 moves the small block to the middle hook, v2 the big block to the middle hook,
// and v1, where each block wants the other's hook, the small block to the middle hook while the big one goes near.

import { any, defineRoom, level, part, volume } from '../core/builder.ts';
import type { BodyRef } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.5; // the plane the beam swings in
const PX = -0.55; // the pin's x
const PY = 1.3; // the beam's line: the poise, the hooks' hinges
const DROP = 0.05; // the pin stands this far above the beam's line
const HOOKS = { near: 0.2, middle: 0.4, far: 0.6 } as const; // the hooks, out along the short arm
type Hook = keyof typeof HOOKS;
const POISE0 = 0.2, NOTCH = 0.2, NOTCHES = 6, POISE_KG = 4.5;
const FIRST = 4; // the load, in notches, that the poise at its first notch balances
const ON_NOTCH = 0.01; // the poise counts as on a notch within this of it
const LEVEL = 0.5; // the beam counts as level within this, in degrees
const LONG = 1.28, SHORT = 0.67;
const BEAM_KG = 1.5;
const KNOB_X = 1.32, KNOB_R = 0.04; // the brass knob at the end of the long arm, clear of the poise at its last notch
const RING = 0.075; // a hook's bend, below the beam's line, where the bail's bar sits
const BAIL = 0.05; // bail bar to block top: too short for one block to sit on the other under the beam
const SIDE_9KG = 0.14; // a 9 kg block's side: of one iron, a block's side goes as the cube root of its mass
const side = (kg: number) => SIDE_9KG * trig.cbrt(kg / 9);
const BIGGEST = 20.25; // the heaviest block in any variant
const STOOL = PY - RING - BAIL - side(BIGGEST) - 0.14; // the heaviest block, hung on the far hook, clears its stool even at a stop
const STOOL_W = 0.18; // a stool's top, along the beam: the hooks are 20 cm apart
const START = { big: 'far', small: 'near' } as const satisfies Record<string, Hook>; // the hooks the blocks start on
const IRON = '#5c6169', BRASS = '#c99a45', INK = '#3b2f27', WOOD = '#b78a5a';

interface Variant {
  /** The blocks' masses, kg. */
  big: number;
  small: number;
  /** The only hooks that level the beam with them, and the notch (from the first, 0) the poise then stands at. */
  answer: { big: Hook; small: Hook; notch: number };
}
const VARIANTS: Variant[] = [
  { big: 9, small: 2.25, answer: { big: 'far', small: 'middle', notch: 3 } },
  { big: 20.25, small: 2.25, answer: { big: 'near', small: 'far', notch: 2 } },
  { big: 15.75, small: 4.5, answer: { big: 'middle', small: 'near', notch: 4 } },
];

const deg = (d: number) => (d * Math.PI) / 180;
const hookX = (h: Hook) => PX - HOOKS[h];

export default defineRoom<Variant>({
  id: 'steelyard',
  number: 26,
  title: 'Steelyard',
  group: 'Levers and weights',
  abilities: ['experimentation', 'quantitative-reasoning'],
  goal: "Hang both iron blocks on the steelyard's hooks, with the poise on a notch and the beam level.",
  notes: 'The steelyard swings on its pin. The poise steps along the long arm, notch by notch; the knob at the arm\'s end weights it. Either block\'s bail hangs on any hook. The blocks and the poise are all one iron, so size shows weight.',
  palette: 'orchard',
  size: [6.5, 3, 6.5],
  spawn: { at: [-0.1, 0.55], look: [-0.25, 1.12, Z] },
  variants: VARIANTS,
  solution: ({ answer }): SolutionStep[] => {
    // Both blocks start hung, the big one on the far hook and the small one on the near hook, and a block goes down
    // only on a hook. A block already on its hook stays; one whose hook holds the other block waits for it to move, and
    // when each wants the other's hook, the small one goes to the middle hook first. Each is put just under its hook,
    // which it reaches however the beam tilts.
    const hang = (name: string, h: Hook): SolutionStep[] => [{ take: name }, { put: name, at: [hookX(h), PY - RING - BAIL, Z] }];
    const smallMove = answer.small === START.small ? [] : hang('small block', answer.small);
    const bigMove = answer.big === START.big ? [] : hang('big block', answer.big);
    const moves: SolutionStep[] = answer.big === START.small && answer.small === START.big
      ? [...hang('small block', 'middle'), ...bigMove, ...smallMove]
      : answer.small === START.big ? [...bigMove, ...smallMove] : [...smallMove, ...bigMove];
    return [...moves, { click: 'poise', times: answer.notch }];
  },
  build(r, v) {
    // The bracket: a plate on the ceiling and a rod down behind the beam, carrying the pin.
    const pinY = PY + DROP, top = 3;
    const bracket = r.body({
      at: [PX, 0, Z], fixed: true,
      parts: [
        part.box([0.26, 0.04, 0.2], { at: [0, top - 0.02, -0.07] }),
        part.box([0.04, top - pinY + 0.04, 0.04], { at: [0, (top + pinY - 0.04) / 2, -0.07] }),
        part.cylinder(0.012, 0.12, { at: [0, pinY, -0.025], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [0, pinY, 0.036], rot: [90, 0, 0], visualOnly: true }),
      ],
    });

    // The beam: a slender long arm with its notches, a stouter short arm with a cap at its end, the eye it hangs by,
    // and a J-hook under the short arm at each hook's hinge.
    const solid: PartDef[] = [
      part.box([LONG, 0.045, 0.035], { at: [LONG / 2, 0, 0] }),
      part.box([SHORT, 0.06, 0.045], { at: [-SHORT / 2, 0, 0] }),
    ];
    const hookParts = (x: number): PartDef[] => [
      part.box([0.018, RING - 0.012, 0.016], { at: [x, -0.03 - (RING - 0.024) / 2, -0.016], visualOnly: true }),
      part.box([0.018, 0.016, 0.05], { at: [x, -RING - 0.016, 0], visualOnly: true }),
      part.box([0.018, 0.04, 0.014], { at: [x, -RING - 0.004, 0.02], visualOnly: true }),
    ];
    const beam = r.body({
      name: 'beam', at: [PX, PY, Z], mass: BEAM_KG, color: BRASS,
      parts: [
        ...solid,
        part.box([0.03, 0.075, 0.055], { at: [-SHORT, 0, 0], visualOnly: true }),
        // The eye: two cheeks up from the beam round the pin, and a boss on each.
        ...[-1, 1].map((s) => part.box([0.05, DROP + 0.02, 0.008], { at: [0, DROP / 2, s * 0.026], visualOnly: true })),
        part.cylinder(0.03, 0.06, { at: [0, DROP, 0], rot: [90, 0, 0], visualOnly: true }),
        ...Array.from({ length: NOTCHES }, (_, i) =>
          part.box([0.006, 0.028, 0.004], { at: [POISE0 + i * NOTCH, 0, 0.0195], color: INK, visualOnly: true })),
        ...Object.values(HOOKS).flatMap((d) => hookParts(-d)),
      ],
    });
    r.hinge(bracket, beam, { at: [PX, pinY, Z], axis: [0, 0, 1], limits: [deg(-12), deg(12)], friction: 6 });

    // The knob on the end of the long arm, weighted so the bare beam with the poise at its first notch balances a
    // load of FIRST notches on the short arm.
    const vols = solid.map((p) => volume(p.shape));
    const beamMoment = (BEAM_KG * solid.reduce((s, p, i) => s + vols[i] * p.at[0], 0)) / vols.reduce((a, b) => a + b, 0);
    const knob = r.body({
      name: 'knob', at: [PX + KNOB_X, PY, Z], mass: (FIRST * POISE_KG * NOTCH - POISE_KG * POISE0 - beamMoment) / KNOB_X, color: BRASS,
      parts: [part.ball(KNOB_R)],
    });
    r.weld(beam, knob);

    // The poise: an iron collar, as heavy as it is big, stepping along the long arm.
    const poise = r.body({ name: 'poise', at: [PX + POISE0, PY, Z], mass: POISE_KG, role: 'worked', color: IRON, parts: [part.box([side(POISE_KG), side(POISE_KG), side(POISE_KG)])] });
    const stops = Array.from({ length: NOTCHES }, (_, i) => i * NOTCH);
    const slide = r.slide(beam, poise, {
      at: [PX + POISE0, PY, Z], axis: [1, 0, 0], stops,
      stiffness: 2500, damping: 700, maxForce: 60, handle: { name: 'poise', at: [0, 0, side(POISE_KG) / 2], normal: [0, 0, 1] },
    });
    // The poise stands on a notch, not on its way between two.
    const onNotch: Check = (sim) => {
      const along = sim.jointPosition(slide.id);
      return stops.some((stop) => Math.abs(along - stop) < ON_NOTCH);
    };

    // The blocks, hung from the hooks when the room is built, the big one on the far hook and the small one on the near
    // hook, each over a stool. A block's origin is where a hook's hinge takes it, just above its bail's bar. A block
    // goes down only on a hook, never loose.
    const block = (name: string, kg: number, h: Hook): BodyRef => {
      const s = side(kg);
      return r.body({
        name, at: [hookX(h), PY, Z], mass: kg, carry: true, seatsOnly: 'strict', color: IRON, linearDamping: 1.5, angularDamping: 2,
        parts: [
          part.box([s, s, s], { at: [0, -RING - BAIL - s / 2, 0] }),
          ...[-1, 1].map((sx) => part.box([0.012, BAIL, 0.012], { at: [sx * 0.03, -RING - BAIL / 2, 0], visualOnly: true })),
          part.box([0.075, 0.014, 0.014], { at: [0, -RING, 0], visualOnly: true }),
        ],
      });
    };
    const big = block('big block', v.big, START.big);
    const small = block('small block', v.small, START.small);

    // The hooks: a block's bail hangs on any, free to swing about the hook's hinge in the beam's line.
    const hooks = (Object.keys(HOOKS) as Hook[]).map((h) => r.seat({
      name: `${h} hook`, body: beam, at: [hookX(h), PY, Z], attach: 'hinge', axis: [0, 0, 1], radius: 0.12,
      holding: h === START.big ? big : h === START.small ? small : undefined,
    }));

    // A stool under each hook.
    const stool = (x: number) => r.body({
      at: [x, 0, Z], fixed: true, color: WOOD,
      parts: [
        part.box([STOOL_W, 0.03, 0.23], { at: [0, STOOL - 0.015, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) =>
          part.box([0.03, STOOL - 0.03, 0.03], { at: [sx * (STOOL_W / 2 - 0.02), (STOOL - 0.03) / 2, sz * 0.09] })),
        ...[-1, 1].map((s) => part.box([STOOL_W - 0.05, 0.02, 0.02], { at: [0, 0.35, s * 0.09], visualOnly: true })),
      ],
    });
    for (const h of Object.keys(HOOKS) as Hook[]) stool(hookX(h));

    const hung = (b: BodyRef) => any(...hooks.map((hk) => hk.holds(b)));
    r.goal(hung(big), hung(small), onNotch, level(beam, LEVEL));
  },
});
