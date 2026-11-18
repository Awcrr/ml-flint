//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gate latch: a garden gate in a waist-high wall, a spring latch on its free stile, and an oak tongue for the latch,
// bevelled across one side of its tip, that goes into the latch box any of four ways round.
//
// The wall runs across the garden, brick under a stone coping, with a gateway a metre wide between two oak posts. The
// gate, a frame of stiles and rails with palings, hangs on iron pins on one post and stands open 30 degrees against a
// stone on the grass, pulled there by a coil spring from a ring on the coping to its top rail (2.25 N m shut, 4.1
// open); it is light (2 kg) and its hinge is damped, so it swings back open over about three seconds, and once nothing
// pushes it, it runs on less than 2 cm at its latch. On the free stile an iron latch box holds a channel, open at the
// stile's end, and behind it a slider on a light spring (1 N with the tongue out, 1.4 N in).
// The tongue lies on the coping to the right of the gateway, bevel up: an oak block 5 cm square and 12 cm long, a bevel
// cut at 45 degrees across one side of its tip, 4.5 cm of it, painted red. It goes into the box tip out, any of its
// four ways round about its length (the latch, a seat on the slider, takes it carried within 20 degrees of one of them
// and squares it), and then stands 3.9 cm out of the stile's end, which stops 4 mm short of the keeper post, so 3.5 cm
// past the post's face; pushed fully in, it is flush with the box's mouth. The keeper post has a slot at the latch's
// height, 5 mm clear of the tongue either side; its two iron cheeks are the lip on whichever side the gate comes from.
// A pole and a hook lie on the grass to the left, and only they move the gate: each pushes at most 12 N. The pole, a
// 1.6 m wooden rod, reaches 0.5 m past the hand on a stroke (1 m with Shift) and dips 5 cm on a pull; the hook, a 1.4 m
// iron shaft with a barb hanging 12 cm at its tip, reaches 0.8 m (1.6 m) and dips 30 cm.
//
// The crux: a spring latch shuts itself because the slope of its tongue meets the keeper first. Bevel first, the lip
// rides up the bevel and wedges the tongue back into its box against the spring; once the tip is past, the spring snaps
// it out into the slot, and the square side behind the bevel holds the gate against its spring, 0.42 degrees open, in
// its outline. Turned any other way the tongue's square side meets the lip: the gate stops about 5 degrees short (9 cm
// open at its end) with the tongue showing how it met the lip, and swings open again as the tool draws back. With no
// tongue it shuts, and swings open again.
//
// The box: a latch tongue goes in the way it lies, and what holds a gate shut is the tongue being there. The trap: the
// tongue put in as it lies, bevel up, and the gate pushed shut: it stops short on the lip, the red bevel on top, and
// swings open. The distractors: the other wrong ways round (bevel down, and bevel trailing). The tools are not one:
// either shuts every gate. Either pushes (a pull, too, thrusts out before it dips and draws back), and either, pulled,
// draws back level whatever it has dipped behind: v2's gate, standing open beyond the wall, is drawn shut by its top
// rail, by the hook's barb or by the pole's end. The hook, whose barb hangs lower and dips further, does it from where
// a player stands back from the wall; the pole seldom, but from the gateway with the crosshair on the rail. Nobody gets
// behind the wall: it runs the garden's width, and the open gate fills the gateway.
//
// Variants: how the gate hangs, and so which way round the tongue goes.
//   v0  on the left post, swinging shut away from the player: the tongue's tip to the right, its bevel away; the pole
//       pushes it shut.
//   v1  on the right post, swinging shut away: the tip to the left, the bevel away; the pole.
//   v2  on the left post, swinging shut toward the player: the tip to the right, the bevel toward; drawn shut over its
//       top rail, best with the hook.
// Each solution: take the tongue, put it in the latch box turned so, take the tool, one long stroke, each made as a
// person makes it, its point where the crosshair rests: in v0 and v1 the pole's push from 1.9 m in front of the
// gateway, the crosshair on a paling three quarters out along the leaf; in v2 the hook's pull from as far back, looking
// 30 cm over the open gate's top rail near its free end, the crosshair on the garden's far wall. A player tells them
// apart by looking: which post carries the pins and straps, and on which side of the wall the gate stands open, in
// front against its stone or beyond; or by trying the tongue each way, taking it out, turning it and putting it back,
// and a stroke each. The tongue, the tools, the keeper, the goal and the notes are the same in all three. No answer
// opens another: the latch takes the tongue only tip out, so v1's turn is refused by v0's and v2's latches (it goes
// down loose), and theirs by v1's; v0's turn in v2's latch, and v2's in v0's, leads with the square side. The turns a
// quarter round from any answer, bevel up or down, lead with the square side in every variant. v0 and v1 ask the same
// turn about the tongue's length, mirrored: a gate on upright pins meets its keeper only from in front or from behind,
// so the bevel has only those two ways to face, and what every variant asks a player to read is which way it swings.
//
// Built so. The tongue is welded into its seat on the slider, and a seat's weld is soft: in a channel 4 mm clear at its
// sides, the lip's knock on a square side twists the tongue up to 9 degrees, and its corner then cams past the lip. The
// channel's sides stand 1.5 mm off the tongue and hold it square; above and below it is 4 mm clear, since a put is
// tested lifted 2 mm and a closer channel refuses it. A knock that drives the tongue further in a step than it laps the
// lip passes too: the engine, finding the tongue deep in the lip's face and not so far past its edge, pushes it out
// along its length. With 40 N tools and a light hinge, a stroke near the pin swings the tongue onto the lip at up to 2
// m/s, 3.3 cm a step, and a 2 cm lap lets a square side through. So the lap is 3.5 cm, the tools push 12 N, and the
// hinge's friction keeps the tongue under 0.7 m/s at the lip, 1.2 cm a step. The tools, the tongue, the gate and the
// keeper are frictionless, so a stroke pushes only square to what it meets, and the bevel cams on the lip without
// sticking. Continuous collision on the tongue makes the knocks worse, and is not used.
//
// Pressed on its end the tongue goes in, and a stroke can press it so. A pole pressing the tongue in by its bevel, its
// corner lodged in the box's mouth where the bevel leaves it open, carries the gate round, and a gate that runs on past
// the cheek snaps the tongue into the slot, its square side holding. So the stile stops 4 mm short of the post and the
// slider goes in only as far as the tongue stands out: pressed in, the tongue is flush with the box's mouth, so nothing
// of it stands out in the gap for a tool to hold in. A pole lodged in the mouth beside the bevel still carries the gate
// round, but it stands out past the stile over the post's face, so it stops on the post's front with the gate where the
// tongue meets the lip, 9 cm short of latching, and holds it there; the gate, 2 kg on a hinge damped at 15 N m s, runs
// on less than 2 cm once nothing pushes it, and swings open as the pole draws back. And the latch spring is lighter
// than the gate's spring at the lip (1 to 1.4 N against 2.3 N), so a trailing bevel past the lip would cam the tongue
// back in and let the gate open.
//
// A pull is aimed as any stroke is: from the hand, 20 cm right of and 32 cm below the eye, at what the crosshair is on.
// The hook's barb hangs below its shaft, so with the crosshair on the top rail the barb meets the rail's face and
// catches nothing: a player looks over the rail, and the crosshair rests on the garden's far wall beyond. And a pull
// draws the barb back level only to where it was in the hand, about 1.56 m out from the eye, so from nearer the shut
// gate than that it lets the gate go before it is shut. The hook reaches 0.8 m (1.6 m) and dips 30 cm, so a long pull
// looking 20 to 45 cm over the rail takes the barb over it, down behind it and back, from 1.5 to 2.7 m away; a hook
// reaching 0.5 m (1 m) and dipping 15 cm catches the gate only on a pull clearing the rail by a few centimetres, 1.5 to
// 2 m back, aimed at a point in the air where no crosshair can rest. Its force is 12 N: at 18 N, a wrong turn's square
// face drawn hard onto the lip presses the tongue into its box against the light latch spring, and the gate stays shut
// for the second the goal needs.
//
// A stroke comes to rest within 7 s.

import { defineRoom, part } from '../core/builder.ts';
import { add, quatAxisAngle, rotate, scale, sub, type Vec3 } from '../core/math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

interface Variant {
  /** The post the gate hangs on: -1 the left, 1 the right. Its leaf runs from there across the gateway. */
  hinge: -1 | 1;
  /** Which way the gate swings shut: -1 away from the player (to -z), 1 toward them. It stands open the other way. */
  shuts: -1 | 1;
}

const VARIANTS: readonly Variant[] = [
  // On the left post, swinging shut away from the player: the pole pushes it.
  { hinge: -1, shuts: -1 },
  // On the right post, swinging shut away: the pole.
  { hinge: 1, shuts: -1 },
  // On the left post, swinging shut toward the player: the hook draws it.
  { hinge: -1, shuts: 1 },
];

const WALL_Z = -0.9; // the wall's middle line, and the gate's when shut
const WALL_THICKNESS = 0.24, WALL_TOP = 1.0, COPING = 0.05, ROOM_HALF_WIDTH = 3, ROOM_HALF_DEPTH = 2.5;
const POST = 0.14, POST_X = 0.57, POST_HEIGHT = 1.2; // the two gate posts, square, their middles at x = ±POST_X
const POST_FACE = POST_X - POST / 2; // each post's face toward the gateway
// The gate: hung on pins HINGE_GAP off the hinge post's face, its leaf running LEAF from them to GAP short of the keeper
// post's face, standing open OPEN degrees against its stop. Its free stile runs from FREE_STILE to the leaf's end. GAP
// is narrow so that no tool fits between the stile and the post to hold the tongue in there.
const HINGE_GAP = 0.015, GAP = 0.004;
const LEAF = 2 * POST_FACE - HINGE_GAP - GAP;
const GATE_THICKNESS = 0.05, GATE_FOOT = 0.08, GATE_TOP = 1.0, GATE_MASS = 2, PALING_HALF_THICKNESS = 0.015;
const FREE_STILE = LEAF - 0.14;
const OPEN = 30;
// The hinge's friction (N m s): it slows the gate so that neither tool swings it faster than 0.65 m/s at its latch, and
// with the gate light (GATE_MASS, kg), it runs on less than 2 cm there once nothing pushes it.
const HINGE_FRICTION = 15;
// The latch: its box on the free stile at height LATCH_Y; the tongue, 5 cm square and 12 cm long, its bevel 4.5 cm
// across one side of its tip at 45 degrees, stands OUT past the stile's end, LAP past the keeper post's face; the slider
// behind it goes in TRAVEL, as far as the tongue stands out, so pressed in it is flush with the box's mouth. The latch
// spring, lighter than the gate's spring at the lip, lets a trailing bevel cam back out.
const LATCH_Y = 0.8;
const TONGUE_LENGTH = 0.12, TONGUE_WIDTH = 0.05, BEVEL = 0.045, TONGUE_MASS = 0.15;
const LAP = 0.035, OUT = GAP + LAP, TRAVEL = OUT;
const SLIDER_LENGTH = 0.03, SLIDER_MASS = 0.1;
const LATCH_PUSH = 1, LATCH_STIFFNESS = 10; // the latch spring's push with the tongue out (N), and its stiffness (N/m)
// The box's channel: 1.5 mm clear of the tongue at its sides, which hold it square to the lip, and 4 mm above and below.
const CHANNEL_HALF_ACROSS = TONGUE_WIDTH / 2 + 0.0015, CHANNEL_HALF_UP = TONGUE_WIDTH / 2 + 0.004;
const BOX_BACK = 0.015; // the box's back plate
const BOX_START = LEAF + OUT - TONGUE_LENGTH - TRAVEL - SLIDER_LENGTH - BOX_BACK - 0.005;
const BOX_HALF_UP = 0.06, BOX_HALF_ACROSS = CHANNEL_HALF_ACROSS + 0.016;
const TONGUE_TIP = LEAF + OUT, TONGUE_MIDDLE = TONGUE_TIP - TONGUE_LENGTH / 2, SLIDER_MIDDLE = TONGUE_TIP - TONGUE_LENGTH - SLIDER_LENGTH / 2;
// The keeper: a slot in the keeper post's face, deep enough for the tongue's tip, 5 mm clear of it either side; its two
// iron cheeks are the lip on whichever side the gate comes from.
const SLOT_DEPTH = LAP + 0.03, SLOT_HALF_ACROSS = TONGUE_WIDTH / 2 + 0.005, SLOT_HALF_UP = TONGUE_WIDTH / 2 + 0.008;
// The gate's spring, from a ring on the coping beyond the hinge post to an eye on the top rail: 2.25 N m shut, 4.1 open.
const GATE_SPRING_STIFFNESS = 150, GATE_SPRING_REST = 0.45;
// The tools push with at most this (N): enough to shut the gate past the lip, too little to hurry it.
const TOOL_FORCE = 12;
// The hook reaches 0.8 m past the hand on a stroke (1.6 with Shift), and a pull dips it 30 cm: so a long pull looking
// 20 to 45 cm over the open gate's top rail takes its barb over the rail, down behind it and back, from 1.5 to 2.7 m.
const HOOK_STROKE = 0.8, HOOK_DROP = 0.3;
// The eye's height, which a solution's strokes are made from (as core/tools.ts has it).
const EYE_HEIGHT = 1.6;

const OAK = '#b08a5a', IRON = '#4a4d52', BRICK = '#b5654a', STONE = '#d8d0c0', PAINT = '#d9473a', WOOD = '#c9a36d';

/**
 * The gate's frame in a variant: which way along x its leaf runs from the pin (leafSign), the side it stands open on
 * (openSide, along z), its open turn about the pin (degrees) and the pin; and where a point given along the leaf, up and
 * across it (as it would be shut) stands with the gate open.
 */
function gateFrame(variant: Variant) {
  const leafSign = -variant.hinge as 1 | -1, openSide = -variant.shuts as 1 | -1;
  const openTurn = -OPEN * openSide * leafSign;
  const turn = quatAxisAngle([0, 1, 0], (openTurn * Math.PI) / 180);
  const pin: Vec3 = [-leafSign * (POST_FACE - HINGE_GAP), 0, WALL_Z];
  const onGate = ({ along, up, across }: { along: number; up: number; across: number }): Vec3 =>
    add(pin, rotate(turn, [leafSign * along, up, across]));
  return { leafSign, openSide, openTurn, turn, pin, onGate };
}

/** A box between two points along the leaf (or from a post's face), up and across, x mirrored by `sign`. */
function spanBox({ along, up, across, sign, offset = 0, options = {} }: {
  along: [number, number]; up: [number, number]; across: [number, number]; sign: number; offset?: number; options?: Partial<PartDef>;
}): PartDef {
  const size: Vec3 = [along[1] - along[0], up[1] - up[0], across[1] - across[0]];
  const at: Vec3 = [sign * (offset + (along[0] + along[1]) / 2), (up[0] + up[1]) / 2, (across[0] + across[1]) / 2];
  return { ...part.box(size, { at }), ...options };
}

/** The tongue, its tip at +x and its bevel cut across the +z corner of the tip, painted. */
function tongueParts(): PartDef[] {
  const half = TONGUE_LENGTH / 2, side = TONGUE_WIDTH / 2;
  const points: Vec3[] = [];
  for (const y of [-side, side]) points.push([-half, y, -side], [-half, y, side], [half, y, -side], [half, y, side - BEVEL], [half - BEVEL, y, side]);
  return [
    part.hull(points),
    part.box([trig.hypot(BEVEL, BEVEL) - 0.004, TONGUE_WIDTH - 0.004, 0.002], {
      at: [half - BEVEL / 2 + 0.0008, 0, side - BEVEL / 2 + 0.0008], rot: [0, 45, 0], color: PAINT, visualOnly: true, unlined: true,
    }),
  ];
}

/** How the tongue goes in, in a variant: tip out along the leaf, its bevel toward the side the gate swings shut to. */
function answerTurn(variant: Variant): Vec3 {
  const { leafSign, openTurn } = gateFrame(variant);
  const yaw = openTurn + (leafSign < 0 ? 180 : 0);
  const rolledOver = leafSign > 0 ? variant.shuts < 0 : variant.shuts > 0;
  return rolledOver ? [180, -yaw, 0] : [0, yaw, 0];
}

export default defineRoom<Variant>({
  id: 'gate-latch',
  number: 222,
  title: 'Gate latch',
  group: 'Locks and linkages',
  abilities: ['combined-mechanisms', 'spatial-cognition'],
  goal: 'Shut the gate and leave it latched.',
  notes: 'The tongue goes into the latch box tip out, any of the four ways round about its length; a light spring in the box pushes it out, and pushed on its end it goes in. The gate\'s spring pulls it open onto its stop. The pole pushes; the hook\'s barb catches what it is drawn back against.',
  palette: 'meadow',
  size: [2 * ROOM_HALF_WIDTH, 2.8, 2 * ROOM_HALF_DEPTH],
  spawn: { at: [1.4, 1.1], look: [0, 0.75, WALL_Z] },
  variants: VARIANTS,
  solution: (variant): SolutionStep[] => {
    const frame = gateFrame(variant);
    const seat: SolutionStep[] = [
      { take: 'tongue' },
      { put: 'tongue', at: frame.onGate({ along: TONGUE_MIDDLE, up: LATCH_Y, across: 0 }), rot: answerTurn(variant) },
    ];
    if (variant.shuts < 0) {
      // Pushed shut by the pole from in front of the gateway, the crosshair on a paling's face three quarters out.
      const stand: [number, number] = [0, WALL_Z + 1.9];
      const at = frame.onGate({ along: 0.75, up: 0.7, across: PALING_HALF_THICKNESS });
      return [...seat, { take: 'pole' }, { jab: 'pole', stand, at, long: true }];
    }
    // Drawn shut by the hook: standing back from the gateway, looking 30 cm over the open gate's top rail near its free
    // end, the crosshair on the garden's far wall beyond. The barb goes over the rail, dips behind it and draws it back.
    const stand: [number, number] = [frame.leafSign * 0.5, WALL_Z + 1.9];
    const eye: Vec3 = [stand[0], EYE_HEIGHT, stand[1]];
    const over = frame.onGate({ along: 0.85, up: GATE_TOP + 0.3, across: 0 });
    const at = add(eye, scale(sub(over, eye), (-ROOM_HALF_DEPTH - eye[2]) / (over[2] - eye[2])));
    return [...seat, { take: 'hook' }, { hook: 'hook', stand, at, long: true }];
  },
  build(r, variant) {
    const frame = gateFrame(variant);
    const { leafSign, openSide } = frame;
    // The wall either side of the posts, brick under a stone coping.
    const span = ROOM_HALF_WIDTH - (POST_X + POST / 2);
    r.body({
      name: 'wall', at: [0, 0, WALL_Z], fixed: true, color: BRICK, parts: [-1, 1].flatMap((side) => [
        part.box([span, WALL_TOP - COPING, WALL_THICKNESS], { at: [side * (ROOM_HALF_WIDTH - span / 2), (WALL_TOP - COPING) / 2, 0] }),
        part.box([span, COPING, WALL_THICKNESS + 0.04], { at: [side * (ROOM_HALF_WIDTH - span / 2), WALL_TOP - COPING / 2, 0], color: STONE }),
      ]),
    });
    // The hinge post, with the gate's pins.
    const pinHeights = [0.2, 0.88];
    const hingePost = r.body({
      name: 'hinge post', at: [-leafSign * POST_X, 0, WALL_Z], fixed: true, color: OAK, parts: [
        part.box([POST, POST_HEIGHT, POST], { at: [0, POST_HEIGHT / 2, 0] }),
        ...pinHeights.map((y) => part.cylinder(0.012, 0.07, { at: [leafSign * (POST / 2 + HINGE_GAP), y, 0], color: IRON, visualOnly: true })),
        ...pinHeights.map((y) => part.box([HINGE_GAP + 0.01, 0.03, 0.02], { at: [leafSign * (POST / 2 + HINGE_GAP / 2 - 0.005), y + 0.05, 0], color: IRON, visualOnly: true })),
      ],
    });
    // The keeper post: a slot in its face at the latch's height, its iron cheeks the lip either side of the tongue.
    const keeperPart = (along: [number, number], up: [number, number], across: [number, number], options: Partial<PartDef> = {}) =>
      spanBox({ along, up, across, sign: leafSign, offset: -POST / 2, options });
    const half = POST / 2, slotUp: [number, number] = [LATCH_Y - SLOT_HALF_UP, LATCH_Y + SLOT_HALF_UP];
    r.body({
      name: 'keeper post', at: [leafSign * POST_X, 0, WALL_Z], fixed: true, color: OAK, friction: 0, parts: [
        keeperPart([0, POST], [0, slotUp[0]], [-half, half]),
        keeperPart([0, POST], [slotUp[1], POST_HEIGHT], [-half, half]),
        keeperPart([SLOT_DEPTH, POST], slotUp, [-half, half]),
        keeperPart([0, SLOT_DEPTH], slotUp, [SLOT_HALF_ACROSS, half], { color: IRON }),
        keeperPart([0, SLOT_DEPTH], slotUp, [-half, -SLOT_HALF_ACROSS], { color: IRON }),
      ],
    });
    // The gate: two stiles, three rails, palings between, iron straps from its pins; the latch box on the free stile.
    const gatePart = (along: [number, number], up: [number, number], across: [number, number], options: Partial<PartDef> = {}) =>
      spanBox({ along, up, across, sign: leafSign, options });
    const halfThickness = GATE_THICKNESS / 2, across: [number, number] = [-halfThickness, halfThickness];
    const palings: PartDef[] = [];
    const palingCount = 8, palingWidth = 0.07, firstPaling = 0.085;
    const palingGap = (BOX_START - firstPaling - palingCount * palingWidth) / (palingCount + 1);
    for (let i = 0; i < palingCount; i++) {
      const from = firstPaling + palingGap + i * (palingWidth + palingGap);
      palings.push(gatePart([from, from + palingWidth], [0.16, 0.92], [-PALING_HALF_THICKNESS, PALING_HALF_THICKNESS]));
    }
    const channelUp: [number, number] = [LATCH_Y - CHANNEL_HALF_UP, LATCH_Y + CHANNEL_HALF_UP];
    const box: [number, number] = [BOX_START, LEAF];
    const iron = { color: IRON };
    const gate = r.body({
      name: 'gate', at: frame.pin, rot: [0, frame.openTurn, 0], mass: GATE_MASS, color: WOOD, friction: 0, parts: [
        gatePart([0.005, 0.085], [GATE_FOOT, GATE_TOP], across),
        gatePart([FREE_STILE, LEAF], [GATE_FOOT, LATCH_Y - BOX_HALF_UP], across),
        gatePart([FREE_STILE, LEAF], [LATCH_Y + BOX_HALF_UP, GATE_TOP], across),
        gatePart([0.085, FREE_STILE], [0.92, GATE_TOP], across),
        gatePart([0.085, FREE_STILE], [GATE_FOOT, 0.16], across),
        gatePart([0.085, FREE_STILE], [0.5, 0.56], across),
        ...palings,
        // The latch box: iron round a channel the tongue runs in, open at the stile's end.
        gatePart(box, [channelUp[1], LATCH_Y + BOX_HALF_UP], [-BOX_HALF_ACROSS, BOX_HALF_ACROSS], iron),
        gatePart(box, [LATCH_Y - BOX_HALF_UP, channelUp[0]], [-BOX_HALF_ACROSS, BOX_HALF_ACROSS], iron),
        gatePart(box, channelUp, [CHANNEL_HALF_ACROSS, BOX_HALF_ACROSS], iron),
        gatePart(box, channelUp, [-BOX_HALF_ACROSS, -CHANNEL_HALF_ACROSS], iron),
        gatePart([BOX_START, BOX_START + BOX_BACK], channelUp, [-CHANNEL_HALF_ACROSS, CHANNEL_HALF_ACROSS], iron),
        // The straps, drawn only, on the face it opens toward.
        ...pinHeights.map((y) => gatePart([0, 0.45], [y + 0.035, y + 0.065], openSide > 0 ? [halfThickness + 0.001, halfThickness + 0.005] : [-halfThickness - 0.005, -halfThickness - 0.001], { color: IRON, visualOnly: true })),
      ],
    });
    const shut = (-frame.openTurn * Math.PI) / 180;
    r.hinge(hingePost, gate, { at: frame.pin, axis: [0, 1, 0], limits: [Math.min(0, shut), Math.max(0, shut)], friction: HINGE_FRICTION });
    // The slider in the box, on its light spring, with the tongue's seat on it.
    const sliderAt = frame.onGate({ along: SLIDER_MIDDLE, up: LATCH_Y, across: 0 });
    const slider = r.body({
      name: 'slider', at: sliderAt, rot: [0, frame.openTurn, 0], mass: SLIDER_MASS, color: IRON,
      parts: [part.box([SLIDER_LENGTH, TONGUE_WIDTH, TONGUE_WIDTH])],
    });
    r.slide(gate, slider, { at: sliderAt, axis: rotate(frame.turn, [leafSign, 0, 0]), limits: [-TRAVEL, 0], friction: 0.2 });
    const springFrom = BOX_START + BOX_BACK, springTo = TONGUE_TIP - TONGUE_LENGTH;
    r.spring(gate, slider, {
      anchorA: frame.onGate({ along: springFrom, up: LATCH_Y, across: 0 }), anchorB: frame.onGate({ along: springTo, up: LATCH_Y, across: 0 }),
      stiffness: LATCH_STIFFNESS, rest: springTo - springFrom + LATCH_PUSH / LATCH_STIFFNESS,
    });
    // The tongue lies on the coping to the right, bevel up, tip to the right.
    const tongue = r.body({
      name: 'tongue', at: [1.15, WALL_TOP + TONGUE_WIDTH / 2 + 0.001, WALL_Z], rot: [-90, 0, 0], mass: TONGUE_MASS, carry: true, color: OAK,
      friction: 0, parts: tongueParts(),
    });
    const latch = r.seat({
      name: 'latch', body: slider, at: frame.onGate({ along: TONGUE_MIDDLE, up: LATCH_Y, across: 0 }), rot: [0, frame.openTurn + (leafSign < 0 ? 180 : 0), 0],
      accepts: [tongue], attach: 'weld', orient: { tolerance: 20, symmetry: [[90, 0, 0]] },
    });
    // The gate's spring, pulling it open onto its stop.
    r.spring(null, gate, {
      anchorA: [-leafSign * 0.85, WALL_TOP + 0.02, WALL_Z + openSide * 0.1],
      anchorB: frame.onGate({ along: 0.32, up: 0.96, across: openSide * (halfThickness + 0.005) }),
      stiffness: GATE_SPRING_STIFFNESS, rest: GATE_SPRING_REST,
    });
    // The stop it stands open against: a stone on the grass by its free stile.
    r.body({
      name: 'stop', at: frame.onGate({ along: LEAF - 0.06, up: 0.075, across: openSide * (halfThickness + 0.07) }), rot: [0, frame.openTurn, 0],
      fixed: true, color: STONE, parts: [part.box([0.12, 0.15, 0.12])],
    });
    // The tools, lying on the grass to the left: smooth, so they push only square to what they meet.
    r.body({
      name: 'pole', at: [-2.0, 0.02, WALL_Z + 0.7], mass: 0.6, tool: { maxForce: TOOL_FORCE }, color: WOOD, friction: 0,
      parts: [part.box([1.6, 0.04, 0.04], { at: [0.5, 0, 0] })],
    });
    r.body({
      name: 'hook', at: [-2.0, 0.0175, WALL_Z + 1.0], rot: [90, 0, 0], mass: 0.6, tool: { stroke: HOOK_STROKE, drop: HOOK_DROP, maxForce: TOOL_FORCE }, color: IRON, friction: 0, parts: [
        part.box([1.4, 0.035, 0.035], { at: [0.4, 0, 0] }),
        part.box([0.035, 0.12, 0.035], { at: [1.0825, -0.0425, 0] }),
      ],
    });
    r.goal(r.outline(gate, { at: frame.pin, rot: [0, 0, 0], angle: 2 }), latch.holds(tongue));
  },
});
