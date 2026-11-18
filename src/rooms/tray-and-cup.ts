//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and cup: a brass puck rides on a steel tray that a crank winds out along a glass-sided run, over a cup on a
// lift; a spring under the run pulls the tray home, and a clutch lever beside the crank lets it go.
//
// The player stands in front of a long bench. At one end a housing carries a heavy crank wheel on its front; each click
// turns it a quarter turn and winds the tray 8 cm out along the run (13 stops, 1.04 m), through a dog clutch thrown by
// a small lever beside the wheel. A coil spring under the run, from the housing to the tray's back end, pulls the tray
// home: 300 N/m, already stretched 25 cm with the tray home. The tray (4 kg, 50 by 16 cm) lies between two glass
// cheeks, and the puck (brass, 6 cm across, 0.6 kg) stands on it 25 cm back from its front edge. Puck and tray are both
// slick: friction 0.15 between them. Over the run a pusher hangs from a bar on a slide under a small gantry, its blade
// 1.2 cm above the tray, seven clicks of 3.3 cm. Under the run stands the cup, a jar 13 cm tall with its rim 10 cm
// under the tray, on a lift: an arm from its foot reaches out under the near glass to a bar that raises it 2 cm a
// click, three clicks, to 4 cm under the tray.
//
// Crux: inertia. Wound out, the tray carries the puck, over the cup and past it: the crank's motor is weak against the
// heavy wheel, so the tray never speeds up faster than friction can take the puck along (1.5 m/s^2), whether clicked
// one stop or five at once. But thrown out of gear, the tray is the spring's: it snaps home at 40 to 85 m/s^2, 4 to 8
// m/s, and slides out from under the puck in about a seventh of a second, so the puck drops where it stood, about 3 cm
// back. So: crank until the puck stands over the cup, throw the clutch, and it drops in. Crank k stops (9, 7 or 11),
// one click of the lever: 8 to 12 actions.
//
// The speed comes from a sudden release, the tray's own return spring let go, not from a five-stop click (Shift): a
// solution's click step plays single clicks, settling after each, so no room's solution can hold a Shift click, and the
// tests and the hints play the solution. The Shift click becomes the false insight: it does whip the
// tray out three times as fast (0.44 m/s against 0.13), and the puck rides along all the same.
//
// The box: the tray carries the puck; to get it into the cup, push it off where the cup is. The trap is to wind the
// tray out click by click, Shift-click or not, which only carries the puck past the cup (the puck slips 0.5 mm a click,
// 2.4 mm a Shift click, back and forth alike), and to reach for the pusher.
//
// The pusher is the decoy machine, its near miss a gradient: each click shoves the puck 3.3 cm further along the tray
// towards its front edge and the cup beyond, and the last leaves it 3.5 cm behind the edge with the tray home. It never
// goes off: the blade reaches no further. The false insight beside it is to hold the puck back with the blade while the
// tray is wound home under it, as a scraper: the blade cannot hold it past the tray's home edge, so the puck stops
// there, on the tray. The lift is a second gradient: each click brings the cup 2 cm nearer the tray, to 4 cm under it,
// and the puck stays on the tray. The spring is the key piece, in use as the tray's return: it is what puts the tray
// back home, and its lever looks like a way to free the crank. Thrown with the tray home, the lever does nothing to
// see. Thrown with the tray only 1 to 3 stops out, the snap is too short to clear the puck: it slides 7, 14 or 21 cm
// forwards on the tray and rides home on it, a near miss of the answer itself. Snaps like that, one after another, walk
// the puck forwards along the tray until one drops it just past the tray's home end: it comes to rest between 2 cm
// behind that end and 16 cm past it, short of every cup.
//
// Variants: how far the cup stands along the run, so how many stops put the puck over it: 9 in v0; 7 in v1, which is
// mirrored, the crank on the right and the tray running out to the left; 11 in v2. Crank, clutch, spring, tray, puck,
// pusher and lift are the same in all three, and the puck stands in the same place on the tray; the cup and its lift
// stand 0.42, 0.26 or 0.58 m past the tray's home end. Each is answered as v0 is: crank until the puck stands over the
// cup and throw the lever. A player tells them apart by looking, at where the cup stands against the puck (67, 51 or 83
// cm beyond it) and which side the crank is on, or by cranking and watching the puck pass over the cup. No variant's
// answer opens another: the answers are 2 or more stops apart, and from the stop short of its own the puck comes to
// rest 11 to 21 cm short of the cup's middle, from the stop past it 9 to 23 cm past, at any lift height, the lift
// raised before the crank is wound or after. v1's cup stands 7 stops out, not nearer, because of the short snaps' walk:
// equal snaps repeated, each followed by putting the lever back, drop the puck where a cup 4, 5 or 6 stops out would
// catch it with no aim at all (4 snaps of 1 stop or 2 of 2 for 4, 4 of 1 for 5 at the lower lifts, 2 of 3 for 6). A cup
// 7 stops out is beyond them: 2 snaps of 3 drop the puck over its near rim, 7 cm short of its middle, and it falls
// outside.
//
// The goal counts the puck only inside the cup's walls, above its floor and below its rim, whatever the lift. With the
// lift at its top two stops the jar's floor stands clear of the bench, and a puck that lands past the cup slides back
// under it; a puck that lands on the rim can lie there, half over the mouth. Neither counts. A puck on the rim may fall
// in when the lift is lowered: the answer aimed a few centimetres long, caught by the cup all the same.
//
// Built so: the cup's middle stands LEAD (5 cm) short of where the puck stands at the answer's stop, because the puck
// drifts back that far as it falls: it stands 2.7 to 3.9 cm past the middle before the snap and passes the rim within 1
// cm of it. It goes in from anywhere 4 cm short of there to 5 cm past (the puck shifted along the tray), at every lift
// height, and 6.6 cm past at the lower ones. The puck stands 25 cm back on the tray so that the pusher has room to work
// and still cannot bring it to the edge: placed 5 cm from the edge, any snap would drop it, but the pusher could leave
// it balanced on the edge while the tray is between stops, to be carried out and tip into the cup with no snap at all.
// The crank wheel weighs 6 kg and its motor gives 1.2 N m, so neither a single click nor a Shift click accelerates the
// tray past what friction holds (2.5 times the torque would let a Shift click slip the puck 4 mm a time, and winding
// out click by click and home by Shift clicks would walk it 4 mm forwards a round; as it is, a round walks it under 1
// mm). The tray's drive is stiff (20000 N/m, damped 3000), so the spring bends it back only 1 to 2 cm at the far stops.
// The tray stops dead on its home limit, even at 8 m/s, and its tail tapers so that it never strikes the blade on the
// way (see TAIL). The puck's spin is damped, so most pucks that land on an edge lie down; but one that strikes a rim
// can stand on its edge and roll, and about one miss in a hundred rolls off the bench. Off the tray it is lost either
// way: it cannot be picked up, and only a reset brings it back.
import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SimView } from '../core/types.ts';
import { deg, quatConj, rotate, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

interface Variant {
  /** 1 with the tray running out to the right (+x); -1 mirrored. */
  side: 1 | -1;
  /** How many crank stops carry the puck over the cup. */
  k: number;
}
const VARIANTS: Variant[] = [
  // The crank on the left, the cup 0.42 m past the tray's home end.
  { side: 1, k: 9 },
  // Mirrored, the crank on the right; the cup 0.26 m past the tray's home end.
  { side: -1, k: 7 },
  // The crank on the left again; the cup furthest out, 0.58 m past the tray's home end.
  { side: 1, k: 11 },
];

const TABLE_Y = 0.75;
const CZ = -0.75; // the run's line
const XM = 0.0; // the machine's middle, mirrored about it
const STEP = 0.08; // the tray's travel per crank stop
const STOPS = 14; // crank stops 0..STOPS-1
const TRAY = { len: 0.5, w: 0.16, t: 0.02, top: 1.0 };
/**
 * The tray's tail tapers, its top falling 1 cm over its last 15 cm, and the lug under it for the spring is 1.2 cm deep.
 * Snapping home at up to 8 m/s, the tray covers 13 cm a step, and the engine answers anything that comes within 2 cm of
 * a moving body as if it might be struck: square-ended, the tail would come within that of the blade's edge in some
 * snaps, and a lug 3 cm deep within that of a cup's rim at the lift's top, and the tray would bounce back out at 1 to 6
 * m/s, under the falling puck. The taper keeps the blade's edge 2.2 cm clear of the tail's end, and
 * the tray is one hull so that no square edge of a part within it stands up; the lug clears a rim at the top by 2.6 cm.
 */
const TAIL = { len: 0.15, drop: 0.01 }, LUG = { h: 0.012 };
const PUCK = { r: 0.03, h: 0.03 };
const CUP = { rin: 0.06, wall: 0.01, h: 0.13, base: 0.015 };
const U0 = 0.0; // the tray's front edge at home, along the run
const E = 0.25; // the puck's middle, this far back from the tray's front edge
const LEAD = 0.05; // the puck's middle, at the answer's stop, this far past the cup's: it drifts back as it drops
/** The cup's middle along the run: the puck is LEAD past it after k stops. */
const cupAt = (v: Variant) => U0 - E - LEAD + STEP * v.k;
const GAP = 0.008; // between the tray and each cheek
const CHEEK = { t: 0.012, y0: 0.96, y1: 1.06 };
const PUSHER = { stops: 8, pitch: 0.033, max: U0 - 0.065, y: 1.1, low: 1.012, w: 0.15, bar: 0.5 };
const HOUSE_U = U0 - TRAY.len - 0.3; // the housing's front face along the run
const HOUSE = { len: 0.36, top: 1.07, front: CZ + 0.2 };
const CHEEK_END = U0 + STEP * (STOPS - 1) + 0.12;
const LIFT = { stops: [0, 0.02, 0.04, 0.06], reach: 0.3 };

const WOOD = '#b98a5e', DARK = '#8a6446', STEEL = '#9aa3ab', IRON = '#5d646b', PALE = '#e8cfc2';

/** The tray's drive, as the crank turns it through the clutch: stiff, so the spring barely bends it back. */
const DRIVE = { stiffness: 20000, damping: 3000, maxForce: 800 };
/** The spring: 300 N/m, stretched 0.25 m with the tray home, pulling it back along the run. */
const SPRING = { stiffness: 300, rest: 0.05 };
/** Friction on the tray (as on the puck, and so between them: 0.15) and on its slide, run free. */
const SLICK = 0.15, RUN_FREE = 0.3;

export default defineRoom({
  id: 'tray-and-cup',
  number: 196,
  title: 'Tray and cup',
  group: 'Springs',
  abilities: ['combined-mechanisms'],
  goal: 'Get the puck into the cup.',
  notes: 'The crank winds the tray out along its run a stop at a time, against the spring under it; the lever beside the crank puts it in and out of gear. The puck is brass and the tray smooth. The pusher slides its blade along the run just over the tray, and the lift raises the cup.',
  palette: 'sherbet',
  size: [5, 3, 5],
  spawn: { at: [0, 0.55], look: [0, 0.95, CZ] },
  variants: VARIANTS,
  solution: (v) => [{ click: 'crank', times: v.k }, { click: 'clutch', times: 1 }],
  build(r, v) {
    const s = v.side;
    const UC = cupAt(v);
    /** A point in the room from (u along the run, y, z). */
    const W = (u: number, y: number, z: number): Vec3 => [XM + s * u, y, z];
    const X = (u: number) => XM + s * u;

    r.body({
      name: 'table', at: [0, TABLE_Y, CZ], fixed: true, color: WOOD,
      parts: [
        part.box([2.8, 0.05, 0.7], { at: [0, -0.025, 0] }),
        ...[-1, 1].flatMap((a) => [-1, 1].map((b) => part.box([0.06, TABLE_Y - 0.05, 0.06], { at: [a * 1.32, -TABLE_Y / 2 - 0.025, b * 0.29], color: DARK }))),
      ],
    });

    // The cup: a jar standing on the table under the run.
    const ring: PartDef[] = [];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const pts: Vec3[] = [];
      for (const t of [i, i + 1]) {
        const a = (2 * Math.PI * t) / n;
        for (const rr of [CUP.rin, CUP.rin + CUP.wall]) for (const y of [CUP.base, CUP.h]) pts.push([rr * trig.cos(a), y, rr * trig.sin(a)]);
      }
      ring.push(part.hull(pts));
    }
    // It stands on a lift: an arm from its foot reaches out under the near glass to a bar the player lifts it by.
    const cupBase = W(UC, TABLE_Y + 0.002, CZ);
    const arm = LIFT.reach;
    const cup = r.body({
      name: 'cup', at: cupBase, mass: 2, color: 1, restitution: 0, role: 'worked',
      parts: [
        part.cylinder(CUP.rin + CUP.wall, CUP.base, { at: [0, CUP.base / 2, 0] }), ...ring,
        part.box([0.04, 0.02, arm], { at: [0, 0.01, arm / 2 + CUP.rin], color: IRON }),
      ],
    });
    r.slide(r.room, cup, {
      at: cupBase, axis: [0, 1, 0], stops: LIFT.stops, stiffness: 3000, damping: 800, maxForce: 80,
      handle: { name: 'lift', at: [0, 0.02, arm + CUP.rin - 0.09], normal: [0, 1, 0], along: [0, 0, 1] },
    });

    // The glass cheeks either side of the run, in a frame of posts standing outside them, its end a little clear of the
    // housing's face.
    const u1 = HOUSE_U, u2 = CHEEK_END, um = (u1 + u2) / 2;
    const frameU1 = u1 + 0.006, frameUm = (frameU1 + u2) / 2;
    const cy = (CHEEK.y0 + CHEEK.y1) / 2;
    const frame: PartDef[] = [];
    for (const side of [-1, 1]) {
      const z = CZ + side * (TRAY.w / 2 + GAP + CHEEK.t / 2);
      r.body({
        name: `glass ${side > 0 ? 'near' : 'far'}`, at: [X(um), cy, z], fixed: true, friction: 0.15, role: 'glass',
        parts: [part.box([u2 - u1, CHEEK.y1 - CHEEK.y0, CHEEK.t])],
      });
      const zo = side * (TRAY.w / 2 + GAP + CHEEK.t + 0.015);
      for (const u of [frameU1 + 0.02, u2 - 0.02]) frame.push(part.box([0.04, CHEEK.y1 + 0.01 - TABLE_Y, 0.03], { at: [s * u, (TABLE_Y + CHEEK.y1 + 0.01) / 2, zo] }));
      frame.push(part.box([u2 - frameU1, 0.012, 0.03], { at: [s * frameUm, CHEEK.y1 + 0.004, zo] }));
    }
    r.body({ name: 'frame', at: [XM, 0, CZ], fixed: true, color: DARK, parts: frame });

    // The housing at the back of the run, with the crank wheel and the clutch on its front.
    r.body({
      name: 'housing', at: W(HOUSE_U - HOUSE.len / 2, TABLE_Y, CZ), fixed: true, color: PALE,
      parts: [part.box([HOUSE.len, HOUSE.top - TABLE_Y, HOUSE.front - CZ + 0.2], { at: [0, (HOUSE.top - TABLE_Y) / 2, (HOUSE.front - CZ - 0.2) / 2] })],
    });

    // The tray, one hull with its tail tapered (see TAIL), and a lug under its back end for the spring.
    const trayAt = W(U0 - TRAY.len / 2, TRAY.top - TRAY.t / 2, CZ);
    const slab: Vec3[] = [];
    const profile = [[TRAY.len / 2, TRAY.t / 2], [-TRAY.len / 2 + TAIL.len, TRAY.t / 2], [-TRAY.len / 2, TRAY.t / 2 - TAIL.drop], [-TRAY.len / 2, -TRAY.t / 2], [TRAY.len / 2, -TRAY.t / 2]];
    for (const [u, y] of profile) for (const z of [-TRAY.w / 2, TRAY.w / 2]) slab.push([s * u, y, z]);
    const tray = r.body({
      name: 'tray', at: trayAt, mass: 4, friction: SLICK, role: 'worked', color: STEEL,
      parts: [part.hull(slab), part.box([0.03, LUG.h, 0.04], { at: [s * (-TRAY.len / 2 + 0.015), -TRAY.t / 2 - LUG.h / 2, 0] })],
    });
    const slide = r.slide(r.room, tray, {
      at: trayAt, axis: [s, 0, 0], limits: [0, STEP * (STOPS - 1)], friction: RUN_FREE, ...DRIVE,
    });
    const springY = TRAY.top - TRAY.t - LUG.h / 2;
    r.spring(r.room, tray, { anchorA: W(HOUSE_U, springY, CZ), anchorB: W(U0 - TRAY.len, springY, CZ), rest: SPRING.rest, stiffness: SPRING.stiffness, damping: 1 });

    // The crank: a heavy wheel on the housing's front, turning the tray's pinion through a dog clutch.
    const wheelAt = W(HOUSE_U - 0.14, 1.0, HOUSE.front + 0.025);
    const spokes: PartDef[] = [0, 60, 120].map((a) => part.box([0.24, 0.025, 0.012], { rot: [0, 0, a], at: [0, 0, 0.004], color: IRON }));
    const wheel = r.body({
      name: 'crank', at: wheelAt, mass: 6, role: 'worked',
      parts: [part.cylinder(0.13, 0.04, { rot: [90, 0, 0] }), ...spokes, part.cylinder(0.03, 0.06, { rot: [90, 0, 0], at: [0, 0, 0.01], color: IRON })],
    });
    const crank = r.hinge(r.room, wheel, {
      at: wheelAt, axis: [0, 0, 1], stops: Array.from({ length: STOPS }, (_, i) => (-s * i * Math.PI) / 2),
      stiffness: 300, damping: 80, maxForce: 1.2,
      handle: { name: 'crank', at: [0.095, 0, 0.03], normal: [0, 0, 1] },
    });
    const leverAt = W(HOUSE_U - 0.31, 0.82, HOUSE.front + 0.02);
    const lever = r.body({
      name: 'clutch', at: leverAt, mass: 0.3, role: 'worked',
      parts: [part.box([0.025, 0.18, 0.025], { at: [0, 0.09, 0] }), part.cylinder(0.022, 0.03, { rot: [90, 0, 0], color: IRON })],
    });
    const clutch = r.hinge(r.room, lever, {
      at: leverAt, axis: [0, 0, 1], stops: [0, s * deg(35)], handle: { name: 'clutch', at: [0, 0.1, 0.0125], normal: [0, 0, 1], along: [-1, 0, 0] },
    });
    r.couple(crank, slide, -s * STEP / (Math.PI / 2), 0, { clutch: { joint: clutch, engaged: 0 } });

    // The pusher: a bar over the run on a slide, its blade hanging into the run just clear of the tray, and the gantry
    // it runs under.
    const p0 = PUSHER.max - PUSHER.pitch * (PUSHER.stops - 1); // the blade's face, drawn back
    const pusherAt = W(p0 - PUSHER.bar / 2, PUSHER.y, CZ);
    const bladeH = PUSHER.y + 0.015 - PUSHER.low;
    const pusher = r.body({
      name: 'pusher', at: pusherAt, mass: 2, role: 'worked', friction: SLICK,
      parts: [
        part.box([PUSHER.bar, 0.03, 0.03]),
        part.box([0.02, bladeH, PUSHER.w], { at: [s * (PUSHER.bar / 2 - 0.01), 0.015 - bladeH / 2, 0] }),
      ],
    });
    r.slide(r.room, pusher, {
      at: pusherAt, axis: [s, 0, 0], stops: Array.from({ length: PUSHER.stops }, (_, i) => i * PUSHER.pitch),
      stiffness: 2000, damping: 600, maxForce: 30,
      handle: { name: 'pusher', at: [-s * (PUSHER.bar / 2 - 0.04), 0.015, 0], normal: [0, 1, 0] },
    });
    const gu = p0 - 0.04; // the gantry, where the bar runs through it at every stop
    r.body({
      name: 'gantry', at: W(gu, 0, CZ), fixed: true, color: DARK,
      parts: [
        ...[-1, 1].map((side) => part.box([0.03, 1.16 - TABLE_Y, 0.03], { at: [0, (TABLE_Y + 1.16) / 2, side * 0.15] })),
        part.box([0.03, 0.025, 0.33], { at: [0, 1.1725, 0] }),
        part.box([0.05, 0.045, 0.05], { at: [0, 1.1, 0], visualOnly: true }),
      ],
    });

    // The puck.
    const puck = r.cylinder({
      name: 'puck', at: W(U0 - E, TRAY.top + PUCK.h / 2 + 0.001, CZ), radius: PUCK.r, height: PUCK.h, mass: 0.6,
      friction: SLICK, restitution: 0, color: 2, angularDamping: 3,
    });

    r.goal((sv: SimView) => {
      const local = rotate(quatConj(sv.rotation(cup.id)), sub(sv.position(puck.id), sv.position(cup.id)));
      return trig.hypot(local[0], local[2]) < CUP.rin && local[1] > CUP.base && local[1] < CUP.h;
    });
  },
});
