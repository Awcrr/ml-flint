//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Swing-arm mirror: two lamps shine on one mirror plate that a crank swings out on a leaf, a trim mirror on a
// turntable steers one of the beams on, and both targets have to be lit at once.
//
// Two lamps by the left wall shine on one mirror plate, 0.44 m wide and 0.3 m tall, bolted square across the end of a
// leaf whose post stands 0.5 m behind it. The crank on the post clicks the leaf round 4 degrees a stop, from -7 to +7,
// starting at -4. Each stop turns the plate's face 4 degrees and so both reflections 8, and carries the plate 3.5 cm
// along its own face, so the two beams walk across it. At stop +3 lamp A strikes the plate 12 cm from its middle and
// lamp B 14 cm the other side. A's beam goes 0.7 m on to target A, on a post in a short hood open towards the plate.
// B's goes 1.4 m across to the trim mirror, a 0.5 m plate whose face stands on the axis of a turntable clicked round a
// full turn in sixteen stops of 22.5 degrees (each swings B's beam 45 degrees), and from there about 2 m on to target
// B on the right wall.
//
// A spot moves as far as its beam has travelled. A leaf click moves A's spot about 9.5 cm at target A, which is 16 cm
// across and stands midway between the spots of two neighbouring stops: it is lit at both, 4.3 to 4.9 cm off its
// middle, and at no other, where the spot falls 13 to 15 cm off and on the hood's cheeks (or, above +5, A's beam is off
// the plate). B's beam has gone five times as far when it reaches the right wall, so the same click moves its spot
// about half a metre. B's beam lands on the trim mirror at those two leaf stops only, 13 or 14 cm either side of its
// axis. At the upper of the two, one stop of the trim mirror puts it on target B. At the lower, that same trim stop
// leaves it about half a metre short along the wall (it passes 43 to 53 cm from the target's middle), and the stops
// either side throw it 45 degrees away. So the one answer is the leaf at the upper of the two stops that light A and
// the trim mirror at that one stop; turned first, the trim mirror waits for the leaf. The trim mirror faces B's beam
// over six or seven of its stops, the answer among them, and shows it its unsilvered back over most of the rest.
//
// Variants: which two leaf stops light target A, and so where the hood, the trim mirror and target B stand, and how far
// and which way the trim mirror turns from its start. The lamps, the leaf and its post, the goal, the notes and every
// count of stops are the same in all three; the hood stands where A's beam falls at its two stops, the trim mirror
// where B's beam falls at them, and target B where the trim mirror sends B's beam from the upper one.
//   v0: target A lit at +2 and +3: the leaf seven clicks up to +3, the trim mirror two right clicks from a start with
//       its face to the player.
//   v1: target A lit at 0 and +1: the leaf five clicks up to +1, the trim mirror six left clicks from a start with its
//       face to the back wall, so its back to the player and to B's beam. The hood stands 19 cm to the left of v0's
//       and opens 16 degrees further to the right, the trim mirror 40 cm to the left, behind the hood as seen from the
//       start, and target B 75 cm further back along the wall.
//   v2: target A lit at +4 and +5: the leaf nine clicks up to +5, the trim mirror two left clicks from a start with
//       its face to the right wall. The hood stands 18 cm to the right of v0's and opens 16 degrees further round
//       towards the player, the trim mirror 40 cm to the right, beside the leaf's post, and target B 20 cm further
//       forward.
// The three pairs of leaf stops share none, so no variant's answer lights another's target A: each solution played on
// another variant leaves its hood dark, however the trim mirror is turned. A player tells them apart by looking, at
// where the hood and the trim mirror stand, which way the hood opens and which way the trim mirror faces, or cheaply by
// trying: swept up from its start, the leaf lights target A first after four, six or eight clicks. Nor does any
// answer lie on the way to another's. The leaf's answers all lie up from its start, five clicks in v1, seven in v0 and
// nine in v2, so no answer nearer on the leaf may also be nearer on the trim mirror, the same way: v0's two clicks go
// right, the other side of the start from the others, and v2's two left, while v1's, the nearest on the leaf, go six
// left, the furthest (stops 5, 9 and 13 of 0 to 15, from 7).
//
// The trap: sweeping the leaf up from its start lights target A first at the lower of its two stops, where B's beam has
// just reached the trim mirror. Hunted with the trim mirror, B's best pass falls short of its target and the next click
// throws it far past, so it looks as if the trim mirror needs half a click. Moving the leaf, the one thing that lit A,
// looks like undoing progress; but A's target is close, a click hardly moves A's spot, and the leaf is B's fine
// adjustment: one more click keeps A lit and lands B.
//
// Built so: the leaf runs along the plate's normal, so a click slides the plate along its own face and the reflected
// beams turn about points within a few centimetres of it; the spots then move as their beams' lengths say, with no
// sideways shift to muddle it. Lamp B is on the plate only from leaf stop 0 up and lamp A only up to +5, so B's beam
// never sweeps across target A, and A's never reaches the trim mirror but in v1, where at +5, far past its target, it
// runs close enough by the trim mirror to glance off it, and the trim mirror can throw it no nearer target B than 39
// cm. The plate's weight sits off the post on a vertical axis, which loads no motor, and both turning parts are hinged
// to their own stands so they turn clear of them. The beams run 1.0 m up, so the player looks down onto them, and the
// room is 7 m deep so the lamps, the mechanism and target B all show from the start.
//
// (The trim mirror's stops run a full turn, and the steps stay
// 45 degrees of beam, so it is no finer an instrument. In v0 the answer lies right clicks away, so a player who checks
// that A stays lit at the upper stop and then clicks the trim mirror forward, as most first do, runs it eight stops to
// the end of its travel, most of them showing B its back, before coming round to the answer, 27 actions in all; in v1
// and v2, where forward is the way, 13. The trim mirror turns clockwise on a left click, so v0's starts with its face
// towards the player.)

import { defineRoom, part } from '../core/builder.ts';
import { add, dot, normalize, scale, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const W = 7, H = 3, D = 7;
const YB = 1.0; // beam height
const rad = (d: number) => (d * Math.PI) / 180;
/** A heading in degrees, anticlockwise seen from above from +x (so 90 points at the back wall), as a direction. */
const u = (h: number): Vec3 => [trig.cos(rad(h)), 0, -trig.sin(rad(h))];
const headingOf = (v: Vec3) => (trig.atan2(-v[2], v[0]) * 180) / Math.PI;
const reflect = (d: Vec3, n: Vec3) => sub(d, scale(n, 2 * dot(d, n)));

// The leaf: the crank turns it STEP degrees a stop, from L_MIN to L_MAX, starting at L_START. The plate is bolted
// square across its end, its mirror face ARM out from the post's axis. The post and the lamps are placed from the
// plate's pose at stop L_REF, v0's answer, and stand the same in every variant.
const ARM = 0.5;
const STEP = 4;
const L_MIN = -7, L_MAX = 7, L_START = -4, L_REF = 3;
const N_REF = 130; // the plate's normal at stop L_REF, as a heading; each stop up turns it STEP clockwise
const C_REF: Vec3 = [1.1, YB, -0.6]; // the middle of the plate's face at stop L_REF
const POST: Vec3 = sub(C_REF, scale(u(N_REF), ARM)); // the leaf's axis
const PLATE_W = 0.44, PLATE_H = 0.3, T = 0.012;
const normalAt = (L: number) => N_REF - STEP * (L - L_REF);

/** Where a beam from `o` along `d` meets the leaf's plate at stop L, and the way it leaves. */
function onPlate(L: number, o: Vec3, d: Vec3): { from: Vec3; dir: Vec3 } {
  const n = u(normalAt(L));
  const c = add(POST, scale(n, ARM));
  return { from: add(o, scale(d, dot(sub(c, o), n) / dot(d, n))), dir: reflect(d, n) };
}

// The lamps by the left wall, aimed so that at stop L_REF A strikes the plate ALONG_A from the middle and B ALONG_B
// (along the face, towards its front-left end).
const LAMP_X = -W / 2 + 0.3;
const DIR_A = u(-30), DIR_B = u(5);
const ALONG_A = 0.12, ALONG_B = -0.14;
const lampAt = (along: number, d: Vec3): Vec3 => {
  const hit = add(C_REF, scale(u(N_REF + 90), along));
  return sub(hit, scale(d, (hit[0] - LAMP_X) / d[0]));
};
const LAMP_A = lampAt(ALONG_A, DIR_A), LAMP_B = lampAt(ALONG_B, DIR_B);
const legA = (L: number) => onPlate(L, LAMP_A, DIR_A);
const legB = (L: number) => onPlate(L, LAMP_B, DIR_B);
const along = (leg: { from: Vec3; dir: Vec3 }, d: number) => add(leg.from, scale(leg.dir, d));

const TARGET_A_DIST = 0.7, R_A = 0.08;
const TRIM_DIST = 1.4, R_B = 0.11;
// The trim mirror: a full turn of stops; a left click turns it clockwise seen from above, as it does the leaf.
const TRIM_W = 0.5, TRIM_STEP = 22.5, TRIM_STOPS = 16, TRIM_START = 7;
const TRIM_DECK = YB - 0.3;

/**
 * A version of the room: the leaf stop that lands both beams (target A is lit there and at the stop below), the trim
 * mirror's clicks from its start to the stop that sends B's beam on to target B (negative for right clicks), and how
 * far along the right wall target B stands.
 */
interface Variant { leaf: number; trim: number; targetZ: number }

/** Where a variant puts target A, the trim mirror and target B, all from the leaf stop that answers it. */
function layout(v: Variant) {
  // Target A: TARGET_A_DIST from the plate, midway between A's beams at the answering stop and the stop below it.
  const targetAAt = scale(add(along(legA(v.leaf - 1), TARGET_A_DIST), along(legA(v.leaf), TARGET_A_DIST)), 0.5);
  const targetAFacing = scale(normalize(add(legA(v.leaf - 1).dir, legA(v.leaf).dir)), -1);
  // The trim mirror: B's beam goes TRIM_DIST from the plate to it, and at its answering stop it sends B on to target B
  // on the right wall. Its axis stands on its face midway between where B's beam meets it at the answering leaf stop
  // and the one below.
  const trimHit = along(legB(v.leaf), TRIM_DIST);
  const targetBAt: Vec3 = [W / 2 - 0.07, YB, v.targetZ];
  const trimNormal = normalize(sub(normalize(sub(targetBAt, trimHit)), legB(v.leaf).dir));
  const below = legB(v.leaf - 1);
  const trimHitBelow = along(below, dot(sub(trimHit, below.from), trimNormal) / dot(below.dir, trimNormal));
  const trimAxis = scale(add(trimHit, trimHitBelow), 0.5);
  return { targetAAt, targetAFacing, trimHit, targetBAt, trimNormal, trimAxis };
}

const DARK = '#3b3346';

export default defineRoom<Variant>({
  id: 'swing-arm-mirror',
  number: 141,
  title: 'Swing-arm mirror',
  group: 'Light and mirrors',
  abilities: ['quantitative-reasoning'],
  goal: 'Light both targets at once: the one in the hood and the one on the right wall.',
  notes: 'The crank on the post swings the leaf, and with it the mirror plate bolted across its end, on which both lamps shine. The trim mirror turns on its turntable.',
  palette: 'twilight',
  size: [W, H, D],
  spawn: { at: [-0.8, 3.2], look: [-0.5, 0.9, -1.0] },
  variants: [
    { leaf: 3, trim: -2, targetZ: -1.45 },
    { leaf: 1, trim: 6, targetZ: -2.2 },
    { leaf: 5, trim: 2, targetZ: -1.25 },
  ],
  solution: (v) => [
    { click: 'leaf', times: v.leaf - L_START },
    { click: 'trim mirror', times: v.trim },
  ],
  build(r, v) {
    const { targetAAt, targetAFacing, trimHit, targetBAt, trimNormal, trimAxis } = layout(v);
    r.emitter({ name: 'lamp A', at: LAMP_A, dir: DIR_A });
    r.emitter({ name: 'lamp B', at: LAMP_B, dir: DIR_B, color: 2 });

    // The post, and the leaf on it: a hub on the post's top with the crank, an arm out over the plate's top edge, a
    // clamp, and the plate (a mirror face ARM out from the axis, an unsilvered back).
    const HUB_Y = YB + 0.18;
    const post = r.body({
      name: 'post', at: [POST[0], 0, POST[2]], fixed: true,
      parts: [part.box([0.3, 0.04, 0.3], { at: [0, 0.02, 0] }), part.cylinder(0.04, HUB_Y - 0.04, { at: [0, (HUB_Y - 0.04) / 2, 0] })],
    });
    const y = HUB_Y - YB;
    const parts: PartDef[] = [
      part.cylinder(0.06, 0.08, { at: [0, y, 0] }),
      part.box([ARM - T - 0.06, 0.035, 0.045], { at: [(ARM - T + 0.06) / 2 - 0.03, y, 0] }),
      part.box([0.03, 0.05, 0.08], { at: [ARM - T - 0.027, PLATE_H / 2 + 0.01, 0] }),
      part.box([T, PLATE_H, PLATE_W], { at: [ARM - T / 2, 0, 0], mirror: true }),
      part.box([0.012, PLATE_H, PLATE_W], { at: [ARM - T - 0.006, 0, 0], color: DARK }),
    ];
    const leaf = r.body({ name: 'leaf', at: POST, rot: [0, normalAt(L_START), 0], mass: 3, role: 'worked', parts });
    r.hinge(post, leaf, {
      at: POST, axis: [0, 1, 0],
      stops: Array.from({ length: L_MAX - L_MIN + 1 }, (_, i) => rad(-STEP * (i + L_MIN - L_START))), start: L_START - L_MIN,
      stiffness: 80, damping: 14, maxForce: 30,
      handle: { name: 'leaf', at: [0, y + 0.04, 0] },
    });

    // Target A on its post, in a short hood open towards the plate: a back, two cheeks, a roof and a floor on a column
    // round the target's post. The cheeks catch A's beam at the stops either side of the two that light it.
    const targetA = r.receiver({ name: 'target A', at: targetAAt, facing: targetAFacing, radius: R_A });
    const hw = 0.13, hd = 0.12, ht = 0.02;
    r.body({
      name: 'hood', at: targetAAt, rot: [0, headingOf(targetAFacing), 0], fixed: true,
      parts: [
        part.box([0.02, 2 * hw + 2 * ht, 2 * hw + 2 * ht], { at: [-0.07, 0, 0] }),
        ...[-1, 1].map((s) => part.box([hd + 0.08, 2 * hw + 2 * ht, ht], { at: [(hd - 0.08) / 2, 0, s * (hw + ht / 2)] })),
        ...[-1, 1].map((s) => part.box([hd + 0.08, ht, 2 * hw], { at: [(hd - 0.08) / 2, s * (hw + ht / 2), 0] })),
        part.box([0.08, YB - hw - ht, 0.08], { at: [-0.03, -(YB - hw - ht) / 2 - hw - ht, 0] }),
      ],
    });

    // The trim mirror: a plate whose face stands on its turntable's axis, an unsilvered back, a bar on top with the
    // crank, on a pedestal. It starts turned so that the variant's clicks bring its face round to send B to target B.
    const pedestal = r.body({
      name: 'trim pedestal', at: [trimAxis[0], 0, trimAxis[2]], fixed: true,
      parts: [part.box([0.34, 0.04, 0.34], { at: [0, 0.02, 0] }), part.cylinder(0.05, TRIM_DECK - 0.04, { at: [0, (TRIM_DECK + 0.04) / 2, 0] })],
    });
    const yt = YB - TRIM_DECK;
    const trim = r.body({
      name: 'trim mirror', at: [trimAxis[0], TRIM_DECK, trimAxis[2]], rot: [0, headingOf(trimNormal) + TRIM_STEP * v.trim, 0], mass: 2, role: 'worked',
      parts: [
        part.cylinder(0.14, 0.04, { at: [0, 0.02, 0] }),
        part.box([0.03, yt - PLATE_H / 2 - 0.04, 0.06], { at: [-0.02, 0.04 + (yt - PLATE_H / 2 - 0.04) / 2, 0] }),
        part.box([T, PLATE_H, TRIM_W], { at: [-T / 2, yt, 0], mirror: true }),
        part.box([0.012, PLATE_H, TRIM_W], { at: [-T - 0.006, yt, 0], color: DARK }),
        part.box([0.04, 0.03, TRIM_W + 0.02], { at: [-0.014, yt + PLATE_H / 2 + 0.015, 0] }),
      ],
    });
    r.hinge(pedestal, trim, {
      at: [trimAxis[0], TRIM_DECK, trimAxis[2]], axis: [0, 1, 0],
      stops: Array.from({ length: TRIM_STOPS }, (_, i) => rad(TRIM_STEP * (TRIM_START - i))), start: TRIM_START,
      stiffness: 60, damping: 12, maxForce: 20,
      handle: { name: 'trim mirror', at: [-0.014, yt + PLATE_H / 2 + 0.03, 0] },
    });

    // Target B on the right wall, turned partway from the trim mirror towards the room so it can be seen.
    const targetB = r.receiver({ name: 'target B', at: targetBAt, facing: u(headingOf(sub(trimHit, targetBAt)) + 30), radius: R_B });

    r.goal(targetA.lit, targetB.lit);
  },
});
