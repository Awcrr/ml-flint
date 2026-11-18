//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Clockwork figure's quiz: a clockwork figure behind six levers with six knobs, and the player's six levers, the same
// knobs in another order, working a glass-topped lock whose brass ball waits at the first of four gates before a chest.
// Let go by its catch, the figure pulls four of its levers in turn; the crux is to pull the levers with its knobs in its
// order, wherever they stand, since a lever out of turn drops the ball. The versions change the player's row and the
// figure's order, so the knobs it pulls first and last and the lever that lets the ball on follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import { atStart, defineQuiz } from '../quiz.ts';

/** How far a lever must turn (radians) to count as pulled: over half its 25 degrees, its knob 7 cm or more aside. */
const PULLED = 0.25;
/** How long a figure's show is watched after the click that starts it, seconds: it runs 9.7 s to rest. */
const SHOW_SECONDS = 14;

/** The hue (degrees) and saturation (0 to 1, the spread of the channels over the largest) of a colour like '#3a9c58'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

/** The colour word a hue reads as, of those the knobs and the figure's coat show, or null for one that is none. */
function colourWord({ color }: { color: string }): string | null {
  const { hue, saturation } = hueOf({ color });
  if (saturation < 0.3) return null;
  if (hue < 15 || hue >= 330) return 'red';
  if (hue < 38) return 'orange';
  if (hue < 70) return 'yellow';
  if (hue >= 90 && hue < 170) return 'green';
  if (hue >= 190 && hue < 250) return 'blue';
  return hue >= 250 ? 'purple' : null;
}

/** The colour word of a lever's knob, as the room builds it: the most saturated colour among the lever's parts (its
 * stem is iron grey). */
function knobColour({ desc, lever }: { desc: RoomDesc; lever: string }): string | null {
  const colours = desc.bodies.find((body) => body.id === lever)!.parts
    .flatMap((part) => (typeof part.color === 'string' && part.color.startsWith('#') ? [part.color] : []));
  if (!colours.length) return null;
  const knob = colours.reduce((best, color) => (hueOf({ color }).saturation > hueOf({ color: best }).saturation ? color : best));
  return colourWord({ color: knob });
}

/** The option that names a colour word ("The green cross" for green), or -1. */
const optionOfColour = ({ options, colour }: { options: string[]; colour: string | null }): number =>
  (colour === null ? -1 : options.findIndex((option) => option.toLowerCase().includes(colour)));

/** The joint a body turns on, by the body. */
const jointOf = ({ desc, body }: { desc: RoomDesc; body: string }): string => desc.joints.find((joint) => joint.b === body)!.id;

/** The figure's levers, by body. */
const figureLevers = ({ desc }: { desc: RoomDesc }): string[] =>
  desc.bodies.filter((body) => /^figure lever \d$/.test(body.id)).map((body) => body.id);

/** The player's levers, left to right as the player faces the figure (the room's -z, so rising x). */
const playerLevers = ({ desc }: { desc: RoomDesc }): string[] =>
  desc.bodies.filter((body) => /^lever \d$/.test(body.id)).sort((left, right) => left.at[0] - right.at[0]).map((body) => body.id);

/**
 * The figure's levers in the order it pulls them after one click on a handle (a left click, +1, unless `way` says), on
 * a fresh room watched step by step for SHOW_SECONDS, as a play's frames follow the show: a check's witness is played
 * through to rest before its read, and the figure is back at rest by then, every lever let go.
 */
function pullsAfterClick({ desc, handle, way = 1, seconds = SHOW_SECONDS }: { desc: RoomDesc; handle: string; way?: 1 | -1; seconds?: number }): string[] {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle(handle).id, way, 1).ok) return [];
  const clickedAt = sim.time;
  const levers = figureLevers({ desc }).map((lever) => ({ lever, joint: jointOf({ desc, body: lever }) }));
  const pulled: string[] = [];
  while (sim.time - clickedAt < seconds) {
    sim.step();
    for (const { lever, joint } of levers) {
      if (!pulled.includes(lever) && Math.abs(sim.jointPosition(joint)) > PULLED) pulled.push(lever);
    }
  }
  return pulled;
}

/** Where a body was built, before anything moved it. */
const builtAt = ({ sim, body }: { sim: Sim; body: string }) => sim.desc.bodies.find((candidate) => candidate.id === body)!.at;

/**
 * What the brass ball has done, as BALL's options: rolled on past the gate it waited at and stopped short of the next,
 * rolled on past the last gate (into the chest), dropped below the channel's floor into a pit, or stayed where it was;
 * -1 for anything else.
 */
const BALL = [
  'It rolls on and stops at the next gate',
  'It rolls on past all the gates to the end',
  'It drops through the floor of its channel',
  'It stays where it is, against its gate',
];
function ballOption({ sim }: { sim: Sim }): number {
  const start = builtAt({ sim, body: 'ball' }), now = sim.position('ball');
  const gateAt = (gate: number): number => builtAt({ sim, body: `gate ${gate}` })[0];
  if (now[1] < start[1] - 0.03) return 2;
  if (Math.hypot(now[0] - start[0], now[1] - start[1], now[2] - start[2]) < 0.03) return 3;
  if (now[0] > gateAt(4)) return 1;
  return now[0] > gateAt(1) && now[0] < gateAt(2) ? 0 : -1;
}

/** Whether a lever, pulled first on a fresh room, lets the ball on past the gate it waits at. */
function letsBallOn({ desc, lever }: { desc: RoomDesc; lever: string }): boolean {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle(lever).id, 1, 1).ok) return false;
  sim.settle(12);
  return ballOption({ sim }) === 0;
}

/** The player's lever with the knob the figure pulls first: the move a player who copies the figure by knob makes. */
function leverForFirstPull({ desc }: { desc: RoomDesc }): string | null {
  const [first] = pullsAfterClick({ desc, handle: 'catch' });
  if (!first) return null;
  const colour = knobColour({ desc, lever: first });
  const matching = playerLevers({ desc }).filter((lever) => knobColour({ desc, lever }) === colour);
  return matching.length === 1 ? matching[0] : null;
}

/** The knobs the first-pull and last-pull questions offer, the same five for both: with a list each, the two knobs both
 * lists held stood out as the first and the last. The blue ring keeps every colour the coat question offers a knob's
 * colour too. */
const PULLED_KNOBS = ['The green cross', 'The purple disc', 'The red ball', 'The yellow cone', 'The blue ring'];
const PLACES = ['The first', 'The second', 'The third', 'The fourth', 'The fifth'];

export default defineQuiz({
  room: 'clockwork-figure',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Open the chest at the right end of the bench',
        'Get the brass ball into the chest, its lid still shut',
        'Make the figure pull every one of its six levers',
        'Leave all six of your levers standing pulled',
      ],
      answer: 0,
      witness: 'The solve: the catch clicked, the four levers with the figure\'s knobs pulled in its order, the ball rolls into the chest and draws its bolt, and the lid clicked open; the room is solved when the lid opens, not when the ball comes in. The goal is "Open the chest."',
    },
    {
      id: 'coat-colour',
      kind: 'perception',
      text: 'What colour is the front of the figure\'s coat?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the figure sits behind its levers in a blue coat with brass buttons down its front, red sleeves and a red cap.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const coat = sim.desc.bodies.find((body) => body.id === 'figure')!.parts.find((part) => part.shape.kind === 'hull');
          const colour = typeof coat?.color === 'string' ? colourWord({ color: coat.color }) : null;
          return ['blue', 'red', 'green', 'yellow'].indexOf(colour ?? '');
        },
      },
    },
    {
      id: 'what-starts-figure',
      kind: 'hidden',
      text: 'Must the figure be wound up before it will go?',
      options: [
        'No: a click on the upright handle by the crank starts it',
        'Yes: turn the crank, then click the upright handle by it',
        'Yes: turn the crank, and it starts as soon as you stop',
        'No: a pull on any one of your own six levers starts it',
      ],
      answer: 0,
      witness: 'The figure starts wound, held by its catch: one click on the catch (the upright handle at the right end of its case, beside the crank), before the crank is touched, and it reaches out and pulls its levers in turn. The crank clicked first instead (a reset and one action more) leaves the figure still, as a lever of the player\'s does: left-clicked it turns alone, the drum already wound; right-clicked it runs the drum down, the weight sinking, with the figure held still by the set catch.',
      check: {
        witness: [{ click: 'catch', times: 1 }],
        read: ({ sim }) => {
          if (!pullsAfterClick({ desc: sim.desc, handle: 'catch' }).length) return -1;
          // A guard on the one right answer, not the player's witness: neither the crank, either way, nor any lever of the
          // player's sets the figure going (a lever is watched 3 s, past the 1.5 s at which a show's first pull holds).
          if (([1, -1] as const).some((way) => pullsAfterClick({ desc: sim.desc, handle: 'crank', way }).length)) return -1;
          if (playerLevers({ desc: sim.desc }).some((lever) => pullsAfterClick({ desc: sim.desc, handle: lever, seconds: 3 }).length)) return -1;
          return 0;
        },
      },
    },
    {
      id: 'first-pull',
      kind: 'intervention',
      text: 'If you set the figure going, which knob is on the first lever it pulls?',
      options: PULLED_KNOBS,
      answer: [0, 1, 2],
      witness: 'Click the catch (one action): 1.5 s on, a white glove holds the first lever pulled back, the green cross in v0, the purple disc in v1, the red ball in v2.',
      check: {
        witness: [{ click: 'catch', times: 1 }],
        read: ({ sim }) => {
          const [first] = pullsAfterClick({ desc: sim.desc, handle: 'catch' });
          return first ? optionOfColour({ options: PULLED_KNOBS, colour: knobColour({ desc: sim.desc, lever: first }) }) : -1;
        },
      },
    },
    {
      id: 'last-pull',
      kind: 'intervention',
      text: 'If you set the figure going, which knob is on the last lever it pulls?',
      options: PULLED_KNOBS,
      answer: [1, 2, 3],
      witness: 'Click the catch (one action): the fourth and last pull, 8.3 s on, is of the purple disc in v0, the red ball in v1, the yellow cone in v2; then the figure stands still.',
      check: {
        witness: [{ click: 'catch', times: 1 }],
        read: ({ sim }) => {
          const pulls = pullsAfterClick({ desc: sim.desc, handle: 'catch' });
          return pulls.length ? optionOfColour({ options: PULLED_KNOBS, colour: knobColour({ desc: sim.desc, lever: pulls[pulls.length - 1] }) }) : -1;
        },
      },
    },
    {
      id: 'gate-lever',
      kind: 'wiring',
      text: 'Counting from your left, which of your levers lifts the gate that holds the brass ball under the glass?',
      options: PLACES,
      answer: [2, 1, 3],
      witness: 'Pull the lever with the knob the figure pulls first (one action; two with the catch to see which): the first gate rises and the ball rolls on to the second. It is the third lever in v0 (the cross), the second in v1 (the disc), the fourth in v2 (the ball); a lever in the figure\'s place, straight across or mirrored, drops the ball instead.',
      check: {
        witness: ({ sim }) => [{ click: leverForFirstPull({ desc: sim.desc }) ?? 'lever 1', times: 1 }],
        read: ({ sim }) => {
          if (ballOption({ sim }) !== 0) return -1;
          const levers = playerLevers({ desc: sim.desc });
          const pulled = levers.filter((lever) => Math.abs(sim.jointPosition(jointOf({ desc: sim.desc, body: lever }))) > PULLED);
          if (pulled.length !== 1) return -1;
          // A guard on the one right answer, not the player's witness: no other lever, pulled first, lets the ball on.
          if (levers.some((lever) => lever !== pulled[0] && letsBallOn({ desc: sim.desc, lever }))) return -1;
          const place = levers.indexOf(pulled[0]);
          return place < PLACES.length ? place : -1;
        },
      },
    },
    {
      id: 'fifth-lever-first',
      kind: 'intervention',
      text: 'If you pull your fifth lever from the left before any other, what does the brass ball under the glass do?',
      options: BALL,
      answer: 2,
      witness: 'Pull the fifth lever from the left (one action): the copy by place of the figure\'s first pull, straight across in v0 (the ring, for its cross) and mirrored in v2 (the cone, for its ball); in v1 the ring, its third. In every version it is out of turn: the trap under the ball opens and the ball drops into the pit below the channel. Asked of the fifth, a lever never the right first one, so that naming it does not point to an answer of the gate-lever question.',
      check: {
        witness: ({ sim }) => [{ click: playerLevers({ desc: sim.desc })[4], times: 1 }],
        read: ballOption,
      },
    },
  ],
});
