//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Loading bay hoist: a stone landing with two bays cut into its front under a hatch, a crate in one bay and another on
// a flap over the other, and a hoist whose winch winds all its ropes on one drum.
//
// The landing stands 1 m high across the back of the room; the player stays in the yard in front of it. Two bays, each
// 0.77 m across and 0.8 m deep, are cut into its front either side of a stone pier, open to the yard, and over them the
// hatch in the deck. Crate A (40 kg, light oak, 0.46 by 0.55 by 0.46 m) stands on the floor of the left bay under the
// cover: a timber plate riding four iron rods at the hatch's corners, sprung down onto the hatch by a coil spring round
// each rod, with a hole in its middle for the rope and battens underneath that frame A's lid. Crate B (50 kg, dark oak
// bound in iron, 0.56 by 0.42 by 0.56 m) stands on the flap over the right bay, a chock nailed to the flap against its
// outer side: the flap is hinged at its outer edge, its inner edge resting on an iron bolt that slides out of the pier,
// a T-handle on the bolt's front end. A beam on two posts over the hatch carries one head sheave over A's bay and three
// over B's flap. From the one over A's bay a rope comes down through the cover's hole to an iron hook hanging just over
// A's ring; from the three over the flap three ropes come down to three hooks hanging in a slanting row beside and in
// front of B's ring, the inner (nearest the pier), the middle and the outer. All four ropes run along under the beam to
// sheaves beside the top of the right post and down to the winch in the yard below it, each wound on its own length of
// the winch's one drum and leaving the drum from its left side or its right: two ropes that leave from opposite sides
// go opposite ways, as one hook goes up the other comes down, and two that leave from the same side go together. Each
// stop of the crank winds 5 cm, and the winch pulls at most 40 kg. On the floor to the left stand an open box with six
// iron discs in it (3 kg each; the box 2 kg) and a sandbag (2.5 kg); the box hangs by its bail and the sandbag by the
// loop at its neck on a hook's mouth. The left post has an iron peg to hang crate A's hook on out of the way, and the
// right post three, one for each of B's. The goal: crate A up into its outline in the hatch, its foot level with the
// deck, and crate B down into its outline on its bay's floor.
//
// The crux: the crate that has to come down is the counterweight for the one that has to go up. With crate A on its
// hook and crate B on the one of its three hooks whose rope is wound against A's, the bolt drawn so that B hangs, the
// winch lifts only the difference, and both errands are one: twenty stops of the crank (four Shift-clicks) bring B down
// onto its bay's floor and A up through the hatch, pushing the cover up its rods, into its outline. Five actions and
// four Shift-clicks. The winch holds the hanging pair, so the swap goes only as it is cranked, and it ends at the
// drum's last stop, where B meets the floor. The other two of B's hooks are wound with A's and ride up with it, 4 kg
// the winch lifts too.
//
// The box: two jobs, one at a time. Crate B is on a flap over its bay and a bolt holds the flap: draw it and B drops
// into its bay, into its outline (it lands 10 cm off its middle; the outline takes 16). That is the order trap, and the
// obvious first move: nothing heavy is left up top. Crate A then on its hook, the winch strains and stalls (40 kg
// against A, its hook and the two hooks wound with it, 46), and nothing else in the room comes near what A weighs: only
// B did.
//   The decoy, with its near miss: counterweight on the hook wound against A's, now hanging over the open half of the
// hatch. The box goes on that hook (it could not while B stood under it: it would have to stand inside B) and the discs
// go in it. The box alone does not do it, nor does the sandbag on the hook alone. With one disc the winch lifts A up
// under the cover, 38 cm, and stops: the cover is sprung, and A must push it up its rods, harder the higher it goes.
// Each further disc lifts it 5 cm more (the cover 1.8, 6.8, 11.8, 16.8 and 21.7 cm up with two to six discs; the
// crank's stops round it), and with all six A's middle stays 37.5 cm under its outline's. The cover presses back up to
// 24 kg at 45 cm and gives way beyond, which B with the winch far passes, and the discs, the box, the sandbag and the
// winch together do not reach.
//   The decoy piece: the sandbag. Light, and visibly so, sand in a small sack: on the hook alone it lifts nothing; in
// the box it adds half a disc, less than a stop.
//   The false insight: use B's weight, but the long way round, to raise the box as a counterweight and then let the box
// lift A. The box on A's hook (raised a little first, so it hangs clear of A) and B on the hook wound against it, B
// lowered: the box goes up through the hatch with the cover riding on it. But now the weight is up on A's own rope. The
// rope that could carry A hangs at the bottom of B's bay; its hook does not reach A's ring (A's ring takes only the
// hook whose rope comes down into its bay), and cranking back would have to lift B. "Both crates on one hook" cannot be
// built: neither crate can be carried or stacked. The nearest, B hung on A's rope, swings B down onto its bay's floor
// on the slant and leaves A where it is.
//   The order trap the other way: B hooked alone and let down. B is heavier than the winch can hold, so it runs down
// and lands in its bay, and A's empty hook goes up into the hatch, a metre over A's ring. To bring it back down the
// winch must lift B, which it cannot.
//
// Variants: which of crate B's three ropes is wound against crate A's, and which side of the drum A's rope leaves from.
// The landing, the bays, the hatch, the winch, the crates, the hooks, the box, the discs, the sandbag, the goal and the
// notes are the same in all three; only where the four ropes leave the drum differs.
//   v0  A's rope and the inner and outer hooks' leave the drum's left side, the middle hook's its right. A left click
//       raises A's hook.
//   v1  A's rope and the inner and middle hooks' leave the right side, the outer hook's the left. A right click raises
//       A's hook.
//   v2  A's rope and the middle and outer hooks' leave the left side, the inner hook's the right. A left click raises
//       A's hook.
// Each is answered by A's hook into A's ring, B's hook wound against it into B's ring (the middle, the outer, the
// inner), the bolt, and twenty stops the way that raises A. The wrong hook in B's ring costs a reset: when the bolt is
// drawn B hangs on a rope wound with A's, which pays A's out as B goes down instead of taking it in; B (52 kg with the
// hook) outweighs the winch and the one hook wound the other way, runs down and lands in its bay, and A stays on its
// floor. Nothing undoes it. B can change hooks only where it rests, on its bay's floor, and the hook wound against A's
// was wound up a metre as B ran down; to pay it out again the drum must wind in the others, and the wrong hook, taken
// from B's ring, goes only into a seat that holds its rope, a metre and a half later at most, with the right hook still
// half a metre over B's ring. Lifting B on the wrong hook takes a counterweight on the right one, which hangs over B
// and meets it on the way up, and B cannot leave its hook while it hangs. The crank, by contrast, is free to try: wound
// the wrong way with the right hooks in, the winch would have to lift B, and stalls. A player tells the variants apart
// by looking, at which side of the drum each rope leaves and the colour of its turns there, which is the colour of
// the band on its hook (the ropes' runs are too close together up the post and along the beam to be followed), or by
// trying before B is hooked: a click of the crank takes up every rope wound one way, raising its hook, and pays out
// the others, whose hooks drop a couple of centimetres onto what is under them and hang slack; the one of B's that
// does the other from A's is the one.
//
// Why it is built so. Nothing in the game climbs, so the landing is a loading dock the player stands in front of, a
// metre up, with its deck, crate B and B's ring in plain view, and the bays open to the yard so crate A and its ring
// are too. A counterweight hung over a pulley has nothing to resist it but the load: the swap would run whenever B was
// let go, and the decoy would be all or nothing, discs that do nothing until enough of them lift A all the way. So the
// ropes are wound on the winch's one drum, as a mine's double-drum winder winds its two cages: the winch lifts the
// difference and holds the pair, and the end of the swap is the drum's last stop. With two ropes, one over each bay,
// the hookup would be forced and only the crank's way would vary, a free stall to try both ways; with three hooks over
// the flap to choose from, the choice is made before the bolt, and once B hangs it cannot be made again. The three hang
// in a slanting row so that each is seen from the yard, each rope runs along the beam on its own line, and a hook goes
// into B's ring past the other two (turned there, its mouth clear of theirs), with B hanging at most 7.8 cm off its
// ring's line. The two hooks that ride up with A are why the winch pulls 40 kg rather than 36, which keeps the balance
// it would have without them, and crate B alone supplies the counterweight A needs, 29.5 kg past the winch, where the
// box, the discs and the sandbag together are 22.5. And the near miss needs a resistance that grows as A rises: the
// sprung cover is it. A hinged trapdoor would not do: lifted from below it rides on the crate's corner nearest its
// hinge, a short lever that wanders as the crate is pushed sideways. The cover rides its rods straight up on A's whole
// lid. It presses back like a spring only so far and then gives (a notch, `hold` 24 kg at 45 cm), so that what stops
// the discs does not stop B; and it springs back down when nothing holds it up, so that the false insight's box, which
// props it open on the way up, leaves nothing open behind it. Its battens frame A's lid, 1.5 cm clear: a crate hung
// from one ring and pressed from above turns slowly where nothing squares it, 20 degrees in a minute, past the
// outline's 12. Its four coil springs are drawn, hair-light, so the cover is seen to be sprung. B stands on a flap so
// that it can hang at all: on the deck it could not; the chock is there because B left standing on the bare flap would
// creep toward the hinge, 2.7 mm a minute. The box hangs 22 cm under its hook so that, loaded to the full and wound
// down, it stops short of B on the bay's floor, where B always is by then, and the cover is what stops the decoy. The
// hooks go only into seats (the rings, the box and sandbag in their mouths, the pegs): set down loose, a hook's rope
// would be drawn through the stone; and there is a peg for each hook, in its reach, so a hook taken with nowhere else
// to go can always be put somewhere.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

// The room and the landing: a stone dock across the back, its deck D high, its front face at ZF, with two bays cut
// into the front under a hatch in the deck, one each side of a stone pier.
const SIZE: Vec3 = [6.6, 3.3, 5.6];
const BACK = -SIZE[2] / 2;
const D = 1.0; // the deck
const ZF = -1.2; // the dock's front face
const BAY = 0.8; // the bays' depth, and the hatch's
const ZH = ZF - BAY / 2; // the hatch's middle line
const PW = 0.16; // the pier between the bays
const XO = 0.85; // the bays' outer walls
const OPEN = XO - PW / 2; // each half of the hatch, across
const XC = (XO + PW / 2) / 2; // the middle of each bay and of the half of the hatch over it

// The hoist: a beam over the hatch with one head sheave over crate A's bay and three over crate B's flap, and a winch
// in the yard whose one drum winds all four ropes. Each stop of its crank winds STEP of rope; the crates swap places
// in N stops.
const HEAD = 2.95;
const POST = 1.25; // the gantry's posts, either side of the hatch
const R = 0.16; // the drum
const STEP = 0.05;
const N = Math.round(D / STEP);
const DRUM: Vec3 = [POST, 0.72, ZF + 0.45]; // under the right post, in the yard
const WINCH = 40; // the most the winch pulls, in kilograms
const SECTION = 0.14; // each rope's own length of the drum, between flanges
// Each rope's turns on the drum, and a band on its hook, in one colour: crate A's, then B's inner, middle and outer.
// The ropes' runs are all one rope colour, too close together up the post and along the beam to be followed.
const MARKS = ['#d9645f', '#d8b44a', '#a97fc0', '#ece6d6'];

// The crates, and the hooks: each hook's mouth sits EYE over its crate's top when hooked, and its rope is tied to its
// eye TIE over its mouth. Crate A is in the left bay, crate B on the flap over the right.
const A_SIZE: Vec3 = [0.46, 0.55, 0.46];
const B_SIZE: Vec3 = [0.56, 0.42, 0.56];
const A_MASS = 40, B_MASS = 50;
const EYE = 0.03, TIE = 0.2;
const XA = -XC, XB = XC;
// Where the crates stand and the ropes come down: each crate in the middle of its bay, crate A under the middle of the
// cover, its rope coming down through the cover's hole onto its ring but running along the beam at LA, behind crate
// B's. Crate B's three hang in a slanting row, ROW apart each way, beside and in front of B's ring and clear of where a
// hook goes into it: from the pier side the inner, the middle and the outer, each a little further toward the yard.
const ZA = ZH, LA = ZH - 0.05, ZB = ZH, ROW = 0.035;

// The cover over crate A's bay rides four guide rods and is sprung down onto the hatch: lifted, it presses back
// harder the higher it is, up to COVER_HOLD at COVER_GIVE, and no harder above.
const COVER_MASS = 1.5, COVER_GIVE = 0.45, COVER_HOLD = 24 * 9.81, COVER_TOP = 0.62;
// The battens framing crate A's lid under the cover: FRAME clear of it all round; each BATTEN wide and deep.
const FRAME = 0.015, BATTEN: [number, number] = [0.02, 0.025];

// The box of iron discs and the sandbag.
const BOX_MASS = 2, DISCS = 6, DISC_MASS = 3, SAND_MASS = 2.5;

/** Crate B's three hooks, by where they hang: -1 the inner (nearest the pier), 0 the middle, 1 the outer. */
type Fall = -1 | 0 | 1;
const FALLS: readonly Fall[] = [-1, 0, 1];
const fallName = (k: Fall) => (k < 0 ? 'inner' : k > 0 ? 'outer' : 'middle');

interface Variant {
  /** The side of the drum crate A's rope leaves from (-1 its left, 1 its right). */
  a: 1 | -1;
  /** The one of crate B's three ropes that leaves the drum from the other side; the other two leave from A's side. */
  opp: Fall;
}
const VARIANTS: readonly Variant[] = [
  { a: -1, opp: 0 },
  { a: 1, opp: 1 },
  { a: -1, opp: -1 },
];

/** The side of the drum (-1 left, 1 right) a rope leaves from: crate A's (`k` null) or one of crate B's. */
const leaves = (v: Variant, k: Fall | null): 1 | -1 => (k === null || k !== v.opp ? v.a : (-v.a as 1 | -1));
/**
 * The sign of the drum's turn (about +z, so counter-clockwise seen from the yard, as a left click turns it) that winds
 * in a rope. A rope going up from the drum's right side is carried up, and paid out, as the drum turns
 * counter-clockwise.
 */
const winds = (v: Variant, k: Fall | null): 1 | -1 => (leaves(v, k) > 0 ? -1 : 1);
/** Where each crate's ring takes a hook: the hook's mouth there. */
const RING_A: Vec3 = [XA, A_SIZE[1] + EYE, ZA];
const RING_B: Vec3 = [XB, D + B_SIZE[1] + EYE, ZB];
/** Where each of crate B's hooks hangs to begin with, beside B's ring. */
const fallAt = (k: Fall): Vec3 => [XB + k * ROW, RING_B[1], ZB + (k + 1) * ROW];

export default defineRoom({
  id: 'loading-bay-hoist',
  number: 188,
  title: 'Loading bay hoist',
  group: 'Pulleys and winches',
  abilities: ['out-of-the-box'],
  goal: 'Swap the crates: one up into its outline in the hatch, the other down into its outline in the bay.',
  notes: 'The winch winds all four ropes on its one drum, each wound from the side of the drum it leaves: two ropes that leave from opposite sides go opposite ways, so as one hook goes up the other comes down, and two that leave from the same side go together. The winch pulls only so hard. The cover over one bay is sprung down onto the hatch; the flap over the other rests on a bolt. The box, the iron discs and the sandbag can be carried; the box and the sandbag hang on a hook, a hook goes into a crate\'s ring, and a hook can be hung on a post\'s peg.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0.3, 1.7], look: [-0.1, 1.25, ZH] },
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  solution: (v) => [
    { take: 'hook left' },
    { put: 'hook left', at: RING_A },
    { take: `hook ${fallName(v.opp)}` },
    { put: `hook ${fallName(v.opp)}`, at: RING_B },
    { click: 'bolt', times: 1 },
    { click: 'crank', times: winds(v, null) * N },
  ],
  build(r, v) {
    const a = -1, b = 1;
    const stone = '#c9bfae', timber = '#a37b52', deckWood = '#b89366', iron = '#5d5f66', dark = '#2e2a27', rope = '#c8b48a';

    // The landing. Its deck is planked over the stone; the bays are dark inside.
    const PT = D - 0.09; // the bolt's slot in the pier, under the flap's inner edge, from PT up to PT + 0.04
    const dockParts: PartDef[] = [
      ...[-1, 1].map((s) => part.box([SIZE[0] / 2 - XO, D, ZF - BACK], { at: [s * (SIZE[0] / 2 + XO) / 2, D / 2, (ZF + BACK) / 2] })),
      part.box([2 * XO, D, ZF - BAY - BACK], { at: [0, D / 2, (ZF - BAY + BACK) / 2] }),
      // The pier, full height but for the bolt's slot on crate B's side.
      part.box([PW, PT, BAY], { at: [0, PT / 2, ZH] }),
      part.box([PW, D - PT - 0.04, BAY], { at: [0, (D + PT + 0.04) / 2, ZH] }),
      part.box([PW / 2 + 0.02, 0.04, BAY], { at: [a * (PW / 2 - (PW / 2 + 0.02) / 2), PT + 0.02, ZH] }),
      // Planks on the deck, and a timber strip along its front edge.
      ...[-1, 1].map((s) => part.box([SIZE[0] / 2 - XO - 0.02, 0.012, ZF - BACK - 0.02], { at: [s * (SIZE[0] / 2 + XO) / 2, D + 0.006, (ZF + BACK) / 2], color: deckWood, visualOnly: true })),
      part.box([2 * XO - 0.02, 0.012, ZF - BAY - BACK - 0.02], { at: [0, D + 0.006, (ZF - BAY + BACK) / 2], color: deckWood, visualOnly: true }),
      ...[-1, 1].map((s) => part.box([SIZE[0] / 2 - XO, 0.08, 0.03], { at: [s * (SIZE[0] / 2 + XO) / 2, D - 0.04, ZF + 0.015], color: timber, visualOnly: true })),
      // The bays' dark insides.
      ...[-1, 1].flatMap((s) => [
        part.box([OPEN, D - 0.01, 0.004], { at: [s * XC, D / 2, ZF - BAY + 0.003], color: dark, visualOnly: true, unlined: true }),
        part.box([0.004, D - 0.01, BAY], { at: [s * (XO - 0.003), D / 2, ZH], color: dark, visualOnly: true, unlined: true }),
        part.box([0.004, D - 0.01, BAY], { at: [s * (PW / 2 + 0.003), D / 2, ZH], color: dark, visualOnly: true, unlined: true }),
      ]),
    ];
    const dock = r.body({ name: 'landing', at: [0, 0, 0], fixed: true, color: stone, parts: dockParts });

    // The cover over crate A's bay: a timber plate with a hole for A's rope, riding four iron rods at the hatch's
    // corners, with a coil spring round each above it. Crate A must lift it to come up through the hatch.
    const CX = OPEN - 0.02, CZ = BAY - 0.02, CT = 0.04, HOLE = 0.14, HZ = ZA - ZH;
    const cy = D - CT / 2;
    const rodX = [a * (PW / 2 - 0.035), a * (XO + 0.035)], rodZ = [ZF - 0.035, ZF - BAY + 0.035];
    const ROD_TOP = D + COVER_TOP + 0.12;
    const front = CZ / 2 - (HZ + HOLE / 2), back = CZ / 2 + (HZ - HOLE / 2);
    const cover = r.body({
      name: 'cover', at: [a * XC, cy, ZH], mass: COVER_MASS, color: timber, linearDamping: 0.5, angularDamping: 2,
      parts: [
        part.box([CX, CT, front], { at: [0, 0, CZ / 2 - front / 2] }),
        part.box([CX, CT, back], { at: [0, 0, -CZ / 2 + back / 2] }),
        part.box([(CX - HOLE) / 2, CT, HOLE], { at: [(CX + HOLE) / 4, 0, HZ] }),
        part.box([(CX - HOLE) / 2, CT, HOLE], { at: [-(CX + HOLE) / 4, 0, HZ] }),
        // Battens under it, framing crate A's lid: lifted, A stays square under the cover (a crate hung from its one
        // ring and pressed from above turns slowly where nothing squares it).
        ...[-1, 1].flatMap((e) => [
          part.box([A_SIZE[0] + 2 * FRAME + 2 * BATTEN[0], BATTEN[1], BATTEN[0]], { at: [0, -(CT + BATTEN[1]) / 2, e * (A_SIZE[2] / 2 + FRAME + BATTEN[0] / 2)] }),
          part.box([BATTEN[0], BATTEN[1], A_SIZE[2] + 2 * FRAME], { at: [e * (A_SIZE[0] / 2 + FRAME + BATTEN[0] / 2), -(CT + BATTEN[1]) / 2, 0] }),
        ]),
        // Iron straps across it, and a lug out to each rod with a sleeve round the rod.
        ...[-1, 1].map((e) => part.box([CX + 0.004, 0.006, 0.05], { at: [0, CT / 2 + 0.003, e * 0.25], color: iron, visualOnly: true })),
        ...rodX.flatMap((x) => rodZ.flatMap((z) => {
          const dx = x - a * XC, e = Math.sign(dx);
          return [
            part.box([Math.abs(dx) - CX / 2 + 0.03, 0.02, 0.05], { at: [e * (Math.abs(dx) + CX / 2 - 0.03) / 2, 0, z - ZH], color: iron, visualOnly: true }),
            part.cylinder(0.022, 0.05, { at: [dx, 0, z - ZH], color: iron, visualOnly: true }),
          ];
        })),
      ],
    });
    r.slide(dock, cover, {
      at: [a * XC, cy, ZH], axis: [0, 1, 0], limits: [-0.002, COVER_TOP],
      notches: { at: [0], hold: COVER_HOLD }, stiffness: COVER_HOLD / COVER_GIVE, damping: 150,
    });
    r.body({
      name: 'guide rods', at: [0, 0, 0], fixed: true, color: iron,
      parts: rodX.flatMap((x) => rodZ.flatMap((z) => [
        part.cylinder(0.01, ROD_TOP - D, { at: [x, (ROD_TOP + D) / 2, z], visualOnly: true }),
        part.cylinder(0.03, 0.02, { at: [x, ROD_TOP, z], visualOnly: true }),
        // A collar at its foot, standing a little proud of the deck's planks.
        part.cylinder(0.035, 0.02, { at: [x, D + 0.01, z], visualOnly: true }),
      ])),
    });
    // The springs, drawn: each from its rod's cap down to the cover's sleeve. (The cover's notch is the spring that
    // acts; these are as stiff as a hair.)
    for (const x of rodX) for (const z of rodZ) {
      r.spring(dock, cover, { anchorA: [x, ROD_TOP - 0.01, z], anchorB: [x, D + 0.025, z], stiffness: 1e-3, damping: 0 });
    }

    // The flap over crate B's bay: hinged at its outer edge on two iron straps, its inner edge resting on a bolt that
    // slides out of the pier. Drawn back, the bolt leaves the flap to swing down.
    const FX = OPEN, FT = 0.05;
    const flap = r.body({
      name: 'flap', at: [b * XC, D - FT / 2, ZH], mass: 25, color: timber, angularDamping: 0.5,
      parts: [
        part.box([FX - 0.004, FT, BAY - 0.01]),
        ...[-1, 1].map((e) => part.box([FX * 0.6, 0.008, 0.06], { at: [b * FX * 0.2, FT / 2 + 0.004, e * 0.25], color: iron, visualOnly: true })),
        // A chock nailed across it against crate B's outer side: B, left standing on the flap, creeps toward the hinge.
        part.box([0.03, 0.025, 0.5], { at: [b * (B_SIZE[0] / 2 + 0.002 + 0.015), FT / 2 + 0.0125, ZB - ZH], color: '#8a6440' }),
      ],
    });
    r.hinge(dock, flap, { at: [b * XO, D - FT / 2, ZH], axis: [0, 0, b], limits: [-0.01, Math.PI / 2 + 0.05], friction: 0.3 });
    const BOLT_W = 0.05, BOLT_IN = 0.04;
    const boltAt: Vec3 = [b * (PW / 2 + BOLT_IN - BOLT_W / 2), PT + 0.02, ZH];
    const bolt = r.body({
      name: 'bolt', at: boltAt, mass: 40, color: iron, friction: 0.05,
      parts: [
        part.box([BOLT_W, 0.04, BAY - 0.02]),
        part.box([0.03, 0.03, 0.05], { at: [0, 0, BAY / 2 + 0.015] }),
      ],
    });
    r.slide(dock, bolt, {
      at: boltAt, axis: [-b, 0, 0], stops: [0, BOLT_IN + 0.005], maxForce: 800, stiffness: 20000, damping: 3000,
      handle: { name: 'bolt', at: [0, 0, BAY / 2 + 0.042], normal: [0, 0, 1] },
    });

    // The crates: A on the floor of its bay, B on the flap. Each has an iron ring on its lid.
    const crate = (name: string, size: Vec3, at: Vec3, mass: number, wood: string, bands: boolean) => {
      const [sx, sy, sz] = size;
      return r.body({
        name, at, mass, color: wood, angularDamping: 2, linearDamping: 0.3,
        parts: [
          part.box(size),
          ...[-1, 1].map((e) => part.box([sx + 0.008, 0.05, sz + 0.008], { at: [0, e * (sy / 2 - 0.05), 0], color: bands ? iron : '#8a6440', visualOnly: true })),
          ...[-0.25, 0, 0.25].map((t) => part.box([0.006, sy - 0.02, 0.006], { at: [t * sx, 0, sz / 2 + 0.003], color: '#7a5636', visualOnly: true })),
          part.cylinder(0.035, 0.012, { at: [0, sy / 2 + 0.006, 0], color: iron, visualOnly: true }),
          part.box([0.06, 0.04, 0.012], { at: [0, sy / 2 + 0.03, 0], color: iron, visualOnly: true }),
        ],
      });
    };
    const crateA = crate('crate A', A_SIZE, [XA, A_SIZE[1] / 2, ZA], A_MASS, '#c69460', false);
    const crateB = crate('crate B', B_SIZE, [XB, D + B_SIZE[1] / 2, ZB], B_MASS, '#9a6a3e', true);

    // The hooks: crate A's hanging just over its ring, crate B's three in their row beside B's ring, their mouths
    // toward the yard (in B's ring a hook's mouth faces the other way, so that it sits clear of the three). The rope is
    // tied to a hook's eye; its mouth takes a crate's ring, or holds the box or the sandbag by its loop. A hook goes
    // only into a seat: set down loose, its rope would be drawn straight through whatever stone lay between. A band
    // round its shank, drawn only, is the colour of its rope's turns on the drum.
    const hookBody = ({ name, at, rot, mark }: { name: string; at: Vec3; rot: Vec3; mark: string }) => r.body({
      name, at, rot, mass: 2, carry: true, seatsOnly: true, color: iron, angularDamping: 1, linearDamping: 0.3,
      parts: [
        part.box([0.022, TIE - 0.03, 0.022], { at: [0, TIE / 2 + 0.015, 0] }),
        // The shank drawn on down to the bar, which its solid stops 2 cm short of, so the tip does not look to float
        // under the bar.
        part.box([0.022, 0.032, 0.022], { at: [0, 0.016, 0], visualOnly: true }),
        part.box([0.05, 0.022, 0.022], { at: [0.014, 0, 0] }),
        part.box([0.016, 0.045, 0.018], { at: [0.039, 0.018, 0], visualOnly: true }),
        part.cylinder(0.02, 0.012, { at: [0, TIE, 0], rot: [90, 0, 0], visualOnly: true }),
        part.box([0.03, 0.07, 0.03], { at: [0, TIE - 0.065, 0], color: mark, visualOnly: true }),
      ],
    });
    const hookA = hookBody({ name: 'hook left', at: RING_A, rot: [0, 0, 0], mark: MARKS[0] });
    const hooksB = Object.fromEntries(FALLS.map((k, i) => [k, hookBody({ name: `hook ${fallName(k)}`, at: fallAt(k), rot: [0, -90, 0], mark: MARKS[i + 1] })])) as Record<Fall, ReturnType<typeof r.body>>;
    const allHooks = [hookA, ...FALLS.map((k) => hooksB[k])];
    // Crate A's ring takes only A's hook: B's come down over the flap, and would reach A only with their ropes through
    // the pier or the cover. Any hook reaches crate B's ring over the deck. A hook goes into a ring at any heading.
    r.seat({ name: 'ring A', body: crateA, at: RING_A, accepts: [hookA], attach: 'weld', orient: { spin: [0, 1, 0] } });
    r.seat({ name: 'ring B', body: crateB, at: RING_B, rot: [0, 90, 0], accepts: allHooks, attach: 'weld', orient: { spin: [0, 1, 0] } });

    // The box of iron discs and the sandbag, on the floor to the left. The box hangs by its bail, the sandbag by the
    // loop at its neck: each one's origin is where it hangs from.
    const BX = 0.32, BZ = 0.26, BOX_H = 0.12, BAIL = 0.1, WALL = 0.02; // inside, across and deep; its depth; the bail
    const BOX_AT: Vec3 = [-1.65, BOX_H + BAIL, -0.5];
    const box = r.body({
      name: 'box', at: BOX_AT, mass: BOX_MASS, carry: true, color: '#b88a58', angularDamping: 2, linearDamping: 0.5,
      parts: [
        part.box([BX + 2 * WALL, WALL, BZ + 2 * WALL], { at: [0, -BAIL - BOX_H + WALL / 2, 0] }),
        ...[-1, 1].map((e) => part.box([WALL, BOX_H, BZ + 2 * WALL], { at: [e * (BX + WALL) / 2, -BAIL - BOX_H / 2, 0] })),
        ...[-1, 1].map((e) => part.box([BX, BOX_H, WALL], { at: [0, -BAIL - BOX_H / 2, e * (BZ + WALL) / 2] })),
        ...[-1, 1].map((e) => part.box([0.012, trig.hypot(BAIL, (BX + WALL) / 2) + 0.01, 0.012], {
          at: [e * (BX + WALL) / 4, -BAIL / 2, 0], rot: [0, 0, e * trig.atan2((BX + WALL) / 2, BAIL) * 180 / Math.PI], color: rope, visualOnly: true,
        })),
        part.cylinder(0.022, 0.012, { rot: [90, 0, 0], color: iron, visualOnly: true }),
      ],
    });
    const DISC_R = 0.085, DISC_T = 0.017;
    for (let i = 0; i < DISCS; i++) {
      r.body({
        name: `disc ${i + 1}`, at: [BOX_AT[0] - (BX - 2 * DISC_R) / 2 + 0.005, BOX_AT[1] - BAIL - BOX_H + WALL + DISC_T * (i + 0.5) + 0.0005 * i, BOX_AT[2]],
        mass: DISC_MASS, carry: true, color: iron, angularDamping: 1,
        parts: [part.cylinder(DISC_R, DISC_T), part.cylinder(DISC_R * 0.35, 0.002, { at: [0, DISC_T / 2 + 0.001, 0], color: dark, visualOnly: true, unlined: true })],
      });
    }
    const SACK: Vec3 = [0.2, 0.08, 0.1];
    const sandbag = r.body({
      name: 'sandbag', at: [-2.1, SACK[1] + 0.03, -0.35], mass: SAND_MASS, carry: true, color: '#cdb98e', angularDamping: 2, linearDamping: 0.5,
      parts: [
        part.box(SACK, { at: [0, -0.03 - SACK[1] / 2, 0] }),
        part.box([0.035, 0.03, 0.035], { at: [0, -0.015, 0], color: rope }),
      ],
    });
    // The bail and the loop hang on a hook's mouth at any heading.
    r.seat({ name: 'hook left mouth', body: hookA, at: RING_A, accepts: [box, sandbag], attach: 'weld', orient: { spin: [0, 1, 0] } });
    for (const k of FALLS) r.seat({ name: `hook ${fallName(k)} mouth`, body: hooksB[k], at: fallAt(k), accepts: [box, sandbag], attach: 'weld', orient: { spin: [0, 1, 0] } });

    // The gantry: two posts on the deck either side of the hatch and a beam over it, with a head sheave over crate A's
    // bay and three side by side over crate B's flap, and at the top of the right post four more, one for each rope as
    // it comes up from the winch.
    const BEAM_Y = HEAD + 0.15;
    const sheave = (x: number, y: number, z: number, rot: Vec3): PartDef[] => [
      part.cylinder(0.075, 0.026, { at: [x, y, z], rot, color: iron, visualOnly: true }),
      part.cylinder(0.02, 0.05, { at: [x, y, z], rot, color: dark, visualOnly: true }),
    ];
    const heads: { x: number; z: number }[] = [{ x: XA, z: ZA }, ...FALLS.map((k) => ({ x: fallAt(k)[0], z: fallAt(k)[2] }))];
    const PEG_X = POST - 0.17;
    const pegsRight = [1.75, 2.0, 2.25], pegLeft = 1.9;
    const gantry = r.body({
      name: 'gantry', at: [0, 0, 0], fixed: true, color: timber,
      parts: [
        ...[-1, 1].map((s) => part.box([0.14, BEAM_Y + 0.06 - D, 0.14], { at: [s * POST, (BEAM_Y + 0.06 + D) / 2, ZH] })),
        part.box([2 * POST + 0.5, 0.12, 0.14], { at: [0, BEAM_Y, ZH] }),
        ...heads.flatMap(({ x, z }) => [
          part.box([0.02, BEAM_Y - HEAD, 0.008], { at: [x + 0.03, (BEAM_Y + HEAD) / 2, z + 0.017], color: iron, visualOnly: true }),
          ...sheave(x + 0.03, HEAD + 0.03, z, [90, 0, 0]),
        ]),
        ...[LA, ...FALLS.map((k) => fallAt(k)[2])].flatMap((z) => sheave(POST - R, HEAD + 0.03, z, [90, 0, 0])),
        part.box([0.06, 0.04, 0.3], { at: [POST - R + 0.03, HEAD + 0.11, ZH], color: iron, visualOnly: true }),
        // Iron pegs on the posts, facing the hatch, to hang a hook on out of the way: one on the left post, for crate
        // A's hook, and three on the right, one for each of crate B's.
        part.cylinder(0.015, 0.12, { at: [-(POST - 0.13), pegLeft, ZH], rot: [0, 0, 90], color: iron }),
        ...pegsRight.map((y) => part.cylinder(0.015, 0.12, { at: [POST - 0.13, y, ZH], rot: [0, 0, 90], color: iron })),
      ],
    });
    // A hook, the box or the sandbag hangs on a peg at any heading.
    r.seat({ name: 'peg left', body: gantry, at: [-PEG_X, pegLeft, ZH], accepts: [hookA, box, sandbag], attach: 'weld', orient: { spin: [0, 1, 0] } });
    pegsRight.forEach((y, i) => r.seat({ name: `peg right ${i + 1}`, body: gantry, at: [PEG_X, y, ZH], accepts: FALLS.map((k) => hooksB[k]), attach: 'weld', orient: { spin: [0, 1, 0] } }));

    // The winch, on a frame in the yard under the right post: a drum with a flange at each end and between each rope's
    // length of it, the crank on the front end.
    const L = 4 * SECTION, STAND_H = DRUM[1] - 0.1, FL = R + 0.05, FZ = L / 2 + 0.08;
    const sectionZ = (i: number) => (i - 1.5) * SECTION; // 0 crate A's rope, at the back; then B's inner, middle, outer
    r.body({
      name: 'winch frame', at: [DRUM[0], 0, DRUM[2]], fixed: true, color: timber,
      parts: [
        ...[-1, 1].flatMap((e) => [
          part.box([0.08, STAND_H, 0.08], { at: [-(FL + 0.06), STAND_H / 2, e * FZ] }),
          part.box([0.08, STAND_H, 0.08], { at: [FL + 0.06, STAND_H / 2, e * FZ] }),
          part.box([2 * FL + 0.2, 0.1, 0.08], { at: [0, STAND_H - 0.05, e * FZ] }),
          part.box([2 * FL + 0.2, 0.06, 0.08], { at: [0, 0.1, e * FZ] }),
        ]),
        ...[-1, 1].map((e) => part.box([0.1, 0.14, 0.06], { at: [0, STAND_H + 0.06, e * FZ], color: iron })),
      ],
    });
    const drum = r.body({
      name: 'drum', at: DRUM, mass: 60, role: 'worked', angularDamping: 2,
      parts: [
        part.cylinder(R, L, { rot: [90, 0, 0] }),
        ...[0, 1, 2, 3, 4].map((i) => part.cylinder(FL, 0.02, { at: [0, 0, (i - 2) * SECTION], rot: [90, 0, 0], color: iron })),
        // The rope wound on each length of the drum, each in its own colour, as the band on its hook is.
        ...[0, 1, 2, 3].map((i) => part.cylinder(R + 0.015, SECTION - 0.04, { at: [0, 0, sectionZ(i)], rot: [90, 0, 0], color: MARKS[i], visualOnly: true })),
        // The shaft, out through the front bearing to the crank.
        part.cylinder(0.025, 2 * FZ + 0.15, { at: [0, 0, 0.025], rot: [90, 0, 0], color: dark, visualOnly: true }),
        part.box([0.03, 0.24, 0.025], { at: [0, 0.11, FZ + 0.1], color: iron, visualOnly: true }),
        part.cylinder(0.02, 0.12, { at: [0, 0.22, FZ + 0.16], rot: [90, 0, 0], color: '#3b3f46', visualOnly: true }),
      ],
    });
    const winch = r.hinge(r.room, drum, {
      at: DRUM, axis: [0, 0, 1], stops: Array.from({ length: 2 * N + 1 }, (_, i) => ((i - N) * STEP) / R), start: N,
      stiffness: 400, damping: 300, maxForce: WINCH * 9.81 * R,
      handle: { name: 'crank', at: [0, 0.22, FZ + 0.22], normal: [0, 0, 1] },
    });

    // The ropes: each up from its side of the drum to its sheave beside the top of the right post, along under the beam
    // to its head sheave, and down to its hook. A rope that leaves the drum's left side goes straight up; one that
    // leaves its right side slants up over the drum to the same column of sheaves.
    const ropes: { name: string; k: Fall | null; hook: ReturnType<typeof r.body>; at: Vec3; line: number }[] = [
      { name: 'rope left', k: null, hook: hookA, at: RING_A, line: LA },
      ...FALLS.map((k) => ({ name: `rope ${fallName(k)}`, k, hook: hooksB[k], at: fallAt(k), line: fallAt(k)[2] })),
    ];
    ropes.forEach(({ name, k, hook, at, line }, i) => {
      const [x, , z] = at;
      r.cable({
        name,
        points: [
          [r.room, [DRUM[0] + leaves(v, k) * R, DRUM[1], DRUM[2] + sectionZ(i)]],
          [r.room, [POST - R, HEAD + 0.06, line]],
          [r.room, [x + 0.06, HEAD + 0.06, line]],
          [r.room, [x, HEAD, z]],
          [hook, [x, at[1] + TIE, z]],
        ],
        drum: { joint: winch, radius: winds(v, k) * R },
      });
    });

    r.goal(
      r.outline(crateA, { at: [XA, D + A_SIZE[1] / 2, ZA], horizontal: 0.1, vertical: 0.05, angle: 12 }),
      r.outline(crateB, { at: [XB, B_SIZE[1] / 2, ZB], horizontal: 0.16, vertical: 0.04, angle: 12 }),
    );
  },
});
