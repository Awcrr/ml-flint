//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Screw shutters' quiz: two shutters beside a window, each with a nut riding a threaded rod under it, the two rods end
// to end and turned together by a crank on the left one; the right rod lifts out, a spring then drawing its shutter
// back to its place, and two spares lie on a table. The crux is that the fitted rods share a hand of thread, so the
// crank carries both shutters the same way and only a spare of the other hand closes them together. The versions
// change the hand (right-handed in v0 and v1, left-handed in v2 and v3), so which way a click sends each shutter, and
// where cranking to the stop leaves the left one, follow the version; which spare is odd is too long a witness to ask.

import { add, dot, length, normalize, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, defineQuiz, play, tryPlay } from '../quiz.ts';

type Shutter = 'left shutter' | 'right shutter';

/** A shutter's place along the rail (x) in the room as first found. */
const startingX = ({ sim, shutter }: { sim: Sim; shutter: Shutter }): number =>
  atStart({ sim: new Sim(sim.desc) }).position(shutter)[0];

/** Where a shutter's outline stands along the rail: across the window. */
const outlineX = ({ sim, shutter }: { sim: Sim; shutter: Shutter }): number => {
  const outline = sim.desc.outlines.find((candidate) => candidate.body === shutter);
  if (!outline) throw new Error(`no outline for ${shutter}`);
  return outline.at[0];
};

/** Which way along the rail (x) is the player's right as it first stands: the sign of x in its right hand, from the
 * spawn's line of sight across the floor. */
const rightwardX = ({ sim }: { sim: Sim }): number => {
  const { at: [, eyeZ], look } = sim.desc.spawn;
  // Forward across the floor is (look x - eye x, look z - eye z); its right, with y up, is (-forward z, forward x).
  return Math.sign(-(look[2] - eyeZ)) || 1;
};

/** How far along the crank's arm its knob stands from the hub, as the view draws a crank (src/view/handles.ts). */
const KNOB_ALONG = 0.135;

/**
 * The way (a solution's signed `times`) that turns the crank with its arm swinging over away from the player as it
 * first stands, the spawn at eye height. The view draws the crank's arm along the handle's own x, its up turned
 * straight onto the handle's normal (src/view/handles.ts), which stands the arm up from the left rod's end; a click by
 * the handle's way moves the arm's tip as Sim.clickMotion says, and a tip moving along the line of sight from the eye
 * to it goes away. It is the handle's own way, +1, in every version; a click's button says nothing of it, since a click
 * pushes the crank at the spot clicked (src/play/push.ts): a left click on the arm's top sends it away, one under the
 * rod the other way.
 */
function awayWay({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('crank');
  if (handle.along) throw new Error('the crank\'s arm is laid along a way of its own');
  const rotation = sim.rotation(handle.body);
  // The turn that carries the handle's up (0, 1, 0) straight onto its normal carries its x to this.
  const [normalX, normalY, normalZ] = normalize(handle.normal);
  const arm: Vec3 = [1 - (normalX * normalX) / (1 + normalY), -normalX, -(normalX * normalZ) / (1 + normalY)];
  if (rotate(rotation, arm)[1] < 0.9) throw new Error('the crank\'s arm does not stand up');
  const tip = add(sim.position(handle.body), rotate(rotation, add(handle.at, scale(arm, KNOB_ALONG))));
  const sight = sub(tip, [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]]);
  const velocity = sim.clickMotion({ handleId: handle.id, at: tip })?.velocity;
  if (!velocity) throw new Error('the crank does not turn');
  const along = dot(velocity, sight) / (length(velocity) * length(sight));
  if (Math.abs(along) < SIGHT_SQUARE) throw new Error('the crank\'s arm moves across the line of sight, not plainly away or near');
  return along > 0 ? 1 : -1;
}

/** Turns of the crank (a click each), its arm swinging over away from the player (`away` 1) or toward it (-1). */
const turnCrank = ({ sim, away, turns }: { sim: Sim; away: 1 | -1; turns: number }): SolutionStep =>
  ({ click: 'crank', times: away * turns * awayWay({ sim }) });

// Which way a shutter went over the witness, as the player sees it: to its left, to its right, or not seen to move.
const WAY = ['To the left', 'To the right', 'It does not move'];
const wayOption = ({ sim, shutter }: { sim: Sim; shutter: Shutter }): number => {
  const moved = sim.position(shutter)[0] - startingX({ sim, shutter });
  if (Math.abs(moved) < SEEN.metres) return 2;
  return Math.sign(moved) === rightwardX({ sim }) ? 1 : 0;
};

/** Which of the colour question's options ('Orange', 'Blue', 'White', 'Black') a shutter's panel is drawn in, by its
 * hue, saturation and lightness; -1 for none of them. */
const shadeOf = ({ sim, shutter }: { sim: Sim; shutter: Shutter }): number => {
  const body = sim.desc.bodies.find((candidate) => candidate.id === shutter);
  const color = body?.parts[0]?.color;
  if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`no drawn colour for ${shutter}`);
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const brightest = Math.max(red, green, blue), dimmest = Math.min(red, green, blue), spread = brightest - dimmest;
  const lightness = (brightest + dimmest) / 2;
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
  if (lightness < 0.2) return 3;
  if (saturation < 0.2) return lightness > 0.8 ? 2 : -1;
  const sector = brightest === red ? (green - blue) / spread : brightest === green ? 2 + (blue - red) / spread : 4 + (red - green) / spread;
  const hue = (60 * sector + 360) % 360;
  if (hue >= 15 && hue <= 50) return 0;
  return hue >= 190 && hue <= 250 ? 1 : -1;
};

/** Within 15 cm: a shutter's run is 45 cm either way from where it starts, so a frame tells its outline, its far end,
 * where it began and a stop short of the outline apart at a glance. */
const NEAR = 0.15;

export default defineQuiz({
  room: 'screw-shutters',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option closes both shutters, so that the plain idea that shutters close a window picks none out: they
      // differ in whether the two meet edge to edge or overlap, and whether they cover the window's frame or sit
      // inside it, which the first view's outlines show.
      options: [
        'Close both shutters edge to edge, covering the window\'s frame',
        'Close both shutters edge to edge, inside the window\'s frame',
        'Close both shutters overlapping, covering the window\'s frame',
        'Close both shutters overlapping, inside the window\'s frame',
      ],
      answer: 0,
      witness: 'The first view shows the two outlines side by side across the window, edge to edge at its middle bar, and reaching past its frame all round (the window is smaller than the closed shutters, so the outlines show round it, as the parked shutters, taller than the frame, show too); the solve (the right rod swapped for the spare of the other hand, the crank turned ten times the closing way) brings both shutters onto them. The shutters hang in one plane, so they cannot overlap. The goal is "Close the two shutters onto their outlines across the window."',
    },
    {
      // The shutters' colour, not the count of rods on the table, which a rod-swap puzzle's habit of laying out one
      // right spare and one decoy gives from the words alone ("Two").
      id: 'shutter-colour',
      kind: 'perception',
      text: 'What colour are the shutters?',
      options: ['Orange', 'Blue', 'White', 'Black'],
      answer: 0,
      witness: 'The first view, in every version: the two shutters, one each side of the window, are orange, a warm amber, panels and frames alike; the board behind them is cream, the outlines across the window green.',
      check: {
        witness: [],
        // Both shutters' panels, by the colour they are drawn in.
        read: ({ sim }) => {
          const shades = (['left shutter', 'right shutter'] as Shutter[]).map((shutter) => shadeOf({ sim, shutter }));
          return shades.every((shade) => shade === shades[0]) ? shades[0] : -1;
        },
      },
    },
    {
      id: 'left-click-right-shutter',
      kind: 'wiring',
      text: 'If you turn the crank so its arm swings over away from you, which way does the right shutter move?',
      options: WAY,
      answer: [1, 1, 0, 0],
      witness: 'Three turns of the crank, its upright arm swinging over away from you (one action, a Shift-click works five; the handle\'s own way, +1, in every version, checked by Sim.clickMotion: the arm\'s tip moves along the line of sight from the spawn to it; a left click on the arm or knob pushes it so): the crank turns both rods through the coupling in the middle bearing, and both shutters slide 13.5 cm the same way. With right-handed rods (v0, v1) that is to the right, the right shutter into its pocket; with left-handed (v2, v3) to the left, the right shutter toward the middle.',
      check: { witness: ({ sim }) => [turnCrank({ sim, away: 1, turns: 3 })], read: ({ sim }) => wayOption({ sim, shutter: 'right shutter' }) },
    },
    {
      id: 'left-click-left-shutter',
      kind: 'intervention',
      text: 'If you turn the crank so its arm swings over away from you, which way does the left shutter move?',
      options: WAY,
      answer: [1, 1, 0, 0],
      witness: 'Three turns of the crank, its arm swinging over away from you (one action; +1, checked by Sim.clickMotion as for the right shutter): both shutters slide 13.5 cm the same way, to the right with right-handed rods (v0, v1), the left shutter toward the middle; to the left with left-handed (v2, v3), the left shutter into its pocket.',
      check: { witness: ({ sim }) => [turnCrank({ sim, away: 1, turns: 3 })], read: ({ sim }) => wayOption({ sim, shutter: 'left shutter' }) },
    },
    {
      id: 'right-click-to-stop',
      kind: 'intervention',
      text: 'If you keep turning the crank so its arm swings over toward you, until it stops, where does the left shutter end up?',
      options: [
        'Across the window, at the end of its run',
        'Away from the window, at the end of its run',
        'Toward the window, stopping short of it',
        'It does not move from where it began',
      ],
      answer: [1, 1, 0, 0],
      witness: 'Ten turns of the crank, its arm swinging over toward you (two actions, Shift-clicks of five; against the handle\'s way, -1, in every version, checked by Sim.clickMotion: the arm\'s tip moves back along the line of sight from the spawn, toward the eye), then one more, which it refuses at its stop (three actions): the crank\'s ten turns either way are the left shutter\'s whole run, and the right shutter goes the same way with it. With right-handed rods (v0, v1) these turns carry them left, the left shutter to the back of its pocket (and the right one onto its outline); with left-handed (v2, v3) right, the left shutter onto its outline across the window.',
      check: {
        witness: ({ sim }) => [turnCrank({ sim, away: -1, turns: 10 })],
        read: ({ sim }) => {
          // It stops there: one more turn that way, worked out on the room as first found, is refused.
          const oneMore = turnCrank({ sim: atStart({ sim: new Sim(sim.desc) }), away: -1, turns: 1 });
          if (!tryPlay({ sim, steps: [oneMore] }).refused.length) return -1;
          const shutter: Shutter = 'left shutter';
          const now = sim.position(shutter)[0], from = startingX({ sim, shutter }), outline = outlineX({ sim, shutter });
          // The far end of its run, as far from where it began as the outline is, the other way.
          const farEnd = 2 * from - outline;
          if (Math.abs(now - outline) < NEAR) return 0;
          if (Math.abs(now - farEnd) < NEAR) return 1;
          if (Math.abs(now - from) < SEEN.metres) return 3;
          // Toward the outline, but short of it.
          return Math.sign(now - from) === Math.sign(outline - from) ? 2 : -1;
        },
      },
    },
    {
      id: 'rod-out-spring',
      kind: 'hidden',
      text: 'If you turn the crank a few clicks, then lift out the right-hand rod under the window, what does the right shutter do?',
      options: [
        'It stays where the crank left it',
        'It slides back to where it began',
        'It slides back, but stops short of where it began',
        'It slides on to the far end of its run',
      ],
      answer: 1,
      witness: 'Three left clicks of the crank, then take the right rod (two actions): the right shutter, moved 13.5 cm by the clicks, slides back to where it began as the rod comes out, drawn by the coiled spring at the rail\'s right end, which holds it there while its rod is out (so it cannot be parked across the window and the left one wound on alone).',
      check: {
        witness: [{ click: 'crank', times: 3 }, { take: 'right rod' }],
        read: ({ sim }) => {
          if (sim.held() !== 'right rod') return -1;
          const from = startingX({ sim, shutter: 'right shutter' });
          // Where the clicks alone left it, on a fresh room.
          const clicked = atStart({ sim: new Sim(sim.desc) });
          play({ sim: clicked, steps: [{ click: 'crank', times: 3 }] });
          const leftAt = clicked.position('right shutter')[0], now = sim.position('right shutter')[0];
          if (Math.abs(leftAt - from) < SEEN.metres) return -1;
          if (Math.abs(now - from) < SEEN.metres) return 1;
          if (Math.abs(now - leftAt) < SEEN.metres) return 0;
          const sameSide = Math.sign(now - from) === Math.sign(leftAt - from);
          // Back part of the way: between where it began and where the clicks left it.
          if (sameSide && Math.abs(now - from) < Math.abs(leftAt - from)) return 2;
          // On past where the clicks left it, the same way, to the end of its run (45 cm from where it began).
          return sameSide && Math.abs(now - from) > 0.4 ? 3 : -1;
        },
      },
    },
  ],
});
