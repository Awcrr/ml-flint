//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and two targets' quiz: a lamp on the left wall, three turntables with a socket each (a mirror, a blue splitter,
// one empty), two spares on a low plate, and two targets to light at once, one lit at the start. The crux is that the
// splitter and the mirror stand in each other's places: the target behind the first piece needs the splitter there,
// and cranking alone lights one target at a time. The versions move the pieces (v1, the splitter first and the back
// turntable empty) and the far target (v2, beside the front turntable), so what the cranks and a take do follows them.

import { length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

/** The turntables' cranks, as the room names their handles, in the wiring question's order of options. */
const CRANKS = ['left turntable', 'back turntable', 'front turntable'];
/** The socket on the turntable in the lamp's beam, the one nearest the lamp. */
const FIRST_SOCKET = 'left socket';
const RACK_SOCKETS = ['rack socket 1', 'rack socket 2', 'rack socket 3', 'rack socket 4'];
/** The spare mirror, at the right-hand end of the low plate (the rack): silvered on its front only, a board behind. */
const SPARE_MIRROR = 'leaning mirror';

/** Where a socket holds a stand, as the room builds it (a turntable turns about its socket, which stays put). */
const socketAt = ({ sim, socket }: { sim: Sim; socket: string }): Vec3 =>
  sim.desc.seats.find((seat) => seat.id === socket)!.at;

/** How far apart two points are across the floor, their heights left out. */
const acrossFloor = ({ from, to }: { from: Vec3; to: Vec3 }): number => length(sub([from[0], 0, from[2]], [to[0], 0, to[2]]));

/**
 * What the lamp's beam does at the turntable nearest it, by the options of the spare-mirror question: turned level
 * (0), up (1) or down (2), straight on through (3), or no further (4); -1 where it never reaches it or leaves it more
 * than one way. A beam leaves it as the lamp's own path turning there, or as a path of its own starting there (a
 * splitter's); its rise is the sine of its slope, binned at 5 degrees (a leaning plate throws it 30 degrees).
 */
function beamAtFirstTurntable({ sim }: { sim: Sim }): number {
  const socket = socketAt({ sim, socket: FIRST_SOCKET });
  const near = (point: Vec3): boolean => acrossFloor({ from: point, to: socket }) < 0.25;
  const [lampPath, ...otherPaths] = sim.beams;
  const meets = lampPath.findIndex((point, index) => index > 0 && near(point));
  if (meets < 0) {
    // Straight on through it, or past it: the lamp's first leg runs on beyond the socket.
    return acrossFloor({ from: lampPath[0], to: lampPath[1] }) > acrossFloor({ from: lampPath[0], to: socket }) ? 3 : -1;
  }
  const leaving: [Vec3, Vec3][] = meets + 1 < lampPath.length ? [[lampPath[meets], lampPath[meets + 1]]] : [];
  for (const path of otherPaths) if (path.length > 1 && near(path[0])) leaving.push([path[0], path[1]]);
  if (!leaving.length) return 4;
  const bins = new Set(leaving.map(([from, to]) => {
    const rise = (to[1] - from[1]) / length(sub(to, from));
    return rise > 0.09 ? 1 : rise < -0.09 ? 2 : 0;
  }));
  return bins.size === 1 ? [...bins][0] : -1;
}

/** The targets that are lit, by their bodies. */
const litTargets = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.receivers.map((receiver) => receiver.body).filter((target) => sim.lit(target));

// What a move leaves of the targets, against the room as first found, where one target is lit and the other dark (in
// every version). A 2 by 2 of one form, so that no option stands out.
const TARGETS = [
  'The lit target stays lit; the dark one stays dark',
  'The lit target goes dark; the dark one stays dark',
  'The lit target goes dark; the dark one lights',
  'The lit target stays lit; the dark one lights',
];
/** Which of TARGETS's options the room shows now, against a fresh room of the same version as first found. */
function targetsOption({ sim }: { sim: Sim }): number {
  const litAtStart = litTargets({ sim: atStart({ sim: new Sim(sim.desc) }) });
  const allTargets = sim.desc.receivers.map((receiver) => receiver.body);
  if (litAtStart.length !== 1) return -1;
  const firstLit = litAtStart[0];
  const firstDark = allTargets.find((target) => target !== firstLit)!;
  const litNow = new Set(litTargets({ sim }));
  const stillLit = litNow.has(firstLit), darkLights = litNow.has(firstDark);
  if (stillLit) return darkLights ? 3 : 0;
  return darkLights ? 2 : 1;
}

/** Which cranks turn a piece, each clicked once in turn (a left click, anticlockwise seen from above) on one fresh
 * room, as a player trying each would: the cranks whose click turned it visibly. */
function cranksTurning({ sim, piece }: { sim: Sim; piece: string }): string[] {
  const trial = atStart({ sim: new Sim(sim.desc) });
  return CRANKS.filter((crank) => {
    const motion = play({ sim: trial, steps: [{ click: crank, times: 1 }] });
    return motion.get(piece)!.degrees >= SEEN.degrees;
  });
}

/** One click on each crank in turn: three actions. */
const EACH_CRANK: SolutionStep[] = CRANKS.map((crank) => ({ click: crank, times: 1 }));

export default defineQuiz({
  room: 'lamp-and-two-targets',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two outcomes by two conditions, so that neither a two-target room's usual goal (light both) nor the plainest
      // condition picks one out, and both targets lit in turn besides. Every piece left where it stands is the trap's own
      // belief, that the cranks are the answer: with the pieces where they start, no setting of the cranks lights both.
      options: [
        'Light both of the targets at the same time',
        'Light both targets at once, each piece where it stands',
        'Light the dark target and put out the lit one',
        'Light the dark target alone, each piece where it stands',
        'Light each target in turn, never both at once',
      ],
      answer: 0,
      witness: 'The solve: balloons when both targets are lit together, after the blue glass and the mirror have been lifted out and swapped, then a turntable or two clicked round. So the room does not ask for each piece to stay where it stands, which never lights both: with the pieces where they start, none of the 576 settings of the two turntables holding them lights both, in any version (checked in the simulator, as the header says). Nor lit in turn: balloons fall only with both lit together. The goal is "Light both targets at once."',
    },
    {
      id: 'rack-place',
      kind: 'perception',
      text: 'Where on the long low plate on the floor do its framed pieces stand?',
      // Where, not how many: the spare-mirror question's "the mirror from the low plate" tells a blind reader the plate
      // holds more than one piece, and two is the smallest such count. Nor "at the right" in the text, which the right
      // option would echo.
      options: ['Both at its left-hand end', 'Both at its right-hand end', 'Both in its middle', 'One at each of its ends'],
      answer: 1,
      witness: 'The first view, in every version: the rack, a low dark plate at the back on the right, its two right-hand sockets holding the clear pane and the leaning mirror, its two left-hand ones empty.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const filled = RACK_SOCKETS.map((socket) => (sim.seated(socket) ? '1' : '0')).join('');
          return ['1100', '0011', '0110', '1001'].indexOf(filled);
        },
      },
    },
    {
      id: 'blue-glass-crank',
      kind: 'wiring',
      text: 'Which turntable\'s crank turns the blue glass?',
      options: ['The one nearest the lamp', 'The one at the back', 'The one nearest you', 'Any of the three'],
      answer: [1, 0, 1],
      witness: 'Click each turntable\'s crank once (three actions): only the one the blue glass stands on turns it, 15 degrees, the stand turning with its turntable. That is the back one in v0 and v2, the one nearest the lamp (in its beam) in v1.',
      check: {
        witness: EACH_CRANK,
        read: ({ sim }) => {
          const turning = cranksTurning({ sim, piece: 'splitter' });
          if (turning.length === CRANKS.length) return 3;
          return turning.length === 1 ? CRANKS.indexOf(turning[0]) : -1;
        },
      },
    },
    {
      id: 'take-first-piece',
      kind: 'intervention',
      text: 'If you take the piece off the turntable nearest the lamp, what becomes of the targets?',
      options: TARGETS,
      answer: [0, 1, 0],
      witness: 'Take the piece in the left socket (one action). In v0 and v2 it is the mirror, and the lamp\'s beam runs straight on to the lit target, which stands on the lamp\'s own line just behind it: it stays lit, now by the lamp directly, the splitter dark. In v1 it is the splitter, and the beam runs on to the right wall, where no target stands: both are dark.',
      check: {
        witness: ({ sim }) => [{ take: sim.seated(FIRST_SOCKET)! }],
        read: targetsOption,
      },
    },
    {
      id: 'back-turntable-two-clicks',
      kind: 'intervention',
      text: 'If you turn the turntable at the back two clicks anticlockwise, as seen from above, what becomes of the targets?',
      options: TARGETS,
      answer: [2, 0, 1],
      witness: 'Two left clicks on the back turntable (one action). In v0 the splitter\'s turned half swings off the middle target onto the far one, beside the back turntable: one target swapped for the other, the trap. In v2 the far target stands beside the front turntable instead, and the beam runs on to the right wall: both dark. In v1 the back turntable stands empty: nothing changes.',
      check: { witness: [{ click: 'back turntable', times: 2 }], read: targetsOption },
    },
    {
      id: 'spare-mirror-first',
      kind: 'hidden',
      text: 'If you put the mirror from the low plate on the turntable nearest the lamp, in place of its piece, what does the lamp\'s beam do there?',
      // Its back is a board, unseen from where the player starts (the plate's pieces face the room), so a mirror's usual
      // turn says nothing. The others are what a true mirror, a leaning or a tipped one, or clear glass would do, so
      // that the beam stopping is not the one option where the piece does nothing to it.
      options: ['It is turned level, across the room', 'It is turned up, toward the ceiling', 'It is turned down, toward the floor', 'It passes straight through', 'It stops there, going no further'],
      answer: 4,
      witness: 'Take the piece off the left turntable and set it in the low plate\'s empty left-hand socket, then take the mirror from the plate\'s right-hand end and set it on the left turntable (four actions, the obvious first try with the spare mirror, where the beam always is). It takes the turntable\'s heading, its back to the lamp, and the beam ends on the board behind its glass, in every version: it is silvered on its front only. Turned a stop further clockwise or anticlockwise it still stops the beam; cranked round until its front faces the lamp, it throws the beam up toward the ceiling, since it leans back. The room\'s header also says a stand put on the floor is refused, which does not hold (seat-only pieces may go loose on the floor); this quiz asks nothing that turns on it.',
      check: {
        witness: ({ sim }) => {
          const first = sim.seated(FIRST_SOCKET)!;
          return [
            { take: first }, { put: first, at: socketAt({ sim, socket: RACK_SOCKETS[0] }) },
            { take: SPARE_MIRROR }, { put: SPARE_MIRROR, at: socketAt({ sim, socket: FIRST_SOCKET }) },
          ];
        },
        read: ({ sim }) => (sim.seated(FIRST_SOCKET) === SPARE_MIRROR ? beamAtFirstTurntable({ sim }) : -1),
      },
    },
  ],
});
