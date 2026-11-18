//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Clockwork figure: a toymaker's bench. On its far side a clockwork figure sits on its case behind six levers with six
// different knobs; on the near side the player's six levers, with the same six knobs in another order, stand along the
// front of a glass-topped lock, and the chest the lock bolts stands at its right end. The goal: "Open the chest."
//
// The scene. A bench 2 m by 1.54 m in a room 6 m by 6.4 m; the player starts 1.4 m back from the bench's near edge,
// facing the figure across it. The figure (red cap, blue coat, red sleeves, white gloves) sits on a stool on its case
// and faces the player. Its six levers stand in a row on the case top in front of it, 20 cm apart, 30 cm tall, their
// knobs, left to right as the player sees them, a yellow cone, a red ball, an orange bar, a blue ring, a green cross and a
// purple disc, in every variant. The case is open in front: in it a brass drum runs its length, with a ring under each
// of the figure's levers (in the colour of the lever's knob) and three at each end for the arms, and a follower riding
// on top of each ring. At the case's left end the drum's barrel winds a cord that runs up over the pulley of a gallows
// to an iron weight hanging over the bench; at its right end are a crank and a catch. The player's six levers carry the
// same six knobs, in the variant's order, along the front of the lock. Under the lock's glass: a channel along its back
// with a brass ball resting at the first of four gates, each gate with a trap under the ball where it waits; six bars,
// each in the colour of its lever's knob and lifted by it, with lugs; and the channel running out into the chest.
//
// How the figure goes. Let go by one click on its catch, the weight turns the drum once round in 9.5 s, and the figure
// pulls four of its levers in turn: for each, the hand on that side reaches to the knob, pulls the lever back toward
// itself, holds it, and lets it go back as the hand returns to rest; its right hand (the player's left) works the three
// levers on its right, its left hand the three on its left. Then it stands still, run down. To see it again: set the
// catch (a second click), turn the crank once (one click winds the whole turn), and let the catch go. Each hold falls on
// a moment an agent's frames are taken (src/play/agent.ts, CADENCE: 0.3, 0.8, 1.5, 2.5, 3.9, 5.8, 8.3 and 11.8 s after
// an action, while anything moves): 1.5, 3.9, 5.8 and 8.3 s after the click. So in an agent's frames the click shows a
// hand reaching for the first knob (0.8 s), one lever pulled with a glove on its knob in each of four frames, in order,
// and the figure at rest between the first and second pulls (2.5 s); a person sees it all, a pull about every 2.3 s.
//
// How the lock goes. Each lever pulled lifts its bar 3.5 cm and stays pulled until clicked back. A lug on a bar lifts a
// gate's crossbar, or pushes a latch's arm aside; the latch's tongue holds up the lower end of the trap's flap the ball
// waits on, and swung out from under it lets the flap drop into the pit below, where it stays down. The gate the ball
// waits at is lifted by the lever with the figure's next knob, and the ball rolls on to wait at the next gate. The trap
// under the ball is opened by every other lever not yet pulled in the order: a lever the figure pulls later, or one it
// never pulls. So the four levers with the figure's knobs, in the figure's order, let the ball through all four gates,
// and it rolls into the chest, drops into a cradle and tips it, and the cradle draws the bolt from the lid's staple;
// then a click opens the lid. Any lever out of order drops the ball into a pit, under the glass, where it lies until the
// reset. So does the next lever pulled hard on the last, before the ball has rolled off the trap it waited on (within
// about 0.1 s; from 0.2 s the ball is clear): that lever opens every trap behind the gate it
// lifts. The bars and their lugs are in sight: which bar has a lug under each gate's crossbar is the order, so the lock
// can be read without the figure, with care; the figure is the cheap way.
//
// The crux: imitation, another body's actions mapped onto one's own apparatus by what they act on, not where,
// and the order held in mind. The box: "pull the levers in the places the figure pulled". The insight: what the figure
// did is which knobs it pulled, in what order; find the same knobs in your own row, wherever they stand. The trap:
// copying the places, straight across the bench (the lever opposite) or mirrored (the figure's left as the player's
// left, since it faces the player). Both are wrong at every one of the four pulls in every variant (answerOf throws
// otherwise), so either drops the ball at the first pull. The distractor of hands: the figure works the far levers on
// each side with that side's hand, which tells nothing of which knob.
//
// Variants: the player's row and the figure's order (four of the six knobs); the figure's row is the same in all.
// Levers are counted 1 to 6 from the player's left.
//   v0  row bar, disc, cross, cone, ring, ball. The figure pulls cross, ring, bar, disc (left, left, right, left hand):
//       levers 3, 5, 1, 2. Straight across: 5, 4, 3, 6; mirrored: 2, 3, 4, 1.
//   v1  row bar, disc, cone, ball, ring, cross. The figure pulls disc, bar, ring, ball (left, right, left, right):
//       levers 2, 1, 5, 4. Straight across: 6, 3, 4, 2; mirrored: 1, 4, 3, 5.
//   v2  row cross, bar, disc, ball, cone, ring. The figure pulls ball, bar, ring, cone (right, right, left, right):
//       levers 4, 2, 6, 5. Straight across: 2, 3, 4, 1; mirrored: 5, 4, 3, 6.
// Told apart by looking: the knobs on the player's levers, and what the figure does (or the drum's rings, or the
// lock's lugs). No variant's answer opens another: the three start on different levers (checked as the room is built),
// and a first lever pulled out of turn drops the ball. The bench, the figure's row, the lock, the chest, the goal and
// the counts of things are the same in all three.
//
// How it is built:
// - The figure's every motion is a coupling, drawn as the drum's rings and followers: twelve hidden program wheels in
//   the case's back board, one for each window of the show (a reach, a pull and a let-go for each of the four pulls), each
//   a hinge whose limits are more than a turn apart (so the core holds its target inside them, src/core/sim.ts `held`)
//   driven by the drum to turn its whole span over its window: nought before, all after. Each joint of the figure (six
//   levers; each arm's turn at the shoulder, lift at the shoulder and elbow) and each follower is a sum of the wheels
//   (r.mix), so it moves from pose to pose over each window, and its ring is notched exactly where and as deep as its
//   follower drops (ringParts). The arm's poses are worked out in coordinates (armAngles), and every joint moves only
//   one way from rest (wayOf checks), so the rings are notched, never raised.
// - The catch's position is in every wheel's sum, times a large number: set, every wheel is held at nought, so the
//   figure stands at rest and the followers ride 4 mm clear of the rings (the catch's bar lifts them), as the drum is
//   wound back. Set mid-show, the figure goes to rest and the drum stays where it is; let go once more, the wheels
//   already past run up from nought at once, so the figure first flicks through the earlier pulls in order, 0.1 to 0.2 s
//   each, then goes on from where the drum stands.
// - The drum is a passive hinge, turned by the weight on its cord (r.cable with the drum, over the gallows' two pulley
//   points) against its friction: 3 kg on a 4.5 cm barrel against a friction of 2 turns it at 0.66 rad/s, measured
//   0.661, steady from 0.19 s after the click (the catch's swing to halfway). Its limits are nought (wound) and one
//   turn. The crank winds it through a coupling held only while the catch stands set (`clutch`); the pinion is drawn
//   sliding out of the great wheel on a carriage the catch moves. The crank clicks round a whole turn at a time (wrap,
//   one stop), so one click winds a run-down drum fully, its target held at nought however far it is cranked.
// - Engine notes. A light follower's motor holds it the more weakly the more it is damped: at the default damping a trap
//   flap held by a motor sags under the ball (and the ball, on a flap whose motor keeps pushing, spins on the spot,
//   never at rest), and the arms lag. So the followers are stiff and lightly damped (FOLLOW), and the flaps are
//   passive, resting on the latches' tongues, which turn about the upright and so carry none of the load on their
//   motors. A chain of light links goes soft: each arm link is heavier than what it carries, a heavy disc hidden in the
//   coat at the shoulder, the limbs solid rods (the forearm stopping short of the glove), and the arms lag their
//   targets by 0.045 rad at most. The crank's weight is on its axis, on a heavy carriage: a light carriage between the
//   case and a crank whose handle stands over its axis lets the crank fall over, turning the drum. The channel's floor
//   steps down 2 mm past each trap, so the ball never climbs onto the floor beyond a flap. The latches stand 1 cm in
//   front of the channel's wall: in the wall, a tongue swung round would still hold the flap's front edge up by a
//   millimetre, no trap would ever drop, and a lever out of order would cost nothing.
// - Handles are drawn at a fixed size (src/view/handles.ts: a grip is 27 cm long), so the levers are 30 cm tall and 20 cm
//   apart, the grips on their stems below the knobs.
//
// Measured: the run, 9.7 s from the click to rest; in every variant, at each hold one figure lever pulled (past 0.25
// rad of its 25 degrees) and the glove 5.6 cm from that knob's middle (the grip point), none at 2.5 s; the second show
// after winding the same as the first; at rest from the start, after the show and after every lever; a lever out of
// order drops the ball at every gate.
//
// Known, not cracks:
// - Watching and matching by knob solves it in 6 clicks and about 10 s, with no reset. The demonstration is honest: in
//   an agent's frames the glove is on the right knob at 1.5, 3.9, 5.8 and 8.3 s in every variant, the knobs plain by
//   colour, and the second show after winding the same as the first.
// - Reading the lock's gates: pull all six levers once (the ball drops at the first wrong one, but every gate still
//   rises, showing whose lug lifts it), reset, and pull the levers in gate order: every variant in 1 reset and 11 clicks,
//   far cheaper than trial, dearer than watching.
// - A wrong lever double-clicked back within 0.2 s never drops its trap (the lever takes about 0.8 s to travel, the trap
//   starts to go about 0.27 s after the click): the only sign is a latch or gate twitching under the glass. Agents
//   cannot click so fast.
// - Two right levers within 0.1 s of each other drop the ball; from 0.2 s apart it passes. A burst of all four with gaps
//   of 0.3 to 0.7 s drops it at the second trap. A gate clicked back within 0.6 to 0.8 s comes down before the ball,
//   which stays put. The lid stays shut however it is clicked.
// - Copying by place, straight across or mirrored, and every variant's answer played on the others drop the ball at the
//   first pull.
//
// Decisions:
// 1) A ball and traps, not a stop pin: a lever out of order drops the ball into a pit under the glass, which holds the
//    lock dead until the reset as a pin would. The ball's place is the lock's state in plain sight: how far the right
//    order has got.
// 2) Each knob has a colour of its own as well as its shape, the same on both rows: from the start the far knobs are 15
//    to 25 pixels across in an agent's frames, where a ring, a disc and a ball are hard to tell by shape alone. Matching
//    by colour is still matching by what was pulled, not where.
// 3) Each lever is let back before the next is pulled, so every frame shows one lever pulled: one left pulled while the
//    next went down would leave two in a frame.
// 4) The gallows: the weight hangs over the bench, high when wound, low when run down, rather than below it out of sight.
// 5) The levers are clicked levers that stay where clicked, as every clicked joint does.
// 6) Abilities: memory (the order, seen once, kept while the levers are pulled) and analogy (the figure's
//    actions mapped onto the player's own row by what they act on).
// 7) The holds are timed to the agent's frames (HOLDS, from src/play/agent.ts's CADENCE and the drum's speed): if that
//    cadence changes, move the holds with it, or a frame may fall between two pulls.

import { defineRoom, part, type Builder, type JointRef } from '../core/builder.ts';
import { add, cross, dot, eulerOf, length, normalize, quatAxisAngle, scale, sub, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef, SolutionStep } from '../core/types.ts';

// --- The knobs: six shapes, each in a colour of its own, the same six on both rows.
const KNOBS = ['ball', 'ring', 'cross', 'cone', 'disc', 'bar'] as const;
type Knob = (typeof KNOBS)[number];
const KNOB_COLORS: Record<Knob, string> = {
  ball: '#d6453b', ring: '#3e6ed6', cross: '#3a9c58', cone: '#e6bb2e', disc: '#9a5bd2', bar: '#e5832a',
};

/** The figure's row, left to right as the player sees it, the same in every variant. */
const FIGURE_ROW: readonly Knob[] = ['cone', 'ball', 'bar', 'ring', 'cross', 'disc'];

/** A variant: the player's row, left to right, and the four knobs the figure pulls, in its order. */
interface Setting { playerRow: readonly Knob[]; order: readonly Knob[] }
const VARIANTS: readonly Setting[] = [
  { playerRow: ['bar', 'disc', 'cross', 'cone', 'ring', 'ball'], order: ['cross', 'ring', 'bar', 'disc'] },
  { playerRow: ['bar', 'disc', 'cone', 'ball', 'ring', 'cross'], order: ['disc', 'bar', 'ring', 'ball'] },
  { playerRow: ['cross', 'bar', 'disc', 'ball', 'cone', 'ring'], order: ['ball', 'bar', 'ring', 'cone'] },
];

/**
 * The places that open the chest (the player's levers with the figure's knobs, in its order), and the two copies by
 * place that skip the idea: the levers straight across from those the figure pulled, and those mirrored (the
 * figure's left as the player's left). Throws unless both copies are wrong at every one of the four pulls.
 */
function answerOf({ setting }: { setting: Setting }): { places: number[]; figurePlaces: number[]; straight: number[]; mirrored: number[] } {
  const { playerRow, order } = setting;
  if (new Set(playerRow).size !== 6 || new Set(order).size !== 4) throw new Error('clockwork-figure: a row has each knob once, and the figure pulls four');
  const figurePlaces = order.map((knob) => FIGURE_ROW.indexOf(knob));
  const places = order.map((knob) => playerRow.indexOf(knob));
  const straight = figurePlaces;
  const mirrored = figurePlaces.map((place) => 5 - place);
  if (straight.some((place, step) => place === places[step]) || mirrored.some((place, step) => place === places[step])) {
    throw new Error(`clockwork-figure: copying by place opens a step of ${playerRow.join(' ')}`);
  }
  return { places, figurePlaces, straight, mirrored };
}
{
  const firsts = VARIANTS.map((setting) => answerOf({ setting }).places[0]);
  if (new Set(firsts).size !== VARIANTS.length) throw new Error('clockwork-figure: two variants start on the same lever');
}

// --- The room and the bench.
const SIZE: Vec3 = [6, 3, 6.4];
const TABLE_TOP = 0.76, TABLE_HALF_WIDTH = 1.0, TABLE_BACK = -0.92, TABLE_FRONT = 0.62, TABLE_THICK = 0.04;
const WOOD = '#b98a5e', WOOD_DARK = '#7d5a3c', CASE_WOOD = '#8a6447', BRASS = '#c9a24a', IRON = '#4a4d55';
const STEEL = '#8d929c', GLASS_TINT = '#d8e8f0';

const LEVER_SPACING = 0.2;
const leverX = ({ place }: { place: number }): number => (place - 2.5) * LEVER_SPACING;
/** How far a lever is pulled, toward whoever pulls it. */
const PULL = (25 * Math.PI) / 180;

// --- The figure's side: a case on the far side of the bench, open at the front, the drum in it; the figure sits on it
// behind its six levers. The drum turns forward (its top toward the player) as the weight falls.
const CASE = { left: -0.84, right: 0.88, back: -0.86, front: -0.3, top: 0.92, board: 0.016 };
const DRUM = { y: 0.84, z: -0.45, shaft: 0.012, rim: 0.045, ringWidth: 0.022, left: -0.985, right: 0.85 };
const BARREL = { x: -0.92, radius: 0.045, width: 0.04 };
/**
 * The gallows the weight hangs from, at the bench's left end: the cord leaves the back of the barrel, runs up over a
 * pulley and down in front to the weight, so the weight hangs in sight over the bench, high when wound.
 */
const GALLOWS = { postX: -0.975, top: 1.62, pulleyY: 1.56, pulley: 0.04, pulleyZ: DRUM.z - BARREL.radius + 0.04 };
const GREAT_WHEEL = { x: 0.82, radius: 0.05, width: 0.012, teeth: 14 };
const FIGURE_LEVER = { z: -0.36, pivotY: CASE.top + 0.015, knobReach: 0.3 };
/** The weight: its mass, and the drum's friction, set how fast the drum turns (the weight's pull against it). */
const WEIGHT = { mass: 3, radius: 0.034, height: 0.12, top: 1.3 };
const DRUM_FRICTION = 2;
const GRAVITY = 9.81;
/** The drum's speed while the weight runs it down, radians a second, and how long after the catch's click it starts. */
const DRUM_SPEED = (WEIGHT.mass * GRAVITY * BARREL.radius) / DRUM_FRICTION;
const RELEASE_LAG = 0.185;
/** One turn of the drum from wound to run down; the weight falls a turn of the barrel. */
const RUN = 2 * Math.PI;

// The catch, the crank and its pinion, at the case's right end.
const CATCH = { x: CASE.right + 0.012, y: 0.86, z: -0.62, travel: 0.6, length: 0.16 };
const CRANK = { y: DRUM.y, z: DRUM.z + GREAT_WHEEL.radius + 0.022, pinion: 0.02, slide: 0.026, arm: 0.08, out: CASE.right + 0.04 };
/** How far the catch's bar lifts the followers clear of the drum's rings while it is set. */
const LIFT = 0.004;

// --- The figure's arms, worked out in coordinates: each a shoulder that turns about the upright and lifts, and an
// elbow. Its right hand (at -x, the player's left, since it faces the player) pulls the three levers on its right.
type Side = 1 | -1;
const FIGURE_Z = -0.72, SHOULDER_HEIGHT = 1.45, SHOULDER_OUT = 0.17;
const UPPER_ARM = 0.27, FOREARM = 0.25;
/** Where the hand holds a knob: over its top, a little toward the figure. */
const GRIP_UP = 0.055, GRIP_BACK = 0.012;
interface ArmAngles { yaw: number; shoulder: number; elbow: number }
/** At rest: hanging at its sides, turned in a little. Every reach turns, lifts and bends it the one way from here. */
const restOf = ({ side }: { side: Side }): ArmAngles => ({ yaw: -side * 0.42, shoulder: -0.06, elbow: 0.3 });
const shoulderOf = ({ side }: { side: Side }): Vec3 => [side * SHOULDER_OUT, SHOULDER_HEIGHT, FIGURE_Z];
const sideOf = ({ figurePlace }: { figurePlace: number }): Side => (figurePlace < 3 ? -1 : 1);

/** The point a straight limb reaches from `from`, turned `yaw` about the upright and swung `swing` forward from hanging. */
const limbDirection = ({ yaw, swing }: { yaw: number; swing: number }): Vec3 =>
  [trig.sin(yaw) * trig.sin(swing), -trig.cos(swing), trig.cos(yaw) * trig.sin(swing)];

function armPoints({ side, angles }: { side: Side; angles: ArmAngles }): { shoulder: Vec3; elbow: Vec3; hand: Vec3 } {
  const shoulder = shoulderOf({ side });
  const elbow = add(shoulder, scale(limbDirection({ yaw: angles.yaw, swing: angles.shoulder }), UPPER_ARM));
  const hand = add(elbow, scale(limbDirection({ yaw: angles.yaw, swing: angles.shoulder + angles.elbow }), FOREARM));
  return { shoulder, elbow, hand };
}

/** The angles that put the hand at `hand`, the elbow bent down and back as a person reaching forward bends it. */
function armAngles({ side, hand }: { side: Side; hand: Vec3 }): ArmAngles {
  const offset = sub(hand, shoulderOf({ side }));
  const yaw = trig.atan2(offset[0], offset[2]);
  const forward = trig.hypot(offset[0], offset[2]);
  const reach = trig.hypot(forward, offset[1]);
  const cosine = (reach * reach - UPPER_ARM * UPPER_ARM - FOREARM * FOREARM) / (2 * UPPER_ARM * FOREARM);
  if (Math.abs(cosine) > 1) throw new Error(`clockwork-figure: the figure's arm cannot reach ${hand.map((v) => v.toFixed(3))}`);
  const elbow = trig.acos(cosine);
  const shoulder = trig.atan2(forward, -offset[1]) - trig.atan2(FOREARM * trig.sin(elbow), UPPER_ARM + FOREARM * trig.cos(elbow));
  const angles = { yaw, shoulder, elbow };
  if (length(sub(armPoints({ side, angles }).hand, hand)) > 1e-6) throw new Error('clockwork-figure: the arm does not reach where it was aimed');
  return angles;
}

/** A figure lever's knob, the lever pulled (toward the figure) or not. */
const figureKnob = ({ place, pulled }: { place: number; pulled: boolean }): Vec3 => {
  const angle = pulled ? PULL : 0;
  return [leverX({ place }), FIGURE_LEVER.pivotY + FIGURE_LEVER.knobReach * trig.cos(angle), FIGURE_LEVER.z - FIGURE_LEVER.knobReach * trig.sin(angle)];
};
const gripOf = ({ place, pulled }: { place: number; pulled: boolean }): Vec3 =>
  add(figureKnob({ place, pulled }), [0, GRIP_UP, -GRIP_BACK]);

// --- The show, in seconds after the catch's click: each pull is a reach to the knob, the pull, a hold, and a let-go
// back to rest, the hold at a moment an agent's frames are taken (agent.ts: 0.3, 0.8, 1.5, 2.5, 3.9, 5.8, 8.3 and
// 11.8 s after an action, while anything moves), so that every frame but the first two and the 2.5 s one, which falls
// between two pulls with the figure at rest, shows a hand on a lever pulled.
const HOLDS = [1.5, 3.9, 5.8, 8.3];
const REACH_TIME = 0.55, PULL_TIME = 0.3, HOLD_HALF = 0.35, RELEASE_TIME = 0.45;
const angleAt = ({ seconds }: { seconds: number }): number => DRUM_SPEED * (seconds - RELEASE_LAG);
/** A stretch of the drum's turn over which some of the figure's joints move from one pose to the next. */
interface Window { from: number; to: number }
const windowOf = ({ start, end }: { start: number; end: number }): Window => ({ from: angleAt({ seconds: start }), to: angleAt({ seconds: end }) });
interface PullWindows { reach: Window; pull: Window; release: Window }
const PULL_WINDOWS: readonly PullWindows[] = HOLDS.map((hold) => ({
  reach: windowOf({ start: hold - HOLD_HALF - PULL_TIME - REACH_TIME, end: hold - HOLD_HALF - PULL_TIME }),
  pull: windowOf({ start: hold - HOLD_HALF - PULL_TIME, end: hold - HOLD_HALF }),
  release: windowOf({ start: hold + HOLD_HALF, end: hold + HOLD_HALF + RELEASE_TIME }),
}));
if (PULL_WINDOWS[0].reach.from <= 0 || PULL_WINDOWS[3].release.to >= RUN - 0.05) throw new Error('clockwork-figure: the show does not fit in a turn of the drum');

/** One stretch of a joint's motion: over the window it turns by `change` (radians), evenly with the drum. */
interface Motion { window: Window; change: number }

/** How each of the figure's joints moves through the show: the six levers, and each arm's yaw, shoulder and elbow. */
function showOf({ setting }: { setting: Setting }): { levers: Motion[][]; arms: Record<Side, Record<keyof ArmAngles, Motion[]>> } {
  const { figurePlaces } = answerOf({ setting });
  const levers: Motion[][] = FIGURE_ROW.map(() => []);
  const arms: Record<Side, Record<keyof ArmAngles, Motion[]>> = {
    [-1]: { yaw: [], shoulder: [], elbow: [] }, [1]: { yaw: [], shoulder: [], elbow: [] },
  } as Record<Side, Record<keyof ArmAngles, Motion[]>>;
  figurePlaces.forEach((place, step) => {
    const windows = PULL_WINDOWS[step];
    const side = sideOf({ figurePlace: place });
    const rest = restOf({ side });
    const reached = armAngles({ side, hand: gripOf({ place, pulled: false }) });
    const pulled = armAngles({ side, hand: gripOf({ place, pulled: true }) });
    for (const joint of ['yaw', 'shoulder', 'elbow'] as const) {
      arms[side][joint].push(
        { window: windows.reach, change: reached[joint] - rest[joint] },
        { window: windows.pull, change: pulled[joint] - reached[joint] },
        { window: windows.release, change: rest[joint] - pulled[joint] },
      );
    }
    levers[place].push({ window: windows.pull, change: PULL }, { window: windows.release, change: -PULL });
  });
  return { levers, arms };
}

/** A joint's offset from rest at drum angle `angle`, from its motions. */
const offsetAt = ({ motions, angle }: { motions: Motion[]; angle: number }): number =>
  motions.reduce((sum, { window, change }) => sum + change * Math.max(0, Math.min(1, (angle - window.from) / (window.to - window.from))), 0);

/** Which way a joint moves from rest (+1 or -1), checked to be one way only, so its ring is notched and never raised. */
function wayOf({ motions }: { motions: Motion[] }): 1 | -1 {
  const angles = motions.flatMap(({ window }) => [window.from, window.to, (window.from + window.to) / 2]);
  const offsets = angles.map((angle) => offsetAt({ motions, angle }));
  const way = offsets.some((offset) => offset > 1e-6) ? 1 : -1;
  if (offsets.some((offset) => offset * way < -1e-6)) throw new Error('clockwork-figure: a joint of the figure moves both ways from rest');
  return way;
}

// --- The drum's rings: one under each of the figure's joints, notched where its follower drops and the joint moves. The
// levers' rings stand under the levers; each arm's three stand at that end of the drum.
const NOTCH_DEPTH = 0.013;
const armRingX = ({ side, joint }: { side: Side; joint: keyof ArmAngles }): number =>
  side * (0.62 + 0.06 * ['elbow', 'shoulder', 'yaw'].indexOf(joint));
/** The most a joint moves from rest anywhere in the show (for scaling its notch). */
const mostOf = ({ motions }: { motions: Motion[] }): number => {
  const angles = motions.flatMap(({ window }) => [window.from, window.to]);
  return Math.max(1e-9, ...angles.map((angle) => Math.abs(offsetAt({ motions, angle }))));
};

/**
 * A ring of the drum, in the drum's frame: its rim where the follower rides, cut down by `depth` where it drops. The
 * part under the follower (on top) at drum angle a was built at angle -a about the axis, counted from up toward the
 * player, so a profile point at angle a stands at (cos a, -sin a) in (y, z).
 */
function ringParts({ x, depthAt, breaks, color }: { x: number; depthAt: (angle: number) => number; breaks: number[]; color: string }): PartDef[] {
  const half = DRUM.ringWidth / 2;
  const pointAt = ({ angle, radius, face }: { angle: number; radius: number; face: number }): Vec3 =>
    [x + face * half, radius * trig.cos(angle), -radius * trig.sin(angle)];
  const cuts = [...new Set([0, RUN, ...breaks.filter((b) => b > 0 && b < RUN)])].sort((a, b) => a - b);
  // Split long stretches so every piece spans less than a sixth of a turn and stays convex and round.
  const pieces: [number, number][] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const count = Math.max(1, Math.ceil((cuts[i + 1] - cuts[i]) / (Math.PI / 3)));
    for (let k = 0; k < count; k++) pieces.push([cuts[i] + ((cuts[i + 1] - cuts[i]) * k) / count, cuts[i] + ((cuts[i + 1] - cuts[i]) * (k + 1)) / count]);
  }
  // Join neighbouring pieces that are both rim, to keep the parts few.
  const merged: [number, number][] = [];
  for (const [from, to] of pieces) {
    const flat = depthAt((from + to) / 2) < 1e-6 && depthAt(from + 1e-6) < 1e-6 && depthAt(to - 1e-6) < 1e-6;
    const last = merged[merged.length - 1];
    if (last && flat && depthAt((last[0] + last[1]) / 2) < 1e-6 && to - last[0] <= Math.PI / 1.5) last[1] = to;
    else merged.push([from, to]);
  }
  return merged.map(([from, to]) => {
    const count = Math.max(1, Math.ceil((to - from) / (Math.PI / 12)));
    const outline: Vec3[] = [];
    for (const face of [-1, 1]) {
      outline.push([x + face * half, 0, 0]);
      for (let k = 0; k <= count; k++) {
        const angle = from + ((to - from) * k) / count;
        outline.push(pointAt({ angle, radius: DRUM.rim - depthAt(angle), face }));
      }
    }
    return part.hull(outline, { color, visualOnly: true });
  });
}

// --- The player's side: a lock case under glass on the near side of the bench, the six levers along its front, and
// the chest at its right end.
const LOCK = { left: -0.62, right: 0.56, back: 0.12, front: 0.42, top: 0.92, wall: 0.015 };
const PLAYER_LEVER = { z: LOCK.front + 0.022, pivotY: 0.86, knobReach: 0.3 };
/** The ball's channel along the back of the lock, falling gently to the right, into the chest. */
const SLOPE = (2 * Math.PI) / 180;
const CHANNEL = { start: -0.6, startY: 0.85, back: LOCK.back + LOCK.wall, front: LOCK.back + LOCK.wall + 0.043, wall: 0.006, sides: 0.03, floor: 0.006 };
const BALL = { radius: 0.015, mass: 0.12 };
/** The four gates, each with the trap the ball waits on just above it. */
const GATES = [-0.42, -0.2, 0.02, 0.24];
const GATE = { thick: 0.006, height: 0.034, lift: 0.035 };
/**
 * A trap: a flap in the channel's floor hinged at its upper end, its lower end resting on a latch's tongue; the latch
 * turns about the upright to swing the tongue out from under it, and the flap drops into the pit and stays down.
 */
const TRAP = { length: 0.056, gap: 0.006, open: 1.0, latch: Math.PI / 2, tongue: 0.035 };
const trapHinge = ({ gate }: { gate: number }): number => GATES[gate] - TRAP.gap - TRAP.length;
const trapEnd = ({ gate }: { gate: number }): number => GATES[gate] - TRAP.gap;
/**
 * Where the latches stand: just in front of the channel's front wall, far enough out that a tongue swung round lies
 * clear of the flap's front edge (in the wall, a tongue swung round would still hold the flap's edge up).
 */
const LATCH_Z = CHANNEL.front + 0.01;
/** The floor steps down 2 mm past each trap, so a ball never has to climb onto the floor beyond a flap. */
const STEP = 0.002;
const floorY = ({ x }: { x: number }): number =>
  CHANNEL.startY - (x - CHANNEL.start) * trig.tan(SLOPE) - STEP * GATES.filter((_, gate) => x >= trapEnd({ gate }) - 1e-9).length;
/** The six lifting bars, one for each lever, along the lock in front of the channel. */
const BAR = { top: 0.8, height: 0.01, depth: 0.01, lift: GATE.lift, z: (place: number) => 0.21 + 0.034 * place, foot: 0.37 };
const CHEST = { left: 0.62, right: 0.96, back: 0.12, front: 0.42, top: 0.98, wall: 0.015, lid: 0.025 };
const LID_OPEN = (100 * Math.PI) / 180;
const BOLT = { y: 0.957, z: CHEST.front - CHEST.wall - 0.012, from: 0.72, to: 0.84, draw: 0.08, staple: 0.78 };
const CRADLE = { x: 0.685, y: 0.779, z: CHANNEL.back + 0.0215, tip: 0.22, hold: 0.015 };

// --- Parts.

/** A knob centred at `at`, in a lever's frame (the lever standing up its y), facing the way the lever faces (z). */
function knobParts({ knob, at, visualOnly }: { knob: Knob; at: Vec3; visualOnly: boolean }): PartDef[] {
  const color = KNOB_COLORS[knob];
  const o = { color, visualOnly };
  const [x, y, z] = at;
  switch (knob) {
    case 'ball': return [part.ball(0.038, { ...o, at })];
    case 'ring': {
      const segments = 14, radius = 0.036, thick = 0.01;
      const chord = 2 * radius * trig.sin(Math.PI / segments) + 0.002;
      return Array.from({ length: segments }, (_, k) => {
        const angle = ((k + 0.5) * 2 * Math.PI) / segments;
        const tangent: [number, number] = [trig.cos(angle), -trig.sin(angle)];
        const turn = (trig.atan2(-tangent[0], tangent[1]) * 180) / Math.PI;
        return part.cylinder(thick, chord, { ...o, at: [x + radius * trig.sin(angle), y + radius * trig.cos(angle), z], rot: [0, 0, turn] });
      });
    }
    case 'cross': return [part.box([0.086, 0.024, 0.024], { ...o, at }), part.box([0.024, 0.086, 0.024], { ...o, at })];
    case 'cone': {
      const rim: Vec3[] = Array.from({ length: 16 }, (_, k) => {
        const angle = (k * 2 * Math.PI) / 16;
        return [x + 0.04 * trig.cos(angle), y - 0.03, z + 0.04 * trig.sin(angle)];
      });
      return [part.hull([...rim, [x, y + 0.05, z]], o)];
    }
    case 'disc': return [part.cylinder(0.05, 0.016, { ...o, at })];
    case 'bar': return [part.box([0.124, 0.027, 0.027], { ...o, at })];
  }
}

/** A lever's stem and hub in its own frame, the pivot at its origin, standing up `reach` to its knob. */
const leverStem = ({ reach, visualOnly }: { reach: number; visualOnly: boolean }): PartDef[] => [
  part.cylinder(0.016, 0.04, { at: [0, 0, 0], rot: [0, 0, 90], color: IRON, visualOnly }),
  part.box([0.016, reach - 0.035, 0.016], { at: [0, (reach - 0.035) / 2, 0], color: IRON, visualOnly }),
];

/** A level box between two x positions on the channel's slope, its top `top` above the floor line there. */
function slopedBox({ from, to, top, height, zFrom, zTo, color, clear }: {
  from: number; to: number; top: number; height: number; zFrom: number; zTo: number; color?: string; clear?: boolean;
}): PartDef {
  const middle = (from + to) / 2, run = (to - from) / trig.cos(SLOPE);
  const normal: Vec3 = [trig.sin(SLOPE), trig.cos(SLOPE), 0];
  const topPoint: Vec3 = [middle, floorY({ x: middle }) + top, (zFrom + zTo) / 2];
  return part.box([run, height, zTo - zFrom], {
    at: sub(topPoint, scale(normal, height / 2)), rot: [0, 0, (-SLOPE * 180) / Math.PI], color, clear,
  });
}

function benchParts(): PartDef[] {
  const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.06, TABLE_TOP - TABLE_THICK, 0.06], {
    at: [sx * (TABLE_HALF_WIDTH - 0.06), (TABLE_TOP - TABLE_THICK) / 2, (sz < 0 ? TABLE_BACK + 0.06 : TABLE_FRONT - 0.06)], color: WOOD_DARK,
  })));
  return [
    part.box([2 * TABLE_HALF_WIDTH, TABLE_THICK, TABLE_FRONT - TABLE_BACK], { at: [0, TABLE_TOP - TABLE_THICK / 2, (TABLE_FRONT + TABLE_BACK) / 2], color: WOOD }),
    ...legs,
  ];
}

/** The figure's case: a top board, a back, two ends, open in front, and the bracket and guide of the weight. */
function clockworkCaseParts(): PartDef[] {
  const height = CASE.top - TABLE_TOP;
  const width = CASE.right - CASE.left, depth = CASE.front - CASE.back, middleX = (CASE.left + CASE.right) / 2;
  const middleZ = (CASE.front + CASE.back) / 2;
  return [
    part.box([width, CASE.board, depth], { at: [middleX, CASE.top - CASE.board / 2, middleZ], color: CASE_WOOD }),
    part.box([width, height - CASE.board, 0.02], { at: [middleX, TABLE_TOP + (height - CASE.board) / 2, CASE.back + 0.01], color: CASE_WOOD }),
    ...[CASE.left, CASE.right].map((x, end) => part.box([0.015, height - CASE.board, depth], {
      at: [x + (end ? -0.0075 : 0.0075), TABLE_TOP + (height - CASE.board) / 2, middleZ], color: CASE_WOOD,
    })),
    // The drum's end bearing on the bench, and the gallows the weight hangs from: a post, an arm and a pulley.
    part.box([0.03, DRUM.y - TABLE_TOP + 0.02, 0.05], { at: [DRUM.left + 0.015, TABLE_TOP + (DRUM.y - TABLE_TOP + 0.02) / 2, DRUM.z], color: CASE_WOOD }),
    part.box([0.03, GALLOWS.top - TABLE_TOP, 0.03], { at: [GALLOWS.postX, (GALLOWS.top + TABLE_TOP) / 2, GALLOWS.pulleyZ], color: CASE_WOOD }),
    part.box([BARREL.x - GALLOWS.postX + 0.02, 0.02, 0.02], { at: [(BARREL.x + GALLOWS.postX) / 2 + 0.01, GALLOWS.top - 0.01, GALLOWS.pulleyZ], color: CASE_WOOD }),
    part.cylinder(GALLOWS.pulley, 0.012, { at: [BARREL.x, GALLOWS.pulleyY, GALLOWS.pulleyZ], rot: [0, 0, 90], color: BRASS, visualOnly: true }),
    part.box([0.016, GALLOWS.top - GALLOWS.pulleyY, 0.006], { at: [BARREL.x + 0.012, (GALLOWS.top + GALLOWS.pulleyY) / 2, GALLOWS.pulleyZ], color: IRON, visualOnly: true }),
    // The weight's guide: an iron rod from the bench up beside it.
    part.cylinder(0.006, GALLOWS.pulleyY - 0.06 - TABLE_TOP, { at: [BARREL.x - WEIGHT.radius - 0.008, (GALLOWS.pulleyY - 0.06 + TABLE_TOP) / 2, GALLOWS.pulleyZ + GALLOWS.pulley], color: IRON }),
  ];
}

/** The lock case: back, ends and front, a pane over it, the channel, its floor between the traps, and the pits. */
function lockCaseParts(): PartDef[] {
  const height = LOCK.top - TABLE_TOP;
  const middleX = (LOCK.left + LOCK.right) / 2, middleZ = (LOCK.front + LOCK.back) / 2;
  const width = LOCK.right - LOCK.left, depth = LOCK.front - LOCK.back;
  const parts: PartDef[] = [
    part.box([width, 0.01, depth], { at: [middleX, TABLE_TOP + 0.005, middleZ], color: CASE_WOOD }),
    part.box([width, height, LOCK.wall], { at: [middleX, TABLE_TOP + height / 2, LOCK.back + LOCK.wall / 2], color: CASE_WOOD }),
    part.box([width, height, LOCK.wall], { at: [middleX, TABLE_TOP + height / 2, LOCK.front - LOCK.wall / 2], color: CASE_WOOD }),
    part.box([LOCK.wall, height, depth], { at: [LOCK.left + LOCK.wall / 2, TABLE_TOP + height / 2, middleZ], color: CASE_WOOD }),
    // The right end, with an opening where the channel runs out to the chest.
    ...rightEndParts({ x: LOCK.right - LOCK.wall / 2 }),
    part.box([width, 0.005, depth], { at: [middleX, LOCK.top - 0.0025, middleZ], color: GLASS_TINT, clear: true }),
  ];
  // The channel's floor, between the traps, and its front wall; the back wall is the case's.
  const floorStretches: [number, number][] = [];
  let from = CHANNEL.start;
  GATES.forEach((_, gate) => { floorStretches.push([from, trapHinge({ gate })]); from = GATES[gate] - TRAP.gap; });
  floorStretches.push([from, LOCK.right]);
  for (const [a, b] of floorStretches) {
    parts.push(slopedBox({ from: a, to: b, top: 0, height: CHANNEL.floor, zFrom: CHANNEL.back, zTo: CHANNEL.front, color: STEEL }));
  }
  parts.push(slopedBox({ from: CHANNEL.start, to: LOCK.right, top: CHANNEL.sides, height: CHANNEL.sides + 0.04, zFrom: CHANNEL.front, zTo: CHANNEL.front + CHANNEL.wall, color: STEEL }));
  parts.push(slopedBox({ from: CHANNEL.start - 0.01, to: CHANNEL.start, top: CHANNEL.sides, height: CHANNEL.sides + 0.04, zFrom: CHANNEL.back, zTo: CHANNEL.front, color: STEEL }));
  // A pit under each trap, walled at either end; the flap drops into it and the ball after it.
  GATES.forEach((_, gate) => {
    const left = trapHinge({ gate }) - 0.004, right = GATES[gate] - 0.002;
    const top = floorY({ x: left }) - CHANNEL.floor;
    const pitHeight = top - (TABLE_TOP + 0.01);
    parts.push(
      part.box([0.004, pitHeight, CHANNEL.front - CHANNEL.back], { at: [left - 0.002, TABLE_TOP + 0.01 + pitHeight / 2, (CHANNEL.back + CHANNEL.front) / 2], color: STEEL }),
      part.box([0.004, pitHeight, CHANNEL.front - CHANNEL.back], { at: [right + 0.002, TABLE_TOP + 0.01 + pitHeight / 2, (CHANNEL.back + CHANNEL.front) / 2], color: STEEL }),
    );
  });
  return parts;
}

/** The lock case's right end wall, with an opening for the channel. */
function rightEndParts({ x }: { x: number }): PartDef[] {
  const middleZ = (LOCK.front + LOCK.back) / 2, depth = LOCK.front - LOCK.back;
  const hole = { bottom: floorY({ x }) - CHANNEL.floor, top: floorY({ x }) + 0.04, front: CHANNEL.front };
  return [
    part.box([LOCK.wall, hole.bottom - TABLE_TOP, depth], { at: [x, (TABLE_TOP + hole.bottom) / 2, middleZ], color: CASE_WOOD }),
    part.box([LOCK.wall, LOCK.top - hole.top, depth], { at: [x, (hole.top + LOCK.top) / 2, middleZ], color: CASE_WOOD }),
    part.box([LOCK.wall, hole.top - hole.bottom, LOCK.front - hole.front], { at: [x, (hole.top + hole.bottom) / 2, (LOCK.front + hole.front) / 2], color: CASE_WOOD }),
  ];
}

/** The chest's walls and floor, with a hole in its left wall for the ball, and inside a chute down to the cradle. */
function chestParts(): PartDef[] {
  const height = CHEST.top - TABLE_TOP;
  const middleX = (CHEST.left + CHEST.right) / 2, middleZ = (CHEST.front + CHEST.back) / 2;
  const width = CHEST.right - CHEST.left, depth = CHEST.front - CHEST.back;
  const color = '#5d6f9a';
  const inletY = floorY({ x: CHEST.left });
  const hole = { bottom: inletY - CHANNEL.floor, top: inletY + 0.04 };
  const leftX = CHEST.left + CHEST.wall / 2;
  return [
    part.box([width, 0.006, depth], { at: [middleX, TABLE_TOP + 0.003, middleZ], color }),
    part.box([width, height, CHEST.wall], { at: [middleX, TABLE_TOP + height / 2, CHEST.back + CHEST.wall / 2], color }),
    part.box([width, height, CHEST.wall], { at: [middleX, TABLE_TOP + height / 2, CHEST.front - CHEST.wall / 2], color }),
    part.box([CHEST.wall, height, depth], { at: [CHEST.right - CHEST.wall / 2, TABLE_TOP + height / 2, middleZ], color }),
    part.box([CHEST.wall, hole.bottom - TABLE_TOP, depth], { at: [leftX, (TABLE_TOP + hole.bottom) / 2, middleZ], color }),
    part.box([CHEST.wall, CHEST.top - hole.top, depth], { at: [leftX, (hole.top + CHEST.top) / 2, middleZ], color }),
    part.box([CHEST.wall, hole.top - hole.bottom, CHEST.front - CHANNEL.front], { at: [leftX, (hole.top + hole.bottom) / 2, (CHEST.front + CHANNEL.front) / 2], color }),
    // Iron bands round the chest.
    ...[0.2, 0.75].map((share) => part.box([0.012, height + 0.004, depth + 0.004], { at: [CHEST.left + share * width, TABLE_TOP + height / 2, middleZ], color: IRON, visualOnly: true })),
    // The trough across from the lock to the chest, and the bolt's guides inside the front.
    slopedBox({ from: LOCK.right, to: CHEST.left + CHEST.wall, top: 0, height: CHANNEL.floor, zFrom: CHANNEL.back, zTo: CHANNEL.front, color: STEEL }),
    slopedBox({ from: LOCK.right, to: CHEST.left, top: CHANNEL.sides, height: CHANNEL.sides + CHANNEL.floor, zFrom: CHANNEL.front, zTo: CHANNEL.front + CHANNEL.wall, color: STEEL }),
    slopedBox({ from: LOCK.right, to: CHEST.left, top: CHANNEL.sides, height: CHANNEL.sides + CHANNEL.floor, zFrom: CHANNEL.back - CHANNEL.wall, zTo: CHANNEL.back, color: STEEL }),
    ...[BOLT.from + 0.01, BOLT.to - 0.01].map((x) => part.box([0.012, 0.02, 0.02], { at: [x, BOLT.y, BOLT.z], color: IRON, visualOnly: true })),
  ];
}

/** The figure, in its own frame: on a stool on the case top, its coat, head, cap and face toward the player (+z). */
function figureParts(): PartDef[] {
  const shoulderY = SHOULDER_HEIGHT - CASE.top;
  const coat = '#3f5fa8', face = '#f2d2b8', cap = '#c8443c', dark = '#2a2228';
  const v = { visualOnly: true };
  const coatPoints: Vec3[] = [];
  for (const [halfWidth, halfDepth, y] of [[0.15, 0.12, 0.06], [0.13, 0.09, shoulderY - 0.01]] as const) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) coatPoints.push([sx * halfWidth, y, sz * halfDepth]);
  }
  const headY = shoulderY + 0.16;
  return [
    part.box([0.24, 0.06, 0.24], { at: [0, 0.03, 0], color: WOOD_DARK }),
    part.hull(coatPoints, { ...v, color: coat }),
    part.ball(0.016, { ...v, at: [0, shoulderY - 0.1, 0.095], color: BRASS }),
    part.ball(0.016, { ...v, at: [0, shoulderY - 0.2, 0.1], color: BRASS }),
    part.ball(0.016, { ...v, at: [0, shoulderY - 0.3, 0.105], color: BRASS }),
    part.cylinder(0.034, 0.07, { ...v, at: [0, shoulderY + 0.035, 0], color: face }),
    part.ball(0.095, { ...v, at: [0, headY, 0], color: face }),
    part.ball(0.016, { ...v, at: [-0.036, headY + 0.018, 0.084], color: dark, unlined: true }),
    part.ball(0.016, { ...v, at: [0.036, headY + 0.018, 0.084], color: dark, unlined: true }),
    part.ball(0.018, { ...v, at: [0, headY - 0.01, 0.097], color: '#e2a088' }),
    part.box([0.044, 0.009, 0.01], { ...v, at: [0, headY - 0.048, 0.085], color: '#a83a44', unlined: true }),
    part.ball(0.02, { ...v, at: [-0.06, headY - 0.025, 0.072], color: '#eea0a0', unlined: true }),
    part.ball(0.02, { ...v, at: [0.06, headY - 0.025, 0.072], color: '#eea0a0', unlined: true }),
    part.cylinder(0.104, 0.014, { ...v, at: [0, headY + 0.072, 0], color: cap }),
    part.cylinder(0.074, 0.09, { ...v, at: [0, headY + 0.118, 0], color: cap }),
    part.ball(0.022, { ...v, at: [0, headY + 0.172, 0], color: BRASS }),
  ];
}


/** A cylinder part from `from` to `to`, drawn only unless `solid`. */
function rod({ from, to, radius, color, solid = false }: { from: Vec3; to: Vec3; radius: number; color: string; solid?: boolean }): PartDef {
  const along = sub(to, from), size = length(along), direction = normalize(along);
  // The turn that takes the cylinder's own axis (y) onto the direction: about up crossed with the direction.
  const axis = cross([0, 1, 0], direction);
  const sine = length(axis), cosine = dot([0, 1, 0], direction);
  const rot: Vec3 = sine < 1e-9 ? [cosine > 0 ? 0 : 180, 0, 0] : eulerOf({ turn: quatAxisAngle(axis, trig.atan2(sine, cosine)) });
  return part.cylinder(radius, size, { at: scale(add(from, to), 0.5), rot, color, visualOnly: !solid });
}

/** A small solid ball that gives a body its mass where it touches nothing: every other part of it is drawn only. */
const core = ({ at = [0, 0, 0] }: { at?: Vec3 } = {}): PartDef => part.ball(0.004, { at, color: IRON });

/** A joint of the figure: its name, where its ring and follower are on the drum, the ring's colour, and its motions. */
interface FigureJointSpec { name: string; ringX: number; color: string; motions: Motion[] }

/**
 * The motor every follower of the drum is driven by: stiff and lightly damped, since in this engine a follower's motor
 * holds the more weakly the more it is damped (see the header's engine notes).
 */
const FOLLOW = { stiffness: 3000, damping: 10, maxForce: 30 };
/** Each window's wheel turns its whole span over the window, and is held at nought while the catch is set. */
const RAMP_SPAN = 6.3, RAMP_HELD = 400;

export default defineRoom<Setting>({
  id: 'clockwork-figure',
  number: 295,
  title: 'Clockwork figure',
  group: 'Cams and linkages',
  abilities: ['memory', 'analogy'],
  goal: 'Open the chest.',
  notes: 'Let go by its catch, the figure runs through its drum once; set the catch and turn the crank once to wind it again. Each of your levers lifts a bar in the lock, and the lugs on the bar lift a gate or open a trap under the ball.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.05, 2.05], look: [0.02, 0.95, -0.2] },
  variants: VARIANTS,
  solution: (setting): SolutionStep[] => [
    { click: 'catch', times: 1 },
    ...answerOf({ setting }).places.map((place): SolutionStep => ({ click: `lever ${place + 1}`, times: 1 })),
    { click: 'lid', times: 1 },
  ],
  build(r, setting) {
    buildRoom({ r, setting });
  },
});

function buildRoom({ r, setting }: { r: Builder; setting: Setting }): void {
  const answer = answerOf({ setting });
  const show = showOf({ setting });

  const works = r.body({
    name: 'works', at: [0, 0, 0], fixed: true, color: WOOD,
    parts: [...benchParts(), ...clockworkCaseParts(), ...lockCaseParts(), ...chestParts()],
  });
  const figure = r.body({ name: 'figure', at: [0, CASE.top, FIGURE_Z], fixed: true, parts: figureParts() });

  // --- The catch, the crank and the drum.
  const catchBody = r.body({
    name: 'catch', at: [CATCH.x, CATCH.y, CATCH.z], mass: 0.2, color: IRON,
    parts: [
      part.box([0.012, CATCH.length, 0.016], { at: [0.006, CATCH.length / 2, 0] }),
      part.cylinder(0.012, 0.03, { at: [0.012, CATCH.length, 0], rot: [0, 0, 90], color: BRASS }),
    ],
  });
  const catchHinge = r.hinge(works, catchBody, {
    name: 'catch pivot', at: [CATCH.x, CATCH.y, CATCH.z], axis: [1, 0, 0], stops: [0, CATCH.travel],
    handle: { name: 'catch', at: [0.03, CATCH.length - 0.025, 0], normal: [1, 0, 0], along: [0, 1, 0], look: 'grip' },
  });

  // Every joint of the figure, by what moves it in the show: its six levers, then each arm's turn, lift and elbow.
  const specs: FigureJointSpec[] = [
    ...FIGURE_ROW.map((knob, place): FigureJointSpec => ({ name: `figure lever ${place + 1}`, ringX: leverX({ place }), color: KNOB_COLORS[knob], motions: show.levers[place] })),
    ...([-1, 1] as const).flatMap((side) => (['yaw', 'shoulder', 'elbow'] as const).map((joint): FigureJointSpec => ({
      name: `${side < 0 ? 'right' : 'left'} ${joint}`, ringX: armRingX({ side, joint }), color: BRASS, motions: show.arms[side][joint],
    }))),
  ];
  const shapeOf = (spec: FigureJointSpec) => {
    const way = spec.motions.length ? wayOf({ motions: spec.motions }) : 1;
    const depthScale = spec.motions.length ? NOTCH_DEPTH / mostOf({ motions: spec.motions }) : 0;
    return { way, depthScale };
  };
  const rings = specs.flatMap((spec) => {
    const { way, depthScale } = shapeOf(spec);
    return ringParts({
      x: spec.ringX, color: spec.color, breaks: spec.motions.flatMap(({ window }) => [window.from, window.to]),
      depthAt: (angle) => depthScale * way * offsetAt({ motions: spec.motions, angle }),
    });
  });
  const drum = r.body({ name: 'drum', at: [0, DRUM.y, DRUM.z], mass: 2, color: BRASS, parts: drumParts({ rings }) });
  const drumHinge = r.hinge(works, drum, {
    name: 'drum arbor', at: [0, DRUM.y, DRUM.z], axis: [1, 0, 0], limits: [0, RUN], friction: DRUM_FRICTION,
    stiffness: 3000, damping: 200,
  });

  // The cord leaves the back of the barrel (which rises as the drum turns forward, paying it out), runs up over the
  // gallows' pulley and down in front to the weight.
  const upZ = DRUM.z - BARREL.radius, downZ = GALLOWS.pulleyZ + GALLOWS.pulley;
  const weightAt: Vec3 = [BARREL.x, WEIGHT.top - WEIGHT.height / 2, downZ];
  const weight = r.body({
    name: 'weight', at: weightAt, mass: WEIGHT.mass, color: IRON,
    parts: [
      part.cylinder(WEIGHT.radius, WEIGHT.height),
      part.ball(0.008, { at: [0, WEIGHT.height / 2 + 0.004, 0], visualOnly: true }),
      part.box([WEIGHT.radius - 0.002, 0.03, 0.012], { at: [-WEIGHT.radius / 2 - 0.004, 0, 0], visualOnly: true }),
    ],
  });
  r.slide(works, weight, {
    name: 'weight guide', at: weightAt, axis: [0, 1, 0], limits: [-(RUN * BARREL.radius + 0.03), 0.003], friction: 0.5,
  });
  r.cable({
    name: 'cord',
    points: [
      [works, [BARREL.x, DRUM.y, upZ]], [works, [BARREL.x, GALLOWS.pulleyY, upZ]], [works, [BARREL.x, GALLOWS.pulleyY, downZ]],
      [weight, [BARREL.x, WEIGHT.top, downZ]],
    ],
    drum: { joint: drumHinge, radius: -BARREL.radius },
  });

  // The winding arbor slides on a carriage the catch moves: set, its pinion meshes the drum's great wheel and the crank
  // holds the drum (a coupling while the catch stands set); let go, the pinion slides out and the drum runs. The
  // carriage is made heavy and the crank's weight put on its axis: a light carriage between the case and a crank whose
  // handle stood over its axis let the crank fall over, and it turned the drum with it.
  const carriageAt: Vec3 = [GREAT_WHEEL.x, CRANK.y, CRANK.z];
  const carriage = r.body({
    name: 'winding carriage', at: carriageAt, mass: 0.6, color: IRON,
    parts: [part.box([0.01, 0.03, 0.03], { at: [CASE.right - 0.0075 - GREAT_WHEEL.x, 0, 0] }), part.box([0.008, 0.03, 0.03], { at: [-0.012, 0, 0], visualOnly: true })],
  });
  const carriageSlide = r.slide(works, carriage, {
    name: 'winding carriage slide', at: carriageAt, axis: [1, 0, 0], stiffness: 3000, damping: 20, maxForce: 60,
  });
  r.couple(catchHinge, carriageSlide, CRANK.slide / CATCH.travel);
  const crankAt: Vec3 = [CASE.right, CRANK.y, CRANK.z];
  const pinionX = GREAT_WHEEL.x - CASE.right;
  const crankBody = r.body({
    name: 'crank', at: crankAt, mass: 0.3, color: IRON,
    parts: [
      part.cylinder(0.006, CRANK.out - GREAT_WHEEL.x + 0.01, { at: [(pinionX + CRANK.out - CASE.right) / 2, 0, 0], rot: [0, 0, 90], color: STEEL, visualOnly: true }),
      part.cylinder(CRANK.pinion - 0.004, 0.012, { at: [pinionX, 0, 0], rot: [0, 0, 90], color: BRASS, visualOnly: true }),
      ...Array.from({ length: 8 }, (_, tooth) => {
        const angle = (tooth * 2 * Math.PI) / 8;
        return part.box([0.012, 0.006, 0.006], {
          at: [pinionX, (CRANK.pinion - 0.002) * trig.cos(angle), (CRANK.pinion - 0.002) * trig.sin(angle)], rot: [(-angle * 180) / Math.PI, 0, 0],
          color: BRASS, visualOnly: true,
        });
      }),
      part.box([0.01, CRANK.arm, 0.014], { at: [CRANK.out - CASE.right, CRANK.arm / 2, 0], visualOnly: true }),
      part.cylinder(0.009, 0.04, { at: [CRANK.out - CASE.right + 0.02, CRANK.arm, 0], rot: [0, 0, 90], color: WOOD_DARK, visualOnly: true }),
      part.cylinder(0.012, 0.02, { at: [CRANK.out - CASE.right + 0.01, 0, 0], rot: [0, 0, 90], color: STEEL }),
    ],
  });
  const crankHinge = r.hinge(carriage, crankBody, {
    name: 'crank arbor', at: crankAt, axis: [1, 0, 0], stops: [0], wrap: true, maxForce: 40,
    handle: { name: 'crank', at: [CRANK.out - CASE.right + 0.04, CRANK.arm, 0], normal: [1, 0, 0], look: 'crank' },
  });
  r.couple(crankHinge, drumHinge, -1, 0, { clutch: { joint: catchHinge, engaged: 0 } });

  // The catch's bar, which lifts every follower clear of its ring while the catch is set.
  const liftAt: Vec3 = [0, DRUM.y + DRUM.rim + LIFT + 0.012, DRUM.z - 0.012];
  const liftBar = r.body({
    name: 'lifting bar', at: liftAt, mass: 0.2, color: STEEL,
    parts: [core({ at: [CASE.left + 0.008, 0, 0] }), part.box([CASE.right - CASE.left - 0.04, 0.004, 0.006], { at: [(CASE.left + CASE.right) / 2, 0, 0], visualOnly: true })],
  });
  const liftSlide = r.slide(works, liftBar, { name: 'lifting bar slide', at: liftAt, axis: [0, 1, 0], ...FOLLOW });
  r.couple(catchHinge, liftSlide, -LIFT / CATCH.travel);

  // --- The program: a hidden wheel for each window of the show, turning its span as the drum turns through the
  // window, and held at nought while the catch is set. Every joint of the figure, and every follower, is a sum of these.
  const windows = PULL_WINDOWS.flatMap(({ reach, pull, release }) => [reach, pull, release]);
  const rampOf = new Map<Window, JointRef>();
  windows.forEach((window, index) => {
    const at: Vec3 = [-0.44 + 0.08 * index, 0.8, CASE.back + 0.01];
    const body = r.body({ name: `program wheel ${index + 1}`, at, mass: 0.05, parts: [core()] });
    const hinge = r.hinge(works, body, {
      name: `program wheel ${index + 1} arbor`, at, axis: [1, 0, 0], limits: [0, RAMP_SPAN], stiffness: 3000, damping: 5, maxForce: 50,
    });
    const gain = RAMP_SPAN / (window.to - window.from);
    r.mix(hinge, [[drumHinge, gain], [catchHinge, RAMP_HELD / CATCH.travel]], -gain * window.from - RAMP_HELD);
    rampOf.set(window, hinge);
  });
  const drive = ({ motions, scaleBy = 1 }: { motions: Motion[]; scaleBy?: number }): [JointRef, number][] =>
    motions.map(({ window, change }) => [rampOf.get(window)!, (scaleBy * change) / RAMP_SPAN]);

  // --- The figure's six levers, on the case top in front of it.
  const hingeOf = new Map<string, JointRef>();
  FIGURE_ROW.forEach((knob, place) => {
    const at: Vec3 = [leverX({ place }), FIGURE_LEVER.pivotY, FIGURE_LEVER.z];
    const body = r.body({
      name: `figure lever ${place + 1}`, at, mass: 0.1, color: IRON,
      parts: [core(), ...leverStem({ reach: FIGURE_LEVER.knobReach, visualOnly: true }), ...knobParts({ knob, at: [0, FIGURE_LEVER.knobReach, 0], visualOnly: true })],
    });
    hingeOf.set(`figure lever ${place + 1}`, r.hinge(works, body, { name: `figure lever ${place + 1} pivot`, at, axis: [-1, 0, 0], ...FOLLOW }));
  });

  // --- The figure's arms.
  for (const side of [-1, 1] as const) {
    const sideName = side < 0 ? 'right' : 'left';
    const rest = restOf({ side });
    const { shoulder, elbow, hand } = armPoints({ side, angles: rest });
    const pitchAxis: Vec3 = [-trig.cos(rest.yaw), 0, trig.sin(rest.yaw)];
    // Red sleeves and white gloves, so an arm shows against the blue coat and the hand against a knob.
    const sleeve = '#c8443c', glove = '#f4f1ea';
    // Each limb weighs along its length (a solid rod), the forearm's stopping short of the hand, and each link is heavier
    // than what it carries, the shoulder a heavy disc hidden in the coat: a limb whose weight sat on its pivot,
    // carrying the next one out at the elbow, made the chain go soft, and the arms lagged and shook.
    const yawBody = r.body({
      name: `${sideName} shoulder`, at: shoulder, mass: 1.2, color: sleeve,
      parts: [part.cylinder(0.075, 0.03, { at: [-side * 0.02, -0.03, 0] }), part.ball(0.04, { visualOnly: true })],
    });
    const yawHinge = r.hinge(figure, yawBody, { name: `${sideName} shoulder turn`, at: shoulder, axis: [0, 1, 0], ...FOLLOW });
    const upperArm = r.body({
      name: `${sideName} upper arm`, at: shoulder, mass: 0.5, color: sleeve,
      parts: [rod({ from: [0, 0, 0], to: sub(elbow, shoulder), radius: 0.022, color: sleeve, solid: true }), part.ball(0.025, { at: sub(elbow, shoulder), visualOnly: true })],
    });
    const pitchHinge = r.hinge(yawBody, upperArm, { name: `${sideName} shoulder lift`, at: shoulder, axis: pitchAxis, ...FOLLOW });
    const forearm = r.body({
      name: `${sideName} forearm`, at: elbow, mass: 0.12, color: sleeve,
      parts: [
        rod({ from: [0, 0, 0], to: scale(sub(hand, elbow), 0.7), radius: 0.016, color: sleeve, solid: true }),
        rod({ from: [0, 0, 0], to: sub(hand, elbow), radius: 0.02, color: sleeve }),
        part.ball(0.031, { at: sub(hand, elbow), color: glove, visualOnly: true }),
      ],
    });
    const elbowHinge = r.hinge(upperArm, forearm, { name: `${sideName} elbow`, at: elbow, axis: pitchAxis, ...FOLLOW });
    hingeOf.set(`${sideName} yaw`, yawHinge);
    hingeOf.set(`${sideName} shoulder`, pitchHinge);
    hingeOf.set(`${sideName} elbow`, elbowHinge);
  }

  // Each figure joint driven by the wheels, and a follower riding its ring.
  for (const spec of specs) {
    const hinge = hingeOf.get(spec.name)!;
    if (spec.motions.length) r.mix(hinge, drive({ motions: spec.motions }));
    else r.couple(drumHinge, hinge, 0);
    const { way, depthScale } = shapeOf(spec);
    const followerAt: Vec3 = [spec.ringX, DRUM.y + DRUM.rim + LIFT, DRUM.z];
    const rodTop = CASE.top - CASE.board - followerAt[1];
    const follower = r.body({
      name: `${spec.name} follower`, at: followerAt, mass: 0.05, color: STEEL,
      parts: [
        core({ at: [0, rodTop - 0.006, 0] }),
        part.cylinder(0.005, 0.01, { at: [0, 0.005, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        part.box([0.004, rodTop - 0.008, 0.004], { at: [0, 0.008 + (rodTop - 0.008) / 2, 0], visualOnly: true }),
        part.box([0.012, 0.003, 0.012], { at: [0, rodTop - 0.012, -0.004], visualOnly: true }),
      ],
    });
    const followerSlide = r.slide(works, follower, { name: `${spec.name} follower slide`, at: followerAt, axis: [0, 1, 0], ...FOLLOW });
    r.mix(followerSlide, [[catchHinge, -LIFT / CATCH.travel], ...drive({ motions: spec.motions, scaleBy: -way * depthScale })]);
  }

  // --- The lock: six levers along its front, each lifting its bar; the bars' lugs lift the gates and open the traps.
  const playerLevers = setting.playerRow.map((knob, place) => {
    const at: Vec3 = [leverX({ place }), PLAYER_LEVER.pivotY, PLAYER_LEVER.z];
    const body = r.body({
      name: `lever ${place + 1}`, at, mass: 0.3, color: IRON,
      parts: [
        ...leverStem({ reach: PLAYER_LEVER.knobReach, visualOnly: false }),
        ...knobParts({ knob, at: [0, PLAYER_LEVER.knobReach, 0], visualOnly: false }),
        part.box([0.01, 0.008, PLAYER_LEVER.z - BAR.foot], { at: [0, 0, -(PLAYER_LEVER.z - BAR.foot) / 2], visualOnly: true }),
      ],
    });
    return r.hinge(works, body, {
      name: `lever ${place + 1} pivot`, at, axis: [1, 0, 0], stops: [0, PULL], maxForce: 30,
      handle: { name: `lever ${place + 1}`, at: [0, 0.13, 0.009], normal: [0, 0, 1], along: [0, 1, 0], look: 'grip' },
    });
  });
  const zMiddle = (CHANNEL.back + CHANNEL.front) / 2;
  const wrongAt = ({ gate }: { gate: number }): number[] =>
    [0, 1, 2, 3, 4, 5].filter((place) => !answer.places.slice(0, gate + 1).includes(place));
  const gateTop = ({ gate }: { gate: number }): number => floorY({ x: GATES[gate] }) + 0.001 + GATE.height;
  /** The height of a latch's arm over the bars. */
  const LATCH_ARM_Y = BAR.top + 0.03;

  setting.playerRow.forEach((knob, place) => {
    const z = BAR.z(place);
    const at: Vec3 = [0, BAR.top - BAR.height / 2, z];
    const lugs: PartDef[] = [];
    GATES.forEach((x, gate) => {
      if (answer.places[gate] === place) {
        const height = gateTop({ gate }) - BAR.top;
        lugs.push(part.box([0.008, height, BAR.depth], { at: [x, BAR.height / 2 + height / 2, 0], color: KNOB_COLORS[knob], visualOnly: true }));
      }
      if (wrongAt({ gate }).includes(place)) {
        const height = LATCH_ARM_Y - 0.006 - BAR.top;
        lugs.push(part.box([0.008, height, BAR.depth], { at: [trapEnd({ gate }), BAR.height / 2 + height / 2, 0], color: KNOB_COLORS[knob], visualOnly: true }));
      }
    });
    const footZ = BAR.foot - z;
    const body = r.body({
      name: `bar ${place + 1}`, at, mass: 0.2, color: KNOB_COLORS[knob],
      parts: [
        core({ at: [LOCK.left + 0.0075, 0, 0] }),
        part.box([LOCK.right - LOCK.left - 0.05, BAR.height, BAR.depth], { at: [(LOCK.left + LOCK.right) / 2, 0, 0], visualOnly: true }),
        ...lugs,
        part.box([0.008, 0.006, Math.abs(footZ) + 0.004], { at: [leverX({ place }), 0, footZ / 2], visualOnly: true }),
        part.box([0.008, PLAYER_LEVER.pivotY - 0.006 - BAR.top, 0.006], { at: [leverX({ place }), (PLAYER_LEVER.pivotY - 0.006 - BAR.top) / 2, footZ], visualOnly: true }),
      ],
    });
    const slide = r.slide(works, body, { name: `bar ${place + 1} guide`, at, axis: [0, 1, 0], stiffness: 4000, damping: 20, maxForce: 60 });
    r.couple(playerLevers[place], slide, BAR.lift / PULL);
  });

  GATES.forEach((x, gate) => {
    const bottom = floorY({ x }) + 0.001;
    const at: Vec3 = [x, bottom + GATE.height / 2, zMiddle];
    const reach = BAR.z(5) + 0.012 - zMiddle;
    const body = r.body({
      name: `gate ${gate + 1}`, at, mass: 0.1, color: BRASS,
      parts: [
        part.box([GATE.thick, GATE.height, CHANNEL.front - CHANNEL.back - 0.002]),
        part.box([0.01, 0.005, reach], { at: [0, GATE.height / 2 + 0.0025, reach / 2], visualOnly: true }),
      ],
    });
    const slide = r.slide(works, body, { name: `gate ${gate + 1} guide`, at, axis: [0, 1, 0], stiffness: 4000, damping: 20, maxForce: 60 });
    r.couple(playerLevers[answer.places[gate]], slide, GATE.lift / PULL);
  });

  GATES.forEach((_, gate) => {
    const hingeX = trapHinge({ gate });
    const middle = hingeX + TRAP.length / 2;
    const normal: Vec3 = [trig.sin(SLOPE), trig.cos(SLOPE), 0];
    const at = sub([middle, floorY({ x: middle }), zMiddle], scale(normal, CHANNEL.floor / 2));
    const hingeAt: Vec3 = [hingeX, floorY({ x: hingeX }), zMiddle];
    const flap = r.body({
      name: `trap ${gate + 1}`, at, mass: 0.15, color: STEEL,
      parts: [part.box([TRAP.length / trig.cos(SLOPE), CHANNEL.floor, CHANNEL.front - CHANNEL.back - 0.002], { rot: [0, 0, (-SLOPE * 180) / Math.PI] })],
    });
    r.hinge(works, flap, { name: `trap ${gate + 1} hinge`, at: hingeAt, axis: [0, 0, -1], limits: [-0.02, TRAP.open], friction: 0.3 });
    // The latch: a tongue under the flap's lower end, on an upright post just in front of the channel's front wall, turned by an arm
    // over the bars that the lugs of every wrong lever's bar push aside.
    const latchX = trapEnd({ gate }) - 0.008;
    const tongueTop = floorY({ x: latchX }) - CHANNEL.floor / trig.cos(SLOPE) - 0.0003;
    const latchAt: Vec3 = [latchX, tongueTop - 0.002, LATCH_Z];
    const armY = LATCH_ARM_Y - latchAt[1];
    const armReach = BAR.z(5) + 0.012 - LATCH_Z;
    const latch = r.body({
      name: `latch ${gate + 1}`, at: latchAt, mass: 0.1, color: IRON,
      parts: [
        part.box([0.01, 0.004, TRAP.tongue], { at: [0, 0, -TRAP.tongue / 2] }),
        part.box([0.005, Math.abs(armY), 0.005], { at: [0, armY / 2, 0], visualOnly: true }),
        part.box([0.006, 0.005, armReach], { at: [0, armY, armReach / 2], visualOnly: true }),
      ],
    });
    const latchHinge = r.hinge(works, latch, {
      name: `latch ${gate + 1} post`, at: latchAt, axis: [0, -1, 0], limits: [TRAP.latch - 6.4, TRAP.latch], ...FOLLOW,
    });
    r.mix(latchHinge, wrongAt({ gate }).map((place): [JointRef, number] => [playerLevers[place], TRAP.latch / PULL]));
  });

  const ballX = GATES[0] - GATE.thick / 2 - BALL.radius - 0.002;
  r.ball({ name: 'ball', radius: BALL.radius, at: [ballX, floorY({ x: ballX }) + BALL.radius / trig.cos(SLOPE) + 0.0005, zMiddle], mass: BALL.mass, color: BRASS, angularDamping: 0.3 });

  // --- The chest: the ball let through the last gate rolls in and tips the cradle, which draws the bolt from the lid's
  // staple.
  const cradleAt: Vec3 = [CRADLE.x, CRADLE.y, CRADLE.z];
  const cradle = r.body({
    name: 'cradle', at: cradleAt, mass: 0.1, color: BRASS,
    parts: [
      part.box([0.042, 0.004, 0.04], { at: [-0.026, 0, 0] }),
      part.box([0.042, 0.012, 0.004], { at: [-0.026, 0.008, 0.018] }),
      part.box([0.042, 0.012, 0.004], { at: [-0.026, 0.008, -0.018] }),
      part.box([0.004, 0.012, 0.04], { at: [-0.049, 0.008, 0] }),
      part.box([0.004, 0.016, 0.04], { at: [-0.003, 0.01, 0] }),
      part.box([0.034, 0.01, 0.04], { at: [0.028, 0, 0], color: IRON }),
    ],
  });
  const cradleHinge = r.hinge(works, cradle, {
    name: 'cradle pivot', at: cradleAt, axis: [0, 0, 1], limits: [0, CRADLE.tip], notches: { at: [0], hold: CRADLE.hold },
  });
  const boltAt: Vec3 = [(BOLT.from + BOLT.to) / 2, BOLT.y, BOLT.z];
  const bolt = r.body({ name: 'bolt', at: boltAt, mass: 0.15, color: IRON, parts: [part.box([BOLT.to - BOLT.from, 0.008, 0.008])] });
  const boltSlide = r.slide(works, bolt, { name: 'bolt guide', at: boltAt, axis: [1, 0, 0], stiffness: 4000, damping: 20, maxForce: 100 });
  r.couple(cradleHinge, boltSlide, -BOLT.draw / CRADLE.tip);

  const chestMiddle: Vec3 = [(CHEST.left + CHEST.right) / 2, CHEST.top + CHEST.lid / 2, (CHEST.back + CHEST.front) / 2];
  const lidDepth = CHEST.front - CHEST.back;
  const stapleAt: Vec3 = [BOLT.staple - chestMiddle[0], 0, BOLT.z - chestMiddle[2]];
  const lid = r.body({
    name: 'lid', at: chestMiddle, mass: 1, color: '#5d6f9a',
    parts: [
      part.box([CHEST.right - CHEST.left + 0.01, CHEST.lid, lidDepth + 0.01]),
      ...[0.2, 0.75].map((share) => part.box([0.012, CHEST.lid + 0.004, lidDepth + 0.014], { at: [CHEST.left + share * (CHEST.right - CHEST.left) - chestMiddle[0], 0, 0], color: IRON, visualOnly: true })),
      part.box([0.03, 0.006, 0.006], { at: add(stapleAt, [0, BOLT.y - 0.009 - chestMiddle[1], 0]), color: IRON }),
      ...[-1, 1].map((end) => part.box([0.004, chestMiddle[1] - CHEST.lid / 2 - (BOLT.y - 0.012), 0.006], {
        at: add(stapleAt, [end * 0.013, (BOLT.y - 0.012 + chestMiddle[1] - CHEST.lid / 2) / 2 - chestMiddle[1], 0]), color: IRON, visualOnly: true,
      })),
    ],
  });
  const lidHinge = r.hinge(works, lid, {
    name: 'lid hinge', at: [chestMiddle[0], CHEST.top, CHEST.back], axis: [-1, 0, 0], stops: [0, LID_OPEN], maxForce: 8,
    handle: { name: 'lid', at: [0, CHEST.lid / 2, lidDepth / 2 - 0.02], normal: [0, 1, 0], look: 'grip' },
  });
  const lidOpen: Check = (s) => s.jointPosition(lidHinge.id) > LID_OPEN - 0.3;
  r.goal(lidOpen);
}

/** The drum's parts: its shaft, the barrel the cord winds on, the great wheel, and the rings. */
function drumParts({ rings }: { rings: PartDef[] }): PartDef[] {
  return [
    part.cylinder(DRUM.shaft, DRUM.right - DRUM.left, { at: [(DRUM.left + DRUM.right) / 2, 0, 0], rot: [0, 0, 90], color: STEEL }),
    part.cylinder(BARREL.radius, BARREL.width, { at: [BARREL.x, 0, 0], rot: [0, 0, 90], color: '#c7b28a', visualOnly: true }),
    ...[-1, 1].map((end) => part.cylinder(BARREL.radius + 0.01, 0.004, { at: [BARREL.x + end * (BARREL.width / 2 + 0.002), 0, 0], rot: [0, 0, 90], color: BRASS, visualOnly: true })),
    part.cylinder(GREAT_WHEEL.radius - 0.004, GREAT_WHEEL.width, { at: [GREAT_WHEEL.x, 0, 0], rot: [0, 0, 90], visualOnly: true }),
    ...Array.from({ length: GREAT_WHEEL.teeth }, (_, tooth) => {
      const angle = (tooth * 2 * Math.PI) / GREAT_WHEEL.teeth;
      return part.box([GREAT_WHEEL.width, 0.007, 0.007], {
        at: [GREAT_WHEEL.x, (GREAT_WHEEL.radius - 0.002) * trig.cos(angle), (GREAT_WHEEL.radius - 0.002) * trig.sin(angle)],
        rot: [(-angle * 180) / Math.PI, 0, 0], visualOnly: true,
      });
    }),
    ...rings,
  ];
}
