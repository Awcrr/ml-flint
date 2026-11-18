//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Rollers and hopper's quiz: two round rails run from a cradle by the left wall to a funnel with a red cup at its
// bottom, under a clear case, and a crank on the near rail's hub swings both rails apart on meshed gears to three stops.
// Three rollers lie on a shelf: a blue double cone, a purple cylinder and a green spool. The crux is that on rails
// spread their widest the double cone sinks between them faster than they rise, so it rolls away up them and drops into
// the cup, where the other two stay in the cradle. The room has one version, so no answer follows the version.

import { solutionOf } from '../../src/core/builder.ts';
import { add, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import room from '../../src/rooms/climbing-cone.ts';
import { SEEN, atStart, defineQuiz, goalHolds, turned } from '../quiz.ts';

/** Where and how the room's own solution sets a roller down across the rails at their crank end: the cradle. */
const CRADLE = solutionOf(room, 0)[1] as { at: Vec3; rot: Vec3 };

/** A point on a rail so far out from its hinge: each rail's frame runs along its own -z (the room's build). */
const pointOn = ({ sim, rail, out }: { sim: Sim; rail: string; out: number }): Vec3 => {
  const at = sim.position(rail), along = rotate(sim.rotation(rail), [0, 0, -out]);
  return [at[0] + along[0], at[1] + along[1], at[2] + along[2]];
};
const distance = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** How far apart the two rails stand, so far out from their hinges. */
const gapAt = ({ sim, out }: { sim: Sim; out: number }): number =>
  distance(pointOn({ sim, rail: 'near rail', out }), pointOn({ sim, rail: 'far rail', out }));

/** The rollers by their colour in the first view, in the order of `which-roller`'s options. */
const ROLLERS = ['double cone', 'cylinder', 'spool'];

/** The line of sight looking straight down: "seen from above". A turn right-handed about a line of sight is clockwise
 * as that eye sees it (src/play/push.ts). */
const FROM_ABOVE: Vec3 = [0, -1, 0];
/** How far the crank has turned clockwise, seen from above, since the room as first found, in degrees: it stands on
 * the near rail's hub and turns with that rail. */
const crankClockwise = ({ sim }: { sim: Sim }): number => {
  const crankBody = sim.handle('crank').body, found = atStart({ sim: new Sim(sim.desc) });
  return turned({ sim, body: crankBody, axis: FROM_ABOVE }) - turned({ sim: found, body: crankBody, axis: FROM_ABOVE });
};
/** The crank's knob, from its hub: a crank is drawn as a hub, an arm along its handle's x and an upright knob at the
 * arm's end (src/view/handles.ts), and this handle has no `along`, so its arm runs along the near rail's frame x,
 * across the rails, at the player. */
const KNOB_FROM_HUB: Vec3 = [0.135, 0.085, 0];
const knobAt = ({ sim }: { sim: Sim }): Vec3 => {
  const crank = sim.handle('crank');
  return add(sim.position(crank.body), rotate(sim.rotation(crank.body), add(crank.at, KNOB_FROM_HUB)));
};
/** The player's right, level, as they first face the room: from the spawn towards where it looks. */
const playerRight = ({ sim }: { sim: Sim }): Vec3 => {
  const { at: [eyeX, eyeZ], look } = sim.desc.spawn!;
  const aheadX = look[0] - eyeX, aheadZ = look[2] - eyeZ, size = Math.hypot(aheadX, aheadZ);
  return [-aheadZ / size, 0, aheadX / size];
};
/** How far the crank's knob has gone to the player's right since the room as first found, in metres. */
const knobRightward = ({ sim }: { sim: Sim }): number =>
  dot(sub(knobAt({ sim }), knobAt({ sim: atStart({ sim: new Sim(sim.desc) }) })), playerRight({ sim }));

export default defineQuiz({
  room: 'climbing-cone',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      options: [
        'Land a roller in the cup under the far end of the rails',
        'Land a roller on the table under the crank end of the rails',
        'Bring a roller to rest on the rails\' far end, above the cup',
        'Bring a roller to rest on the rails halfway along them',
      ],
      answer: 0,
      witness: 'The solve: the blue double cone set across the rails beside the crank, the crank left-clicked twice; the cone rolls up the spread rails and drops between them into the cup, and the room is solved (any one roller in the cup). The goal is "Land a roller in the cup under the far end of the rails."',
      check: { witness: solutionOf(room, 0), read: ({ sim }) => (goalHolds({ sim }) ? 0 : -1) },
    },
    {
      id: 'rails-run',
      kind: 'perception',
      text: 'As you first face the rails, which way do they run from the crank?',
      options: ['Off to your right', 'Off to your left', 'Straight away from you', 'Straight towards you'],
      answer: 0,
      witness: 'The first view: the crank on its post at the rails\' left end, by the wall, and the rails running off to the right under the clear case to the funnel.',
      check: {
        witness: [],
        // From the hinges (the near rail's origin) to the cup, against the way the player first faces (spawn to look).
        read: ({ sim }) => {
          const { at: [eyeX, eyeZ], look } = sim.desc.spawn!;
          const ahead = [look[0] - eyeX, look[2] - eyeZ], right = [-ahead[1], ahead[0]];
          const hinge = sim.position('near rail'), cup = sim.desc.zones.find((zone) => zone.id === 'cup')!.at;
          const run = [cup[0] - hinge[0], cup[2] - hinge[2]];
          const along = (way: number[]) => (run[0] * way[0] + run[1] * way[1]) / (Math.hypot(...run) * Math.hypot(...way));
          if (along(right) > 0.7) return 0;
          if (along(right) < -0.7) return 1;
          if (along(ahead) > 0.7) return 2;
          return along(ahead) < -0.7 ? 3 : -1;
        },
      },
    },
    {
      id: 'crank-moves',
      kind: 'wiring',
      text: 'If you turn the crank one stop clockwise, seen from above, what moves?',
      options: [
        'Both rails, their far ends swinging apart',
        'Only the rail the crank stands on, its far end swinging out',
        'Only the rail the crank does not stand on, its far end swinging out',
        'Both rails, turning together the same way',
      ],
      answer: 0,
      witness: 'Turn the crank one stop clockwise, seen from above (one click, one action; its knob, pointing at the player, swings to the player\'s left; the check reads the crank\'s turn about the line looking straight down): the rail nearer the player swings 6 degrees towards it about its hinge, and the far rail, geared to it, 6 degrees the other way, so their far ends stand about 19 cm further apart while their crank ends, hinged, stay 8 cm apart. Every option but "turning together" spreads the far ends, so knowing that such rails spread in a V does not pick the right one.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        read: ({ sim }) => {
          // The witness's way is the question's: the crank turned clockwise, seen from above.
          if (crankClockwise({ sim }) < SEEN.degrees) return -1;
          // The rails as first found: a fresh room in the same version.
          const found = atStart({ sim: new Sim(sim.desc) });
          const farEnd = (where: Sim, rail: string) => pointOn({ sim: where, rail, out: 0.9 });
          const nearMoved = distance(farEnd(sim, 'near rail'), farEnd(found, 'near rail')) >= SEEN.metres;
          const farMoved = distance(farEnd(sim, 'far rail'), farEnd(found, 'far rail')) >= SEEN.metres;
          const farWider = gapAt({ sim, out: 0.9 }) - gapAt({ sim: found, out: 0.9 });
          if (nearMoved && farMoved) {
            if (farWider >= SEEN.metres) return 0;
            return Math.abs(farWider) < SEEN.metres ? 3 : -1;
          }
          if (farWider < SEEN.metres) return -1;
          // The crank stands on the near rail's hub.
          if (nearMoved && !farMoved) return 1;
          return farMoved && !nearMoved ? 2 : -1;
        },
      },
    },
    {
      id: 'crank-stops',
      kind: 'hidden',
      text: 'How many stops can you turn the crank clockwise, seen from above, before it goes no further?',
      options: ['One', 'Two', 'Three', 'Four'],
      answer: 1,
      witness: 'Click the crank three times to turn it clockwise, seen from above (three actions; its knob swings to the player\'s left; the check reads the crank\'s turn about the line looking straight down): the first two swing the rails apart, to 6 and then 12 degrees each side, and the third is refused, "it goes no further that way". A fourth is tried only where the third is taken.',
      check: {
        witness: [1, 2, 3, 4].map(() => ({ click: 'crank', times: 1 })),
        tolerant: true,
        // The clicks taken before the first refused one, so long as they turned the crank clockwise, seen from above; a
        // crank that takes all four is none of the options.
        read: ({ sim, refused }) => (crankClockwise({ sim }) >= SEEN.degrees && refused.length && refused[0] > 0 ? refused[0] - 1 : -1),
      },
    },
    {
      id: 'right-click',
      kind: 'hidden',
      text: 'Seen from where you start, which way will the crank not turn as you first find it?',
      options: [
        'The way that swings its knob to your left',
        'The way that swings its knob to your right',
        'Neither: it turns both ways from the start',
      ],
      answer: 1,
      witness: 'Click the crank as first found the way that swings its knob to the player\'s right (anticlockwise, seen from above): it is refused, "it goes no further that way", since the rails start side by side, the crank at its first stop. Then click it the other way: it turns a stop, 6 degrees, its knob (13.5 cm out from the hub, pointing at the player) swinging 1.4 cm to the player\'s left as the rails spread (two actions). The check reads where the knob went on the click taken (the handle\'s way, +1) against the player\'s right from the spawn: to the left, so the refused click (-1) is the way that swings it right. The ways are named by the knob, not clockwise or anticlockwise as the other questions name the crank\'s working way, so those questions do not tell which of the two is refused.',
      check: {
        witness: [{ click: 'crank', times: -1 }, { click: 'crank', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          // Both taken: the crank turned one way and back, so it turns both ways from the start.
          if (!refused.length) return 2;
          // Otherwise the first click, -1, must be the one refused, and the second, +1, have turned the crank a stop.
          if (refused.length > 1 || refused[0] !== 0 || Math.abs(crankClockwise({ sim })) < SEEN.degrees) return -1;
          // The way refused is the other way from where the click taken sent the knob.
          const rightward = knobRightward({ sim });
          if (rightward <= -0.005) return 1;
          return rightward >= 0.005 ? 0 : -1;
        },
      },
    },
    {
      id: 'which-roller',
      kind: 'intervention',
      text: 'Which roller rolls away along the rails if you set it across them beside the crank, then turn the crank clockwise, seen from above, as far as it goes?',
      options: ['The blue one', 'The purple one', 'The green one', 'None of them'],
      answer: 0,
      witness: 'The room\'s own solution (three actions): the blue double cone set across the rails beside the crank, then the crank turned two stops clockwise, seen from above (its knob swinging to the player\'s left; the check reads the crank\'s turn about the line looking straight down); at the second stop, the rails 12 degrees apart each side, it sinks between them faster than they rise, rolls away from the crank and drops into the cup about six seconds on. The purple cylinder and the green spool, set and cranked the same way, stay in the cradle at every stop, in either order (tried outside the quiz).',
      check: {
        witness: solutionOf(room, 0),
        // A roller has rolled away if it is in the cup, or off the shelf (whose bars stand at 1.3 m) and more than 15 cm
        // along the rails from the cradle; the colour of the one that has is the answer, so long as the crank turned
        // clockwise, seen from above.
        read: ({ sim }) => {
          if (crankClockwise({ sim }) < SEEN.degrees) return -1;
          const rolledAway = (roller: string) => sim.inZone(roller, 'cup')
            || (sim.position(roller)[1] < 1.2 && sim.position(roller)[0] - CRADLE.at[0] > 0.15);
          const rolled = ROLLERS.filter(rolledAway);
          if (rolled.length > 1) return -1;
          return rolled.length ? ROLLERS.indexOf(rolled[0]) : 3;
        },
      },
    },
  ],
});
