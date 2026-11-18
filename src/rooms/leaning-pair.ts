//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slabs and plinths: two slabs that cannot stand alone, but stand together.
//
// Two plinths stand a metre apart, each with a short axle along its inner top edge. A slab set on an axle swings freely
// on it; a backstop on the plinth keeps it leaning a little inward, so it always falls inward, and alone it falls right
// across the gap. The slab tops are bevelled so that two slabs leaning in at the outlines' angle meet flat over the
// middle, and there each holds the other up. The slabs lie flat on the floor; put on an axle, a slab goes on stood up
// however it is carried, the hole across the foot along the axle and the bevelled top facing across the gap (its seats
// take it any way round: which way a slab goes is no part of the room). So the first slab has to be held at its lean
// until the second one closes the pair: the trestle, stood in the trough between the plinths, catches it just there.
// Only once the pair leans together is the trestle free for its real job, holding the urn up by the wall, where its
// outline floats. Putting the urn up first leaves nothing to catch a slab.
//
// Where the trestle must stand is what has to be found. It stands only in a socket, five across the trough, one
// by the wall and the one it starts in, and its padded top is narrow, so the edge of the pad nearer a slab
// catches that slab at a lean set by how far out the socket is: the middle socket catches either slab at 33
// degrees, each socket beside it the slab on its own side at 25, and each outermost one the slab on its side at
// 17. The variants differ in the outlines' lean. The slabs are cut to meet at it, long for a steep lean and short
// for a shallow one, at one weight a metre, and the backstops hold a slab 6 degrees short of it:
//     v0  17 degrees, slabs 1.71 m (9 kg), backstops at 11     an outermost socket, the slab on its side first
//     v1  25 degrees, slabs 1.18 m (6.2 kg), backstops at 19   a socket beside the middle, the slab on its side first
//     v2  33 degrees, slabs 0.92 m (4.8 kg), backstops at 27   the middle socket, either slab first
// Every other way is refused outright. A socket further out than the right one would catch the first slab 2
// degrees or more short of its backstop, so the slab, set against the backstop, would be in the pad: it will not
// go on its axle. One nearer the middle catches the first slab 8 degrees or more too shallow, its tip reaching
// past the middle into the place of the second, which then will not go on. The slab on the far side first falls
// far over onto the pad's other edge, at about 40 degrees or more, and the near one then will not go on. So each socket
// opens one variant: the outermost ones only v0, those beside the middle only v1, the middle only v2.
//
// No socket holds both slabs at one lean but the middle one, at the shallowest, and none holds a slab steeper than
// its backstop. A trestle that held both slabs steeper than the outlines would close the pair whatever the lean:
// taken away, it lets them swing in together and meet in the middle. One that held the first slab steeper would
// let a quick hand do as much, taking the trestle away just as the second slab swings past. A player tells the
// variants apart by the outlines' lean, the slabs' length and the backstops' slope, and sees where a slab's
// underside crosses the trough; or by setting the trestle in a socket and a slab on its axle, and seeing whether
// the slab goes on and lies in its outline.
//
// Physics. The trestle is welded into whichever socket it stands in: standing loose, so narrow a trestle is
// tipped over by a slab leaning on it. A second slab swinging in knocks the first back off the pad (the pad
// cannot pull it), and the two then stand as crooked as their friction stops them; at a friction of 2 the right
// socket leaves the pair under a degree crooked, against the outlines' 4. A pair knocked crooked as far as a
// backstop lets it stands 6 degrees out, past the outlines. The urn goes only on its mat or into its place by
// the wall, where it rests on the trestle if the trestle is there and drops to the floor if not, so it is never
// part of the falsework: on the trestle in the middle socket it would hold both slabs at 21 degrees and, taken
// off, let them close v1's pair. The trestle and the urn can always go back where they started. Two slabs set
// on their axles within a quarter of a second of each other swing in together and close the pair with no
// trestle; a hand must take the second slab from the floor and set it in that time. The slabs are damped a little
// so they swing down gently.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { dot, quatFromEuler, rotate, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

const Z = -1.2; // the plane the slabs swing in
const AX = 0.5; // each axle stands over a plinth's inner top edge, half the gap from the middle
const AY = 0.56; // axle height, just over the plinths' tops
const PLINTH_H = 0.5;
const FOOT = 0.33; // the battered faces meet the floor this far from the middle
const T = 0.07, W = 0.6; // slab thickness and width
const SHORT = 6; // the backstops hold a slab this many degrees short of the outlines' lean
const rad = (d: number) => (d * Math.PI) / 180;
const LEANS = [17, 25, 33]; // the outlines' lean in each variant, degrees from upright
const KG_PER_M = 9 / (AX / trig.sin(rad(LEANS[0]))); // a slab 1.71 m long weighs 9 kg
// The trestle's padded top, half its width across the gap, and its height: stood in the middle socket, the pad's
// edge catches a slab at the shallowest lean.
const PAD = 0.1;
const TRESTLE_H = AY + ((AX - PAD) * trig.cos(rad(LEANS[2])) - T / 2) / trig.sin(rad(LEANS[2]));
/** Where the trestle's middle stands for the near edge of its pad to catch the left slab's underside at `lean`. */
const socketFor = (lean: number) => -AX + (T / 2 + (TRESTLE_H - AY) * trig.sin(rad(lean))) / trig.cos(rad(lean)) + PAD;
// The sockets across the trough, from the left; mirrored, each pair catches the slab on its side at one lean.
const SOCKETS = [socketFor(LEANS[0]), socketFor(LEANS[1]), 0, -socketFor(LEANS[1]), -socketFor(LEANS[0])];
const URN_AT: Vec3 = [-3.25, TRESTLE_H + 0.003, -1.7];
const STORE: Vec3 = [1.75, 0.002, -2.1], URN_HOME: Vec3 = [0.75, 0.002, 0.15]; // where the trestle and the urn start
const WOOD = '#a0754e', RED = '#c9584a', STEEL = '#7d8a92';

interface Variant {
  /** The outlines' lean, degrees from upright. */
  lean: number;
  /** The socket, counted from the left from 0, where the trestle catches the left slab at that lean. */
  socket: number;
}
const VARIANTS: Variant[] = [
  { lean: LEANS[0], socket: 0 },
  { lean: LEANS[1], socket: 1 },
  { lean: LEANS[2], socket: 2 },
];

export default defineRoom<Variant>({
  id: 'leaning-pair',
  number: 62,
  title: 'Slabs and plinths',
  group: 'Building and stacking',
  abilities: ['out-of-the-box', 'planning'],
  goal: 'Lean the two slabs together in their outlines, and set the urn in its outline by the wall.',
  notes: 'A slab set on an axle swings freely on it; the backstop keeps it leaning inward. The trestle stands only in a socket: five across the trough between the plinths, one by the wall and the one it starts in. The urn goes only on its mat or in its place by the wall.',
  palette: 'harbour',
  size: [7.6, 3.4, 6.4],
  spawn: { at: [2.3, 2.6], look: [-0.7, 1.0, -1.3] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'trestle' },
    { put: 'trestle', at: [SOCKETS[v.socket], 0, Z] },
    { take: 'slab A' },
    { put: 'slab A', at: [-AX, AY, Z], rot: [0, 0, 0] },
    { take: 'slab B' },
    { put: 'slab B', at: [AX, AY, Z], rot: [0, 180, 0] },
    { take: 'trestle' },
    { put: 'trestle', at: [URN_AT[0], 0, URN_AT[2]] },
    { take: 'urn' },
    { put: 'urn', at: URN_AT },
  ],
  build(r, v) {
    // The bevel, in the slab's own frame (origin on the axle, length along +y, underside at +x): the plane
    // through the middle of the gap when the slab leans at the outlines' lean.
    const endAt = (x: number) => (AX - x * trig.cos(rad(v.lean))) / trig.sin(rad(v.lean));
    const rest = v.lean - SHORT; // the backstops' lean
    // The plinths, each with a battered inner face and a backstop, drawn for the left one and mirrored.
    const axles = [-1, 1].map((side) => {
      const mx = (x: number) => -side * x;
      const prism = (pts: [number, number][], z: number, color?: string) =>
        part.hull(pts.flatMap(([x, y]) => [[mx(x), y, -z], [mx(x), y, z]] as Vec3[]), { color });
      // The backstop's pad: parallel to a slab's back when it leans against it, 3 mm clear of it.
      const back = (y: number) => -AX - T / 2 / trig.cos(rad(rest)) - 0.003 + (y - AY) * trig.tan(rad(rest));
      r.body({
        name: side < 0 ? 'left plinth' : 'right plinth', at: [0, 0, Z], fixed: true,
        parts: [
          prism([[-1.05, 0], [-FOOT, 0], [-AX, PLINTH_H], [-1.05, PLINTH_H]], 0.4),
          part.box([0.08, 0.34, 0.3], { at: [mx(-0.64), PLINTH_H + 0.17, 0], color: STEEL }),
          prism([[-0.6, 0.64], [back(0.64), 0.64], [back(0.84), 0.84], [-0.6, 0.84]], 0.15, STEEL),
        ],
      });
      // The axle, carried in two cheeks.
      return r.body({
        name: side < 0 ? 'left axle' : 'right axle', at: [mx(-AX), AY, Z], fixed: true, color: STEEL,
        parts: [
          part.cylinder(0.022, W + 0.12, { rot: [90, 0, 0] }),
          part.box([0.12, 0.12, 0.04], { at: [0, 0, W / 2 + 0.04] }),
          part.box([0.12, 0.12, 0.04], { at: [0, 0, -W / 2 - 0.04] }),
        ],
      });
    });

    // The two slabs, alike, lying flat on the floor. Origin on the hole across the foot.
    const slab = (name: string, x: number): BodyRef => r.body({
      name, at: [x, T / 2, -0.8], rot: [0, 90, 90], mass: KG_PER_M * endAt(0), carry: true, friction: 2, restitution: 0,
      linearDamping: 0.5, angularDamping: 2,
      parts: [
        part.hull([[-T / 2, 0], [T / 2, 0], [T / 2, endAt(T / 2)], [-T / 2, endAt(-T / 2)]].flatMap(([px, py]) =>
          [[px, py, -W / 2], [px, py, W / 2]] as Vec3[])),
        part.cylinder(0.045, W + 0.004, { rot: [90, 0, 0], visualOnly: true, color: '#55606a' }),
      ],
    });
    const a = slab('slab A', -1.85);
    const b = slab('slab B', -2.65);

    // Each axle takes either slab, standing it against the backstop, however the slab is turned in hand.
    const seats = [-1, 1].map((side) => r.seat({
      name: side < 0 ? 'left axle seat' : 'right axle seat', body: axles[side < 0 ? 0 : 1],
      at: [side * AX, AY, Z], rot: side < 0 ? [0, 0, -rest] : [0, 180, -rest],
      attach: 'hinge', axis: [0, 0, 1], accepts: [a, b], radius: 0.2, orient: 'any',
    }));

    // The trestle: a narrow padded top on legs splayed front and back, their feet on two bars.
    const legH = TRESTLE_H - 0.12;
    const trestleParts: PartDef[] = [
      ...[-1, 1].map((sz) => part.box([0.24, 0.04, 0.1], { at: [0, 0.02, sz * 0.27] })),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) =>
        part.box([0.045, legH, 0.045], { at: [sx * 0.07, 0.04 + legH / 2, sz * 0.235], rot: [-sz * 3, 0, 0] }))),
      ...[-1, 1].map((sx) => part.box([0.04, 0.04, 0.5], { at: [sx * 0.07, 0.4, 0] })),
      part.box([2 * PAD, 0.05, 0.6], { at: [0, TRESTLE_H - 0.075, 0] }),
      part.box([2 * PAD, 0.05, 0.6], { at: [0, TRESTLE_H - 0.025, 0], color: RED }),
    ];
    const trestle = r.body({
      name: 'trestle', at: STORE, mass: 20, carry: true, seatsOnly: true, friction: 1, color: WOOD, parts: trestleParts,
    });
    // The sockets: five across the trough, one by the wall under the urn's place, and the one the trestle starts in,
    // each a pair of plates on the floor where the trestle's feet go. Each holds the trestle fast.
    r.body({
      name: 'sockets', at: [0, 0, 0], fixed: true, color: STEEL,
      parts: [
        ...[...SOCKETS.map((x) => [x, Z]), [URN_AT[0], URN_AT[2]], [STORE[0], STORE[2]]].flatMap(([x, z]) =>
          [-1, 1].map((sz) => part.box([0.05, 0.004, 0.12], { at: [x, 0.002, z + sz * 0.27], visualOnly: true }))),
        part.cylinder(0.12, 0.004, { at: [URN_HOME[0], 0.002, URN_HOME[2]], visualOnly: true }), // the urn's mat
      ],
    });
    SOCKETS.forEach((x, i) =>
      r.seat({ name: `socket ${i + 1}`, at: [x, 0.002, Z], accepts: [trestle], attach: 'weld', radius: 0.04 }));
    r.seat({ name: 'wall socket', at: [URN_AT[0], 0.002, URN_AT[2]], accepts: [trestle], attach: 'weld', radius: 0.25 });
    r.seat({ name: 'store socket', at: STORE, accepts: [trestle], attach: 'weld', radius: 0.25, holding: trestle });

    // The urn, on its mat on the floor. It goes only on its mat or into its place by the wall, where it stays only
    // if the trestle stands under it.
    const urn = r.body({
      name: 'urn', at: URN_HOME, mass: 4, carry: true, seatsOnly: true, friction: 0.8, color: 4,
      parts: [
        part.cylinder(0.08, 0.04, { at: [0, 0.02, 0] }),
        part.cylinder(0.14, 0.22, { at: [0, 0.15, 0] }),
        part.cylinder(0.1, 0.06, { at: [0, 0.29, 0] }),
        part.cylinder(0.06, 0.08, { at: [0, 0.36, 0] }),
        part.cylinder(0.085, 0.03, { at: [0, 0.415, 0] }),
      ],
    });
    r.seat({ name: 'urn place', at: URN_AT, accepts: [urn], radius: 0.2 });
    r.seat({ name: 'urn mat', at: URN_HOME, accepts: [urn], radius: 0.2, holding: urn });

    // The slabs are alike, so a lean outline is met by whichever slab is on that axle at the outline's
    // attitude (within 4 degrees about every axis; its foot is on the axle).
    const leftRot: Vec3 = [0, 0, -v.lean], rightRot: Vec3 = [0, 180, -v.lean];
    r.outline(a, { name: 'left lean', at: [-AX, AY, Z], rot: leftRot });
    r.outline(b, { name: 'right lean', at: [AX, AY, Z], rot: rightRot });
    const leans = (seat: string, rot: Vec3): Check => (s) => {
      const body = s.seated(seat);
      if (!body) return false;
      const q = s.rotation(body), target = quatFromEuler(rot);
      return ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).every((e) =>
        Math.abs(dot(rotate(q, e), rotate(target, e))) >= trig.cos(rad(4)));
    };
    r.goal(
      leans(seats[0].id, leftRot),
      leans(seats[1].id, rightRot),
      r.outline(urn, { at: URN_AT, horizontal: 0.08 }),
    );
  },
});
