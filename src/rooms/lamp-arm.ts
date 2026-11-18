//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp arm: raise a lantern on a long boom and hold it at 60 degrees, with a motor too weak to lift it.
//
// The boom is hinged on top of a post and swings between a rest 20 degrees up and a buffer upright; its motor takes it
// 15 degrees a click between 30 and 75 degrees, never onto the rest or the buffer, and manages a twentieth of what the
// bare boom needs at level. So the weight is carried by a long close-coiled spring that pulls in proportion to its whole
// length: it runs from a ring on the boom up to a slider on a level rail on the mast behind the post. The slider clicks
// to nine stops 15 cm apart, from 30 cm in front of the pivot, through straight above it, to 90 cm behind, a click
// taking it a stop back. It starts furthest in front.
//
// The boom starts at 30 degrees, held by a locking pin through a fork on its tail, with 3 degrees of play either way;
// a click draws the pin out of the fork. Above the hub a catch stands by its weight on the rim of a cam plate on the
// boom. The plate is cut away under the catch with the boom on its rest or upright: there the catch drops behind the
// plate's edge and holds the boom until the room is reset.
//
// Upright, the weight has no lever on the boom, so a spring that balances it at every angle must have none there
// either: it must pull straight through the pivot. Level, it must turn the boom up as hard as the weight turns it
// down, and its stiffness is chosen for that. So the stop that balances the boom at every angle is the one on the
// line from the pivot through the ring as that line stands with the boom upright; with the ring on the boom's line,
// straight above the pivot. Anywhere else the spring leaves a turning pull over, k times (the ring's distance from
// the pivot) times (the slider's distance from that stop) times sin(the angle the pivot-to-ring line stands above
// level). Behind that stop the spring leans back like a backstay and overpulls; in front it falls short. Only at that
// stop does the boom stay where the pin leaves it when the pin is drawn, and can the weak motor carry it to 60 and hold
// it there. Anywhere else the drawn pin lets the boom run away upright (the slider behind that stop) or drop onto its
// rest (in front), and the catch keeps it there: drawing the pin at a wrong stop costs a reset.
//
// Before drawing it a player finds out cheaply and undoably. Pinned, the boom leans down on the pin with the slider in
// front of the stop that balances, up on it with the slider behind, and stands in the middle of its play at that stop:
// move the slider and watch. Or by looking: with the boom upright, the line from the pivot through the ring points at
// the stop that balances.
//
// Variants: where the ring sits, and so which stop balances. In v0 the ring sits on the boom's back face, on its line,
// 40 cm out, and the slider goes straight above the pivot, two clicks. In v1 it stands on a lug, 32 cm out and 16 cm
// up off the boom's line, turned up atan(1/2), about 27 degrees, seen from the pivot, and the slider goes 30 cm behind
// the pivot, four clicks. In v2 a taller lug nearer the pivot holds it 20 cm out and 20 cm up, turned up 45 degrees,
// and the slider goes 60 cm behind, six clicks. Each ring lies on the circle through the pivot and v0's ring, which
// keeps the one spring's lift at level matched to the weight, so only the stop changes. Each solution is the slider to
// its stop, the pin drawn, and the boom two clicks up. The answers are two stops apart, none at an end of the rail:
// played on another variant, each answer stands 30 or 60 cm off the stop that balances, and the pin drawn there drops
// the boom onto its rest (v0's answer on v1 and v2, v1's on v2) or lets it run away upright (v1's on v0, v2's on v0
// and v1). No variant's answer opens another or lies on the way to one.
//
// The pin is there because without it trying would cost nothing. The boom would lie on its rest, and a stop in front of
// the answer would leave it lying there however often the boom was clicked; one behind would run it away upright, and
// the motor would bring it back down once the slider reached the answer. With the pin, the boom is tried only by
// drawing it, it moves on whichever side of the answer the slider stands, and the catch keeps it: the first stop the
// pin is drawn at decides.
//
// Physics: the lantern's hook sits on the line through the pivot along the boom, and the boom is symmetric about it
// (the cam plate is two pieces, one each side of that line, and the fork straddles it), so the weight has no sideways
// lever; the ring and its lug are drawn only, so the boom weighs the same in every variant. The spring's stiffness is
// worked out from the boom's own centre of mass, plate and fork included. The slider rides behind the boom's plane, so
// the boom passes in front of the rail and the spring never comes near zero length. The spring has no damping (it
// drags the rest point in this engine); the hinge motor and the boom's damping settle the arm, and the lantern hangs
// in front of the boom so it stays clear of it when the boom is upright. The pin and the catch stop the boom close to
// its pivot, where it takes a great deal of stopping, and this engine holds such a stop only if the part that stops it
// is heavy and slides without friction: a light pin or catch is pushed aside and the boom goes past. So the pin weighs
// 5 kg and is square, bearing on the fork's flat faces, the catch weighs 12 kg, and the boom, pin and catch have no
// friction: the pin draws out under the boom's whole lean, and the catch's weight bears on a rim round about the pivot,
// so it puts no drag on the boom. The plate's edges stand upright beside the dropped catch, so the boom's push on it
// is level, and pushes it down onto its stop as the boom leans further. With these the pinned boom leans at most 1.4
// degrees past its play, at the far end of the rail, and the caught boom stands within 2.1 degrees of its rest or
// buffer whatever the slider and the motor do. The motor is a twentieth rather than a tenth of the weight's moment,
// and the outline holds the boom to 1.5 degrees rather than 6, so that timed play cannot hold the boom in the outline
// at a stop that does not balance it: with the pin drawn at its own stop and the slider sent a stop or two away as the
// boom nears 60, or drawn at any other stop and the slider sent to any other within the next 2 s, the boom stays in
// the outline at most 0.6 s, against the goal's second. At the stop that balances the boom stands within 0.25 degrees
// of each of its stops.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const Z = -1.0; // the boom's plane
const PX = -0.85, PY = 1.2; // the pivot, on top of the post
const BOOM = 1.8; // pivot to tip
const HOOK = BOOM - 0.03; // the lantern's hook, a pin out of the boom's front face near the tip
const HOOK_Z = 0.11; // the lantern hangs this far in front of the boom, clear of it when the boom stands upright
const RING = 0.4; // the spring's ring, out along the boom, where it sits on the boom's line
const RING_Z = -0.045; // the ring's plane, on the boom's back face
const RAIL_H = 0.6; // the spring's top end, above the pivot
// The slider's stops, from straight above the pivot (+ is towards the tip), from the front of the rail to its back.
const STOPS = [0.3, 0.15, 0, -0.15, -0.3, -0.45, -0.6, -0.75, -0.9];
const SZ = Z - 0.22; // the rail's plane, behind the boom
const MAST_Z = Z - 0.36;
const STEP = 15; // degrees a click
const PARK = 30; // the boom's angle as built, pinned
const LOW = 20; // the boom's rest, the lowest it goes
const TOP = 90; // its buffer, upright
const GOAL = 60;
const BOOM_STOPS = [30, 45, 60, 75]; // where its motor takes it: never onto its rest or its buffer
const OUTLINE = 1.5; // degrees either side of GOAL that count as in the outline
const BOOM_MASS = 8.5, LANTERN_MASS = 1.5; // 10 kg
const MOTOR = 0.05; // the boom motor, as a fraction of what the bare boom needs at level
const G = 9.81;
const deg = (d: number) => (d * Math.PI) / 180;

// The catch: a blade standing by its weight on the rim of a cam plate on the boom's hub, in front of the boom. The plate
// is cut away under it with the boom on its rest or upright, and there it drops behind the plate's edge.
const CAM_R = 0.15, CAM_Z = 0.053, CAM_T = 0.034; // the plate's rim radius, the middle of its thickness, its thickness
const CATCH_W = 0.004; // the catch's half width
const CATCH_C = CATCH_W + 0.003; // how far the plate's edges stand off the catch's line once it has dropped
const CATCH_DROP = 0.035, CATCH_H = 0.08;
// The lock: a square pin through a fork on the boom's tail, in front of the yoke, with a little play.
const LOCK_R = 0.14, LOCK_Z = 0.122, LOCK_T = 0.02; // the pin's distance from the pivot, the fork's plane and thickness
const PIN_R = 0.014, PIN_LEN = 0.072, PIN_OUT = 0.055; // the pin's half width, its length, how far a click draws it
const PLAY = 3; // degrees either way the pinned boom can lean
const PRONG = 0.02; // the fork's prongs' width

const STEEL = '#5e5a78', DARK = '#3b3850', BRASS = '#d9a441', GLASS = '#ffd772';

/** A version of the room: how far the ring's lug turns the ring up off the boom's line, seen from the pivot (degrees). */
interface Variant { lug: number }
const VARIANTS: Variant[] = [{ lug: 0 }, { lug: (trig.atan(1 / 2) * 180) / Math.PI }, { lug: 45 }];
/** Where the ring sits, along the boom and up off its line: on the circle through the pivot and RING. */
const ringAt = ({ lug }: Variant): [number, number] => [RING * trig.cos(deg(lug)) ** 2, RING * trig.cos(deg(lug)) * trig.sin(deg(lug))];
/** The slider's stop that balances the boom at every angle: on the pivot-to-ring line as it stands with the boom upright. */
const balancing = ({ lug }: Variant): number => STOPS.findIndex((s) => Math.abs(s + RAIL_H * trig.tan(deg(lug))) < 1e-9);
/** Where a point on the boom, so far along it and so far up off its line, stands as the boom is built, pinned at PARK. */
const onBoom = ({ along, up }: { along: number; up: number }): [number, number] =>
  [PX + along * trig.cos(deg(PARK)) - up * trig.sin(deg(PARK)), PY + along * trig.sin(deg(PARK)) + up * trig.cos(deg(PARK))];

// The cam plate's two pieces, mirror images about the boom's line so the weight has no sideways lever. The upper one
// carries the catch: its rim, round about the pivot, passes under the catch between LOW and TOP, and its two straight
// edges stand upright beside the catch when the boom lies on its rest (the edge across the boom) or stands upright
// (the edge along it). In the boom's frame the piece is what lies inside the rim, above the line y = CATCH_C (the
// edge along the boom), and beyond the line that stands upright at x = CATCH_C with the boom turned up to LOW.
const camOutline = (): [number, number][] => {
  const lowAngle = deg(LOW);
  const arcFrom = trig.asin(CATCH_C / CAM_R), arcTo = trig.acos(CATCH_C / CAM_R) - lowAngle;
  const segments = Math.floor((arcTo - arcFrom) / deg(2.2)); // the engine flattens a curve whose points are under 2 degrees apart
  const corner: [number, number] = [(CATCH_C * (1 + trig.sin(lowAngle))) / trig.cos(lowAngle), CATCH_C];
  const arc = Array.from({ length: segments + 1 }, (_, i): [number, number] => {
    const angle = arcFrom + ((arcTo - arcFrom) * i) / segments;
    return [CAM_R * trig.cos(angle), CAM_R * trig.sin(angle)];
  });
  return [corner, ...arc];
};
/** A polygon's area, and how far along x its centroid lies. */
const areaOf = (outline: [number, number][]): { area: number; centroidX: number } => {
  let signedArea = 0, momentX = 0;
  outline.forEach(([x0, y0], i) => {
    const [x1, y1] = outline[(i + 1) % outline.length];
    const cross = x0 * y1 - x1 * y0;
    signedArea += cross / 2;
    momentX += ((x0 + x1) * cross) / 6;
  });
  return { area: Math.abs(signedArea), centroidX: momentX / signedArea };
};
const CAM = camOutline();
const camPiece = ({ side }: { side: 1 | -1 }): PartDef =>
  part.hull(CAM.flatMap(([x, y]): Vec3[] => [[x, side * y, CAM_Z - CAM_T / 2], [x, side * y, CAM_Z + CAM_T / 2]]), { color: DARK });

// The boom, built level along +x from the pivot, then turned up to PARK. Solid parts are symmetric about the boom's line.
const forkGap = PIN_R + LOCK_R * trig.tan(deg(PLAY)); // half the fork's gap
const armIn = 0.02, armOut = LOCK_R - PIN_R - 0.006, prongOut = LOCK_R + 0.035; // the fork's arm and prongs, along the tail
const boomParts: PartDef[] = [
  part.cylinder(0.07, 0.12, { rot: [90, 0, 0], color: DARK }), // the hub on the pin
  part.cylinder(0.022, 0.08, { at: [0, 0, 0.1], rot: [90, 0, 0], color: DARK, visualOnly: true }), // its shaft, out past the yoke to the crank
  part.box([BOOM + 0.08, 0.075, 0.06], { at: [(BOOM - 0.08) / 2, 0, 0] }),
  // The lantern's hook pin at the tip.
  part.cylinder(0.013, HOOK_Z + 0.01, { at: [HOOK, 0, (HOOK_Z + 0.01) / 2], rot: [90, 0, 0], color: DARK, visualOnly: true }),
  camPiece({ side: 1 }), camPiece({ side: -1 }),
  // The fork on the tail, round the locking pin.
  part.box([armOut - armIn, 2 * (forkGap + PRONG), LOCK_T], { at: [-(armIn + armOut) / 2, 0, LOCK_Z], color: DARK }),
  part.box([prongOut - armOut, PRONG, LOCK_T], { at: [-(armOut + prongOut) / 2, forkGap + PRONG / 2, LOCK_Z], color: DARK }),
  part.box([prongOut - armOut, PRONG, LOCK_T], { at: [-(armOut + prongOut) / 2, -(forkGap + PRONG / 2), LOCK_Z], color: DARK }),
];
const solid = boomParts.filter((p) => !p.visualOnly);
const camArea = areaOf(CAM);
/** Each solid part's volume (a cam piece's as the engine measures it) and how far out along the boom its centre lies. */
const shares = solid.map((p) => (p.shape.kind === 'hull' ? { volume: camArea.area * CAM_T, along: camArea.centroidX } : { volume: volume(p.shape), along: p.at[0] }));
const BOOM_COM = shares.reduce((sum, p) => sum + p.volume * p.along, 0) / shares.reduce((sum, p) => sum + p.volume, 0);
// The weight's turning moment at level, boom and lantern (which hangs from the tip), and the spring that matches it.
const MOMENT = G * (BOOM_MASS * BOOM_COM + LANTERN_MASS * HOOK);
const K = MOMENT / (RING * RAIL_H);

export default defineRoom<Variant>({
  id: 'lamp-arm',
  number: 106,
  title: 'Lamp arm',
  group: 'Springs',
  abilities: ['experimentation'],
  goal: 'Hold the lamp boom in its outline, raised to 60 degrees.',
  notes: 'The boom swings on top of the post; its motor is weak. The long spring pulls in proportion to its whole length, from the ring on the boom up to the slider on the rail. The locking pin holds the boom, with a little play, until it is drawn. The catch drops behind the cam plate when the boom lies on its rest or stands upright, and holds it there.',
  palette: 'twilight',
  size: [6, 3.4, 6],
  spawn: { at: [0.55, 2.1], look: [-0.3, 1.55, Z] },
  variants: VARIANTS,
  solution: (v) => [
    { click: 'spring slider', times: balancing(v) },
    { click: 'locking pin', times: 1 },
    { click: 'lamp boom', times: (GOAL - PARK) / STEP },
  ],
  build(r, v) {
    // The post, with a yoke round the boom's hub, on a foot.
    const [lockX, lockY] = onBoom({ along: -LOCK_R, up: 0 });
    // The rest's middle, under the boom's lower face 14 cm out with the boom turned up to LOW.
    const [restX, restY] = [0.14 * trig.cos(deg(LOW)) + 0.055 * trig.sin(deg(LOW)), 0.14 * trig.sin(deg(LOW)) - 0.055 * trig.cos(deg(LOW))];
    const post = r.body({
      name: 'post', at: [PX, 0, Z], fixed: true,
      parts: [
        part.box([0.5, 0.06, 0.5], { at: [0, 0.03, 0] }),
        part.box([0.14, PY - 0.08, 0.14], { at: [0, (PY - 0.08) / 2, 0] }),
        part.box([0.18, 0.05, 0.22], { at: [0, PY - 0.105, 0] }),
        part.box([0.12, 0.16, 0.025], { at: [0, PY - 0.03, 0.095] }),
        part.box([0.12, 0.16, 0.025], { at: [0, PY - 0.03, -0.095] }),
        part.cylinder(0.025, 0.24, { at: [0, PY, 0], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        // The rest the boom lies on, tilted up, and the buffer it stands against upright: its two limits. The rest's
        // front is flush with the boom's, so the cam plate swings past in front of it.
        part.box([0.07, 0.035, 0.09], { at: [restX, PY + restY, -0.015], rot: [0, 0, LOW], color: DARK }),
        part.box([0.04, 0.09, 0.12], { at: [-0.0375 - 0.02, PY + 0.14, 0], color: DARK }),
        part.box([0.04, 0.2, 0.025], { at: [-0.0575, PY + 0.04, 0.095] }),
        part.box([0.04, 0.2, 0.025], { at: [-0.0575, PY + 0.04, -0.095] }),
        // The staple the catch stands in, on an arm off the front buffer cheek, which reaches up to it.
        part.box([0.04, CAM_R - 0.08, 0.025], { at: [-0.0575, PY + 0.1 + CAM_R / 2, 0.095], visualOnly: true }),
        part.box([0.012, 0.012, 0.095 - CAM_Z], { at: [-0.0575, PY + CAM_R + 0.05, (CAM_Z + 0.095) / 2], color: DARK, visualOnly: true }),
        part.box([0.05, 0.012, 0.012], { at: [-0.0375, PY + CAM_R + 0.05, CAM_Z], color: DARK, visualOnly: true }),
        part.box([0.006, 0.05, 0.03], { at: [-CATCH_W - 0.005, PY + CAM_R + 0.05, CAM_Z], color: DARK, visualOnly: true }),
        part.box([0.006, 0.05, 0.03], { at: [CATCH_W + 0.005, PY + CAM_R + 0.05, CAM_Z], color: DARK, visualOnly: true }),
        part.box([2 * CATCH_W + 0.016, 0.012, 0.005], { at: [0, PY + CAM_R + 0.05, CAM_Z - 0.0155], color: DARK, visualOnly: true }),
        // The locking pin's boss on the yoke, and the sleeve it slides in, on a bracket down and back to the post.
        part.cylinder(0.024, 0.025, { at: [lockX - PX, lockY, 0.095], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.cylinder(0.022, 0.03, { at: [lockX - PX, lockY, 0.155], rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.box([0.02, lockY - 0.95, 0.02], { at: [lockX - PX, (lockY + 0.95) / 2, 0.155], color: DARK, visualOnly: true }),
        part.box([Math.abs(lockX - PX), 0.02, 0.02], { at: [(lockX - PX) / 2, 0.95, 0.155], color: DARK, visualOnly: true }),
        part.box([0.04, 0.02, 0.155 - 0.07], { at: [0, 0.95, (0.155 + 0.07) / 2], color: DARK, visualOnly: true }),
      ],
    });

    // The mast behind the post, and the level rail on top of it, reaching over the pivot both ways.
    const railY = PY + RAIL_H + 0.11;
    const front = STOPS[0] + 0.08, back = STOPS[STOPS.length - 1] - 0.08;
    const mast = r.body({
      name: 'mast', at: [PX, 0, MAST_Z], fixed: true, color: STEEL,
      parts: [
        part.box([0.4, 0.05, 0.4], { at: [0, 0.025, 0] }),
        part.box([0.1, railY + 0.03, 0.1], { at: [0, (railY + 0.03) / 2, 0] }),
        part.box([0.1, 0.06, SZ - MAST_Z - 0.06], { at: [0, railY, (SZ - MAST_Z) / 2 + 0.03] }),
        part.box([front - back, 0.04, 0.07], { at: [(front + back) / 2, railY, SZ - MAST_Z] }),
        // Brass marks on the rail's face where the slider stops, and end caps.
        ...STOPS.map((s) => part.box([0.014, 0.03, 0.004], { at: [s, railY, SZ - MAST_Z + 0.037], color: BRASS, visualOnly: true })),
        part.box([0.03, 0.09, 0.09], { at: [back - 0.015, railY, SZ - MAST_Z], color: DARK }),
        part.box([0.03, 0.09, 0.09], { at: [front + 0.015, railY, SZ - MAST_Z], color: DARK }),
      ],
    });

    // The slider: a block riding under the rail, an eye at its foot where the spring hangs, straight under the stop.
    // A click takes it a stop back along the rail, away from the tip.
    const x0 = PX + STOPS[0];
    const eyeY = PY + RAIL_H;
    const slider = r.body({
      name: 'spring slider', at: [x0, eyeY, SZ], mass: 3, role: 'worked',
      parts: [
        part.box([0.12, 0.07, 0.1], { at: [0, 0.07, 0] }),
        part.cylinder(0.022, 0.06, { at: [0, 0.02, 0], color: DARK }),
        part.cylinder(0.026, 0.012, { at: [0, 0, 0], rot: [90, 0, 0], color: BRASS, visualOnly: true }),
      ],
    });
    r.slide(mast, slider, {
      at: [x0, eyeY, SZ], axis: [-1, 0, 0], stops: STOPS.map((s) => STOPS[0] - s),
      stiffness: 20000, damping: 3000, maxForce: 500,
      handle: { name: 'spring slider', at: [0, 0.07, 0.05], normal: [0, 0, 1] },
    });

    // The boom, hinged on the post's pin, pinned at PARK, and the lantern hanging from its tip. The ring the spring
    // hooks into sits on the boom's back face, or stands on a lug there, square to the boom.
    const [ringX, ringY] = ringAt(v);
    const ring: PartDef[] = [part.cylinder(0.03, 0.03, { at: [ringX, ringY, RING_Z], rot: [90, 0, 0], color: BRASS, visualOnly: true })];
    if (ringY > 0) ring.push(part.box([0.03, ringY - 0.02, 0.02], { at: [ringX, (ringY + 0.02) / 2, RING_Z + 0.005], color: DARK, visualOnly: true }));
    const boom = r.body({
      name: 'lamp boom', at: [PX, PY, Z], rot: [0, 0, PARK], mass: BOOM_MASS, role: 'worked', friction: 0, linearDamping: 1.5, angularDamping: 1.5,
      parts: [...boomParts, ...ring],
    });
    r.hinge(post, boom, {
      at: [PX, PY, Z], axis: [0, 0, 1], stops: BOOM_STOPS.map((a) => deg(a - PARK)), limits: [deg(LOW - PARK), deg(TOP - PARK)],
      stiffness: 300, damping: 120, maxForce: MOTOR * MOMENT,
      handle: { name: 'lamp boom', at: [0, 0, 0.14], normal: [0, 0, 1] },
    });
    const [hookX, hookY] = onBoom({ along: HOOK, up: 0 });
    const lantern = r.body({
      name: 'lantern', at: [hookX, hookY, Z + HOOK_Z], mass: LANTERN_MASS, color: DARK, angularDamping: 0.5,
      parts: [
        part.box([0.03, 0.07, 0.03], { at: [0, -0.05, 0] }),
        part.cylinder(0.075, 0.035, { at: [0, -0.1, 0] }),
        part.cylinder(0.055, 0.15, { at: [0, -0.19, 0], color: GLASS }),
        part.cylinder(0.07, 0.025, { at: [0, -0.275, 0] }),
      ],
    });
    r.hinge(boom, lantern, { at: [hookX, hookY, Z + HOOK_Z], axis: [0, 0, 1], friction: 0.4 });

    // The locking pin, in from the front through the fork on the boom's tail; a click draws it out of the fork.
    const lockZ = Z + LOCK_Z - 0.024 + PIN_LEN / 2;
    const lock = r.body({
      name: 'locking pin', at: [lockX, lockY, lockZ], mass: 5, friction: 0, role: 'worked',
      parts: [
        part.box([2 * PIN_R, 2 * PIN_R, PIN_LEN], { rot: [0, 0, PARK] }),
        part.cylinder(0.019, 0.012, { at: [0, 0, PIN_LEN / 2 - 0.006], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(post, lock, {
      at: [lockX, lockY, lockZ], axis: [0, 0, 1], stops: [0, PIN_OUT], stiffness: 3000, damping: 300, maxForce: 800,
      handle: { name: 'locking pin', at: [0, 0, PIN_LEN / 2], normal: [0, 0, 1] },
    });

    // The catch, standing on the cam plate's rim straight above the pivot, free to drop.
    const catchY = PY + CAM_R + CATCH_H / 2 + 0.0005;
    const latch = r.body({
      name: 'catch', at: [PX, catchY, Z + CAM_Z], mass: 12, friction: 0, color: DARK,
      parts: [
        part.box([2 * CATCH_W, CATCH_H, 0.022]),
        part.cylinder(0.014, 0.012, { at: [0, CATCH_H / 2 + 0.006, 0], color: BRASS, visualOnly: true }),
      ],
    });
    r.slide(post, latch, { at: [PX, catchY, Z + CAM_Z], axis: [0, 1, 0], limits: [-CATCH_DROP, 0.02], friction: 0.3 });

    // The spring: zero rest length, so it pulls in proportion to its whole length.
    const [ringWX, ringWY] = onBoom({ along: ringX, up: ringY });
    r.spring(slider, boom, { anchorA: [x0, eyeY, SZ], anchorB: [ringWX, ringWY, Z + RING_Z], rest: 0, stiffness: K, damping: 0 });

    r.goal(r.outline(boom, { at: [PX, PY, Z], rot: [0, 0, GOAL], angle: OUTLINE }));
  },
});
