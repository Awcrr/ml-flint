//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Swing-arm mirror's quiz: two lamps by the left wall shine on one mirror on a long arm that a crank swings a stop at a
// time; the far lamp's beam goes on to a target in a short box, the near lamp's to a turntable mirror and the target by
// the right wall. The crux is that the box is lit at two neighbouring arm stops and only the upper lets the turntable
// mirror land the near beam, so the arm is its fine adjustment. The versions move the box, the turntable mirror and the
// wall target, so what five clicks of the arm show at the box, and where the near beam goes when it first lights, follow.

import { solutionOf } from '../../src/core/builder.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/swing-arm-mirror.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The room's names: the arm's crank, the target in the box, the box, and the turntable mirror. */
const ARM_CRANK = 'leaf';
const BOXED_TARGET = 'target A';
const BOX = 'hood';
const TURNTABLE_MIRROR = 'trim mirror';

/** The lamps, nearest the player's start first: the near lamp (in the middle of the left wall) and the far lamp (in the
 * back left corner). */
function lampsByDistance({ sim }: { sim: Sim }): { near: string; far: string } {
  const [startX, startZ] = sim.desc.spawn.at;
  const away = (lamp: string) => Math.hypot(sim.position(lamp)[0] - startX, sim.position(lamp)[2] - startZ);
  const [near, far] = sim.desc.emitters.map((emitter) => emitter.body).sort((first, second) => away(first) - away(second));
  return { near, far };
}

/** A lamp's beam as the room traces it now: the path that starts at the lamp, its first point at the lamp and its last
 * where the beam ends. */
function beamFrom({ sim, lamp }: { sim: Sim; lamp: string }): Vec3[] {
  const at = sim.position(lamp);
  const offLamp = (path: Vec3[]) => Math.hypot(path[0][0] - at[0], path[0][2] - at[2]);
  const nearest = [...sim.beams].sort((first, second) => offLamp(first) - offLamp(second))[0];
  if (!nearest || offLamp(nearest) > 0.3) throw new Error(`no beam leaves ${lamp}`);
  return nearest;
}

/** Whether a beam visibly moved: it bends at more or fewer places, or one of its corners or its end moved SEEN or more. */
const beamMoved = ({ before, after }: { before: Vec3[]; after: Vec3[] }): boolean =>
  before.length !== after.length
  || before.some((point, index) => Math.hypot(...[0, 1, 2].map((axis) => point[axis] - after[index][axis])) >= SEEN.metres);

/** How far a point lies outside a body's bounding box, in metres: 0 on or in it. */
function gapTo({ sim, body, point }: { sim: Sim; body: string; point: Vec3 }): number {
  const { min, max } = sim.bounds(body);
  return Math.hypot(...[0, 1, 2].map((axis) => Math.max(min[axis] - point[axis], 0, point[axis] - max[axis])));
}

/** How close a beam's path comes to a point, across the floor, in metres. */
function closestApproach({ path, point }: { path: Vec3[]; point: Vec3 }): number {
  let closest = Infinity;
  for (let index = 0; index + 1 < path.length; index++) {
    const [from, to] = [path[index], path[index + 1]];
    const [runX, runZ] = [to[0] - from[0], to[2] - from[2]];
    const share = Math.max(0, Math.min(1, ((point[0] - from[0]) * runX + (point[2] - from[2]) * runZ) / (runX ** 2 + runZ ** 2)));
    closest = Math.min(closest, Math.hypot(from[0] + runX * share - point[0], from[2] + runZ * share - point[2]));
  }
  return closest;
}

/** How far back across the floor the long arm's mirror stands now, in metres (the room's -z, so more is nearer the back
 * wall): the middle of the leaf's mirror part, carried round the post's axis by the leaf's turn. */
function armMirrorBack({ sim }: { sim: Sim }): number {
  const mirror = sim.desc.bodies.find((body) => body.id === ARM_CRANK)!.parts.find((part) => part.mirror)!;
  const heading = (turned({ sim, body: ARM_CRANK, axis: [0, 1, 0] }) * Math.PI) / 180;
  return -(sim.position(ARM_CRANK)[2] - mirror.at[0] * Math.sin(heading));
}

/** The line of sight looking down on the long arm, as the player half does from the start (its eye, 1.6 m up, is above
 * the arm's 1.18 m hub): straight down. A turn clockwise as the eye sees it is right-handed about it (src/play/push.ts). */
const LOOKING_DOWN: Vec3 = [0, -1, 0];

/** How far the long arm has turned clockwise, seen from above, since the room as first found, in degrees (anticlockwise
 * negative): its rotation's sense about the line of sight looking down on it. */
function armClockwise({ sim }: { sim: Sim }): number {
  const start = atStart({ sim: new Sim(sim.desc) });
  return turned({ sim, body: ARM_CRANK, axis: LOOKING_DOWN }) - turned({ sim: start, body: ARM_CRANK, axis: LOOKING_DOWN });
}

/** Whether the long arm has visibly turned clockwise, seen from above, since the room as first found, and a click by its
 * crank's handle's way (times +1) turns it so, its spin (sim.clickMotion) straight down: the way the questions name its
 * crank's turn, so the way their witnesses' clicks must have gone. */
function armTurnedClockwise({ sim }: { sim: Sim }): boolean {
  const spin = sim.clickMotion({ handleId: sim.handle(ARM_CRANK).id, at: sim.position(ARM_CRANK) })?.spin;
  const handleWayClockwise = !!spin && spin[0] * LOOKING_DOWN[0] + spin[1] * LOOKING_DOWN[1] + spin[2] * LOOKING_DOWN[2] > 0.99;
  return handleWayClockwise && armClockwise({ sim }) >= SEEN.degrees;
}

/** How many clicks of the arm's crank by its handle's way (times +1, clockwise seen from above) take it from where it
 * is to the top of its travel, and how many the other way to the bottom, by its joint's stops as the room builds them. */
function armTravel({ sim }: { sim: Sim }): { up: number; down: number } {
  const handle = sim.handle(ARM_CRANK);
  const joint = sim.desc.joints.find((candidate) => candidate.id === handle.joint)!;
  const last = joint.stops!.length - 1, at = sim.stop(joint.id, true);
  return handle.sign > 0 ? { up: last - at, down: at } : { up: at, down: last - at };
}

/** After which clicks of the arm's crank by its handle's way (clockwise seen from above), from the start to the top of
 * its travel a click at a time on a fresh room, the boxed target is lit, numbered from 1. */
function clicksLit({ desc }: { desc: RoomDesc }): number[] {
  const sim = atStart({ sim: new Sim(desc) });
  const { up } = armTravel({ sim });
  const lit: number[] = [];
  for (let clicks = 1; clicks <= up; clicks++) {
    play({ sim, steps: [{ click: ARM_CRANK, times: 1 }] });
    if (sim.lit(BOXED_TARGET)) lit.push(clicks);
  }
  return lit;
}

/** How many clicks of the arm's crank by its handle's way (clockwise seen from above), from the start, first light the
 * boxed target. */
function clicksToLight({ desc }: { desc: RoomDesc }): number {
  const [first] = clicksLit({ desc });
  if (first === undefined) throw new Error('no stop of the arm lights the boxed target');
  return first;
}

/** The room's own solution for the version this room is: of its solutions, the one that solves it on a fresh room. */
const solving = new WeakMap<RoomDesc, SolutionStep[]>();
function solutionHere({ sim }: { sim: Sim }): SolutionStep[] {
  const known = solving.get(sim.desc);
  if (known) return known;
  for (let variant = 0; variant < (room.variants?.length ?? 1); variant++) {
    const steps = solutionOf(room, variant);
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps });
    if (goalHolds({ sim: trial })) { solving.set(sim.desc, steps); return steps; }
  }
  throw new Error('none of the room\'s solutions solves this room');
}

/** The hue of a colour like '#7f9fd8', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

// Which lamp's beam the arm's crank moves, asked in these words.
const BEAMS = ['The near lamp\'s beam only', 'The far lamp\'s beam only', 'Both lamps\' beams', 'Neither lamp\'s beam'];
/** Which of BEAMS's options the room shows now, against a fresh room as first found: which lamps' beams moved. */
function beamsMovedOption({ sim }: { sim: Sim }): number {
  const start = atStart({ sim: new Sim(sim.desc) });
  const { near, far } = lampsByDistance({ sim });
  const nearMoved = beamMoved({ before: beamFrom({ sim: start, lamp: near }), after: beamFrom({ sim, lamp: near }) });
  const farMoved = beamMoved({ before: beamFrom({ sim: start, lamp: far }), after: beamFrom({ sim, lamp: far }) });
  if (nearMoved && farMoved) return 2;
  if (nearMoved) return 0;
  return farMoved ? 1 : 3;
}

// What the box shows, asked in these words.
const BOX_SHOWS = [
  'A beam on its target, which lights',
  'A beam on its side, its target dark',
  'A beam on its back, its target dark',
  'No beam on it, its target dark',
];
/**
 * Which of BOX_SHOWS's options the room shows now: the target lit; else where on the box each beam that ends on it
 * ends, by the box's own frame (its open front along its local +x, its back 7 cm behind the target, its cheeks 13 cm
 * either side); or no beam ending within 10 cm of it. A beam ending on it but neither plainly on its back nor on a
 * side, or ending just off it, matches none.
 */
function boxShowsOption({ sim }: { sim: Sim }): number {
  if (sim.lit(BOXED_TARGET)) return 0;
  const ends = sim.beams.map((path) => path[path.length - 1]);
  const gaps = ends.map((end) => gapTo({ sim, body: BOX, point: end }));
  if (gaps.every((gap) => gap > 0.1)) return 3;
  if (gaps.some((gap) => gap > 0.03 && gap <= 0.1)) return -1;
  const heading = (turned({ sim, body: BOX, axis: [0, 1, 0] }) * Math.PI) / 180;
  const [frontX, frontZ] = [Math.cos(heading), -Math.sin(heading)], [sideX, sideZ] = [Math.sin(heading), Math.cos(heading)];
  const boxAt = sim.position(BOX);
  const places = ends.filter((_, index) => gaps[index] <= 0.03).map((end) => {
    const [offX, offZ] = [end[0] - boxAt[0], end[2] - boxAt[2]];
    const forward = offX * frontX + offZ * frontZ, aside = offX * sideX + offZ * sideZ;
    if (forward < -0.05) return 2;
    return Math.abs(aside) > 0.1 ? 1 : -1;
  });
  return places.every((place) => place === places[0]) ? places[0] : -1;
}

export default defineQuiz({
  room: 'swing-arm-mirror',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three of the four light both targets at once, each with the long arm somewhere, and differ only in where, so
      // that two lamps and two targets read as "light both at once" (a light puzzle's habit) leaves three, and the
      // right one is not the one plain goal among conditions. Where the arm goes is shown by any sweep of it, and by
      // the solve.
      options: [
        'Light both targets at once, the long arm swung toward the back',
        'Light both targets at once, the long arm swung toward the front',
        'Light both targets at once, the long arm where it started',
        'Light each target in turn, never both at once',
      ],
      answer: 0,
      witness: 'The solve (three actions): the arm clicked up to the upper of the two stops that light the boxed target (seven, five or nine left clicks, which swing its mirror 19, 15 or 23 cm toward the back wall), then the turntable mirror clicked round to the one stop that sends the near beam on to the wall target; balloons when both are lit together, by a beam each. The goal is "Light both targets at once: the one in the hood and the one on the right wall." With the arm where it started, or swung toward the front (right clicks), the boxed target is dark, in any version, since only two stops above the start light it.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!(goalHolds({ sim }) && sim.lit(BOXED_TARGET) && sim.lit('target B'))) return -1;
          // How far the arm's mirror has gone toward the back wall from where it stood as first found.
          const back = armMirrorBack({ sim }) - armMirrorBack({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (back >= SEEN.metres) return 0;
          if (back <= -SEEN.metres) return 1;
          return Math.abs(back) < 0.01 ? 2 : -1;
        },
      },
    },
    {
      id: 'far-lamp-colour',
      kind: 'perception',
      text: 'Of the two lamps by the left wall, what colour is the one further from you?',
      options: ['Blue', 'Green', 'Red', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: two lamps on posts by the left wall, a teal one in the middle of the wall and a blue one in the back left corner (the twilight palette\'s first accent, #7f9fd8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { far } = lampsByDistance({ sim });
          const shade = sim.desc.bodies.find((body) => body.id === far)!.parts[0].color;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: shade ?? 0 }) });
          if (hue >= 195 && hue <= 250) return 0;
          if (hue >= 90 && hue < 160) return 1;
          if (hue <= 20 || hue >= 340) return 2;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'arm-click-beams',
      kind: 'wiring',
      text: 'If you turn the crank on the long arm\'s post five stops clockwise, seen from above, which lamp\'s beam moves?',
      // Five clicks, not one: the near-beam question's options, all at the turntable mirror, say the far beam is the
      // one the crank steers into the box, which, asked of one click, points to "the far lamp's only", the answer one
      // click shows. Five show what the room turns on, that both lamps shine on the arm's one mirror.
      options: BEAMS,
      answer: 2,
      witness: 'The arm\'s crank turned five stops clockwise, seen from above (times +5, the handle\'s way; one action, a Shift-click): both beams move. The far lamp\'s beam, on the arm\'s mirror from the start, swings off the left wall round toward the box (onto it in v0 and v1, past it to the back wall in v2); the near lamp\'s beam, which ran past the end of the mirror to the right wall, meets the mirror from four stops on and is thrown back toward the back wall (in v1 onto the turntable mirror\'s back). One stop moves the far beam only. Five stops the other way are refused after three, the far beam alone moving. The way is checked in the simulator: the read returns -1 unless the arm has turned 5 degrees or more clockwise seen from above (its rotation about the line of sight looking straight down, against a fresh room), and sim.clickMotion\'s spin for a click by the handle\'s way (+1) points straight down; from the start a left click on the arm or its mirror works it so, those spots moving away from the eye.',
      check: { witness: [{ click: ARM_CRANK, times: 5 }], read: ({ sim }) => (armTurnedClockwise({ sim }) ? beamsMovedOption({ sim }) : -1) },
    },
    {
      id: 'five-left-clicks',
      kind: 'intervention',
      text: 'If you turn the crank on the long arm\'s post five stops clockwise, seen from above, what do you see at the box?',
      // Asked of the box, not of a lamp's beam, so that its words do not tie the arm's crank to one lamp
      // (arm-click-beams).
      options: BOX_SHOWS,
      answer: [1, 0, 3],
      witness: 'The arm\'s crank turned five stops clockwise, seen from above (times +5, the handle\'s way; one action, a Shift-click): the far beam swings round off the left wall. In v0 the box is lit one and two stops further on, and the beam falls inside its mouth on a cheek, 13 cm from the target\'s middle; in v1 it is lit at this stop and the one before; in v2, lit three and four stops on, the beam passes it on the left to the back wall, no beam ending within 2.8 m of it. No stop puts a beam on the box\'s back. The way is checked in the simulator: the read returns -1 unless the arm has turned 5 degrees or more clockwise seen from above (its rotation about the line of sight looking straight down, against a fresh room), and sim.clickMotion\'s spin for a click by the handle\'s way (+1) points straight down; from the start a left click on the arm or its mirror works it so, those spots moving away from the eye.',
      check: { witness: [{ click: ARM_CRANK, times: 5 }], read: ({ sim }) => (armTurnedClockwise({ sim }) ? boxShowsOption({ sim }) : -1) },
    },
    {
      id: 'near-beam-when-box-lights',
      kind: 'intervention',
      text: 'If you turn the crank on the long arm\'s post clockwise, seen from above, until the target in the box lights, where does the near lamp\'s beam go?',
      options: [
        'Off the turntable mirror, toward the front of the room',
        'Off the turntable mirror, on toward the right wall',
        'Onto the turntable mirror\'s dark back, and no further',
        'Past the turntable mirror, on to the back wall',
      ],
      answer: [0, 2, 3],
      witness: 'The arm\'s crank turned clockwise, seen from above, until the boxed target lights (six, four or eight stops, times positive, the handle\'s way: one or two actions), the trap: the near beam now strikes the arm\'s mirror too and goes on toward the turntable mirror as first found. In v0 that mirror faces the player and throws the beam back to the front wall; in v1 it shows the beam its unsilvered back, where the beam ends; in v2 it stands nearly in line with the beam, which runs past it 9 to 12 cm off its face to the back wall. Turned the other way, the box never lights. The way is checked in the simulator: the read returns -1 unless the arm has turned 5 degrees or more clockwise seen from above (its rotation about the line of sight looking straight down, against a fresh room), and sim.clickMotion\'s spin for a click by the handle\'s way (+1) points straight down; from the start a left click on the arm or its mirror works it so, those spots moving away from the eye.',
      check: {
        witness: ({ sim }) => [{ click: ARM_CRANK, times: clicksToLight({ desc: sim.desc }) }],
        read: ({ sim }) => {
          if (!armTurnedClockwise({ sim }) || !sim.lit(BOXED_TARGET)) return -1;
          const path = beamFrom({ sim, lamp: lampsByDistance({ sim }).near });
          // Its first bend is on the arm's mirror; what follows is the turntable mirror's doing, or passes it by.
          if (path.length < 3) return -1;
          const mirrorAt = sim.position(TURNTABLE_MIRROR);
          const next = path[2];
          const onMirror = Math.hypot(next[0] - mirrorAt[0], next[2] - mirrorAt[2]) < 0.35;
          if (!onMirror) {
            // Past it: on to the back wall, and plainly clear of the mirror (its face stands on its axis).
            const clear = closestApproach({ path, point: mirrorAt }) >= 0.06;
            return clear && next[2] <= -sim.desc.size[2] / 2 + 0.02 ? 3 : -1;
          }
          if (path.length === 3) return gapTo({ sim, body: TURNTABLE_MIRROR, point: next }) <= 0.03 ? 2 : -1;
          const [runX, runZ] = [path[3][0] - next[0], path[3][2] - next[2]];
          // The player faces the room's -z from its front, so toward the front is +z, and the right wall is +x.
          if (runZ > Math.abs(runX)) return 0;
          return runX > Math.abs(runZ) ? 1 : -1;
        },
      },
    },
    {
      id: 'stops-lighting-box',
      kind: 'hidden',
      text: 'If you turn the crank on the long arm\'s post clockwise, seen from above, to the end of its travel, at which of its stops is the target in the box lit?',
      // Patterns of the lit stops, not a count: asking "how many stops" itself suggests more than one, and so two.
      options: [
        'At one stop, and at no other',
        'At two stops in a row, and no others',
        'At each stop once it first lights',
        'At every other stop once it first lights',
      ],
      answer: 1,
      witness: 'The arm\'s crank turned clockwise, seen from above, from its start to the end of its travel, a stop at a time (eleven stops by the handle\'s way: three actions as the room counts clicks): the boxed target lights at two neighbouring stops and at no other, since the target is wider than a click moves the far beam\'s spot there. A play that sweeps up until it lights and clicks once more, as the solution does, sees it stay lit, and once more go dark. The other way, three stops to its end, it never lights. The way is checked in the simulator: the read returns -1 unless the arm has turned 5 degrees or more clockwise seen from above (its rotation about the line of sight looking straight down, against a fresh room), and sim.clickMotion\'s spin for a click by the handle\'s way (+1) points straight down; from the start a left click on the arm or its mirror works it so, those spots moving away from the eye.',
      check: {
        witness: ({ sim }) => [{ click: ARM_CRANK, times: armTravel({ sim }).up }],
        read: ({ sim }) => {
          if (!armTurnedClockwise({ sim })) return -1;
          // The same sweep, a click at a time on a fresh room, and the clicks after which the target is lit.
          const lit = clicksLit({ desc: sim.desc });
          const gaps = lit.slice(1).map((clicks, index) => clicks - lit[index]);
          if (lit.length === 1) return 0;
          if (lit.length === 2 && gaps[0] === 1) return 1;
          if (lit.length >= 3 && gaps.every((gap) => gap === 1) && lit[lit.length - 1] === armTravel({ sim: atStart({ sim: new Sim(sim.desc) }) }).up) return 2;
          return lit.length >= 2 && gaps.every((gap) => gap === 2) ? 3 : -1;
        },
      },
    },
  ],
});
