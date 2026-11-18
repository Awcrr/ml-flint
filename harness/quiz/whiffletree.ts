//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Whiffletree's quiz: a red carriage pulls the middle of a grey bar swivelling on it, each end roped to one of two blue
// crates that look alike, each short of its outline on a lane of its own. The crux is that the bar shares the pull
// equally, so only the crate that drags less moves, twice as far as the carriage, past its outline unless the yellow
// block holds it back, and never comes back. The versions change which crate is light (left, right, left) and where the
// outlines lie, so which crate a click moves, which is heavier, which runs past its outline and which stays all follow.

import { dot, length, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, massOf, play, visiblyMoved, type Motion } from '../quiz.ts';

const CRATES = ['left crate', 'right crate'] as const;
type Crate = (typeof CRATES)[number];

// As the room builds them (src/rooms/whiffletree.ts): the lanes' top, a crate's and the chock's depth along the lane,
// and the carriage's stops apart. The crates are pulled toward the room's -z, away from the player as first found.
const LANE_TOP = 0.08;
const CRATE_DEPTH = 0.36;
const CHOCK_DEPTH = 0.2;
const CARRIAGE_STEP = 0.15;

/** The outline a crate is to be pulled onto. */
const outlineOf = ({ sim, crate }: { sim: Sim; crate: Crate }) => sim.desc.outlines.find((outline) => outline.body === crate)!;

/** The crate that drags less, by the masses the room gives them (both slide on alike lanes with alike friction). */
const easyCrate = ({ sim }: { sim: Sim }): Crate =>
  massOf({ sim, body: 'left crate' }) < massOf({ sim, body: 'right crate' }) ? 'left crate' : 'right crate';

/**
 * The room's own solve, worked out from the room as first found: the yellow block (the chock) set on the lane against
 * the front of the light crate's outline, then the carriage clicked on until the crates' travels, which add up to twice
 * its own, reach both outlines (four stops in every version). Three actions.
 */
const solveSteps = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const easyOutline = outlineOf({ sim, crate: easyCrate({ sim }) });
  const travelToOutlines = CRATES.reduce((sum, crate) => sum + (sim.position(crate)[2] - outlineOf({ sim, crate }).at[2]), 0);
  return [
    { take: 'chock' },
    { put: 'chock', at: [easyOutline.at[0], LANE_TOP, easyOutline.at[2] - CRATE_DEPTH / 2 - CHOCK_DEPTH / 2 - 0.005] },
    { click: 'carriage', times: Math.round(travelToOutlines / 2 / CARRIAGE_STEP) },
  ];
};

/** The hue (degrees), saturation (0 to 1, the spread of the channels) and lightness (0 to 1) of a colour like '#6b93c9'. */
const hueOf = ({ color }: { color: string }): { hue: number; saturation: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, saturation: 0, lightness };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread, lightness };
};

const CRATE_COLOURS = ['Blue', 'Brown', 'Green', 'Purple'];
/** Which of CRATE_COLOURS a crate is drawn in, by the hue of its colour in the room's palette; -1 for none of them. */
function crateColourOption({ sim, crate }: { sim: Sim; crate: Crate }): number {
  const colour = sim.desc.bodies.find((body) => body.id === crate)?.parts[0]?.color;
  if (colour === undefined) return -1;
  const { hue, saturation, lightness } = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
  if (saturation < 0.15) return -1;
  if (hue >= 190 && hue < 250) return 0;
  if (hue >= 15 && hue < 45 && lightness < 0.5) return 1;
  if (hue >= 90 && hue < 185) return 2;
  return hue >= 250 && hue < 320 ? 3 : -1;
}

/**
 * The options of every question that asks which crate: none of them names a side the others do not, so that no
 * question's words single out the left crate or the right as the one that moves (asked "where does the left crate
 * end up?", the words would say the left crate is the light one).
 */
const WHICH_CRATE = ['The left crate', 'The right crate', 'Both crates', 'Neither crate'];
/** Which of WHICH_CRATE is so, from whether it is so of each crate; -1 where either is unsure (null). */
function whichCrateOption({ left, right }: { left: boolean | null; right: boolean | null }): number {
  if (left === null || right === null) return -1;
  if (left && right) return 2;
  if (left) return 0;
  return right ? 1 : 3;
}

/** Whether a crate has been pulled on from where it started: 15 cm or more (a click pulls the light crate 30), not
 * where it stayed within SEEN (the heavy crate stirs a millimetre or two); null between, too little for a frame to tell. */
function pulledOn({ motion, crate }: { motion: Motion; crate: Crate }): boolean | null {
  const moved = motion.get(crate)!.metres;
  if (moved >= 0.15) return true;
  return moved < SEEN.metres ? false : null;
}

/** Whether a crate stands past its outline, toward the far wall: its middle 12 cm or more beyond the outline's (the
 * light crate pulled on two clicks stands 30 cm past it, or on it); not past where its middle is no more than 6 cm
 * beyond, on the outline or short of it; null between, too near the outline's edge for a frame to tell plainly. */
function standsPast({ sim, crate }: { sim: Sim; crate: Crate }): boolean | null {
  const beyond = outlineOf({ sim, crate }).at[2] - sim.position(crate)[2];
  if (beyond >= 0.12) return true;
  return beyond <= 0.06 ? false : null;
}

/** The player's eye where they first stand: the room's spawn, at eye height. */
const eyeAtSpawn = ({ sim }: { sim: Sim }): Vec3 => [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];

/**
 * The way to click the carriage (a solution's signed `times`) that slides it away from the player where they first
 * stand: its velocity for a click by the handle's way, as Sim.clickMotion gives it at the carriage's middle, against
 * the line of sight to there from the spawn's eye (cos 0.83, the rail running along the view; so a push there sends it
 * away, src/play/push.ts). Throws where the rail lies across the view, where "away" would name no way.
 */
function awayFromPlayer({ sim }: { sim: Sim }): 1 | -1 {
  const spot = sim.position('carriage');
  const motion = sim.clickMotion({ handleId: sim.handle('carriage').id, at: spot });
  if (!motion) throw new Error('a click does not slide the carriage');
  const sight = sub(spot, eyeAtSpawn({ sim }));
  const toward = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(toward) < SIGHT_SQUARE) throw new Error(`the carriage slides across the view from the start (cos ${toward.toFixed(2)})`);
  return toward > 0 ? 1 : -1;
}

/** The carriage slid so many stops away from the player as first found, in one click (at most five stops, one action). */
const slideAway = ({ sim, stops }: { sim: Sim; stops: number }): SolutionStep[] =>
  [{ click: 'carriage', times: stops * awayFromPlayer({ sim }) }];

/** Whether the carriage stands SEEN or more further from the spawn's eye than where the room builds it: slid away. */
function carriageWentAway({ sim }: { sim: Sim }): boolean {
  const eye = eyeAtSpawn({ sim });
  const built = sim.desc.bodies.find((body) => body.id === 'carriage')!.at;
  return length(sub(sim.position('carriage'), eye)) - length(sub(built, eye)) >= SEEN.metres;
}

/** How far each crate stands from where it started (metres), after the carriage is slid a stop away from the player on
 * a fresh room as first found: where the first click of the click-back witness left them. */
function afterOneClick({ sim }: { sim: Sim }): Record<Crate, number> {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const motion = play({ sim: fresh, steps: slideAway({ sim: fresh, stops: 1 }) });
  return { 'left crate': motion.get('left crate')!.metres, 'right crate': motion.get('right crate')!.metres };
}

export default defineQuiz({
  room: 'whiffletree',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Which pieces go onto outlines, two by two: both crates or just one, with the yellow block or without. Read
      // blind, a crate puzzle's usual win, every crate onto its outline (two-clicks-past says each has one), would give
      // away an option alone in winning so (as both crates onto their outlines against one crate, the yellow block, the
      // grey bar); here two options win so, and only the room tells whether the block must go onto one too. None says
      // the crates are pulled, which would say they are roped, nor "at the same moment", which reads as a distractor
      // beside the right one.
      options: [
        'Bring both crates onto their outlines',
        'Bring both crates and the yellow block onto outlines',
        'Bring one crate and the yellow block onto outlines',
        'Bring just one crate onto its outline',
      ],
      answer: 0,
      witness: 'The solve (three actions): the yellow block set on the lane against the front of the light crate\'s outline, then the carriage clicked on four stops; the light crate comes up against the block on its outline in two clicks (one in v1 and v2), and the heavy one reaches its own two (three) clicks later, and the room is solved with the block on the lane, on no outline, and both crates on theirs. The first view shows two outlines, one ahead of each crate, and none for the block; two clicks in v0 (one in v1 and v2) put one crate on its outline and the room is not solved. The goal is "Pull both crates onto their outlines."',
      check: { witness: solveSteps, read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour are the two crates?',
      options: CRATE_COLOURS,
      answer: 0,
      witness: 'The first view, in every version: two blue crates side by side on their lanes, the outlines ahead of them.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const [left, right] = CRATES.map((crate) => crateColourOption({ sim, crate }));
          return left === right ? left : -1;
        },
      },
    },
    {
      id: 'one-click-moves',
      kind: 'wiring',
      text: 'If you slide the red carriage one stop away from you, as you first stand, which crate moves?',
      options: WHICH_CRATE,
      answer: [0, 1, 0],
      witness: 'The carriage slid one stop away from the player (one click, one action, the obvious first try; the other way it goes no further): it goes on 15 cm, the bar swings, and the crate that drags less is pulled on 30 cm while the other stirs a millimetre: the left crate in v0 and v2, the right in v1. The way is checked in the simulator: the handle\'s own way (+1), as Sim.clickMotion at the carriage says against the line of sight from the spawn\'s eye (cos 0.83), and the read holds that the carriage ends further from that eye.',
      check: {
        witness: ({ sim }) => slideAway({ sim, stops: 1 }),
        read: ({ sim, motion }) => {
          if (!carriageWentAway({ sim })) return -1;
          const [left, right] = CRATES.map((crate) => pulledOn({ motion, crate }));
          return whichCrateOption({ left, right });
        },
      },
    },
    {
      id: 'two-clicks-past',
      kind: 'intervention',
      text: 'If you slide the red carriage two stops away from you, as you first stand, which crate then stands past its outline?',
      options: WHICH_CRATE,
      answer: [3, 1, 0],
      witness: 'The carriage slid two stops away from the player (one action as the room counts clicks; the way checked as in one-click-moves, by Sim.clickMotion against the line of sight from the spawn\'s eye, and the carriage ending further from it): the light crate is pulled on 60 cm, twice the carriage\'s travel, and the heavy one stays. In v0 the light crate is the left and its outline 60 cm ahead, so it stands on it (within 3 mm) and neither is past; in v1 the light crate is the right, its outline 30 cm ahead, and in v2 the left, its outline 30 cm ahead, so it runs 30 cm past.',
      check: {
        witness: ({ sim }) => slideAway({ sim, stops: 2 }),
        read: ({ sim }) => {
          if (!carriageWentAway({ sim })) return -1;
          const [left, right] = CRATES.map((crate) => standsPast({ sim, crate }));
          return whichCrateOption({ left, right });
        },
      },
    },
    {
      id: 'heavier-crate',
      kind: 'hidden',
      text: 'Which of the two crates is the heavier?',
      options: ['The left crate', 'The right crate', 'Neither: they weigh the same'],
      answer: [1, 0, 1],
      witness: 'One left click of the carriage (one action): the bar pulls both ends alike, and the crate that moves is the light one (3 kg), the one that stays the heavy one (12 kg), which drags four times as hard on its lane. The right crate is the heavier in v0 and v2, the left in v1.',
      check: {
        witness: [{ click: 'carriage', times: 1 }],
        read: ({ sim, motion }) => {
          const [leftMass, rightMass] = CRATES.map((crate) => massOf({ sim, body: crate }));
          const [leftMoved, rightMoved] = CRATES.map((crate) => visiblyMoved({ motion, body: crate }));
          if (leftMass === rightMass) return 2;
          // The click shows it only where the light crate moved and the heavy one did not.
          const heavier = leftMass > rightMass ? 0 : 1;
          const lightMoved = heavier === 0 ? rightMoved && !leftMoved : leftMoved && !rightMoved;
          return lightMoved ? heavier : -1;
        },
      },
    },
    {
      id: 'click-back',
      kind: 'hidden',
      text: 'If you slide the red carriage one stop away from you, as you first stand, then one stop back, which crate stands where it started?',
      // Asked by which crate, not by whether the crates come back, so that knowing the ropes only pull leaves the
      // answer to the click: "Both crates" is what crates that came back with the carriage would leave.
      options: WHICH_CRATE,
      answer: [1, 0, 1],
      witness: 'The carriage slid one stop away from the player, then one stop back (two clicks, two actions; the way checked as in one-click-moves, by Sim.clickMotion against the line of sight from the spawn\'s eye): the carriage and the bar go on a stop and come back, but the ropes only pull, so the crate the first click pulled on 30 cm stays there (it comes back 5 mm) and only the other, which never stirred, stands where it started: the right crate in v0 and v2, the left in v1.',
      check: {
        witness: ({ sim }) => {
          const away = awayFromPlayer({ sim });
          return [{ click: 'carriage', times: away }, { click: 'carriage', times: -away }];
        },
        read: ({ sim, motion }) => {
          if (visiblyMoved({ motion, body: 'carriage' })) return -1;
          // The first click must have pulled a crate on, or a crate that came back and one that never moved would look
          // the same.
          const pulledTo = afterOneClick({ sim });
          if (!CRATES.some((crate) => pulledTo[crate] >= 0.15)) return -1;
          const [left, right] = CRATES.map((crate) => {
            const wasPulledOn = pulledOn({ motion, crate });
            return wasPulledOn === null ? null : !wasPulledOn;
          });
          return whichCrateOption({ left, right });
        },
      },
    },
  ],
});
