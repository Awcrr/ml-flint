//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Splitters and shutter: a lamp, two glass splitters, a mirror and a dark shutter on turntables, and three targets
// round the second splitter. Light the near and far targets and leave the middle one dark.
//
// The lamp on the left wall shines a level beam along the room, 1.55 m in front of the back wall. 0.7 m on stands the
// root splitter, a glass plate: half the beam goes straight on through it, whatever way it faces, and half is turned
// off its face. The straight half runs 1.35 m on to the junction splitter. The middle target stands 1.2 m to the
// junction's right, on the lamp's line. The shutter, a dark plate, stands halfway between the splitters, lying along
// the beam 13 cm behind it; two clicks either way swing it across. Set right, the root turns its other half onto the
// detour mirror, which can send it on into the junction, and the near and far targets stand on the two lines along
// which the junction can share out the mirror's beam: one straight on through it, one turned off its face. Where the
// mirror and those two targets stand is what the variants change (below). Each plate turns on a turntable with a
// crank on top, 22.5 degrees a click, round and round: the eight ways a two-faced plate can face.
//
// At the start the junction turns the straight beam onto the near target and passes the rest on to the middle one:
// two targets lit, one of them the wrong one. Whatever reaches a splitter, half goes straight through, so at every
// setting of the junction the straight beam lights the middle target, and the only shutter stands before the
// junction, so shutting it puts the near target out too. The near target has to take its light from the mirror's
// beam instead, which the junction then shares between the two wanted targets: the root turned so its other half
// reaches the mirror, the mirror so it sends that into the junction, the junction so it shares it out between the
// near and far targets, and the shutter shut (the middle target goes dark).
//
// Variants: where the mirror stands, and with it the near and far targets, so which way the root, the mirror and the
// junction must face. Clicks from the start, left positive; the shutter takes two in each.
//   v0: the mirror 1.65 m left of the junction and 1.65 m nearer, in front of the root. The root turns its other half
//      back towards the player and to the left onto it, and the mirror sends it on the diagonal back to the right
//      through the junction onto the far target, 1.7 m beyond; the junction turns it forward onto the near target,
//      1.65 m straight in front of the junction, level with the mirror. Root -2, mirror 3, junction 1.
//   v1: the mirror 1.13 m left of the junction and 1.13 m behind it, behind the root. The root turns its other half
//      away from the player onto it, and the mirror sends it on the diagonal forward to the right through the
//      junction onto the near target, 0.99 m right of the junction and 0.99 m nearer; the junction, lying along the
//      lamp's line, turns it back onto the far target, where v0's stands. Root 2, mirror -3, junction 1.
//   v2: the mirror 1.05 m right of the junction and 1.05 m nearer. The root turns its other half to the right onto
//      it, passing 0.59 m in front of the junction, and the mirror sends it on the diagonal back to the left through
//      the junction onto the far target, 1.2 m left of the junction and 1.2 m behind it; the junction turns it forward
//      onto the near target, where v0's stands. Root -3, mirror 1, junction 3.
// At the start the root throws its other half past the junction onto the right wall in v0 and v1, and onto the back
// wall behind the lamp in v2; the mirror gets nothing. Played on another variant, each answer turns the root's other
// half away from that variant's mirror and lights no target at all; and since every two answers differ in both the
// root and the mirror, and the third's root and mirror are neither's, no sweep from one answer to another passes
// through the third. A player tells the variants apart by looking: the mirror stands in front of the root on the
// left (v0), behind the root, seen from the start between it and the shutter (v1), or in front of the junction on
// the right (v2); the near target stands straight in front of the junction or in front and to its right, and the
// far target behind it to the right or, seen between the root and the shutter, to the left. Or by trying: a few
// clicks of the root sweep its other half round the room until it finds the mirror.
//
// The trap is the shutter, with the near target already lit: it puts out both. Turning the junction instead only
// swings the turned half off the near target. In v0, one click short, the mirror throws its beam level across the
// room straight onto the near target: lit, but by a beam that reaches neither the junction nor the far target, so
// with the shutter shut the near target is lit alone. In v1, one click short, the mirror throws its beam level along
// the back of the room straight onto the far target; in v2, with the junction left as it starts, edge-on to the
// mirror's beam, the junction passes all of that on to the far target. Either way all three targets light, and
// shutting the shutter leaves the far target lit alone. In each the straight beam can light the far target too, off
// the junction turned round, but only with the middle one.
//
// Five of the 4096 settings open the room in each variant: root, mirror and junction each at one stop and the shutter
// at any of its five closed ones. The plates have rails above and below the glass and no posts at its ends, so a
// plate edge-on to a beam meets it with its own edge: the junction edge-on still passes the straight beam to the
// middle target. The targets are 13 cm in radius; with them 3 cm smaller or larger, or any one plate a quarter of a
// degree off its stop, the same five settings open each variant and no other. In v1 and v2 every beam of the answer
// meets its target face on, and the answer still opens with the root, mirror and junction all a quarter of a degree
// off at once, whichever way each (v0, whose near target is turned between the junction's beam and the mirror's level
// one, does not with its root and junction off clockwise, seen from above, and its mirror anticlockwise; the plates
// rest within a thousandth of a degree of their stops). The player starts in front and to the left of the junction,
// where no target stands in front of another target or a turntable.
//
// No answer needs a plate between two stops, but a few beams pass just outside a target, a tenth of a click off it (2
// to 3 degrees of plate), and none is on the way to an answer. In v0 the root at -1, one click short of its answer and
// passed on the way there, throws its other half 5 cm past the near target's rim (seen along the beam) whatever the
// others do; at 3, with the junction at 2 or -2, it turns the straight beam the junction sends back to it 3 cm past
// the same rim. In v2 one setting (root 3, mirror 1, junction 1, the shutter open) passes a beam 2 cm past the far
// target's rim, and its other near misses are 8 cm or more; v1 has none within 15 cm. They could only be moved by
// moving the near target, the mirror or the root, which v0's answer and trap pin in place.
//
// With the goal hidden (default) the room shows its goal: the middle target's disc lights red (look 'dark'), not in the
// goal's colour, so it reads as one to leave dark, and the near and far targets' light in the goal's colour. The
// middle target starts lit, and with the shutter left open at the answer, all three lit in the goal's colour would not
// say why the room stays shut. It stands in the same place, and looks the same, in every variant.

import { defineRoom, not, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const W = 6, D = 6;
const Y = 1.15; // beam height
const JX = -0.7, JZ = -1.45; // the junction splitter's axis; the lamp's beam runs along z = JZ
const RX = JX - 1.35; // the root splitter, on the beam
const LX = RX - 0.7; // the lamp, on the left wall
const SX = (RX + JX) / 2, SZ = JZ - 0.13; // the shutter's axis, halfway along and 13 cm behind the beam
const CLICK = 22.5; // degrees a turntable turns per click
const DISC = 0.85; // turntable top
const PH = 0.26; // plate height, centred on the beam
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

// Headings, in degrees from +x towards +z (towards the player), seen from above. A plate lying along heading t turns
// a beam arriving along heading a to 2t - a. A body's yaw is minus that heading.

/** A place on the floor, from the junction's axis: [x, z]. */
type Offset = readonly [number, number];
/** A version of the room: where the mirror and the near and far targets stand, and so which way each plate faces. */
interface Variant {
  /** The detour mirror's axis. */
  mirror: Offset;
  /** The heading the mirror sends its beam on to the junction: from the mirror straight at the junction's axis. */
  inbound: number;
  /** The junction plate that shares the mirror's beam between the near and far targets. */
  junction: number;
  /** The near and far targets, and which way each faces. */
  near: Offset; nearFacing: Vec3;
  far: Offset; farFacing: Vec3;
  /** The clicks from the start to the answer (left clicks positive): each plate starts that many clicks off it. */
  clicks: { root: number; mirror: number; junction: number };
}

const VARIANTS: Variant[] = [
  // The mirror in front of the root, to the left. Its beam runs back to the right through the junction onto the far
  // target, and the junction turns it forward onto the near target.
  {
    mirror: [-1.65, 1.65], inbound: -45, junction: 22.5,
    near: [0, 1.65], nearFacing: [-1, 0, -1], far: [1.2, -1.2], farFacing: [-1, 0, 1],
    clicks: { root: -2, mirror: 3, junction: 1 },
  },
  // The mirror behind the root. Its beam runs forward to the right through the junction onto the near target, and the
  // junction, lying along the lamp's line, turns it back onto the far target.
  {
    mirror: [-1.13, -1.13], inbound: 45, junction: 0,
    near: [0.99, 0.99], nearFacing: [-1, 0, -1], far: [1.2, -1.2], farFacing: [-1, 0, 1],
    clicks: { root: 2, mirror: -3, junction: 1 },
  },
  // The mirror in front of the junction, to the right. Its beam runs back to the left through the junction onto the
  // far target, and the junction turns it forward onto the near target.
  {
    mirror: [1.05, 1.05], inbound: -135, junction: -22.5,
    near: [0, 1.65], nearFacing: [0, 0, -1], far: [-1.2, -1.2], farFacing: [1, 0, 1],
    clicks: { root: -3, mirror: 1, junction: 3 },
  },
];

export default defineRoom<Variant>({
  id: 'splitters-and-shutter',
  number: 137,
  title: 'Splitters and shutter',
  group: 'Light and mirrors',
  abilities: [],
  goal: 'Light the near target and the far target, and leave the middle target dark, all at once.',
  notes: 'A glass splitter sends half of a beam straight through, whichever way it faces, and turns the other half off its face. The mirror turns the whole beam, and the dark shutter stops it.',
  palette: 'harbour',
  size: [W, 3, D],
  spawn: { at: [-1.2, 1.7], look: [-1.45, 0.95, -1.4] },
  variants: VARIANTS,
  solution: (v) => [
    { click: 'root splitter', times: v.clicks.root },
    { click: 'mirror', times: v.clicks.mirror },
    { click: 'junction splitter', times: v.clicks.junction },
    { click: 'shutter', times: 2 },
  ],
  build(r, v) {
    const MX = JX + v.mirror[0], MZ = JZ + v.mirror[1];
    const TO_MIRROR = deg(trig.atan2(MZ - JZ, MX - RX)); // root to mirror
    const ROOT = TO_MIRROR / 2; // root plate that turns the lamp's beam to the mirror
    const MIRROR = (TO_MIRROR + v.inbound) / 2; // mirror plate that sends it on to the junction
    const JUNCTION = v.junction;
    // The start: each plate its clicks off, the shutter open (lying along the beam).
    const ROOT_START = ROOT + v.clicks.root * CLICK;
    const MIRROR_START = MIRROR + v.clicks.mirror * CLICK;
    const JUNCTION_START = JUNCTION + v.clicks.junction * CLICK;

    // A turntable on a pedestal: a platter, a stem, and a plate standing at beam height between a bottom and a top
    // rail, with the crank on top. No posts at the plate's ends, so a plate turned edge-on to a beam meets it with
    // its own edge. `heading` is the plate's line at the start.
    const turntable = (name: string, x: number, z: number, heading: number, kind: 'splitter' | 'mirror' | 'dark', half: number) => {
      const pedestal = r.body({
        at: [x, 0, z], fixed: true,
        parts: [
          part.cylinder(0.17, 0.03, { at: [0, 0.015, 0] }),
          part.cylinder(0.045, DISC - 0.05, { at: [0, 0.03 + (DISC - 0.05) / 2, 0] }),
        ],
      });
      const low = Y - PH / 2 - DISC, top = Y + PH / 2 - DISC;
      const face = kind === 'splitter' ? { splitter: true } : kind === 'mirror' ? { mirror: true } : { color: '#3b3346' };
      const t = r.body({
        name, at: [x, DISC, z], rot: [0, -heading, 0], mass: 2, role: 'worked',
        parts: [
          part.cylinder(0.16, 0.04),
          part.cylinder(0.022, low - 0.05, { at: [0, (low - 0.01) / 2, 0] }),
          part.box([2 * half + 0.03, 0.03, 0.045], { at: [0, low - 0.015, 0] }),
          part.box([2 * half, PH, kind === 'splitter' ? 0.012 : 0.02], { at: [0, Y - DISC, 0], ...face }),
          part.box([2 * half + 0.03, 0.025, 0.045], { at: [0, top + 0.0125, 0] }),
        ],
      });
      r.hinge(pedestal, t, {
        at: [x, DISC, z], axis: [0, 1, 0],
        stops: Array.from({ length: 360 / CLICK }, (_, i) => rad(i * CLICK)), start: 0, wrap: true, // round without end
        stiffness: 30, damping: 6, maxForce: 8,
        handle: { name, at: [0, top + 0.025, 0] },
      });
    };

    r.emitter({ at: [LX, Y, JZ], dir: [1, 0, 0] });
    turntable('root splitter', RX, JZ, ROOT_START, 'splitter', 0.2);
    turntable('mirror', MX, MZ, MIRROR_START, 'mirror', 0.2);
    turntable('junction splitter', JX, JZ, JUNCTION_START, 'splitter', 0.2);
    turntable('shutter', SX, SZ, 0, 'dark', 0.25);

    // The targets on their posts round the junction, the middle one always to its right on the lamp's line.
    const near = r.receiver({ name: 'near target', at: [JX + v.near[0], Y, JZ + v.near[1]], facing: v.nearFacing, radius: 0.13 });
    const far = r.receiver({ name: 'far target', at: [JX + v.far[0], Y, JZ + v.far[1]], facing: v.farFacing, radius: 0.13 });
    // The middle one, which the goal wants dark, lights red, not in the goal's colour.
    const middle = r.receiver({ name: 'middle target', at: [JX + 1.2, Y, JZ], facing: [-0.866, 0, 0.5], radius: 0.13, look: 'dark' });
    r.goal(near.lit, far.lit, not(middle.lit));
  },
});
