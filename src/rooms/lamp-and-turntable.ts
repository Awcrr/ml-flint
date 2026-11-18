//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and turntables: a lamp, three mirrors on cranked turntables relaying its beam round a stone pillar, and the
// target hidden behind the pillar. No setting of the cranks lights it: one of the mirrors is in the way.
//
// A target disc, 18 cm across, stands on a post against a board on the back wall, behind a square stone pillar 1.2 m
// wide and 0.8 m deep set 0.35 m off the wall, so the disc is seen only along the back wall, through the gap at either
// end of the pillar. A lamp on a stand in front of the pillar shines into a small mirror fixed on a turntable of its
// own (the lamp turntable), which turns the beam back and left to the first of three mirrors on turntables. They relay
// it back and forth towards the pillar's left end: the first stands left of the middle, the second in front of the
// pillar, the third beside the pillar's left face, throwing the beam into the gap behind the pillar towards the target.
// Each turntable is a disc with a crank on a short post, clicked round a degree a stop, fifteen either way (the lamp
// turntable five). Each relay mirror is a framed glass 46 cm wide on an iron pole that stands in a socket on its
// turntable, welded there while it sits in it, so it turns with the turntable; it lifts off, and goes down only into a
// socket, since its pole has no foot. A fourth turntable by the left wall stands empty. A tall mirror on a heavy foot
// stands on the right. Two stacks of crates stand among the turntables. On the back wall hangs a small shaving glass on
// a swing arm, over a washstand shelf with a jug and a mug. At the start the relay's beam passes the pillar's corner
// and ends on the back wall 0.45 m beside the target's middle.
//
// The crux: take a mirror away. The shaving glass hangs on the line of one stage of the relay, beyond the mirror that
// stage feeds, and is turned to throw a beam coming along that line down the back wall onto the target; the mirror in
// between is in the way. In v0 it is the first mirror: lift it off and set it on the empty turntable, and the lamp
// turntable's beam goes straight on, past the first turntable, to the wall beside the shaving glass; three clicks of
// the lamp turntable put it on the glass, and the target lights. Five actions. The lamp turntable starts three clicks
// off that line (the beam meets the first mirror 14 cm off its middle), so taking the mirror shows the straight beam
// landing beside the glass, and one setting of the lamp turntable then lights the target.
//
// The trap is the relay, and adding to it. Every beam the turntables make reaches the target's side of the pillar only
// past its corner: no point within 0.25 m of the third turntable's axis sees the target (its glass reaches 0.23 m, its
// frame 0.25), none within 0.72 m of the empty turntable's, none within a metre of the others'. And the shaving glass
// throws onto the target only beams that come along the one line, through the middle of the mirror in the way.
// - The relay is a decoy machine with a near-miss gradient. The third turntable alone walks the beam's end along the
//   back wall towards the target, 4 to 6 cm a click, from 1.05 m from its middle to 0.28 m, and the next click puts it
//   on the pillar's side; the second and first turntables slide the beam along the third mirror's glass and bring its
//   end within 4 cm of the disc's rim, on the edge of its board. None lights it.
// - The tall mirror is a spare to add a stage with. Its glass stands from 1.14 to 1.40 m up, over the beam at 0.83 m,
//   so a beam set to meet it ends on its pole; there is nothing lower to stand it on, and its foot fits no socket.
// - The empty turntable invites the false insight: lift a mirror off and set it there to re-route the relay. A mirror
//   moved there leaves a gap in the relay, and the beam goes straight through the empty socket to a bare wall or a
//   crate; and the empty turntable sees only the third mirror (crate stacks hide it from the other two), so nothing a
//   mirror there could do reaches the target. Only the mirror in the way, moved anywhere, opens the line.
// - The shaving glass is in use as something else, a washstand's glass among the crates at the back wall, and is not
//   laid out with the relay: the beam meets it only once the mirror in the way is gone.
//
// Variants: which mirror goes, with the shaving glass on the line through it, and which turntable then takes three
// clicks, and which way. The paragraphs above are v0.
// - v0: the first mirror. The glass hangs at the far left of the back wall, on the line from the lamp turntable through
//   the first mirror's middle, 3.2 m from the target; the lamp turntable takes three right clicks.
// - v1: the second mirror. The glass hangs right of the pillar, on the line from the first mirror through the second's
//   middle, 2.6 m from the target; the first turntable takes three left clicks.
// - v2: the third mirror. The glass hangs left of the pillar, on the line from the second mirror through the third's
//   middle, 2.2 m from the target; the second turntable takes three right clicks. The beam meets the third mirror 20 cm
//   off its middle.
// Goal, notes and counts are the same in all three (one shaving glass and shelf, the same turntables, mirrors and
// crates); only the glass's place and turn, and the turntables' start, differ. A player tells them apart by looking:
// where the glass hangs and which way it faces, and which stage's line runs on to it. Or by trying, cheaply and
// undoably: a mirror lifted off shows where the beam goes without it, and set back in its socket it takes its
// turntable's heading again. No variant's answer opens another: each lifts a different mirror, and with the first
// mirror off the lamp turntable's beam runs to a bare wall in v1 and v2, as do the others' in theirs.
//
// Why it is built so. The mirrors go down only into sockets so that none can be set down on the line between the mirror
// in the way and the glass and fed from another stage, which would light the target with every mirror still in the
// relay. They are strict (`seatsOnly: 'strict'`), not even set down on the floor, where other seat-only pieces may go:
// on the floor about (-2.3, -2.5), v0's first mirror would open v1 and v2. The pillar hides the target from every
// socket, and a crate stack stands between the first mirror and the third and another between the first and the empty
// turntable: a beam can reach the mirror in the way only along its own line (from the lamp turntable, which reaches
// nothing but the first mirror in its ten degrees either way), never from a side, from which that mirror could turn it
// onto the line. The turntables turn only fifteen degrees, so the mirror in the way never turns near edge-on to its
// line, and its glass covers every beam the shaving glass could throw onto the target: the glass is 8 cm wide and the
// target, seen along the wall, shows only its 5 cm edge, so those beams make a narrow band through that mirror's
// middle. The stage before it stands off the line so that taking the mirror alone does not light
// the target. A degree a click gives the near-miss gradient its many settings, and takes three exact clicks
// for the answer.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

type V2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
const cross = (a: V2, b: V2) => a[0] * b[1] - a[1] * b[0];
// Headings in degrees from +x towards +z, seen from above. A plate lying along heading t turns a beam arriving along
// heading a to 2t - a; a body's yaw is minus its heading; a left click takes a degree off a turntable's heading.
const headingOf = (d: V2) => deg(trig.atan2(d[1], d[0]));
const dir = (h: number): V2 => [trig.cos(rad(h)), trig.sin(rad(h))];

const B = 0.83; // beam height
const DECK = 0.09; // top of a turntable
const HW = 4, HD = 3.5; // half the room's width and depth
const PLATE = 0.46, PH = 0.26; // a relay mirror's glass
const WG = 0.08, WGH = 0.16; // the shaving glass
const CLICK = 1; // degrees a turntable turns a click
const RANGE = 15; // and how far either way
const LAMP_RANGE = 5;

// Plan positions (x, z).
const TARGET: V2 = [0, -3.4];
const PILLAR = { at: [0, -2.75] as V2, half: [0.6, 0.4] as V2 };
const LAMP_TT: V2 = [-0.31, -0.49];
const FIRST: V2 = [-1.15, -1.3];
const SECOND: V2 = [-0.18, -1.81];
const THIRD: V2 = [-1.2, -2.55];
const SPARE_TT: V2 = [-3.1, -1.0];
const CRATES: { at: V2; half: V2; h: number }[] = [
  { at: [-1.13, -1.84], half: [0.31, 0.14], h: 1.3 }, // between the first mirror and the third
  { at: [-2.0, -1.2], half: [0.2, 0.27], h: 1.2 }, // between the first mirror and the empty turntable
];
const TALL: V2 = [1.7, 0.1];
const STAGES: V2[] = [LAMP_TT, FIRST, SECOND, THIRD];

// The lamp stands off the lamp turntable, shining into it square to the line on to the first mirror.
const hLamp = headingOf(sub(FIRST, LAMP_TT)) - 90;
const LAMP: V2 = sub(LAMP_TT, mul(dir(hLamp), 0.6));

/** Where a beam from `o` along heading `h` meets the plate through `c` lying along heading `t`, and its heading after. */
function bounce(o: V2, h: number, c: V2, t: number): { at: V2; out: number } {
  const d = dir(h), p = dir(t);
  return { at: add(o, mul(d, cross(sub(c, o), p) / cross(d, p))), out: 2 * t - h };
}

/** Where a line from `o` along heading `h` meets the plane `off` metres inside the walls. */
function toWall(o: V2, h: number, off: number): V2 {
  const d = dir(h);
  const ts = [(HW - off - o[0]) / d[0], (-HW + off - o[0]) / d[0], (HD - off - o[1]) / d[1], (-HD + off - o[1]) / d[1]];
  return add(o, mul(d, Math.min(...ts.filter((t) => t > 1e-6))));
}

// Each version: which mirror must go (0, 1, 2: the first, second or third), how many clicks the turntable before it
// stands off the line through that mirror's middle (and so the answer's clicks, left positive), and the third
// turntable's start, in clicks off the line past the pillar's corner.
interface Version { goes: 0 | 1 | 2; off: number; start: number }
const VARIANTS: Version[] = [
  { goes: 0, off: -3, start: -2 },
  { goes: 1, off: 3, start: -2 },
  { goes: 2, off: -3, start: -5 },
];

/** Each turntable's plate heading at the start, and the shaving glass's place and heading, for a version. */
function layout(v: Version) {
  const heads: number[] = [];
  let o = LAMP, h = hLamp;
  let line = { from: LAMP, h: hLamp };
  for (let i = 0; i < 3; i++) {
    const c = STAGES[i], next = STAGES[i + 1];
    // the plate sends the beam through the next mirror's middle, from where the beam meets it
    let t = (h + headingOf(sub(next, c))) / 2;
    for (let k = 0; k < 6; k++) t = (h + headingOf(sub(next, bounce(o, h, c, t).at))) / 2;
    if (i === v.goes) {
      const b = bounce(o, h, c, t);
      line = { from: b.at, h: b.out };
      t += v.off * CLICK;
    }
    heads.push(t);
    const b = bounce(o, h, c, t);
    o = b.at; h = b.out;
  }
  // the third mirror: past the pillar's corner, as a near miss
  const corner: V2 = [PILLAR.at[0] - PILLAR.half[0] - 0.03, PILLAR.at[1] - PILLAR.half[1] - 0.03];
  heads.push((h + headingOf(sub(corner, THIRD))) / 2 + v.start * CLICK);
  const wall = toWall(line.from, line.h, 0.25);
  return { heads, wall, wallHead: (line.h + headingOf(sub(TARGET, wall))) / 2, line };
}

const wood = '#5e4535', iron = '#5a5753', brass = '#b08a3e', stone = '#a9aeb0', stoneDark = '#8e9497', crate = '#a7825a', slat = '#7d5f3f';

export default defineRoom({
  id: 'lamp-and-turntable',
  number: 191,
  title: 'Lamp and turntables',
  group: 'Light and mirrors',
  abilities: [],
  goal: 'Light the target behind the pillar.',
  notes: 'A turntable clicks round a degree at a time, fifteen either way (the lamp\'s five), and the mirror on it turns with it. The mirrors on the three turntables past the lamp\'s lift off and go down only into a turntable\'s socket; the lamp\'s is fixed. Every glass in the room is a mirror.',
  palette: 'harbour',
  size: [2 * HW, 3, 2 * HD],
  spawn: { at: [1.4, 2.8], look: [-0.9, 0.8, -1.9] },
  variants: VARIANTS,
  solution: (v) => {
    const mirror = `${['first', 'second', 'third'][v.goes]} mirror`;
    return [
      { take: mirror },
      { put: mirror, on: 'spare turntable' },
      { click: ['lamp turntable', 'first turntable', 'second turntable'][v.goes], times: v.off },
    ];
  },
  build(r, v) {
    const L = layout(v);
    r.emitter({ name: 'lamp', at: [LAMP[0], B, LAMP[1]], dir: [dir(hLamp)[0], 0, dir(hLamp)[1]] });

    // A framed glass on an iron pole, its glass's middle `glassY` up from the pole's foot.
    const mirrorParts = (glassY: number, w: number): PartDef[] => [
      part.cylinder(0.016, glassY - PH / 2, { at: [0, (glassY - PH / 2) / 2, 0], color: iron }),
      part.box([w, PH, 0.012], { at: [0, glassY, 0], mirror: true }),
      part.box([0.02, PH + 0.04, 0.03], { at: [w / 2 + 0.01, glassY, 0], color: wood }),
      part.box([0.02, PH + 0.04, 0.03], { at: [-w / 2 - 0.01, glassY, 0], color: wood }),
      part.box([w, 0.02, 0.03], { at: [0, glassY + PH / 2 + 0.01, 0], color: wood }),
      part.box([w, 0.02, 0.03], { at: [0, glassY - PH / 2 - 0.01, 0], color: wood }),
    ];
    const mirrors: ReturnType<typeof r.body>[] = [];
    // A turntable on its plinth, with a crank on a post and a socket collar in the middle; the lamp turntable has its
    // mirror built on, the others a mirror in the socket (or none).
    const turntable = (name: string, [x, z]: V2, head: number, range: number, piece: string | null, fixedMirror = false) => {
      const plinth = r.body({ at: [x, 0, z], fixed: true, parts: [part.cylinder(0.29, 0.04, { at: [0, 0.02, 0] })] });
      const parts: PartDef[] = [
        part.cylinder(0.26, 0.05, { at: [0, -0.025, 0] }),
        part.box([0.05, 0.3, 0.05], { at: [0, 0.15, 0.21] }),
        part.cylinder(0.045, 0.03, { at: [0, 0.015, 0], color: iron }),
      ];
      if (fixedMirror) parts.push(...mirrorParts(B - DECK, 0.3));
      const table = r.body({ name: `${name} turntable`, at: [x, DECK, z], rot: [0, -head, 0], mass: 3, role: 'worked', parts });
      r.hinge(plinth, table, {
        at: [x, DECK, z], axis: [0, 1, 0],
        stops: Array.from({ length: 2 * range + 1 }, (_, i) => rad((i - range) * CLICK)), start: range,
        stiffness: 60, damping: 12, maxForce: 20,
        handle: { name: `${name} turntable`, at: [0, 0.3, 0.21] },
      });
      if (fixedMirror) return null;
      let held: ReturnType<typeof r.body> | undefined;
      if (piece) {
        held = r.body({ name: `${piece} mirror`, at: [x, DECK, z], rot: [0, -head, 0], mass: 1.5, carry: true, seatsOnly: 'strict', friction: 0.8, parts: mirrorParts(B - DECK, PLATE) });
        mirrors.push(held);
      }
      // A round pole stands in the round socket at any heading, and takes the turntable's.
      return () => r.seat({ name: `${name} socket`, body: table, at: [x, DECK, z], rot: [0, -head, 0], attach: 'weld', accepts: mirrors, orient: { spin: [0, 1, 0] }, ...(held ? { holding: held } : {}) });
    };
    turntable('lamp', LAMP_TT, L.heads[0], LAMP_RANGE, null, true);
    const sockets = [
      turntable('first', FIRST, L.heads[1], RANGE, 'first')!,
      turntable('second', SECOND, L.heads[2], RANGE, 'second')!,
      turntable('third', THIRD, L.heads[3], RANGE, 'third')!,
      turntable('spare', SPARE_TT, -40, RANGE, null)!,
    ];
    for (const s of sockets) s();

    // The tall mirror: its glass over the beam, on a heavy foot.
    r.body({
      name: 'tall mirror', at: [TALL[0], 0, TALL[1]], rot: [0, 30, 0], mass: 4, carry: true, friction: 0.8,
      parts: [part.cylinder(0.14, 0.04, { at: [0, 0.02, 0], color: iron }), ...mirrorParts(1.27, 0.36)],
    });

    // The pillar, and the crate stacks.
    const [px, pz] = PILLAR.at, [phx, phz] = PILLAR.half;
    r.body({
      name: 'pillar', at: [px, 1.5, pz], fixed: true,
      parts: [
        part.box([2 * phx, 3, 2 * phz], { color: stone }),
        part.box([2 * phx + 0.06, 0.2, 2 * phz + 0.06], { at: [0, -1.4, 0], color: stoneDark, visualOnly: true }),
      ],
    });
    for (const c of CRATES) {
      const parts: PartDef[] = [part.box([2 * c.half[0], c.h, 2 * c.half[1]], { color: crate })];
      for (const y of [-c.h / 2 + 0.05, 0, c.h / 2 - 0.05]) parts.push(part.box([2 * c.half[0] + 0.02, 0.05, 2 * c.half[1] + 0.02], { at: [0, y, 0], color: slat, visualOnly: true }));
      r.body({ at: [c.at[0], c.h / 2, c.at[1]], fixed: true, parts });
    }

    // The shaving glass where this version's line meets the back wall, its brass back away from the room, on a swing
    // arm above the beam, over a washstand shelf below it.
    const [wx, wz] = L.wall;
    const front = dir(L.wallHead + 90), toward = dir(L.line.h + 180);
    const back = front[0] * toward[0] + front[1] * toward[1] > 0 ? -1 : 1;
    r.body({
      name: 'shaving glass', at: [wx, B, wz], rot: [0, -L.wallHead, 0], fixed: true,
      parts: [
        part.box([WG, WGH, 0.01], { mirror: true }),
        part.box([WG + 0.04, WGH + 0.04, 0.02], { at: [0, 0, back * 0.016], color: brass }),
      ],
    });
    const reach = wz + HD;
    r.body({
      at: [wx, B + WGH / 2 + 0.03, (wz - HD) / 2], fixed: true,
      parts: [
        part.box([0.025, 0.025, reach], { color: brass, visualOnly: true }),
        part.box([0.1, 0.14, 0.015], { at: [0, 0, -reach / 2 + 0.008], color: brass, visualOnly: true }),
      ],
    });
    r.body({
      at: [wx, 0.62, -HD + 0.16], fixed: true,
      parts: [
        part.box([0.5, 0.03, 0.3], { color: wood }),
        part.box([0.04, 0.16, 0.2], { at: [-0.18, -0.09, -0.04], color: wood }),
        part.box([0.04, 0.16, 0.2], { at: [0.18, -0.09, -0.04], color: wood }),
        part.cylinder(0.05, 0.13, { at: [-0.12, 0.08, 0.02], color: '#d9d2c1', visualOnly: true }),
        part.cylinder(0.035, 0.07, { at: [0.12, 0.05, 0.03], color: '#4f6d8a', visualOnly: true }),
      ],
    });

    // The target, a disc on a post against a board on the back wall, behind the pillar.
    r.body({ at: [TARGET[0], B, (TARGET[1] - 0.025 - HD) / 2], fixed: true, parts: [part.box([0.26, 0.26, TARGET[1] - 0.025 + HD], { color: wood })] });
    const target = r.receiver({ name: 'target', at: [TARGET[0], B, TARGET[1]], facing: [0, 0, 1], radius: 0.09 });
    r.goal(target.lit);
  },
});
