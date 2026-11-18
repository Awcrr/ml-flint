//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Well crane: an iron arm on a post swings out over a well, turned by a crank through a sprung catch, with an iron
// bucket hanging from a hook near its end.
//
// The arm (3 kg, 1.18 m) hangs down the front of a timber post from a pivot 1.5 m up. The crank turns a red hub on the
// same axle, and the hub carries the arm round through a catch: a coil spring on the hub presses a brass roller into
// one of two broad V-notches in a cam wheel on the arm's root. While the roller sits in its notch the arm turns with
// the crank. Pulled back harder than 30 N·m, the roller rides up the notch's flank and the arm lags behind the crank's
// red pointer lever; once the crank is half the notch spacing (52.5 degrees) ahead, the roller goes over the crest into
// the next notch, which drops the arm back against a rubber pad on the post and keeps it there. Cranked back to within
// 52.5 degrees of the arm, the roller climbs back into its own notch and takes the arm again. The crank has four stops
// of 24.5 degrees, up to 98: the arm a little past level, its end over a short latch post. The latch's sprung brass
// bolt reaches 4 cm in under the arm's end; the rising arm pushes it back up its bevel, and it springs in under the arm
// once the arm has passed, so the arm can then only come down onto it. An S-hook hangs free on a peg 1.0 m out, and the
// bucket (5 kg) hangs from it by its bail. The goal is the arm level in its outline over the well with the bucket on
// its hook: 68 N·m of weight held out level, of which the arm and hook are 19. That is v0; the variants (below) mirror
// it, move the hook and change the crank's stops.
//
// The obvious move is to crank the arm out with the bucket on. It rises, slows and stops at 26 degrees, where the
// weight's pull back, 68 sin 26 = 30 N·m, is all the catch holds; the pointer lever goes on without it, and on the last
// click the arm drops back to its post. Cranking again, faster, slower or in rhythm, fails the same way: the catch
// never pushes harder than 30 N·m, and pushing that hard all the way up from hanging, the loaded arm could reach only
// 55 degrees (1 - cos a = 0.44 a) before gravity wins, while the pad at the bottom of the swing soaks up any back-swing,
// so no rhythm pumps it higher. There is no other handle and no more leverage to be had. With the bucket on, settled
// clicks take the arm to 44 degrees at most, and timed, rhythmic or swing-timed clicking to 53; the bolt needs
// 90.2.
//
// The answer changes the load, not the push. The catch only has to carry what rides on the arm while it swings; once
// the arm is over the bolt, the bolt carries it, bucket and all. So the bucket comes off its hook (held, or set down
// anywhere), the bare arm is cranked up past the bolt (it needs 19 N·m, under two thirds of what the catch holds, and
// keeps within 3 degrees of the crank on single clicks and 13 on a Shift-click), and the bucket goes back on its hook:
// the arm settles from 93 degrees onto the bolt, at 89.8, and stays.
//
// Variants. Three, each with the same post, catch, latch, bucket and goal, changing the moves: which way the arm
// swings out (and so which click steps the crank), how far out its hook is (and so where the bucket goes back on, with
// the well under it), and how many equal stops the crank takes to its last, at 98.
//     v0  out to the right, the hook 1.0 m out, four stops of 24.5 degrees
//     v1  the whole machine mirrored about its middle: out to the left, so a right click steps the crank out and a
//         left click is refused; the hook 1.0 m out; six stops of 16.3, so a Shift-click (five) leaves the bare arm
//         at 77, 13 degrees short of the bolt, and it takes one more
//     v2  out to the right; the hook 0.75 m out, so the bucket hangs 25 cm higher, just under the pad, and the well
//         stands nearer the post; three stops of 32.7
// Each is answered as v0 is: the bucket off, the bare arm cranked to the last stop (4, 6 or 3 clicks; one Shift-click,
// or two in v1), and the bucket back on its hook where it now hangs, 1.0 m out to the right, 1.0 m out to the left or
// 0.75 m out to the right. In v1 a right click with the bucket in hand puts it down, so it waits on the floor while
// the crank is worked (or is carried, and the crank worked with Q). The trick and the trap are the same in all three:
// the catch holds 30 N·m; the bare arm needs 19 (18 in v2) and keeps within 2 to 4 degrees of the crank on single
// clicks and 10 to 13 on a Shift-click; with the bucket on, the arm needs 68 (54 in v2), stalls at 26 degrees (32 in
// v2) as the pointer lever goes on, and drops to its post on the clicks after. v2's shorter lever leaves the loaded
// arm less far short: pushed at 30 N·m all the way from hanging, it could reach 72 degrees at most, against 55 in v0
// and v1. With the bucket on, clicking as above, or timed by a hill-climbing search, takes the arm to at most 55
// degrees in v1, 66 in v2 and 53 in v0; the bolt needs 90.2 in each. Hung back on, the
// bucket settles the arm onto the bolt at 89.8 in each, and stays.
//
// No variant's answer opens another. v1's crank turns the other way from v0's and v2's, so their clicks are refused on
// it and its right clicks only run theirs back down. v0's and v2's turn alike, but their hooks end 25 cm apart, twice
// as far as a seat catches a piece put near it, so each one's bucket, put where its own hook would be, falls past the
// other's to the floor or onto the well's rim; and v2's three clicks leave v0's arm at 69, short of the bolt. A player
// tells them apart by looking: the side the latch post, the well and the outline stand
// on, and where on the arm the bucket hangs; and by cheap trying: a left click on v1's crank does nothing, and the
// stops are counted by clicking the bare arm out, which right clicks undo (left clicks in v1).
//
// Tuning. The crank's motor is stiff but heavily damped, so even a Shift-click turns it at no more than 3.2 rad/s and
// the bare arm keeps up; under load it stands a few degrees short of its stops, which is why the last stop is 98. The
// arm and the bolt are slick, so the bolt's bevel turns the arm's push into a push on the bolt rather than jamming;
// the arm is damped so that, stalled on the catch, it settles rather than rocking; the bucket is damped so it soon
// hangs still; and the bolt is heavy for its 3 N spring, so the arm resting on it does not make it chatter. The S-hook
// hanging free is what lets the bucket go back on hanging straight with the arm out (a seat turns with its body).
//
// With the goal's words hidden, the arm's outline alone would show what is wanted, and a bare arm cranked into it,
// the trick's first half, opens nothing, with no sign why. So a ghost of the bucket hangs on the hook over the well
// beside the arm's: it shows the bucket's place at the end, not that it must come off on the way. The hook seat also
// says the bucket is on its hook; the ghost is as loose as the arm's outline, so it refuses nothing that took.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const D = Math.PI / 180;
const P = {
  // The catch: the most it holds (N·m), and its second notch, as far round as the crank turns and a little more, so
  // an arm that has slipped into it is pressed back against its pad wherever the crank stands.
  HOLD: 30, X: 105 * D, NOTCH_K: 1500, NOTCH_C: 30,
  // The crank: stiff, damped, and comfortably stronger than the catch, so the catch is what gives.
  HUB_K: 10000, HUB_C: 5000, HUB_MAX: 60, M_HUB: 10,
  M_ARM: 3, M_BUCKET: 5, ARM_DAMP: 8, BUCKET_DAMP: 6,
  // The bolt: heavy for its weak spring; it and the arm slick, so the arm's end slides up its bevel.
  M_BOLT: 2, BOLT_HOLD: 3, SLICK: 0.05,
  // The S-hook on the peg: light, so the bare arm stays well inside what the catch holds.
  M_SHOOK: 0.4,
};

const ZA = -1.9; // the plane the arm swings in
const XP = -0.8, PY = 1.5; // the pivot, with the arm swinging out to the right
const MID = -0.15; // the middle of the machine, about which it is mirrored to swing out to the left
const ARM_LEN = 1.18, ARM_W = 0.07, ARM_T = 0.05;
const HOOK_Z = ZA + 0.18; // the plane the hook and the bucket hang in, in front of the arm
const TOP = 98; // the crank's last stop, degrees: the arm a little past level, well clear over the bolt
const WHEEL_R = 0.135; // the cam wheel on the arm's root
const CATCH = 120 * D; // where the catch's roller sits on the wheel, seen from the front, while the arm hangs
const IRON = '#5d5f66', DARK = '#3d3f45', TIMBER = '#a07a52', BRASS = '#c9a24a';

/**
 * Each version: which way the arm swings out (1 to the right; -1 to the left, the whole machine mirrored, its crank
 * stepped out by a right click), how far out along the arm the hook's peg is (m), and how many equal stops the crank
 * takes to TOP.
 */
interface Variant { side: 1 | -1; hook: number; stops: number }
const VARIANTS: readonly Variant[] = [
  { side: 1, hook: 1.0, stops: 4 },
  { side: -1, hook: 1.0, stops: 6 },
  { side: 1, hook: 0.75, stops: 3 },
];
/** The pivot's x, and the x of a point `dx` out from it on the side the arm swings out to. */
const pivotX = (v: Variant) => (v.side > 0 ? XP : 2 * MID - XP);
const out = (v: Variant, dx: number) => pivotX(v) + v.side * dx;

/** A point at radius `r`, angle `a` (radians, counter-clockwise from +x seen from the front), at depth `z`. */
const polar = (r: number, a: number, z: number): Vec3 => [r * trig.cos(a), r * trig.sin(a), z];
/** A box lying along the direction at angle `a`, from radius `r0` to `r1`, `w` wide and `t` deep, at depth `z`. */
const radial = (r0: number, r1: number, a: number, w: number, t: number, z: number, o: { color?: string } = {}): PartDef =>
  part.box([w, r1 - r0, t], { at: polar((r0 + r1) / 2, a, z), rot: [0, 0, (a / D) - 90], visualOnly: true, ...o });

/**
 * The arm's cam wheel, drawn: round, but for two broad V-notches side by side, the one the catch's roller sits in
 * while the arm hangs (up and to the left), and the next one round, which it drops into once the arm has slipped back
 * past the crest between them. Each flank runs from a notch's bottom to a crest half the notch spacing away, as far as
 * the catch pushes the arm round before it lets go. Sectors of hull, one per flank and one for the plain rim; mirrored
 * with `side` -1.
 */
function camWheel(side: 1 | -1): PartDef[] {
  const t = 0.03, depth = 0.032, half = P.X / 2;
  const rim = (a: number) => {
    const d = Math.min(Math.abs(a - CATCH), Math.abs(a - CATCH - P.X));
    return WHEEL_R - depth * Math.max(0, 1 - d / half);
  };
  const edges = [CATCH - half, CATCH, CATCH + half, CATCH + P.X, CATCH + P.X + half, CATCH - half + 2 * Math.PI];
  return edges.slice(0, -1).map((a0, i) => {
    const a1 = edges[i + 1], pts: Vec3[] = [];
    const n = Math.max(1, Math.ceil((a1 - a0) / (10 * D)));
    for (const z of [-t / 2, t / 2]) {
      pts.push([0, 0, z]);
      for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push(polar(rim(a), a, z)); }
    }
    return part.hull(pts.map(([x, y, z]) => [side * x, y, z] as Vec3), { visualOnly: true, color: DARK });
  });
}

export default defineRoom({
  id: 'well-crane',
  number: 175,
  title: 'Well crane',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms'],
  goal: 'Swing the crane arm out into its outline over the well, with the bucket on its hook.',
  notes: 'The crank turns the iron arm through a sprung catch: a roller pressed into a notch in the wheel on the arm\'s root. Pulled back harder than the spring can hold, the arm slips out of the notch and drops back to its post; cranked back, the roller finds the notch again. The bolt on the short post springs back in under the arm once the arm has risen past it.',
  palette: 'orchard',
  size: [5.2, 3, 4.8],
  spawn: { at: [-0.15, 0.0], look: [-0.35, 0.95, ZA] },
  variants: VARIANTS,
  // Carried while the bare arm is cranked out (one Shift-click in play in v0 and v2), then hung back on its hook. In
  // v1 the crank takes right clicks, and a right click with a piece in hand puts it down, so the bucket waits on the
  // floor beside the post (or it is carried, and the crank worked with Q).
  solution: (v) => [
    { take: 'bucket' },
    ...(v.side > 0 ? [] : [{ put: 'bucket', at: [out(v, -0.45), 0, HOOK_Z + 0.35] as Vec3 }]),
    { click: 'crank', times: v.side * v.stops },
    ...(v.side > 0 ? [] : [{ take: 'bucket' }]),
    { put: 'bucket', at: [out(v, v.hook), PY, HOOK_Z] },
  ],
  build(r, v) {
    const s = v.side, X = (dx: number) => out(v, dx);
    const pivot: Vec3 = [pivotX(v), PY, ZA];
    const catchAt = s > 0 ? CATCH : Math.PI - CATCH;

    // The post, with an axle through the arm and the crank, and a rubber pad the hanging arm rests back against.
    const postZ = ZA - 0.17, postH = PY + 0.25;
    const post = r.body({
      name: 'post', at: [pivotX(v), 0, postZ], fixed: true, color: TIMBER,
      parts: [
        part.box([0.2, postH, 0.2], { at: [0, postH / 2, 0] }),
        part.box([0.36, 0.05, 0.36], { at: [0, 0.025, 0] }),
        part.box([0.1, 0.16, 0.1], { at: [s * -0.09, PY - 0.75, 0.15], color: DARK }),
        part.box([0.16, 0.16, 0.02], { at: [0, PY, 0.11], color: IRON, visualOnly: true }),
        part.cylinder(0.022, 0.16, { at: [0, PY, 0.17], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });

    // The crank's hub: a boss, a pointer lever lying along the arm, and the catch, a sprung roller in the arm's wheel.
    const hub = r.body({
      name: 'hub', at: pivot, mass: P.M_HUB, role: 'worked',
      parts: [
        part.cylinder(0.05, 0.04, { at: [0, 0, 0.05], rot: [90, 0, 0] }),
        part.box([0.045, 0.33, 0.022], { at: [0, -0.165, 0.05] }),
        // The catch: a bracket (behind the arm's wheel) out to a spring box, whose coil presses a brass roller onto
        // the arm's wheel.
        radial(0.03, 0.27, catchAt, 0.03, 0.02, -0.035),
        radial(0.21, 0.27, catchAt, 0.06, 0.07, 0.0),
        ...[0, 1, 2, 3, 4].map((i) => radial(0.135 + i * 0.015, 0.14 + i * 0.015, catchAt, 0.03, 0.03, 0, { color: '#d9d4c7' })),
        radial(0.12, 0.212, catchAt, 0.008, 0.008, 0, { color: '#d9d4c7' }),
        part.cylinder(0.02, 0.03, { at: polar(WHEEL_R - 0.032 + 0.02, catchAt, 0.03), rot: [90, 0, 0], color: BRASS, visualOnly: true }),
      ],
    });
    // Mirrored, the arm swings out clockwise, to negative angles, and a right click steps it there.
    const stops = Array.from({ length: v.stops + 1 }, (_, k) => s * (TOP / v.stops) * k * D);
    r.hinge(post, hub, {
      name: 'crank', at: pivot, axis: [0, 0, 1], stops, stiffness: P.HUB_K, damping: P.HUB_C, maxForce: P.HUB_MAX,
      handle: { name: 'crank', at: [0, 0, 0.07], normal: [0, 0, 1], sign: s },
    });

    // The arm: an iron bar hanging from the pivot, its cam wheel at the root and the hook's peg near the end.
    const arm = r.body({
      name: 'arm', at: pivot, mass: P.M_ARM, role: 'cargo', color: IRON, friction: P.SLICK, angularDamping: P.ARM_DAMP,
      parts: [
        part.box([ARM_W, ARM_LEN + 0.06, ARM_T], { at: [0, -(ARM_LEN - 0.06) / 2, 0] }),
        part.cylinder(0.06, ARM_T, { rot: [90, 0, 0] }),
        part.cylinder(0.015, 0.17, { at: [0, -v.hook, ARM_T / 2 + 0.085], rot: [90, 0, 0] }),
        part.cylinder(0.024, 0.012, { at: [0, -v.hook, ARM_T / 2 + 0.17], rot: [90, 0, 0], visualOnly: true }),
        ...camWheel(s),
      ],
    });
    // The catch: the arm turns with the crank while the roller sits in its notch, up to P.HOLD of pull.
    r.hinge(hub, arm, { name: 'catch', at: pivot, axis: [0, 0, 1], notches: { at: [0, -s * P.X], hold: P.HOLD }, stiffness: P.NOTCH_K, damping: P.NOTCH_C });

    // The hook: an iron S-hook hanging free on the peg near the arm's end, and the bucket hanging from it by its bail.
    // The hook always hangs plumb, so the bucket goes on it hanging straight, wherever the arm stands.
    const pegAt: Vec3 = [pivotX(v), PY - v.hook, HOOK_Z];
    const SH = 0.07; // the S-hook's drop from the peg to where the bail hangs
    const shook = r.body({
      name: 'hook', at: pegAt, mass: P.M_SHOOK, role: 'cargo', color: IRON, angularDamping: 2,
      parts: [
        part.box([0.016, SH, 0.016], { at: [0, -SH / 2, 0] }),
        part.cylinder(0.022, 0.016, { at: [0, 0, 0], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.hinge(arm, shook, { name: 'hook pin', at: pegAt, axis: [0, 0, 1], friction: 0.3 });
    const hookAt: Vec3 = [pivotX(v), PY - v.hook - SH, HOOK_Z];
    const bail: PartDef[] = [-1, 1].map((e) => part.box([0.012, 0.13, 0.012], { at: [e * 0.065, -0.055, 0], rot: [0, 0, e * 27], color: IRON, visualOnly: true }));
    const bucket = r.body({
      name: 'bucket', at: hookAt, mass: P.M_BUCKET, carry: true, color: '#6f7e8c', angularDamping: P.BUCKET_DAMP,
      parts: [
        part.cylinder(0.13, 0.25, { at: [0, -0.225, 0] }),
        part.cylinder(0.134, 0.025, { at: [0, -0.125, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.134, 0.025, { at: [0, -0.32, 0], color: IRON, visualOnly: true }),
        ...bail,
        part.box([0.03, 0.012, 0.012], { at: [0, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const hook = r.seat({ name: 'hook seat', body: shook, at: hookAt, attach: 'weld', holding: bucket });

    // The latch post beyond the arm's end, and its bolt in a housing on top.
    const lx = X(1.31), lpH = PY - 0.09;
    const latch = r.body({
      name: 'latch post', at: [lx, 0, ZA], fixed: true, color: TIMBER,
      parts: [
        part.box([0.08, lpH, 0.1], { at: [0, lpH / 2, 0] }),
        // Its foot, small enough to stand clear of the well's ring.
        part.box([0.14, 0.04, 0.14], { at: [0, 0.02, 0] }),
        part.box([0.2, 0.012, 0.09], { at: [s * 0.04, PY - 0.081, 0], color: IRON, visualOnly: true }),
        part.box([0.2, 0.012, 0.09], { at: [s * 0.04, PY - 0.03, 0], color: IRON, visualOnly: true }),
        part.box([0.2, 0.06, 0.008], { at: [s * 0.04, PY - 0.0555, 0.041], color: IRON, visualOnly: true }),
        part.box([0.2, 0.06, 0.008], { at: [s * 0.04, PY - 0.0555, -0.041], color: IRON, visualOnly: true }),
      ],
    });
    // The bolt's nose reaches 4 cm in under the arm's end; its underside is bevelled, so the rising arm pushes it back.
    const bx0 = X(1.14), by0 = PY - 0.075, by1 = PY - 0.038, blen = 0.22;
    const bc: Vec3 = [bx0 + s * blen / 2, (by0 + by1) / 2, ZA];
    const hy = (by1 - by0) / 2;
    const bolt = r.body({
      name: 'bolt', at: bc, mass: P.M_BOLT, role: 'cargo', color: BRASS, friction: P.SLICK,
      parts: [part.hull([-1, 1].flatMap((e) => [
        [-blen / 2, hy, e * 0.03], [blen / 2, hy, e * 0.03], [blen / 2, -hy, e * 0.03], [-blen / 2 + 0.04, -hy, e * 0.03],
      ] as Vec3[]).map(([x, y, z]) => [s * x, y, z] as Vec3))],
    });
    r.slide(latch, bolt, { name: 'bolt slide', at: bc, axis: [s, 0, 0], limits: [0, 0.07], notches: { at: [0], hold: P.BOLT_HOLD }, stiffness: 400, damping: 5 });

    // The well: a low ring of stones round dark water, under where the bucket hangs with the arm out.
    const wc: [number, number] = [X(v.hook), HOOK_Z + 0.02];
    const N = 14, rr = 0.24;
    const stones: PartDef[] = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * 2 * Math.PI;
      return part.box([0.06, 0.2, (2 * Math.PI * rr) / N + 0.012], { at: [rr * trig.cos(a), 0.1, -rr * trig.sin(a)], rot: [0, (a * 180) / Math.PI, 0], color: i % 2 ? '#b9b2a4' : '#a8a092' });
    });
    r.body({
      name: 'well', at: [wc[0], 0, wc[1]], fixed: true,
      parts: [...stones, part.cylinder(0.215, 0.01, { at: [0, 0.06, 0], color: '#2f4a5a', visualOnly: true })],
    });

    // The arm level over the well, and the bucket on its hook there, with a ghost of it hanging so. The ghost takes the
    // bucket wherever the hook holds it with the arm in its outline, 4 degrees off level dropping it 7 cm.
    r.goal(
      r.outline(arm, { at: pivot, rot: [0, 0, s * 90], angle: 4 }),
      r.outline(bucket, { at: [X(v.hook), PY - SH, HOOK_Z], vertical: 0.08, angle: 15 }),
      hook.holds(bucket),
    );
  },
});
