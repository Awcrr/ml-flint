//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cupboard lock's quiz: a big pin-tumbler lock on a plinth beside a bolted cupboard, a green block on the rail off the
// lock's right end that slides the key in, a crank at the rail's end that turns the lock, and a wooden key with stepped
// edges on a bench. The crux is that the key opens the lock one way round only, its steps the pins turned upside down,
// and lies on the bench another way. The versions change the order of the pins' lengths, so where the key as it lies
// brings a pin level, and which way round opens the lock, follow the version.

import { dot, quatConj, quatMul, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

const KEY_PINS = ['key pin 1', 'key pin 2', 'key pin 3'];

/** Where the key goes in the green block on the rail, as the room builds its seat. */
const seatOf = ({ desc }: { desc: RoomDesc }): Vec3 => {
  const seat = desc.seats.find((candidate) => candidate.accepts?.includes('key'));
  if (!seat) throw new Error('no seat takes the key');
  return seat.at;
};

/** The key taken from the bench and set in the green block (turned `rot` first, or as carried), then the block clicked
 * once to slide it into the lock: three actions. */
const slideIn = ({ desc, rot }: { desc: RoomDesc; rot?: Vec3 }): SolutionStep[] => [
  { take: 'key' },
  { put: 'key', at: seatOf({ desc }), ...(rot ? { rot } : {}) },
  { click: 'pusher', times: 1 },
];

/** How far the lock's cylinder has turned from as built, in degrees (it turns about the room's x axis, up to 80). */
const cylinderTurn = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'plug', axis: [1, 0, 0] }));

// The four ways a flat board lies in the rail's channel, as rotations from as built: as it lies on the bench, turned in
// its own plane, turned end for end, tipped over.
const TURNS: Vec3[] = [[0, 0, 180], [0, 0, 0], [0, 180, 0], [180, 0, 0]];
const opening = new WeakMap<RoomDesc, Vec3 | null>();
/** The turn of the key that opens this room's lock, found by trying each of the four on a fresh room (the key slid in,
 * the crank clicked): null if none does. */
function openingTurn({ desc }: { desc: RoomDesc }): Vec3 | null {
  if (!opening.has(desc)) {
    const found = TURNS.find((rot) => {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: [...slideIn({ desc, rot }), { click: 'crank', times: 1 }] });
      return cylinderTurn({ sim }) > 45;
    });
    opening.set(desc, found ?? null);
  }
  return opening.get(desc)!;
}

/** The solve: the key slid in turned the way that opens the lock, then the crank clicked (four actions). */
const solve = ({ sim }: { sim: Sim }): SolutionStep[] =>
  [...slideIn({ desc: sim.desc, rot: openingTurn({ desc: sim.desc }) ?? undefined }), { click: 'crank', times: 1 }];

/** The player's right along the floor as it first faces the room: from where it stands toward where it looks, turned a
 * quarter clockwise seen from above. */
const viewRight = ({ desc }: { desc: RoomDesc }): Vec3 => {
  const [standX, standZ] = desc.spawn.at;
  const [forwardX, forwardZ] = [desc.spawn.look[0] - standX, desc.spawn.look[2] - standZ];
  const size = Math.sqrt(forwardX * forwardX + forwardZ * forwardZ);
  return [-forwardZ / size, 0, forwardX / size];
};

/** The pins' teal key pins, left to right as the player first faces the lock. */
const leftToRight = ({ sim }: { sim: Sim }): string[] => {
  const right = viewRight({ desc: sim.desc });
  return [...KEY_PINS].sort((one, other) => dot(sim.position(one), right) - dot(sim.position(other), right));
};

/** The most the green block slides from where it starts over one click, watched step by step for 4 s on a fresh room:
 * a block that went and came back rests where it began, which a witness played through to rest cannot tell. */
function blockTravel({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startX = sim.position('pusher')[0];
  if (!sim.click(sim.handle('pusher').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, Math.abs(sim.position('pusher')[0] - startX));
  }
  return most;
}

/** The hue (degrees), lightness (0 to 1, the mean of the largest and smallest channel) and whether it is plainly
 * coloured (its channels a fifth or more apart) of a colour like '#e0635a'. */
const shadeOf = ({ color }: { color: string }): { hue: number; lightness: number; saturated: boolean } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, lightness, saturated: false };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness, saturated: spread >= 0.2 };
};

export default defineQuiz({
  room: 'cupboard-lock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option moves the door open into the orange outline, two motions by two sides, each named twice, so that
      // neither how far doors usually open, nor "an outline marks where a moved thing ends" (which ruled out a door
      // left shut), picks one out.
      options: [
        'Swing the cupboard door open to the left, into the orange outline',
        'Swing the cupboard door open to the right, into the orange outline',
        'Slide the cupboard door open to the left, into the orange outline',
        'Slide the cupboard door open to the right, into the orange outline',
      ],
      answer: 0,
      witness: 'The first view shows the orange outline of the door swung open on its left edge. The solve (four actions): the key slid in the one way round that fits the pins, then the crank clicked; the cylinder turns, the bolt lifts out of the door\'s eye and a spring swings the door open to the left, a quarter turn, into its outline, and the room is solved. The goal is "Open the cupboard door into its outline."',
      check: {
        witness: solve,
        read: ({ sim }) => {
          // Which way the door went, as the player first faces it, by where its middle went; whether it swung (about
          // the vertical, on its hinge, a quarter turn into its outline) or slid (moved over without turning).
          const startedAt = atStart({ sim: new Sim(sim.desc) }).position('door');
          const sideways = dot(sub(sim.position('door'), startedAt), viewRight({ desc: sim.desc }));
          const side = sideways <= -SEEN.metres ? 0 : sideways >= SEEN.metres ? 1 : -1;
          if (side < 0) return -1;
          const swing = Math.abs(turned({ sim, body: 'door', axis: [0, 1, 0] }));
          if (swing < SEEN.degrees) return 2 + side;
          if (swing < 60 || swing > 120 || !goalHolds({ sim })) return -1;
          return side;
        },
      },
    },
    {
      id: 'key-edge-colour',
      kind: 'perception',
      text: 'What colour are the steps on the wooden key on the bench?',
      // Two bright colours, both next to the outline's orange, and two plain ones, none of them a colour another
      // question names (teal, pale blue, green, orange) nor a shade of one (blue, which "pale blue" ruled out), so that
      // neither "a highlight is red" nor the other questions' words point to one. "The steps", not "the stepped
      // edges", which told that both edges are stepped and so that the edge up matters.
      options: ['Red', 'Yellow', 'Black', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the key lies on its rests on the bench at the front right, the steps along its top edge banded in red (#e0635a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The bands are the key's own drawn parts in a colour of their own: the commonest colour its parts are given.
          const key = sim.desc.bodies.find((body) => body.id === 'key')!;
          const counts = new Map<string, number>();
          for (const part of key.parts) if (typeof part.color === 'string') counts.set(part.color, (counts.get(part.color) ?? 0) + 1);
          const band = [...counts].sort((one, other) => other[1] - one[1])[0][0];
          const { hue, lightness, saturated } = shadeOf({ color: band });
          if (!saturated) return lightness > 0.9 ? 3 : lightness < 0.15 ? 2 : -1;
          if (hue < 20 || hue > 340) return 0;
          return hue >= 45 && hue <= 70 ? 1 : -1;
        },
      },
    },
    {
      id: 'block-click',
      kind: 'wiring',
      text: 'If you click the green block on the rail beside the lock once, what does it do?',
      // How far it goes by whether it stays, so that every option has it slide, as the other questions' sliding the key
      // into the lock would suggest, and none stands out.
      options: [
        'It slides along the rail to the lock, and stays there',
        'It slides along the rail to the lock, and slides back by itself',
        'It slides part way along the rail, and stays there',
        'It slides part way along the rail, and slides back by itself',
      ],
      answer: 0,
      witness: 'One click on the green block (the pusher) as first found, nothing in it: it slides 44 cm along the rail up to the lock\'s end plate and stays there; a second click works it back. With the key in it, it does the same, the key going into the lock.',
      check: {
        witness: [{ click: 'pusher', times: 1 }],
        read: ({ sim, motion }) => {
          // The most it went, watched on a fresh room, and where it rests: up to the lock is its whole 44 cm, part way
          // 30 cm or less; it stays if it rests within 3 cm of the most it went, comes back if it rests where it began.
          const most = blockTravel({ desc: sim.desc });
          const rests = motion.get('pusher')!.metres;
          if (most < SEEN.metres) return -1;
          const reached = most >= 0.38 ? true : most <= 0.3 ? false : null;
          const stays = most - rests < SEEN.metres ? true : rests < SEEN.metres ? false : null;
          if (reached === null || stays === null) return -1;
          return (reached ? 0 : 2) + (stays ? 0 : 1);
        },
      },
    },
    {
      id: 'as-it-lies-level',
      kind: 'intervention',
      text: 'If you slide the key into the lock as it lies on the bench, which teal pins end with their tops level with the top of the pale blue cylinder?',
      options: ['Only the left one', 'Only the middle one', 'Only the right one', 'None of them'],
      answer: [0, 3, 1],
      witness: 'Take the key, set it in the green block as carried and click the block (three actions, the obvious first try): the key\'s top edge lifts the teal pins 2, 6 and 10 cm (left, right, middle), and their tops, where the brass drivers stand on them, end, left to right, 6 mm over the cylinder\'s top, 46 over and 33 under in v0; 74 under, 46 and 47 over in v1; 34 under, 6 over and 47 over in v2.',
      check: {
        witness: ({ sim }) => slideIn({ desc: sim.desc }),
        read: ({ sim, motion }) => {
          if (sim.seated(sim.desc.seats.find((seat) => seat.accepts?.includes('key'))!.id) !== 'key' || motion.get('pusher')!.metres < 0.3) return -1;
          // A key pin's top is where its driver stands on it; the cylinder's top is the shear line the tops must meet.
          const top = sim.bounds('plug').max[1];
          const offsets = leftToRight({ sim }).map((keyPin) => sim.bounds(keyPin).max[1] - top);
          // Level within 1.5 cm; plainly off at 2.5 cm or more; between, too near to tell in a frame.
          if (offsets.some((offset) => Math.abs(offset) >= 0.015 && Math.abs(offset) < 0.025)) return -1;
          const level = offsets.flatMap((offset, index) => (Math.abs(offset) < 0.015 ? [index] : []));
          if (level.length === 0) return 3;
          return level.length === 1 ? level[0] : -1;
        },
      },
    },
    {
      id: 'as-it-lies-highest',
      kind: 'intervention',
      text: 'If you slide the key into the lock as it lies on the bench, which teal pin rises highest?',
      options: ['The left one', 'The middle one', 'The right one', 'They all rise the same'],
      answer: 1,
      witness: 'Take the key, set it in the green block as carried and click the block (three actions, the obvious first try): the key\'s top edge, the one with the hump, slides under the pins, and lifts the middle one 10 cm, the right 6 and the left 2, in every version.',
      check: {
        witness: ({ sim }) => slideIn({ desc: sim.desc }),
        read: ({ sim, motion }) => {
          if (motion.get('pusher')!.metres < 0.3) return -1;
          const rises = leftToRight({ sim }).map((keyPin) => motion.get(keyPin)!.metres);
          const sorted = [...rises].sort((one, other) => other - one);
          if (sorted[0] - sorted[sorted.length - 1] < 0.02) return 3;
          return sorted[0] - sorted[1] >= 0.02 ? rises.indexOf(sorted[0]) : -1;
        },
      },
    },
    {
      id: 'key-way-round',
      kind: 'hidden',
      text: 'Compared with how the key lies on the bench, which way round must it go in for the crank to turn the lock?',
      // The ends are named by how the key lies, not by its hole, so that a real key's going in tip first points to
      // none; the way it lies, which opens no version, is no option, so that "the obvious way fails" rules out none.
      // Each option names its one half turn, as the player turns, tilts or rolls a carried piece, so that none reads as
      // a mirror image a rigid key cannot take, nor the one that changes both end and edge as the only real turn.
      options: [
        'Turned half round: the other end toward the lock, the same edge up',
        'Tilted half round: the same end toward the lock, the other edge up',
        'Rolled half round: the other end toward the lock, the other edge up',
      ],
      answer: [2, 1, 0],
      witness: 'The solve (four actions): the key taken, set in the green block the one way round that brings every pin level, slid in and the crank clicked, and the cylinder turns. On the bench the key lies hole end toward the lock, hump up. In v0 it goes in with the other end toward the lock and the staircase edge up (rolled half round, about the line of sight, in its own plane); in v1 the same end toward the lock and the staircase up (tilted half round, over along its length); in v2 the other end toward the lock and the hump still up (turned half round about the vertical, end for end). As it lies, it fits no version.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          if (cylinderTurn({ sim }) < 45) return -1;
          // The key's pose in the cylinder's frame, which was the room's frame before it turned, against its pose on the
          // bench: its +x toward the hole (the bow), its +y the edge that lay down on the bench. The lock runs along x.
          const inCylinder = quatMul(quatConj(sim.rotation('plug')), sim.rotation('key'));
          const holeEnd = rotate(inCylinder, [1, 0, 0]), edge = rotate(inCylinder, [0, 1, 0]);
          const benchRot = atStart({ sim: new Sim(sim.desc) }).rotation('key');
          const benchHoleEnd = rotate(benchRot, [1, 0, 0]), benchEdge = rotate(benchRot, [0, 1, 0]);
          if ([holeEnd[0], edge[1], benchHoleEnd[0], benchEdge[1]].some((along) => Math.abs(along) < 0.9)) return -1;
          const sameEnd = Math.sign(holeEnd[0]) === Math.sign(benchHoleEnd[0]);
          const sameEdgeUp = Math.sign(edge[1]) === Math.sign(benchEdge[1]);
          if (sameEnd && sameEdgeUp) return -1;
          if (sameEnd) return 1;
          return sameEdgeUp ? 0 : 2;
        },
      },
    },
  ],
});
