//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Mirror carriage: carry a mirror through three slotted gates without letting it turn, then turn it to send
// the lamp's beam into a target behind a screen.
//
// A lamp at the right end of a floor track shines left along it. A carriage on the track carries a mirror
// plate on an upright shaft, silvered on one face and bare on the other. Under the plate, a big gear on the
// shaft is turned by a small gear on a second shaft, whose pinion meshes a long toothed rack lying beside the
// track. The rack slides too, with its own handle. So the mirror turns by how far the carriage has moved along
// the rack, 15 degrees a stop: driven alone, the carriage rolls its pinion along the rack and the mirror turns
// as it goes; the rack alone turns the mirror where it stands; moved stop for stop together, the mirror travels
// without turning.
//
// The carriage starts partway along the track, midway between two sets of three thin gates, one towards the lamp and
// one towards the far end. Each gate is a pair of panels with an upright slot between them that passes the shaft, the
// beam and the plate only while the plate stands nearly edge-on: one stop of turn clears, two jam. The plate starts
// edge-on and clear of both sets, its silvered face towards the screen at the back. The target sits at the end of a
// long tunnel behind the screen, past one of the sets, and only the beam from the one stop the tunnel looks at,
// turned to run down it, reaches it. Driven alone, the carriage has rolled the mirror out of line by its second
// stop and the plate jams in the slots; turning the plate to aim first jams it too. The way through is to step the
// rack with the carriage, stop for stop, through the slots, and to turn the mirror only once it is past them.
//
// Variants: which set of gates the tunnel lies past, which stop it looks at and how it slants, and which side of the
// track the gear train runs on; so which way the carriage goes, how far, and how far and which way the plate is
// turned there. The lamp, carriage, plate, gates and screen, and the stops (19 for the carriage, 8 from its start
// towards the lamp and 10 away; 14 for the rack, 5 and 8), are the same in all three. In each, the rack stepped with
// the carriage four stops from the start brings the plate edge-on into the last slot of that set; then:
//   v0  the train and the rack in front of the track, towards the player; the tunnel past the far set, square to the
//       screen behind the first stop past the gates, 5 from the start. The carriage on to 5 and the rack back two,
//       to 2: the carriage three stops ahead of the rack, the plate turned 45 degrees.
//   v1  the train and the rack behind the track, the mirror image of v0's, so the same moves turn the plate the
//       other way; the tunnel past the set by the lamp, square behind the second stop past the gates, 6 from the
//       start towards the lamp. The carriage on to 6 and the rack back one towards the start, to its 3 on the lamp's
//       side: again the carriage three stops ahead of the rack in the way it went, which with the train behind
//       turns the plate's silvered face 45 degrees to the lamp.
//   v2  the train in front, as in v0; the tunnel past the far set, slanted 30 degrees towards the track's far end
//       and looking back at the fourth stop past the gates, 8 from the start. The carriage on to 8 and the rack on
//       two, to 6: the carriage two stops ahead, the plate turned 30 degrees.
//
// Each target is lit at its own pair of stops only, of every pair the carriage and the rack can reach. The answers
// lie on both sides of the start, and the plate gets past a set of gates only carried through it with the rack, so
// v1's answer lies on the way to neither of the others, nor they to it. v0's and v2's both lie past the far set and
// share the walk through it, but they are three carriage stops and four rack stops apart and want different turns,
// so neither is next to the other or on its way. No answer has a handle at an end of its travel or next to one.
// Driven alone, the carriage stalls at its second stop with the plate
// jammed two stops round; a Shift-click of it there and one of the rack straight after carry the plate through the
// far set at that turn, to the carriage's seventh stop and the rack's fifth: v2's turn, one stop short of its tunnel.
// A Shift-click of each straight after the other from the start carries the plate edge-on to the fifth and fifth
// stops either way. Played on another variant, an answer shows the lamp the plate's bare
// back (v0's and v2's on v1, v1's on either) or puts the beam into the screen just over a metre from the hole (v0's
// and v2's on each other); the nearest wrong pairs, the right turn a stop along, put it 17 to 20 cm beside the
// tunnel's line, into the screen.
//
// A player tells them apart by looking: where the hole in the screen is, right of the start behind the set by the
// lamp (v1), or left of it, just past the far set (v0) or further on and slanting (v2); and whether the rack runs in
// front of the track or behind it. Or by trying, cheaply and undoably: one click of the rack at the start shows which
// way it turns the plate, and with the plate past a set the beam shows where it meets the screen.
//
// The tunnels are long and the targets small, so only a beam within about 11 degrees of a tunnel's line, from near
// the stop it looks at, reaches its target. A carriage backed into the last gate of a set with the plate turned
// stalls with the end of the blade against it, or with the blade wedged in the slot, the plate turned on or back as
// far as the carriage went, and no such stall lights a target. v1's tunnel looks at the second stop past its set
// rather than the first because a carriage backed in from further out, with the plate turned past 45 degrees, stalls
// against the set by the lamp 48 degrees round, and from there the beam slants towards the lamp, down a tunnel at
// the first stop; at the far set the same stall throws the beam away from v0's. The plate's bare back shows which
// face is silvered.
//
// The mirror's drive is stiff and the carriage's weak: a plate turned too far meets the next gate with the end
// of its blade, square on, and the carriage stalls there rather than the plate being turned back into line.
// A stalled carriage backs off with its own handle, or goes on once the rack has turned the plate back. (The
// gearing only drives one way, so the rack can still be clicked on while the plate is jammed; the plate then
// presses on the slot and holds the carriage until the rack is brought back.)

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { deg, type Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const Z = -1.2; // the track's line, which the beam follows
const BEAM = 0.5;
const STEP = 0.2; // one stop of the carriage or the rack
const K = deg(15) / STEP; // the mirror turns 15 degrees for each stop the carriage moves along the rack
const XS = 0.2; // the carriage's start, midway between the two sets of gates
// Stops are counted from the start: positive away from the lamp (towards -x), negative towards it.
const C_LO = -8, C_HI = 10; // the carriage's
const R_LO = -5, R_HI = 8; // the rack's

// The gates: a set of three on each side of the start. The carriage's stops put the shaft midway between gates, so
// a plate's tip meets a gate partway through a move: with the carriage at most one stop ahead of the rack or behind
// it, the tip arrives within 10 degrees of edge-on and clears the slot's edge by 1.5 cm; one stop further out of step,
// it arrives 20 degrees or more off and the end of the blade butts against the gate at the slot's edge. At a stop, a
// plate turned one stop clears the slots by 1.8 cm. At the start, the plate stands clear of both sets.
const GATES = [0.3, 0.5, 0.7].flatMap((d) => [XS + d, XS - d]);
const THROUGH_STOPS = 4; // the stops from the start, either way, at which the plate stands in a set's slots
const SLOT = 0.12;
const GATE_T = 0.02;
const GATE_BOTTOM = 0.3; // the carriage, its gears and the rack run underneath
const GATE_TOP = 0.8;
const GATE_HALF = 0.52;
const PLATE: Vec3 = [0.36, 0.24, 0.03];
const BACK = 0.012; // the plate's bare back

// The gear train. The pinion rolls on the rack (RP), its small gear (RS) turns the mirror's big gear (RG):
// the mirror turns RS / (RG * RP) = K radians per metre of carriage travel along the rack.
const RP = 0.12, NP = 16;
const RS = 0.035, NS = 8;
const RG = RS / (RP * K), NG = 51; // 51 teeth: the small gear's tooth pitch
const PIN = RS + RG; // the pinion's shaft out from the mirror's, to the train's side of the track
const DECK_Y = 0.085;
const PINION_Y = 0.13;
const GEAR_Y = 0.2;

// The rack is long enough that the pinion stays on its teeth wherever the two slides stand.
const RACK_OUT = PIN + RP + 0.037; // the rack's middle out from the track's line
const RACK_Y = 0.11;
const RACK_LO = XS - (C_HI - R_LO) * STEP - RP - 0.04;
const RACK_HI = XS - (C_LO - R_HI) * STEP + RP + 0.04;
const RACK_X = (RACK_LO + RACK_HI) / 2;
const TOOTH = (2 * Math.PI * RP) / NP;

// The screen at the back, its tunnel and the target.
const ZS = Z - 0.85;
const HOLE = 0.2;
// The tunnel is long and the target small, so only a beam within about 11 degrees of the tunnel's line, from near
// the stop it looks at, reaches the target: a beam from a carriage stalled at the last gate of a set, with the plate
// turned however far, comes in too far off the line or too far along the screen.
const TUNNEL = 0.8;
const TARGET_R = 0.06;

const RAIL_LO = XS - C_HI * STEP - 0.4, RAIL_HI = XS - C_LO * STEP + 0.4;
const LAMP_X = RAIL_HI + 0.35;
const RACK_GRIP = LAMP_X + 0.3; // where the rack's handle starts: past the lamp, near the rack's end

/**
 * A version of the room: the side of the track the gear train and the rack run on (1 in front, towards the player;
 * -1 behind, the train's mirror image, which turns the mirror the other way); the carriage's stop the tunnel looks
 * at, counted from the start (positive past the far set of gates, negative past the near one, by the lamp); and how
 * many stops of turn from edge-on the plate needs there to send the beam down it (3, 45 degrees, for a tunnel square
 * to the screen; 2, 30 degrees, for one slanted 30 degrees towards the track's far end).
 */
interface Variant { train: 1 | -1; tunnel: number; turnStops: number }
const VARIANTS: readonly Variant[] = [
  { train: 1, tunnel: 5, turnStops: 3 },
  { train: -1, tunnel: -6, turnStops: 3 },
  { train: 1, tunnel: 8, turnStops: 2 },
];

// Through the set of gates on the tunnel's side, the rack stepped with the carriage stop for stop; then the carriage on
// to the stop the tunnel looks at, and the rack to where the plate's turn sends the beam down the tunnel.
const solve = ({ train, tunnel, turnStops }: Variant): SolutionStep[] => {
  const way = Math.sign(tunnel);
  const through: SolutionStep[] = Array.from({ length: THROUGH_STOPS }, () => [
    { click: 'carriage', times: way }, { click: 'rack', times: way },
  ] as SolutionStep[]).flat();
  const rackAt = tunnel - train * turnStops;
  const rackClicks = rackAt - way * THROUGH_STOPS;
  return [...through, { click: 'carriage', times: tunnel - way * THROUGH_STOPS }, ...(rackClicks ? [{ click: 'rack', times: rackClicks }] : [])];
};

/** Part yaw (degrees) that puts a gap (or a tooth) of an N-tooth gear at `angle` degrees round from +x towards +z. */
const phase = (n: number, angle: number, gap: boolean) => {
  const pitch = 360 / n, off = gap ? 0.5 : 0;
  return (Math.round(angle / pitch - off) + off) * pitch - angle;
};

const stopsFrom = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => (lo + i) * STEP);

export default defineRoom<Variant>({
  id: 'rolling-mirror',
  number: 67,
  title: 'Mirror carriage',
  group: 'Light and mirrors',
  abilities: ['combined-mechanisms'],
  goal: 'Light the target behind the screen.',
  notes: 'The carriage carries the mirror along the track; its pinion runs on the toothed rack, which slides too. The gates pass the plate only nearly edge-on.',
  palette: 'twilight',
  size: [9.5, 3, 6],
  spawn: { at: [XS + 0.2, 1.5], look: [XS + 0.2, 0.3, Z - 0.2] },
  variants: VARIANTS,
  solution: solve,
  build(r, { train, tunnel, turnStops }) {
    const PIN_Z = Z + train * PIN;
    const PITCH_Z = PIN_Z + train * RP; // where the rack's teeth meet the pinion
    const RACK_Z = Z + train * RACK_OUT;
    const XT = XS - tunnel * STEP; // the stop the tunnel looks at, past one set of gates
    // The plate turned that many stops sends the beam back 90 - 30 * turnStops degrees off square, towards the far end.
    const slant = deg(90 - 30 * turnStops), slantTan = trig.tan(slant), slantCos = trig.cos(slant);

    // The track: two rails with buffers at the ends.
    const track: PartDef[] = [];
    for (const dz of [-0.1, 0.1]) {
      track.push(part.box([RAIL_HI - RAIL_LO, 0.04, 0.05], { at: [(RAIL_LO + RAIL_HI) / 2, 0.02, Z + dz] }));
      for (const x of [RAIL_LO + 0.03, RAIL_HI - 0.03]) track.push(part.box([0.06, 0.08, 0.07], { at: [x, 0.04, Z + dz] }));
    }
    // The rack's guide, a low channel along the floor.
    const guideLo = RACK_LO - R_HI * STEP - 0.05, guideHi = RACK_HI - R_LO * STEP + 0.05;
    track.push(part.box([guideHi - guideLo, 0.05, 0.09], { at: [(guideLo + guideHi) / 2, 0.025, RACK_Z] }));
    r.body({ name: 'track', at: [0, 0, 0], fixed: true, parts: track });

    // The carriage: a low deck on four wheels, wide enough for the gear train on either side, with a post carrying its
    // handle at the front.
    const carriage = r.body({
      name: 'carriage', at: [XS, DECK_Y, Z], mass: 3, role: 'worked', linearDamping: 15,
      parts: [
        part.box([0.6, 0.05, 0.58]),
        part.box([0.05, 0.17, 0.05], { at: [0.27, 0.11, 0.2] }),
        ...[-0.22, 0.22].flatMap((x) => [-0.1, 0.1].map((dz) =>
          part.cylinder(0.03, 0.025, { at: [x, 0.07 - DECK_Y, dz], rot: [90, 0, 0], visualOnly: true, color: '#5d5878' }))),
      ],
    });
    const drive = r.slide(r.room, carriage, {
      at: [XS, DECK_Y, Z], axis: [-1, 0, 0], stops: stopsFrom(C_LO, C_HI), start: -C_LO,
      stiffness: 1500, damping: 160, maxForce: 25,
      handle: { name: 'carriage', at: [0.27, 0.15, 0.225], normal: [0, 0, 1] },
    });

    // The mirror: a big gear, a shaft up through the slots, the plate at beam height and a cap. The plate is silvered
    // on the face that starts towards the screen, and its back is bare.
    const mirror = r.body({
      name: 'mirror', at: [XS, GEAR_Y, Z], mass: 0.8, role: 'worked', friction: 0.5,
      parts: [
        part.gear(RG, 0.025, NG, { rot: [0, phase(NG, train > 0 ? 90 : 270, true), 0], color: 2, visualOnly: true }),
        part.cylinder(0.045, 0.05, { at: [0, -0.05, 0] }),
        part.cylinder(0.018, BEAM - PLATE[1] / 2 - 0.11, { at: [0, (BEAM - PLATE[1] / 2 + 0.11) / 2 - GEAR_Y, 0] }),
        part.box([PLATE[0], PLATE[1], PLATE[2] - BACK], { at: [0, BEAM - GEAR_Y, -BACK / 2], mirror: true }),
        part.box([PLATE[0], PLATE[1], BACK], { at: [0, BEAM - GEAR_Y, PLATE[2] / 2 - BACK / 2] }),
        part.cylinder(0.02, 0.04, { at: [0, BEAM + PLATE[1] / 2 + 0.02 - GEAR_Y, 0] }),
      ],
    });
    const turn = r.hinge(carriage, mirror, { at: [XS, GEAR_Y, Z], axis: [0, 1, 0], stiffness: 800, damping: 15, maxForce: 15 });

    // The pinion on its own shaft, with the small gear above it.
    const pinion = r.body({
      name: 'pinion', at: [XS, PINION_Y, PIN_Z], mass: 0.3, role: 'worked',
      parts: [
        part.gear(RP, 0.03, NP, { rot: [0, phase(NP, train > 0 ? 90 : 270, true), 0], color: 2, visualOnly: true }),
        part.gear(RS, 0.025, NS, { at: [0, GEAR_Y - PINION_Y, 0], rot: [0, phase(NS, train > 0 ? 270 : 90, false), 0], color: 2, visualOnly: true }),
        part.cylinder(0.012, GEAR_Y - PINION_Y + 0.05, { at: [0, (GEAR_Y - PINION_Y) / 2, 0], visualOnly: true }),
        part.cylinder(0.025, 0.06, { at: [0, 0.03, 0] }),
      ],
    });
    const roll = r.hinge(carriage, pinion, { at: [XS, PINION_Y, PIN_Z], axis: [0, 1, 0], stiffness: 60, damping: 3, maxForce: 20 });

    // The rack: a long bar with teeth along its face towards the track, sliding on its guide.
    const teeth: PartDef[] = [];
    for (let x = XS - Math.floor((XS - RACK_LO - 0.02) / TOOTH) * TOOTH; x < RACK_HI - 0.02; x += TOOTH) {
      teeth.push(part.box([TOOTH * 0.45, 0.03, 0.024], { at: [x - RACK_X, PINION_Y - RACK_Y, PITCH_Z - RACK_Z], color: 2, visualOnly: true }));
    }
    const rack = r.body({
      name: 'rack', at: [RACK_X, RACK_Y, RACK_Z], mass: 3, role: 'worked', linearDamping: 15,
      parts: [part.box([RACK_HI - RACK_LO, 0.08, 0.05]), ...teeth],
    });
    const slide = r.slide(r.room, rack, {
      at: [RACK_X, RACK_Y, RACK_Z], axis: [-1, 0, 0], stops: stopsFrom(R_LO, R_HI), start: -R_LO,
      stiffness: 1500, damping: 160, maxForce: 40,
      // In front of the track the handle faces the player; behind it, it stands on top, where it is seen over the track.
      handle: train > 0
        ? { name: 'rack', at: [RACK_GRIP - RACK_X, 0, 0.025], normal: [0, 0, 1] }
        : { name: 'rack', at: [RACK_GRIP - RACK_X, 0.04, 0], normal: [0, 1, 0] },
    });

    // The mirror turns by the carriage's travel less the rack's; the pinion rolls along the rack. The train behind the
    // track is the mirror image of the one in front, so each turns the other way.
    r.mix(turn, [[drive, -train * K], [slide, train * K]]);
    r.mix(roll, [[drive, train / RP], [slide, -train / RP]]);

    // The gates: each a pair of thin panels standing on legs, the slot an open gap between them.
    const gates: PartDef[] = [];
    const panelW = GATE_HALF - SLOT / 2, panelH = GATE_TOP - GATE_BOTTOM;
    for (const x of GATES) {
      for (const s of [-1, 1]) {
        gates.push(part.box([GATE_T, panelH, panelW], { at: [x, (GATE_BOTTOM + GATE_TOP) / 2, Z + s * (SLOT / 2 + panelW / 2)] }));
        gates.push(part.box([0.04, GATE_TOP, 0.04], { at: [x, GATE_TOP / 2, Z + s * (GATE_HALF + 0.02)] }));
      }
    }
    for (const side of [-1, 1]) {
      for (const s of [-1, 1]) gates.push(part.box([0.5, 0.03, 0.06], { at: [XS + side * 0.5, 0.015, Z + s * (GATE_HALF + 0.02)] }));
    }
    r.body({ name: 'gates', at: [0, 0, 0], fixed: true, friction: 0.5, parts: gates });

    // The lamp at the right end of the track.
    r.emitter({ name: 'lamp', at: [LAMP_X, BEAM, Z], dir: [-1, 0, 0] });

    // The screen at the back, a hole in it where the beam from the tunnel's stop meets it, and a long tunnel behind
    // along that beam, square to the screen or slanted. The hole is as wide as the tunnel where it crosses the screen.
    const sx0 = XS - 2.8, sx1 = XS + 1.8, sy = 0.95, st = 0.06, h = HOLE / 2, w = 0.03;
    const screenFront = ZS + st / 2, screenBack = ZS - st / 2;
    const mouthX = XT - (Z - screenFront) * slantTan; // the tunnel's middle at the screen's face
    const halfAlong = h / slantCos; // the tunnel's half-width, measured along the screen
    const holeLo = mouthX - halfAlong - st * slantTan, holeHi = mouthX + halfAlong; // the hole's edges
    const screen: PartDef[] = [
      part.box([holeLo - sx0, sy, st], { at: [(sx0 + holeLo) / 2, sy / 2, ZS] }),
      part.box([sx1 - holeHi, sy, st], { at: [(sx1 + holeHi) / 2, sy / 2, ZS] }),
      part.box([holeHi - holeLo, BEAM - h, st], { at: [(holeLo + holeHi) / 2, (BEAM - h) / 2, ZS] }),
      part.box([holeHi - holeLo, sy - BEAM - h, st], { at: [(holeLo + holeHi) / 2, (sy + BEAM + h) / 2, ZS] }),
    ];
    // A lining wall from the screen's back to the tunnel's end, spanning x0 to x1 (and y0 to y1) at the screen's face
    // and running back along the tunnel.
    const lining = '#4b4668';
    const wall = ({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }): PartDef => {
      if (slantTan === 0) {
        return part.box([x1 - x0, y1 - y0, TUNNEL], { at: [(x0 + x1) / 2, (y0 + y1) / 2, screenBack - TUNNEL / 2], color: lining });
      }
      const shiftAtBack = st * slantTan, shiftAtEnd = (st + TUNNEL) * slantTan;
      const corners = [x0, x1].flatMap((x) => [y0, y1].flatMap((y): Vec3[] => [
        [x - shiftAtBack, y, screenBack], [x - shiftAtEnd, y, screenBack - TUNNEL],
      ]));
      return part.hull(corners, { color: lining });
    };
    const f = 0.035, fz = screenFront + 0.006;
    for (const s of [-1, 1]) {
      screen.push(s < 0
        ? wall({ x0: mouthX - halfAlong - w / slantCos, x1: mouthX - halfAlong, y0: BEAM - h - w, y1: BEAM + h + w })
        : wall({ x0: mouthX + halfAlong, x1: mouthX + halfAlong + w / slantCos, y0: BEAM - h - w, y1: BEAM + h + w }));
      screen.push(wall({ x0: mouthX - halfAlong, x1: mouthX + halfAlong, y0: s < 0 ? BEAM - h - w : BEAM + h, y1: s < 0 ? BEAM - h : BEAM + h + w }));
      // A painted frame round the hole.
      screen.push(part.box([f, HOLE + 2 * f, 0.012], { at: [s < 0 ? holeLo - f / 2 : holeHi + f / 2, BEAM, fz], color: 1, visualOnly: true }));
      screen.push(part.box([holeHi - holeLo, f, 0.012], { at: [(holeLo + holeHi) / 2, BEAM + s * (h + f / 2), fz], color: 1, visualOnly: true }));
    }
    r.body({ name: 'screen', at: [0, 0, 0], fixed: true, parts: screen });
    const target = r.receiver({
      name: 'target', at: [mouthX - (st + TUNNEL) * slantTan, BEAM, screenBack - TUNNEL], facing: [trig.sin(slant), 0, slantCos], radius: TARGET_R,
    });

    r.goal(target.lit);
  },
});
