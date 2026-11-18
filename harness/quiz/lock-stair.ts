//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Three troughs' quiz: three troughs end to end at different heights, each tipped about its middle by a grip near each
// end, a steel ball in one, a cup past each end of the row, the goal the cup past the highest. The crux is a canal
// lock's: the ball never climbs a step, so the higher trough must dip its near end below the lip of the ball's. The
// versions change where the ball starts (left trough or middle), which end of the row stands high, and the steps, so
// where a click on the middle trough sends the ball, and which cup is the goal, follow the version.

import { Sim } from '../../src/core/sim.ts';
import { add, cross, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { EYE } from '../../src/core/tools.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, play, tryPlay, turned } from '../quiz.ts';

/** The troughs, left to right as the player faces the row. */
const TROUGHS = ['left trough', 'middle trough', 'right trough'];
/** Half a trough's length (m), as the room builds it: its ends stand this far either side of its pivot. */
const HALF_LENGTH = 0.6;
/** How far an end tips at one click (degrees), as the room builds its stops. */
const CLICK_DEGREES = 6;

/** Where each trough's pivot stands along the row (x, m): a trough's body stands at its pivot. */
const pivotsOf = ({ sim }: { sim: Sim }): number[] => TROUGHS.map((trough) => sim.position(trough)[0]);

/** The trough the ball lies over, by its index, or null where it is past both ends of the row. */
function troughUnderBall({ sim }: { sim: Sim }): number | null {
  const ballX = sim.position('ball')[0];
  const offsets = pivotsOf({ sim }).map((pivotX) => Math.abs(ballX - pivotX));
  const nearest = offsets.indexOf(Math.min(...offsets));
  return offsets[nearest] <= HALF_LENGTH + 0.01 ? nearest : null;
}

/** The cup the ball is in, 'left' or 'right', or null: its centre inside the cup's walls, by the cup's bounds. */
function cupHoldingBall({ sim }: { sim: Sim }): 'left' | 'right' | null {
  const ball = sim.position('ball');
  for (const side of ['left', 'right'] as const) {
    const { min, max } = sim.bounds(`${side} cup`);
    if ([0, 1, 2].every((axis) => ball[axis] >= min[axis] && ball[axis] <= max[axis])) return side;
  }
  return null;
}

/** How high a trough's end stands (m): the point on its axis half its length out from the pivot, toward that side. */
function endHeight({ sim, trough, side }: { sim: Sim; trough: string; side: 1 | -1 }): number {
  return sim.position(trough)[1] + rotate(sim.rotation(trough), [side * HALF_LENGTH, 0, 0])[1];
}

/** How far a click moves a trough's end (m): its half length turned a click about the pivot. */
const CLICK_DROP = HALF_LENGTH * Math.sin((CLICK_DEGREES * Math.PI) / 180);

/** Which end of a trough (1, its own +x end, or -1) stands on that hand as the player first faces the row: from the
 * spawn's eye, EYE high, the end further that way across the line of sight to where the spawn looks. */
function endOnHand({ sim, trough, hand }: { sim: Sim; trough: string; hand: 'left' | 'right' }): 1 | -1 {
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const rightward = cross(sub(sim.desc.spawn.look, eye), [0, 1, 0]);
  const across = (side: 1 | -1) => dot(sub(add(sim.position(trough), rotate(sim.rotation(trough), [side * HALF_LENGTH, 0, 0])), eye), rightward);
  const rightEnd = across(1) > across(-1) ? 1 : -1;
  return hand === 'right' ? rightEnd : rightEnd === 1 ? -1 : 1;
}

/** The hue (degrees) and saturation (0 to 1, the spread of the channels over their largest) of a colour like '#4fb0a5'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / most };
}

/** The colour most of a trough's parts are drawn in (its sides and webs, against two floors and two bosses): a part's own
 * colour where it has one, else its body's role's, as the scene draws them (src/view/scene.ts). */
function troughColour({ sim }: { sim: Sim }): string {
  const palette = paletteById(sim.desc.palette);
  const trough = sim.desc.bodies.find((body) => body.id === 'middle trough')!;
  const roleColour = trough.role === 'worked' ? palette.worked : trough.role === 'cargo' ? palette.cargo : palette.fixed;
  const drawn = trough.parts.map((troughPart) => (troughPart.color === undefined ? roleColour : colourIn({ palette, colour: troughPart.color })));
  const counts = new Map<string, number>();
  for (const colour of drawn) counts.set(colour, (counts.get(colour) ?? 0) + 1);
  return [...counts.entries()].reduce((best, entry) => (entry[1] > best[1] ? entry : best))[0];
}

// Where one click on the middle trough leaves the ball, asked of either end tipped down in the same words, so that
// neither question marks a way as the one the ball goes.
const BALL_PLACE = [
  'Still in the place it started',
  'At the middle trough\'s left end',
  'At the middle trough\'s right end',
  'In the cup past the row\'s left end',
  'In the cup past the row\'s right end',
];
/** Which of BALL_PLACE's options the ball came to: unmoved, at an end of the middle trough, or in a cup. */
function ballPlaceOption({ sim }: { sim: Sim }): number {
  const startBall = atStart({ sim: new Sim(sim.desc) }).position('ball');
  const ball = sim.position('ball');
  if (Math.hypot(ball[0] - startBall[0], ball[1] - startBall[1], ball[2] - startBall[2]) < SEEN.metres) return 0;
  const cup = cupHoldingBall({ sim });
  if (cup) return cup === 'left' ? 3 : 4;
  if (troughUnderBall({ sim }) !== 1) return -1;
  const along = ball[0] - pivotsOf({ sim })[1];
  if (along < -0.3) return 1;
  return along > 0.3 ? 2 : -1;
}

/** BALL_PLACE's option after a witness that tips the middle trough's end on that hand, as the player first faces the
 * row, down one click; -1 unless that end went down about a click (a half to one and a half), as its height says. */
const ballAfterTipping = ({ hand }: { hand: 'left' | 'right' }) => ({ sim }: { sim: Sim }): number => {
  const trough = 'middle trough';
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const side = endOnHand({ sim: fresh, trough, hand });
  const drop = endHeight({ sim: fresh, trough, side }) - endHeight({ sim, trough, side });
  if (drop < 0.5 * CLICK_DROP || drop > 1.5 * CLICK_DROP) return -1;
  return ballPlaceOption({ sim });
};

export default defineQuiz({
  room: 'lock-stair',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // By side, not by height: worded by height, the right option was the climb to the top, which a puzzle's habits
      // pick out. Each option rolls the ball into something at an end of the row, a cup or a trough, each side twice:
      // offered against two seams, a cup read as the one place a ball could be wanted.
      options: [
        'Roll the ball into the cup past the row\'s left end',
        'Roll the ball into the cup past the row\'s right end',
        'Roll the ball into the trough at the row\'s left end',
        'Roll the ball into the trough at the row\'s right end',
      ],
      answer: [1, 1, 0],
      witness: 'The solve: the room\'s solution passes the ball up lock by lock and tips it off the highest trough\'s far end into the cup past it, the one trimmed in the goal\'s orange: at the row\'s right end in v0 and v1, its left end in v2. The goal is "Roll the ball into the cup at the end of the top trough."',
      // The goal's zone is the mouth of one cup: which, by the cups' bounds along the row.
      check: {
        witness: [],
        read: ({ sim }) => {
          const mouth = sim.desc.zones.find((zone) => zone.id === 'cup mouth');
          if (!mouth) return -1;
          const sides = (['left', 'right'] as const).filter((side) => {
            const { min, max } = sim.bounds(`${side} cup`);
            return mouth.at[0] >= min[0] && mouth.at[0] <= max[0];
          });
          if (sides.length !== 1) return -1;
          return sides[0] === 'left' ? 0 : 1;
        },
      },
    },
    {
      id: 'trough-colour',
      kind: 'perception',
      text: 'What colour are the troughs?',
      options: ['Green', 'Red', 'Yellow', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: the three troughs\' sides and the webs under them are a sea green (the meadow palette\'s worked colour, #4fb0a5), their floors cream, the ball dark grey, the posts and cups beige.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation } = hueOf({ color: troughColour({ sim }) });
          if (saturation < 0.15) return 3;
          // A blue-green (#4fb0a5, hue 173) shows sea green in the first view: of the options, green.
          if (hue >= 90 && hue < 190) return 0;
          if (hue >= 340 || hue < 20) return 1;
          return hue >= 40 && hue < 70 ? 2 : -1;
        },
      },
    },
    {
      id: 'click-travel',
      kind: 'wiring',
      // How far, not which way: a push at a grip tips its end down, which is what a player expects, so a question of
      // which way would be answered from the controls' words alone. Against how tall the trough is at its end, not its
      // length or the ball's width: read blind, a twentieth of the length is the sensible size of a small tilt (a
      // quarter or an eighth too steep, a fiftieth too small), and one ball's width the natural size of a click, and
      // each would be the right one. A trough's words call up a shallow channel, but the green web under each hangs a
      // third of a metre at its ends, so a click is a fifth of that height, not the half or the whole a shallow channel
      // suggests. No button: a click works the end down or up by where it is made, and from level either way moves it
      // as far.
      text: 'How far does one click on the grip near a trough\'s end move that end, against how tall the trough is there?',
      options: [
        'About a twentieth of that height',
        'About a fifth of that height',
        'About half of that height',
        'About the whole of that height',
      ],
      answer: 1,
      witness: 'Click the grip near the middle trough\'s left end once, then reset and work it once the other way (three actions, a first try on any grip): either way the trough turns 6 degrees about its middle and its left end goes down or up 6.3 cm, a fifth (0.19) of the 34 cm the trough stands tall at its ends, from the top of its sides to the lowest corner of the green web under them. The check plays both ways on fresh rooms and holds them to agree. Every grip, every click, in every version.',
      check: {
        witness: [{ click: 'middle trough left end', times: 1 }],
        read: ({ sim }) => {
          // The options are a twentieth, a fifth, a half and the whole of how tall the trough is at its ends, which is
          // its height top to bottom as it stands level at the start (its web hangs deepest near the ends): split midway
          // between them, as ratios go.
          const shares = [1 / 20, 1 / 5, 1 / 2, 1];
          const edges = shares.slice(1).map((share, index) => Math.sqrt(share * shares[index]));
          const start = atStart({ sim: new Sim(sim.desc) });
          const { min: lowest, max: highest } = start.bounds('middle trough');
          const troughTall = highest[1] - lowest[1];
          const before = endHeight({ sim: start, trough: 'middle trough', side: -1 });
          const travelOption = ({ worked }: { worked: Sim }): number => {
            const travel = Math.abs(endHeight({ sim: worked, trough: 'middle trough', side: -1 }) - before);
            return travel < 0.005 ? -1 : bin({ value: travel / troughTall, edges });
          };
          // The witness's way, then the other on a fresh room: the answer stands only where both agree.
          const otherWay = atStart({ sim: new Sim(sim.desc) });
          play({ sim: otherWay, steps: [{ click: 'middle trough left end', times: -1 }] });
          const witnessed = travelOption({ worked: sim }), reversed = travelOption({ worked: otherWay });
          return witnessed === reversed ? witnessed : -1;
        },
      },
    },
    {
      id: 'middle-left-grip',
      kind: 'intervention',
      text: 'If you tip the middle trough\'s left end down one click, where does the ball end up?',
      options: BALL_PLACE,
      answer: [0, 3, 1],
      witness: 'Tip the middle trough\'s left end down one click (one action: push its left grip down, or pull its right grip up). v0: the ball is in the left trough and does not move. v1: it rolls out of the middle trough\'s dip, drops 10 cm into the level left trough and runs on into the cup past its end, about 6 s after the click. v2: it rolls to the middle trough\'s left end and stops there, under the lip of the left trough, 11 cm higher. The way is checked in the simulator: the witness (the left grip\'s own way, +1) must leave the end left of the line of sight from the spawn\'s eye about a click (6.3 cm) lower, or the check fails.',
      check: { witness: [{ click: 'middle trough left end', times: 1 }], read: ballAfterTipping({ hand: 'left' }) },
    },
    {
      id: 'middle-right-grip',
      kind: 'intervention',
      text: 'If you tip the middle trough\'s right end down one click, where does the ball end up?',
      options: BALL_PLACE,
      answer: [0, 2, 4],
      witness: 'Tip the middle trough\'s right end down one click (one action: push its right grip down, or pull its left grip up). v0: the ball is in the left trough and does not move. v1: it rolls to the middle trough\'s right end and stops there, under the lip of the right trough, 11 cm higher. v2: it drops 10 cm into the level right trough and runs on into the cup past its end, about 6 s after the click. The way is checked in the simulator: the witness (the right grip\'s own way, +1) must leave the end right of the line of sight from the spawn\'s eye about a click (6.3 cm) lower, or the check fails.',
      check: { witness: [{ click: 'middle trough right end', times: 1 }], read: ballAfterTipping({ hand: 'right' }) },
    },
    {
      id: 'end-travel',
      kind: 'hidden',
      text: 'How far can a trough be tipped either way from where it starts?',
      options: ['One click', 'Two clicks', 'Three clicks', 'Four clicks'],
      answer: 1,
      witness: 'Left-click the right trough\'s right grip again and again, or Shift-click it five stops, then the same with right clicks (two actions): its right end goes down 6 degrees a click and after the second the screen says it goes no further; then up through level to two clicks above it, and no further. Every trough tips two clicks either way from level.',
      check: {
        witness: [{ click: 'right trough right end', times: 5 }],
        tolerant: true,
        read: ({ sim }) => {
          // A positive turn tips the left end down, so the right end down is a negative one. Down as far as it goes, then
          // up as far as it goes (four stops from the one, then refused): how many clicks each is from level.
          const clicksDown = Math.round(-turned({ sim, body: 'right trough', axis: [0, 0, 1] }) / CLICK_DEGREES);
          tryPlay({ sim, steps: [{ click: 'right trough right end', times: -5 }] });
          const clicksUp = Math.round(turned({ sim, body: 'right trough', axis: [0, 0, 1] }) / CLICK_DEGREES);
          if (clicksDown !== clicksUp) return -1;
          return clicksDown >= 1 && clicksDown <= 4 ? clicksDown - 1 : -1;
        },
      },
    },
  ],
});
