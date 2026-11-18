//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Gateway gearbox: one crank, two loads, and a small gear that can only drive one of them at a time.
//
// A low wall crosses the room, and a heavy portcullis closes the gateway in it. A long wagon carrying a crate on
// a sled stands at the foot of a track that climbs gently through the gateway to the crate's outline beyond.
// Behind the track, beside the gateway, is a gearbox: a crank turns a big gear, and a tumbler arm swung about the
// crank's shaft carries a small gear that the big gear keeps turning. Swung one way the small gear drives the
// portcullis gear, whose pinion runs in a rack up the portcullis; swung the other it drives the wagon gear,
// which rides on a rack along the top of the wagon's side rail; at the middle it drives nothing. It starts
// swung against the wagon's side. Whatever the small gear lets go of runs free: the portcullis drops under its
// own weight and the wagon rolls back down the slope, to rest against a catch at the foot of the track. A pawl
// on the frame, dropped onto the portcullis rack, lets the portcullis rise but not fall. One more gear, an
// idler, sits in one of the trains, and where it sits decides which way the crank has to turn for each load.
//
// So the portcullis has to be raised and caught on its pawl before the small gear swings over to the wagon,
// and the wagon, which nothing can hold, has to be driven last. Swing the small gear across without the pawl
// and the portcullis crashes shut. Three crank clicks lift the portcullis 41 cm on its pawl, its foot 7 cm over
// the crate's top; two leave it 7 cm short.
//
// The crank drives hard, and a load driven against something does not just stop. Shut, the portcullis hangs just clear
// over the deck, so a wagon driven at it runs its deck in underneath and the crate meets the bars: one or two clicks
// lean the sled back along the deck on its sprung catch, and it springs back when the wagon is let go or cranked back;
// a third shoves it past halfway to the notch 40 cm back, where it stays, and the crate can no longer reach its
// outline. That is the trap: driving the wagon first, as the crank does at the start. And the wagon's rest at the foot
// is not the end of its travel: cranked down, it pushes a lug on its near side into the catch, a sprung flap hanging
// over the lug. One or two clicks lift the flap up the lug's ramp and onto its top, and it pushes the wagon back up
// when it is let go or cranked back; a third carries the lug right under it, the flap drops behind, and the wagon is
// held below its rest. Either way only the reset undoes it.
//
// Variants: where the idler is, and so which way the crank raises the portcullis and which way it climbs the
// wagon. Each gear in a train turns the other way from the one before, so the idler turns whatever lies beyond
// it backwards. A left click turns the crank clockwise, which through the small gear alone raises and climbs.
//   v0  the idler on the plate just above the wagon gear, between it and the small gear: the portcullis rises
//       on left clicks, the wagon climbs on right clicks.
//   v1  the idler on the plate above and right of the portcullis gear, between it and the small gear: the
//       portcullis rises on right clicks, the wagon climbs on left clicks.
//   v2  the idler on a spur of the tumbler, between the crank gear and the small gear, which rides further out,
//       clear of the crank gear: both go the other way, rising and climbing on right clicks.
// Each is answered the same way: the tumbler two clicks over to the portcullis's side, three clicks of the crank its
// way, the pawl down, the tumbler back, eleven clicks of the crank the wagon's way. Both loads on left clicks, as
// with no idler, is none of them, and that answer fails in all three.
//
// No variant's answer opens another. Cranked the wrong way the portcullis still lies against
// its stop and nothing moves, and that costs nothing. A player tells the variants apart by looking: where the idler
// is, and so whether three gears or four lie between the crank and each pinion. Or by trying, cheaply and
// undoably: with the small gear against a load, one click of the crank shows which way it goes, and a click back
// undoes it.
//
// Each mesh is a coupling clutched on its tumbler stop, the pawl a ratchet on the portcullis slide, the sled's
// catch notches on its slide along the deck (held at 80 N; the drive shoves with 120, and the wagon's starts
// lean on the sled with at most about 30, under Shift clicks), the flap a notched hinge that swings only downhill.
// The lug meets the flap's roller with a 45-degree ramp and its top rises on 15 degrees, so the flap riding on
// it pushes the wagon back up; its uphill end is square. The gears, racks and pawl are drawn; only small hubs on
// their shafts collide, and the wagon floats a little clear of its track on its slide, so nothing in the drive
// ever rubs. At every stop the small gear and the idler stand at least 6 cm clear of every gear they do not mesh
// with, but for v2's small gear, out on the arm, which stands 5 cm off the crank gear. The crate is welded to
// its sled, and the wagon stops at the end of its travel with the crate on its outline, so cranking on past it
// does no harm. The wagon's rack runs along the top of a rail on its far side, so its gear sits in the
// gearbox's plane, behind the crate's path and clear of it. Every clicked part's mass sits on its own shaft.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The track climbs towards -x; s counts metres along it from the gateway (x = 0), h metres above its bed.
const TILT = 4;
const SIN = trig.sin(deg(TILT)), COS = trig.cos(deg(TILT));
const UP: Vec3 = [-COS, SIN, 0];
const ZG = -1.0; // the track's centre line
const BED0 = 0.22; // the bed's top under the gateway
const on = (s: number, h: number, z = ZG): Vec3 => [-s * COS + h * SIN, BED0 + s * SIN + h * COS, z];

// The wagon: a deck floating GAP over the bed, the crate on a sled at its front end, a toothed rail along its far side.
const GAP = 0.015;
const DECK = 0.03;
const WIDE = 0.44;
const CRATE: Vec3 = [0.32, 0.28, 0.32];
const SLED = 0.08; // the sled's thickness, under the crate
const RAIL_TOP = 0.355; // the rail's teeth, where the wagon gear meshes
const S_CRATE = -0.32; // the crate's centre at the start
const S_END = 1.2; // ... and on its outline
const TRAVEL = S_END - S_CRATE;
const FRONT = S_CRATE + CRATE[0] / 2 + 0.02; // the deck's front end at the start
const LENGTH = 2.3;
// The sled is held on the deck by a sprung catch; a shove of more than SLED_HOLD knocks it back along the deck, and
// once past halfway to SHOVE it drops into the notch there and stays. Driven against the closed portcullis, the wagon
// shoves that hard.
const SHOVE = 0.4;
const SLED_HOLD = 80;
// Driven, the wagon goes on down BELOW its rest at the foot of the track, past the catch there: a flap hanging over a
// lug on the deck's near side. The foot of the lug's ramp rests against the flap's roller; driven down three clicks,
// the lug lifts the flap and passes under it, and the flap drops behind it and holds the wagon there.
const BELOW = 0.5;
const LUG_S = -1.9; // the foot of the lug's ramp at the start
const LUG_LENGTH = 0.2;
const LUG_HIGH = 0.06; // the top of its 45-degree ramp over the deck's underside
const LUG_RISE = 15; // degrees: its top rises on toward its uphill end, so a flap riding on it pushes the wagon back up
const DECK_NEAR = ZG - 0.025 + (WIDE + 0.05) / 2; // the deck's near edge
const LUG_Z: [number, number] = [DECK_NEAR - 0.005, DECK_NEAR + 0.075]; // out from the deck's near edge
const FLAP_Z = (LUG_Z[0] + LUG_Z[1]) / 2 + 0.005;
const FLAP_LENGTH = 0.16; // pivot to the roller on its tip
const FLAP_ROLLER = 0.015;
const FLAP_TIP = GAP + 0.02; // the roller's centre over the bed, against the foot of the lug's ramp
const FLAP_HOLD = 8; // N·m: the free wagon leans it a few degrees, the drive turns it with about 20

// The gearbox, in a plane just behind the wagon's rail.
const ZT = ZG - WIDE / 2 - 0.03;
const RC = 0.18, RI = 0.11, RP = 0.08, RD = 0.08; // crank gear, small gear, pinions, idler: 27, 16, 12 and 12 teeth
const STEP = Math.PI / 4; // a crank click
// The portcullis: its rack faces +x along its side, and its pinion turns beside it.
const P_BOTTOM = BED0 + 0.01;
const P_FOOT = 0.05; // the grille stops this far over P_BOTTOM, so shut it stands just clear over the deck
const P_HEIGHT = 0.8;
const LIFT = 0.45;
const RACK_X = 0.059; // the rack's pitch line
type Point = [number, number];
const PP: Point = [RACK_X + RP, P_BOTTOM + 0.04 + LIFT + RP + 0.01];
// The wagon gear rides on the rail's rack, here along the track.
const S_PC = -0.7;
const pc = on(S_PC, RAIL_TOP - 0.01 + RP, ZT);
const PC: Point = [pc[0], pc[1]];
const C: Point = [0.555, 1.04]; // the crank's shaft, and the tumbler's
const around = ({ centre, radius, degrees }: { centre: Point; radius: number; degrees: number }): Point =>
  [centre[0] + radius * trig.cos(deg(degrees)), centre[1] + radius * trig.sin(deg(degrees))];
// The idler, in the variants that have it on the gearbox plate: above and to the right of the portcullis gear, or
// just above the wagon gear, in mesh with it.
const IDLER_BY_PORTCULLIS = around({ centre: PP, radius: RD + RP, degrees: 46 });
const IDLER_BY_WAGON = around({ centre: PC, radius: RD + RP, degrees: 96 });
// The variant with the idler on the tumbler carries the small gear further out, 5 cm clear of the crank gear, with
// the idler between them in mesh with both, this far round from the small gear as seen from the shaft.
const SMALL_REACH_PAST_IDLER = 0.34;
const IDLER_REACH = RC + RD;
const IDLER_SPREAD = trig.acos(
  (IDLER_REACH ** 2 + SMALL_REACH_PAST_IDLER ** 2 - (RD + RI) ** 2) / (2 * IDLER_REACH * SMALL_REACH_PAST_IDLER),
);
// Where the small gear's centre stands at each tumbler stop: in mesh with the gear it is swung against, on the side
// of it toward the middle. `reach` is how far the small gear stands from the shaft, `radii` the two gears' radii.
const directionTo = (target: Point) => trig.atan2(target[1] - C[1], target[0] - C[0]);
const meshAngle = ({ target, reach, radii, side }: { target: Point; reach: number; radii: number; side: 1 | -1 }) => {
  const distance = trig.hypot(target[0] - C[0], target[1] - C[1]);
  return directionTo(target) + side * trig.acos((reach * reach + distance * distance - radii * radii) / (2 * reach * distance));
};

// The variants: where the one idler is, and so which way the crank drives each load. In the portcullis's or the
// wagon's train it turns that load's pinion the other way; on the tumbler, between the crank gear and the small gear,
// it turns both. `port` and `wagon` are the sign of the crank clicks that raise the portcullis and climb the wagon
// (+1 a left click), and so of each coupling: a left click turns the crank clockwise, and through the small gear
// alone that raises and climbs.
type Idler = 'wagon' | 'portcullis' | 'tumbler';
interface Variant { idler: Idler; port: 1 | -1; wagon: 1 | -1 }
const VARIANTS: Variant[] = [
  { idler: 'wagon', port: 1, wagon: -1 },
  { idler: 'portcullis', port: -1, wagon: 1 },
  { idler: 'tumbler', port: -1, wagon: -1 },
];
/** The tumbler in a variant: how far out the small gear rides, and the arm's angle at the portcullis and wagon stops. */
const tumblerOf = ({ idler }: Variant) => {
  const reach = idler === 'tumbler' ? SMALL_REACH_PAST_IDLER : RC + RI;
  const port = idler === 'portcullis'
    ? meshAngle({ target: IDLER_BY_PORTCULLIS, reach, radii: RI + RD, side: 1 })
    : meshAngle({ target: PP, reach, radii: RI + RP, side: 1 });
  const wagon = idler === 'wagon'
    ? meshAngle({ target: IDLER_BY_WAGON, reach, radii: RI + RD, side: -1 })
    : meshAngle({ target: PC, reach, radii: RI + RP, side: -1 });
  return { reach, port, wagon, middle: (port + wagon) / 2 };
};
// The pawl: a lever hung from a pivot above the pinion; built lifted, it drops 20 degrees onto the rack.
const Q: Point = [0.17, 1.28];
const PAWL_DROP = 20;

const IRON = '#59636b';
const WOOD = '#b98a5a';

export default defineRoom<Variant>({
  id: 'pawl-and-tumbler',
  number: 34,
  title: 'Gateway gearbox',
  group: 'Ratchets and clutches',
  abilities: ['combined-mechanisms', 'planning'],
  goal: 'Bring the crate through the gateway onto its outline.',
  notes: 'The crank turns the big gear. The tumbler swings the small gear into the gears that drive the portcullis or into those that drive the wagon, or between them, where it drives neither. The pawl drops onto the portcullis rack. The crate sits on a sled held on a sprung catch: shoved hard enough along the deck, it is knocked back and stays. The wagon rests against a sprung flap at the foot of the track; driven down far enough, its lug passes under the flap, which drops behind it and holds it.',
  palette: 'harbour',
  size: [8, 3, 6],
  spawn: { at: [1.9, 1.15], look: [0.0, 0.7, -1.2] },
  variants: VARIANTS,
  // The tumbler starts against the wagon's gears and goes over to the portcullis's in two clicks.
  solution: ({ port, wagon }) => [
    { click: 'tumbler', times: -2 },
    { click: 'crank', times: 3 * port },
    { click: 'pawl', times: 1 },
    { click: 'tumbler', times: 2 },
    { click: 'crank', times: 11 * wagon },
  ],
  build(r, v) {
    // The track bed, a long ramp from the floor at the foot to beyond the outline, with a buffer at its top. It reaches
    // down past the deck's back end with the wagon driven all the way below its rest.
    const s0 = FRONT - LENGTH - BELOW - 0.06, s1 = S_END + 0.4;
    const ramp = (z0: number, z1: number): PartDef => part.hull([
      [on(s0, 0)[0], 0, z0], [on(s1, 0)[0], 0, z0], [on(s0, 0)[0], on(s0, 0)[1], z0], [on(s1, 0)[0], on(s1, 0)[1], z0],
      [on(s0, 0)[0], 0, z1], [on(s1, 0)[0], 0, z1], [on(s0, 0)[0], on(s0, 0)[1], z1], [on(s1, 0)[0], on(s1, 0)[1], z1],
    ]);
    const buffer = on(S_END + CRATE[0] / 2 + 0.02 + 0.06, 0.08);
    const bed = r.body({
      name: 'track', at: [0, 0, ZG], fixed: true,
      parts: [
        ramp(-0.16, 0.16),
        part.box([0.06, 0.16, 0.36], { at: [buffer[0] - 0.03, buffer[1], 0], color: IRON }),
      ],
    });

    // The low wall, from the back of the room to the gateway, and the gateway: two posts with grooves the
    // portcullis runs in, and a lintel. In front of the gateway the room is open, so the outline shows.
    const WALL_H = 0.62, POST_H = 1.62, GATE = 0.84; // the opening between the posts
    const zN = ZG + GATE / 2, zF = ZG - GATE / 2;
    const wallBack = -2.98, wallFront = zF - 0.1;
    const frameParts: PartDef[] = [
      part.box([0.12, WALL_H, wallFront - wallBack], { at: [0, WALL_H / 2, (wallBack + wallFront) / 2] }),
      part.box([0.18, 0.1, GATE + 0.24], { at: [0, POST_H + 0.05, ZG] }),
    ];
    for (const z of [zN + 0.05, zF - 0.05]) {
      for (const x of [-0.0575, 0.0575]) frameParts.push(part.box([0.045, POST_H, 0.1], { at: [x, POST_H / 2, z] }));
    }
    const frame = r.body({ name: 'gateway', at: [0, 0, 0], fixed: true, parts: frameParts });

    // The portcullis: an iron grille with spikes along its foot and a rack up its side. Its bars stop P_FOOT over its
    // slide's bottom, so shut it hangs just clear over the deck: a wagon driven at it runs its deck in underneath, and the
    // crate on its sled meets the bars.
    const pw = GATE + 0.04, pt = 0.06;
    const pY = P_BOTTOM + P_HEIGHT / 2;
    const barLow = P_FOOT - P_HEIGHT / 2, barHigh = P_HEIGHT / 2; // in the portcullis's frame
    const grille: PartDef[] = [];
    for (let i = 0; i < 7; i++) grille.push(part.box([pt, barHigh - barLow, 0.04], { at: [0, (barLow + barHigh) / 2, -pw / 2 + 0.02 + (i * (pw - 0.04)) / 6] }));
    for (const y of [barLow + 0.05, -0.05, 0.36]) grille.push(part.box([pt - 0.01, 0.05, pw], { at: [0, y, 0] }));
    for (let i = 0; i < 7; i++) grille.push(part.hull([[-0.015, 0, -0.015], [0.015, 0, -0.015], [-0.015, 0, 0.015], [0.015, 0, 0.015], [0, -0.012, 0]].map(([x, y, z]) => [x, y + barLow, z - pw / 2 + 0.02 + (i * (pw - 0.04)) / 6] as Vec3), { visualOnly: true }));
    const rackLow = P_BOTTOM + 0.04, rackHigh = PP[1] + RP + 0.2;
    grille.push(part.box([0.02, rackHigh - rackLow, 0.03], { at: [pt / 2 + 0.01, (rackLow + rackHigh) / 2 - pY, ZT - ZG], visualOnly: true, color: '#3c444b' }));
    for (let y = rackLow + 0.02; y < rackHigh - 0.01; y += 0.042) grille.push(part.box([0.02, 0.02, 0.03], { at: [RACK_X - 0.001, y - pY, ZT - ZG], visualOnly: true, color: '#3c444b' }));
    const portcullis = r.body({ name: 'portcullis', at: [0, pY, ZG], mass: 25, color: IRON, friction: 0.6, parts: grille });

    // The wagon: a long deck, its side rail with the rack along the top, little wheels, the guides the crate's sled runs
    // back along, and a lug out from its near side that rests against the catch at the foot.
    const sMid = FRONT - LENGTH / 2;
    const deckAt = on(sMid, GAP + DECK / 2);
    const rot: Vec3 = [0, 0, -TILT];
    const inDeck = (s: number, h: number, z: number): Vec3 => [-(s - sMid), h - (GAP + DECK / 2), z - ZG];
    const railFront = S_PC + RP + 0.05, railBack = FRONT - LENGTH + 0.03; // the rail runs from the back to just past the wagon gear
    const railLen = railFront - railBack, railMid = (railFront + railBack) / 2;
    const barTop = RAIL_TOP - 0.01 - (GAP + DECK / 2), barH = 0.035; // in the deck's frame
    const wagonParts: PartDef[] = [
      part.box([LENGTH, DECK, WIDE + 0.05], { at: [0, 0, -0.025] }),
      part.box([railLen, barH, 0.026], { at: [-(railMid - sMid), barTop - barH / 2, ZT - ZG], visualOnly: true, color: IRON }),
      part.hull(([[LUG_S, GAP], [LUG_S + LUG_HIGH, GAP + LUG_HIGH], [LUG_S + LUG_LENGTH, GAP + LUG_HIGH + (LUG_LENGTH - LUG_HIGH) * trig.tan(deg(LUG_RISE))], [LUG_S + LUG_LENGTH, GAP]] as Point[])
        .flatMap(([s, h]) => LUG_Z.map((z) => inDeck(s, h, z))), { color: IRON }),
    ];
    const posts = Math.round(railLen / 0.36);
    for (let i = 0; i <= posts; i++) {
      const s = railBack + 0.02 + (i * (railLen - 0.04)) / posts;
      wagonParts.push(part.box([0.03, barTop - barH - DECK / 2, 0.022], { at: [-(s - sMid), (barTop - barH + DECK / 2) / 2, ZT - ZG], visualOnly: true, color: IRON }));
    }
    for (let s = railMid - railLen / 2 + 0.03; s < railMid + railLen / 2 - 0.02; s += 0.042) {
      wagonParts.push(part.box([0.02, 0.02, 0.026], { at: [-(s - sMid), RAIL_TOP - GAP - DECK / 2, ZT - ZG], visualOnly: true, color: '#3c444b' }));
    }
    for (const s of [FRONT - 0.2, FRONT - LENGTH / 2, FRONT - LENGTH + 0.2]) {
      for (const z of [-0.19, 0.19]) wagonParts.push(part.cylinder(0.03, 0.03, { at: [-(s - sMid), -DECK / 2 + 0.015, z], rot: [90, 0, 0], visualOnly: true, color: '#3c444b' }));
    }
    // The sled's guides: a strip either side of it, from the deck's front end back past where a shove leaves it, with
    // a stop at their back ends and the catch's two notches, where the sled starts and where a shove leaves it.
    const sledBack = S_CRATE - CRATE[0] / 2 - 0.04, sledFront = S_CRATE + CRATE[0] / 2;
    const guideBack = sledBack - SHOVE - 0.03, guideFront = FRONT;
    for (const z of [ZG - CRATE[2] / 2 - 0.035, ZG + CRATE[2] / 2 + 0.035]) {
      wagonParts.push(part.box([guideFront - guideBack, 0.02, 0.02], { at: inDeck((guideFront + guideBack) / 2, GAP + DECK + 0.01, z), visualOnly: true, color: IRON }));
      wagonParts.push(part.box([0.03, 0.05, 0.03], { at: inDeck(guideBack + 0.015, GAP + DECK + 0.025, z), visualOnly: true, color: IRON }));
      for (const s of [sledBack, sledBack - SHOVE]) wagonParts.push(part.box([0.025, 0.012, 0.03], { at: inDeck(s - 0.0125, GAP + DECK + 0.026, z), visualOnly: true, color: '#3c444b' }));
    }
    const wagon = r.body({ name: 'wagon', at: deckAt, rot, mass: 6, color: WOOD, friction: 0.2, parts: wagonParts });
    // The sled, with the crate on it, just as long as the crate in front, a little longer behind; a sprung tongue under
    // its back end sits in the catch's notch.
    const sledAt = on((sledBack + sledFront) / 2, GAP + DECK + SLED / 2);
    const sled = r.body({
      name: 'sled', at: sledAt, rot, mass: 0.5, color: WOOD,
      parts: [
        part.box([sledFront - sledBack, SLED, CRATE[2] + 0.04]),
        ...[-1, 1].map((side) => part.box([0.03, 0.02, 0.026], { at: [(sledFront - sledBack) / 2 - 0.015, -SLED / 2 + 0.006, side * (CRATE[2] / 2 + 0.035)], visualOnly: true, color: IRON })),
      ],
    });
    const crate = r.box({ name: 'crate', at: on(S_CRATE, GAP + DECK + SLED + CRATE[1] / 2), rot, size: CRATE, mass: 4, color: 5 });
    r.weld(sled, crate);
    r.slide(wagon, sled, {
      at: sledAt, axis: UP, limits: [-SHOVE, 0], notches: { at: [0, -SHOVE], hold: SLED_HOLD }, stiffness: 8000, damping: 400,
    });

    // The catch at the foot of the track: a post on the floor beside the wagon's near side, and a flap hanging from it
    // with a roller on its tip against the foot of the lug's ramp. It swings only downhill, sprung back to hang
    // straight, and stops there: the free wagon rests against it, the drive lifts it over the lug, and once the lug is
    // past, its square uphill end meets the flap from the other side, where it holds. Only the roller collides. Its
    // centre stands just clear of the ramp: (FLAP_TIP - GAP) along from the ramp's foot, less the roller's radius
    // across the 45-degree slope.
    const tip = on(LUG_S + (FLAP_TIP - GAP) - FLAP_ROLLER * Math.SQRT2 - 0.002, FLAP_TIP, FLAP_Z);
    const pivot: Vec3 = [tip[0], tip[1] + FLAP_LENGTH, FLAP_Z];
    const postZ = LUG_Z[1] + 0.05;
    const post = r.body({
      name: 'catch post', at: [pivot[0], 0, postZ], fixed: true, color: IRON,
      parts: [
        part.box([0.04, pivot[1] + 0.04, 0.04], { at: [0, (pivot[1] + 0.04) / 2, 0] }),
        part.box([0.03, 0.03, postZ - FLAP_Z + 0.02], { at: [0, pivot[1], (FLAP_Z - postZ) / 2 - 0.005], visualOnly: true }),
      ],
    });
    const flap = r.body({
      name: 'catch', at: pivot, mass: 1, color: IRON, friction: 0,
      parts: [
        part.box([0.02, FLAP_LENGTH, 0.02], { at: [0, -FLAP_LENGTH / 2, 0], visualOnly: true }),
        part.cylinder(0.015, 0.03, { rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(FLAP_ROLLER, 0.03, { at: [0, -FLAP_LENGTH, 0], rot: [90, 0, 0] }),
      ],
    });
    r.hinge(post, flap, {
      at: pivot, axis: [0, 0, 1], limits: [0, deg(80)], notches: { at: [0], hold: FLAP_HOLD }, stiffness: 150, damping: 1,
    });

    // The gearbox: a plate behind the gears, standing on the floor, with a boss for each shaft on it.
    const plateX0 = 0.08, plateX1 = 0.95, plateTop = 1.36, plateZ = ZT - 0.065;
    const plateIdler = v.idler === 'portcullis' ? IDLER_BY_PORTCULLIS : v.idler === 'wagon' ? IDLER_BY_WAGON : null;
    const box = r.body({
      name: 'gearbox', at: [0, 0, 0], fixed: true,
      parts: [
        part.box([plateX1 - plateX0, plateTop, 0.03], { at: [(plateX0 + plateX1) / 2, plateTop / 2, plateZ] }),
        ...[C, PP, PC, Q, ...(plateIdler ? [plateIdler] : [])].map((p) => part.cylinder(0.022, 0.05, { at: [p[0], p[1], plateZ + 0.035], rot: [90, 0, 0], visualOnly: true, color: IRON })),
      ],
    });
    const gear = (name: string, at: Point, radius: number, teeth: number, colour: number | string, mass = 0.5): BodyRef => r.body({
      name, at: [at[0], at[1], ZT], mass, role: 'worked',
      parts: [
        part.gear(radius, 0.03, teeth, { rot: [90, 0, 0], visualOnly: true, color: colour }),
        part.cylinder(radius * 0.35, 0.034, { rot: [90, 0, 0], visualOnly: true, color: IRON }),
        ...(name === 'crank gear' ? [part.cylinder(0.02, 0.07, { at: [0, 0, 0.035], rot: [90, 0, 0], visualOnly: true, color: IRON })] : []),
        part.cylinder(0.025, 0.03, { rot: [90, 0, 0], color: IRON }),
      ],
    });

    // The crank and its gear.
    const crankGear = gear('crank gear', C, RC, 27, 2);
    const crank = r.hinge(box, crankGear, {
      at: [C[0], C[1], ZT], axis: [0, 0, 1],
      stops: Array.from({ length: 81 }, (_, i) => (i - 40) * STEP), start: 40,
      handle: { name: 'crank', at: [0, 0, 0.065], normal: [0, 0, 1], sign: -1 },
    });

    // The tumbler: an arm in front of the gears on the crank's shaft, the small gear on one end and a weighted grip
    // on the other. The arm's own mass sits evenly either side of the shaft: a clicked arm whose mass is off its
    // shaft is not held by its motor at all, so the small gear (and the idler, where the arm carries it on a spur) is
    // kept light. It is built at its wagon stop, against the gears that drive the wagon.
    const swing = tumblerOf(v);
    const reach = swing.reach;
    const armZ = ZT + 0.035;
    const idlerPin: Point = [IDLER_REACH * trig.cos(IDLER_SPREAD), IDLER_REACH * trig.sin(IDLER_SPREAD)]; // on the arm
    const arm = r.body({
      name: 'tumbler', at: [C[0], C[1], armZ], rot: [0, 0, (swing.wagon * 180) / Math.PI], mass: 0.5, role: 'worked',
      parts: [
        part.box([2 * reach, 0.06, 0.016], { visualOnly: true }),
        part.cylinder(0.045, 0.02, { rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(0.03, 0.03, { at: [reach, 0, 0.01], rot: [90, 0, 0], visualOnly: true, color: IRON }),
        ...(v.idler === 'tumbler' ? [
          part.box([IDLER_REACH, 0.045, 0.016], { at: [idlerPin[0] / 2, idlerPin[1] / 2, 0], rot: [0, 0, (IDLER_SPREAD * 180) / Math.PI], visualOnly: true }),
          part.cylinder(0.026, 0.03, { at: [idlerPin[0], idlerPin[1], 0.01], rot: [90, 0, 0], visualOnly: true, color: IRON }),
        ] : []),
        part.box([0.07, 0.08, 0.02], { at: [reach, 0, 0] }),
        part.box([0.07, 0.08, 0.02], { at: [-reach, 0, 0], color: IRON }),
      ],
    });
    const tumbler = r.hinge(box, arm, {
      at: [C[0], C[1], armZ], axis: [0, 0, 1],
      stops: [swing.port - swing.wagon, swing.middle - swing.wagon, 0], start: 2,
      handle: { name: 'tumbler', at: [0.08 - reach, 0, 0.01], normal: [0, 0, 1], look: 'grip' },
    });
    const smallAt: Point = [C[0] + reach * trig.cos(swing.wagon), C[1] + reach * trig.sin(swing.wagon)];
    const small = gear('small gear', smallAt, RI, 16, 4, 0.1);
    r.hinge(arm, small, { at: [smallAt[0], smallAt[1], ZT], axis: [0, 0, 1], friction: 0.5 });

    // The idler: on the plate in mesh with a pinion, or on the arm between the crank gear and the small gear.
    const idlerAt: Point = plateIdler ?? [C[0] + IDLER_REACH * trig.cos(swing.wagon + IDLER_SPREAD), C[1] + IDLER_REACH * trig.sin(swing.wagon + IDLER_SPREAD)];
    const idler = gear('idler', idlerAt, RD, 12, 1, 0.1);
    r.hinge(plateIdler ? box : arm, idler, { at: [idlerAt[0], idlerAt[1], ZT], axis: [0, 0, 1], friction: 0.5 });

    // The two pinions, each driven by its rack.
    const portGear = gear('portcullis gear', PP, RP, 12, 3);
    const portPinion = r.hinge(box, portGear, { at: [PP[0], PP[1], ZT], axis: [0, 0, 1], friction: 0.5 });
    const wagonGear = gear('wagon gear', PC, RP, 12, 3);
    const wagonPinion = r.hinge(box, wagonGear, { at: [PC[0], PC[1], ZT], axis: [0, 0, 1], friction: 0.5 });

    // The pawl: a long lever hanging from a pivot above the rack. Dropped, it leans its hooked tooth into the
    // rack's teeth; lifted, it hangs clear. Its mass is all on the pivot.
    const end: Vec3 = [RACK_X + 0.016 - Q[0], PP[1] + RP + 0.12 - Q[1], 0];
    const len = trig.hypot(end[0], end[1]);
    const pawl = r.body({
      name: 'pawl', at: [Q[0], Q[1], ZT], rot: [0, 0, PAWL_DROP], mass: 0.3, role: 'worked',
      parts: [
        part.box([len, 0.035, 0.022], { at: [end[0] / 2, end[1] / 2, 0], rot: [0, 0, (trig.atan2(end[1], end[0]) * 180) / Math.PI], visualOnly: true }),
        part.hull([[0, 0.02], [0, -0.022], [-0.024, -0.016]].flatMap(([x, y]) => [-0.011, 0.011].map((z) => [end[0] + x, end[1] + y, z] as Vec3)), { visualOnly: true }),
        part.box([0.03, 0.1, 0.022], { at: [0, 0.05, 0], visualOnly: true }),
        part.cylinder(0.03, 0.03, { rot: [90, 0, 0], color: IRON }),
      ],
    });
    const pawlLever = r.hinge(box, pawl, {
      at: [Q[0], Q[1], ZT], axis: [0, 0, 1], stops: [0, deg(-PAWL_DROP)], start: 0,
      handle: { name: 'pawl', at: [0, 0.02, 0.011], normal: [0, 0, 1], along: [0, 1, 0], look: 'lift' },
    });

    // The portcullis slides in its grooves; the pawl, dropped, lets it rise but not fall.
    const lift = r.slide(frame, portcullis, {
      at: [0, pY, ZG], axis: [0, 1, 0], limits: [0, LIFT], friction: 200,
      stiffness: 40000, damping: 6000, maxForce: 900,
      ratchet: { dir: 1, pawl: pawlLever, engaged: 1 },
    });
    // The wagon runs up its track, from its rest against the catch to the end of travel, where the crate stands on its
    // outline; driven, it goes on down BELOW its rest, past the catch.
    const run = r.slide(bed, wagon, {
      at: deckAt, axis: UP, limits: [-BELOW, TRAVEL], friction: 15,
      stiffness: 4000, damping: 800, maxForce: 120,
    });

    // The small gear passes the crank's turn to whichever rack it is swung against: the crank gear's pitch line
    // moves the rack by RC per radian, whatever gears lie between. A left click on the crank turns it clockwise, which
    // through the small gear alone raises and climbs; the idler, where it lies in a load's train, turns that load the
    // other way.
    r.couple(crank, lift, -RC * v.port, 0, { clutch: { joint: tumbler, engaged: 0 } });
    r.couple(crank, run, -RC * v.wagon, 0, { clutch: { joint: tumbler, engaged: 2 } });
    r.couple(lift, portPinion, -1 / RP);
    r.couple(run, wagonPinion, -1 / RP);

    r.goal(r.outline(crate, { at: on(S_END, GAP + DECK + SLED + CRATE[1] / 2), rot }));
  },
});
