//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hopper barge: a model hopper barge afloat in a glass basin in a harbour shed, a block in each of its four hoppers.
// Bring the water in the basin down to the red band on its gauge glass.
//
// The basin is 1.2 x 0.79 m inside, its water 50 cm deep, on a low stone plinth. Before its near side stands its gauge
// glass, a flat glass box 12 cm across and 34 cm long on a timber stand, sloping up toward the basin at 15 degrees and
// joined to it low down by a pipe, so its water stands at the basin's level; a red band is painted across its top glass a
// little below where the water meets that glass. Along the basin's far side a timber staging stands out from the far
// quay over the barge's berth. The barge (1.06 x 0.5 m, a solid 8 kg hull round four hoppers, an iron windlass on its
// deck at one end) lies at its berth under the staging. Its hoppers hold, from the stern: a balk of oak (3.5 kg, 4.9
// litres, the biggest), afloat in its hopper's water; a cast-iron block (24 kg, 3.0 L); a granite block (12 kg, 4.4 L,
// flecked); and a block of engineering brick (7 kg, 2.9 L, red, in three courses). Each block's top stands clear of the
// water, so its stuff shows from the deck. Each hopper is shut by an iron door under it, worked by a rod standing at its
// corner of the deck, a T-bar on top and an arm out along the deck's far side to a T-handle behind the hopper's middle:
// three stops, down, raised 4 cm, and up 16 cm, which slides the door out from under the hopper; let down, a sprung
// catch closes it. A winch on the near side warps the barge across the basin and back, 2 cm a click, by an endless rope
// to a traveller at the barge's end and round a sheave on the far quay; two travellers on guide wires let the barge rise
// and sink but keep it square. Twelve clicks bring it out from under the staging into the open water. Nothing can be
// carried and nothing leaves the basin.
//
// The crux is Archimedes' principle, and the stone thrown out of a boat on a pond. Carried in the barge a
// block holds up its own weight of water; lying on the bed, only its bulk. So a block dropped overboard lowers the
// water by its weight less its bulk, over the basin's area (and the gauge's), and the heavier for its size, the more:
// the iron 21.9 mm, the granite 8.0, the brick 4.3; the oak floats in its hopper either way and the water does not move
// (0.0 mm).
//
// The box: things dropped into water raise it, and to bring it down you must take something out, which nothing here
// can do. The trap: the oak, the biggest block and the one to try first, changes nothing, which seems to confirm the
// box; and, once one block's fall is seen, dropping another to make up the rest, which overshoots for good. A dropped
// block stays down until the reset, which puts every block back.
//
// The staging is the one step every answer shares. Under a joist a rod
// rises only to its middle stop (its T-bar meets the joist and it falls back), so no door opens there; and a rod raised
// catches the back of the fender post at its joist's end, so the barge comes out from under the staging only with all
// four rods down. Out at the twelfth click the rods are free; at the eleventh the T-bars stand under the posts and
// cannot rise; at the tenth they stand 2 mm behind them. A raised T-bar going out meets its post and holds the barge a
// sixth to a third of a click past the tenth stop (the most for the oak's, at the hull's end, the barge yawing), short
// of halfway to the next, so the winch, held there, gives up to the tenth stop and draws the barge back to it: let down
// then, the rods leave the barge two clicks short of the open water. Nothing grips a T-bar, the staging or the glass: a
// rod let down beside its post slides down it, and a door or the hull pressed on the glass holds nothing up. (With
// grip, a rod let down against its post would hang the barge on it by friction, its motor and its weight holding the
// barge up and the water some 3 mm down: with no block dropped that would open v2, and with the brick dropped and the
// oak's rod hung so, v1.) And the posts stand higher than a T-bar can reach, its rod right up and the barge risen with
// every block gone, so none can pass over a post and come down on its joist.
//
// Variants: which block, and so how far below the water as found the band stands.
//   v0  21.9 mm: warp the barge out and drop the iron (14 actions)
//   v1  8.0 mm: the granite
//   v2  4.3 mm: the brick
// A player tells them apart by looking, how far down the gauge glass the band stands below the water, and the blocks'
// sizes and stuff, the same in all three; or by trying, as each drop shows its fall at once. On the gauge's slope the
// water's edge moves 3.9 times as far as the level, and from where the player starts the band's middle stands 9, 17 and
// 48 px below the water's edge on the top glass in v2, v1 and v0 (the edge drawn 4 px thick, the band 6 px). On the
// basin's own glass v1's and v2's bands would stand a pixel apart seen from above.
// No answer opens another: the falls of the three blocks and of every two or three of them (brick and granite 12.3,
// iron and brick 26.2, iron and granite 29.9, all three 34.2) stand 3.6 mm or more apart, the band is 1.5 mm each way,
// and the nearest wrong level is 2.1 mm outside a band (the granite's against v2's). Falling past a smaller band after
// a bigger drop, the water holds it 0.1 s at most, where the goal asks a second. The goal, the notes, the barge, the
// blocks, the winch, the gauge and the band's width are the same in all three.
//
// How it is built:
// - The three blocks that sink stand in dry hoppers: each hopper is a tank of the barge's own, with no water, which the
//   core counts as hull and draws flooded (it draws the basin's water through everything in it), because a body resting
//   under water on a floating one creeps and rattles. The oak's hopper is open to the basin and the oak floats in it.
//   The barge so floats on its whole plan but the oak's well (13.0 cm deep, as the statics in REST_Y say), and the
//   windlass is what trims it level against that missing buoyancy at the stern.
// - The gauge is a tank turned so that its own up runs up the slope: the core takes a tank's top as its open rim, so a
//   tank laid along the slope the other way would spill over its low corner. Its pipe has a 1.5 cm bore: by the time
//   the room rests the gauge stands within 0.05 mm of the basin, where through a 6 mm bore it would still be 0.3 mm off
//   6 s after the iron's drop. The band is just inside its top glass, where the water meets the glass it is read
//   against; between that edge and the basin end the water's surface is seen through the glass for 6 cm of the slope.
// - The doors slide. Swung doors would leave a falling block wedged on a slanted leaf, a pair of leaves under one block
//   would set it rocking, and a hinged door hanging open would reach down to blocks lying on the bed. A sliding door
//   drags its block to the hopper's side as it goes, which tips it, so each well is wider every way than the block's
//   faces are across their diagonals, and no tipped block can wedge. The door follows its rod through a clutch that
//   takes up the drive when the rod passes halfway to its top stop, wherever that falls within a step (up to 2 cm late
//   at the rod's speed), so it is geared to open the door over the next 4.5 cm and may run on past clear rather than
//   stop short; below halfway the clutch is out and the catch, a notch, closes the door.
// - Each rod stands at its hopper's corner toward the stern, on the bulkhead before it, so its joist and fender post
//   stand between hoppers. Its handle stands on an arm, drawn only, behind the middle of its own hopper and 10 cm above
//   the deck, below the posts, which so hide none of the handles. With the handle on the T-bar, three of the four would
//   stand between two hoppers, and a player who had worked out the granite could take the rod between granite and
//   brick, which is the brick's. Rods at their hoppers' middles would read as well, but there the brick comes to rock
//   on its door for good far more often (see below), so the rods stand at the corners, and the arm, drawn only, changes
//   nothing they do.
// - On a barge rolled even 0.05 degrees the blocks creep downhill on their doors until they meet a wall, and each one
//   that moves rolls it more. So they are built against their hoppers' sides toward the stern, and the windlass (6 kg)
//   leaves the barge rolled 0.02 degrees that way. They grip their doors at 0.6 (friction 1.2 against the door's 0): at
//   0.3 a jolted block (the barge stopped hard on a post, a rod slammed into its joist) rocks on its door and never
//   comes to rest, its door shuddering under it. But no grip holds them still: a load resting on a floating body
//   creeps, as a grip under a carriage does. Every action, a click of the winch or of a rod, moves each block some
//   tenths of a millimetre across its door toward its hopper's near or far side, whichever way that block happens to go
//   and faster as it goes, so that after 20 to 40 actions it meets the side. With the doors welded on, the blocks
//   resting on the hull itself, they would creep faster still.
// - The barge hangs on a vertical slide from the travellers (40 kg), on a slide across the basin, and the warp pulls the
//   travellers, never the barge, so nothing holds it up or down. The joint is soft in roll: with pgsIterations 8 the
//   room creeps and never comes to rest, and at 12 the barge still rolls 0.3 degrees after the iron's drop; the room
//   runs at 20, for the brick (below). The winch pulls with only 0.7 N m (37 N on the warp), so a barge caught on a
//   post is not held there hard.
// - The rods are 0.6 kg with ccd and the posts 2.5 cm deep: with 0.15 kg rods and 6 mm posts a Shift-click of the winch
//   could drive a raised T-bar through its post.
// - A block light for its bulk rocks on the bed: an 8 kg brick of 4.2 L never comes to rest there, its spin turning
//   about every step, while at 2.4 kg a litre it rests. Hence the engineering brick.
// - The room does not always come to rest. After the iron's drop the barge rises 5 cm in the water, the oak (floating 9
//   cm deep) comes down onto its door, and the oak then rocks on its door for good, once spoilt or, in v0, solved. And
//   with nothing dropped: once a block has crept to its hopper's side, the brick, the lightest and narrowest, can stand
//   there tilted half a degree toward the side, one edge a millimetre into its door, rocking a tenth of a degree a step
//   (about 0.1 rad/s). It moves less than a tenth of a millimetre, its door holds, the water stays within 0.03 mm and a
//   person sees nothing, but the room does not rest. At pgsIterations 20 the brick rocks a while and then stands still.
//   Grip on the doors, frictionless hopper sides, kerbs round the foot of each hopper, heavier or welded doors, a
//   heavier hull and angular damping on the brick cure nothing, and pgsIterations 24 slows one action in ten to 3 to 7
//   s. It turns on small things: with the rods at their hoppers' middles, the brick rocks for good far more often. An
//   action comes to rest in 0.7 s at the median, 1.6 s for nine in ten and 2.5 s for 99 in 100, the brick rocking a
//   while at most 12.4 s.

import { defineRoom, part, type PartOpts } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

// --- The basin: glass on a stone plinth, its water 50 cm deep. The player stands on the near side (+z).
const PLINTH = 0.08;
const GLASS = 0.02;
const BED = PLINTH + GLASS;
const DEPTH = 0.5;
const WATER_Y = BED + DEPTH;
const BASIN_HEIGHT = 0.62;
const RIM = BED + BASIN_HEIGHT;
const BASIN_LENGTH = 1.2; // inside, along x
const BASIN_WIDTH = 0.79; // inside, across (z)
const BASIN_Z = -0.35; // the basin's middle line
const NEAR_FACE = BASIN_Z + BASIN_WIDTH / 2;
const FAR_FACE = BASIN_Z - BASIN_WIDTH / 2;
const AREA = BASIN_LENGTH * BASIN_WIDTH;

// --- The gauge glass: a flat glass box on a stand before the near side of the basin, sloping up toward it, joined to
// the basin low down by a pipe, so its water stands at the basin's level. Where the water meets its top glass moves
// along the slope 3.9 times as far as the level moves, and the red band is painted across that glass.
const GAUGE_SLOPE = 15; // degrees
const SLOPE = (GAUGE_SLOPE * Math.PI) / 180;
/**
 * Its inside, in its own frame: across (x), along (y, up the slope, toward the basin) and deep (z, square to its top
 * glass). Its own up is up the slope, so the water's open top, as the core takes it, is its high end, well above the water.
 */
const GAUGE_INSIDE: Vec3 = [0.12, 0.34, 0.016];
const GAUGE_ROT: Vec3 = [GAUGE_SLOPE - 90, 0, 0];
const GAUGE_WALL = 0.006;
/** Where along it (its own y) the water meets its top glass as found: two thirds of the way up, so it has room to fall. */
const GAUGE_WATERLINE = 0.06;
const GAUGE_X = -0.45;
const GAUGE_Y = WATER_Y - GAUGE_WATERLINE * trig.sin(SLOPE) - (GAUGE_INSIDE[2] / 2) * trig.cos(SLOPE);
/** Its high end stands 1.5 cm off the plinth. */
const GAUGE_Z = NEAR_FACE + GLASS + 0.08 + 0.015 + (GAUGE_INSIDE[1] / 2 + GAUGE_WALL) * trig.cos(SLOPE) + (GAUGE_INSIDE[2] / 2 + GAUGE_WALL) * trig.sin(SLOPE);
/** How high a point inside the gauge stands, from where it is along it and how deep in it (its own y and z). */
const gaugeHeight = (along: number, deep: number) => GAUGE_Y + along * trig.sin(SLOPE) + deep * trig.cos(SLOPE);
/** Where in the world a point given in the gauge's own frame stands. */
const gaugePoint = ([across, along, deep]: Vec3): Vec3 => [GAUGE_X + across, gaugeHeight(along, deep), GAUGE_Z - along * trig.cos(SLOPE) + deep * trig.sin(SLOPE)];
/** The water in the gauge as found, below the basin's level: its inside's long section cut at that level, times its width. */
const GAUGE_WATER = (() => {
  const [width, long, thick] = GAUGE_INSIDE;
  const corners: [number, number][] = [[-long / 2, -thick / 2], [long / 2, -thick / 2], [long / 2, thick / 2], [-long / 2, thick / 2]];
  const above = ([along, deep]: [number, number]) => gaugeHeight(along, deep) - WATER_Y;
  const wet: [number, number][] = [];
  corners.forEach((p, k) => {
    const q = corners[(k + 1) % corners.length];
    if (above(p) <= 0) wet.push(p);
    if (above(p) < 0 !== above(q) < 0) {
      const t = above(p) / (above(p) - above(q));
      wet.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  });
  const section = Math.abs(wet.reduce((sum, p, k) => { const q = wet[(k + 1) % wet.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  return section * width * 1000;
})();
/** The gauge's surface, which shares in every rise and fall of the basin's. */
const GAUGE_SURFACE = (GAUGE_INSIDE[0] * GAUGE_INSIDE[2]) / trig.sin(SLOPE);
/** Where along the gauge (its own y) its top glass stands at a height. */
const gaugeAlong = (height: number) => (height - gaugeHeight(0, GAUGE_INSIDE[2] / 2)) / trig.sin(SLOPE);

/** The four blocks, one in each hopper, from -x to +x: what each is, its size (x, y, z), its mass, its colour. */
interface Block { name: string; size: Vec3; mass: number; color: string }
const BLOCKS: readonly Block[] = [
  { name: 'oak', size: [0.19, 0.13, 0.2], mass: 3.5, color: '#d2b07a' },
  { name: 'iron', size: [0.14, 0.155, 0.14], mass: 24, color: '#3c3f47' },
  { name: 'granite', size: [0.16, 0.172, 0.16], mass: 12, color: '#9a9590' },
  { name: 'brick', size: [0.135, 0.158, 0.135], mass: 7, color: '#b4492f' },
];
const floats = (block: Block) => block.mass / (block.size[0] * block.size[1] * block.size[2]) < 1000;
/**
 * The three that sink grip their doors at 0.6 (1.2 against the door's 0): at 0.3 a jolted block rocks on its door and
 * never comes to rest, its door shuddering under it, and at 0 or 1.0 the brick, once crept to its hopper's side, rocks
 * there. No grip stops the creep (see the header).
 */
const BLOCK_FRICTION = 1.2;

// --- The barge, in its own frame: its origin on the middle of its bottom, its length along x, its far side toward -z.
// Each hopper is a well through the hull, larger than its block, closed at the bottom by a door.
const HULL_BEAM = 0.5;
const HULL_DEPTH = 0.22;
const HULL_MASS = 8;
const BULKHEAD = 0.025;
const HULL_END = 0.035;
const WELLS: readonly { x: number; z: number }[] = BLOCKS.map((block) => {
  // A block that sinks has room to tip any way in its well and still fall clear: the well is wider every way than the
  // block's faces are across their diagonals. The oak floats clear of its well's sides.
  const [width, height, depth] = block.size;
  if (floats(block)) return { x: width + 0.05, z: depth + 0.05 };
  return { x: trig.hypot(width, height) + 0.006, z: trig.hypot(depth, height) + 0.006 };
});
const HULL_LENGTH = WELLS.reduce((sum, well) => sum + well.x, 0) + 3 * BULKHEAD + 2 * HULL_END;
const WELL_X = WELLS.map((_, k) => -HULL_LENGTH / 2 + HULL_END + WELLS.slice(0, k).reduce((sum, well) => sum + well.x + BULKHEAD, 0) + WELLS[k].x / 2);
/** Each hopper's rod stands at its corner toward -x, on the bulkhead (or the end) before it, so its joist is clear of the hopper. */
const ROD_X = WELLS.map((well, k) => WELL_X[k] - well.x / 2 - (k === 0 ? HULL_END : BULKHEAD) / 2);
// A hopper's door is an iron plate under the hull, which its rod slides out from under the well toward the far side.
const DOOR_THICK = 0.012;
const DOOR_MASS = 1;
// Each hopper's rod stands up from the far strip of the deck at its corner, a T-bar on top: three stops.
const ROD_Z = -0.2;
const ROD_TOP = HULL_DEPTH + 0.22; // the T-bar's middle, above the barge's bottom
const ROD_STOPS = [0, 0.04, 0.16];
const ROD_MASS = 0.6;
const T_BAR: Vec3 = [0.05, 0.015, 0.008];
/** The arm from a rod out to its handle, drawn only: the handle stands behind the middle of the rod's own hopper. */
const ARM_THICK = 0.012;
/** The arm stands out from the rod 10 cm above the deck, below the fender posts, so they hide none of the handles. */
const ARM_Y = HULL_DEPTH + 0.1 - ROD_TOP;
/** An iron windlass on the deck at the brick's end, as heavy as it takes to trim the barge with its blocks aboard. */
const WINDLASS_MASS = 6;
const WINDLASS_AT: Vec3 = [HULL_LENGTH / 2 - 0.018, HULL_DEPTH, 0.087];

// --- Where the barge lies: at its berth under the staging, its far side 2 cm off the far glass, and warped out across
// the basin, twelve clicks of the winch, 2 cm a click.
const BERTH_Z = FAR_FACE + 0.02 + HULL_BEAM / 2;
const CLICK = 0.02;
const CLICKS = 12;
const TRAVEL = CLICK * CLICKS;
/**
 * Where the barge's bottom stands when it floats with all four blocks aboard: its dry hoppers count as hull, so it
 * floats on its whole plan but the oak's open well, carrying everything but the oak, less what its doors displace.
 */
const OAK_WELL = WELLS[BLOCKS.findIndex(floats)];
const CARRIED = HULL_MASS + WINDLASS_MASS + 4 * (DOOR_MASS + ROD_MASS) + BLOCKS.filter((block) => !floats(block)).reduce((sum, block) => sum + block.mass, 0);
const DOORS_BULK = WELLS.reduce((sum, well) => sum + (well.x - 0.002) * DOOR_THICK * (well.z + 0.02), 0) * 1000;
const REST_Y = WATER_Y - (CARRIED - DOORS_BULK) / 1000 / (HULL_LENGTH * HULL_BEAM - OAK_WELL.x * OAK_WELL.z);
const T_BAR_Y = REST_Y + ROD_TOP;

// --- The staging over the berth: four joists out from the far quay, one over each rod's way, each ending in a fender
// post. Under a joist a rod rises to its first stop and no further; raised, its T-bar catches the post. The posts stand
// higher than a T-bar can ever reach, its rod right up and the barge risen with every block gone, so no T-bar can pass
// over one and come down on its joist.
const JOIST_WIDTH = 0.065;
const JOIST_UNDER = T_BAR_Y + 0.06;
const JOIST_DEEP = 0.07;
const POST_BOTTOM = T_BAR_Y + 0.02;
const POST_TOP = T_BAR_Y + 0.26;
/**
 * The posts are 2.5 cm deep. At the winch's last stop a T-bar stands 5 mm in front of its post, at the one before it
 * under the post, 7 mm in from its front and 10 mm from its back, and at the one before that 2 mm behind it, under the
 * joist. So a raised T-bar going out meets the post's back and holds the barge a sixth to a third of a click past that
 * stop (the most for the oak's rod at the hull's end, the barge yawing as it is held there), short of halfway, and the
 * winch, held there, gives up to the stop behind and draws the barge back to it: lowering the rods then leaves the
 * barge two clicks short of the open water.
 */
const POST_THICK = 0.025;
/** The posts' front face: the T-bars stand 5 mm clear of it with the barge warped all the way out. */
const POST_Z = BERTH_Z + ROD_Z + TRAVEL - T_BAR[2] / 2 - 0.005;
const QUAY_Z = FAR_FACE - GLASS - 0.4; // the far quay runs back from the glass to here
const STAGING_POST_X = 0.38;

// --- The travellers on the guide wires at the barge's ends, and the warp: an endless rope from the winch's drum on the
// near side to the traveller, and back from it round a sheave on the far quay to the drum.
const GUIDE_X = 0.56;
const GUIDE_Y = RIM + 0.14;
const GUIDE_FROM = NEAR_FACE + GLASS + 0.05;
const GUIDE_TO = QUAY_Z + 0.2;
const ROPE_Y = GUIDE_Y + 0.03;
const CLICK_TURN = Math.PI / 3; // a sixth of a turn a click
const DRUM_R = CLICK / CLICK_TURN; // 1.9 cm, so the winch's 0.7 N m pulls 37 N on the warp
const DRUM_Z = NEAR_FACE + GLASS + 0.22;
const DRUM_X = 0.58;
const SHEAVE_Z = QUAY_Z + 0.12;
const ROPE_A_X = 0.56;
const ROPE_B_X = 0.605;

const STONE = '#b9b2a6', TIMBER = '#8a6a48', PLANK = '#c9ab7c', LINING = '#e2d2b0', IRON = '#4a4f5c', DOOR_C = '#7d858c', HULL_C = '#2f3d48', RED = '#c8322a';

/**
 * How far a block dropped overboard brings the water down: carried, it held up its weight of water; on the bed, only its
 * bulk; the difference spread over the basin and its gauge.
 */
const fallOf = (name: string) => {
  const block = BLOCKS.find((each) => each.name === name)!;
  return (block.mass / 1000 - block.size[0] * block.size[1] * block.size[2]) / (AREA + GAUGE_SURFACE);
};

/** A version of the room: where the red band's middle stands (metres up), and so which block. */
interface Variant { block: string; band: number }
const VARIANTS: readonly Variant[] = ['iron', 'granite', 'brick'].map((block) => ({ block, band: WATER_Y - fallOf(block) }));
const BAND = 0.0015; // the band's half width

/** A box from its extents along x, y and z, in its body's frame. */
const slab = ({ x: [x0, x1], y: [y0, y1], z: [z0, z1], ...options }: { x: [number, number]; y: [number, number]; z: [number, number] } & PartOpts): PartDef =>
  part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { ...options, at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });

/** A mark painted on a block, drawn only: a thin box just proud of its faces. */
const mark = ({ at, size, color }: { at: Vec3; size: Vec3; color: string }): PartDef => part.box(size, { at, color, visualOnly: true, unlined: true });

/**
 * What each block is made of, drawn on it so it shows from the deck: the granite flecked dark and light, the brick in
 * three courses of bricks with their mortar, the oak's grain along its top and its rings on its ends; the iron is plain.
 */
function blockMarks({ block }: { block: Block }): PartDef[] {
  const [w, h, d] = block.size;
  const marks: PartDef[] = [];
  if (block.name === 'granite') {
    // Flecks on the top and the four sides, at fixed scattered places.
    const spots = [[-0.3, 0.2], [0.25, -0.35], [0.05, 0.4], [-0.38, -0.25], [0.36, 0.12], [-0.1, -0.05], [0.18, 0.3], [-0.22, 0.38]];
    spots.forEach(([u, v], k) => {
      const color = k % 2 ? '#d8d4ce' : '#4d4a48';
      marks.push(mark({ at: [u * w, h / 2 + 0.0006, v * d], size: [0.012, 0.001, 0.009], color }));
      marks.push(mark({ at: [u * w, v * h, d / 2 + 0.0006], size: [0.011, 0.008, 0.001], color }));
      marks.push(mark({ at: [u * w, -v * h, -d / 2 - 0.0006], size: [0.011, 0.008, 0.001], color }));
      marks.push(mark({ at: [w / 2 + 0.0006, v * h, u * d], size: [0.001, 0.008, 0.011], color }));
      marks.push(mark({ at: [-w / 2 - 0.0006, -v * h, u * d], size: [0.001, 0.008, 0.011], color }));
    });
  } else if (block.name === 'brick') {
    // Three courses: mortar beds round the four sides between them, and the head joints, staggered course by course.
    const mortar = '#d9cfbf', course = h / 3;
    for (let k = 1; k < 3; k++) {
      const y = -h / 2 + k * course;
      marks.push(mark({ at: [0, y, d / 2 + 0.0006], size: [w + 0.001, 0.005, 0.001], color: mortar }));
      marks.push(mark({ at: [0, y, -d / 2 - 0.0006], size: [w + 0.001, 0.005, 0.001], color: mortar }));
      marks.push(mark({ at: [w / 2 + 0.0006, y, 0], size: [0.001, 0.005, d + 0.001], color: mortar }));
      marks.push(mark({ at: [-w / 2 - 0.0006, y, 0], size: [0.001, 0.005, d + 0.001], color: mortar }));
    }
    for (let k = 0; k < 3; k++) {
      const y = -h / 2 + (k + 0.5) * course, shift = k % 2 ? 0.25 : -0.05;
      marks.push(mark({ at: [shift * w, y, d / 2 + 0.0006], size: [0.005, course - 0.005, 0.001], color: mortar }));
      marks.push(mark({ at: [-shift * w, y, -d / 2 - 0.0006], size: [0.005, course - 0.005, 0.001], color: mortar }));
      marks.push(mark({ at: [w / 2 + 0.0006, y, shift * d], size: [0.001, course - 0.005, 0.005], color: mortar }));
      marks.push(mark({ at: [-w / 2 - 0.0006, y, -shift * d], size: [0.001, course - 0.005, 0.005], color: mortar }));
    }
    // The top course's bricks seen from above.
    marks.push(mark({ at: [0, h / 2 + 0.0006, 0.08 * d], size: [w + 0.001, 0.001, 0.005], color: mortar }));
  } else if (block.name === 'oak') {
    // Grain along the top, and growth rings on its two ends.
    for (const v of [-0.32, -0.12, 0.06, 0.27]) marks.push(mark({ at: [0, h / 2 + 0.0006, v * d], size: [w * 0.92, 0.001, 0.003], color: '#a9844f' }));
    for (const side of [-1, 1]) {
      for (const r of [0.025, 0.045, 0.065]) {
        marks.push(part.cylinder(r, 0.001, { at: [side * (w / 2 + 0.0008), -0.01, 0.01], rot: [0, 0, 90], color: '#b38d58', visualOnly: true }));
        marks.push(part.cylinder(r - 0.006, 0.0012, { at: [side * (w / 2 + 0.0009), -0.01, 0.01], rot: [0, 0, 90], color: block.color, visualOnly: true, unlined: true }));
      }
    }
  }
  return marks;
}

export default defineRoom({
  id: 'hopper-barge',
  number: 228,
  title: 'Hopper barge',
  group: 'Water',
  abilities: ['quantitative-reasoning'],
  goal: 'Bring the water in the basin down to the red band on its gauge glass.',
  notes: 'Each hopper is closed by an iron door under it, worked by the rod whose handle stands behind it on deck. A rod ' +
    'has three stops: down, raised, and up, which slides the door out from under the hopper; let down again, the door ' +
    'closes. Under the staging a rod rises only to its middle stop, and a rod raised there catches the post at the end ' +
    'of its joist, so the barge comes out from under the staging only with its rods down. The winch warps the barge ' +
    'across the basin and back, twelve clicks out. The gauge glass is joined to the basin low down, so its water stands ' +
    'at the basin\'s level. The blocks are cast iron, granite, brick and oak.',
  palette: 'harbour',
  physics: { pgsIterations: 20 },
  size: [4.4, 2.8, 4.0],
  spawn: { at: [-0.3, 1.0], look: [0, 0.4, BASIN_Z + 0.1] },
  variants: VARIANTS,
  solution: ({ block }: Variant): SolutionStep[] => [
    { click: 'winch', times: CLICKS },
    { click: `${block} rod`, times: 2 },
  ],
  build(r, variant: Variant) {
    // The plinth and the glass basin.
    const outerX = BASIN_LENGTH / 2 + GLASS, outerZ = BASIN_WIDTH / 2 + GLASS;
    r.body({
      name: 'plinth', at: [0, 0, BASIN_Z], fixed: true, role: 'fixed', parts: [
        slab({ x: [-outerX - 0.08, outerX + 0.08], y: [0, PLINTH], z: [-outerZ - 0.08, outerZ + 0.08], color: STONE }),
        slab({ x: [-outerX, outerX], y: [PLINTH, BED], z: [-outerZ, outerZ], color: '#6f8792' }),
      ],
    });
    // Nothing grips the glass: a door or the hull pressed against it holds nothing up.
    r.body({
      name: 'basin', at: [0, 0, BASIN_Z], fixed: true, role: 'fixed', friction: 0, parts: [
        slab({ x: [-outerX, -BASIN_LENGTH / 2], y: [BED, RIM], z: [-outerZ, outerZ], clear: true }),
        slab({ x: [BASIN_LENGTH / 2, outerX], y: [BED, RIM], z: [-outerZ, outerZ], clear: true }),
        slab({ x: [-BASIN_LENGTH / 2, BASIN_LENGTH / 2], y: [BED, RIM], z: [-outerZ, -BASIN_WIDTH / 2], clear: true }),
        slab({ x: [-BASIN_LENGTH / 2, BASIN_LENGTH / 2], y: [BED, RIM], z: [BASIN_WIDTH / 2, outerZ], clear: true }),
      ],
    });
    const floatingMass = HULL_MASS + WINDLASS_MASS + 4 * (DOOR_MASS + ROD_MASS) + BLOCKS.reduce((sum, block) => sum + block.mass, 0);
    const basin = r.tank({ name: 'basin', at: [0, BED + BASIN_HEIGHT / 2, BASIN_Z], size: [BASIN_LENGTH, BASIN_HEIGHT, BASIN_WIDTH], water: AREA * DEPTH * 1000 - floatingMass });

    // The gauge glass on its stand, the red band painted across its top glass, just inside, where the glass stands at
    // the band's height; and the pipe that joins it to the basin low down.
    const [gaugeWidth, gaugeLong, gaugeThick] = GAUGE_INSIDE;
    const halfX = gaugeWidth / 2, halfL = gaugeLong / 2, halfT = gaugeThick / 2, wall = GAUGE_WALL;
    r.body({
      name: 'gauge glass', at: [GAUGE_X, GAUGE_Y, GAUGE_Z], rot: GAUGE_ROT, fixed: true, role: 'fixed', parts: [
        slab({ x: [-halfX - wall, halfX + wall], y: [-halfL - wall, halfL + wall], z: [halfT, halfT + wall], clear: true }),
        slab({ x: [-halfX - wall, halfX + wall], y: [-halfL - wall, halfL + wall], z: [-halfT - wall, -halfT], clear: true }),
        ...[-1, 1].map((side) => slab({ x: side < 0 ? [-halfX - wall, -halfX] : [halfX, halfX + wall], y: [-halfL - wall, halfL + wall], z: [-halfT, halfT], clear: true })),
        ...[-1, 1].map((end) => slab({ x: [-halfX, halfX], y: end < 0 ? [-halfL - wall, -halfL] : [halfL, halfL + wall], z: [-halfT, halfT], color: TIMBER })),
        slab({ x: [-halfX, halfX], y: [gaugeAlong(variant.band - BAND), gaugeAlong(variant.band + BAND)], z: [halfT + 0.001, halfT + 0.002], color: RED, visualOnly: true, unlined: true }),
      ],
    });
    const gauge = r.tank({ name: 'gauge', at: [GAUGE_X, GAUGE_Y, GAUGE_Z], rot: GAUGE_ROT, size: GAUGE_INSIDE, water: GAUGE_WATER });
    // The stand: a leg under each end of the gauge, and a rail between them.
    const legs = [-0.12, 0.12].map((along) => gaugePoint([0, along, -halfT - wall]));
    r.body({
      name: 'gauge stand', at: [0, 0, 0], fixed: true, color: TIMBER, parts: [
        ...legs.map(([legX, legTop, legZ]) => slab({ x: [legX - 0.02, legX + 0.02], y: [0, legTop - 0.012], z: [legZ - 0.02, legZ + 0.02] })),
        slab({ x: [GAUGE_X - 0.015, GAUGE_X + 0.015], y: [0.12, 0.15], z: [legs[1][2], legs[0][2]] }),
      ],
    });
    const lowPort = gaugePoint([0, -halfL + 0.02, 0]);
    const basinPort: Vec3 = [GAUGE_X, BED + 0.04, NEAR_FACE - 0.03];
    // It runs out low beside the stand, clear of its legs and rail, and turns in under the gauge's low end.
    const besideStand = GAUGE_X + 0.06;
    r.pipe({
      name: 'gauge pipe', from: [basin, basinPort], to: [gauge, lowPort], bore: 0.015,
      via: [
        [besideStand, BED + 0.04, basinPort[2]], [besideStand, BED + 0.04, lowPort[2] + 0.03],
        [GAUGE_X, BED + 0.04, lowPort[2] + 0.03], [GAUGE_X, lowPort[1] - 0.03, lowPort[2] + 0.03],
      ],
    });

    // The far quay and the staging over the berth: two posts on the quay, a beam across them, and four joists out over
    // the water, each ending in a fender post. Nothing grips the staging, so a T-bar pressed against a post slides on it.
    const beamZ = QUAY_Z + 0.1;
    const beamBottom = JOIST_UNDER + JOIST_DEEP;
    const stagingParts: PartDef[] = [
      slab({ x: [-outerX - 0.3, outerX + 0.3], y: [0, RIM], z: [QUAY_Z, FAR_FACE - GLASS - 0.001], color: STONE }),
      ...[-STAGING_POST_X, STAGING_POST_X].map((postX) => slab({ x: [postX - 0.035, postX + 0.035], y: [RIM, beamBottom], z: [beamZ - 0.035, beamZ + 0.035], color: TIMBER })),
      slab({ x: [-0.62, 0.62], y: [beamBottom, beamBottom + 0.06], z: [beamZ - 0.05, beamZ + 0.05], color: TIMBER }),
      // A planked walk along the staging's back, over the quay.
      slab({ x: [-0.62, 0.62], y: [beamBottom + 0.06, beamBottom + 0.08], z: [QUAY_Z, beamZ + 0.16], color: PLANK }),
    ];
    for (const rodX of ROD_X) {
      stagingParts.push(
        slab({ x: [rodX - JOIST_WIDTH / 2, rodX + JOIST_WIDTH / 2], y: [JOIST_UNDER, beamBottom], z: [beamZ - 0.05, POST_Z - POST_THICK], color: TIMBER }),
        slab({ x: [rodX - JOIST_WIDTH / 2, rodX + JOIST_WIDTH / 2], y: [POST_BOTTOM, POST_TOP], z: [POST_Z - POST_THICK, POST_Z], color: PLANK }),
      );
    }
    r.body({ name: 'staging', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 0, parts: stagingParts });

    // The travellers: a block riding each guide wire at the barge's ends, with a sleeve the barge's end post slides up
    // and down in. One body, on a slide across the basin.
    const travellers = r.body({
      name: 'travellers', at: [0, GUIDE_Y, BERTH_Z], mass: 40, color: IRON, parts: [
        ...[-1, 1].flatMap((side) => [
          part.box([0.04, 0.04, 0.07], { at: [side * GUIDE_X, 0, 0], visualOnly: true }),
          part.cylinder(0.02, 0.05, { at: [side * GUIDE_X, -0.045, 0], visualOnly: true }),
        ]),
        part.box([0.02, 0.02, 0.02], { at: [GUIDE_X, 0.03, 0] }),
        part.box([ROPE_B_X - ROPE_A_X + 0.02, 0.012, 0.012], { at: [(ROPE_A_X + ROPE_B_X) / 2, ROPE_Y - GUIDE_Y, 0], visualOnly: true }),
      ],
    });
    r.slide(r.room, travellers, { at: [0, GUIDE_Y, BERTH_Z], axis: [0, 0, 1], limits: [-0.01, TRAVEL + 0.01], friction: 20 });
    // The guide wires, drawn across the basin from post to post.
    r.body({
      name: 'guide wires', at: [0, 0, 0], fixed: true, color: IRON, parts: [-1, 1].flatMap((side) => [
        part.cylinder(0.004, GUIDE_FROM - GUIDE_TO, { at: [side * GUIDE_X, GUIDE_Y, (GUIDE_FROM + GUIDE_TO) / 2], rot: [90, 0, 0], visualOnly: true }),
        slab({ x: [side * GUIDE_X - 0.0125, side * GUIDE_X + 0.0125], y: [PLINTH, GUIDE_Y + 0.02], z: [GUIDE_FROM - 0.0125, GUIDE_FROM + 0.0125], color: TIMBER }),
      ]),
    });

    // The barge: a solid hull round four wells, decked, an iron windlass on the deck at the brick's end.
    const hullParts: PartDef[] = [];
    const wellEdges = WELLS.map((well, k) => ({ x0: WELL_X[k] - well.x / 2, x1: WELL_X[k] + well.x / 2, z0: -well.z / 2, z1: well.z / 2 }));
    // Between and beyond the wells, full beam; beside each well, from its sides out to the hull's.
    const solid = (extent: { x: [number, number]; z: [number, number] }) => {
      hullParts.push(slab({ ...extent, y: [0, HULL_DEPTH], color: HULL_C }), slab({ ...extent, y: [HULL_DEPTH, HULL_DEPTH + 0.004], color: PLANK, visualOnly: true }));
    };
    let x = -HULL_LENGTH / 2;
    for (const edge of wellEdges) {
      solid({ x: [x, edge.x0], z: [-HULL_BEAM / 2, HULL_BEAM / 2] });
      solid({ x: [edge.x0, edge.x1], z: [-HULL_BEAM / 2, edge.z0] });
      solid({ x: [edge.x0, edge.x1], z: [edge.z1, HULL_BEAM / 2] });
      // The hopper's lining, light timber, so its block shows in it.
      for (const [x0, x1, z0, z1] of [[edge.x0 - 0.004, edge.x0 + 0.001, edge.z0, edge.z1], [edge.x1 - 0.001, edge.x1 + 0.004, edge.z0, edge.z1], [edge.x0, edge.x1, edge.z0 - 0.004, edge.z0 + 0.001], [edge.x0, edge.x1, edge.z1 - 0.001, edge.z1 + 0.004]]) {
        hullParts.push(slab({ x: [x0, x1], y: [0.002, HULL_DEPTH], z: [z0, z1], color: LINING, visualOnly: true, unlined: true }));
      }
      x = edge.x1;
    }
    solid({ x: [x, HULL_LENGTH / 2], z: [-HULL_BEAM / 2, HULL_BEAM / 2] });
    // The deck planking, the hoppers' coamings and the rods' guides, drawn on top; the end posts, up into the travellers'
    // sleeves, on brackets off the hull's ends.
    for (const [k, edge] of wellEdges.entries()) {
      const rim = 0.012, high = 0.025;
      hullParts.push(
        slab({ x: [edge.x0 - rim, edge.x1 + rim], y: [HULL_DEPTH, HULL_DEPTH + high], z: [edge.z0 - rim, edge.z0], color: TIMBER, visualOnly: true }),
        slab({ x: [edge.x0 - rim, edge.x1 + rim], y: [HULL_DEPTH, HULL_DEPTH + high], z: [edge.z1, edge.z1 + rim], color: TIMBER, visualOnly: true }),
        slab({ x: [edge.x0 - rim, edge.x0], y: [HULL_DEPTH, HULL_DEPTH + high], z: [edge.z0, edge.z1], color: TIMBER, visualOnly: true }),
        slab({ x: [edge.x1, edge.x1 + rim], y: [HULL_DEPTH, HULL_DEPTH + high], z: [edge.z0, edge.z1], color: TIMBER, visualOnly: true }),
        part.cylinder(0.012, 0.05, { at: [ROD_X[k], HULL_DEPTH + 0.025, ROD_Z], color: IRON, visualOnly: true }),
      );
    }
    for (const side of [-1, 1]) {
      const postBottom = HULL_DEPTH - 0.04, postTop = GUIDE_Y - 0.02 - REST_Y;
      hullParts.push(
        slab({ x: side < 0 ? [-GUIDE_X - 0.015, -HULL_LENGTH / 2] : [HULL_LENGTH / 2, GUIDE_X + 0.015], y: [postBottom, HULL_DEPTH], z: [-0.02, 0.02], color: TIMBER, visualOnly: true }),
        part.cylinder(0.011, postTop - postBottom, { at: [side * GUIDE_X, (postBottom + postTop) / 2, 0], color: TIMBER, visualOnly: true }),
      );
    }
    const bargeAt: Vec3 = [0, REST_Y, BERTH_Z];
    const barge = r.body({ name: 'barge', at: bargeAt, mass: HULL_MASS, role: 'cargo', friction: 0, parts: hullParts });
    r.slide(travellers, barge, { at: bargeAt, axis: [0, 1, 0], limits: [-0.06, 0.2], friction: 0 });
    // An iron windlass on the deck at the brick's end, its weight what trims the barge level with its load aboard.
    const windlass = r.body({
      name: 'windlass', at: [WINDLASS_AT[0], REST_Y + WINDLASS_AT[1], BERTH_Z + WINDLASS_AT[2]], mass: WINDLASS_MASS, color: IRON, parts: [
        part.box([0.03, 0.012, 0.16], { at: [0, 0.006, 0] }),
        ...[-0.07, 0.07].map((dz) => part.box([0.03, 0.06, 0.012], { at: [0, 0.042, dz], visualOnly: true })),
        part.cylinder(0.016, 0.13, { at: [0, 0.05, 0], rot: [90, 0, 0], color: TIMBER, visualOnly: true }),
        part.box([0.008, 0.04, 0.008], { at: [0, 0.07, 0.085], visualOnly: true }),
      ],
    });
    r.weld(barge, windlass);

    // Each hopper: its door, its rod, and its block on the door. The three that sink stand in dry hoppers (see the
    // header); the oak's hopper is open to the basin, and the oak floats in it.
    BLOCKS.forEach((block, hopper) => {
      const wellX = WELL_X[hopper], well = WELLS[hopper];
      const rodAt: Vec3 = [ROD_X[hopper], T_BAR_Y, BERTH_Z + ROD_Z];
      const rodShaft = ROD_TOP - HULL_DEPTH + 0.04;
      // Its arm reaches from the rod along the far strip to behind the hopper's middle, where its handle is.
      const reach = wellX - ROD_X[hopper];
      // Nothing grips a T-bar, so a rod pressed against a fender post slides on it and never hangs the barge there.
      const rod = r.body({
        name: `${block.name} rod`, at: rodAt, mass: ROD_MASS, color: IRON, role: 'worked', ccd: true, friction: 0,
        parts: [
          part.box(T_BAR),
          part.cylinder(0.006, rodShaft, { at: [0, -rodShaft / 2, 0], visualOnly: true }),
          part.box([reach, ARM_THICK, ARM_THICK], { at: [reach / 2, ARM_Y, 0], visualOnly: true }),
        ],
      });
      const rodSlide = r.slide(barge, rod, {
        at: rodAt, axis: [0, 1, 0], stops: ROD_STOPS, limits: [-0.002, ROD_STOPS[2] + 0.002], stiffness: 3000, damping: 150, maxForce: 20,
        handle: { name: `${block.name} rod`, at: [reach, ARM_Y + ARM_THICK / 2, 0], normal: [0, 1, 0], look: 'slide' },
      });
      // The door: an iron plate under the well, held shut by a sprung catch. Once the rod is past halfway to its top
      // stop, it drives the door out from under the well toward the barge's far side, and back as the rod comes down.
      const doorTravel = well.z + 0.005;
      const doorAt: Vec3 = [wellX, REST_Y - DOOR_THICK / 2, BERTH_Z];
      const door = r.body({
        name: `${block.name} door`, at: doorAt, mass: DOOR_MASS, color: DOOR_C, friction: 0,
        parts: [part.box([well.x - 0.002, DOOR_THICK, well.z + 0.02])],
      });
      // The clutch takes up the drive wherever the rod stands when it passes halfway (10 cm, give or take a step's travel),
      // so the drive is geared to open the door fully over the rod's next 4.5 cm, and the door runs on a little past
      // clear of the well rather than ever stopping short of it.
      const doorSlide = r.slide(barge, door, { at: doorAt, axis: [0, 0, -1], limits: [-0.002, 1.35 * doorTravel], stiffness: 4000, damping: 300, maxForce: 200, notches: { at: [0], hold: 60 } });
      r.couple(rodSlide, doorSlide, doorTravel / 0.045, 0, { clutch: { joint: rodSlide, engaged: 2 } });
      const [width, height, depth] = block.size;
      if (floats(block)) {
        // The oak floats in its hopper's water, open to the basin, clear of its doors.
        r.body({ name: block.name, at: [wellX, WATER_Y - block.mass / 1000 / (width * depth) + height / 2, BERTH_Z], mass: block.mass, color: block.color, parts: [part.box(block.size), ...blockMarks({ block })] });
        return;
      }
      // A block that sinks stands on its door in a dry hopper (see the header).
      r.tank({ name: `${block.name} hopper`, body: barge, at: [wellX, REST_Y + HULL_DEPTH / 2, BERTH_Z], size: [well.x, HULL_DEPTH, well.z] });
      r.body({ name: block.name, at: [wellX - 0.95 * (well.x - width) / 2, REST_Y + height / 2 + 0.0005, BERTH_Z], mass: block.mass, color: block.color, restitution: 0, friction: BLOCK_FRICTION, parts: [part.box(block.size), ...blockMarks({ block })] });
    });

    // The winch on the near side: a drum between two cheeks, cranked a sixth of a turn a click, and the endless warp.
    const drumAt: Vec3 = [DRUM_X, ROPE_Y - DRUM_R, DRUM_Z];
    r.body({
      name: 'winch stand', at: [DRUM_X, 0, DRUM_Z], fixed: true, color: TIMBER, parts: [
        ...[-0.086, 0.086].map((dx) => slab({ x: [dx - 0.012, dx + 0.012], y: [0, drumAt[1] + 0.04], z: [-0.06, 0.06] })),
        slab({ x: [-0.1, 0.1], y: [0, 0.05], z: [-0.12, 0.12] }),
      ],
    });
    const drum = r.body({
      name: 'winch', at: drumAt, mass: 3, color: IRON, role: 'worked', parts: [
        part.cylinder(DRUM_R, 0.12, { rot: [0, 0, 90], color: TIMBER }),
        ...[-0.065, 0.065].map((dx) => part.cylinder(DRUM_R + 0.03, 0.008, { at: [dx, 0, 0], rot: [0, 0, 90] })),
        // The crank: an arm out from the drum's end, past its cheek, and a handle.
        part.box([0.012, 0.15, 0.025], { at: [0.11, 0.075, 0], visualOnly: true }),
        part.cylinder(0.012, 0.07, { at: [0.14, 0.15, 0], rot: [0, 0, 90], visualOnly: true, color: TIMBER }),
      ],
    });
    const crank = r.hinge(r.room, drum, {
      at: drumAt, axis: [-1, 0, 0], stops: Array.from({ length: CLICKS + 1 }, (_, k) => k * CLICK_TURN), stiffness: 300, damping: 20, maxForce: 0.7,
      handle: { name: 'winch', at: [0.17, 0.15, 0], normal: [1, 0, 0], look: 'crank' },
    });
    r.cable({
      name: 'warp', drum: { joint: crank, radius: DRUM_R },
      points: [[null, [ROPE_A_X, ROPE_Y, drumAt[2]]], [travellers, [ROPE_A_X, ROPE_Y, BERTH_Z]]],
    });
    r.cable({
      name: 'warp back', drum: { joint: crank, radius: -DRUM_R },
      points: [
        [null, [ROPE_B_X, ROPE_Y - 2 * DRUM_R, drumAt[2]]],
        [null, [ROPE_B_X, ROPE_Y - 2 * DRUM_R, SHEAVE_Z]],
        [null, [ROPE_B_X, ROPE_Y, SHEAVE_Z]],
        [travellers, [ROPE_B_X, ROPE_Y, BERTH_Z]],
      ],
    });
    r.body({
      name: 'sheave', at: [ROPE_B_X, ROPE_Y - DRUM_R, SHEAVE_Z], fixed: true, color: IRON, parts: [
        part.cylinder(DRUM_R, 0.016, { rot: [0, 0, 90], visualOnly: true }),
        slab({ x: [0.01, 0.03], y: [RIM - (ROPE_Y - DRUM_R), 0.01], z: [-0.02, 0.02], color: TIMBER }),
      ],
    });

    r.goal(basin.surface(variant.band - BAND, variant.band + BAND));
  },
});
