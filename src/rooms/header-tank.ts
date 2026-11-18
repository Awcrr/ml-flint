//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Header tank: a glass header tank on a shelf on the wall, a glass cup on a lift whose foot a hose joins to the tank's
// foot, and a cistern on the wall whose tap pours straight down into the cup wherever the lift stands.
//
// The cup and the tank are joined vessels: water poured into the cup runs through the hose until the two stand at one
// level, and rises no higher than the lowest rim it can spill over. So with the tap left running, the tank fills to
// the height of the cup's rim and no further, the rest spilling over the cup's lip onto the drain grate below it. The
// mark is a red band painted round the tank's glass 25 cm up. The cup's rim stands level with it at one stop of the
// lift, the cup's floor then level with the tank's: in v0, the shelf 1.0 m up and the mark 1.25 m, 18 clicks up (the
// cup's floor goes from 0.1 m to 2.1 m in 5 cm clicks). Opening the tap with the cup low only fills the cup and runs
// over it: the tank's floor is above the cup's rim, and the tank stays empty. Raising the cup as high as it goes (its
// floor 2.1 m up, its rim 2.35) fills the tank past the mark to its brim, 15 cm over, and over onto its shelf. One
// click below or above the mark's stop leaves the tank 5 cm under or over the mark.
//
// The tank is judged full to the mark when its surface stands within 1.5 cm of it (the band is 1.8 cm deep), with the
// tap running, and stands still: nothing to speak of running through the hose, the cup and the tank at one level. So
// water passing the band on its way to the brim, or back down to a lower rim, does not count. Nor does water metered
// in, which the goal's "with the tap running" rules out: with the cup above the mark, the tap opened and shut again as
// the tank reaches the band leaves the water standing there without the cup's rim setting it, within a second's timing
// for a person. With the tap running, the tank's surface stands still only where the water leaves over a rim, and so
// at the band only with the cup's rim there. The tap is running while its lever stands open and the cistern still has
// water over its outlet.
//
// The water is the puzzle's to spend. The cistern holds 75 litres and is not refilled till the reset; its glass front
// shows what is left. The tap runs 2.7 litres a second, falling to 1.9 as the cistern drains, and runs it dry in 32 s.
// Played right, the lift raised first and the tap opened then, the tank stands at the mark 16 s after the tap opens
// (the cup takes 12 litres and the tank 22.5 to the mark), and the tap runs 16 s more. That is one fill and one move
// put right while the tap still runs: from the stop under or over the mark's, one click brings the tank to the mark,
// and from five stops off one Shift-click. Two stops off, or the tap opened first with the cup low, or the cup sent to
// the top, the tap left open runs the cistern dry first. But shutting the tap keeps what is left in the cistern, and
// the water in the cup and the tank stays, so a second opening has enough to finish: whoever opened it at the wrong
// stop reads the gap between the water and the band, shuts the tap, moves the lift and opens it again. The water limits
// how long the tap can stand open, not how many mistakes a player makes; a wrong stop costs a reset only once the tap
// has been left open too long.
//
// Variants. The shelf, and with it the tank and its mark, stands at a different height in each: v0 1.0 m up, the mark
// 1.25 m, 18 clicks; v1 1.45 m, the mark 1.7 m, 27 clicks; v2 2.0 m, the mark 2.25 m, 38 clicks. v2's brim, 2.4 m, is
// above the cup's highest rim, so there the cup at the top leaves the tank 10 cm over the mark rather than brimming.
// The tank, the cup, the lift, the cistern and its water, the goal and the notes are the same in all three. No answer
// opens another or lies on the way to one, since each opens the tap only once the lift stands at its stop: played on
// another variant, each leaves the tank empty or brimming, v0's and v1's putting the cup's rim 20 and 30 cm under the
// floors of the higher tanks, v1's and v2's 30 and 40 cm over the brims of the lower ones.
//
// The answers are 9, 11 and 20 stops apart, so that no answer is one move from another. While the tap runs, the ways in
// are an answer's stop, a stop one off and a click, and a stop five off and a Shift-click, and nothing else. Those
// stops (13, 17, 19 and 23 for v0, 22, 26, 28 and 32 for v1, 33, 37 and 39 for v2) are no other variant's answer, and
// none is a stop that Shift-clicks reach from either end of the lift; each answer is two stops from the nearest of
// those (20, 25, 40). From one answer to another is three moves at least, two Shift-clicks and a click, and the tap
// left open runs dry in the action after its own.
//
// A player tells the variants apart by looking: the shelf's height, and the mark against the cup's rim as the lift, dry
// and at no cost, goes up past it. Or by trying, at the price of some water: the tap opened at a stop whose rim is over
// the tank's floor fills the tank to that rim, and the gap to the band says how many clicks to move the lift.
//
// Numbers: the tank is 30 x 30 cm inside (9 litres to 10 cm), the cup 22 x 22 cm and 25 cm tall (12 litres). The hose
// has a 3.5 cm bore, so the tank keeps close behind the cup.
//
// With the goal's words hidden, the red band says fill to here, but "with the tap running" would be only in the words:
// the tap shut as the tank reaches the band leaves it there and opens nothing, with no sign why. So a ghost of the
// tap's lever stands open, turned up across the pipe, the same in every variant; it is taken within 15 degrees. It says
// the tap is left open at the end, which is the puzzle's point, and nothing of the lift's stop. The ghost alone does
// not say that water runs: a player who leaves the cistern open till it runs dry, then shuts the tap, sets the lift at
// the mark's stop, where the tank drains to the band, and opens it again has the tank at the band and the lever in its
// ghost, and nothing would say that no water runs. So a signal lamp on the wall beside the spout is green while the tap
// runs and red while it does not: with the lever open and the cistern dry it stays red, and says what is missing. It
// says nothing of the lift's stop either. It is only drawn. (A pale lamp in the goal's colour would be too faint and
// look stuck on the bare wall, and a sight glass in the pipe too small to notice.)

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { Check, PartDef } from '../core/types.ts';

const WALL_Z = -2.5;
const Z = -2.2; // the tank's and the cup's middles, out from the back wall
const G = 0.02; // glass
const deg = (d: number) => (d * Math.PI) / 180;

// The header tank: 30 x 30 cm inside, 40 cm tall, its floor on the shelf, the mark 25 cm up its glass.
const TX = -0.85;
const TANK: Vec3 = [0.3, 0.4, 0.3];
const MARK_UP = 0.25;
const WITHIN = 0.015;
/** The cup and the tank stand at one level to within this: nothing to speak of runs through the hose. */
const ONE_LEVEL = 0.004;

// The cup: 22 x 22 cm inside, 25 cm tall, its floor from 0.1 m up to 2.1 m in 5 cm clicks.
const CX = 0.15;
const CUP: Vec3 = [0.22, 0.25, 0.22];
const CUP_LOW = 0.1;
const STEP = 0.05;
const STOPS = 41;

/** A version of the room: how high the shelf stands, the tank's floor on it and so the mark 25 cm above. */
interface Variant { shelf: number }
const VARIANTS: readonly Variant[] = [{ shelf: 1.0 }, { shelf: 1.45 }, { shelf: 2.0 }];
/** The stop of the lift that stands the cup's rim level with the mark, its floor level with the tank's: 18, 27 and 38. */
const markStop = ({ shelf }: Variant) => Math.round((shelf + MARK_UP - CUP[1] - CUP_LOW) / STEP);
// The cup's water is tipped a few degrees to the right, and raised so its right rim is 25 cm up: it spills over the
// right side only, in one stream onto the grate beside the pouring one, rather than over all four sides.
const CUP_TIP = 3;
const CUP_RAISE = (CUP[0] / 2) * trig.sin(deg(CUP_TIP));
const HOSE_BORE = 0.035;
const HOSE_Y = 0.048; // the hose's run along the floor, lying on it

// The cistern, to the right of the cup and above its highest rim, holding what water there is. Its pipe leaves its
// floor, runs left over the cup past the tap and turns down to the spout.
const CIST: Vec3 = [1.0, 0.44, 0.4];
const CIST_FLOOR = 2.6;
const CIST_X = CX + 0.35 + CIST[0] / 2;
const CIST_Z = WALL_Z + 0.04 + CIST[2] / 2;
const SUPPLY = 75; // litres, and no more till the reset
const TAP_BORE = 0.025;
const OUTLET_Y = CIST_FLOOR + 0.005; // the pipe's port in the cistern's floor
const PIPE_Y = 2.53;
const SPOUT_Y = 2.47;
const TAP_X = CX + 0.12;
// The signal lamp on the wall above the lift's left rail, beside the spout: not above the tap, whose lever, standing
// open 36 cm out from the wall, hid a lamp there from below. Its middle, and the lamp's, its bezel's and its backplate's
// sizes.
const SIGNAL: Vec3 = [CX - 0.12, 2.8, WALL_Z];
const SIGNAL_LAMP = 0.065, SIGNAL_BEZEL = 0.085, SIGNAL_PLATE = 0.22;
const SIGNAL_IRON = '#4a4f57';

/** A floor and four walls round an inner box `size` centred at `at` (world), as parts of a body at `body`. */
function walls(size: Vec3, at: Vec3, body: Vec3, o: { clear?: boolean; front?: boolean; floor?: string } = {}): PartDef[] {
  const off: Vec3 = [at[0] - body[0], at[1] - body[1], at[2] - body[2]];
  const [w, h, d] = size;
  const clear = o.clear ?? true;
  return [
    part.box([w + 2 * G, G, d + 2 * G], { at: [off[0], off[1] - h / 2 - G / 2, off[2]], color: o.floor }),
    part.box([G, h, d + 2 * G], { at: [off[0] - (w + G) / 2, off[1], off[2]], clear }),
    part.box([G, h, d + 2 * G], { at: [off[0] + (w + G) / 2, off[1], off[2]], clear }),
    part.box([w, h, G], { at: [off[0], off[1], off[2] - (d + G) / 2], clear }),
    part.box([w, h, G], { at: [off[0], off[1], off[2] + (d + G) / 2], clear: clear || !!o.front }),
  ];
}

/** Corner posts and a top rim round a glass box `size` (inner) centred at `at` (body coordinates), so it reads as a box. */
function frameOf(size: Vec3, at: Vec3, color: string, t = 0.022): PartDef[] {
  const [w, h, d] = size;
  const x = w / 2 + G - t / 2 + 0.002, z = d / 2 + G - t / 2 + 0.002, top = at[1] + h / 2 - t / 2 + 0.002;
  const out: PartDef[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push(part.box([t, h + G, t], { at: [at[0] + sx * x, at[1] - G / 2, at[2] + sz * z], color, visualOnly: true }));
  }
  for (const sz of [-1, 1]) out.push(part.box([w + 2 * G + 0.004, t, t], { at: [at[0], top, at[2] + sz * z], color, visualOnly: true }));
  for (const sx of [-1, 1]) out.push(part.box([t, t, d + 2 * G + 0.004], { at: [at[0] + sx * x, top, at[2]], color, visualOnly: true }));
  return out;
}

/** A band painted round the outside of a glass box `size` (inner) centred at `at`, at height `y`, `t` deep. */
function band(size: Vec3, at: Vec3, y: number, t: number, color: string, proud = 0.002): PartDef[] {
  const [w, , d] = size;
  const W = w + 2 * G + 2 * proud, D = d + 2 * G + 2 * proud;
  return [
    part.box([W, t, proud], { at: [at[0], y, at[2] + D / 2 - proud / 2], color, visualOnly: true }),
    part.box([W, t, proud], { at: [at[0], y, at[2] - D / 2 + proud / 2], color, visualOnly: true }),
    part.box([proud, t, D], { at: [at[0] + W / 2 - proud / 2, y, at[2]], color, visualOnly: true }),
    part.box([proud, t, D], { at: [at[0] - W / 2 + proud / 2, y, at[2]], color, visualOnly: true }),
  ];
}

export default defineRoom({
  id: 'header-tank',
  number: 153,
  title: 'Header tank',
  group: 'Water',
  abilities: [],
  goal: 'Fill the header tank to the mark on its side, with the tap running.',
  notes: 'The hose joins the foot of the cup to the foot of the header tank: water in the two stands at one level, and ' +
    'whatever rises above the lowest rim it can reach runs over it. The tap pours into the cup wherever the lift stands; ' +
    'the lift moves the cup 5 cm a click. The cistern is not refilled: the water in it is all there is till the ' +
    'reset.',
  palette: 'meadow',
  size: [5, 3.3, 5],
  spawn: { at: [0.1, 0.7], look: [0.1, 1.55, Z] },
  variants: VARIANTS,
  solution: (variant: Variant) => [
    { click: 'lift', times: markStop(variant) },
    { click: 'tap', times: 1 },
  ],
  build(r: Builder, { shelf }: Variant) {
    const mark = shelf + MARK_UP;
    // The shelf on its brackets, and the header tank standing on it, the mark painted round its glass.
    r.body({
      name: 'shelf', at: [TX, shelf - G, WALL_Z], fixed: true,
      parts: [
        part.box([0.5, 0.04, 0.52], { at: [0, -0.02, 0.26] }),
        part.box([0.04, 0.3, 0.04], { at: [-0.18, -0.19, 0.02] }),
        part.box([0.04, 0.3, 0.04], { at: [0.18, -0.19, 0.02] }),
        part.box([0.04, 0.04, 0.4], { at: [-0.18, -0.13, 0.17], rot: [-37, 0, 0] }),
        part.box([0.04, 0.04, 0.4], { at: [0.18, -0.13, 0.17], rot: [-37, 0, 0] }),
      ],
    });
    const tankAt: Vec3 = [TX, shelf + TANK[1] / 2, Z];
    r.body({
      name: 'header tank', at: tankAt, fixed: true,
      parts: [
        ...walls(TANK, tankAt, tankAt, { floor: '#8c8378' }),
        ...frameOf(TANK, [0, 0, 0], '#8c8378'),
        ...band(TANK, [0, 0, 0], mark - tankAt[1], 0.018, '#d2452f'),
      ],
    });
    const tank = r.tank({ name: 'tank', at: tankAt, size: TANK });

    // The lift's rails on the wall, and the cup on its carriage between them. Stiff, so the cup's rim stays within a
    // millimetre of its stop under 12 kg of water.
    // The signal lamp's backplate and bezel (see the goal) are drawn on the rails' body, fixed to the same wall, so
    // they add no body and a recorded play's digests of where each body is match.
    const signalAt = (z: number): Vec3 => [SIGNAL[0] - CX, SIGNAL[1], z];
    const rails = r.body({
      name: 'rails', at: [CX, 0, WALL_Z], fixed: true,
      parts: [
        ...[-0.23, 0.23].map((x) => part.box([0.04, 2.55, 0.16], { at: [x, 2.55 / 2, 0.08] })),
        part.box([SIGNAL_PLATE, SIGNAL_PLATE, 0.02], { at: signalAt(0.01), color: SIGNAL_IRON, visualOnly: true }),
        part.cylinder(SIGNAL_BEZEL, 0.03, { at: signalAt(0.035), rot: [90, 0, 0], color: SIGNAL_IRON, visualOnly: true }),
      ],
    });
    const liftAt: Vec3 = [CX, CUP_LOW, Z];
    const cupAt: Vec3 = [CX, CUP_LOW + CUP[1] / 2, Z];
    const lift = r.body({
      name: 'lift', at: liftAt, mass: 6, role: 'worked',
      parts: [
        ...walls(CUP, cupAt, liftAt),
        ...frameOf(CUP, [0, CUP[1] / 2, 0], '#3d6f69', 0.016),
        part.box([0.4, 0.32, 0.03], { at: [0, 0.17, -CUP[2] / 2 - G - 0.015] }),
      ],
    });
    r.slide(rails, lift, {
      at: liftAt, axis: [0, 1, 0], stops: Array.from({ length: STOPS }, (_, i) => i * STEP),
      stiffness: 200000, damping: 25000, maxForce: 800,
      handle: { name: 'lift', at: [-0.165, 0.12, -CUP[2] / 2 - G], normal: [0, 0, 1], along: [0, 1, 0] },
    });
    const cup = r.tank({ name: 'cup', body: lift, at: [cupAt[0], cupAt[1] + CUP_RAISE, cupAt[2]], size: CUP, rot: [0, 0, -CUP_TIP] });

    // The hose: out of the tank's foot, down the wall clear of the shelf's end, along the floor and up into the cup's foot.
    const tankPort: Vec3 = [TX + TANK[0] / 2 + G, shelf + 0.022, Z];
    r.pipe({
      name: 'hose', from: [tank, tankPort], to: [cup, [CX, CUP_LOW - G - 0.004, Z]], bore: HOSE_BORE,
      via: [[TX + 0.31, tankPort[1], Z], [TX + 0.31, HOSE_Y, Z], [CX, HOSE_Y, Z]],
    });

    // The drain grate under the cup's right side, where it spills.
    r.body({ name: 'grate', at: [CX + 0.19, 0.006, Z + 0.03], fixed: true, color: '#4a4f57', parts: [part.box([0.26, 0.012, 0.34])] });

    // The cistern on its brackets, glass at the front, holding what water there is, and its pipe, tap and spout.
    const cistAt: Vec3 = [CIST_X, CIST_FLOOR + CIST[1] / 2, CIST_Z];
    r.body({
      name: 'cistern', at: cistAt, fixed: true,
      parts: [
        ...walls(CIST, cistAt, cistAt, { clear: false, front: true }),
        ...[-0.35, 0.35].map((x) => part.box([0.04, 0.3, 0.04], { at: [x, -CIST[1] / 2 - G - 0.15, -CIST[2] / 2 - G + 0.02] })),
      ],
    });
    const cistern = r.tank({ name: 'cistern', at: cistAt, size: CIST, water: SUPPLY });
    // The tap: a lever on the pipe, along it to the right when shut, turned up across it when open. Its hub is on the
    // pivot, so its motor holds it square.
    const pivot: Vec3 = [TAP_X, PIPE_Y, Z + 0.06];
    const lever = r.body({
      name: 'tap', at: pivot, mass: 0.4, role: 'worked',
      parts: [
        part.cylinder(0.028, 0.03, { rot: [90, 0, 0] }),
        part.box([0.15, 0.024, 0.016], { at: [0.075, 0, 0] }),
        part.box([0.04, 0.024, 0.016], { at: [-0.02, 0, 0] }),
      ],
    });
    const valve = r.hinge(r.room, lever, {
      at: pivot, axis: [0, 0, 1], stops: [0, deg(90)], stiffness: 300, damping: 60, maxForce: 40,
      handle: { name: 'tap', at: [0, 0, 0.016], normal: [0, 0, 1] },
    });
    const outlet = CIST_X - CIST[0] / 2 + 0.08;
    r.pipe({
      name: 'supply', from: [cistern, [outlet, OUTLET_Y, Z]], spout: [r.room, [CX, SPOUT_Y, Z]], bore: TAP_BORE,
      via: [[outlet, PIPE_Y, Z], [CX, PIPE_Y, Z]], valve: { joint: valve, shut: 0, open: deg(90) },
    });

    // At the mark and standing there, with the tap running: its lever open and water left in the cistern to run, the
    // cup and the tank at one level, nothing to speak of running through the hose. (With the tap running the cup always
    // has water passing through it.)
    // The tap's lever open is drawn: a ghost of it standing up across the pipe, taken within 15 degrees.
    const tapOpen = r.outline(lever, { at: pivot, rot: [0, 0, 90], angle: 15 });
    const running: Check = (s) => tapOpen(s) && s.waterLevel(cistern.id) > OUTLET_Y;
    const still: Check = (s) => Math.abs(s.waterLevel(cup.id) - s.waterLevel(tank.id)) < ONE_LEVEL;
    r.goal(tank.surface(mark - WITHIN, mark + WITHIN), running, still);
    // The signal lamp beside the spout, green while the tap runs and red while it does not: so a person sees that running
    // water is wanted, and with the lever open and the cistern dry, that it is what is missing. Only drawn, in the bezel
    // on the rails' body.
    r.indicator({ name: 'tap running', at: [SIGNAL[0], SIGNAL[1], SIGNAL[2] + 0.053], facing: [0, 0, 1], radius: SIGNAL_LAMP, shows: running, look: 'signal' });
  },
});
