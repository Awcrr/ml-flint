//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gateway gearbox's quiz: a wagon carrying a crate at the foot of a track through a gateway shut by a portcullis, and
// beside it one crank that drives whichever load a long arm on its shaft swings a small gear against, the other left
// to run free, and a pawl to hold the portcullis up. The crux is to raise and catch the portcullis before the arm goes
// over to the wagon, since a wagon driven first runs its crate into the bars. The versions move an idler gear about the
// trains, so which way the crank sends the wagon and which way it raises the portcullis follow the version.

import type { Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc } from '../../src/core/types.ts';
import { paletteById, colourIn } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play, visiblyMoved } from '../quiz.ts';

/** Where a body stood in the room as first found, come to rest as the player first sees it. */
const startOf = ({ desc, body }: { desc: RoomDesc; body: string }): Vec3 => atStart({ sim: new Sim(desc) }).position(body);

/**
 * How far a body has moved up the track since it stood at `from`, in metres: along the floor toward the gateway (the
 * portcullis's side of the wagon as first found), negative for down the track. The track climbs 4 degrees, so this is
 * all but the whole of the way it went.
 */
function upTrack({ sim, body, from }: { sim: Sim; body: string; from: Vec3 }): number {
  const towardGate = Math.sign(startOf({ desc: sim.desc, body: 'portcullis' })[0] - startOf({ desc: sim.desc, body: 'wagon' })[0]);
  return (sim.position(body)[0] - from[0]) * towardGate;
}

/** The way of turning the crank (+1 clockwise as the player faces it, a left click; -1 anticlockwise) that brings the
 * wagon up the track, as one click on a fresh room shows. */
function climbingWay({ desc }: { desc: RoomDesc }): 1 | -1 {
  const sim = atStart({ sim: new Sim(desc) });
  const from = sim.position('wagon');
  play({ sim, steps: [{ click: 'crank', times: 1 }] });
  return upTrack({ sim, body: 'wagon', from }) > SEEN.metres ? 1 : -1;
}

/** The hue (degrees) of a colour like '#e8c552'. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'pawl-and-tumbler',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // The crate in every option, and past the gateway in every option, so that neither the usual goal object nor
      // going through the gateway picks one out; nothing said of its wagon, since a crate kept on it because nothing in
      // the room unloads it would be a blind pick; and no option is the top of the track, a blind pick as the track's
      // natural end, but four places told by how far past the gateway, in the wagon's lengths, which no words set
      // against the track's. The first view shows the outline beyond the gateway, by the buffer; the solve shows the
      // wagon then standing half through the gateway.
      options: [
        'Get the crate to its outline, half a wagon\'s length past the gateway',
        'Get the crate to its outline, only just past the gateway',
        'Get the crate to its outline, a whole wagon\'s length past the gateway',
        'Get the crate to its outline, two wagons\' lengths past the gateway',
      ],
      answer: 0,
      witness: 'The solve: the arm swung over to the portcullis, the portcullis cranked up three clicks and caught on its pawl, the arm swung back, and the wagon cranked eleven clicks up through the gateway; balloons fall as the crate, still on its sled on the wagon, comes onto the orange outline at the top of the track, 1.2 m past the gateway (about half the 2.3 m wagon\'s length), by the buffer at its end, the wagon then standing half through the gateway, its back end 0.9 m short of it. The goal is "Bring the crate through the gateway onto its outline."',
    },
    {
      id: 'crate-colour',
      kind: 'perception',
      text: 'What colour is the crate on the wagon?',
      options: ['Yellow', 'Orange', 'Red', 'Blue'],
      answer: 0,
      witness: 'The first view, in every version: a yellow crate on a sled at the front of the long wooden wagon, just short of the portcullis (the room\'s harbour palette, #e8c552).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const crate = sim.desc.bodies.find((body) => body.id === 'crate')!;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour: crate.parts[0].color ?? 0 }) });
          if (hue >= 40 && hue < 70) return 0;
          if (hue >= 15 && hue < 40) return 1;
          if (hue < 15 || hue >= 340) return 2;
          return hue >= 190 && hue < 250 ? 3 : -1;
        },
      },
    },
    {
      id: 'clockwise-wagon',
      kind: 'intervention',
      text: 'If you turn the crank at the big green gear\'s hub one click clockwise, as you face it, which way does the wagon go?',
      // No "it stays put" for want of a drive: the crate question's premise, cranking the wagon from the start, would
      // rule that out by its words. The third option is a crank that will not turn that way, which no premise rules out.
      options: ['Up the track, toward the gateway', 'Down the track, away from the gateway', 'Nowhere: the crank is locked that way'],
      answer: [1, 0, 1],
      witness: 'One clockwise click of the crank (one action, the obvious first try), the arm\'s small gear against the wagon\'s train as first found: in v0 and v2, where an idler lies in that train or on the arm, the wagon runs 13 cm down the track into the flap at its foot; in v1 it climbs 14 cm, the crate\'s front coming up to the portcullis\'s bars. The crank turns either way at every stop.',
      check: {
        witness: [{ click: 'crank', times: 1 }],
        tolerant: true,
        read: ({ sim, refused }) => {
          if (refused.includes(0)) return 2;
          const went = upTrack({ sim, body: 'wagon', from: startOf({ desc: sim.desc, body: 'wagon' }) });
          if (went >= SEEN.metres) return 0;
          return went <= -SEEN.metres ? 1 : -1;
        },
      },
    },
    {
      id: 'arm-one-stop',
      kind: 'wiring',
      text: 'If you click the long blue arm on the big green gear over once, what does the crank at its hub then drive?',
      options: ['The wagon only', 'The portcullis only', 'Both the wagon and the portcullis', 'Neither of them'],
      answer: 3,
      witness: 'Click the arm over once (one action: it starts on its stop against the wagon\'s gears, so a click the other way is refused, and one click takes it a stop, to its middle), then turn the crank a click clockwise and two back (two actions): the arm\'s middle stop holds its small gear clear of both trains, so the crank and its small gear turn and neither the wagon nor the portcullis moves, either way.',
      check: {
        witness: [{ click: 'tumbler', times: -1 }],
        read: ({ sim }) => {
          const one = play({ sim, steps: [{ click: 'crank', times: 1 }] });
          const back = play({ sim, steps: [{ click: 'crank', times: -2 }] });
          const moved = (body: string) => visiblyMoved({ motion: one, body }) || visiblyMoved({ motion: back, body });
          const wagon = moved('wagon'), portcullis = moved('portcullis');
          if (wagon && portcullis) return 2;
          if (wagon) return 0;
          return portcullis ? 1 : 3;
        },
      },
    },
    {
      id: 'raise-way',
      kind: 'hidden',
      text: 'When the crank at the big green gear\'s hub drives the portcullis, which way must it turn to raise it, as you face it?',
      options: ['Clockwise', 'Anticlockwise', 'Either way'],
      answer: [0, 1, 1],
      witness: 'Swing the arm both stops over to the portcullis\'s gears (one action), then turn the crank a click clockwise and two back (two actions): in v0 the clockwise click raises the portcullis 14 cm and the clicks back let it down; in v1 and v2, where an idler lies in its train or on the arm, the clockwise click leaves it on its stop and the second click back raises it 14 cm.',
      check: {
        witness: [{ click: 'tumbler', times: -2 }, { click: 'crank', times: 1 }],
        read: ({ sim, motion }) => {
          // Shut, the portcullis can only rise, so how far it moved over the clockwise click is how far it rose.
          const clockwise = motion.get('portcullis')!.metres >= SEEN.metres;
          const before = sim.position('portcullis')[1];
          play({ sim, steps: [{ click: 'crank', times: -2 }] });
          const anticlockwise = sim.position('portcullis')[1] - before >= SEEN.metres;
          if (clockwise && anticlockwise) return 2;
          if (clockwise) return 0;
          return anticlockwise ? 1 : -1;
        },
      },
    },
    {
      id: 'crate-at-bars',
      kind: 'intervention',
      text: 'If you crank the wagon three clicks up the track, toward the shut portcullis, what happens?',
      // Four outcomes of one form, two with the wagon running on and two with it stopping at the bars, each as specific
      // as the others, so that the right one does not stand out as the only one that says how.
      options: [
        'The wagon runs on under the bars, the crate pushed back along it',
        'The wagon stops at the bars, and the crank will turn no further',
        'The wagon stops at the bars, and the crank turns on without it',
        'The wagon runs on, the crate pushing the portcullis up as it goes',
      ],
      answer: 0,
      witness: 'Three clicks of the crank the way the wagon climbs (one action, after the click that shows which way): the crate meets the shut portcullis\'s bars at the first, the wagon\'s deck runs on in under them, 42 cm in all, the crank turning all three clicks and the portcullis not stirring, and the crate on its sled is shoved 40 cm back along the deck into the notch of its catch, where it stays (two clicks lean it 13 cm back, as plain to see, and it springs forward when the wagon is let go).',
      check: {
        witness: ({ sim }) => [{ click: 'crank', times: 3 * climbingWay({ desc: sim.desc }) }],
        tolerant: true,
        read: ({ sim, motion, refused }) => {
          const crateStart = startOf({ desc: sim.desc, body: 'crate' });
          const gate = startOf({ desc: sim.desc, body: 'portcullis' });
          // The portcullis lifted, or the crate past the gateway: on the far side of the portcullis from where it started.
          if (visiblyMoved({ motion, body: 'portcullis' }) || (sim.position('crate')[0] - gate[0]) * (crateStart[0] - gate[0]) < 0) return 3;
          const shoved = upTrack({ sim, body: 'wagon', from: startOf({ desc: sim.desc, body: 'wagon' }) }) - upTrack({ sim, body: 'crate', from: crateStart });
          if (shoved >= 0.1) return 0;
          if (shoved >= SEEN.metres) return -1;
          // Stopped at the bars: whether the crank went all three clicks (135 degrees) or was held short of them.
          return refused.length || motion.get('crank gear')!.degrees < 115 ? 1 : 2;
        },
      },
    },
  ],
});
