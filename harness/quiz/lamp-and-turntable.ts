//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and turntables' quiz: a lamp shines into a small mirror on a turntable of its own, three mirrors on cranked
// turntables relay the beam round a stone pillar towards a grey disc hidden behind it, and an empty turntable, a tall
// mirror and a shaving glass over a shelf on the back wall stand by. The crux is subtraction: the shaving glass hangs on
// one stage's line beyond the mirror that stage feeds, so only that mirror lifted away lights the disc. The versions
// change which mirror is in the way, so which must go, and which the solved beam still meets, follow the version.

import { solutionOf } from '../../src/core/builder.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { paletteById } from '../../src/view/style.ts';
import room from '../../src/rooms/lamp-and-turntable.ts';
import { atStart, defineQuiz, goalHolds, play } from '../quiz.ts';

/** The three mirrors that lift off, each with the turntable it stands on as first found, named as the first view shows
 * them: the one in front of the crates (left of the middle), the one in front of the pillar, and the one furthest back. */
const RELAY = [
  { mirror: 'first mirror', turntable: 'first turntable' },
  { mirror: 'second mirror', turntable: 'second turntable' },
  { mirror: 'third mirror', turntable: 'third turntable' },
];
const RELAY_MIRRORS = RELAY.map(({ mirror }) => mirror);
/** The turntable nearest the player as first found, with the small mirror the lamp shines into built on. */
const LAMP_TURNTABLE = 'lamp turntable';
/** Every turntable in the room: the lamp's, the three that hold a mirror as first found, and the empty one. */
const TURNTABLES = [LAMP_TURNTABLE, ...RELAY.map(({ turntable }) => turntable), 'spare turntable'];

/** What the lamp's beam meets, in order: at each bend and at its end, the body there (null for a wall, the floor or the
 * ceiling), and where. The room has one lamp and no splitter, so one beam. */
function beamMeets({ sim }: { sim: Sim }): { body: string | null; at: [number, number, number] }[] {
  const path = sim.beams[0];
  const met: { body: string | null; at: [number, number, number] }[] = [];
  for (let index = 0; index + 1 < path.length; index++) {
    const from = path[index], to = path[index + 1];
    const run = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const runLength = Math.hypot(run[0], run[1], run[2]);
    const dir: [number, number, number] = [run[0] / runLength, run[1] / runLength, run[2] / runLength];
    // From just past the bend, so the ray does not find the mirror it leaves.
    const start: [number, number, number] = [from[0] + dir[0] * 1e-3, from[1] + dir[1] * 1e-3, from[2] + dir[2] * 1e-3];
    const hit = sim.firstHitAlong({ from: start, dir, max: runLength + 0.01 });
    met.push({ body: hit?.body ?? null, at: [to[0], to[1], to[2]] });
  }
  return met;
}

/** Whether a body is one of the two stacks of crates: the fixed bodies a metre tall or more, but for the pillar. */
const isCrate = ({ sim, body }: { sim: Sim; body: string | null }): boolean => {
  if (body === null || body === 'pillar') return false;
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found?.fixed) return false;
  const { min, max } = sim.bounds(body);
  return max[1] - min[1] >= 1;
};

/** The mirror standing on a turntable now, whichever of the three it is, or undefined where the turntable is empty. */
const mirrorOn = ({ sim, turntable }: { sim: Sim; turntable: string }): string | undefined => {
  const table = sim.position(turntable);
  return RELAY_MIRRORS.find((mirror) => {
    const at = sim.position(mirror);
    return sim.held() !== mirror && Math.hypot(at[0] - table[0], at[2] - table[2]) <= 0.05;
  });
};

/** The room's walls, as half its width and depth: the player first faces the back wall (-z), the left wall at -x. */
const wallsOf = ({ sim }: { sim: Sim }) => ({ halfWidth: sim.desc.size[0] / 2, halfDepth: sim.desc.size[2] / 2 });

/** The moves that solve this room: of the room's own solutions, one for each version, the one that lights the disc
 * here, played on a fresh room. */
const solving = new WeakMap<RoomDesc, SolutionStep[]>();
function solutionHere({ sim }: { sim: Sim }): SolutionStep[] {
  const known = solving.get(sim.desc);
  if (known) return known;
  for (let variant = 0; variant < (room.variants?.length ?? 1); variant++) {
    const steps = solutionOf(room, variant);
    const trial = atStart({ sim: new Sim(sim.desc) });
    play({ sim: trial, steps });
    if (goalHolds({ sim: trial })) { solving.set(sim.desc, steps); return steps; }
  }
  throw new Error('none of the room\'s solutions solves this room');
}

/** The hue (degrees), lightness (0 to 1) and chroma (0 to 1, none for a grey) of a colour like '#3f8fc4'. */
function hueOf({ color }: { color: string }): { hue: number; lightness: number; chroma: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most, chroma: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2, chroma: spread };
}

export default defineQuiz({
  room: 'lamp-and-turntable',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two of the four bring the beam onto the disc, so that reading the disc hidden behind the pillar as the target (a
      // light puzzle's habit) does not pick one out; the other way there uses the tall mirror, the spare the room offers.
      // The disc is not called grey, which would say the turntables are not (the perception question).
      options: [
        'Send the beam onto the disc behind the pillar',
        'Send the beam off the tall mirror onto the disc behind the pillar',
        'Send the beam onto the tall mirror\'s glass on the right',
        'Send the beam back onto the lamp that throws it',
      ],
      answer: 0,
      witness: 'The solve (three actions): the mirror in the way lifted onto the empty turntable, the stage before it clicked three times; the beam meets the shaving glass, which throws it along the back wall onto the disc behind the pillar, the disc lights and the room is solved, the tall mirror untouched (its glass stands above the beam, so no beam ever meets it). The goal is "Light the target behind the pillar."',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!(goalHolds({ sim }) && sim.lit('target'))) return -1;
          return beamMeets({ sim }).some(({ body }) => body === 'tall mirror') ? 1 : 0;
        },
      },
    },
    {
      id: 'turntable-colour',
      kind: 'perception',
      text: 'What colour are the turntables on the floor?',
      options: ['Blue', 'Brass yellow', 'Red', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: five round turntables on the floor, each with a crank on a post, all blue (the harbour palette\'s worked colour, #3f8fc4).',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The turntable's disc is given no colour of its own, so it is drawn in the palette's colour for worked parts.
          const disc = sim.desc.bodies.find((body) => body.id === 'first turntable')!.parts[0];
          const color = disc.color === undefined ? paletteById(sim.desc.palette).worked : null;
          if (color === null) return -1;
          const { hue, lightness, chroma } = hueOf({ color });
          // A colour of little chroma is a grey, whatever its hue.
          if (chroma < 0.15) return 3;
          if (hue >= 190 && hue <= 250 && lightness < 0.8) return 0;
          if (hue >= 40 && hue <= 60) return 1;
          return hue <= 15 || hue >= 345 ? 2 : -1;
        },
      },
    },
    {
      id: 'small-mirror-click',
      kind: 'wiring',
      text: 'What does clicking the small mirror the lamp shines into do?',
      // Three of the four turn turntables, so that a room of turntables does not pick out the one where a click turns
      // its own; they differ in what else turns with it.
      options: [
        'It turns its own turntable, the others staying still',
        'It turns its turntable and the one in front of the crates',
        'It turns every turntable in the room a stop together',
        'It lifts off its turntable into your hands',
      ],
      answer: 0,
      witness: 'Shift-click the small mirror (one action, five stops): it is built onto the turntable nearest you, no piece to take, and lights white under the crosshair as a worked part does, so the click works that turntable: turntable and mirror turn five degrees together, no other turntable stirs (under a tenth of a degree), and the beam leaving the mirror swings ten, off the mirror in front of the crates into a crate stack, or glancing off its edge to the right wall. A plain click turns them one degree, and the beam\'s later stretches shift: one click one way moves its end off the back wall onto the pillar\'s side (v0, v1), or slips it off the mirror furthest back (v2).',
      check: {
        witness: [{ click: LAMP_TURNTABLE, times: 5 }],
        read: ({ sim, motion }) => {
          // The small mirror the lamp shines into: what the lamp's beam first meets, in the room as first found.
          const small = beamMeets({ sim: atStart({ sim: new Sim(sim.desc) }) })[0].body;
          if (small === null) return -1;
          if (sim.held() === small || sim.isCarryable(small)) return 3;
          // A part of a body a handle works: a click on it works that handle, the whole body turning.
          if (!sim.handlesOn(small).length || motion.get(small)!.degrees < 3) return -1;
          // The other turntables that turned with it: a degree or more, where those left alone stir by hundredths.
          const others = TURNTABLES.filter((turntable) => turntable !== small && motion.get(turntable)!.degrees >= 1);
          if (others.length === 0) return 0;
          if (others.length === 1 && others[0] === RELAY[0].turntable) return 1;
          return others.length === TURNTABLES.length - 1 ? 2 : -1;
        },
      },
    },
    {
      id: 'left-mirror-to-empty',
      kind: 'intervention',
      text: 'If you lift the mirror off the turntable in front of the crates, where does the beam end?',
      // Lifted only, as the mirror furthest back is: set on the empty turntable, the move was v0's solve begun, and read
      // as the room's plan it said which mirror must go (mirror-must-go).
      options: [
        'In the back left corner of the room',
        'On the mirror furthest back, then off it',
        'On the stack of crates behind that turntable',
        'On the left wall, beside the empty turntable',
      ],
      answer: 0,
      witness: 'Take the mirror in front of the crates (one action): it comes into your hands, and the beam from the small mirror runs straight on through the empty socket, past the crate stacks, and ends in the back left corner (on the left wall 12 cm from the back wall in v0, on the back wall 58 cm from the left wall in v1 and v2), meeting no other mirror. Set on the empty turntable by the left wall, the mirror leaves the beam the same: crate stacks hide that turntable from it.',
      check: {
        witness: [{ take: 'first mirror' }],
        read: ({ sim }) => {
          // The mirror lifted, in hand, as the witness leaves it.
          if (sim.held() !== 'first mirror') return -1;
          const met = beamMeets({ sim });
          if (met.some(({ body }) => body === 'third mirror')) return 1;
          const end = met[met.length - 1];
          if (isCrate({ sim, body: end.body })) return 2;
          if (end.body !== null) return -1;
          const { halfWidth, halfDepth } = wallsOf({ sim });
          if (Math.hypot(end.at[0] + halfWidth, end.at[2] + halfDepth) <= 1) return 0;
          return end.at[0] <= -halfWidth + 0.05 ? 3 : -1;
        },
      },
    },
    {
      id: 'back-mirror-off',
      kind: 'intervention',
      text: 'If you lift the mirror off the turntable furthest back, where does the beam end?',
      // Both sides of the pillar, and behind it, so that the beam carrying straight on past the pillar does not say
      // which: nothing in the words says on which side of the pillar the mirror furthest back stands.
      options: [
        'On the back wall, left of the pillar',
        'On the back wall, right of the pillar',
        'On the back wall, behind the pillar',
        'On the pillar, short of the back wall',
      ],
      answer: 0,
      witness: 'Take the mirror furthest back (one action): the beam from the mirror in front of the pillar runs straight on through its place and ends on the back wall, 1.7 to 2.5 m left of the pillar (x -2.5 in v0, -2.3 in v1, -3.1 in v2; the pillar spans -0.6 to 0.6, the left wall stands at -4). As first found it ends on the back wall behind the pillar.',
      check: {
        witness: [{ take: 'third mirror' }],
        read: ({ sim }) => {
          const end = beamMeets({ sim }).at(-1)!;
          if (end.body === 'pillar') return 3;
          if (end.body !== null) return -1;
          // On the back wall, not a side wall or the floor.
          const { halfDepth } = wallsOf({ sim });
          if (end.at[2] > -halfDepth + 0.05) return -1;
          const pillar = sim.bounds('pillar');
          // Left or right of the pillar by a margin, or behind it, between its ends.
          if (end.at[0] < pillar.min[0] - 0.3) return 0;
          if (end.at[0] > pillar.max[0] + 0.3) return 1;
          return end.at[0] > pillar.min[0] && end.at[0] < pillar.max[0] ? 2 : -1;
        },
      },
    },
    {
      id: 'mirror-must-go',
      kind: 'hidden',
      text: 'Which mirror must be off its turntable for the room to be solved?',
      options: [
        'The mirror on the turntable in front of the crates',
        'The mirror on the turntable in front of the pillar',
        'The mirror on the turntable furthest back',
        'None: every mirror can stay on its turntable',
      ],
      answer: [0, 1, 2],
      witness: 'The solve (three actions): lift the mirror in the way onto the empty turntable, then click the turntable before it three times; the disc lights. The shaving glass hangs on the line through that mirror\'s middle: the one in front of the crates in v0, the one in front of the pillar in v1, the one furthest back in v2. The room\'s own sweep finds the disc lit only with that mirror\'s socket empty.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          // The turntables, of the three that held a mirror, standing empty in the solved room.
          const emptied = RELAY.flatMap(({ turntable }, index) => (mirrorOn({ sim, turntable }) === undefined ? [index] : []));
          if (emptied.length === 0) return 3;
          return emptied.length === 1 ? emptied[0] : -1;
        },
      },
    },
    {
      id: 'solved-beam-meets',
      kind: 'hidden',
      text: 'When the room is solved, which of the two mirrors, in front of the crates and in front of the pillar, does the beam meet?',
      options: ['Neither of them', 'Only the one in front of the crates', 'Only the one in front of the pillar', 'Both of them'],
      answer: [0, 1, 3],
      witness: 'The solve (three actions), and the beam it leaves: from the small mirror straight to the shaving glass in v0 (neither), by the mirror in front of the crates in v1, by it and the one in front of the pillar in v2 (both); the shaving glass throws it onto the disc, and the mirror lifted away is met by none.',
      check: {
        witness: solutionHere,
        read: ({ sim }) => {
          if (!goalHolds({ sim })) return -1;
          const met = new Set(beamMeets({ sim }).map(({ body }) => body));
          // Whether the beam meets the mirror standing on that turntable when the room is solved, whichever it is.
          const meetsMirrorOn = ({ turntable }: { turntable: string }): boolean => {
            const mirror = mirrorOn({ sim, turntable });
            return mirror !== undefined && met.has(mirror);
          };
          const beforeCrates = meetsMirrorOn({ turntable: 'first turntable' }), beforePillar = meetsMirrorOn({ turntable: 'second turntable' });
          if (beforeCrates && beforePillar) return 3;
          if (beforeCrates) return 1;
          return beforePillar ? 2 : 0;
        },
      },
    },
  ],
});
