//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crankshaft and flywheel: a weak barring crank can only turn the shaft once it has no heavy side.
//
// A crankshaft lies across the room in two bearings. Its two throws stand a quarter turn apart, each an iron
// big-end on a crank pin 20 cm out, a stack of 1 kg plates. Their weight swings the shaft until the pair hangs
// low, and the barring crank at the near end, which turns the shaft a twelfth of a turn a click, is too weak to
// lift either of them: it gives up after a degree or two. The flywheel's red spoke starts level and its outline
// stands at the top. Every web carries two pegs 20 cm out on its outer face, so each throw has a peg in every
// quarter, and three iron counterweights of 3, 4 and 5 plates wait in their places on the bench. They lie flat
// there, and go on a peg only tipped onto their sides, their plates square to it. The shaft turns freely only when
// it has no heavy side however it stands, and that takes each big-end matched by an equal weight straight opposite
// its own pin, on either throw, and the third weight left on the bench. Matching by size, the heaviest weight
// opposite the heavier throw and the next opposite the lighter, looks like what a crankshaft wants, and the two
// matches swapped look close enough, but in every variant either leaves a heavy side of 1 kg or more at 20 cm, whose
// pull at its worst is thirteen times the crank's, and the crank stalls short of its next stop.
//
// Variants: the big-ends change, and with them where the red spoke starts. The shaft, its webs and pegs, the
// flywheel, the crank and the counterweights are the same in every variant; how many plates each big-end carries
// differs, and whether the right pin stands a quarter turn on from the left pin or a quarter turn back, and so which
// two weights go on and which pegs take them. In the shaft's frame, with the left pin at 0 (the pegs at 180 and 270
// are on the webs at the ends of the throws, those at 0 and 90 on the webs between them):
//     v0  3 plates on the left, 4 on the right pin at 90:   3 at 180, 4 at 270, 5 on the bench
//     v1  5 on the left, 3 on the right pin at 270:         5 at 180, 3 at 90, 4 on the bench
//     v2  4 on the left, 3 on the right pin at 90:          4 at 180, 3 at 270, 5 on the bench
// The big-ends are the 3 and another, never the 4 and the 5, whose answer matching by size would find. No answer
// contains another or shares a placing with one: the left pin's match always goes at 180, but it is the 3, the 5
// or the 4, and the 3 goes at 180, 90 or 270. v0 and v2 carry the 3 and the 4 on opposite throws, so each takes the
// same two weights on the same two pegs the other way round: each one's answer is the other's swapped matches,
// which leave 1.4 kg; v1's answer on either, or theirs on v1, leaves 6 or 7.3 kg. A player tells the variants apart
// by looking: each big-end shows its plates, as the counterweights do, and the lighter one hangs higher, toward the
// player on the left throw in v0 and on the right throw in v1, away from the player on the right throw in v2; the red
// spoke starts level toward the player in v0 and v2 and away in v1. Or by trying: the right weight hung straight
// opposite one pin swings the shaft until the other big-end hangs straight down, which shows the pin still to match;
// any other weight there leaves neither straight down.
//
// Only a shaft with no heavy side can keep the spoke in its outline. With the spoke at the top, every one of the 120
// other ways of hanging the weights by angle, the bare shaft among them, pulls the shaft round with at least 0.39 N·m
// in v0 and v2 and 0.34 in v1, whether its heavy side then hangs low or stands high, against the crank's 0.15, so
// the crank can hold none of them there, not even balanced upside down. That is why the spoke starts level: from any
// other twelfth of a turn some wrong set pulls 0.27 N·m or less at the top in v0 and v2 and 0.04 or less in v1 (from
// the bottom the bare shaft stands upside down there and pulls nothing). A wrong set can still be brought up to the
// top moving slowly, by a weight hung or taken or the crank clicked at the turn of a swing, so the crank is weak and
// the outline a close fit, 0.15 degrees (the crank's stop puts the spoke within 0.03): set at rest at the outline's
// far edge, with the crank pushing it back, no wrong set takes more than 0.2 s to leave, so none stays more than
// about 0.4 s on a pass, against the 1 s the goal needs. A weight hung or taken while the spoke is there changes the
// pull by 3 N·m or more, as no peg then stands within 30 degrees of upright: left so, it throws the shaft out; on or
// off for a frame or two at the right frame, it can send the shaft back for one more pass (0.53 s in all at most,
// from rest at the far edge), so 1 s would take that done to the frame twice, which no hand can do, nor scripted
// play, whose every action the room runs on from until it rests. The shaft is light, 3 kg with its flywheel, so the
// weak crank still turns a balanced shaft a click in about 3 s. Everything that turns with the shaft is damped, so a
// swing dies in several seconds; the flywheel's red spoke is welded on and as dense as the shaft, so the six spokes
// balance. A counterweight goes down only on a peg or in a place on the bench: set loose on the flywheel's rim or a
// web it would be a counterweight of any pull at any angle, which might trim a wrong set to rest with the spoke at
// the top. The two pegs on a face are a quarter turn apart; where the shaft brings one nearly over the other (in v1
// they start 7 cm apart across the floor), a piece set down goes to the peg nearer the point it is set down at.

import { defineRoom, part, volume } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Y = 0.95; // the shaft's axis
const Z = -0.5;
const R = 0.2; // the crank pins and the counterweight pegs stand this far out
const PLATE = 0.03; // every iron piece is a stack of 1 kg plates this thick
const PR = 0.065; // and this round
const WEB_T = 0.035, BOSS = 0.045;
const GAP = (plates: number) => plates * PLATE + 0.016; // between a throw's webs
const XL = -0.36, XR = 0.22; // the throws' centres
const X_FW = 0.82; // the flywheel
const FW_R = 0.42; // the flywheel rim's middle
const SPOKE = [0.06, FW_R - 0.02] as const; // a spoke runs from the hub to the rim
const SPOKE_W = 0.04;
const BEARINGS = [-0.72, 0.6];
const END = -0.93; // the near end, where the barring crank is
const BENCH = [-0.8, -1.65]; // the bench with the counterweights, behind the near end
const STEP = 30;
const TURN = 12; // stops a full turn either way
const TAU = 0.15; // N·m: the barring crank's strength, a thirteenth of what 1 kg 0.2 m out weighs
const OUTLINE_ANGLE = 0.15; // degrees: the red spoke's outline is this close a fit; the crank's stop puts it within 0.03
// The outline's ghost is drawn as close as that: proud of the spoke by what 0.15 degrees about the axle moves its tip
// sideways, about a millimetre a side. Drawn 1.2 cm proud, it would show a spoke 1.7 degrees off as inside it, and a
// player could spend a run trimming weights to bring the spoke into a ghost it already seems to fill.
// The view draws every ghost as close as its check (ghostGrowth, in scene.ts), but from the spoke's shape alone it
// would judge it by its twist about its own length, which the weld rules out, and so draw it at its least, much as here.
const OUTLINE_GHOST = 2 * SPOKE[1] * trig.tan((OUTLINE_ANGLE * Math.PI) / 180);
const SHAFT_MASS = 3; // with its flywheel: light, so the weak crank turns a balanced shaft a click in about 3 s
const DAMP = 0.5; // on everything that turns with the shaft, so a swing dies away in several seconds
const IRON = '#56525e', SEAM = '#2f2c35', STEEL = '#b9bec6', PAINT = '#5f7fa6', RED = '#d8402f';

const rad = (d: number) => (d * Math.PI) / 180;
/** A point `r` out from the axis at angle `t`, in the shaft's frame. */
const radial = (t: number, r: number, x = 0): Vec3 => [x, r * trig.cos(rad(t)), r * trig.sin(rad(t))];
const alongX: Vec3 = [0, 0, 90]; // a cylinder lying along the shaft

/** Plate seams round an iron stack lying along local y from 0 to n plates. */
const seams = (n: number, y0 = 0): PartDef[] =>
  Array.from({ length: n - 1 }, (_, i) => part.cylinder(PR + 0.002, 0.004, { at: [0, y0 + (i + 1) * PLATE, 0], color: SEAM, visualOnly: true }));

interface Variant {
  /** The plates on the left and on the right big-end. */
  left: number;
  right: number;
  /** The right pin stands a quarter turn on from the left pin (1, at 90) or a quarter turn back (-1, at 270). */
  lead: 1 | -1;
  /** Where the red spoke starts: degrees round from the top, through the side toward the player. */
  spoke: number;
  /** For the solution: how far the shaft swings once the left big-end's match is on, and the clicks after. */
  swing: number;
  clicks: number;
}
// Each version: the left big-end's match goes on a peg at 180, the right's on one at 270 (lead 1) or 90 (lead -1).
const VARIANTS: Variant[] = [
  { left: 3, right: 4, lead: 1, spoke: 90, swing: -36, clicks: 2 }, // the 3 and the 4; the 5 stays on the bench
  { left: 5, right: 3, lead: -1, spoke: 270, swing: 60, clicks: -1 }, // the 5 and the 3; the 4 stays
  { left: 4, right: 3, lead: 1, spoke: 90, swing: -55, clicks: 1 }, // the 4 and the 3; the 5 stays
];
const WEIGHTS: Record<number, string> = { 3: 'small weight', 4: 'middle weight', 5: 'big weight' };

interface Web { x: number; side: number; pegs: number[] }
const face = (w: Web) => w.x + (w.side * WEB_T) / 2;

/**
 * A version's shaft. Directions round it are angles in its own frame: the left pin at 0, the right pin at 90 or 270.
 * It is built turned by `A` so the two big-ends' combined weight hangs straight down, and `world` is a point of it
 * there; `spokeAt` is the red spoke's angle in its frame. Each pair of webs stands either side of its big-end; the
 * pegs are on the same webs at the same angles in every version.
 */
function shaftOf(v: Variant) {
  const A = 180 - (trig.atan2(v.lead * v.right, v.left) * 180) / Math.PI;
  const world = (t: number, r: number, x: number): Vec3 => [x, Y + r * trig.cos(rad(t + A)), Z + r * trig.sin(rad(t + A))];
  const webs: Web[] = [
    { x: XL - GAP(v.left) / 2 - WEB_T / 2, side: -1, pegs: [180, 270] },
    { x: XL + GAP(v.left) / 2 + WEB_T / 2, side: 1, pegs: [0, 90] },
    { x: XR - GAP(v.right) / 2 - WEB_T / 2, side: -1, pegs: [0, 90] },
    { x: XR + GAP(v.right) / 2 + WEB_T / 2, side: 1, pegs: [180, 270] },
  ];
  return { A, world, webs, spokeAt: v.spoke - A };
}

export default defineRoom<Variant>({
  id: 'balance-the-crankshaft',
  number: 93,
  title: 'Crankshaft and flywheel',
  group: 'Gears and cranks',
  abilities: ['quantitative-reasoning'],
  goal: "Turn the crankshaft until the flywheel's red spoke stands in its outline at the top.",
  notes: 'The barring crank turns the shaft a twelfth of a turn a click, but gently. The big-ends are iron, 1 kg a plate; so are the counterweights on the bench, which hang on the pegs on the webs.',
  palette: 'orchard',
  size: [6, 3, 5],
  spawn: { at: [-1.6, 1.0], look: [0.05, 0.85, -0.55] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => {
    const { world, webs } = shaftOf(v);
    const opposite = 180 + 90 * v.lead; // straight opposite the right pin
    // A counterweight goes on a peg tipped onto its side, lying along the shaft, as the peg's seat turns it.
    const onPeg = (w: Web): Vec3 => [0, 0, -90 * w.side];
    const rightWeb = opposite === 270 ? webs[0] : webs[2];
    return [
      { take: WEIGHTS[v.left] },
      { put: WEIGHTS[v.left], at: world(180, R, face(webs[0])), rot: onPeg(webs[0]) },
      { wait: 8 }, // the shaft swings round and settles
      { take: WEIGHTS[v.right] },
      // The right big-end has swung the shaft round, so the pegs opposite its pin now stand at the top: the one on
      // a web facing the near end.
      { put: WEIGHTS[v.right], at: world(opposite + v.swing, R, face(rightWeb)), rot: onPeg(rightWeb) },
      // A click at a time, each let settle: the weak crank gives up on a click made while the shaft still rocks back.
      ...Array.from({ length: Math.abs(v.clicks) }, (_, i): SolutionStep[] => [...(i > 0 ? [{ wait: 3 }] : []), { click: 'barring crank', times: Math.sign(v.clicks) }]).flat(),
    ];
  },
  build(r, v) {
    const { A, world, webs, spokeAt: SPOKE_AT } = shaftOf(v);

    // The bed and its two bearings, one fixed body the shaft turns in.
    const bedParts: PartDef[] = [part.box([2.0, 0.06, 0.6], { at: [-0.02, 0.03, Z] })];
    for (const x of BEARINGS) {
      bedParts.push(
        part.box([0.12, Y - 0.06 - 0.06, 0.22], { at: [x, (0.06 + Y - 0.06) / 2, Z] }),
        part.cylinder(0.07, 0.1, { at: [x, Y, Z], rot: alongX }),
        part.box([0.2, 0.03, 0.32], { at: [x, 0.075, Z] }),
      );
    }
    const bed = r.body({ name: 'bed', at: [0, 0, 0], fixed: true, parts: bedParts });

    // The crankshaft: journals, four webs with their pegs, and the flywheel's rim and five plain spokes.
    const shaftParts: PartDef[] = [];
    const rod = (x0: number, x1: number) => shaftParts.push(part.cylinder(0.035, x1 - x0, { at: [(x0 + x1) / 2, 0, 0], rot: alongX, color: STEEL }));
    rod(END, face(webs[0]));
    rod(face(webs[1]), face(webs[2]));
    rod(face(webs[3]), X_FW + 0.04);
    for (const w of webs) {
      // A web is a cross: four arms out to a boss at each end, the crank pin on one, pegs on two.
      shaftParts.push(part.cylinder(0.065, WEB_T, { at: [w.x, 0, 0], rot: alongX, color: PAINT }));
      for (const t of [0, 90, 180, 270]) {
        shaftParts.push(
          part.box([WEB_T, R, 0.07], { at: radial(t, R / 2, w.x), rot: [t, 0, 0], color: PAINT }),
          part.cylinder(BOSS, WEB_T, { at: radial(t, R, w.x), rot: alongX, color: PAINT }),
        );
      }
      for (const t of w.pegs) {
        const f = face(w);
        shaftParts.push(
          part.cylinder(0.02, 0.05, { at: radial(t, R, f + w.side * 0.025), rot: alongX, color: STEEL }),
          part.cylinder(0.027, 0.01, { at: radial(t, R, f + w.side * 0.05), rot: alongX, color: STEEL }),
        );
      }
    }
    const SEG = 18;
    for (let i = 0; i < SEG; i++) {
      const t = (360 * i) / SEG;
      shaftParts.push(part.box([0.05, 0.05, ((2 * Math.PI * FW_R) / SEG) * 1.04], { at: radial(t, FW_R, X_FW), rot: [t, 0, 0], color: PAINT }));
    }
    const spokeLen = SPOKE[1] - SPOKE[0], spokeMid = (SPOKE[0] + SPOKE[1]) / 2;
    for (let k = 1; k < 6; k++) {
      const t = SPOKE_AT + 60 * k;
      shaftParts.push(part.box([SPOKE_W, spokeLen, SPOKE_W], { at: radial(t, spokeMid, X_FW), rot: [t, 0, 0], color: PAINT }));
    }
    const shaftVolume = shaftParts.filter((p) => !p.visualOnly).reduce((s, p) => s + volume(p.shape), 0);
    const density = SHAFT_MASS / shaftVolume;
    const shaft = r.body({ name: 'crankshaft', at: [0, Y, Z], rot: [A, 0, 0], mass: SHAFT_MASS, role: 'worked', angularDamping: DAMP, parts: shaftParts });
    r.hinge(bed, shaft, {
      at: [0, Y, Z], axis: [1, 0, 0],
      stops: Array.from({ length: 2 * TURN + 1 }, (_, i) => rad((i - TURN) * STEP)), start: TURN,
      stiffness: 300, damping: 120, maxForce: TAU,
      handle: { name: 'barring crank', at: [END, 0, 0], normal: [-1, 0, 0], sign: -1 },
    });

    // The red spoke and the hub: welded on, as dense as the rest, so the six spokes balance.
    const redParts = [
      part.box([SPOKE_W, spokeLen, SPOKE_W], { color: RED }),
      part.cylinder(0.06, 0.08, { at: [0, -spokeMid, 0], rot: alongX, color: PAINT }),
    ];
    const redMass = density * redParts.reduce((s, p) => s + volume(p.shape), 0);
    const spoke = r.body({ name: 'red spoke', at: world(SPOKE_AT, spokeMid, X_FW), rot: [SPOKE_AT + A, 0, 0], mass: redMass, role: 'worked', parts: redParts });
    r.weld(shaft, spoke);

    // The big-ends: iron collars on the crank pins, a kilogram a plate.
    const bigEnd = (name: string, x: number, t: number, plates: number) => {
      const b = r.body({
        name, at: world(t, R, x), rot: [A + t, 0, 0], mass: plates, color: IRON, linearDamping: DAMP, angularDamping: DAMP,
        parts: [
          part.cylinder(0.03, GAP(plates), { rot: alongX, color: STEEL }),
          part.cylinder(PR, plates * PLATE, { rot: alongX }),
          ...seams(plates, -plates * PLATE / 2).map((p) => ({ ...p, at: [p.at[1], 0, 0] as Vec3, rot: alongX })),
        ],
      });
      r.weld(shaft, b);
    };
    bigEnd('left big-end', XL, 0, v.left);
    bigEnd('right big-end', XR, 90 * v.lead, v.right);

    // The counterweights on a bench by the near end: 3, 4 and 5 plates. Each goes down only on a peg or in a place on
    // the bench, never loose on the shaft, where it would be a counterweight of any size anywhere.
    const bench = r.body({
      name: 'bench', at: [BENCH[0], 0, BENCH[1]], fixed: true,
      parts: [
        part.box([0.9, 0.05, 0.45], { at: [0, 0.6, 0] }),
        ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => part.box([0.05, 0.575, 0.05], { at: [sx * 0.39, 0.2875, sz * 0.17] }))),
      ],
    });
    const weight = (name: string, plates: number, x: number) => {
      const at: Vec3 = [BENCH[0] + x, 0.625 + 0.002, BENCH[1]];
      const piece = r.body({
        name, at, mass: plates, carry: true, seatsOnly: true, color: IRON, friction: 0.8, linearDamping: DAMP, angularDamping: DAMP,
        parts: [
          part.cylinder(PR, plates * PLATE, { at: [0, (plates * PLATE) / 2, 0] }),
          ...seams(plates),
          part.cylinder(0.024, 0.003, { at: [0, plates * PLATE + 0.001, 0], color: SEAM, visualOnly: true }),
        ],
      });
      // A place on the bench is only a spot on its top, which shows no way round: it stands a counterweight flat
      // however it comes.
      r.seat({ name: `bench ${name}`, body: bench, at, holding: piece, orient: 'any' });
    };
    weight('small weight', 3, 0.27);
    weight('middle weight', 4, 0);
    weight('big weight', 5, -0.27);

    // A peg takes a counterweight, its back against the web, welded on.
    for (const w of webs) {
      for (const t of w.pegs) {
        r.seat({ name: `peg ${webs.indexOf(w)} ${t}`, body: shaft, at: world(t, R, face(w)), rot: [0, 0, -90 * w.side], attach: 'weld', radius: 0.1 });
      }
    }

    r.goal(r.outline(spoke, { at: [X_FW, Y + spokeMid, Z], rot: [0, 0, 0], angle: OUTLINE_ANGLE, horizontal: 0.04, vertical: 0.03, ghost: OUTLINE_GHOST }));
  },
});
