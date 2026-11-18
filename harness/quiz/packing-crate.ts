//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Packing crate's quiz: four wooden pieces stand on end on a bench, a yellow slab, a red bar, a teal L block and a
// purple fourth piece, beside a crate whose lid, on a clicked hinge of five stops, shuts only over pieces lying below
// its rim. The crux is that each fits only lying a way of its own: the slab flat on the floor, the rest on it, tipped
// over and turned by their outlines; as they stand they stick up, and the lid stops on them. The versions change the
// purple piece (a stepped block, a T, a long L) and with it the packing, so how high the purple piece lies tipped
// straight forward, and where the bar drops in the empty crate (by a side, or by the middle), follow the version.

import { eulerOf, quatAngle, quatAxisAngle, quatFromEuler, quatMul, type Vec3 } from '../../src/core/math.ts';
import { SQUARE_TURNS, tiltAxis } from '../../src/core/orient.ts';
import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { colourIn, paletteById } from '../../src/view/style.ts';
import { SEEN, atStart, bin, defineQuiz, turned } from '../quiz.ts';

/** The crate's inside as the room marks it (the zone its goal holds the pieces in): the middle of its floor, its rim's
 * height, and how far it reaches from its middle across (x) and along (z). */
function crateInside({ sim }: { sim: Sim }): { floor: Vec3; rim: number; reach: [number, number] } {
  const zone = sim.desc.zones.find((candidate) => candidate.id === 'crate inside');
  if (!zone) throw new Error('no zone crate inside');
  return {
    floor: [zone.at[0], zone.at[1] - zone.size[1] / 2, zone.at[2]],
    rim: zone.at[1] + zone.size[1] / 2,
    reach: [zone.size[0] / 2, zone.size[2] / 2],
  };
}

/** Whether a piece lies in the crate, between its walls and on or above its floor. */
function inCrate({ sim, piece }: { sim: Sim; piece: string }): boolean {
  if (sim.held() === piece) return false;
  const { floor, reach } = crateInside({ sim }), bounds = sim.bounds(piece), slack = 0.01;
  return bounds.min[1] > floor[1] - slack
    && bounds.min[0] > floor[0] - reach[0] - slack && bounds.max[0] < floor[0] + reach[0] + slack
    && bounds.min[2] > floor[2] - reach[1] - slack && bounds.max[2] < floor[2] + reach[1] + slack;
}

/** How far a piece lies off square to the room, in degrees: from the nearest of the 24 square turns. */
function offSquare({ sim, piece }: { sim: Sim; piece: string }): number {
  const rotation = sim.rotation(piece);
  return (Math.min(...SQUARE_TURNS.map((turn) => quatAngle(rotation, quatFromEuler(turn)))) * 180) / Math.PI;
}

/** The purple piece: the one piece to carry that is not the slab, the bar or the L block, which the versions change. */
function purplePiece({ sim }: { sim: Sim }): string {
  const others = sim.desc.bodies.filter((body) => body.carry && !['slab', 'bar', 'L block'].includes(body.id));
  if (others.length !== 1) throw new Error(`${others.length} pieces besides the slab, the bar and the L block`);
  return others[0].id;
}

/** A piece's turn once tilted forward a quarter from how it stands as first found, by a player facing as it starts:
 * along the room's -z, the crate's length running away from it, so that the piece, its top away, lies along the crate. */
function tiltedForward({ sim, piece }: { sim: Sim; piece: string }): Vec3 {
  return eulerOf({ turn: quatMul(quatAxisAngle(tiltAxis(0), Math.PI / 2), sim.rotation(piece)) });
}

/**
 * Which option the purple piece, taken and put tilted forward on the empty crate's floor (the put the witness's second
 * step), came to: its top well below the rim, level with it, above it, or lying askew. The stepped block lies 20 cm high
 * in a crate 31.5 deep, the T and the long L 30. Refused, its pale copy is drawn red resting on the floor where aimed,
 * turned as carried, as high as it lies turned so; so is it put down loose, aimed at the one spot along the crate where
 * a piece 58 cm long has room (2.5 cm either way of the middle). Put, its top 6 cm or more under the rim, within 6 cm
 * under or 2 cm over it, or higher; or, under the rim, lying 10 degrees or more off square.
 */
function purpleTop({ sim, refused }: { sim: Sim; refused: number[] }): number {
  const piece = purplePiece({ sim }), { floor, rim } = crateInside({ sim }), put = 1;
  if (refused.some((step) => step !== put)) return -1;
  let top: number;
  if (refused.includes(put)) {
    const box = sim.carriedBounds(sim.carriedRotation());
    if (sim.held() !== piece || !box) return -1;
    top = floor[1] + (box.max[1] - box.min[1]);
  } else {
    if (!inCrate({ sim, piece })) return -1;
    top = sim.bounds(piece).max[1];
    if (top < rim && offSquare({ sim, piece }) >= 10) return 3;
  }
  return bin({ value: top - rim, edges: [-0.06, 0.02] });
}

/**
 * Where the red bar lies, laid along the empty crate aimed `aimed` right of its middle (the witness's put): against the
 * right-hand side (within 3 cm of it), against the left, where aimed (within SEEN of it), or nearer the middle than
 * that by SEEN or more. A place for it in the crate catches it within 12 cm and sets it there: beside a side wall where
 * the bar lies by the side in the version's packing (16 cm right of the middle, 1 cm off the wall), 5 cm from the
 * middle where it lies under the long L block's arm.
 */
function barPlace({ sim, aimed }: { sim: Sim; aimed: number }): number {
  if (!inCrate({ sim, piece: 'bar' })) return -1;
  const { floor, reach } = crateInside({ sim }), bounds = sim.bounds('bar');
  if (bounds.max[2] - bounds.min[2] < 0.4) return -1;
  const off = (bounds.min[0] + bounds.max[0]) / 2 - floor[0];
  if (floor[0] + reach[0] - bounds.max[0] < 0.03) return 0;
  if (bounds.min[0] - (floor[0] - reach[0]) < 0.03) return 1;
  if (Math.abs(off - aimed) < SEEN.metres) return 3;
  return Math.abs(off) < aimed - SEEN.metres ? 2 : -1;
}

/** How far the lid has swung from open toward shut, as a share of the way, read from where it lies, not from its joint:
 * its own frame is shut and it is built standing open its hinge's full travel, so its turn about its hinge (along z)
 * from unturned is how far open it stands. Below 0 is further open than it starts, whichever way the handle counts. */
function lidShare({ sim }: { sim: Sim }): number {
  const joint = sim.desc.joints.find((candidate) => candidate.id === sim.handle('lid').joint);
  if (!joint?.stops) throw new Error('the lid has no stops');
  const travel = ((Math.max(...joint.stops) - Math.min(...joint.stops)) * 180) / Math.PI;
  return 1 - Math.abs(turned({ sim, body: 'lid', axis: [0, 0, 1] })) / travel;
}

/** How far the lid leans in over the crate from upright, in degrees, read from where it lies as lidShare is: its turn
 * about its hinge (along z) from its own frame, shut, is how far it stands from shut. Below 0 it leans out, away from
 * the crate, as it is built standing open (10 degrees out). */
function lidLean({ sim }: { sim: Sim }): number {
  return 90 - Math.abs(turned({ sim, body: 'lid', axis: [0, 0, 1] }));
}

/** The furthest the lid swings toward shut over one click on it by the handle's way (times +1), as a share of the way,
 * on a fresh room watched step by step for 4 s: a lid that swung down and back rests where it began, which a witness
 * played through to rest cannot tell from one that never moved. */
function lidSwing({ desc }: { desc: RoomDesc }): number {
  const sim = atStart({ sim: new Sim(desc) });
  if (!sim.click(sim.handle('lid').id, 1, 1).ok) return 0;
  const clickedAt = sim.time;
  let most = 0;
  while (sim.time - clickedAt < 4) {
    sim.step();
    most = Math.max(most, lidShare({ sim }));
  }
  return most;
}

/** The hue of a colour like '#e8c552', in degrees. */
function hueOf({ color }: { color: string }): number {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255);
  const most = Math.max(red, green, blue), least = Math.min(red, green, blue), spread = most - least;
  if (spread === 0) return 0;
  const sector = most === red ? (green - blue) / spread : most === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  return (sector * 60 + 360) % 360;
}

export default defineQuiz({
  room: 'packing-crate',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option packs every piece, and two shut the lid, since the lid's click is asked too: "pack everything,
      // then close the lid" is a crate's usual goal, with the lid questions behind it, and would stand out against
      // options that leave a piece out, stand them on end or stack them on the lid. They differ in how the lid ends,
      // which the solve shows. None says how the pieces lie, which other questions ask.
      options: [
        'Pack every piece into the crate, then shut its lid',
        'Pack every piece into the crate, then shut and reopen its lid',
        'Pack every piece into the crate, leaving its lid open',
      ],
      answer: 0,
      witness: 'The solve: balloons fall when the last piece lies below the rim and the lid comes down shut over all four, so the lid is to end shut, not opened again; with every piece in and the lid left open, nothing happens. The goal is "Pack all four pieces into the crate and shut its lid."',
    },
    {
      id: 'far-piece-colour',
      kind: 'perception',
      text: 'What colour is the piece standing at the far end of the bench?',
      options: ['Yellow', 'Red', 'Purple', 'Green'],
      answer: 0,
      witness: 'The first view, in every version: the bench along the left, the purple piece nearest, then the teal L block, the red bar and, at the far end, the yellow slab standing on edge.',
      check: {
        witness: [],
        read: ({ sim }) => {
          // The far end is along the room's -z, the way the player first faces.
          const pieces = sim.desc.bodies.filter((body) => body.carry);
          const far = pieces.reduce((best, body) => (sim.position(body.id)[2] < sim.position(best.id)[2] ? body : best));
          const colour = far.parts[0].color;
          if (colour === undefined) return -1;
          const hue = hueOf({ color: colourIn({ palette: paletteById(sim.desc.palette), colour }) });
          if (hue >= 35 && hue < 65) return 0;
          if (hue >= 340 || hue < 10) return 1;
          if (hue >= 240 && hue < 300) return 2;
          return hue >= 90 && hue < 180 ? 3 : -1;
        },
      },
    },
    {
      id: 'lid-click',
      kind: 'wiring',
      text: 'If you click the crate\'s open lid once, swinging it toward shut, what does it do?',
      // Two options stop where the click leaves the lid, at upright or past it, and two go all the way down, so that a
      // lid that moves by steps (the stress on "once", and the bar question's "as far as it will go") picks no one
      // option: those point to a lid that stays wherever a click leaves it, which would pick out an option alone in
      // staying part way.
      options: [
        'It swings all the way down, shut on the crate',
        'It swings to lean over the crate, and stays',
        'It swings to stand straight up, and stays',
        'It swings all the way down, then back open',
      ],
      answer: 1,
      witness: 'Click the lid once toward shut (one action): it swings 25 of its 100 degrees, from leaning out 10 degrees past upright to leaning 15 in over the crate, to the first of its five stops, and stays there; four clicks shut the empty crate. Its top hardly drops, so the read tells the options by the lid\'s lean from upright (within 5 degrees is upright), from where it lies (its turn about its hinge, its own frame shut), not its joint; worked the other way from the start it is refused, at the end of its travel. From the spawn its spots move toward the eye as it swings toward shut, so a push anywhere on it works it the other way, refused, and a pull toward shut.',
      check: {
        witness: [{ click: 'lid', times: 1 }],
        read: ({ sim }) => {
          const share = lidShare({ sim }), lean = lidLean({ sim });
          if (share >= 0.97) return 0;
          if (lean >= SEEN.degrees) return 1;
          if (lean > -SEEN.degrees) return 2;
          // Further open than it starts: the witness worked the lid the other way from the one the question names.
          if (share <= -0.05) return -1;
          // Back where it began at rest: whether it swung shut on the way, or never moved, or only part way (no option).
          return lidSwing({ desc: sim.desc }) >= 0.97 ? 3 : -1;
        },
      },
    },
    {
      id: 'bar-on-end-lid',
      kind: 'intervention',
      text: 'If you stand the red bar on end in the middle of the empty crate, then swing the lid down as far as it will go, what becomes of the bar?',
      options: [
        'It stays standing, the lid resting on its top',
        'It is pushed over to lean on the crate\'s side',
        'It is laid flat in the crate, and the lid shuts',
        'It is knocked out of the crate onto the floor',
      ],
      answer: 1,
      witness: 'Take the bar, set it down in the middle of the crate as carried, on end, 26.5 cm above the rim, and click the lid four stops toward shut (three actions; open at the end of its travel, it goes no other way, and the read finds it shut by where it lies): the lid, swinging over from its hinge on the right, meets the bar\'s top and pushes it over some 43 degrees to lean on the crate\'s left side, still 18 cm proud, and rests on it three stops of four down. Stood 10 cm or more left of the middle, the bar stays standing and the lid rests on its top two stops down.',
      check: {
        witness: ({ sim }) => [{ take: 'bar' }, { put: 'bar', at: crateInside({ sim }).floor }, { click: 'lid', times: 4 }],
        read: ({ sim, motion }) => {
          // Leaning, the bar's top reaches out over the side, so only its foot tells whether it is still in the crate.
          const { floor, rim } = crateInside({ sim }), bar = sim.bounds('bar');
          if (bar.min[1] < floor[1] - 0.03) return 3;
          const shut = lidShare({ sim }) >= 0.97, lean = motion.get('bar')!.degrees, proud = bar.max[1] > rim;
          if (shut) return proud ? -1 : 2;
          if (lean >= 20 && proud) return 1;
          return lean < SEEN.degrees ? 0 : -1;
        },
      },
    },
    {
      id: 'purple-tilted-empty',
      kind: 'intervention',
      text: 'If you tilt the purple piece forward to lie along the empty crate, and set it in, where does its top come?',
      options: [
        'Well below the crate\'s rim',
        'Level with the crate\'s rim',
        'Above the crate\'s rim',
        'Below the rim, but tipped askew',
      ],
      answer: [0, 1, 1],
      witness: 'Take the purple piece, tilt it forward a quarter (one Shift tilt) facing along the crate, as the player starts, and set it in the empty crate (two actions as the room counts them, three with the tilt). The stepped block (v0) stands 30 cm across and 20 along the bench, so it lies 20 cm high and drops into its place on the floor, its top 11.5 cm under the rim. The T (v1) and the long L (v2) stand 20 across and 30 along, so they lie 30 cm high, their tops 1.5 cm under the rim: no place takes them so, and their pale copy shows red there, level with the rim (or, aimed within 2.5 cm of the middle along the crate, they go in loose, as high). Tilted back instead, the same.',
      check: {
        tolerant: true,
        witness: ({ sim }): SolutionStep[] => {
          const piece = purplePiece({ sim });
          return [{ take: piece }, { put: piece, at: crateInside({ sim }).floor, rot: tiltedForward({ sim, piece }) }];
        },
        read: purpleTop,
      },
    },
    {
      id: 'bar-along',
      kind: 'hidden',
      text: 'If you lay the red bar along the empty crate, midway between its middle and one side, where does it lie?',
      options: [
        'Against that side of the crate',
        'Against the crate\'s other side',
        'Close beside the crate\'s middle',
        'Just where you set it down',
      ],
      answer: [0, 0, 2],
      witness: 'Take the bar, tilt it forward to lie along the crate and set it in the empty crate 11 cm right of its middle (two actions as the room counts them, three with the tilt). Its pale copy drops into the nearest place a packing of the version has for it, within 12 cm: with the stepped block or the T (v0, v1) the bar lies by a side, 16 cm out, so it moves 5 cm out against that side wall; with the long L (v2) it lies under the long L\'s arm, 5 cm out, so it moves 6 cm in to lie beside the middle. The same left of the middle, tilted back, or aimed up to 10 cm along the crate from its middle; aimed further out, 14 to 16 cm, the same level with the middle along it. Aimed nearer the middle the answers blur: at 6 cm out the bar in v2 lies where set, and in v0 and v1, off the middle along, it is refused.',
      check: {
        witness: ({ sim }): SolutionStep[] => {
          const { floor, reach } = crateInside({ sim });
          return [{ take: 'bar' }, { put: 'bar', at: [floor[0] + reach[0] / 2, floor[1], floor[2]], rot: tiltedForward({ sim, piece: 'bar' }) }];
        },
        read: ({ sim }) => barPlace({ sim, aimed: crateInside({ sim }).reach[0] / 2 }),
      },
    },
    {
      id: 'bar-across',
      kind: 'hidden',
      text: 'What happens if you set the red bar in the empty crate lying across it, from side to side?',
      options: [
        'It is refused, and stays in your hand',
        'It lies across the floor, below the rim',
        'It lies tilted, one end propped on a side',
        'It turns itself to lie along the crate',
      ],
      answer: 0,
      witness: 'Take the bar, lay it across the crate (rolled a quarter facing along it, or tilted forward facing the crate\'s side) and set it in (two actions): the bar is 58 cm long and the crate 44 cm across inside, so its pale copy shows red and the put is refused, the bar still in hand. A place in the crate turns a piece only within 40 degrees of a way it fits.',
      check: {
        tolerant: true,
        // Laid across: its length (its own z) along the room's x.
        witness: ({ sim }) => [{ take: 'bar' }, { put: 'bar', at: crateInside({ sim }).floor, rot: [0, 90, 0] }],
        read: ({ sim, refused }) => {
          if (refused.includes(1) && sim.held() === 'bar') return 0;
          if (refused.length || !inCrate({ sim, piece: 'bar' })) return -1;
          const bounds = sim.bounds('bar');
          const along = bounds.max[2] - bounds.min[2], across = bounds.max[0] - bounds.min[0], high = bounds.max[1] - bounds.min[1];
          if (along > 0.4) return 3;
          if (high > 0.15) return 2;
          return across > 0.4 && bounds.max[1] < crateInside({ sim }).rim ? 1 : -1;
        },
      },
    },
  ],
});
