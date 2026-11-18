//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pegs, pulley and cargo: a weight drags a crate toward whichever peg a carried pulley block stands on.
//
// Six pegs stand on the floor, each a socket in a plinth 0.4 m square and 13 cm tall, and a gallows stands at the far
// left, a post 2.8 m tall whose arm carries a sheave. A 3 kg crate 0.36 m square and 0.28 m tall, too heavy to lift,
// rests against the far face of the start peg's plinth. A rope runs level, 15 cm up, from the crate through a pulley
// block standing in the start peg's socket, up over the sheave and down to a 2.5 kg weight. The block goes from peg to
// peg, only into a socket, and wherever it stands the weight drags the crate straight toward it until the crate meets
// that peg's plinth: along a row or a column of pegs it meets the face square and stops centred on it, and slantwise it
// stops where it meets, held by the floor's grip. Two flags stand across lanes, each a light leaf on an upright pin on
// a floor post, reaching from the post across the lane, notched standing and swung round, with a stop just behind
// standing: the crate running down the lane from the side its stop is on swings it round, and it stays round; pushed
// the other way, against its stop, it holds. Low rails run beside the lanes, each half a centimetre clear of a crate
// running square down its lane, so only such a crate reaches the flag. An outline marks where the crate must end,
// against a plinth's face. Every pull runs from where the last one left the crate, so each visit has to leave it lined
// up for the next, and where the flags stand decides the order of pegs.
//
// In v0 flag 1 crosses peg A's column between the front row and A, and the crate running away from the player swings it
// round; flag 2 crosses the start peg's own column between the back row and the start peg, and the crate running toward
// the player swings it round. Rails run either side of each lane through its flag, one thin rail between the two lanes
// guarding both, and the outline is against the final peg's left face. The crate starts in the start peg's column but
// on the near side of flag 2, which it swings only running toward the player. Staging: it slides left along the front
// row to the staging plinth. Start: it is pulled slantwise onto the start plinth's left face and stops 11 cm behind its
// centre line, in peg A's column. Peg A: it runs straight away down flag 1's lane onto A's near face. Peg B: right
// along the back row onto B's left face, which puts it in the start peg's column. Start: straight back toward the
// player up flag 2's lane onto the start peg's far face. Final: right along the front row into its outline. Seated on
// the final peg at once, the block draws the crate straight into its outline with both flags standing; seated on peg A
// at once, it drags the crate back along the middle rail into flag 2's lane, where it stops against that flag's back,
// and flag 1 stays up.
//
// Variants: where the flags stand, and so which pegs and in what order. The start peg, the crate, the gallows and the
// weight are the same in all three. v0 and v1 also share the staging and final pegs and flag 2's lane (the start peg's
// own column, swung toward the player), with pegs A and B and the spare peg standing where flag 1 needs them and the
// outline moving in v1; v2 has pegs of its own, none where a peg of v0 or v1 stands, and its answer never uses the
// start peg.
//   v0  flag 1 left of the start peg, swung away     staging, start, A, B, start, final
//   v1  flag 1 right of the start peg, swung away    final, start, B, A, start, staging
//   v2  pegs of its own, back and to the left        staging, A, B, spare, B, final
// v1 is v0's lanes turned over onto the start peg's right, with flag 2's post now on the left of its lane, peg B behind
// the column of the start plinth's right face, peg A at the left of the back row with its right face in the start peg's
// column, the spare peg in front on the right, and the outline against the staging peg's right face. Final: the crate
// slides right along the front row onto the final peg's left face. Start: slantwise onto the start plinth's right face,
// 21 cm behind its centre line, in flag 1's column. Peg B: straight away down flag 1's lane onto B's near face. Peg A:
// left along the back row onto A's right face, in the start peg's column (from B's face a seat on the staging peg does
// the same). Start: down flag 2's lane. Staging: left along the front row into the outline. Its traps are v0's turned
// over: the staging peg at once draws the crate into its outline with both flags standing, peg B at once drags it along
// the middle rail against flag 2's back, and from the start plinth's right face peg A draws it up flag 1's lane,
// swinging the flag, but it stalls against the middle rail 22 cm short of the back row. In v2 the pegs stand back and
// to the left of the start peg: the staging peg on the front row 1.03 m left of the start peg, peg A behind the staging
// plinth's right face, peg B left of A and 20 cm nearer the player than A's near face, the spare peg far behind B's
// right face, and the final peg at the far left, level with B's back face, with the outline against its right face.
// Flag 1 crosses the column from the staging plinth to peg A, on a post right of the lane, and flag 2 the column from
// B's right face back to the spare peg, on a post right of that lane behind A; the crate running away from the player
// swings either round. A rail runs either side of flag 1's lane and one along the right of flag 2's, whose mouth has
// B's plinth on its left. Staging: the crate slides left along the front row onto the staging plinth's right face, in
// flag 1's column. Peg A: straight away up flag 1's lane onto A's near face. Peg B: slantwise, left and a little toward
// the player, onto B's right face, which puts it in flag 2's column. Spare: straight away down flag 2's lane onto the
// spare's near face. Peg B again: slantwise, back toward the player and a little left, onto B's back face, in the final
// peg's row. Final: left into the outline. So B does in v2 what the start peg does in v0 and v1: it is visited twice,
// and each time the crate is pulled slantwise onto one of its side faces, the only way into flag 2's lane and the only
// way into the final peg's row; at A's face and at the spare's no peg stands square with the crate. Its traps: seated
// on peg A, B or the final peg at once, the block drags the crate back against flag 1's post and the end of its lane's
// right rail, and the spare peg is beyond the rope's reach; from the staging plinth the start peg draws the crate
// slantwise onto the start plinth's left face, v0's move, into a column that leads nowhere here, peg B and the final
// peg hold it against the staging plinth, and the spare is still out of reach; from A's face the spare holds it against
// A's plinth, and the start and staging pegs drag it back against the ends of flag 1's rails; from B's right face the
// final peg holds it against B, and the start and staging pegs draw it back past B onto the staging plinth's far face;
// from the spare's face the final peg draws it slantwise onto the final peg's right face 17 cm behind the outline, and
// peg A catches it on the end of flag 2's rail. From A's face the final peg does B's first work at the same cost: it
// draws the crate along A's face and onto B's right face, B's plinth standing in its way.
//
// No variant's route opens another, and no plan opens two variants in fewer seats than their two answers take. v1's
// route needs its pegs A and B, which stand 38 cm from v0's along the same columns, beyond a socket's 12 cm reach:
// played on v0 it is refused there and swings no flag, and v0's on v1 is refused at peg A. v0 and v1 share three pegs,
// but each answer leaves the other's crate on the wrong side of the start peg, and no plan of up to 11 seats opens
// both, where their answers take 12. v2's pegs stand at least 28 cm from every peg of v0 and v1, more than twice a
// socket's 12 cm reach, so no put seats the block in v2 and in another, apart from the start peg, which v2's answer
// never uses: v2's route is refused at every seat on v0 and v1, and theirs on v2 only takes the block off the start
// peg and puts it back. Nor does a seat on the start peg ever help in v2: even with such seats costing nothing there
// is no way into v2 in fewer than its six other seats. So in a plan that opens v2 and another, every seat counts
// toward one of them only. A plan that opens all three costs no less than the three answers, which is trying each in
// turn. A player tells the variants apart by looking: v2 at once, by its pegs standing back and to the left with none
// right of the start peg; v0 and v1 by where flag 1 stands (left of the start peg or right of it) and which way its
// stop faces, which side of its lane flag 2's post stands, where the outline is, and where the spare peg stands. Or
// by trying: a flag pushed against its stop holds and one pushed away from it swings round, so the first run down a
// lane shows which way its flag gives, and the reset puts everything back.
//
// How it is built. In v0 the staging peg stands 1.6 m left of the start peg, so its pull leaves the crate beyond flag
// 1's post: from there a seat on peg A drags it past the post's outer side and flag 1 stays up, so the visit to the
// start peg's side face cannot be skipped. For the same reason the spare peg stands in front of the start peg and to
// its left: from the start, the rope pulls the crate into the start plinth 43 degrees off square, and the floor and the
// plinth hold it. Behind and to the left, its pull would sweep the crate across flag 1 toward its post and swing it
// round, a second way to that flag. The block can be set on another peg while the crate is still running (while the
// block is carried, the crate goes on toward where it was taken from): the crate then turns from wherever it is,
// keeping its speed, and without rails a crate turned toward peg A as it slid past A's column, or curving across it
// toward peg B, swung flag 1 round and saved one or two seats. The rails stop that. A crate turned into a lane from
// across its mouth meets a rail's end or comes in askew unless it is within half a centimetre of square as it enters,
// which a turn gives for one frame at most (one turn onto peg B does it, and the crate then stalls against the middle
// rail, as many seats from the goal as on the route); a crate starting down the lane from rest against a plinth face is
// square to the millimetre. In v0, seated on peg B from the start plinth's side face, the block draws the crate down
// flag 1's lane too, along the middle rail, but the crate stalls against that rail 16 cm short of its end, so peg A
// cannot be skipped. The rails start just behind the front row and just in front of the back row, so crates sliding
// along the rows pass their ends, and the crate is given continuous collision checks so it cannot pass through the thin
// middle rail. The weight hangs so it can rise 1.8 m, enough for every seat of the route and the traps; a peg it cannot
// rise for (the final peg from the back row, say) refuses the block, as the core does for any peg out of the rope's
// reach. A leaf reaches 0.44 m from its pin, to 3 cm short of its lane's centre line, so a square run pushes it with
// the crate's corner 0.29 m out and lets it go at 0.85 rad, past halfway to its second notch at 1.35 rad, which then
// draws it in. The leaves are slick and hinged to their posts, so they never rub them, and they swing over the rails;
// the crate's friction of 0.2 averages 0.45 with the floor, leaving about 11 N of the weight's 24.5 N to swing a leaf
// against its 0.6 N m notch, and the rails are slick. Damping on the crate and weight keeps the crate under about 2
// m/s, so it never tips against a plinth, and the flag posts stand bare on the floor, since a base plate would trip a
// crate sliding past.
//
// In v1 the final peg, 1.03 m right of the start peg rather than 1.6, does the staging peg's work: the crate it leaves
// on its left face stands across flag 1's lane mouth, and a seat on peg B from there catches it on the right rail's
// end. Turned toward peg B as it slides left past B's column, the crate gets square up flag 1's lane in a window of
// three frames, a twentieth of a second, and swings the flag, but then stands on B's face where the route leaves it, as
// many seats from the goal. In v2 peg B stands 20 cm nearer the player than A's face, so the pull from A's face onto
// B's is slantwise, as v0's onto the start plinth is, and draws the crate off A's face as it goes: set as far behind
// the row instead, B drew the crate along A's face, and it came onto B's turned a degree and jammed at the mouth of
// flag 2's lane. B also stands 1 cm left of square with the spare peg, so the crate running down that lane draws clear
// of B's face: square with it, the crate rubbed B's face, came off its corner turned 3 degrees and passed the rail by 6
// mm. Flag 1's left rail stops 30 cm short of A's face so the crate pulled from there toward B passes behind it, and
// flag 2's lane has a rail on its right only, since the run back from the spare peg to B's back face leaves it on the
// left. The spare peg stands 8 cm farther back than the rope reaches from the staging plinth: within reach, it would
// draw the crate from there up flag 1's lane onto A's face, A's plinth standing in its way, and do A's work. v2's runs
// are 0.65 m along the front row, 0.92 m up flag 1's lane, 0.47 m slantwise to B, 1.23 m down flag 2's lane, 0.98 m
// back to B and 0.74 m to the final peg, and with every other pause 2.5 s the shortest pause after each seat that
// always solves is 0.8, 0.9, 0.6, 0.9 and 0.65 s, where v0's longest wants 1.45 s and v1's 1.15 s. Flag 2's post stands
// right of its lane, behind A, so its leaf swung round lies clear of the run back to B.
//
// With the goal's words hidden, only the crate's outline would show what is wanted, and the block seated on the final
// peg at once draws the crate into it with both flags standing and opens nothing, with no sign why. So each flag's leaf
// has a ghost too, swung round into its second notch. A leaf turns about its pin, which is its origin, so its ghost
// judges only how far round it stands: within 38.7 degrees of the notch, half its swing, so past halfway round. Which
// way each flag swings its stop already shows, and the ghosts say nothing of which pegs or in what order.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { SolutionStep } from '../core/types.ts';

// Plan positions are measured from the start peg, x to the right and z toward the player.
const OX = 0.55, OZ = 0.9;
const P = (x: number, z: number): [number, number] => [x + OX, z + OZ];

const PLINTH = 0.4, PLINTH_H = 0.13;
const EYE = 0.15; // the rope runs level at this height, from the crate to the block's eye
const CRATE = 0.36, CRATE_H = 0.28;
const GALLOWS = P(-2.13, -1.03);
const SHEAVE_Y = 2.72; // the gallows sheave's axle, hung under the arm's end
const ARM = 0.34; // the arm reaches this far toward the pegs from the post
const LEAF = 0.41, LEAF_LO = 0.19, LEAF_HI = 0.31;
const DOWN = 1.35;
const RAIL_H = 0.12, RAIL_GAP = 0.005;

// The pegs are named for their parts in v0's route; in v1 the final peg does the staging and the staging peg is last,
// and in v2 the spare peg ends flag 2's lane and peg B is visited twice, as the start peg is in v0.
type Peg = 'start peg' | 'staging peg' | 'peg A' | 'peg B' | 'final peg' | 'spare peg';
type Plan = [number, number];
/** A rail's plan extent, measured from the start peg: x from, x to, z from, z to. */
type Rail = [number, number, number, number];
/**
 * A flag: its post (plan, from the start peg), the way its leaf reaches from the pin across its lane (a unit step along
 * x or z), and the way a crate runs down the lane to swing it round (a unit step across the leaf).
 */
interface Flag { post: Plan; leaf: Plan; swing: Plan }
interface Variant {
  pegs: Record<Peg, Plan>;
  flags: [Flag, Flag];
  rails: Rail[];
  outline: Plan;
  /** The pegs the block goes on, in order. */
  route: Peg[];
}

// How far a rail's inner face stands from its lane's centre line: half the crate and the gap.
const half = CRATE / 2 + RAIL_GAP;

// v0: flag 1 left of the start peg, swung away.
const V0: Variant = (() => {
  const h1 = -0.38, h2 = 0;
  const LANE1: [number, number] = [-1.4, -0.57]; // z extent of flag 1's lane, from just behind the front row
  const LANE2: [number, number] = [-1.55, -0.8]; // and of flag 2's, from just in front of the back row
  return {
    pegs: {
      'start peg': P(0, 0),
      'staging peg': P(-1.6, -0.38),
      'peg A': P(-0.38, -2.16),
      'peg B': P(0.38, -1.78),
      'final peg': P(1.03, -0.38),
      'spare peg': P(-1.0, 0.7),
    },
    flags: [{ post: P(-0.85, -0.81), leaf: [1, 0], swing: [0, -1] }, { post: P(0.47, -1.16), leaf: [-1, 0], swing: [0, 1] }],
    rails: [
      [h1 - half - 0.02, h1 - half, LANE1[0], LANE1[1]],
      [h1 + half, h2 - half, LANE2[0], LANE1[1]],
      [h2 + half, h2 + half + 0.02, LANE2[0], LANE2[1]],
    ],
    outline: P(0.65, -0.38),
    route: ['staging peg', 'start peg', 'peg A', 'peg B', 'start peg', 'final peg'],
  };
})();

// v1: v0's flags and lanes turned over onto the right of the start peg, with pegs A and B and the spare peg turned over
// to serve them; the outline stands against the staging peg's right face.
const V1: Variant = {
  pegs: {
    'start peg': P(0, 0),
    'staging peg': P(-1.6, -0.38),
    'peg A': P(-0.38, -1.78),
    'peg B': P(0.38, -2.16),
    'final peg': P(1.03, -0.38),
    'spare peg': P(1.0, 0.7),
  },
  flags: [{ post: P(0.85, -0.81), leaf: [-1, 0], swing: [0, -1] }, { post: P(-0.47, -1.16), leaf: [1, 0], swing: [0, 1] }],
  rails: V0.rails.map(([fromX, toX, fromZ, toZ]): Rail => [-toX, -fromX, fromZ, toZ]),
  outline: P(-1.22, -0.38),
  route: ['final peg', 'start peg', 'peg B', 'peg A', 'start peg', 'staging peg'],
};

// v2: pegs of its own back and to the left, none of them where a peg of v0 or v1 stands, and the start peg left out of
// the route. Flag 1 crosses the column from the staging plinth to peg A and flag 2 the column from peg B to the spare
// peg, both swung by the crate running away from the player. Peg B is square with the crate neither at A's face nor at
// the spare's: the crate gets into flag 2's lane only by a slantwise pull onto B's right face, and into the final peg's
// row only by another onto B's back face.
const STEP1 = -0.65; // the staging peg's right face: the column of flag 1's lane
const ROW1 = -1.3; // peg A's near face, where flag 1's lane ends
const STEP2 = -1.1; // the column of flag 2's lane, from peg B's right face back to the spare peg
const ROW2 = -2.42; // the spare peg's near face, where flag 2's lane ends
const ROW3 = -1.48; // peg B's back face: the row along to the final peg
const STEP3 = -2.12; // the final peg's right face, where the outline is
const V2: Variant = {
  pegs: {
    'start peg': P(0, 0),
    'staging peg': P(STEP1 - 0.38, -0.38),
    'peg A': P(STEP1, ROW1 - 0.38),
    // 20 cm nearer the player than A's face, so the pull from there is slantwise; and 1 cm further left than square with
    // the spare, so the crate running down flag 2's lane draws clear of B's face instead of rubbing it.
    'peg B': P(STEP2 - 0.39, ROW3 + 0.38),
    // Far enough back that the rope cannot reach it from the staging plinth, where it would draw the crate up flag 1's
    // lane onto A's face and do A's work.
    'spare peg': P(STEP2, ROW2 - 0.38),
    'final peg': P(STEP3 - 0.38, ROW3),
  },
  flags: [
    { post: P(STEP1 + 0.47, -0.8), leaf: [-1, 0], swing: [0, -1] },
    { post: P(STEP2 + 0.47, -1.95), leaf: [-1, 0], swing: [0, -1] },
  ],
  rails: [
    // Flag 1's left rail stops 30 cm short of A's face, so the crate pulled from there toward peg B passes behind it.
    [STEP1 - half - 0.02, STEP1 - half, ROW1 + 0.3, -0.6],
    [STEP1 + half, STEP1 + half + 0.02, ROW1 + 0.25, -0.6],
    // Flag 2's lane has one rail, on its right, from behind where the crate comes onto B's face to the spare's row. B's
    // plinth stands on its left at the mouth, and the run back from the spare to B's back face leaves it on the left.
    [STEP2 + half, STEP2 + half + 0.02, ROW2 + 0.22, ROW1 - 0.25],
  ],
  outline: P(STEP3, ROW3),
  route: ['staging peg', 'peg A', 'peg B', 'spare peg', 'peg B', 'final peg'],
};

const VARIANTS: Variant[] = [V0, V1, V2];

export default defineRoom<Variant>({
  id: 'pegs-pulley-and-cargo',
  number: 151,
  title: 'Pegs, pulley and cargo',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'spatial-cognition', 'planning'],
  goal: 'Knock both flags aside with the crate and leave it in its outline.',
  notes: 'The weight drags the crate straight toward whichever peg the pulley block stands on, until the crate meets that peg\'s plinth; while the block is in hand, the crate runs on toward where it stood. A flag swings round only away from the stop by its pin, and stays round; a crate pushing it the other way is held. The rails let only a crate running square down a lane reach its flag. The rope is only so long: the block will not go on a peg the weight cannot rise far enough for.',
  palette: 'twilight',
  size: [7, 3.2, 7],
  spawn: { at: [OX + 0.65, OZ + 2.1], look: [OX - 0.65, 0.85, OZ - 1.2] },
  variants: VARIANTS,
  solution: (v) => v.route.flatMap((peg): SolutionStep[] => [
    { take: 'pulley block' }, { put: 'pulley block', at: [v.pegs[peg][0], PLINTH_H, v.pegs[peg][1]] },
  ]),
  build(r, v) {
    // The pulley block: a sheave in two cheeks on a pin that drops into a peg's socket. The rope passes through its eye.
    const [sx, sz] = v.pegs['start peg'];
    const block = r.body({
      name: 'pulley block', at: [sx, EYE, sz], mass: 1, carry: true, seatsOnly: true, role: 'worked', friction: 0.5,
      parts: [
        // Solid: the cheeks' outline, from the plinth's top up.
        part.box([0.12, 0.17, 0.08], { at: [0, 0.065, 0] }),
        // Drawn: a sheave between two cheek plates on an axle, a shackle on top, and the pin into the socket.
        part.cylinder(0.065, 0.03, { at: [0, 0.075, 0], rot: [90, 0, 0], visualOnly: true, color: '#d9c38a' }),
        part.box([0.15, 0.17, 0.01], { at: [0, 0.065, 0.022], visualOnly: true }),
        part.box([0.15, 0.17, 0.01], { at: [0, 0.065, -0.022], visualOnly: true }),
        part.cylinder(0.014, 0.07, { at: [0, 0.075, 0], rot: [90, 0, 0], visualOnly: true, color: '#4a4a55' }),
        part.box([0.014, 0.06, 0.06], { at: [0, 0.175, 0], visualOnly: true, color: '#4a4a55' }),
        part.cylinder(0.016, 0.06, { at: [0, -0.03, 0], visualOnly: true, color: '#4a4a55' }),
      ],
    });

    for (const [name, [x, z]] of Object.entries(v.pegs)) {
      const plinth = r.body({
        name: `${name} plinth`, at: [x, PLINTH_H / 2, z], fixed: true, friction: 0.6,
        parts: [
          part.box([PLINTH, PLINTH_H, PLINTH]),
          // The socket: an iron collar round a dark hole.
          part.cylinder(0.04, 0.012, { at: [0, PLINTH_H / 2 + 0.006, 0], visualOnly: true, color: '#4a4a55' }),
          part.cylinder(0.022, 0.004, { at: [0, PLINTH_H / 2 + 0.013, 0], visualOnly: true, color: '#1d1b24' }),
        ],
      });
      r.seat({ name, body: plinth, at: [x, EYE, z], accepts: [block], attach: 'hinge', axis: [0, 1, 0], holding: name === 'start peg' ? block : undefined });
    }

    // The crate, pressed against the start peg's far face.
    const crateAt = P(0, -0.38);
    const crate = r.body({
      name: 'crate', at: [crateAt[0], CRATE_H / 2, crateAt[1]], mass: 3, friction: 0.2, restitution: 0, linearDamping: 0.5, angularDamping: 2, ccd: true,
      color: '#b48a5a',
      parts: [
        part.box([CRATE, CRATE_H, CRATE]),
        // Drawn: battens round its sides.
        ...[-1, 1].map((sgn) => part.box([CRATE + 0.008, 0.04, CRATE + 0.008], { at: [0, sgn * (CRATE_H / 2 - 0.03), 0], visualOnly: true, color: '#8d6a43' })),
      ],
    });

    // The gallows: a post with an arm reaching toward the pegs, and a sheave hanging under its end.
    const [gx, gz] = GALLOWS;
    r.body({
      name: 'gallows', at: [gx, 0, gz], fixed: true,
      parts: [
        part.box([0.4, 0.04, 0.4], { at: [0, 0.02, 0] }),
        part.box([0.12, 2.8, 0.12], { at: [0, 1.4, 0] }),
        part.box([ARM + 0.12, 0.08, 0.1], { at: [ARM / 2, 2.84, 0] }),
        part.box([0.04, 0.3, 0.06], { at: [0.11, 2.68, 0], rot: [0, 0, 45], visualOnly: true }),
        part.box([0.02, 0.1, 0.05], { at: [ARM, 2.76, 0], visualOnly: true }),
        part.cylinder(0.06, 0.03, { at: [ARM, SHEAVE_Y, 0], rot: [90, 0, 0], visualOnly: true, color: '#d9c38a' }),
      ],
    });
    const near: Vec3 = [gx + ARM + 0.042, SHEAVE_Y + 0.042, gz];
    const top: Vec3 = [gx + ARM, SHEAVE_Y + 0.06, gz];
    const far: Vec3 = [gx + ARM - 0.06, SHEAVE_Y, gz];
    const WEIGHT_TOP = 0.88;
    const weight = r.body({
      name: 'weight', at: [far[0], WEIGHT_TOP - 0.09, far[2]], mass: 2.5, restitution: 0, linearDamping: 0.5, angularDamping: 2, color: '#4a4a55',
      parts: [part.box([0.13, 0.18, 0.13])],
    });
    r.cable({
      points: [
        [crate, [crateAt[0], EYE, crateAt[1]]],
        [block, [sx, EYE, sz]],
        [r.room, near], [r.room, top], [r.room, far],
        [weight, [far[0], WEIGHT_TOP, far[2]]],
      ],
    });

    // The flags: a light leaf on an upright pin on a floor post beside a lane, reaching across it, notched standing
    // and swung round, with a stop just behind standing. A turn of `sign` swings the leaf's end the way the crate runs,
    // away from the stop (a positive turn moves the end of a leaf reaching along (x, z) toward (z, -x)).
    const flag = (name: string, { post: [x, z], leaf: [leafX, leafZ], swing: [swingX, swingZ] }: Flag) => {
      const sign = leafZ * swingX - leafX * swingZ > 0 ? 1 : -1;
      // A box so long along the leaf, so tall, and so thick across it.
      const sized = ({ along, height, thick }: { along: number; height: number; thick: number }): Vec3 =>
        (leafX !== 0 ? [along, height, thick] : [thick, height, along]);
      // A point so far out along the leaf from its pin, at a height.
      const outAlong = ({ distance, height }: { distance: number; height: number }): Vec3 => [leafX * distance, height, leafZ * distance];
      const post = r.body({
        name: `${name} post`, at: [x, 0, z], fixed: true, color: '#5b5670',
        parts: [
          part.box([0.06, 0.42, 0.06], { at: [0, 0.21, 0] }),
          // Drawn: the stop, a lug beside the leaf's root, on the side the crate comes from, that it rests against as it
          // stands.
          part.box(sized({ along: 0.05, height: 0.08, thick: 0.025 }), {
            at: [leafX * 0.055 - swingX * 0.028, (LEAF_LO + LEAF_HI) / 2, leafZ * 0.055 - swingZ * 0.028], visualOnly: true,
          }),
        ],
      });
      const mid = (LEAF_LO + LEAF_HI) / 2, h = LEAF_HI - LEAF_LO;
      const leaf = r.body({
        name, at: [x, mid, z], mass: 0.3, friction: 0, restitution: 0, angularDamping: 1, color: '#f2eee6',
        parts: [
          part.box(sized({ along: LEAF, height: h, thick: 0.03 }), { at: outAlong({ distance: 0.03 + LEAF / 2, height: 0 }) }),
          // Drawn: red bands across the leaf, and a red banner over its end.
          ...[0.12, 0.28].map((band) => part.box(sized({ along: 0.07, height: h + 0.004, thick: 0.034 }), {
            at: outAlong({ distance: 0.03 + band, height: 0 }), visualOnly: true, color: '#d8574a',
          })),
          part.box([0.012, 0.13, 0.012], { at: outAlong({ distance: 0.03 + LEAF - 0.01, height: h / 2 + 0.065 }), visualOnly: true, color: '#5b5670' }),
          part.box(sized({ along: 0.2, height: 0.1, thick: 0.008 }), {
            at: outAlong({ distance: 0.03 + LEAF - 0.11, height: h / 2 + 0.075 }), visualOnly: true, color: '#d8574a',
          }),
        ],
      });
      r.hinge(post, leaf, {
        at: [x, mid, z], axis: [0, 1, 0], limits: sign > 0 ? [-0.05, 1.4] : [-1.4, 0.05], notches: { at: [0, sign * DOWN], hold: 0.6 },
      });
      return { leaf, pinAt: [x, mid, z] as Vec3, sign };
    };
    const f1 = flag('flag 1', v.flags[0]);
    const f2 = flag('flag 2', v.flags[1]);

    // The lanes: low rails beside the flags' lanes, each RAIL_GAP clear of a crate running square down its lane, so only
    // such a crate gets through to its flag. In v0 and v1 one thin rail between the two lanes guards both.
    const rail = ([x0, x1, z0, z1]: Rail) => {
      const [ax, az] = P((x0 + x1) / 2, (z0 + z1) / 2);
      return part.box([x1 - x0, RAIL_H, z1 - z0], { at: [ax - OX, RAIL_H / 2, az - OZ] });
    };
    r.body({
      name: 'lane rails', at: [OX, 0, OZ], fixed: true, friction: 0, color: '#8a84a8',
      parts: v.rails.map(rail),
    });

    // The crate in its outline, and each flag's leaf in a ghost of it swung round into its second notch, taken within
    // half its swing: past halfway round.
    const outlineAt = v.outline;
    const swungRound = ({ leaf, pinAt, sign }: { leaf: typeof f1.leaf; pinAt: Vec3; sign: number }) =>
      r.outline(leaf, { at: pinAt, rot: [0, (sign * DOWN * 180) / Math.PI, 0], angle: (DOWN / 2) * 180 / Math.PI });
    r.goal(
      r.outline(crate, { at: [outlineAt[0], CRATE_H / 2, outlineAt[1]] }),
      swungRound(f1),
      swungRound(f2),
    );
  },
});
