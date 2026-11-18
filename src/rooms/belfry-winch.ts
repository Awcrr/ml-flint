//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Belfry winch: a bell to hoist into its bearings with a winch whose drum is held to its shaft by a shear pin, driven
// from a hand wheel by a roller chain or by a flat belt on one of four pairs of stepped pulleys; where the bell meets
// its caps, the belt's slip on the right pair is what spares the pin.
//
// A bronze bell stands on an oak sill on the floor of the belfry in its oak frame, the gudgeons at the ends of its
// headstock in slots up the frame's two posts; its outline hangs at the top of the slots, in the bearings, where iron
// caps stop the gudgeons. Its rope runs from the winch's drum up over a sheave under the roof, across to one over the
// bell and down to the headstock. The winch stands to the left on an oak bed. A hand wheel at its right end turns the
// countershaft a fourteenth of a turn a click, either way. On the countershaft, from the left: a 21 cm sprocket, loose
// on it but for a dog collar beside its hub; a loose pulley; a cone of four steps, 15, 20, 24 and 27 cm. Behind and
// above, the drum's shaft carries a 7 cm sprocket, a loose pulley and a cone of 15, 10, 6 and 3 cm, each opposite its
// partner, and near its right end the drum, 3 cm, turning on the shaft and held to it only by a steel pin standing up
// through the drum's red hub and the shaft. The four pairs of steps turn the drum's shaft once, twice, four and nine
// times for each turn of the hand wheel, and each adds up to 30 cm, so one belt fits all four; the roller chain runs
// between the sprockets, three to one. A fork on a rail over the belt's upper run shifts the drive along five stops. At
// the rail's left end, as found, it pushes the dog collar into the sprocket's hub, locking it to the countershaft: the
// chain drives, and the belt runs idle on the loose pulleys. On the next four stops the belt runs on a pair of steps,
// one, two, four and nine to one, and the collar springs back out, the sprocket turning loose with the chain. The last
// pair, at the rail's right end, grips less than any bell: cranked there, the belt slips under the bell; shifted there
// from a stop that holds the bell up, it lets the bell run back down to the sill.
//
// The belt grips with 100 N, so on the drum shaft's 15, 10, 6 and 3 cm steps it turns the shaft with at most 15, 10, 6
// and 3 N m; past that it slips, its laced seam running on with the hand wheel while the drum's shaft stands. The chain
// never slips and drives the drum's shaft with all it has, 200 N m. On any drive that can lift the bell, the pin
// carries only the bell's weight on the drum, well under its strength, until the bell meets the caps; there the drive
// pushes on, and the pin carries what the drive can give. Past the pin's strength the shaft slips round in the hub,
// the pin shears and drops out on the floor, the drum spins free and the bell falls back.
//
// Crux: a belt is a fuse. It passes on its grip and no more, the less the smaller the pulley it drives, so where a
// drive must end against a stop, a belt on a step that grips a little more than the load needs and less than the pin
// holds lifts the bell, meets the caps and slips there, its seam running on while the drum stands, the pin whole. The
// chain, which never slips, shears the pin at the caps, and so does the belt on a step that grips harder than the pin.
//
// The box: the chain is the sure drive and the belt the one that slips; if it must be the belt, the step that grips
// hardest is safest. The trap: cranking the chain as found, which lifts the bell and shears the pin at the caps; then,
// after the reset, the fork one stop on, to the first pair, one to one, the step that grips hardest, which shears v0's
// and v1's pins the same way. Stepping the fork along the rail from the chain tries the pairs strongest first, so a
// player who walks it costs a pin a stop until the right one; the idea turns the search round: the step that grips
// least first, at the rail's right end, too weak for any bell, and on toward the chain a stop at a time, each step too
// weak for the bell slipping under it at once, the bell not stirring, for nothing. The distractors are the chain, which
// lifts every bell and shears every pin, and the pair that grips hardest, which lifts every bell and shears two of the
// three pins.
//
// Variants: the bell and the pin, their sizes plain to see, and so which pair. On the 3 cm drum each N m on the pin is
// 3.4 kg of bell.
//   v0  a 13 kg bell (3.8 N m), 19 cm tall, and a thin pin (8 N m, 1 cm across): the fork three stops, to four to one
//       (6 N m), and 21 clicks, the bell reaching the caps on the 20th. Two to one (10) and one to one (15) lift it
//       and shear the pin at the caps, as the chain does; nine to one (3) slips under it.
//   v1  a 26.7 kg bell (7.9 N m), 25 cm tall, and a middling pin (12.5 N m, 1.5 cm): two stops, to two to one (10 N
//       m), and 38 clicks (the caps on the 37th). Four and nine to one slip under it; one to one and the chain shear
//       the pin.
//   v2  a 40.8 kg bell (12 N m), 32 cm tall, and a thick pin (19 N m, 2 cm): one stop, to one to one (15 N m), and 69
//       clicks (the caps on the 68th; fourteen Shift clicks). Two, four and nine to one slip under it; the chain
//       shears the pin.
// Every margin is a sixth or more: each answer's step grips 1.57, 1.27 and 1.25 times its bell and gives its pin 75,
// 80 and 79% of its strength; the step that grips next harder passes the pin by 25, 20% (and the chain by far more);
// the step that grips next less falls 22, 24 and 17% short of the bell. The goal text, the notes, the parts and the
// count of everything are the same in all three; only the bell's mass and size and the pin's strength and thickness
// change. A player tells them apart by looking, at the bell and at the pin through the drum's hub, or by trying,
// cheaply and undoably: a step too weak slips under the bell at once, the seam running and the bell standing on the
// sill, and the next stop is the next try; a step too strong lifts the bell and shears the pin at the caps, and the
// reset mends it. No answer opens another or lies on the way to one: v0's step slips under v1's and v2's bells; v1's
// 38 clicks of two to one lift v0's bell to 6 mm under its caps (one more click would shear its pin) and slip under
// v2's; v2's 69 clicks of one to one leave v0's and v1's bells 100 and 46 mm short. The answers are neighbouring stops,
// but in each variant its answer's neighbours slip or shear.
//
// Why it is built so.
// 1. One fork cannot shift a chain onto a belt, and a chain there only at one stop of the fork would come and go by
//    no visible means: so the chain is on its sprockets always, driving only while the fork, at the left end of its
//    rail, holds the dog collar in the sprocket's hub (a coupling clutched by the fork's stop), the belt idling there
//    on loose pulleys. The right end is a fourth pair, nine to one, too weak for any bell: it lets the bell down. A neutral
//    stop there, the belt idle on loose pulleys and nothing driving the drum's shaft, would leave the shaft to its own
//    friction, which loads the pin as the bell runs down (see How it is built).
// 2. The pairs run strongest first from the chain: the other way round, walking the fork along from the chain would
//    find every variant's answer after the chain's one shear, by grip alone, and the pin would never come into it;
//    this way, only the idea spares a pin. The weak pair is not between the chain and the belt: crossing it, the bell
//    would drop a few centimetres, and the dog engaging under a falling bell shears the pin.
// 3. The steps are 15, 20, 24 and 27 cm against 15, 10, 6 and 3, whole ratios, and the chain three to one, so that
//    every drive lifts the bell a whole number of units a click (a unit, U, 13.5 mm, a click at one to one), and each
//    bell's caps stand a half unit off that grid, counting the 2 mm of slack the shaft takes up before the bell
//    leaves the sill: a drive reaching them from the floor arrives with half a unit or more of its last click still
//    to turn (6.7 mm of rope, 0.22 rad of the drum's shaft). A pin gives 2.3 degrees before it shears, and a drive
//    pushes only as far as its last click carries it, so a wrong drive whose click ends a little past the caps seats
//    the bell with the pin yielded but whole, and holds it there for the goal's second; and one whose click ends a
//    little under them leaves the bell in its outline without touching them. A wrong drive's last click, single or
//    Shift, may seat the bell where it ends from 0.12 U (1.6 mm) under the caps to 0.05 U (0.7 mm) past them, and from
//    0.1 U past on it shears the pin, 0.12 to 0.4 s after the bell first stands in its outline. From the grid that is
//    0.38 U or more to the window either way. With cones of other ratios a click ending in the window came often. The
//    grid holds only while the drum's shaft keeps to it, which is what How it is built is about; it strays from it by
//    0.09 U at most.
// 4. The drum is small, 3 cm, and the bells heavy, 13, 26.7 and 40.8 kg (3.8, 7.9 and 12 N m), so that a unit is a
//    large turn of the drum's shaft against the pin's give. The largest step is 15 cm, for a fifth's margin over v2's
//    bell, and the pins 8, 12.5 and 19 N m.
// 5. The hand wheel clicks a fourteenth of a turn, and the bell rises 0.91 to 1.03 m: v0's answer needs 21 clicks of
//    its fast pair.
// 6. The pin stands up through the drum's hub rather than along the shaft, where the flange would hide it: from in
//    front its thickness shows.
//
// How it is built. Each step of the countershaft's cone is a body of its own on its own hinge, coupled one to one to
// the hand wheel, so that each pair's belt has its own driving pulley: belts on the same two hinges share one slip
// offset (Belts.join keys it by the hinges), and with one shared, a shift of the fork from one ratio to another would
// clamp it to within the new belt's lag, jolting the drum's shaft back by up to a millimetre of rope, off the grid,
// where a later wrong drive could land lucky.
//
// The drum shaft's motor is stiff and damped a tenth of a second, 64000 N m a radian and 6400, so that no belt slips
// while it lifts or lowers the bell. The core lets a belt slip once the pulley it drives falls further behind where it
// is driven than its grip's pull and its motor's damping at speed account for, and as a click begins the drum's shaft
// falls behind. With a softer motor (4000, damped 40) the belt slips a little on every click that speeds the bell up
// hard (0.2 mm of rope a click on v0's four to one, 1.7 mm a Shift click), a few Shift clicks up and down leave the
// bell millimetres under the grid, and the chain and v0's one to one hang the bell with the pin whole. Damped this
// hard, the shaft's lag behind its drive as a click begins is mostly the damping's, which the slip allows for: 19
// clicks of four to one in v0 leave the drum's shaft 0.06 mm of rope short of 76 units, single or Shift.
//
// The bell stands on a solid sill, not on its slide's lower limit, and the rope is built 2 mm longer than its path, so
// that it rests there and not on the rope. On the limit, a weak pair stalled under the bell taught the cable solve that
// the bell was heavy (a body held by a joint's stop while a cable pulls it answers as if heavy, and a body that does
// not move goes on answering as heavy as it was taken: the bell's reading fell to 0.19 of a free body's and stayed
// there); the next drive to lift it pulled as if on a bell five times as heavy, flung it up 4 mm, and the belt, on
// the answer's pair gripping 1.25 times the bell, slipped as the rope caught it again: 0.3 to 0.73 U off the grid,
// and the chain finishing after that opened v2's door. A body on a contact is not taught so (the solve counts its
// weight falling onto it), and on the sill the shaft keeps within 0.07 U of it. Built taut with
// the bell on the sill, the rope would hold the bell up 0.75 mm off it as it took the bell's weight, and the bell
// would hang on the rope; 2 mm of slack lets it down onto the sill. The gudgeons clear the posts by 5 mm: flush against
// them, the bell landing hard from a run down could be left pressed against one post, and the friction there held
// the next lift back until the belt slipped (0.75 U on v0's four to one).
//
// The drum's shaft is never let go to its friction. With the rail's right end neutral, nothing driving the shaft, the
// core would leave the joint to its friction, the engine's velocity motor, which on a shaft as light as this one (its
// solid hub 3 cm in radius, 0.0018 kg m^2) brakes nearly rigidly, taking 97% of its speed a step, while the cable
// solve, winding the drum through the pin, reckons that friction soft. Tried so, as the bell ran down in neutral the
// pin sat bent near its slip (0.04 rad), v0's at 0.02 to 0.04, v1's at 0.039 for seconds and past it at times, short
// of the six steps in a row that shear it, and v2's sheared outright when the fork was Shift-clicked from a lift
// across the two weak pairs, the bell already running fast. A heavier shaft (its steps solid) brakes softly but carries
// enough into the caps to shear v1's pin on its own answer. So the right end is a pair too weak for any bell, and the
// shaft is always driven, its motor at the belt's grip: the bell runs down with the seam running, and the pin
// carries only the bell's weight.
// A long run down reaches the engine's spin limit (about 47 rad/s, 1.4 m/s of rope), drum and shaft together, which
// does the pin no harm: dropped from any lifting stop, single or Shift-clicked to the right end or the chain, the pin
// gives at most 0.0017 rad. From the caps the bell is down in 0.8 to 1.3 s.
//
// What still carries the shaft off the grid, each once and none adding up: a drive taken over from a stalled weak
// pair starts from where the stall left the shaft, the slack and the rope's stretch taken up, up to 0.08 U on; a
// click down with the bell on the sill leaves the next lift from it 0.02 to 0.05 U short, and no more after several,
// since cranking down to the sill ends at the shaft's limit, which sets the drive on the grid again; a change of
// drive in the air lets the bell down 0.002 to 0.006 mm, by the sag under the bell of the motor that held it.
// Through lifts on every drive that can, single and Shift, down and up, changes of drive in the air and at the floor,
// runs down, stalls and landings, the shaft strays from the grid by 0.09 U at most, and no wrong drive seats a bell.
//
// The hand wheel's motor is quick (1000, damped 200), 92% through a click in half a second, but the cone's steps and
// the chain's sprocket follow it on the core's own motors (300, damped 80), a quarter of a second behind, and the
// drum's shaft follows them a tenth of a second behind that: a click of the drum's shaft is half done at 0.5 s, 88%
// at 1 s and all but done at 1.5 s. The slow start keeps the belts from slipping as a click begins (stiffer steps
// slipped them on every click); the slow finish is why the window is millimetres wide, for a click that meets the caps
// near its end pushes the pin on so slowly that it is still whole when the goal's second is up.
//
// The drum's shaft has limits the core holds, [0, 200] rad, so cranking back with the bell on the sill never pays out
// more slack (slack taken up jerks the pin) and the floor stays on the grid. At the top the gudgeons meet solid caps,
// the slide's upper limit a centimetre beyond them (pressed into a slide's limit by the belt, the heavy bell chattered
// there and the room never came to rest). The bell rests 0.28 to 0.4 mm under the caps' height, and the outline
// stands 0.3 mm under it and allows 0.5 either way.
// The shaft's friction (0.5) never comes into it, the shaft always driven. The dog collar steps with the fork
// (`with`), for the drawing only. The bed is 18 cm tall, so a player walks round the winch rather than into its
// wheels, which are drawn only, on small solid hubs.

import { defineRoom, intact, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const STEP = 0.1; // the fork's travel a stop, and each cone step's width
/**
 * Where the belt runs along the shafts at each of the fork's stops: the chain (the belt idle on the loose pulleys),
 * then the four pairs of steps.
 */
const XS = [0, 1, 2, 3, 4].map((k) => -1.4 + k * STEP);
const SUM = 0.3; // each pair of steps adds up to this, so one belt fits every pair
/**
 * The drum shaft's steps at the fork's stops 1 to 4, and the crank's opposite them: one, two, four and nine to one. The
 * last, 3 cm, grips less than any bell: it lets the bell down.
 */
const DRUM_STEPS = [0.15, 0.1, 0.06, 0.03];
const CRANK_STEPS = DRUM_STEPS.map((r) => SUM - r);
const GRIP = 100; // newtons the belt passes on before it slips
const CLICK = (2 * Math.PI) / 14; // the crank's click, a fourteenth of a turn
const BACK = 100, ON = 500; // the crank's clicks back and on from where it starts
const R = 0.03; // the drum the rope winds on
/** How far the bell rises for each click of the crank at one to one: every drive lifts it a whole number of these. */
const U = CLICK * R;
const XC = -1.62; // the chain's sprockets
const CHAIN_K = 0.21, CHAIN_D = 0.07; // their pitch radii, on the crank's shaft and the drum's: three to one
const YK = 1.0, ZK = -0.25; // the crank's shaft
const YD = 1.5, ZD = -0.95; // the drum's shaft
const XDR = -0.5; // the drum
const HUB = 0.04; // the drum's hub, out to the left of its flange
const XHUB = XDR - 0.1; // where the pin goes through the hub and the shaft
const ZC = ZD + R; // the plane the rope runs in, from the drum's front
const RS = 0.06, YS = 2.55; // the head sheaves
const XB = 0.62; // the bell
const HS = 0.26; // the headstock's half length
const YCAP = 1.28; // the gudgeons' height in the bearings, under the caps
const SILL = 0.02; // the oak sill the bell stands on
const SLACK = 0.002; // how much longer than its path the rope is built, so that the bell stands on the sill
const IRON = '#5b5753', OAK = '#a4774a', DARK_OAK = '#7d5634', BRONZE = '#b8893f', PAINT = '#efe2bf', BRASS = '#c8a050', DARK = '#2c2724';
const ALONG_X: Vec3 = [0, 0, 90];
const ALONG_Z: Vec3 = [90, 0, 0];

/**
 * A version of the room: the bell's mass, how many units of rise (U) its headstock stands under the bearings less a
 * half, the pin's strength (N m) and radius, and the fork's stop and the clicks of the crank that answer it.
 */
interface Variant { mass: number; units: number; pin: number; pinR: number; stop: number; clicks: number }

// The belt's upper run, from the crank's shaft back and up to the drum's, in (z, y): the centre line's direction and
// the direction square to it, up and toward the player, where the upper run lies.
const RUN = trig.hypot(ZD - ZK, YD - YK);
const UR: [number, number] = [(ZD - ZK) / RUN, (YD - YK) / RUN];
const NR: [number, number] = [UR[1], -UR[0]];
/** A point `along` the centre line from the crank's shaft and `out` from it toward the upper run, as (y, z). */
const onRun = (along: number, out: number): [number, number] => [YK + UR[1] * along + NR[1] * out, ZK + UR[0] * along + NR[0] * out];
const [YF, ZF] = onRun(0.22, 0.33); // the fork's rail
const TILT = (trig.atan2(NR[0], NR[1]) * 180) / Math.PI; // turns a part's local y onto NR, about x

/**
 * A pulley turning about the body's x, `x` along it, drawn only, with three painted bars across its rim a third of a
 * turn apart so that a still frame shows how far it has turned; and, unless `hub` is false, a small solid hub.
 */
function wheel(radius: number, width: number, color: number | string, x = 0, hub = true): PartDef[] {
  const marks = [0, 120, 240].map((a) => {
    const c = trig.cos((a * Math.PI) / 180), s = trig.sin((a * Math.PI) / 180);
    return part.box([width - 0.004, 0.006, 0.03], { at: [x, (radius + 0.002) * c, (radius + 0.002) * s], rot: [a, 0, 0], color: PAINT, visualOnly: true });
  });
  return [
    part.pulley(radius, width, { at: [x, 0, 0], rot: ALONG_X, color, visualOnly: true }), ...marks,
    ...(hub ? [part.cylinder(0.03, 0.02, { at: [x, 0, 0], rot: ALONG_X, color: IRON })] : []),
  ];
}

/** A bell `h` tall from lip to crown, `w` across its lip, hanging below its headstock (the body's origin). */
function bellParts(h: number, w: number): PartDef[] {
  // Its profile, lip to crown: radius (a share of half its width) against height (a share of its height).
  const prof: [number, number][] = [[1, 0], [0.96, 0.08], [0.8, 0.25], [0.68, 0.5], [0.62, 0.8], [0.5, 0.95], [0.4, 1]];
  const ring = (rr: number, y: number): Vec3[] => Array.from({ length: 16 }, (_, k) => {
    const a = (k * 2 * Math.PI) / 16;
    return [(rr * w * trig.cos(a)) / 2, y * h - h - 0.04, (rr * w * trig.sin(a)) / 2];
  });
  return [
    // Solid, a plain frustum from the lip to the crown; drawn, a band between each two rings of the profile.
    part.hull([...ring(0.98, 0.01), ...ring(0.4, 0.99)], { color: BRONZE }),
    ...prof.slice(1).map(([rr, y], k) => part.hull([...ring(prof[k][0], prof[k][1]), ...ring(rr, y)], { color: BRONZE, visualOnly: true })),
    // The lip's thick sound bow and a band near the shoulder, darker.
    part.cylinder(w / 2 + 0.003, 0.012, { at: [0, -h - 0.04 + 0.03, 0], color: '#8d6528', visualOnly: true }),
    part.cylinder(0.31 * w + 0.003, 0.01, { at: [0, -0.04 - 0.15 * h, 0], color: '#8d6528', visualOnly: true }),
    // The crown's cannons, bolted up into the headstock.
    part.box([0.05, 0.04, 0.05], { at: [0, -0.02, 0], color: '#8d6528', visualOnly: true }),
  ];
}

export default defineRoom<Variant>({
  id: 'belfry-winch',
  number: 229,
  title: 'Belfry winch',
  group: 'Belts and chains',
  abilities: ['combined-mechanisms', 'experimentation', 'quantitative-reasoning'],
  goal: "Hang the bell in its bearings without shearing the drum's pin.",
  notes: "The hand wheel turns the countershaft, and the fork on its rail shifts the drive from it to the drum's shaft. At the rail's left end the fork pushes the dog collar into the hub of the chain's sprocket, so the chain drives and the belt runs idle on the loose pulleys; on the next four stops the belt drives through a pair of steps, which turn the drum's shaft once, twice, four and nine times for each turn of the hand wheel, and the sprocket runs loose. A chain never slips. The belt grips only so hard: past that it slips, its seam running round while the pulley it drives stands still, so the smaller the step it drives, the less hard it turns the drum's shaft. The drum turns on its shaft, held to it only by the pin through its hub, which shears if the shaft turns the drum too hard; then the drum spins free.",
  palette: 'meadow',
  size: [7, 3.4, 6],
  spawn: { at: [0.0, 1.55], look: [-0.25, 1.05, -0.8] },
  variants: [
    { mass: 13, units: 76, pin: 8, pinR: 0.005, stop: 3, clicks: 21 },
    { mass: 26.7, units: 72, pin: 12.5, pinR: 0.0075, stop: 2, clicks: 38 },
    { mass: 40.8, units: 67, pin: 19, pinR: 0.01, stop: 1, clicks: 69 },
  ],
  solution: (v) => [{ click: 'fork', times: v.stop }, { click: 'crank', times: v.clicks }],
  build(r, v) {
    // The countershaft, the hand wheel on its right end.
    const HW = XS[4] + 0.17;
    const crank = r.body({
      name: 'crank', at: [HW, YK, ZK], mass: 8, role: 'worked',
      parts: [
        part.cylinder(0.02, HW - XC + 0.12, { at: [(XC - 0.12 - HW) / 2, 0, 0], rot: ALONG_X, color: IRON, visualOnly: true }),
        part.cylinder(0.16, 0.025, { rot: ALONG_X, color: IRON }),
        ...[0, 60, 120].map((a) => part.box([0.02, 0.3, 0.02], { rot: [a, 0, 0], color: IRON, visualOnly: true })),
        part.cylinder(0.04, 0.05, { rot: ALONG_X, color: IRON, visualOnly: true }),
      ],
    });
    const turn = r.hinge(r.room, crank, {
      at: [HW, YK, ZK], axis: [1, 0, 0], stops: Array.from({ length: BACK + ON + 1 }, (_, i) => (i - BACK) * CLICK), start: BACK,
      stiffness: 1000, damping: 200, maxForce: 300,
      handle: { name: 'crank', at: [0.02, 0, 0], normal: [1, 0, 0] },
    });
    // The countershaft's cone: each step keyed to the shaft, so all four turn with the hand wheel as one. (Each is a
    // body of its own, coupled to the hand wheel one to one, so that each pair of steps' belt has a driving pulley of
    // its own: belts sharing both hinges share one slip offset, which a shift of the fork would carry from one ratio
    // to the next.)
    const steps = CRANK_STEPS.map((rk, k) => {
      const at: Vec3 = [XS[k + 1], YK, ZK];
      const step = r.body({ name: `crank step ${k}`, at, mass: 1, parts: wheel(rk, STEP - 0.004, 2) });
      const hinge = r.hinge(r.room, step, { at, axis: [1, 0, 0], friction: 0.2 });
      r.couple(turn, hinge, 1);
      return hinge;
    });
    // A loose pulley at the cone's left end, turning on the shaft by itself; and the chain's sprocket, loose on the
    // shaft but for the dog collar.
    const loose = (name: string, x: number, y: number, z: number, radius: number) => {
      const body = r.body({ name, at: [x, y, z], mass: 1, parts: wheel(radius, STEP - 0.004, DARK_OAK) });
      return r.hinge(r.room, body, { at: [x, y, z], axis: [1, 0, 0], friction: 0.2 });
    };
    const looseKL = loose('loose pulley', XS[0], YK, ZK, CRANK_STEPS[0]);
    const sprocket = r.body({
      name: 'sprocket', at: [XC, YK, ZK], mass: 2,
      parts: [part.sprocket(CHAIN_K, 0.02, { rot: ALONG_X, color: IRON, visualOnly: true }), part.cylinder(0.035, 0.04, { at: [0.03, 0, 0], rot: ALONG_X, color: IRON })],
    });
    const chainK = r.hinge(r.room, sprocket, { at: [XC, YK, ZK], axis: [1, 0, 0], friction: 0.2 });

    // The drum's shaft: its sprocket, a loose pulley and the cone of four steps, and the drum near its right end,
    // turning on it, held to it by the pin.
    const shaft = r.body({
      name: 'drum shaft', at: [XS[2], YD, ZD], mass: 4,
      parts: [
        ...DRUM_STEPS.flatMap((rd, k) => wheel(rd, STEP - 0.004, 2, (k - 1) * STEP, false)),
        part.sprocket(CHAIN_D, 0.02, { at: [XC - XS[2], 0, 0], rot: ALONG_X, color: IRON, visualOnly: true }),
        part.cylinder(0.018, XDR - XC + 0.2, { at: [(XDR + XC) / 2 - XS[2], 0, 0], rot: ALONG_X, color: IRON, visualOnly: true }),
        part.cylinder(0.03, 0.04, { at: [-0.75 - XS[2], 0, 0], rot: ALONG_X, color: IRON }),
      ],
    });
    // Stiff, and damped a tenth of a second, so that no belt slips while it lifts or lowers the bell (see the header).
    const wind = r.hinge(r.room, shaft, { at: [XS[2], YD, ZD], axis: [1, 0, 0], limits: [0, 200], stiffness: 64000, damping: 6400, maxForce: 200, friction: 0.5 });
    const looseDL = loose('loose drum pulley', XS[0], YD, ZD, DRUM_STEPS[0]);
    const drum = r.body({
      name: 'drum', at: [XDR, YD, ZD], mass: 1,
      parts: [
        part.cylinder(R, 0.1, { rot: ALONG_X, color: OAK }),
        ...[-1, 1].map((s) => part.cylinder(0.1, 0.012, { at: [s * 0.056, 0, 0], rot: ALONG_X, color: IRON, visualOnly: true })),
        part.box([0.004, 0.06, 0.02], { at: [0.063, 0.045, 0], color: PAINT, visualOnly: true }),
        // The hub, out to the left of the drum's flange, the pin through it and the shaft, brass rings round its holes.
        part.cylinder(HUB, XDR - 0.05 - (XHUB - 0.03), { at: [(XHUB - 0.03 + XDR - 0.05) / 2 - XDR, 0, 0], rot: ALONG_X, color: 0, visualOnly: true }),
        ...[-1, 1].map((s) => part.cylinder(0.014, 0.004, { at: [XHUB - XDR, s * HUB, 0], color: BRASS, visualOnly: true })),
      ],
    });
    const onShaft = r.hinge(shaft, drum, { name: 'drum hinge', at: [XDR, YD, ZD], axis: [1, 0, 0], friction: 0.3 });
    // The pin stands up through the hub and the shaft, its head on top, its shank showing below.
    const pin = r.pin(onShaft, { name: 'pin', at: [XHUB, YD, ZD], axis: [0, 1, 0], length: 2 * HUB + 0.05, radius: v.pinR, breaks: v.pin });

    // The fork, on a rail over the belt's upper run, its prongs either side of the belt; and the dog collar, which
    // the fork pushes into the hub of the chain's sprocket at the left end of its rail, locking the sprocket to the
    // crank's shaft, and which springs back out of it as soon as the fork leaves.
    const fork = r.body({
      name: 'fork', at: [XS[0], YF, ZF], mass: 1.5, role: 'worked',
      parts: [
        part.box([0.08, 0.05, 0.07], { rot: [TILT, 0, 0] }),
        ...[-1, 1].map((s) => part.box([0.012, 0.2, 0.02], { at: [s * 0.05, -0.13 * NR[1], -0.13 * NR[0]], rot: [TILT, 0, 0], color: IRON, visualOnly: true })),
        part.box([0.11, 0.02, 0.03], { at: [0, -0.035 * NR[1], -0.035 * NR[0]], rot: [TILT, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.07, 0.02, 0.02], { at: [-0.075, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const shift = r.slide(r.room, fork, {
      at: [XS[0], YF, ZF], axis: [1, 0, 0], stops: XS.map((x) => x - XS[0]), start: 0, maxForce: 200,
      handle: { name: 'fork', at: [0, 0.03 * NR[1], 0.03 * NR[0]], normal: [0, NR[1], NR[0]] },
    });
    const XK = XC + 0.07; // the dog collar, engaged
    const collar = r.body({
      name: 'dog collar', at: [XK, YK, ZK], mass: 0.5,
      parts: [
        part.cylinder(0.04, 0.045, { rot: ALONG_X, color: IRON, visualOnly: true }),
        part.cylinder(0.044, 0.012, { rot: ALONG_X, color: DARK, visualOnly: true }),
        part.box([0.014, trig.hypot(YF - YK, ZF - ZK), 0.02], { at: [0, (YF - YK) / 2, (ZF - ZK) / 2], rot: [(trig.atan2(ZF - ZK, YF - YK) * 180) / Math.PI, 0, 0], color: IRON, visualOnly: true }),
        part.box([0.05, 0.045, 0.06], { at: [0, YF - YK, ZF - ZK], color: IRON }),
      ],
    });
    r.slide(r.room, collar, { at: [XK, YK, ZK], axis: [1, 0, 0], stops: [0, 0.04, 0.0401, 0.0402, 0.0403], start: 0, with: shift, maxForce: 50 });
    // The dog: the chain's sprocket turns with the crank only while the fork stands at the chain.
    r.couple(turn, chainK, 1, 0, { clutch: { joint: shift, engaged: 0 } });
    r.belt({ name: 'chain', kind: 'chain', pulleys: [{ joint: chainK, radius: CHAIN_K, at: [XC, YK, ZK] }, { joint: wind, radius: CHAIN_D, at: [XC, YD, ZD] }] });
    r.belt({
      name: 'belt idle at the chain', grip: GRIP, width: 0.07, fork: { joint: shift, stop: 0 },
      pulleys: [{ joint: looseKL, radius: CRANK_STEPS[0] }, { joint: looseDL, radius: DRUM_STEPS[0] }],
    });
    for (let k = 0; k < DRUM_STEPS.length; k++) {
      r.belt({
        name: `belt ${k}`, grip: GRIP, width: 0.07, fork: { joint: shift, stop: k + 1 },
        pulleys: [{ joint: steps[k], radius: CRANK_STEPS[k] }, { joint: wind, radius: DRUM_STEPS[k], at: [XS[k + 1], YD, ZD] }],
      });
    }

    // The winch's frame: an oak bed on the floor, iron pedestals under the crank's shaft, oak posts carrying the drum's
    // shaft, and the fork's rail on brackets from the pedestals.
    const PK = [XC - 0.08, XS[4] + 0.09]; // the crank's pedestals
    const PD = [XC - 0.08, XDR + 0.11]; // the drum's posts
    const BED = 0.18; // the bed's height: tall enough that a player walks round it, not into the wheels
    r.body({
      at: [0, 0, 0], fixed: true, color: IRON,
      parts: [
        part.box([PD[1] - PK[0] + 0.3, BED, ZK - ZD + 0.5], { at: [(PD[1] + PK[0]) / 2, BED / 2, (ZK + ZD) / 2], color: DARK_OAK }),
        ...PK.flatMap((x) => [
          part.box([0.06, YK - BED - 0.035, 0.14], { at: [x, (BED + YK - 0.035) / 2, ZK] }),
          part.cylinder(0.04, 0.06, { at: [x, YK, ZK], rot: ALONG_X, visualOnly: true }),
        ]),
        ...PD.flatMap((x) => [
          part.box([0.1, YD - BED - 0.04, 0.12], { at: [x, (BED + YD - 0.04) / 2, ZD], color: OAK }),
          part.cylinder(0.04, 0.1, { at: [x, YD, ZD], rot: ALONG_X, visualOnly: true }),
        ]),
        part.cylinder(0.012, XS[4] - XC + 0.25, { at: [(XS[4] + XC) / 2 + 0.02, YF, ZF], rot: ALONG_X, visualOnly: true }),
        ...[XC - 0.07, XS[4] + 0.09].map((x) => part.box([0.02, YF - YK, 0.02], { at: [x, (YF + YK) / 2, (ZF + ZK) / 2], visualOnly: true })),
      ],
    });

    // The bell, standing on an oak sill, its headstock's gudgeons running up slots in the frame's posts to the
    // bearings, where caps stop them. The drum's shaft takes up the rope's slack and then lifts the bell, so the caps
    // stand half a unit off the grid counting the slack. The bell is built a hair above the sill and settles onto it.
    const rise = (v.units + 0.5) * U - SLACK;
    const y0 = YCAP - rise;
    const h = (y0 - 0.04 - SILL - 0.0002) / 0.99;
    const w = 1.25 * h;
    const bell = r.body({
      name: 'bell', at: [XB, y0, ZC], mass: v.mass, role: 'cargo',
      parts: [
        ...bellParts(h, w),
        part.box([2 * HS, 0.08, 0.1], { color: DARK_OAK }),
        ...[-1, 1].map((s) => part.cylinder(0.025, 0.06, { at: [s * (HS + 0.03), 0, 0], rot: ALONG_X, color: IRON })),
        ...[-1, 1].map((s) => part.box([0.012, 0.1, 0.104], { at: [s * 0.06, -0.005, 0], color: IRON, visualOnly: true })),
        part.cylinder(0.015, 0.04, { at: [0, 0.06, 0], rot: ALONG_Z, color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, bell, { at: [XB, y0, ZC], axis: [0, 1, 0], limits: [-0.01, rise + 0.01], friction: 2 });
    const XP = HS + 0.06 + 0.005 + 0.05; // the posts' middles from the bell's: the gudgeons' ends clear them by 5 mm
    r.body({
      at: [XB, 0, ZC], fixed: true, color: OAK,
      parts: [
        part.box([2 * XP - 0.14, SILL, 0.5], { at: [0, SILL / 2, 0], color: DARK_OAK }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.1, YCAP + 0.16, 0.16], { at: [s * XP, (YCAP + 0.16) / 2, 0] }),
          // The slot the gudgeon runs in, the bearing it comes to, and the iron cap over it.
          part.box([0.006, YCAP - 0.1, 0.05], { at: [s * (XP - 0.05), (YCAP + 0.03) / 2, 0], color: DARK, visualOnly: true }),
          part.box([0.12, 0.03, 0.18], { at: [s * (HS + 0.07), YCAP + 0.04, 0], color: IRON }),
          part.box([0.24, 0.1, 0.16], { at: [s * (XP + 0.08), 0.05, 0], color: DARK_OAK }),
          part.box([0.06, 0.6, 0.08], { at: [s * (XP + 0.15), 0.32, 0], rot: [0, 0, s * 25], visualOnly: true }),
        ]),
      ],
    });
    // The rope: from the drum's front up to a sheave under the roof, across to one over the bell, down to the
    // headstock's eye. Built SLACK longer than its path, so that the bell stands on the sill, not on the rope.
    const eye: Vec3 = [XB, y0 + 0.075, ZC];
    const run: Vec3[] = [[XDR, YD, ZC], [XDR, YS, ZC], [XDR + RS, YS + RS, ZC], [XB - RS, YS + RS, ZC], [XB, YS, ZC], eye];
    const pathLength = run.slice(1).reduce((total, point, index) => total + trig.hypot(point[0] - run[index][0], point[1] - run[index][1], point[2] - run[index][2]), 0);
    r.cable({
      name: 'rope', points: [...run.slice(0, -1).map((point): [null, Vec3] => [r.room, point]), [bell, eye]], length: pathLength + SLACK,
      drums: [{ joint: wind, radius: R }, { joint: onShaft, radius: R }],
    });
    // Each sheave hangs from the roof between two straps, its axle through their feet, so the rope runs over it clear.
    const strapDown = 3.4 - YS + 0.012;
    r.body({
      at: [0, 0, 0], fixed: true, color: IRON,
      parts: [XDR + RS, XB - RS].flatMap((x) => [
        part.pulley(RS, 0.025, { at: [x, YS, ZC], rot: ALONG_Z, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.03, strapDown, 0.006], { at: [x, 3.4 - strapDown / 2, ZC + s * 0.0185], visualOnly: true })),
        part.cylinder(0.008, 0.043, { at: [x, YS, ZC], rot: ALONG_Z, visualOnly: true }),
      ]),
    });

    r.goal(r.outline(bell, { at: [XB, y0 + rise - 0.0003, ZC], vertical: 0.0005 }), intact(pin));
  },
});
