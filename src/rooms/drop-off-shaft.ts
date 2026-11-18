//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Drop-off shaft: three bars go down a glass shaft on one platform, and each must be left where its outline shows.
//
// A platform rides a guide up and down a glass shaft, hung by a cable over a head pulley to a crank drum beside
// it. At the top its deck stands just above the sill of a window in the shaft's front, and two rods on the
// platform hold a glass shutter up out of the way; going down, the shutter comes down with it until it rests on
// its stops over the window, so a bar only gets into the shaft by riding the platform. The shaft narrows in two
// steps: the upper ledges leave a gap the middle and short bars pass but the long bar does not, the lower ledges
// one the short bar passes but the middle bar does not, and the short bar rides the platform on to the foot of the
// shaft. A bar too long for a gap is caught there, with whatever sits on it, as the platform goes on down with
// whatever is under it. Each bar has a key under its middle that drops into a socket in the deck or in the saddle
// on another bar's top, so a stack rides centred. So the platform sheds its load from the top of the stack first,
// and the order the bars are stacked in decides where each ends: a bar that must end lower rides lower, and a bar
// that must end on another rides on it. Loaded the natural way, long bar first as the base, the upper ledges catch
// it with both others still on it. Cranking back up lifts everything off the ledges again, so nothing can be
// dropped off one bar at a time.
//
// Variants: where the short bar's outline is, and so the order the three must ride in, bottom first. The long
// bar's outline is always on the upper ledges and the middle bar's on the lower ones, so the middle bar always
// rides under the long bar.
//   v0: the short bar on the deck at the foot: short, middle, long. Each bar is left by its own ledges, or none.
//   v1: on the middle bar, on the lower ledges: middle, short, long. The upper ledges take the long bar off the
//       top, and the lower ones the middle bar with the short bar still on it.
//   v2: on the long bar, on the upper ledges: middle, long, short. The upper ledges take the long bar with the
//       short bar on it, and the lower ones the middle bar.
// Each of the six orders leaves the bars its own way (`ends` works it out, and each variant's outlines are where
// its order leaves them), so no order opens two variants: one variant's answer played on another leaves the short
// bar in the wrong one of its three places, 23 to 53 cm from its outline, and every wrong order leaves some bar at
// least 23 cm from its own. The goal, the notes, the bars and the ledges are the same in all three. A player tells
// them apart by looking at where the short bar's outline is: low in the shaft under the middle bar's, on it, or on
// the long bar's; or by trying, since an order loaded and cranked down shows where it leaves each bar, and cranking
// back up undoes it.
//
// Nothing gets into the shaft but through the window at the top. The window is shut after 38 cm of travel, and the
// first bar reaches a ledge after 48 at the soonest. The bars go down only into a seat (the deck, a saddle, a
// cradle on the table), never loose, and a seat in the shaft takes a bar only along a line of sight through the
// room the bar would fill there, or aimed within 3 cm of it. A bar that does not quite fit where it is aimed looks
// for a seat up to half a metre round the crosshair, and any put the line of sight does not reach first must be
// handed along a clear line from the point the crosshair is on, which the glass stops. The glass is thick besides, so
// the platform cannot be parked and loaded a bar at a time through it: the line the bars ride on is 57.5 cm behind
// the face of the front below the window and 60 cm in from the sides' faces, out of reach of all of these once the
// shutter is down.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';

// The shaft. Inner faces: the sides at x = ±HALF, the front glass at ZF, the backboard at ZB.
const HALF = 0.52;
const ZF = -2.08;
const ZB = ZF - 0.35;
const FLOOR = 0.15; // the plinth's top, the floor of the shaft
const G = 0.02; // the window's frame and the head
// The glass is thick, at the sides and in front below the window, so that nothing a player can aim at from outside
// is within reach of a seat in the shaft (see above).
const SIDE = 0.08, FRONT = 0.36;
const OUT = HALF + SIDE + 0.05; // the outside of the front posts
const WALL = -2.5; // the room's back wall
const LEDGE_FRONT = ZF - 0.045; // the ledges stop short of the front, leaving a slot for the shutter
const LOW_Y = 0.38, LOW_GAP = 0.5;
const UP_Y = 0.68, UP_GAP = 0.8;

// The bars: a beam with a saddle on the middle of its top and a key under its middle, a tongue along the bar.
// Stacked, a bar rests on the saddle of the one below with its key in the saddle's socket, which holds it within
// 2.5 mm and lets it turn no more than a couple of degrees. PITCH is the rise from one bar to the next.
const T = 0.06, DEPTH = 0.12, KEY = 0.02, KEY_X = 0.08, KEY_Z = 0.02;
const SOCKET_X = 2 * KEY_X + 0.005, SOCKET_Z = 2 * KEY_Z + 0.005, SOCKET_D = 0.025;
const PITCH = T + SOCKET_D;
// A seat in the shaft (the deck, a saddle) takes a bar aimed within NEAR of it, or along a line of sight through the
// room the bar would fill there.
const NEAR = 0.03;
type BarName = 'long bar' | 'middle bar' | 'short bar';
// The long bar is caught by the upper ledges, the middle bar passes them and is caught by the lower ones, and the
// short bar passes both and rides the platform to the foot of the shaft.
const LENGTH: Record<BarName, number> = { 'long bar': 1.0, 'middle bar': 0.66, 'short bar': 0.4 };

// The platform: its deck's top stands DECK_TOP high at the top of the travel, 48 cm over the upper ledges. The
// window opens from SILL, a little below the deck, to HEAD, tall enough to stack all three bars through. Eleven
// quarter turns of the drum lower it all the way, to FOOT.
const ZC = ZF - 0.215; // the line the bars ride on
const DECK_TOP = UP_Y + 0.48;
const SILL = DECK_TOP - 0.06;
const WINDOW = 0.3;
const HEAD = DECK_TOP + WINDOW;
const DRUM_R = 0.0535, TURN = Math.PI / 2, STOPS = 11;
const TRAVEL = STOPS * DRUM_R * TURN;
const FOOT = DECK_TOP - TRAVEL;
// The shutter rides on the platform's rods until it comes to rest on its stops, closed, 2 cm below the sill.
const SHUT_H = HEAD - SILL + 0.06;
const SHUT_DROP = HEAD - (SILL - 0.02);
const Z_SHUT = ZF - 0.025;
const TOP = HEAD + SHUT_H + 0.02; // the underside of the cap
const Z_CABLE = ZC - 0.085;
const DRUM: Vec3 = [1.05, 1.1, Z_CABLE];
const PULLEY_Y = TOP + 0.13;

// The table the bars start on, a cradle for each.
const TX = -1.5, TZ = -1.55, TABLE_Y = 0.76;
const TABLE_Z: Record<BarName, number> = { 'long bar': TZ - 0.2, 'middle bar': TZ, 'short bar': TZ + 0.2 };

const SADDLE = '#4f6470', STEEL = '#5f7a89', FRAME = '#7d8f9b', HOUSING = '#a9bac4', TABLE = '#a38a6d';

/** A version of the room: the order, bottom first, in which the bars must ride the platform down. */
interface Variant { stack: readonly [BarName, BarName, BarName] }

/**
 * Where each bar comes to rest (the height of its middle) when the platform goes all the way down with the bars
 * stacked so, bottom first. At each pair of ledges the lowest bar too long for their gap is caught, and everything
 * on it stays with it; whatever is under it rides on down.
 */
function ends({ stack }: { stack: readonly BarName[] }): Record<BarName, number> {
  const restsAt = {} as Record<BarName, number>;
  let riding = [...stack];
  for (const [ledgeTop, gap] of [[UP_Y, UP_GAP], [LOW_Y, LOW_GAP]]) {
    const caught = riding.findIndex((barName) => LENGTH[barName] > gap);
    if (caught < 0) continue;
    riding.slice(caught).forEach((barName, above) => { restsAt[barName] = ledgeTop + T / 2 + above * PITCH; });
    riding = riding.slice(0, caught);
  }
  riding.forEach((barName, above) => { restsAt[barName] = FOOT + T / 2 + above * PITCH; });
  return restsAt;
}

/**
 * A socket for a key, standing on y0: shoulders out to ±reach either side of it and end blocks closing it, all
 * `depth` deep, chamfered round the socket's mouth so that a key coming down a little off is guided in.
 */
function socket(y0: number, reach: number, depth: number, o: { at?: Vec3; color?: number | string } = {}): PartDef[] {
  const [ax, , az] = o.at ?? [0, 0, 0];
  const n = SOCKET_X / 2, m = SOCKET_Z / 2, h = SOCKET_D, c = 0.004;
  const prism = (inner: number, outer: number, along: number, acrossX: boolean, s: number): PartDef => {
    const pts: Vec3[] = [];
    for (const a of [-along, along]) {
      for (const [u, y] of [[inner, 0], [outer, 0], [outer, h], [inner + c, h], [inner, h - c]]) {
        pts.push(acrossX ? [ax + s * u, y0 + y, az + a] : [ax + a, y0 + y, az + s * u]);
      }
    }
    return part.hull(pts, { color: o.color });
  };
  return [-1, 1].flatMap((s) => [prism(n, reach, depth / 2, true, s), prism(m, depth / 2, n, false, s)]);
}

function bar(length: number): PartDef[] {
  const key: Vec3[] = [];
  // Straight-sided, so it sits snugly in a socket, with a bevelled tip that finds the socket's mouth.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    key.push([sx * KEY_X, -T / 2, sz * KEY_Z], [sx * KEY_X, -T / 2 - 0.012, sz * KEY_Z], [sx * (KEY_X - 0.008), -T / 2 - KEY, sz * (KEY_Z - 0.008)]);
  }
  // The beam is a sharp-cornered hull rather than a (rounded) box, so its outline is drawn with crisp edges.
  const beam: Vec3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) beam.push([x * length / 2, y * T / 2, z * DEPTH / 2]);
  return [
    part.hull(beam),
    ...socket(T / 2, 0.13, DEPTH, { color: SADDLE }),
    part.hull(key),
  ];
}

export default defineRoom<Variant>({
  id: 'drop-off-shaft',
  number: 66,
  title: 'Drop-off shaft',
  group: 'Cranes and grippers',
  abilities: ['planning'],
  goal: 'Leave the long, middle and short bars in the shaft, each where its outline shows.',
  notes: 'The crank winds the platform up and down the shaft. It passes between both pairs of ledges; a bar too long for a gap is caught there and left behind, with whatever sits on it. Bars go in through the window, onto the deck or onto another bar; the shutter closes the window once the platform leaves the top.',
  palette: 'harbour',
  size: [6, 3, 5],
  spawn: { at: [-0.15, 0.6], look: [-0.2, 0.95, ZF] },
  variants: [
    { stack: ['short bar', 'middle bar', 'long bar'] },
    { stack: ['middle bar', 'short bar', 'long bar'] },
    { stack: ['middle bar', 'long bar', 'short bar'] },
  ],
  // The bars stacked on the deck in the variant's order, bottom first, and the platform cranked all the way down.
  solution: (v): SolutionStep[] => [
    { take: v.stack[0] },
    { put: v.stack[0], on: 'platform' },
    { take: v.stack[1] },
    { put: v.stack[1], on: v.stack[0] },
    { take: v.stack[2] },
    { put: v.stack[2], on: v.stack[1] },
    { click: 'crank', times: STOPS },
  ],
  build(r, v) {
    const wood = FRAME, dark = '#41525d';
    // The plinth, bevelled too steeply to set anything on, and the backboard against the wall.
    const plinth: Vec3[] = [];
    for (const s of [-1, 1]) plinth.push([s * OUT, FLOOR, WALL], [s * OUT, FLOOR, ZF + FRONT], [s * (OUT + 0.1), 0, WALL], [s * (OUT + 0.1), 0, ZF + FRONT + 0.1]);
    r.body({ at: [0, 0, 0], fixed: true, parts: [part.hull(plinth, { color: wood })] });
    r.box({ at: [0, (TOP + 0.04) / 2, (WALL + ZB) / 2], size: [2 * OUT, TOP + 0.04, ZB - WALL], fixed: true, color: '#e4edf1' });

    // The glass: two sides and the front, up to the window, and a bevelled sill. The sill reaches in to just short
    // of the shutter, and jambs cover the shutter's edges, so once it is down no line of sight gets past it. Above
    // the window an opaque head houses the shutter while the platform is at the top.
    const glass = (size: Vec3, at: Vec3) => r.body({ at, fixed: true, role: 'glass', parts: [part.box(size, { clear: true })] });
    for (const s of [-1, 1]) glass([SIDE, HEAD - FLOOR, ZF - ZB + G], [s * (HALF + SIDE / 2), (HEAD + FLOOR) / 2, (ZF + G + ZB) / 2]);
    glass([2 * (HALF + SIDE), SILL - 0.06 - FLOOR, FRONT], [0, (SILL - 0.06 + FLOOR) / 2, ZF + FRONT / 2]);
    const sill: Vec3[] = [], lip = ZF - 0.012;
    for (const x of [-HALF - SIDE, HALF + SIDE]) sill.push([x, SILL, lip], [x, SILL - 0.07, lip], [x, SILL - 0.07, ZF + 0.03]);
    r.body({
      at: [0, 0, 0], fixed: true, color: wood,
      parts: [
        part.hull(sill),
        ...[-1, 1].map((s) => part.box([HALF + SIDE - 0.49, HEAD - SILL + 0.07, ZF + G - lip], { at: [s * (0.49 + HALF + SIDE) / 2, (HEAD + SILL - 0.07) / 2, (ZF + G + lip) / 2] })),
        // The shutter's stops, behind the jambs.
        ...[-1, 1].map((s) => part.box([0.025, 0.04, 0.012], { at: [s * (HALF - 0.0125), SILL - 0.04, Z_SHUT], color: dark })),
      ],
    });
    r.body({
      at: [0, 0, 0], fixed: true, color: HOUSING,
      parts: [
        part.box([2 * (HALF + SIDE), TOP - HEAD, 0.03], { at: [0, (TOP + HEAD) / 2, ZF + 0.015] }),
        ...[-1, 1].map((s) => part.box([SIDE, TOP - HEAD, ZF - ZB], { at: [s * (HALF + SIDE / 2), (TOP + HEAD) / 2, (ZF + ZB) / 2] })),
      ],
    });
    // Front posts and the cap.
    for (const s of [-1, 1]) r.box({ at: [s * (OUT - 0.025), (TOP + 0.04) / 2, ZF - 0.005], size: [0.05, TOP + 0.04, 0.05], fixed: true, color: wood });
    r.box({ at: [0, TOP + 0.02, (ZF + G + WALL) / 2], size: [2 * OUT, 0.04, ZF + G - WALL], fixed: true, color: wood });

    // The ledges: the walls step in twice, to the upper gap and then to the lower one.
    const ledgeZ = (ZB + LEDGE_FRONT) / 2, ledgeD = LEDGE_FRONT - ZB;
    for (const s of [-1, 1]) {
      r.body({
        at: [0, 0, 0], fixed: true, color: STEEL, friction: 0.4,
        parts: [
          part.box([HALF - LOW_GAP / 2, LOW_Y - FLOOR, ledgeD], { at: [s * (HALF + LOW_GAP / 2) / 2, (LOW_Y + FLOOR) / 2, ledgeZ] }),
          part.box([HALF - UP_GAP / 2, UP_Y - LOW_Y, ledgeD], { at: [s * (HALF + UP_GAP / 2) / 2, (UP_Y + LOW_Y) / 2, ledgeZ] }),
        ],
      });
    }
    // The guide the platform rides, up the middle of the backboard.
    r.box({ at: [0, (TOP + FLOOR) / 2, ZB + 0.015], size: [0.06, TOP - FLOOR, 0.03], fixed: true, color: dark });

    // The platform: a deck with a socket, a back plate up the guide, and two rods out in front that carry the
    // shutter up at the top of the travel.
    const rodZ = Z_SHUT - ZC, base = 0.03;
    const platform = r.body({
      name: 'platform', at: [0, DECK_TOP, ZC], mass: 4, color: '#5d7482',
      parts: [
        part.box([0.3, base, 0.15], { at: [0, -SOCKET_D - base / 2, 0] }),
        ...socket(-SOCKET_D, 0.15, 0.15, { color: SADDLE }),
        part.box([0.24, WINDOW + SOCKET_D + base, 0.02], { at: [0, (WINDOW - SOCKET_D - base) / 2, -0.085] }),
        ...[-1, 1].flatMap((s) => [
          part.box([0.02, 0.02, rodZ - 0.075], { at: [s * 0.09, -SOCKET_D - 0.015, (rodZ + 0.075) / 2] }),
          part.box([0.02, WINDOW + SOCKET_D + base, 0.012], { at: [s * 0.09, (WINDOW - SOCKET_D - base) / 2, rodZ] }),
        ]),
      ],
    });
    r.slide(r.room, platform, { at: [0, DECK_TOP, ZC], axis: [0, 1, 0], limits: [-(TRAVEL + 0.02), 0.002], friction: 20 });
    const shutter = r.body({
      name: 'shutter', at: [0, HEAD + SHUT_H / 2, Z_SHUT], mass: 1.5, color: SADDLE,
      parts: [
        part.box([2 * HALF - 0.01, 0.025, 0.012], { at: [0, -SHUT_H / 2 + 0.0125, 0] }),
        part.box([2 * HALF - 0.01, SHUT_H - 0.025, 0.012], { at: [0, 0.0125, 0], clear: true }),
      ],
    });
    r.slide(r.room, shutter, { at: [0, HEAD + SHUT_H / 2, Z_SHUT], axis: [0, 1, 0], limits: [-SHUT_DROP - 0.01, 0.005], friction: 4 });

    // The drum and its crank beside the shaft, on a post that carries a pulley; a head pulley sits on the cap.
    const post = r.body({
      at: [DRUM[0], PULLEY_Y / 2, WALL + 0.03], fixed: true, color: wood,
      parts: [
        part.box([0.08, PULLEY_Y, 0.06]),
        part.cylinder(0.015, 0.1, { at: [0, DRUM[1] - PULLEY_Y / 2, 0.06], rot: [90, 0, 0], color: dark }),
        // The pulley's bracket, out from the post's top behind the wheel to its axle.
        part.box([0.13, 0.04, 0.055], { at: [-0.065, PULLEY_Y / 2, 0.0375] }),
      ],
    });
    // The drum carries a heavy hand wheel. A light drum would take up most of the cable's give, and the cable
    // would stretch under the platform's weight.
    const drum = r.body({
      name: 'drum', at: DRUM, mass: 20, role: 'worked',
      parts: [
        part.cylinder(DRUM_R, 0.1, { rot: [90, 0, 0] }),
        part.cylinder(0.085, 0.012, { at: [0, 0, -0.056], rot: [90, 0, 0] }),
        part.cylinder(0.16, 0.025, { at: [0, 0, 0.0675], rot: [90, 0, 0] }),
      ],
    });
    const winch = r.hinge(post, drum, {
      at: DRUM, axis: [0, 0, 1], stops: Array.from({ length: STOPS + 1 }, (_, i) => -i * TURN),
      stiffness: 300, damping: 80, maxForce: 8,
      handle: { name: 'crank', at: [0, 0, 0.08], normal: [0, 0, 1] },
    });
    const wheel = (x: number) => [
      part.cylinder(0.06, 0.03, { at: [x, PULLEY_Y, Z_CABLE], rot: [90, 0, 0], color: dark }),
      part.cylinder(0.012, 0.08, { at: [x, PULLEY_Y, Z_CABLE - 0.03], rot: [90, 0, 0] }),
    ];
    r.body({ at: [0, 0, 0], fixed: true, color: wood, parts: [...wheel(DRUM[0] - DRUM_R - 0.06), ...wheel(0.06), part.box([0.04, PULLEY_Y - TOP - 0.04, 0.1], { at: [0.06, (PULLEY_Y + TOP + 0.04) / 2, Z_CABLE - 0.06] })] });
    r.cable({
      points: [
        [r.room, [DRUM[0] - DRUM_R, DRUM[1], Z_CABLE]],
        [r.room, [DRUM[0] - DRUM_R, PULLEY_Y, Z_CABLE]],
        [r.room, [DRUM[0] - DRUM_R - 0.06, PULLEY_Y + 0.06, Z_CABLE]],
        [r.room, [0.06, PULLEY_Y + 0.06, Z_CABLE]],
        [r.room, [0, PULLEY_Y, Z_CABLE]],
        [platform, [0, DECK_TOP + WINDOW, Z_CABLE]],
      ],
      drum: { joint: winch, radius: DRUM_R },
    });

    // The table, with a cradle for each bar's key.
    r.box({ at: [TX, TABLE_Y - 0.02, TZ], size: [1.25, 0.04, 0.7], fixed: true, color: TABLE });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) r.box({ at: [TX + sx * 0.55, (TABLE_Y - 0.04) / 2, TZ + sz * 0.29], size: [0.05, TABLE_Y - 0.04, 0.05], fixed: true, color: TABLE });
    const barNames = Object.keys(LENGTH) as BarName[];
    r.body({ at: [0, 0, 0], fixed: true, parts: barNames.flatMap((barName) => socket(TABLE_Y, 0.2, 0.16, { at: [TX, 0, TABLE_Z[barName]], color: SADDLE })) });

    const restY = TABLE_Y + SOCKET_D + T / 2;
    const barOpts = { carry: true, seatsOnly: true, friction: 0.8, linearDamping: 0.3, angularDamping: 0.6 };
    const mass: Record<BarName, number> = { 'long bar': 1.6, 'middle bar': 1.0, 'short bar': 0.6 };
    const color: Record<BarName, number> = { 'long bar': 2, 'middle bar': 3, 'short bar': 4 };
    const bars = Object.fromEntries(barNames.map((barName) => [barName, r.body({
      name: barName, at: [TX, restY, TABLE_Z[barName]], mass: mass[barName], color: color[barName], ...barOpts, parts: bar(LENGTH[barName]),
    })]));

    // Seats: the deck, each bar's top (for either other bar), and a place on the table for each.
    r.seat({ name: 'deck', body: platform, at: [0, DECK_TOP + T / 2, ZC], radius: NEAR, accepts: barNames.map((barName) => bars[barName]) });
    for (const barName of barNames) {
      const others = barNames.filter((other) => other !== barName).map((other) => bars[other]);
      r.seat({ name: `on ${barName}`, body: bars[barName], at: [TX, restY + PITCH, TABLE_Z[barName]], radius: NEAR, accepts: others });
    }
    for (const barName of barNames) r.seat({ name: `table ${barName}`, at: [TX, restY, TABLE_Z[barName]], radius: 0.13 });

    // Each bar's outline where the variant's order leaves it.
    const restsAt = ends({ stack: v.stack });
    r.goal(...barNames.map((barName) => r.outline(bars[barName], { at: [0, restsAt[barName], ZC], angle: 8 })));
  },
});
