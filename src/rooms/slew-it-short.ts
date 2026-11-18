//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slewing crane: swing a crate round a small slewing crane, from the stand at one end of it to the stand at the
// other, without the crane falling over a side.
//
// The crane stands loose, its four feet in rimmed pads: 1.2 m from end to end, but only 0.5 m from side to side. Its
// slewing part (turntable, mast, jib and a low counterweight) balances on its own axis. The jib starts over the
// crate's stand and slews 30 degrees a click, eight clicks either way round; a trolley runs out along it to 0.7 and
// 1.2 m from the mast, and the fork under the trolley lifts the crate from below by its base board. Both stands are
// 1.2 m out: the crate's at the near end of the footprint, the far stand beyond the far end, five clicks round from
// the crate's and so 30 degrees off to one side, square to the jib over it. So the trolley has to be right out to
// pick the crate up and to set it down. Two posts stand in the yard, one each side of the crane, square to the
// crate's stand.
//
// A crane tips about the nearest edge of its footprint. Towards the ends that edge is 0.6 m out, but across a narrow
// side it is only 0.25 m from the axis, and the crate counts at the trolley however low the fork holds it. Carried
// 1.2 m out, the crate is safe at an end and 30 degrees round from it (so at either stand), but at 60 degrees it
// outweighs the crane (7.9 against 6.25 kg m about the side edge) and the crane leans over onto the low buffer on that
// side: a rubber pad under the turntable's rim, which grips the turntable, so a leaning crane cannot slew on. Letting
// the fork down changes nothing. Running the trolley in stands the crane up again, and carried 0.7 m out the crate
// passes a narrow side with room to spare (4.5 against 6.25). So the trolley comes in before the jib swings past a
// side, and runs out again at the far stand.
//
// The variants, which the far stand and the posts tell apart:
//     v0  the far stand to the near side, the far side's post close in    round the near side, five clicks
//     v1  the far stand to the far side, the near side's post close in    round the far side, five clicks
//     v2  the far stand to the near side, the near side's post close in   round the far side, seven clicks
// Every way to the far stand passes a narrow side, so every answer brings the crate in before the jib swings past it
// and runs it out again at the far stand. What varies is which side and how far. A post close in stands 0.88 m out,
// where the crate carried 0.7 m out passes (and the empty fork), and stops it about 72 degrees round, and the jib goes
// back a click; carried 1.2 m out the crate would pass 6 cm outside it, but tips the crane at 60 degrees, before it
// gets there. So the side whose post stands close in is closed, and the crate goes round the other: the short way, five
// clicks, when the far stand stands to that side, and the long way, on past the far end, seven clicks, when it stands
// to the closed side. The other post stands 1.6 m out, beyond the jib's tip, and touches nothing. On the model as built
// (kg m about the side edge, positive stands), carried 1.2 m out: 30 degrees round from an end over a narrow side +2.4
// to +2.9, 60 degrees -2.0 to -2.2, 90 degrees -3.7 to -3.8; carried 0.7 m out, 90 degrees round over a narrow side
// +2.2 to +2.3. Each answer is the only way that opens its own variant, and every other way tips by at least 2 kg m,
// meets a post, or sets the crate down where that variant has no stand: carried out, round either side, the crate tips
// the crane at 60 degrees in all three; v0's way meets the post in v1 and v2, and v1's and v2's meet it in v0; v1's,
// played in v2, sets the crate down 30 degrees to the far side of the far end, and v2's, played in v1, passes v1's far
// stand carried in and sets the crate down 30 degrees to the near side, where neither has a stand. No answer ends on a
// stop beside another's: v1's and v2's end two clicks apart, and v0's and v2's far stands stand in one place, but each
// one's way there is the other's closed side. The jib slews a click past the far stand the long way, so no answer ends
// at the end of its travel, where clicks too many would land. A player tells
// the variants apart by looking, at which side of the far end the far stand stands and which post stands close in; or
// by trying, cheaply and undoably: carried in, the crate meets the post on the closed side, and the jib goes back a
// click; carried out over a narrow side, the crane leans onto its buffer, and running the trolley in stands it up
// again.
//
// The crane: 25 kg in all (base 10, slewing part 13, trolley and fork 1 each), the crate 10. The slewing part's
// solid parts are the turntable's rim, the mast, the jib rails and the counterweight, and the counterweight stands
// where they balance the trolley and fork a little beyond the inner stop. Slewing is speed-limited by the jib's own
// damping, so even five stops at once with the crate 0.7 m out never rocks the crane onto a buffer, while a single
// click still settles crisply; carried out onto a narrow side, however many clicks at once, the crane leans at the 60
// degree stop, where the trolley can always come in again. The trolley's motor is gentle, so starting and stopping it
// never does either. One way of playing can leave the crane down until the reset: the crate carried in towards the
// closed side's post and sent out as the jib swings, so that it gets out past the post just before the crane goes
// over, leans beyond the post, where the crate no longer comes in.
//
// A leaning crane turns about its feet's outer edge, so the turntable's rim comes down along a line square to the
// radius from that edge. Each buffer's pad faces square to that line, so the rim lands on it and lifts off it
// without sliding, and the rubber only ever resists slewing (on a flat buffer the rim drags across the rubber as
// the crane leans and walks the feet out of their pads). The rim stands 1.2 cm over the pad, so the crane comes to
// rest about 3 degrees over and grips soon after it starts to lean. The rim is a ring of flat segments and the feet
// are plain blocks in pads 6 cm deep, so every contact the crane rests on is flat on flat and none of them chatters; a
// lean never lifts a foot clear of its pad. Two shallow cleats under the crate's base board straddle each lip, with a
// centimetre of play either side, more than the loose crane yaws in its pads as the trolley runs out, so a lifted
// crate stays square on the lips whichever way the crane swings, and when the fork goes down the lips drop clear of
// them. The crate's play along the lips is more than the trolley sags under its weight, so a crate set down is left
// untouched when the trolley springs back out. The posts are slick, so a crate against one slides off it.
//
// The goal does not ask for the crane level, standing on all four feet: that check would never decide a solve. The
// crane leans only with the crate carried out over a narrow side, 60 degrees or more round from an end, where the jib
// grips its buffer and slews no further, and the far stand is 30 degrees round from the far end, so with the crate set
// down on it the crane carries nothing out there and stands. So the goal is the crate in its outline alone.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const X0 = 0; // the slewing axis
const Z0 = -0.35;
const FEET_X = 0.55; // foot centres: the footprint runs 1.2 m front to back (x) ...
const FEET_Z = 0.2; // ... and 0.5 m side to side (z)
const FOOT = 0.1;
const FOOT_H = 0.09;
const PED_TOP = 0.22; // the slewing bearing
const TT_R = 0.48; // the turntable overhangs the narrow sides
const TT_H = 0.03;
const BUFFER_GAP = 0.012; // turntable rim to buffer: a leaning crane comes to rest about 3 degrees over
const JIB_Y = 1.36;
const TROLLEY_Y = JIB_Y + 0.06;
const REACH = [0.7, 1.2]; // trolley stops, out from the column
const STAND_R = REACH[1]; // the stands, as far out as the trolley runs
const FAR_OFF = 5; // the far stand stands five clicks round from the crate's, 30 degrees off the far end
const TROLLEY_START = 0;
const SLEW = Math.PI / 6;
const SLEW_REACH = 8; // the jib's clicks either way round from the crate's stand, one past the far stand the long way
const STAND_TOP = 0.45;
const RUNNER_H = 0.1;
const BOARD_T = 0.03;
const CRATE = 0.36;
const CRATE_Y = STAND_TOP + RUNNER_H + BOARD_T + CRATE / 2;
const LIP_GAP = 0.03; // lips under the base board with the fork down
const LIFT = 0.09;
const LIP_T = 0.03;
const LIP_Y = STAND_TOP + RUNNER_H - LIP_GAP - LIP_T / 2; // lip centre, fork down
const LIP_Z = 0.17; // the lips, either side of the fork's middle
const LIP_W = 0.08;
const PLAY = 0.022; // a lifted crate's play on the lips, along them
const LIP_TIP = CRATE / 2 + PLAY + 0.02;
const BOARD_W = 0.48;
const RUNNER_Z = 0.08;
const CLEAT = 0.015;
const CLEAT_GAP = 0.01; // each lip's play between its cleats, more than the loose crane yaws in its pads
const CB_Y = CRATE_Y + CRATE / 2 + 0.05 + 0.025; // the fork's crossbar, fork down
// Masses: crane 25 kg in all, crate 10 kg.
const M_BASE = 10, M_SLEW = 13, M_TROLLEY = 1, M_FORK = 1, M_CRATE = 10;
const R_BAL = 0.85; // the slewing part balances on its axis with the trolley here (the fork hangs a little behind it)
const CW: Vec3 = [0.22, 0.34, 0.5]; // counterweight
const JIB_L = 1.55;
const POST_R = 0.04, POST_H = 1.0; // the two posts, one each side of the crane
const POST_IN = 0.88, POST_OUT = 1.6; // a post close in, where it stops the crate carried in, or clear of the jib

/**
 * A variant: the side of the far end the far stand stands to (+1 the near side, -1 the far), and the side whose post
 * stands close in, which the crate cannot pass.
 */
interface Variant { stand: -1 | 1; closed: -1 | 1 }
const VARIANTS: Variant[] = [
  { stand: 1, closed: -1 }, // round the near side, five clicks
  { stand: -1, closed: 1 }, // round the far side, five clicks
  { stand: 1, closed: 1 }, // round the far side and on past the far end, seven clicks
];
/** The jib's clicks from the crate's stand to the far stand, round the open side (a right click, negative, by the near side). */
const swing = (v: Variant) => v.closed * (v.stand === -v.closed ? FAR_OFF : Math.round((2 * Math.PI) / SLEW) - FAR_OFF);

const YELLOW = 3, STEEL = '#5b5650', CONCRETE = '#a29a8e', WOOD = '#c08d58', WOOD_DARK = '#8a6038', RUBBER = '#3d3a37';

const at = (x: number, y: number, z = 0): Vec3 => [X0 + x, y, Z0 + z];
// The slewing part is built with its jib pointing out over the crate's stand (+x). It slews eight clicks either way
// from there, so it reaches the far stand round either side, five clicks one way and seven the other: a right click
// swings it round by the near side (+z), a left click by the far side. On it, r runs out along the jib, t across.
const JIB_ROT: Vec3 = [0, 0, 0];
const onJib = (r: number, y: number, t = 0): Vec3 => [X0 + r, y, Z0 + t];

export default defineRoom<Variant>({
  id: 'slew-it-short',
  number: 136,
  title: 'Slewing crane',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Move the crate onto its outline on the other stand.',
  notes: 'The crane is not bolted down. The jib slews on the turntable, the trolley runs along the jib, and the fork rides up and down under the trolley; its lips lift the crate by its base board.',
  palette: 'workshop',
  size: [7, 3, 7],
  spawn: { at: [2.8, 1.3], look: [X0, 0.65, Z0] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    // Out under the crate and lift it, in, round the open side to the far stand, out over it and down.
    { click: 'trolley', times: 1 },
    { click: 'fork', times: 1 },
    { click: 'trolley', times: -1 },
    { click: 'jib', times: swing(v) },
    { click: 'trolley', times: 1 },
    { click: 'fork', times: -1 },
  ],
  build(r, v) {
    // The base: four feet, sills and the pedestal the turntable slews on. One loose body, frictionless (the
    // floor's own friction still holds its feet) and well damped, so a lean settles.
    const base = r.body({
      name: 'base', at: at(0, 0), mass: M_BASE, role: 'fixed', color: YELLOW, friction: 0, angularDamping: 4,
      parts: [
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([FOOT, FOOT_H, FOOT], { at: [sx * FEET_X, FOOT_H / 2, sz * FEET_Z], color: STEEL }))),
        ...[-1, 1].map((sz) => part.box([2 * FEET_X + FOOT, 0.08, 0.08], { at: [0, FOOT_H + 0.04, sz * FEET_Z] })),
        ...[-1, 1].map((sx) => part.box([0.08, 0.08, 2 * FEET_Z - 0.08], { at: [sx * FEET_X, FOOT_H + 0.04, 0] })),
        part.box([0.3, 0.08, 2 * FEET_Z - 0.08], { at: [0, FOOT_H + 0.04, 0] }),
        part.cylinder(0.15, PED_TOP - FOOT_H - 0.08, { at: [0, (PED_TOP + FOOT_H + 0.08) / 2, 0], color: STEEL }),
      ],
    });

    // Each foot stands loose in a rimmed pad, which keeps it from wandering but lets it lift.
    const rim = 0.06, gap = FOOT / 2 + 0.006, bar = 0.03;
    r.body({
      at: at(0, 0), fixed: true, color: '#8a837a', friction: 0,
      parts: [-1, 1].flatMap((sx) => [-1, 1].flatMap((sz) => {
        const cx = sx * FEET_X, cz = sz * FEET_Z;
        return [
          part.box([2 * (gap + bar), rim, bar], { at: [cx, rim / 2, cz - gap - bar / 2] }),
          part.box([2 * (gap + bar), rim, bar], { at: [cx, rim / 2, cz + gap + bar / 2] }),
          part.box([bar, rim, 2 * gap], { at: [cx - gap - bar / 2, rim / 2, cz] }),
          part.box([bar, rim, 2 * gap], { at: [cx + gap + bar / 2, rim / 2, cz] }),
        ];
      })),
    });

    // The low buffers either side: a rubber pad under the turntable's rim. A leaning crane turns about its feet's
    // outer edge, so the rim comes down along a line square to the radius from that edge. The pad's face is square
    // to that line too, so the rim lands on it without sliding and lifts off it again the same way, and the rubber
    // only grips the turntable against slewing.
    const dz = TT_R - FEET_Z - FOOT / 2, dy = PED_TOP, d = trig.hypot(dz, dy);
    const ny = dy / d, nz = dz / d;
    for (const s of [-1, 1]) {
      const normal = [ny, -s * nz], up = [nz, s * ny]; // the face's normal, and up its slope (y, z)
      const fy = PED_TOP - BUFFER_GAP * normal[0], fz = s * TT_R - BUFFER_GAP * normal[1];
      const T = 0.06, off = -0.02;
      const cy = fy - (T / 2) * normal[0] + off * up[0], cz = fz - (T / 2) * normal[1] + off * up[1];
      r.body({
        at: at(0, 0), fixed: true, friction: 2,
        parts: [
          part.box([0.5, T, 0.1], { at: [0, cy, cz], rot: [(trig.atan2(normal[1], normal[0]) * 180) / Math.PI, 0, 0], color: RUBBER }),
          part.box([0.5, cy - 0.03, 0.05], { at: [0, (cy - 0.03) / 2, cz + s * 0.01] }),
          part.box([0.6, 0.03, 0.18], { at: [0, 0.015, cz + s * 0.02] }),
        ],
      });
    }

    // The slewing part: turntable, mast, jib and counterweight, solid, with the cab, peak and ties drawn only.
    // The counterweight stands where the whole part balances on its axis with the trolley and fork at R_BAL.
    const ttTop = PED_TOP + TT_H;
    const solid: PartDef[] = [
      // The turntable's rim, a ring of flat segments (the round deck is drawn over it).
      ...Array.from({ length: 24 }, (_, k) => {
        const a = (k * 360) / 24, rad = (a * Math.PI) / 180;
        return part.box([0.04, TT_H, 2 * TT_R * trig.tan(Math.PI / 24) + 0.002], { at: [(TT_R - 0.02) * trig.cos(rad), PED_TOP + TT_H / 2, -(TT_R - 0.02) * trig.sin(rad)], rot: [0, a, 0], color: STEEL });
      }),
      part.box([0.1, JIB_Y - 0.03 - ttTop, 0.1], { at: [0, (JIB_Y - 0.03 + ttTop) / 2, 0] }),
      ...[-1, 1].map((sz) => part.box([JIB_L, 0.06, 0.035], { at: [JIB_L / 2 - 0.1, JIB_Y, sz * 0.07] })),
    ];
    const vol = (ps: PartDef[]) => ps.reduce((s, p) => s + volume(p.shape), 0);
    const moment = (ps: PartDef[]) => ps.reduce((s, p) => s + volume(p.shape) * p.at[0], 0);
    const vAll = vol(solid) + CW[0] * CW[1] * CW[2];
    const cwX = (-((M_TROLLEY + M_FORK) * R_BAL * vAll) / M_SLEW - moment(solid)) / (CW[0] * CW[1] * CW[2]);
    const cwY = ttTop + CW[1] / 2;
    const peakY = JIB_Y + 0.55;
    const tie = (x0: number, y0: number, x1: number, y1: number): PartDef => {
      const dx = x1 - x0, dy = y1 - y0;
      return part.box([trig.hypot(dx, dy), 0.014, 0.014], { at: [(x0 + x1) / 2, (y0 + y1) / 2, 0], rot: [0, 0, (trig.atan2(dy, dx) * 180) / Math.PI], color: STEEL, visualOnly: true });
    };
    // The jib's lattice, drawn only: under each of its two bars, diagonals down to a chord between the first bay and the
    // last. It hangs under the bars, so the trolley riding on them and the fork's post between them pass clear of it.
    const lattice: PartDef[] = [];
    const chordY = JIB_Y - 0.13, bays = 6, bay = (JIB_L - 0.25) / bays;
    for (const sz of [-1, 1]) lattice.push(part.box([(bays - 2) * bay + 0.03, 0.03, 0.03], { at: [0.05 + (bays * bay) / 2, chordY, sz * 0.07], visualOnly: true }));
    for (let i = 0; i < bays; i++) {
      const x0 = 0.05 + i * bay, len = trig.hypot(bay, chordY - JIB_Y), ang = (trig.atan2(chordY - JIB_Y, i % 2 ? -bay : bay) * 180) / Math.PI;
      for (const sz of [-1, 1]) lattice.push(part.box([len, 0.012, 0.012], { at: [x0 + bay / 2, (JIB_Y + chordY) / 2, sz * 0.07], rot: [0, 0, ang], color: STEEL, visualOnly: true }));
    }
    // A post at the jib's head carries the tie from the peak over the trolley and the lifted fork's post at its far stop.
    const headTop = JIB_Y + 0.28;
    const slew = r.body({
      name: 'jib', at: at(0, 0), rot: JIB_ROT, mass: M_SLEW, role: 'worked', color: YELLOW, friction: 1, angularDamping: 12,
      parts: [
        ...solid,
        part.cylinder(TT_R - 0.002, TT_H - 0.002, { at: [0, PED_TOP + TT_H / 2, 0], color: STEEL, visualOnly: true }),
        part.box(CW, { at: [cwX, cwY, 0], color: CONCRETE }),
        part.box([-(TT_R - 0.1) - (cwX - CW[0] / 2), 0.03, 0.3], { at: [(-(TT_R - 0.1) + cwX - CW[0] / 2) / 2, ttTop - 0.015, 0], color: STEEL, visualOnly: true }),
        part.box([0.05, peakY - JIB_Y, 0.05], { at: [0, (peakY + JIB_Y) / 2, 0], visualOnly: true }),
        ...lattice,
        // The cab, beside the mast.
        part.box([0.24, 0.26, 0.2], { at: [-0.05, ttTop + 0.13, 0.17], visualOnly: true }),
        part.box([0.005, 0.12, 0.14], { at: [0.072, ttTop + 0.17, 0.17], color: '#7fb3cf', visualOnly: true }),
        part.box([0.16, 0.12, 0.005], { at: [-0.05, ttTop + 0.17, 0.272], color: '#7fb3cf', visualOnly: true }),
        part.box([0.04, 0.06, 0.18], { at: [JIB_L - 0.12, JIB_Y, 0], visualOnly: true }),
        part.box([0.04, headTop - JIB_Y - 0.03, 0.04], { at: [JIB_L - 0.12, (headTop + JIB_Y + 0.03) / 2, 0], visualOnly: true }),
        tie(0, peakY, JIB_L - 0.12, headTop),
        tie(0, peakY, cwX, cwY + CW[1] / 2),
      ],
    });
    r.hinge(base, slew, {
      at: at(0, PED_TOP), axis: [0, 1, 0], stops: Array.from({ length: 2 * SLEW_REACH + 1 }, (_, i) => (i - SLEW_REACH) * SLEW), start: SLEW_REACH,
      stiffness: 1500, damping: 400, maxForce: 20,
      handle: { name: 'jib', at: [0.28, ttTop, 0.33], normal: [0, 1, 0], look: 'crank' },
    });

    // The trolley on the jib, and the fork's post sliding up and down through it.
    const r0 = REACH[TROLLEY_START];
    const trolley = r.body({
      name: 'trolley', at: onJib(r0, TROLLEY_Y), rot: JIB_ROT, mass: M_TROLLEY, role: 'worked',
      parts: [
        part.box([0.24, 0.06, 0.22]),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.cylinder(0.022, 0.02, { at: [sx * 0.08, -0.01, sz * 0.115], rot: [90, 0, 0], color: STEEL, visualOnly: true }))),
      ],
    });
    r.slide(slew, trolley, {
      at: onJib(r0, TROLLEY_Y), axis: [1, 0, 0], stops: REACH.map((x) => x - r0), start: TROLLEY_START,
      stiffness: 2500, damping: 800, maxForce: 25, handle: { name: 'trolley', at: [-0.07, 0.03, 0.07], normal: [0, 1, 0] },
    });

    // The fork: a post down from the trolley, a beam back to a crossbar behind the crate, and two arms down to
    // two lips that run out under the crate's base board. The arms stand just behind the board and a low stop at
    // each lip's tip just beyond it, and two shallow cleats under the board straddle each lip, so a lifted crate
    // is held square on the lips whichever way the crane swings. Let down, the lips drop clear of everything.
    const postTop = TROLLEY_Y + 0.12;
    const ARM_X = -(CRATE / 2 + PLAY + 0.015);
    const fork = r.body({
      name: 'fork', at: onJib(r0, CB_Y), rot: JIB_ROT, mass: M_FORK, role: 'worked', friction: 0.8,
      parts: [
        part.box([0.04, postTop - CB_Y, 0.04], { at: [0, (postTop - CB_Y) / 2, 0] }),
        part.box([-ARM_X, 0.05, 0.05], { at: [ARM_X / 2, 0, 0] }),
        part.box([0.03, 0.05, 2 * LIP_Z + LIP_W], { at: [ARM_X, 0, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.03, CB_Y - LIP_Y, LIP_W], { at: [ARM_X, (LIP_Y - CB_Y) / 2, s * LIP_Z] }),
          part.box([LIP_TIP - ARM_X + 0.015, LIP_T, LIP_W], { at: [(LIP_TIP + ARM_X - 0.015) / 2, LIP_Y - CB_Y, s * LIP_Z] }),
          part.box([LIP_TIP - CRATE / 2 - PLAY, 0.012, LIP_W - 0.01], { at: [(LIP_TIP + CRATE / 2 + PLAY) / 2, LIP_Y - CB_Y + LIP_T / 2 + 0.006, s * LIP_Z] }),
        ]),
      ],
    });
    r.slide(trolley, fork, {
      at: onJib(r0, CB_Y), axis: [0, 1, 0], stops: [0, LIFT], start: 0,
      stiffness: 30000, damping: 6000, maxForce: 220, handle: { name: 'fork', at: [ARM_X, -0.055, LIP_Z + LIP_W / 2], normal: [0, 0, 1], along: [0, 1, 0] },
    });

    // The crate: a box on a base board, two runners it stands on, and the cleats.
    const boardY = -CRATE / 2 - BOARD_T / 2, cleatY = -CRATE / 2 - BOARD_T - CLEAT / 2;
    const crate = r.body({
      name: 'crate', at: at(STAND_R, CRATE_Y), mass: M_CRATE, role: 'cargo', color: WOOD, friction: 0.8,
      parts: [
        part.box([CRATE, CRATE, CRATE]),
        part.box([CRATE, BOARD_T, BOARD_W], { at: [0, boardY, 0], color: WOOD_DARK }),
        ...[-1, 1].flatMap((s) => [
          part.box([CRATE, RUNNER_H, 0.05], { at: [0, -CRATE / 2 - BOARD_T - RUNNER_H / 2, s * RUNNER_Z], color: WOOD_DARK }),
          ...[-1, 1].map((side) => part.box([CRATE, CLEAT, 0.014], { at: [0, cleatY, s * (LIP_Z + side * (LIP_W / 2 + CLEAT_GAP + 0.007))], color: WOOD_DARK })),
        ]),
        ...[-0.09, 0.09].map((y) => part.box([CRATE + 0.01, 0.04, CRATE + 0.01], { at: [0, y, 0], color: WOOD_DARK, visualOnly: true })),
      ],
    });

    // The two stands: the crate's at the near end of the crane, and the far stand five clicks round from it, 30
    // degrees to one side of the far end, square to the jib over it.
    const farAngle = -v.stand * FAR_OFF * SLEW; // the jib's angle over the far stand, round the stand's side
    const farAt = (y: number) => at(STAND_R * trig.cos(farAngle), y, -STAND_R * trig.sin(farAngle));
    const farRot: Vec3 = [0, (farAngle * 180) / Math.PI, 0];
    for (const [standAt, standRot] of [[at(STAND_R, 0), JIB_ROT], [farAt(0), farRot]] as const) {
      r.body({
        at: standAt, rot: standRot, fixed: true,
        parts: [
          part.box([0.12, STAND_TOP - 0.03, 0.12], { at: [0, (STAND_TOP - 0.03) / 2, 0] }),
          part.box([0.3, 0.03, 0.25], { at: [0, STAND_TOP - 0.015, 0] }),
          part.box([0.34, 0.03, 0.34], { at: [0, 0.015, 0] }),
        ],
      });
    }

    // The two posts, one each side of the crane, square to the crate's stand: close in on the closed side, out of
    // the jib's reach on the open one.
    for (const s of [-1, 1]) {
      r.body({
        at: at(0, 0, s * (s === v.closed ? POST_IN : POST_OUT)), fixed: true, color: '#6f6a64', friction: 0,
        parts: [
          part.cylinder(POST_R, POST_H, { at: [0, POST_H / 2, 0] }),
          part.cylinder(POST_R + 0.012, 0.05, { at: [0, POST_H - 0.025, 0], color: YELLOW }),
          part.cylinder(0.16, 0.03, { at: [0, 0.015, 0] }),
        ],
      });
    }

    r.goal(r.outline(crate, { at: farAt(CRATE_Y), rot: farRot, vertical: 0.015 }));
  },
});
