//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dock derrick: a round granite block on the floor of a dry dock, a derrick over it whose cord cannot lift it, and a
// canal behind the dock's end wall that a sluice lets in.
//
// The dock is a stone basin standing on the quay, 1.38 m long, 0.66 m across and 1.33 m deep inside, its front glazed,
// a stone ledge against one of its side walls from the end wall to the glass, the block's outline on it. Behind the end
// wall a canal runs the width of the room, glazed along its front either side of the dock, its bed 30 cm over the
// dock's floor and its water standing high. On the end wall's top an iron standard carries the sluice wheel, which
// raises a timber paddle off the culvert's mouth at the foot of the wall by a rack, a quarter turn a click, four
// clicks; opened, the canal runs through the culvert (20 cm, hidden in the masonry) into the dock until the two stand
// level, in 25 to 27 s. Over the dock two iron posts carry a girder, and under it the crab, a carriage on four wheels,
// runs along it, five stops 22.5 cm apart, from the dock's middle to over the middle of either side's ledge, its winch
// drum slung under it with a crank on its front end: an eighth of a turn, 4.7 cm of cord, a click. The cord, a thin
// one that parts at 441 N (45 kg), comes down from the drum to the shackle of the lewis in the block's top, 2 cm
// slack. The block is 36 cm across and 23.6 cm tall, 24 litres of granite, 62 kg.
//
// The crux is Archimedes: a body under water is held up by the weight of the water it pushes aside, so it weighs that
// much less there. In air the block pulls the cord with 608 N, far past its strength; under water, 24 kg lighter, with
// about 370 N, and the cord holds it with 7 kg to spare. So flood the dock first, and the cord that could not lift the
// block lifts it. But the block gets its weight back as it comes out of the water, a kilogram for every centimetre of
// it out, and with 7 cm of it out the cord parts. So it must ride under the water all the way over the ledge's edge:
// lifted high enough to clear the ledge and no higher than the water lets it, carried over, and let down.
//
// The trap is the winch with the dock dry: the first click takes up the slack and the block's weight, and the cord
// parts at once, the block unmoved, until the reset. The second, once the dock is flooded, is winding the block high
// to carry it well clear over the ledge: as its top comes out of the water it gains a kilogram a centimetre, and a
// click over the window the cord parts and the block drops back to the floor. A lift too low only bumps the block
// against the ledge's face: the crab is too weak to drag it there, stops short and goes back to the stop it left, and
// a few more clicks lift the block clear (it slides up the slick face). With the block on the floor the crab moves a
// stop either way; further, the cord draws taut and the crab stalls and goes back a stop.
//
// Variants: which wall the ledge is on, and how high it and the canal stand, and so how deep the dock floods: which
// way the crab goes and how far the block is lifted. In each the water stands 30.7 cm over the ledge once level, so a
// lift has a window of three clicks: its lowest clears the ledge by 2.4 cm (one click less leaves the block 2.3 cm
// short, against the face), its highest leaves 4.9 cm of the block out of the water (the cord at 417 N), and one click
// more has 9.6 cm out (about 465 N), and the cord parts.
//     v0  the ledge on the left wall, 80.2 cm high; the canal at 1.38 m, the dock flooding to 1.11 m: sluice open,
//         winch 18 to 20 clicks (19), crab two stops left, three clicks down.
//     v1  on the right wall, as high, the canal as high: winch 18 to 20 (19), crab two stops right.
//     v2  on the left wall, 94.4 cm; the canal at 1.54 m, flooding to 1.25 m: winch 21 to 23 (22), crab two left.
// A player tells them apart by looking: at which wall the ledge stands on and how high, at the canal's water through
// its glass (16 cm higher in v2 before the flood, 14 after), and, once flooded, at the dock's water over the ledge; or
// by trying, cheaply: too low a lift bumps the ledge and the crab stops, and the cord parting shows how high is too
// high, at the cost of a reset. No answer opens another: v0's and v1's lift alike and carry the block to opposite
// walls, each where the other has no ledge; v2's window (21 to 23) stands over theirs (18 to 20), so its 22 clicks
// part their cord, which parts at 21, and their 19 leave the block against its ledge, which needs 21 (v1's goes right
// besides, where v2 has none). The goal, the notes, the block, the cord, the winch, the crab and the sluice are the
// same in all three.
//
// Engine notes.
// - The block is round: hung from one cord, a box that bumps the ledge's face spins about the cord and hangs turned 90
//   degrees, which no outline takes; a round block looks the same turned any way about its axis.
//   The cord is tied 5 cm over its middle: tied at the middle a hung body is neutral and a bump leaves it tilted; tied
//   at its top, with the crab off to one side, a pull could tip the dry block on its edge before it parts, by the
//   statics (tied 5 cm over the middle it takes 14% more pull than the cord has, and the block slides first). Linear
//   damping 1 and angular 3 (besides the water's drag) settle a swing within a crab's move.
// - A block resting on the floor under water creeps sideways, always to the left, about 0.4 mm a second here (1.5 for
//   an undamped box): the water's lift and drag go in as impulses at the step's start. After three minutes it stands
//   8 cm off (or against the left ledge's face, 5 cm off), and it keeps going: in v1, whose ledge is on the right, it
//   reaches the cord's slack at about 27 cm after ten minutes and stops there. The first lift draws it back under the
//   crab, and the answer still works however long it has drifted.
// - The block (friction 0.2) and the ledge (0.2) are slick, and the crab weak (30 N) and slow (damping 3000): against a
//   rough face a block the crab holds there jams and the cord hovers round its strength, 400 to 445 N, parting or not
//   as it happens; and a crab strong enough to hold its stop while the winch draws the block up the ledge's face lets a
//   block wound from below come up over the edge. The weak one is
//   drawn back over the block instead, and with the block on the floor it stalls where the cord draws taut, the cord
//   at 371 N at most; at damping 1500 it coasts into the taut cord over the dry block and holds it past its strength
//   for five steps, one short of parting, and now and then six.
// - The slack is 2 cm, enough for the block resting and for the crab's first stop either way. With 6.5 cm, enough for
//   the crab's whole run, the first dry click only takes up slack. The winch pays
//   out nothing from where it starts, for the same reason.
// - A cord parts after six steps past its strength. Each click starts with the winch's motor at its full 48 N m (800 N
//   on the cord) for one step (a Shift click two) while the block takes up its speed; a 500 N winch stays past the
//   cord's strength for three steps on a Shift click, and a stiffer motor for five, too near the six. Taking up the
//   slack once the dock is flooded jerks nothing: the first click takes it up and lifts the block at 403 N, the second
//   at 509 N for a step, and a Shift click from the start at 540 N for two steps, in every variant. A cord kept whole
//   is held past its strength for three steps at most; every wet snap comes with 6.4 to 7.2 cm of the block out of the
//   water.
// - The windows stand high, from 18 clicks up, so the dock is deep.
// - The outline takes the block only within a centimetre of resting on the ledge: at a window's lowest click the block
//   hangs 2.4 cm over it, which the default 3 cm would take as set down.
// - The canal holds just the water for both to stand at the variant's level, the dock's hollow to it less the ledge
//   and the block. The flood keeps the room from resting for 25 to 27 s.
import { defineRoom, intact, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// --- The dock: a stone basin standing on the quay, open on top, glazed in front. x runs along it, left to right; z
// from the back of the room (−) to the player (+). Its floor is F over the quay's.
const F = 0.1;
const DEPTH = 1.333;
const RIM = F + DEPTH;
const DOCK_X = 0.69, DOCK_Z = 0.33; // half its inside, along and across
const DZ = -0.95; // its middle line, where the cord hangs
const SIDE = 0.12, END = 0.16, GLASS = 0.02;
const BACK = DZ - DOCK_Z, FRONT = DZ + DOCK_Z; // its inside faces at the back (the end wall) and the front (the glass)
const OUT_X = DOCK_X + SIDE;

// --- The canal behind the end wall: a stone channel along the back of the room, glazed either side of the dock.
const CANAL_BED = 0.4, CANAL_TOP = DEPTH + 0.26, CANAL_X = 2.7;
const CANAL_FRONT = BACK - END, CANAL_BACK = CANAL_FRONT - 0.8;

// --- The block: a round block of granite, 36 cm across and 23.6 cm tall (24 litres), 62 kg. The cord is tied 5 cm over
// its middle (the lewis's shackle is drawn on its top), so it hangs upright.
const BLOCK_R = 0.18, BLOCK_H = 0.236, BLOCK_MASS = 62;
const TIE = 0.05;
const BLOCK_Y = F + BLOCK_H / 2;

// --- The derrick: two iron posts outside the dock's side walls carry a girder across it; a crab runs along under the
// girder, five stops, and carries the winch: a drum 6 cm in radius, an eighth of a turn (4.7 cm of cord) a click.
const STOPS = [-0.45, -0.225, 0, 0.225, 0.45]; // where the cord hangs at each of the crab's stops
const POST_X = OUT_X + 0.12;
const GIRDER_Y = 2.45, GIRDER_H = 0.14;
const CRAB_Y = GIRDER_Y - GIRDER_H / 2 - 0.07;
const DRUM_R = 0.06, DRUM_Y = 2.21;
const CLICK = Math.PI / 4;
const CLICKS_IN = 26; // from where it starts; it pays out no further
const SLACK = 0.02; // the cord's slack as the room starts
const CORD_STRENGTH = 441; // 45 kg

// --- The sluice: a wheel on the end wall's top turns a pinion that lifts a paddle off the culvert's mouth at the foot
// of the end wall, a quarter turn a click, four clicks.
const SLUICE_X = 0;
const PADDLE_W = 0.3, PADDLE_H = 0.3, PADDLE_LIFT = 0.28;
const CULVERT_BORE = 0.1;

// --- The ledge: a stone step against one side wall, from the end wall to the glass, its edge 4 cm in from where the
// block stands on it.
const LEDGE_EDGE = 0.23;

interface Variant {
  /** The crab's stop over the ledge's middle. */
  stop: number;
  /** The ledge's top, over the dock's floor. */
  top: number;
  /** Where the canal and the dock stand once level (world height): the canal starts with water enough for that. */
  level: number;
}
const VARIANTS: Variant[] = [
  { stop: 0, top: 0.802, level: 1.209 },
  { stop: 4, top: 0.802, level: 1.209 },
  { stop: 0, top: 0.944, level: 1.350 },
];
/** The answer's lift, in clicks, from the start: each in the middle of its window (see the header). */
const LIFTS = [19, 19, 22];

const STONE = '#b9b0a0', COPING = '#9d9384', JOINT = '#8a8174', GRANITE = '#8c9097', IRON = '#4a4f5c', TIMBER = '#9c7552';

/** A box between two corners. */
const span = ({ from, to, ...extra }: { from: Vec3; to: Vec3; color?: string | number; visualOnly?: boolean; clear?: boolean; unlined?: boolean }): PartDef =>
  part.box([Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])],
    { at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2], ...extra });

export default defineRoom<Variant>({
  id: 'dock-derrick',
  number: 230,
  title: 'Dock derrick',
  group: 'Water',
  abilities: ['combined-mechanisms'],
  goal: 'Set the granite block on the ledge in the dock.',
  notes: 'The sluice wheel lifts the paddle off the culvert from the canal, four clicks from shut to open, and the canal runs into the dock until the two stand level. The crab runs along the girder, five stops, and its winch winds the cord in or pays it out, about 5 cm a click. The block is granite, 36 cm across and 24 cm tall, and weighs 62 kg; the cord parts under a pull of about 45 kg.',
  palette: 'harbour',
  size: [6, 3, 5],
  spawn: { at: [0.35, 1.75], look: [0, 1.25, DZ] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => [
    { click: 'sluice', times: 4 },
    { click: 'winch', times: LIFTS[VARIANTS.indexOf(variant)] },
    { click: 'crab', times: variant.stop - 2 },
    { click: 'winch', times: -3 },
  ],
  build(r, variant) {
    // --- The dock and the canal, one body of stone.
    const coursing: PartDef[] = [];
    for (let jointY = 0.3; jointY < RIM - 0.05; jointY += 0.3) {
      coursing.push(span({ from: [-OUT_X, jointY - 0.005, FRONT + GLASS], to: [-DOCK_X, jointY + 0.005, FRONT + GLASS + 0.003], color: JOINT, visualOnly: true, unlined: true }));
      coursing.push(span({ from: [DOCK_X, jointY - 0.005, FRONT + GLASS], to: [OUT_X, jointY + 0.005, FRONT + GLASS + 0.003], color: JOINT, visualOnly: true, unlined: true }));
      for (const sideSign of [-1, 1]) coursing.push(span({ from: [sideSign * OUT_X, jointY - 0.005, CANAL_FRONT], to: [sideSign * (OUT_X + 0.003), jointY + 0.005, FRONT + GLASS], color: JOINT, visualOnly: true, unlined: true }));
    }
    r.body({
      name: 'dock', at: [0, 0, 0], fixed: true, color: STONE, friction: 0.8, parts: [
        span({ from: [-OUT_X, 0, CANAL_FRONT], to: [OUT_X, F, FRONT + GLASS] }),
        span({ from: [-OUT_X, F, CANAL_FRONT], to: [-DOCK_X, RIM, FRONT + GLASS] }),
        span({ from: [DOCK_X, F, CANAL_FRONT], to: [OUT_X, RIM, FRONT + GLASS] }),
        span({ from: [-DOCK_X, F, CANAL_FRONT], to: [DOCK_X, CANAL_TOP, BACK] }),
        // Over the side walls the end wall runs on out to their outer faces, under its coping, closing the canal's front.
        ...[-1, 1].map((sideSign) => span({ from: [sideSign * DOCK_X, RIM, CANAL_FRONT], to: [sideSign * OUT_X, CANAL_TOP, BACK], visualOnly: true })),
        span({ from: [-DOCK_X, F, FRONT], to: [DOCK_X, RIM, FRONT + GLASS], clear: true }),
        // Coping along the side walls' tops, and a stone lintel over the glass.
        span({ from: [-OUT_X - 0.01, RIM, BACK], to: [-DOCK_X + 0.01, RIM + 0.04, FRONT + GLASS + 0.01], color: COPING }),
        span({ from: [DOCK_X - 0.01, RIM, BACK], to: [OUT_X + 0.01, RIM + 0.04, FRONT + GLASS + 0.01], color: COPING }),
        span({ from: [-DOCK_X, RIM, FRONT - 0.005], to: [DOCK_X, RIM + 0.03, FRONT + GLASS + 0.005], color: COPING }),
        span({ from: [-OUT_X - 0.01, CANAL_TOP, CANAL_FRONT - 0.01], to: [OUT_X + 0.01, CANAL_TOP + 0.04, BACK + 0.01], color: COPING }),
        // The canal: its bed, back wall and ends, and glass along its front either side of the dock.
        span({ from: [-CANAL_X - 0.1, 0, CANAL_BACK - 0.1], to: [CANAL_X + 0.1, CANAL_BED, CANAL_FRONT] }),
        span({ from: [-CANAL_X - 0.1, CANAL_BED, CANAL_BACK - 0.1], to: [CANAL_X + 0.1, CANAL_TOP, CANAL_BACK] }),
        span({ from: [-CANAL_X - 0.1, CANAL_BED, CANAL_BACK], to: [-CANAL_X, CANAL_TOP, CANAL_FRONT] }),
        span({ from: [CANAL_X, CANAL_BED, CANAL_BACK], to: [CANAL_X + 0.1, CANAL_TOP, CANAL_FRONT] }),
        span({ from: [-CANAL_X, CANAL_BED, CANAL_FRONT], to: [-OUT_X, CANAL_TOP, CANAL_FRONT + GLASS], clear: true }),
        span({ from: [OUT_X, CANAL_BED, CANAL_FRONT], to: [CANAL_X, CANAL_TOP, CANAL_FRONT + GLASS], clear: true }),
        span({ from: [-CANAL_X - 0.1, CANAL_TOP, CANAL_BACK - 0.1], to: [CANAL_X + 0.1, CANAL_TOP + 0.04, CANAL_BACK], color: COPING }),
        ...[-1, 1].map((sideSign) => span({ from: [sideSign * OUT_X, CANAL_TOP, CANAL_FRONT - 0.005], to: [sideSign * CANAL_X, CANAL_TOP + 0.03, CANAL_FRONT + GLASS + 0.005], color: COPING })),
        ...coursing,
      ],
    });

    // --- The ledge.
    const ledgeX = STOPS[variant.stop], side = Math.sign(ledgeX);
    r.body({
      name: 'ledge', at: [0, 0, 0], fixed: true, color: '#aea493', friction: 0.2, parts: [
        span({ from: [side * DOCK_X, F, BACK], to: [side * LEDGE_EDGE, F + variant.top, FRONT - 0.005] }),
        span({ from: [side * LEDGE_EDGE, F + variant.top - 0.006, BACK], to: [side * (LEDGE_EDGE + 0.004), F + variant.top, FRONT - 0.005], color: COPING, visualOnly: true, unlined: true }),
      ],
    });

    // --- The water. The canal holds what it takes for it and the dock to stand at the variant's level once the sluice
    // has let it through: the dock's hollow to that level, less the ledge and the block, and the canal's own.
    const dock = r.tank({ name: 'dock water', at: [0, F + DEPTH / 2, DZ], size: [2 * DOCK_X, DEPTH, 2 * DOCK_Z], water: 0 });
    const canalLitres = 1000 * ((variant.level - CANAL_BED) * 2 * CANAL_X * (CANAL_FRONT - CANAL_BACK)
      + (variant.level - F) * 2 * DOCK_X * 2 * DOCK_Z - variant.top * (DOCK_X - LEDGE_EDGE) * (2 * DOCK_Z - 0.005) - Math.PI * BLOCK_R * BLOCK_R * BLOCK_H);
    const canal = r.tank({ name: 'canal', at: [0, (CANAL_BED + CANAL_TOP) / 2, (CANAL_FRONT + CANAL_BACK) / 2], size: [2 * CANAL_X, CANAL_TOP - CANAL_BED, CANAL_FRONT - CANAL_BACK], water: canalLitres });

    // --- The sluice: a wheel on an iron standard on the end wall's top, and the paddle it lifts by a rack.
    const wheelAt: Vec3 = [SLUICE_X, CANAL_TOP + 0.24, BACK - END / 2 + 0.05];
    r.body({
      name: 'sluice standard', at: [0, 0, 0], fixed: true, color: IRON, parts: [
        span({ from: [SLUICE_X - 0.07, CANAL_TOP + 0.04, BACK - END / 2 - 0.05], to: [SLUICE_X + 0.07, CANAL_TOP + 0.06, BACK - END / 2 + 0.05] }),
        span({ from: [SLUICE_X - 0.03, CANAL_TOP + 0.06, BACK - END / 2 - 0.03], to: [SLUICE_X + 0.03, wheelAt[1] + 0.03, BACK - END / 2 + 0.03] }),
        // The paddle's guides down the end wall's face.
        span({ from: [SLUICE_X - PADDLE_W / 2 - 0.03, F, BACK], to: [SLUICE_X - PADDLE_W / 2 - 0.005, CANAL_TOP, BACK + 0.04] }),
        span({ from: [SLUICE_X + PADDLE_W / 2 + 0.005, F, BACK], to: [SLUICE_X + PADDLE_W / 2 + 0.03, CANAL_TOP, BACK + 0.04] }),
      ],
    });
    const wheel = r.body({
      name: 'sluice wheel', at: wheelAt, mass: 3, color: IRON, parts: [
        part.cylinder(0.11, 0.02, { rot: [90, 0, 0] }),
        part.cylinder(0.03, 0.06, { at: [0, 0, -0.02], rot: [90, 0, 0], visualOnly: true }),
        ...[0, 60, 120].map((spokeDegrees) => part.box([0.2, 0.015, 0.012], { rot: [0, 0, spokeDegrees], visualOnly: true })),
        part.cylinder(0.015, 0.08, { at: [0, 0.09, 0.05], rot: [90, 0, 0], color: TIMBER, visualOnly: true }),
      ],
    });
    const sluice = r.hinge(r.room, wheel, {
      at: wheelAt, axis: [0, 0, 1], stops: [0, 1, 2, 3, 4].map((clickIndex) => (clickIndex * Math.PI) / 2),
      stiffness: 200, damping: 40, maxForce: 20,
      handle: { name: 'sluice', at: [0, 0.09, 0.09], normal: [0, 0, 1], look: 'crank' },
    });
    const paddleAt: Vec3 = [SLUICE_X, F + PADDLE_H / 2 + 0.002, BACK + 0.02];
    const paddle = r.body({
      name: 'paddle', at: paddleAt, mass: 2, color: TIMBER, parts: [
        part.box([PADDLE_W, PADDLE_H, 0.03]),
        part.box([0.03, CANAL_TOP + 0.2 - paddleAt[1], 0.02], { at: [0, (CANAL_TOP + 0.2 - paddleAt[1]) / 2, 0.01], color: IRON, visualOnly: true }),
      ],
    });
    r.couple(sluice, r.slide(r.room, paddle, { at: paddleAt, axis: [0, 1, 0], limits: [0, PADDLE_LIFT], friction: 0.5 }), PADDLE_LIFT / (2 * Math.PI));
    // The culvert, through the end wall from the canal's bed to the dock's floor.
    r.pipe({
      name: 'culvert', from: [canal, [SLUICE_X, CANAL_BED + 0.12, CANAL_FRONT - 0.03]], to: [dock, [SLUICE_X, F + 0.1, BACK + 0.01]],
      via: [[SLUICE_X, F + 0.1, CANAL_FRONT - 0.03]], bore: CULVERT_BORE,
      valve: { joint: sluice, shut: 0, open: 2 * Math.PI },
    });

    // --- The derrick: the posts and the girder.
    r.body({
      name: 'derrick', at: [0, 0, 0], fixed: true, color: IRON, parts: [
        ...[-1, 1].map((sideSign) => span({ from: [sideSign * POST_X - 0.05, 0, DZ - 0.05], to: [sideSign * POST_X + 0.05, GIRDER_Y + GIRDER_H / 2, DZ + 0.05] })),
        ...[-1, 1].map((sideSign) => span({ from: [sideSign * POST_X - 0.1, 0, DZ - 0.12], to: [sideSign * POST_X + 0.1, 0.03, DZ + 0.12], visualOnly: true })),
        span({ from: [-POST_X - 0.07, GIRDER_Y - GIRDER_H / 2, DZ - 0.015], to: [POST_X + 0.07, GIRDER_Y + GIRDER_H / 2, DZ + 0.015] }),
        span({ from: [-POST_X - 0.07, GIRDER_Y + GIRDER_H / 2 - 0.015, DZ - 0.06], to: [POST_X + 0.07, GIRDER_Y + GIRDER_H / 2, DZ + 0.06] }),
        span({ from: [-POST_X - 0.07, GIRDER_Y - GIRDER_H / 2, DZ - 0.06], to: [POST_X + 0.07, GIRDER_Y - GIRDER_H / 2 + 0.015, DZ + 0.06] }),
      ],
    });

    // --- The crab: a carriage on four wheels running on the girder's bottom flange, the winch drum hung under it on an
    // axle across the dock, a crank on the drum's front end. The cord leaves the drum's right side, over the stop.
    const crabAt: Vec3 = [STOPS[2] - DRUM_R, CRAB_Y, DZ];
    const crab = r.body({
      name: 'crab', at: crabAt, mass: 20, color: 0, parts: [
        part.box([0.26, 0.06, 0.24]),
        ...[-1, 1].map((sideSign) => part.box([0.26, CRAB_Y - DRUM_Y + 0.05, 0.015], { at: [0, (DRUM_Y - CRAB_Y) / 2, sideSign * 0.1], visualOnly: true })),
        ...[-1, 1].map((sideSign) => part.box([0.2, GIRDER_H / 2 + 0.06, 0.012], { at: [0, 0.07, sideSign * 0.08], visualOnly: true })),
        ...[-1, 1].flatMap((sideSign) => [-1, 1].map((endSign) => part.cylinder(0.025, 0.02, { at: [endSign * 0.07, GIRDER_Y - GIRDER_H / 2 + 0.04 - CRAB_Y, sideSign * 0.06], rot: [90, 0, 0], color: IRON, visualOnly: true }))),
      ],
    });
    r.slide(r.room, crab, {
      at: crabAt, axis: [1, 0, 0], stops: STOPS.map((stopX) => stopX - STOPS[2]), start: 2,
      stiffness: 1500, damping: 3000, maxForce: 30,
      handle: { name: 'crab', at: [-0.13, 0, 0.06], normal: [-1, 0, 0], along: [0, 0, 1] },
    });
    const drumAt: Vec3 = [STOPS[2] - DRUM_R, DRUM_Y, DZ];
    const drum = r.body({
      name: 'drum', at: drumAt, mass: 4, color: TIMBER, parts: [
        part.cylinder(DRUM_R, 0.16, { rot: [90, 0, 0] }),
        ...[-1, 1].map((sideSign) => part.cylinder(DRUM_R + 0.025, 0.012, { at: [0, 0, sideSign * 0.085], rot: [90, 0, 0], color: IRON, visualOnly: true })),
        // The crank's arm, on a stub of axle out past the crab's front, so that it turns clear of the crab.
        part.cylinder(0.015, 0.035, { at: [0, 0, 0.11], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.02, 0.1, 0.015], { at: [0, 0.05, 0.13], color: IRON, visualOnly: true }),
        part.cylinder(0.014, 0.07, { at: [0, 0.09, 0.15], rot: [90, 0, 0], color: TIMBER, visualOnly: true }),
      ],
    });
    const winch = r.hinge(crab, drum, {
      at: drumAt, axis: [0, 0, 1], stops: Array.from({ length: CLICKS_IN + 1 }, (_, clickIndex) => clickIndex * CLICK),
      stiffness: 600, damping: 600, maxForce: 48,
      handle: { name: 'winch', at: [0, 0.09, 0.17], normal: [0, 0, 1], look: 'crank' },
    });

    // --- The block, and the cord from the drum to the shackle of the lewis in its top.
    const block = r.body({
      name: 'granite block', at: [STOPS[2], BLOCK_Y, DZ], mass: BLOCK_MASS, color: GRANITE, friction: 0.2, linearDamping: 1, angularDamping: 3, parts: [
        part.cylinder(BLOCK_R, BLOCK_H),
        part.box([0.05, 0.012, 0.03], { at: [0, BLOCK_H / 2 + 0.006, 0], color: IRON, visualOnly: true }),
        part.box([0.012, 0.04, 0.012], { at: [-0.02, BLOCK_H / 2 + 0.02, 0], color: IRON, visualOnly: true }),
        part.box([0.012, 0.04, 0.012], { at: [0.02, BLOCK_H / 2 + 0.02, 0], color: IRON, visualOnly: true }),
        part.box([0.052, 0.012, 0.012], { at: [0, BLOCK_H / 2 + 0.04, 0], color: IRON, visualOnly: true }),
      ],
    });
    const offDrum: Vec3 = [STOPS[2], DRUM_Y, DZ], atLewis: Vec3 = [STOPS[2], BLOCK_Y + TIE, DZ];
    const cord = r.cable({
      name: 'cord', points: [[crab, offDrum], [block, atLewis]], length: offDrum[1] - atLewis[1] + SLACK,
      drum: { joint: winch, radius: DRUM_R }, breaks: CORD_STRENGTH,
    });

    r.goal(r.outline(block, { at: [ledgeX, F + variant.top + BLOCK_H / 2, DZ], vertical: 0.01 }), intact(cord));
  },
});
