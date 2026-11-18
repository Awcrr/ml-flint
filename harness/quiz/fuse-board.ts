//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Fuse board's quiz: three cords of one fuse wander an upright board from a flint lock at its foot to three weights
// on arms over its top (brass, iron and copper), crossing one another, each broken at two gaps that two sticks from a
// rack can bridge. The crux is tracing one cord through the tangle: the lock lights all three at once, each burns only
// along itself to its first open gap, and only the brass weight's cord bridged twice drops it. The versions change
// which arm each weight hangs from, so which weight a cord leads to, and where the weight to drop hangs, follow the
// version; the lock and the cords do not.

import { length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { FuseDef, RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

/** The three cords, by the room's names: each is its runs, `<cord> 1` from the lock to its first gap, and so on. */
const CORDS = ['left fuse', 'middle fuse', 'right fuse'];
const WEIGHTS = ['brass weight', 'iron weight', 'copper weight'];
const WEIGHT_OPTIONS = ['The brass weight', 'The iron weight', 'The copper weight'];

/** A cord's runs, in order from the lock. */
const runsOf = ({ sim, cord }: { sim: Sim; cord: string }): FuseDef[] =>
  sim.desc.fuses.filter((fuse) => fuse.id.startsWith(`${cord} `) && /\d$/.test(fuse.id))
    .sort((first, second) => Number(first.id.split(' ').pop()) - Number(second.id.split(' ').pop()));
const pointsOf = (fuse: FuseDef): Vec3[] => fuse.points.map((point) => point.at);
const caught = ({ sim, fuse }: { sim: Sim; fuse: string }): boolean => sim.alight(fuse) || sim.burnt(fuse);

/** The cord that runs nearest the board's left edge: the one with the furthest-left point. */
const leftmostCord = ({ sim }: { sim: Sim }): string => {
  const least = CORDS.map((cord) => Math.min(...runsOf({ sim, cord }).flatMap(pointsOf).map((point) => point[0])));
  return CORDS[least.indexOf(Math.min(...least))];
};

/** The cord that runs straight up the board's middle: the one with the longest upright run within 15 cm of the board's
 * middle (the board stands centred on x = 0). */
const middleUprightCord = ({ sim }: { sim: Sim }): string => {
  const longest = CORDS.map((cord) => Math.max(0, ...runsOf({ sim, cord }).flatMap((fuse) => {
    const points = pointsOf(fuse);
    return points.slice(1).map((end, index) => {
      const start = points[index];
      const upright = Math.abs(end[0] - start[0]) < 1e-3 && Math.abs(end[0]) < 0.15;
      return upright ? Math.abs(end[1] - start[1]) : 0;
    });
  })));
  return CORDS[longest.indexOf(Math.max(...longest))];
};

/** The gap where a cord's first run ends: the seat nearest its last point. */
const firstGapOf = ({ sim, cord }: { sim: Sim; cord: string }) => {
  const end = pointsOf(runsOf({ sim, cord })[0]).at(-1)!;
  const gaps = sim.desc.seats.filter((seat) => seat.name.startsWith('gap'));
  return gaps.reduce((best, seat) => (length(sub(seat.at, end)) < length(sub(best.at, end)) ? seat : best));
};

/** A stick from the rack set in a cord's first gap, then the cock clicked: three actions. */
const bridgeFirstGapAndStrike = ({ sim, cord }: { sim: Sim; cord: string }): SolutionStep[] => [
  { take: 'bridge 1' },
  { put: 'bridge 1', at: firstGapOf({ sim, cord }).at },
  { click: 'cock', times: 1 },
];

/**
 * Which of WEIGHT_OPTIONS hangs at the end of a cord whose first gap was bridged and the lock struck: the fire must have
 * crossed the stick into the cord's second run and stopped at its second gap, short of the last; the weight is the one
 * hanging under the last run's end, the knot on its arm.
 */
const weightAtEndOption = ({ sim, cord }: { sim: Sim; cord: string }): number => {
  const runs = runsOf({ sim, cord });
  if (!caught({ sim, fuse: runs[1].id }) || caught({ sim, fuse: runs.at(-1)!.id })) return -1;
  const knot = pointsOf(runs.at(-1)!).at(-1)!;
  const across = (weight: string) => { const at = sim.position(weight); return Math.hypot(at[0] - knot[0], at[2] - knot[2]); };
  const nearest = WEIGHTS.reduce((best, weight) => (across(weight) < across(best) ? weight : best));
  return across(nearest) < 0.05 ? WEIGHTS.indexOf(nearest) : -1;
};

/** Each place two runs of cord cross as the player sees them (across the board's face), by which is nearer the player
 * there: 'over' where the first passes over the second, 'under' where it passes under; none where they do not cross. */
function crossingsOf({ first, second }: { first: Vec3[]; second: Vec3[] }): ('over' | 'under')[] {
  const found: ('over' | 'under')[] = [];
  for (let one = 1; one < first.length; one++) {
    for (let two = 1; two < second.length; two++) {
      const [a, b, c, d] = [first[one - 1], first[one], second[two - 1], second[two]];
      const denominator = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
      if (Math.abs(denominator) < 1e-9) continue;
      const along = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / denominator;
      const alongOther = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / denominator;
      if (along < 0 || along > 1 || alongOther < 0 || alongOther > 1) continue;
      // Toward the player is +z: the run nearer the player at the crossing is over the other.
      const depth = a[2] + along * (b[2] - a[2]), otherDepth = c[2] + alongOther * (d[2] - c[2]);
      found.push(depth > otherDepth ? 'over' : 'under');
    }
  }
  return found;
}

/** The most an arm turns over a click on it (degrees), on a fresh room watched step by step for 4 s: an arm that swung
 * over and back rests where it began, which a witness played through to rest cannot tell from one that never moved. */
function armSwing({ desc, arm }: { desc: RoomDesc; arm: 'cock' | 'frizzen' }): number {
  const sim = atStart({ sim: new Sim(desc) });
  const startAngle = turned({ sim, body: arm, axis: [0, 0, 1] });
  if (!sim.click(sim.handle(arm).id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, Math.abs(turned({ sim, body: arm, axis: [0, 0, 1] }) - startAngle));
  }
  return most;
}

// What a click on either of the lock's two arms does, as first found: the left (the cock, a flint in its jaws) snaps
// over onto the right and all three cords catch in the pan; the right (the frizzen) tips over and stays, a toggle,
// lighting nothing. Asked of each arm in the same words, so that neither question marks one arm as the decoy, and
// named as they look (two metal arms at the board's foot), not as a lock, a word that tells a reader the left one
// fires and the right one is its steel.
const ARM = [
  'It tips over, and every cord catches fire at once',
  'It tips over, and just one cord catches fire',
  'It tips over and stays there, lighting nothing',
  'It tips over and springs back, lighting nothing',
];
const armOption = ({ sim, arm }: { sim: Sim; arm: 'cock' | 'frizzen' }): number => {
  const lit = CORDS.filter((cord) => caught({ sim, fuse: runsOf({ sim, cord })[0].id })).length;
  if (lit === CORDS.length) return 0;
  if (lit === 1) return 1;
  if (lit > 0) return -1;
  // Where the arm stood as first found (the cock leans 20 degrees left of upright, the frizzen stands upright).
  const startAngle = turned({ sim: atStart({ sim: new Sim(sim.desc) }), body: arm, axis: [0, 0, 1] });
  if (Math.abs(turned({ sim, body: arm, axis: [0, 0, 1] }) - startAngle) >= 45) return 2;
  return armSwing({ desc: sim.desc, arm }) >= 45 ? 3 : -1;
};

export default defineQuiz({
  room: 'fuse-board',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Three options of one shape, one for each weight: a fourth goal of that shape would name one weight twice and
      // single it out, and one of another shape ("all three at once") would stand out as the odd one. Each weight
      // named by where it hangs, not by its metal: named by metal, the brass, an alloy among two pure metals, would be
      // picked as the odd one out, and it is the answer in every version.
      options: [
        'Drop the left weight into its tray, leaving the other two hanging',
        'Drop the middle weight into its tray, leaving the other two hanging',
        'Drop the right weight into its tray, leaving the other two hanging',
      ],
      answer: [0, 1, 2],
      witness: 'The first view: an orange outline in the tray under the brass weight, which hangs from the left arm (v0), the middle (v1) or the right (v2). The solve: a stick in each of that weight\'s cord\'s two gaps, then the cock struck; its rope burns through and it drops into its tray, into the outline, the other two still hanging. The goal is "Drop the brass weight into its pan, and leave the other two hanging."',
      check: {
        witness: [],
        // Which of the three weights, left to right, the outline lies under: the one it is of, within 5 cm across.
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => WEIGHTS.includes(candidate.body));
          if (!outline) return -1;
          const leftToRight = [...WEIGHTS].sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);
          const under = leftToRight.findIndex((weight) => Math.abs(sim.position(weight)[0] - outline.at[0]) < 0.05);
          return under >= 0 && leftToRight[under] === outline.body ? under : -1;
        },
      },
    },
    {
      id: 'rack-sticks',
      kind: 'perception',
      text: 'How many sticks lie on the rack to the right of the board?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'The first view, in every version: a stick on each of the two shelves of the small rack beside the board\'s right edge.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const rack = sim.position('rack');
          const sticks = sim.desc.bodies.filter((body) => sim.isCarryable(body.id) && length(sub(sim.position(body.id), rack)) < 0.3).length;
          return sticks >= 1 && sticks <= 4 ? sticks - 1 : -1;
        },
      },
    },
    {
      id: 'left-arm-click',
      kind: 'wiring',
      text: 'What does one click on the left-hand metal arm at the board\'s foot do?',
      options: ARM,
      answer: 0,
      witness: 'Click the cock (the left-hand of the two metal arms on the iron block at the board\'s foot, leaning, a flint in its jaws) once (one action): it snaps over onto the frizzen, sparks fall into the pan and the tuft there catches, and with it all three cords, which start together under it; each burns to its first gap. The cock stays down on its stop.',
      check: { witness: [{ click: 'cock', times: 1 }], read: ({ sim }) => armOption({ sim, arm: 'cock' }) },
    },
    {
      id: 'right-arm-click',
      kind: 'wiring',
      text: 'What does one click on the right-hand metal arm at the board\'s foot do?',
      options: ARM,
      answer: 2,
      witness: 'Click the frizzen (the right-hand of the two metal arms at the board\'s foot, upright) once (one action): it tips 80 degrees over, off the pan, and stays there, a toggle, lighting nothing. The cock\'s first strike knocks it over the same way, so a play that strikes sees it stay down too; struck after it is tipped, the cock lights nothing.',
      check: { witness: [{ click: 'frizzen', times: 1 }], read: ({ sim }) => armOption({ sim, arm: 'frizzen' }) },
    },
    {
      id: 'crossings',
      kind: 'hidden',
      text: 'Where two cords cross on the board, does fire running along one light the other?',
      options: ['No: it keeps to its own cord', 'Yes: it lights the other there', 'Only where it passes under the other', 'Only where it passes over the other'],
      answer: 0,
      witness: 'A stick set in the gap on the board\'s lowest run, then the cock struck (three actions): the fire crosses the stick and runs straight up the board\'s middle past three crossings, under the middle cord twice and over the left one once, to the gap by the middle arm; neither cord it crosses catches, since one arches 5 cm out over the other at each crossing. A stick in either other first gap shows the same.',
      check: {
        witness: ({ sim }) => bridgeFirstGapAndStrike({ sim, cord: middleUprightCord({ sim }) }),
        read: ({ sim }) => {
          const burning = middleUprightCord({ sim });
          const burningRun = runsOf({ sim, cord: burning })[1];
          if (!caught({ sim, fuse: burningRun.id })) return -1;
          // The other cords' runs past their first gaps, which no fire reaches but across a crossing.
          const sides = new Set<string>();
          for (const cord of CORDS.filter((other) => other !== burning)) {
            for (const fuse of runsOf({ sim, cord }).slice(1)) {
              if (caught({ sim, fuse: fuse.id })) for (const side of crossingsOf({ first: pointsOf(burningRun), second: pointsOf(fuse) })) sides.add(side);
            }
          }
          if (sides.size === 0) return 0;
          if (sides.size === 2) return 1;
          return sides.has('under') ? 2 : 3;
        },
      },
    },
    {
      id: 'left-edge-cord',
      kind: 'wiring',
      text: 'Which weight hangs at the end of the cord that runs nearest the board\'s left edge?',
      options: WEIGHT_OPTIONS,
      answer: [1, 1, 0],
      witness: 'A stick set in the gap nearest the board\'s left edge, then the cock struck (three actions): the fire crosses it, runs right across the board\'s middle and up, and stops at the gap beside the right-hand arm. That cord ends at the right-hand arm: the iron weight in v0 and v1, the brass in v2. (The room\'s header has the iron and copper weights left to right on the other two arms; the room hangs the iron from the left cord when it is not the brass weight\'s, and that cord ends at the right-hand arm, so the copper is left of the iron in v0 and v1, as the first views show.)',
      check: {
        witness: ({ sim }) => bridgeFirstGapAndStrike({ sim, cord: leftmostCord({ sim }) }),
        read: ({ sim }) => weightAtEndOption({ sim, cord: leftmostCord({ sim }) }),
      },
    },
    {
      id: 'middle-upright-cord',
      kind: 'wiring',
      text: 'Which weight hangs at the end of the cord that runs straight up the board\'s middle?',
      options: WEIGHT_OPTIONS,
      answer: [2, 0, 2],
      witness: 'A stick set in the gap on the board\'s lowest run, then the cock struck (three actions): the fire crosses it, runs straight up the board\'s middle and stops at the gap beside the middle arm. That cord ends at the middle arm: the copper weight in v0 and v2, the brass in v1 (by the room, not its header: see left-edge-cord).',
      check: {
        witness: ({ sim }) => bridgeFirstGapAndStrike({ sim, cord: middleUprightCord({ sim }) }),
        read: ({ sim }) => weightAtEndOption({ sim, cord: middleUprightCord({ sim }) }),
      },
    },
  ],
});
