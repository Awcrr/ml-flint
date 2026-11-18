//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stepped pulleys' quiz: a sluice gate wound up by a hand crank through a flat belt on two stepped pulleys, a slider
// over the belt shifting it from pair to pair of steps, starting on the middle pair. The crux is that the belt slips
// once it must pull too hard: on the middle pair, and where the crank's big step drives the upper pulley's small one;
// only the crank's small step driving the upper's big one lifts the gate. The versions turn both pulleys end for end
// (v1) and cross the belt (v2), so where the slider must go and which clicks of the crank wind follow the version.

import { add, cross, dot, normalize, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

/** Five clicks of the hand crank one way (a solution's sign, 1 the handle's own way: see towardWay for which that is
 * to the eye): one action, a Shift-click. */
const crank = ({ way }: { way: 1 | -1 }): SolutionStep => ({ click: 'crank', times: 5 * way });
/** The slider moved so many stops from where it starts (1 the handle's own way: see slidRight for which that is to the
 * eye): one action, or none. */
const slider = ({ stops }: { stops: number }): SolutionStep[] => (stops ? [{ click: 'fork', times: stops }] : []);

/** The player's eye where it first stands: the room's spawn, at eye height. */
const eyeOf = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/** Where the gate and the slider stand as first found: a fresh room in the same version, come to rest. */
const firstFound = new WeakMap<RoomDesc, { gate: number; fork: number }>();
function asFirstFound({ desc }: { desc: RoomDesc }): { gate: number; fork: number } {
  let found = firstFound.get(desc);
  if (!found) {
    const sim = atStart({ sim: new Sim(desc) });
    found = { gate: sim.position('gate')[1], fork: sim.position('fork')[0] };
    firstFound.set(desc, found);
  }
  return found;
}

/** How far the gate stands above where it was first found, on its sill, in metres. */
const risen = ({ sim }: { sim: Sim }): number => sim.position('gate')[1] - asFirstFound({ desc: sim.desc }).gate;

/**
 * How far the slider has gone to the player's right since it was first found, in metres, the player's right being as
 * it first stands: level and square to its first look from the spawn's eye. The slider runs along the room's x, so it
 * is the x it has gone times the x of that right.
 */
function slidRight({ sim }: { sim: Sim }): number {
  const right = normalize(cross(sub(sim.desc.spawn.look, eyeOf({ sim })), [0, 1, 0]));
  return (sim.position('fork')[0] - asFirstFound({ desc: sim.desc }).fork) * right[0];
}

/**
 * The way of a click on the hand crank (a solution's sign: 1, the handle's own way, or -1) that turns the top of its
 * stepped pulley toward the player as it first stands, the spawn at eye height: by the velocity of the top of the
 * pulley's middle step (10 cm in every version) for a click by the handle's way (Sim.clickMotion), against the line of
 * sight from the eye to it. The crank's shaft runs across the view, so its top moves plainly toward the eye or away
 * (push.ts's SIGHT_SQUARE); found on a fresh room, the same in each version: the handle's own way, +1, in all three.
 */
const towardWays = new WeakMap<RoomDesc, 1 | -1>();
function towardWay({ sim }: { sim: Sim }): 1 | -1 {
  let found = towardWays.get(sim.desc);
  if (found === undefined) {
    const fresh = atStart({ sim: new Sim(sim.desc) });
    const top = add(fresh.position('crank cone'), [0, 0.1, 0]);
    const velocity = fresh.clickMotion({ handleId: fresh.handle('crank').id, at: top })?.velocity;
    if (!velocity) throw new Error('the crank has no motion to read');
    const toward = dot(normalize(velocity), normalize(sub(eyeOf({ sim: fresh }), top)));
    if (Math.abs(toward) < SIGHT_SQUARE) throw new Error('the top of the crank\'s pulley moves neither plainly toward the eye nor away');
    found = toward > 0 ? 1 : -1;
    towardWays.set(sim.desc, found);
  }
  return found;
}

/**
 * Every setting from which five clicks of the crank lift the gate visibly: the slider at each of its three stops (one
 * left of where it starts, where it starts, one right), the crank clicked either way, each tried on a fresh room. Worked
 * out from the room, for the witnesses that go straight to the setting that lifts; never by the version.
 */
const liftingSettings = new WeakMap<RoomDesc, { stops: number; way: 1 | -1 }[]>();
function settingsThatLift({ desc }: { desc: RoomDesc }): { stops: number; way: 1 | -1 }[] {
  let found = liftingSettings.get(desc);
  if (!found) {
    found = [];
    for (const stops of [-1, 0, 1]) {
      for (const way of [1, -1] as const) {
        const sim = atStart({ sim: new Sim(desc) });
        play({ sim, steps: [...slider({ stops }), crank({ way })] });
        if (risen({ sim }) >= SEEN.metres) found.push({ stops, way });
      }
    }
    liftingSettings.set(desc, found);
  }
  return found;
}

/** The one stop of the slider from which the crank lifts the gate, and the way it winds there (the handle's own way
 * where both do). Throws where no stop lifts it, or more than one does, which would leave the questions on it no one answer. */
function liftingSetting({ desc }: { desc: RoomDesc }): { stops: number; way: 1 | -1 } {
  const lifting = settingsThatLift({ desc });
  const stops = new Set(lifting.map((setting) => setting.stops));
  if (stops.size !== 1) throw new Error(`the crank lifts the gate from ${stops.size} stops of the slider`);
  return lifting.find((setting) => setting.way === 1) ?? lifting[0];
}

/** The hue (degrees) and saturation (0 to 1) of a colour like '#7fb069'. */
function hueOf({ color }: { color: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  const lightness = (most + least) / 2;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / (1 - Math.abs(2 * lightness - 1)) };
}

export default defineQuiz({
  room: 'stepped-pulleys',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four heights well apart (a rise of a few centimetres, 30 cm, 60 cm and 1.3 m), so that no two could be the
      // same: "halfway up its frame" was, with the gate's foot there, nearly the right one.
      options: [
        'Raise the gate until its top meets the lintel',
        'Raise the gate until its foot is level with the lintel',
        'Raise the gate until its top is halfway to the lintel',
        'Raise the gate until its foot just clears the sill',
      ],
      answer: 0,
      witness: 'The first view shows the gate\'s outline in the top of its frame, its top under the lintel and its foot 0.72 m up, well below the lintel; the solve (the slider one stop to the slow pair, then 23 clicks of the crank the winding way) ends as the gate comes up into it against the lintel, where its slide stops. The goal is "Raise the sluice gate into its outline."',
    },
    {
      id: 'pulley-colour',
      kind: 'perception',
      text: 'What colour are the two stepped pulleys the belt runs on?',
      options: ['Green', 'Blue', 'Brown', 'Grey'],
      answer: 0,
      witness: 'The first view, in every version: both stepped pulleys are pale green with cream stripes (the workshop palette\'s third accent, #7fb069); the crank\'s handle, the slider and the cable drum are blue.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const colours = ['crank cone', 'drum'].map((body) => sim.desc.bodies.find((candidate) => candidate.id === body)!.parts[0].color);
          if (colours.some((colour) => colour === undefined || colour !== colours[0])) return -1;
          const { hue, saturation } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: colours[0]! }) });
          if (saturation < 0.15) return 3;
          if (hue >= 70 && hue <= 170) return 0;
          if (hue >= 180 && hue <= 260) return 1;
          return hue >= 10 && hue <= 50 ? 2 : -1;
        },
      },
    },
    {
      // To the left, not the right: to the right goes to the slow pair in v0, which the habit that a crank sits on its
      // small step for force would pick blind; to the left goes to the fast pair there.
      id: 'slider-right-click',
      kind: 'wiring',
      text: 'If you move the slider over the belt one stop to your left, which step of the lower stepped pulley is the belt then on?',
      options: ['Its largest step', 'Its smallest step', 'Its middle step, where it was'],
      answer: [0, 1, 0],
      witness: 'The slider one stop to the left (one action): it carries the belt onto the next pair of steps, at the crank\'s 14 cm step (its largest) in v0 and v2, and at its 6 cm step (its smallest) in v1, where both pulleys stand end for end. Left is the handle\'s way reversed (-1), checked in the simulator: the read finds the slider gone 12 cm along -x, to the left of the player as it first stands at the spawn (its right is +x, cos 0.90), and answers only if it went so.',
      check: {
        witness: [{ click: 'fork', times: -1 }],
        read: ({ sim }) => {
          if (slidRight({ sim }) > -0.06) return -1;
          // The belt is drawn and drives only on the pair at the slider's stop; its pulley on the crank's shaft.
          const crankJoint = sim.desc.joints.find((joint) => joint.b === 'crank cone')!.id;
          const onCrank = (belt: RoomDesc['belts'][number]) => belt.pulleys.find((pulley) => pulley.joint === crankJoint)!.radius;
          const there = sim.desc.belts.filter((belt) => sim.belt(belt.id) !== null);
          if (there.length !== 1) return -1;
          const radii = sim.desc.belts.map(onCrank), here = onCrank(there[0]);
          if (here === Math.max(...radii)) return 0;
          return here === Math.min(...radii) ? 1 : 2;
        },
      },
    },
    {
      id: 'lifting-stop',
      kind: 'hidden',
      text: 'Where must the slider over the belt stand for the hand crank to lift the gate?',
      options: ['At its left stop', 'At its middle stop, where it starts', 'At its right stop', 'At any of its three stops'],
      answer: [2, 0, 2],
      witness: 'The crank five clicks each way as first found (two Shift-clicks): the belt runs, the upper pulley stands still and the gate does not stir. Then the slider one stop and five clicks the winding way (two actions): the gate rises 11 to 14 cm, at the right stop in v0 and v2, the left in v1, where the crank\'s small step drives the upper pulley\'s big one; at the other end the belt slips too.',
      check: {
        witness: [crank({ way: 1 }), crank({ way: -1 })],
        read: ({ sim }) => {
          const stops = new Set(settingsThatLift({ desc: sim.desc }).map((setting) => setting.stops));
          if (risen({ sim }) >= SEEN.metres) return stops.size === 3 ? 3 : 1;
          if (risen({ sim }) > 0.01) return -1;
          const setting = liftingSetting({ desc: sim.desc });
          play({ sim, steps: [...slider({ stops: setting.stops }), crank({ way: setting.way })] });
          if (risen({ sim }) < SEEN.metres) return -1;
          const moved = sim.position('fork')[0] - asFirstFound({ desc: sim.desc }).fork;
          if (moved <= -0.06) return 0;
          return moved >= 0.06 ? 2 : -1;
        },
      },
    },
    {
      // One question for which way the crank winds, after the slider's first stop to the right: no other question's
      // words name a way of the crank, so none can point at the one that lifts.
      id: 'crank-clicks-after-slider',
      kind: 'wiring',
      text: 'If you move the slider over the belt one stop to your right, which way of turning the hand crank then lifts the gate?',
      options: [
        'Turning its top toward you, not away',
        'Turning its top away from you, not toward',
        'Either way, toward you or away from you',
        'Neither way, toward you nor away from you',
      ],
      answer: [0, 3, 1],
      witness: 'The slider one stop right (one action), then five clicks of the crank turning its top toward you and five turning it away (two more): in v0 the belt is on the slow pair, toward you lifts the gate 12 cm and away pays the cable out over it, the gate staying up; in v1 it is on the fast pair, the crank\'s big step driving the upper pulley\'s small one, and slips both ways, the gate never stirring; in v2, the belt crossed, toward you turns the drum back onto its stop and the belt slips, and away lifts the gate 11 cm. The ways are checked in the simulator: the read finds the slider gone 12 cm to the right of the player at the spawn (+x, cos 0.90); and toward you is the crank\'s own way (+1), as Sim.clickMotion at the top of its pulley gives a velocity toward the spawn\'s eye (cos 0.70).',
      check: {
        witness: ({ sim }) => [{ click: 'fork', times: 1 }, crank({ way: towardWay({ sim }) })],
        read: ({ sim }) => {
          if (slidRight({ sim }) < 0.06) return -1;
          const byToward = risen({ sim });
          play({ sim, steps: [crank({ way: towardWay({ sim }) === 1 ? -1 : 1 })] });
          const byAway = risen({ sim }) - byToward;
          // A lift is 10 cm or more and a slip half a millimetre: a rise between 1 cm and SEEN is neither.
          if ([byToward, byAway].some((rise) => rise > 0.01 && rise < SEEN.metres)) return -1;
          const towardLifts = byToward >= SEEN.metres, awayLifts = byAway >= SEEN.metres;
          if (towardLifts && awayLifts) return 2;
          if (towardLifts) return 0;
          return awayLifts ? 1 : 3;
        },
      },
    },
    {
      id: 'crank-back',
      kind: 'hidden',
      text: 'Once you have cranked the gate partway up, what does it do when you click the hand crank back the other way?',
      options: [
        'It stays up, its cable going slack',
        'It sinks back down to its sill',
        'It stays up, the crank refusing to turn back',
        'It sinks a little way, then catches',
      ],
      answer: 0,
      witness: 'The slider to the pair that lifts and five clicks the winding way (two actions), then five clicks back (one more): the crank and the drum turn back, paying the cable out, and it sags while the gate stays where it was (within 3 mm), held by the pawl on the frame\'s right post in the rack up its edge, not by the cable.',
      check: {
        witness: ({ sim }) => {
          const setting = liftingSetting({ desc: sim.desc });
          return [...slider({ stops: setting.stops }), crank({ way: setting.way })];
        },
        read: ({ sim }) => {
          const lifted = risen({ sim });
          if (lifted < SEEN.metres) return -1;
          const motion = play({ sim, steps: [crank({ way: liftingSetting({ desc: sim.desc }).way === 1 ? -1 : 1 })] });
          const after = risen({ sim });
          if (after < 0.01) return 1;
          if (lifted - after >= 0.01) return 3;
          // Still up: the crank turned back and the drum with it, paying out cable the gate does not take, or the crank
          // would not turn.
          if (!visiblyMoved({ motion, body: 'crank cone' })) return 2;
          return visiblyMoved({ motion, body: 'drum' }) ? 0 : -1;
        },
      },
    },
  ],
});
