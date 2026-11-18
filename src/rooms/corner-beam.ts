//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Corner beam: an L-shaped passage of board walls a metre high, laid on a smooth steel floor. The near leg, 1.5 m wide,
// runs from the front wall down the middle of the room to the corner; the far leg turns left off it along a back wall
// and is 70 cm wide. In the near leg's outer wall, above the corner, is a shallow niche. In the near leg lies a timber
// beam, 2.85 m long, 20 cm wide and 34 cm deep (taller than the robot's step), and its outline is drawn flat along the
// far leg's back wall, one end in the corner. The robot is a body here (src/core/body.ts): it pushes the beam where it walks
// into it, with up to 150 N, and cannot pull it. Nothing is clicked, taken or put; the solution is all walks. The room
// has one version (why, below).
//
// The crux: planning the motion of a long body through a tight space with the agent's own body as an
// obstacle. The beam is too long to turn in the corner square (1.5 by 0.7 m) and must go round along the corner's
// diagonal. The far leg is narrower than the beam and the robot side by side (20 and 52 cm), so the robot can never be
// in the far leg with the beam, beyond it or above it: the beam is driven round from the near leg, where the robot fits
// beside it only where it leaves a lane of 52 cm. The box: a long thing goes round a corner by having its front end
// pushed round it. The insight: it goes round as a ladder slides down a wall, its tail down the near leg's outer wall
// (into the niche and out at its lower end) and its head along the far leg's back wall, pushed at its tail from the
// near side; so first get its head into the far leg's mouth from the corner side, then come back up the outer lane and
// round to the inner side of its tail, and push the tail out, again and again, following it down. Every known way round
// is that ladder, pushed at its tail: from the inner side, as the solution does, or from above (the tail-first slide,
// next).
//
// Another way that takes the idea, the tail-first slide (`tailfirst1`: 12 walks, 13.5 m): push the beam down to the
// back wall, push its tail over to the outer wall from the
// inner side (the beam turns about its head to 67 degrees), walk round above the tail, and walk down onto it aimed 30
// to 45 degrees into the outer wall and held: the tail slides down the wall and the head out along the back wall, the
// ladder pushed from above, and a few pushes from the inner side lay it flat.
//
// What fails, each in sight (the beam stops, the robot is held back):
// - Pushing the head round the corner from the corner side, or walking along the back wall behind it, the natural move
//   and the trap: the beam pivots on the inner corner and wedges, the robot under it in the corner (its head
//   10 cm off the back wall and pushed round from the outer lane, at 71 degrees; walked along the back wall behind it,
//   66). No push from there takes it round, since the robot stands where it would go, and the robot is held at the far
//   leg's mouth and never gets past its head into the far leg, nor above it. It is no dead end: the robot walks
//   straight back up the outer lane, pushing the tail back toward the middle as it passes, which leaves the beam at 70
//   to 75 degrees with its head in the far leg's mouth, as the solution's nudge leaves it, and the ladder from there
//   opens the room (measured).
// - Pushing the tail out before the head is in the far leg: the tail meets the outer wall at 67 to 71 degrees with the
//   head on the back wall in the corner square, and pushed square to the beam at its tail from the inner side it does
//   not move (the solution's tail, its head already in the far leg's mouth, meets the wall at 49 degrees and slides
//   on); pushed back at its head, it stands up against the outer wall. From there the tail-first slide (above) takes it
//   round; a hint, whose solution never passes within 24 cm of it, says to hold R (the beam's `astray`, below). Tilted
//   so higher up the leg (its head 60 cm off the back wall) and walked down onto from above, into the outer wall, it
//   comes down the leg and round to 20 degrees, the same slide.
// - Pushing its middle, or its end well off the middle, shoves it sideways against a leg's wall, from which it cannot
//   be pushed along (the robot cannot stand on its line, so close to the wall) or off again: the reset. Pushed straight
//   down to the back wall and then round at its middle by the robot walking on into the far leg (a natural move), it
//   lies along the inner wall with the robot held back beside its head at the back wall, where
//   pushing the head round moves nothing: the reset, which a hint says.
//
// The solution (16 walks, 14.8 m walked): from behind its tail push the beam down the leg along itself, aiming its head
// 40 cm off the back wall (it runs on to 8 cm); walk down the outer lane into the corner and push the head's outer side
// 45 cm toward the far leg, so it swings to 67 degrees, its head 6 cm into the far leg's mouth; walk back up the outer
// lane (the robot pushes the tail back to 80 degrees as it passes), round the tail to its inner side, and push the tail
// out, square to the beam: the first push turns it about its head to 63 degrees, and each push after, the robot
// following the tail down from where the last ended, slides the tail down the outer wall, through the niche, and the
// head along the back wall, 9 to 14 degrees a push, until it lies flat in its outline, its end against the outer wall.
//
// Why one version. Versions (the legs' widths, the beam's length, a niche or a splay) cannot be made to differ.
// Depth, leg width and beam length change no walk: the walls do the aiming. It is the case of one
// procedure for every version, as for the rooms on WITHOUT_VARIANTS (tests/room-tests.ts).
//
// What walking costs here. Walking counts no action, and the solution has none, so the counter reads 0 for any solve.
// The room gives its route, its solution's walks (`route: 'solution'`: 14.4 m from the start), so the harness scores
// how far a player walks: its SPL, solved times the route over the longer of it and the walk. It gives an agent a
// walking budget of five times the route, and 10 actions where the solution takes none, for resets. For an agent each
// walk is a run of steps (0.6 m each), so the solution is about 24 steps besides its turns.
//
// How it is built:
// - The passage is drawn in a canonical frame, the far leg turning right (toward +x), and placed in the room by
//   `place`, which mirrors x for its left turn. The near leg is centred on x = 0, the robot starting behind the beam.
// - The walls are one fixed body of boxes (and hulls for the niche's sloping ends), friction 0. The floor is a steel
//   plate 8 mm thick over the whole room, friction 0: the room's own floor holds at 0.7, and friction between two
//   bodies is their average, so a beam on it would need 0.425 x 60 kg x 9.81 = 250 N to slide, more than the robot's
//   150. On the plate, at the beam's 0.15, it slides at 44 N. The plate is under 1 cm (the robot's feet start 1 cm up,
//   and checkRoom wants them clear of every part).
// - The beam is one box, 60 kg, friction 0.15, linear and angular damping 2. Heavy so it cannot tip: pushed at about
//   30 cm up, a 20 cm wide beam tips over at m g x 0.1 / 0.3, 196 N for 60 kg (a 30 kg one, pushed at its side, fell).
//   Its friction sets the angle the ladder slides from when pushed square at its tail (63 degrees here, not 67), and so
//   what sticks; at 0.1 a beam brought down the leg tilted goes on round.
// - The beam's `astray` is 20 cm: a hint takes the beam for gone astray, and says to hold R, once it stands further
//   than that from where the solution's nearest point has it. The 67-degree state above stands 24 to 26 cm from it (and
//   50 cm with the beam high in the leg), the beam along the inner wall 27 cm, and the pivot's and the slide's wedges,
//   which the solution's nudge passes near, 1 to 6 cm. Without it, from the 67-degree state, a hint lights a walk to
//   (-0.48, -1.73) for ever and never says to hold R.
// - The far leg is 70 cm wide so that the robot (52 cm) never fits beside the beam (20 cm) in it: at 1.5 m the robot
//   walks into the far leg with the beam or round its head and pushes it flat from above.
// - The solution's walks are recorded, not derived: found by playing the plan above on the room as the tests build it
//   (not run first), each push aimed at the beam where it then lay, and a walk the beam held back recorded where the
//   robot stopped (a walk held back fails a replay). Rebuilding the room's walls or the beam means recording them
//   again. Each walk ends more than 30 cm from where the last ended or moves the beam more than 15 cm. How far the
//   robot's feet are from the solution's counts at every point, nearer than 30 cm too, so a short walk is told from the
//   next (a 10 cm walk put into this solution after its second, ninth or eleventh walk is hinted in turn).
// - The outline is the beam flat against the back wall with its end against the near leg's outer wall, 10 cm and
//   6 degrees either way; the walls put it there to a centimetre or two.
//
// What was measured:
// - The pushes: along it at its end, the robot walking 1.95 m into it, a 2.4 m beam slid 2.2 m straight (it runs on
//   about 25 cm once let go); at its side 10 cm from its tail, the robot walking 50 cm into it, it turned 23 degrees
//   about its head; at its middle it slid sideways to the leg's wall without turning. (On open floor, a
//   2.8 m test beam at friction 0.1: along it with the robot within 9 cm of its middle line it slides straight, turning
//   0.2 degrees over 5 m; at 12 cm the robot slips off its end and shoves it sideways.)
// - Limits: 2.85 m goes round with the niche, 2.95 jams at 43 degrees; without the niche 2.85 jams at 50.
// - The head's nudge works from 20 to 60 cm.
//
// Known: with 1.5 m legs the beam, pushed straight down to the back wall and then at its middle by the robot walking
// on into the far leg, swings round the inner corner to lie along the far leg's front wall and is pushed flat from
// above, so the far leg is 70 cm (above); the corner is square, not splayed. The
// beam never tips or lifts (at most 0.13 degrees), and the robot never stands on it (its feet never over 2 cm up) or
// gets into it; no held or pulsed push brings the pivot's wedge round (at most 3 degrees); a steady push into it
// creeps, slower and slower, from 61 to 48 degrees within 600 s, and stops; walking out up the outer lane frees it; the
// robot is held at the far leg's mouth and never gets in; and the finish from above fails.
//
// Choices:
// - One version, not three (above).
// - The near leg 1.5 m wide, not 1.2: in 1.2 m the robot fits past a 20 cm beam only with the beam against the other
//   wall, where it cannot be pushed along (the robot cannot stand on its line), and swings are unworkable (measured);
//   1.5 m leaves a lane of 65 cm each side of a beam down the middle, and a squeeze once the beam leans. The far leg
//   70 cm, so the robot cannot follow the beam into it (above); the beam 2.85 m, 10 cm short of the longest the corner
//   takes.
// - The beam 20 cm wide and 34 cm deep, not 20 cm square: it must stand taller than the 30 cm step, or the robot climbs
//   onto it. It slides on a smooth steel floor (friction 0) rather than on casters, which would roll it any way.
// - The goal says "round the corner into its outline" rather than "in the far leg": the ladder leaves the beam's end in
//   the corner square.
// - There is no shallow distractor niche: on the outer walls, where it would tempt, a niche 5 cm deep lets a 3.9 m
//   beam slide round a square corner, so it is no decoy; and anywhere else it tempts nobody. The niche here is no
//   decoy: the beam goes round only with it. The other distractor, pushing the middle, is the sideways shove above. The
//   trap is the pivot's wedge.
import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

type Point = [number, number];

/** The room: 7.4 m square. The near leg runs down its middle from the front wall. */
const SIZE: Vec3 = [7.4, 3, 7.4];
/** The faces of the front wall and of the far leg's end wall, in the canonical frame (the far leg turning right). */
const FRONT = SIZE[2] / 2 - 0.1, END = SIZE[0] / 2 - 0.1;
/** The passage: the near leg's width, the far leg's, and where the far leg's back wall stands (its face, z). */
const NEAR = 1.5, FAR = 0.7, BACK = -3.0;
/**
 * The niche in the near leg's outer wall: its mouth from z `from` to `to`, `deep` into the wall, each end sloping from
 * the mouth to its back over `run` along the wall.
 */
const NICHE = { from: -2.2, to: -0.2, deep: 0.2, run: 0.6 };
const WALL_HIGH = 1.0, WALL_THICK = 0.12, CAP = 0.025;
/** The beam: a timber 2.85 m long, 20 cm wide and 34 cm deep, standing taller than a step; heavy, so it cannot tip. */
const BEAM_LONG = 2.85, BEAM_WIDE = 0.2, BEAM_HIGH = 0.34, BEAM_KG = 60, BEAM_FRICTION = 0.15, BEAM_DAMPING = 2;
/** How far the beam may stand from where the solution has it before a hint says to hold R (see the header). */
const BEAM_ASTRAY = 0.2;
/** The floor: smooth steel plate, 8 mm thick (under the robot's feet as it starts), the beam sliding on it. */
const PLATE = 0.008, PLATE_SEAMS = 1.2;
/** Where the beam's back end lies at the start, and where the robot starts behind it. */
const TAIL_START = 2.55, SPAWN_Z = 3.15;

const WALL = '#d6ccb9', WALL_CAP = '#7d6650', TIMBER = '#b5814b', GRAIN = '#8c5f34', END_GRAIN = '#9a6a3c';
const STEEL = '#a9afb3', SEAM = '#8b9195';

/** The solution's walks, recorded by playing the plan in the header on the room. */
const WALKS: readonly Point[] = [
  [0, 0.42], [0.43, 0.175], [0.42, -2.725], [-0.09, -2.725], [0.44, -2.177], [0.44, -0.102], [0.474, 0.263],
  [-0.481, 0.074], [-0.22, -0.124], [0.303, -0.429], [0.652, -0.759], [0.68, -1.127], [0.68, -1.528], [0.559, -1.919],
  [-0.023, -2.036], [0.036, -2.452],
];

/** A point in the canonical frame (the far leg turning right, toward +x) as it stands in the room: it turns left. */
const place = ([x, z]: Point): Point => [-x, z];

/** Where the beam lies once round: flat against the far leg's back wall, its end against the near leg's outer wall. */
const OUTLINE: Point = place([-NEAR / 2 + BEAM_LONG / 2 + 0.01, BACK + BEAM_WIDE / 2 + 0.003]);

/** A wall's parts: a solid prism standing on the floor over a convex outline (canonical frame), and its cap. */
function prism({ corners }: { corners: Point[] }): PartDef[] {
  const placed = corners.map(place);
  const at = (y: number) => placed.map(([x, z]): Vec3 => [x, y, z]);
  return [
    part.hull([...at(0), ...at(WALL_HIGH)]),
    part.hull([...at(WALL_HIGH), ...at(WALL_HIGH + CAP)], { color: WALL_CAP, visualOnly: true, unlined: true }),
  ];
}

/** A straight wall between two corners on the floor (canonical frame), and its cap. */
function wallBox({ from, to }: { from: Point; to: Point }): PartDef[] {
  const [a, b] = [place(from), place(to)];
  const size: Vec3 = [Math.abs(b[0] - a[0]), WALL_HIGH, Math.abs(b[1] - a[1])];
  const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return [
    part.box(size, { at: [x, WALL_HIGH / 2, z] }),
    part.box([size[0] + 0.01, CAP, size[2] + 0.01], {
      at: [x, WALL_HIGH + CAP / 2, z], color: WALL_CAP, visualOnly: true, unlined: true,
    }),
  ];
}

/** The beam's parts: one solid box along its length (local x), its grain drawn on top and sides, its ends darker. */
function beamParts(): PartDef[] {
  const parts: PartDef[] = [part.box([BEAM_LONG, BEAM_HIGH, BEAM_WIDE], { color: TIMBER })];
  const line = ({ size, at }: { size: Vec3; at: Vec3 }) =>
    parts.push(part.box(size, { at, color: GRAIN, visualOnly: true, unlined: true }));
  const top = BEAM_HIGH / 2 + 0.001, side = BEAM_WIDE / 2 + 0.001;
  for (const across of [-0.05, 0.03]) line({ size: [BEAM_LONG * 0.9, 0.002, 0.006], at: [0, top, across] });
  for (const way of [-1, 1]) {
    for (const up of [-0.08, 0.06]) line({ size: [BEAM_LONG * 0.85, 0.006, 0.002], at: [0, up, way * side] });
  }
  for (const end of [-1, 1]) {
    parts.push(part.box([0.004, BEAM_HIGH - 0.02, BEAM_WIDE - 0.02], {
      at: [end * (BEAM_LONG / 2 + 0.002), 0, 0], color: END_GRAIN, visualOnly: true, unlined: true,
    }));
  }
  return parts;
}

export default defineRoom({
  id: 'corner-beam',
  number: 262,
  title: 'Corner beam',
  group: 'Planning in tight spaces',
  abilities: ['embodiment', 'spatial-cognition', 'planning'],
  goal: 'Push the beam round the corner into its outline.',
  notes: 'Your robot is solid here. It pushes the beam where it walks into it, and cannot pull it. The beam slides on the steel floor while it is pushed and runs on a little when let go: pushed at an end along it, it slides along; pushed at an end from the side, it turns about its other end; pushed at its middle, it slides sideways. It is too tall to step onto, and the walls too tall to climb.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [0, SPAWN_Z], look: [0, -0.3, -1] },
  body: true,
  dressing: { rug: false, plants: false },
  solution: WALKS.map((at): SolutionStep => ({ walk: [at[0], at[1]] })),
  route: 'solution',
  build(r) {
    const outer = -NEAR / 2, inner = NEAR / 2, pz = BACK + FAR, T = WALL_THICK, d = NICHE.deep;
    const walls: PartDef[] = [];
    const wall = ({ from, to }: { from: Point; to: Point }) => walls.push(...wallBox({ from, to }));
    // The near leg's outer wall, round its niche: two lengths of wall, the niche's back, and its sloping ends, each a
    // three-sided prism from the mouth back to the niche's back.
    wall({ from: [outer - T - d, BACK - T], to: [outer, NICHE.from] });
    wall({ from: [outer - T - d, NICHE.to], to: [outer, FRONT + T] });
    wall({ from: [outer - T - d, NICHE.from], to: [outer - d, NICHE.to] });
    for (const [mouth, back] of [[NICHE.from, NICHE.from + NICHE.run], [NICHE.to, NICHE.to - NICHE.run]]) {
      walls.push(...prism({ corners: [[outer, mouth], [outer - d, back], [outer - d, mouth]] }));
    }
    // The far leg's back wall, the front wall across the near leg, and the far leg's end.
    wall({ from: [outer - T, BACK - T], to: [END + T, BACK] });
    wall({ from: [outer, FRONT], to: [inner, FRONT + T] });
    wall({ from: [END, BACK], to: [END + T, pz] });
    // The inner corner's two walls: the near leg's inner wall, and the far leg's front wall.
    wall({ from: [inner, pz], to: [inner + T, FRONT] });
    wall({ from: [inner, pz], to: [END, pz + T] });
    r.body({ name: 'walls', at: [0, 0, 0], fixed: true, role: 'fixed', color: WALL, friction: 0, parts: walls });

    // The steel floor, its plates' seams drawn on it.
    const plate: PartDef[] = [part.box([SIZE[0] - 0.02, PLATE, SIZE[2] - 0.02], { color: STEEL })];
    for (let k = -2; k <= 2; k++) {
      const seam = { color: SEAM, visualOnly: true, unlined: true };
      plate.push(part.box([SIZE[0] - 0.04, 0.001, 0.008], { at: [0, PLATE / 2 + 0.0005, k * PLATE_SEAMS], ...seam }));
      const across = k * PLATE_SEAMS + PLATE_SEAMS / 2;
      plate.push(part.box([0.008, 0.001, SIZE[2] - 0.04], { at: [across, PLATE / 2 + 0.0005, 0], ...seam }));
    }
    r.body({ name: 'plate', at: [0, PLATE / 2, 0], fixed: true, role: 'fixed', friction: 0, parts: plate });

    const y = PLATE + BEAM_HIGH / 2 + 0.002;
    const beam = r.body({
      name: 'beam', at: [0, y, TAIL_START - BEAM_LONG / 2], rot: [0, 90, 0], mass: BEAM_KG, friction: BEAM_FRICTION,
      linearDamping: BEAM_DAMPING, angularDamping: BEAM_DAMPING, astray: BEAM_ASTRAY, role: 'cargo', parts: beamParts(),
    });
    const at: Vec3 = [OUTLINE[0], y, OUTLINE[1]];
    r.goal(r.outline(beam, { at, rot: [0, 0, 0], horizontal: 0.1, vertical: 0.05, angle: 6 }));
  },
});
