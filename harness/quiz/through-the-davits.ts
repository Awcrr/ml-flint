//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Twin davits' quiz: a boat, longer than the gap between two cranked davits on the ship's side, hangs over the deck.
// The crux is that it goes out end first, one arm swung through the gap and the other after it; an arm swung round the
// outside brings the hull against its post. The versions move a wooden boom standing out over the sea (far off to the
// left, before the left half of the gap, before the right half), which catches the boat's end led out toward it, so
// whether an arm cranked on through the gap swings past pointing straight out to sea, or is held there, follows them.

import { add, dot, length, quatConj, rotate, sub, type Vec3 } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, defineQuiz, play } from '../quiz.ts';

const LEFT = 'left davit', RIGHT = 'right davit';
type Davit = typeof LEFT | typeof RIGHT;

/** How far a davit's arm has turned from where it was built, pointing at the deck: degrees, counting whole turns, the
 * handle's way (anticlockwise from above) positive. */
const armAngle = ({ sim, davit }: { sim: Sim; davit: Davit }): number =>
  (sim.jointPosition(sim.handle(davit).joint) * 180) / Math.PI;

/** Whether the room has said, since it was last asked, that something held a davit back (the player's screen says
 * "Something is holding it back"). Asking clears what it had to say. */
const heldBack = ({ sim, davit }: { sim: Sim; davit: Davit }): boolean =>
  sim.takeNotices().some((notice) => notice.kind === 'held back' && notice.body === davit);

const otherOf = ({ davit }: { davit: Davit }): Davit => (davit === LEFT ? RIGHT : LEFT);

/** Seen from above, a davit's turn: anticlockwise (the arm's head, pointing at the deck, swinging first to the player's
 * right as first stood) or clockwise. */
const ANTICLOCKWISE = 1, CLOCKWISE = -1;
/** The block at a davit's arm's head, in the davit's own frame. */
const ARM_HEAD: Vec3 = [0, 2.48, 0.75];
/** Which way, seen from above, a click of `times` stops turns a davit in the room as first found: ANTICLOCKWISE,
 * CLOCKWISE, or 0 where the room does not say. The davit's spin for a click by the handle's way (Sim.clickMotion, at
 * its arm's head) is a turn about it, right-handed, and a right-handed turn about straight up is anticlockwise to an
 * eye looking down; so the spin's upward part, by the sign of `times`, says which. */
const turnSeenFromAbove = ({ sim, davit, times }: { sim: Sim; davit: Davit; times: number }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const head = add(fresh.position(davit), rotate(fresh.rotation(davit), ARM_HEAD));
  const spin = fresh.clickMotion({ handleId: fresh.handle(davit).id, at: head })?.spin;
  if (!spin || Math.abs(spin[1]) < 0.9 * length(spin)) return 0;
  return Math.sign(spin[1] * times) > 0 ? ANTICLOCKWISE : CLOCKWISE;
};

/** Which way a davit's crank's knob goes, as the player first stands: away from the eye, or toward it. */
const AWAY = 1, TOWARD = -1;
/** Where src/view/handles.ts draws a crank's knob, from the handle's own spot: out along the crank's arm and up. With
 * the handle standing straight up and no `along`, the arm lies along the davit's own x, toward the right davit as
 * built, so the knob stands out to its post's right as first seen. */
const CRANK_KNOB: Vec3 = [0.135, 0.085, 0];
/** Which way a click of `times` stops sends a davit's crank's knob in the room as first found: AWAY from the spawn's
 * eye, TOWARD it, or 0 where it goes plainly neither (its motion within SIGHT_SQUARE of square to the line of sight,
 * as src/play/push.ts has it) or the crank is not as CRANK_KNOB has it. The knob's velocity is Sim.clickMotion's for a
 * click by the handle's way, at the knob, by the sign of `times`. */
const knobGoing = ({ sim, davit, times }: { sim: Sim; davit: Davit; times: number }): number => {
  const fresh = atStart({ sim: new Sim(sim.desc) });
  const handle = fresh.handle(davit);
  const [normalX, normalY, normalZ] = handle.normal;
  if (handle.look !== 'crank' || handle.along || normalX !== 0 || normalZ !== 0 || normalY <= 0) return 0;
  const knob = add(fresh.position(handle.body), rotate(fresh.rotation(handle.body), add(handle.at, CRANK_KNOB)));
  const velocity = fresh.clickMotion({ handleId: handle.id, at: knob })?.velocity;
  if (!velocity || length(velocity) < 1e-9) return 0;
  const sight = sub(knob, [fresh.desc.spawn.at[0], EYE, fresh.desc.spawn.at[1]]);
  const away = (Math.sign(times) * dot(velocity, sight)) / (length(velocity) * length(sight));
  return away >= SIGHT_SQUARE ? AWAY : away <= -SIGHT_SQUARE ? TOWARD : 0;
};

/** Where a point lies in the boat's own frame, at the boat's height: along its length (+ toward its right end as
 * built) and across it. */
const inBoat = ({ sim, at }: { sim: Sim; at: Vec3 }): { along: number; across: number } => {
  const boat = sim.position('boat');
  const local = rotate(quatConj(sim.rotation('boat')), sub([at[0], boat[1], at[2]], boat));
  return { along: local[0], across: local[2] };
};
/** Whether the hull bears on a davit's post: the post within the hull's widest half-breadth (0.28 m) and the post's
 * radius (0.065 m) of the boat's middle line, with 5 cm to spare, and within its length. */
const hullAgainst = ({ sim, davit }: { sim: Sim; davit: Davit }): boolean => {
  const { along, across } = inBoat({ sim, at: sim.position(davit) });
  return Math.abs(across) < 0.4 && Math.abs(along) < 1.0;
};

/** One crank clicked fifteen times one way (three Shift-clicks, three actions): a click turns its davit 15 degrees, so
 * fifteen take an arm led through the gap past pointing straight out to sea (twelve), where nothing holds it. `way` is
 * in the handle's terms, +1 its own way (anticlockwise from above, as turnSeenFromAbove finds), not a mouse button's. */
const keepClicking = ({ davit, way }: { davit: Davit; way: 1 | -1 }): SolutionStep[] => [{ click: davit, times: way * 15 }];

// What an arm does, its crank kept clicked one way. Round the outside of its post (anticlockwise from above on the right
// davit, clockwise on the left) it stops at about 100 degrees, held back, the hull against that post. Through the gap (the
// other way) it comes round to point straight out to sea at twelve clicks, and there the boom, where it stands before
// that half of the gap, pins the boat's end and holds the arm (179 degrees); with the boom elsewhere it swings on, to
// 224 degrees at fifteen clicks. The options name no click's way, so that which way an arm goes is found by clicking.
const KEPT = [
  'Its arm stops part way round, the boat\'s hull against its own post',
  'Its arm stops part way round, the boat\'s hull against the other post',
  'Its arm swings round to point straight out to sea, and stops there',
  'Its arm swings round to point straight out to sea, and on past it',
];
// The same, its two posts named by where they stand as the player first faces the boat, not as the arm's own and the
// other: so that "round the outside, against its own post", which a reader of the words alone takes for the likeliest
// end of either way an arm might go, does not pick one option out.
const KEPT_NEAR_FAR = [
  'Its arm stops part way round, the boat\'s hull against the near post',
  'Its arm stops part way round, the boat\'s hull against the far post',
  KEPT[2],
  KEPT[3],
];
/** The davit whose post stands nearer where the player first stands. */
const nearerOf = ({ sim }: { sim: Sim }): Davit => {
  const { at } = sim.desc.spawn;
  const distanceTo = ({ davit }: { davit: Davit }): number => {
    const post = sim.position(davit);
    return Math.hypot(post[0] - at[0], post[2] - at[1]);
  };
  return distanceTo({ davit: LEFT }) < distanceTo({ davit: RIGHT }) ? LEFT : RIGHT;
};
/** Which of KEPT's options the clicked davit's arm shows: held back short of 150 degrees with the hull against a post
 * (its own, then the other, or the two posts in the order given), held back between 150 and 200 (straight out is 180),
 * or past 200. The answer is the one option that holds alone. */
const keptOption = ({ sim, davit, posts = [davit, otherOf({ davit })] }: { sim: Sim; davit: Davit; posts?: [Davit, Davit] }): number => {
  const turn = Math.abs(armAngle({ sim, davit }));
  const held = heldBack({ sim, davit });
  const holds = [
    held && turn < 150 && hullAgainst({ sim, davit: posts[0] }),
    held && turn < 150 && hullAgainst({ sim, davit: posts[1] }),
    held && turn >= 150 && turn < 200,
    turn >= 200,
  ];
  return holds.filter(Boolean).length === 1 ? holds.indexOf(true) : -1;
};

/** The player's right as they first face the room, a unit vector across the floor (x, z). */
const firstRight = ({ sim }: { sim: Sim }): [number, number] => {
  const { at, look } = sim.desc.spawn;
  const ahead = [look[0] - at[0], look[2] - at[1]];
  const length = Math.hypot(ahead[0], ahead[1]);
  return [-ahead[1] / length, ahead[0] / length];
};

/** The hue (degrees) of a colour like '#3f8fc4'. */
const hueOf = ({ color }: { color: string }): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), spread = most - Math.min(red, green, blue);
  if (spread === 0) return -1;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
};

export default defineQuiz({
  room: 'through-the-davits',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do? Left and right are as you first face the boat.',
      // Two heights by two sides of the boom, every one in its outline and none saying how the boat lies: so neither a
      // davit's usual end (the boat hanging along the side), nor a lifeboat's (lowered to the water), nor the boom's
      // being in the way picks one out; the first view's outline, at the boat's own height and to one side of the boom,
      // which the versions move, tells them apart.
      options: [
        'Hang the boat in its outline above the sea, to the right of the boom',
        'Hang the boat in its outline above the sea, to the left of the boom',
        'Lower the boat into its outline on the sea, to the right of the boom',
        'Lower the boat into its outline on the sea, to the left of the boom',
      ],
      answer: [0, 0, 1],
      witness: 'The first view and the solve: the outline, a pale boat hanging over the sea along the ship\'s side at the boat\'s own height, and the solve hangs the boat in it (balloons fall) without lowering it. In v0 the boom stands far off to the left, beyond the left davit; in v1 it stands before the left half of the gap and the outline\'s near end is 11 cm to its right; in v2 it stands before the right half and the outline is 11 cm to its left. The goal is "Swing the boat out over the side, hanging square to the bulwark in its outline."',
      // The outline as the room has it: at the boat's height as it hangs at first, or down by the sea on the floor; and
      // which way it stands from the boom, across the player's first view.
      check: {
        witness: [],
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'boat');
          if (!outline) return -1;
          const hangs = Math.abs(outline.at[1] - sim.position('boat')[1]) < 0.15;
          const afloat = outline.at[1] < 0.4;
          if (hangs === afloat) return -1;
          const boom = sim.bounds('boom');
          const boomAt = [(boom.min[0] + boom.max[0]) / 2, (boom.min[2] + boom.max[2]) / 2];
          const right = firstRight({ sim });
          const across = (outline.at[0] - boomAt[0]) * right[0] + (outline.at[2] - boomAt[1]) * right[1];
          if (Math.abs(across) < 0.3) return -1;
          return (hangs ? 0 : 2) + (across > 0 ? 0 : 1);
        },
      },
    },
    {
      id: 'davit-colour',
      kind: 'perception',
      text: 'What colour are the davits\' posts and arms?',
      options: ['Blue', 'White', 'Black', 'Yellow'],
      answer: 0,
      witness: 'The first view, in every version: two blue posts with blue arms, a dark crank on each (the harbour palette\'s worked colour, #3f8fc4).',
      check: {
        witness: [],
        read: ({ sim }) => {
          const davit = sim.desc.bodies.find((body) => body.id === LEFT)!;
          const palette = paletteById(sim.desc.palette);
          const own = davit.parts[0].color;
          const color = own !== undefined ? colourIn({ palette, colour: own }) : davit.role === 'worked' ? palette.worked : null;
          if (!color) return -1;
          const hue = hueOf({ color });
          if (hue >= 190 && hue <= 250) return 0;
          return hue >= 40 && hue <= 70 ? 3 : -1;
        },
      },
    },
    {
      id: 'left-click-way',
      kind: 'wiring',
      // The way named by the crank's knob, not by a turn seen from above: both arms point at the deck, toward the
      // player, so a turn named in a fixed frame would tell, by geometry alone, which way their heads and the boat go
      // (a blind reader would work out "to your right" so). Which way the knob's going sends the arm turns on which
      // side of its post the knob stands, which the words do not say.
      text: 'As you first face the boat, which way does turning a davit\'s crank one stop, its knob going away from you, move the boat?',
      options: [
        'To your right, whichever davit\'s crank it is',
        'To your left, whichever davit\'s crank it is',
        'Toward the davit whose crank it is',
        'Away from the davit whose crank it is',
      ],
      answer: 0,
      witness: 'One stop on the left davit\'s crank, its knob going away from the player as first stood, then one on the right\'s (two actions; from where the player first stands a left click on a crank\'s knob pushes it so, one on its arm the other way): each knob stands out to its post\'s right as first seen, so each turns its davit 15 degrees anticlockwise seen from above, its arm\'s head swinging to the player\'s right, the left one toward the gap and the right one away from it, and the boat shifts 10 cm to the player\'s right each time. The way is checked in the room: for the witness\'s click each knob\'s velocity (Sim.clickMotion, at the knob as src/view/handles.ts draws it) points away from the spawn\'s eye, at cos 0.66 on the left crank and 0.91 on the right, past push.ts\'s SIGHT_SQUARE (0.35).',
      check: {
        witness: [{ click: LEFT, times: 1 }, { click: RIGHT, times: 1 }],
        read: ({ sim }) => {
          // Both clicks with the knob going away from the player as first stood, as the question has them.
          if (([LEFT, RIGHT] as const).some((davit) => knobGoing({ sim, davit, times: 1 }) !== AWAY)) return -1;
          // The first view's right, from where the player stands toward where it looks.
          const { at, look } = sim.desc.spawn;
          const ahead = [look[0] - at[0], look[2] - at[1]];
          const right: [number, number] = [-ahead[1], ahead[0]];
          const firstClick = atStart({ sim: new Sim(sim.desc) });
          const start = firstClick.position('boat');
          play({ sim: firstClick, steps: [{ click: LEFT, times: 1 }] });
          const between = firstClick.position('boat'), end = sim.position('boat');
          const moves = [sub(between, start), sub(end, between)];
          if (moves.some((move) => Math.hypot(move[0], move[2]) < SEEN.metres)) return -1;
          const rightward = moves.map((move) => move[0] * right[0] + move[2] * right[1] > 0);
          // Toward the davit clicked: the left davit for the first click, the right for the second.
          const toward = moves.map((move, index) => {
            const davit = sim.position(index === 0 ? LEFT : RIGHT), from = index === 0 ? start : between;
            return move[0] * (davit[0] - from[0]) + move[2] * (davit[2] - from[2]) > 0;
          });
          if (rightward[0] && rightward[1]) return 0;
          if (!rightward[0] && !rightward[1]) return 1;
          if (toward[0] && toward[1]) return 2;
          return !toward[0] && !toward[1] ? 3 : -1;
        },
      },
    },
    {
      id: 'right-round-outside',
      kind: 'hidden',
      text: 'If you keep turning the right davit\'s crank anticlockwise, seen from above, what happens? Near and far are as you first face the boat.',
      options: KEPT_NEAR_FAR,
      answer: 0,
      witness: 'Fifteen stops anticlockwise, seen from above, on the right davit\'s crank, three Shift-clicks (three actions; the nearer crank; the way checked in the room, the davit\'s spin for the witness\'s click, Sim.clickMotion, pointing straight up): that takes the right arm round the outside of its post, away from the gap, its end of the boat with it. At about 100 degrees, seven clicks, the hull fetches up against the right post, the near one as the player first stands, and the crank is held back ("Something is holding it back"), the left arm dragged round a click by the boat; the fall hangs half a metre clear of the post, and the keel 11 cm above the bulwark\'s rail.',
      check: {
        witness: keepClicking({ davit: RIGHT, way: 1 }),
        read: ({ sim }) => {
          if (turnSeenFromAbove({ sim, davit: RIGHT, times: 1 }) !== ANTICLOCKWISE) return -1;
          const near = nearerOf({ sim });
          return keptOption({ sim, davit: RIGHT, posts: [near, otherOf({ davit: near })] });
        },
      },
    },
    {
      id: 'left-led-on',
      kind: 'intervention',
      text: 'If you keep turning the left davit\'s crank anticlockwise, seen from above, what happens?',
      options: KEPT,
      answer: [3, 2, 3],
      witness: 'Fifteen stops anticlockwise, seen from above, on the left davit\'s crank, three Shift-clicks (three actions; v2\'s solution leads with this arm, twelve clicks; the way checked in the room, the davit\'s spin for the witness\'s click, Sim.clickMotion, pointing straight up): that takes the left arm the inside way, its head through the gap, and its end of the boat out over the sea, the hull passing the posts. In v0 and v2 the arm comes round to point straight out to sea at twelve clicks and swings on past it, to 224 degrees at fifteen, the right arm dragged a click. In v1 the boom, before the left half of the gap, has caught the boat\'s left end, and the arm is held back pointing straight out (179 degrees, "Something is holding it back").',
      check: {
        witness: keepClicking({ davit: LEFT, way: 1 }),
        read: ({ sim }) => (turnSeenFromAbove({ sim, davit: LEFT, times: 1 }) === ANTICLOCKWISE ? keptOption({ sim, davit: LEFT }) : -1),
      },
    },
    {
      id: 'right-led-on',
      kind: 'intervention',
      text: 'If you keep turning the right davit\'s crank clockwise, seen from above, what happens?',
      options: KEPT,
      answer: [3, 3, 2],
      witness: 'Fifteen stops clockwise, seen from above, on the right davit\'s crank, three Shift-clicks (three actions; v1\'s solution leads with this arm, twelve clicks; the way checked in the room, the davit\'s spin for a click the witness\'s way, Sim.clickMotion, pointing straight down): that takes the right arm the inside way, its head through the gap, and its end of the boat out over the sea. In v0 and v1 the arm comes round to point straight out to sea at twelve clicks and swings on past it, to 224 degrees at fifteen, the left arm dragged a click. In v2 the boom, before the right half of the gap, has caught the boat\'s right end, and the arm is held back pointing straight out (179 degrees, "Something is holding it back").',
      check: {
        witness: keepClicking({ davit: RIGHT, way: -1 }),
        read: ({ sim }) => (turnSeenFromAbove({ sim, davit: RIGHT, times: -1 }) === CLOCKWISE ? keptOption({ sim, davit: RIGHT }) : -1),
      },
    },
  ],
});
