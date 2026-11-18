//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pegged beam and lamp: three shutters on one balance beam, and a lamp that must shine through all three holes at once.
//
// A long beam runs across the back of the room at chest height. It turns freely on an axle a third of the way
// from its left end, between two stops on a post at its right end: level, or tipped down on its long side. A
// counterweight on the short end holds it up against the level stop until the shutters hung on it outweigh it.
// Square pegs stick out of its front every 0.2 m, three left of the axle and seven right of it, each with a hook
// hanging free on it. Three shutters start on a rail by the target: tall plates, each with one round hole in a
// thick ring. A lamp at the right end shines along under the beam, past every peg and the rail, to a target at
// the left end, so a shutter on any peg stands across the light, and the light gets through only where all
// three holes meet it. At the axle's height, where the rail and the level beam hold them, each hole stands at its
// own height over or under the light (in v0, yellow's 35 cm over, purple's 15 cm over and teal's 10 cm under):
// with the beam level nothing lines up anywhere, and the light falling on the nearest rail shutter shows this
// from the start.
//
// At the lower stop each peg drops in proportion to its distance from the axle, 5 cm for every 0.2 m, and the
// pegs left of the axle rise. So the beam has to be down, and the holes meet the light together only if each
// shutter hangs where its share matches what its hole needs: 0.2 m out for every 5 cm, right of the axle for a
// hole over the light and left of it, where the same tip lifts it, for one under. In v0 that is yellow 1.4 m right
// of the axle, purple 0.6 m right, and teal 0.4 m left. Hung side by side, the holes drop past the light at their
// own rates, and with all three on the long side the hole that has to rise never can.
//
// The shutters' own weight decides the tip, so moving one shutter moves every hole. The beam goes down once
// the shutters' moment about the axle passes 1.5 shutter-metres. Every arrangement's moment is a whole number
// of 0.2, so none sits near that line; each answer's is 1.6, so it tips the beam by itself, but no shutter on
// any peg tips it alone (the farthest gives 1.4), and with the beam level no hole lines up. Fitting one shutter
// at a time by watching where the light stops finds nothing. The light comes from the long end, so the shutter
// it stops on is usually one far out on the long side, and moving that one shifts the moment most, often tipping
// the beam back. Of the 720 ways to hang the three, only the answer lights the target.
//
// Variants: how high each shutter's hole is, and so which peg each one takes. In every variant two holes are
// over the light and one is under it:
//   v0: yellow 35 cm over, purple 15 over, teal 10 under: yellow 1.4 m right, purple 0.6 right, teal 0.4 left.
//   v1: purple 25 cm over, teal 20 over, yellow 5 under: purple 1.0 m right, teal 0.8 right, yellow 0.2 left.
//   v2: teal 30 cm over, yellow 25 over, purple 15 under: teal 1.2 m right, yellow 1.0 right, purple 0.6 left.
// Nineteen sets of three pegs, one on the short side, tip the beam. These three are the only ones among them in
// which, the rings ranked by height alone, no two variants share a rank's peg or stand a peg apart at every rank:
// the highest ring's peg is 1.4, 1.0 or 1.2 m out, the middle one's 0.6, 0.8 or 1.0, and the lowest one's 0.4,
// 0.2 or 0.6 m left. Between any two variants every rank's peg differs, one of them by two pegs. So carrying one
// variant's answer over by rank, seeing which ring is highest but not how high, leaves all three shutters off, and
// the way to the answer is how far over or under the light each hole stands, read off the rings in 5 cm steps. By
// colour the answers lie further apart still: between any two variants one shutter's peg is 0.4 m from where it
// was, one's 1.2 m and one's 1.6 m, so one variant's answer played in another leaves its holes 10, 30 and 40 cm
// off the light. No shutter takes the same peg in two variants, so a mix of two variants' answers is never the
// third's, and a plan that passes through all three answers, by colour or by rank, moves every shutter between
// one and the next: the three solutions played whole, 9 puts. The colours, the plates, the goal and the notes are
// the same in every variant. A player tells them apart by looking: on the rail the three rings stand at three
// heights, the highest the shutter for the farthest peg and the lowest the one for the short side (v0's teal,
// v1's yellow, v2's purple), and the light falls on the teal shutter, the rail's nearest the lamp, 10 cm over its
// hole in v0, 20 cm under it in v1 and 30 cm under in v2. Or by trying: each shutter taken off the rail shows the
// next one's hole against the light, and with the beam down, the shutter the light stops on shows which hole
// misses it, which way and by how much.
//
// Each hook swings plumb on its peg, so a shutter is set down plumb and only the peg's height moves its hole,
// whichever way the beam lies. The plates are long enough that no shutter rises or falls clear of the light at
// either stop, and every hole misses the light by 5 cm or more except where it lines up, against a hole 6 cm
// across. Every part of the beam is centred on the line through the axle, so it has no level of its own and
// always rests on one stop or the other. The beam stands below eye height so the player sees the pegs to
// hang shutters on.
//
// So that it can be played with its goal hidden, a lit target means all three shutters are hung on the beam: all
// three taken off the rail and set down on the floor, out of the light, would let it through to the target too. A
// shutter goes down only on a peg, the beam's or the rail's, never loose, so it is always on the beam, on the rail or
// in the hand; and on the rail it always stops the light, as every hole stands 5 cm or more over or under it there.
// The goal's check does not look at which pegs hold the shutters, only that the target is lit with no shutter in the
// hand, which comes to the same.

import { defineRoom, part, volume, type BodyRef } from '../core/builder.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Y = 1.25; // the axle, and every peg while the beam rests level, low enough that the player sees the pegs
const Z = -1.5; // the beam's centre line
const ZS = Z + 0.13; // where the shutters hang, and the light's line
const PIVOT = -0.72; // the axle
const LIGHT = Y - 0.52; // low enough that a hole 35 cm over it still sits clear of the clip
const PITCH = 0.2; // between pegs
const PEGS = [-3, -2, -1, 1, 2, 3, 4, 5, 6, 7].map((i) => i * PITCH); // three left of the axle, seven right of it
const STEP = trig.asin(0.25); // the lower stop: a peg 0.4 m out sits 10 cm lower than level
const STEP_DEG = (STEP * 180) / Math.PI;
const BEAM_L = -0.72, BEAM_R = 1.52; // the beam's ends, from the axle
const BAR: Vec3 = [BEAM_R - BEAM_L, 0.08, 0.05];
const BEAM_MASS = 6;
const SHUTTER_MASS = 0.8;
const HOOK_MASS = 0.12;
// The beam tips down once the hung shutters' moment about the axle passes this many shutter-metres, more than
// any one shutter gives on the farthest peg (1.4). Every arrangement's moment is a whole number of 0.2
// shutter-metres, so none sits near it: the margin either way is 0.1 shutter-metres, about 0.8 N m.
const TIP_AT = 1.5;
const LAMP_X = 1.85, TARGET_X = -2.75; // the lamp beyond the long end, the target beyond the short end
const RAIL_X = -2.15; // the rail the shutters start on, by the target: three pegs at the axle's height, the beam's spacing
const PEG = 0.03; // square, so its flat top shows where to hang a shutter
const HOOK = 0.06; // a hook's crossbar, where a shutter hangs, is this far under its peg
// A shutter, in its own frame, origin on the hook's crossbar. The plate runs from 10 cm to 77 cm under the
// peg; the light lies 17 cm to 67 cm under a peg, whichever peg and stop.
const PLATE_W = 0.14, PLATE_T = 0.03, PLATE_TOP = -0.1 + HOOK, PLATE_BOTTOM = -0.77 + HOOK;
const HOLE = 0.06;
const RING = 0.11, RING_T = 0.07; // a thick ring round the hole, so its height shows from the side
// Name and colour, in the order they start on the rail from the target's end.
const SHUTTERS: [string, number][] = [['yellow shutter', 5], ['purple shutter', 4], ['teal shutter', 2]];
interface Variant {
  /** How far each shutter's hole stands over the light, in cm, while it hangs at the axle's height: yellow, purple, teal. */
  holes: [number, number, number];
}
// With the beam down a peg drops 5 cm for each pitch out from the axle, so each hole's height names its peg.
const VARIANTS: Variant[] = [
  { holes: [35, 15, -10] }, // yellow 1.4 m right of the axle, purple 0.6 m right, teal 0.4 m left
  { holes: [-5, 25, 20] }, // yellow 0.2 m left, purple 1.0 m right, teal 0.8 m right
  { holes: [25, -15, 30] }, // yellow 1.0 m right, purple 0.6 m left, teal 1.2 m right
];
/** The peg a hole `cm` over the light needs with the beam down: four times as far out as the hole must drop, left of the axle for a hole under the light. */
const answerPeg = (cm: number) => (cm / 100) * 4;
const METAL = '#4c5a66';

const rotZ = (x: number, y: number, a: number): [number, number] => [x * trig.cos(a) - y * trig.sin(a), x * trig.sin(a) + y * trig.cos(a)];
/** Where the peg `x` from the axle is, with the beam level (down = false) or at its lower stop. */
const pegAt = (x: number, down = false): Vec3 => { const [px, py] = rotZ(x, 0, down ? -STEP : 0); return [PIVOT + px, Y + py, ZS]; };

/**
 * A peg sticking out of a bar's front face at x (bar coordinates), with a collar either side of the hook's
 * eye, wider than the eye but flush with the peg's top, so nothing hides the top from a player looking along it.
 */
function peg(x: number): PartDef[] {
  const z0 = 0.025, z1 = ZS - Z + 0.035;
  return [
    part.box([PEG, PEG, z1 - z0], { at: [x, 0, (z0 + z1) / 2] }),
    part.box([0.07, PEG, 0.01], { at: [x, 0, ZS - Z - 0.03] }),
    part.box([0.07, PEG, 0.01], { at: [x, 0, z1 - 0.005] }),
  ];
}

/** A hook: an eye round the peg and a crossbar under it, HOOK below the peg. Origin on the peg, at the light's z. */
function hook(at: Vec3 = [0, 0, 0]): PartDef[] {
  const o = (x: number, y: number): Vec3 => [at[0] + x, at[1] + y, at[2]];
  return [
    part.box([0.074, 0.02, 0.04], { at: o(0, PEG / 2 + 0.01), color: METAL }),
    part.box([0.012, 0.085, 0.04], { at: o(-0.031, -0.0075), color: METAL }),
    part.box([0.012, 0.085, 0.04], { at: o(0.031, -0.0075), color: METAL }),
    part.box([0.074, 0.02, 0.04], { at: o(0, -HOOK), color: METAL }),
  ];
}

/**
 * A shutter: a clip over a hook's crossbar, and a tall plate with one hole `drop` under the crossbar. A thick
 * ring frames the hole, its bore an octagon 6 cm across.
 */
function shutter(drop: number): PartDef[] {
  const a = HOLE / 2, g = RING / 2, w = PLATE_W / 2;
  const c = a * (1 - trig.tan(Math.PI / 8)); // corners cut off the square bore make it an octagon
  const ring = { color: METAL };
  const corner = (sz: number, sy: number) => part.hull(
    [[sz * a, sy * a], [sz * (a - c), sy * a], [sz * a, sy * (a - c)]].flatMap(([z, y]) =>
      [-RING_T / 2, RING_T / 2].map((x): Vec3 => [x, y, z])),
    { at: [0, -drop, 0], ...ring },
  );
  return [
    // The clip: a cap resting on the crossbar, a strap down either face of it, and a block under it.
    part.box([0.03, 0.01, 0.056], { at: [0, 0.015, 0] }),
    part.box([0.03, 0.05, 0.006], { at: [0, -0.005, 0.025] }),
    part.box([0.03, 0.05, 0.006], { at: [0, -0.005, -0.025] }),
    part.box([0.03, 0.025, 0.056], { at: [0, -0.0275 - 0.0025, 0] }),
    part.box([PLATE_T, PLATE_TOP + drop - g, PLATE_W], { at: [0, (PLATE_TOP - drop + g) / 2, 0] }),
    part.box([PLATE_T, -PLATE_BOTTOM - drop - g, PLATE_W], { at: [0, (PLATE_BOTTOM - drop - g) / 2, 0] }),
    part.box([PLATE_T, RING, w - g], { at: [0, -drop, -(w + g) / 2] }),
    part.box([PLATE_T, RING, w - g], { at: [0, -drop, (w + g) / 2] }),
    part.box([RING_T, g - a, RING], { at: [0, -drop + (a + g) / 2, 0], ...ring }),
    part.box([RING_T, g - a, RING], { at: [0, -drop - (a + g) / 2, 0], ...ring }),
    part.box([RING_T, HOLE, g - a], { at: [0, -drop, -(a + g) / 2], ...ring }),
    part.box([RING_T, HOLE, g - a], { at: [0, -drop, (a + g) / 2], ...ring }),
    corner(1, 1), corner(-1, 1), corner(1, -1), corner(-1, -1),
  ];
}

export default defineRoom<Variant>({
  id: 'tapped-beam',
  number: 54,
  title: 'Pegged beam and lamp',
  group: 'Light and mirrors',
  abilities: ['quantitative-reasoning'],
  goal: 'Light the target through the holes in all three shutters, hung on the beam.',
  notes: 'The beam turns freely on its axle between two stops: level, or tipped down on its long side. A shutter set on a peg hangs straight down from its hook, however the beam lies.',
  palette: 'harbour',
  size: [7, 3, 5],
  spawn: { at: [-0.45, 1.3], look: [-0.45, 0.95, -1.4] },
  variants: VARIANTS,
  solution: ({ holes }): SolutionStep[] => {
    // Highest hole first: the shutter for the farthest peg of the three (1.4, 1.0 or 1.2 shutter-metres: the beam
    // stays level), then the other for the long side (2.0, 1.8 or 2.2: the beam tips down to its lower stop), then
    // the one for the short side, on its peg where the beam now holds it (1.6 in every variant: it stays down, and
    // the light gets through).
    const highestFirst = [0, 1, 2].sort((first, second) => holes[second] - holes[first]);
    return highestFirst.flatMap((shutterIndex, step): SolutionStep[] => {
      const name = SHUTTERS[shutterIndex][0];
      return [{ take: name }, { put: name, at: pegAt(answerPeg(holes[shutterIndex]), step === 2) }];
    });
  },
  build(r, { holes }) {
    // The post behind the axle, and the axle through to the beam.
    const post = r.body({
      at: [PIVOT, 0, Z - 0.12], fixed: true,
      parts: [
        part.box([0.1, Y + 0.07, 0.08], { at: [0, (Y + 0.07) / 2, 0] }),
        part.box([0.36, 0.05, 0.3], { at: [0, 0.025, 0] }),
        part.cylinder(0.03, 0.1, { at: [0, Y, 0.06], rot: [90, 0, 0], visualOnly: true }),
      ],
    });

    // The beam: pegs either side of the axle, a hub on the axle, and a counterweight on the short end sized so
    // that, hooks included, the short end outweighs the long one by TIP_AT shutter-metres (solved for the volume
    // that gives that moment at the beam's mass). Every part's centre lies on the line through the axle, so the
    // beam has no level of its own: it rests on one stop or the other. Its friction only damps the swing.
    const hookParts = hook();
    const hookMoment = HOOK_MASS * PEGS.reduce((s, x) => s + x, 0);
    const beamParts: PartDef[] = [part.box(BAR, { at: [(BEAM_L + BEAM_R) / 2, 0, 0] }), ...PEGS.flatMap((x) => peg(x))];
    const A = beamParts.reduce((m, p) => m + volume(p.shape) * p.at[0], 0);
    const V0 = beamParts.reduce((v, p) => v + volume(p.shape), 0);
    const K = -TIP_AT * SHUTTER_MASS - hookMoment; // the beam's own moment, kg m
    const cwW = 0.26, cwH = 0.3, cwX = BEAM_L - cwW / 2;
    const Vc = (K * V0 - BEAM_MASS * A) / (BEAM_MASS * cwX - K);
    beamParts.push(
      part.box([cwW, cwH, Vc / (cwW * cwH)], { at: [cwX, 0, -0.03], color: METAL }),
      part.cylinder(0.05, 0.03, { at: [0, 0, 0.04], rot: [90, 0, 0], visualOnly: true }),
    );
    const beam = r.body({ name: 'beam', at: [PIVOT, Y, Z], mass: BEAM_MASS, role: 'worked', parts: beamParts });
    r.hinge(post, beam, { at: [PIVOT, Y, Z], axis: [0, 0, 1], limits: [-STEP, 0], friction: 1.5 });

    // The stops: two pads on a post behind the beam's right end, one over it where it rests level, one under it
    // at the lower stop, each just clear of the bar where the hinge's limit holds it.
    const PAD: Vec3 = [0.1, 0.025, 0.065], padX = 1.46, padY = BAR[1] / 2 + 0.002 + PAD[1] / 2, padZ = -0.0125;
    const [ux, uy] = [padX, padY], [lx, ly] = rotZ(padX, -padY, -STEP);
    const postX = PIVOT + ux, postTop = Y + uy + PAD[1];
    r.body({
      at: [postX, 0, Z], fixed: true,
      parts: [
        part.box(PAD, { at: [PIVOT + ux - postX, Y + uy, padZ] }),
        part.box(PAD, { at: [PIVOT + lx - postX, Y + ly, padZ], rot: [0, 0, -STEP_DEG] }),
        part.box([0.05, postTop, 0.04], { at: [0, postTop / 2, -0.065] }),
        part.box([0.24, 0.04, 0.2], { at: [0, 0.02, -0.065] }),
      ],
    });

    // The same three shutters in every variant, but for how high each one's hole is.
    // A shutter goes down only on a peg, never loose: so it is always on the beam, on the rail or in the hand.
    const shutters: BodyRef[] = SHUTTERS.map(([name, color], i) => r.body({
      name, at: [RAIL_X + (i - 1) * PITCH, Y - HOOK + 0.002, ZS], mass: SHUTTER_MASS, carry: true, seatsOnly: 'strict', color, friction: 0.8,
      linearDamping: 0.6, angularDamping: 4, parts: shutter(Y - HOOK - (LIGHT + holes[i] / 100)),
    }));

    // A hook hangs free on every peg, so a shutter hung on it is set down plumb whichever way the beam lies (a
    // seat on the beam itself would set it down at the beam's angle). The shutter is welded to the hook, and the
    // pair swings on the peg.
    for (const x of PEGS) {
      const at = pegAt(x);
      const h = r.body({ name: `hook ${x.toFixed(1)}`, at, mass: HOOK_MASS, angularDamping: 3, parts: hookParts });
      r.hinge(beam, h, { at, axis: [0, 0, 1], friction: 0.001 });
      r.seat({ name: `peg ${x.toFixed(1)}`, body: h, at: [at[0], at[1] - HOOK, ZS], attach: 'weld', radius: 0.12, accepts: shutters });
    }

    // The rail the shutters start on, by the target, with fixed hooks like the beam's.
    const rail = r.body({
      at: [RAIL_X, Y, Z], fixed: true,
      parts: [
        part.box([0.66, 0.08, 0.05]),
        ...[-PITCH, 0, PITCH].flatMap((x) => [...peg(x), ...hook([x, 0, ZS - Z])]),
        part.box([0.08, Y + 0.04, 0.06], { at: [0, -(Y + 0.04) / 2 + 0.04, -0.055] }),
        part.box([0.3, 0.05, 0.26], { at: [0, -Y + 0.025, -0.06] }),
      ],
    });
    [-PITCH, 0, PITCH].forEach((x, i) => r.seat({
      name: `rail peg ${i + 1}`, body: rail, at: [RAIL_X + x, Y - HOOK, ZS], attach: 'hinge', axis: [0, 0, 1], radius: 0.12, accepts: shutters,
    }));

    r.emitter({ name: 'lamp', at: [LAMP_X, LIGHT, ZS], dir: [-1, 0, 0] });
    const target = r.receiver({ name: 'target', at: [TARGET_X, LIGHT, ZS], facing: [1, 0, 0] });

    // A shutter on the rail always stops the light, and one can be nowhere else but on the beam or in the hand: so the
    // target lit with no shutter in the hand means all three hang on the beam.
    const handEmpty: Check = (sim) => sim.held() === null;
    r.goal(target.lit, handEmpty);
  },
});
