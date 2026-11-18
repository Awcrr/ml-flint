//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tracery's quiz: a mason's bench with a pale stone panel on its left, its face a tangle of dark grooves, and three
// brass templates (a triangle, a kite and a pentagon) on a board on its right. Set on the panel, a template stands on
// its pegs, but at the one place and turn where the grooves trace its whole outline, where it drops flush. The crux is
// finding each outline inside the tangle, not on the drawn shapes it resembles. The versions are three tracings that
// hide each template at another place and another turn, so how each lies once flush follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { add, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/tracery.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

type Template = 'triangle' | 'kite' | 'pentagon';

/** The zone the goal holds each template in: over the panel, at a flush template's middle. */
const FLUSH_ZONE = 'flush in the panel';

/** The room's own take and put for one template, the put where its outline is traced whole: two actions. */
const setFlush = ({ sim, template }: { sim: Sim; template: Template }): SolutionStep[] =>
  solutionOf(room, sim.desc.variant).filter((step) => ('take' in step && step.take === template) || ('put' in step && step.put === template));

/** Whether a template lies set down flush in the panel, as the goal has it. */
const liesFlush = ({ sim, template }: { sim: Sim; template: Template }): boolean =>
  sim.held() !== template && sim.inZone(template, FLUSH_ZONE);

/** Whether a template lies face up, its own up still pointing up. */
const faceUp = ({ sim, template }: { sim: Sim; template: Template }): boolean => rotate(sim.rotation(template), [0, 1, 0])[1] > 0.9;

/** How far a template leans from lying level, in degrees. */
const tilt = ({ sim, template }: { sim: Sim; template: Template }): number =>
  (Math.acos(Math.min(1, rotate(sim.rotation(template), [0, 1, 0])[1])) * 180) / Math.PI;

/** The middle of the panel's face, where a player's first try is likeliest aimed. */
const panelMiddle = ({ sim }: { sim: Sim }): Vec3 => {
  const { min, max } = sim.bounds('panel');
  return [(min[0] + max[0]) / 2, max[1], (min[2] + max[2]) / 2];
};

const TURNS = [
  'Not turned: just as it lay',
  'A half turn round',
  'A quarter turn anticlockwise, seen from above',
  'A quarter turn clockwise, seen from above',
  // Never right (the panel refuses a template turned over), but without it the options would say the solve is face up,
  // which is half of what the goal question asks.
  'Turned over, face down',
];
/** Which of TURNS a template set flush is turned by, about the upright, from how it lay on its board as first found
 * (a positive turn about the room's up is anticlockwise seen from above), or turned over; -1 if it is not flush, or
 * lies on edge. */
function turnOption({ sim, template }: { sim: Sim; template: Template }): number {
  if (!liesFlush({ sim, template })) return -1;
  if (rotate(sim.rotation(template), [0, 1, 0])[1] < -0.9) return 4;
  if (!faceUp({ sim, template })) return -1;
  const asFound = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: template, axis: [0, 1, 0] });
  const angle = ((((turned({ sim, body: template, axis: [0, 1, 0] }) - asFound) % 360) + 540) % 360) - 180;
  if (Math.abs(angle) < 20) return 0;
  if (Math.abs(angle) > 160) return 1;
  if (angle > 70 && angle < 110) return 2;
  return angle < -70 && angle > -110 ? 3 : -1;
}

/**
 * Where the kite's long point is, in its own frame: the corner its two longest bars share, worked out from the bars as
 * the room builds them (each a box as long as its side, turned about the upright).
 */
function kiteLongPoint({ sim }: { sim: Sim }): Vec3 {
  const body = sim.desc.bodies.find((candidate) => candidate.id === 'kite');
  if (!body) throw new Error('no body kite');
  const bars = body.parts.flatMap((part) => (part.shape.kind === 'box' && !part.visualOnly ? [{ part, length: part.shape.size[0] }] : []));
  const [first, second] = [...bars].sort((one, other) => other.length - one.length);
  const ends = ({ part, length }: { part: (typeof bars)[number]['part']; length: number }): Vec3[] => {
    const half = rotate(quatFromEuler(part.rot), [length / 2, 0, 0]);
    return [add(part.at, half), sub(part.at, half)];
  };
  for (const end of ends(first)) {
    if (ends(second).some((other) => Math.hypot(...sub(end, other)) < 0.005)) return end;
  }
  throw new Error('the kite\'s two longest bars share no corner');
}

// Each names the bench, not the panel, and all alike: one worded unlike them ("Toward the back wall") draws a guess.
const POINTS = ['Toward the back of the bench', 'Toward the front of the bench', 'Toward the left end of the bench', 'Toward the right end of the bench'];
/** Which of POINTS the kite's long point faces, set flush: the player faces the room's -z (the back), its right +x. */
function pointOption({ sim }: { sim: Sim }): number {
  if (!liesFlush({ sim, template: 'kite' }) || !faceUp({ sim, template: 'kite' })) return -1;
  const way = rotate(sim.rotation('kite'), kiteLongPoint({ sim }));
  const reach = Math.hypot(way[0], way[2]);
  if (way[2] < -0.8 * reach) return 0;
  if (way[2] > 0.8 * reach) return 1;
  if (way[0] < -0.8 * reach) return 2;
  return way[0] > 0.8 * reach ? 3 : -1;
}

export default defineQuiz({
  room: 'tracery',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two places on the panel by two ways up, so that neither the plainest wording nor the other questions' words pick
      // one out: for that, the kite's options name the bench, not the panel, and the turn questions offer "Turned over".
      // As an option, the board, where the other questions say the templates start, would leave the panel the goal, and
      // "face up" beside only "face down" reads as the natural way: the shape drawn like each (a mirror image, or the
      // kite at twice its size) is the trap a player tries first, and face down it would match the mirror images.
      options: [
        'Set each brass template flush into the stone panel, face up',
        'Set each brass template flush into the stone panel, face down',
        'Set each brass template flush into the shape drawn like it, face up',
        'Set each brass template flush into the shape drawn like it, face down',
      ],
      answer: 0,
      witness: 'The solve: each template taken and set where the grooves trace its whole outline, at the turn that fits (six actions); each drops flush on the stone, face up (turned over, the panel refuses it), at a place where no shape like it is drawn (on the mirror images and the kite at twice its size, drawn whole, a template stands on its pegs), and balloons fall with the third. The goal is "Set each brass template flush into the carved panel."',
    },
    {
      id: 'panel-side',
      kind: 'perception',
      text: 'As you first face the bench, where is the pale stone panel with the dark lines on it?',
      options: ['On the left half of the bench', 'On the right half of the bench', 'Leaning on the wall behind the bench', 'On the floor in front of the bench'],
      answer: 0,
      witness: 'The first view, in every version: the stone panel lies flat on the left half of the bench, the board of brass templates on the right half.',
      // The player faces the room's -z, so its right is +x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const panel = sim.bounds('panel'), bench = sim.bounds('banker');
          if (panel.max[1] < 0.3) return 3;
          if (panel.max[1] - panel.min[1] > 0.3) return 2;
          const middle = (panel.min[0] + panel.max[0]) / 2, benchMiddle = (bench.min[0] + bench.max[0]) / 2;
          return middle < benchMiddle ? 0 : 1;
        },
      },
    },
    {
      id: 'first-put',
      kind: 'intervention',
      text: 'If you take the brass triangle and set it down in the middle of the stone panel, just as it lay, what does it do?',
      // No option names the pegs or the grooves, so that "pegs off the grooves stand on the stone" cannot pick the answer.
      options: [
        'It stays there, raised off the stone',
        'It stays there, lying flat on the stone',
        'It stays there, tipped up at one corner',
        'It is refused, and stays in your hand',
      ],
      answer: 0,
      witness: 'Take the triangle and set it on the middle of the panel unturned (two actions): it squares to the nearest place on the grid and stands there on its pegs, its bars 2.5 cm off the stone, since its outline is not traced whole there, in any version.',
      check: {
        witness: ({ sim }) => [{ take: 'triangle' }, { put: 'triangle', at: panelMiddle({ sim }) }],
        read: ({ sim }) => {
          if (sim.held() === 'triangle') return 3;
          if (liesFlush({ sim, template: 'triangle' })) return 1;
          const at = sim.position('triangle'), aimed = panelMiddle({ sim });
          // Squared to the nearest place on the grid it moves 6 cm at most; further is sliding off to somewhere else.
          if (Math.hypot(at[0] - aimed[0], at[2] - aimed[2]) > 0.12) return -1;
          if (tilt({ sim, template: 'triangle' }) > 5) return 2;
          // Standing on its pegs its middle is 2.8 cm over the face, flush 0.3 cm: the edge lies between.
          return at[1] > aimed[1] + 0.015 ? 0 : -1;
        },
      },
    },
    {
      id: 'turned-over',
      kind: 'intervention',
      text: 'If you take the brass triangle and turn it over in your hand, can you set it down on its board, or on the stone panel?',
      // Neither "puzzles refuse a piece upside down" (neither) nor "it lies as it is set" (both) picks the answer.
      options: ['On its board, but not on the stone panel', 'On the stone panel, but not on its board', 'On neither its board nor the stone panel', 'On both its board and the stone panel'],
      answer: 0,
      witness: 'Take the triangle, turn it over and set it on the middle of the panel: refused ("It goes in there turned another way"), as at every place on the panel (tried at the middle and at each template\'s answer) in every version; then set it, still turned over, back in its place on the board: taken, and laid face up as it first lay, since the seat a piece started in takes it back however it is carried (Sim.fitted). Three actions, four as the check plays them (a take between the puts, refused while it is held, so that a put the panel took could not make the board\'s look refused). The header says a template turned over goes down nowhere; the board takes it.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const home = sim.position('triangle');
          return [
            { take: 'triangle' },
            { put: 'triangle', at: panelMiddle({ sim }), rot: [180, 0, 0] },
            { take: 'triangle' },
            { put: 'triangle', at: [home[0], sim.bounds('board').max[1], home[2]], rot: [180, 0, 0] },
          ];
        },
        read: ({ sim, refused }) => {
          const panel = !refused.includes(1), board = !refused.includes(3) && sim.held() !== 'triangle';
          if (board) return panel ? 3 : 0;
          return panel ? 1 : 2;
        },
      },
    },
    {
      id: 'bench-or-floor',
      kind: 'hidden',
      text: 'Can a brass template you have picked up be set down on the bench beside its board, or on the floor?',
      // Of one form, none saying "refused", which beside the first put's would say the room takes a template only where
      // it chooses.
      options: ['On neither the bench nor the floor', 'On both the bench and the floor', 'On the bench, but not on the floor', 'On the floor, but not on the bench'],
      answer: 0,
      witness: 'Take the kite and try to set it on the bench in front of its board, then (taken up again, were the bench to take it) on the floor in front of the bench, four actions at most: both are refused ("It goes only in its place"), since a template goes down only on its board or on the panel.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const board = sim.bounds('board'), bench = sim.bounds('banker');
          const boardMiddle = (board.min[0] + board.max[0]) / 2;
          return [
            { take: 'kite' },
            { put: 'kite', at: [boardMiddle, bench.max[1], (board.max[2] + bench.max[2]) / 2] },
            { take: 'kite' },
            { put: 'kite', at: [boardMiddle, 0, bench.max[2] + 0.4] },
          ];
        },
        read: ({ refused }) => {
          const bench = !refused.includes(1), floor = !refused.includes(3);
          if (bench && floor) return 1;
          if (bench) return 2;
          return floor ? 3 : 0;
        },
      },
    },
    {
      id: 'kite-point',
      kind: 'hidden',
      text: 'For the room to be solved, which way must the brass kite\'s long point face?',
      options: POINTS,
      answer: [0, 2, 1],
      witness: 'The solve\'s move for the kite (two actions): taken and set where its outline is traced, it drops flush. In v0 it lies a half turn round, its long point to the back; in v1 a quarter turn clockwise, its long point to the left; in v2 just as it lay, its long point to the front.',
      check: { witness: ({ sim }) => setFlush({ sim, template: 'kite' }), read: pointOption },
    },
    {
      id: 'triangle-turn',
      kind: 'hidden',
      text: 'For the room to be solved, how must the brass triangle be turned from how it first lay on its board?',
      options: TURNS,
      answer: [1, 0, 3],
      witness: 'The solve\'s move for the triangle (two actions): taken and set where its outline is traced, it drops flush. In v0 it lies a half turn round (its knobbed side at the front, left of the middle), in v1 just as it lay (right of the middle), in v2 a quarter turn clockwise (its knobbed side along the right edge).',
      check: { witness: ({ sim }) => setFlush({ sim, template: 'triangle' }), read: ({ sim }) => turnOption({ sim, template: 'triangle' }) },
    },
    {
      id: 'pentagon-turn',
      kind: 'hidden',
      text: 'For the room to be solved, how must the five-sided brass template be turned from how it first lay on its board?',
      options: TURNS,
      answer: [0, 2, 3],
      witness: 'The solve\'s move for the pentagon (two actions): taken and set where its outline is traced, it drops flush. In v0 it lies just as it lay, against the back edge; in v1 a quarter turn anticlockwise, at the back left of the middle; in v2 a quarter turn clockwise, on the left.',
      check: { witness: ({ sim }) => setFlush({ sim, template: 'pentagon' }), read: ({ sim }) => turnOption({ sim, template: 'pentagon' }) },
    },
  ],
});
