//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rings and channels' quiz: a portcullis hangs in a frame on the back wall on a tackle of two falls, hauled by a red ring
// in the back floor channel; a second cable runs round three blocks on shelves to a red ring in the front channel, and a
// weak winch at the right pulls a hook on a stand. The crux is the luff upon luff: the hook straight in the back ring
// stalls the winch, and a block set in the back ring with the hook in the front ring multiplies its pull. The versions
// change the portcullis's weight and its outline's height, and so which block lifts it there, which no short move shows.

import { add, dot, length, quatAngle, quatConj, quatMul, rotate, sub, twistAngle, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, bin, defineQuiz, play, visiblyMoved } from '../quiz.ts';

type Ring = 'ring A' | 'ring B';

/** Where a put drops a piece into a ring: the surface point under it, as the room's solution sets the block and hook. */
const intoRing = ({ sim, ring }: { sim: Sim; ring: Ring }): Vec3 => {
  const at = sim.position(ring);
  return [at[0], at[1] - 0.085, at[2]];
};

/** The hook taken off its stand and set in a ring: two actions. */
const hookInto = ({ sim, ring }: { sim: Sim; ring: Ring }): SolutionStep[] => [
  { take: 'hook' }, { put: 'hook', at: intoRing({ sim, ring }) },
];

/** The winch's crank turned one stop by its handle's way, clockwise as the player faces it (crankClockwise): one
 * action. */
const ONE_CLICK: SolutionStep = { click: 'winch', times: 1 };
/** A Shift-click of the winch, five stops wound in (one action), the way the room's solution winds. */
const WIND: SolutionStep = { click: 'winch', times: 5 };

/**
 * Whether a click of the winch by its handle's way (`times` +1, as ONE_CLICK) turns its crank clockwise as the player
 * faces it from where it first stands (the room's spawn, at eye height): the crank's spin for that click, as
 * Sim.clickMotion gives it at the crank's boss, plainly along the line of sight from the eye to the boss (TURN_SQUARE,
 * the crank seen face on), and so right-handed about it, clockwise as seen. Played on a fresh room as first found.
 */
const crankClockwise = ({ desc }: { desc: RoomDesc }): boolean => {
  const sim = atStart({ sim: new Sim(desc) });
  const crank = sim.handle('winch');
  const boss = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const sight = sub(boss, [desc.spawn.at[0], EYE, desc.spawn.at[1]]);
  const spin = sim.clickMotion({ handleId: crank.id, at: boss })?.spin;
  return !!spin && dot(spin, sight) / ((length(spin) || 1) * (length(sight) || 1)) >= TURN_SQUARE;
};

/**
 * The winch's crank turned one stop clockwise, as faced from the spawn (crankClockwise), on a fresh room as first
 * found, `before` played first (the hook set in a ring, or nothing), watched step by step for 4 s and then let come to
 * rest: whether the click was refused, the most the drum turned (degrees) and where it ended, both unsigned and
 * signed (`turned`: plus the click's way, minus back past where it began, NaN where the click has no way), and whether
 * the hook or either ring ended visibly moved from where `before` left it. A drum held back eases back to where it
 * began, which a witness played through to rest cannot tell from one that never turned; the page shows a player frames
 * 0.3 s and 0.8 s after the click, while it moves.
 */
function watchClick({ desc, before }: { desc: RoomDesc; before: ({ sim }: { sim: Sim }) => SolutionStep[] }): {
  refused: boolean; swing: number; ended: number; turned: number; drawn: boolean;
} {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: before({ sim }) });
  const startRotation = sim.rotation('drum');
  const pieces = ['hook', 'ring A', 'ring B'];
  const startPositions = pieces.map((body) => sim.position(body));
  const crank = sim.handle('winch');
  const clickWay = sim.clickMotion({ handleId: crank.id, at: add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at)) })?.spin;
  if (!sim.click(crank.id, 1, 1).ok) return { refused: true, swing: 0, ended: 0, turned: 0, drawn: false };
  const drumTurn = () => (quatAngle(sim.rotation('drum'), startRotation) * 180) / Math.PI;
  const clickedAt = sim.time;
  let swing = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    swing = Math.max(swing, drumTurn());
  }
  sim.settle(10);
  const drawn = pieces.some((body, index) => length(sub(sim.position(body), startPositions[index])) >= SEEN.metres);
  const turned = clickWay ? (twistAngle(quatMul(sim.rotation('drum'), quatConj(startRotation)), clickWay) * 180) / Math.PI : NaN;
  return { refused: false, swing, ended: drumTurn(), turned, drawn };
}

// What turning the winch's crank one stop clockwise, as faced, does as the room is first found, so that a weak winch's
// stall picks none out: three of the four are ways a winch can fail to haul. Measured, the drum turns 40 to 45 degrees
// and eases back, back where it began within 2 s.
const WINCH = [
  'The drum turns a little, then eases back',
  'The drum turns a quarter turn, and stays',
  'The drum turns, drawing the hook along',
  'The crank will not turn that way at all',
];
/** Which of WINCH's options one stop clockwise comes to, the hook set by `before` first: refused, the hook (or a ring)
 * drawn along, the drum left turned, or the drum turned and eased back. */
const winchOption = ({ desc, before }: { desc: RoomDesc; before: ({ sim }: { sim: Sim }) => SolutionStep[] }): number => {
  const { refused, swing, ended, drawn } = watchClick({ desc, before });
  if (refused) return 3;
  if (drawn) return 2;
  if (ended >= 45) return 1;
  return swing >= SEEN.degrees ? 0 : -1;
};

// What one click clockwise does with the hook in the back ring: four of the five the winch failing to haul, so that
// knowing the hook there is too weak leaves how it fails to find; and two of those the drum going back, so that a load's
// pulling a weak winch back leaves where it comes to, back where it began or past it, paying out cable. The frames 0.3
// and 0.8 s after the click and the drum at rest show which. Measured, it turns 13 to 19 degrees and is back where it
// began within 1.5 s, at its first stop, and goes no further back.
const HOOKED = [
  'The drum turns a little, then eases back to where it began',
  'The drum turns a little, then runs back past where it began',
  'The drum turns a little, then holds there, still turned',
  'The drum winds in, drawing the hook along with it',
  'The crank will not turn that way at all',
];
/** Which of HOOKED's options one click clockwise comes to, the hook set by `before` first: refused, the drum run back
 * past where it began, the hook (or a ring) drawn along, the drum left turned, or the drum turned and eased back. */
const hookedOption = ({ desc, before }: { desc: RoomDesc; before: ({ sim }: { sim: Sim }) => SolutionStep[] }): number => {
  const { refused, swing, ended, turned, drawn } = watchClick({ desc, before });
  if (refused) return 4;
  if (Number.isNaN(turned)) return -1;
  if (turned <= -SEEN.degrees) return 1;
  if (drawn) return 3;
  if (ended >= SEEN.degrees) return 2;
  return swing >= SEEN.degrees ? 0 : -1;
};

/** Which of the red rings a piece goes down into. */
const RINGS = ['Only the back red ring', 'Only the front red ring', 'Either red ring', 'Neither red ring'];

/** The hue (degrees) of a colour like '#6b93c9', and how far its channels spread (0 is a grey). */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'luff-upon-luff',
  fewerFollowVersion: 'The versions change only the portcullis\'s weight (40, 60 or 100 kg, in its bars\' thickness) and '
    + 'how high its outline hangs (50, 33 or 17 cm), and so which of the three blocks lifts it there. That shows only '
    + 'once a block is in the back ring, the hook in the front ring and the winch wound: five actions, one past the four '
    + 'a witness may cost. Every move of four actions or fewer does the same in all three: wound with its hook on its '
    + 'stand, in the hand or straight in either ring, or with a block in the back ring and the hook still on its stand, '
    + 'the winch is held back and nothing moves; and a block goes only into the back ring, one piece at a time.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the portcullis partway, so that neither a portcullis's being raised nor a tackle's trading
      // travel for pull picks one out: they differ in how far, which the outline in the first view shows and the
      // version sets (its foot 50, 33 or 17 cm above the portcullis's, of its 110 cm).
      options: [
        'Raise the portcullis by about half its height',
        'Raise the portcullis by about a third of its height',
        'Raise the portcullis by about a sixth of its height',
        'Raise the portcullis by about two thirds of its height',
      ],
      answer: [0, 1, 2],
      witness: 'The first view shows one green outline, a copy of the portcullis hanging over it partway up its frame: its foot about half the portcullis\'s height above the portcullis\'s in v0 (50 cm of 110), a third in v1 (33 cm), a sixth in v2 (17 cm); the solve (the right block in the back ring, the hook in the front ring, ten clicks of the winch) raises the portcullis into it and the balloons fall. The goal is "Raise the portcullis to its outline."',
      // The outline, from the room: how far above the portcullis as found, against the portcullis's height (its bars').
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'portcullis');
          const portcullis = sim.desc.bodies.find((body) => body.id === 'portcullis');
          if (!outline || !portcullis) return -1;
          const height = Math.max(...portcullis.parts.map((part) => (part.shape.kind === 'box' ? part.shape.size[1] : 0)));
          const rise = outline.at[1] - sim.position('portcullis')[1];
          return [2, 1, 0, 3][bin({ value: rise / height, edges: [0.24, 0.41, 0.58] })];
        },
      },
    },
    {
      id: 'hook-colour',
      kind: 'perception',
      text: 'What colour is the hook on the wooden stand at the front?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a pale blue hook lying on a small wooden stand at the front left, its cable running off to the right under a sheave by the winch.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const color = sim.desc.bodies.find((body) => body.id === 'hook')!.parts.map((part) => part.color).find((candidate) => typeof candidate === 'string');
          if (typeof color !== 'string') return -1;
          const { hue, spread } = hueOf({ color });
          if (spread < 0.15) return -1;
          if (hue >= 190 && hue <= 260) return 0;
          if (hue <= 20 || hue >= 340) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 90 && hue <= 160 ? 3 : -1;
        },
      },
    },
    {
      id: 'winch-click',
      kind: 'wiring',
      text: 'What does turning the winch\'s crank one stop clockwise, as you face it, do?',
      options: WINCH,
      answer: 0,
      witness: 'The winch\'s crank turned one stop clockwise as faced from the start, the handle\'s own way (one action; the way checked by Sim.clickMotion at the crank\'s boss: its spin for that click lies along the line of sight from the spawn\'s eye, cos 0.74, right-handed; the other way is refused at the drum\'s first stop): the drum turns 40 to 45 degrees (the frames at 0.3 and 0.8 s show it turned) and eases back to where it was within 2 s, and the screen says "Something is holding it back": the hook\'s stand holds the winch\'s cable, and the hook does not stir.',
      check: {
        witness: [ONE_CLICK],
        tolerant: true,
        // The click clockwise as faced, or no answer; watched on a fresh room, as the witness plays it; a refused click is a
        // refusal there too.
        read: ({ sim, refused }) => {
          if (!crankClockwise({ desc: sim.desc })) return -1;
          return refused.length ? 3 : winchOption({ desc: sim.desc, before: () => [] });
        },
      },
    },
    {
      id: 'hook-back-ring',
      kind: 'hidden',
      text: 'If you set the hook in the back red ring, what does clicking the winch\'s crank once, turning it clockwise as you face it, then do?',
      options: HOOKED,
      answer: 0,
      witness: 'The hook taken and set in the back ring, then the winch\'s crank clicked once, turning it clockwise as faced from the start, the handle\'s own way (three actions; the way checked as in winch-click, by Sim.clickMotion against the line of sight from the spawn\'s eye): the trap. The back ring hauls the portcullis\'s two falls, so the winch\'s 120 N puts 240 N on it, short of every version\'s 40 to 100 kg: the drum turns 13 to 19 degrees (11 or more in the frame at 0.3 s) and eases back within 1.5 s, the back ring and the portcullis stir 2 cm at most and settle back, and the screen says "Something is holding it back": at rest the drum is back where it began, at its first stop, neither held turned nor run back past it. Hooked there, the winch hauls nothing.',
      check: {
        witness: ({ sim }) => [...hookInto({ sim, ring: 'ring A' }), ONE_CLICK],
        tolerant: true,
        read: ({ sim, refused }) => {
          // The hook must have gone into the ring, and the click turned the crank clockwise as faced, for it to say anything.
          if (refused.some((step) => step < 2) || sim.seated('ring A for the hook') !== 'hook') return -1;
          if (!crankClockwise({ desc: sim.desc })) return -1;
          if (refused.includes(2)) return 4;
          return hookedOption({ desc: sim.desc, before: ({ sim: fresh }) => hookInto({ sim: fresh, ring: 'ring A' }) });
        },
      },
    },
    {
      id: 'hook-front-ring',
      kind: 'intervention',
      text: 'If you set the hook in the front red ring and wind the winch, which red ring slides along its channel?',
      options: ['Only the front ring', 'Only the back ring', 'Both rings', 'Neither ring'],
      answer: 3,
      witness: 'The hook taken and set in the front ring, then a Shift-click of the winch (three actions): with every block on its shelf the front ring\'s cable is only turned round them and tied to the top one, so it holds fast; neither ring moves (the front one under a centimetre), and the screen says "Something is holding it back".',
      check: {
        witness: ({ sim }) => [...hookInto({ sim, ring: 'ring B' }), WIND],
        read: ({ sim, motion }) => {
          if (sim.seated('ring B for the hook') !== 'hook') return -1;
          const front = visiblyMoved({ motion, body: 'ring B' }), back = visiblyMoved({ motion, body: 'ring A' });
          if (front && back) return 2;
          if (front) return 0;
          return back ? 1 : 3;
        },
      },
    },
    {
      id: 'block-rings',
      kind: 'hidden',
      text: 'Which red ring will the block on the lowest shelf go into?',
      options: RINGS,
      answer: 0,
      witness: 'The block on the lowest shelf taken and set at the front ring, then at the back ring (three actions): the front ring\'s place takes only the hook, so the first put is refused ("It goes only in its place") and the block stays in the hand; the back ring takes it. (The room\'s header says a block set down anywhere but a ring goes back onto its shelf; the simulator refuses it and leaves it in the hand, since its shelf catches a put only within 12 cm.)',
      check: {
        witness: ({ sim }) => [
          { take: 'spare block' },
          { put: 'spare block', at: intoRing({ sim, ring: 'ring B' }) },
          { put: 'spare block', at: intoRing({ sim, ring: 'ring A' }) },
        ],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const front = !refused.includes(1);
          if (!front) return refused.includes(2) ? 3 : sim.seated('ring A for a block') === 'spare block' ? 0 : -1;
          // Gone into the front ring, so not held for the back: whether the back ring would take it too, on a fresh room.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          fresh.take('spare block');
          return fresh.place(intoRing({ sim: fresh, ring: 'ring A' })).ok ? 2 : 1;
        },
      },
    },
  ],
});
