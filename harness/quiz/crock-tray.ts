//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crock shelf and catch tray's quiz: a stoneware crock under glass on a sprung trap in a dairy's shelf, a tin tray on a
// short guide under it, resting on its posts over an empty cup, five coils (four on a rack on the left, the fifth under a
// press's plate), a pole that trips the trap and a felt pad. The crux is that a coil catches the crock by giving way:
// too soft and the tray bottoms out, too stiff and it cracks the crock, and the heavier the crock the stiffer the coil.
// The versions change the crock (small, middle, large), so which coil lands it whole follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/crock-tray.ts';
import { atStart, bin, defineQuiz, goalHolds, play } from '../quiz.ts';

// The room's own moves, the same in every version: a coil set in the cup under the tray (the solution's second step),
// then the pole taken and jabbed at the latch's tail, which parts the trap and drops the crock.
const SOLUTION = solutionOf(room, 0);
const CUP_AT = (SOLUTION[1] as { at: Vec3 }).at;
const DROP = SOLUTION.slice(2);
/** A coil taken and set in the cup, then the crock dropped onto the tray: four actions. */
const catchOn = ({ coil }: { coil: string }): SolutionStep[] => [{ take: coil }, { put: coil, at: CUP_AT }, ...DROP];

/** The coils, by their names in the room's build. */
const coilsOf = ({ desc }: { desc: RoomDesc }): string[] => desc.bodies.map((body) => body.id).filter((id) => /^coil \d+$/.test(id));

// Where a coil stands as first found, as which-coil's options give it.
const PLACE = { press: 0, rackLeftEnd: 1, rackRightEnd: 2, secondFromLeft: 3, secondFromRight: 4 };

/**
 * Where each coil stands as first found, as which-coil's options: the one in the press's cup, and the four on the rack by
 * their place from its left end (as the player faces the back wall, its right is +x). Null where the room is not laid
 * out so (not one coil in the press, four on the rack).
 */
function coilPlaces({ desc }: { desc: RoomDesc }): Map<string, number> | null {
  const sim = atStart({ sim: new Sim(desc) });
  const inPress = sim.seated('press cup');
  const onRack = coilsOf({ desc }).filter((coil) => coil !== inPress).sort((a, b) => sim.position(a)[0] - sim.position(b)[0]);
  if (!inPress || onRack.length !== 4) return null;
  const [leftEnd, secondLeft, secondRight, rightEnd] = onRack;
  return new Map([
    [inPress, PLACE.press], [leftEnd, PLACE.rackLeftEnd], [rightEnd, PLACE.rackRightEnd],
    [secondLeft, PLACE.secondFromLeft], [secondRight, PLACE.secondFromRight],
  ]);
}

/** The coil standing at a place as first found, found in the room, or null. */
function coilAt({ desc, place }: { desc: RoomDesc; place: number }): string | null {
  const places = coilPlaces({ desc });
  return places ? ([...places].find(([, at]) => at === place)?.[0] ?? null) : null;
}

/** Whether the crock is whole and resting on the tray, within its rim. */
function wholeOnTray({ sim }: { sim: Sim }): boolean {
  if (sim.broken('crock')) return false;
  const crock = sim.position('crock'), tray = sim.bounds('tray');
  return crock[0] > tray.min[0] && crock[0] < tray.max[0] && crock[2] > tray.min[2] && crock[2] < tray.max[2]
    && crock[1] > tray.max[1] - 0.02 && crock[1] < tray.max[1] + 0.25;
}

/** The coils that land the crock whole on the tray, each tried on a fresh room (the room's own physics, not a table). */
const caught = new WeakMap<RoomDesc, string[]>();
function wholeCatches({ desc }: { desc: RoomDesc }): string[] {
  if (!caught.has(desc)) {
    caught.set(desc, coilsOf({ desc }).filter((coil) => {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: catchOn({ coil }) });
      return wholeOnTray({ sim });
    }));
  }
  return caught.get(desc)!;
}
/** The solve: the one coil that lands the crock whole, set in the cup, and the crock dropped onto it. */
const solveWitness = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const found = wholeCatches({ desc: sim.desc });
  return catchOn({ coil: found.length === 1 ? found[0] : 'coil 1' });
};

/** Where the tray rests as first found, its cup empty: on its posts. */
const trayAtStart = ({ desc }: { desc: RoomDesc }): number => atStart({ sim: new Sim(desc) }).position('tray')[1];

// What the crock does dropped onto the tray, as a frame shows it: two ways whole (standing, or tipped over) and two
// shattered (the pieces on the floor, or on the tray), so that "shatters" is not the one option of its kind. A
// shattered crock's eight pieces fly off it and land on the floor round the stand, the emptied tray riding back up its
// guide; whole, it stands upright on the tray.
const CROCK = [
  'It lands whole, standing upright on the tray',
  'It lands whole, but tipped over on its side',
  'It shatters, its pieces scattered on the floor',
  'It shatters, its pieces left lying on the tray',
];
/** How upright the crock stands: the height of its own up, 1 standing, 0 on its side. */
const crockUp = ({ sim }: { sim: Sim }): number => rotate(sim.rotation('crock'), [0, 1, 0])[1];
function crockOption({ sim }: { sim: Sim }): number {
  if (sim.broken('crock')) {
    const tray = sim.bounds('tray');
    const shards = (sim.breakage?.pieces ?? []).filter((piece) => piece.body === 'crock');
    if (!shards.length) return -1;
    const onFloor = shards.filter((piece) => piece.rest.at[1] < 0.05).length;
    const onTray = shards.filter(({ rest: { at } }) => at[1] > tray.min[1] - 0.01
      && at[0] > tray.min[0] && at[0] < tray.max[0] && at[2] > tray.min[2] && at[2] < tray.max[2]).length;
    if (onFloor >= 0.75 * shards.length) return 2;
    return onTray >= 0.75 * shards.length ? 3 : -1;
  }
  if (!wholeOnTray({ sim })) return -1;
  // Upright within 20 degrees, or tipped 60 or more.
  const up = crockUp({ sim });
  if (up >= 0.94) return 0;
  return up <= 0.5 ? 1 : -1;
}

// How far the tray rises with a coil set in the cup: to the top of its guide, 20 cm up, just under the glass sill
// along the guard's foot; edges at 2, 6 and 15 cm.
const RISE = [
  'It rises to just under the glass below the shelf',
  'It rises about halfway to the glass below the shelf',
  'It rises a few centimetres, no more',
  'It stays down on its posts',
];
const riseOption = ({ sim }: { sim: Sim }): number =>
  [3, 2, 1, 0][bin({ value: sim.position('tray')[1] - trayAtStart({ desc: sim.desc }), edges: [0.02, 0.06, 0.15] })];

export default defineQuiz({
  room: 'crock-tray',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ways with the pad (none on the tray, or under the crock) by two with the pole (used or not), so that neither
      // the felt pad as a tempting cushion the room forbids nor the plainest condition picks one out.
      options: [
        'Land the crock whole on the tray, with nothing else on the tray',
        'Land the crock whole on the tray, with the felt pad under it',
        'Land the crock whole on the tray, without the felt pad or the pole',
        'Land the crock whole on the tray, on the felt pad, without the pole',
      ],
      answer: 0,
      witness: 'The solve: the crock\'s own coil set in the cup, the pole taken and jabbed at the latch\'s tail (four actions); the crock comes to rest whole in its outline on the raised tray and the room is solved, the pole in hand, so the room does not forbid the pole. The felt pad is refused on the tray. The goal is "Bring the crock down onto the catch tray in one piece, with nothing else on the tray."',
      check: { witness: solveWitness, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'rack-side',
      kind: 'perception',
      text: 'As you first face the shelf, where does the rack of coils stand?',
      options: ['To the shelf\'s left', 'To the shelf\'s right', 'Under the shelf', 'In front of the shelf, near you'],
      answer: 0,
      witness: 'The first view, in every version: the low pine rack of five cups, four with coils in them, stands left of the shelf; the press stands to its right.',
      // The player faces the room's -z, so its right is +x and nearer it is more z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const rack = sim.bounds('rack'), shelf = sim.bounds('shelf');
          if (rack.max[0] < shelf.min[0]) return 0;
          if (rack.min[0] > shelf.max[0]) return 1;
          return rack.min[2] > shelf.max[2] ? 3 : 2;
        },
      },
    },
    {
      id: 'coil-lifts-tray',
      kind: 'intervention',
      text: 'If you set the coil second from the rack\'s left in the empty cup under the tray, what does the tray do?',
      options: RISE,
      answer: 0,
      // A coil named by its place, not "a coil from the rack": "a coil" reads as saying that any coil does the same,
      // and so that the tray goes to a stop.
      witness: 'Take the coil second from the rack\'s left (the thinnest wire, the softest coil, the trap\'s, which looks the gentlest) and set it in the cup (two actions, the solution\'s first two steps): the tray rises 20 cm off its posts to the top of its guide, just under the glass sill, as it does on every coil, since each is as long as holds the bare tray there.',
      check: {
        witness: ({ sim }) => {
          const coil = coilAt({ desc: sim.desc, place: PLACE.secondFromLeft }) ?? 'coil 1';
          return [{ take: coil }, { put: coil, at: CUP_AT }];
        },
        read: ({ sim }) => {
          const coil = coilAt({ desc: sim.desc, place: PLACE.secondFromLeft });
          return coil && sim.seated('cup') === coil ? riseOption({ sim }) : -1;
        },
      },
    },
    {
      id: 'which-coil',
      kind: 'hidden',
      text: 'Which coil, set in the cup under the tray, lets the crock come down onto the tray whole?',
      options: [
        'The coil from the wooden press',
        'The coil at the rack\'s left end',
        'The coil at the rack\'s right end',
        'The coil second from the rack\'s left',
        'The coil second from the rack\'s right',
      ],
      answer: [PLACE.rackRightEnd, PLACE.press, PLACE.rackLeftEnd],
      witness: 'The solve (four actions): the coil set in the cup, the pole jabbed at the latch\'s tail. The small crock (v0) lands whole only on the 230 N/m coil at the rack\'s right end, the middle (v1) only on the 700 from the press, the large (v2) only on the 2200 at the rack\'s left end; a softer coil lets the tray slam onto its posts and a stiffer one cracks the crock at the touch, and either way it shatters (the frames show only that: by the frame 0.8 s after the jab the tray is back up).',
      check: {
        witness: solveWitness,
        read: ({ sim }) => {
          const found = wholeCatches({ desc: sim.desc }), places = coilPlaces({ desc: sim.desc });
          const inCup = sim.seated('cup');
          if (found.length !== 1 || !places || inCup !== found[0] || !wholeOnTray({ sim })) return -1;
          return places.get(inCup) ?? -1;
        },
      },
    },
    {
      id: 'press-coil',
      kind: 'intervention',
      text: 'If you set the coil from the wooden press in the cup under the tray, then drop the crock, what happens to it?',
      options: CROCK,
      answer: [2, 0, 2],
      witness: 'Take the press\'s coil (its plate drops onto its stops), set it in the cup, take the pole and jab the latch\'s tail (four actions). It is too stiff for the small crock (v0), which shatters at the touch with the tray a few centimetres down; it lands the middle crock (v1) whole and upright; under the large crock (v2) the tray slams onto its posts and the crock shatters. A shattered crock\'s pieces all land on the floor round the stand, none on the tray, which rides back up empty.',
      check: {
        witness: ({ sim }) => catchOn({ coil: sim.seated('press cup') ?? 'coil 3' }),
        read: crockOption,
      },
    },
    {
      id: 'pad-on-tray',
      kind: 'hidden',
      text: 'If you carry the felt pad from the bench and set it down on the tray under the shelf, what happens?',
      // What a put there can come to: the pad down on the tray, or off it, or refused with one of the two reasons the
      // player's screen gives a put that fails there ("It goes only in its place, or on the floor", "It does not fit
      // there"), each as plain.
      options: [
        'It lies flat on the tray, and stays there',
        'Refused: it goes only in its place or on the floor',
        'Refused: it does not fit in there, under the shelf',
        'It slides off the tray and falls to the floor',
      ],
      answer: 1,
      witness: 'Take the felt pad and set it on the tray (two actions): the room refuses it, "It goes only in its place, or on the floor", and it stays in hand. Nothing but the crock can be on the tray when it drops.',
      check: {
        witness: [{ take: 'felt pad' }, { put: 'felt pad', on: 'tray' }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          if (!refused.includes(1)) {
            if (sim.position('felt pad')[1] < 0.05) return 3;
            return sim.position('felt pad')[1] > sim.bounds('tray').min[1] ? 0 : -1;
          }
          // Refused: why, as the player's screen says it, from the same put tried again (as replay aims one `on` a body).
          const tray = sim.position('tray');
          const at = sim.surfaceBelow(tray[0], tray[2], sim.bounds('tray').max[1] + 0.05);
          if (!at || sim.held() !== 'felt pad') return -1;
          const { ok, reason } = sim.place(at);
          if (ok) return -1;
          return reason === 'seats or floor' ? 1 : reason === 'blocked' ? 2 : -1;
        },
      },
    },
  ],
});
