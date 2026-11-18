//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Girder and piers: push a steel girder out across a pit, the way a bridge is launched from one bank.
//
// The girder lies on a row of free rollers along the near pier, its front end a little past the roller at the
// pier's lip. Across the pit a single roller waits at the lip of the far pier, which is an abutment: behind the
// roller a shelf, and behind the shelf a back wall standing up higher than the girder. A gentle pusher on a rail
// shoves the girder out a fifth of a metre a click. Pushed out bare, the girder tips into the pit the moment its
// middle passes the lip roller. A seat on its front end takes one extension, welded on (drawn bolted: its end plate to
// the girder's, and a splice plate along its top lapping back over the girder's), and four lie in cradles on
// the rack, each with an upturned tip: three steel lattice noses alike but for length, 0.5, 1.2 and 2 m, each as
// heavy as it is long (0.8, 2 and 3.3 kg), and a stout oak beam as long as the middle one (15 kg). A nose goes down
// only in the seat or back in a cradle. A girder that tips stays down.
//
// The nose has two things to do. It must reach the far roller before the girder's middle passes the lip roller;
// from then on the girder rides on both rollers until it rests across the pit in its outline. And it stays on, so
// with the girder in its outline it must still fit in front of the back wall, or its tip butts the wall and the
// pusher stalls with the girder short. A longer nose reaches further, so the one to fit is long enough for the pit
// and short enough for the room left in front of the wall. And it must be light. The oak beam looks like the thing
// to bridge with, but its weight drags the balance point forward: over a 2 m pit, where the lattice nose of its
// length runs onto the far roller with the girder's middle still 0.4 m behind the lip, the oak tips the girder on
// the second click with its tip 0.3 m short. The widest pit each carries the girder across, clicked a stop at a time
// and pushed without stopping (a tip just short still catches the roller as the girder starts to tip, and a little
// further when the pusher keeps it moving): bare 1.31 and 1.36 m, the short nose 1.72 and 1.81, the lattice nose 2.36
// and 2.42, the long nose 3.0 and 3.08. The oak, whose deep end cannot ride the far roller, carries it across none.
//
// Variants: the far pier stands at three distances, its back wall at three depths behind its roller, and the
// girder's outline ends at two places; the girder, the noses, the pusher and the near pier are the same in all
// three, as are the goal and the notes. With the girder in its outline,
//   v0  pit 2.0 m, 1.51 m from the outline's end to the wall: the lattice nose, ten clicks. It crosses with
//       0.36 m in hand; the short nose falls 0.19 m short of crossing however it is seated or pushed, and the long
//       nose butts the wall with the girder 0.49 m short of its outline.
//   v1  pit 1.54 m, 0.71 m to the wall, and an outline 0.4 m nearer: the short nose, eight clicks. It crosses
//       with 0.18 m in hand; the bare girder falls 0.18 m short, and the lattice nose butts the wall with the
//       girder 0.49 m short. The oak's deep end butts the far roller at the first click.
//   v2  pit 2.72 m, 2.16 m to the wall: the long nose, ten clicks. It crosses with 0.28 m in hand; the girder's
//       own front stops 0.53 m short of the far roller and it rests across on its nose. The lattice nose falls
//       0.28 m short however it is seated or pushed.
// So each nose opens one variant only: in a narrower pit than its own a longer nose butts the wall, and in a wider
// one a shorter nose tips the girder. A player tells them apart by looking: how far off the far pier stands, and
// how much room there is between the end of the girder's outline and the back wall. Or by trying: a nose too short
// lets the girder tip, and one too long butts the wall short of the outline.
//
// The oak beam is deeper than the girder: its top is flush with the girder's and its underside 6 cm lower, so
// even its upturned tip ends below the far roller's crown and it can never ride across that roller. That
// closes the late fitting: pushing the bare girder out as far as it stays up and then seating the oak, whose
// tip would land on the far roller and skip the cantilever. Over the far roller the seat refuses the oak (it
// would sit inside the roller); just short of it the oak tips the girder at once, or its end butts the roller's
// face and the pusher stalls. The lattices' undersides are flush with the girder's, so they and the girder's front
// edge roll onto the far roller cleanly. Seated late, a lattice nose's weight costs nothing until it is on, so it
// reaches a little further (the short nose 1.74 m, the lattice nose 2.44); the margins above count that, and seating
// the next shorter nose at any moment while the girder moves opens no variant. A nose too long for its pit butts the
// wall before the girder's own front reaches the far roller, with the girder's middle already past the lip, so
// taking it off then drops the girder: no nose is taken across and then off. The girder starts with its front past
// the lip roller so that the deep oak clears that roller when it is seated at the start.
//
// The noses go down only in the seat or a cradle: laid loose along the girder's tail end, the oak would carry the
// bare girder across the narrow pit and the short nose across the middle one. The pusher is slow however fast it is
// clicked (a weak motor on a heavily damped carriage, under a quarter of a metre a second). The rollers turn freely
// but their bearings hold against a small torque, so a girder at rest on just two of them stays put; they are heavy
// enough (5 kg) that a girder carrying the oak at rest, its weight on the lip roller, does not chatter and creep. A
// light nose welded to the girder and struck on the floor as the girder tips would kick the girder back up, sometimes
// onto the far roller and sometimes off its pier, so the girder's turning is damped (it tips over in about a
// second) and the room has the engine go over every contact and joint 12 times a pass (physics). The piers stand
// 0.8 m high, so the player sees the girder a little from above.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.3; // the line the girder runs along
const XE = -0.3; // the lip roller of the near pier
const R = 0.06; // roller radius
const SIDES = 128; // a roller is a prism this many-sided
const ROLL_LEN = 0.42;
const TOP = 0.8; // the rollers' tops, where the girder's underside runs
const AXLE = TOP - R;
const PIER_TOP = AXLE - 0.05;
const GL = 2.4, GH = 0.12, GW = 0.3; // the girder
const GY = TOP + GH / 2;
const F0 = XE + 0.2; // the girder's front end at the start, a little past the lip roller
const UP = 0.03, TIP_L = 0.2; // a nose's underside turns up by UP over its last TIP_L
const DROP = 0.06; // the oak beam is this much deeper than the girder, its top flush with the girder's
const BOLT_Y = 0.04, BOLT_Z = 0.08; // the bolts through the girder's end plate and a nose's, within the oak's width
const SPLICE_L = 0.19, SPLICE_BACK = 0.15; // a nose's splice plate, and how far back it laps over the girder
const PLATE = '#4c5661', BOLT = '#3b434c'; // steel plates and bolt heads
const OAK_L = 1.2;
const STEP = 0.2;
const CLICKS = 10;
const GAP = 0.01; // between the pusher's arm and the girder's tail at the start
const ARM_T = 0.05;
const ARM_Y0 = TOP + 0.025, ARM_Y1 = TOP + 0.1; // the arm clears the rollers and stays below the girder's top
const RAIL_Z = Z + 0.34; // the pusher's rail runs along the near pier's front face
const RAIL_Y = TOP - 0.34;
const RACK: Vec3 = [1.6, 0.48, 0.3];
const FAR_END = 4.15; // the far pier runs back to the room's wall
const WALL_H = TOP + 0.26 - PIER_TOP; // the far pier's back wall stands this high over its top
const STONE = '#cfc4b3';

// The three lattice noses, alike but for length, and as heavy as they are long: the middle one weighs 2 kg.
const NOSES = [
  { name: 'short nose', length: 0.5 },
  { name: 'lattice nose', length: 1.2 },
  { name: 'long nose', length: 2.0 },
] as const;
type NoseName = (typeof NOSES)[number]['name'];

interface Variant {
  /** From the lip roller to the far roller. */
  pit: number;
  /** From the lip roller to the far pier's back wall. */
  wall: number;
  /** Clicks of the pusher that bring the girder to its outline. */
  clicks: number;
  /** The nose that takes it there. */
  nose: NoseName;
}
// With the girder in its outline, its front end stands 1.51, 0.71 and 2.16 m short of the wall.
const VARIANTS: readonly Variant[] = [
  { pit: 2.0, wall: 3.7, clicks: 10, nose: 'lattice nose' },
  { pit: 1.54, wall: 2.5, clicks: 8, nose: 'short nose' },
  { pit: 2.72, wall: 4.35, clicks: 10, nose: 'long nose' },
];

/** The girder's front end once the pusher has been clicked `clicks` times. */
const frontAfter = (clicks: number) => F0 + clicks * STEP - GAP;

export default defineRoom<Variant>({
  id: 'launching-nose',
  number: 86,
  title: 'Girder and piers',
  group: 'Levers and weights',
  abilities: [],
  goal: 'Push the girder across the pit until it rests in its outline on both piers.',
  notes: 'The pusher shoves the girder along the free rollers; it is slow and only pushes. The seat on the girder\'s front end takes one nose, welded on; a nose goes only there or back on the rack. A girder that tips into the pit stays there.',
  palette: 'workshop',
  size: [8.4, 3, 6.6],
  spawn: { at: [0.6, 3.0], look: [0.9, 0.5, Z] },
  physics: { pgsIterations: 12 },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: v.nose },
    { put: v.nose, on: 'girder', offset: [GL / 2 - 0.05, 0] },
    { click: 'pusher', times: v.clicks },
  ],
  build(r, v) {
    const XF = XE + v.pit;
    // A pier: a block with a coping, bearing cheeks either side of each roller.
    const pier = (name: string, x0: number, x1: number, rollers: number[], extra: PartDef[] = []) => {
      const cx = (x0 + x1) / 2;
      return r.body({
        name, at: [cx, 0, Z], fixed: true, friction: 0.2,
        parts: [
          part.box([x1 - x0, PIER_TOP, 0.62], { at: [0, PIER_TOP / 2, 0] }),
          part.box([x1 - x0 + 0.03, 0.03, 0.65], { at: [0, PIER_TOP - 0.014, 0], color: STONE, visualOnly: true }),
          ...rollers.flatMap((x) => [-1, 1].map((s) =>
            part.box([0.1, AXLE + 0.03 - PIER_TOP, 0.04], { at: [x - cx, (PIER_TOP + AXLE + 0.03) / 2, s * 0.245] }))),
          ...extra.map((p) => ({ ...p, at: [p.at[0] - cx, p.at[1], p.at[2]] as Vec3 })),
        ],
      });
    };
    // A roller is a many-sided prism drawn round: a true cylinder turning on a hinge creeps the girder along by
    // itself. Its bearing holds against a small torque, like a real one, so a girder at rest stays put. A light
    // roller under a heavy load chatters, so they weigh 5 kg.
    const corner = R / trig.cos(Math.PI / SIDES);
    const prism: Vec3[] = [];
    for (let i = 0; i < SIDES; i++) {
      const a = ((i + 0.5) / SIDES) * 2 * Math.PI;
      for (const z of [-ROLL_LEN / 2, ROLL_LEN / 2]) prism.push([corner * trig.sin(a), -corner * trig.cos(a), z]);
    }
    const roller = (on: ReturnType<typeof pier>, x: number, name: string) => {
      const b = r.body({
        name, at: [x, AXLE, Z], mass: 5, friction: 0.8, color: '#9aa3ab',
        parts: [
          part.hull(prism),
          part.cylinder(corner + 0.0006, ROLL_LEN + 0.001, { rot: [90, 0, 0], visualOnly: true }),
          part.cylinder(0.018, 0.5, { rot: [90, 0, 0], visualOnly: true, color: '#555c63' }),
        ],
      });
      r.hinge(on, b, { at: [x, AXLE, Z], axis: [0, 0, 1], friction: 200, maxForce: 0.2 });
    };

    // The near pier, with seven rollers, the last at its lip, and the pusher's rail along its front face.
    const nearRollers = Array.from({ length: 7 }, (_, i) => XE - 0.4 * i);
    const near = pier('near pier', XE - 2.95, XE + 0.08, nearRollers, [
      part.box([2.9, 0.05, 0.05], { at: [XE - 1.435, RAIL_Y, RAIL_Z - Z - 0.035], color: '#8c8579' }),
    ]);
    nearRollers.forEach((x, i) => roller(near, x, `near roller ${i + 1}`));

    // The far pier: one roller at its lip, a shelf behind it, and a back wall standing up from the shelf.
    const wallX = XE + v.wall;
    const far = pier('far pier', XF - 0.08, FAR_END, [XF], [
      part.box([FAR_END - wallX, WALL_H, 0.62], { at: [(wallX + FAR_END) / 2, PIER_TOP + WALL_H / 2, 0] }),
      part.box([FAR_END - wallX + 0.03, 0.03, 0.65], { at: [(wallX + FAR_END) / 2, PIER_TOP + WALL_H - 0.014, 0], color: STONE, visualOnly: true }),
    ]);
    roller(far, XF, 'far roller');

    // The pit floor between them.
    r.body({
      at: [(XE + XF) / 2, 0, Z], fixed: true,
      parts: [part.box([v.pit - 0.16, 0.004, 1.3], { at: [0, 0.002, 0], color: '#6a5c48', visualOnly: true })],
    });

    // The girder: a steel box girder on the near rollers, its front end 0.2 m past the lip roller. Its front end
    // plate is the seat a nose bolts to. Its turning is damped, so a nose struck on the floor as it tips does not
    // kick it back up.
    const ribs: PartDef[] = [];
    for (let i = 0; i < 8; i++) {
      for (const s of [-1, 1]) ribs.push(part.box([0.025, GH - 0.01, 0.006], { at: [-GL / 2 + 0.15 + i * 0.3, 0, s * (GW / 2 + 0.003)], visualOnly: true, color: '#5e6b78' }));
    }
    // The bolts through the end plate, and through the end plate of whatever nose is seated there.
    const bolts = [-1, 1].flatMap((sy) => [-1, 1].map((sz) =>
      part.cylinder(0.012, 0.016, { at: [GL / 2 + 0.006, sy * BOLT_Y, sz * BOLT_Z], rot: [0, 0, 90], visualOnly: true, color: BOLT })));
    const girder = r.body({
      name: 'girder', at: [F0 - GL / 2, GY, Z], mass: 20, friction: 0.6, color: '#7f8d9b', linearDamping: 0.5, angularDamping: 3,
      parts: [
        part.box([GL, GH, GW]),
        ...ribs,
        // Its end plate, flush with its top so a nose's splice plate lies flat across it.
        part.box([0.012, GH + 0.01, GW + 0.02], { at: [GL / 2 - 0.006, -0.005, 0], visualOnly: true, color: PLATE }),
        ...bolts,
      ],
    });

    // The pusher: a carriage on the rail, its arm reaching back over the pier behind the girder's tail. Its
    // motor is weak and the carriage heavily damped, so it never goes much faster than 0.2 m/s.
    const cx = F0 - GL - GAP - ARM_T / 2;
    const cz = RAIL_Z + 0.02;
    const armLen = cz + 0.03 - (Z - GW / 2 - 0.04);
    const pusher = r.body({
      name: 'pusher', at: [cx, RAIL_Y, cz], mass: 4, role: 'worked', friction: 0.3, linearDamping: 60,
      parts: [
        part.box([0.24, 0.14, 0.07]),
        part.box([ARM_T, ARM_Y1 - RAIL_Y + 0.07, 0.05], { at: [0, (ARM_Y1 - RAIL_Y + 0.07) / 2 - 0.07, 0.01] }),
        part.box([ARM_T, ARM_Y1 - ARM_Y0, armLen], { at: [0, (ARM_Y0 + ARM_Y1) / 2 - RAIL_Y, 0.03 - armLen / 2] }),
      ],
    });
    r.slide(near, pusher, {
      at: [cx, RAIL_Y, cz], axis: [1, 0, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => i * STEP),
      stiffness: 3000, damping: 3000, maxForce: 45,
      handle: { name: 'pusher', at: [0, 0, 0.035], normal: [0, 0, 1] },
    });

    // The noses, each in its own frame: origin at the middle of its back end, level with the girder's middle,
    // pointing along +x as it seats. All turn their undersides up by UP over the last TIP_L.
    const base = -GH / 2; // the girder's underside: the lattices' are flush with it, the oak's DROP below
    // How a nose is joined to the girder, drawn: its end plate bolted to the girder's (see bolts), and a splice plate
    // `width` wide along its top, lapping back over the girder's top, bolted down into both. Drawn only: the seat
    // welds a nose on.
    const splice = (width: number): PartDef[] => [
      part.box([SPLICE_L, 0.006, width], { at: [SPLICE_L / 2 - SPLICE_BACK, GH / 2 + 0.003, 0], color: PLATE, visualOnly: true }),
      ...[-SPLICE_BACK + 0.04, SPLICE_L - SPLICE_BACK - 0.025].flatMap((x) => [-1, 1].map((sz) =>
        part.cylinder(0.01, 0.006, { at: [x, GH / 2 + 0.009, sz * (width / 2 - 0.03)], visualOnly: true, color: BOLT }))),
    ];

    // A lattice nose: a pair of chords each side, tapering towards the tip, laced with diagonals and tied across.
    // Seen from above it is mostly air. Its bays are as near 19 cm long as a whole number of them allows.
    const lattice = (length: number): PartDef[] => {
      const x1 = length - TIP_L; // where the tip begins
      const topAt = (x: number) => GH / 2 + (x / x1) * (base + 0.06 - GH / 2); // the top chords' upper edge
      const slope = trig.atan2(topAt(x1) - topAt(0), x1);
      const CZ = 0.105; // the chords' planes either side
      const parts: PartDef[] = [part.box([0.03, GH, 0.24], { at: [0.015, 0, 0] }), ...splice(0.24)];
      // The nuts on the girder's bolts, on the end plate's face.
      for (const sy of [-1, 1]) for (const sz of [-1, 1]) parts.push(part.cylinder(0.012, 0.012, { at: [0.036, sy * BOLT_Y, sz * BOLT_Z], rot: [0, 0, 90], visualOnly: true, color: BOLT }));
      for (const s of [-1, 1]) {
        parts.push(
          part.box([x1, 0.03, 0.03], { at: [x1 / 2, base + 0.015, s * CZ] }),
          part.box([trig.hypot(x1, topAt(x1) - topAt(0)), 0.025, 0.03], {
            at: [x1 / 2, (topAt(0) + topAt(x1)) / 2 - 0.0125, s * CZ], rot: [0, 0, (slope * 180) / Math.PI],
          }),
          part.hull([x1, length].flatMap((x, i) => [s * CZ - 0.015, s * CZ + 0.015].flatMap((z): Vec3[] => [[x, base + i * UP, z], [x, base + 0.06 - i * 0.01, z]]))),
        );
      }
      parts.push(part.box([0.03, 0.02, 2 * CZ + 0.03], { at: [length - 0.015, base + UP + 0.01, 0], visualOnly: true }));
      const bays = Math.max(1, Math.round((x1 - 0.05) / 0.19));
      const bay = (x1 - 0.05) / bays;
      for (let i = 0; i < bays; i++) {
        const xa = 0.03 + i * bay, xb = xa + bay;
        for (const s of [-1, 1]) {
          if (i > 0) parts.push(part.box([0.016, topAt(xa) - base - 0.055, 0.012], { at: [xa, (topAt(xa) + base) / 2 + 0.0025, s * CZ], visualOnly: true }));
          const ya = base + 0.03, yb = topAt(xb) - 0.025;
          parts.push(part.box([trig.hypot(xb - xa, yb - ya), 0.014, 0.01], {
            at: [(xa + xb) / 2, (ya + yb) / 2, s * CZ], rot: [0, 0, (trig.atan2(yb - ya, xb - xa) * 180) / Math.PI], visualOnly: true,
          }));
        }
        // Ties across, top and bottom.
        parts.push(part.box([0.02, 0.012, 2 * CZ], { at: [xb, base + 0.024, 0], visualOnly: true }));
        parts.push(part.box([0.02, 0.012, 2 * CZ], { at: [xb, topAt(xb) - 0.008, 0], visualOnly: true }));
      }
      return parts;
    };

    // The rack the noses lie on, side by side along the room, with a cradle for each: a nose goes down only in a
    // cradle or in the girder's seat.
    const RACK_W = 2.3, RACK_D = 1.15;
    const rack = r.body({
      name: 'rack', at: [RACK[0], 0, RACK[2]], fixed: true, color: '#b59a76',
      parts: [
        part.box([RACK_W, 0.04, RACK_D], { at: [0, RACK[1] - 0.02, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, RACK[1] - 0.04, 0.06], { at: [sx * (RACK_W / 2 - 0.1), (RACK[1] - 0.04) / 2, sz * (RACK_D / 2 - 0.08)] }))),
        ...[-1, 1].map((sx) => part.box([0.04, 0.04, RACK_D - 0.16], { at: [sx * (RACK_W / 2 - 0.1), 0.12, 0] })),
      ],
    });
    const lanes = [-0.42, -0.14, 0.14, 0.42]; // across the rack, back to front: long, oak, lattice, short
    const cradle = (piece: BodyRef, at: Vec3) =>
      r.seat({ name: `${piece.id} cradle`, body: rack, at, attach: 'rest', radius: 0.2, accepts: [piece], holding: piece });

    const noses: BodyRef[] = [];
    for (const [i, n] of NOSES.entries()) {
      const at: Vec3 = [RACK[0] - n.length / 2, RACK[1] + GH / 2 + 0.002, RACK[2] + lanes[[3, 2, 0][i]]];
      const nose = r.body({
        name: n.name, at, mass: (2 / 1.2) * n.length, carry: true, seatsOnly: true, color: '#c8553d', friction: 0.6,
        parts: lattice(n.length),
      });
      cradle(nose, at);
      noses.push(nose);
    }

    // The oak beam: solid, 15 kg, deeper than the girder, its top flush with the girder's and its underside DROP
    // below. Its upturned tip still ends below the far roller's crown.
    const ob = base - DROP;
    const x1 = OAK_L - TIP_L;
    const oakAt: Vec3 = [RACK[0] - OAK_L / 2, RACK[1] + GH / 2 + DROP + 0.002, RACK[2] + lanes[1]];
    const oak = r.body({
      name: 'oak beam', at: oakAt, mass: 15, carry: true, seatsOnly: true, color: '#a8773f', friction: 0.6,
      parts: [
        part.box([x1, GH + DROP, 0.18], { at: [x1 / 2, -DROP / 2, 0] }),
        part.hull([x1, OAK_L].flatMap((x, i) => [-0.09, 0.09].flatMap((z): Vec3[] => [[x, ob + i * UP, z], [x, GH / 2, z]]))),
        ...[-1, 1].map((s) => part.box([x1 - 0.1, 0.006, 0.002], { at: [x1 / 2, -DROP / 2 + s * 0.04, 0.091], visualOnly: true, color: '#8a5f2f' })),
        // A steel plate over its back end, for the girder's bolts, a few millimetres proud of the timber all round.
        part.box([0.012, GH + DROP + 0.01, 0.19], { at: [0.006, -DROP / 2, 0], visualOnly: true, color: PLATE }),
        ...splice(0.16),
      ],
    });
    cradle(oak, oakAt);

    r.seat({ name: 'nose seat', body: girder, at: [F0, GY, Z], attach: 'weld', radius: 0.2, accepts: [...noses, oak] });

    r.goal(r.outline(girder, { at: [frontAfter(v.clicks) - GL / 2, GY, Z] }));
  },
});
