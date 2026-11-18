//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Line shaft: a mill's ground floor 22 m long, a crank at its west end driving a line of eight shafts along the north
// wall to a sack hoist at the east end, and one gear on the line turning loose on its shaft.
//
// The floor is cut into nine bays 2.4 m wide by partitions running 3.6 m out from the north wall, and an aisle 2.4 m
// wide runs along the front past their mouths; the partitions run to the ceiling, so from the aisle a player sees into
// one bay at a time, and from inside a bay nothing of the next. The line runs along the north wall, 1.85 and 2.24 m
// up: eight shafts on hinges, S1 to S8, each passing through a partition in a bearing set in a timber post and
// carrying a gear at each end, its west gear in the middle of one bay and its east gear in the middle of the next. Odd
// shafts run low and even shafts high, so in the middle of bays 1 to 7 the east gear of one shaft meshes the west gear
// of the next, the pair turning in one upright plane (16 teeth, 20 cm radius, all fifteen gears alike). In bay 0 the
// crank, a short shaft below S1, turns S1's west gear through a pinion of 12 teeth; in bay 8 S8 carries a drum whose
// rope runs up over a pulley, out along the ceiling to a second pulley under the loft hatch, over the aisle at bay 8's
// mouth, and down to an 8 kg sack between two rails there, in sight from the whole aisle. On each
// end of each shaft a bevel wheel turns a small arbor pointing at the aisle, and the red flag on it turns over a white
// dial with a mark where the flag stood as built: the tell-tales, sixteen of them, two in each of bays 1 to 7 (the east
// end of one shaft, the west end of the next), one by the crank and one beyond the drum. Each gear carries a painted
// spoke on both faces. A spare gear hangs on a peg on the west wall of bay 0. A crank click is a fifth of a turn, and
// turns every shaft it reaches 54 degrees.
//
// Every gear lifts off its shaft and goes back on any of the fifteen places (set down on the floor as carried it stands
// on edge, laid flat it lies flat), and its bore shows on its hub once it is off, not on the shaft (see Other ways in):
// a black square in every gear but one, which has a round hole. A square bore sits on the shaft's square boss and turns
// with it (a weld seat); the round one turns freely on it (a hinge seat), so the shafts before it turn and those after
// it stand still. Its own shaft, still, holds its tell-tales on their marks while the loose gear itself turns with its
// neighbour, its spoke turned away from its shaft's dial. One gear on S2 or
// S3 has two teeth broken away across all but a bright sliver in the middle of the face (the chipped gear), facing the
// aisle a little below level; it meshes and drives as well as any. A belt from a pulley on S3 to a grindstone on the
// floor of bay 3 hangs slack and drives nothing. Twelve clicks after the line is whole lift the sack 2.81 m into its
// outline under the hatch, where the drum stops (S8's hinge is held there), and cranking on leaves it.
//
// The crux: fault diagnosis. Turn the crank, then go along the line and find the bay where one tell-tale
// has turned and the next stands on its mark: the loose gear is between them, and the one whose spoke has turned on a
// still shaft, or whose bore is round once it is off. Change it for the spare. The box: the fault is the part that
// looks broken. The trap: changing the chipped gear for the spare, which mends nothing; in v0 it meshes the loose gear
// itself, at the very joint where the motion stops, beside the slack belt.
//
// The variants: which place's gear is loose, at three joints along the line, none at an end, and which gear is
// chipped, one of three places on S2 and S3. Places are numbered from the crank, two to a shaft, west gear first
// (place 1 is S1's west gear, place 15 S8's).
//   v0  loose: place 7, S4's west gear, in bay 3    chipped: place 6, S3's east gear, meshing it
//   v1  loose: place 9, S5's west gear, in bay 4    chipped: place 3, S2's west gear, in bay 1
//   v2  loose: place 13, S7's west gear, in bay 6   chipped: place 5, S3's west gear, in bay 2
// Each is mended by one gear change at a different shaft, and no variant's change mends another: each swaps a sound
// gear in the others. A variant is told apart by trying (crank and look along the line) and by looking
// (the round bore, the place of the chip); the goal, the counts of everything and the room are the same in all three.
//
// Why it is built so:
// - Tell-tale dials, not flags on the shafts' ends: a flag on a short pole standing up from a shaft's end, turned 54
//   degrees, would still look upright from the aisle, since a shaft along the wall turns its flag toward and away from
//   a player in front of it, so it only shortens. A bevel pair at each end turns a flag over a dial facing the aisle
//   instead, where a turn of the shaft is a turn of the flag, seen square on.
// - Two teeth chipped, not one: one tooth broken away does not show from the aisle. Teeth are drawn by `part.gear`,
//   which cannot leave one out, so the chipped gear draws its own teeth, and its meshing is a `part.gear` 8 mm thick
//   inside them, which shows only at the chip as the bright sliver left in the middle of the face.
// - The crank turns S1 through a pinion of 12 teeth to 16, a fifth of a turn a click, so a click turns the line 54
//   degrees and no count of clicks up to six (a click, or a Shift click of five) brings a tell-tale back within 36
//   degrees of its mark (seven, 18; twenty, back on it). A quarter turn a click on S1 itself would bring every flag
//   back onto its mark at every fourth click.
// - 22 m, nine bays, the aisle 2.4 m wide, eight shafts. The chipped gear is on S2 or S3, not always two
//   shafts from the crank, so that in v0 it can mesh the loose gear.
// - The loose gear is never in bay 1 or 2: with it in bay 2 the route would be 8.8 m, and the walking budget a model is
//   given (five times the route, 44 m) would be spent by walking to the sack and back (37.6 m) and then mending the
//   line as the solution does. In bay 3 the same walk and a trip back for the spare take 64.8 m of 68.
// - Looking in the middle first is no shorter here, and the route is the solution's walk (it is not quite the shortest:
//   see Other ways in). On a line walked from its driven end every bay passed on the way is a look for nothing, so a
//   search that checks each joint in turn walks out to the fault and back, which is as short as the walk of a player
//   who knows which gear it is; a halving search that looks only where it halves walks as far or further (see
//   below). A halving search pays where each look costs something of its own; a walk along the line passing the
//   joints in order is no such cost. Rather than build a look that costs (a door to open at every bay), the room keeps
//   the diagnosis and scores the walk.
// - Abilities: experimentation only, not planning: a halving plan gains nothing here. The order the walk is scored by
//   (crank before walking out, the spare taken along and set down to free the place) is one step before another, not
//   the main difficulty.
// - The spare goes on its peg (a weld seat that takes any gear) or on any place on the line. A gear set down on the
//   floor as carried stands on edge; the solution lays it flat (its puts' rot), so taken up again it is tilted a
//   quarter before it goes on a shaft.
//
// How it is built: bayX gives each bay's middle; a shaft's body stands at its west gear's place and turns on a hinge
// about x (friction 40, so a still shaft does not creep while its loose gear turns on it: at 3 it creeps 0.6 degrees a
// click); its gears are pieces in seats on it, two at each place, a weld seat taking every square gear and a hinge seat
// taking only the round one (choosing by `accepts` models each bore's fit). Drive spreads by the spur gears meshing
// (Sim.updateFollows): a square gear's weld joins it to its shaft's hinge, the loose gear has its own seat hinge, so
// drive reaches it and stops there. The tell-tales are bodies on hinges about z, each coupled to its shaft's hinge
// (`r.couple`, one to one) through a drawn bevel pair 9 cm across; as `part.bevel` wheels meshing by where they sit
// they would turn alike, but the meshing search over 32 bevels would be most of a step (3 ms on the shared machine
// against Gatehouse's 0.4). Their solid is a disc on their axis behind the dial, so nothing hangs off it. The
// partitions are r.wall pieces either side of each post; the hangers and dials are one fixed body drawn only. S8's
// hinge has limits, the top one where the sack reaches its outline.
//
// Walks here are from where the player starts, along the aisle, at 1.6 m out.
// - The route (the solution's walks: out along the aisle to the bay of the fault and back): v0 13.6 m, v1 18.4, v2
//   28.0. A search that checks the tell-tales bay by bay from the crank walks the same, 1.0 times the route in all
//   three. A halving search that looks first in bay 4 (the middle of the seven joints), then halves what is left, and
//   looks nowhere else: v0 18.4 m (bay 4, then bay 3; 1.35 times the route, SPL 0.74), or 23.2 if it halves by bay 2
//   (1.71, SPL 0.59); v1 18.4 (1.0); v2 28.0 (bay 4, then bay 6; 1.0). One that looks into the bays it passes on the way
//   finds v0's fault on the way to bay 4 and walks the route. Going out without the spare, back for it and out again:
//   twice the route. Changing the chipped gear first: v0 27.2 m (2.0), v1 22.4 (1.22), v2 36.8 (1.31).
// - A click: the line comes to rest 1.5 to 1.8 s after it, the end of the line a little behind the crank. A still shaft
//   with the loose gear turning on it creeps 0.04 degrees a click over the first five (11 degrees after 240 clicks). A
//   step costs 1.0 to 1.7 ms on a loaded machine, against 0.4 for Gatehouse, nearly all of it the engine's (some ninety
//   bodies and sixty joints).
//
// Other ways in. The spare is the only gear free to go in; every place on the line drives, so taking a
// gear from one place to mend another breaks the line there. The loose gear can be found without cranking by taking
// gears off one by one and reading their bores; that still walks the line to the fault.
//
// - Taking the loose gear off, moving the next gear into its place and the spare into where that was also solves v0,
//   and still takes the insight.
// - Taking gears off one by one and reading the bores finds the fault with no crank test, at the route's walk, but it
//   costs an agent: a held gear shows only as a tinted copy, and one set on the floor stands on edge, its bore unseen.
// - The round bore cannot be told by eye on its shaft: the difference is a ring about 4 mm wide (bore 3.4 cm round,
//   shaft 3.0), the shaft hides the hub's east face and the dial its west, and bay 3 in v0 and v1 looks the same close
//   up. It is told only once the gear is off.
// - The route is not the shortest walk: from the front wall a bay's gears and dials are in reach and sight about
//   1.9 m short of its middle, so v0 can be walked in about 10 m against 13.6 (SPL is capped at 1, so no harm).
// - No variant's fix opens another, and the chipped gear mends nothing. A still shaft creeps 11 degrees after 240
//   clicks and 10.6 after 100 fast Shift clicks; the shafts past it and the sack stay still. The spare cannot go where the round gear is, gears
//   on the peg or the floor do not mesh, and the belt links only S3 to the grindstone.
// - The tell-tales read honestly, for a person and in an agent's frames, but 20 clicks (four Shift clicks) bring every
//   dial and spoke back onto its mark.
//
// So that it can be played with its goal hidden, the hoist stands out in the aisle at bay 8's mouth, 1 m in front of
// the north wall's partitions' ends: the sack, its ghost under the loft hatch and the hatch itself are in sight down
// the aisle from the crank, 19 m off, and from anywhere along it. Inside bay 8 the partitions would hide it from
// everywhere but bay 8's mouth, so a player not told the goal would have to walk 38 m there and back, against the
// scored walk, to find what the line is for. The way along the aisle to every fault's bay passes short of the hoist,
// and seeing the sack from the crank says only whether the line is whole, which the tell-tale by the crank and a walk
// along the line say anyway; where it is broken is still found bay by bay.

import { defineRoom, part, type BodyRef, type JointRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const toRadians = ({ degrees }: { degrees: number }) => (degrees * Math.PI) / 180;

// The mill floor: 22 m along x, 6 m deep, the north wall (-z) at the back. Partitions run from the north wall out to
// PARTITION_END, cutting the floor into nine bays 2.4 m wide, and an aisle runs along the front past their mouths.
const SIZE: Vec3 = [22, 3.6, 6];
const WEST = -SIZE[0] / 2, NORTH = -SIZE[2] / 2, CEILING = SIZE[1];
const BAY = 2.4;
const BAYS = 9;
/** The middle of bay `bay` (0 at the crank, 8 at the hoist) along x. */
const bayX = ({ bay }: { bay: number }) => -9.6 + BAY * bay;
const PARTITION_END = 0.6;
/** Where the robot walks along the aisle, in front of the partitions' ends. */
const AISLE_Z = 1.6;

// The line: eight shafts along the north wall, S1 at the crank to S8 at the hoist, each 2.4 m between its two gears.
// Odd shafts run low and even shafts high, so the east gear of each meshes the west gear of the next, the pair turning in
// one upright plane at a bay's middle.
const LINE_Z = NORTH + 0.45;
const R = 0.2, TEETH = 16, GH = 0.08, MESH = 0.965;
const CENTRES = MESH * 2 * R;
const Y_LOW = 1.85, Y_HIGH = Y_LOW + CENTRES;
const SHAFTS = 8;
const shaftY = ({ shaft }: { shaft: number }) => (shaft % 2 === 1 ? Y_LOW : Y_HIGH);
/** A high shaft's gears are turned half a tooth about the line, so their teeth fall between a low shaft's. */
const HALF_TOOTH = 180 / TEETH;
const phaseOf = ({ shaft }: { shaft: number }) => (shaft % 2 === 1 ? 0 : HALF_TOOTH);
const SHAFT_R = 0.03;

// The tell-tales: on each end of each shaft a bevel wheel turns a little arbor square to the line, pointing at the
// aisle, and the red flag on its end turns over a white dial facing the aisle, as far as the shaft turns. Each sits
// TELL past the shaft's gear (on S8, past the drum), where the shaft ends at its bevel.
const TELL = 0.2, TELL_S8 = 0.34;
const BEVEL_R = 0.045, BEVEL_H = 0.03;
/** From where the two arbors cross, out along each to its bevel's middle: equal 45-degree bevels meet at their apexes. */
const BEVEL_IN = BEVEL_R - BEVEL_H / 2;
/** How far in front of the line the dial's face stands, and the flag just in front of it. */
const DIAL_Z = 0.135, DIAL_R = 0.1;

// The gears: fifteen places along the line, numbered from the crank: place p is the west gear of shaft p/2 + 1 for
// even p, the east gear of shaft (p + 1)/2 for odd p. S8 has only its west gear and the drum.
const PLACES = 2 * SHAFTS - 1;
const shaftOfPlace = ({ place }: { place: number }) => Math.floor(place / 2) + 1;
const xOfPlace = ({ place }: { place: number }) => bayX({ bay: Math.ceil(place / 2) });
const gearName = ({ place }: { place: number }) => `gear ${place + 1}`;

// The crank: a short shaft below S1 at the west end, its pinion of 12 teeth meshing S1's west gear of 16. A click is a
// fifth of a turn of the crank, so each shaft turns 54 degrees a click, and no count of clicks up to six brings a
// tell-tale back within 36 degrees of its mark.
const RP = 0.15, NP = 12;
const Y_CRANK = Y_LOW - MESH * (R + RP);
const CRANK_STOPS = [0, 72, 144, 216, 288].map((degrees) => toRadians({ degrees }));
const STEP = ((2 * Math.PI) / 5) * (RP / R);

// The sack hoist: a drum on S8 in the last bay winds a rope up over two pulleys under the loft hatch and down to the
// sack, which rises between two rails.
const DRUM_R = 0.25, DRUM_L = 0.28;
const CLICKS = 12;
const WOUND = CLICKS * STEP - 0.05; // the drum stops here, so the twelfth click lifts the sack to the hatch and no further
const SLACK = 0.004;
const LIFT = WOUND * DRUM_R - SLACK;
const SACK: Vec3 = [0.42, 0.5, 0.36];
// The sack stands out in the aisle at bay 8's mouth, in sight from the whole aisle, its hatch in the ceiling over it.
const SACK_Z = PARTITION_END + 0.4, SACK_Y0 = SACK[1] / 2 + 0.002;
const PULLEY_R = 0.07, PULLEY_Y = 3.46;

// The spare gear's peg on the west wall in the crank's bay.
const PEG_AT: Vec3 = [WEST + 0.25, 1.25, -1.6];

const IRON = '#5f636b', DARK_IRON = '#3e4047', BORE = '#151311', PAINT = '#ece6d6', FLAG = '#c8372d', TIMBER = '#7a5a3c';
/** The bright grey of freshly broken iron, where the chipped gear's teeth broke away; and of a gear's turned hub. */
const BROKEN = '#b4b6bc', HUB = '#8d9098';
const SACKCLOTH = '#d8c49a';
const alongX = { rot: [0, 0, 90] as Vec3 };

/** The variants: which place's gear has the round bore (turns loose on its shaft), and which is chipped. */
interface Variant { loose: number; chipped: number }
const VARIANTS: readonly Variant[] = [
  { loose: 6, chipped: 5 },
  { loose: 8, chipped: 2 },
  { loose: 12, chipped: 4 },
];

/** The teeth broken away on the chipped gear, all but a sliver: the two facing the aisle, a little below level. */
const CHIP_TEETH = [3, 4];

/**
 * A gear turning about its body's x axis: drawn teeth (as `part.gear` draws them, tooth i pointing (0, -cos a, sin a)
 * for a = 360 i / TEETH), a solid disc of flats inside them so a gear set down rocks to rest, a hub, its bore (a dark
 * square, or a dark round hole) and a painted spoke on each face pointing up from the shaft as built. A chipped gear
 * draws its teeth itself, two of them broken away across all but a bright sliver in the middle of the face: the
 * meshing is a thin `part.gear` inside the drawn teeth, which shows only at the chip.
 */
function gearParts({ round, chipped, phase }: { round: boolean; chipped: boolean; phase: number }): PartDef[] {
  const angles = Array.from({ length: TEETH }, (_, index) => (360 * index) / TEETH);
  const points: Vec3[] = [];
  for (const angle of angles) {
    for (const side of [-0.4 * GH, 0.4 * GH]) points.push([side, -trig.cos(toRadians({ degrees: angle })) * 0.8 * R, trig.sin(toRadians({ degrees: angle })) * 0.8 * R]);
  }
  const drawn: PartDef[] = chipped
    ? [
      part.gear(R, 0.008, TEETH, { rot: [0, 0, -90], visualOnly: true, color: BROKEN }),
      part.cylinder(0.9 * R * 1.005, GH, { ...alongX, visualOnly: true, color: IRON }),
      ...angles.flatMap((angle, index) => CHIP_TEETH.includes(index) ? [] : [
        part.box([GH, 0.22 * R * 1.1, ((2 * Math.PI * R) / TEETH) * 0.5 * 1.12], {
          at: [0, -trig.cos(toRadians({ degrees: angle })) * 0.92 * R, trig.sin(toRadians({ degrees: angle })) * 0.92 * R], rot: [180 - angle, 0, 0], visualOnly: true, color: IRON,
        }),
      ]),
    ]
    : [part.gear(R, GH, TEETH, { rot: [0, 0, -90], visualOnly: true, color: IRON })];
  const spoke = ({ side }: { side: number }): PartDef => part.box([0.004, 0.09, 0.022], {
    at: [side * (GH / 2 + 0.002), 0.105 * trig.cos(toRadians({ degrees: phase })), -0.105 * trig.sin(toRadians({ degrees: phase }))], rot: [-phase, 0, 0],
    visualOnly: true, unlined: true, color: PAINT,
  });
  return [
    part.hull(points, { color: IRON }),
    ...drawn,
    part.cylinder(0.055, GH + 0.02, { ...alongX, visualOnly: true, color: HUB }),
    round
      ? part.cylinder(0.034, GH + 0.026, { ...alongX, visualOnly: true, unlined: true, color: BORE })
      : part.box([GH + 0.026, 0.044, 0.044], { visualOnly: true, unlined: true, color: BORE }),
    spoke({ side: -1 }), spoke({ side: 1 }),
  ];
}

/**
 * A small bevel wheel, drawn only: a cone cut off 45 degrees, its back face BEVEL_R round, axis along local Y with its
 * face toward +Y. The tell-tales' pairs are drawn so and coupled (`r.couple`) rather than meshed as `part.bevel`: 32
 * bevel parts would make the meshing search most of a step (3 ms a step, against 0.4 for Gatehouse).
 */
const bevelHull = (o: { rot: Vec3; at: Vec3 }): PartDef => {
  const points: Vec3[] = [];
  for (let index = 0; index < 20; index++) {
    const angle = (2 * Math.PI * index) / 20;
    points.push(
      [BEVEL_R * trig.cos(angle), -BEVEL_H / 2, BEVEL_R * trig.sin(angle)],
      [(BEVEL_R - BEVEL_H) * trig.cos(angle), BEVEL_H / 2, (BEVEL_R - BEVEL_H) * trig.sin(angle)],
    );
  }
  return part.hull(points, { ...o, visualOnly: true, color: IRON });
};

/** A shaft's bevel wheel at a tell-tale crossing `x` along it (body coordinates), its face toward the crossing. */
const shaftBevel = ({ x, way }: { x: number; way: 1 | -1 }): PartDef => bevelHull({ rot: [0, 0, way > 0 ? -90 : 90], at: [x - way * BEVEL_IN, 0, 0] });

/**
 * A tell-tale's arbor, built at the crossing: its bevel wheel, the arbor out to the dial, a small solid disc on its axis
 * behind the dial (so it weighs nothing off its axis and hangs where it is put), and the flag pointing up over the dial.
 */
const tellParts = (): PartDef[] => [
  bevelHull({ rot: [-90, 0, 0], at: [0, 0, BEVEL_IN] }),
  part.cylinder(0.01, DIAL_Z - BEVEL_R + 0.012, { rot: [90, 0, 0], at: [0, 0, (DIAL_Z + BEVEL_R + 0.012) / 2], visualOnly: true, color: DARK_IRON }),
  part.cylinder(0.035, 0.02, { rot: [90, 0, 0], at: [0, 0, 0.085], color: DARK_IRON }),
  part.box([0.024, 0.088, 0.006], { at: [0, 0.047, DIAL_Z + 0.009], visualOnly: true, color: FLAG }),
  part.cylinder(0.014, 0.008, { rot: [90, 0, 0], at: [0, 0, DIAL_Z + 0.01], visualOnly: true, color: FLAG }),
];

/** A tell-tale's dial at a crossing (world coordinates): a white face with a dark mark where the flag stands as built. */
const dialParts = ({ at: [x, y, z] }: { at: Vec3 }): PartDef[] => [
  part.cylinder(DIAL_R, 0.008, { rot: [90, 0, 0], at: [x, y, z + DIAL_Z - 0.004], color: PAINT }),
  part.box([0.01, 0.03, 0.004], { at: [x, y + DIAL_R - 0.02, z + DIAL_Z + 0.001], unlined: true, color: DARK_IRON }),
  part.box([0.02, 0.16, 0.012], { at: [x, y + DIAL_R + 0.06, z + DIAL_Z - 0.014], color: DARK_IRON }),
  part.box([0.02, 0.02, DIAL_Z + z - NORTH - 0.02], { at: [x, y + DIAL_R + 0.13, (NORTH + z + DIAL_Z - 0.02) / 2], color: DARK_IRON }),
];

export default defineRoom<Variant>({
  id: 'line-shaft',
  number: 298,
  title: 'Line shaft',
  group: 'Gears and cranks',
  abilities: ['experimentation'],
  goal: 'Raise the sack at the far end of the line to the loft hatch.',
  notes: 'The crank turns the first shaft through its pinion, and each shaft turns the next through a pair of gears whose teeth meet. A gear with a square bore turns with its shaft; one with a round bore turns freely on it. Every gear lifts off its shaft and goes on any place on the line. The tell-tale on each end of a shaft turns its flag as far as the shaft turns. The last shaft winds the sack\'s rope on its drum.',
  palette: 'workshop',
  size: SIZE,
  spawn: { at: [bayX({ bay: 0 }) + 0.4, AISLE_Z], look: [bayX({ bay: 0 }) + 0.1, 1.75, LINE_Z] },
  body: true,
  dressing: { rug: false, plants: false },
  variants: VARIANTS,
  route: 'solution',
  solution: (v): SolutionStep[] => {
    const bay = Math.ceil(v.loose / 2), shaft = shaftOfPlace({ place: v.loose }), x = bayX({ bay: bay });
    const flat: Vec3 = [0, 0, 90];
    return [
      { click: 'crank', times: 1 },
      { take: 'spare gear' },
      { walk: [x, AISLE_Z] },
      { put: 'spare gear', at: [x - 0.55, 0, 0.1], rot: flat },
      { take: gearName({ place: v.loose }) },
      { put: gearName({ place: v.loose }), at: [x + 0.55, 0, 0.1], rot: flat },
      { take: 'spare gear' },
      { put: 'spare gear', at: [x, shaftY({ shaft: shaft }), LINE_Z], rot: [phaseOf({ shaft: shaft }), 0, 0] },
      { walk: [bayX({ bay: 0 }) + 0.4, AISLE_Z] },
      { click: 'crank', times: CLICKS },
    ];
  },
  build(r, v) {
    // The partitions: each a wall from the north wall to the aisle, broken where a shaft runs through it by a timber
    // post with a bearing, the hole round the shaft 16 cm across and 14 cm high.
    const HOLE = 0.16;
    for (let index = 0; index < BAYS - 1; index++) {
      const x = bayX({ bay: index }) + BAY / 2, y = shaftY({ shaft: index + 1 });
      r.wall({ name: `partition ${index + 1} back`, from: [x, NORTH], to: [x, LINE_Z - HOLE / 2] });
      r.wall({ name: `partition ${index + 1}`, from: [x, LINE_Z + HOLE / 2], to: [x, PARTITION_END] });
      r.body({
        name: `post ${index + 1}`, at: [x, 0, LINE_Z], fixed: true, color: TIMBER,
        parts: [
          part.box([0.12, y - 0.07, HOLE], { at: [0, (y - 0.07) / 2, 0] }),
          part.box([0.12, CEILING - y - 0.07, HOLE], { at: [0, (CEILING + y + 0.07) / 2, 0] }),
          ...[-1, 1].map((side) => part.box([0.05, 0.13, 0.15], { at: [side * 0.085, y, 0], visualOnly: true, color: DARK_IRON })),
        ],
      });
    }

    // The crank: a short shaft below S1, its pinion meshing S1's west gear; turned a half tooth so the teeth interleave.
    const crank = r.body({
      name: 'crank shaft', at: [bayX({ bay: 0 }), Y_CRANK, LINE_Z], rot: [180 / NP, 0, 0], mass: 2, role: 'worked',
      parts: [
        part.gear(RP, GH, NP, { rot: [0, 0, -90], visualOnly: true, color: IRON }),
        part.cylinder(0.75 * RP, 0.8 * GH, { ...alongX, color: IRON }),
        part.cylinder(SHAFT_R, 0.7, { ...alongX, at: [-0.1, 0, 0], color: DARK_IRON }),
      ],
    });
    r.hinge(null, crank, {
      name: 'crank', at: [bayX({ bay: 0 }), Y_CRANK, LINE_Z], axis: [1, 0, 0], stops: CRANK_STOPS, wrap: true,
      stiffness: 60, damping: 10, maxForce: 30,
      handle: { name: 'crank', at: [0.26, 0, 0], normal: [1, 0, 0] },
    });

    // The shafts, each on its own hinge, with a square boss at each gear's place, a bevel wheel on each end for its
    // tell-tale, on S8 the drum, and on S3 the pulley of the grindstone's belt.
    const shafts: BodyRef[] = [], joints: JointRef[] = [], crossings: Vec3[] = [];
    for (let shaft = 1; shaft <= SHAFTS; shaft++) {
      const west = bayX({ bay: shaft - 1 }), east = bayX({ bay: shaft }), y = shaftY({ shaft: shaft });
      const westCross = -TELL, eastCross = east - west + (shaft === SHAFTS ? TELL_S8 : TELL);
      const start = westCross + BEVEL_H / 2, end = eastCross - BEVEL_H / 2;
      const places = shaft === SHAFTS ? [0] : [0, east - west];
      const parts: PartDef[] = [
        part.cylinder(SHAFT_R, end - start, { ...alongX, at: [(start + end) / 2, 0, 0], color: DARK_IRON }),
        ...places.map((x) => part.box([0.14, 0.046, 0.046], { at: [x, 0, 0], visualOnly: true, color: DARK_IRON })),
        shaftBevel({ x: westCross, way: -1 }),
        shaftBevel({ x: eastCross, way: 1 }),
      ];
      crossings.push([west + westCross, y, LINE_Z], [west + eastCross, y, LINE_Z]);
      if (shaft === SHAFTS) {
        const at: Vec3 = [east - west, 0, 0];
        parts.push(
          part.cylinder(DRUM_R, DRUM_L, { ...alongX, at, color: TIMBER }),
          ...[-1, 1].map((side) => part.cylinder(DRUM_R + 0.04, 0.02, { ...alongX, at: [at[0] + side * (DRUM_L / 2 + 0.01), 0, 0], color: TIMBER })),
        );
      }
      if (shaft === 3) parts.push(part.pulley(0.12, 0.06, { ...alongX, at: [east - west - 0.6, 0, 0], color: IRON }));
      const body = r.body({ name: `shaft ${shaft}`, at: [west, y, LINE_Z], mass: 6, role: 'worked', parts });
      shafts.push(body);
      joints.push(r.hinge(null, body, {
        name: `shaft ${shaft} bearings`, at: [west, y, LINE_Z], axis: [1, 0, 0], friction: 40, stiffness: 400, damping: 25, maxForce: 150,
        ...(shaft === SHAFTS ? { limits: [-60, WOUND] as [number, number] } : {}),
      }));
    }

    // The tell-tales, each on an arbor of its own square to the line, turned by its shaft's bevel wheel: the west
    // end's one way and the east end's the other, as the two pairs face.
    crossings.forEach((at, index) => {
      const tell = r.body({ name: `tell-tale ${index + 1}`, at, mass: 0.8, role: 'worked', parts: tellParts() });
      const arbor = r.hinge(null, tell, { name: `tell-tale ${index + 1} arbor`, at, axis: [0, 0, 1], friction: 2 });
      r.couple(joints[Math.floor(index / 2)], arbor, index % 2 === 0 ? -1 : 1);
    });

    // The hangers: a bracket from the north wall to a bearing near each end of each shaft, and the tell-tales' dials, on
    // straps from the wall; drawn only.
    const hangers: PartDef[] = crossings.flatMap((at) => dialParts({ at }));
    for (let shaft = 1; shaft <= SHAFTS; shaft++) {
      const y = shaftY({ shaft: shaft });
      for (const x of [bayX({ bay: shaft - 1 }) + 0.62, bayX({ bay: shaft }) - 0.62]) {
        hangers.push(
          part.box([0.06, 0.06, LINE_Z - NORTH - 0.05], { at: [x, y, (NORTH + LINE_Z - 0.05) / 2], color: DARK_IRON }),
          part.box([0.1, 0.11, 0.11], { at: [x, y, LINE_Z], color: DARK_IRON }),
          part.box([0.14, 0.22, 0.02], { at: [x, y, NORTH + 0.01], color: DARK_IRON }),
        );
      }
    }
    r.body({ name: 'hangers', at: [0, 0, 0], fixed: true, parts: hangers.map((p) => ({ ...p, visualOnly: true })) });

    // The gears: square bores but the loose one's, round; one chipped.
    const gears: BodyRef[] = [];
    for (let place = 0; place < PLACES; place++) {
      const shaft = shaftOfPlace({ place: place }), phase = phaseOf({ shaft: shaft });
      gears.push(r.body({
        name: gearName({ place: place }), at: [xOfPlace({ place: place }), shaftY({ shaft: shaft }), LINE_Z], rot: [phase, 0, 0], mass: 1.5, carry: true, role: 'loose',
        angularDamping: 2, parts: gearParts({ round: place === v.loose, chipped: place === v.chipped, phase }),
      }));
    }
    const spare = r.body({
      name: 'spare gear', at: PEG_AT, mass: 1.5, carry: true, role: 'loose', angularDamping: 2,
      parts: gearParts({ round: false, chipped: false, phase: 0 }),
    });
    const square = [...gears.filter((_, place) => place !== v.loose), spare], round = [gears[v.loose]];
    for (let place = 0; place < PLACES; place++) {
      const shaft = shaftOfPlace({ place: place });
      const at: Vec3 = [xOfPlace({ place: place }), shaftY({ shaft: shaft }), LINE_Z], rot: Vec3 = [phaseOf({ shaft: shaft }), 0, 0], body = shafts[shaft - 1];
      r.seat({ name: `place ${place + 1}`, body, at, rot, attach: 'weld', accepts: square, holding: place === v.loose ? undefined : gears[place] });
      r.seat({ name: `place ${place + 1} loose`, body, at, rot, attach: 'hinge', axis: [1, 0, 0], accepts: round, holding: place === v.loose ? gears[place] : undefined });
    }

    // The spare's peg, on the west wall of the crank's bay.
    const peg = r.body({
      name: 'gear peg', at: [0, 0, 0], fixed: true, color: TIMBER,
      parts: [
        part.box([0.03, 0.3, 0.3], { at: [WEST + 0.015, PEG_AT[1] + 0.05, PEG_AT[2]] }),
        part.cylinder(0.012, 0.36, { ...alongX, at: [WEST + 0.2, PEG_AT[1], PEG_AT[2]], visualOnly: true, color: DARK_IRON }),
      ],
    });
    r.seat({ name: 'peg', body: peg, at: PEG_AT, attach: 'weld', accepts: [...gears, spare], holding: spare });

    // The grindstone in bay 3, off the line: its belt from S3's pulley hangs slack, and drives nothing.
    const stoneX = bayX({ bay: 3 }) - 0.6, stoneY = 0.55, stoneZ = -1.65;
    r.body({
      name: 'grindstone frame', at: [stoneX + 0.17, 0, stoneZ], fixed: true, color: TIMBER,
      parts: [
        ...[-0.11, 0.13].map((dx) => part.box([0.06, stoneY + 0.04, 0.08], { at: [dx, (stoneY + 0.04) / 2, 0] })),
        part.box([0.6, 0.06, 0.5], { at: [0, 0.03, 0] }),
      ],
    });
    const stone = r.body({
      name: 'grindstone', at: [stoneX, stoneY, stoneZ], mass: 12, role: 'worked',
      parts: [
        part.pulley(0.1, 0.05, { ...alongX, color: IRON }),
        part.cylinder(0.02, 0.48, { ...alongX, at: [0.17, 0, 0], visualOnly: true, color: DARK_IRON }),
        part.cylinder(0.34, 0.12, { ...alongX, at: [0.17, 0, 0], color: '#b9b2a6' }),
      ],
    });
    const stoneJoint = r.hinge(null, stone, { at: [stoneX, stoneY, stoneZ], axis: [1, 0, 0], friction: 4 });
    r.belt({
      name: 'grindstone belt',
      pulleys: [
        { joint: joints[2], radius: 0.12, at: [stoneX, Y_LOW, LINE_Z] },
        { joint: stoneJoint, radius: 0.1 },
      ],
      slack: 0.35, color: '#6b4a2c',
    });

    // Dressing along the floor: sacks in bays 1 and 5, a bin in bay 7.
    for (const bay of [1, 5]) {
      r.body({
        name: `sacks ${bay}`, at: [bayX({ bay: bay }) - 0.75, 0, -0.6], fixed: true, color: SACKCLOTH,
        parts: [
          part.box([0.5, 0.36, 0.7], { at: [0, 0.18, 0] }),
          part.box([0.5, 0.36, 0.7], { at: [0, 0.54, 0.02], rot: [0, 6, 0] }),
        ],
      });
    }
    r.body({
      name: 'bin', at: [bayX({ bay: 7 }) + 0.6, 0, -1.2], fixed: true, color: TIMBER,
      parts: [part.box([0.8, 0.9, 0.8], { at: [0, 0.45, 0] })],
    });

    // The hoist: rails the sack rises between, out in the aisle at bay 8's mouth, a beam along the ceiling from the
    // north wall to the loft hatch over the aisle, carrying the two pulleys, and the hatch.
    const hoistX = bayX({ bay: 8 });
    const frame = r.body({
      name: 'hoist frame', at: [hoistX, 0, 0], fixed: true, color: TIMBER,
      parts: [
        ...[-1, 1].map((side) => part.box([0.04, CEILING - 0.05, 0.06], { at: [side * (SACK[0] / 2 + 0.05), (CEILING - 0.05) / 2, SACK_Z] })),
        part.box([0.1, 0.06, SACK_Z - NORTH + 0.4], { at: [0.12, CEILING - 0.03, (NORTH + SACK_Z + 0.4) / 2], visualOnly: true }),
        ...[LINE_Z + DRUM_R + PULLEY_R, SACK_Z - PULLEY_R].flatMap((z) => [
          part.cylinder(PULLEY_R, 0.04, { ...alongX, at: [0, PULLEY_Y, z], visualOnly: true, color: IRON }),
          part.box([0.02, CEILING - PULLEY_Y, 0.03], { at: [0.04, (CEILING + PULLEY_Y) / 2, z], visualOnly: true, color: DARK_IRON }),
        ]),
        part.box([0.9, 0.006, 0.9], { at: [0, CEILING - 0.004, SACK_Z], visualOnly: true, unlined: true, color: '#1d1a17' }),
        ...[-1, 1].flatMap((side) => [
          part.box([1.0, 0.04, 0.06], { at: [0, CEILING - 0.02, SACK_Z + side * 0.48], visualOnly: true }),
          part.box([0.06, 0.04, 1.0], { at: [side * 0.48, CEILING - 0.02, SACK_Z], visualOnly: true }),
        ]),
      ],
    });
    const sack = r.body({
      name: 'sack', at: [hoistX, SACK_Y0, SACK_Z], mass: 8, role: 'cargo', color: SACKCLOTH, linearDamping: 0.5,
      parts: [
        part.box(SACK, {}),
        part.cylinder(0.06, 0.08, { at: [0, SACK[1] / 2 + 0.04, 0], color: SACKCLOTH }),
        part.cylinder(0.02, 0.03, { at: [0, SACK[1] / 2 + 0.095, 0], visualOnly: true, color: DARK_IRON }),
      ],
    });
    r.slide(frame, sack, { at: [hoistX, SACK_Y0, SACK_Z], axis: [0, 1, 0], limits: [0, LIFT + 0.12], friction: 10 });
    const leave = LINE_Z + DRUM_R;
    const points: [BodyRef, Vec3][] = [
      [frame, [hoistX, Y_HIGH, leave]],
      [frame, [hoistX, PULLEY_Y, leave]],
      [frame, [hoistX, PULLEY_Y + PULLEY_R, leave + PULLEY_R]],
      [frame, [hoistX, PULLEY_Y + PULLEY_R, SACK_Z - PULLEY_R]],
      [frame, [hoistX, PULLEY_Y, SACK_Z]],
      [sack, [hoistX, SACK_Y0 + SACK[1] / 2 + 0.1, SACK_Z]],
    ];
    const run = points.slice(1).reduce((sum, [, point], index) => sum + trig.hypot(...([0, 1, 2].map((axis) => point[axis] - points[index][1][axis]) as Vec3)), 0);
    r.cable({ name: 'sack rope', points, length: run + SLACK, drum: { joint: joints[SHAFTS - 1], radius: DRUM_R } });

    r.goal(r.outline(sack, { at: [hoistX, SACK_Y0 + LIFT, SACK_Z], vertical: 0.04 }));
  },
});
