//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ore wagons: two ore wagons to haul up an incline with one winch, and one brake to hold the first.
//
// Two wagons stand at the foot of two parallel tracks that climb at 8 degrees to a dock (the far track starts a
// little higher). On the dock a hand winch has a drum for each track, its cable running straight down the track
// to the eye on the wagon's front, and a dog clutch on the shaft between the drums: the crank winds whichever
// drum the dog is in, and the other drum runs free. So the winch holds only one wagon at a time, and the first
// one up has to be held by its brake while the dog is moved over to the other drum.
//
// Beside each track, on its outer side, runs a brake rail on posts, and each wagon carries a bracket out over it
// with two pins, one either side of a point just above the rail. The brake is a carried lever: a heavy bored head
// that goes on either pin, a leg that drops onto the brake rail, and an iron weight on the far end that presses
// the leg down. When a wagon runs back, the rail slides uphill under it and drags the leg uphill. Hung from the
// uphill pin, the lever reaches back down the slope and that drag swings the leg in under its pin and harder onto
// the rail, so the shoe wedges itself on and the wagon stops dead: a leading shoe. Hung from the downhill pin,
// reaching up the slope, the same drag swings the leg away from its pin and lifts it, and the wagon runs back to
// the foot with the shoe skating behind it. The trap is to seat it there, where the lever reaches up the slope
// as if to brace the wagon against it. Seated on the downhill pin before the haul, it locks the haul instead, for
// the same reason; seated on the uphill pin first, it drags lightly on the way up and holds at the top.
//
// So: wind the near wagon up (5 turns), hang the brake on its uphill pin, throw the dog over, and wind the far
// wagon up (4 turns). Either wagon can go first.
//
// How it is built. The shoe bears on a fixed rail, not a drum: the engine's friction on a turning drum is erratic
// (a drum under a pressed shoe turns by itself), and the fixed rail reverses which pin leads. A dog clutch, not a
// carried hook, moves the winch from one wagon to the other: a hook set down beyond the cable's reach is snapped
// back by the cable, and in a wagon's eye it would drag the wagon up at speed.
// - Each wagon rides a slide joint up its track; its wheels are turned by the slide only to be seen turning.
// - The leg stands 14 cm under the pin and 5 cm along the rail from it. With the shoe's friction of 1 (the lever
//   is slick, the brake rail grips) the leading shoe is self-locking, while the trailing one presses with under
//   20 N, a third of what a wagon with the brake on it pulls down the slope.
// - The lever weighs 12 kg, most of it in the head round and behind the bore, where it adds little to the leg's
//   pressure: a light lever lets the wedged shoe creep millimetres a minute, a heavy one holds for good.
// - Because the lever is heavy, it must not make a chock. The bed and running rails are slick, so a lever set down
//   on the track slides ahead of the wagon's plough, and the brake rail stands 42 cm clear of anything of the
//   wagon's, more than the lever's length, so a lever can never touch the gripping rail and the wagon at once.
//   The brackets and pins out over the brake rail are drawn only.
// - The brake goes back on its rack by a seat there that takes it however it is carried and lays it as it started. Set
//   down loose on the rack it would stand on its leg's foot on a bar, which the page refuses as balanced, so without
//   the seat it could not be put back where it came from, whichever way it was turned.
// - A sprung buffer at the head of each track stops a wagon wound on past the dock: a cable wound against a rigid
//   stop fights its drum. It is stiff, because a wagon pressed into it with the brake on walks a little further
//   in (every shiver is let through one way and stopped the other), and the outlines allow for that.
// - The drums are heavy, as a drum the motor holds must be (it feels the cable's pull after the cable is solved),
//   and a free drum's bearing friction keeps a released wagon's run back slow.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const TH = 8; // the incline, degrees
const C = trig.cos((TH * Math.PI) / 180), S = trig.sin((TH * Math.PI) / 180);
const X0 = 2.95, Y0 = 0.19; // the rail tops at the foot of the near track; the tracks climb towards -x
/** A point given along the track (s), up from the rail tops (n) and across (z). */
const T = (s: number, n: number, z: number): Vec3 => [X0 - s * C + n * S, Y0 + s * S + n * C, z];
const ALONG: Vec3 = [-C, S, 0];
const TILT: Vec3 = [0, 0, -TH]; // a body lying along the track, its local x pointing downhill

const Z_NEAR = -0.5, Z_FAR = -1.9; // the tracks' centre lines
const GAUGE = 0.7;
const RAIL_H = 0.04, RAIL_W = 0.045;
// The brake rail, out from the track's centre line on the outer side: further from anything of the wagon's than
// the brake is long, so the brake can never lie on the rail and in a wagon's way at once.
const ZB = 0.88;
const LEN = 4.85; // the near track's length up the slope; the far one starts a turn of the crank higher
const S0 = 0.55; // a wagon's centre at the foot
const STEP = 0.75; // one turn of the crank winds in this much cable
const HAUL = 5; // turns from the foot of the near track to the dock
const FAR_START = STEP; // the far track's foot, up the slope from the near one's
const TRAVEL = STEP * HAUL;
const WIND = 0.12; // cable per radian of a drum
const PULL = 120; // the winch's greatest pull, newtons

// The brake lever, about its bored end: the leg A along it and H under it.
const A = 0.05, H = 0.14, ARM = 0.21, GAP = 0.0015;
const HEAD: Vec3 = [0.15, 0.085, -0.03]; // the cast head's length, height and centre behind the bore
const IRON = '#5f5a57', DARK = '#3a3431', TIMBER = '#a77b55', STEEL = '#8b9096';

const box = (size: Vec3, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.box(size, { at, color: o.color, visualOnly: o.visual });
const rodZ = (r: number, len: number, at: Vec3, o: { color?: string; visual?: boolean } = {}): PartDef =>
  part.cylinder(r, len, { at, rot: [90, 0, 0], color: o.color, visualOnly: o.visual });

export default defineRoom({
  id: 'leading-shoe',
  number: 130,
  title: 'Ore wagons',
  group: 'Levers and weights',
  abilities: ['combined-mechanisms'],
  goal: 'Bring both ore wagons up into their outlines at the dock.',
  notes: 'The winch crank winds the drum the dog clutch is in; the other drum runs free. The brake lever hangs from either pin on the bracket at a wagon\'s side, its leg resting on the brake rail.',
  palette: 'workshop',
  size: [9, 3.2, 8],
  spawn: { at: [-0.1, 3.1], look: [0.05, 0.6, -1.2] },
  solution: [
    { click: 'winch', times: HAUL },
    { take: 'brake' },
    { put: 'brake', at: T(S0 + TRAVEL + A, H, Z_NEAR + ZB) },
    { click: 'dog clutch', times: 1 },
    { click: 'winch', times: HAUL - 1 },
  ],
  build(r) {
    track(r, Z_NEAR, 0, 1);
    track(r, Z_FAR, FAR_START, -1);
    const brake = brakeLever(r);
    const near = wagon(r, 'near wagon', Z_NEAR, 0, 1, brake);
    const far = wagon(r, 'far wagon', Z_FAR, FAR_START, -1, brake);
    winch(r, near, far);

    r.goal(
      r.outline(near, { at: T(S0 + TRAVEL + 0.025, 0, Z_NEAR), rot: TILT }),
      r.outline(far, { at: T(S0 + TRAVEL + 0.025, 0, Z_FAR), rot: TILT }),
    );
  },
});

/**
 * A track: a timber bed on the slope with two rails and sleepers drawn under them, its buffer, and the brake rail
 * on posts along its outer side. The bed and rails are slick, so a brake set down on them slides; the brake rail
 * grips.
 */
function track(r: Builder, zc: number, s0: number, side: 1 | -1): void {
  const half = 0.43, bed = -RAIL_H, rot = TILT;
  const foot = T(s0, bed, 0), head = T(LEN, bed, 0), len = LEN - s0;
  const pts: Vec3[] = [];
  for (const z of [-half, half]) pts.push([foot[0], 0, z], [foot[0], foot[1], z], [head[0], head[1], z], [head[0], 0, z]);
  const parts: PartDef[] = [part.hull(pts)];
  for (const k of [-1, 1]) {
    parts.push(part.box([len, RAIL_H, RAIL_W], { at: T(s0 + len / 2, -RAIL_H / 2, k * GAUGE / 2), rot, color: STEEL }));
  }
  for (let s = s0 + 0.2; s < LEN; s += 0.4) {
    parts.push(part.box([0.12, 0.006, 2 * half - 0.06], { at: T(s, bed + 0.003, 0), rot, color: '#7d5a3f', visualOnly: true }));
  }
  // The stop at the foot, drawn where the wagon's slide ends.
  parts.push(part.box([0.08, 0.16, 2 * half], { at: T(s0 + S0 - 0.49, bed + 0.08, 0), rot, color: TIMBER, visualOnly: true }));
  r.body({ at: [0, 0, zc], fixed: true, friction: 0, color: '#9c7a5c', parts });
  buffer(r, zc);
  // The brake rail on posts, out beyond everything of the wagon's.
  const posts: PartDef[] = [];
  for (let sp = s0 + 0.15; sp < LEN; sp += 0.8) {
    const top = T(sp, -RAIL_H - 0.02, side * ZB)[1];
    posts.push(part.box([0.06, top, 0.06], { at: [T(sp, 0, 0)[0], top / 2, side * ZB] }));
  }
  r.body({ at: [0, 0, zc], fixed: true, friction: 0, color: TIMBER, parts: posts });
  r.body({
    at: [0, 0, zc], fixed: true, friction: 2, color: '#4b4f55',
    parts: [part.box([len, RAIL_H + 0.02, 0.05], { at: T(s0 + len / 2, -RAIL_H / 2 - 0.01, side * ZB), rot })],
  });
}

/**
 * The sprung buffer at the head of a track. A wagon wound up to the dock stops a centimetre short of it; wound
 * on, it presses into the spring rather than against anything rigid (a cable wound against a rigid stop fights
 * its drum).
 */
function buffer(r: Builder, zc: number): void {
  const face = S0 + TRAVEL + 0.42 + 0.01, n = 0.07, rot = TILT;
  const plunger = r.body({
    at: T(face + 0.02, n, zc), rot, mass: 10, color: IRON,
    parts: [
      box([0.04, 0.1, 0.6], [0, 0, 0]),
      ...[-0.2, 0.2].map((z) => part.cylinder(0.022, 0.16, { at: [0.09, 0, z], rot: [0, 0, 90], color: STEEL, visualOnly: true })),
    ],
  });
  r.slide(r.room, plunger, { at: T(face + 0.02, n, zc), axis: ALONG, limits: [0, 0.05], friction: 3 });
  r.spring(r.room, plunger, { anchorA: T(face + 0.4, n, zc), anchorB: T(face + 0.02, n, zc), rest: 0.38 + 30 / 20000, stiffness: 20000 });
  r.body({
    at: [0, 0, zc], fixed: true, color: TIMBER,
    parts: [part.box([0.12, 0.2, 0.7], { at: T(face + 0.26, n + 0.02, 0), rot })],
  });
}

/**
 * The brake: a heavy cast head bored for the pins, a bar cranked up over the other pin, a leg down to the rail
 * and an iron weight on the far end. Most of its mass is in the head, around and behind the bore, where it adds
 * little to the leg's pressure: a heavy lever is what lets the engine hold the wedged shoe without creep.
 */
function brakeLever(r: Builder): BodyRef {
  // It waits on a rack in front of the near track: one bar under its head, one under its far end, the leg between.
  const at: Vec3 = [0.9, 0.5, 1.0];
  const barY = 0.035, bar = 0.024, legBottom = -H + GAP;
  const rests: [number, number][] = [[-0.045, at[1] + 0.003 - HEAD[1] / 2], [ARM - 0.015, at[1] + barY - bar / 2]];
  const rack = r.body({
    at: [at[0], 0, at[2]], fixed: true, color: TIMBER,
    parts: [
      ...rests.flatMap(([x, top]) => [
        box([0.06, 0.04, 0.32], [x, top - 0.02, 0]),
        box([0.05, top - 0.04, 0.05], [x, (top - 0.04) / 2, 0.12]),
        box([0.05, top - 0.04, 0.05], [x, (top - 0.04) / 2, -0.12]),
      ]),
      box([ARM + 0.04, 0.035, 0.035], [ARM / 2 - 0.03, 0.12, 0.12]),
      box([ARM + 0.04, 0.035, 0.035], [ARM / 2 - 0.03, 0.12, -0.12]),
    ],
  });
  const brake = r.body({
    name: 'brake', at, mass: 12, carry: true, friction: 0, color: '#c8743f',
    parts: [
      box([HEAD[0], HEAD[1], 0.06], [HEAD[2], 0.003, 0], { color: IRON }),
      box([ARM + 0.03, bar, bar], [(ARM + 0.03) / 2, barY, 0]),
      box([0.034, barY - legBottom, 0.034], [A, (barY + legBottom) / 2, 0]),
      box([0.06, 0.055, 0.05], [ARM, barY + bar / 2 + 0.0275, 0], { color: IRON }),
      box([0.042, 0.014, 0.038], [A, legBottom + 0.007, 0], { color: DARK, visual: true }),
      rodZ(0.016, 0.062, [0, 0, 0], { color: DARK, visual: true }),
    ],
  });
  // Set down loose on the rack, the brake would stand on its leg's foot on a bar, which the page refuses, so it goes
  // back on the rack only by this seat, lying as it started however it was carried.
  r.seat({ name: 'brake rack', body: rack, at, accepts: [brake], orient: 'any', holding: brake });
  return brake;
}

/** An ore wagon on its track, with its slide, its wheels, and its pair of brake pins out on the given side. */
function wagon(r: Builder, name: string, zc: number, s0: number, side: 1 | -1, brake: BodyRef): BodyRef {
  const rot = TILT;
  const sw = s0 + S0, at = T(sw, 0, zc);
  const zr = GAUGE / 2;
  const plough = (x: number): PartDef[] => [
    box([0.03, 0.124, 0.84], [x, 0.068, 0], { color: IRON }),
    box([0.03, RAIL_H, 2 * (zr - RAIL_W / 2 - 0.01)], [x, 0.006 - RAIL_H / 2, 0], { color: IRON }),
    box([0.03, RAIL_H, 0.035], [x, 0.006 - RAIL_H / 2, zr + RAIL_W / 2 + 0.01 + 0.0175], { color: IRON }),
    box([0.03, RAIL_H, 0.035], [x, 0.006 - RAIL_H / 2, -zr - RAIL_W / 2 - 0.01 - 0.0175], { color: IRON }),
  ];
  const tub = '#7c8a6e';
  const w = r.body({
    name, at, rot, mass: 28, friction: 0.6, color: tub,
    parts: [
      box([0.8, 0.04, 0.5], [0, 0.3, 0]),
      box([0.8, 0.32, 0.03], [0, 0.46, 0.235]),
      box([0.8, 0.32, 0.03], [0, 0.46, -0.235]),
      box([0.03, 0.32, 0.44], [0.385, 0.46, 0]),
      box([0.03, 0.32, 0.44], [-0.385, 0.46, 0]),
      box([0.76, 0.06, 0.8], [0, 0.25, 0], { color: DARK }),
      ...plough(0.405),
      ...plough(-0.405),
      // Iron bands round the tub, and the eye on its front that the cable is tied to.
      box([0.84, 0.03, 0.04], [0, 0.61, 0.25], { color: IRON, visual: true }),
      box([0.84, 0.03, 0.04], [0, 0.61, -0.25], { color: IRON, visual: true }),
      box([0.04, 0.03, 0.46], [0.4, 0.61, 0], { color: IRON, visual: true }),
      box([0.04, 0.03, 0.46], [-0.4, 0.61, 0], { color: IRON, visual: true }),
      box([0.74, 0.02, 0.44], [0, 0.52, 0], { color: '#4a4440', visual: true }),
      // A load of ore heaped in the tub.
      ...([[-0.2, 0.1, 20], [0.05, -0.08, -15], [0.22, 0.06, 35], [-0.05, 0.12, 50], [0.15, -0.12, 10], [-0.25, -0.1, -30]] as const).map(([x, z, yaw]) =>
        part.box([0.13, 0.08, 0.11], { at: [x, 0.56, z], rot: [12, yaw, 8], color: '#57524e', visualOnly: true })),
      box([0.05, 0.08, 0.02], [-0.42, 0.4, 0.035], { color: IRON, visual: true }),
      box([0.05, 0.08, 0.02], [-0.42, 0.4, -0.035], { color: IRON, visual: true }),
      // The pin bracket, reaching out over the brake rail, and its two pins.
      box([0.06, 0.03, ZB - 0.38], [0.07, 0.235, side * (ZB + 0.38) / 2 - side * 0.02], { color: IRON, visual: true }),
      box([0.06, 0.03, ZB - 0.38], [-0.07, 0.235, side * (ZB + 0.38) / 2 - side * 0.02], { color: IRON, visual: true }),
      box([0.2, 0.15, 0.012], [0, 0.165, side * (ZB - 0.04)], { color: IRON, visual: true }),
      rodZ(0.011, 0.086, [A, H, side * (ZB - 0.003)], { color: STEEL, visual: true }),
      rodZ(0.011, 0.086, [-A, H, side * (ZB - 0.003)], { color: STEEL, visual: true }),
    ],
  });
  const slide = r.slide(r.room, w, { at, axis: ALONG, limits: [0, TRAVEL - s0 + 0.2], friction: 5 });

  // Wheels, turned by the slide as they would be by the rails.
  const RW = 0.085;
  for (const x of [-0.3, 0.3]) {
    const c = T(sw + x, RW, zc);
    const axle = r.body({
      at: c, rot, mass: 1, color: DARK,
      parts: [
        rodZ(0.02, 2 * zr - 0.04, [0, 0, 0]),
        ...[-1, 1].flatMap((k) => [
          rodZ(RW, 0.035, [0, 0, k * zr], { color: IRON, visual: true }),
          rodZ(RW + 0.012, 0.01, [0, 0, k * (zr - 0.025)], { color: IRON, visual: true }),
          box([0.13, 0.016, 0.01], [0, 0, k * (zr + 0.02)], { color: STEEL, visual: true }),
          box([0.016, 0.13, 0.01], [0, 0, k * (zr + 0.02)], { color: STEEL, visual: true }),
        ]),
      ],
    });
    const j = r.hinge(w, axle, { at: c, axis: [0, 0, 1] });
    r.couple(slide, j, 1 / RW);
  }

  // The two pins: the lever hangs from either, its leg just clear of the brake rail until it settles.
  r.seat({ name: `${name} uphill pin`, body: w, at: T(sw + A, H, zc + side * ZB), rot: TILT, radius: 0.1, accepts: [brake], attach: 'hinge', axis: [0, 0, 1] });
  r.seat({ name: `${name} downhill pin`, body: w, at: T(sw - A, H, zc + side * ZB), rot: [0, 180, TH], radius: 0.1, accepts: [brake], attach: 'hinge', axis: [0, 0, 1] });
  return w;
}

/** The winch on the dock: a drum for each track on one shaft, a dog clutch between them and a crank. */
function winch(r: Builder, near: BodyRef, far: BodyRef): void {
  const SD = LEN + 0.55, RD = 0.13, EYE = 0.4, DW = 0.26;
  const ZM = (Z_NEAR + Z_FAR) / 2, HS = (Z_NEAR - Z_FAR) / 2;
  const centre = (z: number) => T(SD, EYE + RD, z);
  const c0 = centre(ZM);
  const head = T(LEN, -RAIL_H, 0);
  // The dock: a platform level with the tops of the tracks, and the winch frame on it.
  const dockTop = head[1];
  const dz0 = Z_FAR - 0.75, dz1 = Z_NEAR + 1.0;
  r.body({
    at: [0, 0, 0], fixed: true, color: TIMBER,
    parts: [box([head[0] + 4.5, dockTop, dz1 - dz0], [(head[0] - 4.5) / 2, dockTop / 2, (dz0 + dz1) / 2])],
  });
  const frameH = c0[1] - dockTop;
  const cheek = (z: number) => [
    box([0.44, 0.05, 0.1], [c0[0], dockTop + 0.025, z]),
    box([0.09, frameH + 0.09, 0.06], [c0[0], dockTop + (frameH + 0.09) / 2, z]),
  ];
  const frame = r.body({
    at: [0, 0, 0], fixed: true, color: IRON,
    parts: [...cheek(ZM - HS - 0.25), ...cheek(ZM + HS + 0.25), rodZ(0.025, 2 * HS + 0.9, [c0[0], c0[1], ZM + 0.1], { color: STEEL, visual: true })],
  });

  // Each drum has dog teeth on its inner face.
  const drum = (zc: number, name: string) => {
    const at = centre(zc), inward = Math.sign(ZM - zc);
    const b = r.body({
      name, at, mass: 40, color: '#b0623e',
      parts: [
        rodZ(RD, DW, [0, 0, 0]),
        rodZ(RD + 0.05, 0.02, [0, 0, DW / 2 + 0.01], { color: IRON, visual: true }),
        rodZ(RD + 0.05, 0.02, [0, 0, -DW / 2 - 0.01], { color: IRON, visual: true }),
        box([0.05, 0.05, 0.03], [RD + 0.02, 0, -inward * (DW / 2 + 0.02)], { color: IRON, visual: true }),
        ...[0, 1, 2, 3].map((k) => box([0.03, 0.03, 0.025], [0.06 * trig.cos((k * Math.PI) / 2), 0.06 * trig.sin((k * Math.PI) / 2), inward * (DW / 2 + 0.03)], { color: IRON, visual: true })),
      ],
    });
    return r.hinge(frame, b, { at, axis: [0, 0, -1], friction: 1, stiffness: 2000, damping: 600, maxForce: PULL * WIND });
  };
  const nearDrum = drum(Z_NEAR, 'near drum');
  const farDrum = drum(Z_FAR, 'far drum');

  // The crank, outside the near end of the shaft.
  const cz = ZM + HS + 0.42;
  const crank = r.body({
    name: 'crank', at: centre(cz), mass: 2, role: 'worked',
    parts: [
      box([0.05, 0.36, 0.03], [0, 0.15, 0]),
      rodZ(0.035, 0.06, [0, 0, -0.03], { color: DARK, visual: true }),
      rodZ(0.022, 0.14, [0, 0.3, 0.085]),
    ],
  });
  const winchJ = r.hinge(frame, crank, {
    at: centre(cz), axis: [0, 0, -1], stops: Array.from({ length: 4 * HAUL + 1 }, (_, i) => ((i - HAUL) * STEP) / WIND), start: HAUL,
    stiffness: 120, damping: 24, maxForce: 40,
    handle: { name: 'winch', at: [0, 0.3, 0.16], normal: [0, 0, 1], look: 'crank' },
  });

  // The dog: a sleeve keyed to the shaft between the drums, with a shifting fork on top. It starts in the near
  // drum's teeth, and shifts 6 cm to put its far end into the far drum's.
  const SHIFT = 0.06, face = HS - DW / 2 - 0.03; // from the middle to a drum's teeth
  const nearEnd = face - 0.015, farEnd = -face + SHIFT + 0.015;
  const dog = r.body({
    name: 'dog', at: c0, mass: 2, role: 'worked',
    parts: [
      box([0.1, 0.07, 0.14], [0, RD + 0.13, 0]),
      box([0.03, 0.12, 0.03], [0, RD + 0.04, 0], { color: STEEL, visual: true }),
      rodZ(0.045, nearEnd - farEnd, [0, 0, (nearEnd + farEnd) / 2], { visual: true }),
      rodZ(0.075, 0.03, [0, 0, nearEnd], { visual: true }),
      rodZ(0.075, 0.03, [0, 0, farEnd], { visual: true }),
      rodZ(0.065, 0.05, [0, 0, 0], { color: IRON, visual: true }),
    ],
  });
  const dogJ = r.slide(frame, dog, {
    at: c0, axis: [0, 0, 1], stops: [-SHIFT, 0], start: 1, stiffness: 2000, damping: 600, maxForce: 200,
    handle: { name: 'dog clutch', at: [0, RD + 0.165, 0], normal: [0, 1, 0], look: 'slide', sign: -1 },
  });
  r.couple(winchJ, nearDrum, 1, 0, { clutch: { joint: dogJ, engaged: 1 } });
  r.couple(winchJ, farDrum, 1, 0, { clutch: { joint: dogJ, engaged: 0 } });

  // The cables: from under each drum straight down its track to the eye on the wagon's front.
  for (const [w, zc, s0, j] of [[near, Z_NEAR, 0, nearDrum], [far, Z_FAR, FAR_START, farDrum]] as const) {
    r.cable({ points: [[r.room, T(SD, EYE, zc)], [w, T(s0 + S0 + 0.42, EYE, zc)]], drum: { joint: j, radius: WIND } });
  }
}
