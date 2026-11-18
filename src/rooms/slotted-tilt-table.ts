//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Slotted tilt table: three boxes that look alike stand at the left end of a long steel table, with one iron brace.
//
// A steel table 2.6 m long and 1.6 m deep stands waist high and tips left and right on an axle along its middle,
// three stops each way, 7, 13 and 19 degrees, from a lift bar at each end of its front edge. End walls close both
// ends, their inner faces 1.15 m from the middle. Three lanes run left to right, 0.48 m apart, each between two low
// rails, and a 3 kg box stands against the left wall in each: blue at the back, red in the middle, green at the
// front. They look alike but grip the steel differently: one slips past 4 degrees, one past 10 and one past 16, so
// the first stop moves only the slippiest, the second it and the next, the third all three, and a box that slips
// runs to the end wall. Which box grips how is what the variants change (below). Two slots cross the table, 0.55 m
// either side of the middle, each marked by a pair of low cheeks at each end, outside the outer lanes, so a box runs
// past an empty slot. A 24 kg iron bar, the brace, lies on the bench in front; it drops into either slot, across all
// three lanes and astride their rails, and is then the only stop short of the walls: a box running into it stops with
// its middle 0.25 m from the table's middle (inside the slot) or 0.85 m (outside it). It lies along the bench, and
// drops into a slot only turned a quarter, to lie across the lanes. The outlines want blue 0.25 m right of the
// middle, against the right slot from the left, red 0.85 m right of it, against the same slot from the right, and
// green at the right wall, judged with the table level and the brace in the right slot.
//
// A steeper tilt moves every box a gentler one moves, so no run of tilts leaves a box short of a wall; only the brace
// can, and it stops only what slides into it. Blue can stop at its outline only on its way right, with the brace
// ahead of it; red only on its way back left, against the brace dropped in behind it once red has gone past; and
// green must be past the slot too when the brace drops in, and run right on the last tilt that moves it. A box against
// the brace is held only from one side, and a tilt the other way that moves it pulls it off: so of blue and red, the
// one that grips harder is caught first, and the other last, on the gentlest tilt that moves it.
//
// Variants: which box grips how, and so how the boxes are parted before the brace drops in, which of blue and red is
// caught first, and whether green, following red back, has to be sent on to its wall.
//   v0  red 4, blue 10, green 16. Lift the left end to 19 degrees (all three run right), level, lift the right end two
//       stops (blue and red run back), level, lift the left end one stop (red runs right again), level; drop the brace
//       in the right slot; lift the left end two stops (blue runs into the brace), level, lift the right end one stop
//       (red runs back into it), and level.
//   v1  blue 4, red 16, green 10. Lift the left end to 19 degrees, level, lift the right end one stop (blue runs
//       back), level; drop the brace in the right slot; lift the right end to 19 (red runs back into the brace, green
//       with it, blue to the left wall), level, lift the left end two stops (blue runs into the brace, green back to
//       the right wall), and level.
//   v2  green 4, red 10, blue 16. Lift the left end two stops (red and green run right), level; drop the brace in the
//       right slot; lift the left end to 19 (blue runs into the brace), level, lift the right end two stops (red runs
//       back into the brace, green with it), level, lift the left end one stop (green runs back to its wall), and
//       level.
// No variant's answer opens another: played on another, each leaves two boxes or all three on the wrong side of the
// brace or at the wrong wall, and the brace in its slot, so another's answer cannot simply follow it. Played in real time,
// with any fixed wait of 0 to 3 s, or random waits, after each click instead of settling, each answer opens only its
// own variant: quick clicks tip the table less, but no answer, tipped a stop less anywhere, is another's. A player
// tells the variants apart by trying, cheaply and undoably: lifting the left end one stop moves only the slippiest box,
// red in v0, blue in v1, green in v2, a second stop shows which grips next, and lifting the right end as far brings
// them back.
//
// The trap: catching the slippier of blue and red first. In v0 red, the easy box, brought home on 7 degrees, is carried
// off again by the 13 that blue needs; in v1 blue, caught on its way out, is pulled back to the left wall by the 19
// that red needs to come home, and in v2 red, home on 13, by the 19 that blue needs. Dropping the brace in before red
// has run past the slot stops red against it from the left, in blue's place in its own lane. And in v1 and v2 green,
// slippier than red, follows red home as far as the brace and must be sent on to its wall by a tilt that leaves red.
//
// Physics. Friction combines as the average of the two surfaces, and the deck's is nil, so each box carries twice
// the tangent of its slip angle: every stop is three degrees clear of every slip angle, and a box short of its own
// does not creep. The table is heavy, its own weight balanced on the axle by a keel, and driven by a slow, stiff
// motor, so it eases onto each stop without overshooting, five stops at a time too, and never jolts a box loose. A
// box meets an end wall at up to 3 m/s, and each blow knocks it a few millimetres sideways and turns it a little;
// on an open deck the boxes wandered into the cheeks within a few runs and jammed, turned. The rails, 5 mm clear of
// a box either side, keep it square to its lane. The slots are weld seats on the table, and the brace goes down
// only into a seat (a slot or the bench): welded, it is an exact stop that a box cannot shove, and it cannot be
// nudged along its slot out from between its cheeks.
//
// Friction here is the same moving as still, so a sliding box does not run on to a stop when the table is levelled
// under it: it stops partway, wherever its grip brings it to rest, and with short timed tilts a box can be crept to
// within a fraction of a millimetre of any point. So every outline short of a wall is against the brace where it ends
// up: blue and red count only with the brace in the right slot and within 2 mm, along the lane, of where it stops them
// (an unseen check beside the ghost; the brace leaves a box within a millimetre of it). A box crept near the brace is
// as good as one run into it, and creeping, like any tilt, moves every slippier box with it. With a brace for one lane,
// the brace would catch one box and move on to the other, and the first would stay put by its grip alone, where short
// tilts could creep it as exactly without the brace.
//
// So the room can be played with its goal hidden, the brace has a ghost too, across the lanes in the right slot,
// where the goal wants it. Without it only the words would say that blue and red count only held by the brace, and
// boxes crept into their ghosts by short tilts, with the brace still on the bench, would never open the door. The ghost
// is the same in every variant, and the boxes' ghosts already stand either side of that slot, so it gives away nothing
// but that the brace belongs there, not when it goes in, which is the puzzle. It asks nothing new: the brace welded in
// that slot, with the table level within a degree, always sits in it.

import { defineRoom, level, part, volume } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const TZ = -0.85; // the table's centre line
const Y = 0.85; // the deck's top
const AXLE = Y - 0.03; // the axle runs along the middle of the deck, inside its thickness
const DECK_T = 0.06;
const HALF = 1.15; // each end wall's inner face, from the middle
const END = 0.15; // the end walls' thickness: the table is 2.6 m long
const END_H = 0.2;
const DEPTH = 1.6;
const PITCH = 0.48; // between the lanes' centre lines
const BOX: Vec3 = [0.3, 0.14, 0.3];
const BRACE: Vec3 = [0.3, 0.16, 2 * PITCH + 0.5]; // along the lanes, up, across all three
const SLOT = 0.55; // each slot's centre, from the middle
const PLAY = 0.01; // between the brace and each cheek
const CLEAR = 0.005; // between a box and the rails beside it
const RAIL: [number, number] = [0.02, 0.04]; // thick, tall
const RAIL_Z = BOX[2] / 2 + CLEAR + RAIL[0] / 2; // each rail's line, from its lane's centre line
const GAP = BRACE[0] + 2 * PLAY; // between a slot's cheeks
const CHEEK_X = 0.05;
const CHEEK_H = 0.08;
// The strips at the brace's two ends, outside the outer rails, where no box runs: behind blue's lane and in front of
// green's, as [from, to] across the table from its centre line.
const OUTER = PITCH + RAIL_Z + RAIL[0] / 2;
const STRIPS: [number, number][] = [[-DEPTH / 2 + 0.01, -OUTER], [OUTER, DEPTH / 2 - 0.01]];
/** A version of the room: where each box slips, in degrees, three short of the stop that first moves it. */
interface Variant { red: number; blue: number; green: number }
const TILTS = [7, 13, 19]; // each end's stops, in degrees
const STOPS = [-19, -13, -7, 0, 7, 13, 19].map(deg); // positive lifts the right end
const WALL_X = HALF - BOX[0] / 2; // a box's middle against an end wall
const STOP_X = SLOT - BRACE[0] / 2 - BOX[0] / 2; // a box's middle against the brace, inside its slot
const OUT_X = SLOT + BRACE[0] / 2 + BOX[0] / 2; // a box's middle against the brace, outside its slot
const BENCH: Vec3 = [1.2, 0.5, 0.55]; // the bench top's middle
const EXACT = 0.002; // how far along its lane a caught box may sit from where the brace stops it

const STEEL = '#d3d7de';
const RIM = '#8d93a3';
const IRON = '#4b5059';
const CHEEKS = '#5f6570';

export default defineRoom<Variant>({
  id: 'slotted-tilt-table',
  number: 146,
  title: 'Slotted tilt table',
  group: 'Screws and wedges',
  abilities: ['planning', 'experimentation'],
  goal: 'Leave each box in its outline, blue and red held there by the brace, with the table level.',
  notes: 'Each lift bar raises or lowers its end of the table a stop a click: 7, 13 and 19 degrees. The boxes cannot be lifted; each slides in its own lane on the slick steel, and though they look alike, each starts to slide at its own tilt. The iron brace drops into either slot, between its cheeks, across all three lanes, and stays there at every tilt. A box is in its outline only where something stops it, not where it happens to come to rest partway along its lane.',
  palette: 'meadow',
  size: [7, 3, 6],
  spawn: { at: [-0.3, 2.1], look: [0, 0.7, TZ] },
  variants: [
    { red: 4, blue: 10, green: 16 },
    { red: 16, blue: 4, green: 10 },
    { red: 10, blue: 16, green: 4 },
  ],
  solution: (v) => {
    // Before the brace drops into the right slot, red and green must be past it and blue short of it: every box runs
    // right on the gentlest tilt that moves both red and green, and if that moved blue too, blue comes back on its own
    // gentlest tilt, and any box slippier than blue, which came back with it, runs right again on its own. Then of blue
    // and red the one that grips harder is caught first, and the other last, each on the gentlest tilt that moves it:
    // blue on its way right, red on its way left. Red's tilt home brings a slippier green back with it, as far as the
    // brace, and the last tilt right that moves green sends it back to its wall.
    const clicks = (slip: number) => TILTS.findIndex((tilt) => tilt > slip) + 1;
    const right = (n: number): SolutionStep[] => [{ click: 'left lift bar', times: n }, { click: 'right lift bar', times: n }];
    const left = (n: number): SolutionStep[] => [{ click: 'right lift bar', times: n }, { click: 'left lift bar', times: n }];
    const first = Math.max(v.red, v.green);
    const back = [v.red, v.green].filter((slip) => slip < v.blue);
    const apart = [
      ...right(clicks(first)),
      ...(v.blue < first ? [...left(clicks(v.blue)), ...(back.length ? right(clicks(Math.max(...back))) : [])] : []),
    ];
    // The brace, turned from along the bench to across the lanes.
    const toSlot: SolutionStep[] = [{ take: 'brace' }, { put: 'brace', at: [SLOT, Y, TZ], rot: [0, 0, 0] }];
    const greenBack = v.green < v.red;
    const catches = v.blue > v.red
      ? [...right(clicks(v.blue)), ...left(clicks(v.red)), ...(greenBack ? right(clicks(v.green)) : [])]
      : [...left(clicks(v.red)), ...right(clicks(greenBack ? Math.max(v.blue, v.green) : v.blue))];
    return [...apart, ...toSlot, ...catches];
  },
  build(r, v) {
    // The stand: a plinth, a post at the front and back of the table, and an axle stub on each.
    const postZ = DEPTH / 2 + 0.06;
    const postH = AXLE - 0.06;
    const stand = r.body({
      name: 'stand', at: [0, 0, TZ], fixed: true,
      parts: [
        part.box([0.4, 0.05, 2 * postZ + 0.18], { at: [0, 0.025, 0] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.1, postH, 0.08], { at: [0, postH / 2, s * postZ] }),
          part.cylinder(0.05, 0.08, { at: [0, AXLE, s * postZ], rot: [90, 0, 0] }),
          part.cylinder(0.02, 0.07, { at: [0, AXLE, s * (postZ - 0.045)], rot: [90, 0, 0], visualOnly: true }),
        ]),
      ],
    });

    // The table, in its own frame with the axle at the origin: a slick steel deck, an end wall at each end, a low rail
    // either side of each lane, from wall to wall, that keeps a box running straight, and the cheeks of the two slots,
    // a pair at each end of each, in the strips at the brace's ends.
    const top = Y - AXLE;
    const parts: PartDef[] = [
      part.box([2 * (HALF + END), DECK_T, DEPTH], { at: [0, top - DECK_T / 2, 0], color: STEEL }),
      ...[-1, 1].map((s) => part.box([END, END_H, DEPTH], { at: [s * (HALF + END / 2), top + END_H / 2, 0] })),
      ...[-PITCH, 0, PITCH].flatMap((lane) => [-1, 1].map((side) =>
        part.box([2 * HALF, RAIL[1], RAIL[0]], { at: [0, top + RAIL[1] / 2, lane + side * RAIL_Z] }))),
      ...[-1, 1].flatMap((slot) => [-1, 1].flatMap((side) => STRIPS.map(([a, b]) =>
        part.box([CHEEK_X, CHEEK_H, b - a], { at: [slot * SLOT + side * (GAP / 2 + CHEEK_X / 2), top + CHEEK_H / 2, (a + b) / 2], color: CHEEKS })))),
    ];
    // A keel under the deck, deep enough to balance the walls and cheeks above, so the table's own weight sits on
    // the axle and only what rides on it loads the motor.
    const above = parts.reduce((m, p) => m + volume(p.shape) * p.at[1], 0);
    const [kx, kz] = [1.2, 0.3], under = DECK_T - top;
    const kh = -under + Math.sqrt(under * under + (2 * above) / (kx * kz)); // kx·kz·kh·(under + kh/2) = above
    parts.push(part.box([kx, kh, kz], { at: [0, -under - kh / 2, 0], color: RIM }));
    const table = r.body({ name: 'table', at: [0, AXLE, TZ], mass: 400, role: 'worked', color: RIM, friction: 0, restitution: 0, parts });
    // A heavy table on a slow, stiff motor: it eases onto each stop, five at a time too, without the jolt that would
    // shake a box loose early, and nothing riding on it leans it off a stop.
    const tilt = r.hinge(stand, table, {
      at: [0, AXLE, TZ], axis: [0, 0, 1], stops: STOPS, start: 3,
      stiffness: 3e5, damping: 1.45e5, maxForce: 600, handle: false,
    });
    // A lift bar on the front edge at each end: a left click raises that end.
    const barAt = (s: number): Vec3 => [s * 1.1, top - DECK_T / 2, DEPTH / 2];
    r.handle(table, tilt, { name: 'left lift bar', sign: -1, at: barAt(-1), normal: [0, 0, 1], look: 'lift' });
    r.handle(table, tilt, { name: 'right lift bar', sign: 1, at: barAt(1), normal: [0, 0, 1], look: 'lift' });

    // The boxes, against the left wall, one in each lane. Each one's own friction is twice the tangent of its slip
    // angle in this variant, since the deck's is nil.
    const box = (name: string, z: number, slip: number, color: string) =>
      r.box({ name, at: [-WALL_X + 0.002, Y + BOX[1] / 2 + 0.001, z], size: BOX, mass: 3, color, friction: 2 * trig.tan(deg(slip)), restitution: 0 });
    const blue = box('blue box', TZ - PITCH, v.blue, '#4f7fd6');
    const red = box('red box', TZ, v.red, '#d9534f');
    const green = box('green box', TZ + PITCH, v.green, '#5aae5f');

    // The bench in front, and the brace lying along it, which goes down only into a seat: the bench or a slot.
    const legH = BENCH[1] - 0.04;
    r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[2]], fixed: true, color: '#a07a52',
      parts: [
        part.box([1.6, 0.04, 0.6], { at: [0, BENCH[1] - 0.02, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, legH, 0.05], { at: [sx * 0.74, legH / 2, sz * 0.24] }))),
      ],
    });
    const benchAt: Vec3 = [BENCH[0], BENCH[1] + BRACE[1] / 2 + 0.001, BENCH[2]];
    const brace = r.body({
      name: 'brace', at: benchAt, rot: [0, 90, 0], mass: 24, carry: true, seatsOnly: true, color: IRON, friction: 0.3, restitution: 0,
      parts: [part.box(BRACE)],
    });
    r.seat({ name: 'bench rest', at: benchAt, rot: [0, 90, 0], accepts: [brace], holding: brace, radius: 0.3 });
    const slotAt = (x: number): Vec3 => [x, Y + BRACE[1] / 2 + 0.0005, TZ];
    r.seat({ name: 'left slot', body: table, at: slotAt(-SLOT), accepts: [brace], attach: 'weld', radius: 0.3 });
    const rightSlot = r.seat({ name: 'right slot', body: table, at: slotAt(SLOT), accepts: [brace], attach: 'weld', radius: 0.3 });

    // Judged with the table level: tipped one stop, the nearest outline sits 3 cm off. Blue and red must sit against
    // the brace in the right slot, one either side of it: in their outlines, with the brace in that slot, and along the
    // lane within 2 mm of where it stops them (an unseen check, 3 cm either way across the lane). The brace leaves a box
    // within a millimetre of it, while a box left partway by levelling the table under it, or crept along by short
    // tilts, rests wherever its grip stops it.
    const y = Y + BOX[1] / 2;
    const exact = (name: string, body: typeof blue, x: number, z: number) =>
      r.zone({ name, at: [x, y, z], size: [2 * EXACT, 0.04, 0.06], look: 'none' }).holds(body);
    r.goal(
      r.outline(blue, { at: [STOP_X, y, TZ - PITCH], vertical: 0.02 }),
      exact('blue stop', blue, STOP_X, TZ - PITCH),
      r.outline(red, { at: [OUT_X, y, TZ], vertical: 0.02 }),
      exact('red stop', red, OUT_X, TZ),
      rightSlot.holds(brace),
      r.outline(green, { at: [WALL_X, y, TZ + PITCH], vertical: 0.02 }),
      level(table, 1),
      // A ghost of the brace in the right slot, so the room shows that blue and red are held by it. The brace welded in
      // that slot, the table level within a degree, is always in it.
      r.outline(brace, { name: 'brace in the right slot', at: slotAt(SLOT) }),
    );
  },
});
