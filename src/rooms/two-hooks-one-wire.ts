//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hanging picture frame: hang a crooked picture frame square in its outline on the wall.
//
// A picture frame hangs against a slick backing board from a wire tied to screw eyes at its top corners, 90 cm
// apart. The wire runs up over two hooks on the picture rail and along under the rail between them; each hook
// rides its own carriage along its half of the rail, 5 cm a click, so the hooks can stand 60 to 120 cm apart.
// A brass clock is set into the painting right of centre, and the frame hangs low on the right. Along the left
// half of its bottom rail stand three cups, 15, 30 and 45 cm left of centre, and a table by the wall holds brass
// weights of 1, 2 and 4 kg, sized by mass. A weight set in a cup is fixed there.
//
// A wire that runs freely over its hooks pulls equally on both eyes, so the hooks decide where the frame hangs
// but cannot square it. Moved together the hooks slide the frame along the wire; apart, it rises and tilts
// a little less; closer, it drops and tilts a little more. The frame hangs square only when its centre of mass
// lies midway between the eyes, so the fix is weight in the frame: as much turn in the cups as the clock's 2 kg
// has at its distance from centre. Square, it hangs centred between the hooks, and the further apart they stand the
// higher it hangs (90 cm apart, straight over the eyes, the eyes hang 60 cm under them), so the hooks put a square
// frame in its outline at one setting only. The outline allows 1 degree, and 1.5 cm of height, which one click of
// either hook already exceeds (2.0 to 3.6 cm), and 4 cm sideways, which a click of both the same way exceeds (5 cm).
//
// Variants: where the clock is set, and so which weight squares the frame and in which cup; and where the outline
// hangs on the wall, and so where the hooks go. The frame, the cups, the weights, the hooks and where they start are
// the same in all three. The weights go, and the hooks stand (left and right of the middle):
//     v0  clock 30 cm right of centre, 0.6 kg m: the 2 kg in the middle cup, or the 4 kg in the near cup, or the 1 kg
//         in the middle cup with the 2 kg in the near one; the hooks 45 and 45 cm out, straight over the eyes
//     v1  clock 22.5 cm right of centre, 0.45 kg m: the 1 kg in the far cup, and nothing else; the hooks 30 and
//         40 cm out, the outline 9 cm lower and 5 cm right
//     v2  clock 7.5 cm right of centre, 0.15 kg m: the 1 kg in the near cup, and nothing else; the hooks 55 and
//         60 cm out, the outline 14 cm higher and 2.5 cm right
// The cups stand 15 cm apart, so a set of weights in them turns the frame by a whole number of steps of 0.15 kg m,
// and a clock inside the painting can ask for 1 to 4 of them: 3 and 1 have one way each, 2 two. No set of weights
// squares the frame in two variants. Each answer is a setting of the hooks as well as of the weights, and the settings
// lie apart: 4 to 9 clicks from each other, 4 or 5 from the start, none a stop next to another. With the hooks at the
// answer every wrong set leaves the frame 2.1 degrees or more off square, the nearest a step of 0.15 kg m too much
// or too little: in v0 the 1 kg in the far cup with the 2 kg in the near one, 2.3; in v1 the 4 kg in the near cup,
// 2.3; in v2 the 2 kg in the near cup, 2.1 (hooks wide apart hang the frame steadier, so a step tilts it less), and
// the bare frame 3.4. The answers hang within 0.05 degrees of square. Anywhere else the hooks leave a square frame
// 2 cm or more above or below its outline or 5 cm to the side, and only a variant's own answer, at its own hooks,
// ever puts the frame in its outline. Played on another variant, each solution leaves the frame 2.7 to 13 degrees
// off square and 9 to 23 cm above or below the outline. With the hooks alone the bare frame comes no nearer square
// than 12.2, 9.3 and 3.2 degrees. Set in before the frame settles, or with the hooks clicked into place as it swings,
// a wrong set holds the frame in its outline for 0.42 s at the most, against the goal's 1 s. A player tells the
// variants apart by looking: where the clock sits in the painting, where the outline hangs on the wall (its ghost of
// the frame shows the clock too), and how low the frame hangs on the right, 16, 12.4 and 4.3 degrees with the hooks
// where they start; or by trying, cheaply and undoably: a weight set in a cup turns the frame at once, and which way
// and how far says whether it is too much or too little, and a click of a hook moves it at once, higher or lower.
//
// Physics. The wire is a cable tied at the eyes and passing over a point on each carriage. It keeps its length, so
// the balanced loads hang within 5 mm of the outline's height. The carriages are heavy and all their mass sits at
// the hook's bend, where the wire pulls through their centres. The frame's rails are solid only in a thin core along
// the back, so its 5 kg falls 3 : 2 between the frame and the clock's drum by volume. A free guide keeps the frame
// flat against the board, carrying nothing: a slide across hidden in the wall, a slide up and a pin behind the
// painting, their parts broad so it stays stiff against a weight set out in front of the frame. The guide's joint
// friction settles the swing. (Damping the frame's body instead would leave a welded weight undamped and drag the
// balance a third of a degree off square.)

import { defineRoom, part, volume, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const WALL = -3;
const BOARD = WALL + 0.035; // the backing board's face
const FW = 1.0, FH = 0.7, RW = 0.06, FD = 0.05; // the frame: width, height, rail width, depth
const FZ = BOARD + 0.01 + FD / 2; // the frame's centre plane, its back just clear of the board
const EYE_X = 0.45, EYE_Y = 0.36; // the screw eyes on the top rail, in the frame's coordinates
const ZW = FZ; // the wire's plane
const HOOK_Y = 2.55; // the hooks' bends
const DROP = 0.6; // with the hooks straight over the eyes, the eyes hang this far below them
const WIRE = 2 * EYE_X + 2 * DROP;
const RAIL_Y = 2.62;
const CAR_Z = WALL + 0.075; // the carriages ride on the front of the rail
const CLOCK_R = 0.1, CLOCK_D = 0.06, CLOCK_Z = -FD / 2 + 0.009 + CLOCK_D / 2;
const FRAME_MASS = 3, CLOCK_MASS = 2;
const SOCKETS = [-0.15, -0.3, -0.45]; // the cups, left of centre
const LEDGE = -0.3; // where a weight's foot sits in a cup, in the frame's coordinates
const CUP_Z = FD / 2 + 0.072; // the cups' centres, in front of the frame
const STEP = 0.05;
const HOOK_IN = 0.3, HOOK_OUT = 0.6; // each hook's travel, from the middle
const LEFT0 = -0.35, RIGHT0 = 0.6; // where the hooks start
// Where the frame hangs square with the left hook `left` and the right hook `right` from the middle: centred between
// them, its eyes as far below them as the wire's length leaves (straight over the eyes, 90 cm apart, DROP below).
const squareUnder = ({ left, right }: { left: number; right: number }): Vec3 => {
  const strand = (WIRE - left - right) / 2, out = (left + right) / 2 - EYE_X;
  return [(right - left) / 2, HOOK_Y - Math.sqrt(strand * strand - out * out) - EYE_Y, FZ];
};

const BRASS = '#c9a13b', DARK_BRASS = '#9a7a2a', IRON = '#5b5550', WOOD = '#b8875a', LINEN = '#efe4cc', GILT = '#c0653a';

const WEIGHTS = [1, 2, 4].map((kg) => ({ kg, r: 0.042 * trig.cbrt(kg) }));
const weightHeight = (r: number) => 1.2 * r;

// The frame's rails are solid only in a thin core along the back, so the frame (3 kg) and the clock's drum
// (2 kg) share the body's mass by volume.
const clockSolid = (centreX: number) => part.cylinder(CLOCK_R, CLOCK_D, { at: [centreX, 0, CLOCK_Z], rot: [90, 0, 0], color: BRASS });
const CORE = (volume(clockSolid(0).shape) * FRAME_MASS) / CLOCK_MASS / (RW * (2 * FW + 2 * (FH - 2 * RW)));

/** A version of the room: where the clock is set, where the bare frame then hangs, and the weight that squares it. */
interface Variant {
  /** How far right of the painting's centre the clock is set. */
  clock: number;
  /** Where the hooks stand, left and right of the middle, when the frame hangs square in its outline. */
  hooks: { left: number; right: number };
  /** Where the bare frame hangs with the hooks where they start (found by letting it settle). */
  start: { x: number; y: number; tilt: number };
  /** The weight the solution sets in a cup once the hooks are set, and where it sets it. */
  weight: number;
  at: Vec3;
}
// The clock 30 cm out, 22.5 and 7.5: 4, 3 and 1 steps of 0.15 kg m, squared by the 2 kg in the middle cup, the 1 kg in
// the far cup and the 1 kg in the near cup. The hooks 2 and 3 clicks from where they start (v0), 1 and 4 (v1), and 4
// and none (v2); each point is where its cup stands once its hooks are set.
const VARIANTS: Variant[] = [
  { clock: 0.3, hooks: { left: 0.45, right: 0.45 }, start: { x: 0.016, y: 1.629, tilt: -16.14 }, weight: 2, at: [-0.48, 1.39, FZ + CUP_Z] },
  { clock: 0.225, hooks: { left: 0.3, right: 0.4 }, start: { x: 0.042, y: 1.622, tilt: -12.42 }, weight: 1, at: [-0.54, 1.34, FZ + CUP_Z] },
  { clock: 0.075, hooks: { left: 0.55, right: 0.6 }, start: { x: 0.097, y: 1.615, tilt: -4.28 }, weight: 1, at: [-0.17, 1.44, FZ + CUP_Z] },
];

export default defineRoom<Variant>({
  id: 'two-hooks-one-wire',
  number: 116,
  title: 'Hanging picture frame',
  group: 'Levers and weights',
  abilities: ['combined-mechanisms', 'quantitative-reasoning'],
  goal: 'Hang the picture frame square in its outline on the wall.',
  notes: 'The wire runs freely over both hooks. Each hook rides a carriage along its half of the picture rail. The clock weighs 2 kg, the brass weights 1, 2 and 4 kg. A weight set in one of the cups along the bottom of the frame is fixed there.',
  palette: 'sunroom',
  size: [6, 3, 6],
  spawn: { at: [0.2, 0.3], look: [-0.25, 1.75, -3] },
  variants: VARIANTS,
  solution: ({ hooks: { left, right }, weight, at }) => [
    // A left click takes the left hook out and the right hook in; a hook already in place is not clicked.
    ...[
      { click: 'left hook', times: Math.round((left + LEFT0) / STEP) },
      { click: 'right hook', times: Math.round((RIGHT0 - right) / STEP) },
    ].filter((hookStep) => hookStep.times !== 0),
    { take: `${weight} kg weight` },
    { put: `${weight} kg weight`, at },
  ],
  build(r, { clock, hooks, start: START }) {
    // The backing board, slick, and the picture rail above it.
    r.body({
      name: 'board', at: [0, 1.6, (WALL + BOARD) / 2], fixed: true, friction: 0, color: LINEN,
      parts: [part.box([2.2, 1.3, BOARD - WALL])],
    });
    const rail = r.body({
      name: 'picture rail', at: [0, RAIL_Y + 0.045, WALL + 0.025], fixed: true, color: WOOD,
      parts: [
        part.box([1.6, 0.04, 0.05]),
        part.box([0.05, 0.07, 0.06], { at: [0, -0.01, 0.005], color: IRON, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.05, 0.07, 0.06], { at: [s * 0.775, -0.01, 0.005], color: IRON, visualOnly: true })),
      ],
    });

    // The hooks, each on a carriage that steps along its half of the rail. The carriage's mass is all in a
    // small solid at the hook's bend, so the wire pulls through its centre.
    const carriage = (name: string, x0: number, side: -1 | 1): BodyRef => {
      const c = r.body({
        name, at: [x0, HOOK_Y, ZW], mass: 30, role: 'worked',
        parts: [
          part.box([0.02, 0.02, 0.012], { color: IRON }),
          part.box([0.1, 0.07, 0.05], { at: [0, RAIL_Y - HOOK_Y, CAR_Z - ZW], visualOnly: true }),
          part.box([0.012, RAIL_Y - HOOK_Y - 0.035, 0.012], { at: [0, (RAIL_Y - HOOK_Y - 0.035) / 2, 0], color: IRON, visualOnly: true }),
          part.box([0.012, 0.012, 0.03], { at: [0, -0.012, 0.012], color: IRON, visualOnly: true }),
          part.box([0.012, 0.025, 0.012], { at: [0, 0.0, 0.024], color: IRON, visualOnly: true }),
        ],
      });
      const xs: number[] = [];
      for (let x = HOOK_IN; x <= HOOK_OUT + 1e-9; x += STEP) xs.push(side * x);
      xs.sort((a, b) => a - b);
      r.slide(rail, c, {
        at: [x0, HOOK_Y, ZW], axis: [1, 0, 0], stops: xs.map((x) => x - x0), start: xs.findIndex((x) => Math.abs(x - x0) < 1e-6),
        stiffness: 9000, damping: 900, maxForce: 250,
        handle: { name, at: [0, RAIL_Y - HOOK_Y + 0.035, CAR_Z - ZW], normal: [0, 1, 0], sign: -1 },
      });
      return c;
    };
    const left = carriage('left hook', LEFT0, -1);
    const right = carriage('right hook', RIGHT0, 1);

    // The frame: four rails round a painting with the clock set in it, the eyes on top, the cups under its
    // left half.
    const coreZ = -FD / 2 + CORE / 2;
    const frameParts: PartDef[] = [
      part.box([FW, RW, CORE], { at: [0, FH / 2 - RW / 2, coreZ] }),
      part.box([FW, RW, CORE], { at: [0, -FH / 2 + RW / 2, coreZ] }),
      part.box([RW, FH - 2 * RW, CORE], { at: [-FW / 2 + RW / 2, 0, coreZ] }),
      part.box([RW, FH - 2 * RW, CORE], { at: [FW / 2 - RW / 2, 0, coreZ] }),
      clockSolid(clock),
      // The rails' faces.
      part.box([FW, RW, FD - CORE], { at: [0, FH / 2 - RW / 2, CORE / 2], visualOnly: true }),
      part.box([FW, RW, FD - CORE], { at: [0, -FH / 2 + RW / 2, CORE / 2], visualOnly: true }),
      part.box([RW, FH - 2 * RW, FD - CORE], { at: [-FW / 2 + RW / 2, 0, CORE / 2], visualOnly: true }),
      part.box([RW, FH - 2 * RW, FD - CORE], { at: [FW / 2 - RW / 2, 0, CORE / 2], visualOnly: true }),
      // The painting: sky, a far hill, a near hill standing clear in front of it, and a sun.
      part.box([FW - 2 * RW, FH - 2 * RW, 0.006], { at: [0, 0, -FD / 2 + 0.006], color: '#a9d3e8', visualOnly: true }),
      part.box([FW - 2 * RW, 0.2, 0.004], { at: [0, -FH / 2 + RW + 0.1, -FD / 2 + 0.022], color: '#7fb069', visualOnly: true }),
      part.box([0.4, 0.12, 0.004], { at: [-0.18, -FH / 2 + RW + 0.2, -FD / 2 + 0.011], rot: [0, 0, 8], color: '#93c07a', visualOnly: true }),
      part.cylinder(0.05, 0.004, { at: [-0.3, 0.16, -FD / 2 + 0.011], rot: [90, 0, 0], color: '#f2c94c', visualOnly: true }),
      // The clock's face and hands.
      part.cylinder(CLOCK_R - 0.016, 0.004, { at: [clock, 0, CLOCK_Z + CLOCK_D / 2 + 0.001], rot: [90, 0, 0], color: '#fbf6ea', visualOnly: true }),
      part.box([0.012, 0.06, 0.004], { at: [clock, 0.026, CLOCK_Z + CLOCK_D / 2 + 0.005], color: '#2e2a26', visualOnly: true }),
      part.box([0.045, 0.01, 0.004], { at: [clock + 0.02, 0, CLOCK_Z + CLOCK_D / 2 + 0.006], color: '#2e2a26', visualOnly: true }),
      ...[0, 90, 180, 270].map((a) => part.box([0.008, 0.016, 0.004], {
        at: [clock + 0.068 * trig.sin((a * Math.PI) / 180), 0.068 * trig.cos((a * Math.PI) / 180), CLOCK_Z + CLOCK_D / 2 + 0.004],
        rot: [0, 0, -a], color: '#2e2a26', visualOnly: true,
      })),
      // The screw eyes.
      ...[-1, 1].map((s) => part.cylinder(0.016, 0.005, { at: [s * EYE_X, EYE_Y - 0.004, 0], rot: [90, 0, 0], color: IRON, visualOnly: true })),
      // The cups: a bracket and a cup each.
      ...SOCKETS.flatMap((x) => [
        part.box([0.12, 0.016, CUP_Z + 0.06 - FD / 2], { at: [x, LEDGE - 0.008, (CUP_Z + 0.06 + FD / 2) / 2], color: DARK_BRASS, visualOnly: true }),
        part.cylinder(0.071, 0.02, { at: [x, LEDGE + 0.002, CUP_Z], color: DARK_BRASS, visualOnly: true }),
        part.cylinder(0.058, 0.004, { at: [x, LEDGE + 0.011, CUP_Z], color: '#5e4a1c', visualOnly: true }),
      ]),
    ];
    const t = START.tilt;
    const at: Vec3 = [START.x, START.y, FZ];
    const frame = r.body({
      name: 'frame', at, rot: [0, 0, t], mass: FRAME_MASS + CLOCK_MASS, friction: 0, color: GILT,
      linearDamping: 0.3, angularDamping: 0.3, parts: frameParts,
    });
    // The guide that keeps the frame flat against the board: a slide across hidden in the wall, a slide up and a
    // pin behind the painting. Its friction settles the frame's swing.
    const across = r.body({ name: 'guide across', at: [START.x, START.y, WALL - 0.05], mass: 3, parts: [part.box([1, 0.5, 0.04])] });
    r.slide(r.room, across, { at: [START.x, START.y, WALL - 0.05], axis: [1, 0, 0], limits: [-1, 1], friction: 40 });
    const up = r.body({
      name: 'guide up', at: [START.x, START.y, BOARD + 0.005], mass: 0.3, friction: 0, color: LINEN,
      parts: [part.cylinder(0.27, 0.002, { rot: [90, 0, 0] })],
    });
    r.slide(across, up, { at: [START.x, START.y, BOARD + 0.005], axis: [0, 1, 0], limits: [-1, 1], friction: 40 });
    r.hinge(up, frame, { at, axis: [0, 0, 1], friction: 3 });
    const toWorld = (p: Vec3): Vec3 => {
      const c = trig.cos((t * Math.PI) / 180), s = trig.sin((t * Math.PI) / 180);
      return [at[0] + c * p[0] - s * p[1], at[1] + s * p[0] + c * p[1], at[2] + p[2]];
    };

    // The wire: tied to the eyes, over both hooks and along under the rail between them.
    r.cable({
      name: 'wire', length: WIRE,
      points: [
        [frame, toWorld([-EYE_X, EYE_Y, 0])],
        [left, [LEFT0, HOOK_Y, ZW]],
        [right, [RIGHT0, HOOK_Y, ZW]],
        [frame, toWorld([EYE_X, EYE_Y, 0])],
      ],
    });

    // The cups weld a weight set in them to the frame.
    SOCKETS.forEach((x, i) => r.seat({ name: `cup ${i + 1}`, body: frame, at: toWorld([x, LEDGE, CUP_Z]), rot: [0, 0, t], attach: 'weld', radius: 0.1 }));

    // The side table with the brass weights.
    const TABLE: Vec3 = [-1.95, 0.8, -2.55];
    r.body({
      name: 'table', at: TABLE, fixed: true, color: WOOD,
      parts: [
        part.box([0.8, 0.04, 0.45], { at: [0, -0.02, 0] }),
        ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => part.box([0.05, TABLE[1] - 0.04, 0.05], { at: [sx * 0.34, -(TABLE[1] - 0.04) / 2 - 0.04, sz * 0.17] })),
      ],
    });
    WEIGHTS.forEach((w, i) => {
      const h = weightHeight(w.r);
      r.body({
        name: `${w.kg} kg weight`, at: [TABLE[0] - 0.24 + i * 0.24, TABLE[1] + 0.002, TABLE[2]], mass: w.kg, carry: true, color: BRASS, friction: 0.6,
        parts: [
          part.cylinder(w.r, h, { at: [0, h / 2, 0] }),
          part.cylinder(w.r * 0.35, w.r * 0.4, { at: [0, h + w.r * 0.2, 0], color: DARK_BRASS, visualOnly: true }),
        ],
      });
    });

    r.goal(r.outline(frame, { at: squareUnder(hooks), horizontal: 0.04, vertical: 0.015, angle: 1 }));
  },
});
