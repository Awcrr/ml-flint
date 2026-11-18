//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ball clock's quiz: a glass cabinet of two orange trays (racks) over a small brass cup, fed by a big wheel at its right
// that a crank turns once round a click, lifting the ball in the pocket at its foot; a trough in front holds the line,
// the gold ball at its head and a grey already in the pocket behind it. The crux is that a tray holds two balls and the
// third tips it, passing on only that third ball and sending the rest back to the trough, so the gold must come as the
// fifth ball. The room has one version, so no answer follows the version.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import type { Vec3 } from '../../src/core/math.ts';
import { atStart, defineQuiz } from '../quiz.ts';

/** The orange trays, as the room names them: the upper one, which the wheel's feed runs onto, and the lower. */
const UPPER = 'rack 1';
const LOWER = 'rack 2';
/** How far a tray must turn to have tipped (degrees): it tips 30 to its stop, and holds level within a degree. */
const TIPPED = 15;

/** Every ball in the room, gold and grey. */
const ballsOf = ({ sim }: { sim: Sim }): string[] => sim.desc.bodies.filter((body) => body.id.includes('ball')).map((body) => body.id);

/** Whether a ball lies on a tray, at rest: along it, just above its pivot, in front of its back wall (the chute under a
 * tray is 13 cm below its pivot, and the trays 27 cm apart). */
const onTray = ({ sim, ball, tray }: { sim: Sim; ball: string; tray: string }): boolean => {
  const [x, y, z] = sim.position(ball), [pivotX, pivotY, pivotZ] = sim.position(tray);
  return Math.abs(x - pivotX) < 0.22 && y - pivotY > -0.04 && y - pivotY < 0.1 && z - pivotZ > -0.05 && z - pivotZ < 0.15;
};

/** The places a ball comes to rest, as the options name them: the trough is split at the wheel's foot (its pocket and
 * the spur into it, behind the line's run) and the rest of the line. */
type Place = 'cup' | 'upper tray' | 'lower tray' | 'wheel foot' | 'line';

/** Where a ball has come to rest, or null anywhere else. The trough's line runs 8.4 cm in front of the pane; the spur
 * into the pocket turns back from it at the wheel, so a ball 2 cm or more behind the line, by the wheel, is at its foot
 * (the line's balls lie within 1 cm of it, the spur's head 4.4 cm behind it). */
const placeOf = ({ sim, ball }: { sim: Sim; ball: string }): Place | null => {
  if (sim.inZone(ball, 'cup')) return 'cup';
  if (onTray({ sim, ball, tray: UPPER })) return 'upper tray';
  if (onTray({ sim, ball, tray: LOWER })) return 'lower tray';
  const [x, y, z] = sim.position(ball), pane = sim.bounds('pane'), wheel = sim.position('wheel');
  // Below the cabinet's floor and in front of the pane, or just behind it in the pocket, between the trough's ends.
  if (!(y > 0.6 && y < pane.min[1] && z > pane.min[2] - 0.08 && x > pane.min[0] - 0.1 && x < wheel[0] + 0.1)) return null;
  const line = pane.min[2] + 0.084;
  return z < line - 0.022 && Math.abs(x - wheel[0]) < 0.06 ? 'wheel foot' : 'line';
};

/** Where the gold ball may be after a few clicks, by place, in GOLD_AT's order. */
const GOLD_PLACES: Place[] = ['upper tray', 'lower tray', 'wheel foot', 'line'];
const GOLD_AT = ['On the upper orange tray', 'On the lower orange tray', 'In the trough, at the big wheel\'s foot', 'In the trough, further back along the line'];
const goldOption = ({ sim }: { sim: Sim }): number => {
  const place = placeOf({ sim, ball: 'gold ball' });
  return place === null ? -1 : GOLD_PLACES.indexOf(place);
};

/** What may lie on the upper tray at rest, every way one or two clicks could leave it, and which of these it is. */
const UPPER_HOLDS = ['One grey ball', 'Two grey balls', 'A grey ball and the gold', 'No ball at all', 'The gold ball alone'];
const upperOption = ({ sim }: { sim: Sim }): number => {
  const lying = ballsOf({ sim }).filter((ball) => onTray({ sim, ball, tray: UPPER }));
  const gold = lying.includes('gold ball'), greys = lying.length - (gold ? 1 : 0);
  if (lying.length === 0) return 3;
  if (gold) return greys === 0 ? 4 : greys === 1 ? 2 : -1;
  return greys === 1 ? 0 : greys === 2 ? 1 : -1;
};

/** What may lie on the upper tray at rest after three clicks, up to three balls so that the options do not say it holds
 * two at most, and which of these it is. */
const UPPER_AFTER_THREE = ['Two grey balls', 'No ball at all', 'Three grey balls', 'One grey ball', 'A grey ball and the gold'];
const upperAfterThreeOption = ({ sim }: { sim: Sim }): number => {
  const lying = ballsOf({ sim }).filter((ball) => onTray({ sim, ball, tray: UPPER }));
  const gold = lying.includes('gold ball'), greys = lying.length - (gold ? 1 : 0);
  if (gold) return greys === 1 ? UPPER_AFTER_THREE.indexOf('A grey ball and the gold') : -1;
  const byGreys = ['No ball at all', 'One grey ball', 'Two grey balls', 'Three grey balls'];
  return greys < byGreys.length ? UPPER_AFTER_THREE.indexOf(byGreys[greys]) : -1;
};

/** The ball waiting in the pocket at the wheel's foot, the next one a click lifts: within 6 cm of the pocket, 44.5 cm
 * under the hub (the ball's path round the wheel), or null. */
const inPocket = ({ sim }: { sim: Sim }): string | null => {
  const [hubX, hubY, hubZ] = sim.position('wheel');
  const pocket: Vec3 = [hubX, hubY - 0.445, hubZ];
  const near = ballsOf({ sim }).map((ball) => ({ ball, off: Math.hypot(...sim.position(ball).map((value, axis) => value - pocket[axis])) }))
    .filter(({ off }) => off < 0.06).sort((one, other) => one.off - other.off);
  return near[0]?.ball ?? null;
};

/** One click of the crank on a room, stepped to rest while watching a tray, as a play's frames follow it: the most the
 * tray turned meanwhile (degrees). A witness played through to rest cannot tell a tray that tipped and swung back
 * from one that never moved. */
function clickWatching({ sim, tray }: { sim: Sim; tray: string }): number {
  const joint = sim.desc.joints.find((candidate) => candidate.b === tray)!.id;
  if (!sim.click(sim.handle('crank').id, 1, 1).ok) throw new Error('the crank refused its click');
  const clickedAt = sim.time;
  let most = 0, calm = 0;
  while (sim.time - clickedAt < 30) {
    sim.step();
    most = Math.max(most, (Math.abs(sim.jointPosition(joint)) * 180) / Math.PI);
    calm = sim.atRest() ? calm + 1 : 0;
    if (calm >= 30 && sim.time - clickedAt > 1) break;
  }
  return most;
}

/**
 * The upper tray cranked full a click at a time on a fresh room, up to four clicks: the balls that came onto it in the
 * order they came (the one there as first found first, then each ball the wheel lifted), until one tipped it, and
 * whether one did.
 */
function fillUpperTray({ desc }: { desc: RoomDesc }): { came: string[]; tipped: boolean } {
  const sim = atStart({ sim: new Sim(desc) });
  const came = ballsOf({ sim }).filter((ball) => onTray({ sim, ball, tray: UPPER }));
  for (let click = 0; click < 4; click++) {
    const lifted = inPocket({ sim });
    if (lifted === null) break;
    came.push(lifted);
    if (clickWatching({ sim, tray: UPPER }) >= TIPPED) return { came, tipped: true };
  }
  return { came, tipped: false };
}

export default defineQuiz({
  room: 'ball-clock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option a place a ball can come to rest or be set down, two of them boxes at the cabinet's foot (the cup on
      // its floor, the glass guard round the trough's upper end) and none named as the trough, so neither "the box at
      // the end of the run" nor "the trough is only the way back" picks the right one.
      options: [
        'Get the gold ball into the small box on the cabinet\'s floor',
        'Get the gold ball into the glass box at the cabinet\'s lower left',
        'Get the gold ball into the channel along the cabinet\'s floor',
        'Get the gold ball onto the lower of the cabinet\'s orange trays',
      ],
      answer: 0,
      witness: 'The solve: the gold set down at the back of the trough, the grey now before it moved behind it, and five clicks of the crank; the gold comes as the fifth ball, tips both trays and drops into the small brass box (the cup) at the cabinet\'s lower left. The goal is "Get the gold ball into the cup at the bottom of the glass cabinet."',
    },
    {
      id: 'wheel-side',
      kind: 'perception',
      text: 'Where does the big wheel stand, as you first face the glass cabinet?',
      options: ['To the right of the cabinet', 'To the left of the cabinet', 'In front of the cabinet', 'On top of the cabinet'],
      answer: 0,
      witness: 'The first view: the big wheel with its curved track stands right of the glass cabinet, the trough running from under the cabinet to its foot.',
      // The player faces the room's -z, so its right is more x.
      check: {
        witness: [],
        read: ({ sim }) => {
          const wheel = sim.position('wheel'), pane = sim.bounds('pane');
          if (wheel[1] - 0.5 > pane.max[1]) return 3;
          if (wheel[0] > pane.max[0]) return 0;
          if (wheel[0] < pane.min[0]) return 1;
          return wheel[2] > pane.min[2] ? 2 : -1;
        },
      },
    },
    {
      id: 'wheel-way',
      kind: 'wiring',
      text: 'Which way does one click on the crank at the big wheel\'s hub turn the wheel, as you face it?',
      options: ['Anticlockwise, all the way round', 'Clockwise, all the way round', 'Anticlockwise a little, then back', 'Clockwise a little, then back'],
      answer: 0,
      witness: 'One click of the crank (one action): over about six seconds the paddle sweeps up the wheel\'s right side, over the top and down the left, back to where it began, carrying a ball up the track on the right; the frames, taken while it moves, catch it at most about a quarter turn apart.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // The hinge counts whole turns, so where it ends says which way it went and how far; seen from the front (the
          // player's +z), a turn about +z is anticlockwise.
          const joint = sim.desc.joints.find((candidate) => candidate.b === 'wheel')!.id;
          const degrees = (sim.jointPosition(joint) * 180) / Math.PI;
          if (degrees > 330) return 0;
          if (degrees < -330) return 1;
          return -1;
        },
      },
    },
    {
      id: 'one-click-upper-tray',
      kind: 'intervention',
      text: 'If you click the crank once, what lies on the upper orange tray once everything has stopped?',
      options: UPPER_HOLDS,
      answer: 1,
      witness: 'One click of the crank (one action): the paddle sweeps up the grey waiting in the pocket behind the gold, not the gold, and it rolls onto the upper tray beside the grey there as first found; the tray holds the two level.',
      check: { witness: [{ click: 'crank', times: 1 }], read: upperOption },
    },
    {
      id: 'two-clicks-gold',
      kind: 'intervention',
      text: 'If you click the crank twice, where is the gold ball once everything has stopped?',
      options: GOLD_AT,
      answer: 1,
      witness: 'Two clicks of the crank (one action, a click of two stops): the pocket\'s grey goes up first and fills the upper tray to two; the gold, second, tips it and goes on to the lower tray, where it waits beside the grey there, while the upper tray\'s two greys go back to the trough.',
      check: { witness: [{ click: 'crank', times: 2 }], read: goldOption },
    },
    {
      id: 'three-clicks-upper-tray',
      kind: 'intervention',
      text: 'If you click the crank three times, what lies on the upper orange tray once everything has stopped?',
      options: UPPER_AFTER_THREE,
      answer: 3,
      witness: 'Three clicks of the crank (one action, a click of three stops): the pocket\'s grey fills the upper tray to two; the gold, second, tips it and goes on to the lower tray while the two greys go back to the trough; the third ball lifted, a grey, comes onto the empty tray and waits there alone.',
      check: { witness: [{ click: 'crank', times: 3 }], read: upperAfterThreeOption },
    },
    {
      id: 'tip-count',
      kind: 'hidden',
      text: 'How many balls does it take to tip an orange tray?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'Two clicks of the crank, one at a time (two actions): after the first the upper tray holds two greys and stays level; the gold, the third, empties it at once, going on to the lower tray. The lower tray, which starts with one grey too, tips on its third ball as well, at the fifth click.',
      check: {
        witness: [{ click: 'crank', times: 1 }, { click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // Watched on a fresh room a click at a time, since a tray tips and swings back before the room comes to rest.
          // The options count from two: the balls on the tray when it tipped, the one that tipped it counted.
          const { came, tipped } = fillUpperTray({ desc: sim.desc });
          return tipped && came.length >= 2 && came.length <= 5 ? came.length - 2 : -1;
        },
      },
    },
  ],
});
