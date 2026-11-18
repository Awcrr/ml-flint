//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Sleds and anchor carriages: two sleds on one rail, sprung hard to each other and softly to an anchor carriage at each end.
//
// The sleds run along the rail. Three short springs, one above another, join them, so the couple is three times
// as stiff as the single long spring that ties each sled to the anchor carriage at its own end, and the player
// clicks the anchors along the rail. A free sled rests where its springs pull equally, so moving one anchor
// moves both sleds, its own a little more (8/14 of the step, the other 6/14). The outlines ask the pair to shift
// one way and spread apart or close up. The stiff couple keeps the spacing nearly fixed: it changes only when the
// anchors are worked apart or together, by a seventh of that, while the pair's middle moves by half what the
// anchors move together. So although both sleds go one way, one of the anchors has to go the other.
//
// One sled has a pawl on a toothed rack, so it only ever moves one way, and its outline is a short way along. The
// variants change which sled that is and which way it goes, and where the outlines stand, and so how far each
// anchor goes and which goes first (a stop is 25 cm; each answer is where the stops balance the sleds on their
// outlines; the pawl's sled, the way it goes, the outlines, then the answer):
//     v0  left, right    7.1 and 42.9 cm right   left anchor 4 stops left, then right 6 right
//     v1  right, left    21.4 and 3.6 cm left    right anchor 2 stops right, then left 3 left
//     v2  right, right   21.4 and 3.6 cm right   right anchor 2 stops left, then left 3 right
// In v0 and v1 the pair spreads and the anchor behind them goes the other way; in v2 it closes up and the anchor ahead
// of them goes the other way. Nothing can be found by feel: the held sled's outline is 7.1 or 3.6 cm from it, while any
// click that moves it moves it 11 or 14 cm, so clicking either anchor towards its own sled's outline, or the free
// sled's anchor until its sled nears its outline (in v0 three stops put the right sled on its outline and leave the
// left sled 25 cm past its own), puts the held sled past its outline for good, and the room has to be reset. The held
// sled's anchor has to go first, the way that pulls its sled against its pawl: nothing moves, the pawl holding its sled
// while the long spring stretches. Then the other anchor carries the free sled off alone, and on its last stop the held
// sled at last comes free and steps onto its outline as the free sled reaches its own. (Landing the held sled first and
// then pinning it with its anchor while the other works on ends in the same place, pinned as hard as its anchor goes:
// in v0 the left anchor one stop out and the right two, in v1 the left anchor one in and the right one in, in v2 the
// left anchor one out and the right one out.)
//
// No plan of clicks, each let come to rest, opens two variants without a reset. v0 and v1 hold sleds that move towards
// each other, and v1 and v2 the same sled opposite ways; in both pairs every first click puts one of the two held sleds
// past its outline. A click right on either anchor carries v0's left sled or v2's right sled 11 or 14 cm right, past
// an outline 7.1 or 3.6 cm off, and a click left carries v1's right sled 11 or 14 cm left, past its 3.6 cm. v0 and v2
// both hold a sled that moves right, so a click left spoils neither; they are kept apart by where their answers stand.
// Wherever v0's goal holds (the right anchor 6 out, the left 4 or 5 out), v2's right sled has been carried at least
// 32 cm right, past its outline for good; wherever v2's holds (the left anchor 3 in, the right 2 or 3 in), v0's left
// sled has been carried at least 11 cm right, past its own. So whichever opens first has spoilt the other, by any
// plan. That rests on the anchors' travel: were the right anchor to go a fourth stop in, v2 could be opened there with
// v0's left sled never moved. The left anchor starts one stop further out than the right and goes 5 out and 4 in, the
// right 7 out and 3 in, so every answer's stop on either anchor is a stop or more short of the end of its travel. (With
// the right anchor going only 2 in, v2's answer would be the right anchor run in as far as it goes, and running it
// right in and stepping the left anchor in would find v2 with no count.)
//
// Clicks that come quicker than the room comes to rest are another matter. The stiff couple, the room's point, makes
// the two anchors moving opposite ways at once all but neutral for both sleds (a seventh of their move), and every
// answer moves them opposite ways, so a quick pair of clicks gets a held sled past a stop where either click alone
// would carry it past its outline. The right anchor clicked out and the left out within about 0.7 s of it (or the left
// first and the right within 0.4 s), then the rest of the clicks let come to rest, carries v0 and v1 along together;
// a quick pair and then three quick clicks, each within about a third of a second, carry v1 and v2. Scripted play that
// lets the room come to rest after each action cannot do it; a person can. It cannot be designed out of this machine:
// of every set of three variants (either sled held, either way, the held outline 3.6 to 14 cm off, any travel of nine
// or ten stops on each anchor) in which no plan of settled clicks opens two, no two answers are neighbours, no answer
// is at an end of travel and none takes under three clicks, every one has a pair carried along by a single coincident
// pair of clicks. Nor can the sleds be made quick enough to shut the window: at twice the speed a held sled pressed
// against the end of its rack twitches every third frame faster than the core counts as at rest, and at ten times its
// ratchet buzzes under a light load.
//
// A player tells the variants apart by looking: which sled carries the rack and pawl (the left in v0, the right in
// v1 and v2), which way the pawl trails and the rack runs on (the pawl behind the sled, the rack on the way it
// goes), and where the outlines lie, both right of the sleds in v0 and v2 and both left in v1, the held sled's
// 7.1 cm off in v0 and 3.6 cm in v1 and v2. Or by trying: a wrong first click shows itself at once, the held sled
// jumping past its outline, and a reset puts it back.
//
// Every spring starts a little stretched, and the pull is the same all along the chain (the couple's three
// springs share it). The sleds hang on damped passive slides, never touching the rail; a free sled settles in a
// second or two where its springs balance, coming up on it from behind so the pawl never catches it past that
// point, and the carriages are dragged enough that they never outrun their sleds. The outlines take 1.5 cm
// either way; the sleds land within a couple of millimetres. The rack and pawl are drawn; the one-way hold is
// the held sled's slide ratchet. The ratchet narrows its slip under a light load until the load holds it, so the
// held sled comes to rest under the lightest load the stops can leave on it (one step of its balance point, 3.6 cm,
// about 6 N) even with a stiff hold, and the hold is stiff enough that its give is 3 mm at the hardest pin on the way
// to an answer (v1's right anchor run out from its second stop to its seventh, 125 N) and under a centimetre at the
// hardest pull, with both anchors worked fully against a sled held at the end of its rack. Of every end state the
// stops allow after every hold, the nearest to opening that stays shut is 3.4, 3.1 and 3.4 cm off in v0, v1 and v2.
// The rack ends in a stop that keeps the held sled within 45 cm of its start, so with the pawl on a sled moving
// towards the other, the other anchor worked all the way in can push the free sled back but never squeeze it against
// the held sled, which would overpower the pawl. The anchors' drive reaches every stop against the hardest pull on a
// long spring, about 230 N with the held sled at its stop and its anchor right out, though in v2 a right sled run
// far past its outline stands in the way of its anchor's innermost stops.

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.9; // the line of the rail
const RAIL_Y = 0.9; // the rail's centre
const RAIL_TOP = RAIL_Y + 0.035;
const RAIL_BOT = RAIL_Y - 0.035;
const SLED = 0.3;
const SY = RAIL_TOP + 0.015 + SLED / 2; // a sled's centre: it rides just clear of the rail
const X1 = -0.35, X2 = 0.35; // the sleds
const AW = 0.2; // an anchor carriage's width along the rail
const AH = 0.24;
const AY = RAIL_TOP + 0.015 + AH / 2;
const K = 100; // N/m, every spring; the sleds are joined by three side by side
const PRELOAD = 6; // newtons in every spring at the start
const STEP = 0.25; // an anchor's stops
// Each anchor's innermost stop is 0.4 m from its sled's centre. The left one starts one stop further out than the
// right and goes 5 stops out and 4 in; the right one goes 7 out and 3 in, so no answer's stop on either anchor is at
// the end of its travel. Each end of the rail stands just past its anchor's outermost stop.
const LEFT_TRAVEL = { out: 5, in: 4 }, RIGHT_TRAVEL = { out: 7, in: 3 };
const INNER = 0.4; // an anchor's innermost stop, centre to its sled's centre
const RAIL_ENDS = [LEFT_TRAVEL, RIGHT_TRAVEL].map((t) => X2 + INNER + (t.in + t.out) * STEP + AW / 2); // left, right
// The rack: a toothed bar in front of the rail, below the held sled and just in front of it, steep faces towards the
// way the sled may go, ending that way in a stop block that the pawl's tip runs into when the held sled has gone
// TRAVEL. That keeps a held sled going towards the other clear of it when the other's anchor is worked all the way in.
const TRAVEL = 0.45;
const PAWL_REACH = 0.172; // the pawl's tip, behind the held sled's centre
const RACK_Z = Z + SLED / 2 + 0.02; // just in front of the sleds' faces
const TOOTH = 0.05, TOOTH_H = 0.025;
const RACK_BACK = 0.13; // the bar runs on this far behind the pawl's tip
const RACK_TOP = RAIL_BOT; // the bar's top; the teeth stand on it
const PAWL_TIP_Y = RACK_TOP + TOOTH_H - 0.002;
// The hold: stiff, so it gives 3 mm under the hardest pin on the way to an answer. The ratchet narrows its slip under
// a light load, so even this stiff a hold comes to rest under the lightest load the stops leave on it.
const HOLD_STIFFNESS = 40000, HOLD_DAMPING = 1560;

interface Variant {
  /** The sled with the pawl: -1 the left, 1 the right. */
  held: -1 | 1;
  /** The way that sled may move: 1 right, -1 left. */
  way: -1 | 1;
  /** The answer: the stop each anchor ends on, counted from its start, + to the right. */
  left: number;
  right: number;
}

export default defineRoom({
  id: 'stiff-couple',
  number: 24,
  title: 'Sleds and anchor carriages',
  group: 'Springs',
  abilities: ['combined-mechanisms', 'planning', 'quantitative-reasoning'],
  goal: 'Set both sleds on their outlines.',
  notes: 'One sled has a pawl on a toothed rack, so it can only move one way. Each sled is held by a long spring to the anchor carriage at its end of the rail, and by three short springs to the other sled.',
  palette: 'twilight',
  size: [7, 3, 6],
  spawn: { at: [0, 2.65], look: [0, 1.0, Z] },
  variants: [
    { held: -1, way: 1, left: -4, right: 6 },
    { held: 1, way: -1, left: -3, right: 2 },
    { held: 1, way: 1, left: 3, right: -2 },
  ] satisfies Variant[],
  // The held sled's anchor first, pulling it against its pawl, so the pawl holds it while the other anchor works.
  solution: (v: Variant) => {
    const leftClicks = { click: 'left anchor', times: v.left }, rightClicks = { click: 'right anchor', times: v.right };
    return v.held === -1 ? [leftClicks, rightClicks] : [rightClicks, leftClicks];
  },
  build(r, v: Variant) {
    const ahead = v.way;
    const heldX = v.held === -1 ? X1 : X2;
    // The rack along the held sled's way: from just behind the pawl's tip to the stop block TRAVEL ahead of it.
    const tipX = heldX - ahead * PAWL_REACH;
    const rackBack = tipX - ahead * RACK_BACK, stopX = tipX + ahead * TRAVEL, rackEnd = stopX + ahead * 0.05;
    // A dark board on two legs, so the springs show against it, and the rail held out in front of it on brackets.
    // Below the rail and in front of it, the rack the held sled's pawl rides, hung from the rail on its straps.
    const bz = -0.3, by0 = 0.81, by1 = 1.43;
    const nTeeth = Math.floor((TRAVEL + RACK_BACK) / TOOTH + 1e-6);
    const rackColor = '#c9c2dd', pawlColor = '#2c2944';
    const [leftEnd, rightEnd] = RAIL_ENDS, mid = (rightEnd - leftEnd) / 2;
    const ends = [-leftEnd - 0.05, rightEnd + 0.05]; // the end blocks' centres
    const rail = r.body({
      name: 'rail', at: [0, RAIL_Y, Z], fixed: true,
      parts: [
        part.box([leftEnd + rightEnd, 0.07, 0.08], { at: [mid, 0, 0] }),
        ...ends.map((x) => part.box([0.1, 0.16, 0.2], { at: [x, 0.045, 0] })),
        ...[-2.6, -1.3, 1.3, 2.6].map((x) => part.box([0.05, 0.06, 0.03 - bz], { at: [x, -0.065, (bz + 0.03) / 2] })),
        part.box([leftEnd + rightEnd + 0.2, by1 - by0, 0.04], { at: [mid, (by0 + by1) / 2 - RAIL_Y, bz - 0.02], color: '#4a4670' }),
        ...ends.map((x) => part.box([0.07, by0, 0.07], { at: [x, by0 / 2 - RAIL_Y, bz - 0.02] })),
        ...ends.map((x) => part.box([0.18, 0.03, 0.34], { at: [x, 0.015 - RAIL_Y, bz - 0.02] })),
        // The rack: a bar, its teeth (full height on the side the sled may go, so a pawl trailing behind slides over
        // them going that way and catches coming back), the stop block at its end, and the straps holding it under
        // the rail.
        part.box([Math.abs(rackEnd - rackBack), 0.03, 0.03], { at: [(rackBack + rackEnd) / 2, RACK_TOP - 0.015 - RAIL_Y, RACK_Z - Z], color: rackColor, visualOnly: true }),
        ...Array.from({ length: nTeeth }, (_, i) => part.wedge([TOOTH, TOOTH_H, 0.03], {
          at: [stopX - ahead * (i + 0.5) * TOOTH, RACK_TOP + TOOTH_H / 2 - RAIL_Y, RACK_Z - Z], rot: [0, ahead === 1 ? 180 : 0, 0], color: rackColor, visualOnly: true,
        })),
        part.box([0.05, 0.065, 0.034], { at: [(stopX + rackEnd) / 2, RACK_TOP + 0.0325 - RAIL_Y, RACK_Z - Z], color: pawlColor, visualOnly: true }),
        ...[rackBack + ahead * 0.06, rackEnd - ahead * 0.08].map((x) => part.box([0.04, 0.03, RACK_Z - Z + 0.035], {
          at: [x, RACK_TOP - 0.015 - RAIL_Y, (RACK_Z - Z - 0.035) / 2], color: rackColor, visualOnly: true,
        })),
      ],
    });

    // A block riding the rail, with cheeks either side of it.
    const rider = (name: string, x: number, y: number, size: [number, number, number], role: 'worked' | 'cargo', mass: number, color?: number, drag = 0.05, extra: ReturnType<typeof part.box>[] = []): BodyRef => {
      const drop = y - RAIL_TOP; // from the block's centre down to the rail's top
      const cheekH = 0.1;
      return r.body({
        name, at: [x, y, Z], role, mass, color, friction: 0.3, linearDamping: drag,
        parts: [
          part.box(size),
          ...[-1, 1].map((s) => part.box([size[0] * 0.8, cheekH, 0.025], { at: [0, -drop - cheekH / 2 + 0.03, s * 0.065], visualOnly: true })),
          ...extra,
        ],
      });
    };

    // The held sled's pawl: a dark arm pinned on its front face, trailing down behind it onto the rack's teeth.
    const pz = RACK_Z - Z - 0.005;
    const pivot: [number, number] = [-ahead * 0.07, -0.09];
    const tip: [number, number] = [-ahead * PAWL_REACH, PAWL_TIP_Y - SY];
    // The arm runs on 1 cm past the pin, under its head, and stops at the tip: run on past it, it would cut into the
    // tooth behind.
    const armLength = trig.hypot(tip[0] - pivot[0], tip[1] - pivot[1]);
    const toPin: [number, number] = [(pivot[0] - tip[0]) / armLength, (pivot[1] - tip[1]) / armLength];
    const pawl = [
      part.box([armLength + 0.01, 0.024, 0.014], {
        at: [(pivot[0] + tip[0]) / 2 + toPin[0] * 0.005, (pivot[1] + tip[1]) / 2 + toPin[1] * 0.005, pz],
        rot: [0, 0, (trig.atan2(pivot[1] - tip[1], pivot[0] - tip[0]) * 180) / Math.PI], color: pawlColor, visualOnly: true,
      }),
      part.cylinder(0.016, 0.03, { at: [pivot[0], pivot[1], pz], rot: [90, 0, 0], color: rackColor, visualOnly: true }),
    ];
    const sled1 = rider('left sled', X1, SY, [SLED, SLED, SLED], 'cargo', 2, 2, 0.05, v.held === -1 ? pawl : []);
    const sled2 = rider('right sled', X2, SY, [SLED, SLED, SLED], 'cargo', 2, 2, 0.05, v.held === 1 ? pawl : []);
    // The held sled's slide is the one-way hold; the other runs free.
    const heldSlide = {
      friction: 40, limits: (ahead === 1 ? [-0.1, TRAVEL] : [-TRAVEL, 0.1]) as [number, number],
      ratchet: { dir: ahead }, stiffness: HOLD_STIFFNESS, damping: HOLD_DAMPING,
    };
    const freeSlide = { friction: 40, limits: [-1.7, 1.7] as [number, number] };
    r.slide(rail, sled1, { at: [X1, SY, Z], axis: [1, 0, 0], ...(v.held === -1 ? heldSlide : freeSlide) });
    r.slide(rail, sled2, { at: [X2, SY, Z], axis: [1, 0, 0], ...(v.held === 1 ? heldSlide : freeSlide) });

    // An anchor carriage, `travel.out` stops out from its start and `travel.in` in, the innermost INNER from its sled.
    const anchor = ({ side, name, travel }: { side: -1 | 1; name: string; travel: { out: number; in: number } }): { body: BodyRef; x: number } => {
      const x = side * (X2 + INNER + travel.in * STEP);
      const a = rider(name, x, AY, [AW, AH, 0.26], 'worked', 3, undefined, 60);
      const stops = Array.from({ length: travel.out + travel.in + 1 }, (_, i) => -side * (i - travel.out) * STEP).sort((p, q) => p - q);
      r.slide(rail, a, {
        at: [x, AY, Z], axis: [1, 0, 0], stops, start: stops.findIndex((s) => Math.abs(s) < 1e-9),
        stiffness: 30000, damping: 2400, maxForce: 280,
        handle: { name, at: [0, 0, 0.13], normal: [0, 0, 1] },
      });
      return { body: a, x };
    };
    const left = anchor({ side: -1, name: 'left anchor', travel: LEFT_TRAVEL });
    const right = anchor({ side: 1, name: 'right anchor', travel: RIGHT_TRAVEL });

    // A spring's two bodies never collide, so the springs reach each sled through a block welded inside it: the
    // carriages and the sleds still knock against one another and never pass through. The block weighs as much
    // as its sled, so the weld stays square under the springs. Every spring runs centre to centre, so even with
    // two blocks touching it keeps a good length and pushes them apart again.
    const lug = (sled: BodyRef, x: number): BodyRef => {
      const l = r.body({ name: `${sled.id} lug`, at: [x, SY, Z], mass: 2, parts: [part.box([0.26, 0.26, 0.26])] });
      r.weld(sled, l);
      return l;
    };
    const lug1 = lug(sled1, X1), lug2 = lug(sled2, X2);
    const spring = (a: BodyRef, b: BodyRef, pa: [number, number, number], pb: [number, number, number], preload: number) => {
      const len = Math.abs(pb[0] - pa[0]);
      r.spring(a, b, { anchorA: pa, anchorB: pb, stiffness: K, rest: len - preload / K });
    };
    // The long springs, each anchor to its own sled, all at the same small pull.
    spring(left.body, lug1, [left.x, SY, Z], [X1, SY, Z], PRELOAD);
    spring(lug2, right.body, [X2, SY, Z], [right.x, SY, Z], PRELOAD);
    // The stiff couple: three short springs, one above another.
    for (const dy of [-0.09, 0, 0.09]) {
      spring(sled1, lug2, [X1, SY + dy, Z], [X2, SY + dy, Z], PRELOAD / 3);
    }

    // The outlines stand where the answer's stops balance the sleds: each anchor's stop moves its own sled 4/7 of
    // it and the other 3/7. In v0, four stops left and six right put them 1/14 m and 6/14 m right of their starts.
    r.goal(
      r.outline(sled1, { at: [X1 + (4 * v.left + 3 * v.right) * STEP / 7, SY, Z], horizontal: 0.015 }),
      r.outline(sled2, { at: [X2 + (3 * v.left + 4 * v.right) * STEP / 7, SY, Z], horizontal: 0.015 }),
    );
  },
});
