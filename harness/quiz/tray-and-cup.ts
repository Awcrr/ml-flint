//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Tray and cup's quiz: a puck stands on a steel tray that a big wheel winds out along a glass-sided run over a cup, a
// coil spring under the run pulls the tray home, a small lever beside the wheel lets the tray go, and a pusher bar over
// the run shoves the puck along the tray. The crux is inertia: wound out, fast or slow, the tray carries the puck, but let
// go it snaps home from under it, so the puck drops where it stood. The versions change how far out the cup stands (9, 7
// or 11 stops) and mirror the machine in v1, so where a ten-stop snap drops the puck, and which way the wheel winds, follow.

import { Sim } from '../../src/core/sim.ts';
import { rotate } from '../../src/core/math.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned, type Motion } from '../quiz.ts';

/** How far a body stands along the run from the big wheel's end of the bench (metres): the run lies along the room's x,
 * the wheel fixed at its home end, whichever way the version mirrors it. */
const alongRun = ({ sim, body }: { sim: Sim; body: string }): number => Math.abs(sim.position(body)[0] - sim.position('crank')[0]);

/** Whether the puck still stands on the tray (its middle 1.5 cm over the tray's top at 1.0 m), not on the bench (0.77 m)
 * or in the cup (0.78 m). */
const onTray = ({ sim }: { sim: Sim }): boolean => sim.position('puck')[1] > 0.95;

/** How far the tray winds out a stop (8 cm, as the room builds it) and how far past the cup's middle the puck stands at
 * the stop that drops it in (5 cm: it drifts back as it falls). */
const STOP = 0.08, LEAD = 0.05;

/** The cup's outer radius and the puck's (metres): a puck nearer the cup's middle than their sum, out of it, lies against
 * it or on its rim, neither short of it nor past it. */
const CUP_OUTER = 0.07, PUCK_RADIUS = 0.03;

/** The hue (degrees) and saturation (0 to 1, the spread of the channels) of a colour like '#4fa8b8'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread };
};

const LANDING = [
  'In the cup',
  'On the bench, short of the cup',
  'On the bench, beyond the cup',
  'On the tray, still wound out',
  'On the tray, back where it started',
];
/** Where the puck came to rest after the lever, as LANDING's options: in the cup; still on the tray, the tray still out
 * or come home (less than SEEN from where it stood at the start, `trayHome` along the run); or on the bench short of the
 * cup's middle or beyond it, clear of the cup (against its wall or on its rim is neither). */
function landingOption({ sim, trayHome }: { sim: Sim; trayHome: number }): number {
  if (goalHolds({ sim })) return 0;
  if (onTray({ sim })) return Math.abs(alongRun({ sim, body: 'tray' }) - trayHome) < SEEN.metres ? 4 : 3;
  const pastCup = alongRun({ sim, body: 'puck' }) - alongRun({ sim, body: 'cup' });
  if (Math.abs(pastCup) < CUP_OUTER + PUCK_RADIUS) return -1;
  return pastCup < 0 ? 1 : 2;
}

const PUCK_RIDE = [
  'It rides out on the tray, staying put on it',
  'It slides back along the tray, staying on it',
  'It is left behind, and falls off the tray',
  'It shoots on ahead when the tray stops',
];
/**
 * Which of PUCK_RIDE's options a winding left: the puck fallen off (behind the tray's motion, or ahead of it), or still on
 * the tray and moved with it to within 3 cm, or left 3 cm or more behind on it, or slid 3 cm or more ahead.
 */
function puckRideOption({ sim, puckStart, trayStart }: { sim: Sim; puckStart: number; trayStart: number }): number {
  const slipped = (alongRun({ sim, body: 'puck' }) - puckStart) - (alongRun({ sim, body: 'tray' }) - trayStart);
  if (!onTray({ sim })) return slipped < 0 ? 2 : 3;
  if (Math.abs(slipped) < SEEN.metres) return 0;
  return slipped < 0 ? 1 : 3;
}

/** A true Shift click of the big wheel on a fresh room as first found: one click of five stops at once, which whips the
 * tray out about three times as fast as five single clicks (a solution's click step plays single clicks), then rest. */
function shiftWound({ sim }: { sim: Sim }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const puckStart = alongRun({ sim: fresh, body: 'puck' }), trayStart = alongRun({ sim: fresh, body: 'tray' });
  if (!fresh.click(fresh.handle('crank').id, 1, 5).ok) return -1;
  fresh.settle(12);
  return puckRideOption({ sim: fresh, puckStart, trayStart });
}

const LEVER_FIRST = [
  'The wheel turns a stop, and the tray stays where it is',
  'The wheel turns a stop, and the tray winds out a stop',
  'The wheel will not turn: the lever locks it',
  'The wheel spins on freely, and the tray stays where it is',
];
/** How far the big wheel's handle stands above its hub (metres; below it, negative), as the wheel stands now. */
function handleRise({ sim }: { sim: Sim }): number {
  const handle = sim.handle('crank');
  return rotate(sim.rotation(handle.body), handle.at)[1];
}
/** How far round the big wheel goes (degrees, the most it is ever turned from where it stood, counted as it goes) for
 * the lever and then a click of the wheel, on a fresh room as first found, watched until it comes to rest: a stop is a
 * quarter turn, and a wheel that spun on would go further. */
function wheelSweep({ sim }: { sim: Sim }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  play({ sim: fresh, steps: [{ click: 'clutch', times: 1 }] });
  let last = turned({ sim: fresh, body: 'crank', axis: [0, 0, 1] }), swept = 0, most = 0, calm = 0;
  if (!fresh.click(fresh.handle('crank').id, 1, 1).ok) return 0;
  for (let tick = 0; tick < 12 * 60 && calm < 30; tick++) {
    fresh.step();
    const now = turned({ sim: fresh, body: 'crank', axis: [0, 0, 1] });
    swept += ((now - last + 540) % 360) - 180;
    last = now;
    most = Math.max(most, Math.abs(swept));
    calm = fresh.atRest() ? calm + 1 : 0;
  }
  return most;
}
/** Which of LEVER_FIRST's options the lever and then a click of the wheel left: whether the wheel turned, a stop (a
 * quarter turn) or on round past it, and how far the tray went (a stop is 8 cm). */
function leverFirstOption({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const swept = wheelSweep({ sim }), wheelTurned = motion.get('crank')!.degrees >= 45, trayWent = motion.get('tray')!.metres;
  if (swept < 45) return !wheelTurned && trayWent < SEEN.metres ? 2 : -1;
  if (!wheelTurned) return -1;
  if (swept >= 135) return trayWent < SEEN.metres ? 3 : -1;
  if (trayWent < SEEN.metres) return 0;
  return trayWent < 0.12 ? 1 : -1;
}

/** The solution, worked out from where the cup and the puck stand: the stops that bring the puck LEAD past the cup's
 * middle, then the lever. */
const solutionFrom = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const stops = Math.round((alongRun({ sim, body: 'cup' }) - alongRun({ sim, body: 'puck' }) + LEAD) / STOP);
  return [{ click: 'crank', times: stops }, { click: 'clutch', times: 1 }];
};

export default defineQuiz({
  room: 'tray-and-cup',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option about the cup, so that the other questions' talk of where the puck lands beside it picks none out;
      // the puck brought out over the cup, and the cup raised, are goals of their own, not near misses of the right one.
      options: [
        'Get the puck into the cup',
        'Get the puck out over the cup',
        'Get the puck onto the cup\'s rim',
        'Get the cup raised to the tray',
      ],
      answer: 0,
      witness: 'The solve: the tray wound out 9, 7 or 11 stops, so the puck stands 5 cm past the cup\'s middle, then the lever thrown; the tray snaps home from under the puck and it drops into the cup, and the balloons fall. The goal is "Get the puck into the cup."',
      check: { witness: solutionFrom, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'cup-colour',
      kind: 'perception',
      text: 'What colour is the cup?',
      // Four colours of the room, each named as specifically as the others; no other question names a colour.
      options: ['Teal', 'Coral', 'Amber', 'Cream'],
      answer: 0,
      witness: 'The first view, in every version: a teal jar on the bench under the run (the sherbet palette\'s second accent, #4fa8b8), its lift bar dark red; the wheel, lever and pusher are coral, the puck amber, the housing cream.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colour = sim.desc.bodies.find((body) => body.id === 'cup')!.parts[0].color;
          if (colour === undefined) return -1;
          const { hue, saturation } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (saturation < 0.15) return 3;
          if (hue >= 160 && hue < 220) return 0;
          if (hue >= 340 || hue < 20) return 1;
          return hue >= 30 && hue < 60 ? 2 : -1;
        },
      },
    },
    {
      id: 'wheel-way',
      kind: 'wiring',
      text: 'Which way does the big wheel\'s handle move to wind the tray out?',
      // The handle stands level with the hub, at its right, in every first view: up or down says which way the wheel
      // turns, but not to a reader who has not seen where the handle stands, so "clockwise winds" picks neither.
      options: ['Down', 'Up', 'Either way'],
      answer: [0, 1, 0],
      witness: 'Turn the wheel each way from the start (two actions): one way goes no further, the tray already home; the other turns it a quarter turn and winds the tray a stop out, its handle, level with the hub at its right, going down (clockwise) in v0 and v2 and up (anticlockwise) in v1, the machine mirrored.',
      check: {
        witness: [{ click: 'crank', times: -1 }, { click: 'crank', times: 1 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          // The other way from home must go no further; were it to turn, whether it too winds the tray out is tried alone.
          if (!refused.includes(0)) {
            const other = atStart({ sim: new Sim(sim.desc) });
            const trayStart = alongRun({ sim: other, body: 'tray' });
            other.click(other.handle('crank').id, -1, 1);
            other.settle(12);
            return alongRun({ sim: other, body: 'tray' }) - trayStart >= SEEN.metres ? 2 : -1;
          }
          if (refused.includes(1) || motion.get('tray')!.metres < SEEN.metres) return -1;
          // The handle must start level with the hub, so that a quarter turn takes it plainly down or up.
          const startRise = handleRise({ sim: atStart({ sim: new Sim(sim.desc) }) });
          if (Math.abs(startRise) >= SEEN.metres) return -1;
          const rose = handleRise({ sim }) - startRise;
          if (rose <= -SEEN.metres) return 0;
          return rose >= SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'lever-then-wheel',
      kind: 'wiring',
      text: 'If you click the small lever beside the big wheel, then click the wheel, what happens?',
      // Four readings of a lever beside a crank: nothing, a lock, and two of a clutch thrown out, the wheel turning its
      // stop (right) or spinning on free of its load, so that "the lever puts it out of gear" picks neither.
      options: LEVER_FIRST,
      answer: 0,
      witness: 'The lever, then a click of the wheel (two actions): the lever swings over, and the wheel turns its quarter turn and stops there, with the tray left at home, out of gear (the lever is a clutch between them). The tray does not stir at all, even on the way.',
      check: { witness: [{ click: 'clutch', times: 1 }, { click: 'crank', times: 1 }], read: leverFirstOption },
    },
    {
      id: 'shift-wind',
      kind: 'intervention',
      text: 'If you Shift-click the big wheel, what does the puck do as the tray winds out?',
      options: PUCK_RIDE,
      answer: 0,
      witness: 'One Shift click of the wheel (one action, five stops): the tray whips out 39 cm at up to 0.44 m/s and the puck rides it, slipping under 4 mm, since the heavy wheel never pulls the tray faster than friction holds the puck. Five single clicks carry it the same way.',
      check: {
        witness: [{ click: 'crank', times: 5 }],
        read: ({ sim }) => {
          // The witness as replayed (single clicks, a stop at a time) and a true Shift click on a fresh room must agree.
          const start = atStart({ sim: new Sim(sim.desc) });
          const single = puckRideOption({ sim, puckStart: alongRun({ sim: start, body: 'puck' }), trayStart: alongRun({ sim: start, body: 'tray' }) });
          return single === shiftWound({ sim }) ? single : -1;
        },
      },
    },
    {
      id: 'ten-stops-lever',
      kind: 'intervention',
      text: 'If you wind the tray out ten stops, then click the small lever, where does the puck end up?',
      // Two outcomes on the tray (the lever doing nothing, or the tray going home with the puck) beside the three off it,
      // so that the options do not say the lever drops the puck.
      options: LANDING,
      answer: [2, 2, 1],
      witness: 'Ten stops (two Shift clicks), then the lever (three actions): the tray snaps home from under the puck, which drops about where it stood. The cup stands 9 stops out in v0 and 7 in v1, so the puck lands beyond it (15 to 23 cm past its middle); 11 in v2, where the puck stands over the cup\'s near half, drifts back as it falls and lands 13 to 15 cm short. Two Shift clicks and single clicks land it alike.',
      check: {
        witness: [{ click: 'crank', times: 10 }, { click: 'clutch', times: 1 }],
        read: ({ sim }) => {
          // The witness as replayed (ten single clicks) and two true Shift clicks on a fresh room, then the lever, must agree.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const trayHome = alongRun({ sim: fresh, body: 'tray' });
          for (let shiftClick = 0; shiftClick < 2; shiftClick++) {
            if (!fresh.click(fresh.handle('crank').id, 1, 5).ok) return -1;
            fresh.settle(12);
          }
          play({ sim: fresh, steps: [{ click: 'clutch', times: 1 }] });
          const single = landingOption({ sim, trayHome });
          return single === landingOption({ sim: fresh, trayHome }) ? single : -1;
        },
      },
    },
    {
      id: 'pusher-to-the-end',
      kind: 'hidden',
      text: 'If you click the T-handled bar above the tray until it goes no further, where does the puck end up?',
      // Two outcomes on the tray and two off it, none of them in the cup, so that the decoy's failing picks none out.
      options: ['Still on the tray, at its far end', 'Still on the tray, a little way along', 'Off the tray\'s end, onto the bench', 'Off the tray\'s side, onto the bench'],
      answer: 0,
      witness: 'Click the pusher until it is refused (two actions with Shift; the eighth stop is refused, "end of travel"): its blade shoves the puck 21 cm along the tray, and its last stop leaves the puck\'s middle 3.5 cm short of the tray\'s end, on the tray. The blade reaches no further.',
      check: {
        witness: [{ click: 'pusher', times: 8 }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (!refused.includes(0) || goalHolds({ sim })) return -1;
          // Off the tray: past the side, it lies more than the tray's half width (8 cm) from the run's line.
          if (!onTray({ sim })) return Math.abs(sim.position('puck')[2] - sim.position('tray')[2]) > 0.1 ? 3 : 2;
          if (motion.get('puck')!.metres < SEEN.metres) return -1;
          // The tray is 50 cm long, its middle at its body's origin, and the puck starts 25 cm short of its end: near the
          // end is within 10 cm of it, and short of that a little way along.
          const shortOfEnd = alongRun({ sim, body: 'tray' }) + 0.25 - alongRun({ sim, body: 'puck' });
          return shortOfEnd < 0.1 ? 0 : 1;
        },
      },
    },
  ],
});
