//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop door: one winch and one hook, to lift a heavy drop door and to haul a truck out through the doorway it shuts.
//
// A stone partition crosses the back of the room, with a doorway 2 m wide and 1.4 m tall into a store. A drop door of
// iron-bound oak (30 kg) hangs on one face of the partition in two iron guides, slides freely up and down them, and
// shut covers the doorway. A rope from the top of the door runs up over a pulley above it and down to an iron ring
// hanging in front of the partition. In the store a flat truck with a crate on it stands on rails that run out
// through the doorway to a stop block lying across their end, an oak cube 0.38 m on a side, and beyond the block
// stands the winch. Its cable runs straight off the top of its drum to a hook, which starts in the ring. A click winds
// in as far as the truck has to come; a right click pays it all back out. In v0 the door hangs on the partition's front
// face, the room's side, and the crate stands 0.29 m over the floor; a click winds in 1.43 m.
//
// Wound in with the hook in the ring, the winch draws the ring down towards itself and the door 0.87 m up its guides,
// and there is the truck. Wound in with the hook in the eye on the truck's front, it hauls the truck out along its
// rails to its outline in front of the doorway. But there is one hook. The door stays up only while the hook holds the
// ring; taken off, the door drops shut at once. And the hook reaches the truck only with the winch paid out, which,
// with the hook in the ring, lets the door down: the cable wound in is 1.75 m long, the truck's eye 3.17 m from the
// drum. Unhooking as the door starts up is no better: the door leaves the floor only once 0.56 m is wound in, and
// from then on the cable is too short. So the winch holds the door, and while it does it can do nothing else.
//
// The crux is that the winch is not the only thing that can hold the door up: anything rigid under it will. The stop
// block looks as if it belongs where it is, ending the rails, but it is the room's only loose piece and it stands
// 0.38 m tall, over the truck. With the door wound up, set the block on the floor under it beside the rails, pay the
// winch out so the door comes down on the block (or take the hook off and let it drop there), and the hook is free:
// into the truck's eye, wind in, and the truck runs out under the propped door. Seven actions. The truck needs no
// stop at the end: the winch holds it in its outline. The block may stand under the door beside the rails on either
// side, its middle 0.45 to 0.8 m from the middle of the track and up to 0.2 m in front of or behind the door. Set on
// the front of the truck's deck, overhanging, it props the door too and rides out on the truck, which also solves the
// room. Set on the rails in front of the truck it is in the hook's way, or the truck shoves it, the door comes down
// on the truck in front of its crate, and the winch stalls and lets go.
//
// Variants: which face of the partition the door hangs on, where the truck stands behind it and how tall its crate
// is, and so where the block has to go to hold the door up. The winch, the ring and the pulley it hangs from, the hook,
// the block, the rails and the truck's outline are the same in all three, and so are the goal and the notes:
//   v0  the door on the front face of a partition 0.3 m thick; the truck 9.5 cm behind it; the crate 0.13 m tall on
//       the deck, 0.29 m over the floor. The block on the floor under the door beside the rails, as above.
//   v1  the door on the store's face of a partition 0.45 m thick, at the far end of the doorway; the truck 0.3 m
//       behind it; the same crate. The block on the floor under the door beside the rails, at the back of the doorway:
//       its middle 0.5 to 0.8 m from the track, either side, and up to 0.2 m in front of or behind the door, as in v0.
//   v2  the door as in v1; the truck 5 cm behind it; a crate 0.3 m tall, 0.46 m over the floor, set back to leave
//       0.3 m of deck in front of it. The block on that deck, overhanging its front edge: its middle 1 to 10 cm back
//       from the edge, the door comes down on it 0.55 m up; wound in, the truck carries the block out, the door slides
//       off it onto the crate and down behind the truck. The door's weight on the overhang does not tip the block: the
//       door, held in its guides, grips the block's top.
// Each is answered by the same insight, the block rigid under the raised door holding it so the hook is free for the
// truck, and in each the one hook still cannot do both: wound in, the cable is 1.75 m long and the door 0.87 m up in
// all three, as the outline is the same; paid out, it reaches the truck's eye, 3.17, 3.92 and 3.67 m from the drum;
// the door leaves the floor once 0.56, 1.31 and 1.06 m are wound in, the cable then 2.62 m long in each. A click winds
// in 1.43, 2.18 and 1.93 m.
// No variant's answer opens another, and no place the block holds one variant's door holds another's. The door on the
// front face and the door on the store's face stand 0.56 m apart, more than the block's depth and both doors'
// thickness, so the block under one is clear of the other: midway, its middle 0.28 m behind the front door, it misses
// each by 5 cm. So v0's place is in the doorway in front of v1's and v2's door, which comes down behind it, and v1's is
// in v0's store behind the shut door. In v2 the block on the floor under the door holds it 0.38 m up, and the crate,
// 0.46, runs into it; in v1 the truck stands too far back for the block on its deck to reach the door (it falls 11 cm
// short), and v2's place on the deck is over the rails in front of v1's truck, and inside v0's crate.
// A player tells them apart by looking: the door stands at the front of the doorway (v0) or at the far end of a deeper
// one, its rope running from the pulley into the partition (v1, v2); v2's crate is more than twice as tall as v1's,
// taller than the block, and its truck stands close behind the door. Or by trying, cheaply and undoably: in v1 or v2
// the block set where it goes in v0 stands in the doorway, and the door paid out comes down behind it; in v2 the block
// under the door holds it lower than the crate's top.
//
// How it is built. The cable runs low, straight from the drum along the rails, so the pull that hauls the truck out
// under the door also lifts the door, through the ring and the door's rope over its pulley; nearly in line there
// (168 degrees), it pulls 294 N, under the winch's 450. The ring is damped (it hangs where two cables meet and would
// bob in the V between them, rocking the door), and so is the door's slide. The drum's stops are 14.3 rad apart (21.8
// and 19.3 in v1 and v2), and its motor is aimed at most 2.5 rad ahead, so it winds at a steady 7 rad/s, well over the
// 0.6 rad/s a click needs to count as progressing. The hook goes in the ring or the truck's eye (welded there) or down
// anywhere its cable reaches, and holding it, a right click on the winch pays it out, for any player. Paid out, the
// cable is 1 cm longer than the truck's eye is far, so in v0 the truck stops 4 mm short of its outline's middle; coming
// farther in v1 and v2 it may run on to the end of its slide, 3 cm past, still inside its outline. A door on the
// store's face has its rope go up over a sheave set in the partition's back face and through the partition to the
// pulley on its front face, so the ring hangs where it does in v0 and the winch lifts the door as far. In v1 the
// truck's eye stands 16 cm behind the shut door, so the hook goes in it with the door down, as it cannot in v0 and v2,
// where the door is in its way; wound in, the truck runs up until the hook meets the door, and the winch lets go.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// The partition across the back of the room, and the doorway through it into the store.
const ZF = -1.6; // the partition's front face
const DW = 2.0, DH = 1.4; // the doorway
// The drop door hangs on one face of the partition, in two iron guides either side of the doorway.
const DOOR_W = 2.26, DOOR_H = 1.55, DOOR_T = 0.08;
const FRONT_DOOR_Z = ZF + 0.015 + DOOR_T / 2; // the door's middle, hung on the front face
const DOOR_Y0 = 0.005; // its foot, shut
const LIFT = 1.0; // as far as its guides let it rise
const DOOR_MASS = 30;
// The door's rope: up from the top of the door, over a pulley above it, and down to a ring in front of the partition.
const PY = 2.85, PR = 0.07, PZ = FRONT_DOOR_Z + PR; // the pulley the ring hangs from, on the front face
const ROPE_FRONT: Vec3 = [0, PY, PZ + PR];
const RING_R = 0.085;
const RING_DROP = 0.79; // from the pulley to the ring's top, the door shut
// The truck on its rails, in the store behind the door; it comes out along +z.
const TRUCK_L = 0.8, TRUCK_W = 0.5;
const DECK_TOP = 0.16, DECK_T = 0.05;
const FRONT0 = ZF - 0.08; // the truck's front face, at the start, in v0
const TRAVEL = 1.5; // and how far it comes there
const END = FRONT0 + TRAVEL; // the truck's front face in its outline, in every variant
const EYE_Y = 0.14; // the truck's eye, on its front buffer
const HOOK_OUT = 0.11; // a hook's own eye (where the cable is made fast) stands this far in front of the eye it is in
// The stop block at the end of the rails, and the winch beyond it.
const BLOCK = 0.38;
const BLOCK_Z = FRONT0 + TRAVEL + 0.85 + BLOCK / 2;
const WY = 0.75, WZ = 1.55, R = 0.1; // the drum's axis and radius
const EXIT: Vec3 = [0, WY + R, WZ]; // where the cable leaves the top of the drum
const PULL = 45; // the winch's greatest torque, N m

const IRON = '#4d4a48', IRON_LIGHT = '#77736e', OAK = '#a8784a', OAK_DARK = '#7a5434', STONE = '#c9bfae';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * A variant: which face of the partition the door hangs on and how thick the partition is, where the truck starts
 * (its front face), the crate on it (its height, and its middle along the truck from the truck's middle), and where
 * the answer sets the block down.
 */
interface Variant { face: 'front' | 'store'; wall: number; front: number; load: number; loadZ: number; block: Vec3 }
// The store's face of a partition 0.45 m thick, and the door's middle hung on it.
const STORE_ZB = ZF - 0.45, STORE_DOOR_Z = STORE_ZB - 0.015 - DOOR_T / 2;
const V1_FRONT = STORE_DOOR_Z - DOOR_T / 2 - 0.3, V2_FRONT = STORE_DOOR_Z - DOOR_T / 2 - 0.05;
const BUFFER_TOP = EYE_Y + 0.035; // the top of the truck's front buffer, 1.5 cm over its deck
const VARIANTS: readonly Variant[] = [
  // v0: the door on the front face; the truck 9.5 cm behind it; a low crate. The block on the floor under the door,
  // beside the rails.
  { face: 'front', wall: 0.3, front: FRONT0, load: 0.13, loadZ: -0.05, block: [0.62, 0, FRONT_DOOR_Z] },
  // v1: the door on the store's face; the truck 30 cm behind it; the same crate. The block on the floor under the
  // door, beside the rails, at the back of the doorway.
  { face: 'store', wall: 0.45, front: V1_FRONT, load: 0.13, loadZ: -0.05, block: [0.62, 0, STORE_DOOR_Z] },
  // v2: the door on the store's face; the truck 5 cm behind it; a tall crate, set back. The block on the front of the
  // truck's deck, overhanging its front buffer, under the door.
  { face: 'store', wall: 0.45, front: V2_FRONT, load: 0.3, loadZ: -0.11, block: [0, BUFFER_TOP, V2_FRONT - 0.07] },
];
const doorZ = (v: Variant) => (v.face === 'front' ? FRONT_DOOR_Z : STORE_DOOR_Z);
const eyeAt = (front: number): Vec3 => [0, EYE_Y, front + 0.03 + HOOK_OUT];

/**
 * A hook, standing as it does in an eye: its own eye (where the cable is made fast) at the origin, its shank running
 * back along -z through the eye it is in, its bill turning down. Only the shank is solid.
 */
function hookParts(): PartDef[] {
  return [
    part.box([0.036, 0.036, 0.17], { at: [0, 0, -0.095] }),
    part.cylinder(0.036, 0.026, { rot: [0, 0, 90], color: IRON, visualOnly: true }),
    part.box([0.036, 0.1, 0.036], { at: [0, -0.032, -0.18], visualOnly: true }),
    part.box([0.036, 0.032, 0.075], { at: [0, -0.066, -0.145], visualOnly: true }),
    part.box([0.036, 0.05, 0.03], { at: [0, -0.045, -0.105], visualOnly: true }),
  ];
}

export default defineRoom<Variant>({
  id: 'drop-door',
  number: 174,
  title: 'Drop door',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'out-of-the-box', 'planning'],
  goal: 'Bring the truck out of the store to its outline.',
  notes: 'The winch winds its cable in and pays it out. The hook on the cable goes in the ring on the door\'s rope or the eye on the truck. The door is heavy and slides freely up and down its guides.',
  palette: 'workshop',
  size: [6, 3.2, 7],
  spawn: { at: [1.9, 2.9], look: [-0.3, 0.8, ZF] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: 'winch', times: 1 },
    { take: 'stop block' },
    { put: 'stop block', at: v.block },
    { click: 'winch', times: -1 },
    { take: 'hook' },
    { put: 'hook', at: eyeAt(v.front) },
    { click: 'winch', times: 1 },
  ],
  build(r, v) {
    const ZB = ZF - v.wall, DOOR_Z = doorZ(v), store = v.face === 'store';
    const front = v.front, travel = END - front;

    // The partition and its doorway.
    const sideW = 3 - DW / 2;
    r.body({
      name: 'partition', at: [0, 0, (ZF + ZB) / 2], fixed: true, color: STONE,
      parts: [
        part.box([sideW, 3.2, v.wall], { at: [-(DW / 2 + sideW / 2), 1.6, 0] }),
        part.box([sideW, 3.2, v.wall], { at: [DW / 2 + sideW / 2, 1.6, 0] }),
        part.box([DW, 3.2 - DH, v.wall], { at: [0, (3.2 + DH) / 2, 0] }),
      ],
    });

    // The door's guides: an iron channel each side, standing on the floor and bolted to the partition.
    const GX = DOOR_W / 2 + 0.03, GTOP = DOOR_Y0 + DOOR_H + LIFT + 0.25, out = store ? -1 : 1;
    r.body({
      name: 'guides', at: [0, 0, store ? ZB : ZF], fixed: true, color: IRON,
      parts: [-1, 1].flatMap((s) => [
        part.box([0.05, GTOP, 0.11], { at: [s * (GX + 0.005), GTOP / 2, out * 0.055] }),
        part.box([0.1, GTOP, 0.015], { at: [s * (GX - 0.035), GTOP / 2, out * 0.1175], visualOnly: true }),
      ]),
    });

    // The drop door: oak planks with iron bands, sliding freely in its guides.
    const doorParts: PartDef[] = [
      part.box([DOOR_W, DOOR_H, DOOR_T], { color: OAK }),
      ...[-0.6, 0, 0.6].map((dy) => part.box([DOOR_W + 0.01, 0.07, DOOR_T + 0.01], { at: [0, dy, 0], color: IRON, visualOnly: true })),
      ...[-0.75, -0.25, 0.25, 0.75].map((dx) => part.box([0.006, DOOR_H - 0.02, 0.003], { at: [dx, 0, DOOR_T / 2 + 0.0015], color: OAK_DARK, visualOnly: true })),
      part.box([0.1, 0.05, 0.03], { at: [0, DOOR_H / 2 + 0.025, 0], color: IRON, visualOnly: true }),
    ];
    const doorAt: Vec3 = [0, DOOR_Y0 + DOOR_H / 2, DOOR_Z];
    const door = r.body({ name: 'door', at: doorAt, mass: DOOR_MASS, friction: 0.6, restitution: 0, parts: doorParts });
    r.slide(r.room, door, { at: doorAt, axis: [0, 1, 0], limits: [0, LIFT], friction: 20 });

    // The pulley above the door, on an iron bracket. A door on the store face has its rope go up over a sheave set in
    // the partition's back face and through the partition to the same pulley on the front face, so the ring hangs
    // where it does with the door on the front.
    r.body({
      name: 'pulley', at: [0, PY, PZ], fixed: true, color: IRON,
      parts: [
        part.cylinder(PR, 0.03, { rot: [0, 0, 90], color: IRON_LIGHT }),
        part.box([0.012, 0.03, PZ - ZF + 0.04], { at: [0.03, 0, (ZF - PZ) / 2], visualOnly: true }),
        part.box([0.012, 0.03, PZ - ZF + 0.04], { at: [-0.03, 0, (ZF - PZ) / 2], visualOnly: true }),
        part.box([0.1, 0.12, 0.02], { at: [0, 0, ZF - PZ + 0.01], visualOnly: true }),
        ...(store ? [
          part.cylinder(PR, 0.03, { at: [0, 0, DOOR_Z + PR - PZ], rot: [0, 0, 90], color: IRON_LIGHT, visualOnly: true }),
          part.box([0.1, 0.18, 0.02], { at: [0, 0, ZB - PZ - 0.01], visualOnly: true }),
        ] : []),
      ],
    });

    // The ring on the end of the door's rope.
    const ringTop: Vec3 = [ROPE_FRONT[0], PY - RING_DROP, ROPE_FRONT[2]];
    const ringAt: Vec3 = [ringTop[0], ringTop[1] - RING_R, ringTop[2]];
    const ringParts: PartDef[] = [part.box([0.04, 0.03, 0.03], { at: [0, RING_R - 0.015, 0] })];
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 2 * Math.PI;
      ringParts.push(part.box([0.058, 0.024, 0.024], { at: [trig.sin(a) * RING_R, trig.cos(a) * RING_R, 0], rot: [0, 0, (-a * 180) / Math.PI], color: IRON, visualOnly: true }));
    }
    const ring = r.body({ name: 'ring', at: ringAt, mass: 3, color: IRON, linearDamping: 4, angularDamping: 2, parts: ringParts });
    r.cable({
      name: 'door rope',
      points: [[door, [0, DOOR_Y0 + DOOR_H + 0.03, DOOR_Z]], [r.room, [0, PY, DOOR_Z]], [r.room, ROPE_FRONT], [ring, ringTop]],
    });

    // The truck: a flat truck with a crate lashed on, on a slide along its rails.
    const truckZ = front - TRUCK_L / 2;
    const truckAt: Vec3 = [0, DECK_TOP - DECK_T / 2, truckZ];
    const ty = (y: number) => y - truckAt[1];
    const truckParts: PartDef[] = [
      part.box([TRUCK_W, DECK_T, TRUCK_L], { color: OAK }),
      part.box([0.42, v.load, 0.42], { at: [0, ty(DECK_TOP + v.load / 2), v.loadZ], color: '#c99a5b' }),
      part.box([TRUCK_W, 0.07, 0.05], { at: [0, ty(EYE_Y), TRUCK_L / 2 - 0.025], color: IRON }),
      part.box([TRUCK_W, 0.07, 0.05], { at: [0, ty(EYE_Y), -TRUCK_L / 2 + 0.025], color: IRON, visualOnly: true }),
      // Wheels on the rails' tops, and their axles.
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.075, 0.035, { at: [sx * 0.2, ty(0.08), sz * 0.25], rot: [0, 0, 90], color: IRON, visualOnly: true }))),
      ...[-1, 1].map((sz) => part.box([0.44, 0.03, 0.03], { at: [0, ty(0.08), sz * 0.25], color: IRON_LIGHT, visualOnly: true })),
      // the eye: a staple on the front buffer
      part.box([0.016, 0.05, 0.03], { at: [-0.035, ty(EYE_Y), TRUCK_L / 2 + 0.015], color: IRON_LIGHT, visualOnly: true }),
      part.box([0.016, 0.05, 0.03], { at: [0.035, ty(EYE_Y), TRUCK_L / 2 + 0.015], color: IRON_LIGHT, visualOnly: true }),
      part.box([0.086, 0.016, 0.016], { at: [0, ty(EYE_Y), TRUCK_L / 2 + 0.03], color: IRON_LIGHT, visualOnly: true }),
    ];
    const truck = r.body({ name: 'truck', at: truckAt, mass: 20, friction: 0.6, parts: truckParts });
    r.slide(r.room, truck, { at: truckAt, axis: [0, 0, 1], limits: [0, travel + 0.03], friction: 8 });

    // The rails, set flush in the floor, from the back of the store to the stop block.
    const railEnd = BLOCK_Z - BLOCK / 2 + 0.05, railStart = -3.4;
    r.body({
      name: 'rails', at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        ...[-0.2, 0.2].map((x) => part.box([0.04, 0.004, railEnd - railStart], { at: [x, 0.003, (railEnd + railStart) / 2], visualOnly: true })),
        ...Array.from({ length: Math.floor((railEnd - railStart) / 0.45) }, (_, k) => part.box([0.62, 0.002, 0.1], { at: [0, 0.001, railEnd - 0.2 - k * 0.45], color: OAK_DARK, visualOnly: true })),
      ],
    });

    // The stop block at the end of the rails.
    r.body({
      name: 'stop block', at: [0, BLOCK / 2 + 0.001, BLOCK_Z], mass: 12, carry: true, friction: 0.8, color: OAK_DARK,
      parts: [
        part.box([BLOCK, BLOCK, BLOCK]),
        part.box([BLOCK - 0.04, BLOCK - 0.1, 0.012], { at: [0, 0, -BLOCK / 2 - 0.006], color: IRON, visualOnly: true }),
      ],
    });

    // The winch: a drum on a stand beyond the stop block, the crank on its right.
    const stand = r.body({
      at: [0, 0, WZ], fixed: true, color: IRON,
      parts: [
        part.box([0.5, 0.03, 0.4], { at: [0, 0.015, 0] }),
        ...[-1, 1].map((s) => part.box([0.03, WY + 0.08, 0.16], { at: [s * 0.17, (WY + 0.08) / 2, 0] })),
      ],
    });
    const drum = r.body({
      name: 'winch drum', at: [0, WY, WZ], mass: 20, role: 'worked',
      parts: [
        part.cylinder(R, 0.26, { rot: [0, 0, 90] }),
        ...[-1, 1].map((s) => part.cylinder(R + 0.04, 0.015, { at: [s * 0.13, 0, 0], rot: [0, 0, 90] })),
        part.cylinder(0.018, 0.12, { at: [0.2, 0, 0], rot: [0, 0, 90], color: IRON_LIGHT, visualOnly: true }),
        // Its axle's other end, in the left upright.
        part.cylinder(0.018, 0.06, { at: [-0.16, 0, 0], rot: [0, 0, 90], color: IRON_LIGHT, visualOnly: true }),
      ],
    });
    const S1 = (dist(EXIT, eyeAt(front)) - dist(EXIT, eyeAt(front + travel))) / R;
    const winch = r.hinge(stand, drum, {
      at: [0, WY, WZ], axis: [1, 0, 0], stops: [0, S1], stiffness: 600, damping: 200, maxForce: PULL,
      handle: { name: 'winch', at: [0.27, 0, 0], normal: [1, 0, 0] },
    });

    // The hook, starting in the ring.
    const hookAt: Vec3 = [ringAt[0], ringAt[1] - 0.04, ringAt[2] + HOOK_OUT];
    const hook = r.body({ name: 'hook', at: hookAt, mass: 3, carry: true, color: IRON, friction: 0.5, parts: hookParts() });
    r.seat({ name: 'ring eye', body: ring, at: hookAt, accepts: [hook], attach: 'weld', holding: hook });
    r.seat({ name: 'truck eye', body: truck, at: eyeAt(front), accepts: [hook], attach: 'weld' });

    // The cable: off the top of the drum, out to the hook; long enough, paid out, to reach the truck where it starts.
    r.cable({
      name: 'winch cable', length: dist(EXIT, eyeAt(front)) + 0.01, drum: { joint: winch, radius: R },
      points: [[r.room, EXIT], [hook, hookAt]],
    });

    r.goal(r.outline(truck, { at: [truckAt[0], truckAt[1], truckAt[2] + travel] }));
  },
});
