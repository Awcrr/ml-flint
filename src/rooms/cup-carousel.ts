//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cup carousel: a fairground stall, a round counter with a carousel of ten tin cups over it, a blue ball under one of
// them, a crank on the counter's front right and a plate let into the counter at the front. The goal: "Get the ball into
// the tray."
//
// The scene. A room 6 m by 6.4 m, the stall in its middle, the player starting in front of it and a little to the left,
// facing it. The counter is a wooden disc 1.68 m across, its top 84 cm up, on four legs. Over it turns the table: a hub on
// a collar that slides on the post in the counter's middle, with five red arms. From each arm's end a shaft hangs down to
// a bar, and each bar carries two tin cups, mouth down, one at either end, 34 cm apart, their rims 4 mm over the counter.
// Above the bars a brass sun gear, fixed to the collar (which slides but never turns), meshes with a planet gear on each
// bar's shaft. At rest each bar lies along its arm, so five cups stand on an outer ring (69 cm out) and five on an inner
// one (35 cm). Slot j is at bearing 72j degrees from the front, toward the crank's side; the cup at the front of the outer
// ring stands over the trap. The crank turns, through the gearbox under the counter, a quarter turn a click, and each
// quarter turn turns the table a tenth of a turn; the planets, rolling round the fixed sun (50 teeth to their 20), turn
// each bar a quarter turn the other way against its arm. So every second click the table has turned a fifth and every
// bar a half turn: each bar stands in the next slot with its two cups changed ends. At the start the carousel stands
// raised 9 cm, the ball in sight on the counter under its cup, the collar resting on a sleeve, the prop; over the crank's
// first 8 degrees the prop goes down and the collar comes down onto the counter after it, and since the collar's slide
// lets it go only down (a ratchet), nothing lifts the cups again until the reset. Further on, at about 31 degrees, the
// crank's arm knocks over a catch that lets the prop go. The ball rolls on the counter inside its
// cup, held by four walls hidden inside the drawn cup, within a centimetre of the cup's middle, wherever the cup goes.
// The trap: the plate at the front slides out toward the player (a click on its pull) and leaves a hole under the front
// outer cup; the ball, if it is there, drops through into a chute that runs it down into the tray in front of the counter.
// Sliding out, the plate's arm under the counter drives a bolt down into a slot of the crank's iron wheel, and the bolt
// stays down (a toggle): the crank turns no more until the reset, whether the ball came out or not.
//
// The crux: tracking a hidden object through displacements made by a mechanism. The ball's cup goes round
// with its bar, and each time the bar half turns the cup changes ends: the ball's bar comes to the front every five
// fifths (ten clicks), with the ball's cup at the outer end, over the trap, only every other time. The box: watch the
// ball's cup and pull the plate when it comes round. The trap: following the turn and forgetting the half
// turns, and pulling the plate when the ball's bar first comes round with the ball's cup at its inner end, so that the
// cup over the trap is its partner, empty, and the try is spent. In every variant the ball's bar first reaches the front
// with the ball's cup inner. The distractors: one cup, the outer cup of the bar that starts at slot
// 4 (front left), has a crease pressed into its side and its knob knocked askew, and is never the ball's nor on the ball's
// bar; and Shift on the crank, five clicks at once.
//
// Watching or working it out. A person sees each click's turn whole, about a second long, and can follow the ball's cup.
// An agent is sent frames at 0.3, 0.8 and 1.5 s while the room moves (src/play/agent.ts CADENCE), and gets three for a
// click, the bars a third, nine tenths and all of their quarter turn round (34, 89 and 90 degrees, so 34 and 55 degrees
// between frames, under the 90 at which a bar, alike end to end, would be ambiguous); seen from the spawn, or aimed at the
// crank's hub to click it, every cup is in the frame (scripts/agent-demo.mjs). So watching suffices, click by click, for
// an agent that keeps the ball's cup in mind through all ten cups moving at once. The frames of a Shift click come 0.5 to
// 1.4 s apart while the crank turns over 100 degrees a second, so the bars turn 56, 81, 115 and 161 degrees between them,
// and from the third on a bar's turn cannot be told from the opposite one: the crossings' order is lost, which is the
// distractor. Working it out is surer and short: the ball's cup goes one slot on and changes ends every two clicks, so it
// stands over the trap when its slot has come round to the front at the outer end.
//
// The measure: one try. A player who tracks pulls the plate once, at the right click; one who follows only the turn
// spends the try five fifths early and must start again. The answer is the crank's 14th, 16th or 18th click.
//
// Variants: where the ball starts (slot and end), so the click at which its cup first stands over the trap differs:
//   v0  slot 2, outer: its bar comes round at 3 fifths with the ball's cup inner; over the trap at 8 fifths (16 clicks)
//   v1  slot 3, inner: round at 2 fifths, inner; over the trap at 7 fifths (14 clicks)
//   v2  slot 1, inner: round at 4 fifths, inner; over the trap at 9 fifths (18 clicks)
// The machine, the goal, the dented cup and the counts (ten cups, one ball) are the same in all three. A variant is told
// apart by looking, at the start, where the ball sits. No variant's solution opens another: at the others' clicks the
// ball's cup is elsewhere, and the plate's first pull locks the crank. The answers are a fifth apart, so one variant's
// answer a fifth late or early is another's; a near miss costs the try.
//
// Choices:
// 1) Ten cups on five bars, every bar half turning each fifth, instead of five cups of which a cam crosses two. A cup's
//    place must follow from the crank's turn by parts that drive it at every instant, so that a Shift click or a burst
//    of clicks plays the same crossings faster: the core's couplings are linear, and a cam that crossed only the two
//    cups at one place would have to hand them between slots (contacts that a fast crank throws loose) or step them
//    through stop tables (`with`), which go straight from where they are to five clicks on, through each other. A
//    planetary carousel, a teacup ride, does it with gears: cups never leave their bars, bars never collide, and every
//    fifth each bar's two cups cross past each other round its pivot. The swap that carries the ball's cup where
//    turning alone would not is the half turn.
// 2) Two clicks a fifth, a quarter turn of the bars a click. It halves what a frame must follow.
// 3) The trap is a plate that slides out from under the front cup, not a lever lifting it: a lifted cup would have to
//    let the ball out of a pocket only at the front, and at the start, raised, keep it in. Pulled, the plate shows
//    nothing: the ball drops or does not.
// 4) The pawl is a bolt the plate drives into the crank's wheel, and it drops whether the ball came out or not: it
//    costs only an empty try, since a full one is the solve. The plate goes out only with a slot under the bolt, the
//    crank at one of its stops. Pulled while the crank turns, it waits, its wedge holding the bolt on the wheel's rim,
//    until a slot comes under the bolt, and the crank locks at that stop; if none comes within half a second it goes back
//    shut. So no plate is ever out with the crank free, which would let the carousel run every cup over the hole.
// 5) The first click lowers the cups and turns the table too (a tenth): the lowering is done in the crank's first 8
//    degrees, while the ball's cup moves under 2 cm, and the collar's ratchet makes it for good from its first moment,
//    so that turning the crank back never raises the cups again over a ball that has moved (see below).
//
// How it works. The crank is a clicked hinge with 61 stops a quarter turn apart (thirty fifths, three
// times round the cycle of ten), heavy and damped (angular damping 100, motor 1 N m), so a click takes about a second
// whatever the crank was asked; its counterweight balances its arm. The table is a follower of the crank (`couple`, 0.4),
// each bar a follower of the table (-2.5: the sun's teeth over a planet's); the gears are drawn. The collar's slide is a
// ratchet, letting it only down; under it the prop's slide is a follower of the crank (down 11 cm over 8 degrees, past the
// collar's 9, so the two part) through a clutch on the catch, a toggle with no handle: knocked over at about 31 degrees,
// it lets the prop go for good. A click turned back before that brings the prop up under the collar, which stays where
// its ratchet holds it, down or nearly (1.4 cm short at most, the rims still under the ball's top), until the next click
// lets it the rest of the way. The trap
// is a clicked slide of 30 N; its arm's wedge pushes the bolt, a toggle slide, past halfway, and the toggle takes it on
// down into a straight-sided slot. The bolt's toggle motor holds it up without touching anything: resting on the trap's
// arm it would rattle and the room never come to rest. At 400 N the plate would force its wedge past a bolt held up on
// the rim, and radial notches, narrowing with depth, would wedge the bolt back out when the crank pushed: both leave
// the hole open with the crank free. The cups are drawn whole and hold the ball with four hidden walls: round staves
// would cost the engine three times as much while the carousel turns. The counter's top is three convex hulls round the
// plate's slot.
//
// Measured: a click turns the crank 34 degrees in 0.3 s and 89 in 0.8 s and is at rest
// by about 2.5 s (the first, which knocks the catch, a little later); a Shift click in about 6 s. The ball keeps within
// 1.1 cm of its cup's middle through every click, Shift clicks and the first included, and comes back where it was when
// the crank is turned back. Pulled at the answer, the plate drops the ball, which reaches the tray and holds the goal in
// 2.4 s; pulled at a half stop, or at another stop, nothing falls; either way the bolt is down and the crank turns no
// further. Pulled 0.1, 0.3 and 0.6 s into a click, the plate waits and goes out as the crank reaches the click's stop,
// locking it there. A step costs about 35 ms a simulated second at rest and 50 while the carousel turns. The ball shows
// under its raised cup from the spawn in every variant, in an agent's frames (from (0, 2.4) slot 1's inner cup would
// hide v0's).
//
// Known:
// - A plate pulled while the crank turns waits for the next stop and locks the crank there (see 4): it is the same as
//   pulling it at that stop.
// - Every click moves every cup, so how many frames an agent is sent says nothing of where the ball is.
// - The hint lights the crank, then the plate, as hints do.
// - After a wrong pull the crank is locked till the reset, and the bolt down is the only sign of it: the bolt has an
//   `astray` of 1.5 cm (BOLT_ASTRAY), about half its drop, so a hint says to hold R.
//
// After a wrong pull the crank stays locked
// whatever is done. Once the cups are down
// no frame shows the ball, and every bar lags its stop alike, whichever carries it. The plate never opens with the
// crank free. At v1's stops 15 and 16 the hint says "Right-click 10 times", the long way back, since the bars look the
// same end for end, and it still leads to the answer. The collar rests on the prop and its slide is a ratchet, so no
// click lifts it: turned back 0.02 to 0.3 s into the first click, before the catch goes over (at about 31 degrees), the
// cups stay down or within 1.4 cm of it, the ball moves at most 1.1 cm inside its cup, and each variant's solution
// played after still opens it. (A collar driven by the crank would rise again about 8.5 cm and leave the ball on the
// counter outside its cup.)

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef } from '../core/types.ts';

const ROOM_WIDTH = 6, ROOM_DEPTH = 6.4, CEILING = 3.2;
const DEG = Math.PI / 180;

// The counter: a round wooden top on four legs, the front (+z) toward the player.
const COUNTER_RADIUS = 0.84, COUNTER_TOP = 0.84, COUNTER_THICK = 0.04;
const COUNTER_BOTTOM = COUNTER_TOP - COUNTER_THICK;

// The carousel. Five bars hang from the arms of a turning table (the spider) over the counter, each carrying two tin
// cups, one at either end, mouth down. At rest each bar lies along its arm, so five cups stand on an outer ring and
// five on an inner one. Slot j is at bearing j * 72 degrees from the front, toward +x.
const SLOTS = 5;
const SLOT_ANGLE = (2 * Math.PI) / SLOTS;
/** The bars' pivots stand this far from the middle; each bar's cups stand this far either side of its pivot. */
const PIVOT_RADIUS = 0.52, HALF_BAR = 0.17;
const OUTER = PIVOT_RADIUS + HALF_BAR, INNER = PIVOT_RADIUS - HALF_BAR;
// A cup: drawn as a tin cylinder, its rim a few millimetres over the counter, so a ball under it rolls with it.
const CUP_RADIUS = 0.07, CUP_WALL = 0.008, CUP_HEIGHT = 0.12, CUP_GAP = 0.004;
/** Half the width of the square the cup's hidden walls close round a ball. */
const CUP_INSIDE = 0.038;
/** How far the carousel stands raised at the start, the ball in sight under its cup. */
const RAISE = 0.09;
// Heights with the carousel let down; it is built raised, RAISE higher.
const CUP_RIM = COUNTER_TOP + CUP_GAP;
const BEAM_THICK = 0.024, BEAM_WIDTH = 0.04;
const BEAM_Y = CUP_RIM + CUP_HEIGHT + BEAM_THICK / 2;
const GEAR_Y = 1.36, GEAR_THICK = 0.022;
const ARM_Y = 1.44, ARM_THICK = 0.03;
// The gears: a sun gear fixed on the collar, which slides but never turns, and a planet on each bar's shaft. A planet
// rolling round the sun turns, against the table, the sun's radius over its own for each turn of the table: 2.5, so a
// bar makes half a turn against its arm while the table turns a fifth.
const PLANET_RADIUS = PIVOT_RADIUS / 3.5, SUN_RADIUS = PIVOT_RADIUS - PIVOT_RADIUS / 3.5;
const PLANET_TEETH = 20, SUN_TEETH = 50;
const BAR_RATIO = -SUN_RADIUS / PLANET_RADIUS;

// The crank: on the counter's front right, its shaft along z, a quarter turn a click. Through the gearbox under the
// counter each quarter turn turns the table a tenth of a turn.
const CRANK_X = 0.3, CRANK_Y = 0.6, CRANK_FRONT = 1.03;
const CRANK_STEP = Math.PI / 2;
const TABLE_RATIO = (SLOT_ANGLE / 2) / CRANK_STEP;
/** Thirty fifths of a turn of the table, three times round the cycle of ten. */
const CRANK_STOPS = 60;
const CRANK_ARM = 0.13;
/** The crank's wheel: an iron wheel with a straight-sided slot at each quarter, under the bolt. */
const WHEEL_RADIUS = 0.06, WHEEL_THICK = 0.02, WHEEL_Z = 0.815, NOTCH_WIDTH = 0.016;
/** Over the crank's first few degrees the carousel comes down, all the way by LOWER_BY. */
const LOWER_BY = 8 * DEG;

// The trap: a plate let into the counter flush with its top, under the front outer cup, that slides out toward the
// player and leaves a hole the ball falls through, into the chute and down to the tray.
const TRAP_WIDTH = 0.128, TRAP_INNER = OUTER - 0.06, TRAP_LENGTH = 0.2, TRAP_TRAVEL = 0.13;
const NOTCH_HALF = TRAP_WIDTH / 2 + 0.001;
/**
 * The trap's arm runs under the counter to over the crank's wheel, where a wedge under its end, as the trap slides out,
 * pushes the bolt down into the wheel's slot. The bolt is a toggle: pushed past halfway it goes on down and stays.
 */
const TRAP_ARM_Y = 0.75, TRAP_ARM_THICK = 0.012, TRAP_ARM_DEPTH = 0.07;
const BOLT_SIZE = 0.012, BOLT_LENGTH = 0.06, BOLT_DROP = 0.035, BOLT_CLEAR = 0.012;
/** How far the bolt may stand from where the solution has it before a hint says to hold R: about half its drop. */
const BOLT_ASTRAY = 0.015;
const BOLT_BOTTOM = CRANK_Y + WHEEL_RADIUS + BOLT_CLEAR, BOLT_TOP = BOLT_BOTTOM + BOLT_LENGTH;

const BALL_RADIUS = 0.03, BALL_MASS = 0.08;

const BALL_BLUE = '#2f72d6', TIN = '#b9bdc3', DENTED = '#aeb2b8', WOOD = '#c99e78', BRASS = '#c9a646', IRON = '#5e6166', PAINT = 0;

interface Variant {
  /** The slot the ball's bar starts in. */
  ballBar: number;
  /** Whether the ball starts under that bar's inner cup. */
  inner: boolean;
  /** How many fifths the table turns before the ball's cup first stands at the front, over the trap. */
  steps: number;
}

/** The fifths of a turn after which the ball's cup stands over the trap, worked out from where it starts. */
function frontAt({ ballBar, inner }: { ballBar: number; inner: boolean }): number {
  for (let steps = 1; steps <= 2 * SLOTS; steps++) {
    const slot = (ballBar + steps) % SLOTS;
    const outer = (Number(inner) + steps) % 2 === 0;
    if (slot === 0 && outer) return steps;
  }
  throw new Error('never at the front');
}

const VARIANTS: readonly Variant[] = [
  { ballBar: 2, inner: false, steps: 8 },
  { ballBar: 3, inner: true, steps: 7 },
  { ballBar: 1, inner: true, steps: 9 },
];
for (const variant of VARIANTS) {
  if (frontAt(variant) !== variant.steps) throw new Error(`cup-carousel: a variant's steps are ${frontAt(variant)}, not ${variant.steps}`);
}

/** Where a slot's pivot stands, at bearing `angle` from the front. */
const bearing = ({ angle, radius }: { angle: number; radius: number }): [number, number] =>
  [radius * trig.sin(angle), radius * trig.cos(angle)];

/** A convex polygon (x, z) cut by the half plane a·x + b·z <= c (Sutherland and Hodgman). */
function clipPolygon({ polygon, a, b, c }: { polygon: [number, number][]; a: number; b: number; c: number }): [number, number][] {
  const out: [number, number][] = [];
  const inside = (p: [number, number]) => a * p[0] + b * p[1] <= c + 1e-12;
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i], q = polygon[(i + 1) % polygon.length];
    if (inside(p)) out.push(p);
    if (inside(p) !== inside(q)) {
      const t = (c - a * p[0] - b * p[1]) / (a * (q[0] - p[0]) + b * (q[1] - p[1]));
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  // Points closer than a centimetre would make a sliver of a face.
  return out.filter((p, i) => {
    const q = out[(i + 1) % out.length];
    return trig.hypot(p[0] - q[0], p[1] - q[1]) > 0.01;
  });
}

/** A slab with a polygon outline (x, z), from y0 to y1, as a hull. */
const slab = ({ polygon, y0, y1, color }: { polygon: [number, number][]; y0: number; y1: number; color?: string | number }): PartDef =>
  part.hull([...polygon.map(([x, z]): Vec3 => [x, y0, z]), ...polygon.map(([x, z]): Vec3 => [x, y1, z])], { color });

/**
 * A cup's parts, its rim's middle at `at` in the bar's frame. It is drawn whole, a tin cylinder with a knob on top; what
 * holds a ball is four walls hidden inside it, a square that keeps the ball within 8 mm of the cup's middle. (Staves
 * round would cost the engine three times as much while the carousel turns.) A dented cup has a crease
 * pressed into its side and its knob knocked askew.
 */
function cupParts({ at, dented }: { at: Vec3; dented: boolean }): PartDef[] {
  const half = CUP_INSIDE + CUP_WALL / 2;
  const walls = [0, 90, 180, 270].map((degrees) => {
    const angle = degrees * DEG;
    return part.box([2 * half + CUP_WALL, CUP_HEIGHT - 0.01, CUP_WALL], {
      at: [at[0] + half * trig.sin(angle), at[1] + (CUP_HEIGHT - 0.01) / 2, at[2] + half * trig.cos(angle)], rot: [0, degrees, 0], color: TIN,
    });
  });
  const colour = dented ? DENTED : TIN;
  // The crease: two dark plates standing a little proud of the cup's side, askew, toward the bar's outer end and to one side.
  const crease = (height: number, size: Vec3, roll: number): PartDef => part.box(size, {
    at: [at[0] + trig.sin(35 * DEG) * (CUP_RADIUS - 0.004), at[1] + height, at[2] + trig.cos(35 * DEG) * (CUP_RADIUS - 0.004)],
    rot: [8, 35, roll], color: '#7b8087', visualOnly: true,
  });
  return [
    ...walls,
    part.cylinder(CUP_RADIUS, CUP_HEIGHT, { at: [at[0], at[1] + CUP_HEIGHT / 2, at[2]], color: colour, visualOnly: true }),
    part.cylinder(CUP_RADIUS + 0.004, 0.008, { at: [at[0], at[1] + 0.004, at[2]], color: colour, visualOnly: true }),
    part.cylinder(0.018, 0.02, { at: [at[0], at[1] + CUP_HEIGHT + 0.01, at[2]], color: IRON, rot: dented ? [14, 0, 0] : [0, 0, 0] }),
    ...(dented ? [crease(0.075, [0.05, 0.05, 0.016], 18), crease(0.04, [0.04, 0.012, 0.016], -20)] : []),
  ];
}

export default defineRoom<Variant>({
  id: 'cup-carousel',
  number: 293,
  title: 'Cup carousel',
  group: 'Gears and cranks',
  abilities: ['memory', 'spatial-cognition'],
  goal: 'Get the ball into the tray.',
  notes: 'Each quarter turn of the crank turns the table a tenth of a turn, and the gears turn each bar a quarter turn the other '
    + 'way against its arm; the first quarter turn also lets the carousel down onto the counter, for good. The plate at the '
    + 'front of the counter slides out from under the cup standing over it; once it is out, a bolt drops into the crank\'s wheel '
    + 'and holds the crank until the room is started again.',
  palette: 'sherbet',
  size: [ROOM_WIDTH, CEILING, ROOM_DEPTH],
  spawn: { at: [-0.4, 2.2], look: [0, 0.88, 0] },
  variants: VARIANTS,
  solution: (v) => [{ click: 'crank', times: 2 * v.steps }, { click: 'trap', times: 1 }],
  build(r, v) {
    // The counter's top, cut round the trap's slot: three convex pieces, behind the slot and either side of it.
    const circle: [number, number][] = Array.from({ length: 48 }, (_, index) => {
      const angle = (index / 48) * 2 * Math.PI;
      return [COUNTER_RADIUS * trig.sin(angle), COUNTER_RADIUS * trig.cos(angle)];
    });
    const behind = clipPolygon({ polygon: circle, a: 0, b: 1, c: TRAP_INNER });
    const front = clipPolygon({ polygon: circle, a: 0, b: -1, c: -TRAP_INNER });
    const left = clipPolygon({ polygon: front, a: 1, b: 0, c: -NOTCH_HALF });
    const right = clipPolygon({ polygon: front, a: -1, b: 0, c: -NOTCH_HALF });
    const legs = [45, 135, 225, 315].map((degrees) => {
      const [x, z] = bearing({ angle: degrees * DEG, radius: 0.6 });
      return part.box([0.05, COUNTER_BOTTOM, 0.05], { at: [x, COUNTER_BOTTOM / 2, z] });
    });
    const counter = r.body({
      name: 'counter', at: [0, 0, 0], fixed: true, role: 'fixed', friction: 0.4,
      parts: [
        ...[behind, left, right].map((polygon) => slab({ polygon, y0: COUNTER_BOTTOM, y1: COUNTER_TOP, color: WOOD })),
        ...legs,
        // The gearbox under the counter, which the crank's shaft goes into and the carousel's drive comes up out of.
        part.box([0.34, 0.24, 0.34], { at: [0.12, 0.6, 0.12], visualOnly: true, color: IRON }),
      ],
    });
    // The post the collar slides on, drawn only: the slide holds the collar.
    const post = r.body({ name: 'post', at: [0, 0, 0], fixed: true, role: 'fixed',
      parts: [part.cylinder(0.03, 0.9, { at: [0, COUNTER_TOP + 0.45, 0], visualOnly: true, color: IRON })] });

    // The collar, with the sun gear, slides on the post; built raised.
    const collar = r.body({
      name: 'collar', at: [0, GEAR_Y + RAISE, 0], mass: 8, role: 'worked',
      parts: [
        part.cylinder(0.055, 0.12, { at: [0, 0.03, 0], color: IRON }),
        part.gear(SUN_RADIUS, GEAR_THICK, SUN_TEETH, { visualOnly: true, color: BRASS }),
        part.cylinder(SUN_RADIUS * 0.7, 0.008, { visualOnly: true, color: BRASS }),
      ],
    });
    // The collar's slide lets it go only down: a ratchet. It rests at the start on the prop, a sleeve under it on the post,
    // which the crank's first degrees let down; the collar comes down on it, and nothing can lift it again. (Driven itself,
    // the collar would go back up with the crank turned back before the catch is knocked over, and leave the ball out
    // on the counter.)
    r.slide(post, collar, {
      name: 'lift', at: [0, GEAR_Y + RAISE, 0], axis: [0, 1, 0], limits: [-RAISE, 0], friction: 0.5,
      ratchet: { dir: -1 }, stiffness: 40000, damping: 1500, maxForce: 3000,
    });
    const propTop = GEAR_Y - 0.03 + RAISE;
    const prop = r.body({
      name: 'prop', at: [0, propTop - 0.0605, 0], mass: 4, role: 'worked', color: IRON,
      parts: [part.cylinder(0.05, 0.12)],
    });
    const propSlide = r.slide(post, prop, {
      name: 'prop slide', at: [0, propTop - 0.0605, 0], axis: [0, 1, 0], limits: [-RAISE - 0.02, 0], friction: 0.5,
      stiffness: 40000, damping: 1500, maxForce: 800,
    });

    // The table: a hub on the collar and five arms out to the bars' pivots.
    const spider = r.body({
      name: 'table', at: [0, ARM_Y + RAISE, 0], mass: 8, role: 'worked', color: PAINT,
      parts: [
        part.cylinder(0.075, 0.07, { at: [0, 0.005, 0] }),
        ...Array.from({ length: SLOTS }, (_, slot) => {
          const angle = slot * SLOT_ANGLE;
          const [x, z] = bearing({ angle, radius: PIVOT_RADIUS / 2 + 0.03 });
          return part.box([0.045, ARM_THICK, PIVOT_RADIUS - 0.06], { at: [x, 0, z], rot: [0, (angle * 180) / Math.PI, 0] });
        }),
        ...Array.from({ length: SLOTS }, (_, slot) => {
          const [x, z] = bearing({ angle: slot * SLOT_ANGLE, radius: PIVOT_RADIUS });
          return part.cylinder(0.032, 0.05, { at: [x, 0, z] });
        }),
      ],
    });
    const table = r.hinge(collar, spider, { name: 'table hinge', at: [0, ARM_Y + RAISE, 0], axis: [0, 1, 0], stiffness: 3000, damping: 120, maxForce: 300 });

    // The bars, each with its planet gear, its shaft and its two cups.
    const bars = Array.from({ length: SLOTS }, (_, slot) => {
      const angle = slot * SLOT_ANGLE;
      const [x, z] = bearing({ angle, radius: PIVOT_RADIUS });
      const shaftBottom = BEAM_Y - BEAM_THICK / 2, shaftTop = ARM_Y - ARM_THICK / 2;
      const bar = r.body({
        name: `bar ${slot + 1}`, at: [x, BEAM_Y + RAISE, z], rot: [0, (angle * 180) / Math.PI, 0], mass: 0.6, role: 'worked',
        parts: [
          part.box([BEAM_WIDTH, BEAM_THICK, 2 * HALF_BAR + 0.06], { color: PAINT }),
          part.cylinder(0.012, shaftTop - shaftBottom, { at: [0, (shaftTop + shaftBottom) / 2 - BEAM_Y, 0], color: IRON }),
          part.cylinder(0.03, 0.03, { at: [0, GEAR_Y - BEAM_Y, 0], color: BRASS }),
          part.gear(PLANET_RADIUS, GEAR_THICK, PLANET_TEETH, { at: [0, GEAR_Y - BEAM_Y, 0], rot: [0, 180 / PLANET_TEETH, 0], visualOnly: true, color: BRASS }),
          ...cupParts({ at: [0, CUP_RIM - BEAM_Y, HALF_BAR], dented: slot === 4 }),
          ...cupParts({ at: [0, CUP_RIM - BEAM_Y, -HALF_BAR], dented: false }),
        ],
      });
      return r.hinge(spider, bar, { name: `bar ${slot + 1} hinge`, at: [x, ARM_Y + RAISE, z], axis: [0, 1, 0], stiffness: 2000, damping: 60, maxForce: 80 });
    });
    for (const barHinge of bars) r.couple(table, barHinge, BAR_RATIO);

    // The ball, centred under its cup.
    const [ballX, ballZ] = bearing({ angle: v.ballBar * SLOT_ANGLE, radius: v.inner ? INNER : OUTER });
    const ball = r.ball({ name: 'ball', at: [ballX, COUNTER_TOP + BALL_RADIUS + 0.0005, ballZ], radius: BALL_RADIUS, mass: BALL_MASS,
      color: BALL_BLUE, friction: 0.5, restitution: 0.1, angularDamping: 10, linearDamping: 1 });
    void ball;

    // The crank: a shaft along z with the iron wheel and the arm and grip in front. The wheel is four sectors with a slot
    // between each two, its sides parallel, so the crank's push on a bolt in it is square to the bolt and never lifts it
    // (radial notches, narrowing with depth, would wedge the bolt up and out).
    const sector = (start: number): PartDef => {
      const points: Vec3[] = [];
      const rimAngle = trig.asin(NOTCH_WIDTH / 2 / WHEEL_RADIUS);
      const from = start + rimAngle, to = start + Math.PI / 2 - rimAngle;
      const arc = (radius: number, a: number): [number, number] => [-radius * trig.sin(a), radius * trig.cos(a)];
      const steps = 8;
      for (let k = 0; k <= steps; k++) {
        const [px, py] = arc(WHEEL_RADIUS, from + ((to - from) * k) / steps);
        points.push([px, py, -WHEEL_THICK / 2], [px, py, WHEEL_THICK / 2]);
      }
      // Where the two slots' sides meet, on the sector's middle line.
      const [ix, iy] = arc(NOTCH_WIDTH / 2 / trig.sin(Math.PI / 4), start + Math.PI / 4);
      points.push([ix, iy, -WHEEL_THICK / 2], [ix, iy, WHEEL_THICK / 2]);
      return part.hull(points.map(([px, py, pz]): Vec3 => [px, py, pz + WHEEL_Z - CRANK_FRONT]), { color: IRON });
    };
    const crankBody = r.body({
      name: 'crank', at: [CRANK_X, CRANK_Y, CRANK_FRONT], mass: 6, role: 'worked', angularDamping: 100, friction: 0.05,
      parts: [
        part.cylinder(0.015, CRANK_FRONT - 0.42, { at: [0, 0, -(CRANK_FRONT - 0.42) / 2], rot: [90, 0, 0], color: IRON }),
        ...[0, 1, 2, 3].map((quarter) => sector(quarter * Math.PI / 2)),
        part.box([0.03, CRANK_ARM + 0.02, 0.016], { at: [0, CRANK_ARM / 2, 0], color: PAINT }),
        // The counterweight behind the arm, as heavy about the shaft as the arm, so the crank rests wherever it is turned.
        part.box([0.05, 0.05, 0.03 * (CRANK_ARM + 0.02) * 0.016 * (CRANK_ARM / 2) / (0.05 * 0.05 * 0.07)], { at: [0, -0.07, -0.03], color: IRON }),
      ],
    });
    const crankStops = Array.from({ length: CRANK_STOPS + 1 }, (_, k) => k * CRANK_STEP);
    const crank = r.hinge(counter, crankBody, {
      name: 'crank hinge', at: [CRANK_X, CRANK_Y, CRANK_FRONT], axis: [0, 0, 1], stops: crankStops, start: 0,
      stiffness: 120, damping: 4, maxForce: 1.0,
      handle: { name: 'crank', at: [0, CRANK_ARM, 0.08], normal: [0, 0, 1] },
    });
    r.couple(crank, table, TABLE_RATIO);

    // The catch the crank's arm knocks over on its first quarter turn, which lets the prop go for good.
    const catchPivot: Vec3 = [CRANK_X - 0.07, CRANK_Y + CRANK_ARM + 0.035, CRANK_FRONT];
    const catchBody = r.body({
      name: 'catch', at: catchPivot, mass: 0.05, role: 'worked', color: IRON,
      parts: [
        part.cylinder(0.008, 0.02, { rot: [90, 0, 0] }),
        part.box([0.012, 0.075, 0.012], { at: [0.012, -0.035, 0], rot: [0, 0, 20] }),
      ],
    });
    const knock = r.hinge(counter, catchBody, {
      name: 'catch hinge', at: catchPivot, axis: [0, 0, 1], stops: [0, -1.4], start: 0, toggle: true,
      stiffness: 2, damping: 0.2, maxForce: 0.1, handle: false,
    });
    r.couple(crank, propSlide, -(RAISE + 0.02) / LOWER_BY, 0, { clutch: { joint: knock, engaged: 0 } });

    // The trap plate, its arm under the counter reaching over the crank's wheel, with the wedge under its end.
    const trapZ = TRAP_INNER + TRAP_LENGTH / 2, trapY = COUNTER_TOP - COUNTER_THICK / 2;
    // At rest the wedge's front stands just behind the bolt; its underside falls from over the bolt's head to below it.
    const wedgeFront = WHEEL_Z - BOLT_SIZE / 2 - 0.004, wedgeBack = wedgeFront - 0.07;
    const wedgeHigh = BOLT_TOP + 0.008, wedgeLow = BOLT_TOP - 0.7 * BOLT_DROP, armBottom = TRAP_ARM_Y - TRAP_ARM_THICK / 2;
    const wedge: Vec3[] = [
      [CRANK_X - 0.02, armBottom, wedgeFront], [CRANK_X + 0.02, armBottom, wedgeFront],
      [CRANK_X - 0.02, wedgeHigh, wedgeFront], [CRANK_X + 0.02, wedgeHigh, wedgeFront],
      [CRANK_X - 0.02, wedgeLow, wedgeFront - 0.035], [CRANK_X + 0.02, wedgeLow, wedgeFront - 0.035],
      [CRANK_X - 0.02, wedgeLow, wedgeBack], [CRANK_X + 0.02, wedgeLow, wedgeBack],
      [CRANK_X - 0.02, armBottom, wedgeBack], [CRANK_X + 0.02, armBottom, wedgeBack],
    ].map(([x, y, z]): Vec3 => [x, y - trapY, z - trapZ]);
    const armZ = (wedgeFront + wedgeBack) / 2;
    const trap = r.body({
      name: 'trap', at: [0, trapY, trapZ], mass: 0.6, role: 'worked', color: WOOD,
      parts: [
        part.box([TRAP_WIDTH, COUNTER_THICK, TRAP_LENGTH]),
        // A bracket under the plate out past its side, a strut down, and the arm across to over the crank's wheel.
        part.box([0.07, 0.012, TRAP_ARM_DEPTH], { at: [0.075, -COUNTER_THICK / 2 - 0.007, armZ - trapZ], color: IRON }),
        part.box([0.014, COUNTER_BOTTOM - 0.013 - TRAP_ARM_Y, TRAP_ARM_DEPTH], { at: [0.103, (COUNTER_BOTTOM - 0.013 + TRAP_ARM_Y) / 2 - trapY, armZ - trapZ], color: IRON }),
        part.box([CRANK_X + 0.02 - 0.096, TRAP_ARM_THICK, TRAP_ARM_DEPTH], { at: [(CRANK_X + 0.02 + 0.096) / 2, TRAP_ARM_Y - trapY, armZ - trapZ], color: IRON }),
        part.hull(wedge, { color: IRON }),
      ],
    });
    // Weak enough that the wedge cannot force the bolt past the wheel's rim: with no notch under the bolt the plate stalls
    // early in its travel and goes back shut (at 400 N a plate pulled while the crank turns goes on out past a bolt
    // held up on the rim, and leaves the hole open with the crank free).
    r.slide(counter, trap, {
      name: 'trap slide', at: [0, trapY, trapZ], axis: [0, 0, 1], stops: [0, TRAP_TRAVEL], start: 0, maxForce: 30,
      handle: { name: 'trap', at: [0, 0, TRAP_LENGTH / 2], normal: [0, 0, 1], look: 'slide' },
    });
    const boltAt: Vec3 = [CRANK_X, (BOLT_BOTTOM + BOLT_TOP) / 2, WHEEL_Z];
    // Dropped, only the reset lifts it: a hint takes it for gone astray, and says to hold R, once it stands further than
    // BOLT_ASTRAY from where the solution has it (see the header).
    const bolt = r.body({
      name: 'bolt', at: boltAt, mass: 0.6, role: 'worked', color: IRON, friction: 0.05, astray: BOLT_ASTRAY,
      parts: [part.box([BOLT_SIZE, BOLT_LENGTH, BOLT_SIZE]), part.box([0.024, 0.008, 0.024], { at: [0, BOLT_LENGTH / 2 - 0.004, 0] })],
    });
    // The bolt's guide, hung from the counter: drawn only.
    r.body({ name: 'bolt guide', at: [CRANK_X, BOLT_BOTTOM + 0.02, WHEEL_Z], fixed: true, role: 'fixed', color: IRON,
      parts: [part.box([0.03, 0.006, 0.03], { visualOnly: true })] });
    r.slide(counter, bolt, {
      name: 'bolt slide', at: boltAt, axis: [0, 1, 0], stops: [0, -BOLT_DROP], start: 0, toggle: true,
      stiffness: 3000, damping: 60, maxForce: 15, handle: false,
    });

    // The chute from under the trap down to the tray in front of the counter.
    const chuteTop: Vec3 = [0, 0.73, TRAP_INNER - 0.02], chuteEnd: Vec3 = [0, 0.43, 1.22];
    const chuteLength = trig.hypot(chuteEnd[1] - chuteTop[1], chuteEnd[2] - chuteTop[2]);
    const chuteTilt = (trig.atan2(chuteTop[1] - chuteEnd[1], chuteEnd[2] - chuteTop[2]) * 180) / Math.PI;
    const chuteMiddle: Vec3 = [0, (chuteTop[1] + chuteEnd[1]) / 2, (chuteTop[2] + chuteEnd[2]) / 2];
    r.body({
      name: 'chute', at: chuteMiddle, rot: [chuteTilt, 0, 0], fixed: true, role: 'fixed', color: WOOD,
      parts: [
        part.box([0.15, 0.012, chuteLength]),
        part.box([0.012, 0.06, chuteLength], { at: [0.081, 0.03, 0] }),
        part.box([0.012, 0.06, chuteLength], { at: [-0.081, 0.03, 0] }),
      ],
    });
    // A funnel's walls under the hole, so the ball falling through finds the chute; low enough for the trap's bracket.
    r.body({
      name: 'funnel', at: [0, 0.745, OUTER], fixed: true, role: 'fixed', color: WOOD,
      parts: [
        part.box([0.012, 0.08, 0.16], { at: [0.081, 0, 0] }),
        part.box([0.012, 0.08, 0.16], { at: [-0.081, 0, 0] }),
        part.box([0.15, 0.08, 0.012], { at: [0, 0, -0.08] }),
      ],
    });
    // The tray, on a post in front of the counter.
    const trayAt: Vec3 = [0, 0.33, 1.38];
    r.body({
      name: 'tray', at: trayAt, fixed: true, role: 'cargo', color: 1,
      parts: [
        part.box([0.34, 0.02, 0.34]),
        part.box([0.34, 0.06, 0.012], { at: [0, 0.03, 0.17] }),
        part.box([0.34, 0.06, 0.012], { at: [0, 0.03, -0.17] }),
        part.box([0.012, 0.06, 0.34], { at: [0.17, 0.03, 0] }),
        part.box([0.012, 0.06, 0.34], { at: [-0.17, 0.03, 0] }),
        part.box([0.04, trayAt[1] - 0.02, 0.04], { at: [0, -(trayAt[1] - 0.02) / 2 - 0.01, 0], color: WOOD }),
        part.box([0.3, 0.02, 0.3], { at: [0, -trayAt[1] + 0.01, 0], color: WOOD }),
      ],
    });
    const inTray = r.zone({ name: 'in the tray', at: [0, trayAt[1] + 0.04, trayAt[2]], size: [0.32, 0.06, 0.32], look: 'none' });
    r.goal(inTray.holds(ball));
  },
});

