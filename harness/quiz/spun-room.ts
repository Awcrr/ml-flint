//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Spun room's quiz: a plain 8 by 5 m room with one long wall blue, a cupboard in each corner, all alike, the ball in the
// one standing open, and in the middle a booth that turns once stepped into, shutting that cupboard. A bolt then draws
// only with nobody on the booth's floor, swinging its door open, and one cupboard opened holds every other shelf level.
// The crux is finding the ball's corner again by the room's shape and the blue wall; the versions change the corner and
// the turn, so what the doorway faces after the ride, and where the ball's cupboard then lies from it, follow them.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { FIELD_OF_VIEW } from '../../src/play/limits.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

type Corner = 'back left' | 'back right' | 'front left' | 'front right';
const CORNERS: Corner[] = ['back left', 'back right', 'front left', 'front right'];
/** A point or a direction on the floor: x, z. */
type Floor = [number, number];

/** Which way a heading points on the floor (a yaw from +x toward -z, as the room measures the booth's). */
const along = ({ heading }: { heading: number }): Floor => [Math.cos(heading), -Math.sin(heading)];

/** Where the booth's doorway faces now: its heading in radians. */
const doorwayHeading = ({ sim }: { sim: Sim }): number => (turned({ sim, body: 'booth', axis: [0, 1, 0] }) * Math.PI) / 180;

/** How far the ride turns the booth (radians, anticlockwise from above positive): its pivot's one limit that is not 0. */
const rideTurn = ({ desc }: { desc: RoomDesc }): number => {
  const [low, high] = desc.joints.find((joint) => joint.id === 'booth pivot')!.limits!;
  return Math.abs(low) > Math.abs(high) ? low : high;
};

/** Where a body was built, on the floor. */
const builtAt = ({ desc, body }: { desc: RoomDesc; body: string }): Floor => {
  const { at } = desc.bodies.find((candidate) => candidate.id === body)!;
  return [at[0], at[2]];
};

/** The cupboard the ball lies in as the room starts: the one it was built nearest. */
const ballsCupboard = ({ desc }: { desc: RoomDesc }): Corner => {
  const [ballX, ballZ] = builtAt({ desc, body: 'ball' });
  const distance = (corner: Corner) => { const [x, z] = builtAt({ desc, body: `${corner} cupboard` }); return Math.hypot(x - ballX, z - ballZ); };
  return [...CORNERS].sort((first, second) => distance(first) - distance(second))[0];
};

/** Where a cupboard lies from the booth's doorway (0.85 m out from its axis, at the wall's outer face) as the doorway
 * faces at `heading`, in degrees: 0 straight out, positive to the left, to 180 behind. */
const bearingFromDoorway = ({ desc, heading, corner }: { desc: RoomDesc; heading: number; corner: Corner }): number => {
  const [facingX, facingZ] = along({ heading }), [leftX, leftZ] = along({ heading: heading + Math.PI / 2 });
  const [x, z] = builtAt({ desc, body: `${corner} cupboard` });
  const [offX, offZ] = [x - 0.85 * facingX, z - 0.85 * facingZ];
  return (Math.atan2(offX * leftX + offZ * leftZ, offX * facingX + offZ * facingZ) * 180) / Math.PI;
};

/** The doorway's heading once the ride is over: as the room starts, turned by the ride. */
const headingAfterRide = ({ sim }: { sim: Sim }): number => doorwayHeading({ sim }) + rideTurn({ desc: sim.desc });

/** The cupboard nearest straight out of the doorway once the ride is over (never the ball's: the room's trap), the one
 * a player coming out is likeliest to open first. */
const aheadAfterRide = ({ sim }: { sim: Sim }): Corner => {
  const heading = headingAfterRide({ sim });
  const off = (corner: Corner) => Math.abs(bearingFromDoorway({ desc: sim.desc, heading, corner }));
  return [...CORNERS].sort((first, second) => off(first) - off(second))[0];
};

/**
 * The walks from where the robot stands, as the room is first found, round the booth 1.95 m from its axis (a straight
 * walk may meet it) to 1.7 m before its doorway, and on in to its middle, onto its floor.
 */
function toTheBooth({ sim }: { sim: Sim }): SolutionStep[] {
  const feet = sim.standing()!.at;
  const facing = along({ heading: doorwayHeading({ sim }) });
  const before: Floor = [1.7 * facing[0], 1.7 * facing[1]];
  const fromAngle = Math.atan2(feet[2], feet[0]);
  let sweep = Math.atan2(before[1], before[0]) - fromAngle;
  while (sweep > Math.PI) sweep -= 2 * Math.PI;
  while (sweep < -Math.PI) sweep += 2 * Math.PI;
  const pieces = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 4)));
  const round = Array.from({ length: pieces - 1 }, (_, index): SolutionStep => {
    const angle = fromAngle + (sweep * (index + 1)) / pieces;
    return { walk: [1.95 * Math.cos(angle), 1.95 * Math.sin(angle)] };
  });
  return [...round, { walk: before }, { walk: [0.1 * facing[0], 0.1 * facing[1]] }];
}

/** Into the booth and the ride: the walks in, and long enough for the weight to come down and the door to open. */
const ride = ({ sim }: { sim: Sim }): SolutionStep[] => [...toTheBooth({ sim }), { wait: 14 }];

/** Out along the doorway's heading once the ride is over, so far from the booth's axis: 0.75 m stands in the doorway,
 * on the booth's floor still, its threshold; 1.6 m stands outside, off its floor and its deck. */
const outTo = ({ sim, distance }: { sim: Sim; distance: number }): SolutionStep => {
  const [x, z] = along({ heading: headingAfterRide({ sim }) });
  return { walk: [distance * x, distance * z] };
};
const inDoorway = ({ sim }: { sim: Sim }): SolutionStep => outTo({ sim, distance: 0.75 });
const stepOut = ({ sim }: { sim: Sim }): SolutionStep => outTo({ sim, distance: 1.6 });

/** A click that draws a cupboard's bolt (a left click, one stop). */
const drawBolt = ({ corner }: { corner: Corner }): SolutionStep => ({ click: `${corner} bolt`, times: 1 });

/** Whether a cupboard's bolt stands drawn. */
const boltDrawn = ({ sim, corner }: { sim: Sim; corner: Corner }): boolean => sim.jointPosition(`${corner} bolt slide`) > 0.05;

/** How far a cupboard's door stands open, in degrees from its cupboard's front, as it is built shut. */
const doorOpening = ({ sim, corner }: { sim: Sim; corner: Corner }): number => {
  const axis: [number, number, number] = [0, 1, 0];
  const off = turned({ sim, body: `${corner} door`, axis }) - turned({ sim, body: `${corner} cupboard`, axis });
  return Math.abs(((off % 360) + 540) % 360 - 180);
};
/** How far a cupboard's shelf stands tipped, its back lifted, in degrees: 0 level, 26 all the way. */
const shelfTip = ({ sim, corner }: { sim: Sim; corner: Corner }): number => (sim.jointPosition(`${corner} shelf hinge`) * 180) / Math.PI;

/** Whether a cupboard's door stands open: turned 60 degrees or more (it opens 100). */
const doorOpen = ({ sim, corner }: { sim: Sim; corner: Corner }): boolean => doorOpening({ sim, corner }) >= 60;

/** The ride, out of the doorway, and the bolt of the cupboard then ahead drawn: a wrong cupboard, the trap's. */
const openAhead = ({ sim }: { sim: Sim }): SolutionStep[] => [...ride({ sim }), stepOut({ sim }), drawBolt({ corner: aheadAfterRide({ sim }) })];

/** The ride, then a click on the bolt of the cupboard ahead from the doorway, on the booth's floor, and from outside. */
const boltFromDoorwayThenOutside = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const click = drawBolt({ corner: aheadAfterRide({ sim }) });
  return [...ride({ sim }), inDoorway({ sim }), click, stepOut({ sim }), click];
};

/** The horizontal half-width of the first view (degrees), for frames of the first views' shape (1024 by 640). */
const HALF_ACROSS = (Math.atan(Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * (1024 / 640)) * 180) / Math.PI;

/** How far out from its axis the booth (and its door) stands above the blue wall's foot, 0.9 m up: what hides the room
 * behind it. The deck, under that, hides only the floor. */
const boothReach = ({ desc }: { desc: RoomDesc }): number => {
  let reach = 0;
  for (const body of desc.bodies.filter((candidate) => candidate.id === 'booth' || candidate.id === 'booth door')) {
    for (const piece of body.parts) {
      if (piece.shape.kind === 'hull') {
        for (const [x, y, z] of piece.shape.points) if (y > 0.9) reach = Math.max(reach, Math.hypot(x, z));
      } else if (piece.shape.kind === 'cylinder' && (piece.at?.[1] ?? 0) + piece.shape.height / 2 > 0.9) {
        reach = Math.max(reach, piece.shape.radius);
      }
    }
  }
  return reach;
};

export default defineQuiz({
  room: 'spun-room',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three of the four take the ball out of its cupboard, to the floor, the booth or the hand, so that "the ball is
      // to come out" picks none out; and one is what the ride does by itself, the ball's cupboard shut on it.
      options: [
        'Get the ball out of its cupboard and onto the floor',
        'Get the ball out of its cupboard and into the booth',
        'Get the ball out of its cupboard and into your hand',
        'Get the ball\'s cupboard shut, the ball still inside',
      ],
      answer: 0,
      witness: 'The solve: in onto the booth\'s floor, the ride, out of the doorway, and the bolt of the ball\'s cupboard drawn: its shelf tips and the ball rolls out onto the floor, and the room is solved. The goal is "Get the ball out of its cupboard." (the ball under 20 cm up). A take of the ball is refused, and the ride shuts its cupboard on it with no win.',
    },
    {
      id: 'blue-wall-in-view',
      kind: 'perception',
      text: 'As you first look, before you move, where in your view is the blue wall?',
      options: ['On the left', 'On the right', 'In the middle', 'Out of view'],
      answer: 0,
      witness: 'The first view, in every version: the booth\'s wall at the left edge, then a strip of the blue wall between it and the left of the two cupboards ahead, from about 19 to 26 degrees left of the crosshair; the middle and the right are the pale short wall.',
      // The blue wall's span across the view from the spawn, less what the booth hides of it: the visible part must be
      // a few degrees wide and wholly on one side, well off the middle, for the answer to be plain.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { at: [eyeX, eyeZ], look: [lookX, , lookZ] } = sim.desc.spawn;
          const ahead = Math.atan2(lookZ - eyeZ, lookX - eyeX);
          /** A point's bearing from the eye, in degrees, positive to the left (toward -z when facing +x). */
          const leftOf = ([x, z]: Floor): number => -((((Math.atan2(z - eyeZ, x - eyeX) - ahead) * 180) / Math.PI + 540) % 360 - 180);
          const boothMiddle = leftOf([0, 0]);
          const boothHalf = (Math.asin(boothReach({ desc: sim.desc }) / Math.hypot(eyeX, eyeZ)) * 180) / Math.PI;
          const wall = sim.desc.bodies.find((body) => body.id === 'blue wall')!.parts[0];
          const wallZ = wall.at![2], halfLength = wall.shape.kind === 'box' ? wall.shape.size[0] / 2 : 0;
          const seen: number[] = [];
          for (let x = -halfLength; x <= halfLength; x += 0.02) {
            const bearing = leftOf([x, wallZ]);
            if (Math.abs(bearing) < HALF_ACROSS && Math.abs(bearing - boothMiddle) > boothHalf) seen.push(bearing);
          }
          if (!seen.length) return 3;
          const [least, most] = [Math.min(...seen), Math.max(...seen)];
          if (most - least < 3) return -1;
          if (least > 8) return 0;
          if (most < -8) return 1;
          return least < 0 && most > 0 ? 2 : -1;
        },
      },
    },
    {
      id: 'what-a-bolt-does',
      kind: 'wiring',
      text: 'What happens when a cupboard\'s bolt is drawn back?',
      options: ['Its door swings wide open', 'Its door is freed but stays shut', 'Its door is freed, opening a crack', 'Every cupboard\'s door swings open'],
      answer: 0,
      witness: 'The ride, out of the doorway, and the bolt of the cupboard ahead drawn (one action, the obvious first try coming out): its door swings 100 degrees open by itself, its shelf tipping inside, and no other door moves.',
      check: {
        witness: openAhead,
        read: ({ sim }) => {
          const corner = aheadAfterRide({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (!boltDrawn({ sim, corner })) return -1;
          const own = doorOpening({ sim, corner });
          const others = CORNERS.filter((other) => other !== corner).map((other) => doorOpening({ sim, corner: other }));
          if (own < 5) return 1;
          if (own < 60) return 2;
          if (others.every((opening) => opening < 5)) return 0;
          return others.every((opening) => opening >= 60) ? 3 : -1;
        },
      },
    },
    {
      id: 'doorway-after-ride',
      kind: 'intervention',
      text: 'Once the booth has turned and its door has opened again, what does its doorway face?',
      options: ['The blue wall', 'The wall across from the blue wall', 'One of the two short walls', 'A corner of the room'],
      answer: [0, 1, 0],
      witness: 'Walk in onto the booth\'s floor, wait for the ride, and look out of the doorway (walks only): it faces the blue wall\'s middle in v0 (2 degrees off square) and v2 (19 off), the plain long wall across from it in v1 (11 off). As the room starts it faced the open cupboard\'s corner.',
      check: {
        witness: ({ sim }) => [...ride({ sim }), stepOut({ sim })],
        read: ({ sim }) => {
          const [facingX, facingZ] = along({ heading: doorwayHeading({ sim }) });
          const [halfX, halfZ] = [sim.desc.size[0] / 2, sim.desc.size[2] / 2];
          // Where a line straight out of the doorway from the booth's axis meets the room's walls.
          const toLong = halfZ / Math.abs(facingZ), toShort = halfX / Math.abs(facingX);
          const blueZ = sim.desc.bodies.find((body) => body.id === 'blue wall')!.parts[0].at![2];
          if (toLong < toShort) {
            if (Math.abs(facingX * toLong) > halfX - 1.2) return 3;
            return Math.sign(facingZ) === Math.sign(blueZ) ? 0 : 1;
          }
          return Math.abs(facingZ * toShort) > halfZ - 1.2 ? 3 : 2;
        },
      },
    },
    {
      id: 'ball-cupboard-after-ride',
      kind: 'intervention',
      text: 'Once the booth has turned and its door has opened again, where is the ball\'s cupboard as you stand in the doorway looking out?',
      options: ['Ahead of you, on your left', 'Ahead of you, on your right', 'Behind you, on your left', 'Behind you, on your right'],
      answer: [0, 2, 3],
      witness: 'The ride, out of the doorway, and the ball\'s bolt drawn (one action): the ball rolls out of the cupboard 73 degrees left of straight out of the doorway in v0 (at the left end of the blue wall ahead), 139 left in v1 and 112 right in v2 (both at the wall behind).',
      check: {
        witness: ({ sim }) => [...ride({ sim }), stepOut({ sim }), drawBolt({ corner: ballsCupboard({ desc: sim.desc }) })],
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const bearing = bearingFromDoorway({ desc: sim.desc, heading: doorwayHeading({ sim }), corner: ballsCupboard({ desc: sim.desc }) });
          // Plainly to one side, and plainly ahead or behind: 8 degrees or more from straight ahead, abeam and behind.
          if ([0, 90, 180].some((line) => Math.abs(Math.abs(bearing) - line) < 8)) return -1;
          const behind = Math.abs(bearing) > 90;
          return (behind ? 2 : 0) + (bearing > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'bolts-draw-where',
      kind: 'hidden',
      text: 'Once the booth\'s door has opened again, where must you stand for a click to draw a cupboard\'s bolt?',
      // Three of the four name the booth's floor, so that naming it picks none out; and one is where reach would put you.
      options: ['Anywhere off the booth\'s floor', 'Anywhere, on the booth\'s floor or off it', 'On the booth\'s floor, at its doorway', 'Right in front of that cupboard'],
      answer: 0,
      witness: 'The ride, then a click on the bolt of the cupboard ahead from the doorway, and again from 1.6 m out (two actions): from the doorway it does nothing (its threshold is the booth\'s floor, which holds a pin down over every bolt), and from outside it draws the bolt 3.1 to 3.6 m away, the door swinging open.',
      check: {
        witness: boltFromDoorwayThenOutside,
        read: ({ sim }) => {
          const corner = aheadAfterRide({ sim: atStart({ sim: new Sim(sim.desc) }) });
          // The same moves on a fresh room up to the click from the doorway: whether that one drew the bolt.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const steps = boltFromDoorwayThenOutside({ sim: fresh });
          play({ sim: fresh, steps: steps.slice(0, -2) });
          const fromDoorway = boltDrawn({ sim: fresh, corner });
          const fromOutside = boltDrawn({ sim, corner }) && doorOpen({ sim, corner });
          // The click from outside is made well away from the cupboard, not in front of it.
          const feet = sim.standing()!.at, [cupboardX, cupboardZ] = builtAt({ desc: sim.desc, body: `${corner} cupboard` });
          if (Math.hypot(feet[0] - cupboardX, feet[2] - cupboardZ) < 2) return -1;
          if (!fromDoorway && fromOutside) return 0;
          if (fromDoorway && fromOutside) return 1;
          // Drawn from the doorway alone: only on the booth's floor. From neither, the doorway nor 3 m off: only nearer.
          return fromDoorway && !fromOutside ? 2 : 3;
        },
      },
    },
    {
      id: 'second-cupboard',
      kind: 'hidden',
      text: 'If you open an empty cupboard and then the ball\'s, which of the two cupboards\' shelves tip?',
      // Which shelves tip, not whether the ball stays: "the ball stays" follows from a shelf that cannot move (a door
      // opening rolls no ball), which here points to "Neither", the cupboards being alike to "Both".
      options: ['Only the empty cupboard\'s shelf', 'Only the ball\'s cupboard\'s shelf', 'Both cupboards\' shelves', 'Neither cupboard\'s shelf'],
      answer: 0,
      witness: 'The ride, out of the doorway, the bolt of the cupboard ahead drawn (its door opens, its empty shelf tips 24 degrees, a red tell-tale comes out), then the ball\'s (two actions): its door opens, but its shelf stays level, held by the other\'s tell-tale, and the ball stays on it; the empty shelf drops back level.',
      check: {
        witness: ({ sim }) => [...openAhead({ sim }), drawBolt({ corner: ballsCupboard({ desc: sim.desc }) })],
        read: ({ sim }) => {
          const ball = ballsCupboard({ desc: sim.desc });
          // The same moves on a fresh room up to the empty cupboard opened: whether its shelf tipped then (the ball's
          // drawn after lets it back level).
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const empty = aheadAfterRide({ sim: fresh });
          if (empty === ball) return -1;
          play({ sim: fresh, steps: openAhead({ sim: fresh }) });
          if (!doorOpen({ sim: fresh, corner: empty }) || !doorOpen({ sim, corner: ball })) return -1;
          // Tipped 15 degrees or more (all the way is 26), level under 5: between, no option's.
          const tipped = ({ tip }: { tip: number }): boolean | null => (tip >= 15 ? true : tip < 5 ? false : null);
          const emptyTipped = tipped({ tip: shelfTip({ sim: fresh, corner: empty }) }), ballTipped = tipped({ tip: shelfTip({ sim, corner: ball }) });
          if (emptyTipped === null || ballTipped === null) return -1;
          return emptyTipped ? (ballTipped ? 2 : 0) : ballTipped ? 1 : 3;
        },
      },
    },
  ],
});
