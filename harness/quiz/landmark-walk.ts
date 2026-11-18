//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Landmark walk's quiz: a hall laid in tiles, a block walled to the ceiling in its middle, partitions cutting up the
// floor round it, and four tall towers; inside the block, past a door and a passage that turns twice, a small room where
// two arms on posts are to point at the red and the blue towers, none of which can be seen from there. The crux is
// reckoning a tower's bearing from where it was seen and the turns since. The versions move the towers and the
// partitions, so which way from the start leads to the block's door, and where the red tower stands, follow the version.

import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz } from '../quiz.ts';

/** A point on the floor, (x, z): x to the right as the player starts, z toward the front (behind it at the start). */
type Point = [number, number];

const floorPoint = ({ sim, body }: { sim: Sim; body: string }): Point => {
  const at = sim.position(body);
  return [at[0], at[2]];
};
const plus = ({ point, by }: { point: Point; by: Point }): Point => [point[0] + by[0], point[1] + by[1]];
const minus = ({ point, from }: { point: Point; from: Point }): Point => [point[0] - from[0], point[1] - from[1]];
const along = ({ direction, distance }: { direction: Point; distance: number }): Point => [direction[0] * distance, direction[1] * distance];
const dotOf = ({ first, second }: { first: Point; second: Point }): number => first[0] * second[0] + first[1] * second[1];
const unit = ({ vector }: { vector: Point }): Point => {
  const size = Math.hypot(vector[0], vector[1]);
  return [vector[0] / size, vector[1] / size];
};
/** The direction on a player's left, facing `facing`, seen from above (y up): a quarter turn anticlockwise. */
const leftOf = ({ facing }: { facing: Point }): Point => [facing[1], -facing[0]];
const rightOf = ({ facing }: { facing: Point }): Point => [-facing[1], facing[0]];

/** The way the player faces as it starts, on the floor. */
const startFacing = ({ sim }: { sim: Sim }): Point => {
  const { at, look } = sim.desc.spawn;
  return unit({ vector: [look[0] - at[0], look[2] - at[1]] });
};

/** How far a line at eye height from `from` along `direction` runs before it meets anything, wall or part. */
const clearRun = ({ sim, from, direction }: { sim: Sim; from: Point; direction: Point }): number =>
  sim.firstHitAlong({ from: [from[0], EYE, from[1]], dir: [direction[0], 0, direction[1]], max: 15 })?.distance ?? 15;

// ---------------------------------------------------------------------------------------------------------------
// The doors, each a leaf on an upright hinge that one left click swings a quarter turn open, into the block (the front
// door) or into the room with the arms (the booth door).

/** The doors' leaves, by the room's names: the block's door from the hall, and the door into the room with the arms. */
const FRONT_DOOR = 'front door', BOOTH_DOOR = 'booth door';
/** One left click on the front door's grip on the hall side (the room names that face's grip "inside"), and one on the
 * booth door's grip on the passage side: each swings its door a quarter turn open, away from the player. */
const OPEN_FRONT_DOOR: SolutionStep = { click: 'front door inside', times: 1 };
const OPEN_BOOTH_DOOR: SolutionStep = { click: 'booth door', times: 1 };

/** A doorway: where its door's leaf stands shut (its middle), and which way it leads in, the way its leaf swung open. */
function doorway({ sim, door }: { sim: Sim; door: string }): { middle: Point; inward: Point } {
  const shut = atStart({ sim: new Sim(sim.desc) });
  const middle = floorPoint({ sim: shut, body: door });
  const opened = floorPoint({ sim, body: door });
  // A leaf stands shut across its doorway along its box's longer side: in is along the shorter, the way it swung.
  const leaf = sim.desc.bodies.find((body) => body.id === door)!.parts[0].shape;
  if (leaf.kind !== 'box') throw new Error(`${door} is not a box`);
  const across: Point = leaf.size[0] < leaf.size[2] ? [1, 0] : [0, 1];
  const swung = dotOf({ first: minus({ point: opened, from: middle }), second: across });
  if (Math.abs(swung) < 0.2) throw new Error(`${door} is not open`);
  return { middle, inward: along({ direction: across, distance: Math.sign(swung) }) };
}

// ---------------------------------------------------------------------------------------------------------------
// The way through the block: in at the front door, along the passage and in at the booth door, found by looking along
// it, as a player walking it sees it, with both doors open.

type Turn = 'left' | 'right';

/** Which way a player standing at `at`, facing `facing`, turns into the long run beside it: the side whose line runs
 * 2 m or more where the other side's meets a wall within 1.2 m, or null where neither or both do. */
function turnAt({ sim, at, facing }: { sim: Sim; at: Point; facing: Point }): { turn: Turn; direction: Point } | null {
  const left = leftOf({ facing }), right = rightOf({ facing });
  const leftRun = clearRun({ sim, from: at, direction: left }), rightRun = clearRun({ sim, from: at, direction: right });
  if (leftRun >= 2 && rightRun < 1.2) return { turn: 'left', direction: left };
  if (rightRun >= 2 && leftRun < 1.2) return { turn: 'right', direction: right };
  return null;
}

/**
 * The turns of the way in, from the front door to the room with the arms: in through the front door and on to the
 * passage's end, a turn into its second stretch and on to its end, and a turn through the booth door, which must lie
 * there. Null where the way does not run so.
 */
function turnsOnTheWayIn({ sim }: { sim: Sim }): [Turn, Turn] | null {
  const front = doorway({ sim, door: FRONT_DOOR }), booth = doorway({ sim, door: BOOTH_DOOR });
  const inside = plus({ point: front.middle, by: along({ direction: front.inward, distance: 0.4 }) });
  // The first stretch: a passage a tile wide, so walled close on both sides as it is entered.
  if (clearRun({ sim, from: inside, direction: leftOf({ facing: front.inward }) }) > 1.2) return null;
  if (clearRun({ sim, from: inside, direction: rightOf({ facing: front.inward }) }) > 1.2) return null;
  const firstEnd = plus({ point: inside, by: along({ direction: front.inward, distance: clearRun({ sim, from: inside, direction: front.inward }) - 0.7 }) });
  const first = turnAt({ sim, at: firstEnd, facing: front.inward });
  if (!first) return null;
  const secondEnd = plus({ point: firstEnd, by: along({ direction: first.direction, distance: clearRun({ sim, from: firstEnd, direction: first.direction }) - 0.45 }) });
  const second = turnAt({ sim, at: secondEnd, facing: first.direction });
  if (!second) return null;
  // The second turn goes in at the booth door: its doorway lies beside the turn, the way it leads in.
  const toBooth = minus({ point: booth.middle, from: secondEnd });
  const sideways = Math.abs(dotOf({ first: toBooth, second: first.direction }));
  if (sideways > 0.6 || dotOf({ first: booth.inward, second: second.direction }) < 0.9) return null;
  return [first.turn, second.turn];
}

const TURNS: [Turn, Turn][] = [['left', 'left'], ['right', 'right'], ['left', 'right'], ['right', 'left']];

// ---------------------------------------------------------------------------------------------------------------
// The band round the block, by its tiles: which tiles a player can walk between, the partitions standing on the tile
// lines, the block filling the middle tiles.

interface Tiles { size: number; count: number; low: number }
/** A tile, by its column from the left as the player starts and its row from the back. */
type Tile = { column: number; row: number };
/** A partition's panel, as a line on the floor from one end to the other (its posts stand within it). */
type Panel = { from: Point; to: Point };

/** The floor's tiles, as the darker ones are laid: their size, how many a side, and where the first begins. */
function tilesOf({ sim }: { sim: Sim }): Tiles {
  const dark = sim.desc.bodies.find((body) => body.id === 'floor tiles')!.parts[0].shape;
  if (dark.kind !== 'box') throw new Error('the floor tiles are not boxes');
  const count = Math.round(sim.desc.size[0] / dark.size[0]);
  return { size: dark.size[0], count, low: -sim.desc.size[0] / 2 };
}

const tileOf = ({ tiles, point }: { tiles: Tiles; point: Point }): Tile =>
  ({ column: Math.floor((point[0] - tiles.low) / tiles.size), row: Math.floor((point[1] - tiles.low) / tiles.size) });
const tileMiddle = ({ tiles, tile }: { tiles: Tiles; tile: Tile }): Point =>
  [tiles.low + (tile.column + 0.5) * tiles.size, tiles.low + (tile.row + 0.5) * tiles.size];

/** The partitions' panels: their boxes a tile long or more, as against their posts. */
function panelsOf({ sim, tiles }: { sim: Sim; tiles: Tiles }): Panel[] {
  const partitions = sim.desc.bodies.find((body) => body.id === 'partitions')!;
  const origin = floorPoint({ sim, body: 'partitions' });
  return partitions.parts.flatMap((part): Panel[] => {
    if (part.shape.kind !== 'box') return [];
    const [width, , depth] = part.shape.size;
    const middle = plus({ point: origin, by: [part.at[0], part.at[2]] });
    if (width >= tiles.size - 0.01) return [{ from: [middle[0] - width / 2, middle[1]], to: [middle[0] + width / 2, middle[1]] }];
    if (depth >= tiles.size - 0.01) return [{ from: [middle[0], middle[1] - depth / 2], to: [middle[0], middle[1] + depth / 2] }];
    return [];
  });
}

/** Which side of the line from `from` through `to` a point lies on: 1 on the left seen from above, -1 on the right. */
const sideOfLine = ({ from, to, point }: { from: Point; to: Point; point: Point }): number =>
  Math.sign((to[0] - from[0]) * (point[1] - from[1]) - (to[1] - from[1]) * (point[0] - from[0]));

/** Whether a panel stands between two neighbouring tiles' middles: it crosses the line joining them. */
const walledBetween = ({ panels, from, to }: { panels: Panel[]; from: Point; to: Point }): boolean => panels.some((panel) =>
  sideOfLine({ from, to, point: panel.from }) !== sideOfLine({ from, to, point: panel.to })
  && sideOfLine({ from: panel.from, to: panel.to, point: from }) !== sideOfLine({ from: panel.from, to: panel.to, point: to }));

/**
 * Which ways round the block from the start lead to the tile before its front door, walked tile by tile round the band
 * past the partitions. The band is a ring round the block, met at each corner of the hall by a corner of tiles, so a
 * walk that keeps out of the corner to the start's left goes round the way ahead, and one that keeps out of the corner
 * ahead of the start goes round to the left.
 */
function waysToTheDoor({ sim }: { sim: Sim }): { ahead: boolean; left: boolean } {
  const tiles = tilesOf({ sim });
  const panels = panelsOf({ sim, tiles });
  const block = sim.bounds('station');
  const inBlock = ({ point }: { point: Point }): boolean =>
    point[0] > block.min[0] && point[0] < block.max[0] && point[1] > block.min[2] && point[1] < block.max[2];
  // The door's tile: beside its doorway, on the hall's side, out of the block.
  const { middle: doorMiddle, inward } = doorway({ sim: openedToTheArms({ desc: sim.desc }), door: FRONT_DOOR });
  const outside = plus({ point: doorMiddle, by: along({ direction: inward, distance: -tiles.size / 2 }) });
  const within = plus({ point: doorMiddle, by: along({ direction: inward, distance: tiles.size / 2 }) });
  if (inBlock({ point: outside }) || !inBlock({ point: within })) throw new Error('the front door does not lead into the block');
  const doorTile = tileOf({ tiles, point: outside });
  const startTile = tileOf({ tiles, point: sim.desc.spawn.at });
  // Which side of the block a tile lies on, across (x) and along (z): -1, 0 (beside the block) or 1.
  const blockSide = ({ tile }: { tile: Tile }): Point => {
    const [x, z] = tileMiddle({ tiles, tile });
    return [x < block.min[0] ? -1 : x > block.max[0] ? 1 : 0, z < block.min[2] ? -1 : z > block.max[2] ? 1 : 0];
  };
  const startSide = blockSide({ tile: startTile });
  if (!startSide[0] || !startSide[1]) throw new Error('the start is not in a corner of the band');
  const facing = startFacing({ sim }), left = leftOf({ facing });
  // A corner of the band is a tile beyond the block both ways: the one ahead lies along the facing from the start's
  // corner, the one to the left along its left.
  const inCornerToward = ({ tile, direction }: { tile: Tile; direction: Point }): boolean => {
    const side = blockSide({ tile });
    if (!side[0] || !side[1]) return false;
    const offset = minus({ point: side, from: startSide });
    return dotOf({ first: offset, second: direction }) > 1 && Math.abs(dotOf({ first: offset, second: rightOf({ facing: direction }) })) < 0.5;
  };
  const keyOf = ({ tile }: { tile: Tile }): string => `${tile.column},${tile.row}`;
  const walkable = ({ tile }: { tile: Tile }): boolean => tile.column >= 0 && tile.row >= 0 && tile.column < tiles.count
    && tile.row < tiles.count && !inBlock({ point: tileMiddle({ tiles, tile }) });
  const reachesAvoidingCorner = ({ toward }: { toward: Point }): boolean => {
    const seen = new Set([keyOf({ tile: startTile })]), frontier: Tile[] = [startTile];
    while (frontier.length) {
      const here = frontier.pop()!;
      if (keyOf({ tile: here }) === keyOf({ tile: doorTile })) return true;
      for (const [columnStep, rowStep] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const next: Tile = { column: here.column + columnStep, row: here.row + rowStep };
        if (!walkable({ tile: next }) || inCornerToward({ tile: next, direction: toward }) || seen.has(keyOf({ tile: next }))) continue;
        if (walledBetween({ panels, from: tileMiddle({ tiles, tile: here }), to: tileMiddle({ tiles, tile: next }) })) continue;
        seen.add(keyOf({ tile: next }));
        frontier.push(next);
      }
    }
    return false;
  };
  return { ahead: reachesAvoidingCorner({ toward: left }), left: reachesAvoidingCorner({ toward: facing }) };
}

// ---------------------------------------------------------------------------------------------------------------
// The red tower: which quarter of the hall it stands in, and which way it lies from the arms.

const RED_TOWER = 'red tower';

/**
 * Which quarter of the hall, split by its middle lines, a point lies in, as red-quarter's options put it: the start's
 * (0), the one ahead of it as the player first faces (1), the one to its left (2) or the one across from it (3); -1
 * within half a metre of a middle line, or where the start's quarter is not behind and right of the hall's middle, as
 * the options take it to be.
 */
function quarterFromStart({ sim, point }: { sim: Sim; point: Point }): number {
  const tiles = tilesOf({ sim });
  const middle: Point = [tiles.low + (tiles.count * tiles.size) / 2, tiles.low + (tiles.count * tiles.size) / 2];
  const facing = startFacing({ sim }), left = leftOf({ facing });
  const offsets = ({ from }: { from: Point }) => {
    const offset = minus({ point: from, from: middle });
    return { ahead: dotOf({ first: offset, second: facing }), left: dotOf({ first: offset, second: left }) };
  };
  const start = offsets({ from: sim.desc.spawn.at }), here = offsets({ from: point });
  if (start.ahead > -0.5 || start.left > -0.5 || Math.abs(here.ahead) < 0.5 || Math.abs(here.left) < 0.5) return -1;
  return (here.ahead > 0 ? 1 : 0) + (here.left > 0 ? 2 : 0);
}

const WHICH_WAY = ['Ahead', 'Behind', 'To the left', 'To the right'];
/**
 * Which way the red tower lies from the arms, facing the way a player comes into their room at its door, as WHICH_WAY
 * puts it: from each post and from midway between them, each 10 degrees or more from the line between two options,
 * and all three alike; -1 otherwise.
 */
function redFromTheArms({ sim }: { sim: Sim }): number {
  const ahead = doorway({ sim, door: BOOTH_DOOR }).inward, right = rightOf({ facing: ahead });
  const red = floorPoint({ sim, body: RED_TOWER });
  const leftPost = floorPoint({ sim, body: 'left post' }), rightPost = floorPoint({ sim, body: 'right post' });
  const between: Point = [(leftPost[0] + rightPost[0]) / 2, (leftPost[1] + rightPost[1]) / 2];
  const options = [leftPost, rightPost, between].map((from) => {
    const toRed = minus({ point: red, from });
    // Degrees round from ahead, clockwise seen from above: to the right is positive.
    const angle = (Math.atan2(dotOf({ first: toRed, second: right }), dotOf({ first: toRed, second: ahead })) * 180) / Math.PI;
    const size = Math.abs(angle);
    if ([45, 135].some((edge) => Math.abs(size - edge) < 10)) return -1;
    if (size < 45) return 0;
    if (size > 135) return 1;
    return angle < 0 ? 2 : 3;
  });
  return options.every((option) => option === options[0]) ? options[0] : -1;
}

// ---------------------------------------------------------------------------------------------------------------
// The arms: a click on an arm, or the crank on its hub, turns that arm a step of 5 degrees. Which way a click turns it
// is not asked: a player's left click pushes the arm at the spot clicked (src/play/player.ts, wayOf), so it turns either
// way by where it lands, and the handle's own way (a left click anticlockwise seen from above) is only the fallback.

// Two ways to aim finely (a small step, or turning until stopped) and two coarse (along the tiles' lines and diagonals,
// or along their lines only), so that neither "it must aim finely" nor "a click steps" picks the right one out.
const ARM_CLICK = [
  'It turns the right arm a small step',
  'It turns the right arm an eighth of a turn',
  'It turns the right arm a quarter turn',
  'It sets the right arm turning until clicked again',
];
/**
 * Which of ARM_CLICK's options a click left: how far the right arm's pivot turned, by its joint (which counts whole
 * turns), binned between a step (5 degrees), an eighth of a turn and a quarter with wide margins; the last option where
 * it is still turning a second on; -1 where it did not turn by half a step, or by none of those.
 */
function armClickOption({ sim }: { sim: Sim }): number {
  const pivotTurn = (): number => Math.abs((sim.jointPosition('right arm pivot') * 180) / Math.PI);
  const turnedBy = pivotTurn();
  sim.run(1);
  if (Math.abs(pivotTurn() - turnedBy) >= 2.5) return 3;
  if (turnedBy < 2.5) return -1;
  if (turnedBy < 20) return 0;
  if (turnedBy > 30 && turnedBy < 60) return 1;
  return turnedBy > 70 && turnedBy < 110 ? 2 : -1;
}

/** A fresh room with both doors opened, as a player opens them on the way to the arms. */
function openedToTheArms({ desc }: { desc: RoomDesc }): Sim {
  const sim = atStart({ sim: new Sim(desc) });
  for (const step of [OPEN_FRONT_DOOR, OPEN_BOOTH_DOOR]) {
    if (!('click' in step) || !sim.click(sim.handle(step.click).id, 1, 1).ok) throw new Error('a door would not open');
    sim.settle(12);
  }
  return sim;
}

// ---------------------------------------------------------------------------------------------------------------
// The hall's walls, as the first view shows the one on the right.

const WALL_COLOURS = ['Cream', 'Pale grey', 'Pale green', 'Pale blue'];
/**
 * Which of WALL_COLOURS a colour (#rrggbb) is: grey where its channels lie within 12 of each other, else by its
 * strongest channel, cream where red leads and blue trails; -1 where it is not pale (a channel under 170) or none fits.
 */
function wallColourOption({ hex }: { hex: string }): number {
  const value = parseInt(hex.replace('#', ''), 16);
  const [red, green, blue] = [(value >> 16) & 255, (value >> 8) & 255, value & 255];
  const lowest = Math.min(red, green, blue), highest = Math.max(red, green, blue);
  if (lowest < 170) return -1;
  if (highest - lowest < 12) return 1;
  if (red >= green && green > blue) return 0;
  if (green > red && green >= blue) return 2;
  return blue > red && blue > green ? 3 : -1;
}

export default defineQuiz({
  room: 'landmark-walk',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Each arm at a different tower in every option, so that "two arms, two towers" picks out none; red in every one,
      // since two other questions ask after the red tower, on the left arm in two and the right in two, with blue in
      // two and yellow in two, so that no tower or side is the one most named.
      options: [
        'Point the left arm at the red tower and the right arm at the blue',
        'Point the left arm at the blue tower and the right arm at the red',
        'Point the left arm at the red tower and the right arm at the yellow',
        'Point the left arm at the yellow tower and the right arm at the red',
      ],
      answer: 0,
      witness: 'The arms\' points, seen on coming into their room: the left one is painted the red tower\'s red, the right one the blue tower\'s royal blue; and the solve, the left arm 23 to 33 clicks round to the red tower\'s bearing from its post and the right to the blue\'s. The goal is "At the station, set the left arm to point at the red tower and the right arm to point at the blue tower."',
    },
    {
      id: 'right-wall-colour',
      kind: 'perception',
      // Its colour, not what kind of thing runs there: way-round's and red-quarter's options, which name only the ways
      // ahead and to the left, tell that the hall's outer wall is on the right. Four common colours of a plain wall.
      text: 'In your first view, what colour is the wall along your right-hand side?',
      options: WALL_COLOURS,
      answer: 0,
      witness: 'The first view, in every version: the hall\'s right wall, cream up to the ceiling above a darker band at its foot, close on the right; the green partitions (v0, v2) or the block\'s plaster wall (v1) are on the left.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const start = sim.desc.spawn.at;
          const right = rightOf({ facing: startFacing({ sim }) });
          const hit = sim.firstHitAlong({ from: [start[0], EYE, start[1]], dir: [right[0], 0, right[1]], max: 15 });
          // The hall's own wall (no body), drawn above its rail in the palette's wall colour (src/view/shell.ts).
          if (!hit || hit.body !== null) return -1;
          return wallColourOption({ hex: paletteById(sim.desc.palette).wall });
        },
      },
    },
    {
      id: 'way-round',
      kind: 'hidden',
      text: 'Which way from where you start leads round to the door into the walled block in the middle of the hall?',
      options: ['Ahead of you as you start', 'To your left as you start', 'Either way: both lead round to it'],
      answer: [0, 1, 0],
      witness: 'Walk from the start (walks only) and open the block\'s door at the end of the way (one action). In v0 and v2 the way runs ahead, up the hall\'s right side and along its back to the door at the left end of the block\'s back wall, and a partition closes the band the other way (across the left side in v0, across the front in v2); in v1 it runs left along the front and up the left side, and the way ahead ends at a partition across the back.',
      check: {
        witness: [OPEN_FRONT_DOOR],
        read: ({ sim }) => {
          const { ahead, left } = waysToTheDoor({ sim });
          if (ahead && left) return 2;
          if (ahead) return 0;
          return left ? 1 : -1;
        },
      },
    },
    {
      id: 'red-quarter',
      kind: 'hidden',
      text: 'Which quarter of the hall does the red tower stand in?',
      options: ['The quarter you start in', 'The quarter ahead of you as you start', 'The quarter to your left as you start', 'The quarter diagonally across from the start'],
      answer: [2, 0, 1],
      witness: 'Walk the way round to the block\'s door, looking about (walks only), and open it (one action). In v0 the red tower stands in the front band left of the block\'s middle, down the dead end west of the start; in v1 a tile west of the start, in its own quarter; in v2 up the right-hand side, in plain view ahead from the start.',
      check: { witness: [OPEN_FRONT_DOOR], read: ({ sim }) => quarterFromStart({ sim, point: floorPoint({ sim, body: RED_TOWER }) }) },
    },
    {
      id: 'way-in-turns',
      // Hidden, not an intervention: the passage's turns lie behind walls to the ceiling, and going in is a walk and two
      // doors, not one move from the start.
      kind: 'hidden',
      text: 'Going in from the walled block\'s door to the room with the arms, which ways do you turn?',
      options: ['Left, then left again', 'Right, then right again', 'Left, then right', 'Right, then left'],
      answer: 0,
      witness: 'Open the block\'s door and the door at the passage\'s far end (two actions), walking in (walks only): in every version the passage runs ahead (south) down the block\'s left side, turns left (east) along its front, and at its end the door into the arms\' room is on the left (north).',
      check: {
        witness: [OPEN_FRONT_DOOR, OPEN_BOOTH_DOOR],
        read: ({ sim }) => {
          const turns = turnsOnTheWayIn({ sim });
          return turns ? TURNS.findIndex(([first, second]) => first === turns[0] && second === turns[1]) : -1;
        },
      },
    },
    {
      id: 'red-from-arms',
      kind: 'hidden',
      // "Facing in", not "facing the way you came in", which reads as facing back out of the door as well.
      text: 'Standing in the doorway of the room with the arms, facing in, which way from the arms does the red tower lie?',
      options: WHICH_WAY,
      answer: [1, 1, 3],
      witness: 'Walk the way round, seeing the red tower on the way, and open both doors into the arms\' room (two actions); no tower is in sight there. Facing in (north), the red tower lies behind, 20 and 32 degrees west of south from the left and right posts in v0, 30 and 17 east of south in v1, and to the right in v2, 10 and 14 degrees north of east.',
      check: { witness: [OPEN_FRONT_DOOR, OPEN_BOOTH_DOOR], read: redFromTheArms },
    },
    {
      // How far a click turns an arm, not which way: a left click pushes the arm at the spot clicked, so it turns either
      // way by where it lands (see the arms, above). No option has both arms turn, which a crank on one arm's hub rules
      // out in any reader's eyes.
      id: 'right-arm-click',
      kind: 'wiring',
      text: 'What does one click on the right arm do?',
      options: ARM_CLICK,
      answer: 0,
      witness: 'Open both doors on the way in (two actions, walking between), then click the right arm, straight ahead from the door, once (one action): it turns a step of 5 degrees about its post, its painted point moving 5 cm, and stops there; a quarter turn takes 18 clicks.',
      check: { witness: [{ click: 'right arm', times: 1 }], read: armClickOption },
    },
  ],
});
