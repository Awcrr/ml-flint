//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Turntables and tube: a lamp, two mirrors on turntables, and a target at the far end of a long tube. No setting of the
// turntables lights it; the mirror on a turntable is a piece of its own, and lifts off.
//
// A long square tube lies on a pier and two legs at the back of the room, its mouth towards the player and the target
// closing its far end, 1.4 m in; a glass lid shows the inside. Two low turntables stand on the floor 1.0 m in front of
// the mouth, 0.58 m either side of the tube's line, and the lamp, in front of the left one, shines back onto it. Each
// turntable is a disc with a crank on a short post, clicked round and round 15 degrees a stop, and on each stands a
// mirror on a stand: a heavy round foot, a pole, and a plate silvered on both faces, framed in dark wood, at beam
// height. Each sits in a socket on its turntable and turns with it, but it is a separate piece the player can lift
// off, carry, turn 15 degrees at a time, and set down anywhere: the plate stands at beam height on the floor as on a
// turntable (the beam crosses it 4.5 cm off its middle either way, with 8.5 cm to spare).
//
// At the start the left mirror turns the lamp's beam square across the front of the tube onto the right mirror, which
// throws it into the mouth 30 degrees off the tube's line, onto the inside of the tube's left wall. A click back on
// the right turntable swings that beam round onto the tube's heading, but it runs beside the tube, 0.58 m off, onto
// the back wall; a click on throws it across the front of the tube to the left wall. Two clicks on the left turntable
// throw the lamp's beam into the mouth from the other side, onto the right wall. A beam reaches the target only
// straight down the tube, and both turntables stand off its line: no point within 0.26 m of either turntable's axis
// sees the target at all, and the mirror plates, with their frames, reach 0.18 m. So none of the 576 settings of the
// two lights it, with both mirrors on or either lifted off, nor would any setting however finely they were turned.
//
// The crux: the mirror is not part of the turntable. Lifted off the right turntable, turned one stop and set down on
// the floor where the beam crosses in front of the tube, it turns the beam straight down the tube onto the target.
// Two actions. The spot is plain once the mirror is a piece: the beam passes it from the start, and the right
// mirror's own near miss, a beam parallel to the tube 0.58 m to its side, shows how far the mirror must go. Set down
// at the one right heading, it lights the target anywhere over a patch about 22 cm across (along the beam, so the
// turned beam lands on the 24 cm target) by 20 cm (across it, the width of the plate). The other headings throw the
// beam 30 degrees or more off the tube's line, and the tube takes beams only within about 11 degrees of it. With the
// left turntable a click round, its beam crosses the tube's line nearer the mouth or further out, and the mirror
// set down there works too.
//
// The trap is the cranks. Every beam the turntables make is one of twelve headings, all but the tube's own visibly
// wrong, and the near misses (into the mouth onto a wall, from either side; parallel, beside the tube) all show the
// same thing: the beam needs to turn in front of the tube, where neither turntable stands.
//
// Variants: which mirror goes, how far it is turned, and where it is set down. The paragraphs above are v0. In each,
// the mirror that goes is the one the beam reaches second, set down where the beam that reaches it crosses the tube's
// line, parallel to the other mirror.
// - v1 is the room in a mirror, and further out: the turntables stand 1.3 m in front of the mouth and 0.75 m either
//   side, the lamp in front of the right one. The right mirror turns the beam square across the front of the tube to
//   the left mirror, which throws it into the mouth from the left, onto the right wall. The left mirror goes, turned a
//   stop the other way, and is set down where the beam crosses, 0.3 m nearer the player than v0's spot. Its near miss
//   is the left turntable a click on, parallel beside the tube, and its patch the same 22 by 20 cm.
// - v2 keeps v0's lamp and left turntable, with its mirror a stop on, so the lamp's beam slants back across the front
//   of the tube, 30 degrees off square, to the right turntable, which stands a third of a metre in front of the mouth
//   and 0.58 m beside it. Its mirror, lying along the tube's heading and so edge on to the player, throws the beam into
//   the mouth 60 degrees off the tube's line, onto the left wall just inside. The right mirror goes, turned two stops,
//   and is set down where the slanting beam crosses the tube's line, 0.33 m nearer the mouth than v0's spot. Met at 30
//   degrees, the plate shows less of its width: the patch is about 28 cm along the beam by 15 across it. Its near
//   misses are the right turntable two clicks back, parallel beside the tube, and the left a click on, into the mouth
//   from the left. A click back on the left gives v0's beam, and the right mirror set down on v0's spot at v0's
//   heading, three stops from its own, then works too.
//
// The trap holds alike in all three: no point within 0.26 m of a turntable's axis sees the target (0.37 m for v1's,
// 0.38 m for v2's right one), so no setting lights it, and every turntable beam fails on the tube's walls or beside it.
// No variant's answer opens another: v1's lifts the mirror the lamp shines on in v0 and v2, and theirs lift it in v1,
// putting the beam out; v0's sets v2's right mirror down a stop from its start, where v2's beam does not pass, and v2's
// sets v0's down two stops round, where v0's does not. A player tells them apart by looking: the lamp's side, where the
// turntables stand, and where the beam crosses the tube's line, which it shows from the start. Or by trying, cheaply
// and undoably: lifting the mirror the lamp shines on puts the beam out, and set back in its socket it takes the
// turntable's heading again.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const B = 0.83; // beam height
const XT = 0; // the tube's line
const ZW = -3; // the back wall
const LT = 1.4; // the tube's length
const BORE = 0.26;
const WALL = 0.03;
const ZM = ZW + LT; // the tube's mouth
const DP = 1.0; // the turntables stand this far in front of the mouth
const ZB = ZM + DP;
const O = DP * trig.tan(Math.PI / 6); // and this far either side of the tube's line: a beam 30 degrees off it reaches the mouth
const DECK = 0.09; // top of a turntable
const MY = B - 0.045; // the mirror plate's middle above the foot of its stand: 4.5 cm under the beam on a turntable, over it on the floor
const PLATE = 0.32, PH = 0.26;
const CLICK = 15;
const rad = (d: number) => (d * Math.PI) / 180;

// Headings in degrees from +x towards +z (towards the player), seen from above. A plate lying along heading t turns a
// beam arriving along heading a to 2t - a. A body's yaw is minus its heading; a click on (a left click) turns a
// turntable 15 degrees anticlockwise seen from above, taking 15 off its heading.
const LEFT = -45; // turns the lamp's beam (heading -90) to 0, square across the front of the tube to the right mirror
const RIGHT = -60; // turns that to -120: into the mouth, 30 degrees off the tube's line

// Each version: where the lamp stands (x, z); where each turntable stands, and its mirror's heading at the start (x, z,
// heading); and the answer: which mirror, where it goes down (x, z) and how far it is turned on the way (its yaw).
interface Version {
  lamp: [number, number];
  left: [number, number, number];
  right: [number, number, number];
  answer: { mirror: 'left' | 'right'; at: [number, number]; yaw: number };
}
const T30 = trig.tan(Math.PI / 6);
const DP1 = 1.3, ZB1 = ZM + DP1, O1 = DP1 * T30; // v1's turntables: further out, and wider apart to match
const ZR2 = ZM + O * T30; // v2's right turntable, a third of a metre in front of the mouth: 60 degrees off the tube's line
const VARIANTS: Version[] = [
  {
    lamp: [XT - O, ZB + 1.0], left: [XT - O, ZB, LEFT], right: [XT + O, ZB, RIGHT],
    answer: { mirror: 'right', at: [XT, ZB], yaw: -CLICK },
  },
  // The room in a mirror: the lamp before the right turntable, whose mirror (45) turns its beam to 180, across to the
  // left mirror (60), which throws it to -60, into the mouth from the left.
  {
    lamp: [XT + O1, ZB1 + 1.0], left: [XT - O1, ZB1, 60], right: [XT + O1, ZB1, 45],
    answer: { mirror: 'left', at: [XT, ZB1], yaw: CLICK },
  },
  // The left mirror a stop on (-60) turns the lamp's beam to -30, back across the front of the tube to the right mirror
  // (-90), which throws it to -150, into the mouth 60 degrees off its line.
  {
    lamp: [XT - O, ZB + 1.0], left: [XT - O, ZB, LEFT - CLICK], right: [XT + O, ZR2, -90],
    answer: { mirror: 'right', at: [XT, ZB - O * T30], yaw: -2 * CLICK },
  },
];

export default defineRoom({
  id: 'turntables-and-tube',
  number: 168,
  title: 'Turntables and tube',
  group: 'Light and mirrors',
  abilities: [],
  goal: 'Light the target at the end of the tube.',
  notes: 'A turntable clicks round 15 degrees at a time, and the mirror on it turns with it. The mirrors are silvered on both faces; the tube is not.',
  palette: 'orchard',
  size: [6, 3, 6],
  spawn: { at: [0.45, 2.7], look: [-0.05, 0.68, -1.8] },
  variants: VARIANTS,
  solution: ({ answer: { mirror, at: [x, z], yaw } }) => [
    { take: `${mirror} mirror` },
    { put: `${mirror} mirror`, at: [x, 0, z], yaw },
  ],
  build(r, { lamp, left, right }) {
    r.emitter({ name: 'lamp', at: [lamp[0], B, lamp[1]], dir: [0, 0, -1] });

    // A turntable on its plinth, with a crank on a post in front of its mirror, and the mirror on its stand in the
    // socket on top.
    const turntable = (side: string, [x, z, heading]: [number, number, number]) => {
      const plinth = r.body({ at: [x, 0, z], fixed: true, parts: [part.cylinder(0.27, 0.04, { at: [0, 0.02, 0] })] });
      const table = r.body({
        name: `${side} turntable`, at: [x, DECK, z], rot: [0, -heading, 0], mass: 3, role: 'worked',
        parts: [
          part.cylinder(0.24, 0.05, { at: [0, -0.025, 0] }),
          part.box([0.05, 0.34, 0.05], { at: [0, 0.17, 0.19] }),
        ],
      });
      r.hinge(plinth, table, {
        at: [x, DECK, z], axis: [0, 1, 0], wrap: true,
        stops: Array.from({ length: 24 }, (_, i) => rad(i * CLICK)), start: 0,
        stiffness: 60, damping: 12, maxForce: 20,
        handle: { name: `${side} turntable`, at: [0, 0.34, 0.19] },
      });
      // The stand is drawn in its materials, iron and wood, not in the colour of a piece that lifts.
      const wood = '#5e4535', iron = '#5a5753';
      const mirror = r.body({
        name: `${side} mirror`, at: [x, DECK, z], rot: [0, -heading, 0], mass: 1.5, carry: true, friction: 0.8,
        parts: [
          part.cylinder(0.12, 0.04, { at: [0, 0.02, 0], color: iron }),
          part.cylinder(0.016, MY - PH / 2 - 0.06, { at: [0, (MY - PH / 2 + 0.02) / 2, 0], color: iron }),
          part.box([PLATE, PH, 0.012], { at: [0, MY, 0], mirror: true }),
          part.box([0.02, PH + 0.04, 0.03], { at: [PLATE / 2 + 0.01, MY, 0], color: wood }),
          part.box([0.02, PH + 0.04, 0.03], { at: [-PLATE / 2 - 0.01, MY, 0], color: wood }),
          part.box([PLATE, 0.02, 0.03], { at: [0, MY + PH / 2 + 0.01, 0], color: wood }),
          part.box([PLATE, 0.02, 0.03], { at: [0, MY - PH / 2 - 0.01, 0], color: wood }),
        ],
      });
      r.seat({ name: `${side} socket`, body: table, at: [x, DECK, z], rot: [0, -heading, 0], attach: 'weld', holding: mirror });
    };
    turntable('left', left);
    turntable('right', right);

    // The tube: a square duct with a glass lid, on a pier at the back wall (which hides the target's post) and two
    // legs at its mouth, with a painted rim round the mouth.
    const zc = (ZW + ZM) / 2, h = BORE / 2, lo = B - h - WALL;
    const duct = '#56677a', rim = '#efe4cc';
    const tube: PartDef[] = [
      part.box([WALL, BORE + 2 * WALL, LT], { at: [XT - h - WALL / 2, B, zc], color: duct }),
      part.box([WALL, BORE + 2 * WALL, LT], { at: [XT + h + WALL / 2, B, zc], color: duct }),
      part.box([BORE, WALL, LT], { at: [XT, B - h - WALL / 2, zc], color: duct }),
      part.box([BORE, WALL, LT], { at: [XT, B + h + WALL / 2, zc], clear: true }),
      part.box([BORE + 2 * WALL, lo, 0.3], { at: [XT, lo / 2, ZW + 0.15] }),
      part.box([0.04, lo, 0.04], { at: [XT - h, lo / 2, ZM - 0.05] }),
      part.box([0.04, lo, 0.04], { at: [XT + h, lo / 2, ZM - 0.05] }),
    ];
    const f = 0.035, fz = ZM + 0.006;
    for (const s of [-1, 1]) {
      tube.push(part.box([f, BORE + 2 * WALL + 2 * f, 0.012], { at: [XT + s * (h + WALL + f / 2), B, fz], color: rim, visualOnly: true }));
      tube.push(part.box([BORE + 2 * WALL, f, 0.012], { at: [XT, B + s * (h + WALL + f / 2), fz], color: rim, visualOnly: true }));
    }
    r.body({ name: 'tube', at: [0, 0, 0], fixed: true, parts: tube });
    const target = r.receiver({ name: 'target', at: [XT, B, ZW + 0.06], facing: [0, 0, 1], radius: 0.12 });
    r.goal(target.lit);
  },
});
