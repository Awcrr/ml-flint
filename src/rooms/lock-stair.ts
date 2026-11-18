//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three troughs: three troughs stand end to end at different heights, with a cup just past each end of the row. Pass
// the steel ball up into the cup at the end of the top trough, the way a flight of canal locks passes a boat.
//
// Each trough is an open channel on a pivot across its middle. A grip at each end tips that end down, six degrees a
// click, two clicks either way from level; worked back, it tips that end up. A click moves an end about 6 cm. A shallow
// V in the middle of each floor holds the ball while that trough is level; the first click rolls it out. Wherever the
// ball must climb, the next pivot stands higher, so at rest that seam is a step up, and the ball never climbs a step,
// however it arrives. It crosses a seam only where the far lip stands lower than the near one, so the receiving trough
// must dip its near end, and how far it dips against how far the giver tips depends on the step. At a 5 cm step, less
// than a click, the receiver dips two clicks while the trough holding the ball tips one toward it (or dips one while
// the giver, the ball waiting at its end, comes back to level, or with it already there); tipping the giver two, or
// dipping the receiver less, leaves a step up. At an 11 cm step, more than a click, a giver tipped toward the receiver
// holds its lip too low whatever the receiver does: the receiver dips two, and the ball, brought to the giver's end,
// crosses only with the giver level, as it comes back to level or once the receiver dips under a giver already there,
// a 1.5 cm drop. Tipping everything toward the cup stops the ball at the first step. Across, the ball settles in the
// seam, at the bottom of the V. Before the receiver can be lifted the giver must be tipped back up past level, by one
// click at a 5 cm step and by two at an 11 cm step: lift the receiver with the giver lower, and the receiver's lip
// comes up above the giver's while the receiver still leans back, so the ball rolls home. The receiver, tipped on
// toward the next trough, is the next giver, and the top trough, tipped toward its cup, drops the ball off its far lip
// into the cup.
//
// Which end of the row is the top, where the ball waits, and how high the step up to the top trough is change; the
// troughs, the cups and the clicks are the same in all three.
//     v0  a stair up to the right in two 5 cm steps, the ball in the left trough: two locks. 2 down on the middle
//         trough's left grip, 1 down and 2 up on the left trough's right grip; 2 down on the right trough's left grip,
//         3 down and 2 up on the middle's right grip; 3 down on the right trough's right grip.
//     v1  the ball in the middle trough, the right trough 11 cm above it and the left 10 cm below: one lock, at the big
//         step. 2 down on the right trough's left grip; 1 down on the middle's right grip, then 3 up, the ball crossing
//         as it passes level; 3 down on the right trough's right grip.
//     v2  v1 the other way round, the left trough 11 cm above the middle and the right 10 cm below: one lock to the
//         left, then the left trough into its cup.
// No answer opens another. In v1 and v2 the ball rolls off the middle trough's low end at the first click that tips it
// down, over the 10 cm step: a level low trough runs it on into the cup past its end, which is no goal, and a ball in a
// cup stays there; a low trough dipped toward the middle holds it, and it can climb back the way a ball climbs the
// 11 cm step. v0's first click, on v1, rolls the ball into the left trough and on into the left cup; on v2 it waits
// under the higher left trough's lip through v0's first lock, and the second tips the middle trough right, drops it
// into the right trough, and tips that into the right cup. v1's answer, on v2, drops it into the right trough and tips
// that into the right cup, and v2's, on v1, the same to the left. On v0, v1's answer never touches the left trough, and
// the ball stays in its V; v2's tips the left trough's right end down, so the ball rolls to it and waits under the
// middle trough's lip, and then its left end down, so the ball runs out into the left cup. v1's answer leaves v0's ball
// where it waits, so v1's answer and then v0's opens either of those two; worked as one, v1's ball crossing early to
// wait in the right trough while v0's climbs, and the last tip into the cup serving both, 16 clicks do it, 4 fewer than
// their shortest answers one after the other. v0 and v2 both work the left seam, and 11 actions with Shift throws open
// either: v0's first lock; the left trough thrown from two up to two down, which knocks v0's ball along the level
// middle into its V and lets v2's creep across into the left trough (both below); v0's second lock, with v2's throw
// into the left cup between; then v0's throw into the right cup. And a plan that catches a ball creeping off the level
// middle opens v1 and v2 if every action is left to settle, but at a player's pace seldom both. Each of these plays two
// variants' answers, one worked around the other, which is finding out by trying; each answer alone opens only its own
// variant. A player tells the variants apart by looking: where the ball waits, in the left trough or the middle one,
// which end of the row stands high, and how big the step up to it is, by the posts and the step at each seam. The
// painted mouth is in the top trough's cup.
//
// The cup stands high at the end of the row, and from the floor its walls hide the painted mouth inside, which so
// would not show with the goal hidden. So that cup is trimmed in the goal's colour, a rim round its walls' tops and its
// far wall's face above the mouth, and both cups are the stand's colour, as yellow would be too near the goal's
// orange. Which end of the row stands high shows already, and the trim moves with it, so it gives nothing away.
//
// Under each channel hang two webs, slices of a disc about the trough's pivot, so a trough's end faces are arcs about
// its own pivot and turning only slides them round on themselves. The faces at a seam never move: the pivots are set so
// the arcs stand 8 mm apart on the line between them, and a face turned a click at a time never shoves the ball.
// Thrown three stops or more at once, a lip sweeping down past a ball that rests against its face knocks the ball back
// along the floor it is on; four stops knock it from the end of a level trough into the V. At a step up, whenever the
// ball waits below a lip it rests against the higher trough's end face, under 2 cm from the lower trough's lip; a ball
// dropped down the 10 cm step into the low trough dipped two clicks rests 4.7 cm from the middle trough's face, under
// the ball's size. The ball and troughs are frictionless, so the ball slides without spin and never rolls up an end
// face and over the lip above it; its damping settles it in a seam without slopping back over. The V in each floor is 3
// degrees a side and 1.5 mm deep, 6 cm across, so the floor is flat where the ball waits at a seam, and a trough
// leaning a tenth of a degree under the ball does not roll it out of the V. Off the V a level trough leans under the
// ball toward the end it is nearer, and the ball creeps that way, a centimetre or two a second: at that end it waits
// against a higher neighbour's face, and once that neighbour's lip drops below the floor it creeps over within two or
// three seconds, unless a quick click lifts the lip back first. So a level low trough runs a ball dropped down the
// 10 cm step on into its cup, and a ball crosses with the giver already level. (A quick throw of the receiver, three
// stops or more at once with Shift, passes the leaning-back angles before the ball can slide home, so then the giver
// need only be level at a 5 cm step, and one click past level at an 11 cm step.)

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const STEP = (6 * Math.PI) / 180; // one click
const STOPS = [-2, -1, 0, 1, 2].map((k) => k * STEP); // positive tips the left end down
const L = 0.6; // half a trough's length
const P = 0.02; // the pivot stands this far below the channel floor, at the floor's underside
const R = trig.hypot(L, P); // radius of the end faces' arcs about the pivot; the lips lie on them
const LIP = trig.atan2(P, L); // the lip's angle above the pivot, on the arc
const SEAM = 0.008; // the end faces stand this far apart at a seam
const Z = -1.0; // the line of the troughs
const Y0 = 0.6; // the floor of a trough standing at height 0, at rest
const INNER = 0.12; // channel width inside the side walls
const SIDE = 0.012; // side wall thickness
const SIDE_H = 0.036; // side walls rise this much above the floor
const OUT = INNER + 2 * SIDE; // a trough's outer width
const BALL = 0.035; // radius
// How far round the arc a trough's end face runs below the lip. It must reach below a ball resting against it
// at the neighbour's lowest lip, with this trough's end tipped right up.
const SKIRT = (30 * Math.PI) / 180;
// The cradle in the middle of each floor: a shallow V whose sides slope this much, this deep, so a ball rests in it
// while the trough is level and rolls out of it at the first click.
const CRADLE = (3 * Math.PI) / 180, DIP = 0.0015;

const NAMES = ['left trough', 'middle trough', 'right trough'];

interface Variant {
  /** Each trough's floor at rest, above the lowest trough's, left to right (m). */
  heights: [number, number, number];
  /** The trough whose cradle the ball starts in. */
  ball: 0 | 1 | 2;
}
const VARIANTS: Variant[] = [
  { heights: [0, 0.05, 0.1], ball: 0 }, // a stair up to the right in two 5 cm steps, the ball at its foot
  { heights: [0, 0.1, 0.21], ball: 1 }, // the ball in the middle, an 11 cm step up to the right, 10 cm down to the left
  { heights: [0.21, 0.1, 0], ball: 1 }, // the same the other way round
];
/** A click moves a trough's end this much: at a step up of more, the giver must stand level when the ball crosses. */
const CLICK_DROP = STEP * L;
/** The trough at the top: the cup past its far end is the goal. */
const topOf = (v: Variant) => (v.heights[0] > v.heights[2] ? 0 : 2);

/** Height of a trough's end lip above its pivot, with that end tipped down `k` clicks. */
const lipY = (k: number) => R * trig.sin(LIP - k * STEP);
/** Pivot to pivot along x at a seam whose far pivot stands `rise` higher: the end faces' arcs stand SEAM apart. */
const span = (rise: number) => Math.sqrt((2 * R + SEAM) ** 2 - rise ** 2);

/**
 * The web under one half of a trough's channel, in the trough's frame (origin at the pivot): a slice of a disc
 * about the pivot, from the hub out to the end, whose end is an arc of that disc. However the trough turns it
 * stays inside the disc. A shade narrower than the channel, so the channel's walls stand proud of it.
 */
function web(side: 1 | -1): PartDef {
  const n = 12, w = OUT / 2 - 0.004;
  const plan: [number, number][] = [[0, 0], [0, -0.05]];
  for (let k = 0; k <= n; k++) {
    const a = -((SKIRT - LIP) * k) / n;
    plan.push([side * R * trig.cos(a), R * trig.sin(a)]);
  }
  return part.hull(plan.flatMap(([x, y]) => [-w, w].map((z): Vec3 => [x, y, z])));
}

/** One half of a channel floor, out from the middle: flat to its end, where its top corner is the lip, but for its
 * half of the cradle. */
function floor(side: 1 | -1): PartDef {
  const w = DIP / trig.tan(CRADLE), z = (INNER + 0.002) / 2;
  const plan: [number, number][] = [[0, 0], [0, P - DIP], [side * w, P], [side * L, P], [side * L, 0]];
  return part.hull(plan.flatMap(([x, y]) => [-z, z].map((zz): Vec3 => [x, y, zz])), { color: '#f1e6cc' });
}

export default defineRoom<Variant>({
  id: 'lock-stair',
  number: 52,
  title: 'Three troughs',
  group: 'Rolling balls',
  abilities: ['planning', 'quantitative-reasoning'],
  goal: 'Roll the ball into the cup at the end of the top trough.',
  notes: 'Each trough tips on a pivot across its middle; a grip at each end tips that end down, or back up. The pivots stand at different heights. A shallow dip in the middle of each floor holds the ball while that trough is level. The ball is steel.',
  palette: 'meadow',
  size: [6.4, 3, 5.6],
  spawn: { at: [0, 1.5], look: [0, 0.42, Z] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    // Lock by lock from the ball's trough to the top: the receiver dips its near end two clicks and the giver tips its
    // far end one click toward it. At a 5 cm step the ball crosses then, and the giver tips back up one click past
    // level; at an 11 cm step the ball waits at the giver's end, crosses as the giver comes back to level, and the
    // giver goes on up two clicks past level. Then the receiver lifts, and is the next giver; the top trough tips its
    // far end down into the cup.
    const top = topOf(v), way = top > v.ball ? 1 : -1;
    const grip = (trough: number, side: number) => `${NAMES[trough]} ${side < 0 ? 'left' : 'right'} end`;
    // How many clicks each trough's end toward the top stands down, so a receiver turned giver counts on from there.
    const farDown = [0, 0, 0];
    const steps: SolutionStep[] = [];
    for (let giver = v.ball; giver !== top; giver += way) {
      const receiver = giver + way, big = Math.abs(v.heights[receiver] - v.heights[giver]) > CLICK_DROP;
      steps.push({ click: grip(receiver, -way), times: 2 });
      farDown[receiver] = -2;
      steps.push({ click: grip(giver, way), times: 1 - farDown[giver] });
      steps.push({ click: grip(giver, way), times: big ? -3 : -2 });
      farDown[giver] = big ? -2 : -1;
    }
    steps.push({ click: grip(top, way), times: 1 - farDown[top] });
    return steps;
  },
  build(r, v) {
    const heights = v.heights;
    const pivotXs = [-span(heights[1] - heights[0]), 0, span(heights[2] - heights[1])];
    const pivotX = (i: number) => pivotXs[i];
    const pivotY = (i: number) => Y0 + heights[i] - P;

    // One stand for all three: a post behind each pivot carrying its axle, on a floor beam.
    const left = pivotX(0) - R - 0.3, right = pivotX(2) + R + 0.3;
    const stand: PartDef[] = [part.box([right - left, 0.05, 0.3], { at: [(left + right) / 2, 0.025, Z - 0.05] })];
    for (let i = 0; i < 3; i++) {
      const x = pivotX(i), y = pivotY(i);
      stand.push(part.box([0.07, y + 0.035, 0.04], { at: [x, (y + 0.035) / 2, Z - OUT / 2 - 0.035] }));
      stand.push(part.cylinder(0.014, OUT + 0.1, { at: [x, y, Z - 0.02], rot: [90, 0, 0], visualOnly: true }));
    }
    const base = r.body({ name: 'stand', at: [0, 0, 0], fixed: true, parts: stand });

    for (let i = 0; i < 3; i++) {
      const x = pivotX(i), y = pivotY(i);
      const parts: PartDef[] = [
        // The channel floor: its top corners are the lips, on the arcs.
        floor(-1),
        floor(1),
        web(-1),
        web(1),
        // Side walls, ending a little short of the arcs so their corners turn inside them.
        ...[-1, 1].map((s) => part.box([2 * (L - 0.012), SIDE_H + P, SIDE], { at: [0, (SIDE_H + P) / 2, s * (INNER + SIDE) / 2] })),
        // A boss on each face, round the pivot.
        ...[-1, 1].map((s) => part.cylinder(0.04, 0.012, { at: [0, 0, s * (OUT / 2 + 0.002)], rot: [90, 0, 0], visualOnly: true, color: '#3f7f78' })),
      ];
      const t = r.body({ name: NAMES[i], at: [x, y, Z], mass: 6, role: 'worked', friction: 0, parts });
      // Slow and stiff: an end moves at about 0.2 m/s a click, so it never flings the ball, and the ball's
      // weight leans a trough by about a tenth of a degree.
      const hinge = r.hinge(base, t, {
        at: [x, y, Z], axis: [0, 0, 1], stops: STOPS, start: 2,
        stiffness: 4000, damping: 1200, maxForce: 120, handle: false,
      });
      for (const s of [-1, 1] as const) {
        r.handle(t, hinge, { name: `${NAMES[i]} ${s < 0 ? 'left' : 'right'} end`, sign: s < 0 ? 1 : -1, at: [s * 0.4, P + 0.004, OUT / 2], normal: [0, 0, 1] });
      }
    }

    // The steel ball, in the cradle of its trough.
    const ball = r.ball({
      name: 'ball', at: [pivotX(v.ball), Y0 + heights[v.ball] - DIP + BALL / trig.cos(CRADLE) + 0.001, Z], radius: BALL, mass: 1.4,
      color: '#59626b', friction: 0, linearDamping: 0.6, angularDamping: 0.3,
    });

    // A cup just past each end of the row. Its near wall stands below the lowest that trough's lip goes, so the
    // ball drops in whenever the trough tips it that way. The one past the top trough is the goal.
    const len = 0.2, wall = 0.02, width = OUT + 0.04;
    // The goal's cup is trimmed in the goal's colour, drawn only, so that it shows from where a player stands, as the
    // patch in its mouth does not: a rim down from the top of each wall, and the face of the far wall above the mouth.
    // Both cups are the stand's colour, since yellow is too near the goal's orange for the trim to show.
    const paint = 0.002, trimDepth = 0.025; // the trim stands this far proud, and runs this far down from a wall's top
    const trim = { color: 'goal', visualOnly: true, unlined: true } as const;
    const cup = (trough: 0 | 2) => {
      const side = trough === 0 ? -1 : 1;
      const cx = pivotX(trough) + side * (R + SEAM), rim = pivotY(trough) + lipY(2) - 0.025, bottom = rim - 2 * BALL - 0.005;
      const mid = cx + side * (wall + len / 2), high = rim + 0.07;
      const goalTrim: PartDef[] = trough !== topOf(v) ? [] : [
        ...[[cx + side * wall / 2, rim], [cx + side * (1.5 * wall + len), high]].map(([wallX, wallTop]) =>
          part.box([wall + 2 * paint, trimDepth + paint, width + 2 * wall + 2 * paint], { at: [wallX, wallTop - (trimDepth - paint) / 2, Z], ...trim })),
        ...[-1, 1].map((face) => part.box([len, trimDepth + paint, wall + 2 * paint], { at: [mid, rim - (trimDepth - paint) / 2, Z + face * (width + wall) / 2], ...trim })),
        part.box([paint, high - rim, width], { at: [cx + side * (wall + len - paint / 2), (high + rim) / 2 - trimDepth, Z], ...trim }),
      ];
      r.body({
        name: `${side < 0 ? 'left' : 'right'} cup`, at: [0, 0, 0], fixed: true,
        parts: [
          part.box([len + 2 * wall, 0.02, width + 2 * wall], { at: [mid, bottom - 0.01, Z] }),
          part.box([wall, rim - bottom, width + 2 * wall], { at: [cx + side * wall / 2, (rim + bottom) / 2, Z] }),
          part.box([wall, high - bottom, width + 2 * wall], { at: [cx + side * (1.5 * wall + len), (high + bottom) / 2, Z] }),
          ...[-1, 1].map((k) => part.box([len, rim - bottom, wall], { at: [mid, (rim + bottom) / 2, Z + k * (width + wall) / 2] })),
          ...goalTrim,
        ],
      });
      r.box({ at: [mid, (bottom - 0.02) / 2, Z], size: [0.06, bottom - 0.02, 0.06], fixed: true });
      return { at: [mid, bottom + 0.04, Z] as Vec3 };
    };
    const mouths = { 0: cup(0), 2: cup(2) };
    const mouth = r.zone({ name: 'cup mouth', at: mouths[topOf(v)].at, size: [len, 0.08, width] });
    r.goal(mouth.holds(ball));
  },
});
