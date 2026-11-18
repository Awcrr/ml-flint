//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Peg drum and chest's quiz: a drum cranked a hole a click, three rings banded red, yellow and blue, and on each ring two
// arms, one on the front shoulder and one on the back: a coloured arm whose top end rests on a catch on a chest's lid,
// and a grey one joined to nothing. A peg in a hole lifts each arm it passes under, which drops back as it goes on, so
// the lid opens only if the pegs are staggered as the coloured arms stand. The versions change which ring's coloured arm
// rests on the front shoulder, so which arm a peg in a ring's top hole lifts, and on which click, follow the version.

import { add, dot, normalize, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, play, turned, type Motion } from '../quiz.ts';

/** The rings left to right as the player faces the drum (red, yellow, blue), by the room's names for their arms. */
const SIDES = ['left', 'middle', 'right'];
const colouredArm = (ring: number): string => `${SIDES[ring]} follower`;
const greyArm = (ring: number): string => `${SIDES[ring]} spare arm`;

/** A full lift turns an arm 5.4 degrees, which slides a coloured arm's top end (its pin) 6 cm off its catch on the lid
 * and moves a nose 4 cm; an arm turned 3 degrees or more is lifted, one turned under 1.5 back where it rested. */
const LIFTED = 3, DOWN = 1.5;
const lifted = ({ motion, arm }: { motion: Motion; arm: string }): boolean => motion.get(arm)!.degrees >= LIFTED;
/** How far an arm stands turned from where it rested as first found (the arms are built unturned), in degrees. */
const raised = ({ sim, arm }: { sim: Sim; arm: string }): number => Math.abs(turned({ sim, body: arm, axis: [1, 0, 0] }));

/** A ring's top hole as first found: of its eight holes (seats `ring N hole k`), the highest. */
function topHole({ desc, ring }: { desc: RoomDesc; ring: number }): [number, number, number] {
  const holes = desc.seats.filter((seat) => seat.id.startsWith(`ring ${ring + 1} hole `));
  return holes.reduce((best, seat) => (seat.at[1] > best.at[1] ? seat : best)).at;
}

/** A peg (peg 1, 2 or 3 for the red, yellow or blue ring), taken from the table and set down as it stood there in that
 * ring's top hole, which takes it so. */
const pegInTop = ({ desc, ring }: { desc: RoomDesc; ring: number }): SolutionStep[] => [
  { take: `peg ${ring + 1}` }, { put: `peg ${ring + 1}`, at: topHole({ desc, ring }) },
];

/** Which side of the drum the player stands, as first placed (spawn): +1 where that is +z of the drum's axis. */
const playerSide = ({ desc }: { desc: RoomDesc }): number => Math.sign(desc.spawn.at[1] - desc.bodies.find((body) => body.id === 'drum')!.at[2]);

/** Whether the top of the drum went toward the player over a witness (the drum is built unturned, its top up). */
const topToward = ({ sim }: { sim: Sim }): boolean => rotate(sim.rotation('drum'), [0, 1, 0])[2] * playerSide({ desc: sim.desc }) > 0;

/** The crank's knob as first found, in the world: src/view/handles.ts draws it 0.085 m out from the hub along the
 * handle's normal (out of the drum's left end) and 0.135 m along the crank's arm, which stands straight up in the first
 * view, so the knob is at the top of the crank. */
function knobSpot({ sim }: { sim: Sim }): Vec3 {
  const crank = sim.handle('crank');
  const onDrum = add(crank.at, add(scale(normalize(crank.normal), 0.085), [0, 0.135, 0]));
  return add(sim.position(crank.body), rotate(sim.rotation(crank.body), onDrum));
}

/**
 * The way of a click on the crank, in Sim.click's terms (+1, the handle's own way, or -1), that swings its knob toward
 * the player from where it first stands (the spawn, at eye height), on the room as first found: by the knob's velocity
 * for a click by the handle's way (Sim.clickMotion) against the line of sight from the eye to the knob, along which it
 * moves plainly (cos 0.86 from the spawn, past push.ts's SIGHT_SQUARE), so that a push on the knob sends it away.
 */
function knobTowardWay({ sim }: { sim: Sim }): 1 | -1 {
  const start = atStart({ sim: new Sim(sim.desc) });
  const knob = knobSpot({ sim: start });
  const velocity = start.clickMotion({ handleId: start.handle('crank').id, at: knob })?.velocity;
  if (!velocity) throw new Error('the crank\'s knob does not move with it');
  const eye: Vec3 = [start.desc.spawn.at[0], EYE, start.desc.spawn.at[1]];
  const toward = -dot(normalize(velocity), normalize(sub(knob, eye)));
  if (Math.abs(toward) < SIGHT_SQUARE) throw new Error(`the crank's knob moves across the line of sight (cos ${toward.toFixed(2)})`);
  return toward > 0 ? 1 : -1;
}

/** Which of crank-click's options a turn of the drum is, in degrees: 0 a sixteenth of a turn (half a hole round, 22.5),
 * 1 an eighth (one hole round, 45), 2 a quarter (90), 3 a half (180), -1 none of them. */
function turnOption({ degrees }: { degrees: number }): number {
  if (degrees >= 11.25 && degrees < 33.75) return 0;
  if (degrees >= 33.75 && degrees < 67.5) return 1;
  if (degrees >= 67.5 && degrees < 135) return 2;
  return degrees >= 135 && degrees < 270 ? 3 : -1;
}

/** The red ring's hole that faces the player on the front of the drum: of its holes, the one nearest the player in
 * plan (a little below the drum's axis, pointing out toward the room). */
function frontHole({ desc }: { desc: RoomDesc }): RoomDesc['seats'][number] {
  const holes = desc.seats.filter((seat) => seat.id.startsWith('ring 1 hole '));
  const side = playerSide({ desc });
  return holes.reduce((best, seat) => (seat.at[2] * side > best.at[2] * side ? seat : best));
}

/** Which of the perception question's colours a colour like '#b077bb' is, by its hue, saturation and lightness: 0
 * purple, 1 green, 2 orange, 3 white, -1 none of them. */
function colourOption({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
  if (saturation < 0.15) return lightness > 0.8 ? 3 : -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue >= 260 && hue <= 330) return 0;
  if (hue >= 75 && hue <= 165) return 1;
  return hue >= 15 && hue <= 45 ? 2 : -1;
}

export default defineQuiz({
  room: 'staggered-pegs',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option swings the lid up and ends there, none with a step after it, so that a goal with nothing more to
      // do (which, as the plainest, would pick out a lone such option against shutting it again, filling it or
      // emptying it) picks none out; they differ in how far it swings, which the outline in the first view shows.
      options: [
        'Swing the chest\'s lid up until it stands upright',
        'Swing the chest\'s lid up until it lies back flat',
        'Swing the chest\'s lid up until it is raised halfway',
        'Swing the chest\'s lid up until it leans far back',
      ],
      answer: 0,
      witness: 'The first view: the pale green outline of the lid alone stands upright over the chest, not raised halfway, nor leaning or lying back. The solve: with a peg a hole before each coloured arm\'s nose and one click, all three arms lift at once, the weights on the lid\'s back swing it up 95 degrees against its stop into the outline, and balloons fall at once. The goal is "Swing the chest lid open onto its outline."',
    },
    {
      id: 'peg-colour',
      kind: 'perception',
      // No option is a colour that the other questions name (the rings' red, yellow and blue, the grey arms), so that
      // the one colour named nowhere else does not pick itself out.
      text: 'What colour are the pegs on the small table?',
      options: ['Purple', 'Green', 'Orange', 'White'],
      answer: 0,
      witness: 'The first view, in every version: three purple pegs, ball heads up, on the small table at the right (the orchard palette\'s fifth accent, #b077bb).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const peg = sim.desc.bodies.find((body) => body.id === 'peg 1')!;
          const colour = peg.parts[0].color;
          if (colour === undefined) return -1;
          return colourOption({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
        },
      },
    },
    {
      id: 'crank-click',
      kind: 'wiring',
      // How far, not which way: a click pushes the crank at the spot clicked (src/play/push.ts), so which way the drum
      // rolls is where on the crank the click is, and the crank, on the drum's own axle, would tell it if named. A
      // sixteenth stands below the right eighth, so that the other questions' talk of stops, read as small steps and so
      // as the smallest option, picks none out.
      text: 'What does one click of the crank do to the drum?',
      options: [
        'Turns it a sixteenth of a turn',
        'Turns it an eighth of a turn',
        'Turns it a quarter of a turn',
        'Turns it half a turn',
      ],
      answer: 1,
      witness: 'One click of the crank, either way (one action): the drum turns an eighth of a turn (45 degrees, one hole round), the crank\'s arm and knob with it, the next hole coming to where the last stood (not half a hole round, a sixteenth), the same either way and in every version. The check works it its handle\'s way on the room as first found and the other way on a fresh one (a reset and a click more), by the crank\'s joint, and gives the answer only where the two agree.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // By the crank's joint, which counts whole turns, from where it stands in the room as first found.
          const joint = sim.handle('crank').joint;
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const start = fresh.jointPosition(joint);
          const handleWay = turnOption({ degrees: (Math.abs(sim.jointPosition(joint) - start) * 180) / Math.PI });
          play({ sim: fresh, steps: [{ click: 'crank', times: -1 }] });
          const otherWay = turnOption({ degrees: (Math.abs(fresh.jointPosition(joint) - start) * 180) / Math.PI });
          return handleWay === otherWay ? handleWay : -1;
        },
      },
    },
    {
      id: 'red-top-right-click',
      kind: 'intervention',
      // Away, where the yellow ring's question asks the way and the blue ring's turns it toward, so that the others'
      // ways, by which this one's and the blue one's could be taken as both toward and so the yellow one's as the
      // other, tell nothing. It asks what the arms do, not which arm lifts, which would say one does; and away, the arm
      // of the ring's own colour, the pick by colour alone, lifts in v1 and v2 but not in v0.
      text: 'If you set a peg in the red ring\'s top hole, then turn the crank one stop, its knob swinging away from you, what do that ring\'s arms do?',
      options: ['Only the red one lifts', 'Only the grey one lifts', 'Both of them lift', 'Neither of them lifts'],
      answer: [1, 0, 0],
      witness: 'A peg set as it stood in the red ring\'s top hole, then the crank turned one stop, its knob (at its top) swinging away from the player (three actions): the peg rides back from the top under the arm on the drum\'s back shoulder, which lifts 5 degrees. That is the grey arm in v0, where the red arm rests on the front shoulder, and the red arm in v1 and v2, where it rests on the back, its top end sliding 6 cm off its catch. The way is checked in the simulator: Sim.clickMotion at the knob, for the handle\'s own way (+1), moves it away along the line of sight from the spawn\'s eye (cos 0.86), so the witness clicks +1, and the read finds the drum\'s top turned away from the player.',
      check: {
        witness: ({ sim }) => [...pegInTop({ desc: sim.desc, ring: 0 }), { click: 'crank', times: -knobTowardWay({ sim }) }],
        read: ({ sim, motion }) => {
          if (topToward({ sim })) return -1;
          const red = lifted({ motion, arm: colouredArm(0) }), grey = lifted({ motion, arm: greyArm(0) });
          if (red && grey) return 2;
          if (red) return 0;
          return grey ? 1 : 3;
        },
      },
    },
    {
      id: 'yellow-which-click',
      kind: 'wiring',
      text: 'Which way of turning the crank one stop carries a peg in the yellow ring\'s top hole round under the yellow arm?',
      options: ['Its knob swinging away from you', 'Its knob swinging toward you', 'Either way: one stop each does it', 'Neither: no one stop brings it there'],
      answer: [0, 1, 0],
      witness: 'A peg set as it stood in the yellow ring\'s top hole, the crank turned one stop with its knob (at its top) swinging away from the player, then two stops back, the knob coming toward the player (four actions): the first stop carries the peg under the arm on the back shoulder, the two back over the top under the one on the front. The yellow arm lifts on the first in v0 and v2, where it rests on the back shoulder, and on the two back in v1, where it rests on the front. The way is checked in the simulator: Sim.clickMotion at the knob, for the handle\'s own way (+1), moves it away along the line of sight from the spawn\'s eye (cos 0.86), and the read finds the drum\'s top turned away after the first stop and toward the player after the two back.',
      check: {
        witness: ({ sim }) => [...pegInTop({ desc: sim.desc, ring: 1 }), { click: 'crank', times: -knobTowardWay({ sim }) }],
        read: ({ sim, motion }) => {
          if (topToward({ sim })) return -1;
          const byAway = lifted({ motion, arm: colouredArm(1) });
          play({ sim, steps: [{ click: 'crank', times: 2 * knobTowardWay({ sim }) }] });
          if (!topToward({ sim })) return -1;
          const byToward = raised({ sim, arm: colouredArm(1) }) >= LIFTED;
          if (byAway && byToward) return 2;
          if (byAway) return 0;
          return byToward ? 1 : 3;
        },
      },
    },
    {
      id: 'blue-top-two-right-clicks',
      kind: 'intervention',
      // Whether the blue arm lifts at all follows the version, so that a lifted arm dropping back, which a cam
      // follower's habits tell, picks out the right option in one version only. The options speak of the blue arm alone,
      // so that they say nothing of how many arms a click lifts, which the red ring's question asks.
      text: 'If you set a peg in the blue ring\'s top hole, then turn the crank two stops, its knob swinging toward you, what does the blue arm do?',
      options: [
        'It lifts on the first click, and drops back on the second',
        'It lifts on the first click, and is still up after the second',
        'It stays down on the first click, and lifts on the second',
        'It stays down on the first click, and on the second too',
      ],
      answer: [3, 3, 0],
      witness: 'A peg set as it stood in the blue ring\'s top hole, then the crank turned two stops, a click each, its knob (at its top) swinging toward the player (four actions): the first carries the peg forward over the top under the arm on the drum\'s front shoulder, which lifts 5 degrees, and the second carries it on, and that arm drops back onto the drum; nothing holds an arm up, which is why pegs in a row lift the coloured arms one after another and the lid stays shut. The arm on the front shoulder is the blue one in v2, its top end sliding 6 cm off its catch and back, and the grey one in v0 and v1, where the blue arm rests on the back and stays down through both clicks. The way is checked in the simulator: Sim.clickMotion at the knob, for the handle\'s own way (+1), moves it away along the line of sight from the spawn\'s eye (cos 0.86), so the witness clicks -1 twice, and the read finds the drum\'s top turned toward the player.',
      check: {
        witness: ({ sim }) => [...pegInTop({ desc: sim.desc, ring: 2 }), { click: 'crank', times: knobTowardWay({ sim }) }],
        read: ({ sim, motion }) => {
          // Up at 3 degrees or more, down under 1.5; between, neither (a full lift is 5.4, a rest 0).
          const state = (degrees: number): 'up' | 'down' | undefined => (degrees >= LIFTED ? 'up' : degrees < DOWN ? 'down' : undefined);
          const first = state(motion.get(colouredArm(2))!.degrees);
          play({ sim, steps: [{ click: 'crank', times: knobTowardWay({ sim }) }] });
          const second = state(raised({ sim, arm: colouredArm(2) }));
          if (!first || !second || !topToward({ sim })) return -1;
          if (first === 'up') return second === 'down' ? 0 : 1;
          return second === 'up' ? 2 : 3;
        },
      },
    },
    {
      id: 'peg-upright-front',
      kind: 'hidden',
      // Two options in which the peg does not go in and two in which the room turns or moves it to a hole that fits, so
      // that a peg having to point out of its hole picks none out; the room's own way with a peg that does not fit
      // (refusing it, or sending it to another hole) decides.
      text: 'If you take a peg from the table and set it at the hole facing you on the drum\'s front, what happens?',
      options: [
        'It will not go in, and stays in your hand',
        'It turns itself to point out of the hole, and goes in',
        'It slips into the next hole down instead',
        'It drops past the drum and falls to the floor',
      ],
      answer: 0,
      witness: 'A peg taken and set down as it stood, head up, at the red ring\'s hole facing the player on the front of the drum (two actions): it is refused ("It goes in there turned another way") and stays in the hand, the same in every version. A peg goes in a hole only pointing straight out of it, head out, which is nearly upright only in the top hole, so the peg for the coloured arm on the front shoulder, which every version\'s solution sets in this hole of its ring, has to be tipped over toward the room first.',
      check: {
        witness: ({ sim }) => [{ take: 'peg 1' }, { put: 'peg 1', at: frontHole({ desc: sim.desc }).at }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(1)) return sim.held() === 'peg 1' ? 0 : -1;
          const seat = sim.desc.seats.find((candidate) => sim.seated(candidate.id) === 'peg 1');
          if (seat) return seat.id === frontHole({ desc: sim.desc }).id ? 1 : 2;
          return sim.position('peg 1')[1] < 0.3 ? 3 : -1;
        },
      },
    },
  ],
});
