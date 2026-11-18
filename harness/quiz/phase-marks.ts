//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Pusher and glass case's quiz: a crank drives a pusher along a channel to a doorway shut by a gate, and through a small
// gear and one eight times its size turns a cam whose one tooth lifts the gate for one turn of the crank in eight. The
// crux is that the first push stalls the block against the shut gate: the block must be lifted out and the crank turned
// empty (the nose runs through a slot in the gate) until the tooth is under the gate's foot. The versions set the tooth
// round the cam, so which way an empty first push lifts the gate, and what an empty anticlockwise turn does, follow it.

import { add, dot, normalize, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned, visiblyMoved } from '../quiz.ts';

/** The hue (degrees) and saturation (0 to 1, the spread of the channels) of a colour like '#e9b84a'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread };
};

/** How far the gate stands above where it rests as first found (metres): it rides on the lifter, which slides upright. */
const gateRise = ({ sim }: { sim: Sim }): number =>
  sim.position('lifter')[1] - atStart({ sim: new Sim(sim.desc) }).position('lifter')[1];

/** How high the gate must stand for the block to pass under it: the block's height, and a little more. */
const clearsBlock = ({ sim }: { sim: Sim }): number => {
  const { min, max } = atStart({ sim: new Sim(sim.desc) }).bounds('block');
  return max[1] - min[1] + 0.005;
};

/** A turn (degrees) taken as the shortest way round, so turns read a click at a time add up past half a turn. */
const unwrap = (degrees: number): number => ((((degrees + 180) % 360) + 360) % 360) - 180;

/**
 * How far the crank and the big gear (the cam's body) turn at each of so many clicks on the crank with the block lifted
 * out, in degrees about the axis pointing at the player (positive anticlockwise as the player faces them), and that
 * axis's sign along z: a fresh room, the block taken, then the clicks one at a time, each read at its rest, since a
 * whole turn reads as none at its end.
 */
function turnsOver({ desc, times }: { desc: RoomDesc; times: number }): { crank: number[]; gear: number[]; facing: number } {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ take: 'block' }] });
  // The player faces the bench along z from its spawn, on the side the spawn stands.
  const facing = Math.sign(desc.spawn.at[1] - sim.position('cam')[2]);
  const axis: [number, number, number] = [0, 0, facing];
  const angles = () => ({ crank: turned({ sim, body: 'crank', axis }), gear: turned({ sim, body: 'cam', axis }) });
  let last = angles();
  const steps = { crank: [] as number[], gear: [] as number[] };
  for (let click = 0; click < Math.abs(times); click++) {
    play({ sim, steps: [{ click: 'crank', times: Math.sign(times) }] });
    const now = angles();
    steps.crank.push(unwrap(now.crank - last.crank));
    steps.gear.push(unwrap(now.gear - last.gear));
    last = now;
  }
  return { ...steps, facing };
}

const sum = (values: number[]): number => values.reduce((total, value) => total + value, 0);

/** Where the crank's handle is, on the near end of its shaft, as the room is now. */
const crankSpot = ({ sim }: { sim: Sim }): Vec3 => {
  const crank = sim.handle('crank');
  return add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
};

/** The line of sight from where the player first stands (the room's spawn, at eye height) to the crank's handle, as a
 * unit vector. */
const sightToCrank = ({ sim }: { sim: Sim }): Vec3 => {
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  return normalize(sub(crankSpot({ sim }), eye));
};

/**
 * The way of a click on the crank, in Sim.click's terms (1, the handle's own way, or -1), that turns it clockwise as the
 * player sees it from where it first stands, face on to it: by the crank's spin for a click by the handle's way
 * (Sim.clickMotion, at its handle) on a fresh room against the line of sight, a turn right-handed about which is
 * clockwise as seen (src/play/push.ts). The other way, anticlockwiseWay, turns it anticlockwise as seen.
 */
function clockwiseWay({ sim }: { sim: Sim }): 1 | -1 {
  const start = atStart({ sim: new Sim(sim.desc) });
  const spin = start.clickMotion({ handleId: start.handle('crank').id, at: crankSpot({ sim: start }) })?.spin;
  if (!spin) throw new Error('the crank has no turn to read');
  const along = dot(normalize(spin), sightToCrank({ sim: start }));
  // Face on, as push.ts's clockwise rule asks, or its way would not be plain to see.
  if (Math.abs(along) < TURN_SQUARE) throw new Error('the crank is not seen face on from the start');
  return along > 0 ? 1 : -1;
}

/** The way of a click on the crank that turns it anticlockwise as the player first faces it: clockwiseWay's other. */
const anticlockwiseWay = ({ sim }: { sim: Sim }): 1 | -1 => (clockwiseWay({ sim }) === 1 ? -1 : 1);

/**
 * Which way along the bench (the sign of x) the top of the big gear moves over the push (the first four clicks of a
 * turn) and over the return (the last four), or 0 where it barely turns: a gear turning anticlockwise as the player
 * faces it moves its top to the player's left, and the player's right is +x facing the bench from +z. With how far the
 * crank turned over the eight clicks (degrees, positive anticlockwise as the player faces it).
 */
function gearTopWay({ desc, way }: { desc: RoomDesc; way: 1 | -1 }): { pushTop: number; returnTop: number; crankTurn: number } {
  const { crank, gear, facing } = turnsOver({ desc, times: 8 * way });
  const topOver = (turn: number) => (Math.abs(turn) < SEEN.degrees ? 0 : -Math.sign(turn) * facing);
  return { pushTop: topOver(sum(gear.slice(0, 4))), returnTop: topOver(sum(gear.slice(4))), crankTurn: sum(crank) };
}

/** Where along the bench (x) the gate's face stands: where the block's front stops when pushed as first found, two
 * clicks of the crank. */
function gateFace({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ click: 'crank', times: 2 }] });
  return sim.bounds('block').max[0];
}

/** The highest the gate stood over clicks on the crank with the block lifted out (metres above its rest), read at each
 * click's rest on a fresh room: the gate rises and falls over many clicks, so a frame at each shows its highest. */
function highestGate({ desc, times }: { desc: RoomDesc; times: number }): number {
  const sim = atStart({ sim: new Sim(desc) });
  play({ sim, steps: [{ take: 'block' }] });
  let most = gateRise({ sim });
  for (let click = 0; click < Math.abs(times); click++) {
    play({ sim, steps: [{ click: 'crank', times: Math.sign(times) }] });
    most = Math.max(most, gateRise({ sim }));
  }
  return most;
}

/**
 * The highest the gate stood (metres above its rest as first found) as the pusher first went out each way with the block
 * lifted out, read at each stop over first-push-way's witness on a fresh room: four clicks the `first` way (1, the
 * handle's own way, or -1), the pusher out and the crank at its first four stops that way, then eight the other way,
 * back through the start (still on the first side of it for four) and out to its first four stops the other way.
 */
function firstPushRise({ desc, first }: { desc: RoomDesc; first: 1 | -1 }): { first: number; other: number } {
  const sim = atStart({ sim: new Sim(desc) });
  const rest = sim.position('lifter')[1];
  play({ sim, steps: [{ take: 'block' }] });
  const rise = { first: 0, other: 0 };
  for (let click = 1; click <= 4; click++) {
    play({ sim, steps: [{ click: 'crank', times: first }] });
    rise.first = Math.max(rise.first, sim.position('lifter')[1] - rest);
  }
  for (let click = 1; click <= 8; click++) {
    play({ sim, steps: [{ click: 'crank', times: -first }] });
    if (click > 4) rise.other = Math.max(rise.other, sim.position('lifter')[1] - rest);
  }
  return rise;
}

/** One full turn of the crank (eight stops) with the block lifted out: three actions. */
const emptyTurn = ({ way }: { way: 1 | -1 }): SolutionStep[] => [{ take: 'block' }, { click: 'crank', times: 8 * way }];

// What the gate does over one empty turn, as a frame at each stop shows it.
const GATE = [
  'It stays down all through the turn',
  'It rises, and is up when the turn ends',
  'It rises, but is down again when the turn ends',
  'It rises a little, never as high as the block',
];
const gateOption = ({ sim, way }: { sim: Sim; way: 1 | -1 }): number => {
  const most = highestGate({ desc: sim.desc, times: 8 * way }), end = gateRise({ sim }), up = clearsBlock({ sim });
  if (most < SEEN.metres) return 0;
  if (end >= up) return 1;
  if (most >= up) return end < SEEN.metres ? 2 : -1;
  return 3;
};

/** Which way to work the crank so that the gate stays down over a push with the block lifted out, as the room is set:
 * tried on a fresh room, left clicks first. */
function wayGateStaysDown({ desc }: { desc: RoomDesc }): 1 | -1 {
  for (const way of [1, -1] as const) {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: [{ take: 'block' }, { click: 'crank', times: 4 * way }] });
    if (gateRise({ sim }) < 0.01) return way;
  }
  throw new Error('the gate rises over a push either way');
}

export default defineQuiz({
  room: 'phase-marks',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The four pair off evenly: into or through the doorway, or up to the gate; onto an outline, or lifting the gate.
      // Two options putting the outline in the case would let nose-reach's doorway beyond the gate pick the right one.
      options: [
        'Push the block through the doorway onto its outline in the case',
        'Push the block up against the gate so that it slides the gate up',
        'Push the block into the doorway so that it props the gate up',
        'Push the block up to the gate, onto its outline in the channel',
      ],
      answer: 0,
      witness: 'The solve: the block lifted out, the crank turned empty until the gate stands up with the pusher drawn back, the block set back in front of the pusher and pushed under the gate onto the green outline on the glass case\'s floor. The goal is "Push the block through the doorway onto its outline."',
    },
    {
      id: 'block-colour',
      kind: 'perception',
      text: 'What colour is the block in the channel?',
      options: ['Yellow', 'Red', 'Blue', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: a yellow block in the channel between the red pusher and the blue gate (palette accent #e9b84a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'block')?.parts[0]?.color;
          if (colour === undefined) return -1;
          const { hue, saturation } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (saturation < 0.15) return -1;
          if (hue >= 35 && hue < 70) return 0;
          if (hue >= 340 || hue < 15) return 1;
          if (hue >= 190 && hue < 250) return 2;
          return hue >= 90 && hue < 170 ? 3 : -1;
        },
      },
    },
    {
      id: 'gear-per-turn',
      kind: 'wiring',
      text: 'How far round does the big gear turn for each full turn of the crank?',
      options: ['Half a turn', 'A third of a turn', 'A quarter of a turn', 'An eighth of a turn'],
      answer: 3,
      witness: 'Take the block out and click the crank eight stops, one full turn (three actions): the big gear, and the cam in front of it, turn an eighth of a turn (45 degrees), its 80 teeth to the small gear\'s 10.',
      check: {
        witness: emptyTurn({ way: 1 }),
        read: ({ sim }) => {
          const turns = turnsOver({ desc: sim.desc, times: 8 });
          const crank = sum(turns.crank), share = Math.abs(sum(turns.gear) / crank);
          if (Math.abs(Math.abs(crank) - 360) > 10) return -1;
          if (Math.abs(share - 1 / 2) < 0.04) return 0;
          if (Math.abs(share - 1 / 3) < 0.04) return 1;
          if (Math.abs(share - 1 / 4) < 0.04) return 2;
          return Math.abs(share - 1 / 8) < 0.04 ? 3 : -1;
        },
      },
    },
    {
      id: 'gear-top-way',
      kind: 'wiring',
      // Asked of a clockwise turn: of the other way, "its top goes the way the pusher goes" (towards the case) would
      // pick the right option.
      text: 'When you turn the crank clockwise as you face it, which way does the top of the big gear move?',
      options: [
        'Towards the glass case, all through the turn',
        'Towards the crank, all through the turn',
        'Towards the case as the pusher goes out, then back',
        'Towards the crank as the pusher goes out, then back',
      ],
      answer: 1,
      witness: 'Take the block out and turn the crank eight stops clockwise as you face it (three actions): the big gear turns anticlockwise as the player faces the bench, its top towards the crank at every stop, an eighth of a turn in all, and the cam in front of it with it, though the pusher goes out towards the case and back. (As first found, a clockwise turn turns it the same way, 6 degrees, before the block stalls the crank.) Clockwise is the handle\'s way reversed (-1), checked in the simulator: for +1 the crank\'s spin (Sim.clickMotion at its handle) points back along the line of sight from the spawn\'s eye (cos -0.65, face on), so anticlockwise as seen, and the read finds the crank turned a whole turn clockwise as the player faces it. Turned anticlockwise, the gear\'s top goes towards the case.',
      check: {
        witness: ({ sim }) => emptyTurn({ way: clockwiseWay({ sim }) }),
        read: ({ sim }) => {
          const { pushTop, returnTop, crankTurn } = gearTopWay({ desc: sim.desc, way: clockwiseWay({ sim }) });
          // The crank turned a whole turn clockwise as the player faces it (negative in turnsOver's terms).
          if (Math.abs(crankTurn + 360) > 10) return -1;
          const fresh = atStart({ sim: new Sim(sim.desc) });
          // Along the bench (x): the case lies the way the pusher pushes, the crank the other side of the big gear.
          const towardsCase = Math.sign(fresh.position('block')[0] - fresh.position('pusher')[0]);
          const towardsCrank = Math.sign(fresh.position('crank')[0] - fresh.position('cam')[0]);
          if (towardsCase === towardsCrank || !pushTop || !returnTop) return -1;
          if (pushTop === returnTop) return pushTop === towardsCase ? 0 : 1;
          return pushTop === towardsCase ? 2 : 3;
        },
      },
    },
    {
      id: 'nose-reach',
      kind: 'hidden',
      text: 'With the block lifted out and the gate down, how far does the pusher\'s nose reach as you crank?',
      options: [
        'Through the gate and on into the doorway',
        'Up to the gate\'s face, where it is held',
        'Just short of the gate, and no further',
        'Under the gate, pushing it up as it goes',
      ],
      answer: 0,
      witness: 'Take the block out and click the crank four stops to the full push (two actions), the way that leaves the gate down (either in v0, right in v1, left in v2, where the other way brings the cam\'s tooth up): the pusher\'s narrow nose runs on through the slot in the gate\'s foot, 8 cm past the face the block stops against, and lifts the flap behind the doorway, the gate never moving.',
      check: {
        witness: ({ sim }) => [{ take: 'block' }, { click: 'crank', times: 4 * wayGateStaysDown({ desc: sim.desc }) }],
        read: ({ sim, motion }) => {
          if (!visiblyMoved({ motion, body: 'pusher' })) return -1;
          if (gateRise({ sim }) >= 0.01) return 3;
          const tip = sim.bounds('pusher').max[0], face = gateFace({ desc: sim.desc });
          if (tip >= face + SEEN.metres) return 0;
          return tip > face - SEEN.metres ? 1 : 2;
        },
      },
    },
    {
      id: 'empty-turn-left',
      kind: 'intervention',
      text: 'If you lift the block out, then turn the crank one full turn anticlockwise as you face it, what does the gate do?',
      options: GATE,
      answer: [0, 1, 0],
      witness: 'Take the block and turn the crank eight stops anticlockwise as you face it (three actions; the handle\'s own way, +1, checked in the simulator: the crank\'s spin for +1, Sim.clickMotion at its handle, points back along the line of sight from the spawn\'s eye, cos -0.65, face on, so anticlockwise as seen, and the read finds the crank a whole turn round that way). In v1 the cam\'s tooth, up towards the crank, comes up under the foot: the gate starts up at the second stop and stands at full height (10.5 cm) from the sixth, the pusher drawn back. In v0 (the tooth down, four turns off) and v2 (up the other side, turned away) it never moves.',
      check: {
        witness: ({ sim }) => emptyTurn({ way: anticlockwiseWay({ sim }) }),
        read: ({ sim }) => {
          const anticlockwise = anticlockwiseWay({ sim });
          // A whole turn of the crank the way the question names: its joint (which counts whole turns) a turn on that way.
          const crankJoint = sim.handle('crank').joint;
          const crankTurn = sim.jointPosition(crankJoint) - atStart({ sim: new Sim(sim.desc) }).jointPosition(crankJoint);
          if (Math.abs(crankTurn - anticlockwise * 2 * Math.PI) > 0.2) return -1;
          return gateOption({ sim, way: anticlockwise });
        },
      },
    },
    {
      // Both ways in one question: asked a way a question, as a pair, the pair would say that the ways differ,
      // and so that the "backward" one leaves the gate down, which is right for both in v0.
      id: 'first-push-way',
      kind: 'hidden',
      text: 'With the block lifted out, which way of turning the crank, as you face it, starts the gate rising as the pusher first goes out?',
      options: [
        'Anticlockwise, but not clockwise',
        'Clockwise, but not anticlockwise',
        'Clockwise and anticlockwise alike',
        'Neither clockwise nor anticlockwise',
      ],
      answer: [3, 0, 1],
      witness: 'Take the block out, turn the crank four stops anticlockwise as you face it, the pusher out to the gate, then eight clockwise, back through the start and out the other way (four actions). In v1 the gate starts up at the second anticlockwise stop and stands 6 cm up at the fourth, and stays down turned clockwise; v2 is the mirror; in v0 (the tooth hanging down, four turns off either way) it never moves. Anticlockwise is the handle\'s own way (+1), checked in the simulator: the crank\'s spin for +1 (Sim.clickMotion at its handle) points back along the line of sight from the spawn\'s eye (cos -0.65, face on), and the read names each way by it.',
      check: {
        witness: ({ sim }) => {
          const anticlockwise = anticlockwiseWay({ sim });
          return [{ take: 'block' }, { click: 'crank', times: 4 * anticlockwise }, { click: 'crank', times: -8 * anticlockwise }];
        },
        read: ({ sim }) => {
          const { first, other } = firstPushRise({ desc: sim.desc, first: anticlockwiseWay({ sim }) });
          // Up by SEEN or more lifts it; under a centimetre leaves it down; between is neither, and fails the check.
          const lifts = (rise: number): boolean | null => (rise >= SEEN.metres ? true : rise < 0.01 ? false : null);
          const byAnticlockwise = lifts(first), byClockwise = lifts(other);
          if (byAnticlockwise === null || byClockwise === null) return -1;
          if (byAnticlockwise && byClockwise) return 2;
          if (byAnticlockwise) return 0;
          return byClockwise ? 1 : 3;
        },
      },
    },
  ],
});
