//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The drawn room: one group per body, synced from the simulation every frame.

import * as THREE from 'three';
import type { Sim } from '../core/sim.ts';
import type { BodyDef, OutlineDef, PartDef, RoomDesc } from '../core/types.ts';
import { add, cross, dot, length, quatAxisAngle, quatConj, quatFromEuler, rotate, scale, sub, type Quat, type Vec3 } from '../core/math.ts';
import { boundPoints, buildBounds } from '../core/bounds.ts';
import { solidOf } from '../core/gearing.ts';
import { coilGeometry, creaseGeometry, geometryOf } from './shapes.ts';
import { buildHandle } from './handles.ts';
import { buildShell } from './shell.ts';
import { layerFlushFaces, setLayer } from './layers.ts';
import { buildFigure, stillAt, type Help, type Shown, type Stance } from './figure.ts';
import { EYE } from '../core/tools.ts';
import { buildBalloons } from './balloons.ts';
import { buildBreakage, cordWidth } from './breaking.ts';
import { creasesOf } from './orient.ts';
import { buildCardans } from './gearing.ts';
import { buildCircuitView, METAL_COLOURS } from './circuit.ts';
import { buildMirrors } from './mirrors.ts';
import { boundsOf, GLASS_EDGE, glassMaterial } from './glass.ts';
import { buildWater } from './water.ts';
import { atLeastPixelsWide } from './ropes.ts';
import { buildBelts, wheelGeometry } from './belts.ts';
import { buildHeldTool } from './tools.ts';
import { buildHydraulics } from './hydraulics.ts';
import { buildShadows } from './shadows.ts';
import { buildFire } from './fire.ts';
import { buildSteady } from './steady.ts';
import { buildDrumCoils } from './drums.ts';
import { CONTACT_OUTLINE, OUTLINE_INK, colourIn, outlineOf, paletteById, shade, toonRamp, type Palette } from './style.ts';

/**
 * Whether the body's hand comes up as the player, or an agent, takes, works or puts something (see View.reach): off, so
 * that a click moves nothing of the robot but what it carries or works.
 */
export const HAND_REACHES = false;

/**
 * What a hint lights: a part's handle, a piece, or where a piece goes, drawn as a lit copy of it there; or, in a room
 * with a body, where to stand, drawn as a lit ring round the feet there. For a stroke of a tool, where to stand for it,
 * and where to put the crosshair (`aim`), drawn as a small lit ring and dot over everything, facing the eye; or, at a
 * piece hidden in murky water, where the stroke goes into the water (`intoWater`), drawn as a small lit ring on it there.
 */
export interface Lit { handle?: string; body?: string; put?: { body: string; at: Vec3; rot: Quat }; stand?: Vec3; aim?: Vec3; intoWater?: Vec3 }

export interface View {
  scene: THREE.Scene;
  /** Meshes that resolve to a body or a handle when clicked. */
  pickables: THREE.Object3D[];
  /** Everything the crosshair stops on: pickables and the room itself. */
  surfaces: THREE.Object3D[];
  obstacles: { x: number; z: number; r: number }[];
  palette: Palette;
  update(sim: Sim, dt: number): void;
  /**
   * Where the carried piece would land (`ok`), or where it is aimed but cannot go (drawn red), or null: nowhere to
   * draw it (the crosshair is on nothing, or it would be in the player's face). A coil going into a spring seat is
   * drawn at the `length` it would be squeezed to there.
   */
  setPreview(pose: { at: Vec3; rot: Quat; surface: Vec3; ok: boolean; length?: number } | null): void;
  /** Flash the carried piece red: putting it down was refused. */
  flashPreview(): void;
  /** Carrying a tool, where it is held in the hand (see view/tools.ts); null carrying anything else. */
  setTool(pose: { at: Vec3; rot: Quat } | null): void;
  /**
   * What a click would work, lit as the crosshair is on it; `held`, a part held, being dragged (see Player.grab), lit
   * whatever a hint has done since.
   */
  setHover(target: { body?: string; handle?: string; held?: boolean } | null): void;
  /** Light what a hint points at, pulsing in the hint's colour, or nothing. What the crosshair is on lights as ever. */
  setHint(lit: Lit | null): void;
  /** Where a hint says to click the part it lights, on the face there (see Player.pushSpot), or null for nowhere. */
  setHintSpot(spot: { at: Vec3; normal: Vec3 } | null): void;
  /** The box a body is drawn in, where it is drawn now (world coordinates), or null if it is drawn nowhere. */
  boxOf({ body }: { body: string }): { min: Vec3; max: Vec3 } | null;
  /**
   * Where the player's body stands, or null not to draw it. With `atEye` (the camera is at the eye, or too near it) all
   * of it but its head is drawn below the eye, its trunk and arms a little behind where they stand (see figure.ts), and
   * none of it while what the player aims at comes near its feet (FEET_CLEAR); only its ball while it celebrates, the
   * camera leaving its head; and all of it, where it stands, in mirrors.
   */
  setFigure(stance: Stance | null, atEye?: boolean): void;
  /**
   * The body holds a hand up, the one on the side of `at`, or both if `both`: the player took, worked or put something
   * there. Seen from its eye, it comes up into the lower part of the view, and stays while clicks come one after
   * another (see figure.ts). Nothing, while HAND_REACHES is off.
   */
  reach(at: Vec3, both: boolean): void;
  /** Hide the walls a camera at `at` has stood back through, so it sees into the room. */
  cutAway(at: THREE.Vector3): void;
  /**
   * Make ready to draw the room for a camera at `at`, after an update, as mirrors are drawn: the walls it has stood back
   * through cut away, and the robot drawn `whole`, or else as the update left it (from its eye, where it was set so).
   * For a view drawn beside another in one frame, as the theater's picture in picture is.
   */
  drawFor({ at, whole }: { at: THREE.Vector3; whole: boolean }): void;
  /**
   * The room is solved: drop the balloons around `around`, to be watched from `shot`, the camera at the end of its
   * move, as many as the person's `help` earns.
   */
  dropBalloons(shot: THREE.Camera, around: THREE.Vector3, help: Help): void;
  /**
   * Whether the robot standing as `stance` says has room to celebrate as its `cheer` says, from start to finish: its
   * ball, trunk, head and hands go no further into the machine, the walls, the ceiling or the plants than they would
   * bowing unaided and waving, which is what it does instead (standing there, turning round, with its cheer), and,
   * standing on something, its ball does not roll off it.
   */
  danceFits({ stance }: { stance: Stance }): boolean;
  /**
   * Burst the balloon a click along `ray` lands on, if one is in sight there, whether one burst. The robot takes no
   * notice, so that it never seems to be what bursts them.
   */
  popBalloon({ ray }: { ray: THREE.Ray }): boolean;
  /** Whether a click along `ray` would burst a balloon. */
  balloonAimedAt({ ray }: { ray: THREE.Ray }): boolean;
}

const RED = new THREE.Color('#c0202c');
/**
 * A lit receiver's disc but in the goal's colour (see ReceiverLook): a target a goal wants dark turns a warning red, the
 * red of a refusal, and one no goal reads a pale light, neither ever the goal's colour.
 */
const WARNING_LIT = `#${RED.getHexString()}`, SENSOR_LIT = '#fdf1c2';
/** A signal indicator's colours (see IndicatorLook): red until what it shows holds, green while it does. */
const SIGNAL_OFF = RED, SIGNAL_ON = new THREE.Color('#2fb350');
/** Flint, whatever colour a part of it is given: dark and glassy, so the stone that strikes is plain to see. */
const FLINT = '#3b3e46';
const WHITE = new THREE.Color('#ffffff');
/**
 * How solid glass is seen square on: a pane or vessel (role 'glass'), and a part that is clear so beams pass it. It is
 * more solid edge on, and streaked with light, so it shows where it is (see glass.ts).
 */
const GLASS_PANE = 0.2, GLASS_CLEAR = 0.16;
/**
 * A hint's colour, apart from a highlight's white, a refusal's red and the goal's colour; how fast it pulses (Hz); and
 * how far round what it lights its rim stands (metres), so it shows on a piece already near its colour.
 */
const HINT = new THREE.Color('#ffaa1e');
const HINT_RATE = 0.9, HINT_RIM = 0.018;
const hintRim = new THREE.MeshBasicMaterial({ color: HINT, side: THREE.BackSide, transparent: true });
/**
 * A room wider or deeper than this (metres) is a large one. In one, a hint's ring round where to stand grows with its
 * distance from the camera past this, so that across the room, or from above it, it shows as it does from this far: a
 * ring 73 cm across seen 25 m off is a sliver.
 */
const LARGE_ROOM = 12;
/**
 * Seen from the robot's eye, how near the upright through its feet what the player aims at may come (metres) before its
 * body below the eye is left out: from 1.6 m up, the ball (24 cm round) hides only what lies within 30 cm of the feet,
 * and its chest, drawn behind the eye, what lies behind them.
 */
const FEET_CLEAR = 0.35;
/** How long after the room is solved the balloons are let go (seconds): they come into view as the robot cheers. */
const BALLOONS_AFTER = 0.75;
/**
 * A dance tried out first (see danceFits): how often it is looked at (seconds), and how far into something the robot
 * may go and still be only touching it (metres).
 */
const REHEARSAL = 1 / 30, TOUCHING = 0.02;
/** How high off what it stands on the robot's ball may be and still be rolling on it, not in the air (metres). */
const UNDERFOOT = 0.1;

/**
 * The carried piece's ghost, drawn where it would land: its own colours (or red, where it cannot go) this much paler,
 * this opaque, and inked this far round (twice a loose piece's line, so it reads at a glance).
 */
const GHOST_PALE = 0.2, GHOST_OPACITY = 0.45, GHOST_LINE = 2 * CONTACT_OUTLINE;
const GHOST_RED = shade(`#${RED.getHexString()}`, GHOST_PALE);
// Drawn after everything else see-through, so the ghost's fill is there first to hide all of it but the rim.
const ghostInk = new THREE.MeshBasicMaterial({ color: OUTLINE_INK, side: THREE.BackSide, transparent: true });

/**
 * The most a goal outline's ghost is drawn larger than its body, across each size of each part (metres): 1.2 cm proud
 * all round, so that it shows round a body sitting in it. A ghost whose check is closer than that would look is drawn
 * closer (ghostGrowth).
 */
export const GHOST_GROWTH = 0.024;
/**
 * And the least (metres): a millimetre proud, however close the check. A millimetre is about a pixel of the agent's
 * frame from half a metre, about as near as the robot's eye comes to a goal, and less from further, so room within it
 * that the check refuses cannot be seen. Closer, a ghost would show no less, and would lose what it shows: a face a hair
 * proud of the body's own falls within the layer's offset (setLayer) where it is seen at a slant, and drops behind the
 * body's face there, so the tint over a body sitting in its ghost comes and goes across its faces (a ghost 0.15 mm proud
 * does so on Lift table at the dock's table, seen from a metre). Two checks ask for closer: Belfry winch's bell's height,
 * judged to half a millimetre, and Plank on sprung pads' plank's roll about its length, judged to half a degree; and
 * Crankshaft and flywheel's red spoke's twist about its own length, which the room sets aside with a `ghost` of its own.
 */
export const GHOST_LEAST = 0.002;

/**
 * A solid part as allowedGrowth judges its ghost, in its body's frame: a ball, a round part (a cylinder, gear or worm)
 * about its axis, or a box; with the points of it that reach furthest when it is moved, a box's corners, a round part's
 * rims, a ball's surface where its axes and their diagonals meet it. A wedge or a hull is judged by its own corners, but
 * its ghost by its bounds grown as a box's are: its own ghost, its shape grown about the middle of its bounds, lies
 * within that, so a corner out of the larger ghost is out of its own.
 */
type GhostPiece = { centre: Vec3; reach: number; points: Vec3[] } & (
  | { kind: 'ball'; radius: number }
  | { kind: 'round'; axis: Vec3; radius: number; half: number }
  | { kind: 'box'; axes: Vec3[]; half: Vec3 }
);

const UNIT_AXES: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** Points round each of a round part's rims that allowedGrowth moves (see GhostPiece). */
const RIM_POINTS = 48;
/** Directions sideways that allowedGrowth moves a body in, round the compass. */
const SIDEWAYS = 32;

function ghostPieces({ body }: { body: BodyDef }): GhostPiece[] {
  return body.parts.filter((part) => !part.visualOnly).map((part): GhostPiece => {
    const turn = quatFromEuler(part.rot), axes = UNIT_AXES.map((axis) => rotate(turn, axis));
    const inBody = (point: Vec3) => add(part.at, rotate(turn, point));
    const solid = solidOf(part.shape);
    if (solid.kind === 'ball') {
      const points = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => [x, y, z] as Vec3)))
        .filter((way) => length(way) > 0).map((way) => add(part.at, scale(way, solid.radius / length(way))));
      return { kind: 'ball', centre: part.at, radius: solid.radius, reach: solid.radius, points };
    }
    if (solid.kind === 'cylinder' || solid.kind === 'gear') {
      const half = solid.height / 2;
      const points = Array.from({ length: RIM_POINTS }, (_, i) => (2 * Math.PI * i) / RIM_POINTS).flatMap((round) =>
        [-half, half].map((end) => inBody([solid.radius * Math.cos(round), end, solid.radius * Math.sin(round)])));
      return { kind: 'round', centre: part.at, axis: axes[1], radius: solid.radius, half, reach: Math.hypot(solid.radius, half), points };
    }
    const corners = boundPoints(solid);
    const low = UNIT_AXES.map((_, i) => Math.min(...corners.map((corner) => corner[i])));
    const high = UNIT_AXES.map((_, i) => Math.max(...corners.map((corner) => corner[i])));
    const half = low.map((value, i) => (high[i] - value) / 2) as Vec3;
    return {
      kind: 'box', centre: inBody(low.map((value, i) => (value + high[i]) / 2) as Vec3), axes, half, reach: length(half),
      points: corners.map(inBody),
    };
  });
}

/** How far a point (in the body's frame) lies outside a piece: how much its ghost must stand proud to take it in. */
function outsideOf({ piece, point }: { piece: GhostPiece; point: Vec3 }): number {
  const offset = sub(point, piece.centre);
  if (piece.kind === 'ball') return length(offset) - piece.radius;
  if (piece.kind === 'box') return Math.max(...piece.axes.map((axis, k) => Math.abs(dot(offset, axis)) - piece.half[k]));
  const along = dot(offset, piece.axis);
  return Math.max(Math.abs(along) - piece.half, length(sub(offset, scale(piece.axis, along))) - piece.radius);
}

/**
 * The most a ghost may stand proud of its body (metres) and still show it moved by `move`: how far out of where the body
 * was its farthest point comes, a point that comes into where another part was showing nothing. Never more than `most`.
 */
function showsMove({ pieces, move, most }: { pieces: GhostPiece[]; move: (point: Vec3) => Vec3; most: number }): number {
  let out = 0;
  for (const piece of pieces) {
    for (const start of piece.points) {
      const point = move(start);
      let least = Math.min(most, outsideOf({ piece, point }));
      for (const other of pieces) {
        if (least <= out) break;
        // A point some way beyond a part's bounding ball lies outside the part, as outsideOf has it, by at least that
        // way over √3: such a part cannot take it in sooner.
        if (other === piece || length(sub(point, other.centre)) - other.reach >= Math.sqrt(3) * least) continue;
        least = Math.min(least, outsideOf({ piece: other, point }));
      }
      out = Math.max(out, least);
    }
  }
  return out;
}

/**
 * How much larger than its body an outline's ghost may be drawn, across each size of each part (metres), and show no
 * more room than its check allows, so that a body the check refuses never looks inside it; at most GHOST_GROWTH. Moved
 * just past what the check allows, a body should come out of its ghost somewhere: up or down by `vertical`, sideways by
 * `horizontal` whichever way (along a diagonal a box comes out across two faces at once, slowly), and turned by `angle`
 * either way about each of its axes, through its origin or the middle of its bounds. A turn brings a body out only as
 * far as its corners move across the faces they lie on, not as far as they move; and a turn the check does not judge,
 * or one no ghost could show (a round body's about its own axis), sets nothing.
 */
export function allowedGrowth({ body, outline }: { body: BodyDef; outline: OutlineDef }): number {
  const pieces = ghostPieces({ body });
  if (pieces.length === 0) return GHOST_GROWTH;
  const most = GHOST_GROWTH / 2;
  const unturn = quatConj(quatFromEuler(outline.rot));
  const shifts: Vec3[] = [[0, outline.vertical, 0], [0, -outline.vertical, 0], ...Array.from({ length: SIDEWAYS }, (_, i): Vec3 =>
    [outline.horizontal * Math.cos((2 * Math.PI * i) / SIDEWAYS), 0, outline.horizontal * Math.sin((2 * Math.PI * i) / SIDEWAYS)])];
  let proud = Math.min(most, ...shifts.map((seen) => {
    const shift = rotate(unturn, seen);
    return showsMove({ pieces, most, move: (point) => add(point, shift) });
  }));
  // The turns the check judges (as sim.ts's shapeTurns): none past a quarter turn, which every attitude is within; none
  // of a lone ball's at the origin; of a lone round part there, only those that tip its axis, all alike.
  const solid = body.parts.filter((part) => !part.visualOnly);
  const lone = solid.length === 1 && length(solid[0].at) <= 0.001 ? pieces[0] : null;
  const tip = lone?.kind === 'round' ? cross(lone.axis, Math.abs(lone.axis[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]) : null;
  const judged = outline.angle >= 90 || lone?.kind === 'ball' ? [] : tip ? [scale(tip, 1 / length(tip))] : UNIT_AXES;
  const { min, max } = buildBounds({ ...body, at: [0, 0, 0], rot: [0, 0, 0] });
  const pivots: Vec3[] = [[0, 0, 0], scale(add(min, max), 0.5)];
  const radians = (outline.angle * Math.PI) / 180;
  for (const axis of judged) {
    const shown = Math.min(...pivots.flatMap((pivot) => [radians, -radians].map((amount) => {
      const turn = quatAxisAngle(axis, amount);
      return showsMove({ pieces, most, move: (point) => add(pivot, rotate(turn, sub(point, pivot))) });
    })));
    if (shown > 1e-6) proud = Math.min(proud, shown);
  }
  return 2 * proud;
}

/**
 * How much larger than its body an outline's ghost is drawn (metres): as the outline says (OutlineDef.ghost), or else as
 * much as its check allows (allowedGrowth), but never less than GHOST_LEAST.
 */
export function ghostGrowth({ body, outline }: { body: BodyDef; outline: OutlineDef }): number {
  return outline.ghost ?? Math.max(GHOST_LEAST, allowedGrowth({ body, outline }));
}

export function buildView(desc: RoomDesc): View {
  const palette = paletteById(desc.palette);
  const ramp = toonRamp();
  const materials = new Map<string, THREE.MeshToonMaterial>();
  const toon = (colour: string): THREE.MeshToonMaterial => {
    let m = materials.get(colour);
    if (!m) materials.set(colour, (m = new THREE.MeshToonMaterial({ color: colour, gradientMap: ramp })));
    return m;
  };

  const scene = new THREE.Scene();
  // Outside the room there is nothing: dark, so a camera stood back out through a wall sees the room lit in the dark.
  scene.background = new THREE.Color(shade(palette.wall, -0.82));
  const [w, h] = desc.size;
  scene.add(new THREE.AmbientLight(palette.light, palette.ambient));
  scene.add(new THREE.HemisphereLight(palette.wall, palette.floor, 0.45));
  const key = new THREE.DirectionalLight(palette.light, 1.25);
  key.position.set(2.6, h + 2.2, 3.4);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.5);
  rim.position.set(-2.8, 1.8, -3.0);
  scene.add(rim);

  // Mirrors show the room (see mirrors.ts). In one the room has all its walls, though the camera may have stood back
  // through one and had it cut away, and the player's robot shows, though the camera may be at its eye.
  const inside = new THREE.Vector3(0, h / 2, 0), cut = inside.clone();
  const mirrors = buildMirrors(desc, {
    enter: () => { shell.cutAway(inside); figure.drawn({ shown: 'whole' }); },
    leave: () => { shell.cutAway(cut); figure.drawn({ shown: figureShown }); },
  });

  const pickables: THREE.Object3D[] = [];
  const surfaces: THREE.Object3D[] = [];
  const groups = new Map<string, THREE.Group>();
  const meshesOf = new Map<string, THREE.Mesh[]>();
  const receiverDiscs = new Map<string, THREE.Mesh>();
  const receivers = new Set(desc.receivers.map((r) => r.body));
  /** Each receiver's disc's colour, lit, by its look; unlit, every disc is a darker shade of the fixed parts. */
  const litDiscs = new Map(desc.receivers.map((r) => [r.body, { goal: palette.goal, dark: WARNING_LIT, sensor: SENSOR_LIT }[r.look ?? 'goal']]));
  const unlitDisc = shade(palette.fixed, -0.18);
  const emitters = new Map(desc.emitters.map((e) => [e.body, e]));
  /** Coils, by their free length. */
  const springs = new Map(desc.bodies.filter((b) => b.spring).map((b) => [b.id, b.spring!.length]));
  const handleMaterial = toon(shade(palette.worked, -0.35));
  /** The faint line along a pane's or a vessel's edges, which shows glass is there (see partMesh). */
  const glassEdge = new THREE.LineBasicMaterial({ color: GLASS_EDGE, transparent: true, opacity: 0.7 });

  const colourOf = (b: BodyDef, p: PartDef, index: number): string => {
    const c = p.color;
    // Metal is always drawn as metal, whatever else it is given: what conducts is plain to see. So is flint.
    if (p.metal) return METAL_COLOURS[p.metal];
    if (p.flint) return FLINT;
    if (c !== undefined) return colourIn({ palette, colour: c });
    if (p.mirror) return '#dcecf4';
    if (receivers.has(b.id) && index === 0) return unlitDisc;
    if (emitters.has(b.id) && index === 0) return palette.accents[0];
    switch (b.role) {
      case 'fixed': return palette.fixed;
      case 'worked': return palette.worked;
      case 'loose': return palette.accents[2];
      case 'cargo': return palette.cargo;
      case 'glass': return palette.fixed;
    }
  };

  /** The middle of a body's glass, in the frame of its part `part`: the inside of a glass case is streakless (glass.ts). */
  const glassMiddle = ({ body, part }: { body: BodyDef; part: PartDef }): THREE.Vector3 => {
    const panes = body.parts.filter((q) => (body.role === 'glass' || q.clear) && !q.splitter);
    const middle = panes.reduce((sum, q) => sum.add(boundsOf({ shape: q.shape }).getCenter(new THREE.Vector3())
      .applyQuaternion(new THREE.Quaternion(...quatFromEuler(q.rot))).add(new THREE.Vector3(...q.at))), new THREE.Vector3())
      .divideScalar(panes.length);
    return middle.sub(new THREE.Vector3(...part.at)).applyQuaternion(new THREE.Quaternion(...quatFromEuler(part.rot)).invert());
  };

  const partMesh = (b: BodyDef, p: PartDef, index: number, ghost?: THREE.Material): THREE.Mesh => {
    const coil = b.spring && p.shape.kind === 'cylinder' ? p.shape : null;
    const geo = coil ? coilGeometry(coil.radius, coil.height, b.spring!.stiffness) : p.wheel ? wheelGeometry(p) : geometryOf(p.shape);
    const glass = b.role === 'glass' || p.clear || p.splitter;
    const mat = ghost ?? (p.splitter
      ? new THREE.MeshPhongMaterial({ color: '#9fd4ea', transparent: true, opacity: 0.6, depthWrite: false, shininess: 80 })
      : glass ? glassMaterial({ shape: p.shape, opacity: p.clear ? GLASS_CLEAR : GLASS_PANE, middle: glassMiddle({ body: b, part: p }) })
      // Unlit, in its colour alone: the same from every side, however it is turned (PartDef.unshaded).
      : p.unshaded ? new THREE.MeshBasicMaterial({ color: colourOf(b, p, index) })
      : toon(colourOf(b, p, index)).clone());
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...p.at);
    m.quaternion.set(...quatFromEuler(p.rot));
    if (coil) {
      // A coil is mostly gaps between its turns: the crosshair finds it as the solid cylinder it fills. Unlined, as a
      // spring between two bodies is.
      const solid = new THREE.Mesh(geometryOf(coil));
      m.raycast = (ray, hits) => {
        solid.matrixWorld.copy(m.matrixWorld);
        const found: THREE.Intersection[] = [];
        solid.raycast(ray, found);
        for (const f of found) hits.push({ ...f, object: m });
      };
    } else if (!ghost && !glass && !p.unlined) m.add(outlineOf(m, CONTACT_OUTLINE));
    // Glass has no outline, whose shell would show dark through it, but without one a pane all but vanishes (Deck
    // hatch's, Drop-off shaft's): it is edged along its creases instead, faintly. A splitter keeps its tint.
    else if (!ghost && glass && !p.splitter) {
      // A box's edges are rounded in steps too gentle to count as edges, so its lines are the plain box's.
      const edged = p.shape.kind === 'box' ? new THREE.BoxGeometry(...p.shape.size) : creaseGeometry(geo);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(edged, 30), glassEdge);
      edges.raycast = () => {};
      m.add(edges);
    }
    return m;
  };

  /** Everything drawn as part of the puzzle, so faces that lie flush can be told apart. */
  const layered: THREE.Mesh[] = [];
  for (const b of desc.bodies) {
    const g = new THREE.Group();
    // Where it starts, for finding flush faces; `update` moves it from then on.
    g.position.set(...b.at);
    g.quaternion.set(...quatFromEuler(b.rot));
    const meshes: THREE.Mesh[] = [];
    // An interior wall is drawn with the room's own walls, by the shell (see walls.ts).
    if (!b.wall) b.parts.forEach((p, i) => {
      const m = partMesh(b, p, i);
      m.userData.body = b.id;
      mirrors.dress(m, p);
      g.add(m);
      meshes.push(m);
      pickables.push(m);
      surfaces.push(m);
      layered.push(m);
      if (i === 0 && receivers.has(b.id)) receiverDiscs.set(b.id, m);
    });
    groups.set(b.id, g);
    meshesOf.set(b.id, meshes);
    scene.add(g);
  }

  /** Each handle's meshes, by its id: each handle has a material of its own, to be lit by itself. */
  const handleMeshes = new Map<string, THREE.Mesh[]>();
  for (const hd of desc.handles) {
    const hg = buildHandle(hd, handleMaterial.clone());
    groups.get(hd.body)!.add(hg);
    const meshes: THREE.Mesh[] = [];
    hg.traverse((o) => {
      if ((o as THREE.Mesh).isMesh && !o.userData.outline) {
        pickables.push(o);
        surfaces.push(o);
        layered.push(o as THREE.Mesh);
        meshes.push(o as THREE.Mesh);
      }
    });
    handleMeshes.set(hd.id, meshes);
  }
  /** Pieces the player can take, and the body each handle is on. */
  const takeable = new Set(desc.bodies.filter((b) => b.carry).map((b) => b.id));
  const handleBody = new Map(desc.handles.map((hd) => [hd.id, hd.body]));
  /** Whether two hover targets (a handle, or a part worked by clicking it) are the same. */
  const sameTarget = ({ a, b }: { a: { body?: string; handle?: string }; b: { body?: string; handle?: string } }): boolean =>
    a.handle === b.handle && a.body === b.body;
  /** Whether a hover target is on what a hint lights: its handle, the part that handle is on, or the part it lights. */
  const onLit = ({ target, lit }: { target: { body?: string; handle?: string }; lit: Lit }): boolean =>
    (target.handle !== undefined && target.handle === lit.handle)
    || (target.body !== undefined && (target.body === lit.body || (lit.handle !== undefined && target.body === handleBody.get(lit.handle))))
    || (target.handle !== undefined && lit.body !== undefined && handleBody.get(target.handle) === lit.body);
  scene.updateMatrixWorld(true);
  // The shell last, so its trim can be fitted round the fixed bodies standing against its walls.
  const shell = buildShell(desc, palette, toon);
  scene.add(shell.group);
  surfaces.push(...shell.surfaces);
  scene.updateMatrixWorld(true);
  layerFlushFaces([shell.group], layered);
  // Circuits: bulbs that glow and wires that sag (see circuit.ts).
  const circuit = buildCircuitView(desc, scene, meshesOf, toon, { goalColour: palette.goal });

  // Goal outlines: a translucent ghost of the body where it must end up. Named, for a picture to leave out.
  const ghostFill = new THREE.MeshBasicMaterial({ color: palette.goal, transparent: true, opacity: 0.26, depthWrite: false });
  // A layer back, so where a face of it lies on a body's (its own, once it sits there) the body shows.
  setLayer(ghostFill, -1);
  const ghostEdge = new THREE.LineBasicMaterial({ color: shade(palette.goal, -0.25) });
  for (const o of desc.outlines) {
    const b = desc.bodies.find((x) => x.id === o.body)!;
    const grow = ghostGrowth({ body: b, outline: o });
    const g = new THREE.Group();
    g.name = 'goal outline';
    g.position.set(...o.at);
    g.quaternion.set(...quatFromEuler(o.rot));
    b.parts.filter((p) => !p.visualOnly).forEach((p, i) => {
      const m = partMesh(b, p, i, ghostFill);
      m.raycast = () => {};
      // Larger than the body, so the outline still shows around a body sitting in it, by as much as its check allows
      // (ghostGrowth). It grows about the part's own centre, which for a hull need not be its origin, so the ghost wraps
      // the part where it is.
      m.geometry.computeBoundingBox();
      const size = new THREE.Vector3(), centre = new THREE.Vector3();
      m.geometry.boundingBox!.getSize(size);
      m.geometry.boundingBox!.getCenter(centre);
      m.scale.set((size.x + grow) / size.x, (size.y + grow) / size.y, (size.z + grow) / size.z);
      m.position.add(centre.multiply(new THREE.Vector3(1, 1, 1).sub(m.scale)).applyQuaternion(m.quaternion));
      // A box's edges are rounded in steps too gentle to count as edges, so its lines are the plain box's.
      const edged = p.shape.kind === 'box' ? new THREE.BoxGeometry(...p.shape.size) : creaseGeometry(m.geometry);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(edged, 30), ghostEdge);
      edges.raycast = () => {};
      m.add(edges);
      g.add(m);
    });
    scene.add(g);
  }

  for (const z of desc.zones) {
    if (z.look !== 'paint') continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(z.size[0], z.size[2]), new THREE.MeshBasicMaterial({ color: palette.goal, transparent: true, opacity: 0.5, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(z.at[0], z.at[1] - z.size[1] / 2 + 0.004, z.at[2]);
    m.raycast = () => {};
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), ghostEdge);
    edges.raycast = () => {};
    m.add(edges);
    scene.add(m);
  }

  // Indicators: a lamp in the goal's colour, pale as a goal's outline is until what it shows holds, and solid while it
  // does; or a signal, solid, red until it holds and green while it does, its rim inked as a part's outline is. Named,
  // for the tests to find.
  const signalRim = new THREE.LineBasicMaterial({ color: OUTLINE_INK });
  const indicatorLamps = desc.indicators.map((indicator) => {
    const signal = indicator.look === 'signal';
    const material = signal
      ? new THREE.MeshBasicMaterial({ color: SIGNAL_OFF })
      : new THREE.MeshBasicMaterial({ color: palette.goal, transparent: true, opacity: ghostFill.opacity, depthWrite: false });
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(indicator.radius, indicator.radius, 0.006, 40), material);
    lamp.position.set(...indicator.at);
    lamp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...indicator.facing).normalize());
    lamp.raycast = () => {};
    const rim = new THREE.LineSegments(new THREE.EdgesGeometry(lamp.geometry, 30), signal ? signalRim : ghostEdge);
    rim.raycast = () => {};
    lamp.add(rim);
    lamp.name = 'indicator';
    lamp.userData.indicator = indicator.id;
    scene.add(lamp);
    return { indicator, material };
  });

  // Universal joints: a yoke on each shaft, and the cross between them, turned to follow both (gearing.ts).
  const cardans = buildCardans(desc, groups, toon, (id) => { const b = desc.bodies.find((x) => x.id === id)!; return colourOf(b, b.parts[0], 0); });
  pickables.push(...cardans.meshes);
  surfaces.push(...cardans.meshes);

  // Ropes and cables end flush on the faces they are tied to: a layer back, the face shows. A straight run is never
  // drawn thinner than a couple of pixels, however far off (see ropes.ts); rope wound on a drum is drawn as it is.
  const coilMaterial = toon('#4a3a2c');
  setLayer(coilMaterial, -1);
  const ropeMaterial = atLeastPixelsWide({ material: coilMaterial.clone() });

  // Bodies that only tremble in place, drawn still; and what is drawn between bodies drawn with them.
  const steady = buildSteady(desc);

  // Springs and ropes, redrawn between their ends every frame.
  const tethers = desc.joints.filter((j) => j.kind === 'spring' || j.kind === 'rope').map((j) => {
    let geo: THREE.BufferGeometry;
    if (j.kind === 'spring') {
      const pts: THREE.Vector3[] = [];
      const turns = 9, n = 180, r = 0.035;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        pts.push(new THREE.Vector3(Math.cos(t * turns * 2 * Math.PI) * r, t, Math.sin(t * turns * 2 * Math.PI) * r));
      }
      geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.006, 6, false);
    } else {
      geo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0);
    }
    const m = new THREE.Mesh(geo, j.kind === 'spring' ? toon('#8c8f94') : ropeMaterial);
    m.raycast = () => {};
    scene.add(m);
    return { id: j.id, bodies: [j.a, j.b], mesh: m, hangs: false };
  });

  // Cables: a run of strands through their points, redrawn every frame. A slack strand sags, so a line that is not
  // pulling shows it: each is drawn in straight pieces, all but the first hidden while it is taut.
  const PIECES = 8;
  /** The deepest a slack strand sags, as a share of its span: enough to tell it from a taut one, no more. */
  const SAG = 0.1;
  const strandGeo = new THREE.CylinderGeometry(0.01, 0.01, 1, 8).translate(0, 0.5, 0);
  /** How far a sagging strand keeps from whatever it hangs over: its thickness and a hair. */
  const ROPE = 0.012;
  const SAG_SAMPLES = 16;
  /** How quickly a drawn strand comes to the depth it sags to: drawing taut, and falling slack (seconds). */
  const TAUTEN = 0.05, SLACKEN = 0.2;
  /**
   * How deep a strand from a to b, sagging along `bow`, may sag (up to d) and stay clear of every solid part it hangs
   * over: the floor, a ramp, an edge. So a slack rope lies on what is under it rather than through it.
   */
  const clearSag = (sim: Sim, a: THREE.Vector3, b: THREE.Vector3, bow: THREE.Vector3, d: number): number => {
    const dir: Vec3 = [bow.x, bow.y, bow.z];
    for (let k = 1; k < SAG_SAMPLES; k++) {
      const t = k / SAG_SAMPLES, depth = 4 * t * (1 - t), p = a.clone().lerp(b, t);
      const free = sim.clearAlong([p.x, p.y, p.z], dir, d * depth + ROPE);
      d = Math.min(d, Math.max(0, free - ROPE) / depth);
    }
    return d;
  };
  /**
   * How deep each strand of a cable drawn through `path` sags, and which way. The cable's slack (less a centimetre a
   * taut cable can be short by) is shared among its open spans by length: not the short chords round a pulley's rim. A
   * cable that is only drawn (given length so that it never pulls) is drawn straight. `longer` is how much longer the
   * path is drawn than the simulation runs it (an end drawn leaving its drum elsewhere, see drums.ts), which is no slack.
   */
  const strandSags = ({ sim, cable, path, longer = 0 }: { sim: Sim; cable: { id: string; straight: boolean; bows: THREE.Vector3[]; aside: (THREE.Vector3 | null)[] }; path: THREE.Vector3[]; longer?: number }) => {
    const spans = path.slice(1).map((q, i) => path[i].distanceTo(q));
    const open = spans.reduce((t, s) => t + (s > 0.1 ? s : 0), 0);
    const slack = cable.straight ? 0 : sim.cableLength(cable.id) - (spans.reduce((t, s) => t + s, 0) - longer) - 0.01;
    return spans.map((s, i) => {
      const a = path[i], b = path[i + 1], bow = cable.bows[i].clone();
      const extra = slack > 0 && s > 0.1 ? (slack * s) / open : 0;
      // A shallow curve over a span s that sags by d is longer by 8d²/3s; but it sags gently, never past SAG of s.
      let d = Math.min(Math.sqrt((3 * s * extra) / 8), SAG * s);
      let aside: THREE.Vector3 | null = null;
      if (d > 1e-3) {
        // Down, across the strand; or, near straight down, the side it last sagged to.
        const u = b.clone().sub(a).divideScalar(s);
        const down = new THREE.Vector3(0, -1, 0).addScaledVector(u, u.y);
        const across = (way: THREE.Vector3) => {
          const side = way.clone().addScaledVector(u, -way.dot(u));
          return side.lengthSq() > 1e-6 ? side.normalize() : null;
        };
        const sideways = (way: THREE.Vector3) => {
          const side = (across(way) ?? way.clone()).multiplyScalar(Math.max(0, 1 - down.length() / 0.3)).add(down);
          return side.lengthSq() > 1e-6 ? side.normalize() : null;
        };
        // Never through what it hangs over. A strand near upright that something stands close beside sags to a side
        // with plenty of room instead, and keeps to that side as long as there is room there: hanging by a part that
        // rocks a hair, it would otherwise touch and clear it by turns, and flick between straight and sagging.
        const kept = down.length() < 0.3 && cable.aside[i] ? across(cable.aside[i]!) : null;
        const keptRoom = kept ? clearSag(sim, a, b, kept, d) : 0;
        if (kept && keptRoom >= d / 2) {
          bow.copy(kept);
          aside = cable.aside[i];
          d = keptRoom;
        } else {
          bow.copy(sideways(bow) ?? bow);
          let room = clearSag(sim, a, b, bow, d);
          if (down.length() < 0.3 && room < d / 2) {
            const square = new THREE.Vector3().crossVectors(u, bow);
            for (const way of [bow.clone().negate(), square, square.clone().negate()]) {
              const side = across(way);
              const there = side ? clearSag(sim, a, b, side, d) : 0;
              if (side && there >= 0.75 * d && there > 1.5 * room) { room = there; bow.copy(side); aside = side; }
            }
          }
          d = room;
        }
      }
      return { depth: d, bow, aside };
    });
  };
  const cables = desc.cables.map((c) => {
    const strands = c.points.slice(1).map(() => Array.from({ length: PIECES }, () => {
      const m = new THREE.Mesh(strandGeo, ropeMaterial);
      m.raycast = () => {};
      scene.add(m);
      return m;
    }));
    // The side each strand last sagged to: one hanging straight down has no down across it, and keeps to that side.
    // And the side one sags to while something close beside stops it sagging where it would, if it does.
    const bows = strands.map(() => new THREE.Vector3(1, 0, 0));
    const aside = strands.map((): THREE.Vector3 | null => null);
    // A cord that breaks is drawn thinner the weaker it is (see breaking.ts).
    const over = c.points.map((p) => p.over ?? false);
    // Where each point stands: an edge (`over`) is on the room or a fixed body, so it stays there.
    const builtAt = c.points.map((p) => new THREE.Vector3(...p.at));
    // How deep each strand is drawn sagging now: none yet, until it is first drawn.
    const depths = strands.map(() => -1);
    return { id: c.id, bodies: c.points.map((p) => p.body), over, builtAt, strands, bows, aside, depths, straight: c.straight ?? false, width: cordWidth(c) };
  });

  // Cable wound on its drums, so a winch shows each click it takes (see drums.ts).
  const drumCoils = buildDrumCoils({ desc, groups, material: coilMaterial, widthOf: cordWidth });

  // Parts that break: pins, the pieces that come off, a snapped cord's loose ends (see breaking.ts).
  const breakage = buildBreakage(desc, scene, { groups, meshesOf, rope: ropeMaterial, toon });
  // Water, pipes and streams, in a room that has any.
  const water = buildWater(desc);
  if (water) scene.add(water.group);
  // Murky water stops the crosshair, as a pane does; clear water it passes through.
  surfaces.push(...(water?.surfaces ?? []));
  // Belts and chains, laid round their pulleys every frame (see belts.ts).
  const belts = buildBelts(desc, palette);
  scene.add(belts.group);
  // Hydraulics: the fluid in the cylinders and reservoirs, the pipes and their valves (none in most rooms).
  const hydraulics = buildHydraulics(desc, toon);
  if (hydraulics) scene.add(hydraulics.group);
  // Lamps, the shadows on their screens and the cuts sheets of light make (none in most rooms).
  const light = buildShadows({ desc, palette, meshesOf });
  if (light) scene.add(light.group);
  // Fire: sparks, flames and their glow, parts charred, and fuses (none in most rooms).
  const fire = buildFire({ desc, meshesOf });
  if (fire) scene.add(fire.group);

  const beamMaterial = new THREE.MeshBasicMaterial({ color: '#ff5a3c' });
  const beamGeo = new THREE.CylinderGeometry(0.011, 0.011, 1, 8).translate(0, 0.5, 0);
  const beamPool: THREE.Mesh[] = [];
  const beamGroup = new THREE.Group();
  scene.add(beamGroup);
  /** Where each beam's corners were last drawn; and how far one moves to go straight to where it is (metres), or else how much of the way it goes. */
  let beamCorners: THREE.Vector3[][] = [];
  const BEAM_HAIR = 0.003, BEAM_EASE = 0.12;

  // The carried piece, drawn where it would land, or red where it is aimed but cannot go: a ghost of it, its own
  // colours paled and see-through inside a crisp ink line, so that even a still frame never shows it as a piece
  // already standing there. Toon shaded in its own colours and inked thick round its rim, it is not mistaken for a
  // goal's outline, which is flat and fainter, all in the goal colour, its edges lined thin in a darker shade of it.
  let previewFor: string | null = null;
  /** What is seated on the carried tool the ghost was made with (see Sim.joinedTo), so it is made again if that changes. */
  let previewSeated = '[]';
  let previewMeshes: THREE.Mesh[] = [];
  /** Whether `setPreview` last gave it somewhere to be drawn, and whether red. */
  let previewShown = false;
  let red = false;
  let refusedFor = 0;
  const preview = new THREE.Group();
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.18, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.raycast = () => {};
  // Layers forward: it lies a few millimetres over the surface it is put on, as flat things laid there do (the rug).
  setLayer(shadow.material, 2);
  const dropLine = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25 }));
  dropLine.raycast = () => {};
  scene.add(preview, shadow, dropLine);

  // The carried tool, drawn in the hand while it is not out on a stroke.
  const inHand = buildHeldTool(desc, (id) => { const b = desc.bodies.find((x) => x.id === id)!; return b.parts.map((p, i) => partMesh(b, p, i)); });
  let toolPose: { at: Vec3; rot: Quat } | null = null;
  scene.add(inHand.group);

  const figure = buildFigure(toon, { unshaded: !!desc.turnsWithRide });
  let stance: Stance | null = null;
  /**
   * The camera is at the robot's eye, or too near it; and how much of it is drawn but in mirrors (see figure.ts): all
   * of it but its head, its trunk and arms a little behind where they stand; none of it, while what the player aims at
   * comes near its feet (see aimedNearFeet); and only its ball as the camera leaves its head, the room solved.
   */
  let fromEye = false, figureShown: Shown = 'whole';
  /**
   * Whether what the player aims at from the robot's eye, the crosshair's point or a pale copy of a piece (the carried
   * piece's, or a hint's), comes within FEET_CLEAR of the upright through its feet, below its eye: the ball or the
   * chest drawn there could stand in front of it. A plank 90 cm long aimed into a seat on the floor 60 cm ahead has its
   * near end behind the ball, and a crate 40 cm across 40 cm ahead its near corners.
   */
  const aimedNearFeet = ({ at }: { at: Stance }): boolean => {
    const feet = at.y ?? 0;
    const near = ({ box }: { box: THREE.Box3 }) => box.min.y < feet + EYE && Math.hypot(
      Math.max(box.min.x - at.x, 0, at.x - box.max.x), Math.max(box.min.z - at.z, 0, at.z - box.max.z)) < FEET_CLEAR;
    const copies = [preview, hintGhost].filter((copy) => copy.visible && copy.children.length);
    return (at.target !== undefined && near({ box: new THREE.Box3().setFromPoints([new THREE.Vector3(...at.target)]) }))
      || copies.some((copy) => near({ box: new THREE.Box3().setFromObject(copy) }));
  };
  scene.add(figure.group);

  const balloons = buildBalloons(desc, palette, toon);
  scene.add(balloons.group);
  const solids = [...[...meshesOf.values()].flat(), ...shell.pieces];
  // The plants in their pots, for balloons to bounce off.
  const plants = shell.obstacles.map((o) => ({ at: new THREE.Vector3(o.x, 0.42, o.z), r: 0.24 }));
  // A second robot, never drawn, that a dance is tried out on first, to see that the robot has room for it.
  const understudy = buildFigure(toon);

  /**
   * What the robot, standing as `stance` says, goes into as it celebrates as its `cheer` says, from start to finish:
   * which of its spheres (ball, trunk, head, hands) into which of the parts, the walls, the ceiling and the plants, each
   * as `sphere:obstacle`, and how far at most (metres). Standing on something, not the floor, how far its ball goes
   * from where it stands to where nothing is under it, as `0:underfoot`: a dance that travels must not roll off. A
   * dance is tried out on the understudy, never on the robot drawn.
   */
  const rehearse = ({ stance }: { stance: Stance }): Map<string, number> => {
    const [w, h, d] = desc.size;
    type Ball = { at: THREE.Vector3; r: number };
    const local = new THREE.Vector3(), nearest = new THREE.Vector3();
    // Each part as a box in its own frame; the walls and the ceiling; and the plants.
    const parts = solids.filter((m) => m.parent!.visible).map((m) => {
      m.updateWorldMatrix(true, false);
      const box = m.geometry.boundingBox ?? (m.geometry.computeBoundingBox(), m.geometry.boundingBox!);
      return { box, inverse: m.matrixWorld.clone().invert() };
    });
    // How far a sphere goes into each.
    const obstacles: ((ball: Ball) => number)[] = [
      ...parts.map(({ box, inverse }) => (ball: Ball) => {
        local.copy(ball.at).applyMatrix4(inverse);
        return ball.r - local.distanceTo(nearest.copy(local).clamp(box.min, box.max));
      }),
      (ball) => Math.abs(ball.at.x) + ball.r - w / 2,
      (ball) => Math.abs(ball.at.z) + ball.r - d / 2,
      (ball) => ball.at.y + ball.r - h,
      ...plants.map((plant) => (ball: Ball) => ball.r + plant.r - ball.at.distanceTo(plant.at)),
    ];
    const { cheer, ...standing } = stance;
    const hits = new Map<string, number>();
    const feet = standing.y ?? 0, below = new THREE.Vector3();
    const underfoot = (at: THREE.Vector3) => feet < TOUCHING
      || parts.some(({ box, inverse }) => box.containsPoint(below.set(at.x, feet - TOUCHING, at.z).applyMatrix4(inverse)));
    const look = (balls: Ball[]) => {
      balls.forEach((ball, i) => obstacles.forEach((into, j) => {
        const depth = into(ball), pair = `${i}:${j}`;
        if (depth > TOUCHING) hits.set(pair, Math.max(depth, hits.get(pair) ?? 0));
      }));
      // Its ball, down where it stands rather than up in a hop.
      const ball = balls[0], strayed = Math.hypot(ball.at.x - standing.x, ball.at.z - standing.z);
      if (ball.at.y - ball.r < feet + UNDERFOOT && strayed > TOUCHING && !underfoot(ball.at)) hits.set('0:underfoot', Math.max(strayed, hits.get('0:underfoot') ?? 0));
    };
    // Standing still first, which also puts it back from any rehearsal before.
    understudy.pose(standing, 0);
    look(understudy.spheres());
    for (let t = 0; t <= stillAt(cheer!) + 1e-9; t += REHEARSAL) {
      understudy.pose({ ...standing, cheer: { ...cheer!, t } }, t === 0 ? 0 : REHEARSAL);
      look(understudy.spheres());
    }
    return hits;
  };
  /** What bowing goes into, standing as last asked (see danceFits), kept for each dance tried there in turn. */
  let bowed: { asked: string; hits: Map<string, number> } | null = null;

  let hover: { body?: string; handle?: string; held?: boolean } | null = null;
  /** The hover target the crosshair was on when a hint moved off that part: it does not glow until the crosshair leaves. */
  let left: { body?: string; handle?: string } | null = null;
  let hint: Lit | null = null;
  /** Seconds the hint has been up, for its pulse. */
  let hintFor = 0;
  // Where a hint puts a piece: a ghost of it, as the carried piece's is, but in the hint's colour.
  const hintGhost = new THREE.Group();
  let hintGhostFor: string | null = null;
  let hintGhostSeated = '[]';
  let hintGhostMeshes: THREE.Mesh[] = [];
  scene.add(hintGhost);
  // Where a hint says to stand: a ring round the feet there, as wide as the robot's ball and a hand more.
  const large = Math.max(desc.size[0], desc.size[2]) > LARGE_ROOM;
  const standRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 8, 48), new THREE.MeshBasicMaterial({ color: HINT, transparent: true, depthWrite: false }));
  standRing.rotation.x = -Math.PI / 2;
  standRing.visible = false;
  scene.add(standRing);
  // Where a hint says to put a tool into murky water: a ring on the water there, about as wide as a hand.
  const intoWaterRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 32), standRing.material);
  intoWaterRing.rotation.x = -Math.PI / 2;
  intoWaterRing.visible = false;
  scene.add(intoWaterRing);
  // Where a hint says to click a part, which way being where (see src/play/push.ts): a small ring and a dot laid on the
  // face there, drawn over everything so it shows on a thin part.
  const spotMaterial = new THREE.MeshBasicMaterial({ color: HINT, transparent: true, depthWrite: false, depthTest: false });
  const spotMarker = new THREE.Group();
  spotMarker.add(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 24), spotMaterial), new THREE.Mesh(new THREE.CircleGeometry(0.01, 16), spotMaterial));
  spotMarker.renderOrder = 4;
  spotMarker.traverse((o) => { o.renderOrder = 4; });
  spotMarker.visible = false;
  scene.add(spotMarker);
  let hintSpot: { at: Vec3; normal: Vec3 } | null = null;
  // Where a hint says to put the crosshair for a stroke of a tool: a ring and a dot as wide as a hand, drawn over
  // everything and turned to the eye, since it is often on a sacking or a wall the eye stops at.
  const aimMarker = new THREE.Group();
  aimMarker.add(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 32), spotMaterial), new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), spotMaterial));
  aimMarker.traverse((o) => { o.renderOrder = 4; });
  aimMarker.visible = false;
  scene.add(aimMarker);
  /** The rims round what the hint lights, and what they are round. */
  let rims: THREE.Mesh[] = [];
  let rimsFor = '';
  const up = new THREE.Vector3(0, 1, 0);

  const setEmissive = (meshes: THREE.Mesh[], colour: THREE.Color | null, k: number) => {
    for (const m of meshes) {
      const mat = m.material as THREE.MeshToonMaterial;
      if (!mat.emissive) continue;
      if (colour) mat.emissive.copy(colour).multiplyScalar(k);
      else mat.emissive.setRGB(0, 0, 0);
    }
  };

  /** A part of the carried piece as its ghost: paled, see-through, and inked round the edge (unless it is a mark). */
  const ghostOf = (m: THREE.Mesh, lined: boolean): THREE.Mesh => {
    m.raycast = () => {};
    const mat = m.material as THREE.MeshToonMaterial;
    mat.userData.pale = shade(`#${mat.color.getHexString()}`, GHOST_PALE);
    mat.color.set(mat.userData.pale);
    mat.transparent = true;
    mat.opacity = Math.min(mat.opacity, GHOST_OPACITY);
    // Writing depth, it shows only its near faces, and hides its ink line everywhere but round its edge.
    mat.depthWrite = true;
    // Its own thin line gives way to the ghost's.
    m.clear();
    if (!lined) return m;
    const line = outlineOf(m, GHOST_LINE);
    line.material = ghostInk;
    line.renderOrder = 1;
    m.add(line);
    return m;
  };

  /**
   * The handles drawn on a body, as parts of its ghost, each with a material of its own: so the pale copy of a piece
   * that bears one shows it, as the piece does (a jack's crank, a crank's arm and knob), and taking the piece does not
   * look like its handle going. A ghost's handle is only drawn: nothing picks it, and it never lights.
   */
  const ghostHandles = ({ body }: { body: string }): { groups: THREE.Group[]; meshes: THREE.Mesh[] } => {
    const groups: THREE.Group[] = [];
    const meshes: THREE.Mesh[] = [];
    for (const handleDef of desc.handles) {
      if (handleDef.body !== body) continue;
      const group = buildHandle(handleDef, handleMaterial);
      for (const handlePart of [...group.children] as THREE.Mesh[]) {
        handlePart.material = handleMaterial.clone();
        meshes.push(ghostOf(handlePart, true));
      }
      groups.push(group);
    }
    return { groups, meshes };
  };

  /**
   * A ghost of the body `body`'s parts and handles in `into`, inked along its creases too with `creased`; and of each
   * piece `seated` on it, if it is a tool, where that sits on it (see Sim.joinedTo), so a tool made of pieces has one
   * ghost. Its meshes, each with a material of its own.
   */
  const ghostWithSeated = ({ into, body, seated, creased }: {
    into: THREE.Object3D; body: string; seated: { id: string; at: Vec3; rot: Quat }[]; creased: boolean;
  }): THREE.Mesh[] => {
    const made: THREE.Mesh[] = [];
    for (const { piece, place } of [{ piece: body, place: into }, ...seated.map((joined) => {
      const place = new THREE.Group();
      place.position.set(...joined.at);
      place.quaternion.set(...joined.rot);
      into.add(place);
      return { piece: joined.id, place };
    })]) {
      const b = desc.bodies.find((x) => x.id === piece)!;
      b.parts.forEach((p, i) => {
        const m = ghostOf(partMesh(b, p, i), !p.unlined);
        if (creased) m.add(creasesOf(p, m));
        place.add(m);
        made.push(m);
      });
      const handles = ghostHandles({ body: b.id });
      if (handles.groups.length) place.add(...handles.groups);
      made.push(...handles.meshes);
    }
    return made;
  };

  /** Paint the ghost red where the carried piece cannot go: as pale and see-through, and inked, as ever. */
  const redden = (on: boolean) => {
    if (on === red) return;
    red = on;
    for (const m of previewMeshes) {
      const mat = m.material as THREE.MeshToonMaterial;
      mat.color.set(on ? GHOST_RED : mat.userData.pale);
    }
  };

  return {
    scene, pickables, surfaces, palette, obstacles: shell.obstacles,

    update(sim, dt) {
      const held = sim.held();
      // What is seated on a carried tool is part of it: in the hand with it, and out on its strokes (see Sim.joinedTo).
      const seated = held ? sim.joinedTo({ tool: held }) : [];
      hintFor += dt;
      // Brightest as it comes up.
      const pulse = 0.5 + 0.5 * Math.cos(2 * Math.PI * HINT_RATE * hintFor);
      // A carried tool out on a stroke is drawn where it is in the room, and not in the hand.
      const out = sim.tools?.out ?? null;
      // The part a hint has just moved off does not glow under the crosshair until it leaves it, so a hint gone on is
      // never taken for one still lit, but for a part held, being dragged, which glows till it is let go; and the
      // hint's light wins over the hover's on the part it lights.
      const shown = hover && (hover.held || !(left && sameTarget({ a: hover, b: left }))) ? hover : null;
      for (const [id, g] of groups) {
        // Drawn still where it only trembles in place (see steady.ts).
        const inHandNow = sim.inHand({ body: id });
        if (inHandNow) steady.forget(id);
        const drawn = steady.pose(id, sim.position(id), sim.rotation(id), sim.steps);
        g.position.copy(drawn.at);
        g.quaternion.copy(drawn.rot);
        // Not drawn: what is in the hand (the carried piece, and what is seated on a carried tool), but out on a stroke;
        // and a body wholly under murky water, of which a part laid a layer forward (see layers.ts) and seen edge on
        // could show through the surface as a speck.
        g.visible = (!inHandNow || (out !== null && out === held)) && !sim.hiddenInWater({ body: id });
        // A seated coil is drawn squeezed into the gap it springs across, from its foot.
        const spring = springs.get(id);
        if (spring) g.scale.y = sim.springLength(id) / spring;
        const flash = sim.lastRefusal && sim.lastRefusal.body === id && sim.time - sim.lastRefusal.at < 0.3;
        // A handle lights the part it is on, but not a piece the player could take instead: then only the handle
        // lights, so a click that would work it is told from one that would take the piece.
        const hovered = shown && (shown.body === id || (shown.handle && !takeable.has(id) && handleBody.get(shown.handle) === id));
        const hinted = hint && (hint.body === id || (hint.handle && !takeable.has(id) && handleBody.get(hint.handle) === id));
        setEmissive(meshesOf.get(id)!, flash ? RED : hinted ? HINT : hovered ? WHITE : null, flash ? 0.6 : hinted ? 0.1 + 0.35 * pulse : 0.12);
      }
      for (const [id, meshes] of handleMeshes) {
        setEmissive(meshes, hint?.handle === id ? HINT : shown?.handle === id ? WHITE : null, hint?.handle === id ? 0.2 + 0.5 * pulse : 0.3);
      }
      // A rim round the handle, or round the piece.
      const lights = JSON.stringify([hint?.handle, hint?.body]);
      if (lights !== rimsFor) {
        rimsFor = lights;
        for (const r of rims) r.removeFromParent();
        rims = (hint?.handle ? handleMeshes.get(hint.handle) : hint?.body ? meshesOf.get(hint.body) : undefined)?.map((m) => {
          const rim = outlineOf(m, HINT_RIM);
          rim.material = hintRim;
          m.add(rim);
          return rim;
        }) ?? [];
      }
      hintRim.opacity = 0.35 + 0.65 * pulse;
      const put = hint?.put ?? null;
      const putSeated = put ? sim.joinedTo({ tool: put.body }) : [];
      if ((put?.body ?? null) !== hintGhostFor || JSON.stringify(putSeated) !== hintGhostSeated) {
        hintGhost.clear();
        hintGhostFor = put?.body ?? null;
        hintGhostSeated = JSON.stringify(putSeated);
        hintGhostMeshes = [];
        if (put) {
          hintGhostMeshes = ghostWithSeated({ into: hintGhost, body: put.body, seated: putSeated, creased: false });
          for (const m of hintGhostMeshes) (m.material as THREE.MeshToonMaterial).color.set(shade(`#${HINT.getHexString()}`, GHOST_PALE));
        }
      }
      standRing.visible = !!hint?.stand;
      if (hint?.stand) {
        standRing.position.set(hint.stand[0], hint.stand[1] + 0.02, hint.stand[2]);
        // In a large room it grows with its distance from the camera (see LARGE_ROOM); `cut` is where the camera is.
        standRing.scale.setScalar(large ? Math.max(1, cut.distanceTo(standRing.position) / LARGE_ROOM) : 1);
        (standRing.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.55 * pulse;
      }
      intoWaterRing.visible = !!hint?.intoWater;
      if (hint?.intoWater) {
        intoWaterRing.position.set(hint.intoWater[0], hint.intoWater[1] + 0.01, hint.intoWater[2]);
        (intoWaterRing.material as THREE.MeshBasicMaterial).opacity = 0.45 + 0.55 * pulse;
      }
      aimMarker.visible = !!hint?.aim;
      if (hint?.aim) {
        aimMarker.position.set(...hint.aim);
        aimMarker.lookAt(cut);
        spotMaterial.opacity = 0.55 + 0.45 * pulse;
      }
      spotMarker.visible = hintSpot !== null && !!hint?.handle;
      if (hintSpot) {
        const normal = new THREE.Vector3(...hintSpot.normal).normalize();
        spotMarker.position.set(...hintSpot.at).addScaledVector(normal, 0.004);
        spotMarker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
        spotMaterial.opacity = 0.55 + 0.45 * pulse;
      }
      hintGhost.visible = put !== null;
      if (put) {
        hintGhost.position.set(...put.at);
        hintGhost.quaternion.set(...put.rot);
        setEmissive(hintGhostMeshes, HINT, 0.15 + 0.45 * pulse);
      }
      for (const [id, disc] of receiverDiscs) {
        (disc.material as THREE.MeshToonMaterial).color.set(sim.lit(id) ? litDiscs.get(id)! : unlitDisc);
      }
      for (const { indicator, material } of indicatorLamps) {
        const shows = indicator.shows(sim);
        if (indicator.look === 'signal') {
          material.color.copy(shows ? SIGNAL_ON : SIGNAL_OFF);
          continue;
        }
        material.opacity = shows ? 1 : ghostFill.opacity;
        material.depthWrite = shows;
      }
      cardans.update(sim);
      for (const t of tethers) {
        const [a, b] = sim.tetherEnds(t.id).map((end, i) => steady.point(t.bodies[i], new THREE.Vector3(...end)));
        // Drawn up from its lower end once it hangs well down from its first: turning the drawing from straight up to
        // straight down could take any of the ways round, and a spring's coil hanging near straight down would spin
        // from one to another. Not turned end for end again until it is near level, so it never does so by a hair.
        const fall = (b.y - a.y) / Math.max(a.distanceTo(b), 1e-6);
        if (t.hangs ? fall > -0.2 : fall < -0.5) t.hangs = !t.hangs;
        const [va, vb] = t.hangs ? [b, a] : [a, b];
        const len = va.distanceTo(vb);
        t.mesh.position.copy(va);
        t.mesh.scale.set(1, Math.max(len, 1e-3), 1);
        t.mesh.quaternion.setFromUnitVectors(up, vb.clone().sub(va).normalize());
      }
      // A cable tied to the carried piece runs to it where it is drawn. The simulation holds that point still where
      // the piece was taken from, and goes on doing so.
      const carried = held !== null && held === previewFor && previewShown ? groups.get(held)! : null;
      const toPreview = carried && preview.quaternion.clone().multiply(carried.quaternion.clone().invert());
      for (const c of cables) {
        // A snapped cord is drawn as its loose ends instead (see breaking.ts).
        if (sim.broken(c.id)) { for (const pieces of c.strands) for (const m of pieces) m.visible = false; continue; }
        const through = sim.cablePath(c.id).map((p, i) => {
          const v = new THREE.Vector3(...p);
          return toPreview && c.bodies[i] === held ? v.sub(carried!.position).applyQuaternion(toPreview).add(preview.position) : steady.point(c.bodies[i], v);
        });
        // An end on a drum, drawn leaving it on the side its turning takes the cable in from.
        const longer = drumCoils?.leave({ cable: c.id, path: through }) ?? 0;
        // An edge the cable runs clear of lies on its straight run: drawn without it, so that run sags as one.
        const runsClear = through.map((p, i) => c.over[i] && new THREE.Line3(through[i - 1], through[i + 1]).closestPointToPoint(p, true, new THREE.Vector3()).distanceTo(p) <= 1e-4);
        let path = through.filter((p, i) => !runsClear[i]);
        let sags = strandSags({ sim, cable: c, path, longer });
        // But where that run, sagging, would pass beneath the edge, the slack cable lies over the edge, as a slack rope
        // does, and sags either side of it: never through the edge's corner, which its strands' sag could cut.
        let strandIndex = -1;
        const liesOver = through.map((p, i) => {
          if (!runsClear[i]) { strandIndex++; return false; }
          const runFrom = path[strandIndex], run = path[strandIndex + 1].clone().sub(runFrom), edge = c.builtAt[i];
          const { depth: sagDepth, bow: sagDirection } = sags[strandIndex];
          const level = run.x * run.x + run.z * run.z;
          if (level < 1e-12) return false;
          const along = ((edge.x - runFrom.x) * run.x + (edge.z - runFrom.z) * run.z) / level;
          // Where the sagging run passes the edge, seen from above: its sag carries it along the run as well as down.
          const sagAlong = (sagDirection.x * run.x + sagDirection.z * run.z) / level;
          let passes = along;
          for (let k = 0; k < 4; k++) passes = along - sagAlong * 4 * sagDepth * passes * (1 - passes);
          return passes > 0 && passes < 1 && runFrom.y + run.y * passes + sagDirection.y * 4 * sagDepth * passes * (1 - passes) < edge.y;
        });
        if (liesOver.some(Boolean)) {
          path = through.map((p, i) => (liesOver[i] ? p.clone().setY(c.builtAt[i].y) : p)).filter((p, i) => !runsClear[i] || liesOver[i]);
          sags = strandSags({ sim, cable: c, path, longer });
        }
        c.strands.forEach((pieces, i) => {
          if (i >= sags.length) { for (const m of pieces) m.visible = false; return; }
          const a = path[i], b = path[i + 1], { depth: wanted, bow, aside } = sags[i];
          c.bows[i].copy(bow);
          c.aside[i] = aside;
          // Eased to the depth it would sag to, quickly drawing taut and more slowly falling slack, so a cable whose
          // slack comes and goes by a hair from one step to the next does not flick between straight and sagging.
          // A still frame, or the first, shows it as it stands.
          const ease = wanted < c.depths[i] ? TAUTEN : SLACKEN;
          const d = (c.depths[i] = dt > 0 && c.depths[i] >= 0 ? c.depths[i] + (wanted - c.depths[i]) * (1 - Math.exp(-dt / ease)) : wanted);
          const sagging = d > 1e-3;
          let from = a;
          pieces.forEach((m, j) => {
            m.visible = j === 0 || sagging;
            if (!m.visible) return;
            const t = sagging ? (j + 1) / PIECES : 1;
            const to = a.clone().lerp(b, t).addScaledVector(bow, 4 * d * t * (1 - t));
            m.position.copy(from);
            m.scale.set(c.width, Math.max(from.distanceTo(to), 1e-3), c.width);
            m.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
            from = to;
          });
        });
      }
      drumCoils?.update(sim);
      circuit?.update(sim, (v, body) => (toPreview && body === held ? v.sub(carried!.position).applyQuaternion(toPreview).add(preview.position) : steady.point(body, v)));
      water?.update(sim);
      belts.update(sim);
      hydraulics?.update(sim);
      light?.update(sim);
      fire?.update({ sim, dt });
      let k = 0;
      // A beam's corners are steadied as the mirrors it comes off are (see steady.ts): a corner that moves a hair from
      // where it was drawn is eased there, one that moves further goes straight there. A still frame shows it as it is.
      beamCorners = sim.beams.map((path, p) => path.map((at, i) => {
        const v = new THREE.Vector3(...at), was = beamCorners[p]?.length === path.length ? beamCorners[p][i] : undefined;
        return was && dt > 0 ? was.clone().lerp(v, THREE.MathUtils.clamp(was.distanceTo(v) / BEAM_HAIR, BEAM_EASE, 1)) : v;
      }));
      for (const path of beamCorners) {
        for (let i = 0; i + 1 < path.length; i++) {
          let m = beamPool[k];
          if (!m) { m = new THREE.Mesh(beamGeo, beamMaterial); m.raycast = () => {}; beamPool.push(m); beamGroup.add(m); }
          const a = path[i], b = path[i + 1];
          m.position.copy(a);
          m.scale.set(1, a.distanceTo(b), 1);
          m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
          m.visible = true;
          k++;
        }
      }
      for (; k < beamPool.length; k++) beamPool[k].visible = false;
      breakage?.update(sim);
      if (held !== previewFor || JSON.stringify(seated) !== previewSeated) {
        preview.clear();
        previewFor = held;
        previewSeated = JSON.stringify(seated);
        previewMeshes = [];
        previewShown = false;
        red = false;
        refusedFor = 0;
        // Inked along its creases too, so a still frame shows which way round it is (see orient.ts).
        if (held) previewMeshes = ghostWithSeated({ into: preview, body: held, seated, creased: true });
      }
      preview.visible = held !== null && previewShown;
      const flashHeld = !!sim.lastRefusal && sim.lastRefusal.body === held && sim.time - sim.lastRefusal.at < 0.3;
      inHand.show({ id: out ? null : held, pose: toolPose, flash: flashHeld, seated });
      if (!preview.visible) { shadow.visible = false; dropLine.visible = false; }
      // Lit up red for a moment when a click to put it down was refused.
      refusedFor = Math.max(0, refusedFor - dt);
      setEmissive(previewMeshes, refusedFor > 0 ? RED : null, 0.6);
      figure.group.visible = stance !== null;
      figureShown = !fromEye || stance === null ? 'whole' : aimedNearFeet({ at: stance }) ? 'shadow' : stance.cheer ? 'ball' : 'eye';
      figure.drawn({ shown: figureShown });
      // In a room whose view turns with what the robot rides, its ball turns with that too (Stance.ride).
      if (stance) figure.pose(desc.turnsWithRide ? { ...stance, ride: sim.turnedByRide } : stance, dt);
      // The carried piece is not drawn where it is, so balloons pass through it; nor do they meet a robot seen from its eye.
      if (balloons.group.visible) balloons.update(dt, solids.filter((m) => m.parent!.visible), stance && !fromEye ? [...figure.spheres(), ...plants] : plants);
    },

    setPreview(pose) {
      if (!previewFor) return;
      previewShown = pose !== null;
      if (!pose) return;
      redden(!pose.ok);
      preview.position.set(...pose.at);
      preview.quaternion.set(...pose.rot);
      preview.scale.y = pose.length !== undefined && springs.has(previewFor) ? pose.length / springs.get(previewFor)! : 1;
      shadow.visible = pose.ok;
      dropLine.visible = pose.ok && pose.surface[1] > 0.05;
      if (pose.ok) {
        shadow.position.set(pose.surface[0], pose.surface[1] + 0.003, pose.surface[2]);
        const box = new THREE.Box3().setFromObject(preview);
        const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * 0.6;
        shadow.scale.set(r, r, r);
        dropLine.position.set(pose.surface[0], 0, pose.surface[2]);
        dropLine.scale.set(1, pose.surface[1], 1);
      }
    },

    flashPreview() {
      refusedFor = 0.3;
    },

    setTool(pose) {
      toolPose = pose;
    },

    setHover(target) {
      // The crosshair has left the part a hint moved off: it glows under the crosshair again.
      if (!left || !target || !sameTarget({ a: target, b: left })) left = null;
      hover = target;
    },

    setHint(lit) {
      if (JSON.stringify(lit) !== JSON.stringify(hint)) {
        hintFor = 0;
        // The crosshair on the part the hint lit as it moves off it, or goes out: that part does not glow until it leaves.
        if (hint && hover && onLit({ target: hover, lit: hint })) left = hover;
      }
      hint = lit;
    },

    setHintSpot(spot) {
      hintSpot = spot;
    },

    boxOf({ body }) {
      const group = groups.get(body);
      if (!group) return null;
      const box = new THREE.Box3().setFromObject(group);
      return box.isEmpty() ? null : { min: box.min.toArray() as Vec3, max: box.max.toArray() as Vec3 };
    },

    setFigure(s, atEye = false) {
      stance = s;
      fromEye = atEye;
    },

    reach(at, both) {
      if (HAND_REACHES && stance) figure.reach(at, both);
    },

    cutAway(at) {
      cut.copy(at);
      shell.cutAway(at);
    },

    drawFor({ at, whole }) {
      shell.cutAway(at);
      figure.drawn({ shown: whole ? 'whole' : figureShown });
    },

    dropBalloons(shot, around, help) {
      balloons.drop(shot, around, BALLOONS_AFTER, help);
    },

    danceFits({ stance }) {
      // The bow unaided, with its own cheer and wave, whatever help the person had.
      const bowing: Stance = { ...stance, cheer: { ...stance.cheer!, help: { hints: 0, watched: false }, dance: 'bow', hooray: 'arms', ending: 'wave' } };
      const asked = JSON.stringify(bowing);
      if (bowed?.asked !== asked) bowed = { asked, hits: rehearse({ stance: bowing }) };
      const excused = bowed.hits;
      return [...rehearse({ stance })].every(([pair, depth]) => depth <= (excused.get(pair) ?? 0) + TOUCHING);
    },

    popBalloon({ ray }) {
      return balloons.pop({ ray }) !== null;
    },

    balloonAimedAt({ ray }) {
      return balloons.aimedAt({ ray });
    },
  };
}
