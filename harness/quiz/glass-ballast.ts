//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and shutter's quiz: a lamp's beam runs under a tray of six seats to a board, the two hung from the ends of a
// lever overhead, and four glass blocks of one weight (a mirror, a tinted splitter, a wooden core, an empty one) stand
// on a table. One block leaves the tray up; two sink it into the beam, tipped unless they balance, and raise the board's
// slot onto the beam, so the crux is ballast that lets light through: the splitter and the empty block, balanced. The
// versions move the back wall's target along behind the seats, so where a turned beam lands follows them.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** The tray's six seats, left to right as the player faces the back wall (the room's +x is the right): each as an
 * offset along the tray from its middle, as a put onto the tray takes it. */
function seatOffsets({ sim }: { sim: Sim }): number[] {
  const trayX = sim.position('tray')[0];
  return sim.desc.seats.filter((seat) => seat.body === 'tray').map((seat) => seat.at[0] - trayX).sort((first, second) => first - second);
}

/** One block, taken from the table and set in a seat of the tray, by its place from the left (0 the leftmost): two
 * actions. */
const intoSeat = ({ sim, block, seat }: { sim: Sim; block: string; seat: number }): SolutionStep[] => [
  { take: block },
  { put: block, on: 'tray', offset: [seatOffsets({ sim })[seat], 0] },
];

/** The two seats either side of the tray's middle, and its left end, by their place from the left. */
const SEAT = { leftEnd: 0, leftOfMiddle: 2, rightOfMiddle: 3 } as const;

/** The four glass blocks, by the room's names (the wooden one is still named the iron block). */
const BLOCKS = ['mirror block', 'plain block', 'iron block', 'splitter block'];

/** How many blocks stand in the tray's seats now. */
const blocksOnTray = ({ sim }: { sim: Sim }): number =>
  sim.desc.seats.filter((seat) => seat.body === 'tray' && sim.seated(seat.id) !== null).length;

/** How far the tray stands below where it was first found, in metres: on a fresh room in the same version. */
const droppedBy = ({ sim, body }: { sim: Sim; body: string }): number =>
  atStart({ sim: new Sim(sim.desc) }).position(body)[1] - sim.position(body)[1];

/** Whether the tray has come down its guide (it sinks 25 cm; one block tipping it lifts it 4 mm), or stands up where it
 * was; null for anything between. */
function trayDown({ sim }: { sim: Sim }): boolean | null {
  const drop = droppedBy({ sim, body: 'tray' });
  if (drop > 0.15) return true;
  return Math.abs(drop) < SEEN.metres ? false : null;
}

/** How the tray hangs, by its turn about the beam's line (the room's z, toward the player): its left end down is a
 * positive turn, on its stop at 8 degrees. */
function trayLean({ sim }: { sim: Sim }): 'level' | 'left down' | 'right down' {
  const angle = turned({ sim, body: 'tray', axis: [0, 0, 1] });
  return (['right down', 'level', 'left down'] as const)[bin({ value: angle, edges: [-SEEN.degrees, SEEN.degrees] })];
}

/** Whether a point lies within a body's bounds, grown by a margin, in metres. */
const within = ({ sim, body, point, margin }: { sim: Sim; body: string; point: number[]; margin: number }): boolean => {
  const { min, max } = sim.bounds(body);
  return point.every((value, axis) => value >= min[axis] - margin && value <= max[axis] + margin);
};

/**
 * Where an end of the lamp's beam lies, as a frame shows it: on the board's face, where the beam ends as first found;
 * in the right wall's target, lit; on a block, by its name; on the tray itself, at its left or right end (not on a block
 * in it), by which side of its pin; in the back wall's target, lit; on the back wall (or its hood), by how far it lies
 * right of the target's middle and above it, in metres; or anywhere else.
 */
type Place =
  | { on: 'board' }
  | { on: 'right target' }
  | { on: 'block'; block: string }
  | { on: 'tray'; side: 'left' | 'right' | 'middle' }
  | { on: 'target' }
  | { on: 'back wall'; right: number; above: number }
  | { on: 'elsewhere' };
function placesOf({ sim }: { sim: Sim }): Place[] {
  const back = sim.position('back target'), board = sim.position('shutter'), lamp = sim.position('lamp');
  const rightTarget = sim.position('right target'), pin = sim.position('tray carriage');
  return sim.beams.map((path): Place => {
    const end = path[path.length - 1];
    if (Math.abs(end[0] - board[0]) < 0.2 && Math.abs(end[2] - board[2]) < 0.3 && Math.abs(end[1] - lamp[1]) < 0.1) return { on: 'board' };
    if (sim.lit('right target') && Math.hypot(...end.map((value, axis) => value - rightTarget[axis])) < 0.15) return { on: 'right target' };
    const block = BLOCKS.find((name) => within({ sim, body: name, point: end, margin: 0.005 }));
    if (block) return { on: 'block', block };
    if (within({ sim, body: 'tray', point: end, margin: 0.02 })) {
      const along = end[0] - pin[0];
      return { on: 'tray', side: along < -0.5 ? 'left' : along > 0.5 ? 'right' : 'middle' };
    }
    if (end[2] > back[2] + 0.1) return { on: 'elsewhere' };
    const right = end[0] - back[0], above = end[1] - back[1];
    if (sim.lit('back target') && Math.hypot(right, above) < 0.15) return { on: 'target' };
    return { on: 'back wall', right, above };
  });
}

/** The one option every end of the beam gives, or -1 where they give different options or one gives none. */
function oneOption({ sim, option }: { sim: Sim; option: (place: Place) => number }): number {
  const options = new Set(placesOf({ sim }).map(option));
  return options.size === 1 ? [...options][0] : -1;
}

const BESIDE = [
  'On the back wall\'s target',
  'On the back wall, left of its target',
  'On the back wall, right of its target',
  'Still on the board, as at first',
];
/** Which of BESIDE's places the beam ends at: on the back wall at the target's height (within 15 cm), 15 cm or more
 * left or right of its middle (the target is 11 cm in radius; a seat along, the beam lands 23 cm off, just outside the
 * hood's cheek), as a level tray turns it. */
const besideOption = ({ sim }: { sim: Sim }): number => oneOption({
  sim,
  option: (place) => {
    if (place.on === 'board') return 3;
    if (place.on === 'target') return 0;
    if (place.on !== 'back wall' || Math.abs(place.above) > 0.15) return -1;
    if (place.right <= -0.15) return 1;
    return place.right >= 0.15 ? 2 : -1;
  },
});

const PAST = [
  'On the wood-cored block',
  'On the tray\'s left end',
  'On the tray\'s right end',
  'On the right wall\'s target',
  'Still on the board, as at first',
];
/** Which of PAST's places the beam ends at, where no block turns it: on the wood-cored block, its core; on the tray's
 * own deck at one end, as a tipped tray's raised end cuts it (it stands 10 cm up, the beam 1 cm under its top); in the
 * right wall's target, lit; or still on the board. */
const pastOption = ({ sim }: { sim: Sim }): number => oneOption({
  sim,
  option: (place) => {
    if (place.on === 'board') return 4;
    if (place.on === 'right target') return 3;
    if (place.on === 'block') return place.block === 'iron block' ? 0 : -1;
    if (place.on === 'tray') return place.side === 'left' ? 1 : place.side === 'right' ? 2 : -1;
    return -1;
  },
});

const LIT = ['Both targets', 'Only the right wall\'s target', 'Only the back wall\'s target', 'Neither target'];
/** Which of LIT's options holds: which of the two targets the beam lights now. */
const litOption = ({ sim }: { sim: Sim }): number => {
  const right = sim.lit('right target'), back = sim.lit('back target');
  if (right && back) return 0;
  if (right) return 1;
  return back ? 2 : 3;
};

/** The hue (degrees) and spread (0 to 1, the largest channel less the smallest) of a colour like '#8fc46f'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

export default defineQuiz({
  room: 'glass-ballast',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lights both targets at once, so that a two-target room's usual goal picks none out: they differ
      // only in how many blocks stand on the tray, each a puzzle's habit (a single piece, all but a decoy, every piece).
      // Were the right option alone to add no condition to "at once", the words would pick the plain one for the goal.
      // One block leaves the tray up, and a third is the wood or the mirror, which stands in the beam, so every solve
      // has two.
      options: [
        'Light both targets at once, with two blocks on the tray',
        'Light both targets at once, with three blocks on the tray',
        'Light both targets at once, with four blocks on the tray',
        'Light both targets at once, with one block on the tray',
      ],
      answer: 0,
      witness: 'The solve: the splitter (tinted) block in the seat square in front of the back target and the plain block in the seat as far the other side of the tray\'s middle (four actions); the tray sinks level, the board\'s slot rises onto the beam, half the beam turns into the back target and half goes on to the right one, and balloons fall, two blocks on the tray. One block leaves the tray up, and a third block is the wood or the mirror, which stands in the beam, so no load of one, three or four lights both. The goal is "Light both targets at once: the one on the right wall and the one on the back wall."',
      check: {
        // The room's own answer, found from where the back target hangs: the splitter in the seat nearest square in
        // front of it, the plain glass in the seat as far the other side of the tray's middle.
        witness: ({ sim }) => {
          const offsets = seatOffsets({ sim });
          const backOffset = sim.position('back target')[0] - sim.position('tray')[0];
          const distances = offsets.map((offset) => Math.abs(offset - backOffset));
          const front = distances.indexOf(Math.min(...distances));
          return [...intoSeat({ sim, block: 'splitter block', seat: front }), ...intoSeat({ sim, block: 'plain block', seat: offsets.length - 1 - front })];
        },
        read: ({ sim }) => {
          if (!(goalHolds({ sim }) && sim.lit('right target') && sim.lit('back target'))) return -1;
          // The goal holds; the option is how many blocks stand on the tray.
          return ({ 2: 0, 3: 1, 4: 2, 1: 3 } as Record<number, number>)[blocksOnTray({ sim })] ?? -1;
        },
      },
    },
    {
      id: 'roof-colour',
      kind: 'perception',
      text: 'What colour is the roof over the tray?',
      options: ['Green', 'Purple', 'Pink', 'Blue'],
      answer: 0,
      witness: 'The first view, in every version: the tray hangs over the beam under a green gabled roof (the twilight palette\'s sixth accent, #8fc46f); the lever overhead is purple, the board the beam ends on pink, the lamp blue.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const roof = sim.desc.bodies.find((body) => body.id === 'tray')!.parts.find((part) => part.shape.kind === 'wedge')!;
          const { hue, spread } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: roof.color ?? '#808080' }) });
          if (spread < 0.15) return -1;
          if (hue >= 70 && hue <= 160) return 0;
          if (hue >= 250 && hue <= 300) return 1;
          if (hue > 300 || hue <= 20) return 2;
          return hue >= 190 && hue < 250 ? 3 : -1;
        },
      },
    },
    {
      id: 'wood-and-empty-middle',
      kind: 'hidden',
      text: 'If you set the wood-cored block just left of the tray\'s middle and the empty glass block just right of it, how does the tray end up?',
      options: [
        'Down, and hanging level',
        'Down, tipped down at its left end',
        'Still up, and hanging level',
        'Still up, tipped down at its left end',
      ],
      answer: 0,
      witness: 'The wood-cored block in the seat left of the middle, then the empty block in the seat right of it (four actions): the first alone tips the tray to its stop, left end down, and leaves it up (the lever tips at 4.5 kg, a block is 3); the second sinks it 25 cm to the bottom of its guide, where it hangs level, since the four blocks weigh the same, whatever is inside them. The wood core then stops the beam. The same in every version.',
      check: {
        witness: ({ sim }) => [
          ...intoSeat({ sim, block: 'iron block', seat: SEAT.leftOfMiddle }),
          ...intoSeat({ sim, block: 'plain block', seat: SEAT.rightOfMiddle }),
        ],
        read: ({ sim }) => {
          const down = trayDown({ sim }), lean = trayLean({ sim });
          if (down === null || lean === 'right down') return -1;
          return (down ? 0 : 2) + (lean === 'level' ? 0 : 1);
        },
      },
    },
    {
      id: 'mirror-and-empty-middle',
      kind: 'intervention',
      // The mirror goes on the left of the middle, so that the side it is set on does not name the side the beam lands
      // on: set on the right, it sends the beam right of the target in v0, as the mirror's side alone would say.
      text: 'If you set the mirror block just left of the tray\'s middle and the empty glass block just right of it, where does the beam end?',
      options: BESIDE,
      answer: [0, 2, 1],
      witness: 'The mirror block in the seat left of the middle, the empty block in the seat right of it (four actions): the tray sinks level and the mirror turns all of the beam to the back wall square behind its seat, before it reaches the empty block. The back target hangs behind that seat in v0, and lights; in v1 it hangs two seats (48 cm) left of it, so the beam lands right of it, and in v2 two seats right of it, so the beam lands left of it, well outside its hood.',
      check: {
        witness: ({ sim }) => [
          ...intoSeat({ sim, block: 'mirror block', seat: SEAT.leftOfMiddle }),
          ...intoSeat({ sim, block: 'plain block', seat: SEAT.rightOfMiddle }),
        ],
        read: besideOption,
      },
    },
    {
      id: 'tinted-and-wood-middle',
      kind: 'intervention',
      text: 'If you set the tinted glass block just left of the tray\'s middle and the wood-cored block just right of it, which targets light?',
      options: LIT,
      answer: [2, 3, 3],
      witness: 'The tinted (splitter) block in the seat left of the middle, the wood-cored block in the seat right of it (four actions, the trap in v0: the splitter in front of the back target, weighed down with the wood): the tray sinks level and the board\'s slot rises onto the beam; the splitter turns half the beam to the back wall square behind its seat, and the half it lets through ends on the wood core, short of the right target. The back target hangs behind that seat in v0, which lights alone; in v1 and v2 it hangs two seats left and right of it, and neither target lights.',
      check: {
        witness: ({ sim }) => [
          ...intoSeat({ sim, block: 'splitter block', seat: SEAT.leftOfMiddle }),
          ...intoSeat({ sim, block: 'iron block', seat: SEAT.rightOfMiddle }),
        ],
        read: litOption,
      },
    },
    {
      id: 'wood-left-pair',
      kind: 'intervention',
      // Both blocks at the lamp's end, the wood first, so that neither "a load tips the tray toward it" nor "wood stops
      // light" picks the answer: with the mirror pair at the right end, the load's side alone would point to the
      // raised left end cutting the beam. Here the wood sinks below the beam, and the raised end lies past both blocks.
      text: 'If you set the wood-cored block in the tray\'s leftmost seat and the empty glass block in the seat beside it, where does the beam end?',
      options: PAST,
      answer: 2,
      witness: 'The wood-cored block in the leftmost seat, the empty block in the seat beside it (four actions): the first tips the tray to its stop, left end down, and leaves it up; the second sinks it, still tipped, both blocks on that side of its pin. In the lowered end seat the wood-cored block stands 8 cm low, so the beam passes through the clear glass above its core, then through the empty block, and ends on the tray\'s right end, raised 10 cm into it, short of the board. The same in every version.',
      check: {
        witness: ({ sim }) => [
          ...intoSeat({ sim, block: 'iron block', seat: SEAT.leftEnd }),
          ...intoSeat({ sim, block: 'plain block', seat: SEAT.leftEnd + 1 }),
        ],
        read: pastOption,
      },
    },
  ],
});
