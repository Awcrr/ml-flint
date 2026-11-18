//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-line grab's quiz: a blue carriage on a gantry beam, two drums on it, a two-jawed grab hanging open on the left
// drum's line, the right drum's line working its jaws; a steel ball on a post in a pit on the left, a hopper over a tub
// on the right. The crux is that which line carries the grab decides what the other does: let down on the left drum
// alone it shuts, and the right drum turns only over the pit or the hopper. The questions never say which drum winds
// which line, which knowing such grabs would answer. One version, so no answer follows the version.

import { add, cross, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import { TURN_SQUARE, halfLengthAlong, pushedWay, toMiddleOf } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay, turned, visiblyMoved } from '../quiz.ts';

/** How far each jaw stands open from shut, in degrees: they are built open, 32 degrees, each turned about its own pin
 * (the left jaw about -z, the right about +z), and the head they hang from stays level. */
const jawOpening = ({ sim }: { sim: Sim }): { left: number; right: number } => ({
  left: turned({ sim, body: 'left jaw', axis: [0, 0, -1] }),
  right: turned({ sim, body: 'right jaw', axis: [0, 0, 1] }),
});
/** Whether both jaws are shut (under 10 degrees open; built open at 32). */
const jawsShut = ({ sim }: { sim: Sim }): boolean => {
  const { left, right } = jawOpening({ sim });
  return left < 10 && right < 10;
};

/** How far the right drum has turned since the room was first found, either way, in degrees (a quarter turn a stop). */
const rightDrumTurn = ({ sim }: { sim: Sim }): number => Math.abs(turned({ sim, body: 'closing drum', axis: [0, 0, -1] }));

/**
 * Which way a player's left click on a drum works it, in Sim.click's terms, as the page works a click (Player.wayOf,
 * src/play/push.ts): a push at the spot clicked, here a spot on the drum's face a little above its middle, seen from
 * where the player starts. A drum seen face on turns about the line of sight, so a left click turns it clockwise as
 * seen: on the left drum that hauls its line in (-1, against the handle's own way, which pays out, as the room's
 * build and solution count it), on the right drum it pays its line out (+1).
 */
function leftClickWay({ sim, drum }: { sim: Sim; drum: string }): 1 | -1 {
  const handle = sim.handle(drum);
  const pose = { at: sim.position(handle.body), rot: sim.rotation(handle.body) };
  const spot = add(pose.at, rotate(pose.rot, add(handle.at, [0, 0.06, 0])));
  const eye: [number, number, number] = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const motion = sim.clickMotion({ handleId: handle.id, at: spot });
  if (!motion) return 1;
  const { min, max } = sim.bounds(handle.body);
  const pushed = pushedWay({
    motion, sight: sub(spot, eye), normal: rotate(pose.rot, handle.normal),
    toMiddle: toMiddleOf({ spot, min, max }), halfLength: halfLengthAlong({ size: sub(max, min), along: motion.velocity }),
  });
  return pushed ? pushed.way : 1;
}

/** Where the player's eye first stands: the room's spawn, at eye height. */
const spawnEye = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/** The middle of a drum's face, where its handle is, in the room. */
function drumFace({ sim, drum }: { sim: Sim; drum: string }): Vec3 {
  const handle = sim.handle(drum);
  return add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
}

/**
 * The way to click a drum (a solution's signed `times`) that turns it clockwise as the player sees it from where it
 * first stands: the drum's spin for a click by the handle's way (Sim.clickMotion, at the middle of its face) against the
 * line of sight from the spawn's eye to that spot, a turn right-handed about the line of sight being clockwise as the
 * eye sees it. The drums are seen face on (cos 0.97 for the left one).
 */
function clockwiseAsFaced({ sim, drum }: { sim: Sim; drum: string }): 1 | -1 {
  const face = drumFace({ sim, drum });
  const motion = sim.clickMotion({ handleId: sim.handle(drum).id, at: face });
  if (!motion?.spin) throw new Error(`a click does not turn the ${drum}`);
  const sight = sub(face, spawnEye({ sim }));
  const along = dot(motion.spin, sight) / (length(motion.spin) * length(sight));
  if (Math.abs(along) < TURN_SQUARE) throw new Error(`the ${drum} is seen side on from the start (cos ${along.toFixed(2)})`);
  return along > 0 ? 1 : -1;
}

/** How far a drum has turned clockwise as the player first faces it, in degrees (a quarter turn a stop): about the line
 * of sight from the spawn's eye to the middle of its face, right-handed. */
const clockwiseTurn = ({ sim, drum }: { sim: Sim; drum: string }): number =>
  turned({ sim, body: sim.handle(drum).body, axis: sub(drumFace({ sim, drum }), spawnEye({ sim })) });

/** The way from one drum's face to another's, along the carriage's front. */
const drumToDrum = ({ sim, drum, toward }: { sim: Sim; drum: string; toward: string }): Vec3 =>
  sub(drumFace({ sim, drum: toward }), drumFace({ sim, drum }));

/**
 * The way to click a drum (a solution's signed `times`) that turns its top toward another drum, as the player sees it
 * from the front: the velocity Sim.clickMotion gives the top of the drum's face (its radius, 10 cm, above the middle)
 * for a click by the handle's way, against the way from its face to the other drum's. The drums stand side by side on
 * the carriage's front, turning about axes that point at the player, so a drum's top moves straight along that way.
 */
function topTowardWay({ sim, drum, toward }: { sim: Sim; drum: string; toward: string }): 1 | -1 {
  const top = add(drumFace({ sim, drum }), [0, 0.1, 0]);
  const motion = sim.clickMotion({ handleId: sim.handle(drum).id, at: top });
  if (!motion?.spin) throw new Error(`a click does not turn the ${drum}`);
  const way = drumToDrum({ sim, drum, toward });
  const along = dot(motion.velocity, way) / (length(motion.velocity) * length(way));
  if (Math.abs(along) < 0.9) throw new Error(`the ${drum}'s top does not move along toward the ${toward} (cos ${along.toFixed(2)})`);
  return along > 0 ? 1 : -1;
}

/** How far a drum has turned its top toward another drum since the room was first found, in degrees (a quarter turn a
 * stop): about the axis that turns straight up toward the other drum. */
const topTowardTurn = ({ sim, drum, toward }: { sim: Sim; drum: string; toward: string }): number =>
  turned({ sim, body: sim.handle(drum).body, axis: cross([0, 1, 0], drumToDrum({ sim, drum, toward })) });

/** The hue (degrees) and spread (0 to 1, how far from grey) of a colour like '#5f8fb0'. */
const hueOf = ({ color }: { color: string }): { hue: number; spread: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, spread };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, spread };
};

/** The carriage's colour as drawn: its first part's own colour, or, as it has none, the palette's colour for parts a
 * click works (src/view/scene.ts, colourOf). */
const carriageColour = ({ sim }: { sim: Sim }): string => {
  const palette = paletteById(sim.desc.palette);
  const crab = sim.desc.bodies.find((body) => body.id === 'crab')!;
  const own = crab.parts[0].color;
  return own !== undefined ? colourIn({ palette, colour: own }) : palette.worked;
};

export default defineQuiz({
  room: 'two-line-grab',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Where the ball ends, never said as dropped or held: either tray, named by its side alone (another question names
      // the pit and the hopper, and a hopper is where a load goes), the post, or the grab. Three of the four let the
      // ball go, so a goal that works the jaws both ways picks out none of them.
      options: [
        'Get the steel ball into the tray on the right',
        'Get the steel ball into the tray on the left',
        'Get the steel ball onto the top of the post',
        'Get the steel ball into the grab\'s jaws',
      ],
      answer: 0,
      witness: 'The first view and the solve: the ball stands on the post in the tray on the left; the tray on the right, under the hopper, has an orange floor, and balloons fall when the jaws open in the air and the ball drops through the funnel into it; the ball held in the grab, even let down into the funnel, solves nothing. The goal is "Drop the steel ball into the hopper."',
    },
    {
      id: 'carriage-colour',
      kind: 'perception',
      text: 'What colour is the carriage on the beam?',
      options: ['Blue', 'Red', 'Yellow', 'Green'],
      answer: 0,
      witness: 'The first view: the carriage in the middle of the beam, and the two drums on its front, are steel blue (the workshop palette\'s colour for parts a click works, #5f8fb0).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, spread } = hueOf({ color: carriageColour({ sim }) });
          if (spread < 0.1) return -1;
          if (hue >= 180 && hue <= 260) return 0;
          if (hue < 20 || hue > 340) return 1;
          if (hue >= 40 && hue <= 70) return 2;
          return hue >= 80 && hue <= 170 ? 3 : -1;
        },
      },
    },
    {
      id: 'which-drum-shuts',
      kind: 'wiring',
      text: 'Which drum on the carriage, clicked as you first find it, shuts the grab\'s jaws?',
      options: ['The left drum', 'The right drum', 'Either drum', 'Neither drum'],
      answer: 0,
      witness: 'Right-click the right drum (one action), the way that would haul its line in: it does not turn, and the room says "Something is holding it back"; the jaws stay open (a left click is held the same). Right-click the left drum (one action): it lets the grab down a hand\'s breadth and both jaws swing shut, the right drum\'s line, with 5 cm of slack, taking the weight and drawing the crosshead up. Two actions. (A left click on the left drum raises the grab, its jaws open.)',
      check: {
        // A right click is the other way from a left click.
        witness: ({ sim }) => [{ click: 'closing drum', times: -leftClickWay({ sim, drum: 'closing drum' }) }],
        read: ({ sim }) => {
          const rightShuts = jawsShut({ sim });
          // Not seen in this room: the left drum is then tried on a fresh room, a reset more.
          const room = rightShuts ? atStart({ sim: new Sim(sim.desc) }) : sim;
          play({ sim: room, steps: [{ click: 'holding drum', times: -leftClickWay({ sim: room, drum: 'holding drum' }) }] });
          const leftShuts = jawsShut({ sim: room });
          if (leftShuts) return rightShuts ? 2 : 0;
          return rightShuts ? 1 : 3;
        },
      },
    },
    {
      id: 'left-click-left-drum',
      kind: 'intervention',
      // The way is named by where the drum's top goes, not as clockwise: "clockwise" reads as winding in, which on the
      // left drum it is. Whether the top going toward the middle winds in or pays out turns on which side
      // of the drum its line leaves, which the words do not say.
      text: 'If you turn the left drum on the carriage one stop, its top toward the right drum, what happens?',
      // The grab moved up or down (the holding line's drum, either way it winds), the jaws shut (the closing line's,
      // hauled in), or nothing (a drum held, as the right one is): each a guess at which drum this is.
      options: ['The whole grab rises a little', 'The whole grab drops a little', 'Only the grab\'s jaws swing shut', 'Nothing: the drum will not turn'],
      answer: 0,
      witness: 'Turn the left drum one stop, its top toward the right drum (one action; that is clockwise as faced from the start, the way a click on its face, seen face on, turns it): it hauls its line in, and the grab rises 20 cm, level, its jaws open as they were. The way is checked in the simulator: the velocity Sim.clickMotion gives the top of the drum\'s face for a click by the handle\'s way (+1) points straight away from the right drum (cos -1.00), so its top toward the right drum is -1, the way the witness played when the question said "clockwise" and before that "left-click"; the read holds the drum turned 89 degrees that way. The other way it pays out and the grab drops 16 cm.',
      check: {
        witness: ({ sim }) => [{ click: 'holding drum', times: topTowardWay({ sim, drum: 'holding drum', toward: 'closing drum' }) }],
        read: ({ sim, motion }) => {
          // The witness's click is the way the question names: the drum's top turned toward the right drum.
          if (visiblyMoved({ motion, body: 'holding drum' }) && topTowardTurn({ sim, drum: 'holding drum', toward: 'closing drum' }) < 45) return -1;
          const rose = sim.position('head')[1] - atStart({ sim: new Sim(sim.desc) }).position('head')[1];
          if (rose >= SEEN.metres) return 0;
          if (rose <= -SEEN.metres) return 1;
          if (jawsShut({ sim })) return 2;
          return visiblyMoved({ motion, body: 'holding drum' }) ? -1 : 3;
        },
      },
    },
    {
      id: 'left-clicks-up',
      kind: 'hidden',
      text: 'How many stops clockwise, as you face it, does the left drum turn before it goes no further?',
      options: ['None at all', 'Just one', 'Two or three', 'Five or more'],
      answer: 1,
      witness: 'Work the left drum clockwise as faced from the start twice (two actions): the first turns it a stop and raises the grab, the second is refused, "It goes no further that way": the grab hangs one stop below its highest as first found. The way is checked as in the question before: the drum\'s spin for a click by the handle\'s way (Sim.clickMotion) against the line of sight from the spawn at eye height says clockwise is -1, the way the witness played before, when the question said "left-clicks"; the read holds the one stop taken clockwise about that line. Anticlockwise it goes five stops.',
      check: {
        witness: ({ sim }) => {
          const way = clockwiseAsFaced({ sim, drum: 'holding drum' });
          return [{ click: 'holding drum', times: way }, { click: 'holding drum', times: way }];
        },
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return 0;
          // The stop taken is the way the question names: the drum turned clockwise as the player first faces it.
          if (refused.includes(1)) return clockwiseTurn({ sim, drum: 'holding drum' }) >= 45 ? 1 : -1;
          // Not seen in this room: count on to the fifth, to tell two or three from five or more.
          const way = clockwiseAsFaced({ sim, drum: 'holding drum' });
          const more = tryPlay({ sim, steps: [3, 4, 5].map(() => ({ click: 'holding drum', times: way })) });
          if (!more.refused.length) return 3;
          return Math.min(...more.refused) < 2 ? 2 : -1;
        },
      },
    },
    {
      id: 'right-drum-turns',
      kind: 'hidden',
      text: 'When does the right drum on the carriage turn, if you click it?',
      options: [
        'Only with the carriage over the pit or the hopper',
        'Only with the carriage at either end of the beam',
        'Only once the left drum has been turned a stop',
        'Whenever it is clicked, wherever the carriage is',
      ],
      answer: 0,
      witness: 'Right-click the right drum as first found (one action; a left click is held the same): it does not turn, and the room says "Something is holding it back" (a spoke behind it meets a rail over the beam). Run the carriage four stops left, over the pit (one action), and right-click it again (one action): it turns, hauling its line in, and the jaws shut. Three actions, which rule out the beam\'s ends (the pit is two stops short of one) and the left drum first; the rail is cut away over the pit and the hopper alone (at the beam\'s ends, and with the grab raised or shut mid-beam, it still holds).',
      check: {
        // A right click, which hauls its line in (a left click pays it out).
        witness: ({ sim }) => [{ click: 'closing drum', times: -leftClickWay({ sim, drum: 'closing drum' }) }],
        read: ({ sim }) => {
          // As first found: in the middle of the beam, the left drum never turned.
          if (rightDrumTurn({ sim }) >= 45) return 3;
          const rightClick = -leftClickWay({ sim, drum: 'closing drum' });
          play({ sim, steps: [{ click: 'crab', times: -4 }, { click: 'closing drum', times: rightClick }] });
          // Over the pit, two stops short of the beam's left end, the left drum still never turned.
          return rightDrumTurn({ sim }) >= 45 ? 0 : -1;
        },
      },
    },
  ],
});
