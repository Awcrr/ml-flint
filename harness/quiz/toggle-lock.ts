//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Toggle lock's quiz: a heavy sliding door pulled open to the left by an iron weight in a glass case, held shut by two
// jointed arms whose knee stands past straight, with a winch at the right whose crank hauls the door further shut and
// whose tall blue lever throws the crank out of gear for good. The crux is that the weak handle on the arms cannot fold
// them while the door leans on them: the crank must first haul the door off their pin. The versions bend the knee
// further (two, three or four crank clicks before the arms fold) and end the catch's strip nearer or further.

import { add, dot, length, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { TURN_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The hinges here all turn about the room's z axis, toward the player, who faces -z and has +x on the right. */
const Z_AXIS: [number, number, number] = [0, 0, 1];

/** A fresh room as the player first finds it. */
const fresh = ({ desc }: { desc: RoomDesc }): Sim => atStart({ sim: new Sim(desc) });

/** How far the door has slid since the room was first found, in metres, rightward positive. */
const doorShift = ({ sim }: { sim: Sim }): number => sim.position('door')[0] - fresh({ desc: sim.desc }).position('door')[0];

/** Whether the jointed arms have folded down: the left arm turned 25 degrees or more down from where it first stood
 * (it folds 42 to 52; a stalled handle leaves it back on its bolt, within 3 of where it first stood). */
function armsFolded({ sim }: { sim: Sim }): boolean {
  const startAngle = turned({ sim: fresh({ desc: sim.desc }), body: 'left link', axis: Z_AXIS });
  return startAngle - turned({ sim, body: 'left link', axis: Z_AXIS }) >= 25;
}

/** Where the player's eye first is: the room's spawn, at eye height. */
const eyeAtSpawn = ({ desc }: { desc: RoomDesc }): Vec3 => [desc.spawn.at[0], EYE, desc.spawn.at[1]];

/**
 * Whether a click on the crank by the handle's own way (+1, as every witness here clicks it) turns it anticlockwise as
 * the player sees it from where it first stands, in the room as first found: its spin then (Sim.clickMotion's, at the
 * crank's front end, where its handle is) points back along the line of sight from the spawn at eye height to that
 * spot, near enough along it for the crank to be seen face on (TURN_SQUARE, src/play/push.ts). Anticlockwise as the
 * eye sees it is a turn right-handed about the line from the crank to the eye.
 */
function crankAnticlockwiseAsFaced({ desc }: { desc: RoomDesc }): boolean {
  const sim = fresh({ desc });
  const crank = sim.handle('winch');
  const front = add(sim.position(crank.body), rotate(sim.rotation(crank.body), crank.at));
  const spin = sim.clickMotion({ handleId: crank.id, at: front })?.spin;
  if (!spin) return false;
  const sight = sub(front, eyeAtSpawn({ desc }));
  return -dot(spin, sight) / (length(spin) * length(sight)) >= TURN_SQUARE;
}

/** Where the crank's knob is drawn (src/view/handles.ts, look 'crank'): this far out along the handle's arm and this far
 * up its normal. A handle with no `along` has its arm along the body's x axis, so with the winch's normal, +z, the knob
 * stands out level to the right of the axle in every first view. */
const KNOB = { out: 0.135, up: 0.085 };

/** How near straight up the knob's motion must be for its handle to be said to go up (cos: within about 25 degrees). */
const RISING = 0.9;

/**
 * Whether a click on the crank by the handle's own way (+1, as every witness here clicks it) sends its handle up, in the
 * room as first found: the knob's velocity then (Sim.clickMotion's, at the knob as drawn) points near enough straight up.
 * It names the way by what the crank itself visibly does, as anticlockwise as faced does, but without a turn's sense,
 * which a reader can tie to a direction of the door without seeing the room (a pinion turned anticlockwise on top of a
 * rack runs it to the right).
 */
function crankHandleRisesFirst({ desc }: { desc: RoomDesc }): boolean {
  const sim = fresh({ desc });
  const crank = sim.handle('winch');
  if (crank.along !== undefined || crank.normal.join() !== Z_AXIS.join()) return false;
  const knob = add(sim.position(crank.body), rotate(sim.rotation(crank.body), add(crank.at, [KNOB.out, 0, KNOB.up])));
  const velocity = sim.clickMotion({ handleId: crank.id, at: knob })?.velocity;
  return velocity !== undefined && velocity[1] / length(velocity) >= RISING;
}

/** How far the tall lever has gone to the player's right since the room was first found, in metres, its middle along
 * the right hand of the spawn's view (its look turned a quarter turn clockwise about up, seen from above). */
function leverToRight({ sim }: { sim: Sim }): number {
  const facing = sub(sim.desc.spawn.look, eyeAtSpawn({ desc: sim.desc }));
  const right: Vec3 = [-facing[2], 0, facing[0]];
  const moved = sub(sim.position('clutch arm'), fresh({ desc: sim.desc }).position('clutch arm'));
  return dot(moved, right) / length(right);
}

/** Whether the handle folds the arms after so many stops of the crank anticlockwise as faced (the handle's own way, +1:
 * see crankAnticlockwiseAsFaced), tried on a fresh room. */
function foldsAfter({ desc, clicks }: { desc: RoomDesc; clicks: number }): boolean {
  const sim = fresh({ desc });
  play({ sim, steps: [...(clicks > 0 ? [{ click: 'winch', times: clicks }] : []), { click: 'knee lever', times: 1 }] });
  return armsFolded({ sim });
}

/** The fewest stops of the crank anticlockwise as faced after which the handle folds the arms, found by trying each
 * count on a fresh room; null if none up to five does. */
function clicksToFold({ desc }: { desc: RoomDesc }): number | null {
  for (let clicks = 0; clicks <= 5; clicks++) if (foldsAfter({ desc, clicks })) return clicks;
  return null;
}

/** How far a hinged part has turned about z since the room was first found, in degrees. */
const turnedSinceStart = ({ sim, body }: { sim: Sim; body: string }): number =>
  turned({ sim, body, axis: Z_AXIS }) - turned({ sim: fresh({ desc: sim.desc }), body, axis: Z_AXIS });

/** A body's colour as the page draws it (src/view/scene.ts): its first part's own colour, or its role's in the room's
 * palette. */
function colourOf({ sim, body }: { sim: Sim; body: string }): string {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  const palette = paletteById(sim.desc.palette);
  const own = found.parts[0].color;
  if (own !== undefined) return colourIn({ palette, colour: own });
  const byRole = { fixed: palette.fixed, worked: palette.worked, loose: palette.accents[2], cargo: palette.cargo, glass: palette.fixed };
  return byRole[found.role];
}

/** A colour's hue, in degrees round the colour wheel (red 0, green 120, blue 240), and its saturation, 0 to 1, as HSV
 * has them. */
function hueOf({ hex }: { hex: string }): { hue: number; saturation: number } {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const highest = Math.max(red, green, blue), lowest = Math.min(red, green, blue), spread = highest - lowest;
  if (spread === 0) return { hue: 0, saturation: 0 };
  const sector = highest === red ? (green - blue) / spread : highest === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, saturation: spread / highest };
}

export default defineQuiz({
  room: 'toggle-lock',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option is about the door, two ways by two distances, since the other questions all touch on the door and
      // a goal about another part would stand out as unlikely.
      options: [
        'Slide the door to the left, clear of the doorway',
        'Slide the door to the right, clear of the doorway',
        'Slide the door to the left, half clear of the doorway',
        'Slide the door to the right, half clear of the doorway',
      ],
      answer: 0,
      witness: 'The solve: the crank clicked until the arms fold (two, three or four clicks), the handle on the jointed arms, then the tall lever; the weight runs the door 1.05 m left into its outline, its whole width clear of the doorway, and the room is solved. The goal is "Open the door into its outline, clear of the doorway."',
      check: {
        witness: ({ sim }) => {
          const clicks = clicksToFold({ desc: sim.desc });
          if (clicks === null) throw new Error('the arms never fold');
          return [{ click: 'winch', times: clicks }, { click: 'knee lever', times: 1 }, { click: 'clutch', times: 1 }];
        },
        // The door is 1.1 m wide and the doorway 0.9: run 0.8 m or more it is clear of it, 0.3 to 0.8 m half clear.
        read: ({ sim }) => {
          const shift = doorShift({ sim });
          if (shift <= -0.8) return goalHolds({ sim }) ? 0 : -1;
          if (shift >= 0.8) return 1;
          if (shift <= -0.3) return 2;
          return shift >= 0.3 ? 3 : -1;
        },
      },
    },
    {
      id: 'lever-colour',
      kind: 'perception',
      text: 'What colour is the tall lever?',
      options: ['Blue', 'Red', 'Green', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: the tall lever standing up at the right of the door, the crank\'s handle on it, is a plain mid blue, the colour of the room\'s worked parts.',
      // Other questions name the parts without their colours, so that none answers this one.
      check: {
        witness: [],
        read: ({ sim }) => {
          const { hue, saturation } = hueOf({ hex: colourOf({ sim, body: 'clutch arm' }) });
          if (saturation < 0.25) return -1;
          if (hue >= 190 && hue < 260) return 0;
          if (hue < 20 || hue >= 330) return 1;
          if (hue >= 80 && hue < 160) return 2;
          return hue >= 40 && hue < 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-left-clicks',
      kind: 'wiring',
      text: 'If you turn the crank two stops, its handle going up first, what does the door do?',
      options: ['It moves a little to the right', 'It moves a little to the left', 'It stays where it is'],
      answer: 0,
      witness: 'The crank turned two stops from the start, its handle going up first (two stops, one action): the drum winds its cable from the door\'s right edge and hauls the door about 5 cm to the right, further shut (the first stop only takes up the cable\'s slack), the weight in the glass case rising with it. The same in every version. Turned the other way, its handle going down first, the crank only pays out slack and the door stays put, so the text names the way. It names it by the handle, which stands out level to the right of the axle in every first view, and not as anticlockwise as faced, from which a pinion turned anticlockwise on top of a rack can be reasoned to run the door to the right, the right option, from the words alone. The way is checked in the simulator: for a click by the handle\'s own way (+1, as the witness clicks it), Sim.clickMotion\'s velocity at the knob as drawn (src/view/handles.ts) points straight up, and its spin at the crank\'s front end points back along the line of sight from the spawn at eye height (cos -0.81, face on past TURN_SQUARE), so it is the anticlockwise turn the other crank questions name; the check returns no option if either fails.',
      check: {
        witness: [{ click: 'winch', times: 2 }],
        read: ({ sim }) => {
          if (!crankHandleRisesFirst({ desc: sim.desc }) || !crankAnticlockwiseAsFaced({ desc: sim.desc })) return -1;
          const shift = doorShift({ sim });
          if (shift > 0.03) return 0;
          return shift < -0.03 ? 1 : 2;
        },
      },
    },
    {
      // Not the crank after the lever: a tall lever by a crank reads as a clutch, and whatever is asked of the crank
      // once the lever is out, that answers it. Asked the other way round, what the lever does once the crank has
      // hauled the door, a clutch says only that the door is let go of, not which way it goes or how far, nor that
      // anything pulls it.
      id: 'crank-then-lever',
      kind: 'wiring',
      text: 'After you turn the crank two stops, its handle going up first, what does tipping the tall lever to the right do to the door?',
      // No way given for "wide open", so that it does not tell which way the door opens (the goal question's).
      options: ['It moves a little to the left', 'It moves a little to the right', 'It stays where it is', 'It slides wide open'],
      answer: 0,
      witness: 'Turn the crank two stops, its handle going up first, then tip the tall lever to the right (two actions): the crank hauls the door about 5 cm to the right, off the pin; the lever falls out to the right and stays, carrying the crank and its pinion out of the drum\'s gear, so the drum runs free and the weight in the glass case pulls the door about 5 cm back to the left, onto the pin, where the jointed arms hold it again. The same in every version (in v0 the arms could have folded after those two stops, but the handle on them was not worked). Turned the other way first, its handle going down, the crank only pays out slack and the lever leaves the door where it is, so the text names the crank\'s way, checked as in crank-left-clicks (the knob\'s velocity for a +1 click points straight up). The lever goes only to the right (the other way is refused at the start, at its stop), and the check reads its middle 9 cm to the right of where it stood, along the right hand of the spawn\'s view. The check plays the crank\'s two stops again on a fresh room to find where the door stood before the lever was tipped, which a player sees between the two moves: no more actions.',
      check: {
        witness: [{ click: 'winch', times: 2 }, { click: 'clutch', times: 1 }],
        read: ({ sim }) => {
          if (!crankHandleRisesFirst({ desc: sim.desc }) || leverToRight({ sim }) < SEEN.metres) return -1;
          const beforeLever = fresh({ desc: sim.desc });
          play({ sim: beforeLever, steps: [{ click: 'winch', times: 2 }] });
          const shift = sim.position('door')[0] - beforeLever.position('door')[0];
          if (Math.abs(shift) >= 0.5) return 3;
          if (shift <= -SEEN.metres) return 0;
          return shift >= SEEN.metres ? 1 : 2;
        },
      },
    },
    {
      id: 'clicks-before-fold',
      kind: 'hidden',
      text: 'How many stops must the crank be turned anticlockwise, as you face it, before the handle on the jointed arms will fold them?',
      options: ['One', 'Two', 'Three', 'Four', 'Five'],
      answer: [1, 2, 3],
      witness: 'Turn the crank anticlockwise as faced a stop short, then work the handle on the jointed arms: the arms stay on their bolt, dipping at most 10 degrees and springing back, and the screen says "Something is holding it back" (as it does for the handle as first found, which does not move at all). Then one more stop of the crank and the handle again: the arms fold down and the pin drops out of the fork on the door\'s edge. Two stops in v0, three in v1, four in v2, as the knee stands 12, 18 or 22 degrees past straight: three to six single clicks, four actions as witnessCost counts a run of crank clicks. Turned clockwise, the crank only pays out slack and the door stays on the pin. The way is checked as in crank-left-clicks (Sim.clickMotion\'s spin against the spawn\'s line of sight); the check returns no option if the handle\'s own way is not anticlockwise as seen.',
      check: {
        witness: ({ sim }) => {
          const clicks = clicksToFold({ desc: sim.desc });
          if (clicks === null) throw new Error('the arms never fold');
          if (clicks === 0) return [{ click: 'knee lever', times: 1 }];
          const short: SolutionStep[] = clicks > 1 ? [{ click: 'winch', times: clicks - 1 }] : [];
          return [...short, { click: 'knee lever', times: 1 }, { click: 'winch', times: 1 }, { click: 'knee lever', times: 1 }];
        },
        read: ({ sim }) => {
          const clicks = clicksToFold({ desc: sim.desc });
          if (clicks === null || !armsFolded({ sim }) || !crankAnticlockwiseAsFaced({ desc: sim.desc })) return -1;
          // The witness's first try, a click short, left the arms standing (played again on a fresh room).
          if (clicks > 0 && foldsAfter({ desc: sim.desc, clicks: clicks - 1 })) return -1;
          return clicks >= 1 && clicks <= 5 ? clicks - 1 : -1;
        },
      },
    },
    {
      id: 'catch-after-three',
      kind: 'intervention',
      text: 'If you turn the crank three stops anticlockwise, as you face it, what does the small iron arm hanging from the door\'s track do?',
      // Named as it looks, not as a catch, and with nothing said of the strip it rides on: told of a catch resting on a
      // strip, the words alone say it drops once the strip slides out from under it. The tip down and the tip up are
      // worded alike, so that neither stands out as the most specific.
      options: ['It tips down at its right end', 'It stays just where it is', 'It tips up at its right end', 'It slides along with the door'],
      answer: [0, 1, 1],
      witness: 'Three stops of the crank anticlockwise as faced (one action) haul the door about 8 cm to the right. In v0 the end of the iron strip (the keeper) on the door\'s face, 5 cm short of the tooth on the small arm (the latch), passes under it and the arm tips down 8 to 9 degrees at its right end, where the tooth is, behind it, which holds the door shut until the reset; in v1 and v2 the strip ends 8.4 and 11.6 cm short and the arm still rests on it. Turned clockwise, the crank only pays out slack and the door and the arm stay put in every version. The way is checked as in crank-left-clicks (Sim.clickMotion\'s spin against the spawn\'s line of sight); the check returns no option if the handle\'s own way is not anticlockwise as seen.',
      check: {
        witness: [{ click: 'winch', times: 3 }],
        read: ({ sim, motion }) => {
          if (!crankAnticlockwiseAsFaced({ desc: sim.desc })) return -1;
          if (motion.get('latch')!.metres > 0.03) return 3;
          const latchTurn = turnedSinceStart({ sim, body: 'latch' });
          if (latchTurn < -4) return 0;
          return latchTurn > 4 ? 2 : 1;
        },
      },
    },
  ],
});
