//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate lane and take-up: haul a crate that grips the floor too hard for the take-up, by bending its rope sideways.
//
// A heavy crate sits at one end of a lane between low kerbs. A rope runs from the ring on its face, through an
// iron thimble held in the jaws of a fork, to a take-up carriage at the far end. A ram pushes the take-up carriage
// along its rail a click at a time, but stalls at about half the pull the crate needs, so hauling straight in gets
// nowhere. The fork hangs from a carriage on a gantry beam that crosses the lane square to the rope, and pushes the
// rope across the lane, 4 cm a click. Pushed off the straight line from the ring to the take-up while the rope is
// taut, it bends the rope into a shallow V, and a sideways push on a nearly straight rope pulls its ends together
// several times harder than the push, so the crate creeps along: 17 cm by the time the fork is 48 cm off the line,
// 26 cm by 60. Brought back to the line, the rope is slack by however far the crate came; the ram gathers that in,
// and the next sweep starts again from a straight rope. Sweeping again without gathering only bends the same slack
// rope back to where it was, and the fork can't be pushed further into a V than its rail runs.
//
// The variants change where the gantry's rail runs, and so where the rope starts and which way it can be sweated;
// the beam is as long as the rail, with a stop at each end of it, and the rope's line is the same in all three.
// - v0: the rail crosses the line and runs 48 cm past it both ways, and the fork starts on the line, the rope straight
//   and taut. Drop the pawl, sweep 12 clicks either way and back, gather, and so on: three sweeps land the crate
//   against its stop blocks.
// - v1: the rail runs 60 cm towards the player and ends at the line, and the fork starts at its near end, the rope
//   bent towards the player and taut. Bring the fork 15 clicks to the line, which only slackens the rope, gather
//   that, drop the pawl and sweep it back towards the player: two sweeps of 26 cm land the crate.
// - v2: v1 the other way: the rail runs 60 cm away from the player, the fork starts at its far end, the rope bent
//   away, and the sweeps go away from the player.
// No variant's answer opens another. Each gathers with the fork on the line, since the pawl moves only there (see
// the guard), and the line is where the fork starts in v0 and 15 clicks one way or the other from it in v1 and v2,
// so each answer, played on another variant, has the pawl stuck up and its sweeps drag the carriage back instead of
// hauling the crate: the crate ends within 2 mm of where it started. Nor can one gather serve two variants: the end
// rails reach 60 cm past the line where v0's reaches 48, so the three rails don't nest, and however the clicks run
// the fork against the ends of its rail, it is never on the line in two variants at once.
// A player tells the variants apart by looking: whether the rope starts straight or bent, and which way, and which
// way the beam runs from the line. Or by trying, undone by the reset: the fork moved towards the line slackens
// the rope, and the pawl only moves with the fork on the line.
//
// The carriage's pawl starts lifted. Dropped into the rack beside the rail, it holds the carriage where it
// stands, both ways: the rope can't drag it back, and the ram can't push it on. So each round runs: bring the fork
// back to the line, lift the pawl, ram the slack in, draw the ram back, drop the pawl, sweep. Two things keep that
// order:
// - The pawl's tip comes down just behind the carriage, over a finger on the ram's near side. With the ram up
//   against the carriage, as it is after gathering, the tip lands on the finger and the pawl swings back up; the
//   ram must be drawn back two clicks first. Sweep with the pawl still up and the rope drags the carriage (and the
//   ram, if it is pressing it) back instead (the ram gives way long before the crate does), so the slack comes
//   back. The carriage can run back almost to the ram's face, enough for the sweep in v0, so this holds from the
//   first sweep on.
// - The guard beside the rack hangs on a bridle from two blocks, each held up by a cord from the fork carriage.
//   With the fork on the line both blocks are up and the guard is up and out; a click off the line lets one block
//   down, and the guard slides down into the path of a pin on the pawl's tip. The pawl then stays as it is until the
//   fork is back on the line: it can't be dropped once a sweep has begun, nor lifted at the end of one to let the
//   carriage run.
// Neither is hidden: the finger is pink, so a tip come down on it shows, and the line is chalked on the lane's floor,
// so a fork off it shows, and by how far. Both are only drawn.
//
// The crate grips through its slide's friction: it gives way only to a pull over 118 N. It is heavy, and the fork
// pushes hard enough that each sweep ends where its rail does, not where its strength gives out (the rope keeps
// its length, so near the end the crate must really slide). The carriage is fairly light and its slide lightly
// damped, and the fork's motor is well damped so it moves at a steady pace: with the pawl up, a quick sweep can't
// drag the carriage hard enough to haul the crate.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.6; // the lane's centre line, and the rope's straight line from the crate's ring to the take-up
const Y = 0.25; // the rope's height
const CRATE: Vec3 = [0.5, 0.5, 0.5];
const CX = -1.75; // the crate's centre at the start
const CY = CRATE[1] / 2 + 0.003; // it rides a hair above the floor on its slide
const CRATE_MASS = 300;
const GRIP = 118; // the pull that starts the crate sliding (N)
const HAUL = 0.46; // how far the crate must come, to its stop blocks
const LEG = 1.3; // ring to thimble, and thimble to take-up
const RING_X = CX + CRATE[0] / 2 + 0.03;
const XT = RING_X + LEG; // the thimble
const XU = XT + LEG; // where the rope is tied to the take-up carriage
const SWEEP = 0.48; // how far a rail that crosses the rope's line reaches past it either way
const REACH = 0.6; // how far a rail that ends at the line reaches past it: further, so no two rails nest
const FORK_CLICK = 0.04;
const FORK_MASS = 10;
const FORK_PUSH = 180; // the most the fork pushes on the rope (N)
const BEAM_Y = 0.66; // the gantry beam the fork's carriage hangs from
const POST_SET = 0.16; // the gantry's posts stand this far from under the beam, towards the crate
const RAM_TRAVEL = 0.9;
const RAM_CLICK = 0.1;
const RAM_PUSH = 60; // about half the crate's grip
const RAM_GAP = 0.2; // the ram starts two clicks short of the carriage, its finger clear of the pawl
const PAWL_Z = 0.155; // the pawl, and the rack it drops into, on the take-up's near side
const PIN_LEN = 0.05; // the pin on the pawl's tip, standing out towards the guard
const GUARD_RUN = 0.055; // the guard's drop, down and in, once the fork leaves the rope's straight line
const BLOCK_DROP = 0.16; // how far a block hanging over the guard comes down once the fork leaves the line its way
const BLOCK_SPREAD = 0.14; // the blocks hang either side of the guard's middle
const GUARD_GAIN = 2; // how far the guard is driven down for each metre a block comes down: far past its stop
const HOLD_UP = 0.02; // on the line the blocks and guard are driven this far past their top stops, so they sit on them
const CARRIAGE_MASS = 20;
const CARRIAGE_DRAG = 300; // the carriage's slide damping, low enough that a sweep can't drag the crate through it
const IRON = '#5b5852';
const PLANK = '#7f4826';
const CHALK = '#f2ead8';
const FINGER = 4; // the ram's finger, in an accent of its own: the pink

/**
 * Where the fork's rail runs across the rope's straight line: how far it reaches past the line towards the player
 * (`near`) and away from them (`far`), and where along it the fork starts, as its distance past the line away from
 * the player (negative towards them).
 */
interface Rail { near: number; far: number; start: number }

const steps = ({ from, to, click }: { from: number; to: number; click: number }) =>
  Array.from({ length: Math.round((to - from) / click) + 1 }, (_, i) => +(from + i * click).toFixed(3));
const deg = (d: number) => (d * Math.PI) / 180;

export default defineRoom({
  id: 'sweating-up',
  number: 69,
  title: 'Crate lane and take-up',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Haul the crate onto its outline.',
  notes: 'The rope runs from the crate through the thimble in the fork to the take-up carriage. The ram pushes the carriage along its rail; dropped into the rack, the pawl holds the carriage where it stands. A finger on the ram\'s near side reaches out under the path of the pawl\'s tip. The guard hangs from two blocks, and their cords from the fork carriage hold them up only while the fork stands on the straight line from the crate\'s ring to the take-up, chalked on the lane\'s floor; let down, the guard stands in the path of the pin on the pawl\'s tip. The crate grips the floor hard.',
  palette: 'sunroom',
  size: [8, 3, 6],
  spawn: { at: [0.45, 1.75], look: [0.3, 0.3, -0.6] },
  variants: [
    { near: SWEEP, far: SWEEP, start: 0 },
    { near: REACH, far: 0, start: -REACH },
    { near: 0, far: REACH, start: REACH },
  ] satisfies Rail[],
  solution: (rail: Rail) => {
    // A round: with the fork back on the line, lift the pawl, ram the slack in, draw the ram back, drop the pawl.
    const gather = ({ push, back }: { push: number; back: number }) => [
      { click: 'pawl', times: -1 },
      { click: 'take-up', times: push },
      { click: 'take-up', times: -back },
      { click: 'pawl', times: 1 },
    ];
    if (rail.near && rail.far) {
      // The rope starts straight: drop the pawl and sweat it, away, then towards the player, then away again.
      const sweep = Math.round(SWEEP / FORK_CLICK);
      return [
        { click: 'pawl', times: 1 },
        { click: 'fork', times: sweep }, { click: 'fork', times: -sweep }, ...gather({ push: 4, back: 2 }),
        { click: 'fork', times: -sweep }, { click: 'fork', times: sweep }, ...gather({ push: 4, back: 2 }),
        { click: 'fork', times: sweep },
      ];
    }
    // The rope starts bent: straighten it, gather what that leaves slack, and sweat it the one way the rail runs.
    const sweep = Math.round(REACH / FORK_CLICK) * (rail.far ? 1 : -1);
    return [
      { click: 'fork', times: -sweep },
      { click: 'take-up', times: 5 }, { click: 'take-up', times: -2 }, { click: 'pawl', times: 1 },
      { click: 'fork', times: sweep }, { click: 'fork', times: -sweep }, ...gather({ push: 5, back: 3 }),
      { click: 'fork', times: sweep },
    ];
  },
  build(r, rail: Rail) {
    const railFrom = XU - RAM_GAP - 0.36, railTo = XU + 0.24 + RAM_GAP + RAM_TRAVEL + 0.1;

    // The lane: a worn strip of floor with the rope's straight line chalked down its middle, low kerbs along the
    // crate's path, and the stop blocks at the end of its haul.
    const back = CX - CRATE[0] / 2 - 0.08, stop = CX + CRATE[0] / 2 + HAUL;
    r.body({
      at: [0, 0, Z], fixed: true,
      parts: [
        part.box([railTo + 0.05 - back, 0.004, 0.66], { at: [(railTo + 0.05 + back) / 2, 0.002, 0], color: '#b58a5a', visualOnly: true }),
        part.box([railFrom - back, 0.002, 0.02], { at: [(railFrom + back) / 2, 0.005, 0], color: CHALK, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([stop + 0.25 - back, 0.06, 0.05], { at: [(stop + 0.25 + back) / 2, 0.03, s * (CRATE[2] / 2 + 0.045)] })),
        ...[-1, 1].map((s) => part.box([0.14, 0.12, 0.12], { at: [stop + 0.003 + 0.07, 0.06, s * 0.18], color: IRON })),
      ],
    });

    // The crate and its ring. It slides along the lane and grips: it gives way only to a pull over GRIP.
    const crate = r.body({
      name: 'crate', at: [CX, CY, Z], mass: CRATE_MASS, color: '#b06a3b',
      parts: [
        part.box(CRATE),
        part.box([0.03, CRATE[1] + 0.004, CRATE[2] + 0.004], { color: PLANK, visualOnly: true }),
        part.box([CRATE[0] + 0.004, 0.05, CRATE[2] + 0.004], { at: [0, CRATE[1] / 2 - 0.07, 0], color: PLANK, visualOnly: true }),
        part.box([0.02, 0.1, 0.1], { at: [CRATE[0] / 2 + 0.01, Y - CY, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.035, 0.02, { at: [RING_X - CX - 0.005, Y - CY, 0], rot: [0, 0, 90], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, crate, { at: [CX, CY, Z], axis: [1, 0, 0], limits: [0, HAUL], friction: 1e6, maxForce: GRIP });

    // The fork: a carriage hanging from a gantry beam that crosses the rope square to it, an arm down from it to two
    // jaws that hold the thimble either side of the rope. It pushes the rope across the lane; the rope only pulls
    // back on it, towards the straight line. The beam reaches past the line only as far as the fork's rail runs,
    // with a stop at each end of the carriage's travel.
    const nearEnd = Z + rail.near, farEnd = Z - rail.far, startZ = Z - rail.start;
    const beamFrom = farEnd - 0.17, beamTo = nearEnd + 0.17, beamMid = (beamFrom + beamTo) / 2;
    const gantry = r.body({
      at: [XT, 0, beamMid], fixed: true,
      parts: [
        part.box([0.08, 0.08, beamTo - beamFrom], { at: [0, BEAM_Y + 0.04, 0] }),
        // A post at each end, standing a little towards the crate so the fork is in view past it, with a bracket
        // over to the beam and a sheave on top.
        ...[beamFrom, beamTo].flatMap((z) => [
          part.box([0.08, BEAM_Y + 0.08, 0.08], { at: [-POST_SET, (BEAM_Y + 0.08) / 2, z - beamMid] }),
          part.box([POST_SET + 0.08, 0.08, 0.08], { at: [-POST_SET / 2, BEAM_Y + 0.04, z - beamMid] }),
          part.box([0.3, 0.03, 0.3], { at: [-POST_SET, 0.015, z - beamMid] }),
          part.cylinder(0.035, 0.025, { at: [0, BEAM_Y + 0.12, z - beamMid], rot: [0, 0, 90], color: IRON, visualOnly: true }),
        ]),
        ...[farEnd - 0.105, nearEnd + 0.105].map((z) => part.box([0.1, 0.1, 0.03], { at: [0, BEAM_Y + 0.04, z - beamMid], color: IRON })),
      ],
    });
    // Its weight is all in the jaws, either side of the thimble (the carriage and arm are drawn, not weighed), and its
    // slide is anchored there: the rope and the motor both act through the fork's centre of mass. Off it, the rope
    // would stretch and the motor give, as if the fork could twist on its beam.
    const fork = r.body({
      name: 'fork', at: [XT, Y, startZ], mass: FORK_MASS, role: 'worked',
      parts: [
        ...[-1, 1].map((s) => part.box([0.07, 0.09, 0.02], { at: [0, 0, s * 0.04] })),
        part.box([0.07, 0.03, 0.1], { at: [0, 0.06, 0], visualOnly: true }),
        part.box([0.05, BEAM_Y - Y - 0.08, 0.05], { at: [0, (BEAM_Y - Y) / 2 + 0.03, 0], visualOnly: true }),
        part.box([0.14, 0.14, 0.16], { at: [0, BEAM_Y + 0.04 - Y, 0], visualOnly: true }),
        part.cylinder(0.03, 0.06, { color: IRON, visualOnly: true }),
        part.cylinder(0.012, 0.1, { color: '#d9cdb4', visualOnly: true }),
      ],
    });
    const sweepStops = steps({ from: -rail.near - rail.start, to: rail.far - rail.start, click: FORK_CLICK });
    const sweat = r.slide(gantry, fork, {
      at: [XT, Y, startZ], axis: [0, 0, -1], stops: sweepStops, start: sweepStops.indexOf(0),
      stiffness: 20000, damping: 6500, maxForce: FORK_PUSH,
      handle: { name: 'fork', at: [0, 0.2, 0.026], normal: [0, 0, 1] },
    });

    // The take-up: a rail with a rack along its near side, the carriage the rope is tied to, its pawl, and the ram.
    const rackFrom = XU - RAM_GAP - 0.0125;
    const rack = Array.from({ length: Math.floor((railTo - rackFrom + 0.03) / 0.05) }, (_, i) =>
      part.box([0.025, 0.02, 0.04], { at: [rackFrom + i * 0.05 - (railFrom + railTo) / 2, 0.08, PAWL_Z], color: IRON, visualOnly: true }));
    r.body({
      at: [(railFrom + railTo) / 2, 0, Z], fixed: true,
      parts: [part.box([railTo - railFrom, 0.07, 0.36], { at: [0, 0.035, 0] }), ...rack],
    });
    const cw = 0.24, ch = 0.26, cy = 0.07 + 0.012 + ch / 2;
    const takeup = r.body({
      name: 'take-up carriage', at: [XU + cw / 2, cy, Z], mass: CARRIAGE_MASS, color: 3,
      parts: [
        part.box([cw, ch, 0.26]),
        part.box([0.02, 0.08, 0.08], { at: [-cw / 2 - 0.01, Y - cy, 0], color: IRON, visualOnly: true }),
      ],
    });
    // The pawl hangs on the carriage's near side, built lifted, its tip behind the carriage. A click swings the
    // tip down into the rack, where it holds the carriage both ways: the rope can't drag it back, and the ram
    // can't push it on. On its way down the tip passes over the ram's finger, so with the ram within two clicks of
    // the carriage it comes down on the finger instead and swings back up. Its motor is gentle, or it buzzes
    // where it presses on the finger or the guard.
    const hinge: Vec3 = [XU + cw / 2 + 0.02, cy + 0.03, Z + PAWL_Z];
    const tilt = deg(15), arm = 0.2;
    const pawl = r.body({
      name: 'pawl', at: hinge, mass: 0.3, role: 'worked', friction: 0,
      parts: [
        part.cylinder(0.028, 0.03, { rot: [90, 0, 0], color: IRON }),
        part.box([arm, 0.03, 0.02], { at: [(-arm / 2) * trig.cos(tilt), (arm / 2) * trig.sin(tilt), 0], rot: [0, 0, -15], visualOnly: true }),
        part.box([0.035, 0.05, 0.022], { at: [-arm * trig.cos(tilt), arm * trig.sin(tilt) - 0.01, 0], rot: [0, 0, -15], color: IRON }),
        // A pin standing out from the tip, towards the guard.
        part.box([0.024, 0.024, PIN_LEN], { at: [-arm * trig.cos(tilt), arm * trig.sin(tilt) - 0.01, 0.011 + PIN_LEN / 2], rot: [0, 0, -15], color: '#d9cdb4' }),
        // A tail weighing what the tip does, so the pawl hangs balanced on its pin and comes to rest.
        part.box([arm * 0.6, 0.025, 0.02], { at: [arm * 0.3 * trig.cos(tilt), -arm * 0.3 * trig.sin(tilt), 0], rot: [0, 0, -15], visualOnly: true }),
        part.box([0.058, 0.05, 0.022], { at: [arm * 0.6 * trig.cos(tilt), -arm * 0.6 * trig.sin(tilt) + 0.01, 0], rot: [0, 0, -15], color: IRON }),
      ],
    });
    const lever = r.hinge(takeup, pawl, {
      at: hinge, axis: [0, 0, 1], stops: [0, deg(56)], stiffness: 60, damping: 12, maxForce: 8,
      // On the arm's top edge, clear of the guard in front of the pawl.
      handle: {
        name: 'pawl', at: [(-arm / 2) * trig.cos(tilt) + 0.015 * trig.sin(tilt), (arm / 2) * trig.sin(tilt) + 0.015 * trig.cos(tilt), 0],
        normal: [trig.sin(tilt), trig.cos(tilt), 0], along: [trig.cos(tilt), -trig.sin(tilt), 0], look: 'lift',
      },
    });
    // Two guides on the one carriage, one holding it back and one holding it on, both engaged by the pawl. (A
    // passive joint needs some friction: at exactly 0 the engine locks it solid.) The carriage can run back almost to
    // the ram's face, so even the first sweep drags it back with the pawl up, rather than hauling the crate.
    const guide = { at: [XU + cw / 2, cy, Z] as Vec3, axis: [1, 0, 0] as Vec3, limits: [-(RAM_GAP - 0.02), RAM_GAP + RAM_TRAVEL] as [number, number] };
    r.slide(r.room, takeup, { ...guide, friction: CARRIAGE_DRAG, stiffness: 60000, damping: 6000, maxForce: 3000, ratchet: { dir: 1, pawl: lever, engaged: 1 } });
    r.slide(r.room, takeup, { ...guide, friction: 0.01, stiffness: 20000, damping: 2000, maxForce: 600, ratchet: { dir: -1, pawl: lever, engaged: 1 } });
    // The ram, with a finger on its near side, reaching 5 cm past its face, under the path of the pawl's tip. The
    // finger has a colour of its own, so a tip come down on it shows.
    const rw = 0.3, ramAt: Vec3 = [XU - RAM_GAP - rw / 2, 0.07 + 0.012 + 0.05, Z];
    const ram = r.body({
      name: 'ram', at: ramAt, mass: 2, role: 'worked',
      parts: [part.box([rw, 0.1, 0.26]), part.box([0.14, 0.05, 0.03], { at: [rw / 2 - 0.02, 0.043, PAWL_Z], color: FINGER })],
    });
    r.slide(r.room, ram, {
      at: ramAt, axis: [1, 0, 0], stops: steps({ from: 0, to: RAM_TRAVEL, click: RAM_CLICK }), stiffness: 1000, damping: 300, maxForce: RAM_PUSH,
      handle: { name: 'take-up', at: [-0.06, 0.05, 0.0], normal: [0, 1, 0] },
    });

    // The guard: a plate beside the rack, on a slide sloping down towards the pawl, hung on a bridle from two iron
    // blocks that hang over it from a gallows behind the take-up, each on its own cord from the fork carriage: the
    // near block's runs along the beam to the sheave at its near end, the far block's to the sheave at its far end,
    // and each then over the gallows' head and out along its arm. With the fork on the rope's straight line both
    // blocks are held up and the bridle holds the guard up and out, clear of the pawl. A click towards the player lets
    // the near block down, a click away the far one, and either lets the guard slide down into the path of the pin on
    // the pawl's tip, which then can't swing past it either way: the pawl stays as it was until the fork is back on
    // the line. Up, the guard's band clears the pin wherever the pawl rests, and it reaches the pin's plane below
    // where the lifted pin sits; down, it sits between the lifted and dropped pin, so it stops either swing before
    // halfway. Pawl and guard are slick, so the guard can only stop the pin, never grip it. (The blocks follow the
    // fork, and the guard the blocks, through couplings, and the drawn cords are left slack: the engine's cables
    // can't hold a hanging weight still.)
    const guardIn: Vec3 = [XU + 0.23, 0.1675, Z + PAWL_Z + 0.04];
    const guardOut: Vec3 = [guardIn[0], guardIn[1] + GUARD_RUN, guardIn[2] + GUARD_RUN];
    const guardTravel = GUARD_RUN * Math.SQRT2;
    const guardInAtStart = rail.start !== 0;
    const guardAt = guardInAtStart ? guardIn : guardOut;
    const guardBuiltIn = guardInAtStart ? guardTravel : 0;
    const guard = r.body({
      name: 'guard', at: guardAt, mass: 2, color: IRON, friction: 0,
      parts: [part.box([0.66, 0.065, 0.03]), part.box([0.04, 0.03, 0.03], { at: [0, 0.045, 0], visualOnly: true })],
    });
    const drop = r.slide(r.room, guard, {
      at: guardAt, axis: [0, -1, -1], limits: [-guardBuiltIn, guardTravel - guardBuiltIn], stiffness: 4000, damping: 400, maxForce: 150,
    });
    const top = 1.05, gx = guardIn[0], gz = Z - 0.3, hangZ = guardOut[2], hangY = 0.62;
    const gallows = r.body({
      at: [gx, 0, gz], fixed: true,
      parts: [
        part.box([0.06, top + 0.06, 0.06], { at: [0, (top + 0.06) / 2, 0] }),
        part.box([0.06, 0.06, hangZ - gz + 0.03], { at: [0, top + 0.06, (hangZ - gz + 0.03) / 2] }),
        part.box([BLOCK_SPREAD * 2 + 0.08, 0.04, 0.04], { at: [0, top + 0.05, hangZ - gz] }),
        // Its foot set back off the take-up's rail.
        part.box([0.3, 0.03, 0.3], { at: [0, 0.015, -0.04] }),
        part.cylinder(0.035, 0.025, { at: [0, top, -0.06], color: IRON, visualOnly: true }),
        ...[-1, 1].map((s) => part.cylinder(0.025, 0.02, { at: [s * BLOCK_SPREAD, top, hangZ - gz], rot: [0, 0, 90], color: IRON, visualOnly: true })),
      ],
    });
    // Each block is let down by the fork's first click off the line its way, and held down, against its stop, beyond;
    // either block down drives the guard down against its own stop.
    const blocks = [
      { name: 'near block', side: -1, x: gx - BLOCK_SPREAD, end: beamTo },
      { name: 'far block', side: 1, x: gx + BLOCK_SPREAD, end: beamFrom },
    ].map(({ name, side, x, end }) => {
      const builtDown = rail.start * side > 0 ? BLOCK_DROP : 0;
      const at: Vec3 = [x, hangY - builtDown, hangZ];
      const block = r.body({ name, at, mass: 0.5, color: IRON, parts: [part.box([0.06, 0.09, 0.06])] });
      const hang = r.slide(gallows, block, { at, axis: [0, -1, 0], limits: [-builtDown, BLOCK_DROP - builtDown], stiffness: 2000, damping: 200, maxForce: 60 });
      const ratio = (side * BLOCK_DROP) / FORK_CLICK;
      r.couple(sweat, hang, ratio, ratio * rail.start - builtDown - HOLD_UP);
      const cord: [typeof fork, Vec3][] = [
        [fork, [XT, BEAM_Y + 0.12, startZ]], [gantry, [XT, BEAM_Y + 0.12, end]], [gallows, [gx, top, gz - 0.06]],
        [gallows, [x, top, hangZ]], [block, [x, at[1] + 0.045, hangZ]],
      ];
      const span = cord.slice(1).reduce((L, [, p], i) => L + trig.hypot(p[0] - cord[i][1][0], p[1] - cord[i][1][1], p[2] - cord[i][1][2]), 0);
      // Drawn straight, and long enough never to pull, wherever the fork goes.
      r.cable({ name: `${name} cord`, points: cord, length: span + 2 * SWEEP + 0.2, straight: true });
      r.cable({ name: `${name} bridle`, points: [[block, [x, at[1] - 0.045, hangZ]], [guard, [gx, guardAt[1] + 0.06, guardAt[2]]]], length: 1, straight: true });
      return { hang, builtDown };
    });
    r.mix(drop, blocks.map(({ hang }) => [hang, GUARD_GAIN] as [typeof hang, number]),
      GUARD_GAIN * blocks.reduce((sum, { builtDown }) => sum + builtDown, 0) - guardBuiltIn - HOLD_UP);

    r.cable({ name: 'rope', points: [[crate, [RING_X, Y, Z]], [fork, [XT, Y, startZ]], [takeup, [XU, Y, Z]]] });

    r.goal(r.outline(crate, { at: [CX + HAUL, CY, Z], horizontal: 0.03 }));
  },
});
