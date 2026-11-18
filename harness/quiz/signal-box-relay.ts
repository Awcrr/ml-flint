//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Signal box and yard gate's quiz: a sprung yard gate held shut by an iron drop bolt under a magnet, a knife-switch key
// on a desk, and on the wall eight brass pads onto which come the line's red pair (through a lamp), the bolt magnet's
// blue and the relay's yellow, with two loose copper links to lay across them. The crux: the line is too weak to lift the
// bolt but pulls in the relay, whose contact puts the local cell on the magnet. The versions change which pads each pair
// comes down on, so what lies beside each red pad, and what the gap nearest the links joins, follow the version.

import { quatFromEuler, rotate, twistAngle, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

/** The hue (degrees), lightness (0 to 1, the mean of the largest and smallest channel) and spread (the largest less the
 * smallest) of a colour like '#c8322b'. */
function shadeOf({ color }: { color: string }): { hue: number; lightness: number; spread: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, spread };
}

type Shade = 'red' | 'yellow' | 'blue' | 'black' | 'white' | 'other';
/** What a colour looks like in the first view, by broad bands of hue and lightness. */
function shadeName({ color }: { color: string }): Shade {
  const { hue, lightness, spread } = shadeOf({ color });
  if (lightness < 0.25) return 'black';
  if (lightness > 0.8 && spread < 0.15) return 'white';
  if (hue < 15 || hue > 345) return 'red';
  if (hue >= 35 && hue <= 60) return 'yellow';
  return hue >= 190 && hue <= 250 ? 'blue' : 'other';
}

/** The brass pads, left to right as the player first faces the board (the room's +x is to the right). */
const padsLeftToRight = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^pad \d+$/.test(body.id)).map((body) => body.id)
    .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);

/** The wires that come down on a pad: each as the shade it is drawn in and the body its other end is on. */
const wiresOn = ({ sim, pad }: { sim: Sim; pad: string }): { shade: Shade; from: string }[] =>
  sim.desc.electric.wires.flatMap((wire) => {
    if (wire.to.body === pad) return [{ shade: shadeName({ color: wire.color }), from: wire.from.body }];
    if (wire.from.body === pad) return [{ shade: shadeName({ color: wire.color }), from: wire.to.body }];
    return [];
  });

/** The pads a red wire comes down on, left to right. */
const redPads = ({ sim }: { sim: Sim }): string[] =>
  padsLeftToRight({ sim }).filter((pad) => wiresOn({ sim, pad }).some((wire) => wire.shade === 'red'));

/** Where a link set down lies across the gap between two neighbouring pads: over the gap's middle, on the pads' tops. */
const gapBetween = ({ sim, left, right }: { sim: Sim; left: string; right: string }): Vec3 =>
  [(sim.position(left)[0] + sim.position(right)[0]) / 2, sim.bounds(left).max[1], sim.position(left)[2]];

type Beside = 'right of first' | 'left of last';
/** A red wire's pad and its neighbour on one side, the first red pad's right-hand side or the last one's left: the
 * neighbour, and the two as they stand left and right. */
function besideRed({ sim, side }: { sim: Sim; side: Beside }): { other: string; left: string; right: string } {
  const pads = padsLeftToRight({ sim }), reds = redPads({ sim });
  const red = side === 'right of first' ? reds[0] : reds[reds.length - 1];
  const at = pads.indexOf(red), other = pads[side === 'right of first' ? at + 1 : at - 1];
  return side === 'right of first' ? { other, left: red, right: other } : { other, left: other, right: red };
}

/** Link 1 laid across the gap between a red wire's pad and its neighbour on one side: a take and a put. */
function linkBeside({ sim, side }: { sim: Sim; side: Beside }): SolutionStep[] {
  const { left, right } = besideRed({ sim, side });
  return [{ take: 'link 1' }, { put: 'link 1', at: gapBetween({ sim, left, right }) }];
}

/** Whether a link lies flat across two neighbouring pads, overlapping each by 5 mm or more and resting on their tops. */
function liesAcross({ sim, link, left, right }: { sim: Sim; link: string; left: string; right: string }): boolean {
  const lies = sim.bounds(link), leftPad = sim.bounds(left), rightPad = sim.bounds(right);
  return lies.min[0] < leftPad.max[0] - 0.005 && lies.max[0] > rightPad.min[0] + 0.005 && Math.abs(lies.min[1] - leftPad.max[1]) < 0.003;
}

// Which wire comes down on a pad (each pad has one at most), by its colour and where it comes from as the first view
// shows it: the relay's coil in the glass case right of the lamp, the bolt magnet under its iron bracket on top of the
// gate's latch post, the local cell in the box at the panel's right end (whose black wires never come to the board), and
// the line cell in the box at its left end.
const WIRES = [
  'A yellow one, from the glass case right of the lamp',
  'A blue one, from the top of the gate\'s left post',
  'A black one, from the box at the panel\'s right end',
  'A red one, from the box at the panel\'s left end',
];
const WIRE_SOURCES: { shade: Shade; from: string }[] = [
  { shade: 'yellow', from: 'relay coil' }, { shade: 'blue', from: 'bolt magnet' },
  { shade: 'black', from: 'local cell' }, { shade: 'red', from: 'line cell' },
];
/** Which of WIRES comes down on the pad the witness's link reached from the red pad, once the link lies across them. */
function wiresOption({ sim, side }: { sim: Sim; side: Beside }): number {
  const { other, left, right } = besideRed({ sim, side });
  if (!liesAcross({ sim, link: 'link 1', left, right })) return -1;
  const options = new Set(wiresOn({ sim, pad: other }).map((wire) =>
    WIRE_SOURCES.findIndex((source) => source.shade === wire.shade && source.from === wire.from)));
  return options.size === 1 ? [...options][0] : -1;
}

/** What a pad has on it, as a frame shows it: the shade of the one wire that comes down on it, or none (a spare). */
function wireShadeOn({ sim, pad }: { sim: Sim; pad: string }): Shade | 'none' {
  const wires = wiresOn({ sim, pad });
  if (!wires.length) return 'none';
  return wires.length === 1 ? wires[0].shade : 'other';
}

// What a link laid in the gap between the two rightmost pads, the gap nearest where the links lie, joins: the two pads'
// wires, either way round.
const RIGHTMOST_GAP = [
  'A red wire and a yellow wire',
  'A red wire and a blue wire',
  'A blue wire and a pad with no wire',
  'A yellow wire and a pad with no wire',
];
const RIGHTMOST_JOINS: [Shade | 'none', Shade | 'none'][] = [['red', 'yellow'], ['red', 'blue'], ['blue', 'none'], ['yellow', 'none']];

/** How far the lever's blade has turned from lying flat to the right in its jaw, in degrees, up and over to the left
 * positive (as the player faces it): 58 raised as first found, 0 shut in its jaw, 180 were it flat to the left. */
const leverAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'key blade', axis: [0, 0, 1] });

/** How the lever's blade swings over a click on a fresh room, watched step by step for 3 s: the furthest it goes from
 * where it stood toward the right (down to its jaw) and toward the left (up and over). A blade that dropped and sprang
 * back rests where it began, which a witness played through to rest cannot tell from one that never moved. */
function leverSwing({ sim }: { sim: Sim }): { towardRight: number; towardLeft: number } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const startAngle = leverAngle({ sim: fresh });
  if (!fresh.click(fresh.handle('key').id, 1, 1).ok) return { towardRight: 0, towardLeft: 0 };
  const clickedAt = fresh.time;
  let towardRight = 0, towardLeft = 0;
  while (fresh.time - clickedAt < 3) {
    fresh.step();
    const swung = leverAngle({ sim: fresh }) - startAngle;
    towardRight = Math.max(towardRight, -swung);
    towardLeft = Math.max(towardLeft, swung);
  }
  return { towardRight, towardLeft };
}

export default defineQuiz({
  room: 'signal-box-relay',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option swings the gate open, so that "a bolted gate is the room's way out" picks none out; they differ in
      // which way, each named twice, so that a gate's being pushed open picks two, and in how far, a right angle or
      // right back against the fence.
      options: [
        'Swing the yard gate open away from you, at right angles to the fence',
        'Swing the yard gate open toward you, at right angles to the fence',
        'Swing the yard gate open away from you, right back against the fence',
        'Swing the yard gate open toward you, right back against the fence',
      ],
      answer: 0,
      witness: 'The first view shows the gate\'s green outline swung away from the player into the yard about its hinge post by the fence, a quarter turn, at right angles to the fence; the solve (each red pad linked to the relay\'s yellow pad beside it, the key closed: five actions) pulls in the relay, lifts the bolt, and the sprung gate swings open into its outline, and balloons fall. The goal is "Open the yard gate."',
      check: {
        witness: [],
        // How far the outline turns the shut gate about its upright hinge, and which way its free end (from the hinge,
        // the gate's origin, to the latch stile's end) sets off: the player stands toward +z, the yard lies toward -z.
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'gate');
          if (!outline || sim.desc.outlines.length !== 1 || sim.desc.checks.length !== 1) return -1;
          if (Math.abs(outline.rot[0]) > 5 || Math.abs(outline.rot[2]) > 5) return -1;
          const { min, max } = sim.bounds('gate'), hingeX = sim.position('gate')[0];
          const freeEnd: Vec3 = [Math.abs(min[0] - hingeX) > Math.abs(max[0] - hingeX) ? min[0] - hingeX : max[0] - hingeX, 0, 0];
          const turn = (twistAngle(quatFromEuler(outline.rot), [0, 1, 0]) * 180) / Math.PI;
          const away = rotate(quatFromEuler([0, turn / 10, 0]), freeEnd)[2] < 0;
          if (Math.abs(turn) >= 60 && Math.abs(turn) <= 120) return away ? 0 : 1;
          return Math.abs(turn) >= 150 ? (away ? 2 : 3) : -1;
        },
      },
    },
    {
      id: 'panel-colour',
      kind: 'perception',
      // Not the gate's colour, which railway gates' being painted white would answer from the words alone.
      text: 'What colour is the panel above the brass pads?',
      options: ['Cream', 'Pale blue', 'Black', 'Dark green'],
      answer: 0,
      witness: 'The first view, in every version: the large cream panel (#d9cdb0) on the brick wall above the shelf of brass pads, with a cell box at each end and the lamp\'s and the relay\'s glass cases between them.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // A part's colour is a string like '#d9cdb0' or a number like 0xd9cdb0.
          const given = sim.desc.bodies.find((body) => body.id === 'panel')!.parts[0].color ?? '';
          const color = typeof given === 'number' ? `#${given.toString(16).padStart(6, '0')}` : given;
          const { hue, lightness, spread } = shadeOf({ color });
          if (lightness < 0.25) return 2;
          if (lightness > 0.6 && spread < 0.35 && hue >= 25 && hue <= 65) return 0;
          if (lightness > 0.6 && hue >= 180 && hue <= 250) return 1;
          return lightness < 0.5 && hue >= 90 && hue <= 170 ? 3 : -1;
        },
      },
    },
    {
      id: 'lever-click',
      kind: 'hidden',
      // Whether the lever latches or springs back, crossed with which way it goes, so that a lever's habit of staying
      // where it is put picks out two options, not one. No option names the copper block, which would tell the blade's
      // way as a knife switch's.
      text: 'What does one click on the lever on the desk do?',
      options: [
        'It swings down to the right and stays there',
        'It swings down to the right, then springs back up',
        'It swings down to the left and stays there',
        'It swings down to the left, then springs back up',
      ],
      answer: 0,
      witness: 'Click the key once (one action): its blade, raised 58 degrees as found and leaning right, drops in 0.8 s down to the right into the copper jaw there and stays, a knife switch that holds the line shut until it is clicked again. Nothing else in the room stirs, since the line is open at the board until both links are laid.',
      check: {
        witness: [{ click: 'key', times: 1 }],
        read: ({ sim }) => {
          const startAngle = leverAngle({ sim: atStart({ sim: new Sim(sim.desc) }) }), angle = leverAngle({ sim });
          // Shut, the blade lies flat to the right in its jaw, on its stop at 0; flat to the left it would lie at 180.
          if (Math.abs(angle) < 5) return 0;
          if (Math.abs(angle) > 150) return 2;
          if (Math.abs(angle - startAngle) >= 5) return -1;
          // Back where it began at rest: which way it swung on the way and back, if it swung at all.
          const { towardRight, towardLeft } = leverSwing({ sim });
          if (towardRight >= 30 && towardLeft < 5) return 1;
          return towardLeft >= 30 && towardRight < 5 ? 3 : -1;
        },
      },
    },
    {
      id: 'right-of-first-red',
      kind: 'wiring',
      text: 'Which wire comes down on the brass pad just right of the leftmost pad with a red wire?',
      options: WIRES,
      answer: [0, 0, 1],
      witness: 'Lay a link from the leftmost red pad across to the pad on its right (two actions, the first step of v0\'s and v1\'s solutions): the frames show that pad\'s wire, the relay\'s yellow in v0 (pad 5, right of the red pad 4) and v1 (pad 4, right of 3), the bolt magnet\'s blue in v2 (pad 3, right of 2). No move of four actions shows the wiring at work: the lamp, the relay and the bolt stir only once both links are laid and the key closed, five actions.',
      check: {
        witness: ({ sim }) => linkBeside({ sim, side: 'right of first' }),
        read: ({ sim }) => wiresOption({ sim, side: 'right of first' }),
      },
    },
    {
      id: 'left-of-last-red',
      kind: 'wiring',
      text: 'Which wire comes down on the brass pad just left of the rightmost pad with a red wire?',
      options: WIRES,
      answer: [1, 0, 0],
      witness: 'Lay a link from the rightmost red pad across to the pad on its left (two actions, a step of v1\'s and v2\'s solutions and of v0\'s trap): the frames show that pad\'s wire, the bolt magnet\'s blue in v0 (pad 6, left of the red pad 7), the relay\'s yellow in v1 (pad 5, left of 6) and v2 (pad 6, left of 7). The black wires of the box at the panel\'s right end (the local cell) never come to the board.',
      check: {
        witness: ({ sim }) => linkBeside({ sim, side: 'left of last' }),
        read: ({ sim }) => wiresOption({ sim, side: 'left of last' }),
      },
    },
    {
      id: 'rightmost-gap',
      kind: 'intervention',
      text: 'If you lay a copper link across the gap between the two rightmost brass pads, which wires does it join?',
      options: RIGHTMOST_GAP,
      answer: [0, 2, 1],
      witness: 'Take a link from where they lie past the last pad and lay it across the gap nearest them, between pads 7 and 8 (two actions; v0\'s solution and v2\'s trap both use it): it lies across both pads, and the frames show their wires, the lamp\'s red and the relay\'s yellow in v0, the bolt magnet\'s blue and a spare pad in v1, the lamp\'s red and the bolt magnet\'s blue in v2. Nothing lights, with one link laid and the key open.',
      check: {
        witness: ({ sim }) => {
          const [left, right] = padsLeftToRight({ sim }).slice(-2);
          return [{ take: 'link 1' }, { put: 'link 1', at: gapBetween({ sim, left, right }) }];
        },
        read: ({ sim }) => {
          const [left, right] = padsLeftToRight({ sim }).slice(-2);
          if (!liesAcross({ sim, link: 'link 1', left, right })) return -1;
          const joined = [wireShadeOn({ sim, pad: left }), wireShadeOn({ sim, pad: right })];
          return RIGHTMOST_JOINS.findIndex(([one, other]) => (joined[0] === one && joined[1] === other) || (joined[0] === other && joined[1] === one));
        },
      },
    },
  ],
});
