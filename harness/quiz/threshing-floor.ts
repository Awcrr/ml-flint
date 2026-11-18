//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Threshing floor's quiz: a stone floor of five squares by four, a fixed bale in its front left corner that a cord from a
// flint lock lights, six bales on other squares, a haystack with a sack hung over it on a rope that its fire burns, and
// an iron basket of logs past the back right corner. The crux is that fire passes from a burning bale to a bale on any
// of the eight squares round it, corners too, and never across an empty square. The versions move the haystack and the
// bales, so how far the fire goes with a bale held back, and how many bales stand round the haystack, follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

/** The spacing of the floor's squares, middle to middle, in metres (PITCH in src/rooms/threshing-floor.ts). */
const PITCH = 0.24;
/** The fixed bale in the floor's front left corner, where the lock's cord ends. */
const CORNER_BALE = 'start pile';
/** A strike: the cock, the lock's left arm, clicked once. */
const STRIKE: SolutionStep = { click: 'cock', times: 1 };

type Square = [number, number];

/** Whether a body has caught: alight now, or burnt out. */
const caught = ({ sim, body }: { sim: Sim; body: string }): boolean => sim.alight(body) || sim.burnt(body);

/** The six bales a player can take. */
const balesOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.filter((body) => body.id.startsWith('bale ')).map((body) => body.id);

/** Each straw body's square on the floor as the room was first found, [column, row], counted from the corner bale:
 * columns to the right, rows back from the player (the room's -z). */
function squaresAtStart({ desc }: { desc: RoomDesc }): Map<string, Square> {
  const fresh = atStart({ sim: new Sim(desc) });
  const corner = fresh.position(CORNER_BALE);
  const straw = [CORNER_BALE, 'haystack', ...balesOf({ sim: fresh })];
  return new Map(straw.map((body) => {
    const at = fresh.position(body);
    return [body, [Math.round((at[0] - corner[0]) / PITCH), Math.round((corner[2] - at[2]) / PITCH)]];
  }));
}

/** The straw on the squares round a body's square as first found: beside it (sharing a side) or at its corners. */
function neighboursOf({ squares, body }: { squares: Map<string, Square>; body: string }): { beside: string[]; corners: string[] } {
  const [column, row] = squares.get(body)!;
  const beside: string[] = [], corners: string[] = [];
  for (const [other, [otherColumn, otherRow]] of squares) {
    const across = Math.abs(otherColumn - column), back = Math.abs(otherRow - row);
    if (other === body || across > 1 || back > 1) continue;
    (across + back === 1 ? beside : corners).push(other);
  }
  return { beside, corners };
}

/**
 * Whether fire passed from a bale to one at its corner, as the room was played: a bale with no straw on the four squares
 * beside it, and some at its corners, caught. True or false where there is such a bale, null where there is none.
 */
function firePassedAtCorners({ sim }: { sim: Sim }): boolean | null {
  const squares = squaresAtStart({ desc: sim.desc });
  const cornerOnly = balesOf({ sim }).filter((bale) => {
    const { beside, corners } = neighboursOf({ squares, body: bale });
    return beside.length === 0 && corners.length > 0;
  });
  if (!cornerOnly.length) return null;
  return cornerOnly.some((bale) => caught({ sim, body: bale }));
}

/** The one bale nearest a body as first found (on the floor's plane); throws where two are about as near. */
function nearestBale({ sim, to }: { sim: Sim; to: string }): string {
  const anchor = sim.position(to);
  const byDistance = balesOf({ sim })
    .filter((bale) => bale !== to)
    .map((bale) => ({ bale, distance: Math.hypot(sim.position(bale)[0] - anchor[0], sim.position(bale)[2] - anchor[2]) }))
    .sort((first, second) => first.distance - second.distance);
  if (byDistance[1].distance < 1.2 * byDistance[0].distance) throw new Error(`two bales about as near ${to}`);
  return byDistance[0].bale;
}

// What a strike's fire reaches, as frames show it: the haystack under the sack (its fire burns the sack's rope) and the
// logs in the iron basket.
const FIRE = [
  'Both the haystack and the logs in the basket catch fire',
  'The haystack catches fire, but not the logs in the basket',
  'The logs in the basket catch fire, but not the haystack',
  'Neither the haystack nor the logs in the basket catch fire',
];
const fireOption = ({ sim }: { sim: Sim }): number => {
  if (!caught({ sim, body: CORNER_BALE })) return -1;
  const haystack = caught({ sim, body: 'haystack' }), basket = caught({ sim, body: 'beacon' });
  if (haystack) return basket ? 0 : 1;
  return basket ? 2 : 3;
};

/** Whether one click on an arm of the lock, on a fresh room, sets the corner bale alight. */
const armLights = ({ desc, arm }: { desc: RoomDesc; arm: 'cock' | 'frizzen' }): boolean => {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ click: arm, times: 1 }] });
  return caught({ sim, body: CORNER_BALE });
};

/** How far the right arm (the frizzen) stands turned, in degrees, from where it stood as first found (`asFound`). */
const frizzenTurn = ({ sim, asFound }: { sim: Sim; asFound: number }): number =>
  Math.abs(turned({ sim, body: 'frizzen', axis: [0, 0, 1] }) - asFound);

/** Where the right arm stands as first found, in degrees about the room's z axis. */
const frizzenAsFound = ({ desc }: { desc: RoomDesc }): number => turned({ sim: atStart({ sim: new Sim(desc) }), body: 'frizzen', axis: [0, 0, 1] });

/** The most the right arm turns over one click on it (degrees), on a fresh room watched step by step for 4 s: an arm that
 * tipped over and sprang back rests where it began, which a witness played through to rest cannot tell from one that
 * never moved. */
function frizzenSwing({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const asFound = turned({ sim, body: 'frizzen', axis: [0, 0, 1] });
  if (!sim.click(sim.handle('frizzen').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, frizzenTurn({ sim, asFound }));
  }
  return most;
}

// What one click on the right arm does: it tips over and stays or springs back, and the straw catches or not. Two
// outcomes by two, so that neither "it makes fire" nor "the obvious first click fails" picks one out. The lock is named
// as it looks in every question (two metal arms on the stand left of the floor), never as a flint lock, a word that tells
// a reader the left arm is the cock that strikes and the right its steel.
const RIGHT_ARM = [
  'It tips over and stays there, and nothing catches fire',
  'It tips over and springs back, and nothing catches fire',
  'It tips over and stays there, and the straw catches fire',
  'It tips over and springs back, and the straw catches fire',
];
const rightArmOption = ({ sim }: { sim: Sim }): number => {
  const lit = caught({ sim, body: CORNER_BALE });
  const stays = frizzenTurn({ sim, asFound: frizzenAsFound({ desc: sim.desc }) }) >= 45;
  if (!stays && frizzenSwing({ desc: sim.desc }) < 45) return -1;
  return (lit ? 2 : 0) + (stays ? 0 : 1);
};

export default defineQuiz({
  room: 'threshing-floor',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lights the logs, so that "an iron fire basket is the thing to light" picks none out, and every one
      // keeps something from the fire, so that "a fire room's goal spares what the fire threatens" picks none out
      // either: the sack and the tall post it hangs from, both named nowhere else in the quiz, and two lots of bales that
      // the other questions' fire, running from bale to bale, does not rule out (set against "bring the sack down" and
      // two bale halves those questions rule out, "keep the sack hanging" would be picked).
      options: [
        'Light the logs in the basket, and keep the sack hanging',
        'Light the logs in the basket, and keep the tall post standing',
        'Light the logs in the basket, and keep the bales you take unburnt',
        'Light the logs in the basket, and keep the back right bale unburnt',
      ],
      answer: 0,
      witness: 'The solve: the bales moved into a line from the corner bale to the back right corner with none round the haystack, then the strike; the logs catch, the sack stays in its outline, and the room opens once the floor\'s fire is out, the bales taken and the back right one burnt. Striking as found lights the logs, takes no bale and leaves the tall post standing (it never burns), drops the sack, and the room stays shut. The goal is "Light the beacon, and leave the sack hanging over the haystack."',
    },
    {
      id: 'floor-columns',
      kind: 'perception',
      text: 'How many squares across, left to right, has the stone floor?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: 2,
      witness: 'The first view, in every version: the stone floor marked in darker squares, five across and four deep, bales on some.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const middles = [...sim.desc.seats.map((seat) => seat.at[0]), sim.position(CORNER_BALE)[0], sim.position('haystack')[0]];
          return new Set(middles.map((x) => Math.round(x * 100))).size - 3;
        },
      },
    },
    {
      id: 'which-arm-lights',
      kind: 'wiring',
      text: 'Which of the two metal arms on the stand left of the floor, clicked once, sets the straw alight?',
      options: ['The left arm', 'The right arm', 'Either arm', 'Neither arm'],
      answer: 0,
      witness: 'Click the left arm (the cock, leaning left, a flint in its jaws, its top out of the first view) once: it swings over and strikes, the tinder in the pan catches, and the cord carries the fire to the bale in the floor\'s front left corner 2.3 s later. Reset, and click the right arm (the frizzen, upright over the pan, its grip in the first view): it tips over and stays, lighting nothing. Three actions. Tipped over first, it leaves a strike of the left arm lighting nothing too.',
      check: {
        witness: [STRIKE],
        read: ({ sim }) => {
          const left = caught({ sim, body: CORNER_BALE }), right = armLights({ desc: sim.desc, arm: 'frizzen' });
          if (left) return right ? 2 : 0;
          return right ? 1 : 3;
        },
      },
    },
    {
      id: 'right-arm-click',
      kind: 'intervention',
      text: 'If you click the right-hand metal arm on the stand left of the floor once, what happens?',
      options: RIGHT_ARM,
      answer: 0,
      witness: 'Click the right arm (the frizzen, upright over the pan, the one grip on the lock in the first view, so the obvious first click here) once (one action): it tips 80 degrees over, off the pan, and stays there, a toggle; nothing catches. A right click brings it back. Struck while it is over, the left arm lights nothing. Asked of the right arm alone, since the left arm\'s click is which-arm-lights\' witness.',
      check: { witness: [{ click: 'frizzen', times: 1 }], read: rightArmOption },
    },
    {
      id: 'hold-corner-neighbour',
      kind: 'intervention',
      text: 'If you take away the bale nearest the one in the floor\'s front left corner, then light the corner one, what catches fire?',
      options: FIRE,
      answer: [0, 0, 3],
      witness: 'Take the bale beside the corner bale (it stays in the hand) and strike, which lights the corner one through the cord (two actions). In v0 and v1 a bale stands at the corner bale\'s back right corner too, and the fire passes to it and on over the floor to the haystack and the logs; in v2 none does, and only the corner bale burns.',
      check: {
        witness: ({ sim }) => [{ take: nearestBale({ sim, to: CORNER_BALE }) }, STRIKE],
        read: fireOption,
      },
    },
    {
      id: 'bales-round-haystack',
      kind: 'hidden',
      text: 'How many bales stand near enough to the haystack for their flames to reach it?',
      options: ['None', 'One', 'Two', 'Three', 'Four'],
      answer: [3, 3, 2],
      witness: 'Strike as found (one action), and count: a bale with no bale beside it catches from one at its corner (the bale in the back right corner in v0 and v1, the one at the back left corner of the bale left of the haystack in v2), so every bale on the eight squares round the haystack reaches it, three in v0 and v1 (two beside it and one at a corner) and two in v2 (both beside it). A player who takes fire to pass only side to side counts two in every version.',
      check: {
        witness: [STRIKE],
        read: ({ sim }) => {
          const atCorners = firePassedAtCorners({ sim });
          if (atCorners === null) return -1;
          const { beside, corners } = neighboursOf({ squares: squaresAtStart({ desc: sim.desc }), body: 'haystack' });
          const reaching = (atCorners ? [...beside, ...corners] : beside).filter((body) => body.startsWith('bale '));
          return reaching.length <= 4 ? reaching.length : -1;
        },
      },
    },
  ],
});
