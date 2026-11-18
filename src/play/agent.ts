//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The agent's controls: the same actions a human's keys, mouse and clicks resolve to, as text tokens, one at a time.
//
// The vocabulary is walking (a step, or several as one token: `forward 5`), turning the camera, clicking, dragging a
// part one way across the view (`drag_right`: as a person drags it, see Player.dragToward), pushing and pulling,
// turning, tilting and rolling a carried piece, and waiting. After each token the room runs on, a frame taken after
// each of a growing cadence of steps while anything still moves, then comes to rest, so the next observation shows the
// result. Moving and looking are free; what counts is what the room counts, for an agent as for a person: every click,
// drag, push or pull, whether it reaches something or not, every turn of a carried piece, the reset, and the undo
// (which takes back the last action the room took, see Sim.undo).
//
// Here too is how far an action walked (the player's walking, for scoring a navigation room: see harness/README.md).

import { DT, type ActResult, type Sim } from '../core/sim.ts';
import { PITCH_LIMIT } from './limits.ts';
import type { Player } from './player.ts';

/** Metres per step, and the factor Shift (the `s` prefix) gives it: about a dozen steps across a room. */
export const MOVE = 0.6, SHIFT_MOVE = 1.8;
/** Steps through a response, in seconds: small at first to catch the start, growing so a long one is reached. */
export const CADENCE = [0.3, 0.5, 0.7, 1.0, 1.4, 1.9, 2.5, 3.5];
/**
 * The most steps one counted walk (`forward 5`) takes: 12 m, or 21.6 m with Shift, across the largest room. A walk is
 * free, but the harness's walking budget is checked between tokens, so a longer one could overshoot it far.
 */
export const MOST_STEPS = 20;

/**
 * A drag of the part under the crosshair one way across the view, a stop (five with Shift), as a person's hand drags
 * it (see Player.dragToward): the way, right and down, a unit long.
 */
const DRAGS = { drag_up: [0, -1], drag_down: [0, 1], drag_left: [-1, 0], drag_right: [1, 0] } as const satisfies Record<string, [number, number]>;
const SHIFTABLE = [
  'forward', 'back', 'left', 'right', 'left_click', 'right_click', 'drag_up', 'drag_down', 'drag_left', 'drag_right',
  'push', 'pull', 'turn_piece_left', 'turn_piece_right', 'tilt_piece_forward', 'tilt_piece_back', 'roll_piece_left',
  'roll_piece_right',
] as const;
const TURNS = ['turn_left', 'turn_right', 'turn_up', 'turn_down'] as const;
const PLAIN = ['reset', 'undo', 'wait'] as const;
export type Base = (typeof SHIFTABLE)[number] | (typeof TURNS)[number] | (typeof PLAIN)[number];
const COMMANDS: readonly Base[] = ['left_click', 'right_click', 'drag_up', 'drag_down', 'drag_left', 'drag_right', 'push', 'pull', 'reset', 'undo'];

/** A token: its action, Shift, a camera turn's degrees, and a counted walk's steps (`forward 5`; absent for one step). */
export interface Command { base: Base; shifted: boolean; degrees?: number; stepCount?: number }

/**
 * A token, or null if it is not one: `forward`, `sforward` (with Shift), `forward 5` (five steps as one token, 1 to
 * MOST_STEPS, with or without Shift), `turn_left 30` (camera turns take degrees and have no Shift), `reset`, `undo`,
 * `wait`.
 */
export function parseToken(raw: string): Command | null {
  const t = raw.trim();
  if ((PLAIN as readonly string[]).includes(t)) return { base: t as Base, shifted: false };
  const turn = t.match(/^(turn_left|turn_right|turn_up|turn_down)\s+(\d+(?:\.\d+)?)$/);
  if (turn) return { base: turn[1] as Base, shifted: false, degrees: Number(turn[2]) };
  const walk = t.match(/^(s?)(forward|back|left|right)\s+(\d+)$/);
  if (walk) {
    const stepCount = Number(walk[3]);
    return stepCount >= 1 && stepCount <= MOST_STEPS ? { base: walk[2] as Base, shifted: walk[1] === 's', stepCount } : null;
  }
  if ((SHIFTABLE as readonly string[]).includes(t)) return { base: t as Base, shifted: false };
  if (t.startsWith('s') && (SHIFTABLE as readonly string[]).includes(t.slice(1))) return { base: t.slice(1) as Base, shifted: true };
  return null;
}

/**
 * Whether the token is a command: a click, drag, push, pull, reset or undo, which the record counts as tried, found or
 * not.
 */
export const isCommand = (c: Command): boolean => COMMANDS.includes(c.base);

/** Whether the token is a drag (drag_up and the rest), which the page records and tells as a person's drag. */
export const isDrag = ({ command }: { command: Command }): boolean => Object.hasOwn(DRAGS, command.base);

/**
 * What a token did: what the room said, whether it is solved, its count of actions, the frames taken while it moved,
 * and how far the player has walked over the floor since the room was opened (metres, see agentAct).
 */
/** What a token came to: whether it was refused and why, whether the room is solved, the actions used, the frames, how
 * far the player has walked, and what a person's screen would have said of it (`told`: a refusal, an undo, a notice of
 * the room; see main.ts), in order. */
export interface AgentResult { token: string; ok: boolean; reason?: string; solved: boolean; actions: number; frames: string[]; walked: number; told: string[] }

/**
 * Apply one token, or one step of a counted walk. The room is then run on by `runOn`. With what the room said, what a
 * click, push or pull came to (`reached`): what the room answered, or null when it found nothing to act on, as a
 * person's input is recorded; and how far the step took the player over the floor (`walked`, metres): its body's feet
 * in a room with one, else its eye.
 */
export function agentAct(c: Command, sim: Sim, player: Player): {
  ok: boolean; reason?: string; reached?: ActResult | null; walked: number;
} {
  let ok = true, reason: string | undefined, reached: ActResult | null | undefined, walked = 0;
  // Walked in short steps, as a person walks, so a step slides along what is in the way and never passes through it.
  // How far it walked is how far the step took it, from where it stood to where it stands: a body's step walks to a
  // point, and up a stair it is stepped onto each tread a little past it and walks back, which is not walked twice.
  const move = (f: number, s: number) => {
    const total = MOVE * (c.shifted ? SHIFT_MOVE : 1), n = Math.ceil(total / 0.05);
    const dx = (-Math.sin(player.yaw) * f + Math.cos(player.yaw) * s) * total / n;
    const dz = (-Math.cos(player.yaw) * f - Math.sin(player.yaw) * s) * total / n;
    // In a room with a body, the room walks it (see core/body.ts), and runs on as it walks.
    if (sim.body) {
      const from = sim.body.feet();
      if (!walkBody({ sim, by: [dx * n, dz * n] })) { ok = false; reason = 'blocked'; }
      const to = sim.body.feet();
      walked = Math.hypot(to[0] - from[0], to[2] - from[2]);
      return;
    }
    const fromX = player.x, fromZ = player.z;
    let moved = 0;
    for (; moved < n && player.tryMove(dx, dz); moved++);
    if (!moved) { ok = false; reason = 'blocked'; }
    walked = Math.hypot(player.x - fromX, player.z - fromZ);
  };
  const result = (r: ActResult | null) => {
    reached = r;
    if (!r) { ok = false; reason = 'nothing there'; } else { ok = r.ok; reason = r.reason; }
  };
  const turn = ((c.degrees ?? 0) * Math.PI) / 180;
  switch (c.base) {
    case 'forward': move(1, 0); break;
    case 'back': move(-1, 0); break;
    case 'left': move(0, -1); break;
    case 'right': move(0, 1); break;
    case 'turn_left': player.yaw += turn; break;
    case 'turn_right': player.yaw -= turn; break;
    case 'turn_up': player.pitch = Math.min(PITCH_LIMIT, player.pitch + turn); break;
    case 'turn_down': player.pitch = Math.max(-PITCH_LIMIT, player.pitch - turn); break;
    case 'left_click': result(player.click(1, c.shifted)); break;
    case 'right_click': result(player.click(-1, c.shifted)); break;
    case 'drag_up': case 'drag_down': case 'drag_left': case 'drag_right':
      result(player.dragToward({ toward: [...DRAGS[c.base]], coarse: c.shifted })); break;
    case 'push': result(player.nudge(1, c.shifted)); break;
    case 'pull': result(player.nudge(-1, c.shifted)); break;
    case 'turn_piece_left': player.turn(1, c.shifted); break;
    case 'turn_piece_right': player.turn(-1, c.shifted); break;
    case 'tilt_piece_forward': player.tilt(1, c.shifted); break;
    case 'tilt_piece_back': player.tilt(-1, c.shifted); break;
    case 'roll_piece_left': player.roll(1, c.shifted); break;
    case 'roll_piece_right': player.roll(-1, c.shifted); break;
    case 'reset': sim.reset(); break;
    // Refused, with nothing to take back since the last reset (see Sim.undo).
    case 'undo': { const r = sim.undo(); reached = r; ok = r.ok; reason = r.reason; break; }
    case 'wait': break;
  }
  player.update(0);
  return { ok, reason, reached, walked };
}

/**
 * In a room with a body (see core/body.ts), walk it `by` (x, z) as a person's keys would, the room running on as it
 * walks: toward the point, until it is there or has come no closer for a sixth of a second, held back, and then it
 * stands. Whether it went anywhere.
 */
export function walkBody({ sim, by }: { sim: Sim; by: [number, number] }): boolean {
  const body = sim.body!, from = body.feet();
  const to: [number, number] = [from[0] + by[0], from[2] + by[1]];
  sim.walkTo({ at: to });
  let nearest = Infinity, since = 0;
  for (let steps = 0; body.heading && since < 10 && steps < 600; steps++) {
    sim.step();
    const at = body.feet(), off = Math.hypot(at[0] - to[0], at[2] - to[1]);
    if (off < nearest - 0.002) { nearest = off; since = 0; } else since++;
  }
  if (body.heading) sim.walk({ velocity: [0, 0] });
  const at = body.feet();
  return Math.hypot(at[0] - from[0], at[2] - from[2]) > 0.02;
}

/**
 * Run the room on after a token: a step of the cadence at a time, capturing a frame after each while anything still
 * moves (at most one per step), then on until it comes to rest and a goal just met has registered. Without `capture`
 * (a step of a counted walk before its last) it runs the same steps and takes no frames. In a room with murky water
 * (see TankDef.murky), a stroke of a tool also gets a frame at its far end (see Tools.atFarEnd), as far as it went in,
 * which is all a probe tells and may be over before the cadence's first frame; the room runs the same steps.
 */
export function runOn(sim: Sim, capture?: () => string): string[] {
  const frames: string[] = [];
  let toFarEnd = !!capture && !!sim.tools?.out && !sim.tools.atFarEnd && !!sim.desc.water?.tanks.some((tank) => tank.murky);
  let capturedAt = -1;
  for (const dt of CADENCE) {
    if (toFarEnd) {
      for (let step = 0, steps = Math.round(dt / DT); step < steps; step++) {
        sim.step();
        if (!toFarEnd) continue;
        // Back in the hand already, it has no far end to show.
        if (!sim.tools!.out) toFarEnd = false;
        else if (sim.tools!.atFarEnd) { frames.push(capture!()); capturedAt = sim.steps; toFarEnd = false; }
      }
    } else sim.run(dt);
    if (sim.atRest()) break;
    if (capture && capturedAt !== sim.steps) frames.push(capture());
  }
  sim.settle(6);
  return frames;
}
