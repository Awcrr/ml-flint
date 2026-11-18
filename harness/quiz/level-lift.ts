//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Two-arm lift's quiz: a tray on the ends of two arms pivoted one above the other on an upright on top of a wall, a box
// on the tray, a crank on the lower arm's hub, and a red block that carries the upper arm's pivot up and down the
// upright a notch a click. The crux is that the tray rides level only with the arms parallel: as found the upper pivot
// is too low, the tray looks level, and cranking leans it toward the wall until the box slides off. The versions change
// how far apart the pins on the tray's post are, so how many clicks up the block must go, and whether two clicks of the
// crank already shed the box, follow the version; what a click on the block does is the same in all three.

import { add, dot, length, quatConj, quatFromEuler, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, turned } from '../quiz.ts';

/** How far the tray leans toward the wall, in degrees (negative away from it). The tray swings about the room's x
 * axis, and the wall lies toward less z than the tray as first found, so a lean toward the wall is a negative turn
 * about x. Bodies are measured from unturned, which for the tray is level. */
const leanTowardWall = ({ sim }: { sim: Sim }): number => -turned({ sim, body: 'tray', axis: [1, 0, 0] });

/** Whether the box still rides on the tray: near the tray's lower pin, as it stands on the tray (0.39 m off it). */
const boxOnTray = ({ sim }: { sim: Sim }): boolean => length(sub(sim.position('box'), sim.position('tray'))) < 0.6;

/** The room as the player first finds it, to measure a move against. */
const firstFound = ({ sim }: { sim: Sim }): Sim => atStart({ sim: new Sim(sim.desc) });

/** Where an arm's inner end is now: its pivot (the one joint the arm hangs from, on the upright or on the block),
 * carried from where the room builds it with the arm as it moves. */
function innerEnd({ sim, arm }: { sim: Sim; arm: string }): Vec3 {
  const pivot = sim.desc.joints.find((joint) => joint.b === arm)!;
  const built = sim.desc.bodies.find((body) => body.id === arm)!;
  const local = rotate(quatConj(quatFromEuler(built.rot)), sub(pivot.at, built.at));
  return add(sim.position(arm), rotate(sim.rotation(arm), local));
}

/** Whether an arm's inner end moved far enough over a move to be seen to, against the room as first found. */
const innerEndMoved = ({ sim, start, arm }: { sim: Sim; start: Sim; arm: string }): boolean =>
  length(sub(innerEnd({ sim, arm }), innerEnd({ sim: start, arm }))) >= SEEN.metres;

/** The block's notch spacing, from its slide's stops as the room builds them. */
function notchPitch({ sim }: { sim: Sim }): number {
  const slide = sim.desc.joints.find((joint) => joint.kind === 'slide' && joint.b === 'carriage')!;
  return slide.stops![slide.start! + 1] - slide.stops![slide.start!];
}

/**
 * How many clicks up the block must go to stand the upper arm's pivot as far above the lower arm's as the post's two
 * pins are apart, so the arms are parallel: from the room as built, the two hinges on the tray's post and the two on
 * the upright and the block.
 */
function parallelClicks({ sim }: { sim: Sim }): number {
  const joints = sim.desc.joints;
  const [lowerPin, upperPin] = joints.filter((joint) => joint.b === 'tray').sort((first, second) => first.at[1] - second.at[1]);
  const lowerPivot = joints.find((joint) => joint.b === 'lower arm')!;
  const upperPivot = joints.find((joint) => joint.a === 'carriage' && joint.b === 'upper arm')!;
  const pins = length(sub(upperPin.at, lowerPin.at));
  return Math.round((pins - (upperPivot.at[1] - lowerPivot.at[1])) / notchPitch({ sim }));
}

/** The hue of a colour like '#e9b84a', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

/** How far a colour like '#e9b84a' is from grey (its channels' spread) and how light it is (its brightest channel),
 * each from 0 to 1. */
function toneOf({ color }: { color: string }): { spread: number; lightness: number } {
  const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const lightness = Math.max(...channels);
  return { spread: lightness - Math.min(...channels), lightness };
}

/** An arm's colour as the first view draws it, as the block-click question's options name it: 'red' (a strong red, the
 * worked parts' colour), 'pale' (a light, nearly grey one) or neither. From its first part's own colour, else its
 * role's, as src/view/scene.ts draws a body. */
function armLook({ sim, arm }: { sim: Sim; arm: string }): 'red' | 'pale' | undefined {
  const body = sim.desc.bodies.find((candidate) => candidate.id === arm)!;
  const palette = paletteById(sim.desc.palette);
  const own = body.parts[0].color;
  const byRole = { fixed: palette.fixed, worked: palette.worked, loose: palette.accents[2], cargo: palette.cargo, glass: palette.fixed };
  const color = own === undefined ? byRole[body.role] : colourIn({ palette, colour: own });
  const hue = hueOf({ color });
  const { spread, lightness } = toneOf({ color });
  if (spread >= 0.3 && (hue <= 20 || hue >= 340)) return 'red';
  return spread <= 0.15 && lightness >= 0.6 ? 'pale' : undefined;
}

/** One stop of the red block: up the upright (1, the handle's own way, for which Sim.clickMotion moves the block
 * straight up) or down it (-1). A click's button says nothing of which: it pushes the block at the spot clicked. */
const blockStop = ({ way }: { way: 1 | -1 }): SolutionStep[] => [{ click: 'upper pivot', times: way }];
const BLOCK_CLICK = blockStop({ way: 1 });
const NOTCH_OPTIONS = [0, 2, 4, 6, 8];

/**
 * The answer to a question on one stop of the block, which is the same whichever way the block is worked: the option
 * `optionAfter` reads on `sim`, after the witness (one stop up), if one stop down, on a fresh room as first found,
 * leaves the same; -1 where the two ways disagree.
 */
function sameEitherWay({ sim, optionAfter }: { sim: Sim; optionAfter: ({ sim }: { sim: Sim }) => number }): number {
  const up = optionAfter({ sim });
  const down = firstFound({ sim });
  play({ sim: down, steps: blockStop({ way: -1 }) });
  return optionAfter({ sim: down }) === up ? up : -1;
}

/**
 * How far the crank has turned since the room was first found, in degrees, clockwise as the player sees it from where
 * it first stands (the spawn, at eye height): a turn of the lower arm, whose hub the crank is on, about the line of
 * sight from there to the hub, right-handed, as src/play/push.ts has it. The crank faces the spawn, so that is clockwise
 * as the player faces it too.
 */
function crankClockwise({ sim }: { sim: Sim }): number {
  const start = firstFound({ sim });
  const handle = start.handle('lower arm');
  const rotation = start.rotation(handle.body);
  const hub = add(start.position(handle.body), rotate(rotation, handle.at));
  const sight = sub(hub, [start.desc.spawn.at[0], EYE, start.desc.spawn.at[1]]);
  if (dot(rotate(rotation, handle.normal), sight) >= 0) throw new Error('the crank faces away from the spawn');
  return turned({ sim, body: handle.body, axis: sight }) - turned({ sim: start, body: handle.body, axis: sight });
}

export default defineQuiz({
  room: 'level-lift',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ends (set down, held up on the tray) by two places (the shelf beyond the wall, the top of the wall), so
      // that neither the shelf as the natural place for a load nor a lift's holding it up picks one out, and none
      // asks for the box lowered to the floor, which a swinging arm makes unlikely; the first view's outline, sitting
      // on the shelf, says which.
      options: [
        'Set the box down on the shelf beyond the wall',
        'Hold the box up on the tray over the shelf beyond the wall',
        'Set the box down on top of the wall',
        'Hold the box up on the tray over the top of the wall',
      ],
      answer: 0,
      witness: 'The first view shows the box\'s green outline sitting on the slatted shelf beyond the wall. The solve: the block clicked up to the notch that sets the arms parallel, then the crank turned all the way over; the tray rides level, its tines sink through the comb shelf, and the box is left on the shelf in its outline. The goal is "Carry the box over the wall onto its outline on the far shelf."',
    },
    {
      id: 'box-colour',
      kind: 'perception',
      text: 'What colour is the box on the tray?',
      options: ['Yellow', 'Blue', 'Green', 'Purple'],
      answer: 0,
      witness: 'The first view, in every version: a golden yellow box on the slatted tray left of the upright (the palette\'s accent #e9b84a).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const box = sim.desc.bodies.find((body) => body.id === 'box')!;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: box.parts[0].color! }) });
          if (hue >= 35 && hue <= 65) return 0;
          if (hue >= 190 && hue <= 250) return 1;
          if (hue >= 80 && hue <= 160) return 2;
          return hue >= 260 && hue <= 320 ? 3 : -1;
        },
      },
    },
    {
      id: 'block-click',
      kind: 'wiring',
      // What rides with the block, the same whichever way it is clicked, not which way it goes, which a click's habit
      // (up, forward) would tell; and each arm's end on its own, both and neither, so that the block standing on the
      // upright picks out none of them. The arms named by their colours in the first view (the lower one red, with
      // the grey weight, the upper one pale), not as upper and lower: the clicks-to-level question reads as saying
      // the block moves one arm, and a lift's drive as sitting at its lower, fixed pivot, so the upper arm's; by
      // colour, that habit picks out neither arm.
      text: 'If you click the red block on the upright once, what moves with it?',
      options: [
        'The pale arm\'s inner end',
        'The red arm\'s inner end',
        'Both arms\' inner ends',
        'Neither arm\'s inner end',
      ],
      answer: 0,
      witness: 'Click the red block once (one action), and to see it either way, reset and click it the other way (two more): up or down, it slides 5 cm along the upright and carries the inner end of the pale upper arm, pinned to it, with it; the red lower arm\'s hub, on the upright below with the crank and the grey weight, stays put, and the tray turns by about a degree. The check plays both ways on fresh rooms and they agree, and finds which arm is which colour as the room draws them.',
      check: {
        witness: BLOCK_CLICK,
        read: ({ sim }) => sameEitherWay({
          sim,
          optionAfter: ({ sim: after }) => {
            const start = firstFound({ sim: after });
            const upper = innerEndMoved({ sim: after, start, arm: 'upper arm' });
            const lower = innerEndMoved({ sim: after, start, arm: 'lower arm' });
            if (upper && lower) return 2;
            if (!upper && !lower) return 3;
            const [moved, still] = upper ? ['upper arm', 'lower arm'] : ['lower arm', 'upper arm'];
            const [movedLook, stillLook] = [armLook({ sim: after, arm: moved }), armLook({ sim: after, arm: still })];
            if (movedLook === 'pale' && stillLook === 'red') return 0;
            return movedLook === 'red' && stillLook === 'pale' ? 1 : -1;
          },
        }),
      },
    },
    {
      id: 'block-click-tray',
      kind: 'intervention',
      text: 'If you click the red block on the upright once, what does the tray do?',
      options: ['It stays as it was', 'It tips toward the wall', 'It tips away from the wall', 'It rises a step with the arms'],
      answer: 0,
      witness: 'Click the red block once (one action), and to see it either way, reset and click it the other way (two more): up or down, the block and the upper arm\'s end move 5 cm, but with the lower arm level the tray turns by only half a degree to a degree and a half, too little to see; the block\'s setting shows only once the arms rise. The check plays both ways on fresh rooms and they agree.',
      check: {
        witness: BLOCK_CLICK,
        read: ({ sim }) => sameEitherWay({
          sim,
          optionAfter: ({ sim: after }) => {
            const start = firstFound({ sim: after });
            if (after.position('tray')[1] - start.position('tray')[1] >= 0.03) return 3;
            const leaned = leanTowardWall({ sim: after }) - leanTowardWall({ sim: start });
            if (Math.abs(leaned) < 2.5) return 0;
            if (leaned >= 5) return 1;
            return leaned <= -5 ? 2 : -1;
          },
        }),
      },
    },
    {
      id: 'crank-twice',
      kind: 'intervention',
      text: 'If you turn the crank on the upright two stops clockwise, as you face it, what happens to the box?',
      // Toward and away from the wall twice each, so that neither way is marked by being offered more often; "level",
      // not "still level", which would say the tray is level as found. The crank "on the upright", not "at the lower
      // arm's hub", which would tell the block-click question that the lower arm's end is held at a hub, so the block
      // must carry the upper arm's.
      options: [
        'It stays on, the tray level',
        'It stays on, the tray leaning toward the wall',
        'It stays on, the tray leaning away from the wall',
        'It slides off the tray toward the wall',
        'It slides off the tray away from the wall',
      ],
      answer: [1, 3, 3],
      witness: 'Two stops of the crank clockwise as you face it (two actions; the handle\'s own way, +1, checked in the room: the lower arm turns 27 to 28 degrees clockwise about the line of sight from the spawn to the crank, which faces the spawn; the other way is at its stop): both arms swing up 28 to 30 degrees and, the upper pivot being too low, the post and tray lean toward the wall. In v0 (pins 0.4 m apart) the tray leans 8 degrees and the box stays on; in v1 and v2 it leans 20 and 15 degrees and the box slides off toward the wall onto the floor at its foot.',
      check: {
        witness: [{ click: 'lower arm', times: 1 }, { click: 'lower arm', times: 1 }],
        read: ({ sim }) => {
          if (crankClockwise({ sim }) < SEEN.degrees) return -1;
          const lean = leanTowardWall({ sim });
          if (boxOnTray({ sim })) {
            if (Math.abs(lean) < 2.5) return 0;
            if (lean >= 5) return 1;
            return lean <= -5 ? 2 : -1;
          }
          // Toward the wall: nearer the upright's line than the tray's lower pin stands.
          const wallLine = sim.position('lower arm')[2];
          return Math.abs(sim.position('box')[2] - wallLine) < Math.abs(sim.position('tray')[2] - wallLine) ? 3 : 4;
        },
      },
    },
    {
      id: 'clicks-to-level',
      kind: 'hidden',
      // Not "before you crank" nor "stay level", which would tell the block-click-tray question that the block's
      // setting shows only once the arms rise and that the tray is level as found; and "None" among the options, so
      // that they do not say that cranking from the start tips the tray, which the crank-twice question asks.
      text: 'How many stops up the upright must the red block go, from where it starts, to let the tray ride level through the swing?',
      options: ['None', 'Two', 'Four', 'Six', 'Eight'],
      answer: [1, 3, 2],
      witness: 'Click the red block up to the notch that stands the upper pivot as far above the lower as the post\'s pins are apart (two stops in v0, six in v1, a Shift-click and one more, four in v2; the handle\'s own way, +1, checked in the room: the read counts the stops by how far the block rose), then Shift-click the crank (three actions at most): the arms swing up 75 degrees, parallel, the tray level and the box on it. At each other option\'s notch, the start\'s among them, the tray leans and the box is off by then.',
      check: {
        witness: ({ sim }) => [{ click: 'upper pivot', times: parallelClicks({ sim }) }, { click: 'lower arm', times: 5 }],
        read: ({ sim }) => {
          const start = firstFound({ sim });
          const swung = turned({ sim, body: 'lower arm', axis: [-1, 0, 0] }) - turned({ sim: start, body: 'lower arm', axis: [-1, 0, 0] });
          if (swung < 60 || !boxOnTray({ sim }) || Math.abs(leanTowardWall({ sim })) >= 3) return -1;
          // Stops up, by how far the block rose: a block gone down the upright reads as no option.
          const clicks = Math.round((sim.position('carriage')[1] - start.position('carriage')[1]) / notchPitch({ sim }));
          return NOTCH_OPTIONS.indexOf(clicks);
        },
      },
    },
  ],
});
