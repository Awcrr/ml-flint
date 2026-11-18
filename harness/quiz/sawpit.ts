//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sawpit's quiz: a sawyer's shed where the robot reaches only an arm's length, a key ring in a box on a post across a
// railed pit, a chute under the box down to the rail, and on the walls a boat hook, a rake, a broom, a mop and a
// curtain rod. The crux is making the tool: the boat hook alone is too short and the rake too wide for the box's mouth,
// but set into the brass ferrule at one pole's end the boat hook makes one long hook, whose pull draws the ring off its
// nail to slide down the chute. The versions change which pole ends in brass (the broom, the mop, the curtain rod), so
// which pole takes the boat hook follows the version; the rest is the same in all three.

import { Sim } from '../../src/core/sim.ts';
import { length, sub, type Vec3 } from '../../src/core/math.ts';
import { trig } from '../../src/core/exact-math.ts';
import { replay, strokeEye } from '../../src/core/replay.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SEEN, atStart, defineQuiz, type Motion } from '../quiz.ts';

/** The deck's top, the shed's floor round the pit (the room's DECK). */
const DECK = 0.96;
/** Where the robot stands to take the boat hook off its pegs on the right wall, and the rake off its pegs on the left. */
const BY_HOOK: [number, number] = [2.95, 1.3];
const BY_RAKE: [number, number] = [-2.85, 0.4];
/** Where the room's solution stands at the rail to hook the ring, and where it aims: through the ring's hole, at the
 * key box's back board (the room's STAND and AIM). */
const STAND: [number, number] = [0, -0.58];
const AIM: Vec3 = [0, 2.441, -3.9];

/** The three poles in their loops, and for each where the robot stands beside it and how far along it, from its head,
 * its end nearer the pit lies: the boat hook's grip there is 1.39 m along the pole (the room's SEAT_ON_POLE). */
const POLES = ['broom', 'mop', 'curtain rod'] as const;
type Pole = (typeof POLES)[number];
const BESIDE: Record<Pole, [number, number]> = { broom: [-2.85, 0.75], mop: [-2.85, 0.05], 'curtain rod': [2.95, -0.5] };
const SEAT_ON_POLE = 1.39;

/** The pole's end nearer the pit, where a ferrule takes the boat hook, as the room first lays it (each lies along z, its
 * head toward the steps). */
const poleEnd = ({ sim, pole }: { sim: Sim; pole: Pole }): Vec3 => {
  const [x, y, z] = sim.position(pole);
  return [x, y, z - SEAT_ON_POLE];
};

/** The boat hook taken off its pegs and set at a pole's end nearer the pit. */
const hookAtEnd = ({ sim, pole }: { sim: Sim; pole: Pole }): SolutionStep[] =>
  [{ walk: BESIDE[pole] }, { put: 'boat hook', at: poleEnd({ sim, pole }) }];

/** The pole the boat hook is set into now, joined to it as one tool, or null. */
const poleTakingHook = ({ sim }: { sim: Sim }): Pole | null =>
  POLES.find((pole) => sim.joinedTo({ tool: pole }).some((piece) => piece.id === 'boat hook')) ?? null;

/** Where the key ring is, as a frame shows it: still on its nail, in the hand, down on the pit's floor, at the chute's
 * low end by the rail (the room's CHUTE_LOW, x 0.7 and z -1.03), on the far deck beyond the pit, or somewhere else. */
type RingPlace = 'nail' | 'hand' | 'pit floor' | 'by the rail' | 'far deck' | 'elsewhere';
function ringPlace({ sim }: { sim: Sim }): RingPlace {
  const ring = sim.position('key ring');
  const start = atStart({ sim: new Sim(sim.desc) }).position('key ring');
  if (sim.inHand({ body: 'key ring' })) return 'hand';
  if (length(sub(ring, start)) < SEEN.metres) return 'nail';
  if (ring[1] < DECK - 0.3) return 'pit floor';
  if (ring[2] > -1.6 && Math.abs(ring[0] - 0.7) < 0.4) return 'by the rail';
  if (ring[2] < -3.9 && ring[1] < DECK + 0.3) return 'far deck';
  return 'elsewhere';
}

/** A tool taken from beside its pegs, carried to the rail, and pulled with at the key ring: two actions. */
const pullAtRing = ({ tool, from }: { tool: string; from: [number, number] }): SolutionStep[] =>
  [{ walk: from }, { take: tool }, { walk: STAND }, { hook: tool, stand: STAND, at: AIM }];

/**
 * Whether the player would be refused a stroke of the carried tool from the rail at the key ring as too far to reach,
 * by the page's own rule (Player.outOfReach, src/play/player.ts): the point aimed at lies further from the hand than the
 * tool's tip gets, with nothing met on the way out. The simulator itself makes such a stroke (it touches nothing), so a
 * witness played on it is never refused as too far; this says what the player's screen would say.
 */
function strokeTooFar({ sim }: { sim: Sim }): boolean {
  const tool = sim.held();
  if (!tool || !sim.tools) return false;
  const eye = strokeEye({ sim, stand: STAND });
  const { from, dir } = sim.tools.line(eye, trig.atan2(eye[0] - AIM[0], eye[2] - AIM[2]), AIM);
  return length(sub(AIM, from)) > sim.tools.tipReach({ id: tool, long: false }) && !sim.tools.meets({ id: tool, from, dir, long: false });
}

/**
 * How far toward the back of the shed the tool's far end comes over a pull at the ring, against the key box's front (its
 * cheeks' and roof's front edge): on a fresh room, the same moves, the stroke watched step by step for 4 s, as a play's
 * frames follow it. The gap, in metres: about 0 for a tool stopped at the box's front, more for one that falls short.
 */
function shortOfBox({ desc, tool, from }: { desc: RoomDesc; tool: string; from: [number, number] }): number {
  const sim = atStart({ sim: new Sim(desc) });
  replay(sim, [{ walk: from }, { take: tool }, { walk: STAND }]);
  const boxFront = sim.bounds('key box').max[2];
  const eye = strokeEye({ sim, stand: STAND });
  const line = sim.tools!.line(eye, trig.atan2(eye[0] - AIM[0], eye[2] - AIM[2]), AIM);
  if (!sim.stroke('pull', line.from, line.dir, false).ok) return Infinity;
  const struckAt = sim.time;
  let furthest = Infinity;
  while (sim.time - struckAt < 4) {
    sim.step();
    furthest = Math.min(furthest, sim.bounds(tool).min[2]);
  }
  return furthest - boxFront;
}

// What a pull with the rake at the key ring from the rail does, as how far it gets. The other questions say the boat
// hook goes into a pole's end, which tells a reader the rake is not what reaches the ring, so three options are ways it
// might fail. No option names the key box, nor does any question: told the ring is in a box, a reader takes a rake's
// head for too wide to go in, and so picks the right one from the words.
const RAKE_AT_RING = [
  'It is too short to get as far as the ring',
  'It is stopped before it gets to the ring',
  'It gets to the ring but slides past it',
  'It gets to the ring and pulls it off',
];
/** Which of RAKE_AT_RING's options a pull left: the ring moved, or not, and then the stroke refused as too far by the
 * page or the head short of the key box's front by more than 10 cm, from 5 cm short of its front to 25 cm inside it,
 * or 30 cm or more inside, near the ring's front (35 cm in). */
const rakeOption = ({ sim, motion }: { sim: Sim; motion: Motion }): number => {
  if (motion.get('key ring')!.metres >= SEEN.metres) return 3;
  if (strokeTooFar({ sim })) return 0;
  const gap = shortOfBox({ desc: sim.desc, tool: 'rake', from: BY_RAKE });
  if (gap > 0.1) return 0;
  if (gap <= 0.05 && gap >= -0.25) return 1;
  return gap < -0.3 ? 2 : -1;
};

/** Where the window is, as the player first faces (the room's spawn): in the wall on the left (0, 1) or on the right
 * (2, 3), near the pit (0, 2) or near the door (1, 3). It is in a side wall if thin across x, told left or right by the
 * side of the first look its middle lies on, undecided within half a metre of the line; and near the pit or the door
 * by its middle's distance across the floor to the rail and to the door, near the one less than half as far as the
 * other. Otherwise undecided. */
function windowPlace({ sim }: { sim: Sim }): number {
  const { at: [standX, standZ], look } = sim.desc.spawn;
  const facing = length([look[0] - standX, 0, look[2] - standZ]);
  const forward = [(look[0] - standX) / facing, (look[2] - standZ) / facing];
  const right = [-forward[1], forward[0]];
  const { min, max } = sim.bounds('window');
  if (max[0] - min[0] >= max[2] - min[2]) return -1;
  const middle = [(min[0] + max[0]) / 2, (min[2] + max[2]) / 2];
  const side = (middle[0] - standX) * right[0] + (middle[1] - standZ) * right[1];
  if (Math.abs(side) <= 0.5) return -1;
  const outside = ({ value, low, high }: { value: number; low: number; high: number }): number =>
    Math.max(low - value, 0, value - high);
  const across = ({ id }: { id: string }): number => {
    const box = sim.bounds(id);
    return length([
      outside({ value: middle[0], low: box.min[0], high: box.max[0] }), 0,
      outside({ value: middle[1], low: box.min[2], high: box.max[2] }),
    ]);
  };
  const toPit = across({ id: 'rail' }), toDoor = across({ id: 'door' });
  const near = toPit < toDoor / 2 ? 0 : toDoor < toPit / 2 ? 1 : -1;
  if (near < 0) return -1;
  return (side > 0 ? 2 : 0) + near;
}

export default defineQuiz({
  room: 'sawpit',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Each a place keys are kept or used, and only one "by the door", so that neither where keys go nor the door
      // picks one out.
      options: [
        'Get the key ring into the tray by the door',
        'Get the key ring\'s key into the door\'s lock',
        'Get the key ring off its nail and into your hand',
        'Get the key ring onto the pegs by the window',
      ],
      answer: 0,
      witness: 'The solve: the ring set in the tray on the crate by the door, and the room is solved. The goal is "Get the key ring into the tray by the door."',
    },
    {
      // Not the rail's bars: a rail's top and middle bar is what a reader expects of any rail. Every option a side wall:
      // the rod over the window has a pit end (another question says so), which tells a reader it is in one.
      id: 'window-wall',
      kind: 'perception',
      text: 'Facing as you start, where is the window?',
      options: [
        'In the wall on your left, near the pit',
        'In the wall on your left, near the door',
        'In the wall on your right, near the pit',
        'In the wall on your right, near the door',
      ],
      answer: 2,
      witness: 'The first view, in every version: the window, four panes under the curtain rod, is in the right-hand wall, ahead and to the right, beside the end of the pit\'s rail.',
      check: { witness: [], read: windowPlace },
    },
    {
      id: 'which-pole-takes-hook',
      kind: 'hidden',
      text: 'Into the end of which of these will the boat hook go?',
      options: ['The broom', 'The mop', 'The rod over the window', 'None of them'],
      answer: [0, 1, 2],
      witness: 'Take the boat hook off its pegs and set it at the end nearer the pit of the broom, the mop and the curtain rod in turn (four actions at most): it goes in only where the pole ends in a brass ferrule, the broom in v0, the mop in v1, the curtain rod in v2; at a plain end the player is told "It goes only in its place".',
      check: {
        witness: ({ sim }) => [{ walk: BY_HOOK }, { take: 'boat hook' }, ...POLES.flatMap((pole) => hookAtEnd({ sim, pole }))],
        tolerant: true,
        read: ({ sim }) => {
          const pole = poleTakingHook({ sim });
          if (pole === null) return sim.held() === 'boat hook' ? 3 : -1;
          return POLES.indexOf(pole);
        },
      },
    },
    {
      id: 'hook-at-rod-end',
      kind: 'intervention',
      text: 'If you take the boat hook and set it at the pit end of the rod over the window, what happens?',
      options: [
        'It goes into the rod\'s end and stays',
        'It will not go in; it stays in your hand',
        'It hangs from the rod by its iron hook',
        'It drops to the deck below the window',
      ],
      answer: [1, 1, 0],
      witness: 'Take the boat hook and set it at the curtain rod\'s end nearer the pit (two actions): in v2 that end is the brass ferrule and the boat hook goes in, one with the rod; in v0 and v1 it ends in a dark wooden ball and the put is refused, "It goes only in its place", the hook still in the hand.',
      check: {
        witness: ({ sim }) => [{ walk: BY_HOOK }, { take: 'boat hook' }, ...hookAtEnd({ sim, pole: 'curtain rod' })],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(3)) return sim.held() === 'boat hook' ? 1 : -1;
          if (poleTakingHook({ sim }) === 'curtain rod') return 0;
          return sim.position('boat hook')[1] < DECK + 0.2 ? 3 : -1;
        },
      },
    },
    {
      id: 'rake-at-ring',
      kind: 'intervention',
      text: 'If you take the rake to the rail and pull with it at the key ring on the post, what happens?',
      options: RAKE_AT_RING,
      answer: 1,
      witness: 'Take the rake off its pegs on the left wall, walk to the rail in front of the ring and pull at it (two actions): the rake is long enough, and not refused as too far, but its head, 44 cm across, stops on the front of the key box the ring hangs in, whose mouth is 28 cm, before it gets to the ring, and the ring never moves.',
      check: {
        witness: pullAtRing({ tool: 'rake', from: BY_RAKE }),
        read: rakeOption,
      },
    },
    {
      id: 'ring-comes-to-rest',
      kind: 'hidden',
      text: 'Once the key ring comes off its nail, where does it come to rest?',
      // No option names the key box, nor a hook: no question names the box, which would tell the rake's question.
      options: [
        'Near the rail, at your side of the pit',
        'On the floor of the pit, below the post',
        'Caught on the tool that drew it off',
        'On the far deck, beside the post',
      ],
      answer: 0,
      witness: 'The solution\'s first moves (four actions): the boat hook set into the brass ferrule, that pole taken, and a pull through the ring from the rail. The hook lifts the ring off its nail and out of the box, where it drops into the chute beneath and slides to the chute\'s low end, just past the rail and in reach.',
      check: {
        // The pole that ends in brass, as the room has it: the one its ferrule seat is on.
        witness: ({ sim }) => {
          const pole = sim.desc.seats.find((seat) => seat.id === 'ferrule')!.body as Pole;
          return [
            { walk: BY_HOOK }, { take: 'boat hook' }, ...hookAtEnd({ sim, pole }),
            { take: pole }, { walk: STAND }, { hook: pole, stand: STAND, at: AIM },
          ];
        },
        read: ({ sim }) => {
          const place = ringPlace({ sim });
          if (place === 'by the rail') return 0;
          if (place === 'pit floor') return 1;
          return place === 'far deck' ? 3 : -1;
        },
      },
    },
  ],
});
