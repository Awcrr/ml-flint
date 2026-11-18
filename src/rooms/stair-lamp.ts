//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stair lamp: a cellar stair in the evening, a lamp hanging over the steps, the cellar door at their foot and a hatch at
// their head, each door the change-over switch of the lamp's circuit, and a junction box on the wall between them.
//
// An inner wall stands across the back of the room, the dark behind it a step beyond its doorways. At its left is the
// cellar door (0.8 by 1.85 m, 12 kg), hinged on its right; at its right a stair of five steps rises along the wall to a
// landing 1.2 m up and the hatch over it (0.6 by 0.9 m, 6 kg), hinged on its left. Both stand open into the room as
// found, on clicked hinges of two stops. Over each door's head at its hinge a wooden post rises from the leaf's hinge
// corner and carries a brass tongue 20 cm long: with the door open it lies along the wall over the jamb, on a brass
// contact on the wall there; as the door shuts it swings out square to the wall, onto a brass contact on a bracket over
// the doorway. A cell lies on a shelf high on the wall: its + end is wired to the cellar door's tongue, the hatch's
// tongue to the stair lamp, and the lamp back to the cell's - end, all in black wire. A white wire, the traveller, runs
// along the wall from the cellar door's wall contact to the hatch's: as found the lamp is lit, both tongues resting on
// contacts it joins, and shutting either door puts it out. Each of the four frame contacts is also wired in its own
// colour to one of four round brass pads, 4 cm across and 11 cm apart, standing in a square on the junction box's ledge
// at 0.9 m: the cellar door's red and blue on opposite corners (back left and front right), the hatch's green and yellow
// on the other two (back right and front left), each wire coming down onto its pad's outer edge from beyond its own
// column. So each side of the square joins one contact of each door, and each diagonal one door's two. Nothing in the
// box joins any two pads. A loose brass bar 13 cm long lies on the ledge to the right of the square, at 45 degrees to
// its sides.
//
// The crux is two-way switching: two change-over switches joined by two travellers, so
// that the lamp lights whenever both blades rest on the same traveller, and either switch then puts it out or lights it
// again. Shut, the doors' tongues rest on their bracket contacts; the bar laid across the side of the square whose pads
// those are wired to is the second traveller, and the lamp is lit with both doors shut. Four actions: take the bar, lay
// it across that side, shut the cellar door, shut the hatch (or the doors first and the bar after).
//
// The box is that a switch is on one way and off the other, so with both doors shut, as the goal wants them, the lamp is
// off. The trap is shutting both doors as the goal asks: the lamp goes out with the first and stays out. Then the
// single-switch idea, the bar across one door's own two pads, a diagonal, to keep that door always on: it takes that door
// out of the circuit, and the lamp follows the other door alone, lit only while that one stands open, so shutting it
// puts the lamp out. The distractors are the side whose pads the wall contacts are wired to, where the bar joins what the
// traveller already joins and nothing changes, and the two other sides, each joining one door's shut contact to the
// other's open one, which light the lamp with that one door shut and the other open. Every place for the bar shows what
// it does at the next door shut.
//
// Variants: which colour is wired to each door's bracket contact, the one its tongue rests on shut, and so which side of
// the square the bar must lie across. The pads keep their colours, and the traveller its place, in every variant.
//   v0  the cellar door shuts onto blue, the hatch onto yellow: the bar across the front side (the wall contacts' pads
//       are the back two).
//   v1  the cellar door onto blue, the hatch onto green: the bar along the right side (the wall contacts', the left).
//   v2  the cellar door onto red, the hatch onto yellow: the bar along the left side (the wall contacts', the right).
//   v3  the cellar door onto red, the hatch onto green: the bar across the back side (the wall contacts', the front).
// So each side of the square is one variant's answer. A player tells them apart by looking: the colour of the wire on
// each bracket contact, which a door shows the moment it is shut, traced to its pad, or the colours on the two wall
// contacts the traveller joins, the answer being the other two pads; or by trying, cheaply and undoably: with the bar on
// a side, a door shut and the lamp watched. The box alone tells nothing: its pads and their wires look alike in every
// variant, and only the doors show which colour comes from which contact. No answer opens another: each lies on its own
// side of the square, and in each other variant that side is either the one the traveller already joins (v0's and
// v3's on each other, v1's and v2's on each other) or joins one door's shut contact to the other's open one, dark with
// both shut. No bar touches three pads (no straight line passes within 3.9 cm of three pads' middles at once, and a bar
// touches a pad only within 3.45 cm of its middle: the pad's 2 cm radius, the bar's half-width up to 0.85 cm on its
// edge, and the 6 mm a made contact holds to), so no one place for the bar serves two variants.
//
// The bar's turn. A bar first makes contact with both pads of a side only well inside 45 degrees of the side's line:
// each pad's middle must lie within its 2 cm radius, the bar's half-width (0.6 cm flat, 0.85 on its edge) and the 3 mm
// at which metal begins to conduct of the bar's line, which allows asin(2.9 / 5.5) = 32 degrees flat and asin(3.15 /
// 5.5) = 35 on its edge. With both doors shut it lights the lamp at up to 34 degrees off the side's line, flat or on
// its edge (a flat bar turning a little as it settles), and never at 35 or more; across the back side the box's back
// board refuses a bar turned more than 30. So the bar as found, at 45 degrees, pushed along the ledge or put down
// without being turned in hand, keeps its turn and goes down across no side. But a bar that falls or tips
// comes to rest at a new turn, and from there an unturned put can lay it across a side. Pulled off the ledge's open
// front edge it lands on the floor turned (a 12 cm pull straight out from the wall leaves it at 164 degrees, 16 off the
// wall's line, and taken and put down unturned across the front side it opens v0). A push that leaves it on a pad's
// rim can tip it round too, and so can a fall off a door's top edge. Laid along
// the ledge's depth, in line with the right side, the bar would slide onto v1's answer at one push along the wall, and
// unturned puts would go down along v1's and v2's sides. The goal, notes, doors, colours at the pads, traveller and
// bar are the same in all.
//
// Design choices:
//   1. The pads stand in a square, not a row, and the traveller runs along the wall between the doors' wall contacts,
//      not between two of the box's pads. In a row of four only three neighbouring pairs take the bar and one is the
//      answer. In a square every side joins one contact of each
//      door, so all four places a traveller can go are sides, and the diagonals join one door's own two contacts, the
//      single-switch trap (a row, all of whose neighbours join one contact of each door, has no place for it). In the
//      box, across two of its four pads, the traveller would mark the answer: the second traveller joins the two
//      contacts the first does not, so it always goes on the pair the first leaves free, and with a brass strap across
//      the open contacts' pads, laying the bar like the strap on the other two would solve every variant at a glance at
//      the strap, with no look at the switches or thought of how they work. Along the wall, the traveller leaves the
//      box's four pads alike, and which two the bar joins is read at the doors, from the colours a shut tongue rests on
//      or the two the traveller joins. With no strap on the box, the fourth side is free to be an answer too, v3's.
//      Square pads would let a bar across a diagonal cut a third pad's inner corner, and any three pads hold two
//      variants' answers, so the pads are round and set wide enough apart that no straight bar meets three.
//   2. The variants are in the wiring at the doors, which colour is on the contact a shut door rests on, not in which
//      contact, upper or lower, a door rests on shut: a tongue on a door hinged upright sweeps a level arc, so it
//      cannot come to rest on an upper contact one way and a lower the other. It shows as plainly, the moment a door
//      shuts.
//   3. The doors open into the room and their switches stand over their heads. Opening away into the dark, they would
//      be hidden behind their jambs; opening in, a tongue beside the leaf would meet a contact standing where the open
//      leaf stands, so the tongue rides on a post above the leaf's top and sweeps in front of the lintel.
//   4. The wires from the doors end on studs hidden in the box's canopy, each with a short wire on down to its pad from
//      beyond the pad's own column: a wire is drawn as a curve straight between its ends, and the four from the two
//      doors, landing straight on the pads, would cross the square and lie along the canopy. The studs are inside the
//      wood, where nothing a player carries can touch them.
//
// Engine notes. Each frame contact stands 1 mm clear of its tongue at the stop, within the 3 mm at which metal
// conducts, and is never pressed: a contact 0.8 mm proud, pressed by the tongue under the motor, sets the 6 kg hatch
// limit-cycling between 89.7 and 90.05 degrees, and the room never comes to rest. Unloaded on upright hinges, the doors
// reach their stops within 0.15 degrees and rest in 1.7 s.
//
// With the goal hidden (default) the room shows its goal: the stair lamp is a goal bulb, with a ring in the goal's colour
// round its glass, pale while the lamp is out and solid while it is lit, the same in every variant. The ghosts of the
// door and the hatch can be met with the lamp out, and without the ring nothing but the words would say it must be lit
// too. The trap stays: the lamp is lit as found, and the first door shut puts it out and its ring goes pale.

import { defineRoom, part, type BodyRef, type Builder } from '../core/builder.ts';
import { quatFromEuler, rotate, add, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const radians = (degrees: number) => (degrees * Math.PI) / 180;

const SIZE: Vec3 = [5.4, 3.0, 5.0];
const WALL_FACE = -1.2; // the inner wall's front face; the doors open into the room, the dark behind it
const WALL_THICK = 0.12;
const LEAF_THICK = 0.04; // a door's leaf, flush with the wall's face when shut, its hinge on that face
/** Each frame contact stands this far clear of its tongue at the stop: touching, as metal within 3 mm is, never pressed. */
const CLEARANCE = 0.001;

// The switch over each door, in the door's own frame as it stands shut (x along the wall from the hinge, toward the
// doorway for the hatch and away from it for the cellar door, which `side` says; z out of the wall; y up from the sill):
// a wooden post up the leaf's face at its hinge corner and, on it over the doorway's head, a brass tongue standing
// straight out from the wall. Opened a quarter turn into the room, the door lays the tongue along the wall over the jamb.
const TONGUE = { inner: 0.024, outer: 0.038, length: 0.2, halfHeight: 0.014, overHead: 0.12 };
// Each frame contact: how far its middle stands from the hinge, along the wall or out from it, and its size.
const CONTACT = { reach: 0.165, long: 0.07, high: 0.06, thick: 0.03 };

// The cellar door at the stair's foot, hinged on its right; the hatch at its head, over the landing, hinged on its left.
const CELLAR = { name: 'cellar door', hinge: -1.25, side: -1 as const, sill: 0, width: 0.8, height: 1.85, mass: 12 };
const STEPS = 5, RISE = 0.24, GOING = 0.24, STAIR_START = 0.15, STAIR_DEPTH = 0.8;
const LANDING_HEIGHT = STEPS * RISE; // 1.2
const LANDING_START = STAIR_START + STEPS * GOING; // 1.35
const HATCH = { name: 'hatch', hinge: 1.65, side: 1 as const, sill: LANDING_HEIGHT, width: 0.6, height: 0.9, mass: 6 };
type DoorSpec = typeof CELLAR | typeof HATCH;

// The junction box on the wall between them: four brass pads in a square on its ledge.
const LEDGE_TOP = 0.9;
const BOX_SPAN: [number, number] = [-0.76, -0.14];
const LEDGE_DEPTH = 0.2;
const SQUARE = { x: -0.52, z: WALL_FACE + 0.1 }; // the square's middle
// Round pads 11 cm apart, so that no straight bar touches three: no line passes within 3.9 cm (11 / 2√2) of three pads'
// middles at once, and a bar touches a pad only within 3.45 cm of its middle, its 2 cm radius, the bar's half-width (up to
// 0.85 cm, on its edge) and the 6 mm a contact once made holds to. Along a side they stand 7 cm apart, across a diagonal
// 11.6.
const PITCH = 0.11; // between neighbouring pads' middles
const PAD_RADIUS = 0.02, PAD_HEIGHT = 0.01;
/** The pads by where they stand in the square, as signs along x and z: back left, back right, front left, front right. */
const CORNERS: [number, number][] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const padAt = (pad: number): Vec3 => [SQUARE.x + (CORNERS[pad][0] * PITCH) / 2, LEDGE_TOP, SQUARE.z + (CORNERS[pad][1] * PITCH) / 2];
/** Each pad's wire comes in from a stud in the canopy this far out from the square's middle, beyond its own column. */
const STUD_OUT = 0.17;
const CANOPY_BOTTOM = LEDGE_TOP + 0.32, CANOPY_DEPTH = 0.2;
const BAR: Vec3 = [0.13, 0.012, 0.012]; // across a side onto both its pads with 6 cm of play, or a diagonal with 1.5
// Well to the right of the square, at 45 degrees to its sides: a bar lights the lamp across a side only within about 34
// degrees of its line, so the bar as found, pushed along the ledge or put down unturned, lies across no side until it
// falls or tips and comes to rest at a new turn (see the header).
const BAR_AT: Vec3 = [-0.24, LEDGE_TOP + BAR[1] / 2, SQUARE.z];
const BAR_TURN = 45;

// The wires into the box, by pad: red and blue from the cellar door's contacts, on opposite corners, and green and
// yellow from the hatch's, so each side of the square joins one of each door's and each diagonal one door's two.
const PAD_COLOURS = ['#c8322b', '#3c9a4f', '#e2b23a', '#2f6fbd'];
const FEED = '#2a2b30', TRAVELLER = '#ece7dc';
const WOOD = '#8a6a4a', DOOR = '#7b5a3c', LEDGES = '#6a4c31', STONE = '#b8b2ce', DARK = '#2b2838';

/**
 * A version of the room: the pad (0 to 3: back left, back right, front left, front right) each door's two contacts are
 * wired to, the one its tongue rests on shut (on the bracket) and the one it rests on open (on the wall). The traveller
 * joins the two open ones, at the doors.
 */
interface Variant { cellar: { shut: number; open: number }; hatch: { shut: number; open: number } }

/** A door's open turn: the leaf, across the doorway shut, standing straight out from the wall. */
const openTurn = (door: DoorSpec): Vec3 => [0, -door.side * 90, 0];

/** The midpoint of two pads on the pads' tops, and whether the side they share runs along the wall. */
function sideOf({ first, second }: { first: number; second: number }): { middle: Vec3; alongWall: boolean } {
  const [a, b] = [padAt(first), padAt(second)];
  return { middle: [(a[0] + b[0]) / 2, LEDGE_TOP + PAD_HEIGHT, (a[2] + b[2]) / 2], alongWall: Math.abs(a[0] - b[0]) > 0.01 };
}

/** A door on its clicked hinge, with its tongue, its two frame contacts and the bracket; and where wires go on them. */
function buildDoor({ builder, wall, door }: { builder: Builder; wall: BodyRef; door: DoorSpec }) {
  const side = door.side, tongueHeight = door.height + TONGUE.overHead, switchHeight = door.sill + tongueHeight;
  const origin: Vec3 = [door.hinge, door.sill, WALL_FACE];
  const openRotation = quatFromEuler(openTurn(door));
  const asBuilt = (local: Vec3): Vec3 => add(origin, rotate(openRotation, local));
  const leaf = builder.body({
    name: door.name, at: origin, rot: openTurn(door), mass: door.mass, color: DOOR, role: 'worked',
    parts: [
      part.box([door.width - 0.01, door.height - 0.025, LEAF_THICK], { at: [side * (door.width / 2), (door.height + 0.02) / 2, -LEAF_THICK / 2] }),
      // Ledges, drawn on its face.
      ...[0.18, 0.5, 0.82].map((share) => part.box([door.width - 0.08, 0.1, 0.012], { at: [side * (door.width / 2), door.height * share, 0.006], visualOnly: true, color: LEDGES })),
      // The post up its hinge corner, and the tongue on it.
      part.box([0.02, tongueHeight + TONGUE.halfHeight - (door.height - 0.12), 0.022], { at: [side * 0.014, (tongueHeight + TONGUE.halfHeight + door.height - 0.12) / 2, 0.013], color: WOOD }),
      part.box([TONGUE.outer - TONGUE.inner, 2 * TONGUE.halfHeight, TONGUE.length], { at: [side * (TONGUE.inner + TONGUE.outer) / 2, tongueHeight, TONGUE.length / 2], metal: true }),
    ],
  });
  builder.hinge(wall, leaf, {
    at: [door.hinge, door.sill + door.height / 2, WALL_FACE], axis: [0, 1, 0], stops: [0, side * radians(90)],
    handle: { name: door.name, at: [side * (door.width - 0.15), Math.min(1.0, door.height / 2), 0], normal: [0, 0, 1], look: 'grip' },
  });
  // The contact on the wall over the jamb, under the tongue's end as the door stands open.
  const wallContactX = door.hinge - side * CONTACT.reach;
  const wallContact = builder.body({
    name: `${door.name} wall contact`, fixed: true, metal: true, at: [wallContactX, switchHeight, WALL_FACE + (TONGUE.inner - CLEARANCE) / 2],
    parts: [part.box([CONTACT.long, CONTACT.high, TONGUE.inner - CLEARANCE])],
  });
  // The contact on the bracket over the doorway, beside the tongue's end as the door stands shut.
  const bracketContactX = door.hinge + side * (TONGUE.outer + CLEARANCE + CONTACT.thick / 2);
  const bracketContact = builder.body({
    name: `${door.name} bracket contact`, fixed: true, metal: true, at: [bracketContactX, switchHeight, WALL_FACE + CONTACT.reach],
    parts: [part.box([CONTACT.thick, CONTACT.high, CONTACT.long])],
  });
  const bracketDepth = CONTACT.reach - CONTACT.long / 2;
  builder.body({
    name: `${door.name} bracket`, fixed: true, color: WOOD, at: [door.hinge + side * (TONGUE.outer + 0.01 + CONTACT.thick / 2), switchHeight, WALL_FACE + bracketDepth / 2],
    parts: [part.box([CONTACT.thick - 0.01, CONTACT.high, bracketDepth])],
  });
  return {
    leaf,
    tongue: [leaf, asBuilt([side * (TONGUE.inner + TONGUE.outer) / 2, tongueHeight, 0.008])] as [BodyRef, Vec3],
    shutEnd: [bracketContact, [bracketContactX, switchHeight - CONTACT.high / 2, WALL_FACE + CONTACT.reach]] as [BodyRef, Vec3],
    openEnd: [wallContact, [wallContactX, switchHeight - CONTACT.high / 2, WALL_FACE + (TONGUE.inner - CLEARANCE) / 2]] as [BodyRef, Vec3],
    // The traveller leaves the wall contact from the top of its end toward the other door.
    travellerEnd: [wallContact, [wallContactX - side * (CONTACT.long / 2 - 0.01), switchHeight + CONTACT.high / 2, WALL_FACE + (TONGUE.inner - CLEARANCE) / 2]] as [BodyRef, Vec3],
  };
}

export default defineRoom<Variant>({
  id: 'stair-lamp',
  number: 220,
  title: 'Stair lamp',
  group: 'Circuits',
  abilities: [],
  goal: 'Shut the cellar door and the hatch, with the stair lamp lit.',
  notes: 'Each door has a brass tongue over its hinge: while the door stands open it rests on the brass contact on the wall over the jamb, and as the door shuts it swings out onto the contact on the bracket over the doorway. The cell\'s + end is wired to the cellar door\'s tongue, the hatch\'s tongue to the stair lamp, and the lamp back to the cell; and the two contacts on the wall are wired to each other. Each of the four contacts is also wired, in its own colour, to one of the four brass pads in the junction box. Metal conducts only where it touches, and the wires are insulated, so wires that cross join nothing. The brass bar laid across two pads joins them.',
  palette: 'twilight',
  size: SIZE,
  spawn: { at: [0.2, 2.1], look: [0.2, 1.5, WALL_FACE] },
  dressing: { rug: false, plants: false },
  variants: [
    // Shut, the cellar door rests on blue and the hatch on yellow: the front side. The traveller's pads are the back.
    { cellar: { shut: 3, open: 0 }, hatch: { shut: 2, open: 1 } },
    // Shut, blue and green: the right side. The traveller's are the left.
    { cellar: { shut: 3, open: 0 }, hatch: { shut: 1, open: 2 } },
    // Shut, red and yellow: the left side. The traveller's are the right.
    { cellar: { shut: 0, open: 3 }, hatch: { shut: 2, open: 1 } },
    // Shut, red and green: the back side. The traveller's are the front.
    { cellar: { shut: 0, open: 3 }, hatch: { shut: 1, open: 2 } },
  ],
  solution: (variant) => {
    const answer = sideOf({ first: variant.cellar.shut, second: variant.hatch.shut });
    return [
      { take: 'brass bar' },
      { put: 'brass bar', at: answer.middle, rot: [0, answer.alongWall ? 0 : 90, 0] },
      { click: 'cellar door', times: 1 },
      { click: 'hatch', times: 1 },
    ];
  },
  build(r, variant) {
    const [width, height, depth] = SIZE;
    // The inner wall, with the cellar doorway at its left and the hatch's opening over the landing at its right.
    const cellarLeft = CELLAR.hinge - CELLAR.width, cellarRight = CELLAR.hinge;
    const hatchLeft = HATCH.hinge, hatchRight = HATCH.hinge + HATCH.width;
    const hatchBottom = HATCH.sill, hatchTop = HATCH.sill + HATCH.height;
    const slab = (x0: number, x1: number, y0: number, y1: number) =>
      part.box([x1 - x0, y1 - y0, WALL_THICK], { at: [(x0 + x1) / 2, (y0 + y1) / 2, WALL_FACE - WALL_THICK / 2] });
    const wall = r.body({
      name: 'inner wall', fixed: true, color: STONE, at: [0, 0, 0],
      parts: [
        slab(-width / 2, cellarLeft, 0, height), slab(cellarLeft, cellarRight, CELLAR.height, height), slab(cellarRight, hatchLeft, 0, height),
        slab(hatchLeft, hatchRight, 0, hatchBottom), slab(hatchLeft, hatchRight, hatchTop, height), slab(hatchRight, width / 2, 0, height),
      ],
    });
    // The dark, a step behind the doorways.
    const darkFront = WALL_FACE - WALL_THICK - 0.3;
    r.body({ name: 'beyond', fixed: true, color: DARK, at: [0, 0, 0], parts: [part.box([width, height, darkFront + depth / 2], { at: [0, height / 2, (darkFront - depth / 2) / 2] })] });

    // The stair up to the landing, in front of the wall.
    r.body({
      name: 'stair', fixed: true, color: WOOD, at: [0, 0, 0],
      parts: [
        ...Array.from({ length: STEPS }, (_, step) => {
          const start = STAIR_START + step * GOING;
          return part.box([LANDING_START - start, RISE, STAIR_DEPTH], { at: [(start + LANDING_START) / 2, step * RISE + RISE / 2, WALL_FACE + STAIR_DEPTH / 2] });
        }),
        part.box([width / 2 - LANDING_START, LANDING_HEIGHT, STAIR_DEPTH], { at: [(LANDING_START + width / 2) / 2, LANDING_HEIGHT / 2, WALL_FACE + STAIR_DEPTH / 2] }),
      ],
    });

    const cellar = buildDoor({ builder: r, wall, door: CELLAR });
    const hatch = buildDoor({ builder: r, wall, door: HATCH });

    // The junction box: a back board, the ledge the pads stand on, two sides, and a canopy the wires come in by.
    const [boxLeft, boxRight] = BOX_SPAN, boxMiddle = (boxLeft + boxRight) / 2, boxWidth = boxRight - boxLeft;
    r.body({
      name: 'junction box', fixed: true, color: WOOD, at: [0, 0, 0],
      parts: [
        part.box([boxWidth, CANOPY_BOTTOM + 0.06 - (LEDGE_TOP - 0.04), 0.015], { at: [boxMiddle, (CANOPY_BOTTOM + 0.06 + LEDGE_TOP - 0.04) / 2, WALL_FACE + 0.0075] }),
        part.box([boxWidth, 0.025, LEDGE_DEPTH], { at: [boxMiddle, LEDGE_TOP - 0.0125, WALL_FACE + LEDGE_DEPTH / 2] }),
        part.box([boxWidth, 0.06, CANOPY_DEPTH], { at: [boxMiddle, CANOPY_BOTTOM + 0.03, WALL_FACE + CANOPY_DEPTH / 2] }),
        ...[boxLeft + 0.006, boxRight - 0.006].map((x) => part.box([0.012, CANOPY_BOTTOM - LEDGE_TOP, CANOPY_DEPTH], { at: [x, (CANOPY_BOTTOM + LEDGE_TOP) / 2, WALL_FACE + CANOPY_DEPTH / 2] })),
      ],
    });
    const pads = CORNERS.map((_, pad) => r.body({
      name: `pad ${pad + 1}`, fixed: true, metal: true, at: padAt(pad), parts: [part.cylinder(PAD_RADIUS, PAD_HEIGHT, { at: [0, PAD_HEIGHT / 2, 0] })],
    }));
    /** Where a pad's wire comes down onto it: its outer edge, on the side away from the other column. */
    const outerEdge = (pad: number): Vec3 => {
      const [x, , z] = padAt(pad);
      return [x + CORNERS[pad][0] * (PAD_RADIUS - 0.006), LEDGE_TOP + PAD_HEIGHT, z];
    };
    /** Where its stud is, in the canopy over and beyond that edge, a little up or down from the stud's middle. */
    const studPoint = (pad: number, rise: number): Vec3 => [SQUARE.x + CORNERS[pad][0] * STUD_OUT, CANOPY_BOTTOM + 0.03 + rise, padAt(pad)[2]];
    /** A wire drawn all but straight between its ends, `give` longer than they are apart. */
    const taut = ({ from, to, color, give = 0.002 }: { from: [BodyRef, Vec3]; to: [BodyRef, Vec3]; color: string; give?: number }) => {
      const span = trig.hypot(...([0, 1, 2] as const).map((axis) => to[1][axis] - from[1][axis]));
      r.wire({ from, to, color, length: span * (1 + give) });
    };
    // Hidden studs inside the canopy, where the wires from the doors come in, and a wire down from each to its pad.
    const studs = CORNERS.map((_, pad) => r.body({ name: `stud ${pad + 1}`, fixed: true, metal: true, at: studPoint(pad, 0), parts: [part.box([0.015, 0.015, 0.015])] }));
    CORNERS.forEach((_, pad) => taut({ from: [studs[pad], studPoint(pad, -0.007)], to: [pads[pad], outerEdge(pad)], color: PAD_COLOURS[pad], give: 0.001 }));
    const toStud = ({ end, pad }: { end: [BodyRef, Vec3]; pad: number }) => taut({ from: end, to: [studs[pad], studPoint(pad, 0.007)], color: PAD_COLOURS[pad] });
    toStud({ end: cellar.shutEnd, pad: variant.cellar.shut });
    toStud({ end: cellar.openEnd, pad: variant.cellar.open });
    toStud({ end: hatch.shutEnd, pad: variant.hatch.shut });
    toStud({ end: hatch.openEnd, pad: variant.hatch.open });
    // The traveller: a white wire along the wall from the cellar door's wall contact to the hatch's, the same in every
    // variant, so the box itself marks no pair of pads.
    taut({ from: cellar.travellerEnd, to: hatch.travellerEnd, color: TRAVELLER, give: 0.01 });

    // The brass bar, on the ledge beside the square.
    r.box({ name: 'brass bar', at: BAR_AT, rot: [0, BAR_TURN, 0], size: BAR, mass: 0.15, carry: true, metal: true });

    // The cell on a shelf high on the wall, + towards the cellar door.
    const cellAt: Vec3 = [-0.05, 2.395, WALL_FACE + 0.06];
    r.body({ name: 'cell shelf', fixed: true, color: WOOD, at: [0, 0, 0], parts: [part.box([0.3, 0.02, 0.12], { at: [cellAt[0], cellAt[1] - 0.055, WALL_FACE + 0.06] })] });
    const cell = r.battery({ name: 'cell', at: cellAt, rot: [0, 180, 0] });

    // The lamp, hanging from a block under the ceiling over the stair: a goal bulb, ringed in the goal's colour.
    const lampAt: Vec3 = [0.75, height - 0.1, WALL_FACE + 0.45];
    r.body({ name: 'ceiling block', fixed: true, color: WOOD, at: [0, 0, 0], parts: [part.box([0.2, 0.1, 0.12], { at: [lampAt[0], height - 0.05, lampAt[2]] })] });
    const lamp = r.bulb({ name: 'stair lamp', at: lampAt, rot: [180, 0, 0], goal: true });

    taut({ from: cell.plus, to: cellar.tongue, color: FEED, give: 0.03 });
    taut({ from: cell.minus, to: lamp.a, color: FEED, give: 0.03 });
    taut({ from: lamp.b, to: hatch.tongue, color: FEED, give: 0.03 });

    r.goal(
      r.outline(cellar.leaf, { at: [CELLAR.hinge, CELLAR.sill, WALL_FACE], rot: [0, 0, 0], angle: 5 }),
      r.outline(hatch.leaf, { at: [HATCH.hinge, HATCH.sill, WALL_FACE], rot: [0, 0, 0], angle: 5 }),
      lamp.lit,
    );
  },
});
