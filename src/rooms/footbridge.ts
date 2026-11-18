//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Footbridge: a meadow yard 16.5 m long and 8 wide, a ditch running down it at the foot of a garden wall, and a rack of
// five planks in a porch at its near end, behind a glazed screen that looks down the ditch. The robot is a body here
// (src/core/body.ts). The ditch's width is seen across the view from the rack, and a wrong plank costs a walk (see
// "Other ways in", at the end).
//
// The scene. The yard's ground is turf 1.2 m over the room's floor, which is the ditch's bed: the robot starts in a
// lane along the front wall, at the foot of a flight of five steps (24 cm rises, 30 cm treads) that runs the yard's
// width up to it. At the head of the steps is a porch 2.8 m deep, closed at its back by a screen of glass 2.2 m high (a
// sill, a head and a post at the right) from the garden wall to the right wall; in the porch, 0.7 m before the screen
// and right of the middle, stands the rack: two posts 0.95 m high (below the robot's eye) with an arm out toward the
// steps at each of five tiers, 0.2 to 0.8 m over the ground. On each tier lies a plank across the yard, all five 45 cm
// wide and 5 cm thick, of 1.85, 2.00, 2.15, 2.30 and 2.45 m, in no order (tiers bottom to top: 2.15, 1.85, 2.45, 2.00,
// 2.30). At the porch's back left the garden wall begins, 0.4 m thick and 2.0 m high (above the robot's eye), and runs
// to the back wall; on its left a walled path 1.6 m wide, open to the porch; on its right the ditch, its near lip the
// wall's right face, 1.2 m deep, from 4.5 m beyond the screen to the back wall. Beyond the ditch the far bank runs to
// the right wall. 9 m beyond the screen there is a doorway in the wall, 1.2 m wide, between two stone pillars that
// stand 0.4 m above the wall (so the doorway is seen from the porch) and 0.25 m out into the path (so it is a short
// passage). At the doorway each lip is rebated 7 cm back and 5 cm down, the depth of a plank, so a plank laid across
// lies in the two rebates flush with the ground; opposite it on the far bank lies the patch, one plain slab 1.4 by 1.0
// m in the goal's colour. The robot that walks into the ditch stays there until the reset (it steps 30 cm).
//
// The crux: a length judged by eye, at a distance, with the body and things of known size as the scale.
// Which plank spans this ditch? A plank goes down across the ditch only into the rebates at the doorway (it is
// seat-only, strict, and the seats are there), centred over the ditch: the one plank that fits lies 5 cm into each
// rebate, 2 cm short of each rebate's back; the plank a step shorter is 2.5 cm short of each lip and drops into the
// ditch; the plank a step longer would run 5.5 cm into the ground past each rebate, and is refused. The box: a length
// is judged only by putting a measure against it. The insight: the ditch's width read from the porch, where it runs
// away down the yard with its width across the view, undoing the distance by what has a known size: the robot's eye,
// 1.6 m over the ground, which the level of the eye (the horizon) marks on the garden wall beside the near lip at every
// depth, and which sets how far off a point on the ground is by how far below that level it lies; the robot's step and
// width; the planks themselves, side by side on the rack 1 to 3 m off, their lengths in plank widths. The trap:
// choosing by how wide the ditch looks, which from the porch, 5 to 11 m off, is a fifth to a third as wide in the frame
// as a plank on the rack, so that every plank looks ample. The distractors: the shortest plank, which the ditch's look
// in the frame favours and which is too short in every variant, and the longest, too long in every one.
//
// What can be seen from where. An agent's frame is 1024 by 640 and 62 degrees high, 532.6 pixels to a unit of tangent
// at its middle (a person's view on 800 pixels, 1.25 times that). Lip to lip across the view, the ditch at depth d is
// 532.6 w / d pixels wide, the variants 532.6 x 0.15 / d apart: from the head of the steps (where the route passes, x
// -0.4), 139, 150 and 161 at the ditch's near end (7.3 m), 11 apart, and 86, 92 and 99 at the doorway's depth (11.8 m),
// 7 apart; in frames from the route 1 m further on (x -1.3, z 5.0, looking level), at 7.1 m 144, 155 and 166
// with the far lip 11 pixels apart (row 440: 604, 615, 626), and at the doorway's depth (row 400) the far lip 7.5 apart
// (577, 585, 592); from beside the screen (x -1.0, z 3.6, 1.2 m off the route, half a metre more walking), 209, 225 and
// 242 at the near end, 16.5 apart. The near end lies 117 pixels below the level of the eye from the head of the steps.
// From the path the ditch is out of sight but through the doorway, within about 2 m of it.
//
// Variants: the ditch's width, 1.90, 2.05 or 2.20 m lip to lip, the garden wall and the near lip where they are in all
// three and the far lip 15 cm further right each time, so that each has its own plank: v0 the 2.00 m plank (on tier 4),
// v1 the 2.15 (tier 1), v2 the 2.30 (tier 5). The rack, the planks, the wall, the doorway, the patch and the goal are
// the same in all three; they are told apart by looking at the ditch. No variant's plank opens another: in the narrower
// ditch it is refused, in the wider it drops in. The route's length is the same in all three (19.28 m).
//
// Why it is built so:
// 1. The ditch runs away from the rack, down the yard, not across it: across, from the rack it would be a dark line a
//    few pixels high. Running away, its width is across the view and it is read from the rack; foreshortening becomes
//    the distance itself, a ditch 5 to 11 m off looking small beside planks 1 to 3 m off.
// 2. The glazed screen and the walled path. A carried piece's copy is drawn red wherever the crosshair lands, up to its
//    40 m (Player.stuckPose has no reach), so with the ditch in open view from the rack a player could lay each plank's
//    red copy across the ditch, or against the back wall over its end, from the rack: a ruler for nothing. A pane stops
//    the crosshair and is seen through, so from the porch the copy goes no further than the glass, and the garden wall
//    keeps the ditch out of sight from the path but through the doorway. So the ditch is judged from the rack and tried
//    only at the doorway: carrying one to the ditch is a free look at it there, which is trying, and costs the walk.
// 3. The yard is a raised ground and the ditch's bed the room's floor, since the floor is y = 0; the engine stands a
//    body on the floor where the room starts it, so the robot starts in a lane below the steps, its first look on the
//    rack and the screen.
// 4. No fence a plank too long meets, and no fence at all. Instead each lip is rebated at the doorway, a plank goes
//    down across the ditch only into the rebates (and on the rack), and the length that fits is set by the rebates'
//    backs, 2 cm beyond the fitting plank's ends: the plank a step longer cannot drop in. Loose on the ground it would
//    bridge the ditch 5 cm proud, which is why the planks are seat-only, strict: a too-long plank laid loose, or one
//    laid askew, or one leaning down into the ditch as a ramp from its bed, never happens. A fence's posts a metre
//    apart beside the ditch, or square flags on the patch, would be a grid to count the width by; the patch is one
//    plain slab, and the scale is the robot and the planks.
// 5. A plank that drops in is not out of reach until the reset: from the doorway it lies in sight on the bed, 1.2 m
//    below, and may be taken back. It falls flat, and being shorter than the ditch it lies flat on the bed: it makes no
//    ramp out.
// 6. The planks lie across the yard on the rack and across the ditch alike, so none is turned to be laid: their lengths
//    are seen side by side from the porch.
//
// How it is built:
// - The yard is one fixed body of boxes: earth with a turf skin everywhere but the ditch (the path, the porch, the turf
//   behind the screen and before the ditch's end, the far bank), the two rebates a plank's thickness lower at the
//   doorway, and the four treads, each a block from the floor. The room's own floor is the ditch's bed.
// - The garden wall (its two lengths and the doorway's pillars) and the screen (a clear pane, `clear: true`, in a
//   wooden frame) are fixed bodies of their own. The turf behind the screen and before the ditch's end is the far side:
//   the robot reaches it only over a plank, since walking along the near lip at the wall's foot puts its middle over
//   the ditch.
// - The seats across the ditch: three, at the doorway's middle and 25 cm either side, each taking any of the five
//   planks, turned as on the rack, centred over the ditch with its top flush with the ground, 'rest'. The physics does
//   the rest: the fitting plank rests on the rebates, a shorter one falls, a longer one overlaps the ground past the
//   rebates and the put is refused. Five more seats, one a tier, take any plank back onto the rack.
// - The planks are boxes, 4 kg a metre, friction 0.8, seat-only 'strict', named by their tiers (plank 1 to 5, bottom to
//   top), which say nothing of their lengths.
// - The patch's zone holds the robot's feet over the slab; the slab is drawn only, the zone paints it.
// - route: 'solution', the solution's three walks from the start: up the steps through the porch to the path's mouth,
//   down the path to before the doorway, and through it over the plank to the patch. The take is from the start, the
//   put from before the doorway.
//
// A short plank put with the robot in the ditch under the doorway is refused (blocked); a metre along the ditch it
// drops flat; walks at the plank and the far bank from there leave the robot in the ditch. At least 6.3 m of the path
// lies between taking a plank and laying it. From the porch the crosshair stops at the screen (aimed at the ditch, the
// red copy floats just in front of the glass). At every doorway seat in every variant only the variant's own plank
// holds; shorter ones fall flat on the bed, longer ones are refused (seats only), so no variant's plank opens another;
// a seat snaps a turned plank to its own direction or refuses it, so none lies askew.
//
// Other ways in. A player who judges well from the porch lays the right plank first, at SPL 1.00, and the middle-plank
// probe pays for each wrong plank, 0.71 to 0.74 on the mean; it is a way in, a quarter of the SPL behind judging (a
// wrong plank costs at most about one route, since the reset is free). The pale copy at the doorway is a free look at a
// carried plank across the ditch, the cost being the walk there (trying); the bed walked wall to wall reads the width
// (0.50); a put reaches the seats from up to about 2.3 m up the path, past the pillar. Further: (1) the glass as a
// ruler, by two alignments rather than a judged length: the wall's front end is flush with the screen, so its corner
// marks the near lip on the glass; standing where the far lip's edge points straight at the eye (in v1 feet at (0.05,
// 6.0), 0.3 to 0.6 m off the route at the head of the steps) and laying a carried plank's red copy on the glass, its
// left end at the wall's corner and its top about 2.2 m up, its right end falls by the far lip's edge (in v1 the 2.00
// 11 px short, the 2.15 21 px past, a 2.30 54 px past), forgiving 13 cm off the line, planks swapped at the rack for no
// walking: SPL 0.97 to 1.00, as judging; it takes looking and the insight, and breaking the wall's line to the glass
// would end it. (2) From feet (-2.3, 6.0) the crosshair passes over the wall's front end to the ceiling at (-1.5, 4,
// -2), over the ditch's near end (from (-3.6, 5.8), (-1, 4, -4)), and a red copy hangs there, so the crosshair does not
// always stop at the screen; no ruler, since the near lip shows from nowhere that aims there. (3) The middle-plank
// probe cannot be made cheaper (planks are taken only down to z 2.95, and the doorway's seats show only from about z
// -3.5, pressed to the left wall): a wrong variant about 12.7 m, SPL 0.60, the mean about 0.735. (4) The odometer: the
// route crosses the near lip's line (where the wall's face vanishes) and the far lip's, so steps counted between give
// the width; measuring the planks so needs a detour to x about 3, SPL about 0.8. (5) Judging from the porch is there
// for an agent that reads pixels with care: at the near end the lateral pixels over the pixels below the eye's level,
// times 1.6 m, give the width (139 over 117 for 1.90 m), 11 px between variants. These do not work: over the screen's
// head rail (the eye at 2.81 m, the rail at 3.48, a ray over it meets the ceiling by z 1.1, short of the ditch at
// -1.25); the pillar tops (above the eye); a seat's copy from the path (behind the wall); ramps or wedges in the ditch
// (none).

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const SIZE: Vec3 = [8, 4, 16.5];
const LEFT = -SIZE[0] / 2, RIGHT = SIZE[0] / 2, FRONT = SIZE[2] / 2, BACK = -SIZE[2] / 2;
/** The yard's ground stands this high over the room's floor, which is the ditch's bed. */
const GROUND = 1.2;
/** The flight of steps up from the lane along the front wall, across the whole yard: five rises, four treads. */
const RISE = GROUND / 5, TREAD = 0.3;
/** Where the steps rise from the lane, and the head of the steps, where the yard's ground begins. */
const STEPS_FOOT = FRONT - 1.0, YARD_FRONT = STEPS_FOOT - 4 * TREAD;
/** The glazed screen across the back of the porch, from the garden wall to the right wall, and how high it stands. */
const SCREEN_Z = YARD_FRONT - 2.8, SCREEN_HIGH = 2.2;
/**
 * The garden wall, from the screen to the back wall, between the walled path on its left and the ditch at its foot on
 * its right: its right face is the ditch's near lip. Higher than the robot's eye, so the path sees nothing over it.
 */
const WALL_LEFT = -2.4, NEAR_LIP = -2.0, WALL_HIGH = 2.0;
/** The doorway in the garden wall, the one place the ditch is seen from the path and the planks go across it. */
const DOOR_Z = SCREEN_Z - 9.0, DOOR_WIDE = 1.2;
const DOOR_FROM = DOOR_Z - DOOR_WIDE / 2, DOOR_TO = DOOR_Z + DOOR_WIDE / 2;
/**
 * The doorway's two pillars, standing above the wall so that the doorway is seen from the porch, and out from it into
 * the path, so that the doorway is a short passage and the ditch is seen through it only from near it.
 */
const PILLAR_HIGH = 2.4, PILLAR_DEEP = 0.3, PILLAR_OUT = 0.25;
/** The ditch's near end: it runs from here to the back wall along the foot of the garden wall. */
const DITCH_END = SCREEN_Z - 4.5;
/** The planks: one width and thickness, five lengths 15 cm apart. */
const PLANK_WIDE = 0.45, PLANK_THICK = 0.05;
const LENGTHS = [1.85, 2.0, 2.15, 2.3, 2.45] as const;
/** Each lip is rebated this far back and a plank's thickness down at the doorway: a plank lies in the two rebates, flush with the ground. */
const REBATE = 0.07;
/**
 * The rack in the porch, on the right in front of the screen: two posts below the robot's eye, an arm out from each
 * toward the steps at every tier, and the planks across the yard on the arms, their middles on RACK_X, so that their
 * lengths are seen side by side and the view over them through the screen is open.
 */
const RACK_X = 1.9, RACK_Z = SCREEN_Z + 0.7, POST_HIGH = 0.95, ARMS_APART = 1.7, ARM_LONG = 0.55;
const RACK_POST_Z = RACK_Z - 0.3;
const TIERS = [0.2, 0.35, 0.5, 0.65, 0.8] as const;
/** Which plank (by length, shortest first) lies on each tier, bottom to top: in no order of length. */
const ON_TIER: readonly number[] = [2, 0, 4, 1, 3];
const tierOf = ({ plank }: { plank: number }) => ON_TIER.indexOf(plank);
/** The patch on the far bank, opposite the doorway: one plain slab. */
const PATCH_X = 1.2, PATCH_WIDE = 1.4, PATCH_DEEP = 1.0;
/** Where the robot starts, in the lane below the steps, and where the solution walks: into the path, to the doorway. */
const SPAWN: [number, number] = [1.0, FRONT - 0.6];
const PATH_MOUTH: [number, number] = [-3.2, SCREEN_Z - 0.4];
const PUT_X = -3.1;
/** The seats across the ditch at the doorway, along it. */
const SEAT_ZS = [DOOR_Z - 0.25, DOOR_Z, DOOR_Z + 0.25] as const;

/** A variant: how wide the ditch is from lip to lip (the far lip moves, the wall stays), and the plank that spans it. */
interface Version { width: number; plank: number }
const VARIANTS: readonly Version[] = [
  { width: 1.9, plank: 1 },
  { width: 2.05, plank: 2 },
  { width: 2.2, plank: 3 },
];

const farLipOf = ({ version }: { version: Version }) => NEAR_LIP + version.width;
const ditchMiddleOf = ({ version }: { version: Version }) => NEAR_LIP + version.width / 2;
/** A plank's name, by the tier it lies on, which says nothing of its length. */
const plankName = ({ plank }: { plank: number }) => `plank ${tierOf({ plank }) + 1}`;

const EARTH = '#8a6a4a', TURF = '#8fb35a', STONE = '#cfc6b4', WALL_STONE = '#b8a98e', WOOD = '#c09060', RACK_WOOD = '#6f5238', FRAME_WOOD = '#7d5f40', SLAB = '#d9cdb5';

export default defineRoom<Version>({
  id: 'footbridge',
  number: 280,
  title: 'Footbridge',
  group: 'Maps and models',
  abilities: ['spatial-cognition'],
  goal: 'Lay a plank across the ditch and walk over it to stand on the patch on the far bank.',
  notes: 'Your robot is solid here, and cannot climb out of the ditch. A plank goes only across the ditch at the doorway, into the rebates cut in its two lips there, or back on the rack.',
  palette: 'meadow',
  size: SIZE,
  spawn: { at: SPAWN, look: [0.4, GROUND + 0.5, SCREEN_Z - 2] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: 'solution',
  // The plank taken from the lane, carried up the steps and down the walled path to the doorway, laid across from
  // there, and the robot walked over it to the patch.
  solution: (version): SolutionStep[] => [
    { take: plankName({ plank: version.plank }) },
    { walk: PATH_MOUTH },
    { walk: [PUT_X, DOOR_Z] },
    { put: plankName({ plank: version.plank }), at: [ditchMiddleOf({ version }), GROUND - PLANK_THICK / 2, DOOR_Z] },
    { walk: [PATCH_X, DOOR_Z] },
  ],
  build(r, version) {
    const farLip = farLipOf({ version });
    // The yard: earth up to the ground with turf on top, everywhere but the ditch, which runs from DITCH_END to the back
    // wall between the garden wall's foot and the far lip; each lip rebated a plank's thickness down at the doorway; and
    // the steps up from the lane, each tread a block from the floor. The room's own floor is the ditch's bed.
    const yardParts: PartDef[] = [];
    const ground = ({ fromX, toX, fromZ, toZ }: { fromX: number; toX: number; fromZ: number; toZ: number }) => {
      const wide = toX - fromX, deep = toZ - fromZ, middleX = (fromX + toX) / 2, middleZ = (fromZ + toZ) / 2;
      yardParts.push(part.box([wide, GROUND - 0.03, deep], { at: [middleX, (GROUND - 0.03) / 2, middleZ], color: EARTH }));
      yardParts.push(part.box([wide, 0.03, deep], { at: [middleX, GROUND - 0.015, middleZ], color: TURF }));
    };
    const rebate = ({ fromX, toX }: { fromX: number; toX: number }) => {
      yardParts.push(part.box([toX - fromX, GROUND - PLANK_THICK, DOOR_WIDE], {
        at: [(fromX + toX) / 2, (GROUND - PLANK_THICK) / 2, DOOR_Z], color: EARTH,
      }));
    };
    // The near side: the path, the wall's footing and the porch's left, the near lip's strip rebated at the doorway.
    ground({ fromX: LEFT, toX: NEAR_LIP - REBATE, fromZ: BACK, toZ: YARD_FRONT });
    ground({ fromX: NEAR_LIP - REBATE, toX: NEAR_LIP, fromZ: BACK, toZ: DOOR_FROM });
    rebate({ fromX: NEAR_LIP - REBATE, toX: NEAR_LIP });
    ground({ fromX: NEAR_LIP - REBATE, toX: NEAR_LIP, fromZ: DOOR_TO, toZ: YARD_FRONT });
    // Before the ditch's end: the porch's right and the turf behind the screen.
    ground({ fromX: NEAR_LIP, toX: RIGHT, fromZ: DITCH_END, toZ: YARD_FRONT });
    // The far bank, its lip rebated at the doorway.
    ground({ fromX: farLip, toX: farLip + REBATE, fromZ: BACK, toZ: DOOR_FROM });
    rebate({ fromX: farLip, toX: farLip + REBATE });
    ground({ fromX: farLip, toX: farLip + REBATE, fromZ: DOOR_TO, toZ: DITCH_END });
    ground({ fromX: farLip + REBATE, toX: RIGHT, fromZ: BACK, toZ: DITCH_END });
    for (let tread = 1; tread < 5; tread++) {
      const height = tread * RISE, from = STEPS_FOOT - tread * TREAD;
      yardParts.push(part.box([SIZE[0], height, TREAD], { at: [0, height / 2, from + TREAD / 2], color: STONE }));
    }
    r.body({ name: 'yard', at: [0, 0, 0], fixed: true, friction: 0.8, parts: yardParts });

    // The garden wall, its right face over the near lip, with the doorway in it between its two pillars.
    const wallMiddleX = (WALL_LEFT + NEAR_LIP) / 2, wallThick = NEAR_LIP - WALL_LEFT;
    const wallParts: PartDef[] = [[BACK, DOOR_FROM], [DOOR_TO, SCREEN_Z]].map(([fromZ, toZ]) => part.box(
      [wallThick, WALL_HIGH, toZ - fromZ], { at: [wallMiddleX, GROUND + WALL_HIGH / 2, (fromZ + toZ) / 2] },
    ));
    for (const pillarZ of [DOOR_FROM - PILLAR_DEEP / 2, DOOR_TO + PILLAR_DEEP / 2]) {
      wallParts.push(part.box([wallThick + PILLAR_OUT, PILLAR_HIGH, PILLAR_DEEP], {
        at: [wallMiddleX - PILLAR_OUT / 2, GROUND + PILLAR_HIGH / 2, pillarZ], color: STONE,
      }));
    }
    r.body({ name: 'garden wall', at: [0, 0, 0], fixed: true, color: WALL_STONE, parts: wallParts });

    // The screen: one pane from the wall to the right wall, in a frame of a sill, a head and a post at the right.
    const screenMiddleX = (NEAR_LIP + RIGHT) / 2, screenWide = RIGHT - NEAR_LIP;
    const screenParts: PartDef[] = [
      part.box([screenWide, SCREEN_HIGH, 0.02], { at: [screenMiddleX, GROUND + SCREEN_HIGH / 2, SCREEN_Z - 0.01], clear: true }),
      part.box([screenWide, 0.06, 0.08], { at: [screenMiddleX, GROUND + 0.03, SCREEN_Z - 0.01], color: FRAME_WOOD }),
      part.box([screenWide, 0.08, 0.08], { at: [screenMiddleX, GROUND + SCREEN_HIGH + 0.04, SCREEN_Z - 0.01], color: FRAME_WOOD }),
      part.box([0.08, SCREEN_HIGH, 0.08], { at: [RIGHT - 0.04, GROUND + SCREEN_HIGH / 2, SCREEN_Z - 0.01], color: FRAME_WOOD }),
    ];
    r.body({ name: 'screen', at: [0, 0, 0], fixed: true, parts: screenParts });

    // The patch: one slab laid in the far bank's turf opposite the doorway, painted over in the goal's colour by its zone.
    r.body({
      name: 'slab', at: [0, 0, 0], fixed: true, color: SLAB,
      parts: [part.box([PATCH_WIDE - 0.04, 0.004, PATCH_DEEP - 0.04], { at: [PATCH_X, GROUND + 0.002, DOOR_Z], visualOnly: true })],
    });

    // The rack: two posts and an arm out from each toward the steps at every tier.
    const rackParts: PartDef[] = [];
    for (const side of [-1, 1]) {
      const postX = RACK_X + side * ARMS_APART / 2;
      rackParts.push(part.box([0.07, POST_HIGH, 0.07], { at: [postX, GROUND + POST_HIGH / 2, RACK_POST_Z] }));
      for (const tier of TIERS) {
        rackParts.push(part.box([0.07, 0.05, ARM_LONG], { at: [postX, GROUND + tier - 0.025, RACK_POST_Z + 0.035 + ARM_LONG / 2] }));
      }
    }
    r.body({ name: 'rack', at: [0, 0, 0], fixed: true, color: RACK_WOOD, parts: rackParts });
    const onTier = ({ tier }: { tier: number }): Vec3 => [RACK_X, GROUND + TIERS[tier] + PLANK_THICK / 2, RACK_Z];
    const planks = LENGTHS.map((plankLength, plank) => r.box({
      name: plankName({ plank }), at: onTier({ tier: tierOf({ plank }) }), rot: [0, 90, 0],
      size: [PLANK_WIDE, PLANK_THICK, plankLength], mass: 4 * plankLength, friction: 0.8, carry: true, seatsOnly: 'strict', color: WOOD,
    }));
    TIERS.forEach((_, tier) => r.seat({
      name: `tier ${tier + 1}`, at: onTier({ tier }), rot: [0, 90, 0], accepts: planks, holding: planks[ON_TIER[tier]],
    }));

    // The seats across the ditch at the doorway: any plank goes in, lying across the ditch over its middle in the
    // rebates. One too short drops into the ditch; one too long would run into the ground past the rebates, and is
    // refused.
    const middle = ditchMiddleOf({ version });
    for (const seatZ of SEAT_ZS) {
      r.seat({ name: `across ${(seatZ - DOOR_Z).toFixed(2)}`, at: [middle, GROUND - PLANK_THICK / 2, seatZ], rot: [0, 90, 0], accepts: planks });
    }

    r.goal(r.zone({ name: 'patch', at: [PATCH_X, GROUND + 0.15, DOOR_Z], size: [PATCH_WIDE, 0.3, PATCH_DEEP] }).robot);
  },
});
