//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Dice yard: a courtyard paved with thirty stone flags, six wide and five deep, each 50 cm; garden walls along its back
// and its right side, and along its front and left a low stone kerb with a walkway beyond. On the front left flag stands
// a wooden cube 50 cm on a side, each face painted its own colour (red, blue, green, yellow, white, black), the red face
// not down. Five terracotta planters with clipped shrubs stand on five flags, and a low brick wall, too high to step
// over and low enough to see over, stands on two more. The flag in the back right corner is the socket: a dark stone
// with a ring cut round it. The robot is a body (src/core/body.ts), and the cube is a block that tips (`tips`,
// src/core/tipping.ts): walking squarely into one of its sides (within 37° of square, 120 N of
// the robot's 150 N) tips it a quarter turn over its far bottom edge onto the next flag, exactly, and walking on along
// the row tips it on flag after flag. Nothing else moves it. It cannot be pulled, and it does not tip into a planter,
// the low wall, a garden wall or over the kerb: walked into that way it stays, and the robot is held as by a wall.
// Nothing is carried or clicked; the solution is all walks.
//
// The crux: keeping track of a solid's orientation through a run of quarter turns, and planning the run.
// Each tip turns the cube a quarter turn about the edge it goes over: tipped north, its top goes to the north, its north
// face down, its bottom to the south and its south face up, its east and west faces staying where they are. So which
// face is down at the socket depends on the path, not only on where it ends. The box: getting the cube to the socket is
// the task, and which way up it lands takes care of itself. The insight: track the faces in the head, tip by tip, and
// choose a path whose turns bring red down at the socket, with a detour of tips (a step back, a U-turn, or a loop round
// a square of flags that brings the cube back where it was, turned) where the short way lands it wrong.
//
// The robot need not stand square behind the cube. Walking straight on with its middle up to about 43 cm off the cube's
// middle line (18 cm outside its side), it meets only the rear corner, the core counts the push against the rear face
// (the contact's normal is nearer it than the side's), its stride square to that face, 150 N, and the cube tips: from a
// flag diagonal to it, past a planter or the low wall's end behind it, and from the strip beside a garden wall.
// Measured in the room, offsets to 42 cm always tip it, and some at 44 cm.
// The back row and the right-hand column still commit the cube: a cube in the back row has its back to the wall, with no
// room behind it even at its corners, so it can be tipped only along the row, one in the right-hand column only up and
// down it, and one on the socket not at all. The trap, in every variant, is the
// shortest way to the socket (nine tips), corner pushes included, which lands a wrong face down, the cube then held in
// the corner for good: only the reset helps, and every tip again (a socket in the corner of two walls cannot be tipped
// out of). A tip and its tip back only undo each other, another distractor. Red down is blue up, and it is the same die
// in every variant (red opposite blue, green opposite yellow, white opposite black), so the goal can be seen from above
// as well as worked out.
//
// The layouts (columns 0 to 5 west to east, rows 0 to 4 back to front; C the cube, o the socket, # a planter or the low
// wall; the cube's faces at the start as seen from the front, north being the back). Every variant starts the cube on the
// front left flag (0, 4) with the robot on the front walkway, and each needs its own path. The paths below come from a
// breadth-first search over the cube's flag, its 24 turns and the part of the floor the robot can get to, worked out on
// a 2.5 cm grid with corner pushes up to 44 cm off the middle line; its claims hold with the robot's radius taken as 25
// to 26 cm and corner pushes up to 48 cm. In the room, tip by tip, the robot standing where the model puts it, with
// corner pushes up to 42 cm, its routes end where and how the model says; at 44 cm the model allows
// some pushes the room refuses (the core counts the push against the side face there), never the other way.
//   v0   . . . . . o    Red up, yellow east, green west, white south, black north, blue down. The nine-tip ways,
//        . . . # # #    corner pushes included (east then north up column 1 then along the back row, ENNNNEEEE; north,
//        # . # . . .    east and up column 1, NENNNEEEE; and ENNNENEEE, a corner push past the planter on (2, 2)),
//        . . . . # #    land yellow, blue and white down. The only eleven-tip way: east twice, north, back west one (a
//        C . . . . .    loop of three tips round a square of flags standing in for the one tip north), up column 1 to
//                       the back row, and east along it to the socket: EENWNNNEEEE. 15 walks, 12.6 m.
//   v1   . # # . . o    Green up, blue east, red west, black south, white north, yellow down. The one nine-tip way,
//        . . . # . .    along the front row and up the right-hand column (EEEEENNNN), lands blue down. Thirteen tips:
//        . . . # # .    up column 0 two flags, east one, back down column 1 to the front row (a U-turn), then along the
//        . . . # # .    front row and up the right-hand column: NNESSEEEENNNN (or ENNESSEEENNNN, the same U-turn a
//        C . . . . .    flag over). 14 walks, 12.6 m.
//   v2   . . # . . o    Yellow up, black east, white west, blue south, red north, green down. The four nine-tip ways,
//        . . # . . .    north off the front row at one of its first four flags, then along row 3 and up the right-hand
//        . # # # # .    column (NEEEEENNN, ENEEEENNN, EENEEENNN, EEENEENNN), land green, black, yellow and white down;
//        . . . . . .    no corner push shortens or adds to them. Thirteen tips, and only one way: east, north, west and
//        C . . . # .    south, a loop round the four flags at the start that brings the cube back to its flag turned,
//                       then east and north again, along row 3 and up the right-hand column: ENWSENEEEENNN. 30 walks,
//                       22.0 m: each tip of the loop sends the robot round to another side of the cube.
// Told apart by looking: the planters and the low wall stand differently, and the cube's colours lie differently (red
// up, to the west, to the north). The goal text and the counts (one cube, five planters, a wall of two flags, one socket)
// are the same in all three. No variant's solution opens another: v0's path is held back at its
// fourth tip in v1 (the robot would stand on the low wall's flag) and at its fifth in v2 (a planter on (1, 2)); v1's at
// its second in v0 (a planter on (0, 2)) and its third in v2 (the planter on (1, 2)); v2's at its fourth in v0 (no room
// north of (0, 3) for the robot, the planter on (0, 2)) and its eighth in v1 (the low wall).
//
// How it is built:
// - The flags are one fixed body of boxes 2 cm thick, laid at the cube's side (a tip lands it exactly one face on, so the
//   pitch is the side, the joint 12 mm), the socket among them, flush: a block comes down only on a fixed top within a
//   centimetre of where it stood. The kerb, 6 cm wide and 8 cm high, 2 mm off the flags, stops the cube going off the
//   yard (its way over meets it), and the robot steps over it; on the walkway the robot reaches a cube on an edge flag
//   over it (its round foot clears the kerb's top by 2 cm). The garden walls are the room's own, so the yard's back and
//   right edges are walls.
// - The cube is one solid box with `tips: 120` and a painted panel on each face, only drawn; its colours are laid by the
//   layout's `faces` on an unturned box, and the goal reads where the cube's own axis that pointed to red now points
//   (down, within 8°), and that the cube stands on the socket (within 3 cm: it lands on a flag's middle exactly).
// - A planter is a pot 34 cm across and 42 cm high, its top 36 cm over the kerb's and 42 over the flags, so the robot
//   steps onto it from neither; its rim, soil and shrub are only drawn. The low wall is 20 cm thick and 45 cm high, its
//   ends 10 cm short of its flags' edges. So the robot fits between the cube and a planter or the wall a flag off (58 and
//   65 cm), but not between the cube and a garden wall (50; it is held 8 cm short there).
// - The solution is the layout's `path` of tips, in runs one way, all square pushes (each variant has an answer of its
//   fewest tips without corner pushes, which the search asked for): for each, the robot walks round to stand 5 cm behind
//   the cube (BEHIND), breadth first over the flags and walkways round the planters, the wall and the cube (`route`,
//   never between the cube and a garden wall), then on, tipping it flag by flag, to stop 4 cm short of it where the run
//   ends (SHORT). Walking round, on a flag square beside the cube it keeps 58 cm off its middle and on a flag diagonal to
//   it 53.5 cm each way (`waypoint`): a lane over at 50 cm its 26 cm radius grazes the cube's corner, and walking square
//   at the cube to a flag beside it would tip it.
// - The room gives its route, the solution's walks (`route: 'solution'`).
//
// Why the cube tips by `tips` and not by the physics alone, measured on the engine without it:
// - The robot's push (Body.push) lands where its capsule touches a vertical face, 27.7 cm above its feet (the foot of the
//   capsule's straight part), and lower as the face leans away (21 cm at 14°, on its round foot). So a 50 cm cube tipped
//   only under 16.5 kg; at 16 to 20 kg it leaned 14 to 18° and stalled. Lighter, the push (an impulse each step) slid it
//   flat: 8 to 14 kg at a combined friction of 2 slid 22 to 48 cm a walk, not tilting; 4 or 12 PGS iterations did not
//   help. V-shaped joints between the flags caught its edge, but the robot pushing on through the fall threw it: 14 kg
//   rolled on to 129° and fell back 5 cm past its flag. Over runs of 18 tips at 36 settings (10 to 14 kg, joints 4 to 10
//   cm wide and 2 to 4 cm deep, friction 0.6 to 1.2), no setting kept every tip within 3 cm and 3° of its flag; most
//   failed at the first or second. Angular damping, walks stopped after 20 to 48 cm and solid battens raising the first
//   contact to the top edge did not help. Two overlapping floor colliders under a body cut its friction almost to
//   nothing (40 kg at 0.8 slid a metre where on one collider it crept 3 cm in 10 s).
// - A pole (src/core/tools.ts) is refused as `blocked` at every stroke in a room with a body: Tools.line's ray from the
//   eye, which is inside the robot's capsule, meets the capsule, and Tools.pose and Tools.clear then find the pole in it;
//   their queries pass no collision groups (with TOOL_GROUPS passed, it struck). Even so a pole from a
//   standing robot comes down 40 to 48° onto a 50 cm cube and cannot tip it; a 2.6 m pole at 700 N on 20 kg tipped it
//   clean only aimed 30 to 45 cm up its face from 1.8 m or more back, and every jab across the face
//   turned or tipped it sideways. Hence `tips`: the room is built on it.
//
// On the layouts above:
// - The cube's three near faces, the planters and the wall read from the start; the socket shows in the far corner past
//   the planters (in v0 and v2 only a sliver, behind the planters on (5, 1) and on (4, 2)); the cube's back face is
//   seen by walking round it, its bottom only by working it out, or from above once it is red down (blue up).
// - What fails: one variant's answer opening another; seeing the bottom face (paint is inside
//   the flag, and the 12 mm joint shows nothing); odd states (every tip exact, nothing over the kerb, onto a planter,
//   or out of the socket, the back row or the right-hand column); the robot between the cube and a garden wall (held 8
//   cm short; its corner reach does the pushing there instead).
//
// Choices:
// - The flags are 50 cm, at the cube's side: a tip lands a block exactly one face on.
// - The garden walls close the back and right of the yard, so the socket is a corner the cube cannot be tipped out of
//   (the trap costs the reset, as said), and the front and left are a kerb with a walkway, so the robot can reach a cube
//   on an edge flag from outside; the yard's edge would stop a tip anyway (a block comes down only on a fixed top), and
//   the kerb shows it.
// - Five planters and a low wall of two flags in every variant; the start flag the same in all three.
// - Abilities: spatial cognition and planning. Getting behind the cube is rarely the difficulty here, so not embodiment.
//
// So that it can be played with its goal hidden, the socket is painted inside its ring the red of the cube's red face,
// a square 32 cm on a side, flush on the stone, so a red face meets red. The ring shows where the cube goes, and the
// paint which face goes down, not how to get it there; it is the same in every variant, as the red face is (the die is
// the same die in all three). The paint is only drawn, and the cube covers it when it is on the socket, whichever face
// is down.
import { defineRoom, part } from '../core/builder.ts';
import { rotate, type Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

/** A flag of the yard: its column (x, west to east, 0 to 5) and its row (z, back to front, 0 to 4). */
type Cell = [column: number, row: number];
/** A tip: the way the cube goes over, north (to the back wall), south, east (to the right wall) or west. */
type Way = 'N' | 'S' | 'E' | 'W';
/** The sides of the cube as it stands, in the room: east, west, up, down, south and north. */
type Side = 'E' | 'W' | 'U' | 'D' | 'S' | 'N';
type Colour = 'red' | 'blue' | 'green' | 'yellow' | 'white' | 'black';

interface Layout {
  /** The flag the cube starts on. */
  start: Cell;
  /** The colour on each side of the cube at the start. */
  faces: Record<Side, Colour>;
  /** The flags the planters stand on. */
  planters: readonly Cell[];
  /** The two flags the low wall stands on, in a row. */
  wall: readonly [Cell, Cell];
  /** The tips of the solution, in order: each a quarter turn onto the next flag that way. */
  path: string;
}

/** The cube's side, and the flags' pitch: a tip lands it one flag on. */
const SIDE = 0.5;
const COLUMNS = 6, ROWS = 5;
/** How thick a flag is, and the joint between two. */
const FLAG = 0.02, JOINT = 0.012;
/** The push in newtons that tips the cube: the robot's 150 N walking in within 37° of square. */
const TIPS = 120;
/** The socket: the back right corner, against both garden walls. */
const SOCKET: Cell = [5, 0];
/** The room, its back wall and right wall the yard's own: the walkways run along the front and the left. */
const SIZE: Vec3 = [4.4, 3, 4.2];
/** The yard's back left corner (x, z): its back and right edges on the room's walls. */
const YARD_X = SIZE[0] / 2 - COLUMNS * SIDE, YARD_Z = -SIZE[2] / 2;
/** The stone kerb along the yard's open sides: over it the cube cannot go, and the robot steps over it. */
const KERB_WIDE = 0.06, KERB_HIGH = 0.08, KERB_GAP = 0.002;
/** A planter: a pot this round and tall, on its flag. */
const POT_RADIUS = 0.17, POT_HIGH = 0.42;
/** The low wall: this thick and high, along its two flags, its ends this far in from theirs. */
const WALL_THICK = 0.2, WALL_HIGH = 0.45, WALL_END = 0.1;
/**
 * Pushing, the robot stands this far behind the cube's middle before it walks in (5 cm off its face), and walks on to
 * stop this far behind where the cube is to end (4 cm short of its face there).
 */
const BEHIND = 0.56, SHORT = 0.55;
/**
 * Walking round, on a flag square beside the cube the robot's middle keeps this far from the cube's middle (its radius
 * and the cube's half side, and some), so that it never walks into one of the cube's faces on the way.
 */
const CLEAR = 0.58;
/** Walking round, on a flag diagonal to the cube the robot's middle keeps this far off it each way: its corner clear. */
const LANE = 0.535;
/** The robot's middle stands no nearer a garden wall than this (its radius 0.26 and a centimetre). */
const WALL_KEEP = 0.27;
/** On the walkways, where the robot walks: this far out from the kerb's outer face. */
const WALKWAY_OUT = 0.4;

const STONE = '#c9bfae', SOCKET_STONE = '#6f6a63', SOCKET_RING = '#45413c', KERB = '#a89d8b', BRICK = '#b0644a', COPING = '#d8cfc0';
const POT = '#b8673e', POT_RIM = '#9c5532', SOIL = '#4a3526', LEAVES = '#4f8a3c', LEAVES_DARK = '#3d7030', WOOD = '#d7b98a';
const PAINT: Record<Colour, string> = { red: '#c8322c', blue: '#2f5fb8', green: '#3f9a4a', yellow: '#e6c437', white: '#f4f1e8', black: '#26241f' };
/** Each side's outward direction in the room. */
const NORMAL: Record<Side, Vec3> = { E: [1, 0, 0], W: [-1, 0, 0], U: [0, 1, 0], D: [0, -1, 0], S: [0, 0, 1], N: [0, 0, -1] };
const STEP: Record<Way, Cell> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

/** Where a flag's middle is on the floor (x, z). */
const centre = ({ cell: [column, row] }: { cell: Cell }): [number, number] => [YARD_X + (column + 0.5) * SIDE, YARD_Z + (row + 0.5) * SIDE];
const sameCell = ({ first, second }: { first: Cell; second: Cell }) => first[0] === second[0] && first[1] === second[1];
const inYard = ({ cell: [column, row] }: { cell: Cell }) => column >= 0 && column < COLUMNS && row >= 0 && row < ROWS;
/** The walkways, as cells: a row in front of the yard and a column left of it, meeting at the front left corner. */
const onWalkway = ({ cell: [column, row] }: { cell: Cell }) => (row === ROWS && column >= -1 && column < COLUMNS) || (column === -1 && row >= 0 && row <= ROWS);

/** Where the robot walks to for a cell: a flag's middle, or out on the walkway. */
function spot({ cell }: { cell: Cell }): [number, number] {
  const [flagX, flagZ] = centre({ cell });
  const out = KERB_GAP + KERB_WIDE + WALKWAY_OUT;
  return [cell[0] < 0 ? YARD_X - out : flagX, cell[1] >= ROWS ? YARD_Z + ROWS * SIDE + out : flagZ];
}

const LAYOUTS: readonly Layout[] = [
  {
    start: [0, 4], faces: { E: 'yellow', W: 'green', U: 'red', D: 'blue', S: 'white', N: 'black' },
    planters: [[0, 2], [2, 2], [3, 1], [4, 1], [5, 1]], wall: [[4, 3], [5, 3]],
    path: 'EENWNNNEEEE',
  },
  {
    start: [0, 4], faces: { E: 'blue', W: 'red', U: 'green', D: 'yellow', S: 'black', N: 'white' },
    planters: [[1, 0], [2, 0], [3, 1], [4, 2], [4, 3]], wall: [[3, 2], [3, 3]],
    path: 'NNESSEEEENNNN',
  },
  {
    start: [0, 4], faces: { E: 'black', W: 'white', U: 'yellow', D: 'green', S: 'blue', N: 'red' },
    planters: [[1, 2], [2, 0], [3, 2], [4, 2], [4, 4]], wall: [[2, 1], [2, 2]],
    path: 'ENWSENEEEENNN',
  },
];

/**
 * Whether the robot can stand on a cell, with the cube where it is: on the walkways, or on a flag with nothing on it, but
 * not between the cube and a garden wall, which leaves it 50 cm, and it is 52 across.
 */
function walkable({ cell, cube, blocked }: { cell: Cell; cube: Cell; blocked: readonly Cell[] }): boolean {
  if (onWalkway({ cell })) return true;
  if (!inYard({ cell }) || sameCell({ first: cell, second: cube }) || blocked.some((other) => sameCell({ first: other, second: cell }))) return false;
  const againstBack = cell[1] === 0 && cube[1] === 1 && cube[0] === cell[0];
  const againstRight = cell[0] === COLUMNS - 1 && cube[0] === COLUMNS - 2 && cube[1] === cell[1];
  return !againstBack && !againstRight;
}

/**
 * The robot's way from one cell to another over the flags and the walkways, round the planters, the wall and the cube
 * where it stands: every cell it passes, the last included. Found breadth first, trying north, south, east and west.
 */
function route({ from, to, cube, blocked }: { from: Cell; to: Cell; cube: Cell; blocked: readonly Cell[] }): Cell[] {
  const keyOf = ([column, row]: Cell) => `${column},${row}`;
  const cameFrom = new Map<string, Cell | null>([[keyOf(from), null]]);
  const queue: Cell[] = [from];
  for (let head = 0; head < queue.length && !cameFrom.has(keyOf(to)); head++) {
    const here = queue[head];
    for (const [columnStep, rowStep] of Object.values(STEP)) {
      const next: Cell = [here[0] + columnStep, here[1] + rowStep];
      if (cameFrom.has(keyOf(next)) || !walkable({ cell: next, cube, blocked })) continue;
      cameFrom.set(keyOf(next), here);
      queue.push(next);
    }
  }
  if (!cameFrom.has(keyOf(to))) throw new Error(`dice-yard: no way from ${from} to ${to}`);
  const cells: Cell[] = [];
  for (let cell: Cell | null = to; cell; cell = cameFrom.get(keyOf(cell)) ?? null) cells.unshift(cell);
  return cells.slice(1);
}

/**
 * Where the robot walks to on its way round the cube, for a cell it passes: the cell's spot, but kept off the cube on a
 * flag square beside it (CLEAR) or diagonal to it (LANE), so that it never grazes the cube's corner nor walks into one of
 * its faces; and never nearer a garden wall than it can stand.
 */
function waypoint({ cell, cube }: { cell: Cell; cube: Cell }): [number, number] {
  let [walkX, walkZ] = spot({ cell });
  const [cubeX, cubeZ] = centre({ cell: cube });
  const columnsOff = cell[0] - cube[0], rowsOff = cell[1] - cube[1];
  if (Math.abs(columnsOff) + Math.abs(rowsOff) === 1) {
    if (columnsOff) walkX = cubeX + columnsOff * Math.max(CLEAR, Math.abs(walkX - cubeX));
    else walkZ = cubeZ + rowsOff * Math.max(CLEAR, Math.abs(walkZ - cubeZ));
  } else if (Math.abs(columnsOff) === 1 && Math.abs(rowsOff) === 1) {
    walkX = cubeX + columnsOff * Math.max(LANE, Math.abs(walkX - cubeX));
    walkZ = cubeZ + rowsOff * Math.max(LANE, Math.abs(walkZ - cubeZ));
  }
  return [Math.min(walkX, SIZE[0] / 2 - WALL_KEEP), Math.max(walkZ, YARD_Z + WALL_KEEP)];
}

/**
 * A layout's solution as the robot walks it: round to behind the cube for each run of tips one way, and on into it,
 * tipping it flag by flag, to stand just short of it where the run ends.
 */
function walks({ layout }: { layout: Layout }): SolutionStep[] {
  const blocked = [...layout.planters, ...layout.wall];
  let cube = layout.start;
  let robot: Cell = [layout.start[0], ROWS];
  const steps: SolutionStep[] = [];
  const runs = layout.path.match(/(.)\1*/g) ?? [];
  for (const run of runs) {
    const [columnStep, rowStep] = STEP[run[0] as Way];
    const behind: Cell = [cube[0] - columnStep, cube[1] - rowStep];
    const [cubeX, cubeZ] = centre({ cell: cube });
    const cells = route({ from: robot, to: behind, cube, blocked });
    // Every cell near the cube, and every cell where the way turns, walked to in turn; then the spot behind it.
    cells.forEach((cell, index) => {
      if (index === cells.length - 1) return;
      const near = Math.abs(cell[0] - cube[0]) <= 1 && Math.abs(cell[1] - cube[1]) <= 1;
      const before = index > 0 ? cells[index - 1] : robot, after = cells[index + 1];
      const turns = after[0] - cell[0] !== cell[0] - before[0] || after[1] - cell[1] !== cell[1] - before[1];
      if (near || turns) steps.push({ walk: waypoint({ cell, cube }) });
    });
    steps.push({ walk: [cubeX - columnStep * BEHIND, cubeZ - rowStep * BEHIND] });
    const end: Cell = [cube[0] + columnStep * run.length, cube[1] + rowStep * run.length];
    const [endX, endZ] = centre({ cell: end });
    steps.push({ walk: [endX - columnStep * SHORT, endZ - rowStep * SHORT] });
    robot = [end[0] - columnStep, end[1] - rowStep];
    cube = end;
  }
  if (!sameCell({ first: cube, second: SOCKET })) throw new Error('dice-yard: a path that does not end on the socket');
  return steps;
}

/** The cube's parts: one solid box, and a painted panel on each side, only drawn. */
function cubeParts({ faces }: { faces: Record<Side, Colour> }): PartDef[] {
  const panels = (Object.keys(NORMAL) as Side[]).map((side) => {
    const normal = NORMAL[side];
    const size = normal.map((along) => (along ? 0.004 : SIDE - 0.07)) as Vec3;
    return part.box(size, { at: normal.map((along) => along * (SIDE / 2 + 0.002)) as Vec3, color: PAINT[faces[side]], visualOnly: true, unlined: true });
  });
  return [part.box([SIDE, SIDE, SIDE], { color: WOOD }), ...panels];
}

/** A planter on a flag: a terracotta pot, with its rim, its soil and a clipped shrub over it only drawn. */
function planterParts(): PartDef[] {
  return [
    part.cylinder(POT_RADIUS, POT_HIGH, { at: [0, POT_HIGH / 2, 0], color: POT }),
    part.cylinder(POT_RADIUS + 0.02, 0.05, { at: [0, POT_HIGH - 0.025, 0], color: POT_RIM, visualOnly: true }),
    part.cylinder(POT_RADIUS - 0.01, 0.01, { at: [0, POT_HIGH - 0.01, 0], color: SOIL, visualOnly: true, unlined: true }),
    part.ball(0.15, { at: [0, POT_HIGH + 0.07, 0], color: LEAVES, visualOnly: true }),
    part.ball(0.09, { at: [0.06, POT_HIGH + 0.15, 0.04], color: LEAVES_DARK, visualOnly: true }),
  ];
}

export default defineRoom<Layout>({
  id: 'dice-yard',
  number: 294,
  title: 'Dice yard',
  group: 'Planning in tight spaces',
  abilities: ['spatial-cognition', 'planning'],
  goal: 'Tip the cube onto the socket so that it rests there with its red face down.',
  notes: 'Your robot is solid here. Walking squarely into a side of the cube tips it over its far edge onto the next flag; it cannot be pulled. It does not tip into a planter, the low wall, the garden walls or over the kerb.',
  palette: 'sherbet',
  size: SIZE,
  spawn: { at: [YARD_X + 1.2, YARD_Z + ROWS * SIDE + 1.35], look: [0.3, -0.55, -1] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: LAYOUTS,
  route: 'solution',
  solution: (layout) => walks({ layout }),
  build(r, layout) {
    // The flags, one fixed body, a joint between each two; the socket a darker stone, with a ring cut round it and,
    // inside the ring, a square painted the red of the cube's red face, the face that goes down on it.
    const flags: PartDef[] = [];
    for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) {
      const cell: Cell = [column, row];
      const [flagX, flagZ] = centre({ cell });
      const socket = sameCell({ first: cell, second: SOCKET });
      flags.push(part.box([SIDE - JOINT, FLAG, SIDE - JOINT], { at: [flagX, FLAG / 2, flagZ], color: socket ? SOCKET_STONE : STONE }));
      if (!socket) continue;
      for (const [alongX, alongZ, wide, deep] of [[0, -0.17, 0.36, 0.02], [0, 0.17, 0.36, 0.02], [-0.17, 0, 0.02, 0.32], [0.17, 0, 0.02, 0.32]]) {
        flags.push(part.box([wide, 0.002, deep], { at: [flagX + alongX, FLAG + 0.001, flagZ + alongZ], color: SOCKET_RING, visualOnly: true, unlined: true }));
      }
      flags.push(part.box([0.32, 0.002, 0.32], { at: [flagX, FLAG + 0.001, flagZ], color: PAINT.red, visualOnly: true, unlined: true }));
    }
    r.body({ name: 'flags', at: [0, 0, 0], fixed: true, color: STONE, parts: flags });

    // The kerb along the yard's front and left, which the cube cannot go over and the robot steps over.
    const kerbFront = YARD_Z + ROWS * SIDE + KERB_GAP, kerbLeft = YARD_X - KERB_GAP;
    const kerbLong = COLUMNS * SIDE + KERB_GAP + KERB_WIDE;
    r.body({
      name: 'kerb', at: [0, 0, 0], fixed: true, color: KERB, parts: [
        part.box([kerbLong, KERB_HIGH, KERB_WIDE], { at: [SIZE[0] / 2 - kerbLong / 2, KERB_HIGH / 2, kerbFront + KERB_WIDE / 2] }),
        part.box([KERB_WIDE, KERB_HIGH, ROWS * SIDE + KERB_GAP], { at: [kerbLeft - KERB_WIDE / 2, KERB_HIGH / 2, YARD_Z + (ROWS * SIDE + KERB_GAP) / 2] }),
      ],
    });

    layout.planters.forEach((cell, index) => {
      const [potX, potZ] = centre({ cell });
      r.body({ name: `planter ${index + 1}`, at: [potX, FLAG, potZ], fixed: true, color: POT, parts: planterParts() });
    });

    // The low wall, along its two flags, too high to step over and low enough to see over.
    const [firstX, firstZ] = centre({ cell: layout.wall[0] }), [secondX, secondZ] = centre({ cell: layout.wall[1] });
    const alongX = layout.wall[0][1] === layout.wall[1][1];
    const wallLong = SIDE * 2 - 2 * WALL_END;
    r.body({
      name: 'low wall', at: [(firstX + secondX) / 2, FLAG, (firstZ + secondZ) / 2], fixed: true, color: BRICK, parts: [
        part.box(alongX ? [wallLong, WALL_HIGH, WALL_THICK] : [WALL_THICK, WALL_HIGH, wallLong], { at: [0, WALL_HIGH / 2, 0] }),
        part.box(alongX ? [wallLong + 0.02, 0.04, WALL_THICK + 0.03] : [WALL_THICK + 0.03, 0.04, wallLong + 0.02], { at: [0, WALL_HIGH + 0.02, 0], color: COPING, visualOnly: true }),
      ],
    });

    const [startX, startZ] = centre({ cell: layout.start });
    const cube = r.body({ name: 'cube', at: [startX, FLAG + SIDE / 2, startZ], tips: TIPS, color: WOOD, parts: cubeParts({ faces: layout.faces }) });

    // Solved when the cube stands on the socket (it lands on a flag's middle, exactly) with its red face down: the
    // cube's own axis that pointed to its red side at the start now points down.
    const redSide = (Object.keys(layout.faces) as Side[]).find((side) => layout.faces[side] === 'red')!;
    const redAxis = NORMAL[redSide];
    const [socketX, socketZ] = centre({ cell: SOCKET });
    r.goal((sim) => {
      const cubeAt = sim.position(cube.id);
      return trig.hypot(cubeAt[0] - socketX, cubeAt[2] - socketZ) < 0.03 && rotate(sim.rotation(cube.id), redAxis)[1] < -0.99;
    });
  },
});
