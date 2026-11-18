//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Bar on key blocks' quiz: a heavy iron bar lies on two yellow key blocks on a deck that runs away from the player, each
// block tied by a soft spring to a teal carriage that clicks out along a rail, and two iron weights stand on the floor
// for the bar's three trays. The crux is that a block with the bar on it will not come out, and the bar is lifted off a
// block only by tipping it with iron in an end tray, about a block or a low wall (a knife-edge rest) under it. The
// versions move the two rests, so how far a weight tips the bar, what the tipped bar rests on and which block it frees
// follow the version.

import { Sim } from '../../src/core/sim.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { add, dot, length, rotate, scale, sub, type Vec3 } from '../../src/core/math.ts';
import { atStart, defineQuiz, turned } from '../quiz.ts';

/** Where the end trays stand along the bar from its middle, as the room's solution sets a weight in them (+z is the near
 * end, toward the player). */
const TRAY_Z = 1.02;
/** The deck's top, which a tipped bar's end comes down on where no rest catches it. */
const DECK = 0.3;
/** How far a free block slides out over five notches of its carriage (0.25 m), against a loaded one's give (3 cm at
 * most): half way between, read as out. */
const OUT = 0.1;
/** The bar's keel (the bottom of its V) and the tops of the notches the rests stand up into, from its middle (it is
 * 6 cm deep, the notches 2 cm). */
const KEEL_Y = -0.03, NOTCH_TOP_Y = -0.01;
/** How far the bar's keel rises over a block, from where it lay, for the bar still to rest on it: the bar tipped about a
 * block rises 1 cm at most over it, and 4 cm or more over a block it has left (the saddle's ridges stand 3.25 cm). */
const ON_BLOCK = 0.025;
/** How near a rest's edge the top of its notch must come for the bar to rest on it: 12 mm clear lying level, 0 to 1 mm
 * resting on it, 4 cm or more where the bar has tipped away from it. */
const ON_REST = 0.006;

/** A weight taken from the floor and set in an end tray: two actions. */
const weightIn = ({ end }: { end: 'near' | 'far' }): SolutionStep[] => [
  { take: 'weight 1' },
  { put: 'weight 1', on: 'iron bar', offset: [0, end === 'near' ? TRAY_Z : -TRAY_Z] },
];

/** How far a block or a carriage has slid out along its rail, away from the bar, since the room was first found. */
const outAlongRail = ({ sim, body }: { sim: Sim; body: string }): number =>
  sim.position(body)[0] - atStart({ sim: new Sim(sim.desc) }).position(body)[0];

/** How high a point on the bar stands now, given from the bar's middle as it was built. */
const barPointY = ({ sim, local }: { sim: Sim; local: Vec3 }): number =>
  add(sim.position('iron bar'), rotate(sim.rotation('iron bar'), local))[1];

/** What the bar rests on now, as a frame shows it: the blocks still under it (its keel over each no higher than it lay,
 * give or take ON_BLOCK), whether a rest's edge is up in its notch, and whether an end is down on the deck. */
function barSupports({ sim }: { sim: Sim }): { blocks: number; onRest: boolean; onDeck: boolean } {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const blocks = ['near key', 'far key'].filter((block) => {
    const local: Vec3 = [0, KEEL_Y, sim.position(block)[2]];
    return barPointY({ sim, local }) - barPointY({ sim: fresh, local }) < ON_BLOCK;
  }).length;
  // Each rest is a knife edge, a hull part of the fixed body 'rests' with its tip at the part's place.
  const restEdges = sim.desc.bodies.find((body) => body.id === 'rests')!.parts.filter((restPart) => restPart.shape.kind === 'hull');
  const onRest = restEdges.some((edge) => barPointY({ sim, local: [0, NOTCH_TOP_Y, edge.at[2]] }) - edge.at[1] < ON_REST);
  return { blocks, onRest, onDeck: sim.bounds('iron bar').min[1] < DECK + 0.03 };
}

/**
 * Whether a click on a carriage by its handle's own way (+1, the witnesses' sign) slides it away from the bar, as the
 * room as first found says: the spot its handle is clicked at, on its top, moves away from the bar's long axis for a
 * click that way (Sim.clickMotion), by more than half its speed. Questions name the way so, since a click's way is a
 * push or pull at the spot (src/play/push.ts): from where the player first stands that spot goes away from the eye, so
 * a push there (a left click) slides it out, and the other way is refused, the carriage at its first stop.
 */
function plusSlidesAway({ sim, carriage }: { sim: Sim; carriage: string }): boolean {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const handleDef = fresh.handle(carriage);
  const spot = add(fresh.position(handleDef.body), rotate(fresh.rotation(handleDef.body), handleDef.at));
  const motion = fresh.clickMotion({ handleId: handleDef.id, at: spot });
  if (!motion) return false;
  const barMiddle = fresh.position('iron bar'), barAxis = rotate(fresh.rotation('iron bar'), [0, 0, 1]);
  const nearestOnBar = add(barMiddle, scale(barAxis, dot(sub(spot, barMiddle), barAxis)));
  const fromBar = sub(spot, nearestOnBar);
  const away: Vec3 = [fromBar[0], 0, fromBar[2]];
  return dot(motion.velocity, away) >= 0.5 * length(motion.velocity) * length(away);
}

/** The furthest a carriage gets out along its rail over 3 s after one click on it by its handle's own way (+1, away
 * from the bar: plusSlidesAway), on a fresh room watched step by step: a carriage that went out and was pulled back
 * rests where it began, which a witness played through to rest cannot tell from one that never moved. */
function furthestOut({ sim, carriage }: { sim: Sim; carriage: string }): number {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const startX = fresh.position(carriage)[0];
  if (!fresh.click(fresh.handle(carriage).id, 1, 1).ok) return 0;
  const clickedAt = fresh.time;
  let furthest = 0;
  while (fresh.time - clickedAt < 3) {
    fresh.step();
    furthest = Math.max(furthest, fresh.position(carriage)[0] - startX);
  }
  return furthest;
}

// What the bar does with iron in its near tray, as a frame shows it: which end comes down (the bar turns about the
// room's x axis, the near end down a positive turn), and whether that end meets the deck or stops short of it on a rest.
const BAR = [
  'Its near end comes down until it meets the deck',
  'Its near end comes down, stopping short of the deck',
  'Its far end comes down until it meets the deck',
  'Its far end comes down, stopping short of the deck',
];
const barOption = ({ sim }: { sim: Sim }): number => {
  const tilt = turned({ sim, body: 'iron bar', axis: [1, 0, 0] });
  if (Math.abs(tilt) < 0.5) return -1;
  // The bar's lowest point: 0.45 m lying level, 0.41 to 0.43 resting on a rest, the deck's top once an end is down on it.
  const onDeck = sim.bounds('iron bar').min[1] < DECK + 0.03;
  return (tilt > 0 ? 0 : 2) + (onDeck ? 0 : 1);
};

export default defineQuiz({
  room: 'unload-the-key',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Four goals of one shape (a move of one part, and where to), none more detailed than the others, each about a
      // part another question asks about. Two of the distractors are ends of their own, not steps toward the right one
      // (steps would point to it), and one draws a block out too, as one-weight-far's words have a carriage do, so
      // those words fit two options.
      options: [
        'Draw both yellow blocks out from under the iron bar',
        'Draw one yellow block out, leaving the bar on the other',
        'Tip the iron bar until one of its ends rests on the deck',
        'Set a dark weight in each end tray, leaving the bar level',
      ],
      answer: 0,
      witness: 'The solve: both key blocks drawn out to their posts, into the orange outlines on their springs, the bar left on its rests or the deck. The goal is "Draw both key blocks out into their outlines."',
    },
    {
      // Not the bar's trays: the other questions name a tray at each end, and a count asked of them reads as one more,
      // the middle one, which is the answer. Nothing else in the quiz names the posts, and the options are all even.
      id: 'post-count',
      kind: 'perception',
      text: 'How many tall posts stand beside the iron bar?',
      options: ['Two', 'Four', 'Six', 'Eight'],
      answer: 1,
      witness: 'The first view, in every version: four tall posts beside the iron bar, a pair straddling it on either side of its middle tray.',
      check: {
        witness: [],
        // The guide posts: the tall boxes of the fixed body 'guides' (its strips and the posts' feet are low).
        read: ({ sim }) => {
          const posts = sim.desc.bodies.find((body) => body.id === 'guides')!.parts
            .filter((guidePart) => guidePart.shape.kind === 'box' && guidePart.shape.size[1] > 0.3).length;
          return [2, 4, 6, 8].indexOf(posts);
        },
      },
    },
    {
      id: 'carriage-click',
      kind: 'wiring',
      text: 'If you click the teal carriage nearer you once, to slide it away from the bar, where does it go?',
      options: [
        'A short way out along its rail, where it stays',
        'All the way out to the end of its rail',
        'A short way out, then its spring pulls it back',
        'Nowhere: its spring holds it where it is',
      ],
      answer: 0,
      witness: 'One click on the near carriage sliding it away from the bar (one action; the handle\'s own way, +1, in every version, checked by Sim.clickMotion at its handle on the room as first found: the spot moves away from the bar\'s long axis, and from the spawn\'s eye away from the player, cos 0.75, so a push there, a left click, does it; the other way is refused at the start, the carriage at its first stop): it slides one notch, 5 cm, out along its rail and stays there, stretching its spring (the block, with the bar on it, stays put); ten notches take it to the rail\'s end.',
      check: {
        witness: [{ click: 'near carriage', times: 1 }],
        read: ({ sim }) => {
          // The witness's +1 must be the way the question names, away from the bar.
          if (!plusSlidesAway({ sim, carriage: 'near carriage' })) return -1;
          // The bar lies at less x than the carriages, so out along the rail is more x.
          const moved = outAlongRail({ sim, body: 'near carriage' });
          if (moved >= 0.3) return 1;
          if (moved >= 0.02) return 0;
          if (moved > -0.02) return furthestOut({ sim, carriage: 'near carriage' }) >= 0.03 ? 2 : 3;
          return -1;
        },
      },
    },
    {
      id: 'one-weight-near',
      kind: 'intervention',
      text: 'If you set one dark weight in the tray at the bar\'s near end, what does the bar do?',
      options: BAR,
      answer: [1, 0, 1],
      witness: 'Take a weight and set it in the near tray (two actions): the bar tips about the near block. In v0 and v2 the near rest stands beyond that block and catches it, 4 and 2 degrees down, its end 11 cm and more above the deck; in v1 that rest stands inside the block and the near end comes down on the deck, 15 degrees.',
      check: { witness: weightIn({ end: 'near' }), read: barOption },
    },
    {
      id: 'both-weights-near',
      kind: 'intervention',
      // Not the options of one-weight-near: the same four for both moves would read as one weight stopping short and two
      // reaching the deck, which is v0's answer to both.
      text: 'If you set both dark weights, one on the other, in the tray at the bar\'s near end, what does the bar then rest on?',
      options: [
        'On one yellow block and on the deck',
        'On one yellow block and on a low wall',
        'On one low wall and on the deck',
        'On both yellow blocks, as before',
      ],
      answer: [2, 0, 1],
      witness: 'Both weights into the near tray, the second on the first (four actions, v0\'s first steps). In v0 they outweigh the bar about the near rest, beyond the near block: it tips 20 degrees onto that rest and the deck, its keel 6 cm up off the near block and 40 cm off the far one. In v1 it tips 15 degrees about the near block down to the deck, up off the rest inside it. In v2 it tips 2 degrees about the near block onto the rest under the tray, short of the deck, the far end up 7 cm.',
      check: {
        witness: [...weightIn({ end: 'near' }), { take: 'weight 2' }, { put: 'weight 2', on: 'weight 1' }],
        read: ({ sim }) => {
          const { blocks, onRest, onDeck } = barSupports({ sim });
          if (blocks === 2 && !onRest && !onDeck) return 3;
          if (blocks === 1 && onDeck && !onRest) return 0;
          if (blocks === 1 && onRest && !onDeck) return 1;
          return blocks === 0 && onRest && onDeck ? 2 : -1;
        },
      },
    },
    {
      id: 'one-weight-far',
      kind: 'hidden',
      text: 'If you set one dark weight in the tray at the bar\'s far end, which yellow block can its carriage then draw out?',
      options: ['Only the block nearer you', 'Only the block further from you', 'Both blocks', 'Neither block'],
      answer: [3, 0, 0],
      witness: 'A weight in the far tray, then five clicks on each carriage (four actions). In v1 and v2 the bar tips about the far block and lifts out of the near one, which slides out 25 cm; in v0 the far rest stands at the bar\'s end, so the near block is lifted only 22 mm, short of its saddle\'s ridges, and gives 3 cm before it stops. The far block, pressed harder, stays in every version.',
      check: {
        witness: [...weightIn({ end: 'far' }), { click: 'near carriage', times: 5 }, { click: 'far carriage', times: 5 }],
        read: ({ sim }) => {
          const near = outAlongRail({ sim, body: 'near key' }) > OUT, far = outAlongRail({ sim, body: 'far key' }) > OUT;
          if (near && far) return 2;
          if (near) return 0;
          return far ? 1 : 3;
        },
      },
    },
  ],
});
