//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The description a room file produces: plain data, built once, read by the simulation and the view.

import type { Vec3 } from './math.ts';
import type { HydraulicsDef } from './hydraulics.ts';

export type Shape =
  | { kind: 'box'; size: Vec3 }
  | { kind: 'ball'; radius: number }
  /** Axis along local Y. */
  | { kind: 'cylinder'; radius: number; height: number }
  /** A ramp: full height at local -X, zero at +X. */
  | { kind: 'wedge'; size: Vec3 }
  /** Any convex solid, given by its corner points. */
  | { kind: 'hull'; points: Vec3[] }
  /** A spur gear: a cylinder (axis along local Y) drawn with teeth. */
  | { kind: 'gear'; radius: number; height: number; teeth: number }
  /**
   * A bevel gear: a toothed cone, axis along local Y, its teeth facing +Y. `radius` is its pitch radius at its back
   * face (y = -height/2), and `cone` the half angle of its pitch cone in degrees, whose apex is on the axis in front.
   */
  | { kind: 'bevel'; radius: number; height: number; teeth: number; cone: number }
  /** A worm: a shaft (axis along local Y) of pitch radius `radius`, with `starts` right-handed threads `pitch` apart. */
  | { kind: 'worm'; radius: number; length: number; starts: number; pitch: number }
  /** A rack: a bar along local X with teeth `pitch` apart standing on its top face (+Y), which is its pitch line. */
  | { kind: 'rack'; size: Vec3; pitch: number };

/** How a body is coloured. The view maps each role onto the room's palette. */
export type Role = 'fixed' | 'worked' | 'loose' | 'cargo' | 'glass';

export interface PartDef {
  shape: Shape;
  /** Position and rotation (degrees) relative to the body. */
  at: Vec3;
  rot: Vec3;
  /**
   * Overrides the role colour: an index into the palette's accents, 'goal' for the palette's goal colour (dressing that
   * marks a goal: a spot on a shelf, a band on a basin), or a CSS colour.
   */
  color?: number | string;
  /** Reflects beams from its faces. */
  mirror?: boolean;
  /** Drawn but not simulated. */
  visualOnly?: boolean;
  /** Drawn without an ink line round it: a mark painted on a face, which a line would make heavy. */
  unlined?: boolean;
  /**
   * Drawn in its colour alone, unlit: flat, the same from every side whichever way it faces in the room. For a lining
   * that must look the same however it is turned: the inside of a booth whose view turns with it (`turnsWithRide`),
   * where the room's lights shading its faces by which way they face would show how far it has turned.
   */
  unshaded?: boolean;
  /** Beams pass through it and reflect off it: half of each beam goes on, half turns. */
  splitter?: boolean;
  /** Beams pass straight through it (a pane of glass). */
  clear?: boolean;
  /** Conducts where it touches other metal, and is drawn in its metal's colour (see circuit.ts). */
  metal?: Metal;
  /** A mirror or splitter shows the room reflected in it unless this is false: then it is drawn a plain pale panel. */
  reflect?: boolean;
  /** Drawn as a grooved pulley or a toothed sprocket; a cylinder to the engine. */
  wheel?: 'pulley' | 'sprocket';
  /** Flint: scraped fast along iron, it strikes sparks from it (see fire.ts). Drawn as flint whatever its colour. */
  flint?: boolean;
  /** Burns: catches from a spark or from a flame, and burns for a time (see fire.ts). */
  burns?: BurnDef;
}

/** How a part burns (see fire.ts). */
export interface BurnDef {
  /**
   * What lights it: 'spark', a spark landing on it, or a flame (tinder, char cloth); 'flame', only a flame (kindling,
   * logs).
   */
  catches: 'spark' | 'flame';
  /** How long it burns once lit (seconds), then it is burnt out. */
  lasts: number;
  /** How tall its flame stands above the part's top (metres). */
  flame: number;
}

/**
 * A fuse: a cord laid through its points in order, which burns along its length at `speed` (metres a second) from
 * wherever a flame reaches it, both ways, and lights what its burning ends reach (see fire.ts).
 */
export interface FuseDef {
  id: string;
  points: CablePoint[];
  speed: number;
  /** Drawn in bands of this length (metres), light and dark in turn, so its length can be counted; plain without. */
  bands?: number;
}

export interface BodyDef {
  id: string;
  at: Vec3;
  rot: Vec3;
  parts: PartDef[];
  fixed: boolean;
  role: Role;
  /** Total mass in kilograms; otherwise from a default density. */
  mass?: number;
  friction: number;
  restitution: number;
  /** The player can pick it up and set it down. */
  carry: boolean;
  /**
   * A carried piece that goes down only into a seat, or loose flat on the room's floor; with 'strict', only into a seat,
   * never loose (a pulley block that stands only on its pegs).
   */
  seatsOnly: boolean | 'strict';
  /** Tumbling bodies such as balls get continuous collision detection. */
  ccd: boolean;
  linearDamping: number;
  angularDamping: number;
  /** Shatters when a contact force on it passes this many newtons (see breaking.ts). */
  brittle?: number;
  /**
   * A block that tips (see tipping.ts): a box the robot turns over a quarter turn about its far bottom edge by walking
   * into one of its upright faces at least this hard (newtons, of its 150 N push).
   */
  tips?: number;
  /**
   * A hint takes it for gone astray, which only the reset puts right, once it stands further than this (metres) from
   * where the solution has it (see src/play/solution.ts).
   */
  astray?: number;
  /**
   * A carried piece put down where it would only balance as carried is refused, never laid on its side (see
   * Player.laidDown): for a room where laying it down would skip what the room asks.
   */
  standsAsCarried?: boolean;
  /**
   * A carried piece that turns only about one axis, a step at a time: held at `from` (degrees, as a rot) turned a whole
   * number of `step`s (degrees) about `about` (world coordinates). Taken up, it comes to the nearest of those; a turn
   * of it, however made, to the nearest after the turn, or at least a step the way it was turned (see Sim.turnCarried).
   */
  turnsOnly?: { about: Vec3; step: number; from: Vec3 };
  tool?: ToolDef;
  /**
   * A coil spring the player carries (r.coil): its free length (its height up from its origin, at its foot), its
   * stiffness (N/m) and damping (N·s/m). Seated in a spring seat it is a spring, holding up the seat's `under`.
   */
  spring?: { length: number; stiffness: number; damping: number };
  /**
   * An interior wall (r.wall, see walls.ts): its body stands at the wall's middle on the floor, its x along the wall,
   * and its parts are the wall's stretches and lintels. The view draws it as the room's own walls are drawn.
   */
  wall?: WallDef;
}

/** A doorway through an interior wall: its middle `at` metres along the wall from its first point, its size, its lintel. */
export interface DoorwayDef { at: number; width: number; height: number; lintel: boolean }

/** An interior wall as a room builds it: how long, high and thick it is, and the doorways through it. */
export interface WallDef { length: number; height: number; thickness: number; doorways: DoorwayDef[] }

/** How a tool is used. It is held by its origin and points along its x axis, its y axis up. */
export interface ToolDef {
  /** How far a stroke thrusts it out from the hand, in metres (twice as far with Shift). */
  stroke: number;
  /** The most it pushes or drags with along a stroke, in newtons. */
  maxForce: number;
  /** How far a pull dips it before drawing it back, in metres, so a hook drops behind what it is to catch. */
  drop: number;
}

export type JointKind = 'hinge' | 'slide' | 'weld' | 'spring' | 'rope';

export interface JointDef {
  id: string;
  kind: JointKind;
  /** Parent body, or null for the room itself. */
  a: string | null;
  b: string;
  /** Anchor in world coordinates at build time. Spring and rope use anchorA/anchorB. */
  at: Vec3;
  /** Axis in world coordinates at build time (hinge, slide). */
  axis: Vec3;
  /** Hinge angles (radians) or slide offsets (metres) the motor steps between. */
  stops?: number[];
  /** A clicked hinge whose stops, within one turn, come round again every turn: it clicks round without end. */
  wrap?: boolean;
  /** Index of the stop it starts at. */
  start: number;
  /** Clicked joints are driven to a stop; others are passive. */
  clicked: boolean;
  /**
   * A clicked joint that steps with others: the first joint of its gang. A click on any of them takes them all to
   * the same stop index, each driven by its own motor to its own stop.
   */
  with?: string;
  /**
   * A clicked joint behind a shift gate with this other one (a gimbal's two axes): each moves off its start only
   * while the other stands at its own start. See Builder.shiftGate.
   */
  gate?: string;
  limits?: [number, number];
  stiffness: number;
  damping: number;
  maxForce: number;
  /** Passive joints: resistance to motion, so levers and flaps come to rest. */
  friction: number;
  anchorA?: Vec3;
  anchorB?: Vec3;
  rest?: number;
  length?: number;
  /** A passive joint that only moves in direction `dir` while its pawl is engaged. */
  ratchet?: RatchetDef;
  /** A passive joint drawn into the nearest of these positions (offsets, as stops), never harder than `hold`. */
  notches?: { at: number[]; hold: number };
  /** Springs: the two bodies still collide with each other (off by default). */
  contacts?: boolean;
  /** Hinges, slides and welds: comes apart when the force across the directions it holds passes this (N). */
  breaks?: number;
  /**
   * A clicked joint with two stops that a push carries past halfway to its other stop goes on to that stop and stays
   * there, as a part on a toggle spring does (see Builder.hinge).
   */
  toggle?: boolean;
  /**
   * A clicked joint held back short of its stop, giving up, holds where it was held rather than at the nearest stop,
   * and a click steps it on from there to the next stop that way (see Builder.slide).
   */
  holdsWhereHeld?: boolean;
}

export interface RatchetDef {
  dir: 1 | -1;
  /** A clicked joint that engages the ratchet when it stands at stop `engaged`; without one, always engaged. */
  pawl?: string;
  engaged: number;
}

/** A follower joint driven to `ratio` times a driver joint's position (gears, racks, linkages). */
export interface CoupleDef {
  driver: string;
  follower: string;
  ratio: number;
  offset: number;
  /** Further drivers whose positions add in (a differential, an adding lever). */
  more?: { driver: string; ratio: number }[];
  /** Engaged only while this clicked joint stands at stop `engaged`; otherwise the follower runs free. */
  clutch?: { joint: string; engaged: number };
}

/**
 * A universal joint (Hooke's joint) between two hinges whose axes meet at `at`: a yoke on each shaft's end and a
 * cross between them. The follower turns with the driver, unevenly when the shafts are at an angle.
 */
export interface CardanDef {
  id: string;
  driver: string;
  follower: string;
  at: Vec3;
  /** Which way the driver's yoke points from the cross where the room builds it, square to the driver's axis. */
  yoke: Vec3;
  /** How far the cross's arms reach (metres), which sizes the drawn yokes. */
  size: number;
}

/** A point a cable is tied to or passes over, on a body or the room, in world coordinates at build time. */
export interface CablePoint {
  body: string | null;
  at: Vec3;
  /** Passed over only where the cable would otherwise run beneath it: an edge lying level across it (see overEdges). */
  over?: boolean;
}

/**
 * A cable threaded through its points in order: tied at the first and last, passing over the ones between
 * (pulleys). Its length is fixed, less whatever its drums have wound in, and it only pulls.
 */
export interface CableDef {
  id: string;
  points: CablePoint[];
  length: number;
  /** Hinges that wind the cable in (radius metres per radian); a negative radius pays out. */
  drums: { joint: string; radius: number }[];
  /** Drawn straight even when slack, for a cable that is only drawn. */
  straight?: boolean;
  /** Snaps when its tension passes this many newtons. */
  breaks?: number;
  /** Burns: catches where a flame reaches it, and a moment later has burnt through and snaps (see fire.ts). */
  burns?: boolean;
}

/**
 * A shear pin through a hinge's or slide's two parts, holding the joint where the room builds it until the load
 * about or along its free direction passes `breaks` (N·m on a hinge, N on a slide).
 */
export interface PinDef {
  id: string;
  joint: string;
  /** Its middle and the direction it runs, in world coordinates at build time. */
  at: Vec3;
  axis: Vec3;
  length: number;
  radius: number;
  breaks: number;
}

/** A pulley a belt runs round: the turning part of a hinge. */
export interface PulleyDef {
  joint: string;
  radius: number;
  /** 1: inside the loop, the belt round its rim; -1: outside it, the belt's back running on it. */
  wrap: 1 | -1;
  /** How far along its hinge's axis from the hinge's anchor the belt runs (metres). */
  offset: number;
}

/** A belt or chain round two or more pulleys, each turning on a hinge (see belts.ts). */
export interface BeltDef {
  id: string;
  kind: 'belt' | 'chain';
  pulleys: PulleyDef[];
  /** Its length: its path round the pulleys where the room builds it, unless given. */
  length: number;
  /** The most pull a belt passes on before it slips (newtons). A chain never slips. */
  grip: number;
  /** Which way its loop runs about the first pulley's axis (+1 anticlockwise), settled where the room builds it. */
  sense: 1 | -1;
  /** How wide it is across its pulleys (metres), and its colour. */
  width: number;
  color?: number | string;
  /**
   * On these pulleys only while this clicked joint (a belt fork) stands at stop `stop`; elsewhere it is not there,
   * neither drawn nor driving. Belts on one fork, one at each stop, are one belt the fork shifts from step to step.
   */
  fork?: { joint: string; stop: number };
}

/** A place a carried piece snaps into when set down near it. */
export interface SeatDef {
  id: string;
  name: string;
  /** The body it is on (it moves with it), or null for the room. */
  body: string | null;
  /** Where the seated piece's origin goes, and its rotation, in world coordinates at build time. */
  at: Vec3;
  rot: Vec3;
  /** How close (metres) the crosshair must be for the piece to snap. */
  radius: number;
  /** Pieces it takes; any carryable piece when absent. */
  accepts?: string[];
  /**
   * rest: just set down there. weld: fixed to the seat's body. hinge: turns freely about `axis` (a wheel on an axle).
   * spring: takes a coil, which springs between the seat's body and `under`. On a tool, weld: what is set into it is part
   * of the tool (see Sim.joinedTo).
   */
  attach: 'rest' | 'weld' | 'hinge' | 'spring';
  axis: Vec3;
  /** Which way round it takes a piece (see SeatOrient). */
  orient: SeatOrient;
  /** Spring seats: the body a coil seated here holds up, the first of it straight above the seat. */
  under?: string;
  /** The piece in it when the room is built, built where the seat puts it. */
  holding?: string;
  /**
   * Takes a piece only while `body` stands within `within` metres of where it stood, in the seat's body's frame, when
   * the room was built: a frame racked out of square takes no brace, and says so.
   */
  square?: { body: string; within: number };
}

/**
 * Which way round a seat takes a piece. `shape` (the plain seat): carried within `tolerance` degrees of looking as it
 * would at the seat's `rot`, by its solid's own symmetry (see shapeSymmetry in orient.ts) and any turn about `spin`
 * (world coordinates at build time, where the seat lets it turn freely: an axle, a round hole); it is set at `rot`.
 * `symmetry`: carried within `tolerance` degrees of the seat's `rot`, or of `rot` turned by any of the `symmetry` turns
 * and their combinations (degrees, in the piece's own frame; each brings the piece onto itself), and set at the
 * nearest of them. 'keep': in whatever turn it was carried, if it fits there. 'any': any way round, set at `rot`.
 */
export type SeatOrient = { tolerance: number; shape: true; spin?: Vec3 } | { tolerance: number; symmetry: Vec3[] } | 'keep' | 'any';

/** The thing a player clicks on to work a joint. Drawn by the view; its shape says how the part moves. */
export interface HandleDef {
  id: string;
  name: string;
  joint: string;
  /** Which way a left click steps the joint. */
  sign: 1 | -1;
  /** The body it is attached to, and where on it (body coordinates). */
  body: string;
  at: Vec3;
  /** Direction the handle sticks out of the body, in body coordinates. */
  normal: Vec3;
  /**
   * Which way its bar runs (a crank's arm points), square to `normal`, in body coordinates, so a bar on two posts
   * can lie along a lever or an edge with both posts on it. Without it, the view turns the handle's own up straight
   * onto `normal`, which leaves the bar along the body's x axis when `normal` lies in the yz plane.
   */
  along?: Vec3;
  look: 'lift' | 'slide' | 'crank' | 'grip';
  /**
   * Worked as a button is, not dragged: a click steps it a stop its way and a right click a stop back, wherever on it
   * they are made (see Player.followed and Player.pushAt). For a part that would be tiresome to drag.
   */
  button?: boolean;
}

export interface EmitterDef {
  id: string;
  body: string;
  /** Beam origin and direction in body coordinates. */
  at: Vec3;
  dir: Vec3;
  color?: number | string;
}

/**
 * How a receiver's disc shows it lit: 'goal', in the goal's colour, for one a goal wants lit; 'dark', a warning red, for
 * one a goal wants unlit; 'sensor', a pale light, for one no goal reads (a light cell that only works a circuit). Unlit,
 * every one looks the same.
 */
export type ReceiverLook = 'goal' | 'dark' | 'sensor';

export interface ReceiverDef {
  id: string;
  body: string;
  /** How its disc shows it lit: 'goal' where absent (a receiver a room pushes itself, as Light well's is). */
  look?: ReceiverLook;
}

/** A ghost of a body's shape where the body must end up. */
export interface OutlineDef {
  id: string;
  body: string;
  at: Vec3;
  rot: Vec3;
  /** Sideways and vertical distance between centres (metres), and attitude error (degrees). */
  horizontal: number;
  vertical: number;
  angle: number;
  /**
   * How much larger than the body its ghost is drawn, across each of each part's sizes (metres), where the room says.
   * Otherwise the view draws it as much larger as the check allows and no more, up to 2.4 cm (ghostGrowth, in
   * scene.ts): enough to show round a body sitting in it, never so much that a body the check refuses looks inside it.
   * The view judges from the body's shape alone, every way it could turn; a room whose body can turn only one way may
   * know better (Crankshaft and flywheel's red spoke, which turns only about the axle it is welded to).
   */
  ghost?: number;
}

/** A marked region: a painted patch, a cup, a pocket. */
export interface ZoneDef {
  id: string;
  at: Vec3;
  size: Vec3;
  look: 'paint' | 'none';
}

/**
 * A lamp, drawn only, that shows a step towards a goal: a disc at `at`, facing along `facing`. By its look: `goal`, in
 * the goal's colour, pale and see-through until `shows` holds, solid while it does; `signal`, solid, red until `shows`
 * holds and green while it does.
 */
export interface IndicatorDef {
  id: string;
  at: Vec3;
  facing: Vec3;
  radius: number;
  shows: Check;
  look: IndicatorLook;
}

/** How an indicator is drawn (see IndicatorDef). */
export type IndicatorLook = 'goal' | 'signal';

/** Standing water: the inner space of an open box on a body (or the room), and the water in it. See water.ts. */
export interface TankDef {
  id: string;
  /** The body it is on (it moves with it), or null for the room. */
  body: string | null;
  /** The inner box's centre and rotation (degrees) in world coordinates where the room builds it, and its size. */
  at: Vec3;
  rot: Vec3;
  size: Vec3;
  /** Litres it starts with. */
  water: number;
  /**
   * Its water is murky: drawn opaque, so nothing under its surface shows, and the crosshair stops at it, so nothing
   * under it is clicked or taken. A tool's stroke still goes in. Absent in a tank of clear water.
   */
  murky?: true;
}

/** A pipe from a port in one tank to a port in another, or to a spout in the open that water falls from. */
export interface PipeDef {
  id: string;
  /** Ports and spouts in world coordinates where the room builds them. */
  from: { tank: string; at: Vec3 };
  to: { tank: string; at: Vec3 } | { body: string | null; at: Vec3 };
  /** Bends it is drawn through, on the room. */
  via: Vec3[];
  /** Inner radius (metres): how fast it runs. */
  bore: number;
  /** Shut while a joint stands at `shut`, open at `open` (radians or metres from where it was built). */
  valve?: { joint: string; shut: number; open: number };
}

// --- shadows and sections (see shadows.ts) ---

/** A point on a flat panel or in a sheet of light: metres to the right of its middle (u) and up from it (v). */
export type Point2 = [number, number];

/**
 * A flat frame fixed to a body: a screen's face, a sheet of light's plane, a plaque's face. Its middle, the way it faces
 * (its normal) and its up (v) in the body's frame; its right (u) is up × normal, so that seen from the side it faces, u
 * runs to the right and v up. `size` is its width along u and height along v (metres).
 */
export interface PanelDef {
  body: string;
  at: Vec3;
  normal: Vec3;
  up: Vec3;
  size: [number, number];
}

/** A lamp that casts shadows: a point of light on a body, in that body's frame, and the part drawn glowing there (its bulb). */
export interface LampDef {
  id: string;
  body: string;
  at: Vec3;
  bulb: number;
}

/**
 * A screen: a flat panel the shadows its lamp casts fall on, of every solid part between the lamp and it (and the robot's
 * body, in a room with one) but a pane, a splitter, the lamp's body and its own. `target` is the shape painted on it:
 * convex pieces, not overlapping, each a list of corners counter-clockwise, in metres on its face.
 */
export interface ScreenDef extends PanelDef {
  id: string;
  lamp: string;
  target: Point2[][];
}

/**
 * A sheet of light: a lamp on `body` throwing a flat sheet across the rectangle `PanelDef` gives, which cuts every solid
 * part it meets (and the robot's body) but a pane, a splitter and its lamp's body. `from` is where its light comes from (in
 * the body's frame) and `slit` the part drawn glowing there. `target` is the shape its cut must be (convex pieces, as a
 * screen's), judged by shape and turn but not by where in the sheet it lies, and painted on `plaque`, centred.
 */
export interface SheetDef extends PanelDef {
  id: string;
  from: Vec3;
  slit: number;
  color: string;
  target: Point2[][];
  plaque?: PanelDef;
}

// --- electric circuits (see circuit.ts) ---

/** What a metal part is made of. Every metal conducts; iron is also pulled by an electromagnet. */
export type Metal = 'brass' | 'copper' | 'tin' | 'iron';

/** One end of a wire: a point on a body (world coordinates where the room builds it) and the metal part it is on. */
export interface WireEnd {
  body: string;
  at: Vec3;
  /** The part's index in the body, or -1 when no metal part is near the point. */
  part: number;
}

/** A flexible insulated wire joining two metal parts electrically. It is drawn sagging and pulls on nothing. */
export interface WireDef {
  id: string;
  from: WireEnd;
  to: WireEnd;
  /** How long it is: how far apart its ends can go. */
  length: number;
  color: string;
}

/**
 * A device with two terminals, each a metal part of its body that conducts apart from the rest of it: a cell (`volts`
 * behind its internal resistance), a bulb, a motor driving a hinge, an electromagnet, or a light cell (`ohms` while a
 * beam lights it, and all but open dark). Current is counted from terminal a to terminal b; a cell's a is its + end.
 */
export interface DeviceDef {
  /** The device's body. */
  id: string;
  kind: 'cell' | 'bulb' | 'motor' | 'magnet' | 'photocell';
  /** Indices of the two terminal parts in the body. */
  terminals: [number, number];
  /** A cell's voltage; what anything else is rated at, the voltage that runs it in full. */
  volts: number;
  ohms: number;
  /**
   * A bulb: its glass (a part index), which glows, and the share of its rated power at which it counts as lit; and
   * whether a goal wants it lit, which draws a ring round its glass in the goal's colour, pale until it counts as lit.
   */
  glass?: number;
  litAt?: number;
  goal?: boolean;
  /** A motor: the hinge it turns, its speed there (radians a second) and the torque it stalls at (N·m), at its volts. */
  joint?: string;
  speed?: number;
  torque?: number;
  /** An electromagnet: its pole (a part index), its pull at the pole's face (N) at its volts, and how far it reaches (m). */
  pole?: number;
  pull?: number;
  reach?: number;
}

export interface ElectricDef {
  wires: WireDef[];
  devices: DeviceDef[];
}

export interface Dressing {
  rug: boolean;
  plants: boolean;
}

/** How hard the physics engine works each step to settle contacts and joints. */
export interface Physics {
  /** Passes the engine's solver makes each step. */
  solverIterations: number;
  /** Times it goes over every contact and joint within each pass. */
  pgsIterations: number;
}

/**
 * A room's own reach for the robot (RoomFile.reach): the space it clicks, takes, puts down and pushes in, an upright
 * cylinder round the line through its feet, `out` metres round it and from a little below its feet (REACH_BELOW, 5 cm)
 * to `up` metres above them, as a body that bends down and stretches up. A part or a piece is in reach if any of its
 * solid parts comes into that space; a piece put down, if it does where it would rest.
 */
export interface Reach {
  out: number;
  up: number;
}

export interface RoomDesc {
  id: string;
  /** Which of the room's variants this is (an index; 0 for a room without variants). */
  variant: number;
  title: string;
  group: string;
  goal: string;
  /** In a tutorial room, what to do and how, shown to a person in the goal's place (RoomFile.lesson): never an agent's. */
  lesson?: string;
  /** Optional words about the parts, shown with the goal. */
  notes?: string;
  palette: string;
  size: Vec3;
  spawn: { at: [number, number]; look: Vec3 };
  bodies: BodyDef[];
  joints: JointDef[];
  couples: CoupleDef[];
  handles: HandleDef[];
  emitters: EmitterDef[];
  receivers: ReceiverDef[];
  outlines: OutlineDef[];
  zones: ZoneDef[];
  indicators: IndicatorDef[];
  cables: CableDef[];
  seats: SeatDef[];
  belts: BeltDef[];
  /** Hydraulic cylinders, reservoirs and the lines between them (src/core/hydraulics.ts). */
  hydraulics: HydraulicsDef;
  checks: Check[];
  /**
   * Each zone the goal wants a body in (a zone's `holds` given to `r.goal`, or within `all`), and the body: one in its
   * zone stands where the goal has it wherever in the zone it is, so a hint takes it for where the solution has it,
   * there too (a ball in a tray, 1.9 m along from where the solution's rolled: Gravity frame).
   */
  goalZones?: { zone: string; body: string }[];
  dressing: Dressing;
  /** Shear pins. */
  pins: PinDef[];
  /** Universal joints (gearing.ts). */
  cardans: CardanDef[];
  /** Wires and electric devices; empty in a room without circuits. */
  electric: ElectricDef;
  /** Mirrors and splitters show the room reflected in them; false draws every one a plain pale panel. */
  reflections: boolean;
  /** Tanks and pipes, in a room that has water. */
  water?: { tanks: TankDef[]; pipes: PipeDef[] };
  /** Lamps, the screens their shadows fall on and sheets of light, in a room that has any of them (shadows.ts). */
  shadows?: { lamps: LampDef[]; screens: ScreenDef[]; sheets: SheetDef[] };
  /** Fuses (see fire.ts); empty in most rooms. */
  fuses: FuseDef[];
  physics: Physics;
  /**
   * The player's robot is a body the room feels (see body.ts): it has weight, stands on things and rides them, pushes
   * what it walks into, and stops beams. False in a room where it is only drawn.
   */
  body: boolean;
  /**
   * In a room with a body, the player's heading turns with what the robot stands on, by as much as that turns about the
   * vertical, step by step (see Sim.turnedByRide). False elsewhere, where riding a turntable carries the robot round
   * but leaves it facing as it faced.
   */
  turnsWithRide: boolean;
  /**
   * In a room with a body, the robot's reach where the room gives one of its own (RoomFile.reach): the room refuses a
   * click, take, put or push beyond it (see Sim.inReach). Absent elsewhere, where the player reaches REACH (8 m) from
   * wherever it stands.
   */
  reach?: Reach;
  /**
   * The length of the room's shortest route, in metres, where the room gives one (RoomFile.route): what a player's
   * walking is scored against (SPL, see harness/README.md).
   */
  route?: number;
}

/** A goal condition, evaluated against the running simulation. */
export type Check = (sim: SimView) => boolean;

/** What a check may read. */
export interface SimView {
  position(body: string): Vec3;
  rotation(body: string): [number, number, number, number];
  jointPosition(joint: string): number;
  lit(receiver: string): boolean;
  held(): string | null;
  insideOutline(outline: string): boolean;
  inZone(body: string, zone: string): boolean;
  /** The body sitting in a seat, or null. */
  seated(seat: string): string | null;
  /** A part with a strength has broken (a joint, rope, cable or pin) or shattered (a brittle body). */
  broken(id: string): boolean;
  /** How brightly a bulb glows: the power in it as a share of its rated power (0 dark, 1 full). */
  glow(bulb: string): number;
  /** A body that burns has a part alight, a fuse is burning, or a rope is burning, not yet through (see fire.ts). */
  alight(id: string): boolean;
  /** Every part of a body that burns has burnt out, a fuse has burnt along its whole length, or a rope through. */
  burnt(id: string): boolean;
  /** The litres of water in a tank, and the height its surface stands at. */
  litres(tank: string): number;
  waterLevel(tank: string): number;
  /**
   * In a room with a body (see body.ts): where its feet are, and the body whose part it stands on (null: the room's
   * floor, or nothing); else null.
   */
  standing(): { at: Vec3; on: string | null } | null;
  /**
   * How a screen's shadow, or a sheet of light's cut, lies on its shape (see shadows.ts): how much of the shape it covers,
   * and how much of it falls outside the shape, each as a share of the shape's area.
   */
  overlap({ id }: { id: string }): { cover: number; spill: number };
}

/** One step of a recorded solution, by part name. Used to replay a room headlessly. */
export type SolutionStep =
  | { click: string; times: number }
  | { take: string }
  /** `rot` turns the carried piece to that rotation (degrees, as a body's) first; `yaw` then turns it about the vertical. */
  | { put: string; at: Vec3; yaw?: number; rot?: Vec3 }
  /** Put it down on top of another body, at an offset (x, z) from that body's centre. */
  | { put: string; on: string; offset?: [number, number]; yaw?: number; rot?: Vec3 }
  | { nudge: string; by: Vec3 }
  /** Carrying a tool, standing at (x, z), aim at a point and push with it (a jab) or pull (a hook); `long` is Shift. */
  | { jab: string; stand: [number, number]; at: Vec3; long?: boolean }
  | { hook: string; stand: [number, number]; at: Vec3; long?: boolean }
  /** In a room with a body (see body.ts): walk straight to the point (x, z), and stand there. */
  | { walk: [number, number] }
  | { wait: number };
