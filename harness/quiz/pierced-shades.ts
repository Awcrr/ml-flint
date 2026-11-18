//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pierced shades' quiz: a bench along the back wall, a bare lamp at its left end, a frame in its middle and a larger one
// near its right end, a board on the right-hand wall painted orange but for four bare squares, and five tin plates
// pierced on a grid of 4 by 4 on a table at the front, three small and two large. A plate set in the frame it fits
// throws its holes on the board as spots, and with one in each frame light passes only where both are open; the crux is
// laying one turned pattern over another in the mind. The versions change the bare squares, so which two plates solve it.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { length, quatAngle, quatFromEuler, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/pierced-shades.ts';
import { paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, goalHolds, play, tryPlay } from '../quiz.ts';

type Point = [number, number];

/** Whether a point lies in a convex polygon whose corners run counter-clockwise, as the shadows give them. */
const inPolygon = ({ point, polygon }: { point: Point; polygon: Point[] }): boolean => polygon.every((corner, index) => {
  const next = polygon[(index + 1) % polygon.length];
  return (next[0] - corner[0]) * (point[1] - corner[1]) - (next[1] - corner[1]) * (point[0] - corner[0]) >= -1e-12;
});

/**
 * The board's light as the room stands now, by the 16 squares of its grid of 4 by 4 (a spot through a hole fills one):
 * how many of its bare squares are lit, and how many of its painted ones. A square is lit where its middle is in no
 * shadow, and bare where its middle is outside the painted shape.
 */
function boardLight({ sim }: { sim: Sim }): { bareLit: number; paintLit: number } {
  const screen = sim.desc.shadows!.screens[0];
  const shadow = sim.shadows!.screen({ id: screen.id }).shadow as Point[][];
  let bareLit = 0, paintLit = 0;
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 4; column++) {
      const point: Point = [(column - 1.5) * screen.size[0] / 4, (1.5 - row) * screen.size[1] / 4];
      if (shadow.some((polygon) => inPolygon({ point, polygon }))) continue;
      if (screen.target.some((polygon) => inPolygon({ point, polygon: polygon as Point[] }))) paintLit += 1;
      else bareLit += 1;
    }
  }
  return { bareLit, paintLit };
}

/** The plates as first found on the table, left to right as the player first faces it (less x is further left), each
 * with whether it is one of the larger ones (wider than the plates' mean width). */
function tablePlates({ desc }: { desc: RoomDesc }): { id: string; larger: boolean }[] {
  const sim = atStart({ sim: new Sim(desc) });
  const plates = desc.bodies.filter((body) => body.id.startsWith('plate')).map((body) => {
    const { min, max } = sim.bounds(body.id);
    return { id: body.id, x: sim.position(body.id)[0], width: Math.max(max[0] - min[0], max[2] - min[2]) };
  }).sort((first, second) => first.x - second.x);
  const meanWidth = plates.reduce((sum, plate) => sum + plate.width, 0) / plates.length;
  return plates.map(({ id, width }) => ({ id, larger: width > meanWidth }));
}

/** The frames on the bench, the one nearer the lamp first (in the bench's middle), then the one nearer the board (near
 * the bench's right end). */
function framesOf({ sim }: { sim: Sim }): string[] {
  const lamp = sim.shadows!.lampAt({ id: sim.desc.shadows!.lamps[0].id });
  const fromLamp = (frame: string) => length(sub(sim.position(frame), lamp));
  return sim.desc.bodies.filter((body) => body.id.startsWith('frame')).map((body) => body.id)
    .sort((first, second) => fromLamp(first) - fromLamp(second));
}

/** A frame's slot: where its seats stand (a plate's middle as it stands there), and the turns it takes `plate` at (none
 * where it has no seat for it). */
function slotOf({ sim, frame, plate }: { sim: Sim; frame: string; plate: string }): { at: Vec3; turns: Vec3[] } {
  const seats = sim.desc.seats.filter((seat) => seat.body === frame);
  return { at: seats[0].at, turns: seats.filter((seat) => seat.accepts?.includes(plate)).map((seat) => seat.rot as Vec3) };
}

/** The plates standing in a frame now. */
const inFrames = ({ sim }: { sim: Sim }): string[] => [...new Set(sim.desc.seats
  .filter((seat) => seat.body?.startsWith('frame')).flatMap((seat) => { const held = sim.seated(seat.id); return held ? [held] : []; }))];

/** The plate at the table's left end, taken and set alone in the frame that takes it at the turn that lights the most
 * bare squares, the fewest painted ones among those: two actions. Every turn is tried on a fresh room. */
function leftPlateAtBest({ sim }: { sim: Sim }): SolutionStep[] {
  const plate = tablePlates({ desc: sim.desc })[0].id;
  let best: { steps: SolutionStep[]; bareLit: number; paintLit: number } | null = null;
  for (const frame of framesOf({ sim })) {
    const { at, turns } = slotOf({ sim, frame, plate });
    for (const rot of turns) {
      const steps: SolutionStep[] = [{ take: plate }, { put: plate, at, rot }];
      const trial = atStart({ sim: new Sim(sim.desc) });
      play({ sim: trial, steps });
      const light = boardLight({ sim: trial });
      if (!best || light.bareLit > best.bareLit || (light.bareLit === best.bareLit && light.paintLit < best.paintLit)) best = { steps, ...light };
    }
  }
  if (!best) throw new Error('no frame takes the plate at the table\'s left end');
  return best.steps;
}

/**
 * The solve in this room: of the room's own solutions (one a version: two plates taken and each set in its frame at its
 * turn, four actions), the one that opens it, each tried on a fresh room.
 */
const solveCache = new WeakMap<RoomDesc, SolutionStep[]>();
function solve({ sim }: { sim: Sim }): SolutionStep[] {
  const known = solveCache.get(sim.desc);
  if (known) return known;
  for (let variant = 0; variant < variantCount(room); variant++) {
    const steps = solutionOf(room, variant), trial = atStart({ sim: new Sim(sim.desc) });
    try { play({ sim: trial, steps }); } catch { continue; }
    if (goalHolds({ sim: trial })) {
      solveCache.set(sim.desc, steps);
      return steps;
    }
  }
  throw new Error('none of the room\'s solutions opens it');
}

/** Which of the smaller or the larger plates stand in a frame now, by their places on the table from the left. */
function standing({ sim, larger }: { sim: Sim; larger: boolean }): number[] {
  const inFrame = inFrames({ sim });
  return tablePlates({ desc: sim.desc }).filter((plate) => plate.larger === larger)
    .flatMap((plate, place) => (inFrame.includes(plate.id) ? [place] : []));
}

/** The hue of a colour like '#e07a4a', in degrees. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'pierced-shades',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Light or shade, exactly or whatever else: two goals by two conditions. Not "with one plate alone", which the two
      // questions on the solve's smaller and larger plates rule out. The trap teaches the condition: the left plate
      // lights all four bare squares and two painted ones, and the room does not open.
      options: [
        'Light the bare squares on the board, and nothing else on it',
        'Shade the bare squares on the board, and nothing else on it',
        'Light the bare squares on the board, whatever else is lit',
        'Shade the bare squares on the board, whatever else is shaded',
      ],
      answer: 0,
      witness: 'The solve (four actions: two plates taken and each set in its frame at its turn): the board\'s paint goes into shadow, light falls on the four bare squares and nowhere else, and balloons fall. The goal is "Light the four bare squares on the board, and nothing else on it." The trap (the left plate alone at its covering turn, two actions) lights all four bare squares and two painted ones, and nothing falls: what else is lit matters.',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'board-colour',
      kind: 'perception',
      text: 'What colour is the board on the right-hand wall, round its bare squares?',
      options: ['Orange', 'Blue', 'Green', 'Purple'],
      answer: 0,
      witness: 'The first view, in every version: the board on the right-hand wall, in a dark frame, is painted orange (the workshop palette\'s goal colour, #e07a4a) but for four pale bare squares.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const hue = hueOf({ color: paletteById(sim.desc.palette).goal });
          if (hue >= 10 && hue <= 45) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 80 && hue <= 160) return 2;
          return hue >= 260 && hue <= 320 ? 3 : -1;
        },
      },
    },
    {
      id: 'which-frame',
      kind: 'hidden',
      text: 'Which frame on the bench will take the plate at the left end of the table?',
      options: ['Only the frame nearer the lamp', 'Only the frame nearer the board', 'Either of the two frames'],
      answer: 0,
      witness: 'Take the plate at the table\'s left end, stand it up a quarter turn and put it in the frame nearer the board (near the bench\'s right end), then in the one nearer the lamp (in the bench\'s middle): three actions. The far frame refuses it ("it goes only in its place"), the nearer one takes it. Each frame is made for its own size of plate, the three small ones in the frame nearer the lamp and the two large in the other, and the far frame is visibly the larger.',
      check: {
        tolerant: true,
        witness: ({ sim }) => {
          const plate = tablePlates({ desc: sim.desc })[0].id, [near, far] = framesOf({ sim });
          const { at: nearAt, turns } = slotOf({ sim, frame: near, plate }), farAt = slotOf({ sim, frame: far, plate }).at;
          // Stood up by the least turn from how it lay (a quarter turn) that the nearer frame would take it at.
          const lying = sim.rotation(plate);
          const rot = [...turns].sort((first, second) => quatAngle(quatFromEuler(first), lying) - quatAngle(quatFromEuler(second), lying))[0];
          return [{ take: plate }, { put: plate, at: farAt, rot }, { put: plate, at: nearAt, rot }];
        },
        read: ({ sim, refused }) => {
          const plate = tablePlates({ desc: sim.desc })[0].id, [near] = framesOf({ sim });
          const farTook = !refused.includes(1);
          // Where the far frame took it, the put into the nearer one had nothing to put: try that on a fresh room.
          let nearTook = !farTook && !refused.includes(2) && inFrames({ sim }).includes(plate);
          if (farTook) {
            const trial = atStart({ sim: new Sim(sim.desc) }), { at, turns } = slotOf({ sim: trial, frame: near, plate });
            nearTook = turns.length > 0 && !tryPlay({ sim: trial, steps: [{ take: plate }, { put: plate, at, rot: turns[0] }] }).refused.includes(1);
          }
          if (nearTook && !farTook) return 0;
          if (farTook && !nearTook) return 1;
          return farTook && nearTook ? 2 : -1;
        },
      },
    },
    {
      id: 'left-plate-alone',
      kind: 'intervention',
      // It says "on the bench", not "in a frame", which would say that either frame takes the plate (which-frame).
      text: 'If you stand the plate at the table\'s left end alone on the bench, at most how many of the bare squares can it light?',
      options: ['All four of them', 'Three of them', 'Two of them', 'Only one of them'],
      answer: 0,
      witness: 'Take the plate at the table\'s left end (six holes, the fewest) and set it in the frame nearer the lamp (the only one that takes it) at its one turn that covers the bare squares (two actions; a quarter turn from how it lay in v0, a half turn in v1, two quarter turns about different edges in v2): its six spots fall on all four bare squares and on two painted ones, in every version. It is the brief\'s trap, the plate that looks most like the board: no large plate in the other frame darkens both extra spots without darkening a square, and the plate is in no solve.',
      check: {
        witness: leftPlateAtBest,
        read: ({ sim }) => {
          const { bareLit } = boardLight({ sim });
          return bareLit >= 1 && bareLit <= 4 ? 4 - bareLit : -1;
        },
      },
    },
    {
      id: 'solve-smaller',
      kind: 'hidden',
      text: 'To solve the room, which of the smaller plates on the table must stand on the bench?',
      // No "None of them": optics rules it out (a small plate near the lamp and a large one farther on throw spots of
      // one size), so that with it a guess is right a third of the time, not a quarter.
      options: ['The left one of them', 'The middle one of them', 'The right one of them'],
      answer: [1, 1, 2],
      witness: 'The solve (four actions: a small plate set in the frame nearer the lamp and a large one in the other, each at its turn): the middle small plate in v0 and v1 (turned differently in each), the right one in v2. The left one, the trap, is in no version\'s solve, and the solve is the only setting that opens each board (the room\'s build checks it).',
      check: {
        witness: solve,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const places = standing({ sim, larger: false });
          return places.length === 1 ? places[0] : -1;
        },
      },
    },
    {
      id: 'solve-larger',
      kind: 'hidden',
      text: 'To solve the room, which of the larger plates on the table must stand on the bench?',
      options: ['The left one of them', 'The right one of them', 'Both of them', 'Neither of them'],
      answer: [0, 1, 1],
      witness: 'The solve (four actions: a small plate set in the frame nearer the lamp and a large one in the other, each at its turn): the left large plate in v0, the right one in v1 and v2 (turned differently in each). Only the frame nearer the board takes a large plate, so the two never stand at once.',
      check: {
        witness: solve,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const places = standing({ sim, larger: true });
          if (places.length === 0) return 3;
          if (places.length === 2) return 2;
          return places[0];
        },
      },
    },
  ],
});
