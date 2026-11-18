//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and pocket tables' quiz: a steel tray on the left in two lanes, its divider stopping short of the left wall, a gap
// at the far end of its right wall onto a narrow pocket whose floor slopes down into its far end; a box in each lane, a
// block at the pocket's near end, an outline on each table. The crux: a table moves only what stands on it and nothing
// passes in single file, so the boxes and the block go in an order the outlines decide. The versions move only the
// outlines, so which box a tilt toward the tray's outline takes into its corner, and where the block stops, follow.

import { add, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved } from '../quiz.ts';

/** The boxes, as the questions name them: the one beyond the divider (the far lane), then the one this side of it. */
const BOXES = ['north box', 'south box'];

/** Where a point of the room lies in a table's own frame, however the table is tipped: what stands on a table rides it,
 * so its place in the room moves with every tilt, and the outlines, fixed in the room, are where they are with the
 * tables level. */
const inFrame = ({ sim, table, at }: { sim: Sim; table: string; at: Vec3 }): Vec3 =>
  rotate(quatConj(sim.rotation(table)), sub(at, sim.position(table)));

/** The outline over a table as first found (the room lays one on each): where it lies in the room and in the table's own
 * frame, and the table's reach in the room then, level. */
function outlineOver({ sim, table }: { sim: Sim; table: string }): { at: Vec3; local: Vec3; min: Vec3; max: Vec3 } {
  const start = atStart({ sim: new Sim(sim.desc) });
  const { min, max } = start.bounds(table);
  const outline = sim.desc.outlines.find(({ at }) => at[0] > min[0] && at[0] < max[0] && at[2] > min[2] && at[2] < max[2]);
  if (!outline) throw new Error(`no outline over the ${table}`);
  return { at: outline.at, local: inFrame({ sim: start, table, at: outline.at }), min, max };
}

/** How far apart two places are across a table's deck (its own x and z), in metres. */
const across = (one: Vec3, other: Vec3): number => Math.hypot(one[0] - other[0], one[2] - other[2]);

/** Where the divider runs across the left table, in its own frame: its middle lies 0.535 m nearer than the pivot line
 * (0.8 m from the far wall's inside, the pivot 0.265). A box's middle lies at most 0.37 on the far side of it (against
 * the divider) and at least 0.70 on the near side, so a box nearer than this is in the near lane. */
const DIVIDER = 0.535;
const inFarLane = (place: Vec3): boolean => place[2] < DIVIDER;

// The clicks, each one action. The left table: its near edge's handle tips it far or near edge down, its left edge's
// handle left or right edge down. The right table: either end's handle tips it, far end or near end down. Which mouse
// button does which depends on where the player stands (src/play/push.ts), so the questions name the tilt.
const TRAY_FAR_DOWN: SolutionStep = { click: 'tray south lift bar', times: 1 };
const TRAY_NEAR_DOWN: SolutionStep = { click: 'tray south lift bar', times: -1 };
const TRAY_RIGHT_DOWN: SolutionStep = { click: 'tray west lift bar', times: 1 };
const TRAY_LEFT_DOWN: SolutionStep = { click: 'tray west lift bar', times: -1 };
const POCKET_FAR_DOWN: SolutionStep = { click: 'pocket south lift bar', times: 1 };

/** Whether the left table is tipped side to side, toward its left or right edge, as far as a frame shows (it turns about
 * the room's z axis). */
const traySideways = ({ sim }: { sim: Sim }): boolean => Math.abs(turned({ sim, body: 'tray', axis: [0, 0, 1] })) >= SEEN.degrees;

/** Whether a handle, clicked once either way on a fresh room, tips the left table side to side. */
function tipsSideways({ sim, handle }: { sim: Sim; handle: string }): boolean {
  return [1, -1].some((way) => {
    const fresh = atStart({ sim: new Sim(sim.desc) });
    const { refused } = tryPlay({ sim: fresh, steps: [{ click: handle, times: way }] });
    return !refused.length && traySideways({ sim: fresh });
  });
}

/** On which edge of the left table a handle stands as first found, as the handle question's options go (its left,
 * right, near or far edge), or -1 for one off the table. The player faces the room's -z: the near edge is the one of
 * more z, the left the one of less x. */
function edgeOf({ sim, handle }: { sim: Sim; handle: string }): number {
  const start = atStart({ sim: new Sim(sim.desc) });
  const { body, at } = start.handle(handle);
  const place = add(start.position(body), rotate(start.rotation(body), at));
  const { min, max } = start.bounds('tray');
  // Where it lies across the deck, from -1 at the left or far edge to 1 at the right or near one.
  const [sideways, along] = [0, 2].map((axis) => (2 * place[axis] - min[axis] - max[axis]) / (max[axis] - min[axis]));
  const outward = Math.max(Math.abs(sideways), Math.abs(along));
  if (outward < 0.8 || outward > 1.2) return -1;
  if (Math.abs(sideways) > Math.abs(along)) return sideways < 0 ? 0 : 1;
  return along > 0 ? 2 : 3;
}

/** The two clicks that tip the left table toward the corner its outline lies in: its far or near edge down, then its
 * left or right edge down as well. */
function towardOutline({ sim }: { sim: Sim }): SolutionStep[] {
  const { at, min, max } = outlineOver({ sim, table: 'tray' });
  // The player faces the room's -z: the far edge is the one of less z, the left the one of less x.
  const far = at[2] < (min[2] + max[2]) / 2, left = at[0] < (min[0] + max[0]) / 2;
  return [far ? TRAY_FAR_DOWN : TRAY_NEAR_DOWN, left ? TRAY_LEFT_DOWN : TRAY_RIGHT_DOWN];
}

/** Whether a box has crossed onto the right table: east of the sill, over the column (the tray's inner east face is at
 * x 0.25, the sill runs to 0.43, the column's inside starts at 0.49). */
const onPocket = ({ sim, box }: { sim: Sim; box: string }): boolean => sim.position(box)[0] > 0.45;

/** The ways of tipping the left table the crossing question offers, in its options' order: toward its right edge alone,
 * and toward three corners, each corner as its two tilts in either order. */
const TILTS: SolutionStep[][][] = [
  [[TRAY_RIGHT_DOWN]],
  [[TRAY_RIGHT_DOWN, TRAY_FAR_DOWN], [TRAY_FAR_DOWN, TRAY_RIGHT_DOWN]],
  [[TRAY_RIGHT_DOWN, TRAY_NEAR_DOWN], [TRAY_NEAR_DOWN, TRAY_RIGHT_DOWN]],
  [[TRAY_LEFT_DOWN, TRAY_FAR_DOWN], [TRAY_FAR_DOWN, TRAY_LEFT_DOWN]],
];

/** Whether clicks on a fresh room send a box across to the right table. */
function sendsAcross({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): boolean {
  const fresh = atStart({ sim: new Sim(desc) });
  play({ sim: fresh, steps });
  return BOXES.some((box) => onPocket({ sim: fresh, box }));
}

/** Where the block lies along the right table, in the table's frame, from its pivot under the mouth: the far end is
 * negative, the near end positive. The column runs from -0.87 (far end) to 1.34 (near end); the block is 0.4 m long. */
const blockAlong = ({ sim }: { sim: Sim }): number => inFrame({ sim, table: 'pocket', at: sim.position('crate') })[2];

export default defineQuiz({
  room: 'tray-and-pocket-tables',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do, with both tables level at the end?',
      // The question gives every option both tables level, so that the tidy ending picks none out; they differ in what
      // goes where, each with a box sent across (the crossing question says one can be) and two with a box in the left
      // table's outline (the corner question tips toward it), the block's as plausible as the boxes' to one who has not
      // seen the outlines' size.
      options: [
        'A box in each of the two outlines, the block in neither',
        'A box in the left outline, the block in the right, the other across',
        'The block in the left outline, both boxes on the right table',
        'Both boxes on the right table, the block in its outline',
      ],
      answer: 0,
      witness: 'The solve: balloons fall when a box rests in the left table\'s outline and the other in the right table\'s, both tables level (either box in either outline); the block is never in an outline, and one box stays on the left table. The goal is "Bring one box to rest in each ghost, with both tables level."',
    },
    {
      id: 'box-colour',
      kind: 'perception',
      text: 'What colour are the two boxes on the left table?',
      options: ['Green', 'Orange', 'Grey', 'Red'],
      answer: 0,
      witness: 'The first view, in every version: two sea-green boxes on the left table, one beyond the divider and one this side of it (#5fc2b0), the block on the right table orange-brown.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // Each box is one part, its colour the part's.
          const colours = BOXES.map((box) => String(sim.desc.bodies.find((body) => body.id === box)!.parts[0].color));
          if (new Set(colours).size !== 1 || !/^#[0-9a-f]{6}$/i.test(colours[0])) return -1;
          const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colours[0].slice(start, start + 2), 16));
          const most = Math.max(red, green, blue), least = Math.min(red, green, blue);
          if (most - least < 30) return 2;
          if (most === green) return 0;
          return most === red ? (green > blue + 40 ? 1 : 3) : -1;
        },
      },
    },
    {
      // A handle on the left edge or on the right would tip the table side to side alike, lifted or pressed, to one who
      // has not seen where the left table's two handles stand.
      id: 'sideways-handle',
      kind: 'wiring',
      text: 'Where is the handle that tips the left table side to side?',
      options: ['On its left edge', 'On its right edge', 'On its near edge', 'On its far edge'],
      answer: 0,
      witness: 'Click the handle at the middle of the left table\'s left edge (one action): the table tips 6 degrees toward its right edge, its left edge rising (the other way, toward its left edge); reset and click the handle at the middle of its near edge (two more): it tips toward its far or near edge instead. The left table has no handle on its right or far edge, in every version.',
      check: {
        witness: [TRAY_RIGHT_DOWN],
        read: ({ sim }) => {
          // The left edge's handle is the witness; every other handle is tried both ways on a fresh room, as after a reset.
          const tipping = sim.desc.handles.filter(({ name }) => (name === 'tray west lift bar' ? traySideways({ sim }) : tipsSideways({ sim, handle: name })));
          return tipping.length === 1 ? edgeOf({ sim, handle: tipping[0].name }) : -1;
        },
      },
    },
    {
      id: 'crossing-tilt',
      kind: 'hidden',
      text: 'Which way of tipping the left table sends a box across to the right table?',
      options: ['Toward its right edge', 'Toward its far right corner', 'Toward its near right corner', 'Toward its far left corner'],
      answer: 1,
      witness: 'Two clicks, the obvious first try and the next: the right edge down (one action) slides both boxes into the left table\'s right wall and neither crosses, since the box beyond the divider stands against it, its far side 0.51 m from the far wall, and the gap is only 0.53 m wide, so the wall beside the gap stops it. The far edge down as well (one more), toward the far right corner, runs it along that wall, out through the gap and over the sill into the right table\'s mouth, the other box caught against the divider. Toward the near right corner or the far left one, in either order, neither box crosses (the read tries them on fresh rooms, to hold the options apart). The same in every version.',
      check: {
        witness: [TRAY_RIGHT_DOWN, TRAY_FAR_DOWN],
        read: ({ sim }) => {
          // The witness is the far right corner's first order; every other way is tried on a fresh room.
          const crossed = TILTS.map((orders, option) => orders.some((steps, order) => (option === 1 && order === 0
            ? BOXES.some((box) => onPocket({ sim, box }))
            : sendsAcross({ desc: sim.desc, steps }))));
          const crossing = crossed.flatMap((yes, option) => (yes ? [option] : []));
          return crossing.length === 1 ? crossing[0] : -1;
        },
      },
    },
    {
      id: 'corner-tilt',
      kind: 'intervention',
      text: 'If you tip the left table toward the corner where its outline is, where does the box this side of the divider end?',
      options: [
        'In that corner, the other box close behind it',
        'Close behind the other box, which is in that corner',
        'In that corner, the other box still in its own lane',
        'Still in its own lane, the other box in that corner',
      ],
      answer: [1, 1, 0],
      witness: 'Two clicks, the left table tipped toward its outline\'s corner, the obvious first try. In v0 and v1 the outline is in the far left corner: far edge down, then left, and the box beyond the divider runs along the far wall into it while the one this side runs along the divider, round its end and up behind it. In v2 it is in the near left corner: near edge down, then left, and the box this side runs along the near wall into it while the other comes round the divider\'s end and down behind it. Either order of the two tilts ends the same.',
      check: {
        witness: towardOutline,
        read: ({ sim }) => {
          const outline = outlineOver({ sim, table: 'tray' }).local;
          // A box in the corner sits on the outline, across the deck (as the table is tipped, the outline floats above).
          const [far, near] = BOXES.map((box) => inFrame({ sim, table: 'tray', at: sim.position(box) }));
          const inCorner = (place: Vec3) => across(place, outline) < 0.1;
          // Close behind: in the same lane, touching (their middles a box's width, 0.25 m, apart).
          const behind = inFarLane(far) === inFarLane(near) && across(far, near) < 0.4;
          if (inCorner(near) && !inCorner(far)) return behind ? 0 : inFarLane(far) ? 2 : -1;
          if (inCorner(far) && !inCorner(near)) return behind ? 1 : !inFarLane(near) ? 3 : -1;
          return -1;
        },
      },
    },
    {
      id: 'right-far-down',
      kind: 'intervention',
      text: 'If you tip the right table\'s far end down, where does the brown block come to rest?',
      options: ['At the far end, where the outline is', 'At the far end, just beyond the outline', 'Partway along, short of the outline', 'It stays where it is'],
      answer: [1, 0, 1],
      witness: 'One click, the first of v0\'s and v2\'s solutions: the right table tips 9 degrees and the block (it slips at 6) slides from the near end to the far end. In v1 the outline lies at the far end, so the block comes to rest over it; in v0 and v2 it lies a block\'s length in, so the block rests just beyond it, between it and the end wall.',
      check: {
        witness: [POCKET_FAR_DOWN],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'crate' })) return 3;
          // The block 0.4 m long and the outline 0.25: centres within 0.15 m is the block over it; its middle 0.25 m or
          // more past the outline's, toward the far end, is beyond it (its near end then at most 7.5 cm over the
          // outline's far edge); a block whose middle is nearer the near end is short of it. Against the end wall it
          // lies 0.08 past an outline at the far end and 0.32 past one a block's length in, 7 cm from either edge.
          const offset = blockAlong({ sim }) - outlineOver({ sim, table: 'pocket' }).local[2];
          if (Math.abs(offset) < 0.15) return 0;
          if (offset <= -0.25) return 1;
          return offset > 0.15 ? 2 : -1;
        },
      },
    },
  ],
});
