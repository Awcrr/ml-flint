//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter tree: one lamp, four targets, and a tree of glass splitters that shares the beam out between them.
//
// The lamp on the left wall shines along the room onto the entry mirror, which turns the beam across the room
// through the near and far splitters to the target on the right wall. A splitter is a glass plate: half of a
// beam goes straight through it and half is turned off its face. The near splitter turns half back to the side
// splitter, which passes half on to the back-left target and turns half to the target on the left wall. The far
// splitter turns half to the back target. So the right target is reached only straight through both splitters,
// and only the entry mirror can aim it.
//
// Every plate stands on a turntable, and each click turns it so the beam it turns swings 5 degrees. Turning a
// splitter swings only the half it turns; the half going straight through goes wherever the beam came from. A
// turned beam swings against the beam coming in, so every click of the mirror needs a click of the near and of
// the far splitter the same way round to put their turned beams back on their old headings. The entry mirror
// turns clockwise on a left click and the three splitters anticlockwise (a click shows which way), so that
// correction is a left click on the mirror and a right click on each splitter, or the other way round, never the
// same click everywhere.
//
// At the start the entry mirror is two or three clicks off: its beam runs through both splitters and lands on the
// right wall a metre or more from the target, while the near and far splitters have been turned with it to light
// the back two targets anyway, and the side splitter is turned away. Setting the side splitter lights the left
// target too: three of four, and every single click from there puts a target out. The right target sits on the
// line out of the far splitter, but turning the far splitter only swings the back beam off its target. The mirror
// is the fix, and it swings every beam in the tree: its first click puts out every lit target and lights nothing,
// and only its last lights the right target, however the near and far splitters stand between their starts and
// their answers. The tree is then set again from the root out: the near and far splitters as many clicks as the
// mirror took. The side splitter, once set, stays right, since the near splitter's beam goes back on its old
// heading. Re-aiming the splitters after any mirror click short of the answer lights the same three targets again,
// so the trap is two or three clicks deep: after one click on every turntable, whichever way, the mirror is still
// off, and keeping whatever lights more from there never finishes.
//
// Variants: which way the mirror starts off and how far, and so which way and how many clicks the mirror and the
// near and far splitters take; and which way and how far the side splitter starts off.
//   v0: the mirror two clicks anticlockwise, its beam landing 1.2 m behind the target, towards the back wall; the
//       side splitter three clicks clockwise. Mirror 2 left, near and far 2 right each, side 3 left.
//   v1: the mirror two clicks clockwise, its beam landing 1.0 m in front of the target; the side splitter two
//       clicks clockwise. Mirror 2 right, near and far 2 left each, side 2 left.
//   v2: the mirror three clicks clockwise, its beam landing 1.5 m in front of the target; the side splitter three
//       clicks anticlockwise. Mirror 3 right, near and far 3 left each, side 3 right.
// So knowing that the tree is set from the root out is not the answer: which way and how far the mirror is off is
// read off the right wall, and the side splitter's off the left wall, where its turned beam lands 0.7 m behind the
// left target in v0, 0.5 m behind it in v1 and 0.6 m in front of it in v2. A player tells the variants apart by
// looking at where those two beams land, or by trying: a click of the mirror shows which way its beam goes, and
// how many it takes to reach the target. Nor is it where the stops end: every turntable has nine in every
// variant, but in v0 each answer is the middle one, while in v1 the mirror's, far's and side's answers are six
// stops from their clockwise ends and the near's three, and in v2 the mirror's six, the near's and far's four and
// the side's two, so turning everything to the middle of its travel, or any one variant's count from the ends,
// opens only the variant that count is from. One variant's solution played on another leaves the mirror off, so
// the right target stays dark: v0's and the others' turn it opposite ways, ending four or five clicks off, and
// v1's and v2's turn it the same way, two clicks and three, but their side splitters start off opposite ways, so
// v1's solution leaves v2 one click short on the mirror, near and far and five clicks off on the side splitter,
// and v2's leaves v1 one click past and five off. Played one after another without a reset, no other variant's
// solution or count from the ends, nor two or three of them, opens a variant on the way.
//
// The near and far splitters stand close behind the mirror, on a line its beam takes between the start and the
// answer, so a turned beam put back on its heading slides sideways only about 4 cm (near) or 8.5 cm (far) per mirror
// click. In v0 that is the line one click from the start, towards the back wall, the near 0.47 m and the far 0.99 m
// out. v1 and v2 share a tree laid out on the other side of the target's line: the near 0.47 m out, on the line
// about half a click short of the answer, and the far 1.04 m out, on the line about a click and a quarter short, 6
// and 21 cm from where they stand in v0. The far stands that far out so that in v2, whose near splitter starts three
// clicks off, the near's turned beam lands 2 cm to the left of the back target, not on it, once the mirror alone
// reaches its answer: turning the mirror alone to its answer lights the right target and nothing else in every
// variant. The back targets stand where the beams of the start, of every click between and of the answer land, so
// all of them light them. In v1 and v2, whose far splitter stands further out and whose beams slide across three
// clicks, the back target stands 6.5 cm further right than in v0 and its radius is 21 mm bigger, the back-left
// target stands 1.4 cm further left, and it and the left target are 1 mm smaller. There the travel reaches as far
// as six clicks from the answer, which lights nothing new, but the near's never reaches five or six clicks
// clockwise, where a stray beam would graze a rim. The far plate is 0.64 m wide and the side plate 0.56 m, on
// turntables 0.5 m across that stay clear of the near's, so the beam through the near and far splitters passes
// through their glass, 7 cm or more inside its ends and 16 mm or more clear of the frames, with the mirror, near
// and far each at any stop between its start and its answer, whatever order they are turned in; wherever the tree
// is set again after a mirror click, with the side splitter anywhere between its start and its answer, every beam
// passes 20 mm or more clear of the frames; and a single click from the start with the side splitter set, or from
// the answer, puts out the same targets in every variant, the beams still lit passing 8 mm or more clear of the
// frames. The lamp shines in 20 degrees off the wall so the mirror never turns edge-on to it.

import { defineRoom, part } from '../core/builder.ts';
import { trig } from '../core/exact-math.ts';

const W = 8, D = 8;
const Y = 0.75; // beam height
const CLICK = 2.5; // degrees a turntable turns per click; the beam it turns swings twice as far
const DISC = 0.5; // turntable top
const PH = 0.26; // glass height
const G = Y - DISC; // glass centre above the turntable
// Headings of the answer's beams, in degrees anticlockwise from +x seen from above (90 runs to the back wall).
const LAMP = -20; // lamp to the entry mirror, from the left wall slightly towards the front
const TRUNK = 25; // mirror, through both splitters, to the right target
const BRANCH = 112; // near splitter, through the side splitter, to the back-left target
const FAR_TURN = 103; // far splitter to the back target
const SIDE_TURN = 165; // side splitter to the left target
const rad = (d: number) => (d * Math.PI) / 180;

type Spot = [x: number, z: number];
/**
 * Where the near, far and side splitters stand, where on the back wall the back targets stand, and how big they and
 * the left target are.
 */
interface Tree {
  near: Spot; far: Spot; side: Spot;
  backTarget: { x: number; radius: number }; backLeftTarget: { x: number; radius: number }; leftTargetRadius: number;
}
// For a mirror that starts turned towards the back wall: the near and far splitters on the line its beam takes one
// click from the start.
const TOWARDS_BACK: Tree = {
  near: [-0.994, -0.386], far: [-0.546, -0.646], side: [-1.366, -1.335],
  backTarget: { x: -1.261, radius: 0.125 }, backLeftTarget: { x: -2.37, radius: 0.099 }, leftTargetRadius: 0.108,
};
// For a mirror that starts turned towards the front, two or three clicks: the near splitter on the line its beam takes
// about half a click short of the answer, the far one further out, on the line about a click and a quarter short.
const TOWARDS_FRONT: Tree = {
  near: [-0.968, -0.327], far: [-0.417, -0.479], side: [-1.374, -1.331],
  backTarget: { x: -1.196, radius: 0.146 }, backLeftTarget: { x: -2.384, radius: 0.098 }, leftTargetRadius: 0.107,
};

/**
 * A version of the room: how many clicks anticlockwise the entry mirror starts from the answer (the near and far
 * splitters with it, so the back targets light), how many the side splitter does, the tree laid out for them, and
 * where each turntable's travel ends clockwise, in clicks from the answer: its nine stops run on from there.
 */
interface Variant {
  mirrorClicks: number; sideClicks: number; tree: Tree;
  clockwiseEnds: { mirror: number; near: number; far: number; side: number };
}

export default defineRoom<Variant>({
  id: 'splitter-tree',
  number: 51,
  title: 'Splitter tree',
  group: 'Light and mirrors',
  abilities: ['planning'],
  goal: 'Light all four targets at once.',
  notes: 'The entry mirror and the three glass splitters stand on turntables. A glass splitter lets half of a beam straight through and turns the other half.',
  palette: 'workshop',
  size: [W, 3, D],
  spawn: { at: [-0.65, 3.0], look: [-0.75, 0.5, -1.0] },
  variants: [
    { mirrorClicks: 2, sideClicks: -3, tree: TOWARDS_BACK, clockwiseEnds: { mirror: -4, near: -4, far: -4, side: -4 } },
    { mirrorClicks: -2, sideClicks: -2, tree: TOWARDS_FRONT, clockwiseEnds: { mirror: -6, near: -3, far: -6, side: -6 } },
    { mirrorClicks: -3, sideClicks: 3, tree: TOWARDS_FRONT, clockwiseEnds: { mirror: -6, near: -4, far: -4, side: -2 } },
  ],
  // A left click turns the mirror clockwise and the splitters anticlockwise, so each is clicked back to the answer.
  solution: (v) => [
    { click: 'entry mirror', times: v.mirrorClicks },
    { click: 'near splitter', times: -v.mirrorClicks },
    { click: 'far splitter', times: -v.mirrorClicks },
    { click: 'side splitter', times: -v.sideClicks },
  ],
  build(r, v) {
    // A turntable on a pedestal, with a plate standing in a frame across it. A plate that turns a beam from
    // heading `from` to heading `to` lies at (from + to) / 2; it is built `clicksOff` clicks from there
    // (anticlockwise), and its nine stops run anticlockwise from `clockwiseEnd` clicks from there. `sign` -1 makes
    // a left click turn it clockwise.
    const turntable = ({ name, at: [x, z], from, to, clicksOff, clockwiseEnd, mirror, sign, half }: {
      name: string; at: Spot; from: number; to: number; clicksOff: number; clockwiseEnd: number;
      mirror?: boolean; sign?: 1 | -1; half?: number;
    }) => {
      const w = half ?? 0.2; // half the plate's width
      const disc = Math.min(w, 0.25); // a wider plate overhangs its turntable, which stays clear of its neighbour's
      const pedestal = r.body({
        at: [x, 0, z], fixed: true,
        parts: [
          part.cylinder(0.17, 0.03, { at: [0, 0.015, 0] }),
          part.cylinder(0.045, DISC - 0.02, { at: [0, (DISC - 0.02) / 2, 0] }),
        ],
      });
      const low = G - PH / 2, top = G + PH / 2 + 0.0125;
      const t = r.body({
        name, at: [x, DISC, z], rot: [0, (from + to) / 2 + clicksOff * CLICK, 0], mass: 2, role: 'worked',
        parts: [
          part.cylinder(disc, 0.04),
          part.cylinder(0.025, low - 0.05, { at: [0, (low - 0.01) / 2, 0] }),
          part.box([2 * w + 0.04, 0.03, 0.05], { at: [0, low - 0.015, 0] }),
          mirror
            ? part.box([2 * w, PH, 0.02], { at: [0, G, 0], mirror: true })
            : part.box([2 * w, PH, 0.012], { at: [0, G, 0], splitter: true }),
          part.box([0.02, PH, 0.035], { at: [-w - 0.01, G, 0] }),
          part.box([0.02, PH, 0.035], { at: [w + 0.01, G, 0] }),
          part.box([2 * w + 0.04, 0.025, 0.04], { at: [0, top, 0] }),
        ],
      });
      r.hinge(pedestal, t, {
        at: [x, DISC, z], axis: [0, 1, 0],
        stops: Array.from({ length: 9 }, (_, i) => rad((clockwiseEnd + i - clicksOff) * CLICK)),
        start: clicksOff - clockwiseEnd,
        stiffness: 30, damping: 6, maxForce: 8,
        handle: { name, at: [0, top + 0.0125, 0], sign: sign ?? 1 },
      });
    };

    // The near and far splitters stand about 0.47 m and 1 m from the mirror on a line its beam takes between the start
    // and the answer, 0.5 m or more apart so the turning plates stay clear, and start turned with the mirror.
    const MX = -1.4, MZ = -0.15, lampX = -W / 2 + 0.4; // the lamp shines at the mirror's axis
    r.emitter({ at: [lampX, Y, MZ - (MX - lampX) * trig.tan(rad(-LAMP))], dir: [trig.cos(rad(LAMP)), 0, -trig.sin(rad(LAMP))] });
    const { clockwiseEnds } = v;
    turntable({
      name: 'entry mirror', at: [MX, MZ], from: LAMP, to: TRUNK,
      clicksOff: v.mirrorClicks, clockwiseEnd: clockwiseEnds.mirror, mirror: true, sign: -1,
    });
    turntable({
      name: 'near splitter', at: v.tree.near, from: TRUNK, to: BRANCH,
      clicksOff: v.mirrorClicks, clockwiseEnd: clockwiseEnds.near,
    });
    turntable({
      name: 'far splitter', at: v.tree.far, from: TRUNK, to: FAR_TURN,
      clicksOff: v.mirrorClicks, clockwiseEnd: clockwiseEnds.far, half: 0.32,
    });
    turntable({
      name: 'side splitter', at: v.tree.side, from: BRANCH, to: SIDE_TURN,
      clicksOff: v.sideClicks, clockwiseEnd: clockwiseEnds.side, half: 0.28,
    });

    // The targets, each facing the beam that lights it in the answer. Their sizes put every beam, at every stop
    // combination, 9 mm or more inside a rim or 12 mm or more clear of the target, in every variant.
    const target = ({ name, at: [x, z], beam, radius }: { name: string; at: Spot; beam: number; radius: number }) =>
      r.receiver({ name, at: [x, Y, z], facing: [-trig.cos(rad(beam)), 0, trig.sin(rad(beam))], radius }).lit;
    r.goal(
      target({ name: 'right target', at: [3.82, -2.584], beam: TRUNK, radius: 0.12 }),
      target({ name: 'back target', at: [v.tree.backTarget.x, -3.82], beam: FAR_TURN, radius: v.tree.backTarget.radius }),
      target({ name: 'back-left target', at: [v.tree.backLeftTarget.x, -3.82], beam: BRANCH, radius: v.tree.backLeftTarget.radius }),
      target({ name: 'left target', at: [-3.82, -1.98], beam: SIDE_TURN, radius: v.tree.leftTargetRadius }),
    );
  },
});
