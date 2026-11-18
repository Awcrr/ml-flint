//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Lamp and two targets: a lamp, three turntables with a socket in each, four stands that lift out and go down only
// into sockets, a rack of four more sockets on the floor, and two targets to light at once. The splitter and the mirror
// stand in each other's places.
//
// A lamp on the left wall shines a level beam square across the room, 0.9 m up. 1.2 m out it meets the left
// turntable; two more stand 1.3 m from it, 60 degrees either side of the lamp's line, the back turntable behind and
// to the right of it and the front turntable before and to the right. Each is an iron column with a deck on top just
// the width of a stand's foot, a socket in its top and a crank on its rim, clicked round without end 15 degrees a
// stop. The four stands are alike below (a heavy round iron foot and a pole) and carry a plate 32 by 26 cm, framed in
// round rods of dark wood, at beam height while the stand is in a turntable's socket. A stand goes down only into a
// socket, any of the seven: the turntables' three, and the four of the rack, a low iron plate on the floor at the back
// on the right, where its plate stands 0.20 to 0.46 m up, far under the beam. On the left turntable stands an upright
// mirror, silvered on both faces; on the back one a splitter of blue glass, which lets half the light straight through
// and turns the other half off either face; the front one stands empty. The spares stand in the rack's two right-hand
// sockets: a pane of clear glass and a mirror that leans back 15 degrees in its frame, silvered on its front only, a
// board behind it. Two targets stand on posts at beam height (in v0; the variants below move them): the middle target
// on the lamp's line 1.3 m beyond the left turntable, and the far target 1.8 m to the right of the back turntable,
// square across from it. At the start the left mirror turns the lamp's beam onto the back turntable, whose splitter
// sends half straight on into the back wall and turns half onto the middle target: one target lit, the splitter visibly
// at work where it stands.
//
// The crux: the two pieces are in each other's places. The middle target stands on the lamp's own line, just behind
// the left mirror, so the left turntable needs a piece that lets the beam through to it and turns part of it towards
// the back turntable, which then needs only to turn that onto the far target: the splitter belongs on the left and the
// mirror on the back. Swapped (the mirror off and into the rack, the splitter into the left socket, the mirror into
// the back one), the left turntable still stands where it aimed the mirror at the back turntable, so the splitter at
// once lights the middle target straight through and turns the rest onto the mirror, and two clicks on the back
// turntable turn that onto the far target. Eight actions; every placement is into a socket.
//
// The trap is the cranks: the pieces look to be where they belong, and the answer a combination of settings. With the
// mirror on the left and the splitter on the back, every beam that reaches a target has come off the left mirror,
// which stands in the middle target's light, and the splitter's straight half always runs on along the line from the
// left turntable into the back wall, so only its turned half can light anything, one target at a time. Of the 576
// settings of the two, 4 light the middle target, 4 the far one (the two stops of each plate, two-faced, that turn
// the beam onto it), and none both.
//
// The distractors:
// - The decoy machine is the three turntables, 24 stops each, and they reward cranking with one target at a time: the
//   back turntable two clicks from the start swaps the lit target for the other, and the left turntable a click short
//   of aiming at the turntable beside the far target throws its beam 26 cm past that target (a click back from the
//   start in v0). Each near miss is one target lit, or nearly, and the other beam visibly elsewhere: on a wall, or
//   stopped by the mirror in the lamp's line. The beams turn 30 degrees a click, so there is no finer gradient to
//   follow, only these.
// - Two spare pieces look like what is missing. The pane of clear glass, set in the left socket in the mirror's place,
//   lets the lamp's beam straight through onto the middle target, but then nothing turns any of it to the back
//   turntable: one target won, the other lost. The leaning mirror, in any socket at any stop, throws the beam 7 to 30
//   degrees up into the ceiling or high on a wall, or stops it on its board; in the splitter's place it loses the
//   target the splitter lit. Neither ever lights a target.
// - The key piece is in use as something else: the splitter stands on the back turntable as the end of the chain,
//   working, one half of its beam on the middle target. Nothing sets it and the mirror apart from the other stands.
// - The false insight is to lift the splitter off and set it in the beam elsewhere: on the empty front turntable,
//   with the left mirror turned onto it (four clicks), it splits, and its turned half lights the middle target (or,
//   in v2, the far one), but the mirror still stands in the lamp's line and no mirror stands where the other half
//   must go. Taking the mirror off the left turntable too puts the lamp's beam straight onto the middle target and
//   leaves the other two turntables dark.
//
// Variants: which way round the swap goes, which turntables it uses, and where the pieces start. The paragraphs above
// are v0. The lamp, the turntables, the stands, the rack and the spares in it are the same in all three; in v2 the far
// target moves, and in v1 both targets and the pieces.
// - v0: the far target 1.8 m to the right of the back turntable. The splitter goes on the left turntable and the
//   mirror on the back one, then two left clicks on the back turntable (8 actions).
// - v1: the splitter starts on the left turntable, a stop round from aiming at the back one, and the mirror on the
//   front one; the back one stands empty, a quarter turn round. One target stands 1.0 m behind the back turntable on
//   the line from the left one, the other 1.3 m to its right, square across from it, where the splitter's turned half
//   crosses: at the start it lights that one directly, and its straight half runs on down the lamp's line onto the
//   right wall, where no target stands in v1; a left click on the left turntable turns it onto the target behind the
//   back turntable instead, across the empty socket. The splitter goes into the back socket, four right clicks round,
//   and the mirror from the front one onto the left, a left click round to aim at the back one: the splitter's straight
//   half lights the target behind it and its turned half the other (9 actions). Here it is the mirror that must come
//   first: the mirror in the back socket, fed by the splitter, turns its beam onto one target and shades the other; and
//   the false insight, the mirror to the left and the splitter on to the front turntable in its place, lights one
//   target or the other, never both, the splitter there reaching only the one to the right of the back turntable.
// - v2: the far target 1.8 m to the right of the front turntable instead. The start and the trap are v0's; from the
//   back turntable the far target is 43 cm off any beam, so v0's answer lights the middle target only (the turned half
//   off the back mirror runs on to the right wall). The mirror goes on the front turntable, the splitter on the left,
//   four right clicks to turn it to the front one, and two right clicks on the front one (10 actions).
// No variant's answer opens another, by piece name or by place, nor with up to three clicks more on any turntables.
// By place they are three different swaps: v0's trades the left and back sockets' stands, v1's moves the left one's
// to the back and the front one's to the left, and v2's the left one's to the front and the back one's to the left.
// Played in another variant they leave the wrong pieces in place: v0's in v1 put the mirror on the back turntable
// after the splitter (by name) or leave the left socket empty (by place); v1's in v0 and v2, and v2's in v1, put each
// piece back where it stood (by name) or find the socket they go to full (by place), and leave the start's
// arrangement; v0's in v2 leave the mirror on the back turntable, where the far target is out of its reach (43 cm
// off), and v2's in v0 on the front one, where v0's is. Told apart by looking: which piece stands first in the
// lamp's beam, which turntable stands empty, and where the targets stand, beside the back turntable, behind it, or
// beside the front one; or by trying, cheaply and undoably: a stand set back in its socket takes the turntable's
// heading again.
//
// Why it is built so. Pieces count only in sockets, and a stand goes down nowhere else: the turntables lift every
// socket to the height that puts a plate in the beam and the rack holds a plate far under it, so no placement can
// stand in for a turntable, nothing can be set on, against or across another stand, and the answer is which piece
// goes in which socket. The narrow decks, the cranks on their rims and the frames' round rails are there for the same
// reason: a splitter laid across two stands' top rails, one leaning on the other's foot, would have its glass at
// 0.93 m, in the beam. Every beam is one of twelve headings (the lamp's line and the plates on 15-degree stops turn it
// in 30-degree steps), and the room is laid out on that lattice: every target stands either exactly on a line from a
// socket or 25 cm or more off it, so no beam grazes a target, near misses are plain, and the answer is exact. The front
// turntable stands empty in v0 and v2 so that the false insight has somewhere to go and v2 somewhere to put the mirror;
// in v1 the back one stands empty for the splitter. A stand put into a socket takes the turntable's heading, so the
// swap keeps the left turntable's aim: v0's answer needs only the back turntable after it. The spare mirror leans
// rather than standing true so that it cannot stand in for the mirror on the back turntable, which would let the
// splitter go to the left one with no swap; it shows why by sending the beam up where anyone can see it go. The
// variants' turntables are set to keep them apart by more than a turn. Counted from each start, v0's answer leaves
// the left
// turntable where it is, v2's turns it four stops right and v1's a stop left, and v1's back turntable starts a quarter
// turn from v0's, so its answer turns it four stops right where v0's turns it two left: from any state with one variant
// open, another takes 5 actions at the least (v1 and v2, five clicks), 6 (v0 and v2, a stand moved and four clicks) or
// 7 (v0 and v1).

import { defineRoom, part, type BodyRef } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const BEAM = 0.9; // beam height
const DECK = 0.6; // top of a turntable's deck
const MY = BEAM - DECK; // a plate's middle above the foot of its stand: at beam height in a turntable's socket
const PLATE = 0.32, PH = 0.26;
const FOOT = 0.12; // a stand's foot, and a turntable's deck, are this wide in radius
const DH = 0.1; // a deck's depth, its crank on its rim
const RAIL = 0.015; // the radius of a frame's round sides and top rail
const CLICK = 15;
const rad = (d: number) => (d * Math.PI) / 180;
type XZ = [number, number];
const out = (p: XZ, heading: number, d: number): XZ => [p[0] + trig.cos(rad(heading)) * d, p[1] + trig.sin(rad(heading)) * d];

// Headings in degrees from +x towards +z (towards the player), seen from above. A plate lying along heading t turns a
// beam arriving along heading a to 2t - a; a splitter also passes it straight on. A body's yaw is minus its heading. A
// left click on a turntable turns it 15 degrees anticlockwise seen from above, taking 15 off its heading.
const LAMP: XZ = [-3.0, -0.6]; // shines along heading 0, square across the room
const SPAN = 1.3;
const A: XZ = [-1.8, -0.6]; // the left turntable, in the lamp's beam
const BK = out(A, -60, SPAN); // the back turntable
const FR = out(A, 60, SPAN); // the front turntable
const MID = out(A, 0, SPAN); // on the lamp's line, beyond the left turntable
// Where the left turntable's beam at heading -30 crosses the back turntable's at heading 0.
const CROSS: XZ = [A[0] + (A[1] - BK[1]) / trig.tan(rad(30)), BK[1]];
// The rack on the floor at the back on the right: four sockets in a row.
const RACK_Y = 0.03, RACK_Z = -2.4;
const RACK_X = [1.25, 1.8, 2.35, 2.9];

/** The four stands: the two that matter, and the spares. */
type Stand = 'mirror' | 'splitter' | 'pane' | 'leaning mirror';
interface Version {
  /** The two targets (x, z) and the headings they face. */
  targets: [XZ, number][];
  /** What stands in each socket at the start: the left, back and front turntables', then the rack's, left to right. */
  start: (Stand | null)[];
  /** Each turntable's heading at the start: left, back, front. */
  headings: [number, number, number];
  solution: SolutionStep[];
}

const socket = (p: XZ): [number, number, number] => [p[0], DECK, p[1]];
const rack = (i: number): [number, number, number] => [RACK_X[i], RACK_Y, RACK_Z];
const SPARES: (Stand | null)[] = [null, null, 'pane', 'leaning mirror'];

const VARIANTS: Version[] = [
  // v0: the splitter goes on the left turntable, the mirror on the back one, turned two stops to the target beside it.
  {
    targets: [[MID, 165], [out(BK, 0, 1.8), 150]],
    start: ['mirror', 'splitter', null, ...SPARES], headings: [-30, 0, 0],
    solution: [
      { take: 'mirror' }, { put: 'mirror', at: rack(0) },
      { take: 'splitter' }, { put: 'splitter', at: socket(A) },
      { take: 'mirror' }, { put: 'mirror', at: socket(BK) },
      { click: 'back turntable', times: 2 },
    ],
  },
  // v1: the other way about: the splitter goes from the left turntable to the empty back one, four stops round, and the
  // mirror from the front one to the left, a stop round.
  {
    targets: [[out(BK, -60, 1.0), 120], [CROSS, 165]],
    start: ['splitter', null, 'mirror', ...SPARES], headings: [-15, 90, 0],
    solution: [
      { take: 'splitter' }, { put: 'splitter', at: socket(BK) },
      { take: 'mirror' }, { put: 'mirror', at: socket(A) },
      { click: 'left turntable', times: 1 },
      { click: 'back turntable', times: -4 },
    ],
  },
  // v2: the splitter goes on the left turntable, turned to the front one, and the mirror on the front one.
  {
    targets: [[MID, 165], [out(FR, 0, 1.8), 150]],
    start: ['mirror', 'splitter', null, ...SPARES], headings: [-30, 0, 0],
    solution: [
      { take: 'mirror' }, { put: 'mirror', at: socket(FR) },
      { take: 'splitter' }, { put: 'splitter', at: socket(A) },
      { click: 'left turntable', times: -4 },
      { click: 'front turntable', times: -2 },
    ],
  },
];

export default defineRoom({
  id: 'lamp-and-two-targets',
  number: 185,
  title: 'Lamp and two targets',
  group: 'Light and mirrors',
  abilities: [],
  goal: 'Light both targets at once.',
  notes: 'A turntable clicks round 15 degrees at a time, and the stand in its socket turns with it. Every stand lifts out and goes only into a socket: any of the three on the turntables, or the four in the rack on the floor, where its glass stands below the beam. The upright mirror is silvered on both faces; the blue glass lets half the light straight through and turns the other half off either face; the clear glass lets it all through; the other mirror leans back in its frame and is silvered on its front only.',
  palette: 'twilight',
  size: [7, 3, 6],
  spawn: { at: [-0.8, 2.6], look: [-0.5, 0.75, -1.0] },
  variants: VARIANTS,
  solution: (v) => v.solution,
  build(r, { targets, start, headings }) {
    r.emitter({ name: 'lamp', at: [LAMP[0], BEAM, LAMP[1]], dir: [1, 0, 0] });

    const wood = '#5e4535', iron = '#5a5753';
    // A stand: a heavy round foot, a pole, and a plate at beam height (in a turntable's socket) framed in dark wood.
    const framed = (plate: PartDef): PartDef[] => [
      part.cylinder(FOOT, 0.04, { at: [0, 0.02, 0], color: iron }),
      part.cylinder(0.016, MY - PH / 2 - 0.06, { at: [0, (MY - PH / 2 + 0.02) / 2, 0], color: iron }),
      plate,
      part.cylinder(RAIL, PH + 0.02 + RAIL, { at: [PLATE / 2 + RAIL, MY + (RAIL - 0.02) / 2, 0], color: wood }),
      part.cylinder(RAIL, PH + 0.02 + RAIL, { at: [-PLATE / 2 - RAIL, MY + (RAIL - 0.02) / 2, 0], color: wood }),
      part.cylinder(RAIL, PLATE + 4 * RAIL, { at: [0, MY + PH / 2 + RAIL, 0], rot: [0, 0, 90], color: wood }),
      part.box([PLATE, 0.02, 0.03], { at: [0, MY - PH / 2 - 0.01, 0], color: wood }),
    ];

    // The leaning mirror leans back 15 degrees in its frame, silvered on its front face only, a board behind it.
    const LEAN = 15;
    // turned about the plate's own axis through (0, MY, 0): its top goes back (-z), its face looks up
    const leant = ([x, y, z]: [number, number, number]): [number, number, number] => {
      const c = trig.cos(rad(LEAN)), s = trig.sin(rad(LEAN));
      return [x, MY + y * c + z * s, -y * s + z * c];
    };
    const tilt = (p: [number, number, number], size: [number, number, number], o: { mirror?: boolean; color?: string }): PartDef =>
      part.box(size, { at: leant(p), rot: [-LEAN, 0, 0], ...o });
    const leaning: PartDef[] = [
      part.cylinder(FOOT, 0.04, { at: [0, 0.02, 0], color: iron }),
      part.cylinder(0.016, MY - 0.06, { at: [0, (MY + 0.02) / 2, -0.012], color: iron }),
      tilt([0, 0, 0.004], [PLATE, PH, 0.008], { mirror: true }),
      tilt([0, 0, -0.008], [PLATE, PH, 0.016], { color: wood }),
      part.cylinder(RAIL, PH + 0.02 + RAIL, { at: leant([PLATE / 2 + RAIL, (RAIL - 0.02) / 2, 0]), rot: [-LEAN, 0, 0], color: wood }),
      part.cylinder(RAIL, PH + 0.02 + RAIL, { at: leant([-PLATE / 2 - RAIL, (RAIL - 0.02) / 2, 0]), rot: [-LEAN, 0, 0], color: wood }),
      part.cylinder(RAIL, PLATE + 4 * RAIL, { at: leant([0, PH / 2 + RAIL, 0]), rot: [0, 0, 90], color: wood }),
      tilt([0, -PH / 2 - 0.01, 0], [PLATE, 0.02, 0.03], { color: wood }),
    ];
    const glass = (o: { mirror?: boolean; splitter?: boolean; clear?: boolean }) => part.box([PLATE, PH, 0.012], { at: [0, MY, 0], ...o });
    const looks: Record<Stand, () => PartDef[]> = {
      mirror: () => framed(glass({ mirror: true })),
      splitter: () => framed(glass({ splitter: true })),
      pane: () => framed(glass({ clear: true })),
      'leaning mirror': () => leaning,
    };
    // Each stand goes down only into a socket, never loose: nothing can be set on, against or across another.
    const stand = (name: Stand, at: [number, number, number], heading: number) =>
      r.body({ name, at, rot: [0, -heading, 0], mass: 1.5, carry: true, seatsOnly: true, friction: 0.8, parts: looks[name]() });

    // A turntable: an iron column on a base, and on it a deck just the width of a stand's foot, with a socket in its
    // top and a crank on its rim, clicked round without end 15 degrees a stop. Nothing of it reaches out past the deck.
    const turntable = (name: string, at: XZ, heading: number, holding: Stand | null) => {
      const held = holding ? stand(holding, socket(at), heading) : undefined;
      const column = r.body({
        at: [at[0], 0, at[1]], fixed: true,
        parts: [
          part.cylinder(0.2, 0.03, { at: [0, 0.015, 0], color: iron }),
          part.cylinder(0.05, DECK - DH - 0.03, { at: [0, 0.03 + (DECK - DH - 0.03) / 2, 0], color: iron }),
        ],
      });
      const deck = r.body({
        name: `${name} turntable`, at: [at[0], DECK, at[1]], rot: [0, -heading, 0], mass: 3, role: 'worked',
        parts: [
          part.cylinder(FOOT, DH, { at: [0, -DH / 2, 0] }),
          part.cylinder(0.035, 0.005, { at: [0, 0.0025, 0], visualOnly: true, color: iron }),
        ],
      });
      r.hinge(column, deck, {
        at: [at[0], DECK, at[1]], axis: [0, 1, 0], wrap: true,
        stops: Array.from({ length: 24 }, (_, i) => rad(i * CLICK)), start: 0,
        stiffness: 60, damping: 12, maxForce: 20,
        handle: { name: `${name} turntable`, at: [0, -DH / 2 - 0.005, FOOT], normal: [0, 0, 1] },
      });
      // A stand's round foot and pole go into the round socket at any heading, and take the turntable's.
      r.seat({ name: `${name} socket`, body: deck, at: socket(at), rot: [0, -heading, 0], attach: 'weld', orient: { spin: [0, 1, 0] }, holding: held });
    };
    const [hl, hb, hf] = headings;
    turntable('left', A, hl, start[0]);
    turntable('back', BK, hb, start[1]);
    turntable('front', FR, hf, start[2]);

    // The rack: a low iron plate on the floor with four sockets in a row, the spares in the two on the right. A stand
    // goes into one at any heading, as into a turntable's.
    const mid = (RACK_X[0] + RACK_X[3]) / 2;
    const plinth: BodyRef = r.body({
      name: 'rack', at: [mid, 0, RACK_Z], fixed: true,
      parts: [
        part.box([RACK_X[3] - RACK_X[0] + 0.36, RACK_Y, 0.36], { at: [0, RACK_Y / 2, 0], color: iron }),
        ...RACK_X.map((x) => part.cylinder(0.035, 0.005, { at: [x - mid, RACK_Y + 0.0025, 0], visualOnly: true, color: wood })),
      ],
    });
    RACK_X.forEach((_, i) => {
      const piece = start[3 + i];
      const held = piece ? stand(piece, rack(i), 0) : undefined;
      r.seat({ name: `rack socket ${i + 1}`, body: plinth, at: rack(i), attach: 'weld', orient: { spin: [0, 1, 0] }, holding: held });
    });

    const [t1, t2] = targets.map(([[x, z], facing], i) =>
      r.receiver({ name: `target ${i + 1}`, at: [x, BEAM, z], facing: [trig.cos(rad(facing)), 0, trig.sin(rad(facing))], radius: 0.11 }));
    r.goal(t1.lit, t2.lit);
  },
});
