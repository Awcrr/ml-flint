//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The player's own body: a robot on a weighted ball, standing where the player stands, its head looking where they
// look. From its eye, as a person plays, all of it but its head is drawn below the eye, which looking down shows, as
// the body is in games seen through the eyes: the top of its chest and its hands at the foot of the view, and ahead of
// them its ball, where it stands, on a patch, between posts, against a crate; a hand coming up as it takes, works and
// puts, and holding a tool. Its trunk and arms are drawn a little behind where they stand (EYE_BACK), so
// that the eye is at the front of its visor; and none of it while what the player aims at comes so near its feet that
// it could hide it. Mirrors show all of it where it stands, and so does the camera once it stands back, when the room
// is solved, or a watcher's free camera. In most
// rooms it is only drawn, and nothing in the room feels it, though balloons bounce off it; in a room with a body (see
// core/body.ts) it is solid, and stands on whatever it stands on there. Once the room is solved it turns round to the
// camera, dances one of its dances, or with hints gives a hooray, and ends with one of its endings: less of it the
// more help the person had. It takes no notice of a balloon burst, so that it never seems to be what bursts them.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CONTACT_OUTLINE, OUTLINE, outlineOf, shade } from './style.ts';
import { setLayer } from './layers.ts';
import type { Vec3 } from '../core/math.ts';

export interface Stance {
  x: number;
  /** How high its feet are: on the floor, or in a room with a body, on whatever it stands on. */
  y?: number;
  z: number;
  /** Which way it faces, and how far it looks up (radians), as the player's look. */
  yaw: number;
  pitch: number;
  /** Holding a piece: its arms come up in front. */
  carrying: boolean;
  /** Holding a tool: where its right hand holds it (see core/tools.ts), the arm pointing there from the shoulder. */
  grip?: Vec3;
  /**
   * Celebrating, `t` seconds after the room was solved: it turns from `yaw` to `face`, the camera's way, and dances
   * `dance`, unless `help` cuts it short (see MOVES), to `hooray` instead with hints (`arms` if not given); and ends
   * with `ending` (the wave if not given).
   */
  cheer?: { t: number; face: number; help: Help; dance: Dance; hooray?: Hooray; ending?: Ending };
  /** What the crosshair is on, seen from its eye: near its feet, the ball is not drawn (see view/scene.ts). */
  target?: Vec3;
  /**
   * In a room whose view turns with what the robot rides (`turnsWithRide`): how far that has turned it, all told
   * (Sim.turnedByRide). The ball turns with what it stands on, as the view does, and is carried, not rolled, while it
   * turns: otherwise its spots, still in the room as the view turned, would show how far.
   */
  ride?: number;
}

/** The help a person had in solving the room: how many hints they were given, and whether they watched the solution. */
export interface Help { hints: number; watched: boolean }

/**
 * What it dances for a room solved unaided, each such solve the next of a shuffled deck (see dealAfter): a bow; a
 * pirouette, two turns on its ball; a victory lap; and raising the roof, then a dab.
 */
export type Dance = 'bow' | 'pirouette' | 'lap' | 'dab';
export const DANCES: Dance[] = ['bow', 'pirouette', 'lap', 'dab'];
/**
 * What it does instead for a room solved with hints, the next of a deck of its own: a short cheer, its arms up, with a
 * hop; a fist pumped twice; three claps; or a shimmy of its shoulders.
 */
export type Hooray = 'arms' | 'pump' | 'clap' | 'shimmy';
export const HOORAYS: Hooray[] = ['arms', 'pump', 'clap', 'shimmy'];
/**
 * How it ends, however much help the person had, the next of a third deck: a wave; pointing at the card, and a wink;
 * hands on its hips, chest out; both arms waving over its head; or flexing. Dealt apart from the dance or the hooray,
 * so each comes with any of them.
 */
export type Ending = 'wave' | 'point' | 'proud' | 'overhead' | 'flex';
export const ENDINGS: Ending[] = ['wave', 'point', 'proud', 'overhead', 'flex'];

/**
 * The order to try `all` in for the next room solved: those still to come this time round (`deck`, kept in the
 * browser, see main.ts) first, then the rest, any of which is played only if none still to come has room for it.
 */
export const tryOrder = <T>({ deck, all }: { deck: T[]; all: T[] }): T[] => [...deck, ...all.filter((one) => !deck.includes(one))];

/**
 * Those of `all` still to come once `dealt` has been played from `deck`: the rest of it; or once all of them have been
 * played, or with no deck yet, all of them shuffled by `random`, the one just played not first. So each comes once
 * before any comes again, in an order nobody can learn, and never the same one twice running.
 */
export const dealAfter = <T>({ deck, dealt, all, random = Math.random }: { deck: T[]; dealt?: T; all: T[]; random?: () => number }): T[] => {
  const left = deck.filter((one) => one !== dealt);
  if (left.length) return left;
  const shuffled = [...all];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled[0] === dealt) shuffled.push(shuffled.shift()!);
  return shuffled;
};

/** How much of it is drawn (see Figure.drawn). */
export type Shown = 'whole' | 'eye' | 'ball' | 'shadow';

export interface Figure {
  group: THREE.Group;
  /**
   * Draw all of it where it stands (`whole`), for a camera away from its eye or a mirror; for a camera at its eye, all
   * of it but its head and neck, its trunk and arms EYE_BACK behind where they stand (`eye`); only its ball (`ball`),
   * for a camera on its way out of its head as the room is solved, which would see its trunk from above with no head on
   * it; or none of it (`shadow`). Its shadow on the floor is drawn whichever. From the eye, the line of sight passes 25
   * cm clear of the ball however far down a person looks (1.2 radians), and in front of its chest, but what lies on the
   * floor about the robot's feet, a piece's pale copy aimed at a seat just before them, can be behind them: the scene
   * draws none of it while such a thing comes that near (see FEET_CLEAR in view/scene.ts).
   */
  drawn({ shown }: { shown: Shown }): void;
  /** Stand it as `s` says, rolling the ball as far as it has moved. A still frame (`dt` 0) shows it upright, at rest. */
  pose(s: Stance, dt: number): void;
  /**
   * Hold a hand up before the eye and down again, the one on the side of `at` or `both`: it took, worked or put
   * something there (see REACH_AT).
   */
  reach(at: Vec3, both: boolean): void;
  /** Spheres roughly filling it as it stands now: its ball, trunk, head and hands. */
  spheres(): { at: THREE.Vector3; r: number }[];
}

/** Slate and a pale shell, which no room paints a part, so it is never taken for a piece. */
const BODY = '#4b5468', SHELL = '#eef0f2', GLASS = '#1f2530';
const TRIM = shade(BODY, 0.14);
/** The ball's radius. Its eye, in the middle of the visor, is the player's: 1.6 m up. */
const R = 0.24, EYE = 1.6;
/**
 * Seen from its eye, how far behind where they stand its trunk and arms are drawn (metres), facing as it faces: as far
 * as the front of its visor is from the middle of its head, so the eye is there. Where they stand, its chest's front is
 * 17 cm before the eye and 31 cm below it, and would fill the lower half of a view looking down; drawn back, the top
 * of its chest and its hands show at the foot of that view, its ball ahead of them. Its ball, where it stands, is not
 * moved.
 */
const EYE_BACK = 0.19;
/** How far an arm reaches from its shoulder to the middle of its hand, straight (metres). */
const ARM = 0.48;
/**
 * Where a hand is held up as the robot takes, works or puts something: this far from the eye (metres), and this far
 * below and to its own side of the line of sight (radians), as the camera turns; so that seen from the eye it shows in
 * the lower part of the view, the same place each time, and never over what the crosshair is on. A hand swung out to
 * point at the thing would come from below the view to beside the crosshair in a tenth of a second, and cover it.
 */
const REACH_AT = 0.6, REACH_DOWN = 0.37, REACH_SIDE = 0.26;
/**
 * How quickly a hand comes up and goes down again (per second, critically damped: 90% of the way in about 0.2 and 0.45
 * seconds), and how long it stays up after the last click (seconds): clicks one after another, as on a crank, hold it
 * up rather than swinging it down and up again each time.
 */
const RAISE = 20, LOWER = 9, REACH_HOLD = 0.35;
/**
 * How far each click taps the hand forward, along the line of sight, and back (metres), and how quickly (per second):
 * seen from the eye, a nudge towards the crosshair. Out along its own line from the eye, it barely moved on the screen.
 */
const TAP = 0.03, TAP_RATE = 30;
/** How far it leans into its motion (radians per metre a second, and most), and how springy that is. */
const LEAN = 0.035, MAX_LEAN = 0.2, STIFF = 120, DAMP = 10;
/** How much darker a part is drawn unlit (see buildFigure's `unshaded`): about as the ball looks lit from above. */
const UNLIT = -0.18;
/** How far what it rides turns it between two poses (radians) for it to be riding: its motion then carried, not rolled. */
const RIDING = 1e-5;
/**
 * The celebration, in seconds after the room was solved: turning round to the camera with a little hop, a dance, and
 * its ending (`wave`, whichever ending it is, see ENDS). Each move is a start and an end, or null where there is none.
 * Unaided, every dance ends at the same time: the bow is a cheer with its arms up and two hops, then a bow; the
 * pirouette a short cheer, then two turns on the ball, arms drawn in as it spins fastest and flung up as it stops, a
 * little dizzy. The rest are routines (see ROUTINES), each from the end of the turn to the ending. With hints, a
 * short hooray and no dance, whatever the dance: the cheer with one hop and no bow, or a routine as long; once the
 * solution was watched, only the turn and, after a beat, the ending.
 */
const TURN = [0.5, 1.45];
interface Moves {
  cheer: number[] | null;
  hops: number;
  bow: number[] | null;
  spin: number[] | null;
  routine: number[] | null;
  wave: number[];
}
const NO_DANCE = { cheer: null, hops: 0, bow: null, spin: null, routine: null };
const ROUTINE = { ...NO_DANCE, routine: [1.45, 4.75], wave: [4.75, 6.25] };
const MOVES: Record<Dance | 'hinted' | 'watched', Moves> = {
  bow: { ...NO_DANCE, cheer: [1.4, 3.1], hops: 2, bow: [3.15, 4.75], wave: [4.75, 6.25] },
  pirouette: { ...NO_DANCE, cheer: [1.4, 2.3], hops: 1, spin: [2.25, 4.75], wave: [4.75, 6.25] },
  lap: ROUTINE,
  dab: ROUTINE,
  hinted: { ...NO_DANCE, cheer: [1.4, 2.45], hops: 1, wave: [2.5, 4] },
  watched: { ...NO_DANCE, wave: [1.75, 3.25] },
};
/** A hooray but the cheer: a routine as long as the cheer with hints, ending as it does. */
const HOORAY = { ...NO_DANCE, routine: [1.4, 2.45], wave: [2.5, 4] };
/** What it does, with `help`, given `dance` and `hooray`: the moves, and the routine among them, if any. */
const movesFor = ({ help, dance, hooray = 'arms' }: { help: Help; dance: Dance; hooray?: Hooray }): Moves & { routineOf: Dance | Hooray } =>
  help.watched ? { ...MOVES.watched, routineOf: dance } : help.hints ? (hooray === 'arms' ? { ...MOVES.hinted, routineOf: hooray } : { ...HOORAY, routineOf: hooray })
    : { ...MOVES[dance], routineOf: dance };
/**
 * When it starts its ending, with `help`, dancing `dance` (seconds after the room was solved): whatever the hooray and
 * the ending, the same.
 */
export const waveAt = ({ help, dance }: { help: Help; dance: Dance }): number => movesFor({ help, dance }).wave[0];
/**
 * The help a solve is celebrated as if had with: the person's own, but in a tutorial room a hint at least, so that it
 * gives a short hooray in place of a dance and its card comes up sooner, the ceremony kept for the puzzle rooms (and
 * it drops no balloons there: see Player.celebrate). Only the celebration: the card says the help they really had.
 */
export const celebratedAs = ({ help, tutorial }: { help: Help; tutorial: boolean }): Help =>
  tutorial ? { ...help, hints: Math.max(help.hints, 1) } : help;
/** When it has done with its ending and stands still, but for its antenna (seconds after the room was solved). */
export const stillAt = ({ help, dance }: { help: Help; dance: Dance }): number => movesFor({ help, dance }).wave[1];
/** How far it bows (radians), and how high it hops (metres). */
const BOW_DEPTH = 0.62, HOP = 0.13;
/** The pirouette: how far round it spins (radians), and how far it winds up the other way first. */
const PIROUETTE = 4 * Math.PI, WIND_UP = 0.4;
/** Its eyes, which only show when it celebrates: a glow on the visor. */
const EYES = '#b8f4ff';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
/** Smoother still, starting and stopping with no jerk: a spin that gathers speed and runs down. */
const smoother = (x: number) => x * x * x * (x * (6 * x - 15) + 10);
/** Past the end and back: a turn swung a touch too far, settling. */
const backOut = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
/** Up over a..b, held, and down again over c..e. */
const bump = (t: number, a: number, b: number, c: number, e: number) => smooth(span(t, a, b)) * (1 - smooth(span(t, c, e)));
/** A hop over a..b: up and down as a thrown thing goes. */
const hop = (t: number, a: number, b: number) => { const u = span(t, a, b); return 4 * u * (1 - u); };
/** The angle from `a` to `b`, the short way round. */
const towards = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
/**
 * A critically damped spring at `value`, moving at `rate`, `dt` seconds on towards `to`, as quick as `omega` (per
 * second): worked out exactly, so a long frame never overshoots.
 */
const settle = ({ value, rate, to, omega, dt }: { value: number; rate: number; to: number; omega: number; dt: number }) => {
  const off = value - to, push = rate + omega * off, fade = Math.exp(-omega * dt);
  return { value: to + (off + push * dt) * fade, rate: (rate - omega * push * dt) * fade };
};

type V3 = [number, number, number];

/** An arm's pose: its shoulder turned forward (`x`) and out (`z`), its elbow bent (`e`) and across (`ez`). */
interface Arm { x: number; z: number; e: number; ez: number }
const mixArms = ({ from, to, by }: { from: Arm; to: Arm; by: number }): Arm => ({
  x: from.x + by * (to.x - from.x), z: from.z + by * (to.z - from.z), e: from.e + by * (to.e - from.e), ez: from.ez + by * (to.ez - from.ez),
});
/** The poses its dances strike, for the arm on `side` (−1 its left, 1 its right). */
const ARMS = {
  rest: (side: number): Arm => ({ x: 0.06, z: side * 0.08, e: 0.3, ez: 0 }),
  /** Out level to each side, as a pirouette starts. */
  wide: (side: number): Arm => ({ x: 0, z: side * 1.5, e: 0.1, ez: 0 }),
  /** Drawn in across its front, one forearm over the other, to spin fastest. */
  tucked: (side: number): Arm => ({ x: 0.85 + side * 0.12, z: -side * 0.3, e: 1.8, ez: 0 }),
  /** Flung up and out: there. */
  flung: (side: number): Arm => ({ x: -0.2, z: side * 2.2, e: 0.15, ez: 0 }),
  /** A hand on its hip, the elbow out and a little back. */
  hip: (side: number): Arm => ({ x: -0.15, z: side * 0.75, e: 0.1, ez: -side * 1.65 }),
};
/**
 * A routine's moves at a moment of it, each eased in from rest as it starts and out into the ending as it ends: its arms,
 * left then right; how far its trunk turns to its left, leans forward and leans to its right (radians); how far its
 * head tips up, turns to its left and cocks (radians); how high it is off the floor and how far it is squashed; and
 * how far it has gone from where it stands, to its right and forward as it faces the camera (metres), its ball
 * rolling there. Whatever is left out is as it stands.
 */
interface Step {
  arms: Arm[];
  trunk?: number;
  bend?: number;
  sideways?: number;
  nod?: number;
  look?: number;
  cock?: number;
  lift?: number;
  squash?: number;
  away?: [number, number];
}
/** Each arm, left then right, as `pose` has the arm on `side`. */
const both = (pose: (side: number) => Arm): Arm[] => [pose(-1), pose(1)];
/** How far through its beat a routine is, `t` seconds in, a beat `beat` seconds long: which beat, and how far into it. */
const beatOf = ({ t, beat }: { t: number; beat: number }) => ({ count: Math.floor(t / beat), into: (t % beat) / beat });
/** The victory lap: how far across its loop is (metres), and how long it takes to go round. */
const LAP = 0.84, LAP_TIME = 2.55;
/** Raising the roof: how long each push up is, and how many it does before it dabs. */
const ROOF = 0.38, ROOF_PUSHES = 6;
/**
 * The newer dances and the hoorays, each over its MOVES' `routine`, as `t` seconds into it, which runs `long` seconds:
 * each starts and ends at rest where it stood, facing the camera or whole turns round from it.
 */
const ROUTINES: Partial<Record<Dance | Hooray, (t: number, long: number) => Step>> = {
  /**
   * A victory lap: off to its left and round a loop behind where it stood, facing the way it goes, leaning into the
   * turn, its arms up and pumping and its head turned to the camera as far as it will; then a hop where it began.
   */
  lap: (t) => {
    const x = span(t, 0.05, LAP_TIME), round = 2 * Math.PI * smoother(x), speed = 16 * x * x * (1 - x) * (1 - x);
    // Turning from the camera to the way it goes as it sets off, and back as it stops: a whole turn round all told.
    const goingFor = smooth(span(t, 0, 0.35)) * (1 - smooth(span(t, LAP_TIME - 0.3, LAP_TIME + 0.15)));
    const trunk = round + (Math.PI / 2) * goingFor;
    const pump = (side: number) => 0.18 * Math.sin((2 * Math.PI * t) / 0.5 + (side > 0 ? 0 : Math.PI));
    return {
      arms: both((side) => ({ x: -0.12, z: side * (2.45 + pump(side)), e: 0.35, ez: 0 })),
      trunk, look: -1.2 * Math.sin(trunk), bend: 0.1 * speed, sideways: -0.14 * speed, nod: 0.2,
      lift: HOP * hop(t, LAP_TIME + 0.15, LAP_TIME + 0.55),
      away: [-(LAP / 2) * Math.sin(round), -(LAP / 2) * (1 - Math.cos(round))],
    };
  },

  /**
   * Raising the roof, its hands pushing up six times as it glides to its left and back, bouncing and nodding to the
   * beat; then it dips and dabs, its right arm out high and its face in the crook of its left.
   */
  dab: (t) => {
    const low = (side: number): Arm => ({ x: 0.2, z: side * 0.95, e: 0, ez: side * 2.0 });
    const high = (side: number): Arm => ({ x: 0.1, z: side * 2.6, e: 0, ez: side * 0.25 });
    const pushed = ROOF * ROOF_PUSHES;
    if (t < pushed) {
      const push = bump(beatOf({ t, beat: ROOF }).into, 0, 0.3, 0.45, 0.95), glide = Math.sin((2 * Math.PI * t) / pushed);
      return {
        arms: both((side) => mixArms({ from: low(side), to: high(side), by: push })),
        nod: -0.05 + 0.15 * push, lift: 0.03 * push, trunk: 0.15 * glide, away: [-0.14 * glide, 0],
      };
    }
    const dip = bump(t, pushed, pushed + 0.1, pushed + 0.1, pushed + 0.25), dabbed = backOut(span(t, pushed + 0.12, pushed + 0.27));
    const dab = [{ x: 1.3, z: 0.7, e: 1.5, ez: 0.4 }, { x: 0.3, z: 2.2, e: 0.03, ez: 0 }];
    return {
      arms: both((side) => mixArms({ from: low(side), to: dab[side > 0 ? 1 : 0], by: dabbed })),
      squash: 0.08 * dip, nod: -0.5 * dabbed, look: 0.35 * dabbed, sideways: -0.1 * dabbed, bend: 0.15 * dabbed,
    };
  },

  // The hoorays with hints, but the cheer, which is the bow's (see MOVES): each as long as it.

  /** A fist pumped up twice, a hop with each, its other hand on its hip and its head up. */
  pump: (t) => {
    const punch = bump(t, 0.05, 0.2, 0.35, 0.5) + bump(t, 0.5, 0.65, 0.8, 0.98);
    return {
      arms: [ARMS.hip(-1), mixArms({ from: { x: 0.35, z: 0.85, e: 0, ez: 2.0 }, to: { x: -0.05, z: 2.8, e: 0.05, ez: 0 }, by: punch })],
      lift: 0.07 * punch, nod: 0.2 + 0.1 * punch, sideways: -0.05 * punch,
    };
  },

  /** Three claps in front of its chest, a bounce and a nod with each. */
  clap: (t) => {
    const { count, into } = beatOf({ t: Math.max(0, t - 0.1), beat: 0.3 });
    const clapped = count < 3 ? Math.sin(Math.PI * into) ** 2 : 0;
    return {
      arms: both((side) => mixArms({ from: { x: 1.0, z: side * 0.35, e: 0.6, ez: 0 }, to: { x: 1.05, z: -side * 0.4, e: 0.5, ez: 0 }, by: clapped })),
      lift: 0.03 * clapped, nod: 0.05 + 0.1 * clapped,
    };
  },

  /**
   * A shimmy: dipping, its elbows out wide, its shoulders twisting quickly to and fro as it rocks from side to side,
   * its head cocked against the rock. Seen from the front, the twist alone barely shows.
   */
  shimmy: (t, long) => {
    const on = bump(t, 0, 0.15, long - 0.2, long), shake = Math.sin(2 * Math.PI * 7 * t), rock = Math.sin(2 * Math.PI * 2.8 * t);
    return {
      arms: both((side) => ({ x: 0.3, z: side * 0.95, e: 1.4, ez: -side * 0.5 })),
      trunk: 0.25 * on * shake, sideways: 0.1 * on * rock, cock: -0.12 * on * rock, bend: -0.08 * on, nod: 0.15 * on, squash: 0.06 * on,
    };
  },
};

/**
 * Its endings (see ENDINGS), `since` seconds into one, each eased in and out over the span of the wave: what it does
 * then, as a routine does (though it goes nowhere), and how far one eye shuts in a wink.
 */
const ENDS: Record<Ending, (since: number) => Step & { wink?: number }> = {
  /**
   * Its left arm (towards the middle of the picture, which keeps the robot to the left) out to the side, its forearm
   * up and swinging to and fro; its right at rest; its head cocked.
   */
  wave: (since) => ({ arms: [{ x: 0.1, z: -1.3, e: 0.2, ez: -1.65 - 0.42 * Math.sin(2 * Math.PI * 2.2 * since) }, ARMS.rest(1)], nod: 0.06, cock: 0.14 }),

  /**
   * Pointing at the solved card as it comes up beside it, with its left arm (towards the middle of the picture), its
   * head following the arm there; then it looks back at the camera with a wink, its arm kicking up as if it fired. Its
   * right hand on its hip. Pointing at the camera, the arm would be seen end on, only a fist.
   */
  point: (since) => {
    const aimed = backOut(span(since, 0.05, 0.25)), back = smooth(span(since, 0.55, 0.75)), kick = bump(since, 0.65, 0.7, 0.73, 0.95);
    return {
      arms: [{ x: 0.4, z: -1.45 - 0.35 * kick, e: 0.05, ez: 0 }, ARMS.hip(1)], trunk: 0.15,
      look: 0.55 * aimed * (1 - back), cock: 0.2 * back, nod: 0.08 + 0.08 * kick, wink: bump(since, 0.6, 0.7, 1.05, 1.15),
    };
  },

  /** Its hands on its hips, chest out, standing tall, its head up, nodding once to itself. */
  proud: (since) => ({ arms: both(ARMS.hip), bend: -0.12, squash: -0.03, nod: 0.22 - 0.15 * hop(since, 0.5, 0.85) }),

  /** Both arms up over its head, swaying together from side to side, its trunk and head swaying with them. */
  overhead: (since) => {
    const sway = Math.sin(2 * Math.PI * 1.4 * since);
    return { arms: both((side) => ({ x: -0.05, z: side * 2.6 + 0.35 * sway, e: 0.2, ez: 0 })), sideways: 0.06 * sway, cock: -0.1 * sway, nod: 0.2 };
  },

  /** Flexing: its upper arms out level and its fists up by its head, squeezed twice, trembling with the effort. */
  flex: (since) => {
    const squeeze = bump(since, 0.2, 0.3, 0.45, 0.6) + bump(since, 0.7, 0.8, 0.95, 1.1), tremble = 0.03 * squeeze * Math.sin(2 * Math.PI * 14 * since);
    return { arms: both((side) => ({ x: 0.1, z: side * (1.5 - 0.1 * squeeze + tremble), e: 0, ez: side * (1.75 + 0.3 * squeeze) })), bend: -0.05, nod: 0.1 };
  },
};

/** A drum `h` tall and `r` across with its edges rounded by `e`, standing on its axis: a head a visor can wrap round. */
function drum(r: number, h: number, e: number): THREE.BufferGeometry {
  const pts = [new THREE.Vector2(0, -h / 2)];
  for (const [y, from] of [[-h / 2 + e, -Math.PI / 2], [h / 2 - e, 0]]) {
    for (let i = 0; i <= 8; i++) {
      const a = from + (i / 8) * (Math.PI / 2);
      pts.push(new THREE.Vector2(r - e + e * Math.cos(a), y + e * Math.sin(a)));
    }
  }
  pts.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(pts, 40);
}

/**
 * The robot. With `unshaded` (a room whose view turns with what the robot rides), its ball is drawn unlit, in its
 * colours alone, and so are its trunk and arms while seen from its eye: shaded by the room's lights, their lit side
 * stays with the room while the view turns with the ride, and shows how far it has turned.
 */
export function buildFigure(toon: (c: string) => THREE.MeshToonMaterial, { unshaded = false }: { unshaded?: boolean } = {}): Figure {
  const group = new THREE.Group();
  const joint = (parent: THREE.Object3D, at: V3) => {
    const g = new THREE.Group();
    g.position.set(...at);
    parent.add(g);
    return g;
  };
  const part = (parent: THREE.Object3D, geo: THREE.BufferGeometry, colour: string, at: V3, outline: number | null = OUTLINE) => {
    const m = new THREE.Mesh(geo, toon(colour));
    m.position.set(...at);
    if (outline !== null) m.add(outlineOf(m, outline));
    parent.add(m);
    return m;
  };
  /** A part of the ball: unlit with `unshaded`, about as dark as it looks lit from above. */
  const ballPart = ({ geo, colour, outline }: { geo: THREE.BufferGeometry; colour: string; outline: number | null }) => {
    const m: THREE.Mesh = part(wheel, geo, colour, [0, 0, 0], outline);
    if (unshaded) m.material = new THREE.MeshBasicMaterial({ color: shade(colour, UNLIT) });
    return m;
  };
  /** A limb `len` long, hanging from its joint. */
  const limb = (parent: THREE.Object3D, r: number, len: number) =>
    part(parent, new THREE.CapsuleGeometry(r, len - 2 * r, 6, 14), BODY, [0, -len / 2, 0]);

  // A soft shadow on the floor, a layer forward as the drop shadow is (the rug lies a few millimetres up).
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.16, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.003;
  setLayer(shadow.material, 2);
  group.add(shadow);

  // The ball, with faint spots spread evenly over it (an icosahedron's corners): they turn with it whichever way it rolls.
  const wheel = joint(group, [0, R, 0]);
  ballPart({ geo: new THREE.SphereGeometry(R, 32, 20), colour: BODY, outline: OUTLINE });
  const corners = new THREE.IcosahedronGeometry(1, 0).getAttribute('position');
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < corners.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(corners, i).normalize();
    if (spots.some((u) => u.distanceTo(v) < 1e-3)) continue;
    spots.push(v);
    const spot = ballPart({ geo: new THREE.SphereGeometry(R + 0.002, 16, 3, 0, 2 * Math.PI, 0, 0.13), colour: shade(BODY, 0.2), outline: null });
    spot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
  }

  // Everything above balances on the ball: it leans about the ball's middle, and turns to face where it looks (−z).
  const lean = joint(group, [0, R, 0]);
  const turret = joint(lean, [0, -R, 0]);
  // The trunk: broad and deep, so it stands in the way of whatever passes it, and coming down over the top of the
  // ball, so it sits on it. A panel on its back says which side that is.
  part(turret, new RoundedBoxGeometry(0.4, 0.86, 0.34, 5, 0.15), BODY, [0, 0.86, 0]);
  part(turret, new RoundedBoxGeometry(0.24, 0.32, 0.04, 3, 0.02), TRIM, [0, 0.98, 0.165], CONTACT_OUTLINE);
  const neckPost = part(turret, new THREE.CylinderGeometry(0.07, 0.07, 0.2, 18), TRIM, [0, 1.37, 0]);
  /** Where the trunk is squashed down onto, dipping: the top of the ball, which stays put. */
  const squashedOnto = 2 * R - 0.03;

  // Two arms, each a shoulder, an elbow and a round hand. A forearm stretches, its hand further out, to hold the hand
  // up where REACH_AT puts it and to hold a tool further off than the arm reaches (see stretch).
  const arms = [-1, 1].map((side) => {
    const shoulder = joint(turret, [side * 0.245, 1.18, 0]);
    limb(shoulder, 0.05, 0.27);
    const elbow = joint(shoulder, [0, -0.24, 0]);
    const forearm = limb(elbow, 0.047, 0.22);
    const hand = part(elbow, new THREE.SphereGeometry(0.06, 20, 14), SHELL, [0, -0.24, 0]);
    return { side, shoulder, elbow, forearm, hand };
  });
  /** The arm's forearm stretched `by` metres past its length (0.22 m), its hand at its end. */
  const stretch = ({ arm, by }: { arm: (typeof arms)[number]; by: number }) => {
    arm.forearm.scale.y = 1 + by / 0.22;
    arm.forearm.position.y = -(0.22 + by) / 2;
    arm.hand.position.y = -0.24 - by;
  };

  // The head tips up and down with the look, about the top of the neck. Its visor runs round the front and both
  // sides, so which way it looks shows from behind; the antenna shows it tipping. Turned to one side (celebrating),
  // it turns before it tips.
  const neck = joint(turret, [0, 1.47, 0]);
  neck.rotation.order = 'YXZ';
  const head = EYE - 1.47, r = 0.185, wrap = 4.4;
  part(neck, drum(r, 0.26, 0.08), SHELL, [0, head, 0]);
  part(neck, new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.085, 48, 1, true, Math.PI - wrap / 2, wrap), GLASS, [0, head + 0.01, 0], null);
  const antenna = joint(neck, [-0.07, head + 0.13, 0.06]);
  part(antenna, new THREE.CylinderGeometry(0.008, 0.008, 0.13, 8), BODY, [0, 0.065, 0], null);
  part(antenna, new THREE.SphereGeometry(0.024, 14, 10), SHELL, [0, 0.14, 0]);
  // Happy eyes, two arcs glowing on the front of the visor, closed in a smile.
  const eyes = joint(neck, [0, head + 0.014, 0]);
  const eyeShape = new THREE.TorusGeometry(0.027, 0.0075, 6, 18, Math.PI);
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: EYES });
  for (const side of [-1, 1]) {
    const a = Math.PI + side * 0.36;
    const eye = new THREE.Mesh(eyeShape, eyeMaterial);
    eye.position.set(Math.sin(a) * (r + 0.011), 0, Math.cos(a) * (r + 0.011));
    eye.rotation.y = a;
    eyes.add(eye);
  }
  eyes.visible = false;

  // With `unshaded`, each part of its trunk and arms lit, and unlit for a camera at its eye (see drawn).
  const litOrNot: { mesh: THREE.Mesh; lit: THREE.Material; unlit: THREE.Material }[] = [];
  if (unshaded) turret.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || !(mesh.material instanceof THREE.MeshToonMaterial)) return;
    litOrNot.push({ mesh, lit: mesh.material, unlit: new THREE.MeshBasicMaterial({ color: shade(`#${mesh.material.color.getHexString()}`, UNLIT) }) });
  });

  // Where balloons meet it: the ball, the trunk low and high, the head and the hands.
  const spheres = [
    { at: wheel, r: R }, { at: joint(turret, [0, 0.62, 0]), r: 0.21 }, { at: joint(turret, [0, 1.05, 0]), r: 0.22 },
    { at: joint(neck, [0, head, 0]), r: 0.19 }, ...arms.map((a) => ({ at: a.hand, r: 0.07 })),
  ];

  const roll = new THREE.Quaternion(), turn = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  /** Which way and how far the top leans (radians, along x and z), and how fast that is changing. */
  const tip = new THREE.Vector2(), tipRate = new THREE.Vector2();
  let hold = 0;
  let last: { x: number; z: number } | null = null;
  /** How far what it rides had turned it at the last pose (Stance.ride), or null in a room that does not count it. */
  let lastRide: number | null = null;
  /**
   * Each arm's reach: how far its hand is up (0 at rest, 1 where REACH_AT puts it) and how fast that is changing, how
   * much longer it stays up (seconds), and how far a click has tapped it forward (metres) and how fast that is
   * changing.
   */
  const reaches = arms.map(() => ({ up: 0, upRate: 0, staysFor: 0, tap: 0, tapRate: 0 }));
  /** Asked to reach since the last pose: towards `at`, with the arm on its side or `both`. */
  let reachAsked: { at: THREE.Vector3; both: boolean } | null = null;
  /** Celebrating: which way it faced, how high it was and how far it bowed last frame, to turn the ball and swing the antenna. */
  let lastYaw: number | null = null, lastLift = 0, lastBend = 0;
  /** Celebrating, how far a routine had taken it from where it stands last frame (metres, along x and z), to roll the ball. */
  let lastAway: { x: number; z: number } | null = null;
  /** The antenna's swing (radians, about x and z), and how fast it is swinging. */
  const whip = new THREE.Vector2(), whipRate = new THREE.Vector2();
  /** Drawn for a camera at its eye (see drawn). */
  let fromEye = false;
  /** Its trunk and arms where they stand, facing as the trunk faces now; or, seen from its eye, EYE_BACK behind. */
  const standBack = () => {
    const back = fromEye ? EYE_BACK : 0;
    turret.position.x = Math.sin(turret.rotation.y) * back;
    turret.position.z = Math.cos(turret.rotation.y) * back;
  };

  /**
   * The celebration `t` seconds in, over the pose just set: it turns from the look's way to `face` with a hop, dances
   * (see MOVES) or with hints gives its hooray, then ends as `ending` says (see ENDS); and stays, eyes smiling, its
   * antenna swinging as it moves. With `help`, less.
   */
  const celebrate = ({ stance, dt }: { stance: Stance; dt: number }) => {
    const { t, face, help, dance, hooray, ending = 'wave' } = stance.cheer!;
    const { cheer, hops, bow: bowing, spin, routine, routineOf, wave: waving } = movesFor({ help, dance, hooray });
    // Round to face the camera, winding up a little first and swinging a touch too far.
    const u = span(t, TURN[0], TURN[1]);
    const turned = u < 0.12 ? -0.05 * Math.sin((Math.PI * u) / 0.12) : backOut((u - 0.12) / 0.88);

    // The pirouette: winding up the other way, then twice round, gathering speed and running down, back to the camera.
    let twirl = 0;
    if (spin) {
      const turns = smoother(span(t, spin[0] + 0.35, spin[1] - 0.55));
      twirl = -WIND_UP * smooth(span(t, spin[0], spin[0] + 0.35)) * (1 - turns) + PIROUETTE * turns;
    }
    // A routine (see ROUTINES): eased in as the turn ends and out into the ending, but for the whole turns round it
    // has made, so that it ends facing the camera.
    const step = routine ? ROUTINES[routineOf]!(THREE.MathUtils.clamp(t - routine[0], 0, routine[1] - routine[0]), routine[1] - routine[0]) : null;
    const stepOn = routine ? bump(t, routine[0] - 0.2, routine[0] + 0.15, routine[1] - 0.05, routine[1] + 0.3) : 0;
    const stepTurn = step?.trunk ?? 0, stepTurnPart = towards(0, stepTurn);
    // The ending (see ENDS), eased in and out over its span.
    const ended = ENDS[ending](t - waving[0]), wave = bump(t, waving[0], waving[0] + 0.3, waving[1] - 0.35, waving[1]);
    /** What a routine and the ending add to `k` now, each as far as it is on. */
    const more = (k: 'bend' | 'sideways' | 'nod' | 'look' | 'cock' | 'lift' | 'squash') => stepOn * (step?.[k] ?? 0) + wave * (ended[k] ?? 0);

    const yaw = stance.yaw + towards(stance.yaw, face) * turned + twirl + stepOn * stepTurnPart + (stepTurn - stepTurnPart)
      + wave * (ended.trunk ?? 0);
    turret.rotation.y = yaw;
    // The ball turns under it as it pivots, and rolls as a routine takes it from where it stands.
    if (lastYaw !== null) roll.premultiply(turn.setFromAxisAngle(axis.set(0, 1, 0), yaw - lastYaw)).normalize();
    const [toRight, ahead] = step?.away ?? [0, 0];
    const awayX = stepOn * (Math.cos(face) * toRight - Math.sin(face) * ahead), awayZ = stepOn * (-Math.sin(face) * toRight - Math.cos(face) * ahead);
    const rolled = lastAway ? Math.hypot(awayX - lastAway.x, awayZ - lastAway.z) : 0;
    if (rolled > 1e-6) roll.premultiply(turn.setFromAxisAngle(axis.set(awayZ - lastAway!.z, 0, lastAway!.x - awayX).normalize(), rolled / R)).normalize();
    lastAway = { x: awayX, z: awayZ };
    group.position.x += awayX;
    group.position.z += awayZ;
    wheel.quaternion.copy(roll);
    const spinRate = lastYaw !== null && dt > 0 ? (yaw - lastYaw) / dt : 0;
    lastYaw = yaw;

    const up = cheer ? bump(t, cheer[0] - 0.05, cheer[0] + 0.2, cheer[1] - 0.3, cheer[1] + 0.05) : 0;
    const bowArms = bowing ? bump(t, bowing[0], bowing[0] + 0.3, bowing[1] - 0.45, bowing[1]) : 0;

    // Hops: a small one as it turns, and with its arms up, one every 0.55 s.
    let lift = 0.45 * HOP * hop(t, TURN[0] + 0.1, TURN[0] + 0.55);
    if (cheer) for (let i = 0; i < hops; i++) lift += HOP * hop(t, cheer[0] + 0.25 + 0.55 * i, cheer[0] + 0.65 + 0.55 * i);
    // A little one as the pirouette stops.
    if (spin) lift += 0.5 * HOP * hop(t, spin[1] - 0.55, spin[1] - 0.2);
    lift += more('lift');

    const squash = more('squash');
    group.position.y = (stance.y ?? 0) + lift;
    shadow.position.y = 0.003 - lift;
    shadow.scale.setScalar(Math.max(0.35, 1 - 1.6 * lift));
    turret.scale.set(1 + 0.5 * squash, 1 - squash, 1 + 0.5 * squash);
    turret.position.y = -R + squash * squashedOnto;

    // Bowing from the ball: down and held, then up a touch too far and back. And leaning back a little in joy at the
    // top of each hop; dizzy, circling, once a pirouette stops.
    const down = bowing ? span(t, bowing[0] + 0.15, bowing[0] + 0.6) : 0, rise = bowing ? span(t, bowing[1] - 0.6, bowing[1]) : 0;
    const bowed = !bowing ? 0 : t < bowing[1] - 0.6 ? smooth(down) : 1 - backOut(rise);
    let bend = bowed * BOW_DEPTH - (0.1 * lift / HOP) * up, sideways = 0;
    if (spin) {
      const stopped = t - (spin[1] - 0.55), dizzy = stopped > 0 ? smooth(span(stopped, 0, 0.12)) * Math.exp(-2.5 * stopped) : 0;
      bend += 0.08 * dizzy * Math.cos(2 * Math.PI * 1.7 * stopped);
      sideways += 0.08 * dizzy * Math.sin(2 * Math.PI * 1.7 * stopped);
    }
    bend += more('bend');
    sideways += more('sideways');
    const tx = tip.x - Math.sin(yaw) * bend + Math.cos(yaw) * sideways, tz = tip.y - Math.cos(yaw) * bend - Math.sin(yaw) * sideways;
    const angle = Math.hypot(tx, tz);
    if (angle > 1e-6) lean.quaternion.setFromAxisAngle(axis.set(tz, 0, -tx).normalize(), angle);

    // The pirouette's arms: down from the cheer straight out level as it winds up, drawn in as it spins fastest, out
    // again and flung up as it stops.
    let spinOn = 0, flung = 0, spinArm: Arm[] | null = null;
    if (spin) {
      spinOn = bump(t, spin[0] - 0.2, spin[0] + 0.1, spin[1], spin[1] + 0.3);
      const tuck = bump(t, spin[0] + 0.6, spin[0] + 0.85, spin[1] - 0.95, spin[1] - 0.7);
      flung = smooth(span(t, spin[1] - 0.6, spin[1] - 0.42));
      spinArm = arms.map(({ side }) => mixArms({ from: mixArms({ from: ARMS.wide(side), to: ARMS.tucked(side), by: tuck }), to: ARMS.flung(side), by: flung }));
    }

    // The head comes level as it turns, looks up at the balloons as it cheers, down as it bows, cocks to one side as a
    // pirouette stops, and turns with a routine and the ending.
    neck.rotation.x = neck.rotation.x * (1 - smooth(span(t, TURN[0], TURN[0] + 0.5))) + 0.38 * up - 0.3 * smooth(down) * (1 - rise)
      + more('nod');
    neck.rotation.y = more('look');
    neck.rotation.z = 0.15 * spinOn * flung + more('cock');

    for (const { side, shoulder, elbow } of arms) {
      const i = side < 0 ? 0 : 1;
      const rest = ARMS.rest(side);
      // Cheering: up in a V, pumping with the hops.
      const v = { x: -0.12, z: side * (2.5 + 0.16 * Math.sin((2 * Math.PI * (t - (cheer?.[0] ?? 0))) / 0.55)), e: 0.35, ez: 0 };
      // Bowing: the right hand across its front, the left arm swept out behind.
      const bow = side > 0 ? { x: 0.95, z: -0.32, e: 1.75, ez: 0 } : { x: -0.55, z: -0.5, e: 0.2, ez: 0 };
      // Ending: waving, or another (see ENDS).
      const hi = ended.arms[i];
      // A pirouette's or a routine's, each as far as it is on.
      const danced: [number, Arm | null][] = [[spinOn, spinArm?.[i] ?? null], [stepOn, step?.arms[i] ?? null]];
      const blend = (k: keyof Arm) => rest[k] + up * (v[k] - rest[k]) + bowArms * (bow[k] - rest[k]) + wave * (hi[k] - rest[k])
        + danced.reduce((sum, [on, pose]) => sum + (pose ? on * (pose[k] - rest[k]) : 0), 0);
      shoulder.rotation.x = blend('x');
      // Flung out a little as it spins round.
      shoulder.rotation.z = blend('z') + side * 0.4 * Math.sin(Math.PI * u);
      elbow.rotation.x = blend('e');
      elbow.rotation.z = blend('ez');
    }

    eyes.scale.setScalar(Math.max(0.001, backOut(span(t, TURN[0] + 0.45, TURN[0] + 0.75))));
    // A wink: its right eye, on the side away from the card it points at, shut to a line.
    eyes.children[0].scale.y = Math.max(0.12, 1 - wave * (ended.wink ?? 0));

    // The antenna swings as it spins, hops and bows, on a spring that lets it wobble after.
    if (dt > 0) {
      const want = new THREE.Vector2(0.18 * (lift - lastLift) / dt - 0.35 * (bend - lastBend) / dt, 0.05 * spinRate);
      whipRate.addScaledVector(want.sub(whip).multiplyScalar(260).addScaledVector(whipRate, -9), dt);
      whip.addScaledVector(whipRate, dt);
    }
    lastLift = lift;
    lastBend = bend;
    antenna.rotation.set(THREE.MathUtils.clamp(whip.x, -0.6, 0.6), 0, THREE.MathUtils.clamp(whip.y, -0.6, 0.6));
  };

  group.name = 'robot';
  return {
    group,
    drawn({ shown }) {
      fromEye = shown === 'eye';
      neck.visible = neckPost.visible = shown === 'whole';
      lean.visible = shown === 'whole' || shown === 'eye';
      wheel.visible = shown !== 'shadow';
      for (const { mesh, lit, unlit } of litOrNot) mesh.material = fromEye ? unlit : lit;
      standBack();
    },
    pose(s, dt) {
      const dx = last ? s.x - last.x : 0, dz = last ? s.z - last.z : 0;
      last = { x: s.x, z: s.z };
      const moved = Math.hypot(dx, dz);
      // What it rides, turned since the last pose (Stance.ride): the ball turns with it about the upright, and is
      // carried, not rolled, while it turns.
      const rode = s.ride !== undefined && lastRide !== null ? s.ride - lastRide : 0;
      lastRide = s.ride ?? null;
      if (rode !== 0) roll.premultiply(turn.setFromAxisAngle(axis.set(0, 1, 0), rode)).normalize();
      // A jump (put somewhere by a script) is not rolled.
      const step = moved > 1e-6 && moved < 0.5 && Math.abs(rode) < RIDING;
      // The ball turns about the level line across its path, its top going the way it goes.
      if (step) roll.premultiply(turn.setFromAxisAngle(axis.set(dz, 0, -dx).normalize(), moved / R)).normalize();
      // It leans into its motion, on a spring that rocks it a little as it stops.
      if (dt > 0) {
        const k = step ? LEAN / dt : 0;
        const want = new THREE.Vector2(dx * k, dz * k);
        if (want.length() > MAX_LEAN) want.setLength(MAX_LEAN);
        tipRate.addScaledVector(want.sub(tip).multiplyScalar(STIFF).addScaledVector(tipRate, -DAMP), dt);
        tip.addScaledVector(tipRate, dt);
      } else {
        tip.set(0, 0);
        tipRate.set(0, 0);
      }
      hold += ((s.carrying ? 1 : 0) - hold) * (dt > 0 ? 1 - Math.exp(-dt * 10) : 1);

      group.position.set(s.x, s.y ?? 0, s.z);
      turret.scale.set(1, 1, 1);
      turret.position.y = -R;
      wheel.quaternion.copy(roll);
      const angle = tip.length();
      if (angle > 1e-6) lean.quaternion.setFromAxisAngle(axis.set(tip.y, 0, -tip.x).normalize(), angle);
      else lean.quaternion.identity();
      turret.rotation.y = s.yaw;
      standBack();
      neck.rotation.x = Math.max(-1, Math.min(1, s.pitch)) * 0.8;
      neck.rotation.y = 0;
      // The arms hang ready, forearms a little forward, and trail as it leans; carrying, they hold out in front.
      const ahead = -(tip.x * Math.sin(s.yaw) + tip.y * Math.cos(s.yaw));
      for (const arm of arms) {
        const { side, shoulder, elbow } = arm;
        shoulder.rotation.x = (0.06 - 1.4 * ahead) * (1 - hold) + 0.45 * hold;
        shoulder.rotation.z = side * (0.08 - 0.1 * hold);
        elbow.rotation.x = 0.3 * (1 - hold) + 1.15 * hold;
        elbow.rotation.z = 0;
        stretch({ arm, by: 0 });
      }
      // Reaching: the hand on the side of what it works, or both, comes up and is held out before the eye (REACH_AT),
      // its elbow straight, stays up while clicks come one after another, each tapping it forward a little (TAP), and
      // goes back down. A still frame shows none of it.
      if (dt === 0) {
        for (const reach of reaches) Object.assign(reach, { up: 0, upRate: 0, staysFor: 0, tap: 0, tapRate: 0 });
        reachAsked = null;
      }
      if (reachAsked) {
        group.updateMatrixWorld(true);
        const to = turret.worldToLocal(reachAsked.at.clone());
        for (const [i, { side }] of arms.entries()) {
          if (!reachAsked.both && (to.x < 0 ? -1 : 1) !== side) continue;
          reaches[i].staysFor = REACH_HOLD;
          // Pushed out at a speed that peaks TAP out, a spring's 1 / TAP_RATE seconds on.
          reaches[i].tapRate += TAP * TAP_RATE * Math.E;
        }
        reachAsked = null;
      }
      const eye = new THREE.Vector3(s.x, (s.y ?? 0) + EYE, s.z), look = new THREE.Euler(s.pitch, s.yaw, 0, 'YXZ');
      for (const [i, arm] of arms.entries()) {
        const reach = reaches[i];
        reach.staysFor = Math.max(0, reach.staysFor - dt);
        const up = reach.staysFor > 0;
        ({ value: reach.up, rate: reach.upRate } = settle({ value: reach.up, rate: reach.upRate, to: up ? 1 : 0, omega: up ? RAISE : LOWER, dt }));
        ({ value: reach.tap, rate: reach.tapRate } = settle({ value: reach.tap, rate: reach.tapRate, to: 0, omega: TAP_RATE, dt }));
        if (reach.up < 1e-3) continue;
        const held = new THREE.Vector3(arm.side * Math.tan(REACH_SIDE), -Math.tan(REACH_DOWN), -1).normalize()
          .multiplyScalar(REACH_AT).add(new THREE.Vector3(0, 0, -reach.tap)).applyEuler(look).add(eye);
        group.updateMatrixWorld(true);
        // The hanging arm (down) turned by z, then x, comes to d = (sin z, −cos z cos x, −cos z sin x).
        const toward = turret.worldToLocal(held).sub(arm.shoulder.position);
        const d = toward.clone().normalize();
        arm.shoulder.rotation.x += (Math.atan2(-d.z, -d.y) - arm.shoulder.rotation.x) * reach.up;
        arm.shoulder.rotation.z += (Math.asin(THREE.MathUtils.clamp(d.x, -1, 1)) - arm.shoulder.rotation.z) * reach.up;
        arm.elbow.rotation.x -= arm.elbow.rotation.x * reach.up;
        stretch({ arm, by: reach.up * Math.max(0, toward.length() - ARM) });
      }
      // Holding a tool, the right arm points from its shoulder at where it holds it, as a reach does, its elbow
      // straight; out on a stroke, the arm follows it. Further off than the arm reaches, the forearm stretches to it,
      // so the hand holds it: seen from the eye, the shoulder is EYE_BACK further from where the tool is held.
      if (s.grip) {
        group.updateMatrixWorld(true);
        const right = arms[1];
        const toGrip = turret.worldToLocal(new THREE.Vector3(...s.grip)).sub(right.shoulder.position);
        const d = toGrip.clone().normalize();
        right.shoulder.rotation.x = Math.atan2(-d.z, -d.y);
        right.shoulder.rotation.z = Math.asin(THREE.MathUtils.clamp(d.x, -1, 1));
        right.elbow.rotation.x = 0;
        stretch({ arm: right, by: Math.max(0, toGrip.length() - ARM) });
      }

      eyes.visible = !!s.cheer;
      if (s.cheer) {
        celebrate({ stance: s, dt });
        standBack();
      } else {
        lastYaw = null;
        lastAway = null;
        shadow.position.y = 0.003;
        shadow.scale.setScalar(1);
        neck.rotation.z = 0;
        antenna.rotation.set(0, 0, 0);
      }
    },

    reach(at, both) {
      reachAsked = { at: new THREE.Vector3(...at), both };
    },

    spheres() {
      group.updateMatrixWorld(true);
      return spheres.map((s) => ({ at: s.at.getWorldPosition(new THREE.Vector3()), r: s.r }));
    },
  };
}
