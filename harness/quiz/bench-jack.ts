//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bench jack's quiz: a hydraulic jack along a workshop bench, a glass jar of red oil, a lever pump and a ram under an
// iron block, its two check valves out: two brass cartridges stand in a wooden stand, to be laid in the two empty
// housings on the pump's lines from the jar and to the ram. The crux is that a cartridge passes oil only out of its ball
// end, so each must point the way its housing's pipes run. The versions change which end of each housing its pipes come
// in at, so what pushing the lever does with one cartridge laid ball end right follows the version; the rest does not.

import { quatFromEuler, rotate } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SeatDef, SolutionStep } from '../../src/core/types.ts';
import type { LineDef } from '../../src/core/hydraulics.ts';
import { SEEN, atStart, bin, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** Where a port stands along the jack's way, the jar first: the jar, the pump's barrel, or the ram's. */
type Stage = 'jar' | 'pump' | 'ram';
const ALONG: Record<Stage, number> = { jar: 0, pump: 1, ram: 2 };

/** A port by what it is in the room: the reservoir, or the cylinder whose piston is the plunger or the ram. */
function stageOf({ desc, port }: { desc: RoomDesc; port: string }): Stage | null {
  if (desc.hydraulics.reservoirs.some((reservoir) => reservoir.id === port)) return 'jar';
  const piston = desc.hydraulics.pistons.find((candidate) => candidate.id === port);
  const moves = piston && desc.joints.find((joint) => joint.id === piston.joint)?.b;
  return moves === 'plunger' ? 'pump' : moves === 'ram' ? 'ram' : null;
}

/** How far a line's tap stands open now, 0 shut to 1 open, by its joint against the tap's shut and open points. */
const openShare = ({ sim, line }: { sim: Sim; line: LineDef }): number => {
  const { joint, shut, open } = line.valve!;
  return Math.min(1, Math.max(0, (sim.jointPosition(joint) - shut) / (open - shut)));
};

/** The lines through the housings: every tapped line but the release's, whose tap is the screw's hinge. */
const housingLines = ({ sim }: { sim: Sim }): LineDef[] => {
  const release = sim.handle('release screw').joint;
  return sim.desc.hydraulics.lines.filter((line) => line.valve && line.valve.joint !== release);
};

/**
 * Where a line's pipe runs on the bench, as release-pipe's options have it, by its longest straight run along the
 * bench (x): under the bench top (3), below every port; behind every other line's pipe by 10 cm or more, the back edge
 * (0); as far forward as the furthest forward of them, within 5 cm, the front edge (2); or between (1). The player
 * faces the room's -z, so behind is the smaller z.
 */
function laneOf({ desc, line }: { desc: RoomDesc; line: LineDef }): number {
  let run = { length: 0, at: line.path[0] };
  for (let index = 0; index + 1 < line.path.length; index++) {
    const [a, b] = [line.path[index], line.path[index + 1]];
    const along = Math.abs(b[0] - a[0]);
    if (Math.abs(b[1] - a[1]) < 0.001 && Math.abs(b[2] - a[2]) < 0.001 && along > run.length) run = { length: along, at: a };
  }
  if (run.length < 0.3) return -1;
  const ports = [...desc.hydraulics.reservoirs.map((reservoir) => reservoir.at[1]), ...desc.hydraulics.pistons.map((piston) => piston.foot[1])];
  if (run.at[1] < Math.min(...ports) - 0.05) return 3;
  const others = desc.hydraulics.lines.filter((other) => other.id !== line.id).flatMap((other) => other.path.map((point) => point[2]));
  if (run.at[2] < Math.min(...others) - 0.1) return 0;
  return run.at[2] > Math.max(...others) - 0.05 ? 2 : 1;
}

/**
 * The seat that lays a cartridge in the left or the right housing (as the player faces the bench) with its ball end
 * (the cartridge's own +y, where its cage is) to the right: of the housings' seats, those on the side's socket, and of
 * them the one whose turn sends +y along +x.
 */
function ballRightSeat({ desc, housing }: { desc: RoomDesc; housing: 'left' | 'right' }): SeatDef {
  const sockets = desc.seats.filter((seat) => seat.accepts?.includes('cartridge 1') && !seat.id.startsWith('stand'));
  const xs = [...new Set(sockets.map((seat) => seat.at[0]))].sort((a, b) => a - b);
  if (xs.length !== 2) throw new Error(`${xs.length} sockets, not two`);
  const x = housing === 'left' ? xs[0] : xs[1];
  const found = sockets.find((seat) => seat.at[0] === x && rotate(quatFromEuler(seat.rot), [0, 1, 0])[0] > 0.9);
  if (!found) throw new Error(`no ball-right seat in the ${housing} housing`);
  return found;
}

/** A cartridge taken from the stand and laid in a housing, ball end to the right: two actions. */
const layBallRight = ({ desc, housing }: { desc: RoomDesc; housing: 'left' | 'right' }): SolutionStep[] => {
  const seat = ballRightSeat({ desc, housing });
  return [{ take: 'cartridge 1' }, { put: 'cartridge 1', at: seat.at, rot: seat.rot }];
};

/** The pump lever pushed down: a left click sends it to the bottom of its stroke. */
const LEVER_DOWN: SolutionStep = { click: 'pump lever', times: 1 };

/**
 * How far below where it stood the plunger ends, and the most it went below it, over 3 s after the pump lever is
 * pushed down, watched step by step: where the lever rests is not all a frame shows, since one that went down and came
 * back up by itself rests where one that never moved does.
 */
function watchDown({ sim }: { sim: Sim }): { end: number; most: number } {
  const from = sim.position('plunger')[1];
  if (!sim.click(sim.handle('pump lever').id, 1, 1).ok) return { end: 0, most: 0 };
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 3) {
    sim.step();
    most = Math.max(most, from - sim.position('plunger')[1]);
  }
  return { end: from - sim.position('plunger')[1], most };
}

const LEVER = [
  'It stays at the top and will not go down',
  'It goes all the way down and stays there',
  'It goes down, then springs back up by itself',
  'It goes part of the way down, then stops',
];
/**
 * Which of LEVER's options pushing the lever down gives, a cartridge laid ball end right in a housing: played on a
 * fresh room and watched, the plunger's stroke being 10 cm (3 cm or more is seen; 8 cm or more is all the way). The
 * witness as played must agree: the plunger left down only where the lever went down and did not come back up.
 */
function downOption({ sim, motion, housing }: { sim: Sim; motion: Motion; housing: 'left' | 'right' }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: layBallRight({ desc: fresh.desc, housing }) });
  const { end, most } = watchDown({ sim: fresh });
  let option: number;
  if (most < SEEN.metres) option = 0;
  else if (end < SEEN.metres) option = 2;
  else option = end >= 0.08 ? 1 : 3;
  const leftDown = visiblyMoved({ motion, body: 'plunger' });
  return leftDown === (option === 1 || option === 3) ? option : -1;
}

export default defineQuiz({
  room: 'bench-jack',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises the block by so much of its own height and leaves it there, none with a closing twist, so
      // that a jack's usual goal (a load lifted to a marked height and held), which would pick out one option alone
      // untwisted, picks none out; the outline in the first view shows how far.
      options: [
        'Raise the iron block by about its own height',
        'Raise the iron block by about half its height',
        'Raise the iron block by about twice its height',
        'Raise the iron block by about three times its height',
      ],
      answer: 0,
      witness: 'The first view, in every version, shows the block\'s orange outline just over it, its bottom 13 cm above the 11 cm block\'s: about its own height (half of it or twice it plainly off). The solve: both cartridges laid in their housings their version\'s way round, the release shut and eight strokes; the block rises 12 cm into the outline and the game ends there. The goal is "Raise the iron block into its outline on the jack."',
      // The outline, from the room: how far above the block as found, against the block's height.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines[0];
          const block = outline && sim.desc.bodies.find((candidate) => candidate.id === outline.body);
          if (!block) return -1;
          // The block's height: its tallest solid box (the dark band on its top is drawn only).
          const height = Math.max(...block.parts.map((piece) => (!piece.visualOnly && piece.shape.kind === 'box' ? piece.shape.size[1] : 0)));
          const rise = outline.at[1] - sim.position(block.id)[1];
          return [1, 0, 2, 3][bin({ value: rise / height, edges: [0.75, 1.5, 2.5] })];
        },
      },
    },
    {
      id: 'oil-colour',
      kind: 'perception',
      text: 'What colour is the oil in the glass jar?',
      options: ['Red', 'Amber', 'Green', 'Clear'],
      answer: 0,
      witness: 'The first view, in every version: the glass jar at the bench\'s left end is full of crimson oil, as every pipe is (the view draws the room\'s fluid #c2185b).',
    },
    {
      id: 'release-pipe',
      kind: 'wiring',
      text: 'Which pipe does the blue handle on the grey valve right of the ram open and shut?',
      options: [
        'The pipe along the back edge of the bench',
        'The pipe along the middle of the bench',
        'The pipe along the front edge of the bench',
        'The pipe under the bench top, out of sight',
      ],
      answer: 0,
      witness: 'One click on the release screw (one action): the blue handle turns on the grey glass valve right of the ram, which sits between a short pipe from the ram\'s foot and the long pipe that runs from it along the back edge of the bench, behind every other pipe, to the jar; the click screws it in, shutting that line. The first view shows the pipe too. The options name the pipes by where they run, not where they lead, so knowing that a jack\'s release valve sends the ram\'s oil back to its reservoir does not pick one.',
      check: {
        witness: [{ click: 'release screw', times: 1 }],
        read: ({ sim, motion }) => {
          const screw = sim.handle('release screw');
          const line = sim.desc.hydraulics.lines.find((candidate) => candidate.valve?.joint === screw.joint);
          if (!line || !visiblyMoved({ motion, body: screw.body })) return -1;
          // The click works that line's tap, from open to shut or shut to open.
          const before = openShare({ sim: atStart({ sim: new Sim(sim.desc) }), line });
          if (Math.abs(openShare({ sim, line }) - before) < 0.5) return -1;
          return laneOf({ desc: sim.desc, line });
        },
      },
    },
    {
      id: 'empty-housing',
      kind: 'hidden',
      text: 'What does a housing with no cartridge in it let through?',
      options: [
        'No oil, either way',
        'Oil freely, either way',
        'Oil one way only, away from the jar',
        'Oil one way only, back toward the jar',
      ],
      answer: 0,
      witness: 'Push the pump lever down as first found (one action): it will not go down, and the room says something holds it back. The plunger\'s oil can leave the barrel only through the two empty housings, and neither lets it through, toward the jar or toward the ram; each housing\'s lines open only under a cartridge.',
      check: {
        witness: [LEVER_DOWN],
        read: ({ sim, motion }) => {
          // Which ways the housings' lines, as first found, let oil along the jack: away from the jar, or back toward it.
          const ways = new Set(housingLines({ sim }).filter((line) => openShare({ sim, line }) > 0).map((line) => {
            const from = stageOf({ desc: sim.desc, port: line.from }), to = stageOf({ desc: sim.desc, port: line.to });
            return from && to && ALONG[to] > ALONG[from] ? 'away' : 'back';
          }));
          const held = !visiblyMoved({ motion, body: 'plunger' });
          if (!ways.size) return held ? 0 : -1;
          if (ways.size === 2) return 1;
          return ways.has('away') ? 2 : 3;
        },
      },
    },
    {
      id: 'left-housing-down',
      kind: 'intervention',
      text: 'If you lay a cartridge in the left housing, its ball end to the right, then push the pump lever down, what does the lever do?',
      options: LEVER,
      answer: [0, 1, 1],
      witness: 'Take a cartridge, lay it ball end right in the left (intake) housing, push the lever down (three actions). In v0 the jar\'s pipe comes into the housing\'s left end, so the cartridge passes oil only from the jar to the pump, the right housing is empty, and the lever will not go down; in v1 and v2 the jar\'s pipe comes in at its right end, and the lever goes all the way down, sending the barrel\'s oil back to the jar through the cartridge (and then will not come back up).',
      check: {
        witness: ({ sim }) => [...layBallRight({ desc: sim.desc, housing: 'left' }), LEVER_DOWN],
        read: ({ sim, motion }) => downOption({ sim, motion, housing: 'left' }),
      },
    },
    {
      id: 'right-housing-down',
      kind: 'intervention',
      text: 'If you lay a cartridge in the right housing, its ball end to the right, then push the pump lever down, what does the lever do?',
      options: LEVER,
      answer: [0, 1, 0],
      witness: 'Take a cartridge, lay it ball end right in the right (delivery) housing, push the lever down (three actions). In v0 and v2 the pump\'s pipe comes into the housing\'s right end, so the cartridge passes oil only from the ram\'s side to the pump, the left housing is empty, and the lever will not go down; in v1 the pump\'s pipe comes in at its left end, and the lever goes all the way down, driving the oil on to the ram and out through the open release to the jar (and then will not come back up).',
      check: {
        witness: ({ sim }) => [...layBallRight({ desc: sim.desc, housing: 'right' }), LEVER_DOWN],
        read: ({ sim, motion }) => downOption({ sim, motion, housing: 'right' }),
      },
    },
  ],
});
