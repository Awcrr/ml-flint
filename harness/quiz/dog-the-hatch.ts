//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch on springs' quiz: a steel cover on a coil spring under each corner, tipped by an iron block bolted on by one
// side, and a clamp (a dog) at each corner that clicks up, partway and down, pressing its corner onto the frame. The
// crux is that the rigid cover rocks on its diagonals: the clamp that starts down holds the far corners too high for all
// but one other clamp, so it must come off first. The versions turn the block to another side, and with it the clamp
// that starts down and the low corner, so what two clicks on the left or the far clamp do follows the version.

import { add, length, rotate, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { paletteById, colourIn } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz } from '../quiz.ts';

/** The clamps, by the room's names, front (towards the player) first. As first faced from the room's start, the front
 * left is the left corner, the front right the near one, the back right the right one and the back left the far one. */
const DOGS = ['front left dog', 'front right dog', 'back right dog', 'back left dog'];
/** The cover's half-width, as the room builds it: its corners stand this far out along x and z from its middle. */
const HALF = 0.6;

/** The stop a clamp stands at (0 up, 1 partway, the last down), and its last stop, down on its corner. */
const stopOf = ({ sim, dog }: { sim: Sim; dog: string }): number => sim.stop(sim.handle(dog).joint);
const downStop = ({ sim, dog }: { sim: Sim; dog: string }): number =>
  sim.desc.joints.find((joint) => joint.id === sim.handle(dog).joint)!.stops!.length - 1;

/** Pin to the toe of a clamp's lug, as the room builds it: in the clamp's own frame the toe stands this far straight
 * below its pin, the clamp's middle. */
const TOE = 0.28;
/** Where the toe of a clamp's lug stands. */
const toeOf = ({ sim, dog }: { sim: Sim; dog: string }): Vec3 =>
  add(sim.position(dog), rotate(sim.rotation(dog), [0, -TOE, 0]));
/** Whether a clamp hangs straight below its pin, as far down as it swings. */
const hangsDown = ({ sim, dog }: { sim: Sim; dog: string }): boolean =>
  toeOf({ sim, dog })[1] < sim.position(dog)[1] - 0.9 * TOE;
/** Whether a click by the handle's way (times +1) swings a raised clamp down, as the room is first found: the toe of
 * its lug moves mostly downward (Sim.clickMotion). */
const swingsDown = ({ sim, dog }: { sim: Sim; dog: string }): boolean => {
  const first = atStart({ sim: new Sim(sim.desc) });
  const motion = first.clickMotion({ handleId: first.handle(dog).id, at: toeOf({ sim: first, dog }) });
  return motion !== null && motion.velocity[1] < -0.5 * length(motion.velocity);
};

/** The clamp that stands down on its corner as the room is first found: one in every version. */
const startsDown = ({ sim }: { sim: Sim }): string => {
  const first = atStart({ sim: new Sim(sim.desc) });
  const down = DOGS.filter((dog) => stopOf({ sim: first, dog }) === downStop({ sim: first, dog }));
  if (down.length !== 1) throw new Error(`${down.length} clamps start down`);
  return down[0];
};

/** How high each corner of the cover stands (metres), keyed by its signs along x and z ('-1,1' the front left). */
function cornerHeights({ sim }: { sim: Sim }): Map<string, number> {
  const heights = new Map<string, number>();
  for (const signX of [-1, 1]) for (const signZ of [-1, 1]) {
    const corner: Vec3 = [HALF * signX, 0, HALF * signZ];
    heights.set(`${signX},${signZ}`, add(sim.position('cover'), rotate(sim.rotation('cover'), corner))[1]);
  }
  return heights;
}
/** The corner a clamp stands at, keyed as cornerHeights keys it. */
const cornerOf = ({ sim, dog }: { sim: Sim; dog: string }): string => {
  const [x, , z] = sim.position(dog);
  return `${Math.sign(x)},${Math.sign(z)}`;
};
// The cover's sides, each by its two corners, and the side across from each.
const SIDES: Record<string, { corners: string[]; across: string }> = {
  front: { corners: ['-1,1', '1,1'], across: 'back' },
  back: { corners: ['-1,-1', '1,-1'], across: 'front' },
  left: { corners: ['-1,1', '-1,-1'], across: 'right' },
  right: { corners: ['1,1', '1,-1'], across: 'left' },
};
/** The side the cover tips down on: the side whose two corners stand lowest, on average. */
const lowSide = ({ heights }: { heights: Map<string, number> }): string => {
  const mean = ({ side }: { side: string }) => SIDES[side].corners.reduce((sum, corner) => sum + heights.get(corner)!, 0) / 2;
  return Object.keys(SIDES).reduce((lowest, side) => (mean({ side }) < mean({ side: lowest }) ? side : lowest));
};

// What swinging a clamp down two stops leaves it as: down on its corner; the lug leaning on its corner's lip, too high,
// and falling back to the middle stop, "Something is holding it back"; refused, since it already stands down; or up
// again.
// The two ways of being stopped short are worded alike, differing only in where the clamp ends, so that a reader who
// expects the clamps to be held back (a rocking cover, a puzzle's obvious move failing) is not led to one of them.
const TWICE = [
  'It swings all the way down and stays there',
  'It swings down, then falls back partway up',
  'It cannot move: it is all the way down',
  'It swings down, then falls back all the way up',
];
const twiceOption = ({ sim, dog, refused }: { sim: Sim; dog: string; refused: number[] }): number => {
  const stop = stopOf({ sim, dog });
  if (refused.includes(0)) return stop === downStop({ sim, dog }) ? 2 : -1;
  if (stop === downStop({ sim, dog })) return 0;
  return stop === 1 ? 1 : stop === 0 ? 3 : -1;
};
/** The question of swinging a corner's clamp, as first faced, down two stops: two clicks by the handle's way. The
 * corner is named whole (`where`, as in "the cover's left corner"). */
const twice = ({ id, where, dog, witness }: { id: string; where: string; dog: string; witness: string }) => ({
  id,
  kind: 'intervention' as const,
  text: `If you swing the clamp at ${where} down two stops, what does it do?`,
  options: TWICE,
  witness,
  check: {
    witness: [{ click: dog, times: 2 }],
    // Its first click refused, where it stands down already: the player's screen says it goes no further.
    tolerant: true,
    // The way, down, checked: a clamp that refuses it hangs straight below its pin; on a raised one the lug's toe
    // moves down for the click by the handle's way.
    read: ({ sim, refused }: { sim: Sim; refused: number[] }) => {
      if (refused.includes(0) ? !hangsDown({ sim, dog }) : !swingsDown({ sim, dog })) return -1;
      return twiceOption({ sim, dog, refused });
    },
  },
});

/** The hue (degrees) of a colour like '#e8c552'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'dog-the-hatch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // All four clamp the cover flat on its frame, since a hatch's clamps are for that (which would pick out a right
      // one alone so worded among two clamps or a cover held above its frame), as Barge trim's: they differ in what
      // becomes of the black block, the iron weight, which cannot be moved (it is welded on), so every solve leaves it.
      options: [
        'Clamp the cover flat on its frame, the black block left as it lies',
        'Clamp the cover flat on its frame, the black block in the middle',
        'Clamp the cover flat on its frame, the black block on the other side',
        'Clamp the cover flat on its frame, the black block off the cover',
      ],
      answer: 0,
      witness: 'The solve, and the outlines: the cover\'s outline lies flat on the frame and every clamp\'s outline hangs down on its corner; the black block, the iron weight, is welded to the cover (a take of it is refused, not carryable), so it lies where it was when the balloons fall. The goal is "Press the hatch cover flat onto its frame with the four corner clamps, each swung all the way down."',
    },
    {
      id: 'wedge-colour',
      kind: 'perception',
      text: 'What colour are the wedge-shaped blocks on the four corners of the cover?',
      options: ['Yellow', 'Blue', 'Red', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a yellow wedge (the lip a clamp rides down, the harbour palette\'s accent #e8c552) on each corner of the grey cover, beside the blue clamps.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          // The lips are the cover's four parts in a colour of their own; the plate and its ears are the cover's grey.
          const colours = sim.desc.bodies.find((body) => body.id === 'cover')!.parts
            .map((piece) => colourIn({ palette, colour: piece.color ?? '#808080' }));
          const lips = [...new Set(colours.filter((colour) => colours.filter((other) => other === colour).length === 4))];
          if (lips.length !== 1) return -1;
          const hue = hueOf({ color: lips[0] });
          if (hue < 0) return 3;
          if (hue >= 35 && hue <= 70) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          return hue >= 340 || hue <= 15 ? 2 : -1;
        },
      },
    },
    {
      id: 'lift-down-clamp',
      kind: 'wiring',
      text: 'What does raising the clamp that starts swung down by one stop do to the cover?',
      options: [
        'Its corner rises, and the cover still tips the same way',
        'Its corner rises, and the whole cover comes level',
        'Its corner rises, and the cover now tips the opposite way',
        'Its corner stays down, and the cover does not move',
      ],
      answer: 0,
      witness: 'Raise the clamp hanging down at the start one stop (the left one in v0, the far one in v1, the right one in v2), one action: it swings up to its middle stop, the toe of its lug rising 10 cm (the way checked in the room, by the toe\'s height before and after), and its corner of the cover springs up 9 cm, the two beside it 4 cm, the one across sinks 1.5 cm; the iron block keeps the cover tipped down along its side, that side 10 cm below the one across (15 cm before).',
      check: {
        witness: ({ sim }) => [{ click: startsDown({ sim }), times: -1 }],
        read: ({ sim }) => {
          const dog = startsDown({ sim }), clampCorner = cornerOf({ sim, dog });
          const first = atStart({ sim: new Sim(sim.desc) });
          // The way, up, checked: the toe of the clamp's lug rose.
          if (toeOf({ sim, dog })[1] - toeOf({ sim: first, dog })[1] < SEEN.metres) return -1;
          const before = cornerHeights({ sim: first }), after = cornerHeights({ sim });
          const changes = [...after].map(([corner, height]) => height - before.get(corner)!);
          if (changes.every((change) => Math.abs(change) < SEEN.metres)) return 3;
          if (after.get(clampCorner)! - before.get(clampCorner)! < SEEN.metres) return -1;
          // Level, its corners within 3 cm of each other; tipped, 6 cm or more apart; between, too near to call.
          const spread = Math.max(...after.values()) - Math.min(...after.values());
          if (spread < 0.03) return 1;
          if (spread < 0.06) return -1;
          const was = lowSide({ heights: before }), now = lowSide({ heights: after });
          if (now === was) return 0;
          return now === SIDES[was].across ? 2 : -1;
        },
      },
    },
    {
      ...twice({
        id: 'left-clamp-twice',
        where: "the cover's left corner",
        dog: 'front left dog',
        witness: 'Swing the left clamp down two stops (two clicks, one action). The way checked in the room: on a raised clamp the toe of its lug moves down for the click (Sim.clickMotion), and one that refuses it hangs straight below its pin. In v0 it is the clamp that starts down, and the click is refused: it goes no further. In v1 its corner is the low one and it swings down. In v2 it is across from the down clamp, its lip at 21 cm: held back, it swings about 10 degrees past its middle stop, leans on the lip under a second and falls back to that stop, partway up.',
      }),
      answer: [2, 0, 1],
    },
    {
      // "The corner farthest from you", not "the far corner": read blind, "the far corner" can be taken for the one
      // across from the clamp that starts down, so standing high on the rocking cover and its clamp held back, which is
      // right in v0 only, and by luck: the far corner is across from the clamp that starts down in no version (in v0 it
      // is beside it, high for the block's tilt), and each version has its own answer.
      ...twice({
        id: 'far-clamp-twice',
        where: "the cover's corner farthest from you",
        dog: 'back left dog',
        witness: 'Swing the far clamp, the one farthest from you as you first stand, down two stops (two clicks, one action), the way checked as for the left clamp. In v0 it is beside the down clamp, away from the block, its lip at 17 cm: held back, it swings about 10 degrees past its middle stop and falls back to it, partway up. In v1 it is the clamp that starts down, and the click is refused. In v2 its corner is the low one and it swings down.',
      }),
      answer: [1, 2, 0],
    },
    {
      id: 'how-many-past-down-clamp',
      kind: 'hidden',
      text: 'Leaving the clamp that starts swung down as it is, how many of the other three can you swing all the way down?',
      options: ['None', 'One', 'Two', 'All three'],
      answer: 1,
      witness: 'Two left clicks on each of the three raised clamps in turn (three actions): in any order only the clamp at the low corner, the other end of the block\'s side, goes down; with it and the start\'s clamp down the far two corners stand level at 19 cm, too high, and those two are held back. The start\'s clamp must come off first.',
      check: {
        witness: ({ sim }) => {
          const down = startsDown({ sim });
          return DOGS.filter((dog) => dog !== down).map((dog) => ({ click: dog, times: 2 }));
        },
        read: ({ sim }) => {
          const down = startsDown({ sim });
          if (stopOf({ sim, dog: down }) !== downStop({ sim, dog: down })) return -1;
          return DOGS.filter((dog) => dog !== down && stopOf({ sim, dog }) === downStop({ sim, dog })).length;
        },
      },
    },
  ],
});
