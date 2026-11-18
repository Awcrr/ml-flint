//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Deck and trolley jack's quiz: a heavy deck on two grey stone posts, a red jack on a floor rail under it, a rack with
// the posts' outlines by the left wall, and a bench of stand-ins (two brown posts, two yellow blocks). The crux is that
// the jack's head lifts only about four fifths of the deck: raised under the middle it stalls; a post pulled lets that
// end crash down, shoving the jack aside to prop the far end up off its post; rolled a stop toward a post it tips that
// end up. The versions change only how high each footing stands, its post as much shorter: which stand-in goes where.

import { add, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The jack's two clicks, as the room's solution makes them: the carriage a stop along, the head a stop up. */
const ROLL: SolutionStep = { click: 'jack carriage', times: 1 };
const RAISE: SolutionStep = { click: 'jack head', times: 1 };
const POSTS = ['left stone post', 'right stone post'];
/** The stand-ins on the bench, by their names in the room. */
const BENCH_PIECES = ['timber post', 'short post', 'long block', 'short block'];

/** The same room as first found, fresh: where its parts stood before any move. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Half the deck's thickness, from its plank, the longest solid box the room builds it of. */
function deckHalfThickness({ desc }: { desc: RoomDesc }): number {
  const boxes = desc.bodies.find((body) => body.id === 'deck')!.parts
    .filter((part) => !part.visualOnly && part.shape.kind === 'box')
    .map((part) => (part.shape as { size: Vec3 }).size);
  return boxes.reduce((longest, size) => (size[0] > longest[0] ? size : longest))[1] / 2;
}

/** Where a point on the deck's middle line stands now, so far along the deck from its middle (metres, right positive),
 * and so far above it (negative below). */
const deckPoint = ({ sim, along, above = 0 }: { sim: Sim; along: number; above?: number }): Vec3 =>
  add(sim.position('deck'), rotate(sim.rotation('deck'), [along, above, 0]));

/** How far the deck's underside stands clear above a grey post's top, at the post's edge nearer the deck's middle
 * (metres; negative where it would press into it). Tipped down toward the other end, the deck's plank comes lowest over
 * the post at that edge, lower than the thin bearer at the post's middle. */
function clearOverPost({ sim, post }: { sim: Sim; post: string }): number {
  const { min, max } = sim.bounds(post);
  const middle = sim.position('deck')[0];
  const nearEdge = Math.abs(min[0] - middle) < Math.abs(max[0] - middle) ? min[0] : max[0];
  const underside = deckPoint({ sim, along: nearEdge - middle, above: -deckHalfThickness({ desc: sim.desc }) })[1];
  return underside - max[1];
}

/** How far the deck has risen over a grey post since the room was first found (metres; negative where it dropped). */
function riseOver({ sim, start, post }: { sim: Sim; start: Sim; post: string }): number {
  const along = start.position(post)[0] - start.position('deck')[0];
  return deckPoint({ sim, along })[1] - deckPoint({ sim: start, along })[1];
}

/** How high the jack's head stands on its column: above the carriage it rides on (metres). */
const headHeight = ({ sim }: { sim: Sim }): number => sim.position('jack head')[1] - sim.position('jack carriage')[1];

/** Whether the jack's head is up against the deck's underside (within 1 cm), where it could be holding it up. */
function headTouches({ sim }: { sim: Sim }): boolean {
  const along = sim.position('jack head')[0] - sim.position('deck')[0];
  const underside = deckPoint({ sim, along })[1] - deckHalfThickness({ desc: sim.desc });
  return underside - sim.bounds('jack head').max[1] < 0.01;
}

/**
 * What the jack's head does over 3 s after it is raised a stop on a fresh room as first found, watched step by step, as
 * a play's frames follow it: whether it came up against the deck on the way, and the most the deck rose over either
 * post (metres). A head that rose to the deck and sank back rests where one that never moved does, which a witness
 * played through to rest cannot tell apart.
 */
function watchRaise({ desc }: { desc: RoomDesc }): { touched: boolean; deckMost: number } {
  const start = atStart({ sim: new Sim(desc) }), sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle('jack head').id, 1, 1).ok) return { touched: false, deckMost: 0 };
  const clickedAt = sim.time;
  let touched = false, deckMost = 0;
  while (sim.time - clickedAt < 3) {
    sim.step();
    touched ||= headTouches({ sim });
    deckMost = Math.max(deckMost, ...POSTS.map((post) => riseOver({ sim, start, post })));
  }
  return { touched, deckMost };
}

export default defineQuiz({
  room: 'shoring-swap',
  fewerFollowVersion: 'The versions change only how high each footing stands (low, a step up or two), each stone post as '
    + 'much shorter, so the deck stands at the same height on the same jack in all three, and only which stand-in on the '
    + 'bench takes each post\'s place differs. The first view shows the footings and the posts; no move of four actions '
    + 'or fewer tells the versions apart: the jack and its stops, the stall under the middle, the lift a stop toward a '
    + 'post, the drop when a loaded post is taken and where a stand-in may be set down are the same in each. The try '
    + 'that tells (the jack rolled and raised, the post taken and set down, a stand-in taken and set in the socket) '
    + 'takes six actions, eight for the two blocks.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option keeps the deck level where it is, so the least change a swap of supports would make picks none out
      // (it would pick the deck kept from among the deck higher, lower or tipped); they differ only in where the grey
      // posts go and how, the rack and the bench the stand-ins leave each in two: stood up or laid down, each a way a
      // room could want posts put away.
      options: [
        'Stand both grey posts in the rack, the deck level where it is',
        'Lay both grey posts in the rack, the deck level where it is',
        'Stand both grey posts on the bench, the deck level where it is',
        'Lay both grey posts on the bench, the deck level where it is',
      ],
      answer: 0,
      witness: 'The first view: both grey posts\' outlines stand upright in the rack\'s sockets, and the deck\'s is around the deck where it stands. The solve: each end in turn jacked up a stop from the carriage\'s stop toward it, its grey post carried to the rack and a stand-in as tall as it set in its socket, the head let down; the room opens with both grey posts standing upright in the rack\'s outlines and the deck level in its own, where it started. The goal is "Move both stone posts from under the deck into their outlines in the rack, with the deck in its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          const outlineOf = (body: string) => sim.desc.outlines.find((outline) => outline.body === body);
          // The deck's outline where the deck stands as first found, built level, as every option has it.
          const deck = outlineOf('deck');
          if (!deck || deck.rot.some((degrees) => Math.abs(degrees) >= 1)) return -1;
          if (length(sub(deck.at, sim.position('deck'))) >= 0.01) return -1;
          // Where the grey posts' outlines stand, in the rack's sockets or on the bench's places, and whether upright.
          const near = ({ at, seats, within }: { at: Vec3; seats: string; within: number }): boolean => sim.desc.seats
            .some((seat) => seat.name.startsWith(seats) && Math.hypot(seat.at[0] - at[0], seat.at[2] - at[2]) < within);
          const outlines = POSTS.map((post) => outlineOf(post));
          if (outlines.some((outline) => !outline)) return -1;
          const upright = outlines.every((outline) => Math.abs(outline!.rot[0]) < 45 && Math.abs(outline!.rot[2]) < 45);
          const lying = outlines.every((outline) => Math.abs(outline!.rot[0]) >= 45 || Math.abs(outline!.rot[2]) >= 45);
          if (outlines.every((outline) => near({ at: outline!.at, seats: 'rack', within: 0.05 }))) return upright ? 0 : lying ? 1 : -1;
          if (outlines.every((outline) => near({ at: outline!.at, seats: 'bench place', within: 0.4 }))) return upright ? 2 : lying ? 3 : -1;
          return -1;
        },
      },
    },
    {
      id: 'bench-side',
      kind: 'perception',
      text: 'As you first face the deck, where is the bench with the brown posts and yellow blocks?',
      options: ['To the right of the deck', 'To the left of the deck', 'In front of the deck, nearer you', 'Behind the deck, by the back wall'],
      answer: 0,
      witness: 'The first view, in every version: the bench stands right of the deck, two brown posts and two yellow blocks on it; the rack is on the left.',
      // The player faces the room's -z, so right is more x than the deck's end, and nearer is more z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const deck = sim.position('deck'), pieces = BENCH_PIECES.map((piece) => sim.position(piece));
          if (pieces.every((at) => at[0] > deck[0] + 1.2)) return 0;
          if (pieces.every((at) => at[0] < deck[0] - 1.2)) return 1;
          if (pieces.every((at) => at[2] > deck[2] + 0.5)) return 2;
          return pieces.every((at) => at[2] < deck[2] - 0.5) ? 3 : -1;
        },
      },
    },
    {
      id: 'foot-handle',
      kind: 'wiring',
      text: 'What does the handle at the foot of the jack work?',
      options: [
        'It rolls the whole jack along its rail',
        'It pumps the jack\'s head up a stop',
        'It lets the jack\'s head down a stop',
        'It locks the jack in place on its rail',
      ],
      answer: 0,
      witness: 'One click on the handle at the jack\'s foot (one action): the whole jack rolls half a metre along its floor rail to the stop toward a post, its head riding with it at the same height on its column. (Which way depends on the side of the handle clicked.)',
      check: {
        witness: [ROLL],
        read: ({ sim }) => {
          const start = firstFound({ sim });
          const rolled = Math.abs(sim.position('jack carriage')[0] - start.position('jack carriage')[0]) >= SEEN.metres;
          const raised = headHeight({ sim }) - headHeight({ sim: start });
          if (rolled) return Math.abs(raised) < SEEN.metres ? 0 : -1;
          if (raised >= SEEN.metres) return 1;
          return raised <= -SEEN.metres ? 2 : 3;
        },
      },
    },
    {
      id: 'raise-head',
      kind: 'intervention',
      text: 'If you raise the jack\'s head a stop, what does the head do?',
      options: [
        'It rises a stop, lifting the deck\'s middle with it',
        'It rises to the deck, then sinks back where it was',
        'It rises to the deck and stays pressed against it',
        'It rises a stop, but stops short of the deck',
      ],
      answer: 1,
      witness: 'Raise the head as first found (one action; from where the player first stands a left click on its handle, below the ball, pushes it up): it rises 3.6 cm, meets the deck\'s underside, the screen says "Something is holding it back", and within a second it sinks back to its stop, the deck unmoved: under the middle it would carry the whole deck, and it lifts only four fifths of it.',
      check: {
        witness: [RAISE],
        read: ({ sim }) => {
          const { touched, deckMost } = watchRaise({ desc: sim.desc });
          if (deckMost >= SEEN.metres) return 0;
          // The witness as played, come to rest: the head back on its stop, or still up on its column.
          const up = headHeight({ sim }) - headHeight({ sim: firstFound({ sim }) });
          if (up < 0.01) return touched ? 1 : -1;
          return headTouches({ sim }) ? 2 : 3;
        },
      },
    },
    {
      id: 'take-left-post',
      kind: 'intervention',
      text: 'If you take the left grey post from under the deck, what does the deck\'s right end do?',
      options: [
        'It stays down, resting on its grey post',
        'It rises, lifting up off its grey post',
        'It slides off its grey post to the left',
        'It tips its grey post over to the left',
      ],
      answer: 1,
      witness: 'Take the left grey post as first found (one action, the obvious first try): the deck\'s left end crashes down 37 to 46 cm onto its footing, and the falling deck shoves the jack\'s slick head, and the jack with it, half a metre along its rail to the stop near the right post. There the jack props the deck, which tips over it like a seesaw: the right end rises 5 to 7 cm above where it stood, clear of its grey post by about 4 to 5 cm, plainly above its outline. The same in every version. The room\'s header says only that the end drops; the simulator shoves the jack and lifts the far end too.',
      check: {
        witness: [{ take: 'left stone post' }],
        read: ({ sim, motion }) => {
          const start = firstFound({ sim });
          // The right grey post knocked over or shoved aside; or the deck slid along the room, off it.
          const post = motion.get('right stone post')!;
          if (post.degrees >= SEEN.degrees || post.metres >= 0.1) return 3;
          if (Math.abs(sim.position('deck')[0] - start.position('deck')[0]) >= 0.1) return 2;
          const rise = riseOver({ sim, start, post: 'right stone post' });
          if (rise >= SEEN.metres) return clearOverPost({ sim, post: 'right stone post' }) >= 0.01 ? 1 : -1;
          return Math.abs(rise) < SEEN.metres ? 0 : -1;
        },
      },
    },
    {
      id: 'set-down-stand-in',
      kind: 'hidden',
      text: 'If you take the taller brown post from the bench, can you set it down on the floor, or on the deck\'s top?',
      options: [
        'On the floor, but not on the deck\'s top',
        'On the deck\'s top, but not on the floor',
        'On either, the floor or the deck\'s top',
        'On neither, the floor nor the deck\'s top',
      ],
      answer: 0,
      witness: 'Take the taller brown post and try to set it on the deck\'s top (two actions): refused, the screen saying "It goes only in its place, or on the floor"; aimed at the floor, its pale copy shows there (no action). The stand-ins go down only into a seat (a socket, a place on the bench, the other block\'s top) or flat on the room\'s floor, never on a footing, the deck or the rack; the room\'s header says only into a seat, but the simulator lets a seat-only piece down on the floor too.',
      check: {
        witness: [{ take: 'timber post' }, { put: 'timber post', on: 'deck' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // Where its pale copy shows as it is aimed: a clear patch of floor in front of the bench.
          const onFloor = ({ room }: { room: Sim }): boolean => room.placement([1.4, 0, -0.2]) !== null;
          if (!refused.includes(1)) {
            // Down on the deck: whether it would have gone on the floor, carried again on a fresh room.
            const fresh = firstFound({ sim });
            play({ sim: fresh, steps: [{ take: 'timber post' }] });
            return onFloor({ room: fresh }) ? 2 : 1;
          }
          if (sim.held() !== 'timber post') return -1;
          // Refused for where it may go, which the screen says, not for want of room on the deck: tried again there.
          const deck = sim.position('deck');
          const top = sim.surfaceBelow(deck[0], deck[2], sim.bounds('deck').max[1] + 0.05);
          const why = top && sim.place(top).reason;
          if (why !== 'seats or floor' && why !== 'seats only') return -1;
          return onFloor({ room: sim }) ? 0 : 3;
        },
      },
    },
  ],
});
