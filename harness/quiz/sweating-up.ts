//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate lane and take-up's quiz: a gripping crate, a rope from it through a fork on a beam across the lane to a blue
// carriage an orange ram pushes, and an orange lever (a pawl) that drops into a rack to hold the carriage. The crux is that
// the ram stalls against the crate, while the fork pushed off a taut rope, the lever down, hauls it; the lever drops only
// with the fork on the chalk line (cords from the fork work blocks that work a guard). The versions change where the beam
// runs (across the line, or only towards or away from you), so the fork's ways, a sweep and the lever follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

const DEGREES = 180 / Math.PI;
const BLOCKS = ['near block', 'far block'];

/** How far the fork stands off the rope's straight line from the crate's ring to the blue carriage (metres), towards
 * the player (the room's +z) positive: the ring and the carriage's knot both lie on the lane's middle line. */
const forkOffLine = ({ sim }: { sim: Sim }): number => sim.position('fork')[2] - sim.position('crate')[2];

/** The fork's clicked slide as the room builds it: its stops (a left click steps to the next, away from the player)
 * and the one it starts at. */
function forkSlide({ sim }: { sim: Sim }): { stops: number[]; start: number } {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('fork').joint)!;
  return { stops: joint.stops!, start: joint.start };
}

/** The fork clicked onto the chalk line from where it stands (left clicks take it away from the player): none where it
 * starts on the line. */
function forkToLine({ sim }: { sim: Sim }): SolutionStep[] {
  const { stops } = forkSlide({ sim });
  const offset = forkOffLine({ sim }), pitch = Math.abs(stops[1] - stops[0]);
  const clicks = Math.round(Math.abs(offset) / pitch);
  return clicks ? [{ click: 'fork', times: offset > 0 ? clicks : -clicks }] : [];
}

/** The fork clicked along its beam until it stops: as far as it goes away from the player, or, where it starts at that
 * end, as far as it goes towards them. */
function forkToItsStop({ sim }: { sim: Sim }): SolutionStep[] {
  const { stops, start } = forkSlide({ sim });
  const away = stops.length - 1 - start;
  return [{ click: 'fork', times: away > 0 ? away : -start }];
}

/** The rope's slack (metres): its length less the run of its path from the crate through the fork to the carriage. */
function ropeSlack({ sim }: { sim: Sim }): number {
  const path = sim.cablePath('rope');
  const run = path.slice(1).reduce((sum, point, index) => sum + Math.hypot(...point.map((value, axis) => value - path[index][axis])), 0);
  return sim.cableLength('rope') - run;
}

/** The lever's (the pawl's) angle from where it was built, lifted, in degrees: down in the rack is 56. */
const leverAngle = ({ sim }: { sim: Sim }): number => sim.jointPosition(sim.handle('pawl').joint) * DEGREES;

/** Where the lever stood on a fresh room, and the most it turned from there over 3 s after one left click, watched step
 * by step: a lever that dipped and came back rests where it began, which a witness played through to rest cannot tell
 * from one that never moved. It holds its dip 0.7 s, so a play's frames (0.3 s after a click, then 0.8 s) show it. */
function leverSwing({ desc }: { desc: RoomDesc }): { from: number; most: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const from = leverAngle({ sim });
  if (!sim.click(sim.handle('pawl').id, 1, 1).ok) return { from, most: 0 };
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 3) {
    sim.step();
    most = Math.max(most, Math.abs(leverAngle({ sim }) - from));
  }
  return { from, most };
}

/** Whether either hanging block moved visibly over a witness. */
const blockMoved = ({ motion }: { motion: Motion }): boolean => BLOCKS.some((block) => visiblyMoved({ motion, body: block }));

/** The most the orange block (the ram) stood off where it began over 4 s after five clicks on a fresh room, watched
 * step by step (metres): a ram that ran out and slid back rests where it began, which a witness played through to
 * rest cannot tell from one that never moved. */
function ramFarthest({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const from = sim.position('ram')[0];
  if (!sim.click(sim.handle('take-up').id, 1, 5).ok) return 0;
  const clickedAt = sim.time;
  let farthest = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    farthest = Math.max(farthest, Math.abs(sim.position('ram')[0] - from));
  }
  return farthest;
}

/** The colour of the tab on the orange block's near side (the ram's finger, its part in a colour of its own), named
 * by its hue as the first view shows it. */
function tabColour({ sim }: { sim: Sim }): string {
  const ram = sim.desc.bodies.find((body) => body.id === 'ram')!;
  const colour = ram.parts.find((candidate) => candidate.color !== undefined)?.color;
  if (colour === undefined) return 'none';
  const hex = colourIn({ palette: paletteById(sim.desc.palette), colour });
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread < 0.15) return (most + least) / 2 > 0.8 ? 'white' : 'grey';
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const hue = (sector * 60 + 360) % 360;
  if (hue >= 290 && hue < 345) return 'pink';
  if (hue >= 40 && hue < 70) return 'yellow';
  return hue >= 90 && hue < 185 ? 'green' : 'other';
}

export default defineQuiz({
  room: 'sweating-up',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option hauls the crate, so that the crate being the load picks none out, and none names the green
      // outline, so that the game's habit of marking a goal picks none out: they differ in how far, which the outline
      // in the first view shows (the crate's own size, just past it along the lane).
      options: [
        'Haul the crate along the lane by about its own length',
        'Haul the crate along the lane by about twice its length',
        'Haul the crate along the lane by about three times its length',
        'Haul the crate along the lane by about a quarter of its length',
      ],
      answer: 0,
      witness: 'The first view, in every version: a green outline the crate\'s size just along the lane from it, 46 cm on (the crate is 50 cm long), against two stop blocks. The solve: the crate sweated along in two or three rounds of fork, lever and ram, into the outline, and the balloons fall. The goal is "Haul the crate onto its outline."',
      // The room's goal as it gives it: one outline, the crate's, and how far along the lane from the crate as found,
      // against the crate's length. The options' edges lie midway (by ratio) between their lengths.
      check: {
        witness: [],
        read: ({ sim }) => {
          if (sim.desc.outlines.length !== 1 || sim.desc.outlines[0].body !== 'crate') return -1;
          const crateBounds = sim.bounds('crate');
          const haul = (sim.desc.outlines[0].at[0] - sim.position('crate')[0]) / (crateBounds.max[0] - crateBounds.min[0]);
          return [3, 0, 1, 2][bin({ value: haul, edges: [0.5, 1.4, 2.45] })];
        },
      },
    },
    {
      id: 'tab-colour',
      kind: 'perception',
      text: 'What colour is the small tab on the front of the orange block left of the blue carriage?',
      // Not how the rope runs at the start: a sweat begins from a straight rope, so knowing the trick would pick v0's
      // answer blind. No option is orange or blue, the colours the other questions name.
      options: ['Pink', 'Green', 'Yellow', 'White'],
      answer: 0,
      witness: 'The first view, in every version: a pink tab on the orange block\'s near side, at its right end, reaching past its face towards the blue carriage (the finger the lever\'s tip comes down on with the block pushed up to the carriage).',
      check: {
        witness: [],
        read: ({ sim }) => ['pink', 'green', 'yellow', 'white'].indexOf(tabColour({ sim })),
      },
    },
    {
      id: 'blocks-driven-by',
      kind: 'wiring',
      text: 'Clicking which of these raises or lowers the dark blocks hanging from the tall frame at the lane\'s right end?',
      options: [
        'The fork on the beam, between crate and carriage',
        'The orange lever on the front of the blue carriage',
        'The orange block left of the blue carriage',
      ],
      answer: 0,
      witness: 'Cords run from the fork\'s carriage along the beam and over the tall frame to the blocks. In v0 one click of the fork off the chalk line lets a block down 14 cm (the right one for a left click, the left for a right); in v1 and v2 the fork brought onto the line (15 clicks, three actions) lifts the block that hung low. The lever and the orange ram move neither.',
      check: {
        witness: ({ sim }) => {
          const toLine = forkToLine({ sim });
          return toLine.length ? toLine : [{ click: 'fork', times: 1 }];
        },
        read: ({ sim, motion }) => {
          if (blockMoved({ motion })) return 0;
          // Only where the fork moved no block: whether a click on the lever or on the ram does.
          for (const [option, steps] of [[1, [{ click: 'pawl', times: 1 }]], [2, [{ click: 'take-up', times: 1 }]]] as [number, SolutionStep[]][]) {
            if (blockMoved({ motion: play({ sim: atStart({ sim: new Sim(sim.desc) }), steps }) })) return option;
          }
          return -1;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'intervention',
      text: 'If you click the orange lever on the front of the blue carriage, what does it do?',
      // A drop into the rack and a lift out of it, so that the options do not say which way the lever starts.
      options: [
        'It drops into the toothed rack and stays there',
        'It swings part way, then back to where it was',
        'It lifts out of the toothed rack and stays up',
        'It stays just where it is, not swinging at all',
      ],
      answer: [0, 1, 1],
      witness: 'One click of the lever (one action). It starts up, clear of the rack. In v0 the fork stands on the chalk line, the guard beside the rack is up, and the lever swings 56 degrees down into the rack and stays. In v1 and v2 the fork stands off the line, the guard is down, and the lever swings 22 degrees down onto it, holds there 0.7 s (the frames at 0.3 and 0.8 s show it at 22 and 15 degrees), and swings back up.',
      check: {
        witness: [{ click: 'pawl', times: 1 }],
        read: ({ sim }) => {
          // Down in the rack is 56 degrees from where the lever is built, up and clear of it 0.
          const { from, most } = leverSwing({ desc: sim.desc });
          const to = leverAngle({ sim });
          if (Math.abs(to - from) >= SEEN.degrees) {
            if (from < 16 && to > 40) return 0;
            return from > 40 && to < 16 ? 2 : -1;
          }
          if (most >= 10) return 1;
          return most < SEEN.degrees ? 3 : -1;
        },
      },
    },
    {
      id: 'fork-to-its-stop',
      kind: 'intervention',
      text: 'If you click the fork along its beam until it stops, what happens to the crate and the blue carriage?',
      options: [
        'The crate is pulled along the lane',
        'The blue carriage is pulled back along its rail',
        'Neither moves, and the rope goes slack',
        'Neither moves, and the rope stays taut',
      ],
      answer: [1, 2, 2],
      witness: 'The fork clicked to the end of its beam (12 or 15 clicks, three actions). In v0 it bends the straight rope into a V, either way, and with the lever up the rope drags the blue carriage 18 cm back towards the crate, which stays put. In v1 and v2 it brings the bent rope onto the chalk line, which leaves 26 cm of it slack, sagging; nothing else along the lane moves.',
      check: {
        witness: ({ sim }) => forkToItsStop({ sim }),
        read: ({ sim, motion }) => {
          const crateMoved = visiblyMoved({ motion, body: 'crate' }), carriageMoved = visiblyMoved({ motion, body: 'take-up carriage' });
          if (crateMoved && carriageMoved) return -1;
          if (crateMoved) return 0;
          if (carriageMoved) return 1;
          return ropeSlack({ sim }) > 0.05 ? 2 : 3;
        },
      },
    },
    {
      id: 'ram-push',
      kind: 'intervention',
      text: 'If you click the orange block left of the blue carriage again and again, what happens?',
      // Three ways for the push to fail and one for it to work, so that "the obvious move fails" picks none out; two
      // that run the block up to the carriage and push it no further, so that a taut rope to a heavy load holding the
      // carriage picks none out either; none names the crate.
      options: [
        'The orange block runs up to the blue carriage, then stops',
        'The orange block runs up to the blue carriage, then slides back',
        'The orange block pushes the blue carriage a little, then stops',
        'The orange block pushes the blue carriage on, click after click',
      ],
      answer: 0,
      witness: 'The orange block (the ram) clicked on five times (one Shift-click, one action): it runs 20 cm, across the gap that the first view shows, up against the blue carriage and stalls there, pressing on it, 30 cm short of where the clicks send it; the carriage (within 1 mm), the crate and the fork stay put, since the rope is taut and the crate grips the floor harder than the ram pushes (118 N to its 60).',
      check: {
        witness: [{ click: 'take-up', times: 5 }],
        read: ({ sim, motion }) => {
          const ramJoint = sim.desc.joints.find((joint) => joint.id === sim.handle('take-up').joint)!;
          // Where the five clicks send the ram, from the stop it starts at.
          const sent = ramJoint.stops![Math.min(ramJoint.start + 5, ramJoint.stops!.length - 1)];
          const short = sent - sim.jointPosition(ramJoint.id) > SEEN.metres;
          const ramMoved = visiblyMoved({ motion, body: 'ram' }), carriageMoved = visiblyMoved({ motion, body: 'take-up carriage' });
          // Back where it began: whether it ran out on the way, and slid back.
          if (!ramMoved) return !carriageMoved && ramFarthest({ desc: sim.desc }) >= SEEN.metres ? 1 : -1;
          if (carriageMoved) return short ? 2 : 3;
          // Stopped by the carriage: the ram's face (its first box; the pink tab reaches on past it, beside the
          // carriage) up against the carriage's, short of where the clicks send it.
          const ram = sim.desc.bodies.find((body) => body.id === 'ram')!;
          const face = sim.position('ram')[0] + (ram.parts[0].shape as { size: number[] }).size[0] / 2;
          const againstCarriage = Math.abs(sim.bounds('take-up carriage').min[0] - face) < 0.02;
          return againstCarriage && short ? 0 : -1;
        },
      },
    },
    {
      id: 'fork-ways',
      kind: 'hidden',
      text: 'From where it starts, which ways can the fork be clicked along its beam?',
      // No "neither way": the sweep question has the fork clicked along its beam until it stops.
      options: [
        'Either way, towards you or away from you',
        'Only away from you, not towards you',
        'Only towards you, not away from you',
      ],
      answer: [0, 1, 2],
      witness: 'A left click of the fork, then two right clicks (three actions): in v0 all three go (it starts on the chalk line, mid-beam); in v1 the last right click is refused (it starts at the beam\'s near end); in v2 the left click is refused (it starts at the far end).',
      check: {
        witness: [{ click: 'fork', times: 1 }, { click: 'fork', times: -1 }, { click: 'fork', times: -1 }],
        tolerant: true,
        read: ({ refused }) => {
          // A left click takes the fork away from the player. Refused at once, the two right clicks go from its start
          // towards the player; taken, the first right click only brings it back.
          const away = !refused.includes(0);
          const towards = away ? !refused.includes(2) : !refused.includes(1);
          if (away && towards) return 0;
          if (away) return 1;
          return towards ? 2 : -1;
        },
      },
    },
  ],
});
