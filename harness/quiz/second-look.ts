//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Second look's quiz: three hand winches alike in a bay on this side of a partition too high to see over, and behind it,
// seen only by walking round its end, three gates against the back wall, each raised by one winch's cable on one, two
// or three strands. The crux is going round to look: nothing at a winch says which gate it lifts or how far a click
// lifts it, and a dog holds a gate wherever it rose to. The versions change which winch goes to which gate, and on how
// many strands, so which gate a winch raises and whose gate rises furthest a click follow the version.

import { Sim } from '../../src/core/sim.ts';
import { SEEN, atStart, bin, defineQuiz, play, type Motion } from '../quiz.ts';

/** The winches, left to right as the player first faces them (the handles' names). */
const WINCHES = ['left winch', 'middle winch', 'right winch'];
/** How many clicks a witness winds a winch in: one action, and a rise of 6 cm or more on any gate, its outline 4 marks
 * up or more on every winch. */
const CLICKS = 3;

/** The gates, left to right as one faces them on the far side (the room's -z, so left is less x). */
const gatesOf = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^gate \d+$/.test(body.id)).map((body) => body.id)
    .sort((one, other) => sim.position(one)[0] - sim.position(other)[0]);

/** Which gate a move raised, by its place from the left as one faces them: the one gate that rose visibly, or -1 where
 * none or more than one did. */
function gateRaised({ sim, motion }: { sim: Sim; motion: Motion }): number {
  const risen = gatesOf({ sim }).flatMap((gate, index) => (motion.get(gate)!.metres >= SEEN.metres ? [index] : []));
  return risen.length === 1 ? risen[0] : -1;
}

/** How far up a move raised the one gate it raised, in metres, or null where it raised none or more than one. */
function riseOf({ sim, motion }: { sim: Sim; motion: Motion }): number | null {
  const gate = gateRaised({ sim, motion });
  return gate < 0 ? null : motion.get(gatesOf({ sim })[gate])!.metres;
}

/** Each winch wound in by CLICKS in turn, left to right: one action each, the move the two questions that compare the
 * winches witness. */
const EACH_IN_TURN = WINCHES.map((winch) => ({ click: winch, times: CLICKS }));

/**
 * Which gate each winch raised, and how far, as EACH_IN_TURN plays on a fresh room and a player goes round to look after
 * each winch (a witness played through to rest shows only all three gates up at its end). Null where a winch raised
 * none or more than one, or two raised the same.
 */
function raisedInTurn({ sim }: { sim: Sim }): { gate: number; rise: number }[] | null {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const raised = EACH_IN_TURN.map((step) => {
    const motion = play({ sim: fresh, steps: [step] });
    return { gate: gateRaised({ sim: fresh, motion }), rise: riseOf({ sim: fresh, motion }) };
  });
  if (raised.some(({ gate, rise }) => gate < 0 || rise === null) || new Set(raised.map(({ gate }) => gate)).size !== 3) return null;
  return raised as { gate: number; rise: number }[];
}

/** Whether the witness left all three gates up, as raisedInTurn's watching has them. */
const allThreeUp = ({ sim, motion }: { sim: Sim; motion: Motion }): boolean =>
  gatesOf({ sim }).every((gate) => motion.get(gate)!.metres >= SEEN.metres);

/** The hue (degrees) and lightness (0 to 1) of a colour like '#b0765c', and how saturated it is (0 to 1). */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number; saturation: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  const lightness = (most + least) / 2;
  if (spread === 0) return { hue: 0, lightness, saturation: 0 };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness, saturation: spread / (1 - Math.abs(2 * lightness - 1)) };
};

const WINCH_OPTIONS = ['The left winch', 'The middle winch', 'The right winch'];

export default defineQuiz({
  room: 'second-look',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option raises every gate, so that three winches and three gates pick none out, and none names the
      // outlines, so that the game's habit of marking a goal picks none out (with the outlines in every option, the
      // plain "into the outlines" stood out against twists): they differ in how far up, which the outlines show.
      options: [
        'Raise every gate by about a tenth of its height',
        'Raise every gate by about half its height',
        'Raise every gate by about its whole height',
        'Raise every gate by about one and a half times its height',
      ],
      answer: 1,
      witness: 'Go round the partition\'s end (walking, no action): over each gate hangs its orange outline, the gate raised four or five of its ten planks (24 or 30 cm of its 60), and the solve (each winch wound its gate\'s strands times its marks) brings the balloons with every gate in its outline. The goal is "Raise the three gates to their outlines."',
      // The outlines, from the room: how far each stands over its gate as found, against the gate's height, all alike.
      check: {
        witness: [],
        read: ({ sim }) => {
          const found = gatesOf({ sim }).map((gate) => {
            const outline = sim.desc.outlines.find((candidate) => candidate.body === gate);
            const shape = sim.desc.bodies.find((body) => body.id === gate)!.parts[0].shape;
            if (!outline || shape.kind !== 'box' || Math.abs(outline.at[0] - sim.position(gate)[0]) > 0.05) return -1;
            return bin({ value: (outline.at[1] - sim.position(gate)[1]) / shape.size[1], edges: [0.25, 0.75, 1.25] });
          });
          return found.length === 3 && found.every((option) => option === found[0]) ? found[0] : -1;
        },
      },
    },
    {
      id: 'pier-colour',
      kind: 'perception',
      text: 'What colour is the side wall on the right of the winches, as you first face them?',
      options: ['Reddish brown', 'Pale blue', 'Light tan', 'Dark grey'],
      answer: 0,
      witness: 'The first view, the same in every version: the brick pier that closes the winches\' bay on the right fills the right edge, reddish brown (#b0765c), facing the pale blue left wall across the tan partition behind the dark iron winches.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const pier = sim.desc.bodies.find((body) => body.id === 'pier');
          if (!pier || !sim.desc.bodies.filter((body) => / winch frame$/.test(body.id)).every((frame) => frame.at[0] < pier.at[0])) return -1;
          const { hue, lightness, saturation } = hueOf({ color: String(pier.parts[0].color) });
          if (saturation < 0.15) return lightness < 0.35 ? 3 : -1;
          if ((hue < 35 || hue > 345) && lightness < 0.65) return 0;
          if (hue >= 35 && hue <= 55 && lightness >= 0.6) return 2;
          return hue >= 180 && hue <= 240 && lightness >= 0.6 ? 1 : -1;
        },
      },
    },
    {
      id: 'middle-winch-gate',
      kind: 'wiring',
      text: 'As you face the three gates behind the partition, which of them does the middle winch raise?',
      options: ['The one on the left', 'The one in the middle', 'The one on the right'],
      answer: [0, 2, 1],
      witness: 'Wind the middle winch in three clicks (one action), then walk round the partition\'s end and face the gates: the left gate has risen in v0 (9 cm, on two strands), the right in v1 (6 cm, on three), the middle in v2 (18 cm, on one).',
      check: { witness: [{ click: 'middle winch', times: CLICKS }], read: gateRaised },
    },
    {
      // Not which winch raises the middle gate: asked beside the middle winch's gate, that pair read as a mapping that
      // is not straight across, and a guess at one gave the other by a swap. How far the middle gate rises a click
      // follows the version as that did, its strands three, two and one.
      id: 'middle-gate-rise',
      kind: 'hidden',
      text: 'Click for click of its winch, how far does the middle one of the three gates behind the partition rise?',
      options: [
        'The furthest of the three',
        'The second furthest of the three',
        'The least far of the three',
        'As far as each of the other two',
      ],
      answer: [2, 1, 0],
      witness: 'Wind each winch in three clicks (three actions as the room counts them), then go round: a gate on one strand rises 18 cm (three of its planks), on two 9 cm, on three 6 cm. The middle gate hangs on three strands in v0 (the least far), two in v1 (the second), one in v2 (the furthest).',
      check: {
        witness: EACH_IN_TURN,
        read: ({ sim, motion }) => {
          if (!raisedInTurn({ sim }) || !allThreeUp({ sim, motion })) return -1;
          const rises = gatesOf({ sim }).map((gate) => motion.get(gate)!.metres);
          if (Math.max(...rises) - Math.min(...rises) < 0.01) return 3;
          const middleRise = rises[1], otherRises = [rises[0], rises[2]];
          // Ranked only where the middle gate stands clear of each other gate by a margin a frame shows (the least gap
          // is 3 cm, two strands against three).
          if (otherRises.some((otherRise) => Math.abs(otherRise - middleRise) < 0.02)) return -1;
          const risenLess = otherRises.filter((otherRise) => otherRise < middleRise).length;
          return risenLess === 2 ? 0 : risenLess === 1 ? 1 : 2;
        },
      },
    },
    {
      id: 'furthest-per-click',
      kind: 'hidden',
      text: 'Click for click, which winch raises its gate the furthest?',
      options: [...WINCH_OPTIONS, 'All three raise their gates alike'],
      answer: [0, 2, 1],
      witness: 'Wind each winch in three clicks, going round to look after each (three actions as the room counts them): the gate on one strand rises 18 cm (three of its planks), on two 9 cm, on three 6 cm. The one-strand gate is the left winch\'s in v0, the right\'s in v1, the middle\'s in v2; the wheels turn alike.',
      check: {
        witness: EACH_IN_TURN,
        read: ({ sim, motion }) => {
          const raised = raisedInTurn({ sim });
          if (!raised || !allThreeUp({ sim, motion })) return -1;
          const rises = raised.map(({ rise }) => rise);
          const sorted = [...rises].sort((one, other) => other - one);
          if (sorted[0] - sorted[2] < 0.01) return 3;
          // The furthest by a margin a frame shows; otherwise neither alike nor one furthest.
          return sorted[0] - sorted[1] >= SEEN.metres ? rises.indexOf(sorted[0]) : -1;
        },
      },
    },
    {
      id: 'wound-back',
      kind: 'hidden',
      // Turned back, not right-clicked: which way a click turns a wheel goes by the spot clicked (src/play/push.ts), so a
      // left click may wind a winch in or back. And one move, turning back, on a gate already raised.
      text: 'If you turn a winch back after it has raised its gate, what does the gate do?',
      options: [
        'It sinks back down onto its sill',
        'It stays up while the wheel turns back',
        'It sinks partway back, then stops there',
        'It stays up, as the wheel will not turn back',
      ],
      answer: 1,
      witness: 'Three clicks in and three back on the middle winch, the one under the crosshair at the start (two actions), then go round: the wheel turns back to where it began, but the gate stays where the clicks raised it (9, 6 or 18 cm), held by the dog on its edge, its cable slack, until the reset.',
      check: {
        witness: [{ click: 'middle winch', times: CLICKS }, { click: 'middle winch', times: -CLICKS }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          if (refused.includes(0)) return -1;
          if (refused.includes(1)) return 3;
          // How far the clicks in raised the gate, on a fresh room: the height it stood at before the clicks back.
          const fresh = atStart({ sim: new Sim(sim.desc) });
          const peakMotion = play({ sim: fresh, steps: [{ click: 'middle winch', times: CLICKS }] });
          const gate = gateRaised({ sim: fresh, motion: peakMotion });
          if (gate < 0) return -1;
          const name = gatesOf({ sim })[gate];
          const peak = peakMotion.get(name)!.metres, now = motion.get(name)!.metres;
          // The wheel must have turned back for the clicks back to count as made.
          if (motion.get('middle winch shaft')!.degrees >= SEEN.degrees) return -1;
          if (now < SEEN.metres / 3) return 0;
          return now >= peak - 0.01 ? 1 : 2;
        },
      },
    },
  ],
});
