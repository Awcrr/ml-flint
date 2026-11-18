//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Floor jack's quiz: a 240 kg press frame on a steel bed, its outline hanging over it, a jack's ram under it, a pump
// beside it with two levers (a fat barrel on the left, a thin one on the right) and a release knob that starts open, and
// three yellow stands of three heights. The crux is that the jack lifts only with the knob shut, and the fat lever runs
// the ram up fast but stalls under the frame, which the thin one lifts a little a stroke, high enough for a stand to go
// under the lugs. The versions change only the outline's height, and so which stand the room wants under the frame.

import { Sim } from '../../src/core/sim.ts';
import type { LineDef } from '../../src/core/hydraulics.ts';
import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved, type Motion } from '../quiz.ts';

/** The stands, by their names in the room. */
const STANDS = ['stand', 'middle stand', 'short stand'];

/** The knob turned clockwise and so shut, and a lever's handle pushed down: each its handle's own way (times +1, which
 * knobTurnsClockwise and leverGoesDown confirm), one action each. The left lever, on the fat barrel, is the one nearer
 * the press. */
const KNOB_SHUT: SolutionStep = { click: 'release screw', times: 1 };
const LEFT_DOWN: SolutionStep = { click: 'fat pump', times: 1 };
const RIGHT_DOWN: SolutionStep = { click: 'thin pump', times: 1 };

/** The line the knob is the tap of: the release screw's hinge is its valve's joint. */
const knobLine = ({ sim }: { sim: Sim }): LineDef => {
  const joint = sim.handle('release screw').joint;
  const line = sim.desc.hydraulics.lines.find((candidate) => candidate.valve?.joint === joint);
  if (!line) throw new Error('no line on the knob');
  return line;
};

/** How far a line's tap stands open now, 0 shut to 1 open, by its joint against the tap's shut and open points. */
const openShare = ({ sim, line }: { sim: Sim; line: LineDef }): number => {
  const { joint, shut, open } = line.valve!;
  return Math.min(1, Math.max(0, (sim.jointPosition(joint) - shut) / (open - shut)));
};

/** The same room as first found, fresh: where its parts stood before any move. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Where the player first stands: the room's spawn, at eye height. */
const eyeOf = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/** Where a handle's own spot on the part it works stands now, in the world. */
function handleSpot({ sim, name }: { sim: Sim; name: string }): Vec3 {
  const handle = sim.handle(name);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
}

/**
 * Whether a click by the knob's handle's way (times +1), on a room as first found (`start`), turns the knob clockwise
 * as the player sees it from where it first stands, looking down on it: its spin for that click, as Sim.clickMotion
 * gives it at the knob's top, right-handed about the line of sight from the eye, that axis within 60 degrees of the
 * line so the top is plainly in view; and clockwise from above too, the spin pointing down.
 */
function knobTurnsClockwise({ start }: { start: Sim }): boolean {
  const top = handleSpot({ sim: start, name: 'release screw' });
  const spin = start.clickMotion({ handleId: start.handle('release screw').id, at: top })?.spin;
  if (!spin) return false;
  const sight = sub(top, eyeOf({ sim: start }));
  return dot(spin, sight) / (length(spin) * length(sight)) >= 0.5 && spin[1] < 0;
}

/** Whether a click by a lever's handle's way (times +1), on a room as first found (`start`), pushes the lever's handle
 * down: the velocity of the handle's spot on the lever's end for that click, as Sim.clickMotion gives it, within 45
 * degrees of straight down. */
function leverGoesDown({ start, lever }: { start: Sim; lever: string }): boolean {
  const velocity = start.clickMotion({ handleId: start.handle(lever).id, at: handleSpot({ sim: start, name: lever }) })?.velocity;
  return velocity !== undefined && velocity[1] <= -0.7 * length(velocity);
}

/** The top of the ram's saddle, and the underside of the frame, now. */
const saddleTop = ({ sim }: { sim: Sim }): number => sim.bounds('ram').max[1];
const frameUnderside = ({ sim }: { sim: Sim }): number => sim.bounds('frame').min[1];

/** How far above the frame's underside its lugs' undersides are, as the room builds the frame: the solid parts that
 * stand out furthest from its middle are the lugs. */
const lugRise = ({ sim }: { sim: Sim }): number => {
  const solid = sim.desc.bodies.find((body) => body.id === 'frame')!.parts.filter((part) => !part.visualOnly && part.shape.kind === 'box');
  const furthest = Math.max(...solid.map((part) => Math.abs(part.at[0])));
  const lugs = solid.filter((part) => Math.abs(part.at[0]) === furthest);
  return Math.min(...lugs.map((part) => part.at[1] - (part.shape as { size: [number, number, number] }).size[1] / 2));
};

/** How tall each stand stands, from the floor to the tops of its posts, as first found. */
const standHeights = ({ sim }: { sim: Sim }): Map<string, number> => {
  const start = firstFound({ sim });
  return new Map(STANDS.map((stand) => {
    const { min, max } = start.bounds(stand);
    return [stand, max[1] - min[1]];
  }));
};

/**
 * Where a line's pipe runs, as knob-pipe's options have it, by its longest straight run across the room (along x): under
 * the floor (3), below it; else, of the three pipes laid along the floor, the back one (0), the middle (1) or the front
 * (2), by how far back it runs (the player faces the room's -z, so behind is the smaller z); -1 where the room's pipes
 * are not so (no long run, or not three along the floor, or two within 3 cm of each other).
 */
function laneOf({ desc, line }: { desc: RoomDesc; line: LineDef }): number {
  const runOf = (candidate: LineDef): { length: number; at: number[] } => {
    let run = { length: 0, at: candidate.path[0] ?? [0, 0, 0] };
    for (let index = 0; index + 1 < candidate.path.length; index++) {
      const [a, b] = [candidate.path[index], candidate.path[index + 1]];
      const across = Math.abs(b[0] - a[0]);
      if (Math.abs(b[1] - a[1]) < 0.001 && Math.abs(b[2] - a[2]) < 0.001 && across > run.length) run = { length: across, at: a };
    }
    return run;
  };
  const own = runOf(line);
  if (own.length < 0.3) return -1;
  if (own.at[1] < 0) return 3;
  const onFloor = desc.hydraulics.lines.map(runOf).filter((run) => run.length >= 0.3 && run.at[1] >= 0 && run.at[1] < 0.06);
  if (onFloor.length !== 3 || own.at[1] >= 0.06) return -1;
  const depths = onFloor.map((run) => run.at[2]).sort((first, second) => first - second);
  if (depths[1] - depths[0] < 0.03 || depths[2] - depths[1] < 0.03) return -1;
  return depths.indexOf(own.at[2]);
}

/** How far below where it stood a plunger ends, and the most it went below it, over 3 s after its lever's handle is
 * pushed down on a fresh room as first found, watched step by step: a lever that went down and came back up by itself
 * rests where one that never moved does, which a witness played through to rest cannot tell apart. Null where the
 * handle's own way (times +1) does not push the handle down. */
function watchDown({ sim, lever, plunger }: { sim: Sim; lever: string; plunger: string }): { end: number; most: number } | null {
  const fresh = firstFound({ sim });
  if (!leverGoesDown({ start: fresh, lever })) return null;
  const from = fresh.position(plunger)[1];
  if (!fresh.click(fresh.handle(lever).id, 1, 1).ok) return { end: 0, most: 0 };
  const clickedAt = fresh.time;
  let most = 0;
  while (fresh.time - clickedAt < 3) {
    fresh.step();
    most = Math.max(most, from - fresh.position(plunger)[1]);
  }
  return { end: from - fresh.position(plunger)[1], most };
}

/** What a lever does with its handle pushed down, as its plunger shows it (a stroke is 20 cm; 3 cm is seen, 18 cm all
 * the way). */
const LEVER = [
  'It goes all the way down and stays there',
  'It goes down, then springs back up by itself',
  'It goes part of the way down, then stops',
  'It stays at the top and will not go down',
];
function leverOption({ sim, motion, lever, plunger }: { sim: Sim; motion: Motion; lever: string; plunger: string }): number {
  const watched = watchDown({ sim, lever, plunger });
  if (!watched) return -1;
  const { end, most } = watched;
  let option: number;
  if (most < SEEN.metres) option = 3;
  else if (end < SEEN.metres) option = 1;
  else option = end >= 0.18 ? 0 : 2;
  // The witness as played must agree: the plunger left down only where the lever went down and stayed.
  return visiblyMoved({ motion, body: plunger }) === (option === 0 || option === 2) ? option : -1;
}

/** LEVER's option for both levers, each pushed down on a room as first found: the one they share, or -1 where they
 * differ, since the question asks of either. */
function eitherLeverOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const left = leverOption({ sim, motion, lever: 'fat pump', plunger: 'fat plunger' });
  const right = leverOption({ sim, motion, lever: 'thin pump', plunger: 'thin plunger' });
  return left === right ? left : -1;
}

export default defineQuiz({
  room: 'floor-jack',
  fewerFollowVersion: 'The versions change only how high the frame\'s outline hangs (15, 10 or 5 cm), and so which stand '
    + 'the room wants under the frame, which the goal question asks (its answer follows the version). The jack, its levers, '
    + 'its knob and the stands are the same in all three, so every move from the start does the same in each; what tells '
    + 'the versions apart by a move, which stand lets the frame down into its outline, comes only after the knob, three '
    + 'strokes of the left lever and five to thirteen of the right, and a stand, some twenty actions or more.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The stands by how near the frame they stand, not by their heights, so that "a puzzle wants the hardest, the
      // frame lifted highest" picks none (named by height, "on the tallest yellow stand" would be picked so).
      options: [
        'Rest the frame in its outline, on the yellow stand nearest it',
        'Rest the frame in its outline, on the yellow stand next nearest it',
        'Rest the frame in its outline, on the yellow stand furthest from it',
        'Hold the frame in its outline, up on the jack\'s ram',
      ],
      answer: [0, 1, 2],
      witness: 'The solve: the knob shut, the frame jacked clear of the stand, the stand under its lugs and the knob opened, so the frame comes down onto the stand and the ram sinks clear into its ghost at the foot of its barrel; the room opens then, and with any other stand under it, or the frame held in its outline by the ram, it does not. The first view shows which stand: the outline hangs 15 cm over the frame in v0, 10 in v1, 5 in v2, as high as the tall, middle or short stand holds it. The stands stand in a row on the floor left of the press: the tall one beside it, 1.7 m from the frame (in the first view), the middle one a metre nearer you, 2.1 m from it (its foot in the view\'s corner), the short one a metre nearer again, 2.7 m from it (seen on looking round). The goal is "Rest the press frame in its outline on a stand."',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The room wants the ram let right down (an outline at its start), so the frame rests on a stand, not on it.
          const ram = sim.desc.outlines.find((outline) => outline.body === 'ram');
          if (!ram || Math.abs(ram.at[1] - firstFound({ sim }).position('ram')[1]) > 0.01) return -1;
          // The stands by how far each stands from the frame across the floor as first found, nearest first, each at
          // least 25 cm further than the one before.
          const start = firstFound({ sim });
          const frame = start.position('frame');
          const distance = new Map(STANDS.map((stand) => {
            const at = start.position(stand);
            return [stand, Math.hypot(at[0] - frame[0], at[2] - frame[2])];
          }));
          const byNearness = [...STANDS].sort((first, second) => distance.get(first)! - distance.get(second)!);
          if (byNearness.some((stand, index) => index > 0 && distance.get(stand)! - distance.get(byNearness[index - 1])! < 0.25)) return -1;
          // The stand on whose posts the frame's lugs would hold it in its outline, by the stands' heights.
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'frame')!;
          const heights = standHeights({ sim }), lugs = lugRise({ sim });
          const fits = byNearness.filter((stand) => Math.abs(heights.get(stand)! - lugs - outline.at[1]) < outline.vertical);
          return fits.length === 1 ? byNearness.indexOf(fits[0]) : -1;
        },
      },
    },
    {
      id: 'stands-where',
      kind: 'perception',
      text: 'Where do the yellow stands stand, as you first face the press?',
      // No option names the pump, which stands right of the press: "to the right, past the pump" would say which side
      // is taken, and so which is left free.
      options: [
        'On the floor to the left of the press',
        'On the floor to the right of the press',
        'On the floor behind the press',
        'On the floor between you and the press',
      ],
      answer: 0,
      witness: 'The first view, in every version: the tall stand stands on the floor well left of the press, the middle one\'s foot in the bottom left corner of the view; the short one, nearest the front, is out of the view. The pump stands right of the press.',
      // The player faces the room's -z from in front of the press, so left is less x than the frame's, behind less z.
      check: {
        witness: [],
        read: ({ sim }) => {
          const frame = sim.position('frame');
          const stands = STANDS.map((stand) => sim.position(stand));
          if (stands.some((at) => at[1] > 0.3)) return -1;
          if (stands.every((at) => at[0] < frame[0] - 0.6)) return 0;
          if (stands.every((at) => at[0] > frame[0] + 0.6)) return 1;
          if (stands.every((at) => at[2] < frame[2] - 0.4)) return 2;
          return stands.every((at) => at[2] > frame[2] + 0.4 && Math.abs(at[0] - frame[0]) < 0.6) ? 3 : -1;
        },
      },
    },
    {
      id: 'knob-pipe',
      kind: 'wiring',
      text: 'Which pipe does the dark blue knob at the left end of the pump\'s base open and shut?',
      // The pipes by where they run, not where they lead, so that knowing a jack's release valve lets the ram's oil back
      // to its jar picks none (named by where it leads, "the pipe from the ram's foot back to the jar" would be
      // picked so).
      options: [
        'The back one of the three red pipes on the floor',
        'The middle one of the three red pipes on the floor',
        'The front one of the three red pipes on the floor',
        'A pipe that runs under the floor, out of sight',
      ],
      answer: 0,
      witness: 'One left click on the knob (one action): it turns three quarters of a turn (the room\'s SHUT, 1.5 pi radians, though its comment says one and a half turns) at the left end of the pump\'s base and screws down, shutting the pipe it sits on, the back one of the three red pipes along the floor from the ram\'s foot, which runs up to the knob and on round the base\'s left side to the jar (the middle one runs to the left barrel, the front one to the right). The first view shows the pipe too.',
      check: {
        witness: [KNOB_SHUT],
        read: ({ sim, motion }) => {
          const line = knobLine({ sim });
          if (!visiblyMoved({ motion, body: 'release screw' })) return -1;
          // The click works that pipe's tap, from open (as found) to shut.
          if (openShare({ sim: firstFound({ sim }), line }) - openShare({ sim, line }) < 0.5) return -1;
          return laneOf({ desc: sim.desc, line });
        },
      },
    },
    {
      id: 'more-oil',
      kind: 'hidden',
      text: 'Which of the pump\'s two levers pushes more oil in one stroke?',
      options: ['The left lever, by far', 'The right lever, by far', 'Both about the same'],
      answer: 0,
      witness: 'The knob shut, then the left lever pushed down, then the right (three actions): the left lever\'s stroke runs the ram up 4.7 cm, the right\'s only 1.2 cm, since the left barrel\'s bore is twice the right\'s (4 cm and 2 cm) and both plungers go down the same 20 cm. The barrels\' widths show it in the first view too. No other question names a lever as left or right (one-stroke\'s is "the lever nearer the press"), so none points at the one that lifts.',
      check: {
        witness: [KNOB_SHUT, LEFT_DOWN, RIGHT_DOWN],
        read: ({ sim }) => {
          // The ram's rise over the left stroke, from the same first two moves on a fresh room, and over the right one.
          const start = firstFound({ sim }).position('ram')[1];
          const afterLeft = firstFound({ sim });
          play({ sim: afterLeft, steps: [KNOB_SHUT, LEFT_DOWN] });
          const left = afterLeft.position('ram')[1] - start;
          const right = sim.position('ram')[1] - afterLeft.position('ram')[1];
          // The witness as played must have gone as the fresh room did: the ram no lower after the right stroke.
          if (right < -0.005 || Math.max(left, right) < SEEN.metres) return -1;
          if (left > 2 * right) return 0;
          return right > 2 * left ? 1 : 2;
        },
      },
    },
    {
      id: 'one-stroke',
      kind: 'intervention',
      // The lever by where it stands from the press, not as the left one, so that the lever this question works the ram
      // with cannot be taken from the words as more-oil's answer (as "left lever" would be).
      // The knob's way and the lever's by what each visibly does, not by a mouse button: a click pushes the part at the
      // spot clicked (src/play/push.ts), so "left-click the knob" turns it either way by where on it the click lands.
      text: 'If you turn the dark blue knob on the pump\'s base one stop clockwise, then push the lever nearer the press down once, how far does the ram\'s saddle rise?',
      options: [
        'It stays where it was, far below the frame',
        'It rises a little, a small part of the way',
        'It rises about halfway up to the frame',
        'It rises all the way, to meet the frame',
      ],
      answer: 2,
      witness: 'The knob turned one stop clockwise, which shuts it, then the lever nearer the press (the left one, on the fat barrel) pushed down (two actions): the saddle, 11 cm under the frame as found, comes up 4.7 cm, a little under halfway, and stops there; two strokes more bring it up against the frame. Both are the handles\' own way (times +1), as the read checks on the room as first found: Sim.clickMotion at the knob\'s top spins it right-handed about the line of sight from the spawn\'s eye (cos 0.59, the eye looking down on it), clockwise as the player sees it and from above, and moves the lever\'s handle down (cos 0.92 with straight down). Worked the other way from the start, each is refused, at the end of its travel.',
      check: {
        witness: [KNOB_SHUT, LEFT_DOWN],
        read: ({ sim }) => {
          // The lever worked must be the one nearer the press.
          const press = sim.position('frame')[0];
          if (Math.abs(sim.position('fat lever')[0] - press) >= Math.abs(sim.position('thin lever')[0] - press) - 0.1) return -1;
          const start = firstFound({ sim });
          // The witness's ways must be the question's: the knob turned clockwise as the player sees it, and the lever's
          // handle pushed down, as it is seen to have gone.
          if (!knobTurnsClockwise({ start }) || !leverGoesDown({ start, lever: 'fat pump' })) return -1;
          if (handleSpot({ sim, name: 'fat pump' })[1] > handleSpot({ sim: start, name: 'fat pump' })[1] - SEEN.metres) return -1;
          const gap = frameUnderside({ sim: start }) - saddleTop({ sim: start });
          const rise = saddleTop({ sim }) - saddleTop({ sim: start });
          if (rise < SEEN.metres) return 0;
          const share = rise / gap;
          if (share < 0.25) return 1;
          if (share < 0.75) return 2;
          return frameUnderside({ sim }) - saddleTop({ sim }) < 0.005 ? 3 : -1;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'intervention',
      // Either lever, as both do the same: "the pump's right lever" would single one out. Pushed down, not
      // left-clicked: a click pushes the part at the spot clicked (src/play/push.ts), so a button names no way.
      text: 'If you push either of the pump\'s two levers down once, what does that lever do?',
      options: LEVER,
      answer: 0,
      witness: 'Each lever\'s handle pushed down as first found (two actions; either one shows it): each swings down to the bottom of its stroke, its plunger 20 cm down its glass barrel, and stays there until worked back up. The knob is open, so the oil each drives runs through the ram\'s foot and straight back to the jar, and the ram does not stir. Down is each handle\'s own way (times +1), as the read checks: Sim.clickMotion at the handle on each lever\'s end, as first found, moves it down (cos 0.92 with straight down); worked up from the start, a lever is refused, at the top of its stroke.',
      check: { witness: [LEFT_DOWN, RIGHT_DOWN], read: eitherLeverOption },
    },
  ],
});
