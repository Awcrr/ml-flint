//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Signal box and yard gate: a yard gate beside a signal box, held shut by an iron drop bolt that an electromagnet over
// it lifts, and a terminal board on the box's wall between the signalman's key and the gate.
//
// The signal box's brick wall runs along the back on the left, the yard's board fence on the right, and between them a
// white five-bar gate, hinged on its right-hand post and sprung to swing open away from the player, into the yard beyond.
// Its latch stile stands by a post at the wall's end. A 1.2 kg iron drop bolt, 3.2 cm round and 16 cm long, runs in a
// guide on that post, its foot 5 mm down in an iron keeper on the stile's top, and the bolt magnet hangs pole down from an
// iron bracket 1 cm over its head. On the wall a panel: along its foot a shelf with eight brass pads in a row, 10 cm
// apart with 4 cm between them, each with a bar back to the panel; over them, left to right, the line cell in a box with
// a glass front, the line lamp in a glass case, the relay in a glass case (a coil, pole up, under a light iron armature
// on a pivot, counterweighted to stand up, with a brass contact at its far end over a fixed one), and the local cell in
// its box. On a desk under the signal box's window to the left stands the signalman's key, a knife switch, open. The
// line runs from the line cell's + out to the key and back to the line lamp, and its two ends come down to the board in
// red, from the lamp's other post and from the cell's -. The bolt magnet's coil comes down to two pads in blue and the
// relay's coil to two in yellow; the other two pads are spares, wired to nothing. The local circuit is wired in black
// and never comes to the board: the local cell's + to the armature, the fixed contact to the bolt magnet, and the bolt
// magnet back to the cell. Two copper links lie on the shelf past the last pad, clear of every pad.
//
// The crux: a relay lets a weak current switch a strong one. Laid so that each line pad is joined to the bolt magnet's
// pad beside it, the links put the line on the bolt magnet through the lamp, which takes half the cell's push: closed,
// the key gives the coil 0.74 V, it pulls 4.8 N across its 1 cm gap, and the bolt, 11.8 N, does not stir. Laid so that
// each line pad is joined to the relay's pad beside it instead, they put the same weak line on the relay's coil: its
// light armature pulls down on a quarter of those volts (it goes at 0.17 V), its contact closes, the local cell puts
// 1.45 V straight onto the bolt magnet, which pulls 18.4 N, the bolt rises 8 mm to its stop, 3 mm clear of the keeper,
// and the gate swings open into its outline.
//
// The obvious approach: the key has to work the bolt magnet, and the line is too weak for it: it wants more push, and
// there is none to give it. The trap: the links laid the obvious way, from the line to the bolt magnet, and the key
// closed, when the lamp glows a dull orange and the bolt stays down; then looking for more push: there is no spare
// cell, both cells are sealed in their boxes, and the lamp is in its glass case where no link can bridge it. The
// distractor is the local cell: its wires run only through the relay's contact to the bolt magnet, and nothing of its
// circuit is on the board or anywhere a link can reach.
//
// Variants: which pads each pair of wires comes down on, and so where the links go. Each line pad has the bolt magnet's
// pad on one side and the relay's on the other, but where the line's pair lands, and on which side of each line pad the
// relay's pad is, change. With S a spare pad, B the bolt magnet, L the line and R the relay, and the gaps counted 1 to 7
// from the left (gap 1 between pads 1 and 2):
//   v0  S S B L R B L R: the links across gaps 4 and 7 (the trap, 3 and 6).
//   v1  S B L R R L B S: across gaps 3 and 5 (the trap, 2 and 6).
//   v2  R L B S S R L B: across gaps 1 and 6 (the trap, 2 and 7).
// Each answer: take a link, lay it across, the same with the other, and close the key (five actions). The links lie in
// the same place in every variant, off the pads, so nothing as found points to the answer, and no one way of laying
// them opens more than one variant: a player tells the variants apart by looking, at the colour that comes down on each
// pad; or by trying: of the 21 ways to lay the two links across the seven gaps, in each variant only two close the line
// and light the lamp, the trap and the answer, and every other leaves it dark. No answer opens another, and no two share
// a gap or are one link's move of one gap apart: v0's is 3 gaps of moves from v1's (4 to 3, 7 to 5) and 4 from v2's (4
// to 1, 7 to 6), and v1's 3 from v2's (3 to 1, 5 to 6), so a link a gap off one variant's answer, or nudged on along the
// row from it, opens no other. Played on another variant, a variant's links join one line pad to the bolt magnet's, or
// no line pad at all, and the lamp stays dark. Of every arrangement of the two links across any two of the seven gaps,
// or with one or both left where they lie, with the key closed, only a variant's answer opens it, and only it and the
// trap light the lamp.
//
// Design choices, and why:
//   1. The line cell and the line lamp are on the board's panel, with the relay and the local cell, and only the key is
//      on the desk: the line is the two long red wires from the line cell out to the key and back to the lamp. Wires
//      are drawn straight between their ends, and with the line cell on the desk its wire to the board would come in
//      low from the left and lie along the pads' bars; this way every pair comes down onto the board from above.
//   2. The links are copper and the pads brass, so a link shows on its pads at a glance. They lie loose, with no seats.
//   3. The bolt magnet and the relay's coil are the same device rated alike, 35 N at the pole, not the default 30, and
//      the bolt stands 1 cm under the pole and rises 8 mm, so that its foot sits 5 mm deep in the keeper and clears it
//      by 3 mm, and the local cell lifts it with half as much again as it weighs.
//   4. The signal box's wall stands 6 cm behind the gate's line, against the back of the latch post. The bolt magnet
//      hangs in the gate's line with its posts toward the player; with the wall in that line, its blue wires would run
//      inside the wall and the panel.
//   5. The gate swings away from the player, into the yard, its bottom rail 15 cm off the ground, so nothing set down in
//      front of it is in its way and nothing small behind it stops it.
//   6. The links lie off the pads as found, and the board has eight pads, two of them spares. With six, the line's pads
//      would have to be the second and the fifth in every variant, each with the bolt magnet's pad on one side and the
//      relay's on the other, and links found across the bolt magnet's side would give the answer away without a wire
//      looked at: each link to the other side of its line pad, the three answers three of the four ways round, each one
//      gap's move of one link from another's. With two spares the line's pair moves along the row and the answers stand
//      apart. So the trap is not found ready made: it is the first thing a player who wants the key to work the bolt
//      magnet lays.
//
// How it is built:
// - The two coils differ only in what they must move: the bolt, a heavy iron bar on a slide that its own weight holds
//   down, and the armature, 0.2 kg on a pivot, its counterweight outweighing its iron tongue by 0.02 N·m. The bolt
//   lifts on the line once its coil has 1.18 V and not at 1.13 V (the line gives 0.74 and the local cell 1.45), and
//   the relay pulls in once its coil has 0.17 V and not at 0.15 V. A drop bolt's weight tells pulls apart where
//   notches cannot: a notched slide is carried into its next notch even by a weak pull.
// - A link is 8 cm long, twice the 4 cm gap between two pads 6 cm wide. Set down with its middle over a gap, it lies
//   across it and joins the two pads: anywhere within 2 cm of the gap's middle along the row, from 1 cm behind the pads
//   to 1 cm in front of them, and turned up to about 60 degrees. Set down on a pad, its middle 2 cm or more from a gap,
//   it lies on that pad alone. It cannot reach a third pad, 14 cm across the far pad and the next gap, nor join two
//   pads' bars, 9 cm apart behind them, even lying between them on the shelf. The pads stand 4 mm proud of the shelf. A
//   link 13 cm long would join two pads within 4.5 cm of their gap and across their bars back to the panel, so that
//   almost anywhere it was dropped on the shelf it would join one pair or another.
// - Every pair of wires comes down onto the pads' bars from above, each colour at its own depth out from the panel (the
//   blue nearest the panel, then the red, then the yellow), so no wire lies along the bars or across another pad's.
// - The keeper is no wider than the stile: 5 mm wider, it would touch the latch post, and the gate would stay shut with
//   the bolt up.
// - Closing the key takes the blade 0.8 s, then the gate about 2.5 s to swing open, overshoot to 93 degrees and settle:
//   3.8 s in all.
// - The glass cases and the cell boxes are sealed against a player's puts: their walls run 1 cm back into the panel
//   (see SINK) and down past their bases, which fill them. A bracket's top showing outside the glass at its foot, or a
//   sliver of the panel past a pane's rounded back edge, would let a link aimed there go in behind the glass, onto the
//   relay's armature or across the lamp's posts. Sealed so, no aim round any case or box, from any side and with
//   either link turned any way, puts a link inside, and a link dropped round the board, the cases and boxes, the key,
//   the desk, the bolt magnet and the gate touches only pads, the key's parts, the drop bolt and the bolt magnet,
//   never anything in a case or a box. Sim.place, which knows nothing of glass,
//   still sets a link on the armature through the relay case if asked to, and its weight pulls the armature in; no
//   player can.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (degrees: number) => (degrees * Math.PI) / 180;

// The yard: the signal box's wall along the back on the left, the yard fence on the right, and the gate between them.
const SIZE: Vec3 = [5.2, 3, 4.8];
const ZF = -1.1; // the line of the shut gate, its posts and the fence
const WALL_T = 0.1;
const FACE = ZF - 0.06; // the wall's face, toward the player: behind the gate's line, against the latch post's back
const PANEL_T = 0.02;
const PF = FACE + PANEL_T; // the board's panel's face

// The gate, hinged on its right and sprung to swing open away from the player, held shut by the drop bolt.
const LATCH_X = 0.62; // the latch post's right face
const POST_W = 0.12;
const HINGE_X = LATCH_X + 1.0; // the gate's hinge axis, at its right end
const GATE_FOOT = 0.15, GATE_TOP = 1.15;
const STILE = 0.06, GATE_T = 0.05;
const OPEN = deg(90);
const GATE_HOLD = 4; // N·m: the spring that swings it open
const GATE_MASS = 6;

// The drop bolt, over the gate's latch stile, its foot down in the keeper on the stile's top; the bolt magnet above it.
const BOLT_X = LATCH_X + 0.005 + STILE / 2;
const BOLT_R = 0.016, BOLT_L = 0.16, BOLT_MASS = 1.2;
const KEEPER_FLOOR = GATE_TOP + 0.01;
const KEEPER_WALL = 0.007; // the keeper's walls round the bolt's foot stand this high over its floor
const HOLE = 0.036; // the keeper's square hole, 2 mm clear of the bolt all round
const BOLT_FOOT = KEEPER_FLOOR + 0.002; // as it rests on its slide's foot: 5 mm down in the keeper
const GAP = 0.01; // from the bolt's head to the pole's face
const LIFT = 0.008; // drawn up, it stops 2 mm short of the pole, its foot 3 mm clear of the keeper
const POLE_Y = BOLT_FOOT + BOLT_L + GAP;
const MAGNET_Y = POLE_Y + 0.107; // the bolt magnet's base, hung pole down under its bracket
const PULL = 35; // N at the pole on a cell's volts, the bolt magnet's and the relay's alike

// The terminal board: a panel on the wall, a shelf along its foot with eight brass pads in a row, 10 cm apart with 4 cm
// between them, and at the shelf's right-hand end, clear of the pads, the two links.
const PADS = 8;
const PITCH = 0.1;
const BOARD_X = -0.45;
const PX = Array.from({ length: PADS }, (_, index) => BOARD_X + (index - (PADS - 1) / 2) * PITCH);
const YB = 0.95; // the shelf's top
const PAD: Vec3 = [0.06, 0.004, 0.08];
const PAD_Z = PF + 0.17;
const BAR_W = 0.01; // a pad's bar back to the panel: 9 cm clear of the next, more than a link's length
const BAR_Z0 = PF + 0.008, BAR_Z1 = PAD_Z - PAD[2] / 2;
const LINK: Vec3 = [0.08, 0.012, 0.02]; // twice the gap between two pads, and shorter than the room between two bars
/** Where the links lie as found: on the shelf past the last pad, side by side along it. */
const REST_X = PX[PADS - 1] + 0.13;
const REST_Z = [PAD_Z + 0.03, PAD_Z - 0.03];
/** The middle of the gap between pad i and pad i + 1, on the pads' tops: where a link lies across them. */
const gapAt = (gap: number): Vec3 => [(PX[gap] + PX[gap + 1]) / 2, YB + PAD[1], PAD_Z];
// Where each pair of wires lands on its pads' bars, out from the panel: the bolt magnet's, the line's, the relay's.
const LAND = { bolt: 0.025, line: 0.06, relay: 0.095 };
const PANEL_X0 = -1.32, PANEL_X1 = 0.3, PANEL_Y0 = 0.9, PANEL_Y1 = 1.66;

// On the panel over the pads, left to right: the line cell in its box and the line lamp in its glass case, the relay in
// its glass case, and the local cell in its box.
const LINE_X = -1.12, LINE_Y = 1.3;
const LAMP_X = -0.8, LAMP_Y = 1.3, LAMP_Z = PF + 0.06;
const RELAY_X = -0.3, YR = 1.3, RELAY_Z = PF + 0.065;
const LOCAL_X = 0.12, LOCAL_Y = 1.42;

// The signal desk on the left, and the key on it.
const DESK_X = -1.75, DESK_TOP = 0.85;
const KEY_X = -2.0, KEY_Z = FACE + 0.3;

const WOOD = '#9c7552', WOOD_DARK = '#6e5038', BRICK = '#b5745a', IRON = '#4a4d52', GATE_WHITE = '#efe9da', PANEL = '#d9cdb0';
const COIL_BASE = '#5d7a5a'; // the bolt magnet's and the relay's bases, alike
const RED = '#c8322b', BLUE = '#2f6fbd', YELLOW = '#e2b23a', BLACK = '#2a2b30';

type Pad = 'L' | 'B' | 'R' | 'S';
/**
 * A version of the room: what each pad, left to right, is wired to: L the line, B the bolt magnet, R the relay, S
 * nothing (a spare pad).
 */
interface Variant { pads: string }

/** The pads (0 to 7, from the left) wired to `kind`, left to right. */
const padsOf = ({ pads, kind }: { pads: string; kind: Pad }): number[] =>
  [...pads].flatMap((wiredTo, index) => (wiredTo === kind ? [index] : []));
/** The gaps (gap i between pad i and pad i + 1) joining each line pad, left to right, to its neighbour of `kind`. */
const gapsTo = ({ pads, kind }: { pads: string; kind: Pad }): number[] =>
  padsOf({ pads, kind: 'L' }).map((linePad) => {
    if (pads[linePad - 1] === kind) return linePad - 1;
    if (pads[linePad + 1] === kind) return linePad;
    throw new Error(`${pads}: the line's pad ${linePad + 1} has no ${kind} pad beside it`);
  });

/**
 * How far the walls of the cases and the cell boxes run back into the panel. Drawn, a pane's edges are rounded, and where
 * one meets the panel square a sliver of the panel shows past its rounded back edge: a put aimed into that sliver would
 * be handed from a point inside the pane, which the check that a put is handed does not see out of, and a piece would
 * go in behind the glass. Sunk into the panel, a wall meets it along its flat face.
 */
const SINK = 0.01;

/**
 * A glass case on the panel, open at the back against it, round a wooden base `base` deep that what it holds stands on:
 * `at` the middle of the base's top at the panel. The glass runs down past the base to its underside, and the base fills
 * the case, so no face a piece could be set down on stands outside the glass at its foot, and no slit leads in under it.
 */
function glassCase(r: Builder, { name, at, size, base }: { name: string; at: Vec3; size: Vec3; base: number }): void {
  const [width, height, depth] = size, pane = 0.004, tall = height + base, deep = depth + SINK;
  r.body({
    name: `${name} base`, at, fixed: true, color: WOOD_DARK,
    parts: [part.box([width, base, deep - pane], { at: [0, -base / 2, (deep - pane) / 2 - SINK] })],
  });
  r.body({
    name, at: [at[0], at[1] - base, at[2]], fixed: true, role: 'glass',
    parts: [
      part.box([width, tall, pane], { at: [0, tall / 2, depth - pane / 2] }),
      part.box([width, pane, deep - pane], { at: [0, tall - pane / 2, (deep - pane) / 2 - SINK] }),
      part.box([pane, tall - pane, deep - pane], { at: [-width / 2 + pane / 2, (tall - pane) / 2, (deep - pane) / 2 - SINK] }),
      part.box([pane, tall - pane, deep - pane], { at: [width / 2 - pane / 2, (tall - pane) / 2, (deep - pane) / 2 - SINK] }),
    ],
  });
}

/**
 * A wooden box on the panel with a glass front, open at the back against it: `at` the middle of its floor at the panel.
 * The glass covers the whole front, the boards' edges with it, so no face stands outside it at its foot (see glassCase).
 */
function cellBox(r: Builder, { name, at, size }: { name: string; at: Vec3; size: Vec3 }): void {
  const [width, height, depth] = size, board = 0.012, pane = 0.004, boards = depth - pane + SINK;
  r.body({
    name, at, fixed: true, color: WOOD_DARK,
    parts: [
      part.box([width, board, boards], { at: [0, -board / 2, boards / 2 - SINK] }),
      part.box([width, board, boards], { at: [0, height + board / 2, boards / 2 - SINK] }),
      part.box([board, height, boards], { at: [-width / 2 + board / 2, height / 2, boards / 2 - SINK] }),
      part.box([board, height, boards], { at: [width / 2 - board / 2, height / 2, boards / 2 - SINK] }),
    ],
  });
  r.body({
    name: `${name} glass`, at, fixed: true, role: 'glass',
    parts: [part.box([width, height + 2 * board, pane], { at: [0, height / 2, depth - pane / 2] })],
  });
}

export default defineRoom<Variant>({
  id: 'signal-box-relay',
  number: 215,
  title: 'Signal box and yard gate',
  group: 'Circuits',
  abilities: [],
  goal: 'Open the yard gate.',
  notes: 'Each pair of wires comes down to the board from one thing: the red pair from the line, which runs from the line cell out to the key on the signal desk and back through the line lamp; the blue pair from the bolt magnet over the gate; the yellow pair from the relay\'s coil. A copper link laid across two neighbouring brass pads joins them. The line lamp takes half the line cell\'s push, so a coil on the line pulls a quarter as hard as on a cell of its own. The drop bolt is heavy iron, and rises only if its magnet pulls harder than it weighs; the relay\'s iron armature is light and counterweighted, and its coil pulls it down on far less. Pulled down, the armature\'s contact puts the local cell straight onto the bolt magnet. The gate is sprung, and swings open once the bolt lifts.',
  palette: 'orchard',
  size: SIZE,
  spawn: { at: [-0.4, 1.3], look: [-0.3, 1.15, ZF] },
  variants: [{ pads: 'SSBLRBLR' }, { pads: 'SBLRRLBS' }, { pads: 'RLBSSRLB' }],
  solution: (v) => {
    const [left, right] = gapsTo({ pads: v.pads, kind: 'R' });
    return [
      { take: 'link 1' }, { put: 'link 1', at: gapAt(left) },
      { take: 'link 2' }, { put: 'link 2', at: gapAt(right) },
      { click: 'key', times: 1 },
    ] as SolutionStep[];
  },
  build(r, v) {
    /**
     * A wire cut just long enough to hang `sag` below the straight line between its ends at its middle (a parabola
     * sagging d below a span s is s + 8d² / 3s long, near enough).
     */
    const wire = ({ from, to, color, sag }: { from: [BodyRef, Vec3]; to: [BodyRef, Vec3]; color: string; sag: number }) => {
      const span = trig.hypot(to[1][0] - from[1][0], to[1][1] - from[1][1], to[1][2] - from[1][2]);
      r.wire({ from, to, color, length: span + (8 * sag * sag) / (3 * span) });
    };

    // The signal box's wall, and the yard fence beyond the gate.
    r.body({
      name: 'signal box wall', at: [0, 0, FACE - WALL_T / 2], fixed: true, color: BRICK,
      parts: [
        part.box([LATCH_X + SIZE[0] / 2, 2.4, WALL_T], { at: [(LATCH_X - SIZE[0] / 2) / 2, 1.2, 0] }),
        // The signal box's window over the desk, and a stone sill: drawn only.
        part.box([0.74, 0.6, 0.01], { at: [DESK_X, 1.78, WALL_T / 2 + 0.005], color: WOOD_DARK, visualOnly: true }),
        part.box([0.66, 0.52, 0.004], { at: [DESK_X, 1.78, WALL_T / 2 + 0.012], clear: true, visualOnly: true }),
        part.box([0.02, 0.52, 0.012], { at: [DESK_X, 1.78, WALL_T / 2 + 0.016], color: WOOD_DARK, visualOnly: true }),
        part.box([0.66, 0.02, 0.012], { at: [DESK_X, 1.78, WALL_T / 2 + 0.016], color: WOOD_DARK, visualOnly: true }),
        part.box([0.8, 0.04, 0.06], { at: [DESK_X, 1.46, WALL_T / 2 + 0.03], color: '#c9c1b2', visualOnly: true }),
      ],
    });
    const fenceX0 = HINGE_X + 0.005 + POST_W;
    r.body({
      name: 'fence', at: [0, 0, ZF], fixed: true, color: WOOD,
      parts: [part.box([SIZE[0] / 2 - fenceX0, 1.2, 0.04], { at: [(fenceX0 + SIZE[0] / 2) / 2, 0.6, 0] })],
    });

    // The latch post, its bracket over the gate's latch stile carrying the bolt magnet, and the bolt's guide.
    const latchPost = r.body({
      name: 'latch post', at: [LATCH_X - POST_W / 2, 0, ZF], fixed: true, color: WOOD_DARK,
      parts: [
        part.box([POST_W, MAGNET_Y - 0.05, POST_W], { at: [0, (MAGNET_Y - 0.05) / 2, 0] }),
        // The bracket: a block on the post's top and an arm out over the stile.
        part.box([0.07, 0.07, POST_W], { at: [-POST_W / 2 + 0.035, MAGNET_Y - 0.015, 0], color: IRON }),
        part.box([BOLT_X + 0.09 - (LATCH_X - POST_W), 0.025, POST_W], { at: [(BOLT_X + 0.09 - (LATCH_X - POST_W)) / 2 - POST_W / 2, MAGNET_Y + 0.0125, 0], color: IRON }),
        // The guide the bolt runs in, drawn only.
        part.box([BOLT_X - BOLT_R - LATCH_X, 0.015, 0.03], { at: [POST_W / 2 + (BOLT_X - BOLT_R - LATCH_X) / 2, BOLT_FOOT + 0.1, 0], color: IRON, visualOnly: true }),
        part.box([2 * BOLT_R + 0.01, 0.015, 0.005], { at: [BOLT_X - (LATCH_X - POST_W / 2), BOLT_FOOT + 0.1, BOLT_R + 0.0025], color: IRON, visualOnly: true }),
        part.box([2 * BOLT_R + 0.01, 0.015, 0.005], { at: [BOLT_X - (LATCH_X - POST_W / 2), BOLT_FOOT + 0.1, -BOLT_R - 0.0025], color: IRON, visualOnly: true }),
      ],
    });
    const boltMagnet = r.electromagnet({ name: 'bolt magnet', at: [BOLT_X, MAGNET_Y, ZF + 0.008], rot: [0, 0, 180], pull: PULL, color: COIL_BASE });
    const bolt = r.body({
      name: 'drop bolt', at: [BOLT_X, BOLT_FOOT, ZF], mass: BOLT_MASS, friction: 0.1, linearDamping: 2,
      parts: [
        part.cylinder(BOLT_R, BOLT_L, { at: [0, BOLT_L / 2, 0], metal: 'iron' }),
        part.cylinder(BOLT_R + 0.004, 0.012, { at: [0, BOLT_L - 0.03, 0], metal: 'iron', visualOnly: true }),
      ],
    });
    r.slide(latchPost, bolt, { name: 'bolt', at: [BOLT_X, BOLT_FOOT, ZF], axis: [0, 1, 0], limits: [0, LIFT], friction: 0.5 });

    // The gate: a five-bar gate, its origin on its hinge's axis, with an iron keeper on its latch stile's top.
    const hingePost = r.body({
      name: 'hinge post', at: [HINGE_X + 0.005 + POST_W / 2, 0, ZF], fixed: true, color: WOOD_DARK,
      parts: [part.box([POST_W, 1.3, POST_W], { at: [0, 0.65, 0] })],
    });
    const span = HINGE_X - (LATCH_X + 0.005); // from the hinge's axis to the gate's free end
    const latchU = -span + STILE / 2; // the latch stile's middle, along the gate from its hinge
    const height = GATE_TOP - GATE_FOOT;
    const rail = ({ y, deep }: { y: number; deep: number }): PartDef => part.box([span - 2 * STILE, deep, 0.035], { at: [-span / 2, y, 0] });
    const keeper: PartDef[] = [
      part.box([STILE, KEEPER_FLOOR - GATE_TOP, 0.06], { at: [latchU, (GATE_TOP + KEEPER_FLOOR) / 2, 0], color: IRON }),
      part.box([STILE, KEEPER_WALL, (0.06 - HOLE) / 2], { at: [latchU, KEEPER_FLOOR + KEEPER_WALL / 2, HOLE / 2 + (0.06 - HOLE) / 4], color: IRON }),
      part.box([STILE, KEEPER_WALL, (0.06 - HOLE) / 2], { at: [latchU, KEEPER_FLOOR + KEEPER_WALL / 2, -HOLE / 2 - (0.06 - HOLE) / 4], color: IRON }),
      part.box([(STILE - HOLE) / 2, KEEPER_WALL, HOLE], { at: [latchU + HOLE / 2 + (STILE - HOLE) / 4, KEEPER_FLOOR + KEEPER_WALL / 2, 0], color: IRON }),
      part.box([(STILE - HOLE) / 2, KEEPER_WALL, HOLE], { at: [latchU - HOLE / 2 - (STILE - HOLE) / 4, KEEPER_FLOOR + KEEPER_WALL / 2, 0], color: IRON }),
    ];
    const brace = trig.atan2(height - 0.2, span - 2 * STILE);
    const gate = r.body({
      name: 'gate', at: [HINGE_X, 0, ZF], mass: GATE_MASS, angularDamping: 1, friction: 0.1, color: GATE_WHITE,
      parts: [
        part.box([STILE, height, GATE_T], { at: [-STILE / 2, GATE_FOOT + height / 2, 0] }),
        part.box([STILE, height, GATE_T], { at: [latchU, GATE_FOOT + height / 2, 0] }),
        rail({ y: GATE_TOP - 0.04, deep: 0.08 }), rail({ y: GATE_FOOT + 0.05, deep: 0.1 }),
        rail({ y: GATE_FOOT + 0.37, deep: 0.07 }), rail({ y: GATE_FOOT + 0.66, deep: 0.07 }),
        part.box([trig.hypot(height - 0.2, span - 2 * STILE), 0.06, 0.03], { at: [-span / 2, GATE_FOOT + height / 2, 0.025], rot: [0, 0, (-brace * 180) / Math.PI] }),
        ...keeper,
      ],
    });
    r.hinge(hingePost, gate, {
      name: 'gate hinge', at: [HINGE_X, GATE_FOOT + height / 2, ZF], axis: [0, -1, 0], limits: [0, OPEN + 0.05],
      notches: { at: [OPEN], hold: GATE_HOLD }, stiffness: 20, damping: 8,
    });
    r.goal(r.outline(gate, { at: [HINGE_X, 0, ZF], rot: [0, -90, 0], angle: 8 }));

    // The terminal board: a panel on the wall, a shelf along its foot on two brackets, eight brass pads along the shelf's
    // front, each with a bar back to the panel that its wire comes down onto.
    r.body({
      name: 'panel', at: [0, 0, 0], fixed: true, color: PANEL,
      parts: [part.box([PANEL_X1 - PANEL_X0, PANEL_Y1 - PANEL_Y0, PANEL_T], { at: [(PANEL_X0 + PANEL_X1) / 2, (PANEL_Y0 + PANEL_Y1) / 2, FACE + PANEL_T / 2] })],
    });
    const shelfX0 = PX[0] - 0.07, shelfX1 = REST_X + 0.07;
    r.body({
      name: 'board', at: [0, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([shelfX1 - shelfX0, 0.04, 0.24], { at: [(shelfX0 + shelfX1) / 2, YB - 0.02, PF + 0.12] }),
        ...[shelfX0 + 0.05, shelfX1 - 0.05].map((x) => part.box([0.03, 0.16, 0.16], { at: [x, YB - 0.12, PF + 0.08], color: WOOD_DARK })),
      ],
    });
    const pads: BodyRef[] = PX.map((x, index) => r.body({
      name: `pad ${index + 1}`, at: [x, YB, PAD_Z], fixed: true, metal: true,
      parts: [
        part.box(PAD, { at: [0, PAD[1] / 2, 0] }),
        part.box([BAR_W, PAD[1], BAR_Z1 - BAR_Z0], { at: [0, PAD[1] / 2, (BAR_Z0 + BAR_Z1) / 2 - PAD_Z] }),
      ],
    }));
    /** Where a wire comes down onto a pad's bar, at its pair's depth out from the panel. */
    const onPad = ({ pad, depth }: { pad: number; depth: number }): [BodyRef, Vec3] => [pads[pad], [PX[pad], YB + PAD[1], PF + depth]];

    // The two links, lying as found on the shelf past the last pad, clear of every pad.
    REST_Z.forEach((z, index) => r.body({
      name: `link ${index + 1}`, at: [REST_X, YB + LINK[1] / 2 + 0.0005, z], mass: 0.2, carry: true, metal: 'copper', parts: [part.box(LINK)],
    }));

    // The line lamp, on the base of its glass case.
    const lamp = r.bulb({ name: 'line lamp', at: [LAMP_X, LAMP_Y, LAMP_Z] });
    glassCase(r, { name: 'lamp case', at: [LAMP_X, LAMP_Y, PF], size: [0.22, 0.18, 0.13], base: 0.025 });

    // The relay: a coil, pole up, under an iron armature on a pivot, counterweighted to lift, with a brass contact at its
    // far end over a fixed one; all on the base of a glass case.
    const coil = r.electromagnet({ name: 'relay coil', at: [RELAY_X, YR, RELAY_Z], pull: PULL, color: COIL_BASE });
    const face = coil.pole[1];
    const pivot: Vec3 = [RELAY_X - 0.08, face + 0.013, coil.pole[2]];
    const relayPost = r.box({ name: 'relay post', at: [pivot[0], (YR + pivot[1]) / 2, pivot[2] - 0.04], size: [0.02, pivot[1] - YR, 0.02], fixed: true, color: IRON });
    const armature = r.body({
      name: 'armature', at: pivot, mass: 0.2,
      parts: [
        part.box([0.2, 0.01, 0.04], { at: [0.1, 0, 0], metal: 'iron' }),
        part.box([0.02, 0.02, 0.03], { at: [0.19, -0.015, 0], metal: true }),
        part.box([0.06, 0.06, 0.05], { at: [-0.07, 0, 0], color: IRON }),
        part.box([0.05, 0.01, 0.02], { at: [-0.025, 0, 0], color: IRON }),
      ],
    });
    r.hinge(relayPost, armature, { name: 'relay', at: pivot, axis: [0, 0, 1], limits: [deg(-12), 0], friction: 0.05 });
    const contact = r.box({ name: 'relay contact', at: [RELAY_X + 0.11, (YR + face - 0.024) / 2, coil.pole[2]], size: [0.03, face - 0.024 - YR, 0.03], fixed: true, metal: true });
    glassCase(r, { name: 'relay case', at: [RELAY_X - 0.025, YR, PF], size: [0.36, 0.2, 0.145], base: 0.03 });

    // The local cell, in a box with a glass front.
    cellBox(r, { name: 'local cell box', at: [LOCAL_X, LOCAL_Y, PF], size: [0.26, 0.11, 0.12] });
    const localCell = r.battery({ name: 'local cell', at: [LOCAL_X, LOCAL_Y + 0.046, PF + 0.06], rot: [0, 180, 0] });

    // The signal desk, and the key on it: a knife switch, its blade raised out of its jaw.
    r.body({
      name: 'desk', at: [DESK_X, 0, 0], fixed: true, color: WOOD,
      parts: [
        part.box([0.8, 0.04, 0.5], { at: [0, DESK_TOP - 0.02, FACE + 0.25] }),
        ...[-0.36, 0.36].map((x) => part.box([0.05, DESK_TOP - 0.04, 0.45], { at: [x, (DESK_TOP - 0.04) / 2, FACE + 0.25], color: WOOD_DARK })),
      ],
    });
    const clip = r.box({ name: 'key clip', at: [KEY_X, DESK_TOP + 0.035, KEY_Z], size: [0.04, 0.07, 0.04], fixed: true, metal: true });
    const jaw = r.box({ name: 'key jaw', at: [KEY_X + 0.25, DESK_TOP + 0.03, KEY_Z], size: [0.04, 0.06, 0.04], fixed: true, metal: 'copper' });
    const keyPivot: Vec3 = [KEY_X, DESK_TOP + 0.065, KEY_Z];
    const blade = r.body({
      name: 'key blade', at: keyPivot, rot: [0, 0, 60], mass: 0.2, color: BLACK,
      parts: [part.box([0.27, 0.01, 0.024], { at: [0.125, 0, 0], metal: true }), part.box([0.05, 0.03, 0.03], { at: [0.27, 0.01, 0] })],
    });
    r.hinge(clip, blade, { name: 'key hinge', at: keyPivot, axis: [0, 0, 1], stops: [0, deg(-60)], handle: { name: 'key', at: [0.2, 0.005, 0], look: 'lift' } });
    // The line cell, in its box on the panel, + to the left.
    cellBox(r, { name: 'line cell box', at: [LINE_X, LINE_Y, PF], size: [0.26, 0.11, 0.12] });
    const lineCell = r.battery({ name: 'line cell', at: [LINE_X, LINE_Y + 0.046, PF + 0.06], rot: [0, 180, 0] });

    // The wires. The line: the line cell's + out to the key on the desk and back to the lamp, and the cell's - and the
    // lamp's other post down to the board.
    const [lineLeft, lineRight] = padsOf({ pads: v.pads, kind: 'L' });
    const [boltLeft, boltRight] = padsOf({ pads: v.pads, kind: 'B' });
    const [relayLeft, relayRight] = padsOf({ pads: v.pads, kind: 'R' });
    wire({ from: lineCell.plus, to: [clip, [KEY_X, DESK_TOP + 0.05, KEY_Z - 0.02]], color: RED, sag: 0.08 });
    wire({ from: [jaw, [KEY_X + 0.25, DESK_TOP + 0.05, KEY_Z - 0.02]], to: lamp.a, color: RED, sag: 0.08 });
    wire({ from: lineCell.minus, to: onPad({ pad: lineLeft, depth: LAND.line }), color: RED, sag: 0.02 });
    wire({ from: lamp.b, to: onPad({ pad: lineRight, depth: LAND.line }), color: RED, sag: 0.02 });
    // The bolt magnet's coil, hung pole down: its left post (b) to the left of its two pads.
    wire({ from: boltMagnet.b, to: onPad({ pad: boltLeft, depth: LAND.bolt }), color: BLUE, sag: 0.03 });
    wire({ from: boltMagnet.a, to: onPad({ pad: boltRight, depth: LAND.bolt }), color: BLUE, sag: 0.03 });
    // The relay's coil.
    wire({ from: coil.a, to: onPad({ pad: relayLeft, depth: LAND.relay }), color: YELLOW, sag: 0.01 });
    wire({ from: coil.b, to: onPad({ pad: relayRight, depth: LAND.relay }), color: YELLOW, sag: 0.01 });
    // The local circuit: the local cell's + to the armature, the relay's contact to the bolt magnet, and back.
    wire({ from: localCell.plus, to: [armature, [pivot[0] + 0.02, pivot[1] + 0.005, pivot[2]]], color: BLACK, sag: 0.02 });
    wire({ from: [contact, [RELAY_X + 0.11, face - 0.04, coil.pole[2] + 0.015]], to: boltMagnet.a, color: BLACK, sag: 0.03 });
    wire({ from: boltMagnet.b, to: localCell.minus, color: BLACK, sag: 0.03 });
  },
});
