//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The room-file API. A room file calls these to describe its parts; nothing here simulates.

import {
  IDENTITY, add, cross, deg, dot, eulerOf, length, normalize, overEdges, quatConj, quatFromEuler, quatMul, rotate, scale, sub, type Quat, type Vec3,
} from './math.ts';
import { trig } from './exact-math.ts';
import { SQUARE_TURNS, seatLineUp, shapeSymmetry, symmetryTurns, turnedOff } from './orient.ts';
import { cardanYoke, gearingProblems, gearingVolume, solidOf } from './gearing.ts';
import { checkHydraulics, noHydraulics } from './hydraulics.ts';
import type {
  BeltDef, BodyDef, BurnDef, CableDef, CardanDef, Check, CoupleDef, DeviceDef, Dressing, EmitterDef, FuseDef, HandleDef,
  IndicatorDef, IndicatorLook, JointDef, LampDef, Metal, OutlineDef, PanelDef, PartDef, Physics, PinDef, PipeDef, Point2, PulleyDef, ReceiverDef, ReceiverLook, Role,
  RoomDesc, ScreenDef, SeatDef, SeatOrient, Shape, SheetDef, SimView, SolutionStep, TankDef, ToolDef, WallDef,
  WireDef, ZoneDef,
} from './types.ts';
import type { Reach } from './types.ts';
import { GRIP, anchorOf, beltProblems, settle } from './belts.ts';
import {
  bulbParts, cellParts, circuitProblems, magnetParts, metalOf, motorParts, photocellParts, wireDef,
  type BulbOpts, type BulbRef, type CellOpts, type CellRef, type DeviceMade, type DeviceRef, type MagnetOpts, type MagnetRef, type PhotocellOpts,
  type MotorOpts, type WirePoint,
} from './circuit.ts';
import { checkWater } from './water.ts';
import { PAINTED_THICK, PANEL_COLOUR, PANEL_THICK, shadowProblems, signedArea } from './shadows.ts';
import { buildBounds } from './bounds.ts';
import { HEIGHT as BODY_HEIGHT, RADIUS as BODY_RADIUS, REACH } from './body.ts';
import { DOORWAY, WALL_THICKNESS, wallBoxes, wallProblems } from './walls.ts';
import { tippingProblems } from './tipping.ts';

/**
 * What solving a room takes besides working its parts, for the room list to be narrowed by (its Ability): mechanisms
 * understood together, an object put to another use, the robot's own body, spatial reasoning, memory, planning,
 * experiment, arithmetic, a rule found from examples, a likeness carried from one thing to another, or a try worked
 * out before it is made. A room may need none of them beyond understanding its one machine; the tutorial rooms,
 * which are not puzzles, have none.
 */
export const ABILITIES = {
  'combined-mechanisms': 'Combined mechanisms',
  'out-of-the-box': 'Out of the box',
  embodiment: 'Embodiment',
  'spatial-cognition': 'Spatial cognition',
  memory: 'Memory',
  planning: 'Planning',
  experimentation: 'Experimentation',
  'quantitative-reasoning': 'Quantitative reasoning',
  induction: 'Induction',
  analogy: 'Analogy',
  prediction: 'Prediction',
} as const;
export type Ability = keyof typeof ABILITIES;

export interface RoomFile<V = any> {
  id: string;
  title: string;
  /**
   * Its number, for good: given once, one more than the highest any room has, and not changed or given again, so that
   * a person can name the room by it on any build. The tutorial's rooms are numbered from 1, in TUTORIAL_ORDER.
   * Every room in src/rooms has one (tests/rooms.test.ts); a room made only for a test need not.
   */
  number?: number;
  /** The family it is listed under in the menu. */
  group: string;
  /**
   * What solving it takes (see ABILITIES), any of: combined-mechanisms (the answer depends on two or more mechanisms
   * working together), out-of-the-box (an object put to a job it is not presented as being for: a case used as a
   * weight, a crate as a lamp's stand, a balance as a catapult), embodiment (the robot's own body is part of the
   * answer), spatial-cognition (spatial reasoning beyond working the machine: a solid turned in the mind, a map or
   * model, a route, a mirror image, shapes fitted together), memory (something seen earlier kept in mind once it can no
   * longer be seen), planning (the order of the steps is the main difficulty, not one step before another, nor only a
   * move the reset undoes), experimentation (something unseen found out by trying or measuring),
   * quantitative-reasoning (an amount worked out from the room's numbers or proportions: sums, moments, ratios, not
   * clicks counted while watching), induction (a rule found from examples and applied to a case they do not show: a row
   * of castings carried on, pieces sorted as the sorted ones are), analogy (what one thing shows applied to another
   * that looks different, its parts mapped by what they do: a model to a full-size machine, a toy to the room's
   * machine, another body's actions to the player's own) and prediction (what a try will do worked out before it is
   * made, because a try spoils the room until the reset: a released ball lost, a fuse burnt, a ball pushed into a
   * trap), each only where it names a main difficulty. A room whose one machine, understood,
   * is all it asks has none, and so does a diagnostic room. The room list can be narrowed to each. Every room in the
   * list says (tests/abilities.test.ts); a room built only inside a test needs none.
   */
  abilities?: readonly Ability[];
  /** What the room wants, told to the player only where the room keeps its goal (keepsGoal). Names physical parts,
   * never controls. */
  goal: string;
  /**
   * Why this room's goal is one only words can carry: a rule, a mapping or an order that anything drawn in the room
   * would give away (the heaviest at the red end), or, in a tutorial room, the control its goal teaches. Such a room
   * shows its goal; a room without it hides it, so every condition its goal checks must be drawn, or kept by meeting
   * what is drawn. Every tutorial room has one but the last, which hides its goal so a person meets that before the
   * puzzle rooms (tests/hidden-goal.test.ts).
   */
  keepsGoal?: string;
  /**
   * A tutorial room's lesson: what to do and how, in a person's words (the keys, the mouse), shown to a person in the
   * goal's place, under the title and on the help and pause cards, the goal hidden or not. Never given to an agent,
   * whose controls are its tokens: it is given the goal, in the words those answer to. Every tutorial room has one
   * (tests/tutorial.test.ts).
   */
  lesson?: string;
  notes?: string;
  palette: string;
  /** Width (x), height (y) and depth (z) in metres. The floor is y = 0, centred on x = z = 0. */
  size: Vec3;
  /** Where the player stands (x, z) and the point they face. */
  spawn: { at: [number, number]; look: Vec3 };
  dressing?: Partial<Dressing>;
  /** Mirrors and splitters show the room reflected in them (the default); false draws every one a plain pale panel. */
  reflections?: boolean;
  /**
   * How hard the physics engine works each step, for a room that needs more than the default: `pgsIterations`
   * (default 1) is how many times it goes over every contact and joint within each of its `solverIterations` passes
   * (default 8). A load gripped by friction between jaws whose frame moves (a crosspiece lifted from a carriage)
   * creeps at the defaults, a centimetre a second; with `pgsIterations: 12` it moves under 0.2 mm over 20 stops of the
   * carriage, and each step costs about twice as much (with 8, 2 mm for 1.7 times; with 4, 5 cm for 1.3 times). More
   * `solverIterations` does not help a grip. Leave it out unless the room needs it: a room without it uses the
   * defaults.
   */
  physics?: Partial<Physics>;
  /**
   * The player's robot is a body the room feels (see body.ts): it weighs 60 kg and presses on what it stands on, rides
   * what moves under it, steps up onto edges up to 30 cm, pushes what it walks into, stops beams, and stands in the way
   * of whatever moves into it. Walking is then a move in the room, which runs on as it walks, and a solution walks to
   * where it must stand (`{ walk: [x, z] }`). Leave it out for a room where the robot is only drawn.
   */
  body?: boolean;
  /**
   * In a room with a body: the player's heading turns with what the robot stands on, by that body's turn about the
   * vertical, step by step, as a person standing on a turning floor is turned with it. For a person, an agent (whose
   * `forward` then goes the way it now faces), the watch page and every replay alike. Only the turn about the vertical:
   * a tipping board or a treadwheel does not tilt the view. Leave it out, and riding a turntable carries the robot
   * round but leaves it facing as it faced.
   */
  turnsWithRide?: boolean;
  /**
   * In a room with a body: the robot's own reach (see Reach), `{ out, up }` in metres, each at most REACH (8 m): it
   * clicks, takes, puts down and pushes only what comes within `out` of the upright through its feet, from 5 cm below
   * them to `up` above them. An arm's length round and a hand over its head: `{ out: 0.9, up: 2.2 }`. Measured to the
   * part clicked (the body its handle is on, so a latch must be a body of its own to be out of reach while what it is on
   * is not), the piece taken or pushed, and a piece put down where it would rest. The room itself refuses an action
   * beyond it as `too far`, so a solution must walk where the robot reaches (`{ walk: [x, z] }`, up onto a crate to reach
   * higher), and so must a replay; a person is told "Too far to reach". A tool's stroke reaches as far
   * as the tool, from the hand, as in any room. `sim.withinReach({ to: { body }, reach })` tries a reach out. Leave it
   * out, and the robot reaches 8 m from wherever it stands.
   */
  reach?: Reach;
  /**
   * Versions of the room that keep its machine and change its answer: which hole, which way a part turns, how much,
   * in what order. Each is handed to `build` and to `solution`; a player gets one (an automated player one at random, a
   * person the first) unless the address names it (`&v=<index>`), and is not told which, so the room cannot be
   * solved by knowing it, only by finding out which version this is. The tests check that no version's solution opens
   * another. Leave it out for a room with one.
   */
  variants?: readonly V[];
  build(r: Builder, v: V): void;
  /** A known solution, replayed by the tests: for a room with variants, the solution of the variant it is given. */
  solution?: SolutionStep[] | ((v: V) => SolutionStep[]);
  /**
   * The room's shortest route, for a room whose question is how far a player walks (a maze, a yard of crates): what
   * the harness scores a player's walking against (SPL: solved, times this route's length over the longer of it and
   * how far they walked) and sets its walking budget by (harness/README.md). The points (x, z) it passes, walked
   * straight from where the player starts to the first and on from each to the next, or a function of the variant
   * giving them; or 'solution', the points of the solution's walks (`{ walk: [x, z] }`), in a room with a body whose
   * solution walks the shortest way. Leave it out for a room where how far a player walks is not the question.
   */
  route?: 'solution' | readonly (readonly [number, number])[] | ((v: V) => readonly (readonly [number, number])[]);
}

export const defineRoom = <V = undefined>(room: RoomFile<V>): RoomFile<V> => room;

/** Whether a room's goal is hidden from its player: always, unless the room keeps its goal (RoomFile.keepsGoal). */
export const hidesGoal = ({ file }: { file: RoomFile }): boolean => !file.keepsGoal;

/** How many versions a room has: 1 for a room without variants. */
export const variantCount = (file: RoomFile): number => file.variants?.length ?? 1;

/** A room's known solution in its variant `v` (an index), or none. */
export function solutionOf(file: RoomFile, v = 0): SolutionStep[] {
  return typeof file.solution === 'function' ? file.solution(file.variants?.[v]) : (file.solution ?? []);
}

/**
 * The length of a room's shortest route in its variant `variant` (see RoomFile.route), metres along the floor from where
 * the player starts, or undefined for a room that gives none.
 */
export function routeLength({ file, variant = 0 }: { file: RoomFile; variant?: number }): number | undefined {
  if (file.route === undefined) return undefined;
  const points = file.route === 'solution'
    ? solutionOf(file, variant).flatMap((step) => ('walk' in step ? [step.walk] : []))
    : typeof file.route === 'function' ? file.route(file.variants?.[variant]) : file.route;
  let metres = 0, from: readonly [number, number] = file.spawn.at;
  for (const point of points) {
    metres += trig.hypot(point[0] - from[0], point[1] - from[1]);
    from = point;
  }
  return metres;
}

/**
 * SPL (success weighted by path length), a navigation room's score of one try: solved, times the route's length over
 * the longer of it and how far the player walked; 0 unsolved. 1 is the shortest way, 0.5 twice as far.
 */
export const splOf = ({ solved, route, walked }: { solved: boolean; route: number; walked: number }): number =>
  solved ? route / Math.max(route, walked) : 0;

/**
 * How many steps a solution takes, as a person would tell them over: a run of clicks on one part is one, whether
 * worked one way or pumped back and forth a click at a time, and turning it the other way after a run of more is
 * another (a crank reversed); a take, a put, a stroke, a nudge or a walk is one each, and a wait is none. Unlike the
 * actions a room counts, it does not grow with how far a part is wound, and it counts the walking a room with a body
 * asks for. The room list sorts rooms by it into short, medium and long (src/main.ts).
 */
export function stepsOf({ solution }: { solution: readonly SolutionStep[] }): number {
  let steps = 0;
  let last: { part: string; times: number } | null = null;
  for (const step of solution) {
    if ('wait' in step) continue;
    if ('click' in step) {
      const pumped = last !== null && Math.abs(last.times) === 1 && Math.abs(step.times) === 1;
      const sameRun = last !== null && last.part === step.click && (Math.sign(last.times) === Math.sign(step.times) || pumped);
      if (!sameRun) steps++;
      last = { part: step.click, times: step.times };
      continue;
    }
    last = null;
    steps++;
  }
  return steps;
}

/** Easy rooms for trying the game and its features, rather than puzzles: first, for a quick win. */
const FIRST = 'Tutorial';

/**
 * The tutorial: its rooms (their ids diagnostic-*) in the order they teach the controls, each one control and won in
 * seconds, its goal telling a model what to do and its lesson a person, and how (RoomFile.lesson): first the click,
 * which is what a person tries first, then the drag, carrying and turning in the hand, the tools, the robot's body, and
 * last a room that hides its goal, as every puzzle room does. A person meets them first in the room list, in this order;
 * a model plays them as a score of its own (harness/suite.ts --tutorial) or, carrying a note it writes itself from one to
 * the next, as a warm-up before the puzzle rooms (harness/tutorial.ts, suite.ts --primed). Every room of the Tutorial
 * family is here, and only they (tests/tutorial.test.ts).
 */
export const TUTORIAL_ORDER: readonly string[] = [
  'diagnostic-reach', // a click works a part with two stops, a second click works it back, and a click reaches 8 m
  'diagnostic-slide', // a part with more stops is dragged, as far as the hand takes it
  'diagnostic-shift', // a part wound on and on: dragged one way as far as it takes, or an agent's Shift-click, five stops
  'diagnostic-carry', // a click takes a piece and puts it down, the pale copy showing where
  'diagnostic-turn', // a carried piece turned about the vertical, E held, a quarter at once with Shift
  'diagnostic-tilt', // a carried piece tilted up onto its edge, E held, to fit its seat
  'diagnostic-pole', // a tool's thrust, and the undo and the reset
  'diagnostic-hook', // a tool's pull, which drags what it catches
  'diagnostic-rack', // a tool put down: a person's click held, an agent's right click
  'diagnostic-stand', // the robot as a body: its weight
  'diagnostic-climb', // the robot's own reach, and stepping up to reach higher
  'diagnostic-marks', // the goal hidden: a room read by its marks alone, an outline and a target
];
const lessonOf = (room: RoomFile) => {
  const lesson = TUTORIAL_ORDER.indexOf(room.id);
  return lesson < 0 ? TUTORIAL_ORDER.length : lesson;
};

/** The room list's order, to sort by: the easy rooms first, in the tutorial's order, then by family and title. */
export const listOrder = (a: RoomFile, b: RoomFile): number =>
  Number(b.group === FIRST) - Number(a.group === FIRST) || a.group.localeCompare(b.group)
  || (a.group === FIRST ? lessonOf(a) - lessonOf(b) : 0) || a.title.localeCompare(b.title);

export interface BodyRef { readonly id: string }
export interface JointRef { readonly id: string; readonly body: string }
export interface ZoneRef {
  readonly id: string;
  holds(body: BodyRef): Check;
  /** In a room with a body (see body.ts), the robot's feet are inside it: it stands there. */
  readonly robot: Check;
}
export interface ReceiverRef { readonly id: string; readonly body: string; readonly lit: Check }
export interface SeatRef {
  readonly id: string;
  /** The seat holds a piece (any piece, or the one given). */
  holds(body?: BodyRef): Check;
}
/**
 * One piece at one turn at one place, as `turnSeats` tells each of its callbacks: the turn as a body's rot (square to
 * the frame, if one is given) and as a quaternion, its index among the turns, and the place (null without places).
 */
export interface PieceTurn<Place> { piece: BodyRef; turn: Vec3; quat: Quat; index: number; place: Place }
/** A hydraulic port: a cylinder (`r.piston`) or a reservoir (`r.reservoir`), for `r.line` to join. */
export interface PortRef { readonly id: string; readonly port: 'piston' | 'reservoir' }
export interface TankRef {
  readonly id: string;
  /** The tank holds `litres` of water, give or take `within`. */
  holds(litres: number, within?: number): Check;
  /** Its surface stands between the heights `min` and `max` (metres above the floor). */
  surface(min: number, max?: number): Check;
}
export interface BeltRef { readonly id: string }
/**
 * A cable point: a body (or `r.room`) and a point in world coordinates where the room builds it; `{ over: true }` for
 * an edge the cable passes over only where it would otherwise run beneath it.
 */
export type CablePointOpt = [BodyRef | null, Vec3] | [BodyRef | null, Vec3, { over?: boolean }];
/** A rope or cable, for `broken` and `intact`. */
export interface CableRef { readonly id: string }
/** A shear pin, for `broken` and `intact`. */
export interface PinRef { readonly id: string }
/** A lamp that casts shadows (see `lamp`), for `screen`. */
export interface LampRef { readonly id: string }
/** How much of a shape a shadow or a cut must cover, and how much of it may fall outside it (shares of its area). */
export interface OverlapOpts { cover?: number; spill?: number }
export interface ScreenRef {
  readonly id: string;
  /**
   * The shadow covers at least `cover` of the shape painted on the screen (0.95 unless given), and no more than `spill`
   * of it (0.05) falls outside the shape, both as shares of the shape's area.
   */
  fills(o?: OverlapOpts): Check;
}
export interface SheetRef {
  readonly id: string;
  /**
   * The sheet cuts what it meets in its shape, as `fills` judges a shadow (0.95 and 0.05 unless given), but by shape and
   * turn: the cut is moved so that its middle is the shape's.
   */
  cuts(o?: OverlapOpts): Check;
}
/** How much of its shape a shadow or a cut covers, and how much spills outside it, unless a room says otherwise. */
const COVER = 0.95, SPILL = 0.05;

/** A fuse, for `alight` and `burnt`. */
export interface FuseRef { readonly id: string }

/**
 * How a part burns (see fire.ts): what lights it, 'spark' (a spark landing on it, or a flame: tinder) or 'flame' (only a
 * flame: kindling, logs); how long it burns once lit, `lasts` seconds (10); and how tall its flame stands over its top,
 * `flame` metres (0.1).
 */
export type BurnOpts = { catches: BurnDef['catches']; lasts?: number; flame?: number };
const burnDef = (o: BurnOpts | undefined): BurnDef | undefined => o && { catches: o.catches, lasts: o.lasts ?? 10, flame: o.flame ?? 0.1 };

export interface PartOpts {
  at?: Vec3;
  rot?: Vec3;
  /** An index into the palette's accents, 'goal' for the palette's goal colour (dressing that marks a goal), or a CSS colour. */
  color?: number | string;
  mirror?: boolean;
  visualOnly?: boolean;
  /** Drawn without an ink line round it: a mark painted on a face. */
  unlined?: boolean;
  /** Drawn in its colour alone, unlit, the same from every side: a lining that must not show how it is turned. */
  unshaded?: boolean;
  splitter?: boolean;
  clear?: boolean;
  /** Conducts where it touches other metal; `true` is brass. Iron is also pulled by an electromagnet. */
  metal?: boolean | Metal;
  /** A mirror or splitter shows the room reflected in it unless this is false: then it is a plain pale panel. */
  reflect?: boolean;
  /** Flint: slid fast over iron on another body, it strikes sparks from it (see fire.ts). Drawn as flint. */
  flint?: boolean;
  /** Burns: catches from a spark or a flame, and burns for a time (see BurnOpts and fire.ts). */
  burns?: BurnOpts;
}

/** Part constructors for compound bodies. */
export const part = {
  box: (size: Vec3, o: PartOpts = {}): PartDef => mk({ kind: 'box', size }, o),
  ball: (radius: number, o: PartOpts = {}): PartDef => mk({ kind: 'ball', radius }, o),
  cylinder: (radius: number, height: number, o: PartOpts = {}): PartDef => mk({ kind: 'cylinder', radius, height }, o),
  wedge: (size: Vec3, o: PartOpts = {}): PartDef => mk({ kind: 'wedge', size }, o),
  hull: (points: Vec3[], o: PartOpts = {}): PartDef => mk({ kind: 'hull', points }, o),
  gear: (radius: number, height: number, teeth: number, o: PartOpts = {}): PartDef =>
    mk({ kind: 'gear', radius, height, teeth }, o),
  /**
   * A bevel gear: a toothed cone (axis along local Y, teeth facing +Y) of pitch radius `radius` at its back face.
   * `cone` is its pitch cone's half angle in degrees (45, a mitre gear, by default); `mate`, its partner's radius
   * instead, gives the cone that meshes at a right angle, atan(radius / mate).
   */
  bevel: (radius: number, height: number, teeth: number, o: PartOpts & { cone?: number; mate?: number } = {}): PartDef =>
    mk({ kind: 'bevel', radius, height, teeth, cone: o.cone ?? (o.mate ? (trig.atan(radius / o.mate) * 180) / Math.PI : 45) }, o),
  /** A worm: a shaft (axis along local Y) of pitch radius `radius` with `starts` right-handed threads, `pitch` apart. */
  worm: (radius: number, length: number, starts: number, o: PartOpts & { pitch?: number } = {}): PartDef =>
    mk({ kind: 'worm', radius, length, starts, pitch: o.pitch ?? 0.04 }, o),
  /** A rack: a bar of `size` along local X, with teeth `pitch` apart standing on its top face, its pitch line. */
  rack: (size: Vec3, o: PartOpts & { pitch?: number } = {}): PartDef => mk({ kind: 'rack', size, pitch: o.pitch ?? 0.04 }, o),
  /** A grooved pulley: a cylinder (axis along local Y) of the radius the belt lies at, drawn flanged and spoked. */
  pulley: (radius: number, width: number, o: PartOpts = {}): PartDef =>
    ({ ...mk({ kind: 'cylinder', radius, height: width }, o), wheel: 'pulley' }),
  /** A sprocket: a cylinder of its pitch radius, drawn spoked, with a tooth for every link of chain round it. */
  sprocket: (radius: number, width: number, o: PartOpts = {}): PartDef =>
    ({ ...mk({ kind: 'cylinder', radius, height: width }, o), wheel: 'sprocket' }),
};

function mk(shape: Shape, o: PartOpts): PartDef {
  return {
    shape, at: o.at ?? [0, 0, 0], rot: o.rot ?? [0, 0, 0], color: o.color, mirror: o.mirror, visualOnly: o.visualOnly, unlined: o.unlined,
    splitter: o.splitter, clear: o.clear, metal: metalOf(o.metal), reflect: o.reflect,
    ...(o.unshaded ? { unshaded: true } : {}), ...(o.flint ? { flint: true } : {}), ...(o.burns ? { burns: burnDef(o.burns) } : {}),
  };
}

export interface BodyOpts {
  name?: string;
  at: Vec3;
  rot?: Vec3;
  fixed?: boolean;
  role?: Role;
  mass?: number;
  friction?: number;
  restitution?: number;
  /** The player can pick it up and set it down. */
  carry?: boolean;
  /**
   * A carried piece that goes down only into a seat, or loose flat on the room's floor; with 'strict', only into a seat,
   * never loose: a pulley block that stands only on its pegs.
   */
  seatsOnly?: boolean | 'strict';
  /** Every part's colour that gives none of its own: an accent index, 'goal' or a CSS colour (see PartOpts). */
  color?: number | string;
  mirror?: boolean;
  /** Every part is metal: it conducts where it touches other metal. `true` is brass. */
  metal?: boolean | Metal;
  /** For its mirror and splitter parts: false draws them plain pale panels, showing no reflection. */
  reflect?: boolean;
  /** Every part burns, unless it says otherwise (see BurnOpts and fire.ts). */
  burns?: BurnOpts;
  ccd?: boolean;
  linearDamping?: number;
  angularDamping?: number;
  /**
   * Shatters when a contact force on it passes this many newtons: a jar dropped from a height, a pane hit by a
   * swinging weight. It is gone, a few shards fall, and whatever it held or carried is free.
   */
  brittle?: number;
  /**
   * In a room with a body, a block that tips (see src/core/tipping.ts): one solid box, standing on a face, that the robot
   * turns over a quarter turn about the bottom edge on the far side of the upright face it walks into, if it walks into
   * it at least this hard (newtons): its 150 N push times how squarely it walks in, so 120 tips it walked into within 37°
   * of square; at most 140 (21°), which a person can aim. It is never slid, and it does not tip into anything.
   */
  tips?: number;
  /**
   * A body that moves, not carried: a hint takes it for gone astray, and says to hold R whatever else is out of place,
   * once it stands further than this (metres) from where the solution has it. For a body only the reset puts back,
   * whose going a little astray is the room's failure (a gate racked out of square); a hint otherwise lets such a body
   * stand 15 cm out, and goes on from there.
   */
  astray?: number;
  /**
   * A carried piece: put down where it would only balance as carried, it is refused rather than laid on its side
   * there (see Player.laidDown). For a room where a piece laid down by the put would skip what the room asks.
   */
  standsAsCarried?: boolean;
  /**
   * A carried piece whose only way round that matters is a turn about one axis (a deflector's slant on a board, a
   * cam's way round its shaft): it turns only about `about` (world coordinates), `step` degrees at a time, from `from`
   * (a rot, by default the body's own), whatever key, wheel or drag turns it, and is taken up at the nearest such turn.
   * Turning it about the other two axes, a step at a time, is no part of those rooms and costs hundreds of turns.
   */
  turnsOnly?: { about: Vec3; step: number; from?: Vec3 };
  /**
   * A tool, carried (it implies `carry`) and used with a push or a pull: held by its origin, pointing along its x axis,
   * its y axis up. `stroke` metres out from the hand (default 0.5), with at most `maxForce` newtons (default 40); a
   * pull dips it `drop` metres (default 0.05) before drawing it back. See src/core/tools.ts.
   */
  tool?: boolean | Partial<ToolDef>;
}

/** What a tool does when a room gives it no numbers. */
export const TOOL: ToolDef = { stroke: 0.5, maxForce: 40, drop: 0.05 };

export interface JointOpts {
  name?: string;
  /** Anchor point in world coordinates. */
  at: Vec3;
  axis: Vec3;
  stops?: number[];
  start?: number;
  /**
   * Clicked hinges only: the stops, rising and within one turn, come round again every turn, so the part clicks round
   * and round without end, either way (a crane slewing on its column, a capstan). It has no limits.
   */
  wrap?: boolean;
  /** Defaults to true when stops are given. */
  clicked?: boolean;
  limits?: [number, number];
  stiffness?: number;
  damping?: number;
  maxForce?: number;
  friction?: number;
  /** The drawn handle, or false for none (a part worked only through another). */
  handle?: false | Partial<Omit<HandleDef, 'id' | 'joint' | 'body'>>;
  /**
   * Clicked joints only: step with that clicked joint, as one part. A click on either takes both to the same stop
   * index, each driven by its own motor to its own stop (not to where the other is, as `couple` drives a follower),
   * so two jaws closed together on a load both squeeze it, as two jaws clicked one by one do. Held back, the two
   * give up together, to the stop the held one stands nearest. It needs as many stops as that joint and the same
   * start, and draws no handle unless given one; a handle on either works both.
   */
  with?: JointRef;
  /**
   * Passive joints only: moves only in direction `dir` (+1 or -1, the sign of the joint's position) while
   * engaged. With `pawl`, it is engaged only while that clicked joint stands at stop `engaged` (default 0).
   */
  ratchet?: { dir: 1 | -1; pawl?: JointRef; engaged?: number };
  /**
   * Comes apart when the force it carries across the directions it holds (newtons) passes this and pulls it a
   * centimetre apart for a few steps, and stays apart until the reset. Not the push along its free direction: a pin
   * (`r.pin`) holds that.
   */
  breaks?: number;
  /**
   * Passive joints only: sprung notches at offsets `at` from where the part is built (radians or metres, like stops,
   * inside its limits). It is drawn into the notch nearest where it stands, at its `stiffness` and `damping`, but
   * never harder than `hold` (N·m or N): a weaker push only leans it, a stronger one carries it out, and past halfway
   * to the next notch it is drawn into that one. One notch is a return spring that gives way at `hold`.
   */
  notches?: { at: number[]; hold: number };
  /**
   * Clicked joints with two stops only: a push that carries the part past halfway to its other stop sends it on to that
   * stop, where it stays, as a part on a toggle spring does: a pan's cover knocked open by the flint that strikes it. A
   * click works it as any other. Not with `with`, `wrap` or a shift gate.
   */
  toggle?: boolean;
  /**
   * Clicked joints: held back short of its stop, the part gives up where it was held, not at the nearest stop, and a
   * click steps it on from there to the next stop that way: Own height's posts, closed onto the robot standing off
   * their middle, stay against it rather than springing back a stop wide. Not with `wrap` or `toggle`; a joint that
   * steps `with` another holds as that one does.
   */
  holdsWhereHeld?: boolean;
}

const DEFAULT_DENSITY_MASS = 600; // kg per cubic metre, a light wood
/** How far (degrees) a piece may be carried off a seat's turn and still go in, for a seat that names its symmetry. */
const ORIENT_TOLERANCE = 10;
/** How far (degrees) a piece may be carried off looking as it would in a plain seat and still go in. */
const SHAPE_TOLERANCE = 20;

/** The engine's settings for a room that gives none. */
export const DEFAULT_PHYSICS: Readonly<Physics> = { solverIterations: 8, pgsIterations: 1 };

export class Builder {
  readonly bodies: BodyDef[] = [];
  readonly joints: JointDef[] = [];
  readonly couples: CoupleDef[] = [];
  readonly handles: HandleDef[] = [];
  readonly emitters: EmitterDef[] = [];
  readonly receivers: ReceiverDef[] = [];
  readonly outlines: OutlineDef[] = [];
  readonly zones: ZoneDef[] = [];
  readonly indicators: IndicatorDef[] = [];
  readonly cables: CableDef[] = [];
  readonly seats: SeatDef[] = [];
  readonly belts: BeltDef[] = [];
  readonly hydraulics = noHydraulics();
  readonly checks: Check[] = [];
  /** Each zone the goal wants a body in, and the body (see goalZones in types.ts). */
  readonly goalZones: { zone: string; body: string }[] = [];
  readonly pins: PinDef[] = [];
  readonly cardans: CardanDef[] = [];
  readonly wires: WireDef[] = [];
  readonly devices: DeviceDef[] = [];
  readonly tanks: TankDef[] = [];
  readonly pipes: PipeDef[] = [];
  readonly lamps: LampDef[] = [];
  readonly screens: ScreenDef[] = [];
  readonly sheets: SheetDef[] = [];
  readonly fuses: FuseDef[] = [];
  private counter = 0;
  /** The room's size, if the builder was told it (describe tells it): an interior wall stands to the ceiling unless told. */
  private readonly size?: Vec3;

  constructor({ size }: { size?: Vec3 } = {}) {
    this.size = size;
  }

  /** The room itself, as a joint parent. */
  readonly room = null;

  private nextId(prefix: string, name?: string): string {
    const id = name ?? `${prefix}${++this.counter}`;
    if ([...this.bodies, ...this.joints, ...this.handles, ...this.outlines, ...this.zones, ...this.indicators, ...this.cables, ...this.seats, ...this.pins, ...this.lamps, ...this.screens, ...this.sheets, ...this.fuses].some((x) => x.id === id)) {
      throw new Error(`duplicate name ${id}`);
    }
    return id;
  }

  body(o: BodyOpts & { parts: PartDef[] }): BodyRef {
    const fixed = o.fixed ?? false;
    const id = this.nextId('body', o.name);
    const parts = o.parts.map((p) => ({
      ...p, color: p.color ?? o.color, mirror: p.mirror ?? o.mirror, metal: p.flint ? undefined : p.metal ?? metalOf(o.metal), reflect: p.reflect ?? o.reflect,
      ...((p.burns ?? o.burns) ? { burns: p.burns ?? burnDef(o.burns) } : {}),
    }));
    // A tool is a piece the player carries.
    const tool = o.tool ? { ...TOOL, ...(o.tool === true ? {} : o.tool) } : undefined;
    const carry = o.carry ?? !!tool;
    this.bodies.push({
      id, at: o.at, rot: o.rot ?? [0, 0, 0], parts, fixed,
      role: o.role ?? (fixed ? 'fixed' : carry ? 'loose' : 'cargo'),
      mass: o.mass, friction: o.friction ?? 0.6, restitution: o.restitution ?? 0.05,
      carry, seatsOnly: o.seatsOnly ?? false, ccd: o.ccd ?? false,
      linearDamping: o.linearDamping ?? 0.05, angularDamping: o.angularDamping ?? 0.1,
      brittle: o.brittle, astray: o.astray,
      ...(o.standsAsCarried ? { standsAsCarried: true } : {}),
      ...(o.turnsOnly ? { turnsOnly: { about: o.turnsOnly.about, step: o.turnsOnly.step, from: o.turnsOnly.from ?? o.rot ?? [0, 0, 0] } } : {}),
      ...(o.tips !== undefined ? { tips: o.tips } : {}),
      ...(tool ? { tool } : {}),
    });
    return { id };
  }

  box(o: BodyOpts & { size: Vec3 }): BodyRef {
    return this.body({ ...o, parts: [part.box(o.size)] });
  }

  ball(o: BodyOpts & { radius: number }): BodyRef {
    return this.body({ ccd: true, friction: 0.5, angularDamping: 0.02, ...o, parts: [part.ball(o.radius)] });
  }

  cylinder(o: BodyOpts & { radius: number; height: number }): BodyRef {
    return this.body({ ...o, parts: [part.cylinder(o.radius, o.height)] });
  }

  wedge(o: BodyOpts & { size: Vec3 }): BodyRef {
    return this.body({ ...o, parts: [part.wedge(o.size)] });
  }

  /**
   * A coil spring the player carries and seats: an upright cylinder `length` tall and `radius` round, drawn as a
   * coil, with its origin at its foot, so `at` is where it stands. Loose, it is a solid piece like any other (set its
   * `mass`). Put in a spring seat (see `seat`) it is no longer a solid but a spring of free length `length` and
   * `stiffness` (N/m) between the seat's body and the body above it, drawn squeezed into the gap. `damping`
   * (N·s/m) is a twentieth of the stiffness unless given, as a spring's is.
   */
  coil(o: BodyOpts & { radius: number; length: number; stiffness: number; damping?: number }): BodyRef {
    const b = this.body({ carry: true, ...o, parts: [part.cylinder(o.radius, o.length, { at: [0, o.length / 2, 0] })] });
    this.find(b).spring = { length: o.length, stiffness: o.stiffness, damping: o.damping ?? o.stiffness * 0.05 };
    return b;
  }

  /**
   * An interior wall, for a building of rooms: straight along the floor from `from` to `to` (x, z), `height` high (by
   * default to the ceiling) and `thickness` thick (12 cm), centred on that line, with a doorway cut through it for each
   * of `doorways`: its middle `at` metres along the wall from `from`, `width` across (90 cm) and `height` high (2.1 m,
   * or the wall's height if that is lower), and a lintel over it from its head to the wall's top unless `lintel` is
   * false, when it is open to the top. It is a fixed body of boxes (see walls.ts), named `name`: the stretches between
   * the doorways and the lintels. It is drawn as the room's own walls are, with their skirting, wainscot and rail on
   * both faces, and seen from above the ceiling (the solution's view) it is drawn cut off a metre up, as a plan. Run a
   * wall that meets another to the other's middle line or its face; one that meets the room's own wall, to that wall.
   */
  wall(o: {
    name?: string; from: [number, number]; to: [number, number]; height?: number; thickness?: number;
    doorways?: { at: number; width?: number; height?: number; lintel?: boolean }[];
  }): BodyRef {
    const name = o.name ?? `wall${this.bodies.filter((b) => b.wall).length + 1}`;
    const [dx, dz] = [o.to[0] - o.from[0], o.to[1] - o.from[1]];
    const height = o.height ?? this.size?.[1];
    if (height === undefined) throw new Error(`${name}: give the wall a height (the builder was not told the room's)`);
    const wall: WallDef = {
      length: trig.hypot(dx, dz), height, thickness: o.thickness ?? WALL_THICKNESS,
      doorways: (o.doorways ?? []).map((d) => ({ at: d.at, width: d.width ?? DOORWAY.width, height: d.height ?? Math.min(DOORWAY.height, height), lintel: d.lintel ?? true })),
    };
    const parts = wallBoxes({ wall, name }).map((box) => part.box(box.size, { at: box.at }));
    const yaw = (trig.atan2(-dz, dx) * 180) / Math.PI;
    const b = this.body({ name, at: [(o.from[0] + o.to[0]) / 2, 0, (o.from[1] + o.to[1]) / 2], rot: [0, yaw, 0], fixed: true, role: 'fixed', parts });
    this.find(b).wall = wall;
    return b;
  }

  private joint(kind: 'hinge' | 'slide', a: BodyRef | null, b: BodyRef, o: JointOpts): JointRef {
    const id = this.nextId(kind, o.name);
    const clicked = o.clicked ?? o.stops !== undefined;
    const stops = o.stops;
    if (stops && Math.abs(stops[o.start ?? 0]) > 1e-9) {
      throw new Error(`${id}: stops are offsets from where the part is built, so the start stop must be 0 (got ${stops[o.start ?? 0]})`);
    }
    if (o.wrap) {
      if (kind !== 'hinge' || !clicked || !stops) throw new Error(`${id}: only a clicked hinge, with stops, wraps round`);
      if (stops.some((v, i) => i > 0 && !(v > stops[i - 1])) || stops[stops.length - 1] - stops[0] >= 2 * Math.PI - 1e-9) {
        throw new Error(`${id}: the stops of a hinge that wraps round rise, and lie within one turn`);
      }
      if (o.limits) throw new Error(`${id}: a hinge that wraps round has no limits`);
      if (o.with) throw new Error(`${id}: a hinge that wraps round does not step with another joint`);
    }
    const def: JointDef = {
      id, kind, a: a?.id ?? null, b: b.id, at: o.at, axis: o.axis, stops, start: o.start ?? 0, clicked,
      ...(o.wrap ? { wrap: true } : {}),
      limits: o.limits ?? (stops && !o.wrap ? [Math.min(...stops), Math.max(...stops)] : undefined),
      stiffness: o.stiffness ?? (kind === 'hinge' ? 300 : 2500),
      damping: o.damping ?? (kind === 'hinge' ? 80 : 700),
      maxForce: o.maxForce ?? (kind === 'hinge' ? 200 : 400),
      friction: o.friction ?? (clicked ? 0 : 0.2),
      ratchet: o.ratchet ? { dir: o.ratchet.dir, pawl: o.ratchet.pawl?.id, engaged: o.ratchet.engaged ?? 0 } : undefined,
      breaks: o.breaks,
      notches: o.notches ? { at: [...o.notches.at], hold: o.notches.hold } : undefined,
      ...(o.toggle ? { toggle: true } : {}),
      ...(o.holdsWhereHeld ? { holdsWhereHeld: true } : {}),
    };
    if (def.ratchet && clicked) throw new Error(`${id}: a ratchet goes on a passive joint, not a clicked one`);
    if (o.toggle && (!clicked || stops?.length !== 2 || o.wrap || o.with)) throw new Error(`${id}: a toggle is a clicked joint with two stops that steps with no other and does not wrap`);
    if (o.holdsWhereHeld && (!clicked || o.wrap || o.toggle)) throw new Error(`${id}: only a clicked joint that neither wraps nor toggles holds where it is held`);
    if (def.notches) {
      const { at, hold } = def.notches, [lo, hi] = def.limits ?? [-Infinity, Infinity];
      if (clicked) throw new Error(`${id}: notches go on a passive joint, not a clicked one`);
      // Both hold the joint with its one motor.
      if (def.ratchet) throw new Error(`${id}: a joint takes notches or a ratchet, not both`);
      if (!at.length || !(hold > 0)) throw new Error(`${id}: notches need at least one position and a hold above 0`);
      const out = at.find((x) => !(x >= lo && x <= hi));
      if (out !== undefined) throw new Error(`${id}: notch ${out} is outside its limits [${lo}, ${hi}]`);
    }
    if (o.with) {
      const lead = this.joints.find((j) => j.id === o.with!.id);
      if (!clicked || !lead?.clicked) throw new Error(`${id}: \`with\` joins a clicked joint to another clicked joint`);
      if (lead.wrap) throw new Error(`${id}: no joint steps with ${lead.id}, which wraps round`);
      if (lead.stops!.length !== stops!.length || lead.start !== def.start) throw new Error(`${id}: to step with ${lead.id} it needs as many stops and the same start`);
      if (Boolean(lead.holdsWhereHeld) !== Boolean(def.holdsWhereHeld)) throw new Error(`${id}: to step with ${lead.id} it holds where it is held as that one does`);
      def.with = lead.with ?? lead.id;
    }
    this.joints.push(def);
    if (clicked && o.handle !== false && (!o.with || o.handle)) {
      const vertical = Math.abs(o.axis[1]) > 0.9;
      const h = o.handle ?? {};
      this.handles.push({
        id: this.nextId('handle', h.name ? `${h.name}:handle` : undefined),
        name: h.name ?? this.bodyName(b),
        joint: id, sign: h.sign ?? 1, body: b.id,
        at: h.at ?? this.topOf(b), normal: h.normal ?? [0, 1, 0], along: h.along,
        look: h.look ?? (kind === 'hinge' ? 'crank' : vertical ? 'lift' : 'slide'), button: h.button,
      });
    }
    return { id, body: b.id };
  }

  /** A pivot about `axis` through `at`. With stops, the player clicks it round; without, it swings freely. */
  hinge(a: BodyRef | null, b: BodyRef, o: JointOpts): JointRef {
    return this.joint('hinge', a, b, o);
  }

  /** A straight guide along `axis`. With stops, the player clicks it along; without, it slides freely. */
  slide(a: BodyRef | null, b: BodyRef, o: JointOpts): JointRef {
    return this.joint('slide', a, b, o);
  }

  /**
   * Join two bodies rigidly. With `breaks`, the weld comes apart when the force it carries (newtons, at `b`'s origin,
   * not the twist) passes that and pulls it a centimetre apart for a few steps.
   */
  weld(a: BodyRef | null, b: BodyRef, o: { name?: string; breaks?: number } = {}): JointRef {
    const def: JointDef = { ...this.passive('weld', a, b, o.name), at: this.find(b).at, breaks: o.breaks };
    this.joints.push(def);
    return { id: def.id, body: b.id };
  }

  /** A coil spring between two anchor points (world coordinates at build time). */
  spring(a: BodyRef | null, b: BodyRef, o: { anchorA: Vec3; anchorB: Vec3; rest?: number; stiffness: number; damping?: number; contacts?: boolean }): void {
    this.joints.push({
      ...this.passive('spring', a, b), anchorA: o.anchorA, anchorB: o.anchorB,
      rest: o.rest ?? length(sub(o.anchorA, o.anchorB)), stiffness: o.stiffness, damping: o.damping ?? o.stiffness * 0.05,
      contacts: o.contacts,
    });
  }

  /**
   * A rope: holds two points no further apart than its length, and goes slack when they come closer. With `breaks`,
   * it snaps when its tension (newtons) stays past that for a few steps, or at a jerk worth as much; with `burns`, it
   * burns through and snaps a moment after a flame reaches it (see fire.ts). Such a rope is a cable between its two
   * ends.
   */
  rope(a: BodyRef | null, b: BodyRef, o: { name?: string; anchorA: Vec3; anchorB: Vec3; length?: number; breaks?: number; burns?: boolean }): CableRef {
    const span = o.length ?? length(sub(o.anchorA, o.anchorB));
    if (o.breaks !== undefined || o.burns) {
      const id = this.nextId('rope', o.name);
      this.cables.push({
        id, points: [{ body: a?.id ?? null, at: o.anchorA }, { body: b.id, at: o.anchorB }], length: span, drums: [],
        ...(o.breaks !== undefined ? { breaks: o.breaks } : {}), ...(o.burns ? { burns: true } : {}),
      });
      return { id };
    }
    const def: JointDef = { ...this.passive('rope', a, b, o.name), anchorA: o.anchorA, anchorB: o.anchorB, length: span };
    this.joints.push(def);
    return { id: def.id };
  }

  private passive(kind: 'weld' | 'spring' | 'rope', a: BodyRef | null, b: BodyRef, name?: string): JointDef {
    return {
      id: this.nextId(kind, name), kind, a: a?.id ?? null, b: b.id, at: [0, 0, 0], axis: [0, 1, 0], start: 0,
      clicked: false, stiffness: 0, damping: 0, maxForce: 0, friction: 0,
    };
  }

  /**
   * Drive `follower` to `ratio` times `driver`'s position: meshed gears, a pinion on a rack, a screw (a hinge
   * driving a slide at pitch / 2π metres per radian), hydraulic pistons (one slide driving another). With
   * `clutch`, the coupling holds only while that clicked joint stands at stop `engaged`; disengaged, the
   * follower runs free, and on re-engaging it picks up from wherever it then is.
   */
  couple(driver: JointRef, follower: JointRef, ratio: number, offset = 0, o: { clutch?: { joint: JointRef; engaged: number } } = {}): void {
    this.couples.push({
      driver: driver.id, follower: follower.id, ratio, offset,
      clutch: o.clutch ? { joint: o.clutch.joint.id, engaged: o.clutch.engaged } : undefined,
    });
  }

  /**
   * A shift gate between two clicked joints, a gimbal's two axes: the part tips one way at a time, and only from
   * level (both joints' starts). A click that would take one off its start while the other stands off its own sends
   * the other home first, and steps once it is back, within 1% of its stops' spacing, and nearly still there, moving
   * under a tenth of that spacing a second (give the gate's slot that much play at least). And a left click on a
   * handle of a joint that stands off its start the other way goes on through the start, to one stop (five with Shift)
   * beyond it, not one back. So a left click on a tilt table's grip always tips the table toward that edge, from level
   * or by way of it, as one action.
   */
  shiftGate(a: JointRef, b: JointRef): void {
    const [ja, jb] = [a, b].map((r) => this.joints.find((j) => j.id === r.id)!);
    if (ja === jb) throw new Error(`${ja.id}: a shift gate is between two joints`);
    for (const j of [ja, jb]) {
      if (!j.clicked || j.wrap) throw new Error(`${j.id}: a shift gate is between clicked joints that do not wrap round`);
      if (j.with || this.joints.some((m) => m.with === j.id)) throw new Error(`${j.id}: a joint behind a shift gate steps with no other`);
      if (j.gate) throw new Error(`${j.id}: already behind a shift gate with ${j.gate}`);
      if (j.toggle) throw new Error(`${j.id}: a toggle goes behind no shift gate`);
    }
    ja.gate = jb.id;
    jb.gate = ja.id;
  }

  /** Drive `follower` to the sum of several drivers' positions, each times its ratio: a differential, an adding lever. */
  mix(follower: JointRef, drivers: [JointRef, number][], offset = 0): void {
    const [[first, ratio], ...rest] = drivers;
    this.couples.push({ driver: first.id, follower: follower.id, ratio, offset, more: rest.map(([j, k]) => ({ driver: j.id, ratio: k })) });
  }

  /**
   * Make a slide a hydraulic cylinder: its parent (or the room) carries the barrel and its child the piston, and
   * fluid fills the bore, `radius` round, from the barrel's closed end `foot` to the piston's face (`face`; by
   * default where the piston's origin stands on the bore's axis), both in world coordinates. Join cylinders with
   * `r.line`. The fluid does not compress, so a piston moves only as the fluid lets it, and every cylinder in one
   * chamber pushes with the same pressure times its area, on its piston and back on its barrel: a small piston
   * pushed in 10 cm drives one of ten times its area out 1 cm, ten times as hard, and a load on the big one pushes
   * the small one back. The fluid is drawn in its bore; make the barrel glass (`clear: true`) to show it. Work a pump's
   * plunger by its own clicked slide; a lever that works it follows it by `r.couple`, not by a link.
   */
  piston(slide: JointRef, o: { radius: number; foot: Vec3; face?: Vec3 }): PortRef {
    const j = this.joints.find((x) => x.id === slide.id)!;
    if (j.kind !== 'slide') throw new Error(`${slide.id}: a piston rides a slide`);
    if (this.hydraulics.pistons.some((p) => p.joint === j.id)) throw new Error(`${j.id} is already a piston`);
    if (!(o.radius > 0)) throw new Error(`${j.id}: a piston's radius must be positive`);
    const axis = normalize(j.axis);
    const face = o.face ?? add(o.foot, scale(axis, dot(sub(this.find({ id: j.b }).at, o.foot), axis)));
    this.hydraulics.pistons.push({ id: j.id, joint: j.id, radius: o.radius, foot: o.foot, face });
    return { id: j.id, port: 'piston' };
  }

  /**
   * A glass vessel of fluid at no pressure, with fluid to spare: `at` is the middle of its floor (its foot is 3 cm
   * lower), `radius` and `height` its inside, and it starts `level` full (default 0.6). Its level shows the fluid
   * drawn from it and sent back. Join it to cylinders with `r.line`; it is a fixed body, named `name`.
   */
  reservoir(o: { name?: string; at: Vec3; radius: number; height: number; level?: number }): PortRef & BodyRef {
    const { radius: r, height: h } = o;
    const b = this.body({
      name: o.name, at: o.at, fixed: true, role: 'fixed',
      parts: [
        part.cylinder(r + 0.03, 0.03, { at: [0, -0.015, 0] }),
        part.cylinder(r + 0.01, h, { at: [0, h / 2, 0], clear: true }),
        part.cylinder(r + 0.03, 0.03, { at: [0, h + 0.015, 0] }),
      ],
    });
    this.hydraulics.reservoirs.push({ id: b.id, body: b.id, at: o.at, radius: r, height: h, level: o.level ?? 0.6 });
    return { id: b.id, port: 'reservoir' };
  }

  /**
   * A line of fluid between two ports, drawn as a pipe from `from`'s foot (or a reservoir's floor) through `path`
   * (points in the room) to `to`'s. Plain, it joins them into one chamber. With `check`, a check valve: fluid passes
   * only from `from` to `to`, when the pressure there is higher, so it holds whatever pushes back. With `valve`, a tap,
   * as on a water pipe: shut while that hinge or slide stands at `shut`, open at `open` (radians or metres from where
   * it is built), and between them passing the square root of the way. A line can be both. `resistance` slows the flow
   * through it, open: the pressure, in kPa, it takes to drive a litre a second through (a 45 kg load on a ram of 6 cm
   * radius sinks 17 mm a second through 200, 12 mm with the tap half open). A valve is drawn at `at`, by default
   * halfway along the pipe: a glass check valve with a ball that lifts off its seat while fluid passes.
   */
  line(from: PortRef, to: PortRef, o: { name?: string; path?: Vec3[]; check?: boolean; valve?: { joint: JointRef; shut: number; open: number }; resistance?: number; at?: Vec3 } = {}): void {
    const id = this.nextId('line', o.name);
    if (this.hydraulics.lines.some((l) => l.id === id)) throw new Error(`duplicate name ${id}`);
    const end = (p: PortRef): Vec3 => {
      const r = this.hydraulics.reservoirs.find((x) => x.id === p.id);
      return r ? add(r.at, [0, 0.03, 0]) : this.hydraulics.pistons.find((x) => x.id === p.id)!.foot;
    };
    const path = o.path ?? [];
    const pts = [end(from), ...path, end(to)];
    const spans = pts.slice(1).map((p, i) => length(sub(p, pts[i])));
    let half = spans.reduce((a, b) => a + b, 0) / 2, at = pts[0];
    for (let i = 0; i < spans.length; i++) {
      if (half <= spans[i]) { at = add(pts[i], scale(sub(pts[i + 1], pts[i]), spans[i] > 0 ? half / spans[i] : 0)); break; }
      half -= spans[i];
    }
    this.hydraulics.lines.push({
      id, from: from.id, to: to.id, path, check: o.check ?? false,
      valve: o.valve ? { joint: o.valve.joint.id, shut: o.valve.shut, open: o.valve.open } : undefined,
      resistance: (o.resistance ?? 0) * 1e6, at: o.at ?? at,
    });
  }

  /**
   * A cable through `points` in order: tied to the first and last, passing over the points between, which can be
   * on fixed pulleys or on moving blocks. It keeps its length (the path's length where the room builds it,
   * unless `length` is given) and only pulls. A drum winds it in: `drum.joint` is a hinge, and each radian it
   * turns takes in `radius` metres (a negative radius pays out). Put the cable's first point where it leaves
   * the drum, on the drum's frame, not on the turning drum. A chain hoist is one drum of radius R - r.
   * Mechanical advantage comes out of the geometry: a block hung in a loop of cable gets twice the pull. A slack
   * cable is drawn sagging; `straight` draws it straight even when slack, for a cable that is only drawn. With
   * `breaks`, it snaps when its tension (newtons) stays past that for a few steps, or at a jerk worth as much, and
   * hangs in two loose ends; it is drawn thinner the weaker it is.
   *
   * A piece the player carries can be on the cable (a pulley block, a hook). While it is carried the cable is held
   * where it was taken from, as if threaded through the hand: a hanging weight goes on pulling its load toward
   * that point until the load meets something; it cannot be set down where the cable would not reach. A
   * weight hanging free on an end of the cable, straight below a pulley on the room or a fixed body, joined to
   * nothing and on no other cable, gives it reach: set down farther along the cable, the weight rises by as much
   * as it takes up, as far as it can before it meets its pulley or anything else; set down nearer, the weight goes
   * down by as much as it pays out, until it meets something. The cable is left as taut as it was, and the weight
   * then pulls as it hangs. So a block the player carries from peg to peg, with the cable from a load on the floor
   * over it, up over a fixed pulley and down to a weight, has the weight drag the load toward whichever peg the
   * block stands on.
   *
   * A point given `{ over: true }` is an edge the cable rides over only where it would otherwise run beneath it, as a
   * rope hauled up a ramp rides over the ramp's head while its load is low and leaves it as the load climbs: a level
   * edge across the cable on the room or a fixed body, between two ordinary points. Where the cable's straight run
   * between its neighbours passes under the point's height, the cable bends over it there, at that height; elsewhere
   * the cable runs straight, and the point does nothing.
   *
   * With `breaks` it snaps when its tension passes that many newtons (see breaking.ts); with `burns`, a moment after a
   * flame reaches it, burnt through (see fire.ts).
   */
  cable(o: { name?: string; points: CablePointOpt[]; length?: number; drum?: { joint: JointRef; radius: number }; drums?: { joint: JointRef; radius: number }[]; straight?: boolean; breaks?: number; burns?: boolean }): CableRef {
    const points = o.points.map(([b, at, opt]) => ({ body: b?.id ?? null, at, ...(opt?.over ? { over: true } : {}) }));
    points.forEach((p, i) => {
      if (p.over && (i === 0 || i === points.length - 1)) throw new Error('a cable is tied at its ends: its first and last points cannot be passed over');
      if (p.over && (points[i - 1].over || points[i + 1].over)) throw new Error('a cable passes over one edge at a time: no two `over` points next to each other');
    });
    let path = 0;
    const route = overEdges(points.map((p) => p.at), points.map((p) => p.over ?? false));
    for (let i = 0; i + 1 < route.length; i++) path += length(sub(route[i + 1], route[i]));
    const drums = [...(o.drum ? [o.drum] : []), ...(o.drums ?? [])].map((d) => ({ joint: d.joint.id, radius: d.radius }));
    const id = this.nextId('cable', o.name);
    this.cables.push({ id, points, length: o.length ?? path, drums, straight: o.straight, breaks: o.breaks, ...(o.burns ? { burns: true } : {}) });
    return { id };
  }

  /**
   * A shear pin through a passive hinge's or slide's two parts at `at`, running along `axis` (a hinge's axis by
   * default, upright through a level slide), holding the joint where the room builds it. It shears when the load
   * about a hinge's axis (N·m) or along a slide (N) passes `breaks` and slips the joint 2° (or 1 cm) for a few steps:
   * it drops out, and the joint is free.
   */
  pin(joint: JointRef, o: { name?: string; at: Vec3; axis?: Vec3; length?: number; radius?: number; breaks: number }): PinRef {
    const id = this.nextId('pin', o.name);
    const j = this.joints.find((x) => x.id === joint.id)!;
    const axis = o.axis ?? (j.kind === 'hinge' ? j.axis : perpendicular(j.axis));
    this.pins.push({ id, joint: joint.id, at: o.at, axis: normalize(axis), length: o.length ?? 0.12, radius: o.radius ?? 0.012, breaks: o.breaks });
    return { id };
  }

  /**
   * A place a carried piece snaps into when it is set down within `radius` of it: a peg, a socket, an axle, a slot.
   * The piece's origin goes to `at` with rotation `rot`. `attach`: 'rest' just sets it there; 'weld' fixes it to
   * the seat's body; 'hinge' lets it turn freely about `axis` (a wheel or gear on an axle). Gears seated so
   * their pitch circles touch mesh by themselves, and a driven gear turns its neighbours. `holding` is a piece in
   * the seat when the room is built, as if the player had put it there: build the piece where the seat puts it.
   * A piece with a cable over it that pulls it out of place belongs in a 'weld' or 'hinge' seat.
   *
   * A seat takes a piece only the way round it would fit: carried within 20 degrees of looking as it would at `rot`,
   * its solid looking the same turned any way its shape allows (a box's half turns, a square bar's quarter turns about
   * its length, a peg or wheel any angle about its axis, a ball any way at all; an L block or a hook only one way), and
   * a 'hinge' seat letting it turn freely about its axle. It sets it at `rot`. So a gear lying on a bench must be stood
   * up to go on an axle, and a plank turned to span its trestles. Aimed the wrong way round, the piece goes down where
   * aimed, as if the seat were not there. Only the solid counts, so a piece whose ends differ only in their marks or
   * teeth goes in either way. `orient` changes this. `{ tolerance, spin }`: another tolerance, or any turn about `spin`
   * (world coordinates where the room builds the seat) allowed too, for a round hole a peg goes in any way round or a
   * hook a ring hangs on. `{ tolerance, symmetry }`: it takes the piece only when it is carried within `tolerance`
   * degrees (default 10) of `rot`, or of `rot` turned by any of the `symmetry` turns and their combinations (degrees,
   * in the piece's own frame, each bringing the piece onto itself: `[[0, 90, 0]]` for a square peg, none for a key),
   * and sets it at the nearest of them. `'keep'`: it takes the piece in whatever turn it was carried, if it fits there,
   * so its shape decides. `'any'`: any way round, set at `rot`, for a seat where how it is turned is not to be seen
   * (a bag on a hook).
   *
   * 'spring' takes only a coil (see `coil`), standing up the seat's local Y from `at`, and makes it a spring between
   * the seat's body and `under`, the body it holds up: from `at` to the first of `under` straight above it where the
   * room builds it. Neither body may be one the player carries. A coil only pushes: under a body further up than it
   * is long, it stands free. Coils side by side under one body share its load (their stiffnesses add); a coil under a
   * deck that itself carries coils (a seat on the deck) stacks with them, each carrying the whole load above it (the
   * stack is softer, and a storey taller). Guide `under` on a passive slide, and give it stops to rest on when nothing
   * holds it up: parts on the body below, so an upper storey rests on the deck. Taking a coil out takes its spring away.
   * A coil the seat is `holding` is built with its foot at `at`.
   *
   * A seat on a tool (a ferrule on a pole's end) makes a tool of pieces: what is set into it is welded on (its
   * `attach` is 'weld', and must be) and is part of the tool, carried and thrust with it, the tool's tip the furthest
   * of its parts and of theirs (see Sim.joinedTo). Taken up, the tool brings what is seated on it; set down, it leaves
   * it seated; a seated piece comes off only while the tool lies set down, taken as any seated piece is.
   */
  seat(o: {
    name?: string; body?: BodyRef | null; at: Vec3; rot?: Vec3; radius?: number; accepts?: BodyRef[]; attach?: SeatDef['attach']; axis?: Vec3;
    orient?: { tolerance?: number; spin?: Vec3 } | { tolerance?: number; symmetry: Vec3[] } | 'keep' | 'any'; under?: BodyRef; holding?: BodyRef;
    square?: { body: BodyRef; within: number };
  }): SeatRef {
    const id = this.nextId('seat', o.name);
    if (o.holding && length(sub(this.find(o.holding).at, o.at)) > 1e-3) throw new Error(`${id}: build ${o.holding.id} where the seat puts it, at ${o.at.join(', ')}`);
    const attach = o.attach ?? (o.body && this.bodies.find((b) => b.id === o.body!.id)?.tool ? 'weld' : 'rest');
    if ((attach === 'spring') !== (o.under !== undefined)) throw new Error(`${id}: a spring seat, and only a spring seat, names the body it holds up (under)`);
    if (attach === 'spring' && [o.body, o.under].some((b) => b && this.find(b).carry)) throw new Error(`${id}: a spring seat goes between bodies the player cannot carry`);
    if (attach === 'spring' && o.holding && !this.find(o.holding).spring) throw new Error(`${id}: a spring seat holds a coil, not ${o.holding.id}`);
    const axis = o.axis ?? [0, 1, 0];
    const orient: SeatOrient = o.orient === 'keep' || o.orient === 'any' ? o.orient
      : o.orient && 'symmetry' in o.orient ? { tolerance: o.orient.tolerance ?? ORIENT_TOLERANCE, symmetry: o.orient.symmetry }
      : { tolerance: o.orient?.tolerance ?? SHAPE_TOLERANCE, shape: true, ...(o.orient?.spin ? { spin: o.orient.spin } : attach === 'hinge' && { spin: axis }) };
    this.seats.push({
      id, name: o.name ?? id, body: o.body?.id ?? null, at: o.at, rot: o.rot ?? [0, 0, 0], radius: o.radius ?? 0.12,
      accepts: o.accepts?.map((b) => b.id), attach, axis, under: o.under?.id, holding: o.holding?.id, orient,
      ...(o.square && { square: { body: o.square.body.id, within: o.square.within } }),
    });
    return { id, holds: (body) => (s) => (body ? s.seated(id) === body.id : s.seated(id) !== null) };
  }

  /**
   * A seat for each piece at each square turn, so that the pale copy does not tell which turn fits (as in Gauge
   * plate). Over a seat that refuses every turn but the one that fits, the copy of a carried piece is red at every
   * other turn, and turning a carried piece is free, so a player finds the fit by turning it and watching. Here every
   * turn goes in alike: for each of `pieces` and each of `turns` (the 24 square turns unless given), a plain seat that
   * takes only that piece, within `tolerance` degrees of the turn (default 20), and sets it at `at` turned so: where the
   * room sets the piece's origin at that turn, centred over a mouth with its lowest face just above it, say. Turned
   * so as a body's rot, or, given `frame` (a body's rot: a mould's stance), turned so square to the frame. A turn
   * `fits` says goes in is let go there ('rest'), and drops in; every other is held where it was set ('weld', the
   * default `attach`: a casting left to rest across an opening tips into it and wedges), or let go as well with
   * `attach: 'rest'`, where what is under the seat decides. So only a put shows whether a turn goes in, and each wrong
   * try costs a put and a take. With `letGo`, a fitting turn keeps its holding seat, and a seat of its own made just
   * before it lets the piece go only within `letGo.tolerance` degrees: a put takes the first made of seats that set the
   * piece alike, so square at the fit it drops in, and carried off it it is held (for a cavity tighter than 20 degrees).
   * `places` offers the same turns at several places, the seats made piece by piece, turn by turn, place by place;
   * `holding` says which seat a piece is in when the room is built. A turn the piece's solid looks the same in as an
   * earlier one is skipped, unless `distinct` is false. Choosing each seat's piece with `accepts` is no hidden logic,
   * since each seat models that piece's own fit. Returns the seats, and the turns that fit, for the room to check.
   */
  turnSeats<Place = null>(o: {
    pieces: BodyRef[]; name: (way: PieceTurn<Place>) => string; at: (way: PieceTurn<Place>) => Vec3; places?: Place[];
    body?: BodyRef | null; frame?: Vec3; turns?: readonly Vec3[]; fits?: (way: PieceTurn<Place>) => boolean;
    attach?: 'weld' | 'rest'; letGo?: { name: (way: PieceTurn<Place>) => string; tolerance: number };
    tolerance?: number; radius?: number; holding?: (way: PieceTurn<Place>) => boolean; distinct?: boolean;
  }): { seats: SeatRef[]; fitting: PieceTurn<Place>[] } {
    if (o.letGo && !o.fits) throw new Error('turnSeats: a let-go seat is for the turns that fit: give fits');
    const seats: SeatRef[] = [], fitting: PieceTurn<Place>[] = [];
    const places: Place[] = o.places ?? [null as Place];
    const frame = o.frame && quatFromEuler(o.frame);
    for (const piece of o.pieces) {
      const symmetry = shapeSymmetry(this.find(piece));
      const offered: Quat[] = [];
      for (const [index, turn] of (o.turns ?? SQUARE_TURNS).entries()) {
        const quat = quatFromEuler(turn);
        if ((o.distinct ?? true) && offered.some((other) => turnedOff(quat, other, symmetry) < 1e-6)) continue;
        offered.push(quat);
        // Without a frame the seat is turned exactly as the turn reads, so its rot is the room's own.
        const rot: Vec3 = frame ? eulerOf({ turn: quatMul(frame, quat) }) : [...turn];
        for (const place of places) {
          const way: PieceTurn<Place> = { piece, turn, quat, index, place };
          const fits = o.fits?.(way) ?? false;
          const alike = { body: o.body, at: o.at(way), rot, accepts: [piece], radius: o.radius };
          if (fits) fitting.push(way);
          if (fits && o.letGo) seats.push(this.seat({ ...alike, name: o.letGo.name(way), attach: 'rest', orient: { tolerance: o.letGo.tolerance } }));
          seats.push(this.seat({
            ...alike, name: o.name(way), attach: fits && !o.letGo ? 'rest' : o.attach ?? 'weld',
            orient: o.tolerance === undefined ? undefined : { tolerance: o.tolerance }, holding: o.holding?.(way) ? piece : undefined,
          }));
        }
      }
    }
    return { seats, fitting };
  }

  /**
   * A belt (or `kind: 'chain'`) round two or more pulleys in one plane, each the turning part of a hinge: `joint`, the
   * pulley's `radius` (where the belt lies on it) and `at`, a point on the hinge's axis where the belt runs (the
   * hinge's anchor, unless given). It runs round them in the order given and back to the first. A pulley sits inside
   * the loop (`wrap: 1`, the default), the belt round its rim, or outside it (`wrap: -1`), the belt's back running on
   * it: a jockey, or the back side of a serpentine belt. Taut, it turns every pulley it lies on at one surface speed,
   * each at a rate inverse to its radius: an open belt turns two pulleys the same way, a crossed one (one `wrap: -1`)
   * opposite ways. Its length is its path round the pulleys as built, plus `slack`, unless `length` is given; while
   * its path is shorter than that it is slack and drives nothing, so a jockey pressed into it engages the drive.
   * Stretched to its length by pulleys on parts that move, it holds them, as a cable does. A belt slips once a pulley
   * it drives needs more than `grip` newtons at its rim (default 100), and the travel slipped is lost; a chain never
   * slips. `width` across the pulleys (default 3 cm for a belt, 2 cm for a chain) and `color` are only drawn.
   * With `fork`, it is on these pulleys only while that clicked joint stands at stop `stop`, and elsewhere is not
   * there at all: give a belt for each stop of a belt fork, and the fork shifts one belt from step to step of a pair
   * of stepped pulleys.
   */
  belt(o: {
    name?: string; kind?: BeltDef['kind']; pulleys: { joint: JointRef; radius: number; wrap?: 1 | -1; at?: Vec3 }[];
    grip?: number; length?: number; slack?: number; width?: number; color?: number | string;
    fork?: { joint: JointRef; stop: number };
  }): BeltRef {
    const kind = o.kind ?? 'belt';
    const id = this.nextId(kind, o.name);
    if (this.belts.some((b) => b.id === id)) throw new Error(`duplicate name ${id}`);
    const pulleys = o.pulleys.map((p): PulleyDef => {
      const hinge = anchorOf(this, p.joint.id);
      if (hinge?.kind !== 'hinge') throw new Error(`${id}: a pulley turns on a hinge, and ${p.joint.id} is not one`);
      const off = p.at ? sub(p.at, hinge.at) : [0, 0, 0] as Vec3;
      const along = dot(off, hinge.axis);
      if (length(sub(off, scale(hinge.axis, along))) > 0.005) throw new Error(`${id}: the at of ${p.joint.id}'s pulley is not on its hinge's axis`);
      return { joint: p.joint.id, radius: p.radius, wrap: p.wrap ?? 1, offset: along };
    });
    const built = pulleys.length >= 2 ? settle(this, kind, pulleys) : { sense: 1 as const, length: 0 };
    this.belts.push({
      id, kind, pulleys, sense: built.sense, length: o.length ?? built.length + (o.slack ?? 0), grip: o.grip ?? GRIP,
      width: o.width ?? (kind === 'belt' ? 0.03 : 0.02), color: o.color,
      ...(o.fork && { fork: { joint: o.fork.joint.id, stop: o.fork.stop } }),
    });
    return { id };
  }

  /**
   * A universal joint (Hooke's joint) joining two hinged shafts whose axes meet at `at`, drawn as a yoke on each
   * shaft's end and a cross between them. Either shaft turns the other, and it spreads drive as meshed gears do, but
   * not evenly: tan of the follower's angle is tan of the driver's over the cosine of the angle between the shafts,
   * counted from the driver's yoke lying in the plane of the two shafts, so the follower runs ahead and falls behind
   * twice a turn, level with the driver at every quarter turn. Left alone, the driver holds the follower. `yoke`
   * points the driver's yoke another way where the room builds it; `size` is the cross's reach (4 cm), and each yoke
   * reaches 2.5 sizes back along its shaft.
   */
  cardan(driver: JointRef, follower: JointRef, o: { name?: string; at: Vec3; yoke?: Vec3; size?: number }): void {
    const axis = (j: JointRef) => this.joints.find((x) => x.id === j.id)!.axis;
    this.cardans.push({
      id: this.nextId('cardan', o.name), driver: driver.id, follower: follower.id, at: o.at,
      yoke: cardanYoke(axis(driver), axis(follower), o.yoke), size: o.size ?? 0.04,
    });
  }

  /**
   * Standing water: the inner space of an open box `size` across, on `body` (or the room), its centre at `at` and turned
   * by `rot` (degrees; by default as the body is) where the room builds it, holding `water` litres. Build the walls round
   * it. The surface stays level however the body tilts, and water above the rim's lowest point runs out over it as a
   * stream, falling into the tank below it or onto the floor, where it is lost. The water weighs a kilogram a litre on
   * the body, at its middle, and holds up what is in it by the weight of the water it displaces. `murky` water is
   * drawn opaque and stops the crosshair at its surface, so what is in it is found only by feeling with a tool.
   */
  tank(o: { name?: string; body?: BodyRef | null; at: Vec3; size: Vec3; rot?: Vec3; water?: number; murky?: boolean }): TankRef {
    // Named apart from bodies, so a tank may share its container's name.
    const id = o.name ?? this.nextId('tank');
    if (this.tanks.some((t) => t.id === id)) throw new Error(`duplicate name ${id}`);
    const body = o.body ? this.find(o.body) : null;
    this.tanks.push({
      id, body: body?.id ?? null, at: o.at, rot: o.rot ?? body?.rot ?? [0, 0, 0], size: o.size, water: o.water ?? 0,
      // Only when asked for, so a clear tank's description is as it was.
      ...(o.murky ? { murky: true as const } : {}),
    });
    return {
      id,
      holds: (litres, within = 0.5) => (s) => Math.abs(s.litres(id) - litres) <= within,
      surface: (min, max = Infinity) => (s) => s.waterLevel(id) >= min && s.waterLevel(id) <= max,
    };
  }

  /**
   * A pipe from a port in one tank (`from`) to a port in another (`to`), or to a spout in the open (`spout`, on a body
   * or the room) that water falls from: points in world coordinates where the room builds them. Water runs from the
   * higher surface to the lower while the port it leaves by is under water, faster through a wider `bore` (inner
   * radius, default 2.5 cm), so tanks joined by a pipe come to one level. With `valve`, it is shut while that hinge or
   * slide stands at `shut` and open at `open` (passing the square root of the way between, so a float shuts it off
   * cleanly): a tap, or a float on a lever. Drawn through the bends in `via`.
   */
  pipe(o: { name?: string; from: [TankRef, Vec3]; to?: [TankRef, Vec3]; spout?: [BodyRef | null, Vec3]; via?: Vec3[]; bore?: number; valve?: { joint: JointRef; shut: number; open: number } }): void {
    const id = o.name ?? this.nextId('pipe');
    if (this.pipes.some((p) => p.id === id)) throw new Error(`duplicate name ${id}`);
    if (!o.to === !o.spout) throw new Error(`${id}: a pipe goes to one tank or one spout`);
    this.pipes.push({
      id, from: { tank: o.from[0].id, at: o.from[1] },
      to: o.to ? { tank: o.to[0].id, at: o.to[1] } : { body: o.spout![0]?.id ?? null, at: o.spout![1] },
      via: o.via ?? [], bore: o.bore ?? 0.025,
      valve: o.valve ? { joint: o.valve.joint.id, shut: o.valve.shut, open: o.valve.open } : undefined,
    });
  }

  /** An extra handle on a body, working `joint`. A tilting table has one at each edge. */
  handle(body: BodyRef, joint: JointRef, o: { name: string; sign: 1 | -1; at: Vec3; normal?: Vec3; along?: Vec3; look?: HandleDef['look'] }): void {
    this.handles.push({
      id: this.nextId('handle', `${o.name}:handle`), name: o.name, joint: joint.id, sign: o.sign, body: body.id,
      at: o.at, normal: o.normal ?? [0, 1, 0], along: o.along, look: o.look ?? 'grip',
    });
  }

  /**
   * A fuse: a cord laid through its points in order (world coordinates where the room builds it, each on a body or the
   * room, which it moves with), drawn as a cord in straight runs between them. It burns along its length at `speed`
   * metres a second (0.6) from wherever a flame reaches it, both ways, and its burning ends light what they reach; each
   * end of it the fire reaches flares a moment, lighting what is there (see fire.ts). A spark does not light it.
   */
  fuse(o: { name?: string; points: [BodyRef | null, Vec3][]; speed?: number; bands?: number }): FuseRef {
    const id = this.nextId('fuse', o.name);
    this.fuses.push({
      id, points: o.points.map(([body, at]) => ({ body: body?.id ?? null, at })), speed: o.speed ?? 0.6, ...(o.bands ? { bands: o.bands } : {}),
    });
    return { id };
  }

  /** A lamp on a stand that shines a beam along `dir`. */
  emitter(o: { name?: string; at: Vec3; dir: Vec3; color?: number | string }): BodyRef {
    const yaw = (trig.atan2(-o.dir[2], o.dir[0]) * 180) / Math.PI;
    const b = this.body({
      name: o.name, at: o.at, rot: [0, yaw, 0], fixed: true, role: 'fixed',
      parts: [part.cylinder(0.09, 0.26, { rot: [0, 0, 90], color: o.color ?? 0 }), part.box([0.06, o.at[1] - 0.05, 0.06], { at: [0, -(o.at[1] - 0.05) / 2 - 0.05, 0] })],
    });
    this.emitters.push({ id: b.id, body: b.id, at: [0.14, 0, 0], dir: [1, 0, 0], color: o.color ?? 0 });
    return b;
  }

  /**
   * A round target that lights when a beam reaches it. Faces along `facing`. `look` is how its disc shows it lit (see
   * ReceiverLook): 'goal' (the default), in the goal's colour, for a target a goal wants lit; 'dark', a warning red, for
   * one a goal wants unlit; 'sensor', a pale light, for one no goal reads.
   */
  receiver(o: { name?: string; at: Vec3; facing: Vec3; radius?: number; look?: ReceiverLook }): ReceiverRef {
    const yaw = (trig.atan2(-o.facing[2], o.facing[0]) * 180) / Math.PI;
    const r = o.radius ?? 0.11;
    const b = this.body({
      name: o.name, at: o.at, rot: [0, yaw, 0], fixed: true, role: 'fixed',
      parts: [part.cylinder(r, 0.05, { rot: [0, 0, 90] }), part.box([0.05, o.at[1] - r, 0.05], { at: [-0.03, -(o.at[1] - r) / 2 - r, 0] })],
    });
    this.receivers.push({ id: b.id, body: b.id, look: o.look ?? 'goal' });
    return { id: b.id, body: b.id, lit: (s) => s.lit(b.id) };
  }

  // --- shadows and sections (see shadows.ts) ---

  /**
   * A lamp that casts shadows: a bare bulb, a point of light at `at`. On the room it is a fixed lamp of its own, its bulb
   * in a socket on a post down to the floor (`stand: false` for none: a lamp the room hangs from a bracket it draws). On
   * `body` only the bulb is drawn, on that body (the room draws what holds it), and moves with it; the body casts no
   * shadow of it.
   */
  lamp(o: { name?: string; at: Vec3; body?: BodyRef; stand?: boolean }): LampRef {
    const bulb = part.ball(0.045, { color: BULB });
    if (o.body) {
      const def = this.find(o.body);
      const id = this.nextId('lamp', o.name);
      const at = this.inFrameOf({ body: def, point: o.at });
      this.lamps.push({ id, body: def.id, at, bulb: def.parts.length });
      def.parts.push({ ...bulb, at, visualOnly: true });
      return { id };
    }
    const post = o.at[1] - 0.085;
    const b = this.body({
      name: o.name, at: o.at, fixed: true, role: 'fixed',
      parts: [
        // Square, not round: a lamp's own parts cast on other lamps' screens, and a box is quicker to cast than a cylinder.
        bulb, part.box([0.05, 0.05, 0.05], { at: [0, -0.06, 0], color: SOCKET }),
        ...(o.stand !== false && post > 0.1 ? [
          part.box([0.035, post, 0.035], { at: [0, -0.085 - post / 2, 0], color: SOCKET }),
          part.box([0.2, 0.025, 0.2], { at: [0, 0.0125 - o.at[1], 0], color: SOCKET }),
        ] : []),
      ],
    });
    this.lamps.push({ id: b.id, body: b.id, at: [0, 0, 0], bulb: 0 });
    return { id: b.id };
  }

  /**
   * A screen: a white board `size` across (width, height) facing `facing`, its face's middle at `at`, `up` its up (by
   * default the vertical, or for a screen facing up or down, -z), on which the shadows `lamp` casts fall: of every solid
   * part between the lamp and it (the robot's body too, in a room with one) but the lamp's body and the screen's. `shape`
   * is painted on it in the goal's colour: convex pieces that do not overlap, each a list of corners [right, up] in metres
   * from the face's middle, as seen facing it. On the room the screen is a fixed board of its own, 12 mm thick behind its
   * face; on `body` a board 4 mm thick is drawn there behind `at` (put `at` that far out from the body's face).
   */
  screen(o: { name?: string; lamp: LampRef; at: Vec3; facing: Vec3; up?: Vec3; size: [number, number]; body?: BodyRef; shape?: Point2[][] }): ScreenRef {
    if (!this.lamps.some((lamp) => lamp.id === o.lamp.id)) throw new Error(`no lamp ${o.lamp.id}`);
    const { body, id, panel } = this.panel({ name: o.name, prefix: 'screen', at: o.at, facing: o.facing, up: o.up, size: o.size, body: o.body });
    const target = counterClockwise({ shape: o.shape ?? [] });
    this.screens.push({ id, lamp: o.lamp.id, ...panel, body, target });
    return {
      id,
      fills: ({ cover = COVER, spill = SPILL } = {}) => {
        if (!target.length) throw new Error(`screen ${id} has no shape for its shadow to fill`);
        return (s) => { const overlap = s.overlap({ id }); return overlap.cover >= cover && overlap.spill <= spill; };
      },
    };
  }

  /**
   * A sheet of light: a lamp at `from` throwing a flat sheet of light across a rectangle `size` across (along its right
   * and its up), its middle at `at`, square to `normal`, `up` its up (by default -z for a level sheet, else the vertical).
   * Where it meets a solid part (but its own lamp's body) it cuts it, and the cut is drawn as a lit outline on the part,
   * in `color`. `shape` (convex pieces, as a screen's, [right, up] in the sheet) is the cut the goal asks for, judged by its
   * shape and turn but not by where in the sheet it lies; it is painted, centred, on `plaque`, a board facing `facing`,
   * `size` across (by default the shape's and 4 cm more all round), [right, up] in the sheet painted [right, up] on the
   * board: a fixed board of its own, or drawn on its `body`, as a screen is. The lamp's housing stands on a post down to the
   * floor (`stand: false` for none); on `body`, it is drawn on that body and carries the sheet with it.
   */
  sheet(o: {
    name?: string; at: Vec3; normal: Vec3; up?: Vec3; size: [number, number]; from: Vec3; body?: BodyRef; stand?: boolean; color?: string;
    shape?: Point2[][]; plaque?: { at: Vec3; facing: Vec3; up?: Vec3; size?: [number, number]; body?: BodyRef };
  }): SheetRef {
    const id = this.nextId('sheet', o.name);
    if (!(o.size[0] > 0 && o.size[1] > 0)) throw new Error(`sheet ${id}: its size must be positive`);
    const normal = normalize(o.normal);
    if (Math.abs(dot(sub(o.from, o.at), normal)) > 1e-6) throw new Error(`sheet ${id}: its lamp (from) is not in its plane`);
    const up = upright({ normal, up: o.up });
    // The lamp's housing faces the sheet's middle along the sheet, its slit across the sheet's plane.
    const offset = sub(o.at, o.from);
    const toward = normalize(sub(offset, scale(normal, dot(offset, normal))));
    if (length(toward) === 0) throw new Error(`sheet ${id}: its lamp (from) is at its middle`);
    const across = cross(normal, toward);
    const block = ({ back, front, wide, deep }: { back: number; front: number; wide: number; deep: number }): Vec3[] =>
      [back, front].flatMap((along) => [-1, 1].flatMap((side) => [-1, 1].map((level) => add(add(scale(toward, along), scale(across, side * wide)), scale(normal, level * deep)))));
    const housing = block({ back: -0.11, front: 0, wide: 0.09, deep: 0.045 }), slit = block({ back: -0.002, front: 0.006, wide: 0.075, deep: 0.004 });
    let body: BodyDef, slitIndex: number;
    if (o.body) {
      body = this.find(o.body);
      const local = (point: Vec3) => this.inFrameOf({ body, point: add(o.from, point) });
      slitIndex = body.parts.length + 1;
      body.parts.push(part.hull(housing.map(local), { color: SOCKET, visualOnly: true }), part.hull(slit.map(local), { color: BULB, visualOnly: true, unlined: true }));
    } else {
      const post = o.from[1] - 0.06;
      body = this.find(this.body({
        name: `${id}:lamp`, at: o.from, fixed: true, role: 'fixed',
        parts: [
          part.hull(housing, { color: SOCKET }), part.hull(slit, { color: BULB, unlined: true }),
          ...(o.stand !== false && post > 0.1 ? [part.box([0.035, post, 0.035], { at: [0, -0.06 - post / 2, 0], color: SOCKET })] : []),
        ],
      }));
      slitIndex = 1;
    }
    const target = counterClockwise({ shape: o.shape ?? [] });
    let plaque: PanelDef | undefined;
    if (o.plaque) {
      const xs = target.flat().map((point) => point[0]), ys = target.flat().map((point) => point[1]);
      const size = o.plaque.size ?? (target.length ? [Math.max(...xs) - Math.min(...xs) + 0.08, Math.max(...ys) - Math.min(...ys) + 0.08] as [number, number] : [0.3, 0.3] as [number, number]);
      plaque = this.panel({ name: `${id}:plaque`, prefix: 'plaque', at: o.plaque.at, facing: o.plaque.facing, up: o.plaque.up, size, body: o.plaque.body }).panel;
    }
    this.sheets.push({
      id, body: body.id, at: this.inFrameOf({ body, point: o.at }), normal: this.turnedInto({ body, direction: normal }), up: this.turnedInto({ body, direction: up }),
      size: o.size, from: this.inFrameOf({ body, point: o.from }), slit: slitIndex, color: o.color ?? SHEET, target, ...(plaque ? { plaque } : {}),
    });
    return {
      id,
      cuts: ({ cover = COVER, spill = SPILL } = {}) => {
        if (!target.length) throw new Error(`sheet ${id} has no shape for its cut to match`);
        return (s) => { const overlap = s.overlap({ id }); return overlap.cover >= cover && overlap.spill <= spill; };
      },
    };
  }

  /**
   * A white board `size` across facing `facing`, its face's middle at `at`, `up` its up: a fixed body of its own named
   * `name`, 12 mm thick, or drawn 4 mm thick on `body`. The panel, in its body's frame.
   */
  private panel(o: { name?: string; prefix: string; at: Vec3; facing: Vec3; up?: Vec3; size: [number, number]; body?: BodyRef }): { body: string; id: string; panel: PanelDef } {
    const normal = normalize(o.facing), up = upright({ normal, up: o.up }), right = cross(up, normal);
    if (!(o.size[0] > 0 && o.size[1] > 0)) throw new Error(`${o.name ?? o.prefix}: a panel's size must be positive`);
    const corners = (thick: number): Vec3[] => [0, -thick].flatMap((depth) => [-1, 1].flatMap((side) => [-1, 1].map((level) =>
      add(add(scale(right, (side * o.size[0]) / 2), scale(up, (level * o.size[1]) / 2)), scale(normal, depth)))));
    if (o.body) {
      const def = this.find(o.body);
      def.parts.push(part.hull(corners(PAINTED_THICK).map((point) => this.inFrameOf({ body: def, point: add(o.at, point) })), { color: PANEL_COLOUR, visualOnly: true }));
      const panel = { body: def.id, at: this.inFrameOf({ body: def, point: o.at }), normal: this.turnedInto({ body: def, direction: normal }), up: this.turnedInto({ body: def, direction: up }), size: o.size };
      return { body: def.id, id: this.nextId(o.prefix, o.name), panel };
    }
    const b = this.body({ name: o.name, at: o.at, fixed: true, role: 'fixed', color: PANEL_COLOUR, parts: [part.hull(corners(PANEL_THICK))] });
    return { body: b.id, id: b.id, panel: { body: b.id, at: [0, 0, 0], normal, up, size: o.size } };
  }

  /** A point in the world where the room builds it, in a body's frame. */
  private inFrameOf({ body, point }: { body: BodyDef; point: Vec3 }): Vec3 {
    return rotate(quatConj(quatFromEuler(body.rot)), sub(point, body.at));
  }

  /** A direction in the world where the room builds it, in a body's frame. */
  private turnedInto({ body, direction }: { body: BodyDef; direction: Vec3 }): Vec3 {
    return rotate(quatConj(quatFromEuler(body.rot)), direction);
  }

  // --- electric circuits (see circuit.ts) ---

  /**
   * A flexible insulated wire joining the metal parts at two points: each a body and a point on it (world coordinates
   * where the room builds it), such as a device's terminal. It conducts, is drawn sagging between its ends and follows
   * them as they move, and pulls on nothing. `length` (by default a little more than the ends' distance apart) is as
   * far apart as they can go: a piece with a wire to it cannot be set down beyond it.
   */
  wire(o: { from: WirePoint; to: WirePoint; length?: number; color?: string }): void {
    this.wires.push(wireDef(this.wires.length, o, (b) => this.find(b)));
  }

  /**
   * A cell, lying along its local X and centred on `at`: + at its +X end, a raised brass cap by a red band; - at the
   * other, a flat tin plate. `volts` (1.5) behind a small internal resistance (`ohms`, 0.1). Fixed unless `carry`.
   */
  battery(o: CellOpts): CellRef {
    const { body, ends } = this.device(cellParts(o));
    return { id: body.id, plus: [body, ends[0]], minus: [body, ends[1]] };
  }

  /**
   * A bulb in a holder standing on `at`, a brass terminal post at each end (along local X), their feet flush with the
   * holder's. It glows by the power in it: fully at its `volts` (a cell's), a quarter as brightly at half of them, so
   * two in series on a cell glow dimly and two side by side fully. `lit` holds while it glows at least `litAt` (0.5)
   * of full. `goal: true` for a bulb a goal wants lit: a ring round its glass in the goal's colour, pale and see-through
   * while it glows under `litAt`, solid once it counts as lit, so a dull glow plainly does not count.
   */
  bulb(o: BulbOpts): BulbRef {
    const { body, ends } = this.device(bulbParts(o));
    return { id: body.id, a: [body, ends[0]], b: [body, ends[1]], lit: (s) => s.glow(body.id) >= (o.litAt ?? 0.5) };
  }

  /**
   * A motor turning `joint`, a passive hinge: its can centred on `at` on the hinge's axis, its shaft towards the
   * hinge's anchor, two brass terminal tabs at its back. It turns the hinge at `speed` (6 rad/s) at its `volts` (a
   * cell's), in proportion to the voltage across it, the positive way about the hinge's axis when current goes in at
   * `a`; and it pushes up to `torque` (2 N·m, in proportion too), so a heavier load stalls it. It rides on the hinge's
   * parent body, or stands fixed for a hinge on the room: then leave the turning part clear of the can.
   */
  motor(o: MotorOpts): DeviceRef {
    const j = this.joints.find((x) => x.id === o.joint.id)!;
    const parent = j.a === null ? null : this.find({ id: j.a });
    const m = motorParts(o, j, parent, this.find({ id: j.b }));
    const { body, ends } = this.device(m);
    this.find({ id: j.b }).parts.push(...m.shaft);
    if (parent && !parent.fixed) this.weld(parent, body);
    return { id: body.id, a: [body, ends[0]], b: [body, ends[1]] };
  }

  /**
   * An electromagnet standing on `at`: a coil round an iron core, its pole up (local +Y; `pole` is the middle of its
   * face), a brass terminal post each side. While current flows it pulls each iron part within `reach` (4 cm) of the
   * pole towards it, `pull` (30 N) at the pole's face at its `volts`, (1 - gap / reach)² of that across a gap, and
   * with the square of the current: an armature snaps across a small gap. It pulls nothing further off.
   */
  electromagnet(o: MagnetOpts): MagnetRef {
    const m = magnetParts(o);
    const { body, ends } = this.device(m);
    return { id: body.id, a: [body, ends[0]], b: [body, ends[1]], pole: m.pole };
  }

  /**
   * A light cell standing on `at`: a squat box, its round glass window facing along local +Z (turn it with `rot`), a
   * brass terminal post each side. A beam on it lights it, as it lights a target, and lit it conducts with `ohms` (0.5);
   * dark, all but none passes. So a beam on it can hold an electromagnet on, and whatever comes between, the robot's body
   * in a room with one, lets it go. `lit` holds while a beam lights it. Its window shows it lit as a target's disc
   * does, by its `look` (see receiver): 'goal' by default, 'sensor' for a cell no goal reads.
   */
  photocell(o: PhotocellOpts): DeviceRef & { readonly lit: Check } {
    const { body, ends } = this.device(photocellParts(o));
    this.receivers.push({ id: body.id, body: body.id, look: o.look ?? 'goal' });
    return { id: body.id, a: [body, ends[0]], b: [body, ends[1]], lit: (s) => s.lit(body.id) };
  }

  private device(m: DeviceMade): { body: BodyRef; ends: [Vec3, Vec3] } {
    const body = this.body(m.body);
    this.devices.push({ ...m.device, id: body.id });
    return { body, ends: m.ends };
  }

  /** A ghost of `body` where it must end up, drawn no looser than its check. Judged by distance sideways, in height, and
   * by tilt; `ghost` is how much larger than the body it is drawn, where the room knows better than the view
   * (OutlineDef.ghost). */
  outline(body: BodyRef, o: { name?: string; at: Vec3; rot?: Vec3; horizontal?: number; vertical?: number; angle?: number; ghost?: number }): Check {
    const id = this.nextId('outline', o.name);
    this.outlines.push({
      id, body: body.id, at: o.at, rot: o.rot ?? [0, 0, 0],
      horizontal: o.horizontal ?? 0.06, vertical: o.vertical ?? 0.03, angle: o.angle ?? 6, ghost: o.ghost,
    });
    return (s) => s.insideOutline(id);
  }

  /**
   * A region of the room; `holds(body)` checks the body's centre is inside it, and in a room with a body `robot` that
   * the robot's feet are.
   */
  zone(o: { name?: string; at: Vec3; size: Vec3; look?: ZoneDef['look'] }): ZoneRef {
    const id = this.nextId('zone', o.name);
    this.zones.push({ id, at: o.at, size: o.size, look: o.look ?? 'paint' });
    const robot: Check = (s) => {
      const feet = s.standing()?.at;
      return !!feet && [0, 1, 2].every((i) => Math.abs(feet[i] - o.at[i]) <= o.size[i] / 2);
    };
    // Each check `holds` makes says which zone and body it is about, for `goal` to keep (see goalZones in types.ts).
    return { id, holds: (body) => Object.assign((s: SimView) => s.inZone(body.id, id), { holds: [{ zone: id, body: body.id }] }), robot };
  }

  /**
   * A lamp that shows a step towards a goal, for a condition nothing else draws (how many balls are in, say): a disc of
   * `radius` at `at`, facing along `facing`. In the goal's colour, pale and see-through until `shows` holds and solid
   * while it does; or with `look: 'signal'`, red until it holds and green while it does. It is only drawn, and no part
   * of the goal: give `r.goal` the checks as ever.
   */
  indicator(o: { name?: string; at: Vec3; facing: Vec3; radius?: number; shows: Check; look?: IndicatorLook }): void {
    const id = this.nextId('indicator', o.name);
    this.indicators.push({ id, at: o.at, facing: o.facing, radius: o.radius ?? 0.04, shows: o.shows, look: o.look ?? 'goal' });
  }

  /**
   * Every check must hold, together, for a moment, for the room to be solved. A zone's `holds` given here, or inside
   * `all`, is kept as a goal zone (see goalZones in types.ts); one inside `any` or `not` is not.
   */
  goal(...checks: Check[]): void {
    this.checks.push(...checks);
    for (const check of checks) this.goalZones.push(...((check as ZoneCheck).holds ?? []));
  }

  find(b: BodyRef): BodyDef {
    const def = this.bodies.find((x) => x.id === b.id);
    if (!def) throw new Error(`no body ${b.id}`);
    return def;
  }

  private bodyName(b: BodyRef): string {
    return b.id;
  }

  /** Top centre of a body's first part, in body coordinates: where a handle goes by default. */
  private topOf(b: BodyRef): Vec3 {
    const p = this.find(b).parts[0];
    return [p.at[0], p.at[1] + halfHeight(p.shape), p.at[2]];
  }
}

export function halfHeight(s: Shape): number {
  switch (s.kind) {
    case 'box': case 'wedge': return s.size[1] / 2;
    case 'ball': return s.radius;
    case 'cylinder': case 'gear': return s.height / 2;
    case 'hull': return Math.max(...s.points.map((p) => p[1]));
    case 'bevel': case 'worm': case 'rack': return halfHeight(solidOf(s));
  }
}

/** Volume of a shape, for rooms that balance parts by volume. A hull's is a guess: six tenths of its box. */
export function volume(s: Shape): number {
  switch (s.kind) {
    case 'box': return s.size[0] * s.size[1] * s.size[2];
    case 'wedge': return (s.size[0] * s.size[1] * s.size[2]) / 2;
    case 'ball': return (4 / 3) * Math.PI * s.radius ** 3;
    case 'cylinder': case 'gear': return Math.PI * s.radius ** 2 * s.height;
    case 'hull': {
      const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]), zs = s.points.map((p) => p[2]);
      return 0.6 * (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) * (Math.max(...zs) - Math.min(...zs));
    }
    case 'bevel': case 'worm': case 'rack': return gearingVolume(s);
  }
}

export const DENSITY = DEFAULT_DENSITY_MASS;

/** A lamp's bulb and a sheet's slit, drawn glowing; what holds them; and the light a sheet's cut is drawn in. */
const BULB = '#fff3c4', SOCKET = '#4d4944', SHEET = '#ffe36e';

/**
 * A panel's up: the one given, or the vertical, or -z for a panel facing up or down; in either case made square to its
 * normal.
 */
function upright({ normal, up }: { normal: Vec3; up?: Vec3 }): Vec3 {
  const given = up ?? (Math.abs(normal[1]) > 0.9 ? [0, 0, -1] : [0, 1, 0]);
  const square = normalize(sub(given, scale(normal, dot(given, normal))));
  if (length(square) === 0) throw new Error(`a panel's up (${given.join(', ')}) runs along its normal`);
  return square;
}

/** A shape's pieces, each turned to run counter-clockwise. */
function counterClockwise({ shape }: { shape: Point2[][] }): Point2[][] {
  return shape.map((piece) => (signedArea({ polygon: piece }) < 0 ? [...piece].reverse() : [...piece]));
}

/** A part has broken: a joint, rope or cable with `breaks`, a pin, or a brittle body. It stays broken until the reset. */
export const broken = (thing: { readonly id: string }): Check => (s) => s.broken(thing.id);
/** A part has not broken: do the job without snapping the cord. */
export const intact = (thing: { readonly id: string }): Check => (s) => !s.broken(thing.id);

/** A body that burns has a part alight, a fuse is burning, or a rope is burning, not yet through (see fire.ts). */
export const alight = (thing: { readonly id: string }): Check => (s) => s.alight(thing.id);
/** Every part of a body that burns has burnt out, a fuse has burnt its whole length, or a rope has burnt through. */
export const burnt = (thing: { readonly id: string }): Check => (s) => s.burnt(thing.id);

/** A direction square to a slide's axis: upright through a level slide, level through an upright one. */
function perpendicular(axis: Vec3): Vec3 {
  const a = normalize(axis);
  return Math.abs(a[1]) > 0.9 ? normalize(cross(a, [1, 0, 0])) : normalize(sub([0, 1, 0], scale(a, a[1])));
}

/** A check a zone's `holds` makes, or `all` of some: the zones and bodies it wants each in each (see Builder.goal). */
type ZoneCheck = Check & { holds?: { zone: string; body: string }[] };

/** Logical combinators for checks. `all` keeps the zones its checks want bodies in; `any` and `not` do not. */
export const all = (...cs: Check[]): Check => Object.assign((s: SimView) => cs.every((c) => c(s)), { holds: cs.flatMap((c) => (c as ZoneCheck).holds ?? []) });
export const any = (...cs: Check[]): Check => (s) => cs.some((c) => c(s));
export const not = (c: Check): Check => (s) => !c(s);

/** A body's turn from its build orientation, about any axis, stays within `tolerance` degrees. */
export const level = (body: BodyRef, tolerance = 2): Check => (s) => {
  const q = s.rotation(body.id);
  const tilt = 2 * trig.acos(Math.min(1, Math.abs(q[3])));
  return tilt <= deg(tolerance);
};

/** In a room with a body (see body.ts), the robot stands on `body`: its feet rest on one of its parts. */
export const standsOn = (body: BodyRef): Check => (s) => s.standing()?.on === body.id;

/** Build a room file into its description: its variant `v` (an index), for a room with variants. */
export function describe(file: RoomFile, v = 0): RoomDesc {
  if (!Number.isInteger(v) || v < 0 || v >= variantCount(file)) throw new Error(`${file.id} has no variant ${v} (it has ${variantCount(file)})`);
  const physics: Physics = {
    solverIterations: file.physics?.solverIterations ?? DEFAULT_PHYSICS.solverIterations,
    pgsIterations: file.physics?.pgsIterations ?? DEFAULT_PHYSICS.pgsIterations,
  };
  for (const [k, n] of Object.entries(physics)) {
    if (!Number.isInteger(n) || n < 1) throw new Error(`${file.id}: physics.${k} must be a whole number, 1 or more (got ${n})`);
  }
  // A route of no length (route: 'solution' with no walks in its solution, say) would score a solve as 0 over 0.
  const route = routeLength({ file, variant: v });
  if (route !== undefined && !(route > 0)) {
    throw new Error(`${file.id}: its route has no length (${route} m): give its points, or walks in its solution for route: 'solution'`);
  }
  const r = new Builder({ size: file.size });
  file.build(r, file.variants?.[v]);
  return {
    id: file.id, variant: v, title: file.title, group: file.group, goal: file.goal, lesson: file.lesson, notes: file.notes,
    palette: file.palette, size: file.size, spawn: file.spawn,
    bodies: r.bodies, joints: r.joints, couples: r.couples, handles: r.handles,
    emitters: r.emitters, receivers: r.receivers, outlines: r.outlines, zones: r.zones, indicators: r.indicators,
    cables: r.cables, seats: r.seats, belts: r.belts, checks: r.checks, goalZones: r.goalZones,
    hydraulics: r.hydraulics,
    dressing: { rug: true, plants: true, ...file.dressing },
    pins: r.pins,
    cardans: r.cardans,
    electric: { wires: r.wires, devices: r.devices },
    reflections: file.reflections ?? true,
    water: r.tanks.length ? { tanks: r.tanks, pipes: r.pipes } : undefined,
    ...(r.lamps.length || r.screens.length || r.sheets.length ? { shadows: { lamps: r.lamps, screens: r.screens, sheets: r.sheets } } : {}),
    fuses: r.fuses,
    physics,
    body: file.body ?? false,
    turnsWithRide: file.turnsWithRide ?? false,
    ...(file.reach === undefined ? {} : { reach: file.reach }),
    ...(route === undefined ? {} : { route }),
  };
}

/**
 * What is wrong with a room's description: two handles with one name, a start outside the room, no goal, a solid part
 * of zero or negative size, a hull the engine would flatten, a seat that cares which way round a piece goes but
 * cannot be lined up with it, a circuit's mistakes (see circuitProblems), `reflect` where nothing could show a
 * reflection, what checkWater finds (see water.ts), a belt that cannot run round its pulleys, a tool that could not
 * be used, a part that breaks set up so it cannot work, what checkHydraulics finds (see hydraulics.ts), what
 * shadowProblems finds (see shadows.ts), what would stop fire working (see fireProblems), a view that turns with what
 * the robot rides in a room without one, a reach of the room's own in a room without a body or with an `out` or `up`
 * not over 0 and up to REACH, an interior wall with an end outside the room or higher than it (see wallProblems), and
 * a block that tips that could not (see tippingProblems in tipping.ts).
 */
export function checkRoom(desc: RoomDesc): string[] {
  const problems: string[] = [];
  const names = desc.handles.map((h) => h.name);
  for (const n of new Set(names)) if (names.filter((x) => x === n).length > 1) problems.push(`two handles named "${n}"`);
  const [w, , d] = desc.size;
  const [sx, sz] = desc.spawn.at;
  if (Math.abs(sx) > w / 2 - 0.3 || Math.abs(sz) > d / 2 - 0.3) problems.push('the player starts outside the room');
  // A body starts standing on the floor, clear of every solid part.
  if (desc.body) {
    for (const b of desc.bodies) {
      const inside = b.parts.some((p) => {
        if (p.visualOnly) return false;
        const { min, max } = buildBounds({ ...b, parts: [p] });
        return min[0] < sx + BODY_RADIUS && max[0] > sx - BODY_RADIUS && min[2] < sz + BODY_RADIUS && max[2] > sz - BODY_RADIUS && min[1] < BODY_HEIGHT && max[1] > 0.01;
      });
      if (inside) problems.push(`the body starts inside ${b.id}`);
    }
  }
  // Only a body rides anything: without one the robot stands on nothing that could turn it.
  if (desc.turnsWithRide && !desc.body) problems.push('turnsWithRide is set in a room without a body (body: true)');
  // A reach of its own is measured from where the body stands, and is never more than every room's.
  if (desc.reach !== undefined && !desc.body) problems.push('reach is set in a room without a body (body: true)');
  const reachSizes = desc.reach ? [desc.reach.out, desc.reach.up] : [];
  if (reachSizes.some((size) => !(size > 0 && size <= REACH))) {
    problems.push(`reach is { out: ${desc.reach!.out}, up: ${desc.reach!.up} }: give out and up each over 0 and at most ${REACH} m`);
  }
  if (desc.checks.length === 0) problems.push('the room has no goal');
  // A solid part with a negative size has a negative volume, which the engine weighs as negative mass.
  for (const b of desc.bodies) {
    for (const p of b.parts) {
      const s = solidOf(p.shape); // a bevel gear, worm or rack as the solid the engine makes of it
      const dims = s.kind === 'box' || s.kind === 'wedge' ? s.size : s.kind === 'ball' ? [s.radius] : s.kind === 'hull' ? [] : [s.radius, s.height];
      if (!p.visualOnly && dims.some((v) => v <= 0)) problems.push(`${b.id} has a ${p.shape.kind} part with a size that is not positive`);
      if (!p.visualOnly && s.kind === 'hull' && flattened(s.points) > 10) problems.push(`${b.id} has a hull part with points too close together round a curve`);
    }
    // `reflect` only says whether a mirror or splitter shows the room; anywhere else it is a slip.
    const shows = b.parts.filter((p) => p.mirror || p.splitter);
    if (b.parts.some((p) => p.reflect !== undefined) && !shows.length) problems.push(`${b.id} sets reflect but has no mirror or splitter part`);
    if (!desc.reflections && shows.some((p) => p.reflect)) problems.push(`${b.id} has a part set to reflect in a room with reflections off`);
    if (b.tool) problems.push(...toolProblems(desc, b));
  }
  problems.push(...breakingProblems(desc));
  for (const s of desc.seats) problems.push(...orientProblems(desc, s));
  problems.push(...gearingProblems(desc));
  problems.push(...circuitProblems(desc));
  problems.push(...checkWater(desc));
  // Belts: too few pulleys, axes not parallel or not in one plane, pulleys that overlap, too short (see belts.ts).
  for (const b of desc.belts) problems.push(...beltProblems(desc, b));
  problems.push(...checkHydraulics(desc));
  problems.push(...shadowProblems({ desc }));
  problems.push(...wallProblems({ desc }));
  problems.push(...fireProblems({ desc }));
  problems.push(...tippingProblems({ desc }));
  return problems;
}

/**
 * What would stop fire working (see fire.ts): a flint with no iron on another body to strike, a part that catches from
 * a spark but is only drawn (a spark meets only solids), a part that burns for no time or with a flame of no height,
 * and a fuse of fewer than two points, of no length, or burning at a speed that is not positive.
 */
function fireProblems({ desc }: { desc: RoomDesc }): string[] {
  const out: string[] = [];
  for (const body of desc.bodies) {
    const iron = desc.bodies.some((other) => other.id !== body.id && other.parts.some((otherPart) => otherPart.metal === 'iron' && !otherPart.visualOnly));
    body.parts.forEach((bodyPart, index) => {
      if (bodyPart.flint && !iron) out.push(`${body.id} has a flint but there is no iron on another body for it to strike`);
      const burns = bodyPart.burns;
      if (!burns) return;
      if (burns.catches === 'spark' && bodyPart.visualOnly) out.push(`${body.id} part ${index} catches from a spark but is only drawn, so no spark meets it`);
      if (!(burns.lasts > 0)) out.push(`${body.id} part ${index} burns for a time that is not positive`);
      if (!(burns.flame > 0)) out.push(`${body.id} part ${index} burns with a flame whose height is not positive`);
    });
  }
  for (const fuse of desc.fuses) {
    const run = fuse.points.slice(1).reduce((sum, point, index) => sum + length(sub(point.at, fuse.points[index].at)), 0);
    if (fuse.points.length < 2 || !(run > 0)) out.push(`${fuse.id} needs two points or more, some way apart`);
    if (!(fuse.speed > 0)) out.push(`${fuse.id} burns at a speed that is not positive`);
  }
  return out;
}

/**
 * A pin can hold this joint: a passive one that no ratchet, coupling or electric motor drives, without limits a turn
 * apart (which the core holds with the joint's motor, as the pin does).
 */
export function pinnable(j: JointDef, desc: RoomDesc): boolean {
  const wide = j.kind === 'hinge' && j.limits !== undefined && j.limits[1] - j.limits[0] > 2 * Math.PI - 0.1;
  const driven = desc.couples.some((c) => c.follower === j.id) || desc.electric.devices.some((d) => d.joint === j.id);
  return !j.clicked && !j.ratchet && !wide && !driven;
}

/** What is wrong with the parts that break: a strength that is not positive, a pin it cannot hold, a body too weak to stand. */
function breakingProblems(desc: RoomDesc): string[] {
  const out: string[] = [];
  const weak = (v: number | undefined) => v !== undefined && !(v > 0);
  for (const j of desc.joints) if (weak(j.breaks)) out.push(`${j.id} breaks at a strength that is not positive`);
  for (const c of desc.cables) if (weak(c.breaks)) out.push(`${c.id} breaks at a strength that is not positive`);
  for (const p of desc.pins) {
    const j = desc.joints.find((x) => x.id === p.joint);
    if (!(p.breaks > 0)) out.push(`${p.id} breaks at a strength that is not positive`);
    if (!j || (j.kind !== 'hinge' && j.kind !== 'slide')) out.push(`${p.id} is not on a hinge or a slide`);
    // Its joint's motor holds it, so nothing else may drive that motor.
    else if (!pinnable(j, desc)) out.push(`${p.id} is on a joint that is clicked, ratcheted, coupled, turned by a motor or held at limits a turn apart: a pin holds a passive joint`);
  }
  // A drum's hinge stays whole: a cable wound on a joint that is gone has nothing to wind it.
  for (const c of desc.cables) for (const d of c.drums) if (desc.joints.find((j) => j.id === d.joint)?.breaks !== undefined) out.push(`${d.joint} winds ${c.id}, so it cannot break`);
  for (const b of desc.bodies) {
    if (weak(b.brittle)) out.push(`${b.id} is brittle at a strength that is not positive`);
    if (b.brittle === undefined || b.fixed) continue;
    const solid = b.parts.filter((p) => !p.visualOnly);
    const weight = 9.81 * (b.mass ?? DEFAULT_DENSITY_MASS * solid.reduce((s, p) => s + volume(p.shape), 0));
    if (b.brittle < 3 * weight) out.push(`${b.id} is brittle at under three times its own weight, so it may shatter where it stands`);
  }
  return out;
}

/**
 * What would stop a tool working: it cannot be carried or is fixed, it has nothing ahead of where it is held (its
 * origin) along its x axis to reach with, its numbers are not positive, or something is joined or tied to it, which
 * would drag on it in the hand and during a stroke. And a seat on it that does not weld what is set into it, or takes
 * a piece that is joined or tied to something: what is seated on a tool is part of it (see Sim.joinedTo).
 */
function toolProblems(desc: RoomDesc, b: BodyDef): string[] {
  const out: string[] = [];
  const t = b.tool!;
  if (!b.carry || b.fixed) out.push(`${b.id} is a tool but cannot be carried`);
  if (!(reachOf(b) > 0.05)) out.push(`${b.id} is a tool with nothing ahead of its origin along x, where it is held`);
  if (!(t.stroke > 0) || !(t.maxForce > 0) || !(t.drop >= 0)) out.push(`${b.id} is a tool with a stroke, force or drop that is not positive`);
  const tied = (id: string) => desc.joints.some((j) => j.a === id || j.b === id) || desc.cables.some((c) => c.points.some((p) => p.body === id));
  if (tied(b.id)) out.push(`${b.id} is a tool with something joined or tied to it`);
  for (const s of desc.seats) {
    if (s.body !== b.id) continue;
    if (s.attach !== 'weld') out.push(`${s.id} is a seat on ${b.id}, a tool, that does not weld what is set into it`);
    for (const piece of new Set([...(s.accepts ?? []), ...(s.holding ? [s.holding] : [])])) {
      if (tied(piece)) out.push(`${s.id} on ${b.id}, a tool, takes ${piece}, which is joined or tied to something`);
    }
  }
  return out;
}

/** How far a body's solid parts reach along its own x axis from its origin: a tool's tip, ahead of where it is held. */
export function reachOf(def: BodyDef): number {
  return reachAlongX({ def, at: [0, 0, 0], rot: IDENTITY });
}

/**
 * A joined tool's tip: how far along the tool's own x axis from its origin its solid parts reach, or those of the
 * pieces seated on it, each at `at` turned `rot` in the tool's frame (see Sim.joinedTo), whichever reach further.
 */
export function joinedReachOf({ tool, seated }: { tool: BodyDef; seated: { def: BodyDef; at: Vec3; rot: Quat }[] }): number {
  return Math.max(reachOf(tool), ...seated.map((piece) => reachAlongX(piece)));
}

/** How far a body's solid parts reach along x, the body's origin at `at` and its frame turned `rot`. */
function reachAlongX({ def, at, rot }: { def: BodyDef; at: Vec3; rot: Quat }): number {
  let tip = -Infinity;
  for (const p of def.parts) {
    if (p.visualOnly) continue;
    const s = solidOf(p.shape);
    const centre = add(at, rotate(rot, p.at));
    if (s.kind === 'ball') { tip = Math.max(tip, centre[0] + s.radius); continue; }
    const q = quatMul(rot, quatFromEuler(p.rot));
    let pts: Vec3[];
    if (s.kind === 'hull') pts = s.points;
    else if (s.kind === 'box' || s.kind === 'wedge') {
      const [hx, hy, hz] = scale(s.size, 0.5);
      pts = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * hx, y * hy, z * hz] as Vec3)));
    } else {
      const { radius, height } = s;
      pts = Array.from({ length: 32 }, (_, i) => [trig.cos((i * Math.PI) / 16) * radius, (i % 2 ? 0.5 : -0.5) * height, trig.sin((i * Math.PI) / 16) * radius] as Vec3);
    }
    for (const v of pts) tip = Math.max(tip, centre[0] + rotate(q, v)[0]);
  }
  return tip;
}

/**
 * What is wrong with a seat that cares which way round a piece goes: a tolerance that takes a quarter turn the wrong
 * way (or nothing), symmetry turns that never close up, named symmetry with no `accepts` (it is the piece's shape that
 * has the symmetry), a piece it holds when the room is built turned so that it would not take it back as it is, or,
 * on the room or a fixed body, a turn a piece it accepts cannot be brought to within half the tolerance from where it
 * is built by turns, tilts and rolls in 15 degree steps (the rest is left for it settling where it lies).
 */
function orientProblems(desc: RoomDesc, s: SeatDef): string[] {
  const o = s.orient;
  if (o === 'keep' || o === 'any') return [];
  const out: string[] = [];
  if (!(o.tolerance > 0 && o.tolerance < 45)) out.push(`seat "${s.name}" has a tolerance of ${o.tolerance}°: give it more than 0° and less than 45°`);
  if ('symmetry' in o && !symmetryTurns(o.symmetry)) out.push(`seat "${s.name}" has symmetry turns that are not whole fractions of a turn`);
  if ('symmetry' in o && !s.accepts) out.push(`seat "${s.name}" cares which way round a piece goes but takes any piece: give it accepts`);
  const piece = (id: string) => desc.bodies.find((b) => b.id === id);
  // Built in the seat, it is taken out turned as it was built: put straight back, the seat must take it.
  const held = s.holding === undefined ? undefined : piece(s.holding);
  if (held && 'shape' in o && turnedOff(quatFromEuler(held.rot), quatFromEuler(s.rot), shapeSymmetry(held), o.spin) > deg(o.tolerance) / 2) {
    out.push(`seat "${s.name}" holds ${held.id} turned so that it would not take it back: build it turned as the seat's rot`);
  }
  const fixed = s.body === null || piece(s.body)?.fixed;
  for (const id of fixed ? s.accepts ?? [] : []) {
    const body = piece(id);
    if (body && seatLineUp(quatFromEuler(body.rot), quatFromEuler(s.rot), o, shapeSymmetry(body), 'shape' in o ? o.spin : undefined) > deg(o.tolerance) / 2) {
      out.push(`seat "${s.name}" is turned so that ${id} cannot be lined up with it by turns and tilts of 15°`);
    }
  }
  return out;
}

/**
 * How far (degrees, in all) a hull bends between neighbouring faces that meet at less than 1.6 degrees. The engine
 * takes faces that close to flat as one face, and a curve drawn with points that close (an arc with points under
 * about 1.5 degrees apart) loses volume: 5% of a cam over 60 degrees of such an arc.
 */
function flattened(points: Vec3[]): number {
  const faces = hullFaces(points);
  const normal = (f: number[]) => normalize(cross(sub(points[f[1]], points[f[0]]), sub(points[f[2]], points[f[0]])));
  const seen = new Map<string, Vec3>();
  let total = 0;
  for (const f of faces) {
    const n = normal(f);
    for (let k = 0; k < 3; k++) {
      const a = f[k], b = f[(k + 1) % 3], other = seen.get(`${b},${a}`);
      if (!other) { seen.set(`${a},${b}`, n); continue; }
      const turn = (trig.acos(Math.max(-1, Math.min(1, dot(n, other)))) * 180) / Math.PI;
      if (turn > 0.05 && turn < 1.6) total += turn;
    }
  }
  return total;
}

/** The triangles of the convex hull of some points (indices, wound outwards), built up one point at a time. */
function hullFaces(pts: Vec3[]): [number, number, number][] {
  const vol = (f: number[], p: Vec3) => dot(cross(sub(pts[f[1]], pts[f[0]]), sub(pts[f[2]], pts[f[0]])), sub(p, pts[f[0]]));
  const size = Math.max(...pts.map((p) => length(sub(p, pts[0]))));
  const eps = 1e-12 * size ** 3;
  // A first tetrahedron from four points far apart.
  const far = (score: (p: Vec3) => number) => pts.reduce((k, p, i) => (score(p) > score(pts[k]) ? i : k), 0);
  const a = 0, b = far((p) => length(sub(p, pts[a])));
  const c = far((p) => length(cross(sub(pts[b], pts[a]), sub(p, pts[a]))));
  const d = far((p) => Math.abs(vol([a, b, c], p)));
  if (Math.abs(vol([a, b, c], pts[d])) < eps) return [];
  const mid = [a, b, c, d].reduce((m, i) => [m[0] + pts[i][0] / 4, m[1] + pts[i][1] / 4, m[2] + pts[i][2] / 4] as Vec3, [0, 0, 0] as Vec3);
  let faces = ([[a, b, c], [a, c, d], [a, d, b], [b, d, c]] as [number, number, number][]).map((f) => (vol(f, mid) > 0 ? [f[0], f[2], f[1]] as [number, number, number] : f));
  pts.forEach((p, i) => {
    const seen = faces.filter((f) => vol(f, p) > eps);
    if (!seen.length) return;
    // The rim of the faces the point sees, each edge kept the way its face winds it, is joined to the point.
    const rim = new Map<string, [number, number]>();
    for (const f of seen) for (let k = 0; k < 3; k++) {
      const u = f[k], v = f[(k + 1) % 3];
      if (!rim.delete(`${v},${u}`)) rim.set(`${u},${v}`, [u, v]);
    }
    faces = faces.filter((f) => !seen.includes(f));
    for (const [u, v] of rim.values()) faces.push([u, v, i]);
  });
  return faces;
}
