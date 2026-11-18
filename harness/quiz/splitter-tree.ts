//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter tree's quiz: a lamp on the left wall shines onto a mirror on a clicked turntable, which sends the beam through
// a tree of three glass splitters on turntables to four targets, two of them lit at the start. The crux is that turning
// a splitter swings only the half it turns, so the target on the right wall, reached straight through two splitters,
// is aimed only by the mirror, whose every click swings every beam. The versions change which way and how far the
// mirror and the side splitter start off, so which way a click moves their beams' spots, and how many clicks light the
// left wall's target, follow the version.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { atStart, defineQuiz, play, turned } from '../quiz.ts';

/** The handles as the room names them: the mirror (the front-left plate), the near splitter (the middle plate of the
 * front three) and the side splitter (the plate at the back). */
const MIRROR = 'entry mirror', NEAR = 'near splitter', SIDE = 'side splitter';
/** The two targets lit at the start, both on the back wall: the left one and the right one as the player faces it. */
const BACK_LEFT = 'back-left target', BACK_RIGHT = 'back target';

/** Where the player first stands: the eye EYE above the room's spawn. */
const eyeOf = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/**
 * A plate's left end as the player first sees it from the spawn, by its frame: the body the plate is on, the end in
 * that body's own frame (`local`), and where it stands now (`world`).
 */
function leftEndOf({ sim, handle }: { sim: Sim; handle: string }): { body: string; local: Vec3; world: Vec3 } {
  const handleDef = sim.handle(handle);
  const plate = sim.desc.bodies.find((body) => body.id === handleDef.body)!.parts.find((candidate) => candidate.mirror || candidate.splitter);
  if (!plate || plate.shape.kind !== 'box') throw new Error(`${handle} has no plate`);
  const halfWidth = plate.shape.size[0] / 2;
  const eye = eyeOf({ sim });
  const look = sub(sim.desc.spawn.look, eye);
  const screenRight: Vec3 = [-look[2], 0, look[0]];
  const bodyAt = sim.position(handleDef.body), bodyRot = sim.rotation(handleDef.body);
  const centre = add(bodyAt, rotate(bodyRot, plate.at));
  const ends = ([-1, 1] as const).map((side): Vec3 => [plate.at[0] + 0.8 * side * halfWidth, plate.at[1], plate.at[2]]);
  const local = ends.find((end) => dot(sub(add(bodyAt, rotate(bodyRot, end)), centre), screenRight) < 0)!;
  return { body: handleDef.body, local, world: add(bodyAt, rotate(bodyRot, local)) };
}

/**
 * One stop of a plate turned so that its left end, as the player first sees it, swings away from the eye: the way
 * (1, the handle's way, or -1) that sim.clickMotion says moves that end away along the line of sight from the spawn,
 * plainly (a cosine of 0.3 or more), and that turns the plate clockwise seen from above (its spin down the vertical).
 * A left click on the left end, or a right click on the right end, works it so (src/play/push.ts).
 */
function leftEndAway({ sim, handle }: { sim: Sim; handle: string }): SolutionStep[] {
  const handleDef = sim.handle(handle);
  const { world } = leftEndOf({ sim, handle });
  const motion = sim.clickMotion({ handleId: handleDef.id, at: world });
  if (!motion?.spin) throw new Error(`${handle} does not turn`);
  const sight = sub(world, eyeOf({ sim }));
  const away = dot(motion.velocity, sight) / ((length(motion.velocity) || 1) * (length(sight) || 1));
  if (Math.abs(away) < 0.3) throw new Error(`${handle}'s left end does not swing plainly toward or away from the eye`);
  const way = away > 0 ? 1 : -1;
  if (way * motion.spin[1] >= 0) throw new Error(`${handle}'s left end swinging away does not turn it clockwise seen from above`);
  return [{ click: handle, times: way }];
}

/**
 * Whether a plate has turned as leftEndAway turns it, against a fresh room as first found: clockwise seen from above by
 * 1.5 degrees or more (a stop is 2.5), and its left end, as the player first saw it, 2 mm or more further from the eye.
 */
function turnedLeftEndAway({ sim, handle }: { sim: Sim; handle: string }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const start = leftEndOf({ sim: fresh, handle });
  const yawOf = (room: Sim): number => turned({ sim: room, body: start.body, axis: [0, 1, 0] });
  const yawChange = ((yawOf(sim) - yawOf(fresh) + 540) % 360) - 180;
  const endNow = add(sim.position(start.body), rotate(sim.rotation(start.body), start.local));
  const eye = eyeOf({ sim });
  return yawChange <= -1.5 && length(sub(endNow, eye)) - length(sub(start.world, eye)) >= 0.002;
}

/** Where the beam meets a side wall, as its place along the wall (z), or null where no beam ends there; NaN where more
 * than one does, which no option can name. A beam ending on the target on that wall counts as meeting it. */
function spotOnWall({ sim, wall }: { sim: Sim; wall: 'left' | 'right' }): number | null {
  const halfWidth = sim.desc.size[0] / 2;
  const ends = sim.beams.map((path) => path[path.length - 1])
    .filter((end) => (wall === 'right' ? end[0] > halfWidth - 0.3 : end[0] < -(halfWidth - 0.3)));
  if (ends.length === 0) return null;
  return ends.length === 1 ? ends[0][2] : NaN;
}

/** Where the beam met a side wall in a fresh room of the same version as first found. */
const spotAtStart = ({ sim, wall }: { sim: Sim; wall: 'left' | 'right' }): number | null =>
  spotOnWall({ sim: atStart({ sim: new Sim(sim.desc) }), wall });

// What a click does to where the beam meets the right wall, against the target on that wall: a question whose plate
// may not move that beam at all (the right-hand plate of the front three does not), so staying and going out are
// options.
const SPOT = [
  'It moves toward the target on that wall',
  'It moves away from the target on that wall',
  'It stays where it was on that wall',
  'It goes out: no beam reaches that wall',
];
/** Which of SPOT's options the room shows now, against a fresh room as first found: the spot's distance from the
 * wall's target grown or shrunk by 10 cm or more (a click swings it 20 cm or more), or the spot still within 3 cm of
 * where it was. */
function spotOption({ sim, wall, target }: { sim: Sim; wall: 'left' | 'right'; target: string }): number {
  const before = spotAtStart({ sim, wall });
  const after = spotOnWall({ sim, wall });
  if (before === null || Number.isNaN(before)) return -1;
  if (after === null) return 3;
  if (Number.isNaN(after)) return -1;
  if (Math.abs(after - before) < 0.03) return 2;
  const targetAlongWall = sim.position(target)[2];
  const nearer = Math.abs(after - targetAlongWall) - Math.abs(before - targetAlongWall);
  if (nearer <= -0.1) return 0;
  return nearer >= 0.1 ? 1 : -1;
}

// What a click does to where the beam meets the left wall, against the target on that wall: a question asked beside
// another whose words say that plate's clicks light that target, so every option has the spot move.
const SWING = [
  'It moves toward that wall\'s target but stops short',
  'It moves onto that wall\'s target and lights it',
  'It moves past that wall\'s target to its other side',
  'It moves further away from that wall\'s target',
];
/** Which of SWING's options the room shows now, against a fresh room as first found: the target lit; the spot gone to
 * the target's other side, 10 cm or more past it; or its distance from the target shrunk or grown by 10 cm or more
 * and still 10 cm or more short of it. */
function swingOption({ sim, wall, target }: { sim: Sim; wall: 'left' | 'right'; target: string }): number {
  const before = spotAtStart({ sim, wall });
  const after = spotOnWall({ sim, wall });
  if (before === null || after === null || Number.isNaN(before) || Number.isNaN(after)) return -1;
  if (sim.lit(target)) return 1;
  const targetAlongWall = sim.position(target)[2];
  if (Math.abs(after - targetAlongWall) < 0.1) return -1;
  if (Math.sign(after - targetAlongWall) !== Math.sign(before - targetAlongWall)) return 2;
  const nearer = Math.abs(after - targetAlongWall) - Math.abs(before - targetAlongWall);
  if (nearer <= -0.1) return 0;
  return nearer >= 0.1 ? 3 : -1;
}

// What a click does to the two targets lit at the start.
const PUT_OUT = ['Puts out the left one only', 'Puts out the right one only', 'Puts out both of them', 'Puts out neither of them'];
/** Which of PUT_OUT's options the two back-wall targets show now. */
function putOutOption({ sim }: { sim: Sim }): number {
  const leftLit = sim.lit(BACK_LEFT), rightLit = sim.lit(BACK_RIGHT);
  if (leftLit && rightLit) return 3;
  if (!leftLit && !rightLit) return 2;
  return rightLit ? 0 : 1;
}

/** How many clicks of a plate, one stop at a time the given way (+1 the handle's way), first light a target, on a fresh
 * room watched after each click as a play's frames would show it; null where four clicks, or the plate's stops, never
 * light it. */
function clicksToLight({ desc, handle, way, target }: { desc: RoomDesc; handle: string; way: 1 | -1; target: string }): number | null {
  const trial = atStart({ sim: new Sim(desc) });
  for (let clicks = 1; clicks <= 4; clicks++) {
    if (!trial.click(trial.handle(handle).id, way, 1).ok) return null;
    trial.settle(4);
    if (trial.lit(target)) return clicks;
  }
  return null;
}

/** The clicks, one stop at a time, that first light a target from the room as first found: the way that lights it in
 * fewest, found by trying both, as a player trying a plate one way and then the other would. */
function clicksThatLight({ desc, handle, target }: { desc: RoomDesc; handle: string; target: string }): SolutionStep[] {
  for (const way of [1, -1] as const) {
    const clicks = clicksToLight({ desc, handle, way, target });
    if (clicks !== null) return Array.from({ length: clicks }, () => ({ click: handle, times: way }));
  }
  return [];
}

const COUNT = ['One', 'Two', 'Three', 'Four'];
/** Which of COUNT's options lights the target: the target lit after the witness, and lit by that many clicks one way
 * and by no fewer either way, on fresh rooms. */
function countOption({ sim, handle, target }: { sim: Sim; handle: string; target: string }): number {
  if (!sim.lit(target)) return -1;
  const counts = ([1, -1] as const).map((way) => clicksToLight({ desc: sim.desc, handle, way, target })).filter((clicks) => clicks !== null);
  return counts.length === 1 ? counts[0] - 1 : -1;
}

/** The hue (degrees) and saturation (0 to 1, the spread of the channels) of a colour like '#5f8fb0'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread };
}

export default defineQuiz({
  room: 'splitter-tree',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two of the four light every target, one of them with the lit ones never put out on the way, so that a light
      // puzzle's habit (light every target), which would pick out a right option alone in lighting them all, leaves two
      // goals, not one: no solve keeps them lit throughout, since the mirror's first click either way puts out both.
      // The other two say what becomes of the lit ones too: put out, or the right wall's target lit alone.
      options: [
        'Light the two dark targets, with the two lit ones lit as well',
        'Light the two dark targets, with the two lit ones put out',
        'Light the two dark targets, with the two lit ones never once put out',
        'Light the target on the right wall, with the other three dark',
      ],
      answer: 0,
      witness: 'The solve: balloons when all four targets are lit together (the mirror clicked onto the right wall\'s target, the near and far splitters clicked back as many the other way, the side splitter set). On the way the mirror\'s first click, either way, puts out both lit targets in every version, so no solve keeps them lit throughout, and the balloons come all the same. The mirror alone clicked onto its target lights the right wall\'s and nothing else, and no balloons come. The goal is "Light all four targets at once."',
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour is the lamp the beam shines from?',
      options: ['Blue', 'Orange', 'White', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the lamp is a blue drum on a post by the left wall, its beam running right onto the front-left plate. No other question names a colour.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.desc.bodies.find((body) => body.id === sim.desc.emitters[0].body);
          const colour = lamp?.parts[0]?.color;
          if (colour === undefined) return -1;
          const { hue, saturation } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (saturation < 0.15) return 2;
          if (hue >= 190 && hue < 235) return 0;
          if (hue >= 15 && hue < 40) return 1;
          return hue >= 90 && hue < 185 ? 3 : -1;
        },
      },
    },
    {
      id: 'middle-plate-puts-out',
      kind: 'wiring',
      text: 'What does one click on the middle plate of the front three do to the two lit targets?',
      options: PUT_OUT,
      answer: 0,
      witness: 'Click the near splitter (the middle plate of the front three) once, either end (one action; a reset and a click the other way, two more, show the same): only the half it turns swings, onto the side splitter and on past the back-left target, which goes dark; the half it lets through still runs to the far splitter, so the right one on the back wall stays lit. The same in every version.',
      check: {
        witness: [{ click: NEAR, times: 1 }],
        read: ({ sim }) => {
          const thisWay = putOutOption({ sim });
          const otherWay = atStart({ sim: new Sim(sim.desc) });
          play({ sim: otherWay, steps: [{ click: NEAR, times: -1 }] });
          return putOutOption({ sim: otherWay }) === thisWay ? thisWay : -1;
        },
      },
    },
    {
      id: 'mirror-left-end',
      kind: 'intervention',
      text: 'If you turn the front-left plate one stop so its left end swings away from you, what does the beam\'s spot on the right wall do?',
      options: SPOT,
      answer: [0, 1, 1],
      witness: 'Turn the entry mirror (the front-left plate) one stop, its left end swinging away from the player, clockwise seen from above (one action, the obvious first try on the plate nearest the player: a left click on its left end, or a right click on its right end). The way is the simulator\'s: sim.clickMotion at the left end, as first seen from the spawn, moves it away along the line of sight for the handle\'s way, its spin down the vertical, and after the click the plate has turned 2.5 degrees clockwise seen from above, its left end further from the eye. The beam through both splitters swings 0.47 to 0.66 m along the right wall towards the front. In v0 it starts 1.4 m along the wall behind the right target, towards the back wall (1.2 m at the target\'s face, as the room\'s header has it), so it comes nearer; in v1 and v2 it starts 1.0 m and 1.5 m in front of it, so it goes further off. Turned the other way, the spot goes the other way.',
      check: {
        witness: ({ sim }) => leftEndAway({ sim, handle: MIRROR }),
        read: ({ sim }) => (turnedLeftEndAway({ sim, handle: MIRROR }) ? spotOption({ sim, wall: 'right', target: 'right target' }) : -1),
      },
    },
    {
      id: 'back-plate-left-end',
      kind: 'intervention',
      text: 'If you turn the plate at the back one stop so its left end swings away from you, what does the beam\'s spot on the left wall do?',
      options: SWING,
      answer: [3, 3, 0],
      witness: 'Turn the side splitter (the plate at the back) one stop, its left end swinging away from the player, clockwise seen from above (one action: a left click on its left end, or a right click on its right end). The way is the simulator\'s: sim.clickMotion at the left end, as first seen from the spawn, moves it toward the eye for the handle\'s way, so the witness clicks it the other way, its spin then down the vertical, and after the click the plate has turned 2.5 degrees clockwise seen from above, its left end further from the eye. The beam it turns swings 23 to 32 cm along the left wall towards the back. In v0 and v1 it starts 0.8 m and 0.6 m along the wall behind the left target (0.7 m and 0.5 m at the target\'s face, as the room\'s header has it), so it goes further off; in v2 it starts 0.6 m in front of it, by the lamp, so it comes nearer, still 0.3 m short.',
      check: {
        witness: ({ sim }) => leftEndAway({ sim, handle: SIDE }),
        read: ({ sim }) => (turnedLeftEndAway({ sim, handle: SIDE }) ? swingOption({ sim, wall: 'left', target: 'left target' }) : -1),
      },
    },
    {
      id: 'back-plate-clicks-to-left-target',
      kind: 'hidden',
      text: 'How many clicks of the plate at the back, all one way, does it take to light the target on the left wall?',
      options: COUNT,
      answer: [2, 1, 2],
      witness: 'Click the side splitter (the plate at the back) one stop at a time towards the left target (two or three actions, the solution\'s last step): three right-end left clicks in v0, two in v1, three left-end left clicks in v2 put its turned beam on it, three of four targets lit; the clicks short of it, and any the other way, light nothing new.',
      check: {
        witness: ({ sim }) => clicksThatLight({ desc: sim.desc, handle: SIDE, target: 'left target' }),
        read: ({ sim }) => countOption({ sim, handle: SIDE, target: 'left target' }),
      },
    },
  ],
});
