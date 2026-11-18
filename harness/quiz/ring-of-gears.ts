//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ring of gears' quiz: a round board of five axles, a crank gear meshing the right drum's gear, the left drum's gear
// free, two empty pins (bottom and upper left) and three gears on a bench below; each drum's cord lifts the portcullis on
// its side, only turning its own way. The crux is that every mesh reverses the turn: a gear on the bottom pin makes the
// drums turn alike, so each way of the crank raises one portcullis, while one on the upper-left pin turns them opposite
// ways and raises both together. One version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { paletteById, colourIn } from '../../src/view/style.ts';
import room from '../../src/rooms/ring-of-gears.ts';
import { atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

const CRANK = 'crank';
const GATES = { right: 'right portcullis', left: 'left portcullis' } as const;
type Side = keyof typeof GATES;
/** The empty pins as the first view shows them: the room's bare axles 2 (bottom) and 4 (upper left). */
const PINS = { bottom: 'axle 2', upperLeft: 'axle 4' } as const;

/** One of the two smaller bench gears taken and set on an empty pin, stood up to face the board: two actions. */
const smallGearOn = ({ sim, pin }: { sim: Sim; pin: string }): SolutionStep[] => {
  const seat = sim.desc.seats.find((candidate) => candidate.id === pin);
  if (!seat) throw new Error(`no seat ${pin}`);
  return [{ take: 'gear A' }, { put: 'gear A', at: seat.at, rot: [0, 0, 0] }];
};

/**
 * The crank turned one stop one way, then two the other, so it ends one stop past where it started: two actions. In
 * Sim.click's terms +1 turns it clockwise as the player faces the board; the page turns it as a push where the click
 * lands (src/play/push.ts), so the questions say only which way it turns, read from the crank gear itself.
 */
const BOTH_WAYS: SolutionStep[] = [{ click: CRANK, times: 1 }, { click: CRANK, times: -2 }];

type Way = 'clockwise' | 'anticlockwise' | 'none';
interface Turned { way: Way; raised: Side[] }

/** A turn's difference, in degrees, folded into -180 to 180. */
const folded = (degrees: number): number => ((((degrees + 180) % 360) + 360) % 360) - 180;

/**
 * Which way the crank turned since the room was first found, and which portcullises rose, read on `sim` against a
 * fresh room; null where either is unclear (the crank between a stop and none, a portcullis between still and a stop up,
 * a stop being 60 degrees and 12 cm). The player faces the room's -z, so a turn clockwise as seen is negative about +z.
 */
function turnedSince({ sim }: { sim: Sim }): Turned | null {
  const firstFound = atStart({ sim: new Sim(sim.desc) });
  const turn = folded(turned({ sim, body: 'crank gear', axis: [0, 0, 1] }) - turned({ sim: firstFound, body: 'crank gear', axis: [0, 0, 1] }));
  let way: Way;
  if (turn <= -30) way = 'clockwise';
  else if (turn >= 30) way = 'anticlockwise';
  else if (Math.abs(turn) < 5) way = 'none';
  else return null;
  const raised: Side[] = [];
  for (const side of ['right', 'left'] as const) {
    const rise = sim.position(GATES[side])[1] - firstFound.position(GATES[side])[1];
    if (rise >= 0.06) raised.push(side);
    else if (Math.abs(rise) >= 0.015) return null;
  }
  return { way, raised };
}

/**
 * What each way of the crank raises, after a witness of `setup` then BOTH_WAYS played on `sim`: the witnessed room, now
 * one stop past its start, for the second way, and a fresh room given the setup and the first click alone for the first.
 * Keyed by the way the crank was seen to turn, not the click's sign. Null where either reading is unclear, or the two
 * clicks did not turn it opposite ways.
 */
function raisedEachWay({ sim, setup }: { sim: Sim; setup: SolutionStep[] }): Record<Way, Side[]> | null {
  const firstWay = atStart({ sim: new Sim(sim.desc) });
  play({ sim: firstWay, steps: [...setup, BOTH_WAYS[0]] });
  const first = turnedSince({ sim: firstWay }), second = turnedSince({ sim });
  if (!first || !second) return null;
  const byWay: Record<Way, Side[]> = { clockwise: [], anticlockwise: [], none: [] };
  if (first.way === 'none' && second.way === 'none') return { ...byWay, none: [...new Set([...first.raised, ...second.raised])] };
  if (first.way === second.way || first.way === 'none' || second.way === 'none') return null;
  byWay[first.way] = first.raised;
  byWay[second.way] = second.raised;
  return byWay;
}

const ROUTE = [
  'Both rise together when it turns one way',
  'One rises one way, the other the other way',
  'Only one of them can be raised at all',
  'Neither rises: the crank will not turn',
];
/** Which of ROUTE's options a gear on a pin gave, the crank turned both ways. */
const routeOption = ({ byWay }: { byWay: Record<Way, Side[]> | null }): number => {
  if (!byWay) return -1;
  const { clockwise, anticlockwise, none } = byWay;
  if (none.length) return -1;
  const turnedAtAll = clockwise.length + anticlockwise.length;
  if (turnedAtAll === 0) return 3;
  if ((clockwise.length === 2 && anticlockwise.length === 0) || (anticlockwise.length === 2 && clockwise.length === 0)) return 0;
  if (clockwise.length === 1 && anticlockwise.length === 1 && clockwise[0] !== anticlockwise[0]) return 1;
  return new Set([...clockwise, ...anticlockwise]).size === 1 ? 2 : -1;
};

/** The hue of a colour like '#6b93c9', in degrees. */
const hueOf = ({ colour }: { colour: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(colour.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'ring-of-gears',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option names the outlines, so that their being named marks none out; and both together, one at a time, or
      // one side only, so that the habit of opening both gates points at two options, and the gear questions' options
      // (both together, one each way, only one) each echo one.
      options: [
        'Raise both portcullises together, up to their outlines',
        'Raise the portcullises one at a time, each up to its outline',
        'Raise only the right portcullis, up to its outline',
        'Raise only the left portcullis, up to its outline',
      ],
      answer: 0,
      witness: 'The first view: a green outline over each portcullis; and the solve, a gear on the upper empty pin and the crank turned six stops clockwise, both portcullises rising together into their outlines, and the room ends (four actions). The crank alone raises only the right portcullis to its outline in two actions and nothing ends; with a gear on the lower pin they rise one at a time, one each way of the crank, and nothing ends. The goal is "Raise both portcullises to their outlines."',
      check: { witness: solutionOf(room), read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'drum-gear-colour',
      kind: 'perception',
      text: 'What colour are the two gears on the board that the cords run from?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view: the cords leave tan drums on two blue gears, at the board\'s left and right; the crank\'s gear is red, the bench gears yellow, the outlines green.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const palette = paletteById(sim.desc.palette);
          const hues = ['right drum', 'left drum'].map((drum) => {
            const colour = sim.desc.bodies.find((body) => body.id === drum)!.parts[0].color;
            return colour === undefined ? -1 : hueOf({ colour: colourIn({ palette, colour }) });
          });
          const options = hues.map((hue) => {
            if (hue >= 190 && hue <= 250) return 0;
            if (hue >= 0 && (hue < 20 || hue >= 340)) return 1;
            if (hue >= 35 && hue <= 70) return 2;
            return hue >= 90 && hue <= 160 ? 3 : -1;
          });
          return options[0] === options[1] ? options[0] : -1;
        },
      },
    },
    {
      id: 'crank-raises',
      kind: 'wiring',
      text: 'As first found, which portcullis does turning the crank raise?',
      options: ['The right one, not the left', 'The left one, not the right', 'Both of them, together', 'Neither of them'],
      answer: 0,
      witness: 'Turn the crank one stop clockwise, then two back (two actions): clockwise the right portcullis rises 12 cm, its drum meshing the crank; back past the start it sinks to its sill and nothing rises. The left drum meshes nothing, and its portcullis never moves.',
      check: {
        witness: BOTH_WAYS,
        read: ({ sim }) => {
          const byWay = raisedEachWay({ sim, setup: [] });
          if (!byWay) return -1;
          const { clockwise, anticlockwise, none } = byWay;
          if (clockwise.length === 2 || anticlockwise.length === 2 || none.length === 2) return 2;
          const raised = new Set([...clockwise, ...anticlockwise, ...none]);
          if (raised.size === 0) return 3;
          if (raised.size === 1) return raised.has('right') ? 0 : 1;
          return -1;
        },
      },
    },
    {
      id: 'which-way-raises',
      kind: 'hidden',
      text: 'As first found, which way of turning the crank, as you face it, raises a portcullis, if any?',
      options: ['Clockwise', 'Anticlockwise', 'Either way', 'Neither way'],
      answer: 0,
      witness: 'Turn the crank one stop clockwise, then two back (two actions): clockwise the right drum turns anticlockwise and winds its cord in, so the right portcullis rises; anticlockwise the drum pays its cord out and the portcullis stays on its sill.',
      check: {
        witness: BOTH_WAYS,
        read: ({ sim }) => {
          const byWay = raisedEachWay({ sim, setup: [] });
          if (!byWay || byWay.none.length) return -1;
          const clockwise = byWay.clockwise.length > 0, anticlockwise = byWay.anticlockwise.length > 0;
          if (clockwise && anticlockwise) return 2;
          if (clockwise) return 0;
          return anticlockwise ? 1 : 3;
        },
      },
    },
    {
      id: 'gear-bottom-pin',
      kind: 'intervention',
      text: 'If you set one of the smaller bench gears on the lower empty pin, what do the portcullises do as you turn the crank?',
      options: ROUTE,
      answer: 1,
      witness: 'Set a smaller bench gear on the lower pin (the bottom of the ring), then turn the crank one stop clockwise and two back (four actions): the gear meshes both drums, which now turn the same way, so clockwise raises the right portcullis and leaves the left down, and anticlockwise lets the right sink and raises the left.',
      check: {
        witness: ({ sim }) => [...smallGearOn({ sim, pin: PINS.bottom }), ...BOTH_WAYS],
        read: ({ sim }) => routeOption({ byWay: raisedEachWay({ sim, setup: smallGearOn({ sim, pin: PINS.bottom }) }) }),
      },
    },
    {
      id: 'gear-upper-left-pin',
      kind: 'intervention',
      text: 'If you set one of the smaller bench gears on the upper empty pin, what do the portcullises do as you turn the crank?',
      options: ROUTE,
      answer: 0,
      witness: 'Set a smaller bench gear on the upper pin (upper left, beside the crank), then turn the crank one stop clockwise and two back (four actions): the gear meshes the crank and the left drum, one mesh more than through the lower pin, so the drums turn opposite ways; clockwise raises both portcullises 12 cm together, and anticlockwise raises neither.',
      check: {
        witness: ({ sim }) => [...smallGearOn({ sim, pin: PINS.upperLeft }), ...BOTH_WAYS],
        read: ({ sim }) => routeOption({ byWay: raisedEachWay({ sim, setup: smallGearOn({ sim, pin: PINS.upperLeft }) }) }),
      },
    },
  ],
});
