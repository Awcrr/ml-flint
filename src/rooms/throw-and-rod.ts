//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Magazine and chute: a slider-crank feeds two blocks off the end of a lane, one of them out of a magazine.
//
// A ram slides along a lane on the bench, driven by a connecting rod from a pin on a disc behind it; the disc clicks
// round half a turn a stop, any number of turns, by a crank on the pinion that meshes with it, so the ram's front
// face, the paddle, rests only at the ends of its stroke. It starts at the back, the pin pointing straight back. One
// block stands on the lane in front of the paddle and goes off the lip, down the chute into the bin, as soon as the
// paddle comes forward. The other lies in a magazine over the lane behind the paddle, resting on the ram's top under
// a guided weight; it drops into the lane only when the paddle draws back behind it, and then the paddle has to
// carry it to the lip to send it after the first. Just behind the magazine's back wall a red catch rests on the ram's
// top as well. Draw the paddle back past it, 2.3 cm behind the magazine's back, and it drops in front of the paddle
// and holds the ram back, so the magazine's block can no longer be fed (until the room is reset). The back of the
// stroke has to land in the 2.5 cm between the block's back face and the catch's.
//
// Two parts set the stroke. The pin's block slides in a slot across the disc and clicks out from 0.15 m to 0.20 and
// 0.25 m: the stroke is twice the throw, centred where the rod is pinned, so each click out puts the back of the
// stroke 5 cm further back and the front 5 cm further on. The rod's front end is pinned to a block that clicks along
// the ram from the tail end of its track, where it starts, towards the paddle, in four steps of 15 cm and a last of
// 20 cm; each slides the whole stroke back without changing its length. Because the rod's block steps three times as
// far as a throw click, its first four steps and the throw put the back of the stroke in fifteen places 5 cm apart,
// and its last step takes it beyond them, past the catch in every variant; only one setting lands between the block
// and the catch: the throw cannot be traded for the rod's block. The
// stroke that lands there has been slid so far back that its front falls short of the lip; with the crank forward,
// the rod's block clicked home again slides it forward, and the paddle carries both blocks off.
//
// Variants: the magazine, with its catch, stands at one of three places along the lane. The disc, the ram, the lip
// and every part's stops are the same in all three, and every answer takes both parts. At the start the paddle stands
//   v0  34 cm in front of the magazine's back: 35 cm is 5 + 30, the pin one click out and the rod's block two steps;
//   v1  54 cm in front: 55 cm is 10 + 45, the pin two clicks out, to the end of its slot, and the rod's block three;
//   v2  64 cm in front: 65 cm is 5 + 60, the pin one click out and the rod's block four, a step short of its end.
// Each answer leaves the paddle 1.1 cm behind the magazine's back, in the middle of the 2.5 cm. A setting a step
// (5 cm) short leaves it 3.6 cm in front, under the block, which the weight holds flat, and a step over 6 cm behind,
// 3.7 cm past the catch's back face. Played in another variant, an answer lands 10 cm or more from where it
// should: v0's leaves the paddle 19 or 29 cm short in v1 or v2, v1's takes it 21 cm behind the magazine in v0, past
// the catch, or leaves it 9 cm short in v2, and v2's takes it past the catch in both. So no variant's answer opens
// another, and none is a near miss of another. Nor do an answer's clicks open another variant on their way, in
// whatever order they are made: where they pass another's setting, the clicks still to come take the paddle on past
// that variant's catch before the crank can bring the dropped block forward. The rod's block stepped on its own, with
// the pin where
// it starts, never lands the paddle in the 2.5 cm: in each variant it stops 4 or 9 cm short of the magazine's back,
// and its next step takes the paddle 6 to 16 cm behind it. No answer has the rod's block at an end of its track;
// Shift-clicked from where it starts, it goes to its last stop, past the catch in every variant. A player tells the
// variants apart by looking: at the start the paddle stands about 20, 40 or 50 cm in front of the magazine's front
// wall, 1.6, 3.3 or 4.1 lengths of the block in front of it. Or by trying, cheaply: the paddle rests at the back from
// the start, so each click of the pin or of the rod's block is seen to bring it 5 to 20 cm nearer the magazine, and
// one that leaves it short leaves the block on the ram and can be clicked back. A click that takes it past the catch
// costs a reset.
//
// The rod's block steps 15 cm, three throw clicks' worth: stepping 10 cm, two throw clicks' worth, two clicks of the
// throw would do what one step of the rod's block did, so only the middle throw would ever land alone, and moving the
// magazine could change only the rod's block. With quarter-turn stops the paddle would also rest half way along its
// stroke, 13 to 20 cm ahead of its back, and with the rod's block stepping 15 cm some setting would park it there
// between the magazine and the catch in one variant or another, so the disc turns half a turn a stop. The rod's block
// starts at the tail end of its track so that every answer is two to four of its steps away, not one. No magazine
// stands nearer than 34 cm: with the rod's block four steps along, the front of some stroke would then land in the 2.5
// cm, the block would drop with the paddle at the front, and the rod's block clicked home would deliver it. For the
// same reason the rod's block's last step is 20 cm, not 15, which would put there the front of v0's stroke with the pin
// two out. The magazine 64 cm back would meet the rod's block at the tail end of its track at the front of the longest
// stroke, so the ram is 1.22 m long.
//
// A click back turns a moving part back from wherever it has got to, so the paddle sent past the catch can be caught in
// the 2.5 cm on its way, with the wrong setting. The room keeps that a race. Every setting near the 2.5 cm lands 3.4 cm
// or more clear of them on either side, so a part sent past the catch crosses them quickly, and the block needs about a
// tenth of a second to fall clear. The rod's block drives quickly but gently (damping 1000, 12 N): one click of it past
// the catch, clicked back, opens only in windows of at most 0.03 s, and a Shift-click at most 0.05 s. The disc is
// damped lightly (40), so it reaches the back of the stroke with momentum, and the crank clicked back never stops the
// paddle in the 2.5 cm. A forward click of the rod's block or the pin while the crank or the rod's block takes the
// paddle back can catch it there, in windows of 0.07 s at most, or 0.08 s where the pin's block passes the answer's
// throw on its way in.
// In v0, with the pin two out, the rod's block clicked to its last stop with the paddle at the front takes the front
// of the stroke past the catch; clicked back, it leaves a window of 0.03 s.
//
// The weight keeps the magazine's block flat on the ram while the paddle is part-way under it: it covers the block's
// whole top and its guide lets it down but not up, and the magazine is only 4 mm longer than the block, so the block
// can neither tip nor slide off the ram's front. It drops cleanly or not at all. The magazine's walls come down to
// just over the ram, so the block cannot be dragged under them, and a block on the lane passes under them with 8 mm
// to spare; its glass stops at its back wall, clear of the catch. The catch is a 1 cm blade, 5 mm behind the
// magazine's 8 mm back wall and as wide as the lane's walls; it drops behind their ends, so a ram pushed against it
// presses it onto them, and the disc's drive is gentle, so the crank stalls there instead of shoving. The lane grips,
// so a block the crank pushes stops with the paddle; the rod's block clicked home with Shift sends both off the lip
// briskly, so the bin's far wall stands 50 cm high as a backstop, and the bin counts a block up to the top of its
// side walls, so one that lands on the other still counts. The ram's top is slick, and the catch nearly so: gripping,
// the block and the catch resting on the ram would hold it wherever its momentum left it at the back of the stroke, up
// to 1.3 cm further back than the linkage puts it, and a near miss would come within a centimetre of dropping the
// block. The pin's block is driven stiffly (30000, damping 1000): driven softly (8000, damping 2500), it would lag out
// along its slot under the ram's swing at the back of each turn of a Shift-clicked crank, and the paddle go up to 2.5
// cm past the back of its stroke, further than an answer stands from the catch's back face; as driven it goes 5 mm at
// most. Every moving part of the linkage is jointed to the bench or to its neighbours and touches nothing else; the
// rod's block and the pin's block are heavy beside the ram, so the stiff joint chain holds its stops under load. The
// disc carries a counterweight on its back opposite the slot.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const YL = 0.8; // the lane's floor, the top of the bench
const Z0 = -1.0; // the lane's centre line
const MAG = 0.124; // the magazine's inside length: the block fits it with 4 mm to spare
const LIP = 0.66; // the end of the lane
const BLOCK: Vec3 = [0.12, 0.05, 0.1];
const LANE_W = 0.12;
const WALL_H = 0.035;
const RAM_TOP = YL + 0.056;
const RAM_H = 0.052;
const RAM_L = 1.22;
const RAM_W = 0.11;
const MAG_FOOT = YL + 0.058; // the magazine's walls stop here, over a block on the lane
const MAG_TOP = YL + 0.26;
const BACK_WALL = 0.008; // the magazine's back wall's thickness
// The catch: a bar on a guide just behind the magazine's back wall, resting on the ram's top from 2.3 to 1.3 cm behind
// the magazine's back inside face.
const CATCH_IN = 0.013; // its front face, this far behind the magazine's back inside face
const CATCH_T = 0.01; // its blade's thickness: the paddle has to be drawn back 2.3 cm behind the magazine to drop it
// Where each answer leaves the paddle: this far behind the magazine's back inside face, midway between the block's back
// face (2 mm in front of it), which the paddle has to clear for the block to drop, and the catch's back face.
const AIM = 0.0105;
const CATCH_H = 0.095; // the blade's height, up to its head
const HEAD: Vec3 = [0.035, 0.06, 0.1]; // a heavier head above, set back over the blade

// The crank: a disc turning on an axis towards the player, behind the lane, its centre level with the wrist pin.
const ROD = 0.6;
const R0 = 0.15; // the crank pin's starting radius; it clicks out to 0.20 and 0.25
const THROWS = [0, 0.05, 0.1]; // the pin block's stops out along the slot
const STEP = 0.15; // the rod block's step along the ram
// Its stops: where it starts, at the tail end of its track, four steps towards the paddle, and a last one 20 cm on, so
// that its last stop takes the paddle past the catch in every variant and no front of a stroke lands by the magazine.
const RODS = [...[0, 1, 2, 3, 4].map((k) => k * STEP), 4 * STEP + 0.2];
const P0 = LIP - 0.28; // the paddle (the ram's front face) at the start: the back of the stroke as the room is built
const U0 = 1.16; // how far the paddle stands ahead of the wrist pin at the start
const XC = P0 - U0 - (ROD - R0); // the disc's centre
// How far behind its start the paddle can be drawn (the longest throw, the rod block at its last stop), and how far
// in front it can go (the front of the longest stroke, the rod block home).
const BACKMOST = THROWS[THROWS.length - 1] + RODS[RODS.length - 1];
const FOREMOST = 2 * R0 + THROWS[THROWS.length - 1];
const YC = YL + 0.32;
const ZD = Z0 - 0.18; // the disc's mid-plane
const ZR = Z0 - 0.12; // the rod's mid-plane
const RD = 0.31; // the disc's pitch radius
const RP = 0.155; // the pinion's
// The disc starts at the back of its turn: the pin points straight back, away from the ram, and the rod lies level.
const TH0 = 180;
const COS0 = trig.cos((TH0 * Math.PI) / 180), SIN0 = trig.sin((TH0 * Math.PI) / 180);
const PX = XC + R0 * COS0, PY = YC + R0 * SIN0; // the crank pin
const XW0 = PX + ROD; // the wrist pin, level with the disc's centre

const PIN_MASS = 0.5;
const ROD_MASS = 0.3;
const BIN_Y = 0.45; // the bin's floor
const DARK = '#6d5f50';
const CABINET = '#b49f84';
const STEEL = '#a9bccb';

/**
 * A version of the room: the clicks of the crank pin (`pin`) and of the rod block (`rod`), made from where they start,
 * that bring the back of the stroke `AIM` behind the magazine's back inside face. The magazine stands where they do.
 */
interface Variant { pin: number; rod: number }
/** How far the back of the stroke, as the room is built, stands in front of the magazine's back inside face. */
const gapOf = (v: Variant) => THROWS[v.pin] + RODS[v.rod] - AIM;

const box = (parts: PartDef[], x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string | number; visualOnly?: boolean } = {}) =>
  parts.push(part.box([Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o }));

export default defineRoom<Variant>({
  id: 'throw-and-rod',
  number: 90,
  title: 'Magazine and chute',
  group: 'Cams and linkages',
  abilities: ['quantitative-reasoning'],
  goal: 'Feed both blocks down the chute into the bin.',
  notes: 'The crank turns the disc through its gears. A rod runs from the pin on the disc to a block on the ram. The pin\'s block slides in the disc\'s slot; the rod\'s block slides along the ram. The weight in the magazine only holds its block down. The red catch behind the magazine rests on the ram; if the ram draws back from under it, it drops in front of the paddle.',
  palette: 'workshop',
  size: [6, 3, 5],
  spawn: { at: [-0.15, 0.55], look: [-0.3, 0.92, Z0] },
  variants: [
    { pin: 1, rod: 2 }, // 35 cm: one click of the pin (5) and two of the rod block (30)
    { pin: 2, rod: 3 }, // 55 cm: two of the pin (10), to the end of its slot, and three of the rod block (45)
    { pin: 1, rod: 4 }, // 65 cm: one click of the pin (5) and four of the rod block (60), a step short of its end
  ],
  solution: (v): SolutionStep[] => [
    // At the back of the stroke, as the room starts: bring the paddle back 1 cm behind the magazine, and its block drops.
    { click: 'crank pin', times: v.pin },
    { click: 'rod block', times: v.rod },
    // Forward: the paddle pushes the magazine's block, and it the other, along the lane.
    { click: 'crank', times: 1 },
    // The rod block back where it started slides the stroke forward again, and both go off the lip.
    { click: 'rod block', times: -v.rod },
  ],
  build(r, v) {
    const MB = P0 - gapOf(v); // the magazine's back inside face
    const CATCH_X1 = MB - CATCH_IN; // the catch's front face
    // The bench: one unbroken top from behind the ram's tail to the lip, low walls along the lane, the magazine
    // over its back, and the stands for the disc and its pinion behind.
    const parts: PartDef[] = [];
    const XB = P0 - BACKMOST - RAM_L - 0.04;
    box(parts, XB, LIP, YL - 0.04, YL, Z0 - 0.11, Z0 + 0.11);
    box(parts, XB + 0.03, LIP - 0.03, 0, YL - 0.04, Z0 - 0.09, Z0 + 0.09, { color: CABINET });
    for (const s of [-1, 1]) box(parts, MB - BACK_WALL, LIP, YL, YL + WALL_H, Z0 + s * LANE_W / 2, Z0 + s * (LANE_W / 2 + 0.015));
    // The magazine: back and front walls down to just over a block on the lane, a side wall behind; glass in front.
    box(parts, MB - BACK_WALL, MB, MAG_FOOT, MAG_TOP, Z0 - LANE_W / 2 - 0.015, Z0 + LANE_W / 2 + 0.015);
    box(parts, MB + MAG, MB + MAG + 0.02, MAG_FOOT, MAG_TOP, Z0 - LANE_W / 2 - 0.015, Z0 + LANE_W / 2 + 0.015);
    box(parts, MB, MB + MAG, YL + WALL_H, MAG_TOP, Z0 - LANE_W / 2 - 0.015, Z0 - LANE_W / 2);
    box(parts, MB - BACK_WALL, MB + MAG + 0.02, MAG_TOP, MAG_TOP + 0.02, Z0 - 0.02, Z0 + 0.02);
    // The catch's bracket on the back of the magazine.
    box(parts, CATCH_X1 - HEAD[0] / 2 - 0.012, MB - BACK_WALL, YL + 0.24, YL + 0.26, Z0 - 0.02, Z0 + 0.02);
    // Stands: a post and a bearing behind the disc and behind the pinion.
    for (const x of [XC, XC - RD - RP]) {
      box(parts, x - 0.03, x + 0.03, 0, YC, ZD - 0.12, ZD - 0.07, { color: DARK });
      parts.push(part.cylinder(0.045, 0.05, { at: [x, YC, ZD - 0.045], rot: [90, 0, 0], color: DARK }));
    }
    // The bin past the lip, on a stand.
    const bx0 = LIP + 0.02, bx1 = LIP + 0.44, bz = 0.17, bt = 0.02, bh = 0.2;
    box(parts, bx0, bx1, BIN_Y - bt, BIN_Y, Z0 - bz, Z0 + bz);
    box(parts, bx0, bx0 + bt, BIN_Y, BIN_Y + bh, Z0 - bz, Z0 + bz);
    // Its far wall stands high, a backstop for a block the paddle sends off the lip quickly.
    box(parts, bx1 - bt, bx1, BIN_Y, BIN_Y + 0.5, Z0 - bz, Z0 + bz);
    // Its front is low, so the blocks in it show.
    for (const s of [-1, 1]) box(parts, bx0, bx1, BIN_Y, BIN_Y + (s > 0 ? 0.08 : bh), Z0 + s * (bz - bt / 2) - bt / 2, Z0 + s * (bz - bt / 2) + bt / 2);
    box(parts, bx0 + 0.04, bx1 - 0.04, 0, BIN_Y - bt, Z0 - bz + 0.04, Z0 + bz - 0.04, { color: CABINET });
    const bench = r.body({ name: 'bench', at: [0, 0, 0], fixed: true, friction: 0.6, parts });

    // The chute: a slick board from the lip down into the bin.
    const A = 50, a = (A * Math.PI) / 180, CL = 0.25;
    const dir: Vec3 = [trig.cos(a), -trig.sin(a), 0], nrm: Vec3 = [trig.sin(a), trig.cos(a), 0];
    const top: Vec3 = [LIP + 0.004, YL - 0.009, Z0];
    const c = (along: number, up: number, z = 0): Vec3 => [top[0] + dir[0] * along + nrm[0] * up, top[1] + dir[1] * along + nrm[1] * up, top[2] + z];
    r.body({
      name: 'chute', at: [0, 0, 0], fixed: true, friction: 0.05,
      parts: [
        part.box([CL, 0.015, LANE_W + 0.04], { at: c(CL / 2, -0.0075), rot: [0, 0, -A] }),
        ...[-1, 1].map((s) => part.box([CL, 0.05, 0.012], { at: c(CL / 2, 0.02, s * (LANE_W / 2 + 0.026)), rot: [0, 0, -A] })),
      ],
    });
    r.body({
      name: 'magazine glass', at: [0, 0, 0], fixed: true, role: 'glass',
      parts: [part.box([MAG + 0.02 + BACK_WALL, MAG_TOP - YL - WALL_H, 0.006], { at: [MB + (MAG + 0.02 - BACK_WALL) / 2, (YL + WALL_H + MAG_TOP) / 2, Z0 + LANE_W / 2 + 0.003] })],
    });

    // The ram: a long bar that floats just over the lane floor. Its front face is the paddle; the magazine's
    // block rests on its top while it is under the magazine, and the catch while it is under the catch.
    const ramAt: Vec3 = [P0 - RAM_L / 2, YL + 0.004 + RAM_H / 2, Z0];
    // The track the rod block's foot runs on, from its stop nearest the paddle to its farthest, measured back from the paddle.
    const track = { near: U0 - RODS[RODS.length - 1] - 0.04, far: U0 - RODS[0] + 0.04 };
    const ram = r.body({
      name: 'ram', at: ramAt, mass: 0.8, role: 'worked', friction: 0.05,
      parts: [
        part.box([RAM_L, RAM_H, RAM_W]),
        part.box([0.016, RAM_H + 0.001, RAM_W + 0.001], { at: [RAM_L / 2 - 0.008, 0, 0], color: 1, visualOnly: true }),
        part.box([track.far - track.near, 0.002, 0.05], { at: [RAM_L / 2 - (track.near + track.far) / 2, RAM_H / 2 + 0.001, 0], color: DARK, visualOnly: true }),
      ],
    });
    r.slide(bench, ram, { at: ramAt, axis: [1, 0, 0], limits: [-(BACKMOST + 0.03), FOREMOST + 0.03], friction: 0.3 });

    // The rod's block on the ram: a foot that slides along the ram's top, a post up to the crank's height and a
    // lug back to the rod's plane, with the wrist pin.
    const rbAt: Vec3 = [XW0, RAM_TOP + 0.015, Z0];
    const postH = YC + 0.015 - (RAM_TOP + 0.03);
    const rodBlock = r.body({
      name: 'rod block', at: rbAt, mass: 3, role: 'worked', color: 3,
      parts: [
        part.box([0.08, 0.03, 0.09]),
        part.box([0.03, postH, 0.03], { at: [0, 0.015 + postH / 2, 0] }),
        part.box([0.03, 0.03, 0.09], { at: [0, YC - rbAt[1], -0.06] }),
        part.cylinder(0.012, 0.035, { at: [0, YC - rbAt[1], ZR - Z0 - 0.0025], rot: [90, 0, 0], color: DARK }),
      ],
    });
    r.slide(ram, rodBlock, {
      at: rbAt, axis: [1, 0, 0], stops: RODS,
      stiffness: 8000, damping: 1000, maxForce: 12,
      handle: { name: 'rod block', at: [0, 0, 0.045], normal: [0, 0, 1] },
    });

    // The disc, its pitch circle meshing with the pinion's, a slot across its face from the centre out, and a
    // counterweight on its back opposite the slot.
    const discParts: PartDef[] = [
      part.cylinder(RD - 0.015, 0.04, { rot: [90, 0, 0] }),
      part.gear(RD, 0.04, 32, { rot: [90, 0, 0], visualOnly: true }),
      part.box([0.2, 0.06, 0.002], { at: [-0.19, 0, 0.0205], color: '#3d4a55', visualOnly: true }),
    ];
    // Balance: the pin's block and half the rod at the middle throw, against a slab on the back.
    // Every part of a body has the same density, so the slab's share of the volume is its share of the mass.
    const DISC_MASS = 5.0, CW_AT = 0.18, CW_L = 0.2, CW_T = 0.04;
    const discVol = Math.PI * (RD - 0.015) ** 2 * 0.04;
    const cwMass = ((PIN_MASS + ROD_MASS / 2) * 0.2) / CW_AT;
    const cwVol = (cwMass / (DISC_MASS - cwMass)) * discVol;
    discParts.push(part.box([CW_L, cwVol / (CW_L * CW_T), CW_T], { at: [CW_AT, 0, -0.02 - CW_T / 2], color: DARK }));
    const disc = r.body({ name: 'disc', at: [XC, YC, ZD], rot: [0, 0, TH0 - 180], mass: DISC_MASS, role: 'worked', color: STEEL, parts: discParts });
    // The disc is the clicked part, half a turn a stop, any number of turns, so the paddle rests only at the ends of
    // its stroke; its crank is on the pinion, which follows it through the teeth, so the two never slip even if the
    // disc is held back. Its drive is gentle: near the ends of the stroke the linkage multiplies it many times over,
    // and a ram held back by the catch should stall the crank, not shove the catch.
    const discJ = r.hinge(bench, disc, {
      at: [XC, YC, ZD], axis: [0, 0, 1], stops: Array.from({ length: 49 }, (_, i) => (i - 24) * Math.PI), start: 24,
      stiffness: 100, damping: 40, maxForce: 3, handle: false,
    });

    // The pinion, with the crank on its face.
    const pin: Vec3 = [XC - RD - RP, YC, ZD];
    const pinion = r.body({
      name: 'pinion', at: pin, mass: 0.5, role: 'worked', color: STEEL,
      parts: [part.cylinder(0.04, 0.05, { rot: [90, 0, 0] }), part.gear(RP, 0.04, 16, { rot: [90, 0, 0], visualOnly: true })],
    });
    const pinionJ = r.hinge(bench, pinion, { at: pin, axis: [0, 0, 1], stiffness: 300, damping: 40, maxForce: 20, friction: 0.5 });
    r.couple(discJ, pinionJ, -RD / RP);
    r.handle(pinion, discJ, { name: 'crank', sign: 1, at: [0, 0, 0.025], normal: [0, 0, 1], look: 'crank' });

    // The crank pin's block, in the slot, with the pin out through the rod's eye.
    const pbZ = ZD + 0.02 + 0.002 + 0.0115;
    const pbAt: Vec3 = [PX, PY, pbZ];
    const tip = ZR + 0.02;
    const pinBlock = r.body({
      // Turned a quarter turn, so the crank pin's T-handle stands across the slot and the rod.
      name: 'pin block', at: pbAt, rot: [0, 0, TH0 - 90], mass: PIN_MASS, role: 'worked', color: 3,
      parts: [
        part.box([0.05, 0.07, 0.023]),
        part.cylinder(0.012, tip - (pbZ + 0.0115), { at: [0, 0, (tip + pbZ + 0.0115) / 2 - pbZ], rot: [90, 0, 0], color: DARK }),
      ],
    });
    r.slide(disc, pinBlock, {
      at: pbAt, axis: [COS0, SIN0, 0], stops: THROWS, stiffness: 30000, damping: 1000, maxForce: 80,
      handle: { name: 'crank pin', at: [0, 0, tip - pbZ], normal: [0, 0, 1] },
    });

    // The connecting rod.
    const rod = r.body({
      name: 'rod', at: [(PX + XW0) / 2, (PY + YC) / 2, ZR], rot: [0, 0, (trig.atan2(YC - PY, XW0 - PX) * 180) / Math.PI], mass: ROD_MASS, role: 'worked',
      parts: [
        part.box([ROD, 0.025, 0.02]),
        part.cylinder(0.022, 0.02, { at: [-ROD / 2, 0, 0], rot: [90, 0, 0] }),
        part.cylinder(0.022, 0.02, { at: [ROD / 2, 0, 0], rot: [90, 0, 0] }),
      ],
    });
    r.hinge(pinBlock, rod, { at: [PX, PY, ZR], axis: [0, 0, 1], friction: 0.01 });
    r.hinge(rodBlock, rod, { at: [XW0, YC, ZR], axis: [0, 0, 1], friction: 0.01 });

    // The magazine's block on the ram's top, and the weight that rests on it, riding a guide that stops it
    // just over the ram.
    const magBlock = r.box({
      name: 'magazine block', at: [MB + 0.002 + BLOCK[0] / 2, RAM_TOP + BLOCK[1] / 2 + 0.0005, Z0], size: BLOCK, mass: 0.3, color: 2, friction: 0.8,
    });
    const wBottom = RAM_TOP + BLOCK[1] + 0.0005;
    const wAt: Vec3 = [MB + MAG / 2, wBottom + 0.035, Z0];
    const weight = r.body({
      name: 'weight', at: wAt, mass: 0.6, friction: 0, color: DARK,
      parts: [part.box([MAG - 0.004, 0.07, 0.1]), part.cylinder(0.01, MAG_TOP + 0.06 - (wBottom + 0.07), { at: [0, (MAG_TOP + 0.06 - (wBottom + 0.07)) / 2 + 0.035, 0], visualOnly: true })],
    });
    r.slide(bench, weight, { at: wAt, axis: [0, 1, 0], limits: [-(wBottom - (RAM_TOP + 0.015)), 0], friction: 0.5 });

    // The catch, on its guide behind the magazine, resting on the ram's top. Once the paddle is drawn back past it
    // it drops in front of the paddle, to just over the lane, and holds the ram back.
    const cAt: Vec3 = [CATCH_X1 - CATCH_T / 2, RAM_TOP + 0.0005 + CATCH_H / 2, Z0];
    const headY = CATCH_H / 2 + HEAD[1] / 2, headX = CATCH_T / 2 - HEAD[0] / 2;
    const guide = YL + 0.3 - (cAt[1] + headY + HEAD[1] / 2);
    const catchBar = r.body({
      name: 'catch', at: cAt, mass: 0.4, friction: 0.1, color: 5,
      parts: [
        part.box([CATCH_T, CATCH_H, LANE_W + 0.03]),
        part.box(HEAD, { at: [headX, headY, 0] }),
        part.cylinder(0.008, guide, { at: [headX, headY + HEAD[1] / 2 + guide / 2, 0], visualOnly: true }),
      ],
    });
    r.slide(bench, catchBar, { at: cAt, axis: [0, 1, 0], limits: [-(RAM_TOP + 0.0005 - (YL + 0.008)), 0.01], friction: 0.5 });

    // The block on the lane, just in front of the paddle.
    const block = r.box({ name: 'block', at: [P0 + 0.01 + BLOCK[0] / 2, YL + BLOCK[1] / 2 + 0.0005, Z0], size: BLOCK, mass: 0.3, color: 2, friction: 0.8 });

    // Up to the top of its side walls, so a block that lands on the other still counts.
    const bin = r.zone({ name: 'bin', at: [(bx0 + bx1) / 2, BIN_Y + bh / 2, Z0], size: [bx1 - bx0 - 0.04, bh, 2 * bz - 0.04] });
    r.goal(bin.holds(block), bin.holds(magBlock));
  },
});
