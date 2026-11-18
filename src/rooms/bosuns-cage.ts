//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Cage and loft: wind a cage up its shaft with a winch that rides on the cage, by making the cable's end fast where it
// hangs the cage on as many strands as it takes for the winch both to carry it and to bring it level with the loft.
//
// In the corner of the room a lift shaft with an open front stands beside a loft. Inside it a timber cage (a slatted
// floor, two posts, a roof beam) with a block of cast iron for ballast on its floor rides between two guide rails,
// resting at the bottom. A head pulley hangs from the shaft's header. A hand winch is bolted to the cage's right post
// and rides with it; its crank turns the drum with at most 41 N m, so it pulls at most 39.7 kg, and its twenty clicks
// wind in 3.3 m of cable. Its cable runs up over the head pulley, down under a sheave on a bracket low on the cage's
// right post, and on to a 2 kg hook, which hangs on a rack on the right guide rail just under the sheave. The hook goes
// into any of three eyes: one high on the right rail, one low on it below the sheave, and one on a stub on a bracket
// out from the top of the cage's roof beam, 0.9 m above the sheave.
//
// Where the hook is made fast decides how many strands the cage hangs on. The winch's own strand lifts the cage, and
// so does the strand from the head pulley down to the sheave; the strand from the sheave on to the hook lifts it too
// when the hook is above, pulls it down when the hook is below, and does neither when the hook is on the cage itself.
// The more strands, the less the winch carries, and the less a metre wound lifts the cage:
//     the low eye    one strand      the winch carries cage, ballast and winch     a metre wound lifts the cage a metre
//     the cage eye   two strands     half of them, with the hook                   half a metre
//     the high eye   three strands   a third of them                               a third of a metre
// The eyes are each a different length of cable from the sheave with the cage down, the high eye 1.58 m, the cage's eye
// 1.3 m and the low eye 0.4 m, and paid out the winch leaves 1.6 m, so hooked in one the cable hangs 0.02, 0.3 or 1.2 m
// slack, which the winch takes in before it lifts. So at its last stop, if it can carry the cage, the winch has it
// 1.09 m up on the high eye, 1.5 m on the cage's eye and 2.1 m on the low eye.
//
// Variants: the ballast, and with it the loft's height, and so which eye. The cage, the winch and its drum, the hook,
// the eyes and the rack are the same in all three; the ballast is drawn as big as it is, one cube of iron.
//   v0: 30 kg of ballast (cage, ballast and winch 52 kg), the loft 1.6 m up: the hook into the cage eye, 20 clicks.
//   v1: 71 kg (93 kg), the loft 1.19 m up: the hook into the high eye, 20 clicks.
//   v2: 8 kg (30 kg), the loft 2.2 m up: the hook into the low eye, 20 clicks.
// Each eye in each variant (the load on the winch against its pull, and where the cage ends up):
//            the low eye          the cage eye                   the high eye
//     v0     131%, stalls         68%, at the loft               44%, 1.09 m up, 0.41 m short
//     v1     235%, stalls         120%, stalls                   78%, at the loft
//     v2     76%, at the loft     40%, 1.5 m up, 0.6 m short     25%, 1.09 m up, 1.0 m short
// On the rack the cable hangs 1.49 m slack: the winch takes it in and stalls in v0 and v1, and in v2 lifts the cage
// 1.81 m, 0.29 m short. A player tells the variants apart by the ballast and the loft, or by trying, cheaply: a winch
// that stalls wants more strands, and a cage that stops short of the loft wants fewer.
//
// No variant's answer opens another, nor lies on the way to one. A stalled winch stands with the cable taut at that
// eye's length (on the low eye it gives back to the stop behind, 4 cm slack), and every eye with more strands is
// farther: the cage's eye 0.9 m farther than the low eye, the high eye 0.28 m farther than the cage's eye. So after a
// stall the hook goes on only to an eye with fewer strands, which stalls too, or to the rack; a farther one needs the
// winch wound back. With the cage up the hook goes only where the cage would hang lower, and the cage drops onto the
// slack, so a cage short of its loft is not brought up to it by moving the hook.
//
// The drum is the same in all three, so wherever the winch carries the cage, it stands at the same height click by
// click in every version, and a put the cable will not reach is refused alike; the ballast only decides which eyes
// stall. Taken out of an eye, the hook holds the cable where it was, as a hand would, as though an eye were fixed
// there, and winding on with it in hand goes on as from that eye. Out of a rail eye or the rack, that is the eye
// itself. Out of the cage's eye, which rides with the cage, it is a point fixed 0.9 m above the sheave when taken, so
// the strand to the hand lifts the cage as the high eye's does, the less the nearer the sheave comes up to the hand:
// the cage hangs on more than two strands, and a click lifts it less than it would in the cage's eye, never more, until
// the sheave has risen 1.8 m past where it was, farther than the winch winds. So the hand holds the cage no higher than
// the cage's eye would at that stop, or, if the hook was taken as the cage dropped onto slack, than it stood then; and
// once the cage has risen a few centimetres on the hand, the cage's eye wants more cable than the hand leaves, so a put
// back into it is refused. Taken at the floor and wound out, the hand has the cage 1.38 m up in v0 and v2, and however
// it is done, never near v2's loft (at most 1.67 m, taken out of the cage's eye as the cage drops onto slack from the
// low eye); it opens v0 only taken out of v0's own eye at its last click or the one before. In v1 the cage's eye
// stalls, and the hand, on more than two strands, lifts the cage again, but only 0.53 m before the strand to the hand
// swings too near level to carry it; and in v1 the hook goes into the cage's eye with the cage up only from the high
// eye, at most 0.27 m up, so the hand has v1's cage at most 0.78 m up, never at its loft. The cage's eye stands high
// above the sheave for this. Low on the cage, below the sheave, the hand held the cable below it, hanging the cage on
// fewer than two strands, so a light cage rose higher on the hand than in the cage's eye, and with the hook put back
// and taken again part way up it came to rest wherever the player liked, v2's loft among them.
//
// The hook goes down only into an eye or onto its rack, so it never lies loose: a loose hook would be wound up into the
// sheave. The rack's crutch and the rail's eyes are solid, each under a solid strap that reaches in front of it, and so
// is the bracket the cage's eye stands on, so a hook set down from above on any of them lands in that seat: the low
// eye, 0.28 m up, would otherwise take a hook set down on the floor under the rail, or one that fell past the rack or
// the high eye. At the winch's last stop the cage hangs level with the loft, clear of the stops on the guides just
// above. The winch drum carries a heavy gear wheel. The hook is light, 2 kg: in the cage's eye the cable pulls it down
// as the cage rises, and the cable's solve took a heavier hook there for one held fast, and the winch stood a third of
// a click short.

import { defineRoom, part } from '../core/builder.ts';
import type { Vec3 } from '../core/math.ts';
import { trig } from '../core/exact-math.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';

const XC = -2.45, ZC = -2.2; // the cage's centre
const FY = 0.1; // the top of its floor, resting
const OVER = 0.04; // the stops on the guides, above the loft
const W = 1.0; // the cage floor, square
const H = 1.25; // floor to the roof beam's underside
const BEAM = 0.1;
const RAIL_X = 0.66; // the guide rails, either side of the cage's centre
const ZP = ZC + 0.15; // the plane the cable runs in, in front of the posts and rails
const STOPS = 20; // quarter turns of the winch, fully paid out to fully wound
const XR = XC + RAIL_X; // the cable's last strand runs up and down in front of the right rail
// The cage's eye stands on a stub on a bracket out to the front from the top of its roof beam, the hole's centre CAGE_Y
// up, resting, just in front of the plane the cable runs in, so its strand passes in front of the winch; and the sheave
// is low on the cage's right post, its axle RISE below that, so the eye is high above the sheave.
const CAGE_Y = FY + H + BEAM + 0.1265, CAGE_Z = ZP + 0.03, RISE = 0.9;
const RS = 0.065, YS = CAGE_Y - RISE; // the sheave: its radius, and its axle's height, resting
const S_OUT: Vec3 = [XR, YS, ZP], S_IN: Vec3 = [XR - 2 * RS, YS, ZP]; // its rims: the far one, the near one
const XO = XC + 0.35; // where the cable leaves the drum, going up
const YP = 3.66; // the head pulley's axle
const RA = (S_IN[0] - XO) / 2; // its radius: one strand drops to the drum, the other to the sheave
const XA = (XO + S_IN[0]) / 2;
const YD = FY + 0.78; // the drum's axle, resting
type Eye = 'cage eye' | 'high eye' | 'low eye';
// Paid out, the winch leaves REACH of cable beyond the sheave's far rim. Each eye is a different length of cable from
// that rim, with the cage down, so hooked in it the cable hangs that much slack: the high eye, on the right rail, the
// farthest; the cage's eye, on its roof beam, nearer; the low eye, on the right rail below the sheave, nearest. The
// rack the hook starts on is only E below the sheave.
const REACH = 1.6, E = 0.115;
const SLACK: Record<Eye, number> = { 'high eye': 0.02, 'cage eye': 0.3, 'low eye': 1.2 };
const EYE_HIGH: Vec3 = [XR, YS + REACH - SLACK['high eye'], ZP];
const EYE_LOW: Vec3 = [XR, YS - (REACH - SLACK['low eye']), ZP];
const EYE_CAGE: Vec3 = [XR - Math.sqrt((REACH - SLACK['cage eye']) ** 2 - (YS - CAGE_Y) ** 2 - (CAGE_Z - ZP) ** 2), CAGE_Y, CAGE_Z];
const RACK: Vec3 = [XR, YS - E, ZP];
const POST_X = XC + (W / 2 - 0.035); // the cage's right post
// The winch's drum is the same in every version: a click winds in PITCH of cable, sized so that on the cage's eye the
// cage comes up 1.5 m at the last stop, where the winch stands SHORT of a click short under its load.
const SHORT = 0.07;
const PITCH = (2 * 1.5 + SLACK['cage eye']) / (STOPS - SHORT);
const R = PITCH / (Math.PI / 2); // the drum's radius
const CAGE = 18, DRUM = 4, HOOK = 2; // the cage without its ballast, the drum, the hook
const TORQUE = 41; // the most the crank turns the drum with, N m: the pull, this over the drum's radius, carries 39.7 kg
const IRON = '#5b5852', DARK = '#3b3330', TIMBER = '#c9965c', OAK = '#a8784a', ROPE = '#6b4a32';

const dist = (a: Vec3, b: Vec3) => trig.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const A_D: Vec3 = [XO, YP, ZP], A_S: Vec3 = [S_IN[0], YP, ZP]; // the head pulley's rims: over the drum, over the sheave
// The cable's length: drum to head pulley, over it, down to the sheave, under it, and REACH on.
const LENGTH = (YP - YD) + dist(A_D, A_S) + (YP - YS) + dist(S_IN, S_OUT) + REACH;

/**
 * A version of the room: the iron ballast on the cage's floor (kg), and the strands the cage must hang on for the
 * winch to carry it and bring it level with the loft at its last stop, with the eye that gives them.
 */
interface Variant { ballast: number; strands: 1 | 2 | 3; eye: Eye }
const VARIANTS: Variant[] = [
  { ballast: 30, strands: 2, eye: 'cage eye' },
  { ballast: 71, strands: 3, eye: 'high eye' },
  { ballast: 8, strands: 1, eye: 'low eye' },
];
const EYES: Record<Eye, Vec3> = { 'cage eye': EYE_CAGE, 'high eye': EYE_HIGH, 'low eye': EYE_LOW };
/** How far the cage comes up at the winch's last stop, hooked in this version's eye: the loft's height over its floor. */
const lift = (v: Variant) => ((STOPS - SHORT) * PITCH - SLACK[v.eye]) / v.strands;

// An eye is a square iron ring whose hole faces along z, hung from a strap that runs back to a face. The hook's
// tongue passes through it along z, with a cheek in front and one behind. Over each eye and the rack on the rail, and
// on the cage's bracket, a solid strap reaches COVER in front of the ring, so a hook set down from above lands there,
// in that seat, and not on whatever is below.
const HOLE = 0.05, BAR = 0.025, RING_T = 0.02, GAP = 0.012, COVER = 0.045;

/** A square iron ring with its hole centred at `c` (body coordinates), facing along z. */
function ring(c: Vec3, look: { color: string; visualOnly: boolean }): PartDef[] {
  const o = HOLE / 2 + BAR / 2, w = HOLE + 2 * BAR;
  return [
    part.box([w, BAR, RING_T], { at: [c[0], c[1] + o, c[2]], ...look }),
    part.box([w, BAR, RING_T], { at: [c[0], c[1] - o, c[2]], ...look }),
    part.box([BAR, HOLE, RING_T], { at: [c[0] - o, c[1], c[2]], ...look }),
    part.box([BAR, HOLE, RING_T], { at: [c[0] + o, c[1], c[2]], ...look }),
  ];
}

/** An eye with its hole centred at `c` (body coordinates), hung from a strap back to a face at z = `face`. */
function eye(c: Vec3, face: number, solid: boolean): PartDef[] {
  const front = c[2] + COVER, w = HOLE + 2 * BAR;
  return [
    ...ring(c, { color: IRON, visualOnly: !solid }),
    part.box([w, 0.024, front - face], { at: [c[0], c[1] + HOLE / 2 + BAR + 0.012, (front + face) / 2], color: IRON, visualOnly: !solid }),
  ];
}

/** An eye standing on a stub from a face below it at y = `base`, its hole centred at `c` (body coordinates). */
function ringBolt(c: Vec3, base: number): PartDef[] {
  const look = { color: IRON, visualOnly: true }, foot = c[1] - HOLE / 2 - BAR - base;
  return [
    ...ring(c, look),
    part.box([0.03, foot, 0.03], { at: [c[0], base + foot / 2, c[2]], ...look }),
    part.box([0.08, 0.012, 0.08], { at: [c[0], base + 0.006, c[2]], ...look }),
  ];
}

/** The rack: an open iron crutch the hook's tongue rests in, at `c`, under a strap back to a face at z = `face`. */
function rack(c: Vec3, face: number): PartDef[] {
  const o = HOLE / 2 + BAR / 2, w = HOLE + 2 * BAR;
  const front = c[2] + COVER, look = { color: DARK };
  return [
    part.box([w, BAR, RING_T], { at: [c[0], c[1] - o, c[2]], ...look }),
    ...[-1, 1].map((s) => part.box([BAR, HOLE + 2 * BAR, RING_T], { at: [c[0] + s * o, c[1] + BAR / 2, c[2]], ...look })),
    part.box([w, BAR, front - face], { at: [c[0], c[1] + HOLE / 2 + 2 * BAR, (front + face) / 2], ...look }),
  ];
}

export default defineRoom<Variant>({
  id: 'bosuns-cage',
  number: 82,
  title: 'Cage and loft',
  group: 'Pulleys and winches',
  abilities: ['quantitative-reasoning'],
  goal: 'Bring the cage up level with the loft, into its outline.',
  notes: 'The winch rides on the cage and winds in the cable, which runs up over the head pulley, down under the sheave on the cage\'s right post and on to the hook. The hook goes into an eye, high or low on the right guide rail or on the cage\'s roof beam, or back onto its rack.',
  palette: 'orchard',
  size: [7, 4, 6],
  spawn: { at: [-1.35, 1.5], look: [XC + 0.4, 1.85, ZC] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'hook' },
    { put: 'hook', at: EYES[v.eye] },
    { click: 'winch', times: STOPS },
  ],
  build(r, v) {
    const LIFT = lift(v), LOFT = FY + LIFT; // the loft's floor, which is what changes between the versions
    const XD = XO - R; // the drum's axle: the cable leaves its right side

    // The shaft: two guide rails on floor plates, a header across their tops, buffers below and stops above.
    const top = 3.78;
    r.body({
      at: [XC, 0, ZC], fixed: true, color: '#8d7d6c',
      parts: [
        part.box([0.08, top, 0.08], { at: [-RAIL_X, top / 2, 0] }),
        part.box([1.6, 0.14, 0.16], { at: [0, top + 0.07, 0] }),
        part.box([0.24, 0.02, 0.3], { at: [RAIL_X, 0.01, 0] }),
        part.box([0.24, 0.02, 0.3], { at: [-RAIL_X, 0.01, 0] }),
        part.box([1.5, 0.012, 1.2], { at: [0, 0.006, 0], color: '#9a7f60', visualOnly: true }),
        ...[-0.3, 0.3].map((x) => part.box([0.16, FY - 0.03, 0.16], { at: [x, (FY - 0.03) / 2, 0], color: DARK, visualOnly: true })),
        ...[-1, 1].map((s) => part.box([0.1, 0.06, 0.12], { at: [s * (RAIL_X - 0.09), LOFT + OVER + H + BEAM + 0.035, 0], color: DARK, visualOnly: true })),
      ],
    });
    // The right rail, with the two eyes and the rack on its face.
    const rail = (p: Vec3): Vec3 => [p[0] - XR, p[1], p[2] - ZC];
    const rightRail = r.body({
      name: 'right rail', at: [XR, 0, ZC], fixed: true, color: '#8d7d6c',
      parts: [
        part.box([0.08, top, 0.08], { at: [0, top / 2, 0] }),
        ...eye(rail(EYE_HIGH), 0.04, true),
        ...eye(rail(EYE_LOW), 0.04, true),
        ...rack(rail(RACK), 0.04),
      ],
    });

    // The head pulley, hanging from the header between two cheeks.
    r.body({
      at: [XA, YP, ZP], fixed: true, color: IRON,
      parts: [
        part.cylinder(RA, 0.04, { rot: [90, 0, 0], color: '#e9b84a', visualOnly: true }),
        part.cylinder(RA * 0.45, 0.05, { rot: [90, 0, 0], color: '#c79a35', visualOnly: true }),
        part.cylinder(0.02, 0.12, { rot: [90, 0, 0], color: DARK, visualOnly: true }),
        ...[-1, 1].map((s) => part.box([0.08, top - YP + 0.03, 0.015], { at: [0, (top - YP) / 2 - 0.01, s * 0.04], visualOnly: true })),
        part.box([0.12, 0.03, ZP - ZC + 0.1], { at: [0, top - YP - 0.015, -(ZP - ZC) / 2 + 0.02], visualOnly: true }),
      ],
    });

    // The cage: slatted floor, two posts, the roof beam, and a bracket low on the right post carrying the sheave out
    // in front of the right rail. Its guide shoes ride the rails.
    const c = (p: Vec3): Vec3 => [p[0] - XC, p[1] - FY, p[2] - ZC];
    const slat = 0.012; // the slats' thickness, on the floor
    const slats = Array.from({ length: 6 }, (_, i) => part.box([W - 0.04, slat, 0.14], { at: [0, slat / 2, -W / 2 + 0.09 + i * 0.164], color: '#d8ab6f', visualOnly: true }));
    const shoe = (s: number, y: number) => part.box([0.1, 0.1, 0.12], { at: [s * (RAIL_X - 0.02), y, 0], color: DARK, visualOnly: true });
    const brace = (s: number) => part.box([0.04, 0.34, 0.04], { at: [s * (W / 2 - 0.15), H - 0.1, 0], rot: [0, 0, s * 45], color: OAK, visualOnly: true });
    const sheave = c([XR - RS, YS, ZP]), post = W / 2 - 0.035;
    const block = trig.cbrt(v.ballast / 7800); // the ballast's side: a cube of cast iron
    const cage = r.body({
      name: 'cage', at: [XC, FY, ZC], mass: CAGE + v.ballast, color: TIMBER, friction: 0.6,
      parts: [
        part.box([W, 0.05, W], { at: [0, -0.025, 0] }),
        part.box([0.07, H, 0.07], { at: [-(W / 2 - 0.035), H / 2, 0] }),
        part.box([0.07, H, 0.07], { at: [W / 2 - 0.035, H / 2, 0] }),
        part.box([W + 0.02, BEAM, BEAM], { at: [0, H + BEAM / 2, 0] }),
        ...slats,
        part.box([W + 0.02, 0.05, 0.05], { at: [0, -0.055, -W / 2 + 0.1], color: OAK, visualOnly: true }),
        part.box([W + 0.02, 0.05, 0.05], { at: [0, -0.055, W / 2 - 0.1], color: OAK, visualOnly: true }),
        brace(-1), brace(1),
        // A rail across the back, between the posts.
        part.box([W - 0.07, 0.04, 0.04], { at: [0, 0.9, -0.03], color: OAK, visualOnly: true }),
        shoe(-1, 0.06), shoe(1, 0.06), shoe(-1, H + BEAM / 2), shoe(1, H + BEAM / 2),
        part.box([RAIL_X * 2 - 0.14, 0.04, 0.04], { at: [0, H + BEAM / 2, 0], color: OAK, visualOnly: true }),
        // A bracket out to the front from the right post, and on it a cheek plate behind the sheave.
        part.box([0.05, 0.05, sheave[2] - 0.05], { at: [post, sheave[1], (sheave[2] - 0.04) / 2], color: OAK, visualOnly: true }),
        part.box([sheave[0] + RS - 0.03 - post + 0.025, 0.1, 0.012], { at: [(sheave[0] + RS - 0.03 + post - 0.025) / 2, sheave[1], sheave[2] - 0.03], color: IRON, visualOnly: true }),
        part.cylinder(0.012, 0.06, { at: sheave, rot: [90, 0, 0], color: DARK, visualOnly: true }),
        part.cylinder(RS, 0.03, { at: sheave, rot: [90, 0, 0], color: '#e9b84a', visualOnly: true }),
        part.cylinder(RS * 0.45, 0.04, { at: sheave, rot: [90, 0, 0], color: '#c79a35', visualOnly: true }),
        // The cage's eye, on its stub on a bracket out from the roof beam, and the ballast, a block of iron at the back
        // standing on the slats.
        part.box([HOLE + 2 * BAR, 0.04, c(EYE_CAGE)[2] + COVER - BEAM / 2], { at: [c(EYE_CAGE)[0], H + BEAM - 0.02, (c(EYE_CAGE)[2] + COVER + BEAM / 2) / 2], color: IRON }),
        ...ringBolt(c(EYE_CAGE), H + BEAM),
        part.box([block, block, block], { at: [-0.22, slat + block / 2, -0.24], color: DARK, visualOnly: true }),
        // The winch's back plate, bolted to the right post.
        part.box([POST_X - XD + 0.12, 0.34, 0.02], { at: [(XD + POST_X) / 2 - XC - 0.02, YD - FY, 0.045], color: IRON, visualOnly: true }),
      ],
    });
    r.slide(r.room, cage, { at: [XC, FY, ZC], axis: [0, 1, 0], limits: [0, LIFT + OVER], friction: 120 });

    // The winch: a barrel with a heavy gear wheel behind it, turned by the crank in front.
    const drum = r.body({
      name: 'drum', at: [XD, YD, ZP], mass: DRUM, role: 'worked',
      parts: [
        part.cylinder(0.22, 0.03, { at: [0, 0, -0.075], rot: [90, 0, 0] }),
        part.gear(0.225, 0.032, 32, { at: [0, 0, -0.075], rot: [90, 0, 0], visualOnly: true }),
        part.cylinder(R, 0.1, { rot: [90, 0, 0], color: ROPE, visualOnly: true }),
        part.cylinder(R + 0.015, 0.01, { at: [0, 0, 0.055], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(R + 0.015, 0.01, { at: [0, 0, -0.055], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.022, 0.2, { at: [0, 0, 0.03], rot: [90, 0, 0], color: DARK, visualOnly: true }),
      ],
    });
    const winch = r.hinge(cage, drum, {
      at: [XD, YD, ZP], axis: [0, 0, -1], stops: Array.from({ length: STOPS + 1 }, (_, i) => (i * Math.PI) / 2),
      stiffness: 300, damping: 60, maxForce: TORQUE,
      handle: { name: 'winch', at: [0, 0, 0.13], normal: [0, 0, 1] },
    });

    // The hook: a clevis, two cast cheeks hanging either side of the eye from the tongue through it. The cable is
    // tied to the tongue, just above the hook's centre of mass, so the hook hangs steady from it. It goes down only
    // into an eye or onto its rack, so it never lies loose to be wound up into the sheave.
    const cheek = RING_T / 2 + GAP + 0.03; // from the ring's mid-plane to each cheek's centre
    const hook = r.body({
      name: 'hook', at: RACK, mass: HOOK, carry: true, seatsOnly: true, color: '#6b93c9', friction: 0.6, restitution: 0, angularDamping: 4,
      parts: [
        part.box([0.026, 0.026, 2 * cheek + 0.02], { color: IRON }),
        part.box([0.1, 0.1, 0.06], { at: [0, -0.03, cheek] }),
        part.box([0.1, 0.1, 0.06], { at: [0, -0.03, -cheek] }),
        part.box([0.05, 0.03, 2 * cheek + 0.06], { at: [0, -0.095, 0], visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [0, 0, cheek + 0.036], rot: [90, 0, 0], color: IRON, visualOnly: true }),
        part.cylinder(0.022, 0.012, { at: [0, 0, -cheek - 0.036], rot: [90, 0, 0], color: IRON, visualOnly: true }),
      ],
    });
    const seat = { accepts: [hook], attach: 'weld' as const, radius: 0.15 };
    r.seat({ name: 'rack', body: rightRail, at: RACK, holding: hook, ...seat });
    r.seat({ name: 'high eye', body: rightRail, at: EYE_HIGH, ...seat });
    r.seat({ name: 'low eye', body: rightRail, at: EYE_LOW, ...seat });
    r.seat({ name: 'cage eye', body: cage, at: EYE_CAGE, ...seat });

    r.cable({
      points: [[cage, [XO, YD, ZP]], [r.room, A_D], [r.room, A_S], [cage, S_IN], [cage, S_OUT], [hook, RACK]],
      length: LENGTH, drum: { joint: winch, radius: R },
    });

    // The loft: a deck on posts beside the shaft, its edge just clear of the right rail, with a rail along its
    // front that stops short of the shaft, and two crates waiting at the back.
    const lx0 = XC + RAIL_X + 0.07, lx1 = -0.2, lz0 = -3, lz1 = ZC + W / 2 + 0.15;
    const lw = lx1 - lx0, ld = lz1 - lz0, rail0 = 0.45; // the front rail starts this far from the shaft edge
    const crateFoot = LOFT + 0.002; // the crates stand a hair clear of the deck, so their feet draw cleanly on it
    r.body({
      at: [(lx0 + lx1) / 2, 0, (lz0 + lz1) / 2], fixed: true, color: '#b88a5a',
      parts: [
        part.box([lw, 0.08, ld], { at: [0, LOFT - 0.04, 0] }),
        part.box([lw + 0.02, 0.1, 0.06], { at: [0, LOFT - 0.13, ld / 2 - 0.03], color: OAK }),
        part.box([0.1, LOFT - 0.08, 0.1], { at: [lw / 2 - 0.08, (LOFT - 0.08) / 2, ld / 2 - 0.08], color: OAK }),
        part.box([0.1, LOFT - 0.08, 0.1], { at: [-lw / 2 + 0.08, (LOFT - 0.08) / 2, ld / 2 - 0.08], color: OAK }),
        part.box([0.05, 0.85, 0.05], { at: [lw / 2 - 0.05, LOFT + 0.425, ld / 2 - 0.05], color: OAK, visualOnly: true }),
        part.box([0.05, 0.85, 0.05], { at: [-lw / 2 + rail0, LOFT + 0.425, ld / 2 - 0.05], color: OAK, visualOnly: true }),
        part.box([lw - rail0, 0.05, 0.05], { at: [rail0 / 2, LOFT + 0.83, ld / 2 - 0.05], color: OAK, visualOnly: true }),
        part.box([lw - rail0, 0.04, 0.04], { at: [rail0 / 2, LOFT + 0.42, ld / 2 - 0.05], color: OAK, visualOnly: true }),
        part.box([0.5, 0.42, 0.45], { at: [lw / 2 - 0.35, crateFoot + 0.21, -ld / 2 + 0.35], color: '#d9a56b', visualOnly: true }),
        part.box([0.36, 0.3, 0.36], { at: [lw / 2 - 0.85, crateFoot + 0.15, -ld / 2 + 0.3], color: '#c48d55', visualOnly: true }),
      ],
    });

    r.goal(r.outline(cage, { at: [XC, LOFT, ZC] }));
  },
});
