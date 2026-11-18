//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stacked drums' quiz: a crank on top of a shaft with two drums stacked on it, each free on the shaft and winding one
// load (a light wooden shutter on the left, a heavy iron portcullis on the right), and on a table a blue dog coupling
// and a purple friction clutch that join a drum to the shaft when set on top of it. The crux is that the clutch carries
// the shutter but slips under the portcullis, and slips once the shutter is at its stop, where the dog holds the crank
// back. The versions change which drum winds which load (v1, v2) and which way the crank winds them (v2).

import { Sim } from '../../src/core/sim.ts';
import { add, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

type Load = 'shutter' | 'portcullis';
type Piece = 'dog' | 'clutch';
type Drum = 'upper drum' | 'lower drum';

/** The drum whose cable runs to a load, as the room lays its cables: the hinge the cable to that load winds on. */
const drumOf = ({ sim, load }: { sim: Sim; load: Load }): Drum => {
  const cable = sim.desc.cables.find((candidate) => candidate.points.at(-1)?.body === load);
  if (!cable) throw new Error(`no cable to the ${load}`);
  const hinge = sim.desc.joints.find((joint) => joint.id === cable.drums[0].joint);
  if (!hinge) throw new Error(`no drum for the ${load}'s cable`);
  return hinge.b as Drum;
};

/** The click (+1 left, -1 right) that winds a load's cable in, as the room winds it on its barrel: a positive radius
 * winds in as the drum's hinge turns positive, which a coupling turns with the shaft, which a left click steps by the
 * crank's sign. */
const windingClick = ({ sim, load }: { sim: Sim; load: Load }): 1 | -1 => {
  const cable = sim.desc.cables.find((candidate) => candidate.points.at(-1)?.body === load)!;
  return (Math.sign(cable.drums[0].radius) * sim.handle('crank').sign) as 1 | -1;
};

/** Straight down: the line along which a turn about the room's up is seen from above. */
const FROM_ABOVE: Vec3 = [0, -1, 0];

/**
 * The click, in a solution's signed `times`, that turns the crank clockwise, seen from above: by the shaft's spin for a
 * click by the handle's way (Sim.clickMotion, at the crank), against straight down and against the line of sight from
 * where the player first stands (the spawn, at eye height), which looks down on it a little; 0 where the two disagree
 * or the shaft does not turn. Clockwise as an eye sees it is a turn about its line of sight, right-handed
 * (src/play/push.ts).
 */
const clockwiseFromAbove = ({ sim }: { sim: Sim }): 1 | -1 | 0 => {
  const crank = sim.handle('crank');
  const crankAt = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const spin = sim.clickMotion({ handleId: crank.id, at: crankAt })?.spin;
  if (!spin) return 0;
  const { at } = sim.desc.spawn;
  const sight = sub(crankAt, [at[0], EYE, at[1]]);
  const fromAbove = Math.sign(dot(spin, FROM_ABOVE)), fromSpawn = Math.sign(dot(spin, sight));
  return fromAbove !== 0 && fromAbove === fromSpawn ? (fromAbove as 1 | -1) : 0;
};

/** A piece taken from the table and set on top of a drum, where the room's solution sets it: two actions. */
const setOn = ({ sim, piece, drum }: { sim: Sim; piece: Piece; drum: Drum }): SolutionStep[] => {
  const [drumX, drumY, drumZ] = sim.position(drum);
  const onTop: Vec3 = [drumX + 0.06, drumY, drumZ + 0.06];
  return [{ take: piece }, { put: piece, at: onTop }];
};

/** How far a load stands above where it rests as first found, in metres: its slide's travel. */
const risen = ({ sim, load }: { sim: Sim; load: Load }): number => {
  const slide = sim.desc.joints.find((joint) => joint.b === load && joint.kind === 'slide');
  if (!slide) throw new Error(`no slide for the ${load}`);
  return sim.jointPosition(slide.id);
};

/** How many turns the crank stands from its start, signed as a left click turns it. */
const crankTurns = ({ sim }: { sim: Sim }): number => {
  const handle = sim.handle('crank');
  const hinge = sim.desc.joints.find((joint) => joint.id === handle.joint)!;
  return (handle.sign * (sim.jointPosition(hinge.id) - hinge.stops![hinge.start])) / (2 * Math.PI);
};

/** Which loads have risen far enough to be seen to. */
const rose = ({ sim }: { sim: Sim }): { shutter: boolean; portcullis: boolean } => ({
  shutter: risen({ sim, load: 'shutter' }) >= SEEN.metres,
  portcullis: risen({ sim, load: 'portcullis' }) >= SEEN.metres,
});

// What the crank does once the shutter is at its stop, asked of each piece in the same words, so that neither
// question marks one piece as the one that slips. Two ways for the crank by two for the shutter, so that neither the
// crank's half nor the shutter's picks one option out.
const AT_STOP = [
  'The crank turns on, and the shutter stays at its stop',
  'The crank is held back, and the shutter stays at its stop',
  'The crank turns on, and the shutter runs back down',
  'The crank is held back, and the shutter runs back down',
];
/** A piece set on the shutter's drum and the crank Shift-clicked five turns the winding way: three actions. */
const atStopWitness = ({ piece }: { piece: Piece }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  ...setOn({ sim, piece, drum: drumOf({ sim, load: 'shutter' }) }),
  { click: 'crank', times: 5 * windingClick({ sim, load: 'shutter' }) },
];
/** Which of AT_STOP's options the five turns left: the shutter up at its stop (it meets it after four turns, 0.39 m
 * up) or back down, and the crank turned on the fifth or held at the fourth; none with the piece off its gap. */
const atStopOption = ({ sim, piece }: { sim: Sim; piece: Piece }): number => {
  const gap = `${drumOf({ sim, load: 'shutter' }).split(' ')[0]} gap`;
  if (sim.seated(gap) !== piece) return -1;
  const height = risen({ sim, load: 'shutter' }), turns = Math.abs(crankTurns({ sim }));
  const atStop = height >= 0.3, down = height < 0.1;
  const turnedOn = turns >= 4.8, heldBack = turns <= 4.2;
  if (!(atStop || down) || !(turnedOn || heldBack)) return -1;
  if (atStop) return turnedOn ? 0 : 1;
  return turnedOn ? 2 : 3;
};

// Which load the crank can raise with one piece set on one drum, asked of two pieces and drums.
const LOADS = ['Only the shutter', 'Only the portcullis', 'Both of them', 'Neither of them'];
/** A piece set on a drum, then a left click (three actions); the read clicks right as well if the left raised nothing. */
const raiseWitness = ({ piece, drum }: { piece: Piece; drum: Drum }) => ({ sim }: { sim: Sim }): SolutionStep[] => [
  ...setOn({ sim, piece, drum }),
  { click: 'crank', times: 1 },
];
/** Which of LOADS's options the left click showed, or the right click after it where the left raised nothing (turned the
 * way that pays its cable out, a drum's stop line holds it, and the crank is held back or its piece slips). */
const raisedOption = ({ sim }: { sim: Sim }): number => {
  let raised = rose({ sim });
  if (!raised.shutter && !raised.portcullis) {
    play({ sim, steps: [{ click: 'crank', times: -1 }] });
    raised = rose({ sim });
  }
  if (raised.shutter && raised.portcullis) return 2;
  if (raised.shutter) return 0;
  return raised.portcullis ? 1 : 3;
};

export default defineQuiz({
  room: 'slip-where-it-stops',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the shutter and the portcullis to their outlines',
        'Raise the portcullis to its outline, with the shutter back down',
        'Raise the shutter to its outline, with the portcullis back down',
        'Raise the shutter and the portcullis to the same height',
      ],
      // Both loads rise in every option, and in two the portcullis goes on up past where the shutter stops, so that
      // the questions on what the crank does once the shutter is at its stop (as if it had to turn on) do not pick
      // the right one out.
      answer: 0,
      witness: 'The first view shows a green outline above each load; the solve (the purple clutch on the shutter\'s drum, the blue dog on the portcullis\'s, twelve turns the winding way) brings both up into them. The goal is "Raise the shutter and the portcullis to their outlines."',
    },
    {
      id: 'portcullis-side',
      kind: 'perception',
      text: 'As you first face the shaft, where is the iron portcullis?',
      options: ['To the right of the shaft', 'To the left of the shaft', 'Straight behind the shaft', 'On the wall behind you'],
      answer: 0,
      witness: 'The first view, in every version: the iron grille stands in its frame right of the shaft, the wooden shutter in the window on the left.',
      // The player faces the room's -z, so behind it is more z than where it stands, and its right more x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const portcullis = sim.position('portcullis'), shaft = sim.position('shaft');
          if (portcullis[2] > sim.desc.spawn.at[1]) return 3;
          if (Math.abs(portcullis[0] - shaft[0]) < 0.4) return 2;
          return portcullis[0] > shaft[0] ? 0 : 1;
        },
      },
    },
    {
      id: 'lower-drum-load',
      kind: 'wiring',
      text: 'With the blue piece from the table set on top of the lower drum, which load can the crank raise?',
      options: LOADS,
      answer: [1, 0, 0],
      witness: 'The blue dog set on the lower drum, then a left click, and a right click if the left raised nothing (four actions): the portcullis rises 9 cm on the left click in v0; the shutter on the left click in v1 and on the right in v2, the left held back. The lower drum\'s lead sheave stands on the right in v0 and on the left in v1 and v2, so it can be seen too.',
      check: { witness: raiseWitness({ piece: 'dog', drum: 'lower drum' }), read: raisedOption },
    },
    {
      id: 'winding-click',
      kind: 'hidden',
      // The way the crank winds shows in whether a load rises, and a drum's stop at its load's sill in whether the crank
      // sticks. The way is named by what the crank itself does, clockwise seen from above, never by a mouse button: a
      // click pushes the crank where it is clicked (src/play/push.ts), so a button has no one way. Of the upper drum,
      // so that no premise sets one piece on the shutter's drum more than the other.
      text: 'With the blue piece from the table set on top of the upper drum, what happens if you turn the crank one stop clockwise, seen from above?',
      options: [
        'The crank turns, and a load rises',
        'The crank turns, and neither load rises',
        'The crank sticks, and neither load rises',
        'The crank sticks, and a load rises',
      ],
      answer: [2, 2, 0],
      witness: 'The blue dog set on the upper drum, then the crank turned one stop clockwise seen from above, its near side going left (three actions): in v0 and v1 that pays out the cable of that drum\'s load, which rests on its sill, so the drum\'s stop holds it and the dog the crank ("Something is holding it back"), neither load rising; in v2 it winds the portcullis\'s cable in, and the portcullis rises 9 cm as the crank turns. The barrels sit under the drums\' faces, so only the crank shows the way. The way is checked in the simulator: the shaft\'s spin for a click by the handle\'s way (+1, Sim.clickMotion at the crank) points up the shaft, anticlockwise both from straight above and along the line of sight from the spawn at eye height, which looks down on it a little, so clockwise is -1, the way the witness played when the question said "a right click".',
      check: {
        witness: ({ sim }) => [...setOn({ sim, piece: 'dog', drum: 'upper drum' }), { click: 'crank', times: clockwiseFromAbove({ sim }) || -1 }],
        read: ({ sim }) => {
          // The witness's click is the way the question names: clockwise, seen from above and from the spawn.
          if (clockwiseFromAbove({ sim: atStart({ sim: new Sim(sim.desc) }) }) === 0) return -1;
          if (sim.seated('upper gap') !== 'dog') return -1;
          const raised = rose({ sim }), turns = Math.abs(crankTurns({ sim }));
          const loadRose = raised.shutter || raised.portcullis;
          if (turns >= 0.8) return loadRose ? 0 : 1;
          if (turns <= 0.3) return loadRose ? 3 : 2;
          return -1;
        },
      },
    },
    {
      id: 'purple-on-upper',
      kind: 'intervention',
      // No click's way in the premise: only the winding question names one, so that no premise marks a left click as
      // the crank's usual way, which would answer the winding question for v0 and v1.
      text: 'If you set the purple piece from the table on top of the upper drum, which load can the crank then raise?',
      options: LOADS,
      answer: [0, 3, 3],
      witness: 'The purple clutch set on the upper drum, then a left click, and a right click if the left raised nothing (four actions): in v0 the upper drum winds the shutter, which rises 9 cm on the left click; in v1 it winds the portcullis, and the clutch slips under it on the left click and against the drum\'s stop on the right; in v2 the left pays the portcullis\'s cable out and the clutch slips against the stop, and on the right it slips under the portcullis. Neither load leaves its sill in v1 or v2.',
      check: { witness: raiseWitness({ piece: 'clutch', drum: 'upper drum' }), read: raisedOption },
    },
    {
      id: 'purple-at-stop',
      kind: 'hidden',
      text: 'With the purple piece from the table set on the shutter\'s drum, what does the crank do once the shutter reaches its stop?',
      options: AT_STOP,
      answer: 0,
      witness: 'The purple clutch set on the shutter\'s drum, then a Shift-click of five turns the winding way (three actions): the shutter meets its stop after four, and on the fifth the clutch slips, the crank turning on and the shutter held at its stop.',
      check: { witness: atStopWitness({ piece: 'clutch' }), read: ({ sim }) => atStopOption({ sim, piece: 'clutch' }) },
    },
    {
      id: 'blue-at-stop',
      kind: 'hidden',
      text: 'With the blue piece from the table set on the shutter\'s drum, what does the crank do once the shutter reaches its stop?',
      options: AT_STOP,
      answer: 1,
      witness: 'The blue dog set on the shutter\'s drum, then a Shift-click of five turns the winding way (three actions): the shutter meets its stop after four, and the dog, locking the drum to the shaft, holds the crank back there ("Something is holding it back").',
      check: { witness: atStopWitness({ piece: 'dog' }), read: ({ sim }) => atStopOption({ sim, piece: 'dog' }) },
    },
  ],
});
