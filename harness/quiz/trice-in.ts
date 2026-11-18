//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Davit and chocks' quiz: a 30 kg boat hangs on two falls from a davit outboard of a wooden bulwark, its keel below the
// rail, and must come in over it to sit in two V cradles on deck (the wooden stands here, as they look). One winch (on
// the left as first seen) winds both falls; the other (on the right) winds a tricing line to the boat's side, and stalls
// under a heavy pull. The crux is that the stalled line holds the falls at one slant, so how high the boat hangs decides
// how far in it comes: from the start the line only pins it to the bulwark. One version, so no answer follows it.

import { add, cross, dot, length, normalize, rotate, scale, sub, type Quat, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { HandleDef, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, turned } from '../quiz.ts';

/** The tricing winch's clicks winding its line in after the hoist, in the two questions that hoist first. */
const TRICE_CLICKS = 15;
/** The falls winch's clicks hoisting the boat first, in those two questions. */
const HOIST_CLICKS = 5;
/** The falls hoisted five stops (against the falls winch's handle way, which takes them in; a Shift-click is five), then
 * the tricing winch wound in fifteen stops (its handle's way; three Shift-clicks): four actions. The first steps of the
 * room's solution, near enough (it hoists four and trices fourteen). hoisted-five's read confirms both ways (woundIn). */
const HOIST_THEN_TRICE: SolutionStep[] = [
  { click: 'falls winch', times: -HOIST_CLICKS },
  { click: 'tricing winch', times: TRICE_CLICKS },
];

/** How far a crank's knob stands out from its hub along the crank's arm (metres), as src/view/handles.ts draws it. */
const KNOB_REACH = 0.135;

/** Which way a crank's arm points from its hub, in its body's coordinates, as src/view/handles.ts draws it: along
 * `along` square to the normal, or else the handle's own up turned straight onto the normal (the shortest turn), which
 * carries its arm, drawn along its x, with it. */
function crankArm({ handle }: { handle: HandleDef }): Vec3 {
  const outward = normalize(handle.normal);
  if (handle.along) {
    const square = sub(handle.along, scale(outward, dot(handle.along, outward)));
    if (length(square) > 1e-4) return normalize(square);
  }
  const lift = cross([0, 1, 0], outward), halfTurn = 1 + outward[1];
  if (halfTurn < 1e-6) throw new Error(`the ${handle.name} sticks straight down, which leaves its crank's arm unsettled`);
  const shortestTurn = [lift[0], lift[1], lift[2], halfTurn] as Quat;
  const norm = Math.hypot(...shortestTurn);
  return rotate(shortestTurn.map((component) => component / norm) as Quat, [1, 0, 0]);
}

/**
 * The way to click a winch (a solution's signed `times`) that moves its crank's knob to the player's right, as the first
 * view shows it: the knob's velocity for a click by the handle's way, as Sim.clickMotion gives it there, carried onto
 * the screen of the spawn's first view (the eye at eye height looking at spawn.look, a pinhole camera). The falls
 * winch's crank hangs straight down from its hub at the start, its knob at the bottom, so a stop either way carries the
 * knob across the screen, not up or down; this throws where it would not.
 */
function knobToYourRight({ sim, winch }: { sim: Sim; winch: string }): 1 | -1 {
  const handle = sim.handle(winch);
  const turn = sim.rotation(handle.body), centre = sim.position(handle.body);
  const hub = add(centre, rotate(turn, handle.at));
  const knob = add(hub, scale(rotate(turn, crankArm({ handle })), KNOB_REACH));
  const motion = sim.clickMotion({ handleId: handle.id, at: knob });
  if (!motion?.spin) throw new Error(`a click does not turn the ${winch}`);
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const forward = normalize(sub(sim.desc.spawn.look, eye));
  const right = normalize(cross(forward, [0, 1, 0])), up = cross(right, forward);
  const toKnob = sub(knob, eye), depth = dot(toKnob, forward);
  // How fast the knob crosses the screen, where a point stands at (p·right, p·up) / p·forward.
  const onScreen = (direction: Vec3) => (dot(motion.velocity, direction) * depth - dot(toKnob, direction) * dot(motion.velocity, forward)) / (depth * depth);
  const across = onScreen(right), rising = onScreen(up);
  if (Math.abs(across) < 2 * Math.abs(rising)) throw new Error(`the ${winch}'s knob does not move across the first view (${across.toFixed(3)} across, ${rising.toFixed(3)} up)`);
  return across > 0 ? 1 : -1;
}

/** How much rope a winch has wound in since the room was first found (metres, less than 0 paid out): the cable on its
 * drum, as Sim.cableLength gives it, now against a fresh room's. */
function woundIn({ sim, winch }: { sim: Sim; winch: string }): number {
  const joint = sim.handle(winch).joint;
  const cable = sim.desc.cables.find((candidate) => candidate.drums.some((drum) => drum.joint === joint));
  if (!cable) throw new Error(`no rope on the ${winch}`);
  return atStart({ sim: new Sim(sim.desc) }).cableLength(cable.id) - sim.cableLength(cable.id);
}

/** The boat's middle as the player first finds it: a fresh room, come to rest. */
const boatAtStart = ({ sim }: { sim: Sim }): Vec3 => atStart({ sim: new Sim(sim.desc) }).position('boat');

/** The x of the ship's side, its middle and its outboard face (the boat hangs beyond it): the fixed timber wall across
 * the room, a solid box six metres long and under a metre high. Inboard, toward the deck, is +x. */
function wall({ sim }: { sim: Sim }): { middle: number; outboard: number } {
  for (const body of sim.desc.bodies) {
    if (!body.fixed) continue;
    const plank = body.parts.find((part) => !part.visualOnly && part.shape.kind === 'box' && part.shape.size[2] >= 5
      && part.shape.size[1] > 0.3 && part.shape.size[1] < 1);
    if (plank && plank.shape.kind === 'box') {
      const middle = sim.position(body.id)[0] + plank.at[0];
      return { middle, outboard: middle - plank.shape.size[0] / 2 };
    }
  }
  throw new Error('no wall across the room');
}

/** Where the stands (the V cradles) stand on deck: the fixed body nearest the goal's outline of the boat. */
function stands({ sim }: { sim: Sim }): { min: Vec3; max: Vec3 } {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'boat');
  if (!outline) throw new Error('no outline of the boat');
  const fixedBodies = sim.desc.bodies.filter((body) => body.fixed);
  const distanceTo = (id: string) => {
    const at = sim.position(id);
    return Math.hypot(at[0] - outline.at[0], at[2] - outline.at[2]);
  };
  const nearest = fixedBodies.reduce((best, body) => (distanceTo(body.id) < distanceTo(best.id) ? body : best));
  return sim.bounds(nearest.id);
}

/** The inboard face of the davit's posts (x): the posts are the tall boxes of the fixed body that reaches highest. */
function davitPostFace({ sim }: { sim: Sim }): number {
  const davit = sim.desc.bodies.filter((body) => body.fixed).reduce((best, body) => (sim.bounds(body.id).max[1] > sim.bounds(best.id).max[1] ? body : best));
  const post = davit.parts.find((part) => part.shape.kind === 'box' && part.shape.size[1] > 2);
  if (!post || post.shape.kind !== 'box') throw new Error('no davit post');
  return sim.position(davit.id)[0] + post.at[0] - post.shape.size[0] / 2;
}

// What one click on a winch does to the boat, as first found: it moves up, down, in toward the bulwark, or not at all.
const BOAT_MOVE = ['It drops a little', 'It rises a little', 'It swings in toward the wall', 'It stays where it is'];
const boatMoveOption = ({ sim }: { sim: Sim }): number => {
  const start = boatAtStart({ sim }), now = sim.position('boat');
  const inward = now[0] - start[0], up = now[1] - start[1];
  const sideways = Math.abs(inward) >= SEEN.metres, upright = Math.abs(up) >= SEEN.metres;
  if (sideways && upright) return -1;
  if (sideways) return inward > 0 ? 2 : -1;
  if (upright) return up > 0 ? 1 : 0;
  return 3;
};

export default defineQuiz({
  room: 'trice-in',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four over the wall and about the stands, which the other questions keep naming, so that neither the wall nor
      // the stands picks one: set down in them, short of them or past them, or left hanging over them. The cradles are
      // "the wooden stands", as they look, so that the word does not say a boat goes in them.
      options: [
        'Get the boat over the wall and set it down in the wooden stands',
        'Get the boat over the wall and set it down past the wooden stands',
        'Get the boat over the wall and set it down short of the wooden stands',
        'Get the boat over the wall and hang it just above the wooden stands',
      ],
      answer: 0,
      witness: 'The first view shows the boat\'s orange outline sitting low in the two V stands (the chocks) on deck, inboard of the wall; the solve (hoist four, trice fourteen, lower thirteen) sets it there and balloons fall. The goal is "Bring the boat in over the bulwark and set it down in its chocks."',
      // The goal's outline, inboard of the wall: over the stands or short of them or past them, its keel down at or
      // below their tops (set down) or above them (hanging).
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'boat');
          if (!outline) return -1;
          const span = stands({ sim });
          const keelBelowMiddle = sim.position('boat')[1] - sim.bounds('boat').min[1];
          const setDown = outline.at[1] - keelBelowMiddle < span.max[1];
          const across = outline.at[0];
          if (across < wall({ sim }).middle) return -1;
          if (across >= span.min[0] && across <= span.max[0]) return setDown ? 0 : 3;
          if (!setDown) return -1;
          return across < span.min[0] ? 2 : 1;
        },
      },
    },
    {
      id: 'boat-colour',
      kind: 'perception',
      text: 'What colour is the boat that hangs from the davit?',
      options: ['Yellow', 'White', 'Red', 'Green'],
      answer: 0,
      witness: 'The first view: a yellow hull with a blue rim hangs beyond the wooden wall under the davit\'s arms (the hull is #e8c552).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hull = sim.desc.bodies.find((body) => body.id === 'boat')!.parts.find((part) => !part.visualOnly);
          if (hull?.color === undefined) return -1;
          // A colour is given as '#rrggbb' or as the number 0xrrggbb.
          const hex = typeof hull.color === 'number' ? `#${hull.color.toString(16).padStart(6, '0')}` : hull.color;
          const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
          const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
          if (spread < 0.15) return most > 0.8 ? 1 : -1;
          const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
          const hue = (sector * 60 + 360) % 360;
          if (hue >= 35 && hue <= 70) return 0;
          if (hue < 15 || hue > 340) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'left-winch-click',
      kind: 'wiring',
      // The way is named by the crank's knob, not as clockwise: read blind, "clockwise" would pick the hoist by the
      // habit that a winch turned clockwise winds in, which is so here. The knob's motion says nothing of the turn's
      // sense without the first view, which shows the crank hanging straight down from its hub.
      text: 'If you turn the winch on the left one stop so that its crank\'s knob moves to your right, as you first see it, what does the boat do?',
      options: BOAT_MOVE,
      answer: 0,
      witness: 'One stop of the falls winch, the drum at the foot of the davit\'s near post, the way that carries its crank\'s knob to the right in the first view (one action). The crank hangs straight down from its hub at the start; Sim.clickMotion at the knob, carried onto the first view\'s screen, says that is the handle\'s own way (+1), the drum turning anticlockwise as seen. Both falls pay out 10 cm and the boat drops plumb, still outside the wall; the other way it rises 10 cm.',
      check: { witness: ({ sim }) => [{ click: 'falls winch', times: knobToYourRight({ sim, winch: 'falls winch' }) }], read: boatMoveOption },
    },
    {
      id: 'right-winch-from-start',
      kind: 'intervention',
      text: 'If you wind the winch on the right in by ten clicks, what does the boat do?',
      // The others' hoisting first hints that from the start the boat does not clear the wall, so three of the four
      // leave it outside: short of the wall, or against it upright or heeled over, which no words here part.
      options: [
        'It is drawn against the wall and hangs there upright',
        'It is drawn against the wall and heels over against it',
        'It swings in over the wall to hang above the deck',
        'It is drawn toward the wall but stops short of it',
      ],
      answer: 0,
      witness: 'Two Shift-clicks of the tricing winch on its lone post, the way that winds its line in (two actions): the slack line comes taut in four clicks and draws the boat 14 cm in against the wall, upright (it turns a fifth of a degree), its keel below the rail; from the sixth click on the winch is held back. (Single clicks kept on past seventeen roll it over the rail\'s corner, which the header does not say; ten do not, and Shift-clicks never do.)',
      check: {
        witness: [{ click: 'tricing winch', times: 10 }],
        read: ({ sim }) => {
          const start = boatAtStart({ sim }), now = sim.position('boat'), wallMiddle = wall({ sim }).middle;
          const heel = Math.abs(turned({ sim, body: 'boat', axis: [0, 0, 1] }));
          if (now[0] - start[0] < SEEN.metres) return -1;
          if (now[0] > wallMiddle + 0.3) return 2;
          // Pinned, its middle stays some 25 cm outboard of the wall's middle; on the rail or rolling over it is none.
          if (now[0] > wallMiddle - 0.15) return -1;
          // Against the wall, its hull's side reaches over the wall's outboard face (its gunwale is above the rail);
          // hanging clear, it stays short of it (10 cm short at the start).
          if (sim.bounds('boat').max[0] < wall({ sim }).outboard - 0.03) return 3;
          if (heel < SEEN.degrees) return 0;
          return heel >= 15 ? 1 : -1;
        },
      },
    },
    {
      id: 'hoisted-five',
      kind: 'intervention',
      text: 'If you hoist the boat five clicks, then wind the winch on the right in by fifteen clicks, where does the boat come to hang?',
      options: [
        'Still outside the wall, against it',
        'Right above the top of the wall',
        'Over the deck, short of the wooden stands',
        'Over the deck, above the wooden stands',
        'Over the deck, past the wooden stands',
      ],
      answer: 3,
      witness: 'A Shift-click of the falls winch the way that takes the falls in, then three Shift-clicks of the tricing winch the way that winds its line in (four actions), near the first steps of the solution; the read confirms both ways by Sim.cableLength (the falls 0.50 m shorter, the tricing line 1.54 m): the keel clears the rail and the boat swings in over the deck to hang about a metre above the stands, over their middle (x -1.36, the stands -1.60 to -0.96; played as three Shift-clicks, -1.51, still over their outboard half). The winch is held back on the last clicks.',
      check: {
        witness: HOIST_THEN_TRICE,
        read: ({ sim }) => {
          // The ways the question names: the falls taken in (the hoist) and the tricing line wound in.
          if (woundIn({ sim, winch: 'falls winch' }) < SEEN.metres || woundIn({ sim, winch: 'tricing winch' }) < SEEN.metres) return -1;
          const x = sim.position('boat')[0], wallMiddle = wall({ sim }).middle, span = stands({ sim });
          if (x < wallMiddle - 0.15) return 0;
          if (x <= wallMiddle + 0.25) return 1;
          if (x < span.min[0]) return 2;
          return x <= span.max[0] ? 3 : 4;
        },
      },
    },
    {
      id: 'what-stops-it',
      kind: 'hidden',
      text: 'If you hoist the boat five clicks, then wind the winch on the right in by fifteen clicks, what brings the boat to a stop?',
      // Three ways a pull can give out, since a hanging boat drawn aside loads both winches more the further it swings:
      // the winch on the right stalling, the winch on the left giving, the rope slipping. And one way a haul can end.
      options: [
        'The winch on the right stalls under the pull',
        'The winch on the left gives under the pull and lets its rope out',
        'The rope on the right slips round its drum under the pull',
        'The boat comes up against the davit\'s posts',
      ],
      answer: 0,
      witness: 'The same four actions: the boat stops in mid-air about a metre above the stands, well short of the davit\'s posts, and the tricing winch, which stalls above about 370 N, is held back ("something is holding it back") from the fourteenth click, two stops short of the fifteen it was sent and with thirteen of its 26 stops still to wind; the drum does not turn, so nothing slips, and the falls winch stays at the stop it was hoisted to. Played as three Shift-clicks the last is held back three stops short.',
      check: {
        witness: HOIST_THEN_TRICE,
        read: ({ sim }) => {
          if (sim.bounds('boat').max[0] > davitPostFace({ sim }) - 0.03) return 3;
          const notices = sim.takeNotices();
          const heldBackOn = (drum: string) => notices.some((notice) => notice.kind === 'held back' && notice.body === drum);
          // The falls winch stands where the hoist took it, five stops in from its start, unless it gave.
          const fallsJoint = sim.handle('falls winch').joint;
          const fallsStart = sim.desc.joints.find((candidate) => candidate.id === fallsJoint)!.start;
          if (sim.stop(fallsJoint) !== fallsStart - HOIST_CLICKS || heldBackOn('falls drum')) return 1;
          // Held back with a stop or more to go of where the clicks sent it: the drum stopped turning, the rope with it.
          const triceJoint = sim.handle('tricing winch').joint;
          return heldBackOn('tricing drum') && TRICE_CLICKS - sim.stop(triceJoint) >= 1 ? 0 : -1;
        },
      },
    },
  ],
});
