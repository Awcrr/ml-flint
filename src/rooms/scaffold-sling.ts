//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scaffold hoist and sling: a builder's yard gantry whose trolley and hand winch carry a steel girder on a two-leg
// sling of thin cord from its trestles to the deck of a scaffold, and the girder's four pairs of lifting eyes.
//
// Two timber frames stand across the yard with a head beam and a steel runway between them. A trolley runs along the
// runway, 50 cm a click, three clicks from over the trestles to over the scaffold's deck. Under it is a hand winch, a
// drum on a heavy spoked hand wheel, an eighth of a turn a click (5.2 cm), whose two strands hoist a yellow crosshead,
// the hook block, 28 clicks from where it hangs as found to its stop under the trolley, its shackles 2.1 m up. From two
// shackles under it, 16 cm apart, hang the sling's two legs, separate cords 1.2 m long that part at 300 N, each ending
// in a blue snap hook. The girder, a red box girder 2.60 m long, lies in the saddles of two sawhorses with four pairs
// of lifting eyes along its top, 0.38, 0.94, 1.20 and 1.27 m either side of its middle, and as found the hooks are in
// the end pair; each hook goes into the eyes on its own side. Beyond the trestles stands a scaffold of galvanised
// tubes: a boarded deck with the girder's outline on it, boarded across the front from the ground to the deck, a toe
// board and guard rail along its back. The goal asks for the girder in its outline with both legs whole.
//
// The crux: each leg of a two-leg sling carries half the load over the cosine of its
// angle from the vertical, so the flatter the legs the harder they pull, the whole load each at 60 degrees and more
// beyond. Hooked in the four pairs, inner to outer, each leg reaches 0.30, 0.86, 1.12 or 1.19 m along the girder from
// its shackle, so the legs stand 14.5, 45.8, 69.0 and 82.6 degrees off the vertical and each pulls 0.52, 0.72, 1.39 or
// 3.88 times the load; and the hooks hang 1.16, 0.84, 0.43 or 0.15 m under the shackles, the girder's top 8.5 cm under
// them. So the wider pair lifts the girder higher, at the top of the hoist, and pulls the cords harder. The answer is
// the widest pair that holds, which is also the steepest pair that clears the deck: a rigger spreads the legs only as
// far as the headroom needs.
//
// The obvious approach: lift a long load from its ends, where it hangs steadiest, and a sling puts half the load in
// each leg however it is spread. The trap is hoisting as found: the end pair's legs lie nearly flat along the girder,
// and a leg snaps at the second to fourth click, as the legs take the load, whatever the girder. The distractor is the
// innermost pair, the safe choice once the end pair has snapped: it holds in every variant (but for an engine fling in
// one rare state of v0's, below), but in v0 and v1 the girder comes up short of the deck, and the trolley runs it into
// the scaffold's boarding and goes back. Each try shows which side of the answer it was: a pair too wide snaps a leg as
// the girder leaves the trestles, a pair too narrow brings the girder up short.
//
// Variants: the girder (its depth and weight) and the scaffold's height, and so which pair. The pulls given are the
// formula's for the load (the engine's within 3% while a pair holds); a pair past the strength parts as its legs take
// up the load, before the girder leaves its trestles and so at well under the formula's pull.
//   v0  a light girder (10 cm deep, 8 wide, 19 kg with its hooks), the deck 1.36 m up: the third pair out. Each leg
//       pulls 259 N; the end pair would pull 720 N (it parts at the second click, as its pull passes 300 N), and the
//       second pair hangs the girder 29 cm under the deck.
//   v1  a middling girder (16 cm, 36.5 kg), the deck 0.90 m up: the second pair (257 N); the third pair would pull
//       500 N, and the inner pair hangs it 21 cm short.
//   v2  a deep girder (20 cm, 50 kg), the deck 0.53 m up: the inner pair (253 N); the second pair would pull 350 N, and
//       no pair is steeper.
// Each answer clears its deck by 11 cm at the top of the hoist. Each solution: both hooks into the pair, the hand wheel
// wound to its stop, the trolley over (one Shift click), the girder lowered onto the deck; thirteen actions with
// Shift clicks. A player tells the variants apart by looking, at the scaffold's height and the girder's size, or by
// trying: a hoist shows whether a pair holds and, at the top, whether it clears. No answer opens another: v0's pair
// would pull 500 and 680 N under v1's and v2's girders and snaps, v1's hangs v0's girder 29 cm under its deck and
// would pull 350 N under v2's, v2's hangs v0's and v1's girders 62 and 21 cm short. The two hooks go into the eight
// eyes in 16 ways, the mixed pairs one hook in each of two pairs: in each variant only the answer's pair both holds and
// clears. The mixed pairs pull between the two pairs they mix, so the eyes are spaced for them: the answer's pair with
// its next pair out (one hook in each) pulls about 340 N in v0 and v1 and 365 in v2 and snaps. The goal, the notes, the
// eyes, the hooks, the winch, the trolley and the deck's place are the same in all three.
//
// How it is built, and the engine notes.
// - The sling is two cords, one from each of two shackles 16 cm apart, to two hooks welded into eyes: one cord passed
//   over a point on the block lets the girder slide along it and tilt. From one shackle nothing would turn the girder
//   back square under the block: a girder the hoist had pulled sideways off its trestles would hang turned 6 to
//   12 degrees, past the outline's 5, for good, and the block between the legs and the strands would keep turning to
//   and fro for more than 30 s after a trolley click. Spread 16 cm, the legs turn the girder back under the block, and
//   the block's two strands, 24 cm apart, turn it back under the trolley: the girder stands at most 0.6 degrees
//   turned after an action, hanging or in its saddles, and always lands square. The eyes stand 8 cm further out than
//   they would from one shackle, so each leg's reach and angle are the same. Each hook goes only into the eyes on its
//   own side: crossed, the legs reach 16 cm further, and under v0's girder the block turns half round to uncross
//   them, while under v1's both legs snap.
// - Both legs are built slack (the block as found 10 cm over the shallowest girder's swivels gives the end legs 6 mm of
//   slack in v0 and 9 and 10 mm in v1 and v2): built nearly taut, a cord whose pull would pass its strength snaps in
//   the first second. Each hook weighs 2 kg and its leg is tied at its swivel, all of it that is solid; the hooks go
//   only into eyes.
// - The winch is slow. In the engine each answer's legs pull 251 to 256 N hanging at the top (0.84 to 0.85 of their
//   strength), and a click adds about 1% as it starts (258 N on v0's first lifting click). Its hand wheel's weight (40
//   of the winch's 45 kg) is in its rim, 0.34 m out, so a click's push goes into the wheel; it pulls at most 40 N m, a
//   tenth more than lifts v2's girder; and its motor is damped hard (600), so a single click turns it at most 0.4
//   radians a second (2.5 cm a second at the drum) and comes to rest in 5 to 8 s, and a Shift click or a run of quick
//   clicks at most 1.2 (8 cm a second: the whole hoist in about 20 s). A click that takes up slack legs jerks one for a
//   step or two (291 N at most in a plain hoist with Shift clicks, v0's), which a cord shrugs off (it parts after six
//   steps past its strength). Damped a quarter as hard, the winch would be four times as quick (4.7 radians a second,
//   31 cm a second), and a click begun with the girder on its trestles and the trolley standing a stop or two off over
//   the gantry (run out before the hoist was wound, or the hoist let down and the trolley run out again) would take up
//   the legs at speed with the block far off the girder: the block swings in on its strands faster than the trolley can
//   follow, the legs lie flatter for the offset, and the jerk holds them past their strength for six steps. At that
//   speed one such order on v1 (wound 13 clicks, the trolley Shift-clicked out and back, the hoist let down to 3
//   clicks, the trolley Shift-clicked out again and held back at its third stop, then Shift clicks of the hand wheel)
//   parted both legs at 302 N, and a grid of such orders reached 288 to 292 N in each variant. Slow, the hoist lets the
//   trolley come back over the girder as the legs take its weight: that order holds at 260 N. Hoisted to the top with
//   single or Shift clicks and run over, each answer still opens with the legs made 10% weaker (at 12% weaker v0's does
//   not with Shift clicks), and no other placement opens with them made 14% stronger.
// - The trolley pushes at most 12 N and its wheels drag (it runs at 0.1 to 0.2 m/s), and the boarding's face stands 2
//   to 3 cm past the girder at the trolley's third stop. A girder hanging short meets it just past that stop, and the
//   trolley presses it against the face; pushing on, it would stand where its push matches the hanging girder's pull
//   back. Arriving, it runs on past that, gives up as it comes back (half a second after it last gained) and goes back
//   to the third stop. With any placement hoisted 24 to 28 clicks (by then every pair has the girder up) and the
//   trolley run over with three clicks or one Shift click, a girder hanging short meets the face: the trolley gives
//   up 1.10 to 1.23 m along, short of halfway to the last stop (1.25 m), and goes back to the third stop. Past
//   halfway a slide held back pushes on to the stop it was sent to (a core rule), but that would decide nothing. Made
//   to push on at every give-up, the trolley holds the girder against the slick face, the hoist slides it up the face
//   and over the deck's edge, and the trolley runs on: each answer opens with the trolley run over (three clicks or
//   one Shift click) after any number of clicks of the hoist, 0 to 28, single or Shift, at full rest, just as it does
//   when the trolley is left to give up, and no other of the 16 placements opens either way. With the girder still in
//   its
//   saddles (the trolley run before or early in the hoist) the legs often hold the trolley back short of the stop it
//   was sent to, and it gives up to the stop it stands nearest, back or on; as the hoist then takes up the girder's
//   weight the legs draw the trolley back over it, and every answer opens so too. Pushing 25 N undamped, it would give
//   up as far as 1.26 m along, past halfway, and push on, and the girder pressed up the face would catch at a seam
//   (below); and a Shift click would run it into the boarding at 0.4 m/s with v0's girder hanging low, carrying the
//   hook block, still under the deck's top, onto the deck's edge, where hoisting it off snaps both legs. Pushing 20 N
//   and dragging four times as hard, it would come back over the girder too slowly when a hoist is begun with it
//   standing off. With 80 N, a girder pinned against the scaffold would be dragged on until the block stood over the
//   deck. The boarding is slick (its friction 0): the face's friction on a girder pressed against it and hoisted added
//   to the legs' load. It is one face from the ground to the deck's top, the deck's boards behind it: built to the
//   deck's underside, with the deck's front board (friction 0.3) above it, a hook's swivel or the girder's top would
//   catch at the seam as the trolley pressed v0's girder up the face, and both legs snap, hoisted 21 clicks at full
//   rest or 23 at the tests' timing and run over. A round brace would let the girder work its way round it, and flat
//   crossed braces would leave a gap under the deck that a girder's top tips into and catches on. The girder is a box
//   section: an I-beam's channel would take the deck's edge and catch there.
// - The trestles. Each sawhorse is topped by a saddle, and at the girder's height there is nothing else of it: a floor
//   4 mm wider than the girder either side, between two walls that stand upright for 6 cm and then slope in at 45
//   degrees to a sharp ridge at their outer faces, 9 cm up, the sawhorse's top ending flush under them. The floor grips
//   the girder (friction 0.6); the walls are slick. So the girder leaves its place only by being lifted 6 cm, when the
//   legs carry it; lifted that far and pulled along the gantry, it rides up a slope and over a ridge and hangs beside
//   the sawhorse; and there is no flat top anywhere to come to rest on off its place. Let down square onto a slope up
//   to 3 cm off its place, or turned a degree up to 2 cm off, it slides down into it, and in play it comes down within
//   a few millimetres and half a degree of its place. The uprights are 6 cm tall because at 3 cm a sideways pull of the
//   legs could roll the girder past the 23 to 27 degrees at which the hooks' weight on its top holds it leaning on one
//   (below); between 6 cm uprights it can roll only about 9 degrees before it bears on both. Pushed so by hand and held
//   (sideways at its top, a twentieth of its weight for 2 s will do), it jams there, rolled 9 to 18 degrees, and
//   hoisted from the jam the legs part; but the legs pull it sideways only while taut, and do not leave it rolled in
//   its saddles with its legs whole. The legs stand at the top's ends, slick, their faces 5 mm proud of the top and
//   the walls, so a girder hanging low that the trolley or the hoist draws against a sawhorse meets one smooth face
//   from the ground up, with nothing over it, and slides up it and over the ridge as it is hoisted.
//   Other trestles fail. A flat gripping top with chocks 3 cm tall either side of the girder, 4 mm clear of it, keeps a
//   pull along the gantry from sliding the girder off its trestles, but the chocks' tops and the top beyond them are
//   places to rest off its place: v0's girder lifted until its underside stands a millimetre under the chocks' tops
//   (seven clicks), the trolley run out and back, perches on its near chock turned 6 degrees and, let down, lands on
//   the chocks' tops, and the trolley and the hoist then drag it onto its side and off the top's end into flat legs,
//   and the right leg parts (944 N at its peak). At 5.5 cm wide, v0's girder is rolled over a chock by the trolley's
//   pull alone, and with the winch quick, a hoist begun with the trolley standing off rolls it onto its edge against a
//   chock (two trolley clicks, then a Shift click of the hand wheel: 50.5 degrees); chocks 6 cm tall stop most of that,
//   but a girder starting to roll catches against them and the legs snap. A top running
//   3.5 cm past its legs stops a girder lowered a stop or two out and brought back with its edge under the top's end,
//   and the next hoist pulls it up into the top and both legs snap; with the legs at the ends but gripping, v2's
//   heavy girder set down a stop out, brought back and hoisted with Shift clicks can be held against their faces and
//   the answer's legs snap; slick, they do not. Walls sloping at 45 degrees from the floor to a ridge 6 cm up, with
//   no upright, let the trolley's swing draw a girder that the legs nearly carry up a slope and off the sawhorse, and
//   both legs can part on v0; uprights 3 cm tall let the inner pair's steep legs, pulled sideways by the trolley a
//   stop off, roll v0's girder up to 33 degrees and leave it leaning on one; and with the sawhorse's top set 5 mm
//   back of the walls' faces, a girder hoisted up a sawhorse it has been drawn against catches its top edge in the
//   groove.
// - Played in other orders, every answer opens: hoisted 0 to 28 clicks (single or Shift clicks of the hand wheel),
//   the trolley run over (three clicks or one Shift click) and carried on to the top, over and down, each action run
//   to rest, every answer opens, and no other placement opens. At the tests' timing (4 s an action) v2's answer can
//   fail: the Shift click of the trolley that runs it over is cut off after 4 s, the girder is lowered while the
//   trolley still runs (acting while it moves), and it lands on the deck 6 cm short of its outline's middle, just
//   outside it. No other placement opens at that timing either. However the hand wheel and the trolley are played
//   with the answer's hooks, single and Shift clicks, the room opens, no leg parts, and after no action does the
//   girder rest in or on a saddle anywhere but square in its place: it stands at most 5 degrees tipped, hanging
//   against a sawhorse's face. The hardest either of the answer's legs pulls for six steps running is 275 N (v1's),
//   0.92 of the strength, a girder lifted off the ground before the scaffold with the trolley a stop off over the
//   deck (268 N so in v2); in v0, 268 N, a girder drawn against a sawhorse's face and hoisted up it with a Shift
//   click. Set off its place by hand, the girder can still be put where a hoist parts the legs: jammed between the
//   uprights (above), or dropped just over the ridges turned 3 to 6 degrees, or square and 4 cm or more off its
//   place, where it lands across a slope, half on a ridge or off a sawhorse (hoisted from those drops with the
//   answer's hooks, v2's legs can part, v0's and v1's do not). Play with the answer's hooks does not come near such a
//   pose. A wrong pair is another matter, and a player who tries one and then moves the hooks into the answer's eyes
//   hoists the girder from wherever it left it. One hook in each of two pairs can leave the girder resting turned
//   about 5 degrees with one end out of its saddle, and hangs the girder off its middle along its length and sets it
//   down so: the saddles do not locate it along its length. Winding with one hook moved and the other still in its
//   end eye, as a player moving the hooks one at a time does, drags v2's girder 7 to 33 cm along its saddles with
//   both legs whole, and hoisting the answer's pair from there can part a leg; v1 holds; in v0 a girder slid about 12
//   cm or more, or let down on the ground, leaves the answer's eyes out of the hooks' reach. It opens no wrong
//   variant, and the reset puts the girder back square, but a player in v2 who tried a mixed pair first may see the
//   right pair part: a known weakness of the saddles, which do not locate the girder along its length. The inner
//   pair, at full rest on v0 and v1, pulls at most 105 N in v0 and 193 N in v1, never opens, and can part in v0: the
//   girder set down on the ground in front of the scaffold, the trolley run on with the block let down below the
//   deck's top carries the block against the boarding and up onto the deck's front edge, where legs too short to
//   reach the girder below press it down; hoisted, it is drawn off the edge and flung up (the engine's cable solve
//   takes a body pressed that hard as held fast for a few steps after it comes free), and both legs part at 11,700 N
//   and more. In that state the answers' pairs on v0 and v1 never part, and v2's block cannot be let down onto its
//   deck.
// - Coming to rest. With the answer's hooks every action comes to rest within 17 s but with v1's girder lying on the
//   ground by the scaffold and the block on the deck's edge (not within 40 s). Not every
//   placement comes to rest. With a mixed pair, chiefly where one end of the girder is lifted while the other still
//   rests in its saddle, the girder shivers: from one step to the next it and the hooks turn to and fro at up to 0.3
//   rad/s, past the 0.06 that counts as moving, while over 10 s it barely moves (v0's with one hook in each of the
//   inner and third pairs, a fifth of a millimetre and 0.02 degrees), and the room comes to rest late or not at all.
//   v1's inner pair does the same with the hook block let down onto the deck's front edge with its legs stretched back
//   to the girder still on its trestles. No such placement opens in any order. Damping the girder three to six
//   times harder, gripping it harder on
//   the trestles or solving the contacts 4 or 12 times a step only moves the shiver to other clicks and placements.

import { defineRoom, intact, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const STRENGTH = 300; // each leg of the sling parts (N)
const LEG = 1.2; // each leg, from its shackle on the block to a snap hook's swivel
/** The two shackles under the hook block, either side of its middle, one leg tied at each. */
const SHACKLE = 0.08;
/** Each leg's reach along the girder from its shackle to its eye, from the four pairs, inner to outer. */
const SPANS = [0.3, 0.86, 1.12, 1.19];
/** The lifting eyes, either side of the girder's middle, inner to outer: each a leg's reach out from its shackle. */
const EYES = SPANS.map((span) => span + SHACKLE);
const GIRDER_L = 2.44 + 2 * SHACKLE;
const M_HOOK = 2;

// Where things stand. The gantry runs along z, the trolley from over the trestles (z = Z0) toward the scaffold.
const Z0 = 0.6; // the girder on its trestles, and the block at the trolley's first stop
const STEP = 0.5; // a click of the trolley
const TROLLEY_STOPS = 4;
const ZD = Z0 - STEP * (TROLLEY_STOPS - 1); // the deck's middle, under the trolley's last stop
// The deck either side of its middle, along the gantry: its front 2 cm past the widest girder at the trolley's third stop.
const DECK_HALF = 0.43;
const Y_TRESTLE = 0.35; // the trestles' tops
const EYE_UP = 0.035; // an eye's hole over the girder's top, where a snap hook's throat sits
const HOOK_TIE = 0.05; // a snap hook's swivel, where its leg is tied, over its throat
const TIE_UP = EYE_UP + HOOK_TIE;

// The hoist: a drum on the trolley, an eighth of a turn a click, winding two strands down to the block.
const TOP = 2.1; // the block's shackles at the top of the hoist
const WINCH_STOPS = 28;
const BLOCK_START = Y_TRESTLE + 0.1 + TIE_UP + 0.1; // the shackles as found: 0.1 m over the shallowest girder's swivels
const RD = (TOP - BLOCK_START) / ((WINCH_STOPS * Math.PI) / 4); // the drum's radius
const Y_DRUM = 2.45;
const ZW = Z0 + RD; // the drum's axle, at the first stop: the strands leave its back
const STRAND = 0.12; // the two strands either side of the block's middle
const BLOCK_TIE = 0.2; // where the strands are tied, over the shackles
const WHEEL_R = 0.36, WHEEL_X = 0.3; // the hand wheel
const Y_RUN = 2.7; // the runway's underside
const CLEAR = 0.12; // each answer's girder over its deck at the top of the hoist

interface Variant { pair: number; depth: number; width: number; mass: number }
const VARIANTS: Variant[] = [
  { pair: 2, depth: 0.1, width: 0.08, mass: 19 - 2 * M_HOOK },
  { pair: 1, depth: 0.16, width: 0.082, mass: 36.5 - 2 * M_HOOK },
  { pair: 0, depth: 0.2, width: 0.1, mass: 50 - 2 * M_HOOK },
];
const drop = (i: number) => Math.sqrt(LEG * LEG - SPANS[i] * SPANS[i]);
/** The deck's height: the answer's girder hangs CLEAR over it at the top of the hoist. */
const deckOf = (v: Variant) => TOP - drop(v.pair) - TIE_UP - v.depth - CLEAR;
/** An eye's hole, where a snap hook's throat sits, with the girder on its trestles. */
const eyeAt = (v: Variant, x: number): Vec3 => [x, Y_TRESTLE + v.depth + EYE_UP, Z0];

const STEEL = '#8b949c', DARK = '#3d3f44', OAK = '#b08355', PINE = '#d6b07a', PRIMER = '#b5523b', GALV = '#aab3b8';
const YELLOW = '#f0c04a';

const along = (axis: 0 | 1 | 2): Vec3 => (axis === 0 ? [0, 0, 90] : axis === 2 ? [90, 0, 0] : [0, 0, 0]);
/** A box between two corners. */
const slab = (a: Vec3, b: Vec3, o: { color?: string; visualOnly?: boolean; unlined?: boolean } = {}): PartDef =>
  part.box([Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])], { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ...o });
/** A tube from a to b, along one axis. */
const tube = (a: Vec3, b: Vec3, r: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const axis = d.findIndex((x) => Math.abs(x) > 1e-9) as 0 | 1 | 2;
  return part.cylinder(r, Math.abs(d[axis]), { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], rot: along(axis), ...o });
};

export default defineRoom<Variant>({
  id: 'scaffold-sling',
  number: 218,
  title: 'Scaffold hoist and sling',
  group: 'Cranes and grippers',
  abilities: ['quantitative-reasoning'],
  goal: 'Land the girder on the scaffold in its outline, with both legs of the sling whole.',
  notes: 'The hand wheel winds the hook block up, about 5 cm a click, to its stop under the trolley, and the trolley runs along the gantry, 50 cm a click. The sling\'s two legs are light cords, each tied to the block and ending in a snap hook that goes in any lifting eye on its own side of the girder; each leg parts at a pull of about 30 kg.',
  palette: 'meadow',
  size: [6.4, 3.4, 6.4],
  spawn: { at: [1.0, 2.9], look: [-0.1, 1.3, -0.1] },
  dressing: { rug: false },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'left hook' },
    { put: 'left hook', at: eyeAt(v, -EYES[v.pair]) },
    { take: 'right hook' },
    { put: 'right hook', at: eyeAt(v, EYES[v.pair]) },
    { click: 'hand wheel', times: WINCH_STOPS },
    { click: 'trolley', times: TROLLEY_STOPS - 1 },
    { click: 'hand wheel', times: -4 },
  ],
  build(r, v) {
    const deck = deckOf(v);

    // --- The gantry: two timber frames across the yard, a head beam along their tops and a steel runway under it.
    const FZ = [1.35, -1.75]; // the frames
    const PX = 1.75; // their posts either side
    const gantryParts: PartDef[] = [];
    for (const z of FZ) {
      for (const s of [-1, 1]) {
        gantryParts.push(slab([s * PX - 0.08, 0, z - 0.08], [s * PX + 0.08, 3.1, z + 0.08]));
        // A knee brace from the post up to the head.
        gantryParts.push(part.box([0.06, 0.62, 0.08], { at: [s * (PX - 0.22), 2.82, z], rot: [0, 0, s * 45], visualOnly: true }));
        // A foot plate.
        gantryParts.push(slab([s * PX - 0.16, 0, z - 0.16], [s * PX + 0.16, 0.04, z + 0.16], { color: DARK }));
      }
      gantryParts.push(slab([-PX - 0.1, 3.1, z - 0.09], [PX + 0.1, 3.28, z + 0.09]));
    }
    gantryParts.push(slab([-0.09, 3.0, FZ[1] - 0.09], [0.09, 3.1, FZ[0] + 0.09]));
    r.body({ name: 'gantry', at: [0, 0, 0], fixed: true, color: OAK, parts: gantryParts });

    // The runway: a steel I-beam bolted under the head beam, stops at its ends.
    const RZ0 = FZ[1] - 0.05, RZ1 = FZ[0] + 0.05;
    const runway = r.body({
      name: 'runway', at: [0, 0, 0], fixed: true, color: DARK,
      parts: [
        slab([-0.07, Y_RUN, RZ0], [0.07, Y_RUN + 0.015, RZ1]),
        slab([-0.006, Y_RUN + 0.015, RZ0], [0.006, 2.985, RZ1]),
        slab([-0.07, 2.985, RZ0], [0.07, 3.0, RZ1]),
        slab([-0.07, Y_RUN - 0.06, ZW + 0.27], [0.07, Y_RUN, ZW + 0.3], { color: '#c9483b' }),
        slab([-0.07, Y_RUN - 0.06, ZW - STEP * (TROLLEY_STOPS - 1) - 0.3], [0.07, Y_RUN, ZW - STEP * (TROLLEY_STOPS - 1) - 0.27], { color: '#c9483b' }),
      ],
    });

    // --- The trolley: cheeks either side of the runway on wheels on its lower flange, a frame under it and two
    // hangers carrying the drum's axle; buffers under the frame meet the block at the top of the hoist. It pushes gently
    // and runs slowly (its wheels drag), so it neither yanks a girder off its trestles nor rams one into the scaffold.
    const YT = Y_RUN - 0.05;
    const trolley = r.body({
      name: 'trolley', at: [0, YT, ZW], mass: 20, color: 1, linearDamping: 1.5,
      parts: [
        part.box([0.02, 0.3, 0.36], { at: [0.09, 0.12, 0] }),
        part.box([0.02, 0.3, 0.36], { at: [-0.09, 0.12, 0] }),
        part.box([0.5, 0.03, 0.3], { at: [0, -0.015, 0] }),
        part.box([0.02, YT - Y_DRUM + 0.06, 0.1], { at: [0.22, -(YT - Y_DRUM) / 2 - 0.03, 0] }),
        part.box([0.02, YT - Y_DRUM + 0.06, 0.1], { at: [-0.22, -(YT - Y_DRUM) / 2 - 0.03, 0] }),
        // The wheels, standing on the runway's lower flange.
        ...[-0.12, 0.12].flatMap((z) => [-1, 1].map((s) => part.cylinder(0.04, 0.02, { at: [s * 0.065, Y_RUN + 0.015 + 0.04 - YT, z], rot: [0, 0, 90], color: DARK, visualOnly: true }))),
        // The buffers the block comes up against.
        ...[-0.05, 0.05].map((x) => part.box([0.05, 0.03, 0.05], { at: [x, TOP + BLOCK_TIE + 0.025 - YT, -RD], color: DARK, visualOnly: true })),
      ],
    });
    r.slide(runway, trolley, {
      name: 'trolley slide', at: [0, YT, ZW], axis: [0, 0, -1],
      stops: Array.from({ length: TROLLEY_STOPS }, (_, i) => i * STEP),
      stiffness: 400, damping: 170, maxForce: 12,
      handle: { name: 'trolley', at: [0.1, 0.12, 0.182], normal: [0, 0, 1] },
    });

    // --- The winch: a drum on a heavy cast hand wheel, an eighth of a turn a click. Nearly all of its weight is in the
    // wheel's rim (the drum is drawn round a light solid hub), so it turns heavily without weighing down the trolley.
    // Its motor is damped hard, so it winds slowly: the legs take up a load slowly enough for the trolley to come back
    // over a girder lifted with it standing off.
    const RIM = 16, rimR = WHEEL_R - 0.02, rimSide = 2 * rimR * trig.tan(Math.PI / RIM) + 0.004;
    const winchBody = r.body({
      name: 'winch', at: [0, Y_DRUM, ZW], mass: 45, role: 'worked',
      parts: [
        part.cylinder(0.02, 0.4, { at: [0.02, 0, 0], rot: [0, 0, 90], color: STEEL }),
        part.cylinder(RD, 0.36, { rot: [0, 0, 90], color: OAK, visualOnly: true }),
        part.cylinder(RD + 0.03, 0.015, { at: [0.18, 0, 0], rot: [0, 0, 90], visualOnly: true }),
        part.cylinder(RD + 0.03, 0.015, { at: [-0.18, 0, 0], rot: [0, 0, 90], visualOnly: true }),
        part.cylinder(0.018, 0.62, { at: [0.08, 0, 0], rot: [0, 0, 90], color: STEEL, visualOnly: true }),
        ...Array.from({ length: RIM }, (_, i) => {
          const a = ((i + 0.5) / RIM) * 2 * Math.PI;
          return part.box([0.05, 0.04, rimSide], { at: [WHEEL_X, rimR * trig.cos(a), rimR * trig.sin(a)], rot: [(a * 180) / Math.PI, 0, 0] });
        }),
        part.cylinder(0.06, 0.08, { at: [WHEEL_X, 0, 0], rot: [0, 0, 90], color: DARK, visualOnly: true }),
        ...[0, 60, 120].map((a) => part.box([0.025, 2 * (rimR - 0.02), 0.03], { at: [WHEEL_X, 0, 0], rot: [a, 0, 0], visualOnly: true })),
        part.cylinder(0.02, 0.12, { at: [WHEEL_X + 0.08, rimR, 0], rot: [0, 0, 90], color: OAK, visualOnly: true }),
      ],
    });
    const winch = r.hinge(trolley, winchBody, {
      name: 'winch hinge', at: [0, Y_DRUM, ZW], axis: [1, 0, 0],
      stops: Array.from({ length: WINCH_STOPS + 1 }, (_, i) => (i * Math.PI) / 4),
      stiffness: 300, damping: 600, maxForce: 40,
      handle: { name: 'hand wheel', at: [WHEEL_X + 0.14, rimR, 0], normal: [1, 0, 0], look: 'crank' },
    });

    // --- The hook block: a steel crosshead the two strands are tied to, and two shackles under it, one leg tied at
    // each, so the legs hold the girder square under the block. Its origin is midway between the shackles' pins.
    const blockAt: Vec3 = [0, BLOCK_START, Z0];
    const block = r.body({
      name: 'hook block', at: blockAt, mass: 6, color: YELLOW, linearDamping: 1, angularDamping: 3,
      parts: [
        part.box([2 * STRAND + 0.08, 0.06, 0.08], { at: [0, BLOCK_TIE - 0.03, 0] }),
        ...[-SHACKLE, SHACKLE].map((x) => part.box([0.03, BLOCK_TIE - 0.06, 0.03], { at: [x, (BLOCK_TIE - 0.06) / 2, 0], color: DARK })),
        ...[-SHACKLE, SHACKLE].map((x) => part.cylinder(0.012, 0.05, { at: [x, 0, 0], rot: [90, 0, 0], color: STEEL, visualOnly: true })),
      ],
    });
    for (const dx of [-STRAND, STRAND]) {
      r.cable({
        points: [[trolley, [dx, Y_DRUM, ZW - RD]], [block, [dx, BLOCK_START + BLOCK_TIE, Z0]]],
        drum: { joint: winch, radius: RD },
      });
    }

    // --- The trestles: two sawhorses under the girder, each topped by a saddle that is all there is of it at the
    // girder's height: a floor 4 mm wider than the girder either side, between two walls that stand upright for 6 cm and
    // then slope in at 45 degrees to a sharp ridge at their outer faces, 9 cm up. The girder can leave the saddle only by
    // being lifted out of it, between the uprights it cannot roll far enough to lean on one, there is no flat top to
    // come to rest on off its place, and a girder let down a little off its place slides down a slope into it. The floor
    // grips the girder; the walls are slick, and so are the legs, which stand at the top's ends with their faces 5 mm
    // proud of it and of the walls, so a girder hanging low that the trolley or the hoist draws against a sawhorse meets
    // one smooth face from the ground up, with nothing over it, and slides up it and over the ridge as it is hoisted.
    const SPLAY = 9, UPRIGHT_HEIGHT = 0.06, SLOPE_WIDTH = 0.03; // each wall: upright, then a 45-degree slope to its ridge
    const floorHalf = v.width / 2 + 0.004, ridge = floorHalf + SLOPE_WIDTH;
    const legTall = (Y_TRESTLE - 0.02 * trig.sin((SPLAY * Math.PI) / 180)) / trig.cos((SPLAY * Math.PI) / 180);
    for (const x of [-0.62, 0.62]) {
      r.body({ at: [x, 0, Z0], fixed: true, color: PINE, friction: 0.6, parts: [part.box([0.08, 0.05, 2 * ridge], { at: [0, Y_TRESTLE - 0.025, 0] })] });
      r.body({
        at: [x, 0, Z0], fixed: true, color: PINE, friction: 0,
        parts: [
          ...[-1, 1].flatMap((s) => [-1, 1].map((k) =>
            part.box([0.04, legTall, 0.05], { at: [k * 0.05, legTall / 2 * trig.cos((SPLAY * Math.PI) / 180), s * (ridge - 0.02)], rot: [0, 0, -k * SPLAY] }))),
          ...[-1, 1].map((s) => part.hull([-0.04, 0.04].flatMap((xEdge): Vec3[] => [
            [xEdge, Y_TRESTLE, s * floorHalf], [xEdge, Y_TRESTLE + UPRIGHT_HEIGHT, s * floorHalf],
            [xEdge, Y_TRESTLE + UPRIGHT_HEIGHT + SLOPE_WIDTH, s * ridge], [xEdge, Y_TRESTLE, s * ridge],
          ]), { color: OAK })),
        ],
      });
    }

    // --- The girder: a steel box girder in red primer, its depth and weight the variant's, lying on the trestles, with
    // four pairs of lifting eyes standing on its top. Its origin is its middle.
    const D = v.depth, B = v.width, WALL = 0.008;
    const girderAt: Vec3 = [0, Y_TRESTLE + D / 2, Z0];
    const girderParts: PartDef[] = [
      part.box([GIRDER_L, D, B]),
      // Its open ends, showing the hollow section.
      ...[-1, 1].map((s) => part.box([0.004, D - 2 * WALL, B - 2 * WALL], { at: [s * GIRDER_L / 2, 0, 0], color: '#2a2422', visualOnly: true, unlined: true })),
    ];
    for (const e of EYES) {
      for (const s of [-1, 1]) {
        girderParts.push(part.box([0.05, EYE_UP + 0.02, 0.012], { at: [s * e, D / 2 + (EYE_UP + 0.02) / 2, 0], color: DARK, visualOnly: true }));
        girderParts.push(part.cylinder(0.011, 0.014, { at: [s * e, D / 2 + EYE_UP, 0], rot: [90, 0, 0], color: '#1d1e21', visualOnly: true, unlined: true }));
      }
    }
    const girder = r.body({ name: 'girder', at: girderAt, mass: v.mass, color: PRIMER, friction: 0.3, linearDamping: 1, angularDamping: 2, parts: girderParts });

    // --- The snap hooks, in the end pair of eyes. Each one's origin is its throat; all of it that is solid is the
    // swivel at its top, where its leg is tied, so the leg pulls through its middle. Each goes into the eyes on its own
    // side of the girder, so the legs never cross under the block.
    const hookParts = (): PartDef[] => [
      part.box([0.03, 0.03, 0.03], { at: [0, HOOK_TIE, 0] }),
      part.cylinder(0.016, 0.012, { at: [0, HOOK_TIE + 0.026, 0], rot: [90, 0, 0], visualOnly: true }),
      part.box([0.014, HOOK_TIE - 0.008, 0.016], { at: [0, HOOK_TIE / 2 - 0.004, -0.024], visualOnly: true }),
      part.box([0.014, 0.016, 0.062], { at: [0, -0.016, 0], visualOnly: true }),
      part.box([0.014, 0.036, 0.016], { at: [0, 0.0, 0.024], visualOnly: true }),
      part.box([0.01, 0.045, 0.006], { at: [0, 0.012, -0.002], rot: [-38, 0, 0], color: STEEL, visualOnly: true }),
    ];
    const hooks = (['left', 'right'] as const).map((side, i) => {
      const at = eyeAt(v, (i === 0 ? -1 : 1) * EYES[EYES.length - 1]);
      return r.body({ name: `${side} hook`, at, mass: M_HOOK, carry: true, seatsOnly: true, color: 3, friction: 0.5, linearDamping: 3, angularDamping: 3, parts: hookParts() });
    });
    EYES.forEach((e, i) => {
      [-1, 1].forEach((s) => {
        const end = i === EYES.length - 1;
        r.seat({
          name: `eye ${s < 0 ? 'left' : 'right'} ${i + 1}`, body: girder, at: eyeAt(v, s * e), radius: 0.03, attach: 'weld', accepts: [hooks[s < 0 ? 0 : 1]],
          ...(end ? { holding: hooks[s < 0 ? 0 : 1] } : {}),
        });
      });
    });

    // --- The sling: two light cords, each from one of the block's shackles to its snap hook's swivel.
    const legs = hooks.map((hook, i) => r.cable({
      name: i === 0 ? 'left leg' : 'right leg', length: LEG, breaks: STRENGTH,
      points: [[block, [(i === 0 ? -1 : 1) * SHACKLE, BLOCK_START, Z0]], [hook, [eyeAt(v, (i === 0 ? -1 : 1) * EYES[EYES.length - 1])[0], Y_TRESTLE + D + TIE_UP, Z0]]],
    }));

    // --- The scaffold: galvanised tubes and a boarded deck at the variant's height under the trolley's last stop,
    // close-boarded across its front from the ground to the deck's top, with a toe board and guard rail along its back.
    const SX = 1.38, TR = 0.024, FACE = 0.025;
    const zFace = ZD + DECK_HALF; // the boarding's face, the front of the deck
    const zf = zFace - FACE - TR, zb = ZD - DECK_HALF - TR; // the standards
    const sc: PartDef[] = [];
    for (const x of [-SX, SX]) {
      sc.push(tube([x, 0, zf], [x, deck - 0.04, zf], TR));
      sc.push(tube([x, 0, zb], [x, deck + 0.75, zb], TR));
    }
    for (const z of [zf, zb]) sc.push(tube([-SX - 0.06, deck - 0.04 - TR, z], [SX + 0.06, deck - 0.04 - TR, z], TR));
    sc.push(tube([-SX - 0.06, 0.15, zb], [SX + 0.06, 0.15, zb], TR));
    // Transoms under the deck, from the boarding's back to just past the back standards.
    for (const x of [-SX, SX]) sc.push(tube([x, deck - 0.04 - 3 * TR, zf + TR], [x, deck - 0.04 - 3 * TR, zb - 0.05], TR));
    sc.push(tube([-SX - 0.06, deck + 0.5, zb], [SX + 0.06, deck + 0.5, zb], TR));
    for (const x of [-SX, SX]) for (const z of [zf, zb]) sc.push(slab([x - 0.07, 0, z - 0.07], [x + 0.07, 0.01, z + 0.07], { color: DARK, visualOnly: true }));
    r.body({ name: 'scaffold', at: [0, 0, 0], fixed: true, color: GALV, parts: sc });
    // The deck's boards, butting the boarding's back, and the toe board along the deck's back, between the standards.
    const boards: PartDef[] = [];
    const nb = 2;
    for (let i = 0; i < nb; i++) {
      const z0 = ZD - DECK_HALF + (2 * DECK_HALF * i) / nb, z1 = ZD - DECK_HALF + (2 * DECK_HALF * (i + 1)) / nb;
      boards.push(slab([-SX - 0.1, deck - 0.04, z0 + (i > 0 ? 0.003 : 0)], [SX + 0.1, deck, i < nb - 1 ? z1 - 0.003 : zFace - FACE]));
    }
    boards.push(slab([-SX + TR, deck, ZD - DECK_HALF - 0.02], [SX - TR, deck + 0.15, ZD - DECK_HALF]));
    r.body({ name: 'deck', at: [0, 0, 0], fixed: true, color: PINE, friction: 0.3, parts: boards });
    // The boarding, one slick face from the ground to the deck's top, so a girder hanging short meets one flat face at any
    // height and, pressed against it by the trolley and hoisted, slides up it and over the deck's edge as freely as it
    // hangs.
    const front: PartDef[] = [slab([-SX - 0.1, 0.03, zFace - FACE], [SX + 0.1, deck, zFace])];
    for (let y = 0.03 + 0.22; y < deck - 0.12; y += 0.22) {
      front.push(slab([-SX - 0.1, y - 0.003, zFace - 0.001], [SX + 0.1, y + 0.003, zFace + 0.002], { color: '#8d6c45', visualOnly: true, unlined: true }));
    }
    // Crossed braces drawn across it.
    const run = 2 * SX, rise = deck - 0.04 - 2 * TR - 0.06;
    const len = trig.hypot(run, rise), tilt = (trig.atan2(rise, run) * 180) / Math.PI;
    for (const s of [-1, 1]) front.push(part.box([len, 0.045, 0.008], { at: [0, 0.06 + rise / 2, zFace + 0.004], rot: [0, 0, s * tilt], color: GALV, visualOnly: true }));
    r.body({ name: 'boarding', at: [0, 0, 0], fixed: true, color: '#c39a66', friction: 0, parts: front });

    r.goal(r.outline(girder, { at: [0, deck + D / 2, ZD], horizontal: 0.06, vertical: 0.03, angle: 5 }), intact(legs[0]), intact(legs[1]));
  },
});
