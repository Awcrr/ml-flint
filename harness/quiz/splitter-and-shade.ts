//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitter and shade's quiz: a lamp shines onto blue glass on a round iron plinth, which lets half the light on to a
// mirror on a clicked turntable and turns half onto a fixed mirror beside it, which lights a red target; a green target
// stands dark across the room. The crux: the robot stops a beam, so it stands in the red beam while the turntable lights
// the green. The versions turn the fixed mirror and the turntable's start, so what a click either way does follows. Only
// the goal question names a target by its colour, so that no other tells it which target the turntable can light.

import { solutionOf, variantCount } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { EYE } from '../../src/core/tools.ts';
import room from '../../src/rooms/splitter-and-shade.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

type Point = [number, number, number];

/** How far (metres, across the floor) from a body's middle a beam's bend or end counts as at that body. */
const NEAR = 0.25;
const flatDistance = ({ from, to }: { from: Point; to: Point }): number => Math.hypot(to[0] - from[0], to[2] - from[2]);
/** A heading across the floor, in degrees from the room's +x towards +z (clockwise seen from above). */
const headingOf = ({ from, to }: { from: Point; to: Point }): number =>
  ((Math.atan2(to[2] - from[2], to[0] - from[0]) * 180) / Math.PI + 360) % 360;
/** How far apart two headings are, the short way round (0 to 180 degrees). */
const headingGap = ({ first, second }: { first: number; second: number }): number => Math.abs(((first - second + 540) % 360) - 180);

/**
 * The beam the turntable's mirror throws, as its heading; null where the light reaches the turntable and goes no
 * further (met edge on by the mirror's stiles, or on its wooden back); undefined where no light reaches it.
 */
function turntableBeam({ sim }: { sim: Sim }): number | null | undefined {
  const table = sim.position('turntable') as Point;
  for (const path of sim.beams) {
    const at = path.findIndex((point) => flatDistance({ from: point as Point, to: table }) < NEAR);
    if (at < 0) continue;
    if (at === path.length - 1) return null;
    return headingOf({ from: path[at] as Point, to: path[at + 1] as Point });
  }
  return undefined;
}

const TARGETS = ['red target', 'green target'];
// Both targets stand to the turntable's front left (headings 119 to 150 degrees from it, in every version), and its
// beam starts well away from them (45, 270 or 15), so a click swings it toward both or away from both.
const SWING = [
  'It swings toward the two targets',
  'It swings away from the two targets',
  'It no longer leaves the turntable',
  'It stays just where it was',
];
/** Which of SWING's options a click left: the turntable's beam cut off, or swung nearer both targets' headings from the
 * turntable or further from both (each stop swings it 15 degrees), against the room as first found. */
function swingOption({ sim }: { sim: Sim }): number {
  const after = turntableBeam({ sim });
  if (after === undefined) return -1;
  if (after === null) return 2;
  const before = turntableBeam({ sim: atStart({ sim: new Sim(sim.desc) }) });
  if (typeof before !== 'number') return -1;
  if (headingGap({ first: after, second: before }) < SEEN.degrees) return 3;
  const changes = TARGETS.map((target) => {
    const heading = headingOf({ from: sim.position('turntable') as Point, to: sim.position(target) as Point });
    return headingGap({ first: after, second: heading }) - headingGap({ first: before, second: heading });
  });
  if (changes.every((change) => change <= -SEEN.degrees)) return 0;
  return changes.every((change) => change >= SEEN.degrees) ? 1 : -1;
}

/**
 * Which way the turntable has turned since the room was first found: 'clockwise' or 'anticlockwise' where it turned
 * that way both seen from above and as the player sees it from where they start (the spawn, at eye height), which a
 * question names; undefined where it turned less than SEEN or the two disagree. Clockwise as the eye sees it is a
 * right-handed turn about the line of sight (src/play/push.ts), so the turn about the vertical is held against the line
 * of sight from the eye to the turntable.
 */
function turntableTurn({ sim }: { sim: Sim }): 'clockwise' | 'anticlockwise' | undefined {
  const vertical: Point = [0, 1, 0];
  const before = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: 'turntable', axis: vertical });
  const change = ((turned({ sim, body: 'turntable', axis: vertical }) - before + 540) % 360) - 180;
  if (Math.abs(change) < SEEN.degrees) return undefined;
  const fromAbove = change > 0 ? 'anticlockwise' : 'clockwise';
  const eye: Point = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sightDown = (sim.position('turntable') as Point)[1] - eye[1];
  const fromSpawn = Math.sign(change) * sightDown > 0 ? 'clockwise' : 'anticlockwise';
  return fromAbove === fromSpawn ? fromAbove : undefined;
}

/** The stretch of beam a part sends on: from where a beam bends at it to where that beam next bends or ends, or
 * undefined where no beam leaves it. */
function stretchFrom({ sim, body }: { sim: Sim; body: string }): { from: Point; to: Point } | undefined {
  const at = sim.position(body) as Point;
  for (const path of sim.beams) {
    const index = path.findIndex((point) => flatDistance({ from: point as Point, to: at }) < NEAR);
    if (index >= 0 && index < path.length - 1) return { from: path[index] as Point, to: path[index + 1] as Point };
  }
  return undefined;
}

/** The target a part's beam ends on and lights, or undefined where it lights none. */
function targetLitFrom({ sim, body }: { sim: Sim; body: string }): string | undefined {
  const stretch = stretchFrom({ sim, body });
  if (!stretch) return undefined;
  return TARGETS.find((target) => sim.lit(target) && flatDistance({ from: stretch.to, to: sim.position(target) as Point }) < 0.15);
}

/**
 * The fewest clicks that bring the turntable's beam onto a target, signed as a solution's (a left click is +1), each
 * way tried on a fresh room one click at a time, a whole turn at most (48 stops).
 */
const toTargetCache = new WeakMap<RoomDesc, number>();
function clicksToTarget({ desc }: { desc: RoomDesc }): number {
  const known = toTargetCache.get(desc);
  if (known !== undefined) return known;
  const tries = ([1, -1] as const).map((way) => {
    const sim = atStart({ sim: new Sim(desc) });
    const handle = sim.handle('turntable').id;
    for (let clicks = 1; clicks <= 48; clicks++) {
      if (!sim.click(handle, way, 1).ok) return Infinity;
      sim.settle(4);
      if (targetLitFrom({ sim, body: 'turntable' })) return clicks;
    }
    return Infinity;
  });
  if (tries.every((clicks) => clicks === Infinity)) throw new Error('no stop of the turntable lights a target');
  const fewest = tries[0] <= tries[1] ? tries[0] : -tries[1];
  toTargetCache.set(desc, fewest);
  return fewest;
}
const toTarget = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'turntable', times: clicksToTarget({ desc: sim.desc }) }];

/** The stretch of beam that ends at a part: from where that beam last bent or began to where it meets the part, or
 * undefined where no beam reaches it. */
function stretchInto({ sim, body }: { sim: Sim; body: string }): { from: Point; to: Point } | undefined {
  const at = sim.position(body) as Point;
  for (const path of sim.beams) {
    const index = path.findIndex((point, pointIndex) => pointIndex > 0 && flatDistance({ from: point as Point, to: at }) < NEAR);
    if (index > 0) return { from: path[index - 1] as Point, to: path[index] as Point };
  }
  return undefined;
}

/** Share of each stretch's length kept clear of its ends, so that two stretches meeting end to end do not cross. */
const END_SHARE = 0.05;
/** Whether two stretches cross across the floor (every beam runs level, at one height), each well inside its ends. */
function crosses({ first, second }: { first: { from: Point; to: Point }; second: { from: Point; to: Point } }): boolean {
  const run = [first.to[0] - first.from[0], first.to[2] - first.from[2]];
  const otherRun = [second.to[0] - second.from[0], second.to[2] - second.from[2]];
  const between = [second.from[0] - first.from[0], second.from[2] - first.from[2]];
  const denominator = run[0] * otherRun[1] - run[1] * otherRun[0];
  if (Math.abs(denominator) < 1e-9) return false;
  const along = (between[0] * otherRun[1] - between[1] * otherRun[0]) / denominator;
  const otherAlong = (between[0] * run[1] - between[1] * run[0]) / denominator;
  const inside = (share: number): boolean => share > END_SHARE && share < 1 - END_SHARE;
  return inside(along) && inside(otherAlong);
}

/** The moves that solve this room: of the room's own solutions (a walk, then clicks), the one that meets this room's
 * goal, each tried on a fresh room. */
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
  throw new Error('none of the room\'s solutions meets its goal');
}

/** The hue (degrees) and lightness (0 to 1) of a colour like '#7f9fd8'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: -1, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'splitter-and-shade',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Have the green target lit and the red one dark',
        'Have the red target lit and the green one dark',
        'Have both targets lit at the same time',
        'Have both targets dark at the same time',
      ],
      answer: 0,
      witness: 'The solve: walk into the red target\'s beam between where the turntable\'s green beam will cross it and the red target, then click the turntable round onto the green target (seven, eight or nine clicks, two actions); the green target lights, the red one is dark in the robot\'s shadow, and the room is solved. The goal is "Light the green target and keep the red one dark."',
      check: { witness: solve, read: ({ sim }) => (goalHolds({ sim }) && sim.lit('green target') && !sim.lit('red target') ? 0 : -1) },
    },
    {
      id: 'lamp-colour',
      kind: 'perception',
      text: 'What colour is the lamp that throws the beam?',
      options: ['Pale blue', 'Pale yellow', 'Dull red', 'Dark grey'],
      answer: 0,
      witness: 'The first view, in every version: the lamp, a pale blue cylinder on a thin stand by the back wall at the left, its beam running from it to the plinth (the twilight palette\'s first accent, #7f9fd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lamp = sim.desc.bodies.find((body) => body.id === 'lamp')!.parts[0];
          if (lamp.color === undefined) return -1;
          const { hue, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: lamp.color }) });
          if (hue < 0) return lightness < 0.45 ? 3 : -1;
          if (hue >= 190 && hue <= 250 && lightness > 0.5) return 0;
          if (hue >= 40 && hue <= 70 && lightness > 0.5) return 1;
          return hue <= 15 || hue >= 345 ? 2 : -1;
        },
      },
    },
    {
      id: 'left-click',
      kind: 'wiring',
      text: 'If you turn the turntable one stop anticlockwise, seen from above, what does the beam leaving its mirror do?',
      options: SWING,
      answer: [1, 0, 2],
      witness: 'One stop anticlockwise, seen from above (one action): the check reads the turntable\'s turn about the vertical after it, against the line of sight from where you start (the eye 1.6 m up, above the deck), and finds it anticlockwise both from above and as seen from there. It turns 7.5 degrees and swings its beam 15: in v0 from the right wall near the front corner further back along it, away from both targets (to their front left, 119 to 150 degrees from the turntable); in v1 left along the back wall, toward them; in v2, where the mirror starts nearly edge on to the light, onto its edge, so the light stops at the stile and no beam leaves the turntable.',
      check: {
        witness: [{ click: 'turntable', times: 1 }],
        read: ({ sim }) => (turntableTurn({ sim }) === 'anticlockwise' ? swingOption({ sim }) : -1),
      },
    },
    {
      id: 'right-click',
      kind: 'intervention',
      text: 'If you turn the turntable one stop clockwise, seen from above, what does the beam leaving its mirror do?',
      options: SWING,
      answer: [0, 1, 0],
      witness: 'One stop clockwise, seen from above (one action): the check reads the turntable\'s turn about the vertical after it, against the line of sight from where you start (the eye 1.6 m up, above the deck), and finds it clockwise both from above and as seen from there. It turns 7.5 degrees and swings its beam 15: in v0 round the right front corner onto the front wall, toward both targets; in v1 right along the back wall, away from them; in v2 forward along the right wall, toward them.',
      check: {
        witness: [{ click: 'turntable', times: -1 }],
        read: ({ sim }) => (turntableTurn({ sim }) === 'clockwise' ? swingOption({ sim }) : -1),
      },
    },
    {
      id: 'beams-cross',
      kind: 'intervention',
      // "A target", not "the green target": a premise naming the target the turntable lights would tell the goal
      // question which target is to be lit. "Which beam, if any", not "where does that beam cross the beam from the
      // mirror on the plinth": that premise would tell that the two cross, and of the near end, halfway and the far
      // end, the middle, which is right, is the plain pick.
      text: 'If you click the turntable round until its beam lights a target, which other beam, if any, does that beam cross?',
      options: [
        'The lamp\'s beam, before it reaches the plinth',
        'The short beam over the top of the plinth',
        'The beam from the mirror on the plinth',
        'None: it crosses no other beam',
      ],
      answer: 2,
      witness: 'Click the turntable round the short way until its beam lights a target, which is the green one in every version (seven right clicks in v0, eight left in v1, nine right in v2: two actions): the new beam runs across the room from the turntable to the green target, crossing the beam from the mirror on the plinth to the red target 47 to 53 percent of the way along, just past the end of the iron fin under it, where the robot standing would shade both targets. It crosses no other: it passes 0.8 m in front of the mirror on the plinth, clear of the short beam from the glass to that mirror, and the lamp\'s beam runs along the back of the room behind it.',
      check: {
        witness: toTarget,
        read: ({ sim }) => {
          // The turntable's beam ends on a lit target; of the options' beams it crosses one, or none. The beam on to the
          // turntable, which meets it end to end, is no option's: crossing that would be no answer.
          const turntable = stretchFrom({ sim, body: 'turntable' });
          if (!turntable || !targetLitFrom({ sim, body: 'turntable' })) return -1;
          const stretches = [
            stretchFrom({ sim, body: 'lamp' }),
            stretchInto({ sim, body: 'mirror' }),
            stretchFrom({ sim, body: 'mirror' }),
            stretchInto({ sim, body: 'turntable' }),
          ];
          if (stretches.some((stretch) => stretch === undefined)) return -1;
          const crossed = stretches.map((stretch) => crosses({ first: stretch!, second: turntable }));
          if (crossed[3]) return -1;
          const crossedCount = crossed.filter((crossing) => crossing).length;
          if (crossedCount === 0) return 3;
          return crossedCount === 1 ? crossed.indexOf(true) : -1;
        },
      },
    },
    {
      id: 'onto-plinth',
      kind: 'hidden',
      // Not "the plinth the blue glass stands on", which would put blue in mind for the lamp's colour; nor the
      // "low" fin, which is as tall as the plinth.
      text: 'Can you step up onto the dark round plinth?',
      options: ['No: it is too tall to step onto', 'Yes: it is low enough to step onto', 'Only from the iron fin beside it'],
      answer: 0,
      witness: 'Walk at the plinth from where you start (no action): the robot stops against its side, 0.72 m from its middle, its feet on the floor, and goes no further; the plinth is 45 cm tall, past the 30 cm the robot steps up, and the fin is as tall, so nobody stands beside the glass or the mirror to shade their light there.',
      check: {
        witness: ({ sim }) => {
          const plinth = sim.position('plinth');
          return [{ walk: [plinth[0], plinth[2]] }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          const standing = sim.standing();
          if (!standing) return -1;
          if (standing.on === 'plinth') return 1;
          if (standing.on === 'kerb') return 2;
          const plinth = sim.position('plinth') as Point;
          // Held back at the plinth's side, on the floor.
          return refused.includes(0) && standing.at[1] < 0.1 && flatDistance({ from: standing.at as Point, to: plinth }) < 0.85 ? 0 : -1;
        },
      },
    },
  ],
});
