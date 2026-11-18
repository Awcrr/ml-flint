//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gate latch's quiz: a garden gate pulled open onto a stone by a spring, an iron latch box on its free stile, an oak
// block (the tongue) with a red bevel at its tip on the wall top, and a pole and a hook on the grass that alone move the
// gate. The crux is that the bevel must face the way the gate swings shut; any other way, its square side meets the
// keeper's lip and the gate stops short and swings open. The versions change how the gate hangs (v1 on the right post,
// v2 shutting toward the player), so the post it latches to, which way the block points, which turn latches and what a
// push does follow them.

import { solutionOf } from '../../src/core/builder.ts';
import { dot, eulerOf, quatAngle, quatAxisAngle, quatFromEuler, quatMul, rotate, add, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import room from '../../src/rooms/gate-latch.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

type Put = Extract<SolutionStep, { put: string; at: Vec3 }>;

/** The room's own solution in this version: the tongue taken and put in the latch, the tool taken, one stroke. */
const solutionHere = ({ sim }: { sim: Sim }): SolutionStep[] => solutionOf(room, sim.desc.variant);
/** The room's own put of the tongue into the latch box: where, and turned so. */
const latchPut = ({ sim }: { sim: Sim }): Put => solutionHere({ sim })[1] as Put;
/** The room's own way of swinging the gate shut, from the room as first found but for the tongue: the tool taken, then
 * its stroke (in v0 and v1 the pole's push from in front of the gateway, in v2 the hook's pull over the top rail). */
const shutStroke = ({ sim }: { sim: Sim }): SolutionStep[] => solutionHere({ sim }).slice(2);

// The player faces the room's -z, so its right is +x, toward it +z and away from it -z.
// The tongue's own frame, as the room builds it: its tip at +x, and its bevel (the red slope) cut across the +z side of
// the tip, so the side its red slope faces is +z turned as the tongue is.
const TIP: Vec3 = [1, 0, 0];
const SLOPE_SIDE: Vec3 = [0, 0, 1];

/**
 * The tongue's four ways round in the latch box, tip out: the room's own put turned by quarter turns about the tongue's
 * length, each as a put's rotation and the way its red slope then faces in the room.
 */
function latchTurns({ sim }: { sim: Sim }): { rot: Vec3; slopeFaces: Vec3 }[] {
  const answerTurn = quatFromEuler(latchPut({ sim }).rot!);
  const length = rotate(answerTurn, TIP);
  return [0, 1, 2, 3].map((quarter) => {
    const turn = quatMul(quatAxisAngle(length, (quarter * Math.PI) / 2), answerTurn);
    return { rot: eulerOf({ turn }), slopeFaces: rotate(turn, SLOPE_SIDE) };
  });
}

/** The tongue taken and put in the latch box tip out, the one of its four ways round whose red slope faces nearest
 * `facing`: two actions. */
function fitFacing({ sim, facing }: { sim: Sim; facing: Vec3 }): SolutionStep[] {
  const nearest = latchTurns({ sim }).sort((first, second) => dot(second.slopeFaces, facing) - dot(first.slopeFaces, facing))[0];
  return [{ take: 'tongue' }, { put: 'tongue', at: latchPut({ sim }).at, rot: nearest.rot }];
}

/** How far the gate stands from shut (degrees): its turn from the goal's outline of it, which is the gate shut. */
function offShut({ sim }: { sim: Sim }): number {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === 'gate');
  if (!outline) throw new Error('no outline of the gate');
  return (quatAngle(sim.rotation('gate'), quatFromEuler(outline.rot)) * 180) / Math.PI;
}

/**
 * How the gate swings over moves played on a fresh room, watched step by step as a play's frames follow it (a check's
 * witness is played through to rest before its read, which keeps only where the gate ends): how far from shut it stood
 * at the start, the nearest and furthest it came, where it rests after, and whether it is then latched (the goal).
 */
function gateSwing({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }) {
  const sim = atStart({ sim: new Sim(desc) });
  const start = offShut({ sim });
  let nearest = start, furthest = start;
  // Every step the room takes, a stroke's settling too, goes through sim.step: watched there.
  const stepOnce = sim.step.bind(sim);
  sim.step = () => {
    stepOnce();
    const now = offShut({ sim });
    nearest = Math.min(nearest, now);
    furthest = Math.max(furthest, now);
  };
  play({ sim, steps });
  return { start, nearest, furthest, end: offShut({ sim }), latched: goalHolds({ sim }) };
}

// What the gate does when swung shut with the tongue in its box, as a frame shows it: shut and held there (latched),
// stopped short (where the tongue's square side meets the lip, about 5 degrees open, 9 cm at its end) and swung open
// again, shut all the way and swung open again, or stopped short and held there.
const SWUNG = [
  'It swings shut and stays shut',
  'It stops short, then swings back open',
  'It shuts fully, then swings back open',
  'It stops short and stays wedged there',
];
function swungOption({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const { start, nearest, end, latched } = gateSwing({ desc, steps });
  // A gate that swung shut, or onto the lip, and back open rests where it began: only the watch tells them apart.
  if (latched) return 0;
  const backOpen = end > start - 3;
  // Shut comes within half a degree of the outline (0.42 latched), the lip stops it 5.3 short: split between them.
  if (nearest < 2.5) return backOpen ? 2 : -1;
  if (nearest > 15) return -1;
  if (backOpen) return 1;
  return Math.abs(end - nearest) < 3 ? 3 : -1;
}

/** The tongue fitted with its red slope facing nearest `facing`, then the gate swung shut as the room's solution does:
 * four actions. */
const fitThenShut = ({ sim, facing }: { sim: Sim; facing: Vec3 }): SolutionStep[] => [...fitFacing({ sim, facing }), ...shutStroke({ sim })];
/** A check of what the gate does after fitThenShut, its swing watched on a fresh room. */
const fittedAndShut = ({ facing }: { facing: Vec3 }) => ({
  witness: ({ sim }: { sim: Sim }) => fitThenShut({ sim, facing }),
  read: ({ sim }: { sim: Sim }) => swungOption({ desc: sim.desc, steps: fitThenShut({ sim: atStart({ sim: new Sim(sim.desc) }), facing }) }),
});

/** A point on the face of a paling three quarters out along the gate, on the side toward the player (more z), from the
 * gate as it stands: what a push from in front of the gateway is aimed at. */
function palingFacingPlayer({ sim }: { sim: Sim }): Vec3 {
  const pin = sim.position('gate'), turn = sim.rotation('gate');
  // The leaf runs from its pin toward the post without the pins (the keeper post).
  const leafWay = Math.sign(sim.position('keeper post')[0] - sim.position('hinge post')[0]);
  const faces = [-1, 1].map((side) => add(pin, rotate(turn, [leafWay * 0.75, 0.7, side * 0.015])));
  return faces.sort((first, second) => second[2] - first[2])[0];
}
/** Standing in front of the gateway, 1.9 m out from the wall's line (the gate's pins), as the room's solution stands, the
 * pole taken and one push at the gate (no Shift): two actions. */
const pushGate = ({ sim }: { sim: Sim }): SolutionStep[] => [
  { take: 'pole' },
  { jab: 'pole', stand: [0, sim.position('gate')[2] + 1.9], at: palingFacingPlayer({ sim }) },
];

// No "it stays shut": the slope questions' options say the gate swings back open, so it would be ruled out by their
// words. No "it stops short": a push from nearer the wall swings it only part way, which would make it right too. The
// quiz's other words having the gate swung shut by some stroke, the push could be taken to swing it shut, so the slope
// questions have it pushed or pulled shut: the gate stands open toward the player or away, an option each way.
const PUSHED = [
  'It swings shut, then swings back open',
  'It does not move from where it stands',
  'It swings further open, then back',
];

export default defineQuiz({
  room: 'gate-latch',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option shuts the gate to stay shut, since the other questions' premises (the block fitted, the gate shut)
      // say as much: from them, shut would be picked over wide, and latched over hooked. They differ in which post it
      // is fastened to, as Crane on rails' goal differs by side: the post it does not hang on, the right in v0 and v2
      // and the left in v1, as the first view shows; and a play, in what holds it.
      options: [
        'Shut the gate and leave it latched to the right-hand post',
        'Shut the gate and leave it latched to the left-hand post',
        'Shut the gate and leave it hooked to the right-hand post',
        'Shut the gate and leave it hooked to the left-hand post',
      ],
      answer: [0, 1, 0],
      witness: 'The solve (four actions): the block put in the latch box turned so its red bevel faces the way the gate swings shut, the pole pushing it shut from in front (v0, v1) or the hook drawing it shut over its top rail (v2); the gate latches in its outline, the block in the box at its free end caught in the slot of the post it does not hang on, and the room is solved. The goal is "Shut the gate and leave it latched." The first view shows the gate\'s outline shut in the gateway, its pins and straps on the left post (v0, v2) or the right (v1), the latch box at its other end.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // Latched: the block, in its box at the gate's free end, stands by the post it is caught in, right of the
          // gateway's middle or left of it (about half a metre either way).
          const gatewayMiddle = (sim.position('hinge post')[0] + sim.position('keeper post')[0]) / 2;
          const blockX = sim.position('tongue')[0] - gatewayMiddle;
          return blockX > 0.25 ? 0 : blockX < -0.25 ? 1 : -1;
        },
      },
    },
    {
      id: 'block-lies',
      kind: 'perception',
      text: 'Where does the wooden block lie when you first see the room?',
      options: ['On the wall top, right of the gate', 'On the wall top, left of the gate', 'On the grass, right of the gate', 'On the grass, left of the gate'],
      answer: 0,
      witness: 'The first view, in every version: a small oak block, its end painted red, lies on the stone top of the wall to the right of the gateway, the pole and the hook on the grass to the left.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [blockX, blockY] = sim.position('tongue');
          const gatewayMiddle = (sim.position('hinge post')[0] + sim.position('keeper post')[0]) / 2;
          // The wall is a metre high, so the block rests at about 1 m on its top and a few centimetres up on the grass;
          // the gateway's posts stand 0.57 m either side of its middle.
          const height = blockY > 0.8 ? 0 : blockY < 0.2 ? 2 : -1;
          const side = blockX - gatewayMiddle > 0.4 ? 0 : blockX - gatewayMiddle < -0.4 ? 1 : -1;
          return height < 0 || side < 0 ? -1 : height + side;
        },
      },
    },
    {
      id: 'push-gate',
      kind: 'intervention',
      text: 'If you push the gate with the wooden pole, what does the gate do?',
      options: PUSHED,
      answer: [0, 0, 1],
      witness: 'Take the pole and push the gate\'s palings from in front of the gateway, where the solution stands (two actions). In v0 and v1 the gate stands open toward the player and swings fully shut, away from it, then its spring draws it back open onto its stone over about three seconds. In v2 it stands open beyond the wall against its stone, and a push from in front only presses it there: it does not move.',
      check: {
        witness: pushGate,
        read: ({ sim }) => {
          const { start, nearest, furthest, end } = gateSwing({ desc: sim.desc, steps: pushGate({ sim: atStart({ sim: new Sim(sim.desc) }) }) });
          const towardShut = start - nearest >= SEEN.degrees, furtherOpen = furthest - start >= SEEN.degrees;
          const backWhereItStood = Math.abs(end - start) < 3;
          if (!towardShut && !furtherOpen) return 1;
          if (towardShut && furtherOpen) return -1;
          if (furtherOpen) return backWhereItStood ? 2 : -1;
          // Swung shut (within 2 degrees of its outline) and back: a gate that stayed shut, or came only part way,
          // is no option.
          return nearest < 2 && backWhereItStood ? 0 : -1;
        },
      },
    },
    {
      id: 'red-end-points',
      kind: 'hidden',
      text: 'Which way must the wooden block\'s red end point for it to go into the iron box on the gate?',
      // Not "toward you" or "away from you": the slope questions' red slope facing you or away would rule those out by
      // their words, where it leaves the block pointing up or down as open as to either side.
      options: ['To your right', 'To your left', 'Straight up', 'Straight down'],
      answer: [0, 1, 0],
      witness: 'Take the block and put it in the box red end in (refused: the box takes it only tip out), then red end out (three actions; the second is the solution\'s own put): it goes in lying level, its red end pointing out of the gate\'s free end, to the right in v0 and v2 (the gate hangs on the left post) and to the left in v1 (on the right post).',
      check: {
        witness: ({ sim }) => {
          const put = latchPut({ sim });
          // Red end in: the room's own put turned half round about the vertical.
          const tipIn = eulerOf({ turn: quatMul(quatAxisAngle([0, 1, 0], Math.PI), quatFromEuler(put.rot!)) });
          return [{ take: 'tongue' }, { put: 'tongue', at: put.at, rot: tipIn }, put];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          // The box must refuse the block red end in, and take it red end out.
          if (!refused.includes(1) || refused.includes(2) || sim.seated('latch') !== 'tongue') return -1;
          const tip = rotate(sim.rotation('tongue'), TIP);
          const [alongX, alongY, alongZ] = tip.map(Math.abs);
          if (alongX > Math.max(alongY, alongZ) + 0.2) return tip[0] > 0 ? 0 : 1;
          if (alongY > Math.max(alongX, alongZ) + 0.2) return tip[1] > 0 ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'slope-away',
      kind: 'hidden',
      // "Push or pull", not "swing": a gate swung shut can be taken to be pushed away from the player, which with a
      // bevel's leading would pick both slope questions' answers in v0 and v1 (and the pole's push's); the gate is
      // pushed shut in v0 and v1 and pulled shut in v2, and the words leave which open.
      text: 'If you fit the wooden block in the gate\'s iron box, its red slope facing away from you, then push or pull the gate shut, what does the gate do?',
      options: SWUNG,
      answer: [0, 0, 1],
      witness: 'Take the block, put it in the box tip out with its red slope facing away from the player, take the tool and push or pull the gate shut as the solution does (four actions). In v0 and v1 the gate swings shut away from the player, so the slope meets the far post\'s lip first, rides in and snaps out behind it: the gate latches. In v2 it swings shut toward the player, so the square side meets the lip: the gate stops about 5 degrees short and swings back open.',
      check: fittedAndShut({ facing: [0, 0, -1] }),
    },
    {
      id: 'slope-toward',
      kind: 'hidden',
      text: 'If you fit the wooden block in the gate\'s iron box, its red slope facing you, then push or pull the gate shut, what does the gate do?',
      options: SWUNG,
      answer: [1, 1, 0],
      witness: 'Take the block, put it in the box tip out with its red slope facing the player, take the tool and push or pull the gate shut as the solution does (four actions). In v0 and v1 the gate swings shut away from the player, so the square side meets the far post\'s lip: the gate stops about 5 degrees short and swings back open. In v2 it swings shut toward the player, so the slope meets the lip first, rides in and snaps out behind it: the gate latches.',
      check: fittedAndShut({ facing: [0, 0, 1] }),
    },
  ],
});
