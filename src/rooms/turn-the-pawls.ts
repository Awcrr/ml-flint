//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Ratchet wheel and shutter: a pawl drive turns its wheel the way its pawls lean, whichever way the crank goes.
//
// On a board on the back wall a crank works a rocking arm through a rod: each turn of the crank, either way, swings
// the arm 20 degrees out and back. The arm swings on the axle of a light ratchet wheel with 24 teeth. Two pawls, each
// a bar with a roller on its end, hang on pins and lean onto the teeth: one on the arm, which drives, one on the
// frame, which holds. Every pin has a twin, the frame's mirrored about the top of the wheel and the arm's about the
// arm's line, and a pawl hung on the twin leans the other way. A pawl's bar is cranked to one side of its roller, so
// it goes on the twin pin only turned over, face for face. A pinion on the wheel's axle drives a rack along the
// shutter in front of a lamp, and the target lights when the window in the shutter stands over the beam. Cords tied
// to pins low on either side of the wheel's face hang down to two weights that run between rails: turning the wheel
// anticlockwise, which moves the shutter right, lifts the right weight, turning it clockwise lifts the left one, and
// the weight that is up pulls the wheel back whenever no pawl holds it. At the start both weights rest on their
// rails' feet with their cords just slack. The window stands three teeth to one side of the beam, and the shutter's
// stops let it run just past the beam one way and only a centimetre and a half the other. The rod is a bar sliding in
// a channel, held together by a catch: a flag hung from a bracket on the channel, standing between two lugs on the
// bar. Driving the wheel leans the flag a few degrees; a hard push or pull on the rod, as when the drive jams,
// knocks it over, and it stays over, the lugs passing under it, so the bar runs in and out of the channel and the
// crank no longer moves the arm. Only the reset stands it up again.
//
// The crank does not set the way the wheel turns; the pawls do. With both leaning one way, the arm's pawl pushes the
// wheel that way whenever the arm swings that way, and the frame's pawl holds it while the arm swings back, so the
// shutter moves a tooth a turn that way whichever way the crank goes, and cranking backwards does just the same. With
// the two leaning opposite ways the drive jams at once: the frame's pawl holds the wheel against each stroke the
// arm's pawl drives. So both pawls must lean the way the wheel has to turn to bring the window over the beam. What is
// found out is which way that is, and which of the pawls already lean it.
//
// Variants: which way the wheel must turn, where the arm's pins stand, and how the pawls start; so which pawls must
// be turned over.
//   v0: the window three teeth left of the beam, so the wheel must turn anticlockwise (the shutter right). The arm's
//       pins stand wide of its line, a pawl on either leaning in towards it. Both pawls start on the left pins,
//       leaning clockwise, and cranking drives the shutter left into its stop. Both go over onto the right pins.
//   v1: the window three teeth left of the beam, as in v0. The arm's pins stand close to its line, a pawl on either
//       leaning out from it. The arm's pawl starts on its right pin, leaning out clockwise, and the frame's on its
//       right pin, leaning anticlockwise, so cranking jams. Only the arm's pawl goes over, onto the arm's left pin.
//   v2: the window three teeth right of the beam, so the wheel must turn clockwise (the shutter left). The arm's pins
//       stand wide, as in v0. The arm's pawl starts on its left pin, leaning clockwise, and the frame's on its right
//       pin, leaning anticlockwise, so cranking jams. Only the frame's pawl goes over, onto the frame's left pin.
// Then three turns of the crank, either way, light the target. So the answers hang the pawls on the arm's right pin
// and the frame's right (v0), the arm's left and the frame's right (v1), and the arm's left and the frame's left
// (v2). Of the nine ways to hang them (each pawl on either of its pins, or off), only its own brings a variant's
// window to the beam: any other leaves the two leaning opposite ways, which jams, or both leaning away from the
// window, which drives the wheel into its near stop within the first stroke, or nothing holding the wheel, which
// gains nothing (see below). A jam, or the wheel driven into a stop, knocks the rod's catch over: the crank's motor
// has the strength to, and the rod gives the flag the little travel it needs even near the end of a stroke.
//
// That is what makes a wrong try cost. A variant opens only after three turns of the crank with its own answer hung,
// the frame's pawl left where it is; and on any other variant those pawls lean opposite ways, or both away from its
// window, so the first stroke of the three knocks its catch over, and nothing after that moves its wheel. So the
// answers played one after another open only the variant whose answer comes first, and no plan opens both v0 and v2:
// their pins lean alike, so whatever drives one wheel its way drives the other into its near stop. Without the catch a
// jam would cost nothing, and a shutter driven the wrong way would come back as soon as the frame's pawl was lifted, so
// one plan that hung the pawls each way in turn, with three turns after each, would open every variant. One way round
// the catch is left, and it opens two variants, never three: a pawl hung on the arm only for the strokes it drives, and
// lifted off for the others, cannot jam, and on the twin pin, where it leans the other way, it does nothing at all.
// Played so, v0's answer or v2's leaves v1 untouched, since v1's arm pins lean the other way to theirs, and v1's answer
// then opens it. A wheel turns two ways, so two of three variants must want the same one, and those can differ only in
// which pin gives the lean; a pawl hung only for its strokes tries a pin for nothing, as a player may.
// A player tells them apart by looking, at which side of the beam the window stands, which way each pawl leans and
// where the arm's pins stand. Cranking before looking costs a reset: the first quarter turn knocks the catch over in
// every variant, v0's driving its shutter into its near stop and v1's and v2's jamming. A pawl on the arm can be
// tried for nothing, though, with the frame's pawl held in the hand, or hung only for the strokes that swing the arm
// the window's way: the shutter moves towards the window, or the pawl rides idle; only a pawl alone that drives the
// wheel away from the window meets the near stop.
//
// Without the frame's pawl leaning the wheel's way nothing keeps what the arm gains: the weight the wheel lifts takes
// it back down with the arm on every return swing, and lifting the arm's pawl off for a swing only lets the weight drop
// the wheel at once. The second weight is there for that: with the wheel free clockwise, v2's arm pawl lifted off for
// every return swing would keep what it pushed, and the frame's pawl, taken off, would never have to be turned over;
// and in v0 an arm's pawl turned over alone would drag the wheel back a tooth.
//
// How it is built. The teeth have near-radial faces, so a pawl leaning either way holds against one face as a strut and
// rides over the other; the pawls lean well over, 70 degrees off the radial, so a roller climbs a tooth in less than a
// pitch of the wheel. The wheel is light and its axle slick; a weight, half a kilogram on a 20 cm pin, is what the
// holding pawl holds. Each cord has 3 mm of slack at the start, so a weight lifts only once the shutter moves its way;
// the pins are drawn only, so they do not put the wheel out of balance. A cord gives about 2.5 cm under its weight
// (the core solves it as if the wheel were free, though a pawl holds it), which only hangs the weight a little lower.
// Each weight's rails and shelf are its slide and that slide's lower limit. The pawls are alike and either fits any
// pin; the arm's pins hold a pawl in a plane just in front of the frame's, so two pawls never touch. A pawl set down
// anywhere near the wheel goes onto the nearest free pin, since one dropped onto the teeth would spin the light wheel.
// The pawls start hung on their pins by their hubs alone, in eyes on the brackets, with caps on the hubs' ends, each
// with its roller in a gap against a tooth (the arm's close pins stand 8 degrees either side of its line for that); a
// pawl put back on a pin turns on it. The catch's flag is a notched hinge that gives way at 10 N on the rod. It is
// short and hung just above the lugs' tops, so the lugs, meeting it 9 mm below its hinge, need push it only about a
// centimetre to carry it past halfway, and then it lies flat, 90 degrees over, clear above them; so a jam knocks it
// over even near the end of a stroke. Driving the wheel, with the crank turned a stop or five stops at a time, at a
// steady pace or as fast as it will go, either way, leans it at most 10 degrees while the window comes to the
// beam. The crank's motor, 1.5 N m, pushes the rod with 17 N at the middle of its throw and more towards the ends,
// where its leverage is boundless, so the catch, not a pawl, is what gives. With the catch over the arm drops onto a
// limit 3 degrees past the end of its swing and stays there while the bar runs free, 24 cm either way, more than the
// crank's throw asks. The flag's body has its origin well above its hinge, so that the hints see it knocked over
// (see the rod, below). The crank is heavily damped, so it turns at a steady pace that lets each pawl drop into every
// gap. The shutter's stops are the wheel's own limits, drawn as blocks its ends meet, and the bar is long enough to
// stay in both its guides whichever way it runs. The window is lit over 5 degrees of the wheel either side of 47
// degrees from the start, the way the wheel must turn; three teeth bring the wheel to 45, where the frame's pawl
// holds it, the stroke that does it takes it to 49, and the stop is at 52. The near stop is 6 degrees the other way,
// short of the 8 a first quarter turn would push the wheel.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

type V2 = [number, number];
const D2R = Math.PI / 180;
const pol = (a: number, r: number): V2 => [r * trig.cos(a), r * trig.sin(a)];

/** Which way a pawl leans, and so which way it lets the wheel turn: +1 anticlockwise, -1 clockwise. */
type Lean = 1 | -1;
/** Where the arm's twin pins stand: wide of its line, the pawls leaning in, or close to it, leaning out. */
type ArmPins = 'wide' | 'close';
/**
 * A version of the room: which way the wheel must turn to bring the window over the beam, where the arm's pins
 * stand, and how the arm's pawl and the frame's lean at the start.
 */
interface Variant { turn: Lean; arm: ArmPins; armPawl: Lean; framePawl: Lean }

// The ratchet wheel, turning about the z axis through C. Its teeth have near-radial faces, so a pawl leaning either
// way holds against one face like a strut and rides over the other.
const CX = 0, CY = 1.4;
const N = 24, P = (2 * Math.PI) / N; // the pitch, 15 degrees
const RT = 0.3, RR = 0.275; // tooth tips and roots
const LAND = 0.32 * P; // a tooth's width at its tip
const DRAFT = 1.5 * D2R; // each face leans this far off radial, the tooth wider at its root
const ZW = -2.79, WD = 0.1; // the wheel's mid-plane and depth

// The pawls: a roller on a nose at the end of a bar hung from a pin. Resting in a gap the roller lies on the root
// circle and the pawl leans THETA off the radial through it.
const ROLL = 0.016;
const L = 0.18; // pin to roller centre
const THETA = 70 * D2R;
const RHO = RR + ROLL;
const RP = Math.sqrt(RHO * RHO + L * L + 2 * RHO * L * trig.cos(THETA)); // the pins' radius
const DELTA = trig.asin((L * trig.sin(THETA)) / RP); // pin to roller, as an angle about C
const PT = 0.025; // pawl thickness
const ZA = ZW + 0.025, ZF = ZW - 0.025; // the arm's pawl plane in front, the frame's behind
const HUB = 0.012, FORK = 0.011; // the pawl's hub, and the bracket's eyes it turns in either side of the pawl
const NOSE = 0.03; // the bar meets the nose this far out from the roller

// The crank-rocker: the arm swings on the wheel's axle, a rod from its top to a crank on the right.
const SWING = 20 * D2R;
const ARM = 0.5; // C to the rod's pin on the arm
const ROD = 0.65;
const THROW = ARM * trig.cos(Math.PI / 2 - SWING / 2) * 1; // crank radius: the rod's pin swings this far either side
const GX = CX + ROD, GY = CY + ARM * trig.sin(Math.PI / 2 - SWING / 2);
const ARM0 = Math.PI / 2 + SWING / 2; // the arm is built at its left end
const ZARM = ZW + WD / 2 + 0.025; // the arm's plane, 1.5 cm in front of the wheel
const ZROD = ZARM + 0.025;
const CRANK_FORCE = 1.5; // the most the crank's motor turns with, N m
const CATCH_FORCE = 10; // the push or pull on the rod that knocks its catch over, N
const CATCH_OVER = 90 * D2R; // how far the catch lies over once knocked

// The wheel is built with a tooth at the top, so its teeth are mirrored about the vertical like the pins. A roller
// resting in a gap against a tooth's face stands FACE from that tooth's centre.
const WT = LAND / 2, WB = WT + DRAFT; // a tooth's half-width at its tip and at its root
const FACE = WB - (WB - WT) * ((RHO - RR) / (RT - RR)) + (ROLL + 0.002) / RHO;
// The arm pawl's roller sits DA either side of the arm's line: at the start, against the tooth one right of the top.
const DA = Math.PI / 2 + P + FACE - (Math.PI / 2 + SWING / 2);
// Where the arm's pins stand close to its line, each DB off it, a pawl hung on the right one leans out and down to
// the right, and at the start its roller rests against the tooth two right of the top.
const DB = SWING / 2 - DELTA + 2 * P - FACE;

// The shutter: a bar with a rack along its top, under the pinion on the wheel's axle.
const PIN_GEAR = 0.15, PIN_TEETH = 26;
const ZS = ZW + 0.2; // the shutter's plane, well in front, with the pinion out on the end of the axle
const BAR_TOP = CY - PIN_GEAR - 0.012, BAR_H = 0.07;
const YB = BAR_TOP - BAR_H / 2; // the beam's height
const XB = -0.62; // the beam's line
const WIN_AT = 3 * P + 2 * D2R; // how far the wheel turns to bring the window over the beam: three teeth, a little short of the stop
const WIN = 2 * PIN_GEAR * 5 * D2R; // the window's width: five degrees of the wheel either side
const BAR_L = -0.9, BAR_R = 0.58; // the bar's ends at the start, in both guides wherever it runs
const FAR = 3 * P + 7 * D2R; // the stop past the window, beyond the third turn's stroke
const NEAR = 6 * D2R; // the other stop, inside a first quarter turn's push
// The window's centre at the start, and the wheel's limits (the shutter's stops), for a wheel that must turn `turn`
// (+1 anticlockwise, the shutter right) to bring the window over the beam: the window three teeth the other side of
// the beam, the stop on its side just past it and the other 6 degrees out, so the wheel driven the wrong way meets it
// within the first stroke.
const windowStartX = (turn: Lean) => XB - turn * PIN_GEAR * WIN_AT;
const wheelLimits = (turn: Lean): [number, number] => (turn > 0 ? [-NEAR, FAR] : [-FAR, NEAR]);

// The weights the wheel winds up, one each side: a cord from a pin on the wheel's face, low on that side, down to a
// block between two rails. At the start each block rests on its rails' foot with its cord just slack, so the wheel
// lifts the right one turning anticlockwise and the left one turning clockwise, and the one it lifts pulls it back
// unless a pawl holds it.
const CORD_R = 0.2, CORD_A = -15 * D2R; // the right pin, as the room is built; the left one mirrors it
const ZCORD = ZW + WD / 2 + 0.03; // the cords' plane, in front of the wheel's face
const XW = 0.185, WW = 0.07, WH = 0.1, WZ = 0.05; // a block: its line (the right one's), width, height and depth
const YW0 = 0.85; // the blocks' feet at the start, on the shelves
const WMASS = 0.5;
const CORD_SLACK = 0.003;

// The roller centre (relative to C) of a pawl hung from `pin`, its roller at radius `rho`; side -1 puts the roller
// clockwise of the pin, +1 anticlockwise.
function rollerAt(pin: V2, rho: number, side: 1 | -1): V2 {
  const d = trig.hypot(pin[0], pin[1]);
  const a = (d * d + rho * rho - L * L) / (2 * d);
  const h = Math.sqrt(rho * rho - a * a);
  const u: V2 = [pin[0] / d, pin[1] / d], v: V2 = [-u[1], u[0]];
  return [a * u[0] + side * h * v[0], a * u[1] + side * h * v[1]];
}
// The rotation that sets a pawl (built along +x from its pin, nose to +y) leaning from `pin` to `roller`.
function pawlRot(pin: V2, roller: V2, side: 1 | -1): Vec3 {
  const a = trig.atan2(roller[1] - pin[1], roller[0] - pin[0]) / D2R;
  return side < 0 ? [0, 0, a] : [0, 180, 180 - a];
}

// A pawl's pin: a bracket whose two eyes, one either side of the pawl's plane, hold the pawl's hub. Straps run from
// the eyes to a plate `hang` above (on the arm) or below (on the frame) that goes back to the mount at `mountZ`, so
// nothing covers the pawl's bar. In the parts' own coordinates.
function bracket(parts: PartDef[], x: number, y: number, z: number, mountZ: number, hang: number) {
  const c = 0.00075, fw = 0.008;
  const inner = HUB + c, w = 2 * (inner + fw), up = Math.sign(hang);
  const zs: [number, number][] = [[z - PT / 2 - FORK, z - PT / 2 - 0.001], [z + PT / 2 + 0.001, z + PT / 2 + FORK]];
  for (const [z0, z1] of zs) {
    for (const s of [-1, 1]) {
      parts.push(part.box([fw, 2 * inner, z1 - z0], { at: [x + s * (inner + fw / 2), y, (z0 + z1) / 2], color: IRON }));
      parts.push(part.box([w, fw, z1 - z0], { at: [x, y + s * (inner + fw / 2), (z0 + z1) / 2], color: IRON }));
    }
    const y0 = y + up * (inner + fw), y1 = y + hang;
    parts.push(part.box([0.016, Math.abs(y1 - y0), z1 - z0], { at: [x, (y0 + y1) / 2, (z0 + z1) / 2], color: IRON }));
  }
  const za = Math.min(mountZ, zs[0][0]), zb = Math.max(mountZ, zs[1][1]);
  parts.push(part.box([0.016, fw, zb - za], { at: [x, y + hang + (up * fw) / 2, (za + zb) / 2], color: IRON }));
}

// The pins, relative to C as the room is built. The frame's are mirrored about the vertical, a pawl on the left one
// leaning clockwise, its roller resting two teeth anticlockwise of the arm pawl's. The arm's are mirrored about its
// line: standing wide of it, a pawl on the left one leans in, clockwise; standing close, a pawl on the left one leans
// out, anticlockwise.
const FL = pol(ARM0 + DA + 2 * P + DELTA, RP), FR: V2 = [-FL[0], FL[1]];
const framePin = (lean: Lean): V2 => (lean < 0 ? FL : FR);
const armPinAngle = ({ arm, lean }: { arm: ArmPins; lean: Lean }) => (arm === 'wide' ? ARM0 - lean * (DA + DELTA) : ARM0 + lean * DB);
const armPin = ({ arm, lean }: { arm: ArmPins; lean: Lean }): V2 => pol(armPinAngle({ arm, lean }), RP);
const leanOnArmsLeftPin = (arm: ArmPins): Lean => (arm === 'wide' ? -1 : 1); // how a pawl on the arm's left pin leans
const at3 = (p: V2, z: number): Vec3 => [CX + p[0], CY + p[1], z];

const IRON = '#4f5a63';
const STEEL = '#9fb1bf';
const BRASS = '#b8913f';
// The rod's two halves, in an accent of their own, so the rod reads as one link from the crank to the arm, apart from
// the arm, the crank and the board. Its catch in a signal's red and white, so how it stands shows from across the room.
const ROD_ACCENT = 4;
const SIGNAL_RED = '#c8322b', SIGNAL_WHITE = '#ece7dc';

export default defineRoom<Variant>({
  id: 'turn-the-pawls',
  number: 127,
  title: 'Ratchet wheel and shutter',
  group: 'Ratchets and clutches',
  abilities: [],
  goal: 'Light the target through the window in the shutter.',
  notes: 'The crank rocks the arm through the rod, whose two halves a catch holds together; a hard push or pull on the rod knocks the catch over, and then the crank no longer moves the arm. Two pawls hang on pins, one on the arm and one on the frame, and rest on the ratchet wheel\'s teeth; either lifts off and hangs on any pin. Each pin has a twin. The wheel\'s pinion drives the rack on the shutter, and a cord from a pin on each side of the wheel hangs down to a weight.',
  palette: 'twilight',
  size: [6, 3, 6],
  spawn: { at: [0.5, -0.95], look: [-0.1, 1.4, ZW] },
  variants: [
    { turn: 1, arm: 'wide', armPawl: -1, framePawl: -1 },
    { turn: 1, arm: 'close', armPawl: -1, framePawl: 1 },
    { turn: -1, arm: 'wide', armPawl: -1, framePawl: 1 },
  ],
  // Each pawl that leans against the way the wheel must turn is turned over and goes onto its twin, the frame's
  // first; then three turns of the crank.
  solution: (v) => {
    /** A pawl taken and hung on `pin`, turned over to lean the wheel's way as a pawl resting there does. */
    const turnOver = ({ name, pin, z }: { name: string; pin: V2; z: number }): SolutionStep[] => [
      { take: name },
      { put: name, at: at3(pin, z), rot: pawlRot(pin, rollerAt(pin, RHO, v.turn), v.turn) },
    ];
    return [
      ...(v.framePawl !== v.turn ? turnOver({ name: 'frame pawl', pin: framePin(v.turn), z: ZF }) : []),
      ...(v.armPawl !== v.turn ? turnOver({ name: 'arm pawl', pin: armPin({ arm: v.arm, lean: v.turn }), z: ZA }) : []),
      { click: 'crank', times: 12 },
    ];
  },
  build(r, v) {
    const LIMITS = wheelLimits(v.turn);

    // --- the frame: a board on the wall behind the wheel and crank, the pins, bearings, guides and stops.
    const frameParts: PartDef[] = [
      part.box([2.2, 1.25, 0.14], { at: [0, CY + 0.15, -2.93] }),
    ];
    for (const p of [FL, FR]) bracket(frameParts, CX + p[0], CY + p[1], ZF, -2.86, -0.045);
    // Bearings for the wheel's axle and the crank's.
    frameParts.push(part.cylinder(0.04, 0.05, { at: [CX, CY, -2.835], rot: [90, 0, 0], color: IRON }));
    frameParts.push(part.cylinder(0.04, ZARM - 0.012 - -2.86, { at: [GX, GY, (-2.86 + ZARM - 0.012) / 2], rot: [90, 0, 0], color: IRON }));
    // Guides the shutter runs in, and its stops: blocks its ends meet where the wheel's travel ends.
    const bz0 = ZS - 0.01, bz1 = ZS + 0.01, bt = BAR_TOP + 0.02, bb = YB - BAR_H / 2;
    const guide = (x: number) => {
      const g = 0.004, t = 0.01, wdt = 0.03;
      frameParts.push(part.box([wdt, t, bz1 + g + t - -2.86], { at: [x, bt + g + t / 2, (-2.86 + bz1 + g + t) / 2], color: IRON }));
      frameParts.push(part.box([wdt, t, bz1 + g + t - -2.86], { at: [x, bb - g - t / 2, (-2.86 + bz1 + g + t) / 2], color: IRON }));
      frameParts.push(part.box([wdt, bt - bb + 2 * (g + t), t], { at: [x, (bt + bb) / 2, bz1 + g + t / 2], color: IRON }));
    };
    guide(-0.45);
    guide(0.4);
    const leftEnd = BAR_L + LIMITS[0] * PIN_GEAR, rightEnd = BAR_R + LIMITS[1] * PIN_GEAR;
    frameParts.push(part.box([0.035, BAR_H, ZS + 0.015 - -2.86], { at: [leftEnd - 0.002 - 0.0175, YB, (-2.86 + ZS + 0.015) / 2], color: IRON }));
    frameParts.push(part.box([0.035, BAR_H, ZS + 0.015 - -2.86], { at: [rightEnd + 0.002 + 0.0175, YB, (-2.86 + ZS + 0.015) / 2], color: IRON }));
    // The weights' rails, each pair hung from a bracket on the board, and the shelf across their foot a weight rests on.
    const railTop = 1.15, railFoot = YW0 - 0.012;
    for (const xw of [-XW, XW]) {
      for (const s of [-1, 1]) {
        frameParts.push(part.cylinder(0.006, railTop - railFoot, { at: [xw + s * (WW / 2 + 0.007), (railTop + railFoot) / 2, ZCORD], color: IRON }));
      }
      frameParts.push(part.box([WW + 0.04, 0.012, WZ], { at: [xw, YW0 - 0.006, ZCORD], color: IRON }));
      frameParts.push(part.box([WW + 0.04, 0.014, 0.02], { at: [xw, railTop, ZCORD], color: IRON }));
      frameParts.push(part.box([0.03, 0.014, ZCORD - -2.86], { at: [xw, railTop, (ZCORD + -2.86) / 2], color: IRON }));
    }
    const frame = r.body({ name: 'frame', at: [0, 0, 0], fixed: true, parts: frameParts });

    // --- the ratchet wheel.
    const wheelParts: PartDef[] = [part.cylinder(RR, WD, { rot: [90, 0, 0] })];
    const wt = WT, wb = WB;
    for (let k = 0; k < N; k++) {
      const a = k * P;
      const pts: Vec3[] = [];
      for (const z of [-WD / 2, WD / 2]) {
        for (const [ang, rad] of [[a - wb, RR - 0.006], [a + wb, RR - 0.006], [a + wt, RT], [a - wt, RT]] as [number, number][]) {
          pts.push([rad * trig.cos(ang), rad * trig.sin(ang), z]);
        }
      }
      wheelParts.push(part.hull(pts));
    }
    const ax0 = ZW - WD / 2, ax1 = ZS + 0.03;
    wheelParts.push(part.cylinder(0.025, ax1 - ax0, { at: [0, 0, (ax0 + ax1) / 2 - ZW], rot: [90, 0, 0], visualOnly: true, color: IRON }));
    wheelParts.push(part.gear(PIN_GEAR, 0.022, PIN_TEETH, { at: [0, 0, ZS - ZW], rot: [90, 0, 0], visualOnly: true, color: BRASS }));
    // The pins on the wheel's face that the weights' cords are tied to (the wheel is built turned a quarter). They are
    // drawn only, so they do not put the light wheel out of balance.
    const cordAngle = (side: -1 | 1) => (side > 0 ? CORD_A : Math.PI - CORD_A);
    for (const side of [-1, 1] as const) {
      const pinLocal = pol(cordAngle(side) - Math.PI / 2, CORD_R);
      wheelParts.push(part.cylinder(0.011, ZCORD + 0.012 - (ZW + WD / 2), { at: [pinLocal[0], pinLocal[1], (ZCORD + 0.012 + ZW + WD / 2) / 2 - ZW], rot: [90, 0, 0], visualOnly: true, color: IRON }));
      wheelParts.push(part.cylinder(0.018, 0.006, { at: [pinLocal[0], pinLocal[1], ZCORD + 0.012 - ZW], rot: [90, 0, 0], visualOnly: true, color: IRON }));
    }
    const wheel = r.body({ name: 'ratchet wheel', at: [CX, CY, ZW], rot: [0, 0, 90], mass: 0.6, role: 'worked', color: STEEL, friction: 0.1, parts: wheelParts });
    const wheelJ = r.hinge(frame, wheel, { at: [CX, CY, ZW], axis: [0, 0, 1], limits: LIMITS, friction: 0.03 });

    // --- the weights: each runs between two rails and rests on the shelf at their foot, its cord tied to the pin on
    // its side of the wheel with a few millimetres of slack. Turning the wheel lifts the one whose pin rises; nothing
    // else holds it up.
    for (const side of [-1, 1] as const) {
      const xw = side * XW, name = side > 0 ? 'right' : 'left';
      const weight = r.body({
        name: `${name} weight`, at: [xw, YW0 + WH / 2, ZCORD], mass: WMASS, role: 'cargo', color: 2,
        parts: [part.box([WW, WH, WZ]), part.cylinder(0.008, 0.02, { at: [0, WH / 2 + 0.006, 0], rot: [0, 0, 90] })],
      });
      // Its slide's lower limit is the shelf; the upper one is never reached, the wheel's own stop coming first.
      r.slide(frame, weight, { at: [xw, YW0 + WH / 2, ZCORD], axis: [0, 1, 0], limits: [0, 0.17], friction: 1 });
      const cordTop: Vec3 = at3(pol(cordAngle(side), CORD_R), ZCORD), cordEnd: Vec3 = [xw, YW0 + WH + 0.006, ZCORD];
      r.cable({ name: `${name} cord`, points: [[wheel, cordTop], [weight, cordEnd]], length: trig.hypot(cordTop[0] - cordEnd[0], cordTop[1] - cordEnd[1]) + CORD_SLACK });
    }

    // --- the arm: a bar up from the axle to the rod's pin, a crosspiece carrying the arm pawl's twin pins.
    const armParts: PartDef[] = [];
    const armLocal = (a: number, rad: number): V2 => pol(a - ARM0 + Math.PI / 2, rad); // in the arm's frame, its line along +y
    armParts.push(part.cylinder(0.05, 0.02, { rot: [90, 0, 0] }));
    armParts.push(part.box([0.04, ARM, 0.02], { at: [0, ARM / 2, 0] }));
    const aPin = armLocal(armPinAngle({ arm: v.arm, lean: leanOnArmsLeftPin(v.arm) }), RP);
    const HANG = 0.05; // the crosspiece runs this far above the pins, the pawls hanging below it
    armParts.push(part.box([2 * Math.abs(aPin[0]) + 0.04, 0.03, 0.02], { at: [0, aPin[1] + HANG + 0.004, 0] }));
    for (const s of [-1, 1]) bracket(armParts, s * Math.abs(aPin[0]), aPin[1], ZA - ZARM, 0, HANG);
    armParts.push(part.cylinder(0.022, 0.03, { at: [0, ARM, 0.01], rot: [90, 0, 0], color: IRON }));
    const arm = r.body({ name: 'arm', at: [CX, CY, ZARM], rot: [0, 0, (ARM0 - Math.PI / 2) / D2R], mass: 0.4, role: 'worked', parts: armParts });
    r.hinge(frame, arm, { at: [CX, CY, ZARM], axis: [0, 0, 1], friction: 0.2, limits: [-SWING - 3 * D2R, 3 * D2R] });

    // --- the crank and the rod.
    const crankParts: PartDef[] = [
      part.cylinder(0.12, 0.022, { rot: [90, 0, 0] }),
      part.cylinder(0.014, 0.03, { at: [-THROW, 0, 0.02], rot: [90, 0, 0], color: IRON }),
    ];
    const crank = r.body({ name: 'crank disc', at: [GX, GY, ZARM], mass: 0.5, role: 'worked', parts: crankParts });
    r.hinge(frame, crank, {
      at: [GX, GY, ZARM], axis: [0, 0, 1],
      stops: Array.from({ length: 121 }, (_, i) => ((i - 60) * Math.PI) / 2), start: 60,
      stiffness: 20, damping: 16, maxForce: CRANK_FORCE,
      handle: { name: 'crank', at: [0, 0, 0.011], normal: [0, 0, 1] },
    });
    // The rod is a bar (the rod's end, on the arm) sliding in a channel (the rod, on the crank), held together by a
    // catch: a flag hung from a bracket on the channel, standing between two lugs on the bar. A pull or a push on the
    // rod up to CATCH_FORCE leans the flag a little; a harder one, as when the drive jams, knocks it over, and it stays
    // over, the lugs passing under it, so the bar runs free in the channel and the crank no longer moves the arm.
    const D = at3(pol(ARM0, ARM), ZROD), K: Vec3 = [GX - THROW, GY, ZROD];
    const rodLen = trig.hypot(K[0] - D[0], K[1] - D[1]);
    const u: Vec3 = [(D[0] - K[0]) / rodLen, (D[1] - K[1]) / rodLen, 0];
    const along = (from: Vec3, d: number): Vec3 => [from[0] + u[0] * d, from[1] + u[1] * d, from[2]];
    const rodRot: Vec3 = [0, 0, trig.atan2(u[1], u[0]) / D2R];
    // The rod is built level, running left from the crank's pin to the arm's. In its own coordinates x runs along it
    // and y is turned with it, so a height above its line is given there upside down.
    const aboveRod = ({ height }: { height: number }) => (u[0] < 0 ? -height : height);
    const A_LEN = 0.45, B_LEN = 0.4; // the channel's and the bar's lengths
    const CHANNEL_DEPTH = 0.026, CHANNEL_HEIGHT = 0.032, CHANNEL_PLATE = 0.004;
    const CATCH_ALONG = 0.36; // the flag's hinge, this far from the crank's pin along the rod
    // The flag: its hinge's height above the rod's line, its length and thickness, and how far in front of the rod.
    // The hinge stands just far enough above the lugs' tops for the flag, lying over, to clear them, so the lugs need
    // push it only a centimetre to knock it over, and a jam near the end of a stroke still does.
    const FLAG_HANG = 0.017, FLAG_LEN = 0.02, FLAG_THICK = 0.012, FLAG_OUT = 0.024;
    // The signal arm drawn on the flag's tail: how far its top stands above the hinge, and its blade's width, length and
    // thickness. The blade stands in front of the lugs, so that lying over, it covers them as they pass.
    const SIGNAL_TOP = 0.11, SIGNAL_BLADE_WIDTH = 0.028, SIGNAL_BLADE_LEN = 0.06, SIGNAL_BLADE_THICK = 0.008;
    const LUG_GAP = 0.001, LUG_WIDTH = 0.012, LUG_HALF = 0.008; // the lugs stand LUG_HALF either side of the rod's line
    const rodA = r.body({
      name: 'rod', at: along(K, A_LEN / 2), rot: rodRot, mass: 0.15, role: 'worked', color: ROD_ACCENT,
      parts: [
        // The channel: a back plate, a top and a bottom, open to the front.
        part.box([A_LEN, CHANNEL_HEIGHT, CHANNEL_PLATE], { at: [0, 0, -CHANNEL_DEPTH / 2 + CHANNEL_PLATE / 2] }),
        part.box([A_LEN, CHANNEL_PLATE, CHANNEL_DEPTH], { at: [0, aboveRod({ height: CHANNEL_HEIGHT / 2 - CHANNEL_PLATE / 2 }), 0] }),
        part.box([A_LEN, CHANNEL_PLATE, CHANNEL_DEPTH], { at: [0, aboveRod({ height: -CHANNEL_HEIGHT / 2 + CHANNEL_PLATE / 2 }), 0] }),
        part.cylinder(0.022, CHANNEL_DEPTH, { at: [-A_LEN / 2, 0, 0], rot: [90, 0, 0] }),
        // The flag's bracket: up from the channel's top and out in front of it.
        part.box([0.014, FLAG_HANG - CHANNEL_HEIGHT / 2 + 0.006, 0.006], {
          at: [CATCH_ALONG - A_LEN / 2, aboveRod({ height: (FLAG_HANG + CHANNEL_HEIGHT / 2 + 0.006) / 2 }), CHANNEL_DEPTH / 2 - 0.003], color: IRON,
        }),
        part.box([0.014, 0.012, FLAG_OUT + 0.01 - CHANNEL_DEPTH / 2], {
          at: [CATCH_ALONG - A_LEN / 2, aboveRod({ height: FLAG_HANG }), (FLAG_OUT + 0.01 + CHANNEL_DEPTH / 2) / 2], color: IRON,
        }),
      ],
    });
    const lugOffset = FLAG_THICK / 2 + LUG_GAP + LUG_WIDTH / 2; // each lug's centre, either side of the flag
    const rodB = r.body({
      name: 'rod end', at: along(D, -B_LEN / 2), rot: rodRot, mass: 0.1, role: 'worked', color: ROD_ACCENT,
      parts: [
        part.box([B_LEN, 0.016, 0.016]),
        part.cylinder(0.02, 0.02, { at: [B_LEN / 2, 0, 0], rot: [90, 0, 0] }),
        ...[-1, 1].map((side) => part.box([LUG_WIDTH, 2 * LUG_HALF, FLAG_OUT + 0.009], {
          at: [CATCH_ALONG - (rodLen - B_LEN / 2) + side * lugOffset, 0, (FLAG_OUT + 0.009) / 2], color: IRON,
        })),
      ],
    });
    r.hinge(crank, rodA, { at: K, axis: [0, 0, 1], friction: 0.02 });
    r.hinge(arm, rodB, { at: D, axis: [0, 0, 1], friction: 0.02 });
    // Once the flag is over, the bar runs free 24 cm either way, more than the crank's throw asks of it.
    r.slide(rodA, rodB, { at: along(K, CATCH_ALONG), axis: u, limits: [-0.24, 0.24], friction: 0.1 });
    const catchOn = along(K, CATCH_ALONG);
    const flagHingeAt: Vec3 = [catchOn[0], catchOn[1] + FLAG_HANG, ZROD + FLAG_OUT];
    // The flag's body has its origin 40 cm above its hinge, which changes nothing in how it moves. The hints judge a
    // body that is not carried by how far its origin has gone, and let one stay within half a metre of where the
    // solution has it, however it is turned; so with the origin on the hinge a flag knocked over would look in place,
    // and the hints would go on lighting the crank. From up there, knocked over, it has gone 57 cm, and they say to
    // start again.
    const FLAG_ORIGIN_UP = 0.4;
    const flag = r.body({
      name: 'rod catch', at: [flagHingeAt[0], flagHingeAt[1] + FLAG_ORIGIN_UP, flagHingeAt[2]], mass: 0.12, role: 'worked', color: SIGNAL_RED,
      parts: [
        part.cylinder(0.007, 0.012, { at: [0, -FLAG_ORIGIN_UP, 0], rot: [90, 0, 0], color: IRON }),
        // A tail standing up from the hinge, drawn only, so the flag's state shows from across the room: upright while
        // the catch holds, lying along the rod once it is over.
        part.box([0.008, 0.045, 0.008], { at: [0, -FLAG_ORIGIN_UP + 0.007 + 0.0225, 0], visualOnly: true }),
        part.box([FLAG_THICK, FLAG_LEN, 0.012], { at: [0, -FLAG_ORIGIN_UP - FLAG_LEN / 2, 0] }),
        // The tail is a signal arm, drawn only, since a 2 cm flag would go unseen: a staff as thick as the flag, round
        // the tail, up to a blade with a white band across it, standing well over the rod while the catch holds.
        part.box([FLAG_THICK, SIGNAL_TOP - 0.007, 0.012], { at: [0, -FLAG_ORIGIN_UP + (0.007 + SIGNAL_TOP) / 2, 0], visualOnly: true }),
        part.box([SIGNAL_BLADE_WIDTH, SIGNAL_BLADE_LEN, SIGNAL_BLADE_THICK], {
          at: [0, -FLAG_ORIGIN_UP + SIGNAL_TOP - SIGNAL_BLADE_LEN / 2, 0.006 + SIGNAL_BLADE_THICK / 2], visualOnly: true,
        }),
        part.box([SIGNAL_BLADE_WIDTH + 0.002, 0.012, SIGNAL_BLADE_THICK + 0.002], {
          at: [0, -FLAG_ORIGIN_UP + SIGNAL_TOP - 0.016, 0.006 + SIGNAL_BLADE_THICK / 2], color: SIGNAL_WHITE, visualOnly: true,
        }),
      ],
    });
    r.hinge(rodA, flag, {
      at: flagHingeAt, axis: [0, 0, 1], limits: [-CATCH_OVER - 0.05, CATCH_OVER + 0.05],
      notches: { at: [-CATCH_OVER, 0, CATCH_OVER], hold: CATCH_FORCE * (FLAG_HANG - LUG_HALF) }, stiffness: 200, damping: 1,
    });

    // --- the pawls: one on a pin of the arm's, one on a pin of the frame's, each leaning as the variant has it.
    const pawlParts = (): PartDef[] => {
      const parts: PartDef[] = [];
      parts.push(part.cylinder(HUB, PT + 2 * FORK, { rot: [90, 0, 0], color: IRON }));
      // Caps on the hub's ends, outside the bracket's eyes, keep the pawl in its plane.
      for (const s of [-1, 1]) parts.push(part.cylinder(0.017, 0.003, { at: [0, 0, s * (PT / 2 + FORK + 0.0025)], rot: [90, 0, 0], color: IRON }));
      const bx0 = 0.012, by0 = 0.004, bx1 = L - 0.006, by1 = NOSE;
      parts.push(part.box([trig.hypot(bx1 - bx0, by1 - by0), 0.016, PT * 0.8], { at: [(bx0 + bx1) / 2, (by0 + by1) / 2, 0], rot: [0, 0, trig.atan2(by1 - by0, bx1 - bx0) / D2R] }));
      parts.push(part.box([0.014, NOSE, PT * 0.8], { at: [L, NOSE / 2, 0] }));
      parts.push(part.cylinder(ROLL, PT, { at: [L, 0, 0], rot: [90, 0, 0], color: IRON }));
      return parts;
    };
    const makePawl = (name: string, pin: V2, z: number, lean: Lean) => {
      const roll = rollerAt(pin, RHO, lean);
      return r.body({ name, at: [CX + pin[0], CY + pin[1], z], rot: pawlRot(pin, roll, lean), mass: 0.3, carry: true, color: 3, friction: 0.1, angularDamping: 2, linearDamping: 0.5, parts: pawlParts() });
    };
    makePawl('arm pawl', armPin({ arm: v.arm, lean: v.armPawl }), ZA, v.armPawl);
    makePawl('frame pawl', framePin(v.framePawl), ZF, v.framePawl);

    // Each pin is a seat a pawl hangs on, lifted clear of the teeth to fall onto them.
    const lifted = RT + ROLL + 0.005;
    const seat = (name: string, body: BodyRef, pin: V2, z: number, side: 1 | -1) => {
      r.seat({ name, body, at: at3(pin, z), rot: pawlRot(pin, rollerAt(pin, lifted, side), side), radius: 0.4, attach: 'hinge', axis: [0, 0, 1] });
    };
    const leftPinLean = leanOnArmsLeftPin(v.arm), rightPinLean = -leftPinLean as Lean;
    seat('arm left pin', arm, armPin({ arm: v.arm, lean: leftPinLean }), ZA, leftPinLean);
    seat('arm right pin', arm, armPin({ arm: v.arm, lean: rightPinLean }), ZA, rightPinLean);
    seat('frame left pin', frame, FL, ZF, -1);
    seat('frame right pin', frame, FR, ZF, 1);

    // --- the shutter: a bar with the rack on top and the window, sliding left and right under the pinion.
    const barParts: PartDef[] = [];
    const sx0 = BAR_L, sx1 = BAR_R, wl = windowStartX(v.turn) - WIN / 2, wr = windowStartX(v.turn) + WIN / 2, wh = 0.04;
    const midX = (sx0 + sx1) / 2;
    const bx = (x0: number, x1: number, y0: number, y1: number) => barParts.push(part.box([x1 - x0, y1 - y0, 0.02], { at: [(x0 + x1) / 2 - midX, (y0 + y1) / 2 - YB, 0] }));
    bx(sx0, wl, YB - BAR_H / 2, YB + BAR_H / 2);
    bx(wr, sx1, YB - BAR_H / 2, YB + BAR_H / 2);
    bx(wl, wr, YB + wh / 2, YB + BAR_H / 2);
    bx(wl, wr, YB - BAR_H / 2, YB - wh / 2);
    const rackPitch = (2 * Math.PI * PIN_GEAR) / PIN_TEETH;
    for (let x = -0.3; x < sx1 - 0.02; x += rackPitch) barParts.push(part.box([rackPitch * 0.45, 0.02, 0.02], { at: [x - midX, BAR_H / 2 + 0.008, 0], visualOnly: true, color: BRASS }));
    const shutter = r.body({ name: 'shutter', at: [midX, YB, ZS], mass: 1, role: 'cargo', color: 5, parts: barParts });
    const slide = r.slide(frame, shutter, { at: [midX, YB, ZS], axis: [1, 0, 0], limits: [LIMITS[0] * PIN_GEAR, LIMITS[1] * PIN_GEAR], stiffness: 2500, damping: 500, maxForce: 80 });
    r.couple(wheelJ, slide, PIN_GEAR);

    // --- the lamp behind the shutter and the target in front.
    r.emitter({ at: [XB, YB, ZS - 0.17], dir: [0, 0, 1] }); // set into the board, shining out through the shutter
    const target = r.receiver({ name: 'target', at: [XB, YB, -2.15], facing: [0, 0, -1], radius: 0.08 });
    r.goal(target.lit);
  },
});
