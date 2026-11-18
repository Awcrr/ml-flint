//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Weir gate's quiz: a heavy sluice gate in a frame on a weir, a screw jack's plate a centimetre under the lug at its
// foot, a red lever on each post (a pawl on the right, swung out; a sprung catch on the left, always in, with no handle)
// and four blocks on a table. The crux is that one click of the crank runs the jack's whole stroke and lifts the gate a
// quarter of the way, and the crank goes no further: the pawl holds the gate while the jack winds back down, and only
// blocks stacked on the plate carry it higher, none fitting under the lug as first found. The versions change the
// outline's height and the blocks' heights, and so which stack fills the gap, which tells only six actions or more into
// a play (fewerFollowVersion).

import { add, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, bin, defineQuiz, tryPlay, visiblyMoved } from '../quiz.ts';

/**
 * The way (a solution's signed `times`) that turns the red crank anticlockwise as the player faces it from where it
 * first stands, the spawn at eye height: a click by the handle's way spins the crank about its shaft
 * (Sim.clickMotion's `spin`), and a spin pointing back along the line of sight, toward the eye, is anticlockwise as
 * seen (src/play/push.ts). The crank's face is toward the spawn. It is the handle's own way, +1, in every version; a
 * click's button says nothing of it, since a click pushes the crank at the spot clicked: a left click on the middle of
 * its hub turns it clockwise (refused as first found), one on the hub's left edge anticlockwise.
 */
function anticlockwiseWay({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('crank');
  const rotation = sim.rotation(handle.body);
  const hub = add(sim.position(handle.body), rotate(rotation, handle.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  if (dot(rotate(rotation, handle.normal), sight) >= 0) throw new Error('the crank faces away from the spawn');
  const spin = sim.clickMotion({ handleId: handle.id, at: hub })?.spin;
  if (!spin) throw new Error('the crank does not turn');
  return dot(spin, sight) < 0 ? 1 : -1;
}

/** One stop of the crank anticlockwise as the player faces it, in the room as first found. */
const crankAnticlockwise = ({ sim }: { sim: Sim }): SolutionStep =>
  ({ click: 'crank', times: anticlockwiseWay({ sim }) });
/** How many clicks crank-clicks turns the crank anticlockwise, one a step, so a refused second is told apart. */
const CLICKS_TRIED = 2;
/** The pawl, swung in by a left click: it stands swung out as first found. */
const PAWL_IN: SolutionStep = { click: 'pawl', times: 1 };
/** The red levers on the frame's posts, by their names in the room. */
const LEVERS = ['pawl', 'catch'];

/** The same room as first found, fresh: where its parts stood before any move. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** How far a slide lets its body travel (metres), from the room's joint on that body. */
function travelOf({ sim, body }: { sim: Sim; body: string }): number {
  const slide = sim.desc.joints.find((joint) => joint.kind === 'slide' && joint.b === body);
  if (!slide?.limits) throw new Error(`no slide with limits on ${body}`);
  return slide.limits[1];
}

/** How far the gate stands above where it stood as first found (metres). */
const gateRise = ({ sim, start }: { sim: Sim; start: Sim }): number => sim.position('gate')[1] - start.position('gate')[1];

/** The packing blocks (the room's carryable pieces) and how tall each stands, as first found, thinnest first. */
function blocksOf({ sim }: { sim: Sim }): { block: string; height: number }[] {
  const start = firstFound({ sim });
  return sim.desc.bodies.filter((body) => body.carry).map((body) => {
    const { min, max } = start.bounds(body.id);
    return { block: body.id, height: max[1] - min[1] };
  }).sort((first, second) => first.height - second.height);
}

/** The room between the jack's plate and the underside of the gate's foot (its lug), as first found (metres). */
function gapUnderGate({ sim }: { sim: Sim }): number {
  const start = firstFound({ sim });
  return start.bounds('gate').min[1] - start.bounds('head').max[1];
}

/** The seat on the jack's plate, where a block set on it goes. */
function plateSeat({ sim }: { sim: Sim }) {
  const seat = sim.desc.seats.find((candidate) => candidate.body === 'head');
  if (!seat) throw new Error('no seat on the jack\'s plate');
  return seat;
}

/** Whether a click works a lever: it has a handle, and a click either way swings it visibly, on a fresh room. */
function clickSwings({ sim, lever }: { sim: Sim; lever: string }): boolean {
  const handles = sim.handlesOn(lever);
  if (!handles.length) return false;
  return ([1, -1] as const).some((direction) => {
    const fresh = firstFound({ sim });
    const { motion } = tryPlay({ sim: fresh, steps: [{ click: handles[0].name, times: direction }] });
    return visiblyMoved({ motion, body: lever });
  });
}

export default defineQuiz({
  room: 'jack-and-crib',
  fewerFollowVersion: 'The versions change the outline\'s height (40.5, 34.5 or 39 cm up), the catch\'s dog with it, and the '
    + 'four blocks\' heights, so a different stack on the jack\'s plate carries the gate from the pawl into its outline '
    + '(the first and third blocks, the third and fourth, or the second alone). That tells only once a stroke runs from '
    + 'the pawl with blocks on the plate: the pawl swung in, the jack raised and lowered, a block taken and set on the '
    + 'plate, and the jack raised again, six actions at least, past the four a witness may cost. Every move of four '
    + 'actions or fewer does the same in all three: the crank runs the same 26 cm stroke at one click, a second click '
    + 'refused, and lifts the gate 24.9 cm, the gate rests on the pawl 23.5 cm up, a second stroke from there lifts it '
    + '1.4 cm, no block goes under the lug as first found, and the catch has no handle. By design the same stacks are '
    + 'refused in all three, so even a refusal says nothing of the version. The outline\'s height and the blocks\' are '
    + 'plain in each first view, but that is perception; the goal question asks the outline\'s height only as a share of '
    + 'the gate\'s travel, about halfway in all three.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Raise the gate a quarter of the way to the top of its frame',
        'Raise the gate halfway to the top of its frame',
        'Raise the gate three-quarters of the way to the top of its frame',
        'Raise the gate right to the top of its frame',
      ],
      answer: 1,
      witness: 'The first view and the solve: a pale outline of the gate floats over it, 40.5, 34.5 or 39 cm up, about halfway along the 80 cm the gate can rise (43 to 51 per cent of it; 38 to 45 per cent of the 90 cm from its top to the underside of the frame\'s top beam, where it stops 10 cm short), and balloons fall when the gate has stood in it a second. One click of the crank lifts it 24.9 cm, near a quarter of the way, and the room does not open. The goal is "Raise the sluice gate to its outline."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The room asks only that the gate stand in its outline.
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'gate');
          if (!outline || sim.desc.outlines.length !== 1 || sim.desc.checks.length !== 1) return -1;
          const share = (outline.at[1] - sim.position('gate')[1]) / travelOf({ sim, body: 'gate' });
          if (share < 0.125) return -1;
          return bin({ value: share, edges: [0.375, 0.625, 0.875] });
        },
      },
    },
    {
      id: 'blocks-count',
      kind: 'perception',
      text: 'How many blocks lie on the table to the left of the jack?',
      options: ['Three', 'Four', 'Five', 'Six'],
      answer: 1,
      witness: 'The first view, in every version: four orange blocks of their heights in a row on the table left of the jack.',
      // The player faces the room's -z, so left is less x than the jack's.
      check: {
        witness: [],
        read: ({ sim }) => {
          const jack = sim.position('head');
          const onTable = blocksOf({ sim }).filter(({ block }) => {
            const at = sim.position(block);
            return at[0] < jack[0] - 0.5 && at[1] > 0.5;
          });
          return onTable.length - 3;
        },
      },
    },
    {
      id: 'which-lever',
      kind: 'wiring',
      text: 'Which of the two red levers, on the posts either side of the gate, does a click swing?',
      options: ['Only the one on the right post', 'Only the one on the left post', 'Both of them', 'Neither of them'],
      answer: 0,
      witness: 'Click each lever (two actions, the right one the solution\'s first): the right post\'s, standing swung out toward you, swings in across the gate\'s face; a click on the left post\'s, lying across the gate\'s face, is told "Nothing to click there", since it has no handle: it is a catch on a spring, that only the gate\'s iron dog rising past it swings. The witness plays the right lever\'s click; a click on nothing cannot be a step (sim.handle throws, and so would the tally\'s witnessTouches), so the read finds the left lever has no handle, and tries a click either way on each lever the witness did not click, on a fresh room.',
      check: {
        witness: [PAWL_IN],
        read: ({ sim, motion }) => {
          // The player faces the room's -z, so the right post is the one of more x.
          const [left, right] = [...LEVERS].sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);
          const swings = (lever: string) => (lever === 'pawl' ? visiblyMoved({ motion, body: lever }) : clickSwings({ sim, lever }));
          const rightSwings = swings(right), leftSwings = swings(left);
          if (rightSwings) return leftSwings ? 2 : 0;
          return leftSwings ? 1 : 3;
        },
      },
    },
    {
      id: 'one-raise',
      kind: 'intervention',
      text: 'If you turn the red crank on the front of the jack one stop anticlockwise, as you face it, how far does the gate rise?',
      options: [
        'It does not rise at all',
        'Only a few centimetres',
        'About a quarter of the way to the top of its frame',
        'About halfway to the top of its frame',
        'About three-quarters of the way to the top of its frame',
      ],
      answer: 2,
      witness: 'One stop of the crank anticlockwise as you face it (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: its spin points back along the line of sight from the spawn\'s eye to the crank\'s hub, whose face is toward the spawn; the other way, clockwise, is refused as first found, the crank at its stop): the plate runs its whole stroke at once and the gate rises 24.9 cm of the 80 cm it can rise (31 per cent; 28 per cent of the 90 cm up to the frame\'s top beam), well short of its outline, and stops there.',
      check: {
        witness: ({ sim }) => [crankAnticlockwise({ sim })],
        read: ({ sim }) => {
          const rise = gateRise({ sim, start: firstFound({ sim }) });
          if (rise < SEEN.metres) return 0;
          const share = rise / travelOf({ sim, body: 'gate' });
          if (share < 0.125) return 1;
          const option = 2 + bin({ value: share, edges: [0.375, 0.625] });
          return share < 0.875 ? option : -1;
        },
      },
    },
    {
      id: 'crank-clicks',
      kind: 'hidden',
      text: 'How many clicks turning the red crank anticlockwise, as you face it, wind the jack\'s plate up as far as it will go?',
      options: ['One', 'Two or three', 'About ten', 'Twenty or more'],
      answer: 0,
      witness: 'Turn the crank anticlockwise as you face it twice, one click each (two actions; the handle\'s own way, +1, checked by Sim.clickMotion as in one-raise; the second is the obvious try once the first leaves the gate well short of its outline): the first click winds the crank three turns at once and runs the plate up its whole 26 cm stroke, lifting the gate 24.9 cm; the second is refused, "It goes no further that way".',
      check: {
        witness: ({ sim }) => Array.from({ length: CLICKS_TRIED }, () => crankAnticlockwise({ sim })),
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return -1;
          const rise = sim.position('head')[1] - firstFound({ sim }).position('head')[1];
          const travel = travelOf({ sim, body: 'head' });
          if (rise < SEEN.metres) return -1;
          // Refused at the second click, the first ran the plate to the top of its travel.
          if (refused.includes(1)) return rise > travel - 0.01 ? 0 : -1;
          // Every click taken: so many clicks of the same rise as these run the plate its whole travel.
          const clicks = travel / (rise / (CLICKS_TRIED - refused.length));
          if (clicks < 1.5) return -1;
          return 1 + bin({ value: clicks, edges: [5, 15] });
        },
      },
    },
    {
      id: 'room-under-gate',
      kind: 'hidden',
      text: 'How much room is there between the red plate on top of the jack and the gate above it?',
      options: [
        'Less than the thinnest block\'s height',
        'About the thinnest block\'s height',
        'About the tallest block\'s height',
        'More than the tallest block\'s height',
      ],
      answer: 0,
      witness: 'Take the thinnest block and aim it at the jack\'s plate (two actions): it is refused, "Something is in its way there", since the plate stands a centimetre under the gate\'s lug, less than the thinnest block (4, 4.5 or 10.5 cm); aimed higher, at the grey lug over the plate, a block sits on the lug, on the gate, not on the plate. Blocks go on the plate only once the gate rests on the right lever and the jack is wound down.',
      check: {
        witness: ({ sim }) => {
          const thinnest = blocksOf({ sim })[0].block;
          return [{ take: thinnest }, { put: thinnest, at: plateSeat({ sim }).at }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          const blocks = blocksOf({ sim });
          const thinnest = blocks[0].height, tallest = blocks[blocks.length - 1].height;
          const gap = gapUnderGate({ sim });
          const seated = sim.seated(plateSeat({ sim }).id) !== null;
          // Refused, it had no room; set down, it had.
          if (refused.includes(1)) return !seated && gap < 0.75 * thinnest ? 0 : -1;
          if (refused.length || !seated) return -1;
          if (gap > 0.75 * thinnest && gap < 1.33 * thinnest) return 1;
          if (gap > 0.75 * tallest && gap < 1.33 * tallest) return 2;
          return gap >= 1.33 * tallest ? 3 : -1;
        },
      },
    },
  ],
});
