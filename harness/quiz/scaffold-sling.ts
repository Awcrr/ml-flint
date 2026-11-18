//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Scaffold hoist and sling's quiz: a gantry whose trolley carries a hand winch, its yellow hook block hanging the two
// cords of a sling, each ending in a blue snap hook in one of a girder's four pairs of lifting eyes, the end pair as
// found, and a scaffold beyond with the girder's outline on its deck. The crux is that the flatter the legs, the harder
// they pull: the end pair snaps both cords as they take the load, a pair further in holds but hangs the girder lower.
// The versions change the girder's depth and weight and the deck's height, and so which pair holds and clears it.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { cross, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, tryPlay } from '../quiz.ts';

/** A body's place as the room is first found: a fresh room, come to rest. */
const startPosition = ({ desc, body }: { desc: RoomDesc; body: string }) => atStart({ sim: new Sim(desc) }).position(body);

/** How far the yellow hook block has risen from where it hangs as first found (negative for come down). */
const blockRisen = ({ sim }: { sim: Sim }): number => sim.position('hook block')[1] - startPosition({ desc: sim.desc, body: 'hook block' })[1];

/** Which way of the hand wheel (in Sim.click's terms) winds the yellow block up, tried on a fresh room as first found:
 * the one whose click raises it plainly, the other otherwise. */
const raisingWay = ({ desc }: { desc: RoomDesc }): 1 | -1 => {
  const fresh = atStart({ sim: new Sim(desc) });
  tryPlay({ sim: fresh, steps: [{ click: 'hand wheel', times: 1 }] });
  return blockRisen({ sim: fresh }) >= SEEN.metres ? 1 : -1;
};

/** The hue (degrees) and spread (0 to 1, how far from grey) of a colour like '#4fb0a5'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'scaffold-sling',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Lay the girder along the scaffold\'s deck, both cords whole',
        'Lay the girder across the scaffold\'s deck, both cords whole',
        'Lay the girder along the foot of the scaffold, both cords whole',
        'Lay the girder across the foot of the scaffold, both cords whole',
      ],
      answer: 0,
      witness: 'The first view shows the girder\'s orange outline lying flat on the scaffold\'s deck. The solve: both hooks into the version\'s pair of eyes, the hand wheel wound to its stop, the trolley run over the deck and the block let down four clicks; balloons fall as the girder lands in its outline, both cords whole, the block below the top. Every option keeps the cords whole, so that the other questions\' snapping cords point to none of them, and the four cross where (the deck or the scaffold\'s foot) with which way (along the scaffold, as the outline lies, or across it), so that neither alone picks one. The goal is "Land the girder on the scaffold in its outline, with both legs of the sling whole."',
    },
    {
      id: 'hand-wheel-colour',
      kind: 'perception',
      text: 'What colour is the large spoked hand wheel?',
      // No other question names a colour these options hold, so none is ruled out by the other questions' words.
      options: ['Teal green', 'Brick red', 'Wood brown', 'Dark grey'],
      answer: 0,
      witness: 'The first view, in every version: the big spoked hand wheel at the top, on the trolley, in the room\'s teal (the palette\'s worked colour, #4fb0a5), like the trolley it hangs from; the drum beside it is wood brown, the girder brick red.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const winch = sim.desc.bodies.find((body) => body.id === 'winch')!;
          const palette = paletteById(sim.desc.palette);
          // The rim and spokes have no colour of their own: a worked part's, as the view draws them (src/view/scene.ts).
          const rim = winch.parts.find((part) => part.color === undefined);
          if (!rim || winch.role !== 'worked') return -1;
          const { hue, spread } = hueOf({ color: colourIn({ palette, colour: palette.worked }) });
          if (spread < 0.12) return 3;
          if (hue >= 150 && hue <= 200) return 0;
          if (hue < 15 || hue >= 340) return 1;
          return hue >= 18 && hue <= 45 ? 2 : -1;
        },
      },
    },
    {
      id: 'wheel-top-way',
      kind: 'wiring',
      text: 'Which way does the top of the spoked hand wheel turn as it winds the yellow block up?',
      // Not which button: a click pushes the spot clicked (a right click pulls it), so a left click winds the block up
      // or lets it down by where on the wheel it is made and from where. Which way the wheel turns to wind is the room's.
      options: ['Toward the scaffold', 'Away from the scaffold', 'Toward the left wall', 'Toward the right wall'],
      answer: 1,
      witness: 'One click of the hand wheel that winds the block up (one action; from where the player first stands, a right click on the wheel\'s top, pulling it, or a left click low on it): the wheel turns an eighth of a turn about its axle along the gantry, its top and the wooden grip there coming back away from the scaffold, toward the trestles and the player, and the block rises 5 cm. A click pushing the top toward the scaffold, as found, goes no further (wheel-let-down).',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ click: 'hand wheel', times: raisingWay({ desc: sim.desc }) }],
        read: ({ sim }) => {
          if (blockRisen({ sim }) < SEEN.metres) return -1;
          // Where the top of the wheel went: the point over its axle, turned with it (the axle stays put on the trolley).
          const top: Vec3 = [0, 0.3, 0];
          const before = atStart({ sim: new Sim(sim.desc) }).rotation('winch');
          const moved = sub(rotate(sim.rotation('winch'), top), rotate(before, top));
          // Toward the scaffold: level, from the wheel to the deck's middle. Right: as the player first faces the room.
          const deck = sim.bounds('deck'), wheelAt = sim.position('winch');
          const toScaffold = normalize([(deck.min[0] + deck.max[0]) / 2 - wheelAt[0], 0, (deck.min[2] + deck.max[2]) / 2 - wheelAt[2]]);
          const { at, look } = sim.desc.spawn;
          const right = cross(normalize([look[0] - at[0], 0, look[2] - at[1]]), [0, 1, 0]);
          const along = dot(moved, toScaffold), across = dot(moved, right);
          if (Math.max(Math.abs(along), Math.abs(across)) < SEEN.metres) return -1;
          if (Math.abs(along) >= Math.abs(across)) return along > 0 ? 0 : 1;
          return across > 0 ? 3 : 2;
        },
      },
    },
    {
      id: 'wheel-let-down',
      kind: 'hidden',
      text: 'If you turn the spoked hand wheel to let the yellow block down, what happens?',
      options: [
        'It will not turn that way at all',
        'It lets the block down onto the girder',
        'It lets the block down, the cords sagging',
        'It turns, but the block stays where it is',
      ],
      answer: 0,
      witness: 'One click of the hand wheel the other way from the one that winds the block up (one action; from where the player first stands, a left click on the wheel\'s top, the grip, pushing it toward the scaffold): the winch is at its lowest stop as found, and the screen says "It goes no further that way. Right-click to bring it back." Nothing moves. The check first tries the winding way on a fresh room, to know which way is which: with the reset, three actions.',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ click: 'hand wheel', times: -raisingWay({ desc: sim.desc }) }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return 0;
          if (blockRisen({ sim }) <= -SEEN.metres) {
            const onGirder = sim.bounds('hook block').min[1] - sim.bounds('girder').max[1] < 0.03;
            return onGirder ? 1 : 2;
          }
          return motion.get('winch')!.degrees >= SEEN.degrees ? 3 : -1;
        },
      },
    },
    {
      id: 'trolley-click-block',
      kind: 'intervention',
      text: 'If you click the trolley one stop toward the scaffold, what does the yellow block do?',
      // Two options a hanging block might do as its trolley runs (lag, swing on), two it might do going along.
      options: ['It goes along under the trolley', 'It stays back near where it hung', 'It goes along, dragging the girder after it', 'It swings out ahead of the trolley'],
      answer: 1,
      witness: 'One click of the trolley toward the scaffold (one action): it runs 40 to 48 cm, but the block moves only 9 to 15 cm after it, its strands slanting back, held by the sling\'s cords to the girder, which stays in its saddles; the cords hold (221 N at most, in v0). A second click is held back, the trolley going no further. (A Shift-click, or clicks less than about 3 s apart, in v0 alone pulls the cords past their strength and snaps both; not asked.)',
      check: {
        witness: [{ click: 'trolley', times: 1 }],
        read: ({ sim }) => {
          const trolleyRun = startPosition({ desc: sim.desc, body: 'trolley' })[2] - sim.position('trolley')[2];
          const blockRun = startPosition({ desc: sim.desc, body: 'hook block' })[2] - sim.position('hook block')[2];
          if (trolleyRun < 0.25) return -1;
          // How far the block came after the trolley, as a share of the trolley's run: a third at most as it hangs back.
          const share = blockRun / trolleyRun;
          if (share < 0.5) return 1;
          if (share >= 1.25) return 3;
          if (share < 0.75) return -1;
          const girderMoved = Math.hypot(...[0, 1, 2].map((axis) => sim.position('girder')[axis] - startPosition({ desc: sim.desc, body: 'girder' })[axis]));
          return girderMoved >= SEEN.metres ? 2 : 0;
        },
      },
    },
    {
      id: 'hoist-as-found',
      kind: 'hidden',
      text: 'If you wind the spoked hand wheel five clicks to raise the yellow block, what happens?',
      options: [
        'The girder lifts off its trestles, level',
        'One cord snaps, and the other lifts one end',
        'Both cords snap before the girder lifts',
        'The cords draw taut, but the girder stays down',
      ],
      answer: 2,
      witness: 'Five clicks of the hand wheel, one Shift-click (one action): the hooks in the end eyes leave the cords lying nearly flat along the girder, and as they take its weight each pulls far past its 300 N (341 to 536 N), and both snap together before the girder leaves its saddles, at the second click in v0, the third in v1 and the fourth in v2, single, quick or Shift clicks alike.',
      check: {
        witness: ({ sim }): SolutionStep[] => [{ click: 'hand wheel', times: 5 * raisingWay({ desc: sim.desc }) }],
        read: ({ sim }) => {
          const leftSnapped = sim.broken('left leg'), rightSnapped = sim.broken('right leg');
          if (leftSnapped && rightSnapped) return 2;
          if (leftSnapped || rightSnapped) return 1;
          const girderRisen = sim.position('girder')[1] - startPosition({ desc: sim.desc, body: 'girder' })[1];
          return girderRisen >= SEEN.metres ? 0 : 3;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change the girder (10, 16 or 20 cm deep; 19, 36.5 or 50 kg with its hooks) and the '
    + 'deck\'s height (1.36, 0.90 or 0.53 m), and so which pair of eyes both holds and clears the deck. Whether a pair '
    + 'holds shows only once both hooks are moved into it (four actions) and the hand wheel is wound until its cords '
    + 'take the girder (two Shift-clicks or more), whether it clears only at the top of the hoist (28 clicks, six '
    + 'actions alone): past the four a witness may cost. Every move of four actions or fewer from the start does alike '
    + 'in each version: the hand wheel winds the block up one way and goes no further the other, the hooks as found snap '
    + 'both cords within five clicks of it (at which click, the second, third or fourth, turns on millimetres of slack '
    + 'set by the girder\'s depth, not on the crux, and is not asked), a trolley click leaves the block hanging back with '
    + 'the cords whole and a second is held back, and one hook moved in and the wheel wound five or ten clicks snaps '
    + 'neither cord. Only v0 tells apart in a short move: there quick or Shift clicks of the trolley as first found snap '
    + 'both cords (306 N against their 300), a margin too thin, and a timing a witness\'s steps (a stop at a time, each '
    + 'let come to rest) do not play, to ask.',
});
