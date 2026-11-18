//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tipping bucket's quiz: a ramp from a funnel down to a gate and on into a glass box with three holes in it, one lined
// in gold (the cup), and a lever whose long arm carries a bucket and whose short arm a dark block, the gate hanging from
// its end and a stop on a cord over a pulley. The crux is that three balls sink the bucket and lift the gate only for a
// moment, so the gold must already wait at the gate, behind as many greys as there are holes before the cup. The
// versions change only which hole is the cup, which the first view shows and the goal question asks.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/tipping-bucket.ts';
import { atStart, bin, defineQuiz, play, turned } from '../quiz.ts';

/** Where the room's own solution sets a ball in the funnel: its first put at a point. */
const FUNNEL_AT = (() => {
  const put = solutionOf(room, 0).find((step) => 'put' in step && 'at' in step);
  if (!put || !('at' in put)) throw new Error('the solution sets no ball in the funnel');
  return put.at;
})();

/** A ball taken from the tray and set in the funnel: two actions. */
const intoFunnel = ({ ball }: { ball: string }): SolutionStep[] => [{ take: ball }, { put: ball, at: FUNNEL_AT }];

const Z_AXIS: [number, number, number] = [0, 0, 1];

/** How far the lever has turned, in degrees, the bucket's end down positive (it is built level, on its stop). */
const leverTurn = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'lever', axis: Z_AXIS });

/** The gate's x: the lever's furthest part out on its short arm, where the gate hangs, with the lever as built. */
const gateX = ({ desc }: { desc: RoomDesc }): number => {
  const lever = desc.bodies.find((body) => body.id === 'lever')!;
  return lever.at[0] + Math.max(...lever.parts.map((piece) => piece.at[0]));
};

/**
 * The most the lever turns, bucket down, while each ball goes into the bucket in turn, from the room as first found,
 * watched step by step for 6 s after each is set in: a bucket that sank, tipped and came back up rests where one that
 * never moved does, which a witness played through to rest cannot tell. The puts are made as a solution's are.
 */
function dipsAsBallsGoIn({ desc, balls }: { desc: RoomDesc; balls: string[] }): number[] {
  const sim = atStart({ sim: new Sim(desc) });
  const startTurn = leverTurn({ sim });
  return balls.map((ball) => {
    play({ sim, steps: [{ take: ball }] });
    const centre = sim.position('bucket');
    const at = sim.surfaceBelow(centre[0], centre[2], sim.bounds('bucket').max[1] + 0.05);
    if (!at || !sim.place(at).ok) throw new Error(`${ball} would not go into the bucket`);
    const putAt = sim.time;
    let deepest = 0;
    while (sim.time - putAt < 6) {
      sim.step();
      deepest = Math.max(deepest, leverTurn({ sim }) - startTurn);
    }
    return deepest;
  });
}

/** The grey a player takes from the tray to try the tray with. */
const TRAY_BALL = 'grey ball 5';

/** The middle of the tray's floor, in the plane the lever works in: the tray runs from x -1.95 to -1.12 (the room's
 * TRAY_L and TRAY_R), the balls lying at its left-hand end as first found, its middle clear; found from under the long
 * arm, which runs over the tray's right-hand half. */
const trayMiddle = ({ sim }: { sim: Sim }): [number, number, number] => {
  const plane = sim.desc.bodies.find((body) => body.id === 'lever')!.at[2];
  const floor = sim.surfaceBelow((-1.95 - 1.12) / 2, plane, 0.8);
  if (!floor) throw new Error('no tray floor at its middle');
  return floor;
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#5f86b8'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'tipping-bucket',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Get the gold ball into the right-hand hole in the glass box',
        'Get the gold ball into the middle hole in the glass box',
        'Get the gold ball into the left-hand hole in the glass box',
        'Get the gold ball past the three holes, to the box\'s left end',
      ],
      answer: [0, 1, 2],
      witness: 'The first view, and the solve: the cup is the hole lined in gold, the right-hand one (nearest the gate) in v0, the middle in v1, the left-hand in v2. The goal is "Get the gold ball into the cup in the glass box."',
      check: {
        witness: [],
        // The holes run on from the gate, 9.8, 20.6 and 31.4 cm past it to their middles: which the cup is.
        read: ({ sim }) => {
          const cup = sim.desc.zones.find((zone) => zone.id === 'cup')!;
          return bin({ value: gateX({ desc: sim.desc }) - cup.at[0], edges: [0.15, 0.26] });
        },
      },
    },
    {
      id: 'arm-colour',
      kind: 'perception',
      text: 'What colour is the long arm that carries the bucket?',
      options: ['Blue', 'Red', 'Green', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: a blue arm on the post, the copper bucket at its left end and a dark block on its short arm over the glass box (the lever, #5f86b8).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const lever = sim.desc.bodies.find((body) => body.id === 'lever')!;
          const { hue, lightness } = hueOf({ color: String(lever.parts[0].color) });
          if (lightness < 0.2) return 3;
          if (hue >= 190 && hue <= 250) return 0;
          if (hue >= 90 && hue <= 160) return 2;
          return hue <= 20 || hue >= 340 ? 1 : -1;
        },
      },
    },
    {
      id: 'funnel-ball',
      kind: 'intervention',
      text: 'If you set a ball in the funnel at the ramp\'s right end, where does it come to rest?',
      // No option says "right": the funnel is at the ramp's right end, and a plate named by the arm's right end would
      // read as the one nearest it. Nor does one name the arm: a plate on the end of the lever's short arm would read
      // blind as the gate a lever puzzle has, held shut until the bucket comes down.
      options: [
        'Against the plate where the ramp enters the glass box',
        'Against the plate that hangs under the pulley',
        'In the first hole it reaches in the glass box',
        'Still in the funnel, where it was set down',
      ],
      answer: 0,
      witness: 'Set the gold ball in the funnel (two actions): it rolls down the tunnel, under the plate on the pulley\'s cord (the stop, up while the gate is shut), and waits against the gate, the plate where the ramp enters the glass box, hanging from the short arm\'s end across the ramp.',
      check: {
        witness: intoFunnel({ ball: 'gold ball' }),
        read: ({ sim }) => {
          const ballX = sim.position('gold ball')[0], gate = gateX({ desc: sim.desc }), stop = sim.position('stop')[0];
          // Past the gate: in the box, where the first hole is the right-hand one.
          if (ballX < gate - 0.02) return ballX > gate - 0.15 ? 2 : -1;
          // A ball resting on the gate's face has its middle 6 cm uphill of the gate's; on the stop's, 5 cm of the stop's.
          if (ballX >= gate + 0.03 && ballX <= gate + 0.09) return 0;
          if (ballX >= stop + 0.03 && ballX <= stop + 0.08) return 1;
          return ballX > FUNNEL_AT[0] - 0.1 ? 3 : -1;
        },
      },
    },
    {
      id: 'balls-to-sink',
      kind: 'hidden',
      text: 'How many balls in the bucket does it take to bring it down?',
      options: ['One', 'Two', 'Three'],
      answer: 2,
      witness: 'Two greys set in the bucket one at a time (four actions): it stays up after each, the dark block holding it. The bucket has room for three, and the third, in a play, brings it down (the counterweight balances 2.3 balls).',
      check: {
        witness: [{ take: 'grey ball 1' }, { put: 'grey ball 1', on: 'bucket' }, { take: 'grey ball 2' }, { put: 'grey ball 2', on: 'bucket' }],
        read: ({ sim }) => {
          const [first, second] = dipsAsBallsGoIn({ desc: sim.desc, balls: ['grey ball 1', 'grey ball 2'] });
          if (first >= 10) return 0;
          if (second >= 10) return 1;
          // Neither one nor two moved it: of the options, three, the most the bucket holds (a place for each).
          const places = sim.desc.seats.filter((seat) => seat.body === 'bucket').length;
          return first < 1 && second < 1 && places === 3 ? 2 : -1;
        },
      },
    },
    {
      id: 'ball-on-roof',
      kind: 'intervention',
      text: 'If you set a ball on the middle of the glass roof over the ramp, where does it come to rest?',
      options: [
        'Against the plate that hangs under the pulley',
        'At the roof\'s lower end, next to the glass box',
        'It rolls off the roof and drops to the bench',
        'It stays where it was set, on the roof',
      ],
      answer: 0,
      witness: 'Set a grey on the tunnel\'s roof halfway between the stop and the funnel (two actions): it rolls down the roof, held on it by its raised edges, and stops against the stop, which stands up through a slot in the roof 12 cm above the gate.',
      check: {
        // The roof's middle, between the stop and the funnel, as the crosshair finds it from above.
        witness: ({ sim }) => {
          const middle = (sim.position('stop')[0] + FUNNEL_AT[0]) / 2;
          const onRoof = sim.surfaceBelow(middle, FUNNEL_AT[2], 2);
          if (!onRoof) throw new Error('no roof over the ramp');
          return [{ take: 'grey ball 4' }, { put: 'grey ball 4', at: onRoof }];
        },
        read: ({ sim, motion }) => {
          const [ballX, ballY] = sim.position('grey ball 4'), stopX = sim.position('stop')[0];
          if (motion.get('grey ball 4')!.metres < 0.03) return 3;
          // On the roof still: its middle above the stop's foot, which hangs inside the tunnel, a ball's middle 5 cm
          // under the roof's top.
          if (ballY > sim.bounds('stop').min[1]) {
            if (ballX >= stopX + 0.03 && ballX <= stopX + 0.08) return 0;
            return ballX < stopX ? 1 : -1;
          }
          // Off it: down on the bench's top, or the floor.
          return ballY < 0.7 ? 2 : -1;
        },
      },
    },
    {
      id: 'ball-in-tray',
      kind: 'intervention',
      text: 'If you set a ball down in the middle of the tray, where does it come to rest?',
      // Left and right alike, so that a ball set at one end rolling to the other is no cue; nothing names the balls
      // already lying at the left-hand end, which would tell which way the tray falls.
      options: [
        'It rolls to the tray\'s left-hand end',
        'It rolls to the tray\'s right-hand end',
        'It rolls to the tray\'s front side, nearest you',
        'It stays where it was set down',
      ],
      answer: 0,
      witness: 'Take a grey from the tray and set it down in the tray\'s middle (two actions): the tray falls 3 degrees to its left-hand end, and the ball rolls some 30 cm left, back to the others lying there. The greys the bucket pours in a solve roll back the same way.',
      check: {
        witness: ({ sim }) => [{ take: TRAY_BALL }, { put: TRAY_BALL, at: trayMiddle({ sim }) }],
        // Where the ball ends from where it was set (not from where it was taken: it may roll back to its own place).
        read: ({ sim }) => {
          const [setX, , setZ] = trayMiddle({ sim }), [ballX, , ballZ] = sim.position(TRAY_BALL);
          if (Math.hypot(ballX - setX, ballZ - setZ) < 0.03) return 3;
          if (ballX < setX - 0.15) return 0;
          if (ballX > setX + 0.15) return 1;
          return ballZ > setZ + 0.06 ? 2 : -1;
        },
      },
    },
  ],
  fewerFollowVersion: 'The versions change only which of the three holes in the glass box is the cup, lined in gold (the '
    + 'right-hand, nearest the gate, in v0, the middle in v1, the left-hand in v2), which the first view shows and the '
    + 'goal question asks (its answer follows the version). The ramp, the lever, the bucket and the balls are the same in '
    + 'all three, so every move of four actions or fewer does the same in each: what the cup\'s place changes shows only '
    + 'once a ball goes through the gate, which takes a ball in the funnel and three in the bucket, eight actions.',
});
