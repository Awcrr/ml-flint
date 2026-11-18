//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Plunger and gate's quiz: a spring plunger at the near end of a slick passage shoves a yellow box along it, and a
// purple box in the bay across the passage's far end is towed on a spring by a carriage further along. The crux is that
// the purple box, towed once across the passage's end, is the only stop the yellow box has, and that the plunger's
// squeezed spring goes on pushing while it stays in, so towing the purple box on before the plunger is drawn back lets
// the yellow box through into the bay. One version, so no answer follows the version.

import { cross, dot, length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, visiblyMoved } from '../quiz.ts';

/** Where the yellow box can end up after a shove, as a frame shows it. Two of them past the passage's end, so that
 * expecting it to overshoot does not pick the right one out. */
const YELLOW = ['In the passage, short of its end', 'In the passage, at its end', 'In the bay, against its far wall', 'Over the bay\'s far wall, onto the floor'];

/** YELLOW in the same order, the bay's far wall named as it looks, low (half the yellow box's height), for
 * passage-carriage-once. The other questions' words make the purple box a gate, so a reader can tell blind that one shove
 * with no gate sends the box past the passage's end; a plain "far wall" then stops it there by school physics alone, and
 * a low one leaves going over it as likely. */
const YELLOW_LOW_WALL = ['In the passage, short of its end', 'In the passage, at its end', 'In the bay, against its low far wall', 'Over the bay\'s low far wall, onto the floor'];

/** Where the inner face of the bay's far wall is, along z: of the bay's parts that run its whole length, the one
 * furthest from the passage (the low wall; the guide bar runs over the near side). */
function bayFarWall({ sim }: { sim: Sim }): number {
  const bay = sim.desc.bodies.find((body) => body.id === 'bay')!;
  const lengthwise = bay.parts.filter((bayPart) => bayPart.shape.kind === 'box' && bayPart.shape.size[0] > 2 && bayPart.shape.size[2] < 0.1);
  const farthest = lengthwise.reduce((best, bayPart) => (bayPart.at[2] < best.at[2] ? bayPart : best));
  return bay.at[2] + farthest.at[2] + (farthest.shape.kind === 'box' ? farthest.shape.size[2] / 2 : 0);
}

/**
 * Which of YELLOW's options the yellow box is in now. Onto the floor if it has dropped 30 cm or more; otherwise by how
 * far its middle has come along the passage past its outline at the passage's end (short of it, negative): at the end
 * within 8 cm either way, in the bay from 14 cm past on (the bay's middle is 24 cm past) with its front face within 5 cm
 * of the bay's far wall.
 */
function yellowOption({ sim }: { sim: Sim }): number {
  const start = atStart({ sim: new Sim(sim.desc) }).position('cargo');
  if (sim.position('cargo')[1] < start[1] - 0.3) return 3;
  const end = sim.desc.outlines.find((outline) => outline.body === 'cargo')!.at;
  const run = sub(end, start), runLength = length(run);
  const pastOutline = dot(sub(sim.position('cargo'), start), run) / runLength - runLength;
  if (pastOutline < -0.08) return 0;
  if (pastOutline <= 0.08) return 1;
  if (pastOutline < 0.14) return -1;
  // The passage runs along -z into the bay, so the box's front face is its least z.
  return sim.bounds('cargo').min[2] - bayFarWall({ sim }) <= 0.05 ? 2 : -1;
}

/**
 * How far a body has gone to the right as the player sees it from where it first stands (negative, to the left): its
 * move from where it stood in the room as first found, along the level line square to the line of sight from the
 * spawn's eye (EYE high) to where it stood, rightward. The bay runs across the first view, its right end the right.
 */
function rightwardAsSeen({ sim, body }: { sim: Sim; body: string }): number {
  const startAt = atStart({ sim: new Sim(sim.desc) }).position(body);
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const rightward = cross(sub(startAt, eye), [0, 1, 0]);
  return dot(sub(sim.position(body), startAt), rightward) / length(rightward);
}

/** How far a carriage-like body at `at` has gone in along the passage, toward its far end (the yellow box's outline
 * there), from `startAt`; negative, back toward its near end. */
function inAlongPassage({ sim, startAt, at }: { sim: Sim; startAt: Vec3; at: Vec3 }): number {
  const farEnd = sim.desc.outlines.find((outline) => outline.body === 'cargo')!.at;
  const inward = sub(farEnd, startAt);
  return dot(sub(at, startAt), inward) / length(inward);
}

/** How far the passage's carriage stands in along the passage now, from where it first stood (see inAlongPassage). */
const carriageIn = ({ sim }: { sim: Sim }): number =>
  inAlongPassage({ sim, startAt: atStart({ sim: new Sim(sim.desc) }).position('plunger'), at: sim.position('plunger') });

/** The furthest the passage's carriage gets in along the passage over 4 s after one stop in (the handle's own way, +1),
 * on a fresh room watched step by step: a carriage that slid in and sprang back rests where it began, which a witness
 * played through to rest cannot tell from one that never moved. */
function carriageTravel({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAt = sim.position('plunger');
  if (!sim.click(sim.handle('plunger').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let furthest = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    furthest = Math.max(furthest, inAlongPassage({ sim, startAt, at: sim.position('plunger') }));
  }
  return furthest;
}

/** The hue (degrees), saturation and lightness (0 to 1) of a colour like '#5f8fb0'. */
function hueOf({ colour }: { colour: string }): { hue: number; saturation: number; lightness: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
}

/** A body's colour as the page draws it (src/view/scene.ts): its first part's own colour, else its role's. */
function bodyColour({ sim, body }: { sim: Sim; body: string }): string {
  const palette = paletteById(sim.desc.palette);
  const found = sim.desc.bodies.find((candidate) => candidate.id === body)!;
  const own = found.parts[0].color;
  if (own !== undefined) return colourIn({ palette, colour: own });
  return found.role === 'worked' ? palette.worked : found.role === 'cargo' ? palette.cargo : palette.fixed;
}

export default defineQuiz({
  room: 'plunger-and-gate',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'Where does this room want you to leave the two boxes?',
      options: [
        'The yellow box at the passage\'s end, the purple box to its right',
        'The yellow box at the passage\'s end, the purple box right against it',
        'The yellow box in the bay, the purple box at the bay\'s right end',
        'The yellow box in the bay, the purple box left where it stands',
      ],
      answer: 0,
      witness: 'The solve: the bay\'s carriage one click (the purple box across the passage\'s end), the passage\'s carriage in (the yellow box stops against it, on its outline) and back out, then the bay\'s carriage again (the purple box onto its outline further along the bay, the yellow box staying). The outlines show both places from the first view. The goal is "Leave the cargo box on its outline at the end of the passage and the gate box on its outline further along the bay, both at once."',
    },
    {
      id: 'carriage-colour',
      kind: 'perception',
      text: 'What colour are the two carriages, each with a knob on top?',
      options: ['Blue', 'Green', 'Red', 'White'],
      answer: 0,
      witness: 'The first view: the plunger\'s carriage at the passage\'s near left end and the leash\'s in the bay on the right are both steel blue (the workshop palette\'s worked colour, #5f8fb0), each with a dark knob.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [plunger, leash] = ['plunger', 'leash'].map((body) => bodyColour({ sim, body }));
          if (plunger !== leash) return -1;
          const { hue, saturation, lightness } = hueOf({ colour: plunger });
          if (saturation < 0.15) return lightness > 0.85 ? 3 : -1;
          // Steel blue (#5f8fb0, hue 205) shows blue in the first view.
          if (hue >= 180 && hue <= 250) return 0;
          if (hue >= 80 && hue < 170) return 1;
          return hue < 20 || hue > 340 ? 2 : -1;
        },
      },
    },
    {
      id: 'bay-carriage-click',
      kind: 'wiring',
      text: 'If you slide the carriage in the bay one stop to the right, what does the purple box do?',
      // Not "which box moves": bay-carriage-twice already says the bay's carriage moves the purple box. What is left to
      // learn is how, which the words do not tell: whether it is on the carriage's left or right is not said.
      options: ['It follows the carriage, well behind it', 'It is pulled up against the carriage', 'It is pushed along ahead of the carriage', 'It stays where it first stood'],
      answer: 0,
      witness: 'Slide the leash one stop to the right (one action, the handle\'s own way, +1): the carriage goes 45 cm along the bay, away from the purple box, and the box, on its coil spring, is towed 43 cm after it, never nearer the carriage than 89 cm on the way and ending 92 cm behind it, on its left. The way is checked in the simulator: the carriage ends 39 cm to the right of where it stood, along the level line square to the line of sight from the spawn\'s eye (it comes toward the eye too, so from the spawn a pull works it this way, and a push is refused at its stop).',
      check: {
        witness: [{ click: 'leash', times: 1 }],
        read: ({ sim, motion }) => {
          // The way the question names: the carriage went right as the player first sees it, a stop being 39 cm so.
          if (rightwardAsSeen({ sim, body: 'leash' }) < 0.2) return -1;
          if (!visiblyMoved({ motion, body: 'gate' })) return 3;
          // Moved, so it went the carriage's way, right as first seen; then which side of the carriage it is on, along the
          // bay (x, the carriage's way +x), and how far from it: well behind is half a metre or more, against it 15 cm or less.
          if (rightwardAsSeen({ sim, body: 'gate' }) <= 0) return -1;
          const box = sim.bounds('gate'), carriage = sim.bounds('leash');
          if (box.min[0] >= carriage.max[0]) return 2;
          const gapBehind = carriage.min[0] - box.max[0];
          if (gapBehind >= 0.5) return 0;
          return gapBehind <= 0.15 ? 1 : -1;
        },
      },
    },
    {
      id: 'bay-carriage-twice',
      kind: 'intervention',
      text: 'If you slide the carriage in the bay two stops to the right, where does the purple box stop?',
      // Two clicks, not one: after one the purple box stands across the passage's end, which a reader who takes it for
      // a gate picks from the words alone; after two it is just past that, short of the carriage.
      options: ['Across the end of the passage', 'Just to the right of the passage\'s end', 'At the bay\'s right end, by its carriage', 'Where it first stood'],
      answer: 1,
      witness: 'Slide the leash two stops to the right, one at a time (two actions, the handle\'s own way, +1 each; the first is the solution\'s first step, the second its last): the first tows the purple box from the bay\'s left end to stand across the passage\'s mouth, the second on to its outline just right of the passage\'s end, its left face 6 cm clear of the passage\'s right wall and 90 cm short of the carriage at its stop. The way is checked as in bay-carriage-click: the carriage ends 79 cm to the right of where it stood, as seen from the spawn\'s eye.',
      check: {
        witness: [{ click: 'leash', times: 1 }, { click: 'leash', times: 1 }],
        read: ({ sim, motion }) => {
          // The way the question names: the carriage went right as the player first sees it, two stops 79 cm so.
          if (rightwardAsSeen({ sim, body: 'leash' }) < 0.5) return -1;
          if (!visiblyMoved({ motion, body: 'gate' })) return 3;
          const box = sim.bounds('gate'), carriage = sim.bounds('leash');
          if (box.max[0] > carriage.min[0] - 0.15) return 2;
          // The bay runs along x; the passage's centre line is the push rod's.
          const offLine = sim.position('gate')[0] - sim.position('push rod')[0];
          if (Math.abs(offLine) <= 0.1) return 0;
          // Just to the right: wholly clear of the yellow box's outline at the passage's end, on its right.
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'cargo')!.at;
          const cargo = sim.bounds('cargo'), halfWidth = (cargo.max[0] - cargo.min[0]) / 2;
          return offLine > 0 && box.min[0] >= outline[0] + halfWidth + 0.03 ? 1 : -1;
        },
      },
    },
    {
      id: 'passage-carriage-once',
      kind: 'intervention',
      text: 'If you slide the carriage at the near end of the passage one stop in, toward its far end, where does the yellow box end up?',
      options: YELLOW_LOW_WALL,
      answer: 2,
      witness: 'Slide the plunger one stop in (one action, the obvious first try; the handle\'s own way, +1): the carriage creeps in, its spring throws the rod into the yellow box, and the box coasts ahead of the rod along the slick passage, past its outline and down the step into the bay, where it stops against the bay\'s far wall (its front face within a centimetre of it), its middle 26 cm beyond the outline, still on the bench. That wall stands 10 cm above the bay\'s floor, half the box\'s height; the box strikes it at about 1.2 m/s, rises no higher than it began and tilts under a degree. The way is checked in the simulator: the carriage ends 90 cm in along the passage, toward the outline at its far end.',
      check: {
        witness: [{ click: 'plunger', times: 1 }],
        // The way the question names: the carriage went in along the passage, toward its far end, a stop being 90 cm.
        read: ({ sim }) => (carriageIn({ sim }) < 0.3 ? -1 : yellowOption({ sim })),
      },
    },
    {
      id: 'passage-carriage-stays',
      kind: 'intervention',
      text: 'If you slide the carriage at the near end of the passage one stop in, toward its far end, what does that carriage do then?',
      options: ['It stays there, all the way in', 'It springs back out to where it began', 'It is pushed part way back out'],
      answer: 0,
      witness: 'Slide the plunger one stop in (one action, the handle\'s own way, +1): the carriage slides 90 cm in along the passage over two or three seconds and stays at its stop, its spring squeezed against the rod, until it is worked back out. The way is checked in the simulator: the carriage ends 90 cm in along the passage, toward the outline at its far end (and one that sprang back is told by watching it go in, step by step, on a fresh room).',
      check: {
        witness: [{ click: 'plunger', times: 1 }],
        read: ({ sim }) => {
          const nowIn = carriageIn({ sim });
          if (nowIn >= 0.6) return 0;
          // The way the question names: in along the passage, toward its far end, seen on its way.
          if (carriageTravel({ desc: sim.desc }) < 0.3) return -1;
          return nowIn < 0.15 ? 1 : 2;
        },
      },
    },
    {
      id: 'tow-on-pushed-in',
      kind: 'hidden',
      text: 'If you slide the bay\'s carriage one stop right, the passage\'s carriage one stop in, then the bay\'s one more stop right, where does the yellow box end up?',
      options: YELLOW,
      answer: 2,
      witness: 'Three clicks, the plan a player first makes (leash right, plunger in, leash right, each the handle\'s own way, +1; the ways checked as in bay-carriage-click and passage-carriage-once, the leash ending 79 cm right of where it stood as seen from the spawn\'s eye, the plunger 90 cm in toward the passage\'s far end): the purple box is towed across the passage\'s end, the yellow box is shoved up against it and stops on its outline; then the purple box is towed on, and the plunger\'s spring, still squeezed while its carriage stays in, pushes the yellow box on into the bay where the purple box stood, against the bay\'s far wall, 26 cm past its outline. It goes straight in on the passage\'s line, not along the bay after the purple box.',
      check: {
        witness: [{ click: 'leash', times: 1 }, { click: 'plunger', times: 1 }, { click: 'leash', times: 1 }],
        // The ways the question names: the bay's carriage two stops right as first seen, the passage's in.
        read: ({ sim }) => (rightwardAsSeen({ sim, body: 'leash' }) < 0.5 || carriageIn({ sim }) < 0.3 ? -1 : yellowOption({ sim })),
      },
    },
  ],
});
