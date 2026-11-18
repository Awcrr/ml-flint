//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and pocket tables: two tilt tables side by side, and a box to bring to rest in each ghost.
//
// The tray (left, west) is a slick steel deck 1.7 m east-west by 1.6 m north-south inside walls 10 cm tall, split by
// a divider into a far (north) lane and a near (south) lane, 0.76 m each; the divider stops 0.45 m short of the west
// wall, leaving a passage between the lanes. The east wall has one opening, 0.53 m wide, in the north lane against
// the north wall. Beyond it a short fixed sill, part of neither table, sloping down 3 cm across its 10 cm, leads to
// the pocket: a table carrying a single-file column 0.33 m wide inside, running north-south from 0.6 m north of the
// tray's north wall to the line of its south wall, its floor flat to its last 0.65 m and sloping down 5 degrees from
// there into the north end. Its west wall stands only south of the opening, so its mouth faces the opening. A lift
// bar on the tray's south edge tips it north or south, one on its west edge tips it east or west, 6 degrees each
// way, and the two together tip it toward a corner; a lift bar at each end of the pocket tips it 9 degrees, either
// end down. Two boxes, 0.25 m square, slip on the steel at 3 degrees: one in the north lane against the divider,
// 0.51 m from the north wall, and one in the middle of the south lane. A crate as wide as a box and 0.4 m long,
// slipping at 6 degrees, stands at the pocket's south end. The ghosts: one in a lane's west corner, the north lane's
// or the south lane's, and one on the column's slope, a crate's length in from the north end or at the north end
// itself. Where they lie is all the variants change.
//
// A table moves only what stands on it. Once a box is through the opening it obeys only the pocket, so the tray then
// steers the other box alone; and in single file the box and the crate never pass, so whichever is nearer the north
// end when the box comes in stays nearer it for good. So each table's contents are arranged while they are alone, in
// an order the ghosts decide, and a player finds out which by looking:
//     v0  the column's ghost a crate's length in   the tray's ghost in the north lane's west corner
//     v1  the column's ghost at the north end      the tray's ghost in the north lane's west corner
//     v2  the column's ghost a crate's length in   the tray's ghost in the south lane's west corner
//
// The column's ghost says which comes first, the crate or the box. A crate's length in (v0, v2), the box must come in
// behind the crate: tip the pocket's north end down before anything crosses (the crate runs to the north end), and the
// box sent across runs on up the column against it, into its ghost. At the north end (v1), the box must come in
// ahead of the crate: send it across with the pocket level (it stops in the mouth, on the flat), then tip the north end
// down, and it runs to the north end with the crate behind it. It is the same click either way, before the crossing
// or after it, and the wrong order is wrong for good: sent across first in v0 or v2, the box reaches the north end
// ahead of the crate, a crate's length past its ghost; with the crate sent first in v1, the box stops behind it, a
// crate's length short of the end.
//
// The tray's ghost says where the box left on the tray goes, and in every variant it is sent there only after the
// other has crossed. The north lane's box stands where an east tilt alone presses it into the east wall, so tip the
// tray north, then east as well (that box goes to the north wall, east along it, through the opening and over the
// sill, while the other is caught against the divider and the east wall). Then the box left is run home. To the north
// lane's corner (v0, v1): back through level to the west, still tipped north (it runs west along the divider, through
// the passage and up the west wall into the corner); level both tables. To the south lane's corner (v2): through level
// to the south, still tipped east (it runs down the east wall), then through level to the west (along the south wall
// into the corner); level both. Tipped toward its corner first, the box bound there takes the other with it, and the
// passage, 0.45 m wide, is too narrow for two boxes side by side, so from then on the two go everywhere one behind the
// other. Tipped north and west, the north lane's box runs into the north lane's corner, the other comes up the
// passage behind it, and an east tilt takes the two across together. Tipped south and west, the north lane's box runs
// west along the divider and down the passage onto the other in the south lane's corner, and the south lane has no
// way out but back up the passage, the two together. From either, within ten clicks settled between, there are 58 and
// 73 distinct states, and none has one box across. Nor can the north lane's box be left in a corner and the other sent
// across: of the 101 states seven settled clicks reach from the start, 36 have one box across, and in every one it is
// the north lane's. Tipped north while still tipped east after the first has crossed, the box left runs up the east
// wall and out through the opening after it.
//
// So no variant's answer opens another, and none lies on the way to another. The three are the same machine with the
// same things in the same places, and their descriptions differ only in their ghosts, so any clicks at any pace do the
// same in all three, and one play opens two only by meeting both goals, one after the other. v1's order in the column
// and the other two's shut each other out for good. v0's and v2's goals put the box left on the tray at the two ends
// of the west wall, 1.35 m apart, reached from the crossing by opposite tilts, north or south, and neither answer
// brings a box within half a metre of the other's corner. Played after one answer, the other's last tilts open the
// second as well, which is trying the answers in turn. A player tells the variants apart by looking: where the
// column's ghost stands against its north end (plain from beside the pocket), and which lane's west corner holds the
// tray's ghost, the far one or the near one.
//
// Why the opening is two boxes wide. The box against the divider lies 0.51 m from the north wall, so an east tilt alone
// presses it into the east wall; a box against the north wall goes through. Two boxes side by side against the north
// wall fill 0.5 m, so they pass together. At 0.36 m the second of the pair would catch on the end of the east wall for
// two seconds after the first crossed, and levelling the tray in that moment would keep it back: the wrong order would
// be undone by a quick click.
//
// The seam. A table tipping about its middle would lift or drop its edge at the sill into a step. So the tray hangs
// on a gimbal whose two axes cross just under the opening's threshold: a yoke under the north lane swings on two
// posts about an east-west axis through the opening, and the tray pivots on the yoke's east end about a north-south
// axis along the east wall. Whichever way the tray tips, its threshold only turns about its own middle, its ends
// rising or falling 3 cm; the sill's top starts 4 cm below the tray's deck and ends 3 cm lower, and the pocket's
// deck is 5 cm below that (its mouth rising or falling up to 5 cm), so wherever a box crosses it steps down at every
// tilt: it crosses from tray to pocket and never back, and nothing on the pocket is pushed west. The pocket tips
// about an east-west axis just under its mouth.
//
// Real time. A click and its reverse a fraction of a second later tip the pocket about 5 degrees and back, past a
// box's slip and short of the crate's, so on a flat column a box could be crept along with such taps and left on the
// ghost with the crate still at the south end, or a box sent across first dragged back to it. On the slope, a box at
// rest on the level pocket a crate's length in is one the crate holds there, and the crate can only be at the north
// end, ahead of the box, if it went before the box came in; a box at the north end can only be there if it came in
// ahead of the crate. (A box running down the slope alone passes through the ghost a crate's length in in under half a
// second, short of the second the goal must hold.) The tray's traps are softer, alike in every variant. A person who
// stops a tilt partway can leave the two boxes side by side across the line of the opening's edge, and then an east
// tilt alone takes one and the wall stops the other. And with the two stacked at the west wall in either corner and the
// tray levelled, a tilt away from that corner and then east as well a moment later catches them strung out across the
// divider's west end: the leader slips past it into the other lane and the follower is caught on the divider, so the
// two are parted, one in each lane (0.5 to 0.9 s later from the north lane's corner; 0.7 to 0.8 s from the south
// lane's). Any lane wider than two boxes, whose box against the divider must be stopped by the east wall, has such
// places; only a room that settles between clicks never reaches them. And the north lane's box, pressed flush against
// the divider and run west and back east, now and then catches its corner on the divider's west end, turns, and goes
// out through the opening on the east tilt alone. All of this is the same in all three variants, and none of it opens
// one on another's answer.
//
// Physics. The tray's weight would hang off its corner pivot, so an iron counterweight on an arm reaching under the
// pocket puts its centre of mass right under the pivot; the pocket carries a weight under its north end for the same
// reason, since a motor held off level by a table's own weight never quite settles and anything resting on it walks.
// The yoke carries a heavy crossbar at its west post: the core's motors hold a part only as stiffly as the part in
// the middle of the chain is heavy to turn, and without it the tray would sag a degree and a half short of its stops.
// The motors are slow, so a table eases onto each stop and a click never throws a box. The sill slopes, so a box
// that reaches it slowly (tipped east first, then north) still slides off squarely instead of hanging on its edge
// and turning crosswise in the column.

import { defineRoom, level, part, volume } from '../core/builder.ts';
import type { PartDef, SimView, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Y = 0.86; // the tray's deck top
const DECK_T = 0.03;
const WALL = 0.05;
const WALL_H = 0.1;
const DIV = 0.08; // the divider's thickness
const XW = -1.45, XE = 0.25; // the tray's inner west and east faces
const ZN = -1.55, ZS = ZN + 1.6; // its inner north and south faces
const OPEN = 0.53; // the opening in the east wall, against the north wall: two boxes wide and 3 cm
const PASS = 0.45; // the passage between the divider's west end and the west wall
const LANE = 0.76;
const PX = XE + WALL / 2; // the tray's north-south axis, along the east wall's line
const PZ = ZN + OPEN / 2; // its east-west axis (and the pocket's), through the middle of the opening
const PY = Y - 0.11; // both of the tray's axes, just under its deck
const GAP = 0.025; // between the tray's deck and the sill
const SILL_X0 = XE + WALL + GAP, SILL_W = 0.1, SILL_X1 = SILL_X0 + SILL_W;
const SILL_HI = Y - 0.04, SILL_LO = Y - 0.07; // the sill's top at its west and east edges
const POCKET_X0 = SILL_X1 + 0.012; // the pocket deck's west edge
const COL_W = 0.33;
const COL_X0 = POCKET_X0 + WALL, COL_X1 = COL_X0 + COL_W; // the column's inner faces
const PN = ZN - 0.6, PS = ZS; // the column's inner ends
const MOUTH = ZN + OPEN + 0.04; // the pocket's west wall starts here
const PTOP = Y - 0.12; // the pocket's deck top, where it is flat
const RAMP = 0.65; // over its last 0.65 m the column's floor slopes down into its north end,
const RAMP_SLOPE = deg(5); // past a box's slip and short of the crate's
const DIP = (RAMP + WALL) * trig.tan(RAMP_SLOPE); // how far the floor has fallen under the north end wall
const PBOT = PTOP - DIP - DECK_T; // the pocket deck's underside
const QX = (POCKET_X0 + COL_X1 + WALL) / 2;
const QY = PBOT - 0.04; // the pocket's axis
const YW = XW - WALL - 0.3; // the yoke's west post
const YB = PY - 0.33; // the yoke's beam
const ARM = 1.0; // half the yoke's crossbar
const CW_X = 0.95; // the tray's counterweight, east of the pivot
const CW_Y = 0.36;
const ELBOW_X = XE - 0.14; // where the counterweight's arm hangs from the tray's north edge
const BOX: Vec3 = [0.25, 0.12, 0.25];
const CRATE: Vec3 = [0.25, 0.12, 0.4];
const TRAY_STOPS = [-6, 0, 6].map(deg);
const POCKET_STOPS = [-9, 0, 9].map(deg);
// Slow, stiff motors: a table eases onto each stop in about two seconds.
const MOTOR = { stiffness: 2e7, damping: 2e7 / 3, maxForce: 1500, handle: false as const };

const STEEL = '#d9e0e5';
const IRON = '#5a6670';
const BOXES = '#5fc2b0';
const OAK = '#bf8f58';

/** What changes between the variants: where the column's ghost lies, and in which lane's west corner the tray's lies. */
interface Variant {
  /** The column's ghost: a crate's length in from the north end (the crate goes first), or at the north end (the box). */
  column: 'behind the crate' | 'at the north end';
  /** The tray's ghost: in the west corner of the north lane (the far one) or of the south lane (the near one). */
  corner: 'north' | 'south';
}
const VARIANTS: Variant[] = [
  { column: 'behind the crate', corner: 'north' },
  { column: 'at the north end', corner: 'north' },
  { column: 'behind the crate', corner: 'south' },
];

// The clicks, each one action: the pocket's north end down and back; the tray tipped north, south, east or west and back.
const POCKET_NORTH_DOWN: SolutionStep = { click: 'pocket south lift bar', times: 1 };
const POCKET_LEVEL: SolutionStep = { click: 'pocket south lift bar', times: -1 };
const TRAY_NORTH_DOWN: SolutionStep = { click: 'tray south lift bar', times: 1 };
const TRAY_NORTH_LEVEL: SolutionStep = { click: 'tray south lift bar', times: -1 };
const TRAY_NORTH_TO_SOUTH: SolutionStep = { click: 'tray south lift bar', times: -2 };
const TRAY_SOUTH_LEVEL: SolutionStep = { click: 'tray south lift bar', times: 1 };
const TRAY_EAST_DOWN: SolutionStep = { click: 'tray west lift bar', times: 1 };
const TRAY_EAST_TO_WEST: SolutionStep = { click: 'tray west lift bar', times: -2 };
const TRAY_WEST_LEVEL: SolutionStep = { click: 'tray west lift bar', times: 1 };

/** A box part spanning two corners (world coordinates), placed in the frame of a body built at `o`. */
const span = (o: Vec3, a: Vec3, b: Vec3, extra: { color?: string; visualOnly?: boolean } = {}): PartDef =>
  part.box([Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])], {
    at: [(a[0] + b[0]) / 2 - o[0], (a[1] + b[1]) / 2 - o[1], (a[2] + b[2]) / 2 - o[2]], ...extra,
  });
/** A round bar between two points (world coordinates) along one axis, in the frame of a body built at `o`. */
const rod = (o: Vec3, a: Vec3, b: Vec3, r: number, color?: string): PartDef => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const rot: Vec3 = Math.abs(d[0]) > 1e-9 ? [0, 0, 90] : Math.abs(d[2]) > 1e-9 ? [90, 0, 0] : [0, 0, 0];
  return part.cylinder(r, trig.hypot(d[0], d[1], d[2]), { at: [(a[0] + b[0]) / 2 - o[0], (a[1] + b[1]) / 2 - o[1], (a[2] + b[2]) / 2 - o[2]], rot, visualOnly: true, color });
};
/** A level beam between two points at one height (world coordinates), in the frame of a body built at `o`. */
const beam = (o: Vec3, a: Vec3, b: Vec3, w: number, h: number, color?: string): PartDef => {
  const dx = b[0] - a[0], dz = b[2] - a[2];
  return part.box([trig.hypot(dx, dz), h, w], {
    at: [(a[0] + b[0]) / 2 - o[0], a[1] - o[1], (a[2] + b[2]) / 2 - o[2]], rot: [0, (trig.atan2(-dz, dx) * 180) / Math.PI, 0], visualOnly: true, color,
  });
};

const solid = (parts: PartDef[]) => parts.filter((p) => !p.visualOnly);
/** Where a body's solid parts put its centre of mass, in its own frame (they share its mass by volume). */
const centre = (parts: PartDef[]): Vec3 => {
  const v = solid(parts).reduce((m, p) => m + volume(p.shape), 0);
  return [0, 1, 2].map((i) => solid(parts).reduce((m, p) => m + volume(p.shape) * p.at[i], 0) / v) as Vec3;
};

/**
 * A prism along x from `x0` to `x1` over a convex outline in (z, y) (world coordinates), as a hull centred on its own
 * origin in the frame of a body built at `o`, with its true volume and centre (a hull's `volume` is only a guess).
 */
const prism = (o: Vec3, x0: number, x1: number, outline: [number, number][], color?: string) => {
  let a = 0, cz = 0, cy = 0;
  outline.forEach(([z0, y0], i) => {
    const [z1, y1] = outline[(i + 1) % outline.length];
    const c = z0 * y1 - z1 * y0;
    a += c; cz += (z0 + z1) * c; cy += (y0 + y1) * c;
  });
  a /= 2; cz /= 6 * a; cy /= 6 * a;
  const at: Vec3 = [(x0 + x1) / 2 - o[0], cy - o[1], cz - o[2]];
  const points = [x0, x1].flatMap((x) => outline.map(([z, y]): Vec3 => [x - o[0] - at[0], y - o[1] - at[1], z - o[2] - at[2]]));
  return { part: part.hull(points, { at, color }), volume: Math.abs(a) * (x1 - x0), at };
};

export default defineRoom<Variant>({
  id: 'tray-and-pocket-tables',
  number: 150,
  title: 'Tray and pocket tables',
  group: 'Screws and wedges',
  abilities: ['planning'],
  goal: 'Bring one box to rest in each ghost, with both tables level.',
  notes: 'A lift bar raises or lowers its edge of a table: the tray six degrees each way about each of two axes that cross under its opening, the pocket nine degrees either end down. The floor of the column slopes down into its north end over its last stretch. The boxes slip on the steel past three degrees, the crate past six. Nothing can be lifted.',
  palette: 'harbour',
  size: [7, 3, 6],
  spawn: { at: [-0.45, 2.3], look: [-0.25, 0.55, -1.0] },
  variants: VARIANTS,
  solution: (v) => {
    // The tray: tipped north and then east as well, which takes the north lane's box across and leaves the other
    // against the divider and the east wall. Then the box left is run home: back through level to the west, still
    // tipped north, along the divider, through the passage and up the west wall into the north lane's corner; or tipped
    // south instead, down the east wall, and then west along the south wall into the south lane's corner.
    const across = [TRAY_NORTH_DOWN, TRAY_EAST_DOWN];
    const home = v.corner === 'north'
      ? [TRAY_EAST_TO_WEST, TRAY_WEST_LEVEL, TRAY_NORTH_LEVEL]
      : [TRAY_NORTH_TO_SOUTH, TRAY_EAST_TO_WEST, TRAY_WEST_LEVEL, TRAY_SOUTH_LEVEL];
    // The pocket: its north end down before the box comes in, so the crate is there first; or after, so the box is.
    return v.column === 'behind the crate'
      ? [POCKET_NORTH_DOWN, ...across, ...home, POCKET_LEVEL]
      : [...across, POCKET_NORTH_DOWN, ...home, POCKET_LEVEL];
  },
  build(r, v) {
    const O: Vec3 = [0, 0, 0];
    const pivot: Vec3 = [PX, PY, PZ];
    const q: Vec3 = [QX, QY, PZ];

    // The stand: a post west of the tray and one under the sill, carrying the yoke's bearings; the sill; and the
    // pocket's post under its mouth.
    const sillPost = (SILL_X0 + SILL_X1) / 2;
    const stand = r.body({
      name: 'stand', at: O, fixed: true,
      parts: [
        span(O, [YW - 0.05, 0, PZ - 0.05], [YW + 0.05, PY - 0.035, PZ + 0.05]),
        span(O, [YW - 0.14, 0, PZ - 0.14], [YW + 0.14, 0.04, PZ + 0.14]),
        rod(O, [YW - 0.05, PY, PZ], [YW + 0.05, PY, PZ], 0.035),
        // The sill, sloping down toward the pocket, on its post.
        part.hull([[SILL_X0, SILL_HI], [SILL_X1, SILL_LO]].flatMap(([x, y]) => [ZN - WALL, MOUTH].flatMap((z): Vec3[] => [[x, SILL_LO - 0.03, z], [x, y, z]]))),
        span(O, [sillPost - 0.03, 0, PZ - 0.04], [sillPost + 0.03, SILL_LO - 0.03, PZ + 0.04]),
        span(O, [sillPost - 0.12, 0, PZ - 0.12], [sillPost + 0.12, 0.04, PZ + 0.12]),
        span(O, [SILL_X0 + 0.002, PY - 0.03, PZ - 0.035], [sillPost - 0.03, PY + 0.03, PZ + 0.035], { visualOnly: true }),
        // The pocket's post and the bearing its axle turns in.
        span(O, [QX - 0.05, 0, PZ - 0.05], [QX + 0.05, QY - 0.035, PZ + 0.05]),
        span(O, [QX - 0.14, 0, PZ - 0.14], [QX + 0.14, 0.04, PZ + 0.14]),
        rod(O, [QX - 0.06, QY, PZ], [QX + 0.06, QY, PZ], 0.035),
      ],
    });

    // The yoke: a U under the north lane, swinging on the two posts about the east-west axis, with a heavy crossbar
    // at its west end. The tray pivots on the block at its east end.
    const yoke = r.body({
      name: 'yoke', at: pivot, mass: 150, role: 'worked',
      parts: [
        span(pivot, [YW + 0.05, YB - 0.04, PZ - 0.05], [PX + 0.035, YB + 0.04, PZ + 0.05]),
        span(pivot, [YW + 0.05, YB + 0.04, PZ - 0.035], [YW + 0.12, PY + 0.03, PZ + 0.035]),
        span(pivot, [PX - 0.035, YB + 0.04, PZ - 0.035], [PX + 0.035, PY - 0.03, PZ + 0.035]),
        span(pivot, [PX - 0.035, PY - 0.03, PZ - 0.05], [PX + 0.035, PY + 0.03, PZ + 0.05]),
        span(pivot, [YW + 0.05, PY - 0.03, PZ - ARM], [YW + 0.12, PY + 0.03, PZ + ARM]),
        rod(pivot, [PX + 0.035, PY, PZ], [SILL_X0 + 0.004, PY, PZ], 0.018),
      ],
    });
    for (const sz of [-1, 1]) {
      const w = r.body({
        name: `yoke ${sz < 0 ? 'north' : 'south'} weight`, at: [YW + 0.085, PY, PZ + sz * ARM], mass: 150, role: 'worked', color: IRON,
        parts: [part.box([0.2, 0.2, 0.16])],
      });
      r.weld(yoke, w);
    }
    // Tipping north or south: the yoke, and the tray with it, about the east-west axis.
    const ns = r.hinge(stand, yoke, { at: pivot, axis: [1, 0, 0], stops: TRAY_STOPS, start: 1, ...MOTOR });

    // The tray: one deck, each wall one piece, so nothing a box slides along has a seam.
    const trayParts: PartDef[] = [
      span(pivot, [XW - WALL, Y - DECK_T, ZN - WALL], [XE + WALL, Y, ZS + WALL], { color: STEEL }),
      span(pivot, [XW - WALL, Y, ZN - WALL], [XE + WALL, Y + WALL_H, ZN]),
      span(pivot, [XW - WALL, Y, ZS], [XE + WALL, Y + WALL_H, ZS + WALL]),
      span(pivot, [XW - WALL, Y, ZN], [XW, Y + WALL_H, ZS]),
      span(pivot, [XE, Y, ZN + OPEN], [XE + WALL, Y + WALL_H, ZS]),
      span(pivot, [XW + PASS, Y, ZN + LANE], [XE, Y + WALL_H, ZN + LANE + DIV]),
      // The lugs it hangs from on the yoke's block, and their pin.
      ...[-1, 1].map((s) => span(pivot, [PX - 0.03, PY - 0.03, PZ + s * 0.05], [PX + 0.03, Y - DECK_T, PZ + s * 0.08], { visualOnly: true })),
      rod(pivot, [PX, PY, PZ - 0.09], [PX, PY, PZ + 0.09], 0.016),
      // The counterweight's bracket under the north-east corner.
      span(pivot, [ELBOW_X - 0.04, CW_Y + 0.04, ZN - WALL - 0.06], [ELBOW_X + 0.04, Y - DECK_T, ZN - WALL], { visualOnly: true, color: IRON }),
    ];
    const TRAY_MASS = 80;
    const tray = r.body({ name: 'tray', at: pivot, mass: TRAY_MASS, role: 'worked', friction: 0, restitution: 0, parts: trayParts });
    const ew = r.hinge(yoke, tray, { at: pivot, axis: [0, 0, 1], stops: TRAY_STOPS, start: 1, ...MOTOR });

    // The tray's counterweight, on an arm reaching under the pocket: it puts the tray's centre of mass under the pivot.
    const [cx, , cz] = centre(trayParts);
    const cwMass = (-cx * TRAY_MASS) / CW_X;
    const cwAt: Vec3 = [PX + CW_X, CW_Y, PZ - (cz * TRAY_MASS) / cwMass];
    const elbow: Vec3 = [ELBOW_X, CW_Y, ZN - WALL - 0.03];
    const cw = r.body({
      name: 'tray counterweight', at: cwAt, mass: cwMass, role: 'worked', color: IRON,
      parts: [
        part.box([0.34, 0.26, 0.34]),
        beam(cwAt, elbow, [cwAt[0], CW_Y, cwAt[2]], 0.07, 0.07),
      ],
    });
    r.weld(tray, cw);

    // A lift bar on the middle of the south edge tips the tray north or south, one on the west edge east or west.
    r.handle(tray, ns, { name: 'tray south lift bar', sign: -1, at: [XW + 0.85 - PX, Y + WALL_H / 2 - PY, ZS + WALL - PZ], normal: [0, 0, 1], look: 'lift' });
    // (The west bar stands on the west wall on a plate turned a quarter turn, so the bar runs along the edge.)
    const mountAt: Vec3 = [XW - WALL / 2, Y + WALL_H, ZN + 0.8];
    const mount = r.body({
      name: 'tray west edge', at: mountAt, rot: [0, 90, 0], role: 'worked',
      parts: [part.box([0.26, 0.006, WALL], { at: [0, 0.003, 0], visualOnly: true })],
    });
    r.weld(tray, mount);
    r.handle(mount, ew, { name: 'tray west lift bar', sign: -1, at: [0, 0.006, 0], normal: [0, 1, 0], look: 'lift' });

    // The pocket: one deck carrying the column, pivoted under its mouth, with a weight under its north end. The deck is
    // one piece, flat to the column's last 0.65 m and sloping down from there into the north end, so on the level
    // pocket a box anywhere near the ghost slides north unless the crate, already at the north end, holds it there.
    const floor = prism(q, POCKET_X0, COL_X1 + WALL, [
      [PS + WALL, PBOT], [PS + WALL, PTOP], [PN + RAMP, PTOP], [PN - WALL, PTOP - DIP], [PN - WALL, PBOT],
    ], STEEL);
    const pocketParts: PartDef[] = [
      span(q, [POCKET_X0, PTOP, MOUTH], [COL_X0, PTOP + WALL_H, PS]),
      span(q, [COL_X1, PTOP - DIP, PN], [COL_X1 + WALL, PTOP + WALL_H, PS]),
      // A facing plate over the pocket's east side, down over the deck's edge, which lies in the same plane as the wall.
      span(q, [COL_X1 + WALL, PTOP - DIP, PN - WALL], [COL_X1 + WALL + 0.003, PTOP + WALL_H, PS + WALL], { visualOnly: true }),
      span(q, [POCKET_X0, PTOP - DIP, PN - WALL], [COL_X1 + WALL, PTOP + WALL_H, PN]),
      span(q, [POCKET_X0, PTOP, PS], [COL_X1 + WALL, PTOP + WALL_H, PS + WALL]),
      ...[-1, 1].map((s) => span(q, [QX + s * 0.07 - 0.015, QY - 0.03, PZ - 0.04], [QX + s * 0.07 + 0.015, PBOT, PZ + 0.04], { visualOnly: true })),
      rod(q, [QX - 0.1, QY, PZ], [QX + 0.1, QY, PZ], 0.016),
    ];
    // Where the deck and walls put the pocket's centre of mass along the column (they share its mass by volume).
    const walls = solid(pocketParts).map((p) => ({ v: volume(p.shape), z: p.at[2] }));
    const pocketZ = [...walls, { v: floor.volume, z: floor.at[2] }].reduce((m, w) => m + w.v * w.z, 0) / [...walls, { v: floor.volume }].reduce((m, w) => m + w.v, 0);
    const POCKET_MASS = 60;
    const pocket = r.body({ name: 'pocket', at: q, mass: POCKET_MASS, role: 'worked', friction: 0, restitution: 0, parts: [floor.part, ...pocketParts] });
    const pwAt: Vec3 = [QX, PBOT - 0.12, PN + 0.12];
    const pw = r.body({
      name: 'pocket weight', at: pwAt, mass: (pocketZ * POCKET_MASS) / (PZ - pwAt[2]), role: 'worked', color: IRON,
      parts: [part.box([0.26, 0.16, 0.16]), span(pwAt, [QX - 0.025, pwAt[1] + 0.08, pwAt[2] - 0.025], [QX + 0.025, PBOT, pwAt[2] + 0.025], { visualOnly: true })],
    });
    r.weld(pocket, pw);
    const tip = r.hinge(stand, pocket, { at: q, axis: [1, 0, 0], stops: POCKET_STOPS, start: 1, ...MOTOR });
    r.handle(pocket, tip, { name: 'pocket south lift bar', sign: -1, at: [0, PTOP + WALL_H / 2 - QY, PS + WALL - PZ], normal: [0, 0, 1], look: 'lift' });
    // The north one stands on top of the north end, where it can be seen from the near side.
    r.handle(pocket, tip, { name: 'pocket north lift bar', sign: 1, at: [0, PTOP + WALL_H - QY, PN - WALL / 2 - PZ], normal: [0, 1, 0], look: 'lift' });

    // The boxes and the crate. Friction combines as the average of two surfaces and the steel's is nil, so each one's
    // own value is twice the tangent of its slip angle.
    const slick = (d: number) => 2 * trig.tan(deg(d));
    const box = (name: string, x: number, z: number) =>
      r.box({ name, at: [x, Y + BOX[1] / 2 + 0.001, z], size: BOX, mass: 2, color: BOXES, friction: slick(3), restitution: 0 });
    // The north lane's box stands against the divider and the other in the middle of the south lane.
    const north = box('north box', XW + 0.85, ZN + LANE - BOX[2] / 2 - 0.003);
    const south = box('south box', XW + 1.05, ZN + LANE + DIV + LANE / 2);
    r.box({ name: 'crate', at: [(COL_X0 + COL_X1) / 2, PTOP + CRATE[1] / 2 + 0.001, PS - CRATE[2] / 2 - 0.03], size: CRATE, mass: 3, color: OAK, friction: slick(6), restitution: 0 });

    // Either box may fill either ghost. The tray's lies in the west corner of the north lane or of the south lane. The
    // column's ghost lies on the slope, against the crate at the north end or against the north end itself, a little
    // east of the column's middle, where a box coming in hard against the east wall comes to rest.
    const gz = v.column === 'behind the crate' ? PN + CRATE[2] + BOX[2] / 2 : PN + BOX[2] / 2;
    const ghosts: { at: Vec3; rot?: Vec3 }[] = [
      { at: [XW + BOX[0] / 2, Y + BOX[1] / 2, v.corner === 'north' ? ZN + BOX[2] / 2 : ZS - BOX[2] / 2] },
      {
        at: [(COL_X0 + COL_X1) / 2 + 0.02, PTOP - (PN + RAMP - gz) * trig.tan(RAMP_SLOPE) + BOX[1] / 2 / trig.cos(RAMP_SLOPE), gz],
        rot: [(-RAMP_SLOPE * 180) / Math.PI, 0, 0],
      },
    ];
    const filled = ghosts.map((g, i) => {
      const a = r.outline(north, { name: `ghost ${i + 1}`, ...g }), b = r.outline(south, { name: `ghost ${i + 1} (either box)`, ...g });
      return (s: SimView) => a(s) || b(s);
    });
    r.goal(...filled, level(tray, 1.5), level(pocket, 1.5));
  },
});
