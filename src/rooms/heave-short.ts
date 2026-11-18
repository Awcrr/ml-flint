//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Barge and anchor: weigh an anchor that only lets go to a pull from straight above, then bring the barge home.
//
// A barge lies in its berth in a glass-fronted harbour along the back of the room, sliding freely on rails along
// both edges of the channel. The capstan on its after deck warps it along: a stern line runs aft from the capstan
// to a bollard on the near quay and a head line forward to a bollard on the far quay, both taut, and each click
// heaves in half a metre of one and pays out as much of the other, so the barge moves half a metre and stands
// there, held both ways. The capstan has seven stops ahead of the berth. From the windlass on the foredeck the
// chain runs forward and turns down through the hawse, a slot in the bolster at the bow, to an anchor standing on
// the seabed somewhere ahead. The anchor stands at the bottom of a pocket between two walls of rock, each with
// three ledges up it and a lip along each ledge's edge, and each of its two flukes points at one of the walls
// across the pocket. Pulled along the bottom either way, the anchor slides up the pocket's floor until a fluke is
// in under the lowest ledge, behind its lip, and then it holds: lifted, the fluke jams against the ledge's
// underside, and the lip keeps it from coming out sideways. Swung against a wall higher up, a fluke goes in under
// the ledge above it the same way. The windlass has only a tenth more pull than the anchor's weight, so it lifts
// the anchor only on a chain hanging within about 25 degrees of plumb. Pulled from straight above, the anchor rises
// clear of both walls, past the top ledges, and comes up.
//
// So heaving the windlass with the barge in its berth just drags the anchor in under the near wall's lowest
// ledge and stalls, and so does heaving it with the barge anywhere short of the anchor; with the barge past it,
// the anchor jams under the far wall's. The capstan has to warp the barge until the hawse stands over the anchor
// first: then the chain goes up and down, and the anchor breaks out and comes up into the hawse, its arms against
// the bolster. Heaving the capstan back brings the barge, anchor and all, back into its berth.
//
// The variants lay the anchor at different places along the channel, so the answer is how far to warp the barge:
//     v0  anchor 2 m ahead of the hawse in the berth    capstan 4 clicks out, windlass 20, capstan 4 back
//     v1  anchor 1 m ahead                              capstan 2 out, windlass 20, capstan 2 back
//     v2  anchor 3 m ahead                              capstan 6 out, windlass 20, capstan 6 back
// The anchor breaks out only with the hawse within 0.15 m of over it, either side (0.20 m off, it jams), and a
// click moves the barge 0.5 m, so one click either way leaves the anchor jammed with its crown at 0.16 to 0.18 m
// (0.06 at rest, 0.85 housed), two or more at 0.16 to 0.19. The answers stand two clicks apart, never on
// neighbouring stops, so each variant's solution stops the barge a metre or more from the other variants' anchors,
// where the windlass only jams them; and the trap, the berth, is wrong in all three, as is the last stop. A player
// tells the variants apart by looking: where the anchor lies through the glass, against the hawse and the quays,
// and how the chain slants down to it. Or by trying, cheaply: warped a click at a time, the hawse comes over the
// anchor and the chain hangs plumb; heaved at a wrong stop, the windlass drags the anchor in under a ledge and
// stalls, which shows which way the barge is off.
//
// Mistakes undo themselves: the pocket's floor slopes down from both walls to the middle, and every ledge's top
// slopes down into the pocket, so once the chain slackens a jammed fluke drops below its lip and the anchor slides
// back to where it lay, and the barge can be warped on and the windlass heaved again. Warped straight on to the
// anchor's stop from a jam, the barge weighs it when the windlass is heaved again.
//
// The anchor comes out only to a barge that stands over it. To clear the walls it must rise 0.6 m with the hawse
// within 0.15 m of over it, about 8 s of the windlass, and a barge that does not stand there cannot do that, for
// two reasons. A fluke in under a ledge is behind the ledge's lip, so while the chain is taut it cannot come out
// sideways, wherever the barge is warped: an anchor jammed at one wall stays there when the barge is warped across
// it, and is not carried over to the other wall and in under a ledge higher up there. Without the lips it would be,
// and rocking the barge between the stops either side of the anchor, heaving at each turn, would walk it up a ledge a
// crossing until it could be towed out over the near wall. And the windlass, with a tenth of its pull to spare, lifts
// the anchor only on a chain within about 25 degrees of plumb, and cannot drag it up the face of a wall or a ledge a
// fluke is pressed against, so a pass lifts it a ledge or so; when the barge comes back from a metre or so off, the
// chain slackens, the fluke drops below its lip, and the anchor goes back down. So rocked or swept to and fro across
// the anchor while heaving, on any beat, the barge does not weigh it if at each turn it has reached the stop beside
// the anchor or gone further, with or without a wait there. See-sawed over the anchor without stopping, turning short
// of those stops, it can, as standing there does: a barge see-sawing 0.4 m either side of the anchor's stop, or 0.2 m
// one side and 0.5 m the other, has the hawse over the anchor much of the time. Warped onto the anchor's stop from a
// neighbouring one while the windlass is still heaving, before the chain has come taut and stalled it, the barge
// stands over the anchor and weighs it, as heaving there does; warped across the anchor from one neighbouring stop to
// the other, at any moment of the heave, it does not.
//
// How it is built. The anchor runs on a hidden carriage in the floor, so it moves only in the chain's plane and never
// turns; the carriage's slide drags a little, enough to damp the anchor's swing (with three times the drag, a barge
// see-sawed over the anchor's stop lifts it more often). The capstan is stronger than the windlass, so the chain never
// moves the barge: pulled at full strength against a jammed anchor, the barge gives under 1 cm. The capstan warps the
// barge at about 0.4 m a second however fast it is clicked, so a barge warped across the anchor is soon past it, and
// its motor is stiff and heavily damped, so the chain's pull changes its pace by about 3 per cent: a soft motor as fast
// would let the chain hurry the barge toward the anchor and hold it back going away, so a barge swept to and fro on a
// steady beat would creep toward the anchor until it turned over it. The windlass takes in about 7 cm of chain a
// second, and its pull is held to a tenth over the anchor's weight: with twice the anchor's weight, a barge swept to
// and fro across the anchor without stopping, turning a stop or two either side, would lift it a little more each pass
// and have it out in a few. Each lip hangs 3 cm below its ledge; sliding up the floor, a fluke passes under the lowest
// lip with 1 cm to spare, and once behind it, it has to drop 3 cm to come out. The ledges stand 0.155 m apart, so a
// fluke dropped out from behind one lip lands on the ledge below clear of that lip, and slides off it. Both drums are
// heavy: a light drum holding a cable gets its pull as a kick every step, and its motor spends its strength damping the
// kicks. The chain is as long in every variant, long enough to reach an anchor three metres off, so the windlass is the
// same in all three, 20 clicks of 15 cm, and only the chain's slack differs with where the anchor lies; its last stop
// winds 5 cm past the housed anchor, because a load hung between two moving bodies stretches the cable a little. The
// barge's hull and bolster stand clear of the anchor wherever it stands on the seabed, and the housed anchor clears the
// tops of the walls by 0.10 m. The player starts back from the glass, with the whole harbour in view.

import { defineRoom, part, type Builder } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';

const deg = (d: number) => (d * Math.PI) / 180;

// The harbour: a channel along the back of the room, its front a pane of glass, its floor the seabed.
const ZF = -1.5; // the glass
const ZB = -2.9; // the channel's back
const ZC = (ZF + ZB) / 2;
const S = 0.4; // the seabed
const RY = 1.1; // the rails along both edges, and the quays
const XQ = -3.0; // the near quay's face, behind the berth

// The barge, in its berth: capstan aft, windlass forward, the hawse in a bolster at the bow.
const STERN = XQ + 0.05;
const BOW = STERN + 2.0;
const HULL_Y = 0.98; // the hull's bottom and the bolster's, clear of the anchor standing anywhere on the seabed
const DECK_TOP = RY + 0.063;
const XH = BOW + 0.07; // the hawse, with the barge in its berth
const ZA = -1.85; // the plane of the chain, the hawse and the anchor
const HOLE = 0.045; // half the hawse's width
const CHEEK = 0.13; // each cheek of the bolster beside the hawse
const HAWSE_Y = RY + 0.17; // where the chain turns down into the hawse
const WX = XH - 0.42; // the windlass drum
const WR = 0.06;
const WY = HAWSE_Y + WR;
const CX = STERN + 0.42; // the capstan
const CR = 0.08;
const ZS = -1.62; // the plane of the capstan and both its lines, on the near side of the deck
const LINE_Y = RY + 0.17;
const CLICKS = 7; // stops of the capstan ahead of the berth
const LINE_STEP = 0.5; // metres the barge is warped a click
const TRAVEL = CLICKS * LINE_STEP + 0.1; // the barge's run before its bolster meets the far quay
const XR = XH + HOLE + CHEEK + TRAVEL + 0.005; // the far quay's face
const BOLLARD_X = XQ - 0.3; // the stern line's bollard, on the near quay
const HEAD_X = XR + 0.3; // the head line's bollard, on the far quay
const WINDLASS_CLICKS = 20;

// The anchor: a shank standing on its crown, two arms with flukes. Coordinates from the crown's centre.
const ANCHOR_MASS = 20;
const BALL = 0.04;
const SHANK = 0.3;
const RING = 0.36; // where the chain is shackled on
const ARM = 25; // the arms' rise
const FLUKE: [number, number, number, number] = [0.115, 0.16, 0.05, 0.13]; // inner x, outer x, bottom y, top y
// The windlass's pull at its strongest: a tenth more than the anchor's weight, so it lifts the anchor only on a chain
// hanging within about 25 degrees of plumb.
const WINDLASS_PULL = 1.1 * ANCHOR_MASS * 9.81;

// The pocket: a floor sloping down from both ends to the middle (so the anchor rests there, its crown in the
// trough), and at each end a wall of rock with ledges up it, each with a hollow under it for the fluke that points
// at that wall and a lip hanging from its edge, so a fluke in the hollow has to drop to come out. The lowest
// ledge's top is level with the seabed; the walls stand on above it to the top ledge.
const ALPHA = 25;
const GAP = 0.2; // from each fluke's tip to the ledges' edges, as the anchor rests
const UNDER = 0.1; // how far a fluke can go in under a ledge, from its edge to the wall
const LIP = 0.03; // how far the lip along a ledge's edge hangs below its underside
const LIP_THICKNESS = 0.015; // the lip's thickness
const LIP_CLEARANCE = 0.012; // how far under the lowest lip a fluke passes as it slides up the floor
const LEDGE = 0.05; // a ledge's thickness at the wall; its edge is LEDGE_EDGE thick, and its top slopes down to it
const LEDGE_EDGE = 0.01;
const LEDGES = 3;
const LEDGE_PITCH = 0.155; // from one ledge's underside to the next one's
const T = trig.tan(deg(ALPHA));
const LEDGE_UNDER = S - LEDGE; // the lowest ledge's underside
const WALL_TOP = LEDGE_UNDER + (LEDGES - 1) * LEDGE_PITCH + LEDGE;
// The anchor's resting height, from the pocket's sizes: sliding up the floor, a fluke must pass under the lowest
// ledge's lip with room to spare, all the way until it is in behind it.
const FLUKE_LENGTH = FLUKE[1] - FLUKE[0];
const YA = LEDGE_UNDER - LIP - LIP_CLEARANCE - FLUKE[3] - (GAP + LIP_THICKNESS + FLUKE_LENGTH) * T;
const YR = YA + RING;
const HOUSED_Y = HULL_Y - FLUKE[3];

// The chain is as long in every variant: enough to reach from the hawse, wherever the barge stands, to an anchor
// lying as far off as any lies (three metres), with the windlass at its first stop. Its last stop houses the anchor.
const REACH = 3.0;
const CHAIN = (XH - WX) + trig.hypot(REACH, HAWSE_Y - YR) + 0.03;
const HOUSED_CHAIN = HAWSE_Y - (HOUSED_Y + RING);
const WIN_STEP = (CHAIN - (XH - WX) - HOUSED_CHAIN + 0.05) / WINDLASS_CLICKS / WR;

const SAND = '#d9bd8c';
const ROCK = '#9b8a76';
const STONE = '#d3c6b0';
const TIMBER = '#8a6a48';
const HULL = '#b0583c';
const STRAKE = '#6e3a28';
const IRON = '#4f5560';

const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, o: { color?: string; visualOnly?: boolean } = {}): PartDef =>
  part.box([x1 - x0, y1 - y0, z1 - z0], { at: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });

// Each variant lays the anchor where the hawse stands after so many clicks of the capstan.
interface Variant { clicks: number }
const VARIANTS: Variant[] = [{ clicks: 4 }, { clicks: 2 }, { clicks: 6 }];

export default defineRoom<Variant>({
  id: 'heave-short',
  number: 120,
  title: 'Barge and anchor',
  group: 'Pulleys and winches',
  abilities: ['combined-mechanisms'],
  goal: "Raise the anchor all the way up into the slot at the barge's bow, then bring the barge back to where it started.",
  notes: 'The barge slides freely along its rails. The capstan heaves in one of its lines as it pays out the other: the stern line to the bollard on the near quay, the head line to the bollard on the far quay. The chain runs from the windlass down through the hawse, the slot at the bow, to the anchor. The windlass has only a little more pull than the weight of the anchor. The anchor stands in a pocket between two walls of rock with ledges up them, a lip along the edge of each ledge, and each of its flukes points at one of the walls. A line or a chain only pulls.',
  palette: 'sunroom',
  size: [7, 3, 6],
  spawn: { at: [-0.3, 2.2], look: [-0.3, 0.7, -2.2] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { click: 'capstan', times: v.clicks },
    { click: 'windlass', times: WINDLASS_CLICKS },
    { click: 'capstan', times: -v.clicks },
  ],
  build(r, v) {
    const XA = XH + v.clicks * LINE_STEP; // the anchor's crown
    pocket({ r, crownX: XA });

    // The channel's back wall, the rails along its edges, the glass, the quays at both ends and the fender.
    r.body({
      name: 'harbour', at: [0, 0, 0], fixed: true, color: STONE,
      parts: [
        box(XQ, XR, S, RY - 0.05, -3, ZB, { color: '#8fbdd0' }),
        box(XQ, XR, 0, S, -3, ZB),
        box(XQ, XR, RY - 0.05, RY, ZF - 0.005, ZF + 0.07, { color: TIMBER }),
        box(XQ, XR, RY - 0.05, RY, ZB - 0.1, ZB, { color: TIMBER }),
        box(-3.5, XQ, 0, RY, -3, ZF + 0.07),
        box(XR, 3.5, 0, RY, -3, ZF + 0.07),
        box(XQ, XQ + 0.04, RY - 0.42, RY - 0.06, ZC - 0.35, ZC + 0.35, { color: '#3d3833' }),
      ],
    });
    r.body({ name: 'glass', at: [0, 0, 0], fixed: true, role: 'glass', parts: [box(XQ, XR, 0, RY - 0.05, ZF, ZF + 0.025)] });
    const bollard = ({ name, x }: { name: string; x: number }) => r.body({
      name, at: [x, RY, ZS], fixed: true, color: '#4d4a45',
      parts: [part.cylinder(0.06, 0.28, { at: [0, 0.14, 0] }), part.cylinder(0.085, 0.04, { at: [0, 0.3, 0] })],
    });
    const sternBollard = bollard({ name: 'bollard', x: BOLLARD_X });
    const headBollard = bollard({ name: 'head bollard', x: HEAD_X });

    // The barge. Its hull and bolster are solid; the deck rides just clear of the rails, held by the slide.
    // Its slide is the berth's stop.
    const bx = (STERN + BOW) / 2, by = RY;
    const rel = (q: PartDef): PartDef => ({ ...q, at: [q.at[0] - bx, q.at[1] - by, q.at[2] - ZC] as Vec3 });
    const top = HAWSE_Y + 0.03;
    const barge = r.body({
      name: 'barge', at: [bx, by, ZC], mass: 120, role: 'cargo', color: HULL, linearDamping: 0.3,
      parts: [
        box(STERN, BOW, HULL_Y, RY, ZC - 0.55, ZC + 0.55),
        // The bolster: two cheeks either side of the hawse, and a plate behind it.
        box(XH - HOLE - CHEEK, XH - HOLE, HULL_Y, top, ZA - 0.07, ZA + 0.07),
        box(XH + HOLE, XH + HOLE + CHEEK, HULL_Y, top, ZA - 0.07, ZA + 0.07),
        box(XH - HOLE, XH + HOLE, HULL_Y, top, ZA - 0.07, ZA - 0.045),
        box(STERN, BOW, RY + 0.003, DECK_TOP, ZB - 0.07, ZF + 0.06, { color: '#e2c592', visualOnly: true }),
        box(STERN - 0.01, BOW + 0.01, RY - 0.06, RY + 0.003, ZC - 0.57, ZC + 0.57, { color: STRAKE, visualOnly: true }),
        box(WX - 0.03, WX + 0.03, DECK_TOP, WY + 0.04, ZA - 0.16, ZA - 0.12, { color: TIMBER, visualOnly: true }),
        box(WX - 0.03, WX + 0.03, DECK_TOP, WY + 0.04, ZA + 0.12, ZA + 0.16, { color: TIMBER, visualOnly: true }),
        box(bx - 0.35, bx + 0.25, DECK_TOP, DECK_TOP + 0.08, ZC - 0.3, ZC + 0.3, { color: '#c9a36b', visualOnly: true }),
      ].map(rel),
    });
    r.slide(r.room, barge, { at: [bx, by, ZC], axis: [1, 0, 0], limits: [0, TRAVEL], friction: 80 });

    // The capstan, aft: a heavy drum on an upright spindle, with the stern line led off it aft and the head line
    // forward. Each click heaves in half a metre of one and pays out as much of the other, so the barge stands
    // wherever the capstan puts it, held both ways against anything the windlass can pull. Its motor is stiff and
    // heavily damped, so it warps at nearly the same pace whether the chain pulls the barge on or holds it back.
    const capstan = r.body({
      name: 'capstan', at: [CX, DECK_TOP + 0.12, ZS], mass: 60, role: 'worked',
      parts: [
        part.cylinder(CR, 0.2),
        part.cylinder(0.15, 0.05, { at: [0, 0.125, 0] }),
        part.cylinder(CR + 0.03, 0.03, { at: [0, -0.1, 0] }),
      ],
    });
    const capJoint = r.hinge(barge, capstan, {
      at: [CX, DECK_TOP + 0.12, ZS], axis: [0, 1, 0], stops: Array.from({ length: CLICKS + 1 }, (_, i) => (-i * LINE_STEP) / CR),
      stiffness: 300, damping: 150, maxForce: 600 * CR,
      handle: { name: 'capstan', at: [0, 0.15, 0], normal: [0, 1, 0] },
    });
    r.cable({ name: 'stern line', points: [[barge, [CX - CR, LINE_Y, ZS]], [sternBollard, [BOLLARD_X + 0.06, LINE_Y, ZS]]], drum: { joint: capJoint, radius: CR } });
    r.cable({ name: 'head line', points: [[barge, [CX + CR, LINE_Y, ZS]], [headBollard, [HEAD_X - 0.06, LINE_Y, ZS]]], drum: { joint: capJoint, radius: -CR } });

    // The windlass, forward: a heavy drum across the deck, slow, and only a little stronger than the anchor is
    // heavy, so it lifts it on a chain hanging nearly plumb and no other. Its last stop houses the anchor.
    const windlass = r.body({
      name: 'windlass', at: [WX, WY, ZA], mass: 30, role: 'worked',
      parts: [
        part.cylinder(WR, 0.16, { rot: [90, 0, 0] }),
        part.cylinder(0.14, 0.025, { at: [0, 0, 0.0925], rot: [90, 0, 0] }),
        part.cylinder(0.14, 0.025, { at: [0, 0, -0.0925], rot: [90, 0, 0] }),
        // its axle, through both cheeks
        part.cylinder(0.015, 0.324, { rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const winJoint = r.hinge(barge, windlass, {
      at: [WX, WY, ZA], axis: [0, 0, 1], stops: Array.from({ length: WINDLASS_CLICKS + 1 }, (_, i) => i * WIN_STEP),
      stiffness: 100, damping: 200, maxForce: WINDLASS_PULL * WR,
      handle: { name: 'windlass', at: [0, 0, 0.16], normal: [0, 0, 1] },
    });

    // The anchor, on its hidden carriage, which runs the length of the channel.
    const arm = (s: 1 | -1): PartDef[] => {
      const len = 0.15;
      return [
        part.box([len, 0.035, 0.045], { at: [s * (len / 2) * trig.cos(deg(ARM)), (len / 2) * trig.sin(deg(ARM)), 0], rot: [0, 0, ARM * s] }),
        part.box([FLUKE[1] - FLUKE[0], FLUKE[3] - FLUKE[2], 0.07], { at: [s * (FLUKE[0] + FLUKE[1]) / 2, (FLUKE[2] + FLUKE[3]) / 2, 0] }),
      ];
    };
    const carriage = r.body({ name: 'anchor carriage', at: [XA, -0.1, ZA], mass: 2, role: 'fixed', parts: [part.box([0.1, 0.04, 0.1])] });
    r.slide(r.room, carriage, { at: [XA, -0.1, ZA], axis: [1, 0, 0], limits: [XH - XA - 0.2, XH + TRAVEL - XA + 0.2], friction: 50 });
    const anchor = r.body({
      name: 'anchor', at: [XA, YA, ZA], mass: ANCHOR_MASS, color: IRON, friction: 0.3, linearDamping: 1.0,
      parts: [
        part.ball(BALL),
        part.box([0.05, SHANK, 0.05], { at: [0, 0.02 + SHANK / 2, 0] }),
        ...arm(-1), ...arm(1),
        part.cylinder(0.04, 0.016, { at: [0, RING, 0], rot: [90, 0, 0], visualOnly: true }),
      ],
    });
    r.slide(carriage, anchor, { at: [XA, YA, ZA], axis: [0, 1, 0], limits: [-0.1, 1.0], friction: 2 });
    r.cable({
      name: 'chain', points: [[barge, [WX, WY - WR, ZA]], [barge, [XH, HAWSE_Y, ZA]], [anchor, [XA, YR, ZA]]],
      length: CHAIN, drum: { joint: winJoint, radius: WR },
    });

    r.goal(
      r.outline(barge, { at: [bx, by, ZC] }),
      r.outline(anchor, { at: [XH, HOUSED_Y, ZA] }),
    );
  },
});

// The seabed, with the anchor's pocket cut in it round the crown at `crownX`, open to the glass: a trough whose two
// flanks pass under the crown ball's contacts, and at each end a wall of rock with ledges up it, a hollow under each
// behind a lip.
function pocket({ r, crownX }: { r: Builder; crownX: number }): void {
  const pocketBack = ZA - 0.12;
  const [nearEdge, farEdge] = [crownX - FLUKE[1] - GAP, crownX + FLUKE[1] + GAP]; // the ledges' edges
  const [nearBack, farBack] = [nearEdge - UNDER, farEdge + UNDER]; // the walls, at the backs of the hollows
  const troughY = YA - BALL / trig.cos(deg(ALPHA)); // the trough's bottom, under the crown
  const flankHeight = (crownX - nearBack) * T;
  // A ledge: a flat underside out from the wall to the edge, and a top sloping back up to the wall, so a fluke
  // dropped on it slides off into the pocket; and under its edge a lip, hanging down, that a fluke in the hollow
  // cannot pass sideways until it drops.
  const ledges = ({ wall, edge }: { wall: number; edge: number }): PartDef[] => Array.from({ length: LEDGES }, (_, k) => {
    const under = LEDGE_UNDER + k * LEDGE_PITCH;
    const corners: Vec3[] = [];
    for (const z of [pocketBack, ZF]) corners.push([wall, under, z], [edge, under, z], [edge, under + LEDGE_EDGE, z], [wall, under + LEDGE, z]);
    const lipBack = edge + Math.sign(wall - edge) * LIP_THICKNESS;
    return [
      part.hull(corners, { color: ROCK }),
      box(Math.min(edge, lipBack), Math.max(edge, lipBack), under - LIP, under, pocketBack, ZF, { color: ROCK }),
    ];
  }).flat();
  r.body({
    name: 'seabed', at: [0, 0, 0], fixed: true, friction: 0.3, color: SAND,
    parts: [
      box(XQ, nearBack, 0, S, ZB, ZF),
      box(farBack, XR, 0, S, ZB, ZF),
      box(nearBack, farBack, 0, S, ZB, pocketBack, { color: '#b89a6c' }),
      box(nearBack, farBack, 0, troughY, pocketBack, ZF),
      box(nearBack - 0.1, nearBack, S, WALL_TOP, pocketBack, ZF, { color: ROCK }),
      box(farBack, farBack + 0.1, S, WALL_TOP, pocketBack, ZF, { color: ROCK }),
      ...ledges({ wall: nearBack, edge: nearEdge }),
      ...ledges({ wall: farBack, edge: farEdge }),
      part.wedge([crownX - nearBack, flankHeight, ZF - pocketBack], { at: [(nearBack + crownX) / 2, troughY + flankHeight / 2, (pocketBack + ZF) / 2] }),
      part.wedge([farBack - crownX, flankHeight, ZF - pocketBack], { at: [(crownX + farBack) / 2, troughY + flankHeight / 2, (pocketBack + ZF) / 2], rot: [0, 180, 0] }),
    ],
  });
}
