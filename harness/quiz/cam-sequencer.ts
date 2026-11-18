//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cam sequencer's quiz: a ball waits at the top of a sloping channel behind the first of three coloured gates, each
// lifted by a cam of its colour on one shaft that a crank turns, and each lifting with it the lid of a pit just past
// another gate. The crux is that a ball let through a gate drops through the pit just past it if the next gate is up,
// so each gate must be opened turning the crank the way that keeps the next one down. The versions turn the cams round
// on the shaft, so which gate a click moves, and which way opens the yellow gate safely, follow the version.

import { add, dot, length, normalize, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved, whichMoved, type Motion } from '../quiz.ts';

/** The hue (degrees), saturation (0 to 1, the spread of the channels) and lightness (0 to 1, the mean of the largest and
 * smallest channel) of a colour like '#e8c552'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness };
};

/** A body's colour as the first view shows it, named by its hue: one of the few the room's parts are drawn in. */
function colourOf({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  const colour = found?.parts[0]?.color;
  if (colour === undefined) return 'none';
  const { hue, saturation, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
  if (saturation < 0.15) return lightness > 0.9 ? 'white' : 'grey';
  if (hue >= 340 || hue < 15) return 'red';
  if (hue >= 40 && hue < 70) return 'yellow';
  if (hue >= 90 && hue < 185) return 'green';
  if (hue >= 190 && hue < 235) return 'blue';
  return hue >= 235 && hue < 300 ? 'purple' : 'other';
}

/** The gates as the questions name them, by colour; each is a part of its follower, which carries its lid too. */
const GATE_COLOURS = ['yellow', 'green', 'purple'];
/** The follower that is the gate of a colour. */
function gateOf({ sim, colour }: { sim: Sim; colour: string }): string {
  const found = sim.desc.bodies.filter((body) => body.id.startsWith('follower') && colourOf({ sim, body: body.id }) === colour);
  if (found.length !== 1) throw new Error(`${found.length} ${colour} gates`);
  return found[0].id;
}

/** The channel as first found: where the ball waits (along x, and the centre line's z), and which way along x is down
 * the channel, from there towards the cup at its foot. */
function channelOf({ sim }: { sim: Sim }): { startX: number; centreZ: number; down: number } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const [startX, , centreZ] = fresh.position('ball');
  return { startX, centreZ, down: Math.sign(fresh.position('cup')[0] - startX) };
}

// What the ball does after a move, as a frame shows it: still behind the yellow gate, waiting behind the next gate down
// or the last, or dropped through a pit into the tray under the channel.
const BALL = [
  'It stays where it is, behind the yellow gate',
  'It rolls down to the next gate and waits there',
  'It rolls down to the last gate and waits there',
  'It drops through the channel floor into the tray',
];
const STAYS = 0, AT_NEXT = 1, AT_LAST = 2, DROPPED = 3;
function ballOption({ sim }: { sim: Sim }): number {
  const ball = sim.position('ball'), tray = sim.bounds('tray');
  if (ball[0] > tray.min[0] && ball[0] < tray.max[0] && ball[1] < tray.max[1] + 0.03) return DROPPED;
  // Waiting at a gate: on the channel, within 12 cm up it from the gate, as measured down it from where the ball began.
  const { startX, down } = channelOf({ sim });
  const alongChannel = (x: number) => (x - startX) * down;
  const gates = GATE_COLOURS.map((colour) => alongChannel(sim.position(gateOf({ sim, colour }))[0]));
  const ballAlong = alongChannel(ball[0]);
  const behind = gates.findIndex((gate) => ballAlong <= gate && ballAlong > gate - 0.12);
  return behind < 0 ? -1 : [STAYS, AT_NEXT, AT_LAST][behind];
}

/**
 * The way to click the crank (a solution's signed `times`) that turns it with its top coming toward the player where it
 * first stands (the room's spawn, at eye height): the spot's velocity at the crank's top, as Sim.clickMotion gives it
 * for a click by the handle's way, against the line of sight from the eye to that spot. By its top, not clockwise or
 * not: the shaft lies across the view, so the crank is seen side on, its top plainly coming nearer or going away.
 */
function topTowardYou({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('crank');
  const shaftEnd = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  // The crank's top: where a line straight down just inside the shaft's end meets the shaft.
  const from: Vec3 = [shaftEnd[0] - 0.02, shaftEnd[1] + 0.5, shaftEnd[2]];
  const hit = sim.firstHitAlong({ from, dir: [0, -1, 0], max: 1 });
  if (!hit || hit.body !== crank.body) throw new Error(`a look down at the crank's top meets ${hit?.body ?? 'nothing'}`);
  const top: Vec3 = [from[0], from[1] - hit.distance, from[2]];
  const motion = sim.clickMotion({ handleId: crank.id, at: top });
  if (!motion) throw new Error('a click does not move the crank\'s top');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(top, eye);
  const toward = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(toward) < SIGHT_SQUARE) throw new Error(`the crank's top moves across the line of sight (cos ${toward.toFixed(2)})`);
  return toward < 0 ? 1 : -1;
}

/** How far along the crank's arm its knob stands from the hub, as the view draws a crank (src/view/handles.ts). */
const KNOB_ALONG = 0.135;

/**
 * The way to click the crank (a solution's signed `times`) that swings its arm away from the player where it first
 * stands (the room's spawn, at eye height): the velocity of the arm's end, where its knob is, as Sim.clickMotion gives
 * it for a click by the handle's way, against the line of sight from the eye to that spot. The view draws the arm along
 * the handle's own x, its up turned straight onto the handle's normal (src/view/handles.ts), which hangs the arm down
 * from the shaft's end, so it swings the other way from the crank's top (see topTowardYou).
 */
function armAwayFromYou({ sim }: { sim: Sim }): 1 | -1 {
  const crank = sim.handle('crank');
  if (crank.along) throw new Error('the crank\'s arm is laid along a way of its own');
  const rotation = sim.rotation(crank.body);
  // The turn that carries the handle's up (0, 1, 0) straight onto its normal carries its x to this.
  const [normalX, normalY, normalZ] = normalize(crank.normal);
  const arm: Vec3 = [1 - (normalX * normalX) / (1 + normalY), -normalX, -(normalX * normalZ) / (1 + normalY)];
  const armEnd = add(sim.position(crank.body), rotate(rotation, add(crank.at, scale(arm, KNOB_ALONG))));
  const motion = sim.clickMotion({ handleId: crank.id, at: armEnd });
  if (!motion) throw new Error('a click does not move the crank\'s arm');
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(armEnd, eye);
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the crank's arm moves across the line of sight (cos ${away.toFixed(2)})`);
  return away > 0 ? 1 : -1;
}

/** How many clicks one way, one at a time from the room as first found, until the yellow gate lifts: the first click
 * after which it stands 3 cm or more higher than before it (12 at most, a turn of the crank). */
function clicksToLift({ sim, way }: { sim: Sim; way: 1 | -1 }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const yellow = gateOf({ sim: fresh, colour: 'yellow' });
  for (let clicks = 1; clicks <= 12; clicks++) {
    const before = fresh.position(yellow)[1];
    play({ sim: fresh, steps: [{ click: 'crank', times: way }] });
    if (fresh.position(yellow)[1] - before >= SEEN.metres) return clicks;
  }
  throw new Error('the yellow gate never lifts');
}

/** The follower whose lid closes the pit in the channel floor just past the yellow gate, as a look straight down at the
 * floor 7 cm past the gate, on the channel's centre line, finds it (a pit is 12 cm long, from 1.4 cm past its gate). */
function lidPastYellow({ sim }: { sim: Sim }): string | null {
  const gateX = sim.position(gateOf({ sim, colour: 'yellow' }))[0];
  const { centreZ, down } = channelOf({ sim });
  return sim.firstBodyAlong({ from: [gateX + 0.07 * down, 1.5, centreZ], dir: [0, -1, 0], max: 1.5 });
}

/** The one click, either way, from the room as first found, that moves the lid just past the yellow gate: a left click
 * if it does, otherwise a right click. */
function clickMovingLid({ sim }: { sim: Sim }): SolutionStep[] {
  for (const way of [1, -1] as const) {
    const fresh = atStart({ sim: new Sim(sim.desc) });
    const lid = lidPastYellow({ sim: fresh });
    if (!lid) continue;
    const motion = play({ sim: fresh, steps: [{ click: 'crank', times: way }] });
    if (visiblyMoved({ motion, body: lid })) return [{ click: 'crank', times: way }];
  }
  throw new Error('no single click moves the lid past the yellow gate');
}

// Which gate a click moves, as the gates look: each a coloured plate across the channel on the arm of its follower.
const GATES = ['The yellow gate', 'The green gate', 'The purple gate', 'None of the gates'];
const gateMoved = ({ sim, motion }: { sim: Sim; motion: Motion }): number =>
  whichMoved({ motion, options: [...GATE_COLOURS.map((colour) => [gateOf({ sim, colour })]), []] });

export default defineQuiz({
  room: 'cam-sequencer',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Bring the ball into the cup, past all three gates',
        'Bring the ball into the tray, past all three gates',
        'Bring the ball to the last gate, past the other two',
        'Raise all three gates at once, with the ball still at the top',
      ],
      answer: 0,
      witness: 'The solve: the crank turned the way each gate wants in turn (v0 6 left clicks then 5 right; v1 4 left, 5 right, 4 left; v2 5 right, 5 left, 4 right), the ball let through each gate in turn, waiting at the green and the purple gates, and rolling into the orange cup past the channel\'s far end, where the room is solved at once. A ball waiting at the purple gate, dropped through a pit into the grey tray under the channel (as a first try that turns the wrong way drops it), or held at the top with the gates up, does not solve it. The goal is "Bring the ball down the channel, through all three gates, to rest in the cup at the bottom."',
    },
    {
      id: 'ball-colour',
      kind: 'perception',
      text: 'What colour is the ball?',
      options: ['Red', 'Blue', 'White', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: a small coral-red ball at the near end of the channel, behind the yellow gate (#e2686f, accent 3 of the harbour palette).',
      check: {
        witness: [],
        read: ({ sim }) => ['red', 'blue', 'white', 'grey'].indexOf(colourOf({ sim, body: 'ball' })),
      },
    },
    {
      id: 'left-click-gate',
      kind: 'wiring',
      text: 'If you turn the crank one stop, its top coming toward you as you first stand, which gate moves?',
      options: GATES,
      answer: [1, 3, 0],
      witness: 'One stop of the crank with its top coming toward the player at the start (one action): the handle\'s own way, as Sim.clickMotion at the crank\'s top says against the line of sight from the spawn\'s eye (cos -0.77; the shaft lies across the view). The shaft and its three cams turn a twelfth of a turn. In v0 the green gate, up as first found, comes down off its cam; in v1 no gate moves; in v2 the yellow gate lifts (and the ball, let through with the green gate up, drops into the pit just past it).',
      check: { witness: ({ sim }) => [{ click: 'crank', times: topTowardYou({ sim }) }], read: gateMoved },
    },
    // Named by the crank's arm, not its top, here and in left-click-ball: read blind, "its top going away" can be taken
    // for the forward way, which would be reasoned to lift the first gate first (the yellow gate, right in v0), and
    // "its top coming toward you" for the way back, lifting the last first and leaving the ball where it is (right in
    // v0 and v1).
    // The arm hangs below the shaft, so it swings the other way from the top; the words do not say where it hangs.
    {
      id: 'right-click-gate',
      kind: 'wiring',
      text: 'If you turn the crank one stop, its arm swinging toward you as you first stand, which gate moves?',
      options: GATES,
      answer: [0, 1, 1],
      witness: 'One stop of the crank with its arm swinging toward the player at the start (one action): against the handle\'s own way, as Sim.clickMotion at the arm\'s end, where its knob is, says against the line of sight from the spawn\'s eye (cos 0.73 for the handle\'s way, the arm going away). The arm hangs down from the shaft\'s end, so this is the crank\'s top going away. In v0 the yellow gate lifts, all three now up (and the ball drops just past it); in v1 the green gate lifts; in v2 the green gate, up as first found, comes down.',
      check: { witness: ({ sim }) => [{ click: 'crank', times: -armAwayFromYou({ sim }) }], read: gateMoved },
    },
    {
      id: 'lid-past-yellow',
      kind: 'wiring',
      text: 'What lifts the lid in the channel floor just past the yellow gate?',
      options: ['The yellow gate, as it rises', 'The green gate, as it rises', 'The purple gate, as it rises', 'Any of the gates, as it rises'],
      answer: 1,
      witness: 'One click of the crank that moves the green gate (a left click in v0, a right click in v1 and v2, one action): the green lid just past the yellow gate, at the end of the green follower\'s rail up the channel\'s far side, rises or falls with it. The yellow gate\'s own lid lies past the purple gate, at the far end.',
      check: {
        witness: clickMovingLid,
        read: ({ sim, motion }) => {
          const lid = lidPastYellow({ sim });
          if (!lid || !lid.startsWith('follower') || !visiblyMoved({ motion, body: lid })) return -1;
          return GATE_COLOURS.indexOf(colourOf({ sim, body: lid }));
        },
      },
    },
    {
      id: 'left-click-ball',
      kind: 'intervention',
      text: 'If you turn the crank one stop, its arm swinging away from you as you first stand, what does the ball do?',
      options: BALL,
      answer: [STAYS, STAYS, DROPPED],
      witness: 'One stop of the crank with its arm swinging away from the player at the start (one action): the handle\'s own way, as Sim.clickMotion at the arm\'s end, where its knob is, says against the line of sight from the spawn\'s eye (cos 0.73). The arm hangs down from the shaft\'s end, so this is the crank\'s top coming toward the player, the move of left-click-gate. In v0 and v1 the yellow gate stays down and the ball stays behind it; in v2 the yellow gate lifts while the green gate is up, so the green lid just past it is up too, and the ball rolls through and drops through that pit into the tray.',
      check: { witness: ({ sim }) => [{ click: 'crank', times: armAwayFromYou({ sim }) }], read: ballOption },
    },
    {
      id: 'yellow-way',
      kind: 'hidden',
      text: 'As you first stand, which way of turning the crank lets the ball through the yellow gate without dropping it?',
      options: [
        'Its top toward you; the other way drops it',
        'Its top away from you; the other way drops it',
        'Either way, as long as you click slowly',
        'Neither way; both drop it',
      ],
      answer: [0, 0, 1],
      witness: 'Turn the crank with its top coming toward the player at the start (the way found as in left-click-gate, by Sim.clickMotion at the crank\'s top against the line of sight from the spawn\'s eye) until the yellow gate lifts (5 clicks in v0, 4 in v1, 1 in v2: one action), reset (one), and turn it with its top going away until it lifts (1, 2 or 5 clicks: one): three actions as witnessCost counts them, each click let settle (clicked singly, as a player would where a Shift-click overshoots, v1\'s is 4 + 1 + 2). The right way the ball goes through and waits at the green gate. The way that brings the green gate\'s lobe round after the yellow\'s keeps the green gate, and its lid just past the yellow gate, down as the ball goes through: top toward the player in v0 and v1, away in v2. The other way the green gate is already up when the yellow lifts, and the ball drops however slowly the crank is clicked.',
      check: {
        witness: ({ sim }) => {
          const toward = topTowardYou({ sim });
          return [{ click: 'crank', times: toward * clicksToLift({ sim, way: toward }) }];
        },
        read: ({ sim }) => {
          const towardOutcome = ballOption({ sim });
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const away = -topTowardYou({ sim: fresh }) as 1 | -1;
          play({ sim: fresh, steps: [{ click: 'crank', times: away * clicksToLift({ sim, way: away }) }] });
          const awayOutcome = ballOption({ sim: fresh });
          // Each way either brings the ball to the next gate or drops it; anything else is no option.
          if (![towardOutcome, awayOutcome].every((outcome) => outcome === AT_NEXT || outcome === DROPPED)) return -1;
          if (towardOutcome === AT_NEXT) return awayOutcome === AT_NEXT ? 2 : 0;
          return awayOutcome === AT_NEXT ? 1 : 3;
        },
      },
    },
  ],
});
