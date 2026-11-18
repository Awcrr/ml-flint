//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The player's controls: walk, look, and act on whatever is under the crosshair.
//
// Mouse: click the view to capture the pointer, move to look. W A S D walk, Shift walks faster. The view is the eye's:
// looking down, the robot's ball shows below it (see view/figure.ts).
// A click takes a piece, or puts the carried piece down where the crosshair is (into a free seat it points at: the gap
// a plank would fill, a peg, a hook; or, aimed at a hint's lit copy of it, where the copy is). A part is dragged: a
// press of either button on it grabs it, and moving the mouse the way the spot pressed goes pulls it on stop by stop,
// the other way back, while the view holds still; a part slower than the hand comes on after it while it is held, and
// let go finishes the stop it is on (see followHand); one that turns the same way wherever it is grabbed, its near
// side following the hand on an upright axis and its top on any other (see grab, DRAG_UPRIGHT);
// a part with only two stops, clicked and let go, goes to its other stop, as a switch does. A part worked as a button
// (see HandleDef.button) is not dragged: a click works it a stop its way, a right click a stop back.
// Right click (or Option- or Control-click, for a trackpad) puts the carried piece down.
// Carrying a tool, a click thrusts it out and back and a right click reaches it out, dips it and draws it back (see
// core/tools.ts), unless the crosshair is on a part's handle, which a click works; holding the click puts it down. An
// agent's push and pull make the same strokes (see nudge), and push a set-down piece or pull it closer.
// Shift with any of these works five stops at once (or pushes further). Holding E, the mouse turns a carried piece as if
// it were held, and the view holds still: moved left and right it turns the piece, up and down it tilts it, and the
// wheel or a two-finger swipe sideways rolls it; the HUD shows a gimbal in place of the crosshair meanwhile. Without E,
// Z and X, or the wheel (two fingers on a trackpad), turn it; T and G tilt it forward and back, V and B roll it left and
// right. Holding R puts the room back as it started.
// Once the room is solved the controls do nothing: the camera stands back to watch the robot celebrate, the mouse is
// let go, and a click on a balloon bursts it.
// An agent's tokens are the plain actions: `click` one way or the other, `nudge`, and `dragToward`, a press on a part
// and a drag of it one way across the screen, a stop or five, as a person drags it.

import * as THREE from 'three';
import { NUDGE, REACH, SEAT_CATCH, type ActResult, type Placement, type SeatRefusal, type Sim } from '../core/sim.ts';
import type { RoomDesc } from '../core/types.ts';
import { add, cross, dot, length, normalize, quatAxisAngle, quatConj, quatMul, rotate, scale, sub, type Quat, type Vec3 } from '../core/math.ts';
import { ownAxisNearest, rollAxis, tiltAxis, turnBetween, upright } from '../core/orient.ts';
import { FAST, WALK as BODY_WALK } from '../core/body.ts';
import type { View } from '../view/scene.ts';
import { CUT } from '../view/shell.ts';
import type { Dance, Ending, Help, Hooray } from '../view/figure.ts';
import { ASSIST, ASSIST_REACH, FIELD_OF_VIEW, PITCH_LIMIT } from './limits.ts';
import { halfLengthAlong, pushedWay, toMiddleOf } from './push.ts';

export const EYE = 1.6;
const WALK = 3.1;
const RADIUS = 0.28;
/** In a room with a body, which ways it is told to walk: to the nearest of this many round, so a recording stays small. */
const HEADINGS = 180;
/** How quickly the eye eases up a step the body has stepped up, or down one (per second). */
const EYE_EASE = 14;
const COARSE = 5;
/** One turn of the carried piece, and one with Shift, in degrees. */
const TURN = 15, COARSE_TURN = 90;
/** How far to scroll for one turn. A wheel's notch is at least this; a trackpad gets there over a swipe. */
const SCROLL_PER_TURN = 50;
/** Holding E, how far the mouse turns the carried piece for each pixel it moves (degrees): a turn in 50 pixels. */
const DRAG_TURN = 0.3;
/** How long after a turn, tilt or roll of the carried piece its ring in the gimbal stays lit (seconds). */
const TURN_LIT = 0.6;
/** How long R must be held to put the room back, in seconds. */
const RESET_HOLD = 0.9;
/** How long a click is held to put a carried tool down (seconds): a shorter one makes a stroke with it. */
const TOOL_PUT_HOLD = 0.5;
/**
 * Looking for where a hint says to click a part (see pushSpot): how many of each mesh's faces are tried, and how plainly
 * a spot must say which way it pushes (past its rule's threshold, see pushedWay), so a step of the head does not tip it.
 */
const SPOT_TRIES = 60, SPOT_MARGIN = 0.1;
/** How far the view turns for each pixel the mouse moves (radians). */
const LOOK_SPEED = 0.0024;
/**
 * Dragging a part (see grab and followHand): the mouse pulls it a stop for as far as it would turn the view to follow
 * the spot grabbed a stop across the screen, but DRAG_LEAST pixels at least, so a mirror's fine steps do not run away
 * with it, and DRAG_LONGEST at most; the first stop once it is pulled DRAG_GIVE of a stop's pull past halfway, so a
 * hand held still at a stop does not flicker between two.
 */
const DRAG_LEAST = 12, DRAG_LONGEST = 150, DRAG_GIVE = 0.2;
/**
 * A spot grabbed nearer a hinge's axis than DRAG_NEAREST (metres), on a hub, is dragged as if grabbed that far out,
 * where a turn moves it on the screen; and a step that would turn it more than a quarter turn is measured as a quarter
 * turn (see Sim.dragSpot), so a crank that takes a whole turn a stop is dragged no further for it than a quarter turn.
 */
const DRAG_NEAREST = 0.05, DRAG_FURTHEST = Math.PI / 2;
/**
 * Which way a part that turns is dragged, the same wherever on it it is grabbed (see turnWay): a point on a circle round
 * its axis follows the hand. On an upright axis (within about 45° of the vertical, its cosine DRAG_UPRIGHT or more), a
 * mirror on its post or a sea cock, the side nearest the eye, as the gimbal turns a carried piece; on any other, a crank
 * or a wheel on a wall, its top, so dragging right turns it clockwise as seen, but where its top goes mostly toward the
 * eye or away (drawn less than ALONG_SIGHT as long as it is), as a wheel's seen side on, its near face.
 */
const DRAG_UPRIGHT = 0.7;
/** A turning part's guide: the stretch of circle round its axis it shows, either way from the point that follows the hand (radians). */
const GUIDE_ARC = 1.2, GUIDE_GAP = 0.12;
/**
 * The most stops a part steps for one movement of the mouse, the rest waiting for the next; and how many stops ahead of
 * the part (of where it stands nearest) a drag may send it, past which it waits for the part to come on: a drag faster
 * than a slow drum would otherwise send it a dozen stops on, which it might never reach. One, so the part is sent on
 * only once it is nearer the stop it was sent to than the one it left: two ahead, a part let go where it looks right
 * would go on two stops more (Heave short's windlass, Sliding block), turned too far. What the hand is
 * pulled further meanwhile is kept while it is held, so the part comes on after it, the hand held still or not, and
 * dropped as it is let go (see followHand).
 */
const DRAG_MOST = 8, DRAG_AHEAD = 1;
/**
 * A step of a spot that shows on the screen less than ALONG_SIGHT of what it would square to the line of sight goes
 * mostly toward the eye or away: a drag counts it by how far it goes from the eye instead, away being up (see onScreen).
 */
const ALONG_SIGHT = 0.3;
/**
 * How near the way an agent drags (see dragToward) the way a part's spot follows the hand must be for the drag to work
 * it (cos, about 70 degrees): dragged right, a part whose spot goes right and up works, one whose spot goes straight up
 * does not.
 */
const DRAG_TOWARD = 0.35;
/** How far across the screen a hint's hand plainly shows a drag (pixels): it goes from a spot whose drag goes so far. */
const HINT_STROKE = 30;
/** Carrying a tool, the nearest it is aimed along the line of sight, past anything nearer (metres). */
const TOOL_NEAR = 0.8;
/**
 * Nearer a wall than this on the right (metres), the celebration's camera favours the left side of the robot; and the
 * right again past the second.
 */
const CRAMPED = 1, ROOMY = 1.3;
/** How near the celebration's camera comes to anything behind it, to the floor and ceiling, and to the walls. */
const CLEAR = 0.15;
/**
 * The celebration, once the room is solved: the camera stands back from wherever it was to look at the robot from
 * behind where it looked, a little to one side and above, SHOT_BACK from the middle of it (or as far as there is room
 * for) and SHOT_RISE up (radians). It keeps the robot to the left third, so the card can come up on the right. How
 * quickly it gets there, how high it arcs on the way and how far it banks (per second, metres, radians).
 */
const SHOT_MIDDLE = 1.1, SHOT_BACK = 2.9, SHOT_RISE = 0.18, SHOT_THIRD = 0.3, SHOT_RATE = 3, SHOT_ARC = 0.3, SHOT_BANK = 0.06;
/**
 * The ways round from straight behind the robot that the camera tries, the first the best (radians); and how many
 * metres nearer a way must let it stand, for each radian it is further round than the first, to be taken instead.
 */
const SHOT_SIDES = [0.3, -0.3, 0.65, -0.65, 0, 1.0, -1.0, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5], SHOT_TURN = 0.9;
/**
 * A piece is put down only where it could be handed from the point the crosshair is on: along a clear line from OUT
 * out from that point's face to the room the piece would fill (metres). Anything solid stops the line, glass too, as
 * it would stop the piece; the line is taken to reach that room when it comes within TOUCH of it.
 */
const OUT = 0.02, TOUCH = 0.005;
/**
 * How far a piece laid on its side must tip on the face it lies on before it goes over (atan of its narrowest half-width
 * over half its height there) for that face to take it (see Player.laidDown): a slab's foot, 3 degrees, never does.
 */
const LAID_STEADY = (20 * Math.PI) / 180;

/** Drawn: it and everything it hangs from. The carried piece is not. */
const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));

/** Just out from the face the crosshair is on, on the eye's side of it: where a piece put there is handed from. */
const outFromFace = (aim: Aim): Vec3 => add(aim.point, scale(aim.normal, dot(aim.normal, aim.dir) > 0 ? -OUT : OUT));

/** A seat refuses the piece for something standing in the room it would fill there: a part of the room, or the robot. */
const inTheWay = (reason: SeatRefusal): boolean => reason === 'in the way' || reason === 'robot in the way';

/** A part's footprint for walking, x and z (see Player.refreshBoxes). */
type Footprint = { min: [number, number]; max: [number, number] };

/** Whether the player's round foot, standing at (x, z), comes into a part's footprint. */
const inFootprint = ({ footprint, x, z }: { footprint: Footprint; x: number; z: number }): boolean =>
  x > footprint.min[0] - RADIUS && x < footprint.max[0] + RADIUS && z > footprint.min[1] - RADIUS && z < footprint.max[1] + RADIUS;

/** Whether the player's round foot, standing at (x, z), comes into a plant's pot (see View.obstacles). */
const inPlant = ({ plant, x, z }: { plant: { x: number; z: number; r: number }; x: number; z: number }): boolean =>
  Math.hypot(x - plant.x, z - plant.z) < plant.r + RADIUS;

/**
 * What the player stands in, standing somewhere (see Player.tryMove): the plants and the part footprints its round foot
 * comes into there, by their places in the lists, and how far it is out through the room's walls (0 or less inside).
 */
interface StandingIn { plants: Set<number>; footprints: Set<number>; outside: number }

/** How far along a line it enters a box (`min`..`max` in a frame at `at` turned by `rot`), or null. */
function entry(line: { origin: Vec3; dir: Vec3 }, at: Vec3, rot: Quat, box: { min: Vec3; max: Vec3 }): number | null {
  const o = rotate(quatConj(rot), sub(line.origin, at)), d = rotate(quatConj(rot), line.dir);
  let enter = 0, leave = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < box.min[i] || o[i] > box.max[i]) return null;
      continue;
    }
    const a = (box.min[i] - o[i]) / d[i], b = (box.max[i] - o[i]) / d[i];
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
  }
  return enter <= leave ? enter : null;
}

export interface Aim {
  point: Vec3;
  normal: Vec3;
  distance: number;
  body?: string;
  handle?: string;
  /** The line of sight it was found along. */
  origin: Vec3;
  dir: Vec3;
  /** Found near the crosshair rather than on it (see Player.target): its point is the part's, and its face unknown. */
  assisted?: boolean;
}

/**
 * Where a right click would put the carried piece: the point to put it at, the pose, and the surface under it; and the
 * turn it is turned to first, if any (a put at a hint's lit copy turns it as the copy is, see intoCopy).
 */
export interface Drop { at: Vec3; pose: Placement; surface: Vec3; turn?: Quat }

export type InputEvent = { kind: string; result?: ActResult };

/** The three ways a carried piece turns: about the vertical, and tilted and rolled about its own edges. */
export type TurnKind = 'turn' | 'tilt' | 'roll';

/**
 * While E turns a carried piece, the gimbal the HUD shows in place of the crosshair (see Player.gimbal): `lit`, the
 * ring of the turn, tilt or roll just made, while it is; `only`, for a piece that turns only about one axis (see
 * BodyDef.turnsOnly), the ring nearest that axis, the other two greyed out.
 */
export interface Gimbal { lit: TurnKind | null; only?: TurnKind }

/**
 * Which of the gimbal's rings goes about the axis nearest `about` (world coordinates) for a player looking along
 * `yaw`: the turn's the vertical, the tilt's and the roll's the axes a tilt and a roll go about (tiltAxis, rollAxis).
 */
export function ringNearest({ about, yaw }: { about: Vec3; yaw: number }): TurnKind {
  const ringAxes: [TurnKind, Vec3][] = [['turn', [0, 1, 0]], ['tilt', tiltAxis(yaw)], ['roll', rollAxis(yaw)]];
  const [nearest] = ringAxes.reduce((best, next) => (Math.abs(dot(next[1], about)) > Math.abs(dot(best[1], about)) ? next : best));
  return nearest;
}

/**
 * While a part is dragged, the double arrow the HUD shows in place of the crosshair, its ends the ways the mouse pulls
 * the part (see Player.dragGuide): its halves, each from near the crosshair out to its head, as points on the screen
 * within a unit of the crosshair (right and down), `forth` the way a click by the handle's way goes and `back` the
 * other; for a part that turns, a stretch of a circle round its axis as it is seen, and for one that slides, straight.
 * `lit`, the half it was last pulled toward, while it is; `ended`, the halves it can go no further toward.
 */
export interface DragGuide {
  forth: [number, number][]; back: [number, number][]; lit: 'forth' | 'back' | null; ended: { forth: boolean; back: boolean };
}

export class Player {
  readonly camera: THREE.PerspectiveCamera;
  yaw = 0;
  pitch = 0;
  x: number;
  z: number;
  locked = false;
  /** Where the line of sight starts: the eye. */
  readonly sight = new THREE.Vector3();
  /** Set while a card is up, so the pointer is not captured. */
  paused = true;
  /** Watching a recording (see watch.ts): in a room with a body, the recording walks it, not this player. */
  watching = false;
  /**
   * In a room whose view turns with what the robot rides (see Sim.turnedByRide): how far the room's count of that had
   * gone when the heading last turned with it (see turnWithRide). 0 in every other room.
   */
  private rideSeen = 0;
  /**
   * The lit copy a hint shows of a piece where it goes, while the hint is up: a put of that piece aimed at the copy
   * goes there (see intoCopy). Null while no hint shows one.
   */
  hintCopy: { body: string; at: Vec3; rot: Quat } | null = null;
  onInput?: (e: InputEvent) => void;
  /**
   * The part a press of the mouse holds, being dragged (see grab): its handle and body; the way the mouse is pulled for
   * a click by the handle's way, taken as it was grabbed (`across`, a unit vector, right and down, see dragWays), how far
   * it is pulled for a stop each way (`pulls`, pixels), and how far it has been pulled that way since the last stop
   * (`pulled`, pixels, back being less than nothing); how many stops it has stepped, and whether it has said it goes no
   * further; the stop it was last sent to and which way along its stops (`sent`), and the way it was held back going
   * (`held`, 1 or -1), sent no further that way this drag (see followHand); whether the hand is a stop or more ahead of
   * the part, which it waits for (`waiting`, see followHand); its guide's halves, taken as it was grabbed, the view
   * holding still (`guide`, see DragGuide), and the way it was last pulled (`lastPull`, 1 the handle's way, -1 the other,
   * 0 not yet) and how long ago (`pullAge`, seconds), to light that half (see dragGuide). Null while none is held.
   */
  private drag: {
    handleId: string; body: string; across: [number, number]; pulls: Record<1 | -1, number>; pulled: number; stepped: number;
    saidEnd: boolean; sent: { stop: number; way: number } | null; held: number; waiting: boolean;
    guide: Pick<DragGuide, 'forth' | 'back'>; lastPull: number; pullAge: number;
  } | null = null;
  /** How far along holding R is, from 0 to 1. At 1 the room has gone back, and it stays at 1 until R is let go. */
  resetHeld = 0;
  private holdingReset = false;
  /**
   * A click held on a carried tool, off any handle: let go before TOOL_PUT_HOLD it makes a stroke (`back` for a right
   * click's, `coarse` with Shift), held that long where the tool would go down it puts the tool down, once (`done`), and
   * where it would go into a seat but for one thing the put is refused, saying why (see holdPuts). Held where it would
   * go nowhere, it is still a stroke when let go.
   */
  private toolClick: { back: boolean; coarse: boolean; held: number; done: boolean } | null = null;
  /** How far along holding a click to put a carried tool down is, from 0 to 1, or 0 while none is held. */
  get putHeld(): number {
    return this.toolClick && !this.toolClick.done ? this.toolClick.held : 0;
  }
  /** Whether the click held on a carried tool is a right click, whose stroke draws the tool back. */
  get putHeldBack(): boolean {
    return this.toolClick?.back ?? false;
  }
  /** In a room with a body, how high the feet are drawn from: easing after where they are (see syncCamera). */
  private shownFeet: number | null = null;
  /** Which side the celebration's camera favours, right (1) or left (-1) of the robot (see celebrate). */
  private side: 1 | -1 = 1;
  private keys = new Set<string>();
  /** Scrolling gathered toward the next turn of the carried piece: a trackpad scrolls a little at a time. */
  private scrolled = 0;
  /** Holding E, the mouse's movement gathered toward the next turn (across) and tilt (up) of the carried piece, in degrees. */
  private dragged = { across: 0, up: 0 };
  /** The last turn, tilt or roll of the carried piece, and how long ago it was (seconds), to light its ring in the gimbal. */
  private lastTurn: { kind: TurnKind; age: number } | null = null;
  private raycaster = new THREE.Raycaster();
  /** Footprints of the parts the player's body would bump into, refreshed each frame. */
  private boxes: Footprint[] = [];
  /**
   * The celebration, once the room is solved: how long it has gone on, where the camera started and what it looked
   * at, where it ends and what it looks at there, which way it banks, which way the robot turns to face it, the help
   * the person had, which makes it less, and what the robot dances, its hooray and its ending.
   */
  private finale: { t: number; from: THREE.Vector3; fromLook: THREE.Vector3; to: THREE.Vector3; look: THREE.Vector3; bank: number; face: number; help: Help; dance: Dance; hooray: Hooray; ending: Ending } | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private desc: RoomDesc,
    private view: View,
    private sim: () => Sim,
  ) {
    this.camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.05, 60);
    this.camera.rotation.order = 'YXZ';
    [this.x, this.z] = desc.spawn.at;
    this.lookAt(desc.spawn.look);
    this.bind();
  }

  lookAt(p: Vec3): void {
    const dx = p[0] - this.x, dz = p[2] - this.z;
    this.yaw = Math.atan2(-dx, -dz);
    this.pitch = Math.atan2(p[1] - this.eye, Math.hypot(dx, dz));
    this.syncCamera();
  }

  /**
   * How high the feet are: on the floor, or in a room with a body (see core/body.ts) wherever it stands, on a lift or a
   * crate. The eye is EYE above them.
   */
  get feet(): number {
    return this.sim().body?.feet()[1] ?? 0;
  }

  get eye(): number {
    return this.feet + EYE;
  }

  /**
   * In a room with a body, where it stands now, x and z: the player is where it is; and in a room whose view turns with
   * what the robot rides, the player faces as that has turned it (see turnWithRide).
   */
  private follow(): void {
    const body = this.sim().body;
    if (!body) return;
    const at = body.feet();
    this.x = at[0];
    this.z = at[2];
    this.turnWithRide();
  }

  /**
   * In a room whose view turns with what the robot rides, turn the heading by as much as that has turned the robot since
   * the heading last turned with it (see Sim.turnedByRide): a turntable it stands on turns the view, and its next step
   * goes the way it now faces. By the room's own count, not the frame's time, so the heading turns alike however many
   * steps each frame ran, for a person and an agent. Watching a recording, the watch page faces it (see faceAsRecorded).
   */
  private turnWithRide(): void {
    const turned = this.sim().turnedByRide;
    if (this.watching || turned === this.rideSeen) return;
    this.yaw += turned - this.rideSeen;
    this.rideSeen = turned;
  }

  /**
   * The heading as the player turned it themselves (the mouse, an agent's turns): in a room whose view turns with what the
   * robot rides, `yaw` less what riding has turned it by; elsewhere `yaw` itself. A recording keeps this, and the watch
   * page turns it by the ride again as the room, played again, gives it (see faceAsRecorded): to the step, rather than
   * only as closely as the camera's path is kept, or as an agent's turn glides.
   */
  get ownYaw(): number {
    return this.yaw - this.rideSeen;
  }

  /**
   * Watching a recording (see watch.ts): face as the player had turned themselves (`ownYaw`, as the recording keeps it),
   * and as far round again as the room, played again to here, has turned the robot riding.
   */
  faceAsRecorded({ ownYaw }: { ownYaw: number }): void {
    this.rideSeen = this.sim().turnedByRide;
    this.yaw = ownYaw + this.rideSeen;
  }

  /**
   * In a room with a body, walk forward (`ahead`) and to the right (`aside`), each -1, 0 or 1, faster with `fast`, as the
   * player faces: the room is told when that changes, to the nearest of HEADINGS ways round.
   */
  private walk({ ahead, aside, fast }: { ahead: number; aside: number; fast: boolean }): void {
    const sim = this.sim();
    if (!sim.body) return;
    // Facing as what it rides has turned it by now, so it walks the way it faces this frame, not the last.
    this.turnWithRide();
    let velocity: [number, number] = [0, 0];
    if (ahead || aside) {
      const speed = BODY_WALK * (fast ? FAST : 1);
      const way = Math.atan2(-Math.sin(this.yaw) * ahead + Math.cos(this.yaw) * aside, -Math.cos(this.yaw) * ahead - Math.sin(this.yaw) * aside);
      const step = (2 * Math.PI) / HEADINGS, rounded = Math.round(way / step) * step;
      velocity = [Math.round(Math.sin(rounded) * speed * 1e4) / 1e4, Math.round(Math.cos(rounded) * speed * 1e4) / 1e4];
    }
    const now = sim.body.walking;
    if (sim.body.heading || velocity[0] !== now[0] || velocity[1] !== now[1]) sim.walk({ velocity });
  }

  /** Put the camera at the eye, the line of sight's start. */
  private syncCamera(dt?: number): void {
    const cam = this.camera;
    cam.rotation.set(this.pitch, this.yaw, 0);
    // In a room with a body, the eye eases up a step or down off one rather than jumping there; a still frame, a reset or
    // a jump far off goes straight there.
    const feet = this.feet;
    if (this.shownFeet === null || dt === 0 || Math.abs(feet - this.shownFeet) > 0.6) this.shownFeet = feet;
    else if (dt !== undefined) this.shownFeet += (feet - this.shownFeet) * (1 - Math.exp(-dt * EYE_EASE));
    this.sight.set(this.x, this.shownFeet + EYE, this.z);
    cam.position.copy(this.sight);
    // Now, not at the next render: the crosshair is aimed (and the carried piece drawn) from where the eye is this frame.
    cam.updateMatrixWorld();
    this.view.cutAway(cam.position);
  }

  /**
   * How far from `from` along `dir` the celebration's camera can go, up to `far`, short of anything in the way: and, with
   * `walls`, inside the room's walls. Without, it goes out through them (they are cut away), as far as it still sees only
   * the room, but not through the floor or ceiling.
   */
  private clear(from: THREE.Vector3, dir: THREE.Vector3, far: number, walls: boolean): number {
    const [w, h, d] = this.desc.size;
    const lo = [-w / 2 + CLEAR, CLEAR, -d / 2 + CLEAR], hi = [w / 2 - CLEAR, h - CLEAR, d / 2 - CLEAR];
    const o = from.toArray(), v = dir.toArray();
    for (const i of walls ? [0, 1, 2] : [1]) {
      if (v[i] > 1e-9) far = Math.min(far, (hi[i] - o[i]) / v[i]);
      else if (v[i] < -1e-9) far = Math.min(far, (lo[i] - o[i]) / v[i]);
    }
    if (!walls && !this.seesOnlyRoom(from.clone().addScaledVector(dir, far))) {
      // Out past a wall the view only grows beyond the room's side of it as the camera goes back: find where it starts to.
      let ok = 0, over = far;
      for (let k = 0; k < 14; k++) {
        const mid = (ok + over) / 2;
        if (this.seesOnlyRoom(from.clone().addScaledVector(dir, mid))) ok = mid;
        else over = mid;
      }
      far = ok;
    }
    this.raycaster.set(from, dir);
    this.raycaster.far = far + CLEAR;
    const hit = this.raycaster.intersectObjects(this.view.surfaces, false).find((x) => shown(x.object) && (walls || !x.object.userData.wall));
    return Math.max(0, hit ? Math.min(far, hit.distance - CLEAR) : far);
  }

  /**
   * Whether the camera, turned as it is, would see only the room from `at`: inside it, or out past a wall with every
   * edge of the view passing in through the room's side of that wall (between the floor, the ceiling and the walls
   * either side), and so all of the view.
   */
  private seesOnlyRoom(at: THREE.Vector3): boolean {
    const [w, h, d] = this.desc.size;
    const half = [w / 2, 0, d / 2];
    const cam = this.camera;
    const ty = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), tx = ty * cam.aspect;
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const edges = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) =>
      forward.clone().addScaledVector(right, a * tx).addScaledVector(up, b * ty).toArray());
    const c = at.toArray();
    for (const i of [0, 2]) {
      const j = 2 - i;
      for (const side of [-1, 1]) {
        const plane = side * half[i];
        // How far out past this wall it stands. Short of it by less than CUT, the wall is cut away all the same (see
        // shell.ts), and the view must look away from where it was.
        const past = side * (c[i] - plane);
        if (past <= -CUT) continue;
        for (const r of edges) {
          // It must come back in through the plane, and between the floor, the ceiling and the walls either side.
          if (side * r[i] >= 0) return false;
          if (past <= 0) continue;
          const s = (plane - c[i]) / r[i];
          const y = c[1] + r[1] * s, across = c[j] + r[j] * s;
          if (y < 0 || y > h || Math.abs(across) > half[j]) return false;
        }
      }
    }
    return true;
  }

  /**
   * The room is solved: from now on the controls do nothing, and the camera stands back to watch the robot turn
   * round, dance and end (see SHOT_BACK). The balloons drop where they will be seen from where it ends up. The more
   * `help` the person had, the less of it there is. Unaided, it dances the first of `dances` it has room for there,
   * else the bow; with hints, it gives the first of `hoorays` it has room for, else the cheer; and it ends with the
   * first of `endings` it has room for after either, else the wave. With `balloons` false (a tutorial room), none drop.
   * What it played is returned, the dance only if unaided and the hooray only with hints, or null if it was celebrating
   * already.
   */
  celebrate({ help, dances, hoorays, endings, balloons = true }: { help: Help; dances: Dance[]; hoorays: Hooray[]; endings: Ending[]; balloons?: boolean }): { dance: Dance | null; hooray: Hooray | null; ending: Ending } | null {
    if (this.finale) return null;
    const cam = this.camera;
    const from = cam.position.clone(), turned = cam.quaternion.clone();
    const fromLook = from.clone().addScaledVector(cam.getWorldDirection(new THREE.Vector3()), THREE.MathUtils.clamp(this.aim()?.distance ?? 3, 1.5, 4));
    const middle = new THREE.Vector3(this.x, this.feet + SHOT_MIDDLE, this.z);
    // Each way round: as far back as it can stand inside the room, or out through a wall behind if it still sees only
    // the room there and stands clear of the walls it is not outside, which would be cut away and show the dark.
    // Nearer is worse, and so is further round.
    const [w, , d] = this.desc.size;
    const uncut = (p: THREE.Vector3) => [[p.x, w / 2], [p.z, d / 2]].every(([c, half]) => Math.abs(c) >= half || Math.abs(c) <= half - CLEAR);
    let best: { out: THREE.Vector3; room: number; score: number } | null = null;
    for (const side of SHOT_SIDES) {
      const a = this.yaw + side * this.side;
      const out = new THREE.Vector3(Math.sin(a) * Math.cos(SHOT_RISE), Math.sin(SHOT_RISE), Math.cos(a) * Math.cos(SHOT_RISE));
      cam.position.copy(middle).addScaledVector(out, SHOT_BACK);
      cam.lookAt(this.shotLook(middle, out, SHOT_BACK));
      cam.updateMatrixWorld();
      let room = this.clear(middle, out, SHOT_BACK, true);
      if (room < SHOT_BACK - 0.01) {
        const beyond = this.clear(middle, out, SHOT_BACK, false);
        if (beyond > room && uncut(middle.clone().addScaledVector(out, beyond))) room = beyond;
      }
      const score = room - SHOT_TURN * Math.abs(Math.abs(side) - SHOT_SIDES[0]);
      if (!best || score > best.score + 1e-3) best = { out, room, score };
    }
    const to = middle.clone().addScaledVector(best!.out, best!.room);
    const look = this.shotLook(middle, best!.out, best!.room);
    cam.position.copy(to);
    cam.lookAt(look);
    cam.updateMatrixWorld();
    const shot = cam.clone();
    // Back where it was until the first frame moves it.
    cam.position.copy(from);
    cam.quaternion.copy(turned);
    cam.updateMatrixWorld();
    const face = Math.atan2(this.x - to.x, this.z - to.z);
    const unaided = !help.hints && !help.watched, hinted = help.hints > 0 && !help.watched;
    const fits = ({ dance, hooray, ending }: { dance: Dance; hooray: Hooray; ending: Ending }) => this.view.danceFits({
      stance: { x: this.x, y: this.feet, z: this.z, yaw: this.yaw, pitch: this.pitch, carrying: false, cheer: { t: 0, face, help, dance, hooray, ending } },
    });
    // The bow, the cheer and the wave are the bow's own, which always has room.
    const dance = (unaided && dances.find((candidate) => candidate === 'bow' || fits({ dance: candidate, hooray: 'arms', ending: 'wave' }))) || 'bow';
    const hooray = (hinted && hoorays.find((candidate) => candidate === 'arms' || fits({ dance, hooray: candidate, ending: 'wave' }))) || 'arms';
    const ending = endings.find((candidate) => candidate === 'wave' || fits({ dance, hooray, ending: candidate })) ?? 'wave';
    this.finale = { t: 0, from, fromLook, to, look, bank: SHOT_BANK * this.side, face, help, dance, hooray, ending };
    this.keys.clear();
    this.holdingReset = false;
    this.resetHeld = 0;
    this.toolClick = null;
    this.view.setHover(null);
    this.view.setPreview(null);
    if (balloons) this.view.dropBalloons(shot, new THREE.Vector3(this.x, this.feet, this.z), help);
    return { dance: unaided ? dance : null, hooray: hinted ? hooray : null, ending };
  }

  /**
   * The line from the camera through the mouse at (`clientX`, `clientY`) on the page, or through the middle of the
   * view while the mouse is caught.
   */
  private lineThrough({ clientX, clientY }: { clientX: number; clientY: number }): THREE.Ray {
    const frame = this.canvas.getBoundingClientRect();
    const pointer = document.pointerLockElement === this.canvas
      ? new THREE.Vector2(0, 0)
      : new THREE.Vector2(((clientX - frame.left) / frame.width) * 2 - 1, 1 - ((clientY - frame.top) / frame.height) * 2);
    const line = new THREE.Raycaster();
    line.setFromCamera(pointer, this.camera);
    return line.ray;
  }

  /** What the camera looks at from `out` of the robot's middle, `dist` away: beside it, so it is on the left third. */
  private shotLook(middle: THREE.Vector3, out: THREE.Vector3, dist: number): THREE.Vector3 {
    const right = new THREE.Vector3(out.z, 0, -out.x).normalize();
    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect;
    return middle.clone().addScaledVector(right, SHOT_THIRD * dist * half);
  }

  /**
   * The camera's move to watch the robot celebrate: out of rest quickly and into place slowly, arcing up and banking
   * a little on the way, then drifting in.
   */
  private playFinale(dt: number): void {
    const f = this.finale!;
    f.t += dt;
    // As a critically damped spring comes to rest.
    const k = SHOT_RATE * f.t, u = 1 - (1 + k) * Math.exp(-k);
    const s = Math.min(1, Math.max(0, (f.t - 1.5) / 7.5)), drift = 0.07 * s * s * (3 - 2 * s);
    const cam = this.camera;
    cam.position.lerpVectors(f.from, f.to, u);
    cam.position.y += SHOT_ARC * Math.sin(Math.PI * u);
    cam.position.lerp(f.look, drift);
    cam.lookAt(new THREE.Vector3().lerpVectors(f.fromLook, f.look, Math.min(1, u * 1.15)));
    cam.rotateZ(f.bank * Math.sin(Math.PI * u));
    cam.updateMatrixWorld();
    this.view.cutAway(cam.position);
    // The robot, once the camera is far enough out of its head not to have it fill the view; before, only its ball.
    const p = cam.position;
    this.view.setFigure({ x: this.x, y: this.feet, z: this.z, yaw: this.yaw, pitch: this.pitch, carrying: false, cheer: { t: f.t, face: f.face, help: f.help, dance: f.dance, hooray: f.hooray, ending: f.ending } },
      !(Math.hypot(p.x - this.x, p.z - this.z) > 0.8 || p.y > this.feet + 2.1));
  }

  /** How far the room's walls stand from the eye along the level direction (dx, dz). */
  private wallAlong(dx: number, dz: number): number {
    const [w, , d] = this.desc.size;
    const to = (p: number, v: number, half: number) => (v > 1e-9 ? (half - p) / v : v < -1e-9 ? (-half - p) / v : Infinity);
    return Math.min(to(this.x, dx, w / 2), to(this.z, dz, d / 2));
  }

  /** How far the player's round foot, standing at (x, z), is out through the room's walls: 0 or less inside them. */
  private outside({ x, z }: { x: number; z: number }): number {
    const [w, , d] = this.desc.size;
    return Math.max(Math.abs(x) - (w / 2 - RADIUS), Math.abs(z) - (d / 2 - RADIUS));
  }

  private free(x: number, z: number): boolean {
    if (this.outside({ x, z }) > 0) return false;
    for (const plant of this.view.obstacles) if (inPlant({ plant, x, z })) return false;
    for (const footprint of this.boxes) if (inFootprint({ footprint, x, z })) return false;
    return true;
  }

  /** What the player stands in at (x, z) (see StandingIn). */
  private standingIn({ x, z }: { x: number; z: number }): StandingIn {
    const plants = new Set<number>(), footprints = new Set<number>();
    this.view.obstacles.forEach((plant, index) => { if (inPlant({ plant, x, z })) plants.add(index); });
    this.boxes.forEach((footprint, index) => { if (inFootprint({ footprint, x, z })) footprints.add(index); });
    return { plants, footprints, outside: this.outside({ x, z }) };
  }

  /**
   * Whether the player, standing in `from` (see standingIn), may step to (x, z): into no plant or part it is not in
   * already, and inside the room's walls or, already out through them, no further out.
   */
  private mayStep({ x, z, from }: { x: number; z: number; from: StandingIn }): boolean {
    const outside = this.outside({ x, z });
    if (outside > 0 && outside > from.outside) return false;
    if (this.view.obstacles.some((plant, index) => !from.plants.has(index) && inPlant({ plant, x, z }))) return false;
    return !this.boxes.some((footprint, index) => !from.footprints.has(index) && inFootprint({ footprint, x, z }));
  }

  /**
   * A click pressed (`back` for a right click, `coarse` with Shift). On a part, either button grabs it, to be dragged
   * (see grab). Carrying a tool, off any handle, nothing happens yet: let go soon it is a stroke, held it puts the tool
   * down (see mouseUp and update). Otherwise it acts at once: carrying, a click or a right click puts the piece down;
   * and a click still works one way or the other a part that no drag works (see grab).
   */
  mouseDown({ back, coarse }: { back: boolean; coarse: boolean }): void {
    const aim = this.aim();
    // On a part, either button grabs it, to be dragged (see grab).
    if (this.grab({ aim, back })) return;
    const onHandle = !!aim?.handle;
    if (this.sim().tools?.has(this.sim().held()) && !onHandle) {
      this.toolClick = { back, coarse, held: 0, done: false };
      return;
    }
    // Carrying, a click just off a part's handle that would put the piece nowhere works the part, as it would with
    // empty hands (see partNear), so that a click at a winch's crank with a weight in hand is not taken for a put, and
    // refused.
    const part = this.sim().held() !== null && !onHandle ? this.partNear({ aim }) : null;
    if (part) {
      this.view.reach(part.at.point, false);
      const worked = this.work({ handleId: part.handleId, dir: this.wayOf({ handleId: part.handleId, aim: part.at, button: back ? -1 : 1 }), n: coarse ? COARSE : 1 });
      this.onInput?.({ kind: back ? 'right_click' : 'left_click', result: worked });
      return;
    }
    const putting = this.sim().held() !== null && !onHandle;
    const result = this.click(back || putting ? -1 : 1, coarse);
    this.onInput?.({ kind: putting ? 'put' : back ? 'right_click' : 'left_click', result: result ?? undefined });
  }

  /**
   * Carrying a piece that a put would set down nowhere, and aimed at no seat that would take it but for one thing (see
   * putting), the part a click would work were the hands empty (see target): a handle, or a part worked by clicking
   * it, in reach. A seat with something in its way does not count: that thing may be the part. Null otherwise, and
   * wherever the put would go.
   */
  private partNear({ aim }: { aim: Aim | null }): { handleId: string; at: Aim } | null {
    const sim = this.sim();
    const { drop, away } = this.putting(aim);
    if (drop || (away && !inTheWay(away.reason))) return null;
    const target = this.target((a) => this.aimable(a) && (!!a.handle || !!(a.body && sim.handlesOn(a.body).length)));
    if (!target || !this.reaches(target)) return null;
    const handleId = target.handle ?? (target.body ? sim.handlesOn(target.body, target.point)[0]?.id : undefined);
    return handleId ? { handleId, at: target } : null;
  }

  /**
   * A click let go: one on a carried tool, let go before it was held long enough to put the tool down, is a stroke, a
   * click's out and back, a right click's out, down and drawn back.
   */
  mouseUp(): void {
    const drag = this.drag;
    this.drag = null;
    if (drag && !drag.stepped && !this.paused && !this.finale) this.letGo({ handleId: drag.handleId });
    const held = this.toolClick;
    this.toolClick = null;
    if (!held || held.done || this.paused || this.finale) return;
    this.onInput?.({ kind: held.back ? 'pull' : 'push', result: this.stroke(held.back ? -1 : 1, held.coarse) ?? undefined });
  }

  update(dt: number): void {
    if (this.lastTurn) this.lastTurn.age += dt;
    if (this.finale) {
      if (!this.watching) this.walk({ ahead: 0, aside: 0, fast: false });
      this.follow();
      this.playFinale(dt);
      return;
    }
    const f = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    const s = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    const fast = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    // In a room with a body, the room walks it, as it steps (see core/body.ts); the player is where it is.
    if (this.sim().body) {
      if (dt > 0 && !this.watching) this.walk({ ahead: this.paused ? 0 : f, aside: this.paused ? 0 : s, fast });
      this.follow();
    } else {
      this.refreshBoxes();
      if ((f || s) && !this.paused) {
        const speed = WALK * dt * (fast ? 1.8 : 1) / Math.hypot(f, s);
        this.tryMove((-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) * speed, (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) * speed);
      }
    }
    // The side the celebration's camera favours (see celebrate): the right, or the left while a wall close on the right
    // would leave it no room there.
    const right = this.wallAlong(Math.cos(this.yaw), -Math.sin(this.yaw)), left = this.wallAlong(-Math.cos(this.yaw), Math.sin(this.yaw));
    if (this.side === 1 ? right < CRAMPED && left > right : right > ROOMY || right > left + ROOMY - CRAMPED) this.side = this.side === 1 ? -1 : 1;
    this.syncCamera(dt);
    // Holding R fills a bar, and when it is full the room goes back as it started: once, until R is let go.
    if (!this.holdingReset || this.paused) this.resetHeld = 0;
    else if (this.resetHeld < 1) {
      this.resetHeld = Math.min(1, this.resetHeld + dt / RESET_HOLD);
      if (this.resetHeld === 1) {
        this.sim().reset();
        this.onInput?.({ kind: 'reset' });
      }
    }
    // A click held on a carried tool fills a bar while the crosshair is where the tool would go down, and when it is
    // full the tool goes down there; or where it would go into a seat but for one thing (see holdPuts), and when it is
    // full the put is refused, saying why. Anywhere else the bar stays empty and letting go makes the stroke, not a put
    // refused as "Nothing to set it on there".
    if (this.toolClick && !this.toolClick.done) {
      if (this.paused || !this.sim().tools?.has(this.sim().held())) this.toolClick = null;
      else if (!this.holdPuts({ aim: this.aim() })) this.toolClick.held = 0;
      else {
        this.toolClick.held = Math.min(1, this.toolClick.held + dt / TOOL_PUT_HOLD);
        if (this.toolClick.held === 1) {
          this.toolClick.done = true;
          this.onInput?.({ kind: 'put', result: this.click(-1, false) ?? undefined });
        }
      }
    }
    // A part dragged and waited for, a stop or two behind (see DRAG_AHEAD), steps on as it comes on, the mouse still;
    // it is let go when the room pauses.
    if (this.paused) this.drag = null;
    if (this.drag) this.drag.pullAge += dt;
    this.followHand();
    const aim = this.aim();
    const sim = this.sim();
    // Carrying a tool, it is drawn in the hand where a stroke would start from here; out on a stroke, the hand follows it.
    const line = this.toolLine(aim);
    const tool = line && sim.tools!.pose(sim.held()!, line.from, line.dir);
    this.view.setTool(tool);
    const grip = tool && (sim.tools!.out ? sim.position(sim.tools!.out) : tool.at);
    // The body, seen from its eye: all of it but its head below the eye (but while what the crosshair is on comes near
    // its feet), and all of it in mirrors.
    this.view.setFigure({ x: this.x, y: this.feet, z: this.z, yaw: this.yaw, pitch: this.pitch, carrying: sim.held() !== null && !tool, grip: grip ?? undefined, target: aim?.point }, true);
    // What a left click would work, so the highlight also shows a part found off the crosshair: a handle, with the part
    // it is on, or a part worked by clicking it. A piece a click would take is not lit: whether a thing lifts is found
    // by trying, as with anything in a room.
    // A part held, being dragged, stays lit wherever the crosshair is, as it goes out from under it.
    if (this.drag) this.view.setHover({ handle: this.drag.handleId, held: true });
    else {
      const target = this.target((a) => this.aimable(a));
      const works = target && this.workable(target) && (target.handle || (target.body && sim.handlesOn(target.body).length));
      this.view.setHover(works ? { body: target.handle ? undefined : target.body, handle: target.handle } : null);
    }
    // A tool shows in the hand where it points instead: no pale copy where it would land.
    if (sim.held() && !line) {
      const { drop, away } = this.putting(aim);
      // Aimed at a seat that would take it but for one thing, it is drawn red in the seat, turned as it is carried.
      const stuck = away ? { at: away.at, rot: sim.carriedRotation() } : !drop && aim ? this.stuckPose(aim) : null;
      this.view.setPreview(drop ? { ...drop.pose, surface: drop.surface, ok: true } : stuck ? { ...stuck, surface: away?.at ?? aim!.point, ok: false } : null);
    }
  }

  /**
   * Where to draw the carried piece red, it being unable to go where the crosshair is: resting on an upward face,
   * or against any other (a wall, a machine's side) just clear of it, in front. Null if that would put it in the
   * player's face.
   */
  private stuckPose(aim: Aim): Placement | null {
    const sim = this.sim();
    const box = sim.carriedBounds();
    if (!box) return null;
    const rot = sim.carriedRotation();
    const corners: Vec3[] = [];
    for (const x of [box.min[0], box.max[0]]) for (const y of [box.min[1], box.max[1]]) for (const z of [box.min[2], box.max[2]]) corners.push(rotate(rot, [x, y, z]));
    let at: Vec3;
    const held = this.leash(aim.point);
    if (held !== aim.point) at = sim.restingPose(held)!.at;
    else if (aim.normal[1] > 0.6) at = sim.restingPose(aim.point)!.at;
    else {
      // Its middle out from the face by as far as it reaches that way, so all of it is in front.
      const mid = scale(corners.reduce((a, c) => add(a, c), [0, 0, 0] as Vec3), 1 / 8);
      const out = Math.max(...corners.map((c) => dot(sub(c, mid), aim.normal)));
      at = sub(add(aim.point, scale(aim.normal, out + 0.005)), mid);
    }
    // Kept inside the room's walls, floor and ceiling, so no part of it is hidden behind them.
    const [w, h, d] = this.desc.size;
    const lo = [0, 1, 2].map((i) => at[i] + Math.min(...corners.map((c) => c[i])));
    const hi = [0, 1, 2].map((i) => at[i] + Math.max(...corners.map((c) => c[i])));
    [[-w / 2, w / 2], [0, h], [-d / 2, d / 2]].forEach(([a, b], i) => {
      const shift = lo[i] < a ? a - lo[i] : hi[i] > b ? b - hi[i] : 0;
      at[i] += shift; lo[i] += shift; hi[i] += shift;
    });
    // How near its box comes to the eye.
    const gap = Math.hypot(...[0, 1, 2].map((i) => Math.max(lo[i] - aim.origin[i], 0, aim.origin[i] - hi[i])));
    return gap < 0.2 ? null : { at, rot };
  }

  /**
   * Where a right click would put the carried piece: where a hint's lit copy of it is, if the line of sight reaches the
   * copy (see intoCopy); else into the free seat the crosshair points at, else on the upward face it is on, if it would
   * stand there; else into a free seat where it would be drawn red (see seatAtStuck). Null when it can go nowhere, and
   * when the crosshair points at a seat that would take it only turned right (see putting). Wherever it goes, it must be
   * handed there, along the line of sight or from the point the crosshair is on (see handed), so nothing is put through
   * glass or a wall. In a room with a reach of its own, only where the piece would rest within the robot's reach (see
   * putting).
   */
  drop(aim: Aim | null): Drop | null {
    return this.putting(aim).drop;
  }

  /**
   * Where a right click would put the carried piece (see drop); or, where it would go nowhere, the seat the crosshair
   * points at that would take it but for one thing, and what (`away`, see Sim.refusingSeats): taken, its cable short,
   * or the piece turned otherwise. Aimed at a seat that would take it turned right, it goes nowhere else, as turned
   * right it would go in the seat: not onto whatever lies behind it. Aimed at one taken or out of its cable's reach, it
   * goes by the rules for a loose put as it did, onto what is in the seat, or as far as its cable lets it, and the seat
   * says why only where it would go nowhere. In a room with a reach of its own, where the piece would rest out of the
   * robot's reach, it goes nowhere, and is too far (`tooFar`, the put it would be, see within).
   */
  private putting(aim: Aim | null): { drop: Drop | null; away: { id: string; at: Vec3; reason: SeatRefusal } | null; tooFar?: Drop } {
    const sim = this.sim();
    const box = sim.carriedBounds();
    if (!aim || !box) return { drop: null, away: null };
    const from = outFromFace(aim);
    const atTheCopy = this.intoCopy({ aim, from, box });
    if (atTheCopy) return this.within({ drop: atTheCopy });
    const open = sim.openSeats();
    for (const s of this.seatsAimedAt({ aim, from, box, seats: open })) {
      const pose = sim.placement(s.at);
      if (pose?.seat === s.id) return this.within({ drop: { at: s.at, pose, surface: sim.surfaceBelow(s.at[0], s.at[2], s.at[1]) ?? s.at } });
    }
    // A seat with something standing in its room (`in the way`, the robot's own body too) says so only where the piece
    // would go nowhere else, and never stands in for another seat the crosshair is on that would take it but for one thing.
    const aimedAway = this.seatsAimedAt({ aim, from, box, seats: sim.refusingSeats() });
    const refusing = aimedAway.find((seat) => !inTheWay(seat.reason)) ?? null;
    if (refusing?.reason === 'wrong way round' || refusing?.reason === 'out of square') return { drop: null, away: refusing };
    const drop = this.loose({ aim, from, box });
    if (drop) return this.within({ drop });
    const away = refusing ?? aimedAway[0] ?? null;
    // Where no seat says why, the piece is drawn red where it would be (see stuckPose): there, in a free seat that would
    // take it, it goes in.
    const atStuck = away ? null : this.seatAtStuck({ aim, from, box, open });
    return atStuck ? this.within({ drop: atStuck }) : { drop: null, away };
  }

  /**
   * Where the carried piece goes that would be drawn red, unable to go where the crosshair is (see stuckPose): into the
   * free seat of `open` (Sim.openSeats) that would take it nearest where it is drawn, if that is within the seat's catch
   * of the seat's point, in reach, and the piece could be handed there (see handed). Null if none. A seat there that
   * would not take it says nothing: where eyes stand close together and each takes a hook its own way, a put near any
   * of them would say the hook went in turned another way. Sea chest: aimed at the chest's back wall, the rod, which all
   * but spans the chest, is drawn red out from the wall as far as it reaches, 6.8 cm from where the chest takes it and
   * turned just so, and a put there goes into the chest.
   */
  private seatAtStuck({ aim, from, box, open }: {
    aim: Aim; from: Vec3; box: { min: Vec3; max: Vec3 }; open: ReturnType<Sim['openSeats']>;
  }): Drop | null {
    const sim = this.sim();
    const stuck = this.stuckPose(aim);
    if (!stuck) return null;
    const near = open
      .filter((s) => length(sub(stuck.at, s.at)) <= s.radius && length(sub(s.at, aim.origin)) <= REACH)
      .sort((a, b) => length(sub(stuck.at, a.at)) - length(sub(stuck.at, b.at)));
    for (const s of near) {
      const pose = sim.placement(s.at);
      if (pose?.seat === s.id && this.handed(from, s, box)) {
        return { at: s.at, pose, surface: sim.surfaceBelow(s.at[0], s.at[2], s.at[1]) ?? s.at };
      }
    }
    return null;
  }

  /**
   * A put found (see putting), kept where the robot reaches the piece resting there, as the room holds a put (see
   * Sim.settingDown); else, in a room with a reach of its own, no put, and too far: the put kept as `tooFar`.
   */
  private within({ drop }: { drop: Drop }): { drop: Drop | null; away: null; tooFar?: Drop } {
    const sim = this.sim();
    return sim.inReach({ body: sim.held()!, pose: drop.pose }) ? { drop, away: null } : { drop: null, away: null, tooFar: drop };
  }

  /**
   * Whether a click held on a carried tool, aimed so, tries a put once it has been held for TOOL_PUT_HOLD (see update):
   * where the tool would go down (see drop), and where it would go into a seat but for one thing, the seat out of the
   * robot's reach or refusing it (see putting), so the put says why it does not go: in Sawpit, held at the boat hook's
   * pegs from 1.1 m off, or from right under them, where the robot's own body stands in the hook's room, the bar comes,
   * and letting go does not thrust the hook at the wall. Not a seat with a piece in it already (`taken`): what lies in
   * a seat, a pole in its loops, is what a stroke may be aimed at.
   */
  private holdPuts({ aim }: { aim: Aim | null }): boolean {
    const { drop, away, tooFar } = this.putting(aim);
    return drop !== null || tooFar?.pose.seat !== undefined || (away !== null && away.reason !== 'taken');
  }

  /**
   * Where a right click would put the carried piece aimed at no seat (see drop): as far as its cable reaches, or on the
   * upward face the crosshair is on, or the nearest spot it would stand; null if nowhere.
   */
  private loose({ aim, from, box }: { aim: Aim; from: Vec3; box: { min: Vec3; max: Vec3 } }): Drop | null {
    const sim = this.sim();
    if (aim.distance > REACH) return null;
    // Aimed past where its cable reaches, it goes as far as the cable lets it, the way the crosshair points.
    const held = this.leash(aim.point);
    if (held !== aim.point) {
      const pose = sim.placement(held);
      // Held at its cable's end, the hand lowers it there, so it is handed from just above that spot.
      const above = add(held, [0, OUT, 0]);
      return pose ? this.standOrFall(held, pose, above, box) : this.nearby(held, above, box);
    }
    if (aim.normal[1] > 0.6) {
      // Into a seat near the crosshair, or down where aimed if it would stand there, or fall over at once, rather than
      // balance on an edge.
      const pose = sim.placement(aim.point);
      if (pose && this.handed(from, pose, box)) return this.standOrFall(aim.point, pose, from, box);
    }
    return this.nearby(aim.point, from, box);
  }

  /**
   * Where the carried piece goes aimed at the lit copy a hint shows of it, turned as the copy is (the hint says to turn
   * it so, and the put turns it first): if the line of sight reaches the room the copy fills (its box) before anything
   * else and in reach, or passes as near the copy's point as a seat would catch it and the piece could be handed there,
   * as for a seat (see seatsAimedAt), into the free seat the copy is in, or else down where the copy is, if it fits
   * there and would stand (see firm). The copy is see-through, so the crosshair is on whatever lies behind it, and the
   * rules for that would take the piece there: some way past a copy on a floor, and past one on a narrow top, to the
   * floor or the wall beyond, or nowhere. Null when no copy of the carried piece is shown, the line of sight does not
   * reach it, or the piece cannot go there.
   */
  private intoCopy({ aim, from, box }: { aim: Aim; from: Vec3; box: { min: Vec3; max: Vec3 } }): Drop | null {
    const sim = this.sim();
    const copy = this.hintCopy;
    if (!copy || copy.body !== sim.held()) return null;
    const enter = entry(aim, copy.at, copy.rot, box);
    const first = enter !== null && enter <= aim.distance && enter <= REACH;
    // A small piece, a hook, fills too little room to aim into: the line of sight passing near its point will do.
    const toCopy = sub(copy.at, aim.origin), along = dot(toCopy, aim.dir), off = length(sub(toCopy, scale(aim.dir, along)));
    const near = along > 0 && along <= REACH && off <= SEAT_CATCH && along - SEAT_CATCH <= aim.distance
      && (this.handed(from, copy, box) || (along < aim.distance - OUT && this.handed(add(aim.origin, scale(aim.dir, along)), copy, box)));
    if (!first && !near) return null;
    return sim.asIfTurned({ rot: copy.rot, ask: () => {
      // A copy in a free seat goes into that seat. Else the piece goes down on the point under the copy's middle, level
      // with its underside, where a piece turned as the copy is rests just where the copy is (see Sim.restingPose).
      const seat = sim.openSeats().find((open) => length(sub(open.at, copy.at)) < 0.02);
      const copyBounds = sim.carriedBounds(copy.rot)!;
      const at: Vec3 = seat ? seat.at : [
        copy.at[0] + (copyBounds.min[0] + copyBounds.max[0]) / 2,
        copy.at[1] + copyBounds.min[1] - 0.003,
        copy.at[2] + (copyBounds.min[2] + copyBounds.max[2]) / 2,
      ];
      const pose = sim.placement(at);
      if (!pose || (seat && pose.seat !== seat.id)) return null;
      const turn = upright(copy.rot);
      if (!pose.seat && !this.firm(pose, sim.carriedBounds(quatConj(turn))!, turn)) return null;
      return { at, pose, surface: seat ? sim.surfaceBelow(at[0], at[2], at[1]) ?? at : at, turn: copy.rot };
    } });
  }

  /**
   * Where a piece aimed down at `at`, where the sim would set it in `pose`, goes: there if it would stand there (or
   * a seat takes it); else the nearest spot it would stand (see nearby); else there after all if it would fall over
   * at once, as a board set down on its edge on open floor lies down flat (see stance); else, where it would balance,
   * laid on its side there (see laidDown); never balancing.
   */
  private standOrFall(at: Vec3, pose: Placement, from: Vec3, box: { min: Vec3; max: Vec3 }): Drop | null {
    const turn = upright(this.sim().carriedRotation());
    const stance = pose.seat ? 'firm' : this.stance(pose, this.sim().carriedBounds(quatConj(turn))!, turn);
    if (stance === 'firm') return { at, pose, surface: at };
    return this.nearby(at, from, box) ?? (stance === 'topples' ? { at, pose, surface: at } : this.laidDown({ at, from }));
  }

  /**
   * Where a piece that would only balance at `at` as carried goes laid on its side instead: turned the least way that
   * brings a face of its box flat onto the floor, of the faces turned downward the one nearest straight down that it
   * would rest on steadily (tipped LAID_STEADY or more before it went over: a slab is never stood on its foot), and set
   * down there if it would stand so and could be handed (see handed), the put turning it first, as at a hint's copy. A
   * slab carried standing, tipped part way, and aimed at open floor would balance on an edge of its foot and be refused
   * (Leaning pair); it lies down on its face instead. Null for a piece carried square already (a block on a thin
   * wall top balances however it is turned), one that must stand as carried (BodyDef.standsAsCarried), and where laid
   * down it would go into a seat (turning a piece into one is the player's to do), overlap something, still balance,
   * or not be handed.
   */
  private laidDown({ at, from }: { at: Vec3; from: Vec3 }): Drop | null {
    const sim = this.sim();
    // A piece that goes down only into a seat may go on the floor only as it is carried, as the floor's checks tried it.
    const held = sim.desc.bodies.find((b) => b.id === sim.held());
    if (!held || held.standsAsCarried || held.seatsOnly) return null;
    const carried = sim.carriedRotation();
    const own = sim.carriedBounds()!;
    const extent = [0, 1, 2].map((i) => own.max[i] - own.min[i]);
    const faces = [0, 1, 2].flatMap((i) => [1, -1].map((sign) => {
      const normal = rotate(carried, [0, 1, 2].map((j) => (j === i ? sign : 0)) as Vec3);
      const across = extent.filter((_, j) => j !== i);
      return { normal, down: -normal[1], steady: Math.atan2(Math.min(...across) / 2, extent[i] / 2) };
    }));
    for (const face of faces.filter((f) => f.down > 1e-3 && f.steady >= LAID_STEADY).sort((a, b) => b.down - a.down)) {
      const tilt = Math.acos(Math.min(1, face.down));
      // Square on that face already, laying it down changes nothing.
      if (tilt < 1e-3) continue;
      const laid = quatMul(quatAxisAngle(normalize(cross(face.normal, [0, -1, 0])), tilt), carried);
      const drop = sim.asIfTurned({ rot: laid, ask: (): Drop | null => {
        const laidPose = sim.placement(at);
        const turn = upright(laid);
        if (laidPose && !laidPose.seat && this.firm(laidPose, sim.carriedBounds(quatConj(turn))!, turn) && this.handed(from, laidPose, own)) {
          return { at, pose: laidPose, surface: at, turn: laid };
        }
        // Laid flat it needs more room than it did on its edge: the nearest spot it fits and stands, as for any put.
        const near = this.nearby(at, from, own);
        return near && !near.pose.seat ? { ...near, turn: laid } : null;
      } });
      if (drop) return drop;
    }
    return null;
  }

  /**
   * Where a carried piece on a cable can be set down toward the surface point `p`: `p` itself if its cables reach
   * there; else the farthest spot they reach on the way to `p` from under where they come from, on the surface
   * below at `p`'s level, so it is held at the end of its cable as a hand holding it would be, and its cable is
   * drawn no longer than it is. `p` if the piece is on no cable, or not even that first spot is reached.
   */
  private leash(p: Vec3): Vec3 {
    const sim = this.sim();
    const from = sim.leashFrom();
    if (!from || sim.reaches(p)) return p;
    const spot = (t: number) => sim.surfaceBelow(from[0] + (p[0] - from[0]) * t, from[2] + (p[2] - from[2]) * t, p[1] + 0.06);
    let best = spot(0);
    if (!best || !sim.reaches(best)) return p;
    let lo = 0, hi = 1;
    for (let k = 0; k < 12; k++) {
      const t = (lo + hi) / 2, s = spot(t);
      if (s && sim.reaches(s)) { lo = t; best = s; } else hi = t;
    }
    return best;
  }

  /**
   * The spot nearest `p` where the carried piece fits and stands firm, on about the same level, and could be
   * handed from `from` (see handed): for a piece that does not quite fit where the crosshair is, or a crosshair on a
   * rim or a wall. It looks out to half the piece's width and 6 cm more, so a piece aimed at a pan's rim or against a
   * wall comes to rest inside or beside it, but never down to a floor far below, never onto an edge it would only
   * balance on, and never on the far side of the wall or the glass the crosshair is on: the piece's middle stays on
   * `from`'s side of that face. Handed along a clear line is not enough alone: a piece turned so that a corner of its
   * box stands out past a pane thinner than that reaches it along a clear line from in front, and would go in through a
   * shut glass door so.
   */
  private nearby(p: Vec3, from: Vec3, box: { min: Vec3; max: Vec3 }): Drop | null {
    const sim = this.sim();
    // The face the crosshair is on, facing `from`, which stands just out from it.
    const facing = scale(sub(from, p), 1 / length(sub(from, p)));
    const middle = [0, 1, 2].map((i) => (box.min[i] + box.max[i]) / 2) as Vec3;
    const onOurSide = (pose: Placement) => dot(sub(add(pose.at, rotate(pose.rot, middle)), p), facing) >= 0;
    // Its box turned so the face that is down is its underside: on a piece tilted onto its side, a side.
    const turn = upright(sim.carriedRotation());
    const standingBox = sim.carriedBounds(quatConj(turn))!;
    const half = Math.max(-standingBox.min[0], standingBox.max[0], -standingBox.min[2], standingBox.max[2]);
    // Far enough to get past a rim or a wall's thickness and half the piece, aimed at the wall's far side.
    const reach = Math.min(0.5, half + 0.06), step = Math.max(0.01, reach / 6);
    const spots: { at: Vec3; d: number; clear: boolean }[] = [];
    // Every column looked down: how high its top is (a column that starts inside something is a wall).
    const columns: { x: number; z: number; top: number }[] = [];
    for (let r = step; r <= reach + 1e-9; r += step) {
      const n = Math.max(8, Math.ceil((2 * Math.PI * r) / step));
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n;
        const x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r;
        const s = sim.surfaceBelow(x, z, p[1] + 0.06);
        columns.push({ x, z, top: !s ? -Infinity : s[1] > p[1] + 0.059 ? Infinity : s[1] });
        // Nothing within 15 cm below: no spot here.
        if (s && s[1] <= p[1] + 0.059 && s[1] >= p[1] - 0.15) spots.push({ at: s, d: Math.hypot(r, s[1] - p[1]), clear: true });
      }
    }
    // Try first the spots with nothing standing more than a lift above them within the piece's narrowest half-width,
    // nearest first: next to a rim, the nearest spots are all ones the piece would overlap it at. Each try costs a
    // test per part, so a piece of many parts gets fewer.
    const narrow = Math.min(-standingBox.min[0], standingBox.max[0], -standingBox.min[2], standingBox.max[2]);
    for (const s of spots) s.clear = columns.every((c) => c.top <= s.at[1] + 0.06 || Math.hypot(c.x - s.at[0], c.z - s.at[2]) >= narrow);
    spots.sort((a, b) => Number(b.clear) - Number(a.clear) || a.d - b.d);
    const parts = sim.desc.bodies.find((b) => b.id === sim.held())!.parts.filter((q) => !q.visualOnly).length;
    for (const s of spots.slice(0, Math.max(8, Math.min(24, Math.round(240 / parts))))) {
      const pose = sim.placement(s.at);
      if (pose && onOurSide(pose) && this.firm(pose, standingBox, turn) && this.handed(from, pose, box)) return { at: s.at, pose, surface: s.at };
    }
    return null;
  }

  /**
   * How the piece would rest there, from the points across its underside with something within 6 cm below them (no
   * further than a piece set down is ever lifted to clear what it overlaps). 'firm' if they reach at least 3 cm past
   * its middle on every side (less for a small piece): so it may settle onto a tilted pan, bridge a gap on its ends or
   * balance across a narrow pillar. 'topples' if on some side of its middle there are none at all, so it falls over at
   * once onto what is below: a board set down on its edge on open floor lies down flat, and one hung out past its
   * middle over an edge drops off it. Else 'balances': held up only close under its middle, on a rim or a thin wall top.
   * `box` is the piece's in its own frame turned by `turn` (see `upright`).
   */
  private stance(pose: Placement, box: { min: Vec3; max: Vec3 }, turn: Quat): 'firm' | 'topples' | 'balances' {
    const sim = this.sim();
    const frame = quatMul(pose.rot, turn);
    const mid = [(box.min[0] + box.max[0]) / 2, (box.min[2] + box.max[2]) / 2];
    const half = [(box.max[0] - box.min[0]) / 2, (box.max[2] - box.min[2]) / 2];
    const margin = half.map((h) => Math.min(0.03, 0.3 * h));
    const across = (h: number, m: number) => [-0.9 * h, -0.6 * h, -0.3 * h, -m, 0, m, 0.3 * h, 0.6 * h, 0.9 * h];
    const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const u of across(half[0], margin[0])) for (const v of across(half[1], margin[1])) {
      const foot = add(pose.at, rotate(frame, [mid[0] + u, box.min[1], mid[1] + v]));
      const s = sim.surfaceBelow(foot[0], foot[2], foot[1] + 0.05);
      if (!s || s[1] < foot[1] - 0.06) continue;
      lo[0] = Math.min(lo[0], u); hi[0] = Math.max(hi[0], u);
      lo[1] = Math.min(lo[1], v); hi[1] = Math.max(hi[1], v);
    }
    if (lo[0] <= -margin[0] && hi[0] >= margin[0] && lo[1] <= -margin[1] && hi[1] >= margin[1]) return 'firm';
    return lo[0] > 0 || hi[0] < 0 || lo[1] > 0 || hi[1] < 0 ? 'topples' : 'balances';
  }

  /** Whether the piece would stand there (see stance). */
  private firm(pose: Placement, box: { min: Vec3; max: Vec3 }, turn: Quat): boolean {
    return this.stance(pose, box, turn) === 'firm';
  }

  /** Turn the carried piece to `rot`, the shorter way round, in one turn. */
  private turnTo({ rot }: { rot: Quat }): void {
    const { axis, radians } = turnBetween(this.sim().carriedRotation(), rot);
    if (radians > 1e-6) this.sim().turnCarried(radians, axis);
  }

  /**
   * Of `seats` (the free seats that would take the carried piece, or those that would turned right), those the
   * crosshair points at, the one whose point is nearest the crosshair first. A seat counts if the
   * line of sight reaches the space the piece would fill there (sitting in the seat's pose) before anything else,
   * so a plank is aimed at the gap it would bridge, not at the floor below; or if the line of sight passes within
   * the seat's radius of its point, in reach and no further behind what the crosshair is on than that radius, so a
   * peg, a hook or an axle with no upward face to aim at still takes it. Unless the line of sight reaches that space
   * first, the piece must be handed into it (see handed) from `from`, the point the crosshair is on, or, for a seat
   * whose point the line of sight passes short of that, from where it passes nearest.
   */
  private seatsAimedAt<Seat extends { id: string; at: Vec3; rot: Quat; radius: number }>({ aim, from, box, seats }: {
    aim: Aim; from: Vec3; box: { min: Vec3; max: Vec3 }; seats: Seat[];
  }): Seat[] {
    const found: { seat: Seat; angle: number }[] = [];
    for (const s of seats) {
      const rel = sub(s.at, aim.origin);
      const along = dot(rel, aim.dir);
      const off = length(sub(rel, scale(aim.dir, along)));
      const enter = entry(aim, s.at, s.rot, box) ?? Infinity;
      // The line of sight reaches the room the piece would fill there before anything else, or just behind it.
      const first = enter <= REACH && enter <= aim.distance;
      const into = enter <= REACH && enter <= aim.distance + 0.03;
      const near = along > 0 && along <= REACH && off <= s.radius && along - s.radius <= aim.distance;
      if (first || ((into || near) && this.handed(from, s, box))
        || (near && along < aim.distance - OUT && this.handed(add(aim.origin, scale(aim.dir, along)), s, box))) {
        found.push({ seat: s, angle: Math.atan2(off, along) });
      }
    }
    return found.sort((a, b) => a.angle - b.angle).map(({ seat }) => seat);
  }

  /**
   * Whether the carried piece could be handed from `from` into the room it would fill at `pose` (its box there): a
   * line from `from` towards the nearest point of that box, the point the piece is held by (its origin, where a seat
   * holds it) or the box's middle meets nothing solid before it reaches the box, glass and the seat's own body
   * included. Each line is looked along both ways, so a start inside something does not pass for a clear one. A few
   * rays.
   */
  private handed(from: Vec3, pose: { at: Vec3; rot: Quat }, box: { min: Vec3; max: Vec3 }): boolean {
    const sim = this.sim();
    const fromInBox = rotate(quatConj(pose.rot), sub(from, pose.at));
    const nearest = [0, 1, 2].map((i) => Math.min(box.max[i], Math.max(box.min[i], fromInBox[i]))) as Vec3;
    const middle = [0, 1, 2].map((i) => (box.min[i] + box.max[i]) / 2) as Vec3;
    return [nearest, [0, 0, 0] as Vec3, middle].some((inBox) => {
      const toPoint = sub(add(pose.at, rotate(pose.rot, inBox)), from);
      if (length(toPoint) < TOUCH) return true;
      const dir = scale(toPoint, 1 / length(toPoint));
      // As far as the line goes before it enters the box: from inside it, nowhere.
      const toBox = entry({ origin: from, dir }, pose.at, pose.rot, box) ?? length(toPoint);
      if (toBox < TOUCH) return true;
      const enters = add(from, scale(dir, toBox));
      return sim.clearAlong(from, dir, toBox) >= toBox - TOUCH && sim.clearAlong(enters, scale(dir, -1), toBox) >= toBox - TOUCH;
    });
  }

  /**
   * Move by (dx, dz), sliding along whatever is in the way. False if the player could not move at all. Standing in
   * something (a part swung onto it, a piece set down at its feet, a start inside one), it is never trapped: it walks
   * out of that as if it were not there, but not into anything else, nor further out through the room's walls, as the
   * body walks out of a part caught in it (see core/body.ts). From a free spot it goes only to free spots.
   */
  tryMove(dx: number, dz: number): boolean {
    if (this.boxes.length === 0) this.refreshBoxes();
    const from = this.free(this.x, this.z) ? null : this.standingIn({ x: this.x, z: this.z });
    const mayGo = ({ x, z }: { x: number; z: number }) => (from ? this.mayStep({ x, z, from }) : this.free(x, z));
    if (mayGo({ x: this.x + dx, z: this.z + dz })) { this.x += dx; this.z += dz; }
    else if (mayGo({ x: this.x + dx, z: this.z })) this.x += dx;
    else if (mayGo({ x: this.x, z: this.z + dz })) this.z += dz;
    else return false;
    this.syncCamera();
    return true;
  }

  private refreshBoxes(): void {
    this.boxes = this.sim().partBoxes()
      .filter((b) => b.max[1] > 0.15 && b.min[1] < EYE)
      .map((b) => ({ min: [b.min[0], b.min[2]], max: [b.max[0], b.max[2]] }));
  }

  /**
   * What the crosshair is on, along the line of sight from the eye. Ghosts, beams, the player's body and anything not
   * drawn (the carried piece) are see-through. A pane is not: it stops the crosshair
   * like any other part, so nothing behind glass can be clicked through it. Nor is murky water (see TankDef.murky): the
   * crosshair stops at its surface, on no part, so nothing under it is clicked or taken, and nothing under it is in
   * plain view for the search a click falls back on (see target).
   */
  aim(): Aim | null {
    this.raycaster.set(this.sight, this.camera.getWorldDirection(new THREE.Vector3()));
    this.raycaster.far = 40;
    const hit = this.raycaster.intersectObjects(this.view.surfaces, false).find((h) => this.seen(h.object));
    if (!hit) return null;
    const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
    const { origin, direction } = this.raycaster.ray;
    return {
      point: [hit.point.x, hit.point.y, hit.point.z],
      normal: [normal.x, normal.y, normal.z],
      distance: hit.distance,
      body: hit.object.userData.body,
      handle: hit.object.userData.handle,
      origin: [origin.x, origin.y, origin.z],
      dir: [direction.x, direction.y, direction.z],
    };
  }

  /**
   * Drawn, and not the carried piece, nor what is seated on a carried tool: a tool out on a stroke is drawn, but the
   * crosshair passes it as it does in the hand.
   */
  private seen(o: THREE.Object3D): boolean {
    const body = o.userData.body as string | undefined;
    return shown(o) && !(body !== undefined && this.sim().inHand({ body }));
  }

  /** A part a left click works, or a piece it takes, in reach. */
  private workable(a: Aim): boolean {
    return this.reaches(a) && this.actsOn(a);
  }

  /**
   * A part a left click works, or a piece it takes, within REACH along the line of sight: what a click is aimed at, the
   * room's own reach aside. Chosen by this, and only then held to that reach, a click aimed at a piece out of it is too
   * far, rather than a pick of something else in reach near the crosshair (see target).
   */
  private aimable(a: Aim): boolean {
    return a.distance <= REACH && this.actsOn(a);
  }

  /** A part a left click works, or a piece it takes, near or far. */
  private actsOn(a: Aim): boolean {
    const sim = this.sim();
    return !!(a.handle || (a.body && (sim.isCarryable(a.body) || sim.handlesOn(a.body).length)));
  }

  /**
   * Whether what the crosshair is on, or a part found near it, is in reach: within REACH along the line of sight, as in
   * every room, and in a room with a reach of its own (RoomFile.reach), the part or the piece within the robot's reach
   * as the room holds a click, a take or a push to it, by its solid parts (see Sim.inReach), so that the room is never
   * sent one it would refuse as too far. A handle's grip, standing out from its part, brings it no nearer.
   */
  private reaches(a: Aim): boolean {
    const sim = this.sim();
    const body = a.body ?? (a.handle === undefined ? undefined : sim.desc.handles.find((h) => h.id === a.handle)?.body);
    return a.distance <= REACH && (body === undefined || sim.inReach({ body }));
  }

  /**
   * What a click or a push on `aim` out of reach (see reaches) comes to: in a room with a reach of its own, aimed at a
   * part or a piece it would act on (`acts`), too far, said under the crosshair, with nothing done or counted, as for a
   * tool's stroke; else nothing, as beyond REACH in every room.
   */
  private tooFar({ aim, acts }: { aim: Aim; acts: (a: Aim) => boolean }): ActResult | null {
    return this.sim().desc.reach !== undefined && acts(aim) ? { ok: false, reason: 'too far' } : null;
  }

  /**
   * What a click or a push acts on: what the crosshair is on if it is `wanted`, else the wanted part in plain view
   * nearest the crosshair within ASSIST of it (see ASSIST), else what the crosshair is on after all.
   */
  private target(wanted: (a: Aim) => boolean): Aim | null {
    const aim = this.aim();
    if (aim && wanted(aim)) return aim;
    const eye = this.sight.clone(), forward = this.camera.getWorldDirection(new THREE.Vector3());
    const at = new THREE.Vector3();
    let best: Aim | null = null, bestAngle = ASSIST;
    for (const o of this.view.pickables) {
      if (!this.seen(o)) continue;
      const to = o.getWorldPosition(at).clone().sub(eye);
      const distance = to.length();
      if (distance > ASSIST_REACH || distance < 0.01) continue;
      const angle = to.angleTo(forward);
      if (angle >= bestAngle) continue;
      const dir = to.clone().normalize();
      const found: Aim = {
        point: [at.x, at.y, at.z], normal: [0, 1, 0], distance, body: o.userData.body, handle: o.userData.handle,
        origin: [eye.x, eye.y, eye.z], dir: [dir.x, dir.y, dir.z], assisted: true,
      };
      if (!wanted(found)) continue;
      // In plain view: the first thing on the line to it is the part itself.
      this.raycaster.set(eye, dir);
      this.raycaster.far = distance + 0.01;
      const sight = this.raycaster.intersectObjects(this.view.surfaces, false).find((h) => this.seen(h.object));
      const same = sight && sight.object.userData.handle === o.userData.handle && sight.object.userData.body === o.userData.body;
      if (sight && !same && sight.distance < distance - 1e-3) continue;
      best = found;
      bestAngle = angle;
    }
    return best ?? aim;
  }

  /** A click: left (+1) or right (-1), with Shift for five stops. */
  click(dir: 1 | -1, coarse: boolean): ActResult | null {
    const sim = this.sim();
    const aim = this.aim();
    const n = coarse ? COARSE : 1;
    const reach = aim !== null && aim.distance <= REACH;
    // Carrying, a right click puts the piece down, unless it is on a part's handle, which it works back.
    if (dir === -1 && sim.held() && !aim?.handle) {
      const { drop, away, tooFar } = this.putting(aim);
      // Both arms reach to where it goes, or to where it would not.
      if (drop || reach) this.view.reach(drop?.at ?? aim!.point, true);
      let result: ActResult;
      // A piece that goes only into its place says so, wherever it is aimed, rather than that there is nothing to set
      // it on (Sawpit's boat hook aimed at a wall, Pierced shades' plates aimed off the rack).
      const nowhere: ActResult = { ok: false, reason: sim.heldGoesOnlyInSeats() ? 'seats only' : 'no surface' };
      if (drop) {
        // Put at a hint's lit copy, it is turned as the copy is first.
        if (drop.turn) this.turnTo({ rot: drop.turn });
        result = sim.place(drop.at);
      }
      else if (!aim) result = nowhere;
      // Aimed at a seat that would take it but for one thing: it says what.
      else if (away) result = { ok: false, reason: away.reason };
      // Beyond REACH; or, in a room with a reach of its own, where the piece would rest out of the robot's reach.
      else if (!reach || tooFar) result = { ok: false, reason: 'too far' };
      else if (aim.normal[1] <= 0.6) result = nowhere;
      // An upward face in reach where the sim would set the piece down, but balanced on an edge or where it could
      // not be handed (see drop): the player refuses it.
      else if (sim.placement(aim.point)) result = { ok: false, reason: 'blocked' };
      // An upward face in reach with no room for the piece: the sim counts the try and refuses it; but in a room with a
      // reach of its own, one the robot does not reach is too far, as the sim would say, and not counted.
      else result = sim.inReach({ at: aim.point }) ? sim.place(aim.point) : { ok: false, reason: 'too far' };
      if (!result.ok) this.view.flashPreview();
      return result;
    }
    // A left click takes a piece or works a part; a right click only works a part back.
    const acts = (a: Aim) => this.actsOn(a) && (dir === 1 || !!a.handle || !!(a.body && sim.handlesOn(a.body).length));
    const target = this.target((a) => a.distance <= REACH && acts(a));
    if (!target) return null;
    if (!this.reaches(target)) return this.tooFar({ aim: target, acts });
    // The arm on that side reaches out to whatever is worked.
    const touch = () => this.view.reach(target.point, false);
    if (target.handle) { touch(); return this.work({ handleId: target.handle, dir: this.wayOf({ handleId: target.handle, aim: target, button: dir }), n }); }
    if (!target.body) return null;
    if (dir === 1 && sim.isCarryable(target.body)) { touch(); return sim.take(target.body); }
    const handles = sim.handlesOn(target.body, target.point);
    if (handles.length) { touch(); return this.work({ handleId: handles[0].id, dir: this.wayOf({ handleId: handles[0].id, aim: target, button: dir }), n }); }
    return null;
  }

  /**
   * The way a click works the part a handle is on, aimed at `aim`, in Sim.click's terms (1, the handle's way): as a push
   * at the spot clicked, a left click (`button` 1) pushing the part there and a right click pulling it (see
   * src/play/push.ts); where the spot says nothing either way, a left click the handle's way and a right click the
   * other.
   */
  private wayOf({ handleId, aim, button }: { handleId: string; aim: Aim; button: 1 | -1 }): 1 | -1 {
    const pushed = this.pushAt({ handleId, aim });
    return pushed ? ((pushed.way * button) as 1 | -1) : button;
  }

  /**
   * How a left click at `aim` pushes the part a handle is on (see pushedWay): which way, by which rule and how plainly;
   * or null where the spot says nothing either way, and on a handle worked as a button (see HandleDef.button), which a
   * click works its way wherever it is made.
   */
  pushAt({ handleId, aim }: { handleId: string; aim: Aim }): ReturnType<typeof pushedWay> {
    const sim = this.sim();
    const handle = sim.desc.handles.find((h) => h.id === handleId);
    if (handle?.button) return null;
    const body = handle?.body;
    const box = body === undefined ? null : this.view.boxOf({ body });
    const motion = sim.clickMotion({ handleId, at: aim.point });
    if (!box || !motion) return null;
    return pushedWay({
      motion, sight: aim.dir, normal: aim.assisted ? null : aim.normal,
      toMiddle: toMiddleOf({ spot: aim.point, min: box.min, max: box.max }),
      halfLength: halfLengthAlong({ size: sub(box.max, box.min), along: motion.velocity }),
    });
  }

  /**
   * Where to click the part a handle is on, from where the player stands, to work it `way` (in Sim.click's terms), as a
   * hint shows it: of the spots on it in sight and in reach whose push (see pushAt) says plainly which way, the one
   * nearest the crosshair that works it that way with a left click (`button` 1), or failing any, with a right click
   * (-1). Null where no spot in sight says which way: then a left click works it the handle's way.
   */
  pushSpot({ handleId, way }: { handleId: string; way: 1 | -1 }): { at: Vec3; normal: Vec3; button: 1 | -1 } | null {
    const best: Record<1 | -1, { at: Vec3; normal: Vec3; angle: number } | null> = { 1: null, [-1]: null };
    for (const { aim, angle } of this.spotsOn({ handleId })) {
      const pushed = this.pushAt({ handleId, aim });
      if (!pushed || pushed.margin < SPOT_MARGIN) continue;
      const button = (pushed.way * way) as 1 | -1;
      if (!best[button] || angle < best[button]!.angle) best[button] = { at: aim.point, normal: aim.normal, angle };
    }
    const left = best[1], right = best[-1];
    if (left) return { at: left.at, normal: left.normal, button: 1 };
    return right ? { at: right.at, normal: right.normal, button: -1 } : null;
  }

  /**
   * Where to drag the part a handle is on, from where the player stands, to work it `way` (in Sim.click's terms), as a
   * hint shows it: of the spots on it in sight and in reach that a press grabs it by, the one nearest the crosshair
   * whose drag a stop that way goes HINT_STROKE pixels or more across the screen, or failing any, the one whose goes
   * furthest. A press on the part's body grabs the handle on it nearest the spot (a tilt table's grip on that edge), so
   * only spots nearest this one; and carrying, only the handle itself, as a press elsewhere puts the piece or makes a
   * tool's stroke. Null where the part is not dragged (see grab), or no such spot is in sight.
   */
  dragFrom({ handleId, way }: { handleId: string; way: 1 | -1 }): { at: Vec3; normal: Vec3 } | null {
    const sim = this.sim();
    const grabs = (aim: Aim) => aim.handle === handleId
      || (sim.held() === null && aim.handle === undefined && !!aim.body && sim.handlesOn(aim.body, aim.point)[0]?.id === handleId);
    let best: { at: Vec3; normal: Vec3; angle: number; plain: boolean; stroke: number } | null = null;
    for (const { aim, angle } of this.spotsOn({ handleId })) {
      if (!grabs(aim)) continue;
      const stroke = this.dragStroke({ handleId, at: aim.point, way });
      if (!stroke) continue;
      const length = Math.hypot(stroke.to[0] - stroke.from[0], stroke.to[1] - stroke.from[1]), plain = length >= HINT_STROKE;
      const better = !best || (plain ? !best.plain || angle < best.angle : !best.plain && length > best.stroke);
      if (better) best = { at: aim.point, normal: aim.normal, angle, plain, stroke: length };
    }
    return best && { at: best.at, normal: best.normal };
  }

  /**
   * The spots on the part a handle is on that the player sees and reaches from where they stand: the middles of its
   * meshes' faces (SPOT_TRIES of each at most), each where the line of sight to it first meets the part, as the
   * crosshair aimed there would be, with how far it is from the crosshair (radians).
   */
  private spotsOn({ handleId }: { handleId: string }): { aim: Aim; angle: number }[] {
    const sim = this.sim();
    const body = sim.desc.handles.find((h) => h.id === handleId)?.body;
    if (body === undefined) return [];
    const eye = this.sight.clone(), forward = this.camera.getWorldDirection(new THREE.Vector3());
    const onPart = (o: THREE.Object3D) => o.userData.handle === handleId || (o.userData.body === body && o.userData.handle === undefined);
    const spots: { aim: Aim; angle: number }[] = [];
    const corner = new THREE.Vector3(), middle = new THREE.Vector3();
    for (const mesh of this.view.pickables) {
      if (!(mesh as THREE.Mesh).isMesh || !onPart(mesh) || !shown(mesh)) continue;
      const geometry = (mesh as THREE.Mesh).geometry;
      const positions = geometry.getAttribute('position');
      const index = geometry.getIndex();
      const triangles = Math.floor((index ? index.count : positions.count) / 3);
      const every = Math.max(1, Math.ceil(triangles / SPOT_TRIES));
      for (let t = 0; t < triangles; t += every) {
        middle.set(0, 0, 0);
        for (let c = 0; c < 3; c++) middle.add(corner.fromBufferAttribute(positions, index ? index.getX(3 * t + c) : 3 * t + c));
        middle.multiplyScalar(1 / 3).applyMatrix4(mesh.matrixWorld);
        const toward = middle.clone().sub(eye), distance = toward.length();
        if (distance > REACH || distance < 0.05) continue;
        this.raycaster.set(eye, toward.normalize());
        this.raycaster.far = distance + 0.02;
        const hit = this.raycaster.intersectObjects(this.view.surfaces, false).find((h) => this.seen(h.object));
        if (!hit || !onPart(hit.object) || !hit.face) continue;
        const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        const aim: Aim = {
          point: [hit.point.x, hit.point.y, hit.point.z], normal: [normal.x, normal.y, normal.z], distance: hit.distance,
          body: hit.object.userData.body, handle: hit.object.userData.handle,
          origin: [eye.x, eye.y, eye.z], dir: [toward.x, toward.y, toward.z],
        };
        if (this.reaches(aim)) spots.push({ aim, angle: toward.angleTo(forward) });
      }
    }
    return spots;
  }

  /**
   * Work a part's handle one way (`dir`), `n` stops: a click or a right click. On a part with only two stops,
   * standing at its end that way, it works it back to the other instead, as a switch goes: people click again to bring
   * it back far more often than they think to right-click (see Sim.bounces).
   */
  private work({ handleId, dir, n }: { handleId: string; dir: 1 | -1; n: number }): ActResult {
    const sim = this.sim();
    const way = sim.bounces({ handleId, dir, n }) ? (-dir as 1 | -1) : dir;
    return sim.click(handleId, way, n);
  }

  /**
   * The part a press of either button works, as a click would (see click and mouseDown), and where it is pressed: a
   * handle, or a part worked by clicking it, in reach; carrying a piece, only a handle, or a part just off the crosshair
   * where a put would go nowhere (see partNear). Null for a piece a left click takes, a put, a tool's stroke, and for
   * nothing in reach, which a click says.
   */
  private partPressed({ aim, back }: { aim: Aim | null; back: boolean }): { handleId: string; at: Aim } | null {
    const sim = this.sim(), held = sim.held();
    if (held !== null && !aim?.handle) return sim.tools?.has(held) ? null : this.partNear({ aim });
    const worked = (a: Aim) => !!a.handle || !!(a.body && sim.handlesOn(a.body).length);
    const target = this.target((a) => a.distance <= REACH && this.actsOn(a) && (!back || worked(a)));
    if (!target || !this.reaches(target)) return null;
    if (target.handle) return { handleId: target.handle, at: target };
    if (!target.body || (!back && sim.isCarryable(target.body))) return null;
    const handle = sim.handlesOn(target.body, target.point)[0];
    return handle ? { handleId: handle.id, at: target } : null;
  }

  /**
   * The spot a drag of a part follows for a press at `at` on it: that spot, or on a hinge, one nearer its axis than
   * DRAG_NEAREST (a hub) moved out that far, square to the axis. Null where the spot does not move with the part's joint
   * (see Sim.clickMotion), as a drag takes it: a piece seated on what the joint moves counts, and a part a joint
   * stepping with it moves, as in Sim.dragSpot. Null too on a handle worked as a button (see HandleDef.button), which
   * a press does not grab, so a click works it.
   */
  private followed({ handleId, at }: { handleId: string; at: Vec3 }): Vec3 | null {
    if (this.sim().desc.handles.find((h) => h.id === handleId)?.button) return null;
    const motion = this.sim().clickMotion({ handleId, at, asDragged: true });
    if (!motion) return null;
    if (!motion.spin) return at;
    const radius = length(motion.velocity) / length(motion.spin);
    if (radius >= DRAG_NEAREST) return at;
    // Out from the axis: the way the spot already lies, or on the axis itself, up on the screen, or else to the right.
    const axis = normalize(motion.spin);
    const square = (v: THREE.Vector3): Vec3 => sub([v.x, v.y, v.z], scale(axis, dot([v.x, v.y, v.z], axis)));
    const up = square(new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion));
    const out = radius > 1e-6 ? cross(motion.velocity, axis) : length(up) > 0.3 ? up : square(new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion));
    return add(at, scale(normalize(out), DRAG_NEAREST - radius));
  }

  /**
   * A press of either button on a part grabs it, to be dragged the way it should go (see followHand), where a click
   * would work it (see partPressed). It is dragged by the spot pressed (see followed): the way that spot goes across
   * the screen, and how far, are taken as it is grabbed (see dragWays). False where the press grabs nothing: on no
   * part, on a piece to take, a put, a tool's stroke, or a part no spot on which moves with it (see Sim.dragSpot),
   * which a click works instead.
   */
  private grab({ aim, back }: { aim: Aim | null; back: boolean }): boolean {
    const pressed = this.partPressed({ aim, back });
    if (!pressed) return false;
    const { handleId, at } = pressed;
    const spot = this.followed({ handleId, at: at.point });
    const measured = spot && this.dragWays({ handleId, at: spot });
    if (!spot || !measured) return false;
    // A way at the end of its travel as it is grabbed is pulled as far as the other, should it go there later.
    const { ways } = measured, onPull = ways[1]?.pull ?? ways[-1]!.pull, backPull = ways[-1]?.pull ?? onPull;
    this.drag = {
      handleId, body: this.sim().desc.handles.find((h) => h.id === handleId)!.body, across: measured.across,
      pulls: { 1: onPull, [-1]: backPull }, pulled: 0, stepped: 0, saidEnd: false, sent: null, held: 0, waiting: false,
      guide: measured.guide, lastPull: 0, pullAge: 0,
    };
    this.view.reach(at.point, false);
    return true;
  }

  /**
   * The mouse's movement (pixels) turns the view, as it looks around; but while a part is dragged, the view holds still
   * (as it does while E turns a carried piece), and the movement the way it is pulled (see dragWays) pulls it on, and
   * the other way back (see followHand). Turning with the drag, the view would swing far off a crank wound on and on,
   * and turn after a sliding block a stop at a time.
   */
  look({ movedRight, movedDown }: { movedRight: number; movedDown: number }): void {
    const drag = this.drag;
    if (drag) {
      const pulled = movedRight * drag.across[0] + movedDown * drag.across[1];
      drag.pulled += pulled;
      if (Math.abs(pulled) >= 1) Object.assign(drag, { lastPull: Math.sign(pulled), pullAge: 0 });
      this.followHand();
      return;
    }
    this.yaw -= movedRight * LOOK_SPEED;
    this.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, this.pitch - movedDown * LOOK_SPEED));
  }

  /**
   * Step the part dragged as far as it has been pulled: a stop for each stop's pull (see dragWays), the first once it is
   * pulled DRAG_GIVE past halfway, so a hand held still at a stop does not flicker between two. Each stop is a click's,
   * and counted as one. A part at the end of its travel is pulled no further than a stop's worth, so dragged back it
   * comes back at once, and it flashes and it is said, once a drag, as for a click there, uncounted. A part DRAG_AHEAD
   * stops short of where it was sent is waited for, all the hand has pulled kept: the part chases the hand, stepping on
   * as it comes on, every frame (see update), the hand held still or not, and let go it finishes the stop it is on and
   * goes no further, so a quick drag on a slow part does not go a stop however far the hand goes.
   * One held back short of it, which gives up there (see Sim.step), is sent no further that way while it is held, so a
   * drag on a jammed part does not count a click every half second.
   */
  private followHand(): void {
    const drag = this.drag;
    if (!drag) return;
    drag.waiting = false;
    const sim = this.sim();
    const handle = sim.desc.handles.find((h) => h.id === drag.handleId)!;
    const at = sim.position(drag.body);
    // A joint that has broken lets go.
    if (!sim.dragSpot({ handleId: drag.handleId, at })) { this.drag = null; return; }
    for (let stepped = 0; stepped < DRAG_MOST; stepped++) {
      // Given up short of the stop it was sent to, its target has come back (see Sim.step); a step held behind a shift
      // gate goes on later, the other way.
      const heading = sim.stop(handle.joint, true);
      if (drag.sent && Math.sign(heading - drag.sent.stop) === -drag.sent.way) {
        drag.held = drag.sent.way;
        drag.sent = null;
      }
      const way: 1 | -1 = drag.pulled >= 0 ? 1 : -1, pull = drag.pulls[way], enough = (0.5 + DRAG_GIVE) * pull;
      if (Math.abs(drag.pulled) < enough) return;
      const waits = Math.abs(heading - sim.stop(handle.joint)) >= DRAG_AHEAD, ends = !sim.dragSpot({ handleId: drag.handleId, at, way });
      const held = way * handle.sign === drag.held;
      if (waits && !held) { drag.waiting = true; return; }
      if (ends || held) {
        drag.pulled = way * enough;
        if (ends && !waits && !drag.saidEnd) {
          drag.saidEnd = true;
          // Flashed as a refused click flashes it (see Sim.refuse), but no click is made, so nothing is counted.
          sim.lastRefusal = { body: drag.body, at: sim.time };
          this.onInput?.({ kind: 'drag', result: { ok: false, reason: 'end of travel', flash: drag.body } });
        }
        return;
      }
      const result = sim.click(drag.handleId, way, 1);
      this.onInput?.({ kind: 'drag', result });
      if (!result.ok) { this.drag = null; return; }
      drag.stepped++;
      drag.sent = { stop: sim.stop(handle.joint, true), way: way * handle.sign };
      drag.pulled -= way * pull;
    }
  }

  /**
   * A part grabbed and let go without being dragged: one with only two stops goes to its other stop, as a switch does
   * (see work); any other stays, and it is said to drag it.
   */
  private letGo({ handleId }: { handleId: string }): void {
    const sim = this.sim();
    const handle = sim.desc.handles.find((h) => h.id === handleId)!;
    const joint = sim.desc.joints.find((j) => j.id === handle.joint);
    if (joint?.stops?.length === 2 && !joint.wrap && !joint.gate) this.onInput?.({ kind: 'left_click', result: this.work({ handleId, dir: 1, n: 1 }) });
    else this.onInput?.({ kind: 'grab' });
  }

  /** Whether a part is held, being dragged (see grab). */
  get grabbing(): boolean {
    return this.drag !== null;
  }

  /**
   * While a part is dragged, its guide in place of the crosshair (see DragGuide): the half it was pulled toward in the
   * last TURN_LIT seconds lit, as the gimbal lights the ring just turned, and the half it is going toward lit for as
   * long as it is still catching up with the hand (see followHand), so it is not let go short of where the hand sent it
   * thinking it there; null while none is held.
   */
  get dragGuide(): DragGuide | null {
    const drag = this.drag;
    if (!drag) return null;
    const sim = this.sim(), at = sim.position(drag.body);
    const ends = (way: 1 | -1) => !sim.dragSpot({ handleId: drag.handleId, at, way });
    const handle = sim.desc.handles.find((h) => h.id === drag.handleId)!;
    // Which way it is still going, by the handle's way: the hand a stop or more ahead, or the last stop sent not reached.
    const going = drag.waiting ? Math.sign(drag.pulled) : drag.sent && sim.arriving(handle.joint) ? drag.sent.way * handle.sign : 0;
    const lit = going || (drag.pullAge < TURN_LIT ? drag.lastPull : 0);
    return { ...drag.guide, lit: lit > 0 ? 'forth' : lit < 0 ? 'back' : null, ended: { forth: ends(1), back: ends(-1) } };
  }

  /**
   * How a drag works the part a handle is on by a spot `at` on it (see followed), from where the player stands: the way
   * the mouse is pulled for a click by the handle's way (`across`, a unit vector, right and down), and the guide's halves
   * (see DragGuide): for a part that turns, as turnWay says, the same wherever it is grabbed; for any other, the way
   * across the screen the spot goes, between where a stop either way takes it, and a straight arrow. And for each way,
   * where a stop takes the spot on the screen (`moved`, pixels from where it is) and how far the mouse is pulled for it
   * (`pull`, pixels: as far as the view would turn to follow it, from DRAG_LEAST to DRAG_LONGEST), or null past the end
   * of its travel. Null where the spot does not move with the part, or does not move across the screen.
   */
  private dragWays({ handleId, at }: { handleId: string; at: Vec3 }): {
    across: [number, number]; guide: Pick<DragGuide, 'forth' | 'back'>;
    ways: Record<1 | -1, { moved: [number, number]; pull: number } | null>;
  } | null {
    const sim = this.sim();
    const from = sim.dragSpot({ handleId, at });
    if (!from) return null;
    const depth = this.depthOf({ at: from });
    const [right, down] = this.onScreen({ at: from, depth, along: false });
    const stepOf = (way: 1 | -1) => {
      const to = sim.dragSpot({ handleId, at, way, furthest: DRAG_FURTHEST });
      if (!to) return null;
      // Each step as it goes: a quarter turn of a lever one way can go along the line of sight, and the other across it.
      const [toRight, toDown] = this.onScreen({ at: to, depth, along: this.alongSight({ from, to }) });
      const moved: [number, number] = [toRight - right, toDown - down];
      return { moved, pull: Math.max(DRAG_LEAST, Math.min(DRAG_LONGEST, Math.hypot(...moved) / (this.focal * LOOK_SPEED))) };
    };
    const on = stepOf(1), back = stepOf(-1);
    const way: [number, number] = on && back ? [on.moved[0] - back.moved[0], on.moved[1] - back.moved[1]]
      : on ? on.moved : back ? [-back.moved[0], -back.moved[1]] : [0, 0];
    const length = Math.hypot(...way);
    if (length < 1e-6) return null;
    const ways = { 1: on, [-1]: back };
    const spin = sim.clickMotion({ handleId, at, asDragged: true })?.spin;
    const turning = spin && this.turnWay({ spin, at: from });
    if (turning) return { ...turning, ways };
    // Straight, its forth half from near the crosshair out the way the spot goes.
    const across: [number, number] = [way[0] / length, way[1] / length];
    const half = (sign: number): [number, number][] => [[sign * 0.3 * across[0], sign * 0.3 * across[1]], [sign * across[0], sign * across[1]]];
    return { across, guide: { forth: half(1), back: half(-1) }, ways };
  }

  /**
   * For a part turning right-handed about `spin` for a click by the handle's way, grabbed at `at` (its side nearest the
   * eye judged from there, which is near enough to its axis): the way the mouse pulls it so (`across`, a unit vector,
   * right and down), the way the point on a circle round its axis that follows the hand goes across the screen (see
   * DRAG_UPRIGHT); and its guide, the stretch of that circle as it is seen either way from that point (see DragGuide).
   * Null where no such point goes across the screen.
   */
  private turnWay({ spin, at }: { spin: Vec3; at: Vec3 }): { across: [number, number]; guide: Pick<DragGuide, 'forth' | 'back'> } | null {
    const axis = normalize(spin);
    const vector = (v: THREE.Vector3): Vec3 => [v.x, v.y, v.z];
    const right = vector(new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion));
    const up = vector(new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion));
    // Seen from the eye, a direction's way across the screen, right and down, as a unit long square to the line of sight.
    const seen = (v: Vec3): [number, number] => [dot(v, right), -dot(v, up)];
    const square = (v: Vec3): Vec3 => sub(v, scale(axis, dot(v, axis)));
    const near = square(normalize(sub(vector(this.sight), at))), top = square(up);
    const tries = Math.abs(axis[1]) >= DRAG_UPRIGHT ? [near, scale(top, -1)] : [top, near];
    const point = tries.map((v) => (length(v) < 0.2 ? null : normalize(v))).find((v) => v && Math.hypot(...seen(cross(axis, v))) >= ALONG_SIGHT);
    if (!point) return null;
    const goes = cross(axis, point), [goesRight, goesDown] = seen(goes), size = Math.hypot(goesRight, goesDown);
    const half = (sign: number): [number, number][] => Array.from({ length: 9 }, (_, k) => {
      const angle = sign * (GUIDE_GAP + ((GUIDE_ARC - GUIDE_GAP) * k) / 8);
      return seen(add(scale(point, Math.cos(angle)), scale(goes, Math.sin(angle))));
    });
    return { across: [goesRight / size, goesDown / size], guide: { forth: half(1), back: half(-1) } };
  }

  /**
   * A drag a stop `way` (in Sim.click's terms) of the part a handle is on, pressed at `at`, as a hint's hand shows it:
   * where on the screen the hand starts, on the spot, and where it goes, the way to drag as far as the spot goes
   * (pixels right and down from the middle of the view); and the mouse's movement that makes that stop (`pull`, pixels
   * right and down). Null where the part is not dragged (see grab), or the spot is behind the eye.
   */
  dragStroke({ handleId, at, way }: { handleId: string; at: Vec3; way: 1 | -1 }): {
    from: [number, number]; to: [number, number]; pull: [number, number];
  } | null {
    const spot = this.followed({ handleId, at });
    const measured = spot && this.dragWays({ handleId, at: spot });
    const step = measured?.ways[way];
    if (!spot || !measured || !step || this.depthOf({ at: spot }) < 0.1) return null;
    const [right, down] = this.onScreen({ at: spot, depth: this.depthOf({ at: spot }), along: false });
    const [acrossRight, acrossDown] = [way * measured.across[0], way * measured.across[1]], length = Math.hypot(...step.moved);
    return {
      from: [right, down], to: [right + acrossRight * length, down + acrossDown * length],
      pull: [acrossRight * step.pull, acrossDown * step.pull],
    };
  }

  /**
   * An agent's drag (drag_up, drag_down, drag_left and drag_right, see agent.ts): a press on the part under the
   * crosshair, as a person's grabs it (see grab), and the hand moved `toward` across the screen (a unit vector, right
   * and down) as far as a stop takes it, or five stops with Shift (`coarse`), made as one click is and counted as one.
   * Its way is the way the spot pressed follows the hand (see dragWays): a sliding part's spot goes the way it is
   * dragged, and a turning part turns as its top, or on an upright axis its side nearest the eye, is dragged (see
   * turnWay), so the same drag works it the same way wherever it is pressed and wherever its handle stands, where a
   * click's way is the push at the spot pressed (see wayOf), which flips as a crank's handle goes round. A drag that
   * would move the spot no way near `toward` (within about 70 degrees, DRAG_TOWARD) works nothing and is told to drag
   * it the way it should go, as a person who presses a part and lets it go is; it is counted, as theirs is. A part at
   * the end of its travel that way says so, as a click there does. Out of the robot's reach it is too far, as a click
   * is; and with no part to drag, null, as for a click that finds nothing.
   */
  dragToward({ toward, coarse }: { toward: [number, number]; coarse: boolean }): ActResult | null {
    const sim = this.sim();
    const pressed = this.partPressed({ aim: this.aim(), back: true });
    if (!pressed) {
      const worked = (a: Aim) => this.actsOn(a) && (!!a.handle || !!(a.body && sim.handlesOn(a.body).length));
      const target = this.target((a) => a.distance <= REACH && worked(a));
      return target && !this.reaches(target) ? this.tooFar({ aim: target, acts: worked }) : null;
    }
    const { handleId, at } = pressed;
    const spot = this.followed({ handleId, at: at.point });
    const measured = spot && this.dragWays({ handleId, at: spot });
    const along = measured ? toward[0] * measured.across[0] + toward[1] * measured.across[1] : 0;
    if (Math.abs(along) < DRAG_TOWARD) return { ok: false, reason: 'not that way' };
    this.view.reach(at.point, false);
    return sim.click(handleId, along > 0 ? 1 : -1, coarse ? COARSE : 1);
  }

  /** How far a point lies along the line of sight from the eye (metres), at least 5 cm. */
  private depthOf({ at }: { at: Vec3 }): number {
    const forward = this.camera.getWorldDirection(new THREE.Vector3());
    return Math.max(0.05, new THREE.Vector3(...at).sub(this.sight).dot(forward));
  }

  /** How far across the screen a metre square to the line of sight goes a metre from the eye (pixels). */
  private get focal(): number {
    return (this.canvas.clientHeight || 800) / 2 / Math.tan((this.camera.fov * Math.PI) / 360);
  }

  /**
   * Where a point is on the screen as a drag goes by it, in pixels right and down from the middle of the view: with
   * `along`, for a step that goes mostly along the line of sight (see alongSight), as far up again for each metre it
   * lies beyond `depth` as a metre across would go at that depth, so a spot that moves straight away from the eye goes
   * up, as a push of the mouse away from you does. Only then: looking down on a spot that rises, its going up the screen
   * and coming nearer the eye would cancel.
   */
  private onScreen({ at, depth, along }: { at: Vec3; depth: number; along: boolean }): [number, number] {
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.camera.quaternion);
    const to = new THREE.Vector3(...at).sub(this.sight), ahead = this.depthOf({ at });
    const away = along ? (this.focal * (ahead - depth)) / depth : 0;
    return [(this.focal * to.dot(right)) / ahead, (-this.focal * to.dot(up)) / ahead - away];
  }

  /**
   * Whether a spot's step from `from` to `to` goes mostly along the line of sight: drawn on the screen less than
   * ALONG_SIGHT as far as it would go square to it.
   */
  private alongSight({ from, to }: { from: Vec3; to: Vec3 }): boolean {
    const depth = this.depthOf({ at: from });
    const [fromRight, fromDown] = this.onScreen({ at: from, depth, along: false }), [toRight, toDown] = this.onScreen({ at: to, depth, along: false });
    return Math.hypot(toRight - fromRight, toDown - fromDown) < (ALONG_SIGHT * this.focal * length(sub(to, from))) / depth;
  }

  nudge(away: 1 | -1, coarse: boolean): ActResult | null {
    if (this.sim().tools?.has(this.sim().held())) return this.stroke(away, coarse);
    const pushable = (a: Aim) => !!a.body && this.sim().isCarryable(a.body);
    const aim = this.target((a) => a.distance <= REACH && pushable(a));
    if (!aim || !aim.body) return null;
    if (!this.reaches(aim)) return this.tooFar({ aim, acts: pushable });
    this.view.reach(aim.point, false);
    const d = NUDGE * (coarse ? COARSE : 1) * away;
    return this.sim().nudge(aim.body, [-Math.sin(this.yaw) * d, 0, -Math.cos(this.yaw) * d]);
  }

  /**
   * Carrying a tool, the line a stroke of it would go along from here: from the hand toward what the crosshair is on
   * (see core/tools.ts), or a little way along the line of sight past anything nearer. Null carrying anything else.
   */
  private toolLine(aim: Aim | null): { from: Vec3; dir: Vec3 } | null {
    const sim = this.sim();
    if (!sim.tools?.has(sim.held())) return null;
    const look = this.camera.getWorldDirection(new THREE.Vector3());
    const target = this.sight.clone().addScaledVector(look, Math.min(Math.max(aim?.distance ?? REACH, TOOL_NEAR), 2 * REACH));
    return sim.tools.line([this.x, this.eye, this.z], this.yaw, [target.x, target.y, target.z]);
  }

  /**
   * Carrying a tool, a push (+1: a click, or an agent's push) thrusts it out along its line and back, and a pull (-1:
   * a right click, or an agent's pull) reaches it out, dips it and draws it back: one stroke, Shift twice as far. While
   * one is out, another is refused as still out and nothing is done, so clicks made again and again are not lost
   * unseen. Aimed at a part or a piece its tip cannot get to from here, it is refused as too far and nothing is done
   * (see outOfReach).
   */
  stroke(away: 1 | -1, coarse: boolean): ActResult | null {
    const sim = this.sim();
    const aim = this.aim();
    const line = this.toolLine(aim);
    if (!line) return null;
    if (sim.tools!.out) return { ok: false, reason: 'still out' };
    if (this.outOfReach({ aim, line, long: coarse, push: away > 0 })) return { ok: false, reason: 'too far' };
    return sim.stroke(away > 0 ? 'push' : 'pull', line.from, line.dir, coarse);
  }

  /**
   * Whether a stroke of the carried tool along `line` (`long`, with Shift) falls short of what the crosshair is on,
   * further from the hand than the tool's tip gets (see Tools.tipReach), with nothing on the way out for the tool to
   * meet (see Tools.meets): for a thrust (`push`), anything; for a pull, a part or a piece, not the room's own walls,
   * floor or ceiling. Such a thrust would touch nothing, and nothing would say so: a stroke stopping short of the part
   * it is aimed at, or aimed past a 5 cm dog at the wall behind it.
   */
  private outOfReach({ aim, line, long, push }: { aim: Aim | null; line: { from: Vec3; dir: Vec3 }; long: boolean; push: boolean }): boolean {
    const sim = this.sim();
    const tools = sim.tools!, id = sim.held()!;
    // A pull aimed past the room's wall may still hook something nearer as it is drawn back below the line.
    if (!aim || (!push && !aim.body && !aim.handle)) return false;
    return length(sub(aim.point, line.from)) > tools.tipReach({ id, long }) && !tools.meets({ id, from: line.from, dir: line.dir, long });
  }

  /** Turn the carried piece about the vertical, left (+1) or right (-1), a quarter turn with Shift. */
  turn(dir: 1 | -1, coarse: boolean): void {
    if (!this.sim().held()) return;
    this.sim().turnCarried((dir * (coarse ? COARSE_TURN : TURN) * Math.PI) / 180, undefined, { counted: true });
    this.lastTurn = { kind: 'turn', age: 0 };
  }

  /**
   * Tilt the carried piece forward (+1, its top away) or back (-1) by as much as a turn, about its own edge nearest the
   * level axis square to the line of sight (see ownAxisNearest), so a piece square to the room stays square.
   */
  tilt(dir: 1 | -1, coarse: boolean): void {
    const sim = this.sim();
    if (!sim.held()) return;
    sim.turnCarried((dir * (coarse ? COARSE_TURN : TURN) * Math.PI) / 180, ownAxisNearest({ rotation: sim.carriedRotation(), axis: tiltAxis(this.yaw) }), { counted: true });
    this.lastTurn = { kind: 'tilt', age: 0 };
  }

  /**
   * Roll the carried piece left (+1, its top to the left) or right (-1) by as much as a turn, about its own edge nearest
   * the level line of sight, as a tilt goes.
   */
  roll(dir: 1 | -1, coarse: boolean): void {
    const sim = this.sim();
    if (!sim.held()) return;
    sim.turnCarried((dir * (coarse ? COARSE_TURN : TURN) * Math.PI) / 180, ownAxisNearest({ rotation: sim.carriedRotation(), axis: rollAxis(this.yaw) }), { counted: true });
    this.lastTurn = { kind: 'roll', age: 0 };
  }

  /** E is held with a piece in hand, so the mouse turns the piece: not a tool, which points where it would go. */
  get turningByMouse(): boolean {
    const sim = this.sim(), held = sim.held();
    return this.keys.has('KeyE') && held !== null && !sim.tools?.has(held);
  }

  /**
   * While E turns a piece, the gimbal the HUD shows in place of the crosshair, with which of the turn, tilt and roll was
   * made in the last TURN_LIT seconds, to light its ring; null while E turns nothing. A piece that turns only about one
   * axis (see BodyDef.turnsOnly) goes that way however it is turned, so only the ring nearest that axis, as the player
   * stands, is shown in colour, and it is the one lit after any turn.
   */
  get gimbal(): Gimbal | null {
    if (!this.turningByMouse || this.paused) return null;
    const turnedLately = this.lastTurn !== null && this.lastTurn.age < TURN_LIT;
    const held = this.sim().held();
    const turnsOnly = this.desc.bodies.find((body) => body.id === held)?.turnsOnly;
    if (!turnsOnly) return { lit: turnedLately ? this.lastTurn!.kind : null };
    const only = ringNearest({ about: turnsOnly.about, yaw: this.yaw });
    return { lit: turnedLately ? only : null, only };
  }

  /**
   * Turn the carried piece by the mouse's movement (pixels), as if it were held by its near side: moved right, that side
   * goes right (a turn left); moved up, it goes up (a tilt forward, the top away). It goes in the keys' steps, one for
   * each DRAG_TURN's worth of movement, and a step one way drops what had gathered the other, so a drag a little off
   * straight does not tilt a piece being turned.
   */
  turnByMouse({ movedRight, movedDown, coarse }: { movedRight: number; movedDown: number; coarse: boolean }): void {
    if (!this.sim().held()) return;
    const step = coarse ? COARSE_TURN : TURN;
    this.dragged.across += movedRight * DRAG_TURN;
    this.dragged.up -= movedDown * DRAG_TURN;
    while (Math.abs(this.dragged.across) >= step) {
      const direction = Math.sign(this.dragged.across) as 1 | -1;
      this.turn(direction, coarse);
      this.dragged = { across: this.dragged.across - direction * step, up: 0 };
    }
    while (Math.abs(this.dragged.up) >= step) {
      const direction = Math.sign(this.dragged.up) as 1 | -1;
      this.tilt(direction, coarse);
      this.dragged = { across: 0, up: this.dragged.up - direction * step };
    }
  }

  private bind(): void {
    const c = this.canvas;
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
      if (this.paused || this.finale) return;
      // Z and X turn the carried piece, for anyone without a wheel; held down, they keep turning it.
      if (e.code === 'KeyZ' || e.code === 'KeyX') this.turn(e.code === 'KeyZ' ? 1 : -1, e.shiftKey);
      // T and G tilt it forward and back, as W and S walk; held down, they keep tilting it.
      if (e.code === 'KeyT' || e.code === 'KeyG') this.tilt(e.code === 'KeyT' ? 1 : -1, e.shiftKey);
      // V and B roll it left and right, as A and D step.
      if (e.code === 'KeyV' || e.code === 'KeyB') this.roll(e.code === 'KeyV' ? 1 : -1, e.shiftKey);
      // Not with Cmd or Ctrl: the browser takes those (a reload), and the Mac never says when R is let go.
      if (e.code === 'KeyR' && !e.repeat && !e.shiftKey && !e.metaKey && !e.ctrlKey) this.holdingReset = true;
      // U takes back the last action (see Sim.undo), once a press: the page does it, saying first that it is undoing,
      // as playing the room again up to that action can take a moment.
      if (e.code === 'KeyU' && !e.repeat && !e.metaKey && !e.ctrlKey) this.onInput?.({ kind: 'undo' });
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyR') this.holdingReset = false;
      if (e.code === 'KeyE') this.dragged = { across: 0, up: 0 };
    });
    window.addEventListener('blur', () => {
      this.keys.clear(); this.holdingReset = false; this.toolClick = null; this.dragged = { across: 0, up: 0 }; this.drag = null;
    });
    c.addEventListener('click', () => {
      if (!this.paused && !this.finale && document.pointerLockElement !== c) void c.requestPointerLock();
    });
    // Celebrating, a click bursts the balloon it lands on, on the view or through the veil behind the solved card,
    // which lets a click on the room fall through to it; over one, the pointer says it can be clicked.
    const onRoom = (target: EventTarget | null) => target === c || (target instanceof HTMLElement && target.classList.contains('veil'));
    window.addEventListener('pointerdown', (e) => {
      if (!this.finale || !onRoom(e.target)) return;
      if (this.view.popBalloon({ ray: this.lineThrough({ clientX: e.clientX, clientY: e.clientY }) })) document.body.classList.remove('popping');
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.finale) return;
      document.body.classList.toggle('popping', onRoom(e.target) && this.view.balloonAimedAt({ ray: this.lineThrough({ clientX: e.clientX, clientY: e.clientY }) }));
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === c;
      if (!this.locked) this.drag = null;
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.locked || this.finale) return;
      // Holding E with a piece in hand, the mouse turns the piece, and the view holds still.
      if (this.turningByMouse) return this.turnByMouse({ movedRight: e.movementX, movedDown: e.movementY, coarse: e.shiftKey });
      // Else it looks around, or pulls a part being dragged.
      this.look({ movedRight: e.movementX, movedDown: e.movementY });
    });
    c.addEventListener('mousedown', (e) => {
      if (!this.locked || this.paused || this.finale) return;
      e.preventDefault();
      // A trackpad's right click is a two-finger click, easily taken for a scroll: Option or Control with a click does too.
      this.mouseDown({ back: e.button === 2 || (e.button === 0 && (e.altKey || e.ctrlKey)), coarse: e.shiftKey });
    });
    // A click on a carried tool let go before it was held long enough to put the tool down: a stroke, a click's out and
    // back, a right click's out, down and drawn back.
    window.addEventListener('mouseup', () => this.mouseUp());
    c.addEventListener('wheel', (e) => {
      if (!this.locked || this.finale || !this.sim().held()) return;
      e.preventDefault();
      // A wheel's notch is one turn. A trackpad sends a stream of small scrolls, coasting on after the fingers lift:
      // gather them up and turn once for each notch's worth, so a swipe turns the piece steadily instead of spinning it.
      // Holding E, the wheel rolls the piece instead, as the mouse turns and tilts it, and so does a two-finger swipe
      // sideways, the piece's top going the way the fingers go. That is with natural scrolling, a Mac's own way, under
      // which a swipe left scrolls right; only Safari says whether it is on.
      const turning = this.turningByMouse;
      const spin = (direction: 1 | -1) => (turning ? this.roll(direction, e.shiftKey) : this.turn(direction, e.shiftKey));
      const sideways = turning && Math.abs(e.deltaX) > Math.abs(e.deltaY);
      const naturalScrolling = (e as WheelEvent & { webkitDirectionInvertedFromDevice?: boolean }).webkitDirectionInvertedFromDevice ?? true;
      const scrolledBy = sideways ? (naturalScrolling ? e.deltaX : -e.deltaX) : e.deltaY;
      const dy = e.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? scrolledBy : scrolledBy * SCROLL_PER_TURN;
      if (Math.abs(dy) >= SCROLL_PER_TURN) { this.scrolled = 0; spin(Math.sign(dy) as 1 | -1); return; }
      this.scrolled += dy;
      if (Math.abs(this.scrolled) < SCROLL_PER_TURN) return;
      spin(Math.sign(this.scrolled) as 1 | -1);
      this.scrolled -= Math.sign(this.scrolled) * SCROLL_PER_TURN;
    }, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
