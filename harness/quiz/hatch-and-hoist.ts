//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Hatch and hoist's quiz: an oak floor hatch lifted by an iron arm on a screw, whose gearbox's shaft end stands bare, a
// hoist beside it whose hook hangs on a peg and reaches the hatch's ring, and a grindstone, a forge blower and a spare
// crank on the wall. The crux is that a working machine's crank lifts off and fits the hatch's shaft; the hoist on the
// ring, the trap, lifts the hatch off the arm and stalls partway. The versions change the shape of the hatch's shaft end
// (square, hexagonal, triangular), so which crank turns it, and whether the grindstone's does, follow the version.

import { add, dot, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { atStart, bin, defineQuiz, goalHolds, play, turned } from '../quiz.ts';

/** The hatch's shaft end, where a crank goes on it (the room's solution puts it here). */
const SHAFT: [number, number, number] = [0.8, 0.86, -1.184];
/** The hoist's hook on the ring at the hatch's front edge (its seat). */
const RING: [number, number, number] = [0, 0.152, -0.57];
/** The room's four cranks, in the order of the options that name them. */
const CRANKS = ['hoist crank', 'grindstone crank', 'blower crank', 'spare crank'];

/** How far the hatch has opened, and the arm beside it turned up, in degrees (both hinge about -x, along the back). */
const hatchAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'hatch', axis: [-1, 0, 0] });
const armAngle = ({ sim }: { sim: Sim }): number => turned({ sim, body: 'arm', axis: [-1, 0, 0] });
/** How far the hoist's drum has wound in, in quarter turns (a click of its crank is one), from the joint itself: a
 * body's turn in `motion` is net of whole turns, so it cannot tell a drum wound eight quarter turns from none. */
const drumWound = ({ sim }: { sim: Sim }): number => sim.jointPosition('wind') / (Math.PI / 2);

/**
 * The way (a solution's signed `times`) that turns a crank anticlockwise as the player sees its face from where it first
 * stands, the spawn at eye height; null where the crank sits on no shaft, and so turns nothing either way. A crank is a
 * piece seated on the shaft it turns, so a click by the handle's way spins it with that shaft (Sim.clickMotion's `spin`,
 * as dragged), and a spin pointing back along the line of sight, toward the eye, is anticlockwise as seen
 * (src/play/push.ts). Every crank's face, where its bore shows, is toward the spawn, so that is as the player faces it.
 */
function anticlockwiseWay({ sim, crank }: { sim: Sim; crank: string }): 1 | -1 | null {
  const handle = sim.handle(crank);
  const rotation = sim.rotation(handle.body);
  const hub = add(sim.position(handle.body), rotate(rotation, handle.at));
  const eye: Vec3 = [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]];
  const sight = sub(hub, eye);
  const spin = sim.clickMotion({ handleId: handle.id, at: hub, asDragged: true })?.spin;
  if (!spin) return null;
  if (dot(rotate(rotation, handle.normal), sight) >= 0) throw new Error(`${crank}'s face is away from the spawn`);
  return dot(spin, sight) < 0 ? 1 : -1;
}

/** The hoist's crank, on its drum as first found, so many stops anticlockwise as the player faces it: one action for each five. */
function windHoist({ sim, stops }: { sim: Sim; stops: number }): SolutionStep {
  const way = anticlockwiseWay({ sim, crank: 'hoist crank' });
  if (way === null) throw new Error('the hoist\'s crank turns nothing');
  return { click: 'hoist crank', times: stops * way };
}

/** A crank taken from where it is and set on the hatch's shaft end: two actions. */
const ontoShaft = ({ crank }: { crank: string }): SolutionStep[] => [{ take: crank }, { put: crank, at: SHAFT }];

/**
 * The cranks the hatch's shaft takes, each tried on a fresh room as first found: taken, set on the shaft end, and left
 * there if it goes on (the others, set there loose, fall to the floor). The room decides; the quiz holds that one does.
 */
function fittingCranks({ desc }: { desc: RoomDesc }): string[] {
  return CRANKS.filter((crank) => {
    const sim = atStart({ sim: new Sim(desc) });
    play({ sim, steps: ontoShaft({ crank }) });
    return sim.seated('hatch shaft') === crank;
  });
}

/** The crank that fits the hatch's shaft set on it, then left-clicked so many times: four actions at most. */
const fitAndClick = ({ sim, times }: { sim: Sim; times: number }): SolutionStep[] => {
  const crank = fittingCranks({ desc: sim.desc })[0] ?? 'spare crank';
  return [...ontoShaft({ crank }), { click: crank, times }];
};

/** The hue (degrees) and lightness (0 to 1) of a colour like '#b08d3c'. */
const hueOf = ({ color }: { color: string }): { hue: number; lightness: number } => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return { hue: 0, lightness: most };
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return { hue: (sector * 60 + 360) % 360, lightness: (most + least) / 2 };
};

export default defineQuiz({
  room: 'hatch-and-hoist',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two ends by two means, so that neither a hatch's usual open position nor the hoist in the room picks one out.
      options: [
        'Open the hatch until it stands upright',
        'Open the hatch until it lies back flat',
        'Hoist the hatch on the hook until it stands upright',
        'Hoist the hatch on the hook until it lies back flat',
      ],
      answer: 0,
      witness: 'The first view: the orange outline stands upright over the hatch\'s hinge. The solve: the crank that fits set on the hatch\'s shaft end and left-clicked 8 times lifts the hatch upright into its outline on the iron arm, the hoist\'s hook still on its peg, and the room is solved; the hoist on the ring stalls well short of upright. The goal is "Open the hatch to its outline."',
      check: {
        witness: ({ sim }) => fitAndClick({ sim, times: 8 }),
        read: ({ sim }) => (goalHolds({ sim }) && hatchAngle({ sim }) > 80 && sim.seated('hook peg') === 'hook' ? 0 : -1),
      },
    },
    {
      id: 'fan-colour',
      kind: 'perception',
      text: 'What colour are the blades of the fan at the front left?',
      options: ['Yellow', 'Red', 'Blue', 'White'],
      answer: 0,
      witness: 'The first view, in every version: the forge blower at the front left, its fan\'s six brass-yellow blades before a dark iron case, a red brick hearth behind it.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The fan's colour is its blades' and hub's, the commonest among its parts (its shaft is steel, its collar iron).
          const colours = sim.desc.bodies.find((body) => body.id === 'fan')!.parts.map((part) => String(part.color ?? ''));
          const commonest = colours.reduce((best, colour) => (colours.filter((other) => other === colour).length > colours.filter((other) => other === best).length ? colour : best));
          const { hue, lightness } = hueOf({ color: commonest });
          if (lightness > 0.9) return 3;
          // Brass (#b08d3c, hue 42) shows a golden yellow in the first view.
          if (hue >= 30 && hue <= 70) return 0;
          if (hue < 20 || hue > 340) return 1;
          return hue >= 190 && hue <= 260 ? 2 : -1;
        },
      },
    },
    {
      id: 'which-crank-fits',
      kind: 'wiring',
      text: 'Which crank turns the bare shaft end on the iron column right of the hatch, once set on it?',
      options: [
        'The one from the hoist\'s post',
        'The one from the grindstone',
        'The one from the fan at the front left',
        'The one hanging on the back wall',
        'None of them',
      ],
      answer: [0, 1, 2],
      witness: 'Each crank tried on the shaft end, or the shapes compared by looking: only the crank whose middle shows the shaft end\'s shape goes on (square, the hoist\'s, in v0; hexagonal, the grindstone\'s, in v1; triangular, the blower\'s, in v2), and left-clicked twice it turns the screw and the arm lifts the hatch 14 degrees; the others go down loose beside it (in the simulator, set at the shaft end, they fall to the floor) and turn nothing. The witness is that crank taken, set on and clicked twice (three actions, the solution\'s first steps).',
      check: {
        witness: ({ sim }) => fitAndClick({ sim, times: 2 }),
        read: ({ sim }) => {
          const fitting = fittingCranks({ desc: sim.desc });
          if (fitting.length > 1) return -1;
          if (hatchAngle({ sim }) < 5) return 4;
          const turning = sim.seated('hatch shaft');
          return turning ? CRANKS.indexOf(turning) : -1;
        },
      },
    },
    {
      // The crank is named by what shows at its middle, not by its machine, so that its premise does not point which-crank-
      // fits at one of that question's options for a reader who has not seen the room. Its options say what the crank
      // does, so that "the hatch stays shut" is three outcomes, not one: taking the shaft for a latch's, or two clicks
      // for too few to lift a heavy hatch, would pick "stays shut", right in v0 for that reason alone.
      id: 'hex-crank-on-shaft',
      kind: 'intervention',
      text: 'If you move the crank with a hexagon at its middle onto the bare shaft end and turn it two stops anticlockwise as you face it, what does the crank do?',
      options: [
        'It turns the shaft, and the hatch starts to rise',
        'It turns the shaft, but the hatch stays shut',
        'It goes on, but spins loose and turns nothing',
        'It does not fit, and drops from the shaft end',
      ],
      answer: [3, 0, 3],
      witness: 'The grindstone\'s crank, whose middle shows its hexagonal shaft end, taken off, set on the hatch\'s shaft end and turned two stops anticlockwise as the player faces it from the spawn (three actions; v1\'s solution starts so, and in v0 and v2 it is one of the cranks a player tries). The way is checked in the room: set on the hatch\'s shaft in a room of its own, the crank spins for a click by the handle\'s way (+1) about an axis pointing back along the line of sight to the spawn (Sim.clickMotion, as dragged, the crank being seated on the shaft), so +1 is anticlockwise as seen, and the witness is +2; clockwise (-1) the room refuses from the start ("It goes no further that way"). In v1 its hexagonal bore fits the hexagonal end: it goes on, turns the shaft half a turn, and the screw and arm lift the hatch 14 degrees. In v0 and v2 (square and triangular ends) it does not go on but drops to the floor, and its clicks turn nothing either way: the hatch stays shut. It never turns a shaft that holds the hatch, nor spins loose on one.',
      check: {
        witness: ({ sim }) => {
          // The way is the crank's as it sits on the hatch's shaft, found in a room of its own; a crank that does not fit
          // lies loose and turns nothing either way, and its clicks go the handle's way, which the room takes.
          const tried = atStart({ sim: new Sim(sim.desc) });
          play({ sim: tried, steps: ontoShaft({ crank: 'grindstone crank' }) });
          const way = anticlockwiseWay({ sim: tried, crank: 'grindstone crank' }) ?? 1;
          return [...ontoShaft({ crank: 'grindstone crank' }), { click: 'grindstone crank', times: 2 * way }];
        },
        read: ({ sim }) => {
          // Not on the shaft: it fits only by its bore, and dropped, it lies well below the shaft end.
          if (sim.seated('hatch shaft') !== 'grindstone crank') return sim.position('grindstone crank')[1] < SHAFT[1] - 0.2 ? 3 : -1;
          const shaftTurns = sim.jointPosition('hatch turn') / (Math.PI / 2), hatch = hatchAngle({ sim });
          if (shaftTurns < 0.5) return hatch < 2 ? 2 : -1;
          return [1, -1, 0, -1][bin({ value: hatch, edges: [2, 5, 75] })];
        },
      },
    },
    {
      id: 'hoist-cable-on-peg',
      kind: 'intervention',
      text: 'If you turn the hoist\'s crank ten stops anticlockwise as you face it, what does the hoist\'s cable do?',
      options: [
        'It draws taut, the hook staying on its peg',
        'It winds in, lifting the hook off its peg',
        'It stays slack: the crank will not turn',
        'It pays out, hanging slacker than before',
      ],
      answer: 0,
      witness: 'The hoist\'s crank turned ten stops anticlockwise as the player faces it from the spawn, as first found (two actions, the first a player is likely to make: a click on a seated crank goes by its button, a left click the handle\'s way): the first five or so wind in the slack, the cable\'s loops between the post, the jib and the hook straightening, and then the cable is taut down to the hook, which stays on its peg, and the drum stops, wound about eight quarter turns of the ten. The way is checked by Sim.clickMotion (as dragged, the crank being seated on the drum\'s shaft): a click by the handle\'s way (+1) spins it about an axis pointing back along the line of sight to the spawn, so +1 is anticlockwise as seen, and the witness is +10. Clockwise (-1) the room refuses from the start ("It goes no further that way"), and the cable stays slack.',
      check: {
        witness: ({ sim }) => [windHoist({ sim, stops: 10 })],
        read: ({ sim }) => {
          const wound = drumWound({ sim });
          if (wound <= -0.5) return 3;
          if (wound < 0.5) return 2;
          if (sim.seated('hook peg') !== 'hook') return 1;
          // Taut: the drum wound in well past its first turns and then stopped short of the ten quarter turns clicked.
          return wound >= 3 && wound < 9.5 ? 0 : -1;
        },
      },
    },
    {
      id: 'arm-under-hoist',
      kind: 'hidden',
      text: 'If you hang the hook on the hatch\'s ring and turn the hoist\'s crank ten stops anticlockwise as you face it, what does the iron arm at the hatch\'s right edge do?',
      options: [
        'It stays down as the hatch lifts off it',
        'It rises along with the hatch',
        'It holds the hatch down, and nothing rises',
        'It swings out sideways, clear of the hatch',
      ],
      answer: 0,
      witness: 'The hook taken off its peg and hung on the ring at the hatch\'s front edge, then the hoist\'s crank turned ten stops anticlockwise as the player faces it from the spawn (four actions, the trap\'s first moves): the first five take up the slack, the next five lift the hatch\'s front edge 23 degrees, and the iron arm under the lug on the hatch\'s right side stays down, the lug lifting off it, since the arm only pushes the hatch up from below. The way is checked by Sim.clickMotion as in hoist-cable-on-peg: +1 is anticlockwise as seen from the spawn, and the witness is +10; clockwise the room refuses from the start, and nothing rises.',
      check: {
        witness: ({ sim }) => [{ take: 'hook' }, { put: 'hook', at: RING }, windHoist({ sim, stops: 10 })],
        read: ({ sim, motion }) => {
          if (sim.seated('ring') !== 'hook') return -1;
          const hatch = hatchAngle({ sim }), arm = armAngle({ sim });
          if (hatch < 2 && arm < 2) return 2;
          if (hatch >= 5 && Math.abs(arm) < 2) return 0;
          if (hatch >= 5 && Math.abs(arm - hatch) < 5) return 1;
          return motion.get('arm')!.degrees >= 5 ? 3 : -1;
        },
      },
    },
  ],
});
