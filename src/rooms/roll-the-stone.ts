//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Stone slab and ram: push a stone slab onto its outline on two wooden rollers, which creep back under it as it goes.
//
// The slab is far too heavy to carry and grips the floor: the ram behind it stalls against it while it sits on
// the floor, on its posts, or drags one end. It starts held up on two flat posts that rise together out of slots
// in the floor, high enough to set the two rollers under it, and seven chalk lines cross the floor from under its
// nose back, 20 cm apart from 5 cm behind the nose. Drop the posts and the slab settles on whatever is under it; then
// the ram can roll it. But a roller under a load travels only half as far as the load, so over the run both rollers
// slip back under the slab by half the run. The slab stays level only while there is a roller either side of its
// middle, so the front roller must start more than half the run ahead of the middle, and the rear one behind the
// middle and more than half the run inside the tail: the front one as far forward as it will go, the rear one just
// behind the middle, both well forward of where looks natural.
//
// In v0 the slab is 1.2 m long and runs 0.9 m, so both rollers slip 0.45 m back.
// Set evenly (second and fifth lines), the rear roller rolls out behind just as the front one comes under the middle,
// and after 0.7 m the slab tips onto its nose and the ram stalls. Set near the ends, the rear one rolls out after 0.3 m
// and the tail drops; set both behind the middle, or both in front of it, the slab tips at once. Only the first line
// (at the very nose) and the fourth (just behind the middle) keep one roller either side of the slab's middle for the
// whole run. The posts, 15.5 cm in from the nose and 4.5 cm in from the tail, stand clear of every line, so a roller
// can be set down on any line from the side. Each line has a place for a roller under the slab's middle, so one put
// near a line goes onto it: the run allows a roller only about 2 cm off its line along it (in v0, 4 cm toward the nose
// fails it), and rollers set down from almost 4 m come to rest 1 to 5 cm off theirs. The places are on all seven
// lines in every variant, and so say nothing of which line. The outline holds the slab to 2 degrees, not 6 (see the
// end), and the seventh line lies on the floor just behind v0's tail (see below).
//
// Variants: the slab's length and its run change, and with them where the rear roller goes. The lines, the rollers, the
// ram and the goal are the same in all three:
//   v0  slab 1.2 m,  run 0.9 m,  front post 15.5 cm in   rear roller on the fourth line
//   v1  slab 1.96 m, run 1.62 m, front post 16 cm in     rear roller on the sixth line
//   v2  slab 0.76 m, run 0.42 m, front post 16 cm in     rear roller on the third line
// In each the front roller goes on the first line, ahead of the front post, and the rear one on the first line behind
// the middle (0.6 m back in v0, 0.98 m in v1, 0.38 m in v2). Each slab is sized as v0's: half its run (0.45,
// 0.81, 0.21 m) leaves the front roller 10 to 12 cm short of the middle and the rear one 10 cm inside the tail. The
// trap stands in each. Set near the ends, in v1 the rear roller on the seventh line, the last, rolls out after 1.42 m
// and the tail drops, and in v2 the one on the fourth, the last under it, rolls out after 0.22 m. Set evenly, the
// front roller lands behind the front post and tips the slab onto its nose before the end, and in v1 and v2 the rear
// one rolls out as well. In v1 a rear roller on the fourth line, where v0's goes, leaves the tail to drop at once, and
// one on the fifth drops it too unless the front roller sits out past the nose and the ram is run out while the posts
// are still sinking.
//
// Each front post stands where a front roller would have to start to end the run right under the middle: 15.5 cm in for
// v0's 0.45 m of creep, 16 cm in for v1's and v2's (0.17 + 0.81 = 0.98 m, 0.17 + 0.21 = 0.38 m). Ahead of it the front
// roller ends at least 7 cm short of the middle; behind it, at least 6.5 cm past it, and the slab tips onto its nose. A
// front roller ending under the middle can carry the slab on its own while the ram's plate holds up the tail by
// friction: with a front post under the nose, a rear roller that rolls out in the last 20 cm of the run (the last line
// under the slab, the trap) still lets a slab balanced on its front roller reach its outline if the ram is clicked out
// quickly, and two rollers both ahead of v2's middle could carry the slab level through its outline for a second on the
// way to tipping. The posts stand where they do so that those front placements cannot be made.
//
// No variant's answer opens another, under any timing of the push, nor with the posts lifted after it, and no one
// placement opens two variants. With the front roller anywhere it can be set ahead of its post (up to 8 cm back from
// the nose, or out past it), the rear one opens v0 from 49 cm back to 78 cm, v1 from 84 cm to 120 cm, and v2 from 32 cm
// to 47 cm, where its rear post refuses it. With the front roller on the first line and the ram worked once the posts
// are down, the windows start at 62, 94 and 40 cm; running the ram out while the posts are still sinking lets the plate
// catch the tail before it drops and stretches each one toward the nose. At the edges of a window the door can open
// with the slab level and the slab tip afterwards: a rear roller rolling out at the very end drops the tail once the
// door has opened, and pushed early, a front roller left standing on the floor while the slab rode nose-up on the rear
// one ends under the middle. The windows stay apart: v2's rear post refuses every placement from 47.5 cm, and nothing
// from 79 to 83 cm opens v0 or v1, with the front roller anywhere it can be set and the ram clicked at any pace. With
// v1 a 1.56 m slab, its rear roller on the fifth line, the plate would stretch its window to 68 cm, into v0's, and a
// rear roller between the fourth and fifth lines, the ram clicked out quickly, would open both; so v1's slab is long
// enough that its rear roller goes on the sixth line, two from v0's, and its window starts beyond v0's. v0's fourth
// line is 19 cm short of anything that opens v1 and rolls out in v2; v1's sixth lies 27 cm beyond v0's window and
// behind v2's tail; v2's third is 4 cm short of v0's window and leaves v1's tail to drop. The seventh line keeps v1's
// answer off the last line: with six, v1's would be the first and last lines, where "near the ends" puts the rollers
// and where v0 sets its trap. A player tells the variants apart by looking: the slab's length, how far ahead its
// outline lies, and which lines lie under it; or by trying, cheaply: the slab dropped onto the rollers stands only
// with the rear one behind its middle.
//
// In every variant, then, the front roller goes as far forward as it fits and the rear one on the first line behind the
// middle. Any slab on this machine asks that (a front roller is never worse for being further forward, a rear one never
// worse for being nearer the middle), so a player who has understood the creep finds the answer in any variant by
// finding the middle; what the variants change is where the middle stands and so which line takes the rear roller, and
// the lines that answer one variant fail in the others. A sill on the floor ahead of the slab, which the front roller
// would have to stop short of after half the run, would not make the half run itself the answer, since a slab riding
// nose-up on its rear roller while the ram drags its tail leaves the front roller standing, so it travels less than
// half the run, and v0's answer opens that variant. Nor would a free wheel on the ram's head, so that the plate could
// not hold the tail up, keep the windows from stretching, since the ram can also drag a slab already down on its tail
// until the rear roller comes under the middle, and with the wheel it does so even with the posts down first.
//
// Each slab weighs 50 kg a metre, and its ram pushes with at most as many newtons as the slab weighs kilograms, so each
// stalls as v0's does. The ram's stops stay 10 cm apart and its last one puts the slab on its outline: v1's and v2's
// plates start 8 cm behind the slab, and the housing and beam are as much longer or shorter than v0's as the stroke.
// v1's slab starts with its nose 15 cm further on than the others', so its longer ram fits in the room. v2's rear post
// stands between the third and fourth lines. Every post stands clear of every line.
//
// Each outline holds its slab to 2 degrees, not the usual 6. A rear roller on the line just past its window (v0's
// fifth) rolls out so near the end that the ram drags the slab on, tail down, to within 2 to 6 cm of its outline;
// lifting the posts then raises the tail through level, slowly, and at 6 degrees the slab stays level enough for a
// second on the way to tipping onto its nose to open the door: rollers on the first and fifth lines, the ram run out
// and the posts lifted, would open v0. At 2 degrees the slab passes level in under a second. Each answer leaves its
// slab within 0.8 degrees of level, v1's long one within 1.25 when the ram is run out early, and opens at any pace of
// the ram, with either roller 2 cm off.

import { defineRoom, part } from '../core/builder.ts';
import type { PartDef, SolutionStep } from '../core/types.ts';
import { trig } from '../core/exact-math.ts';

const Z = -0.6; // the line the slab runs along
const HIGH = 0.3, WIDE = 0.6; // the slab's height and width; its length changes
const LIFT = 0.18; // the posts hold the slab's underside this high
const R = 0.06; // roller radius
const ROLL_LEN = 0.7;
const SIDES = 32;
const LINES = [0.05, 0.25, 0.45, 0.65, 0.85, 1.05, 1.25]; // chalk lines, back from the slab's nose
const SINK = LIFT + 0.003; // the posts go down until their tops are just under the floor
const STEP = 0.1; // the ram's stops
const PLATE_LOW = 0.14, PLATE_HIGH = 0.52; // the plate clears a roller that has rolled out under it
const RAM_Y = 0.32;
const ANGLE = 2; // how far the outline lets the slab tilt, in degrees

interface Variant {
  /** The slab's length. */
  len: number;
  /** From its start to its outline. */
  run: number;
  /** How far behind the slab the ram's plate starts: its last stop puts the slab on its outline. */
  gap: number;
  /** The posts, back from the nose. */
  posts: [number, number];
  /** Where the two rollers go in the answer, back from the nose. */
  answer: [number, number];
  /** Where the slab's nose starts (x); it travels towards +x. */
  nose: number;
}
const VARIANTS: Variant[] = [
  { len: 1.2, run: 0.9, gap: 0.1, posts: [0.155, 1.155], answer: [LINES[0], LINES[3]], nose: 0.75 },
  { len: 1.96, run: 1.62, gap: 0.08, posts: [0.16, 1.915], answer: [LINES[0], LINES[5]], nose: 0.9 },
  { len: 0.76, run: 0.42, gap: 0.08, posts: [0.16, 0.55], answer: [LINES[0], LINES[2]], nose: 0.75 },
];

export default defineRoom<Variant>({
  id: 'roll-the-stone',
  number: 35,
  title: 'Stone slab and ram',
  group: 'Building and stacking',
  abilities: ['quantitative-reasoning'],
  goal: 'Push the stone slab onto its outline.',
  notes: 'The ram pushes gently: the stone grips the floor and the posts. The two posts rise and fall together. The rollers can be carried.',
  palette: 'sherbet',
  size: [7.5, 3, 6.5],
  spawn: { at: [1.7, 1.3], look: [0.1, 0.22, Z] },
  variants: VARIANTS,
  solution: (v): SolutionStep[] => [
    { take: 'left roller' },
    { put: 'left roller', at: [v.nose - v.answer[0], 0, Z] },
    { take: 'right roller' },
    { put: 'right roller', at: [v.nose - v.answer[1], 0, Z] },
    { click: 'posts', times: 1 },
    { click: 'ram', times: Math.round((v.run + v.gap) / STEP) },
  ],
  build(r, v) {
    const LEN = v.len, RUN = v.run, POSTS = v.posts, NOSE = v.nose;
    const tail = NOSE - LEN;

    // Chalk lines across the floor from under the slab's nose back (in v0 the last lies just behind its tail, in v2 the
    // last three), and the slots the posts sink into, drawn no wider than leaves every line showing.
    const marks: PartDef[] = LINES.map((l) => part.box([0.018, 0.002, WIDE + 0.5], { at: [NOSE - l, 0.001, Z], color: '#fbf7f2', visualOnly: true }));
    for (const p of POSTS) {
      const clearance = Math.min(...LINES.map((l) => Math.abs(l - p))) - 0.01;
      const slotWidth = Math.min(0.075, 2 * clearance);
      marks.push(part.box([slotWidth, 0.003, 1.08], { at: [NOSE - p, 0.0015, Z], color: '#8a6a60', visualOnly: true }));
    }
    r.body({ name: 'floor marks', at: [0, 0, 0], fixed: true, parts: marks });

    // The posts: two flat bearers joined under the floor, worked together by one lift.
    const postH = 0.3;
    const postsAt: [number, number, number] = [NOSE - (POSTS[0] + POSTS[1]) / 2, LIFT - postH / 2, Z];
    const posts = r.body({
      name: 'posts', at: postsAt, mass: 6, role: 'worked', friction: 0.9,
      parts: POSTS.map((p) => part.box([0.03, postH, 1.0], { at: [NOSE - p - postsAt[0], 0, 0] })),
    });
    r.slide(r.room, posts, {
      at: postsAt, axis: [0, 1, 0], stops: [0, -SINK], stiffness: 300000, damping: 250000, maxForce: 1400,
      handle: { name: 'posts', at: [NOSE - POSTS[0] - postsAt[0], postH / 2, 0.4], along: [0, 0, 1], look: 'lift' },
    });

    // The stone slab, as heavy for its length as v0's.
    const slab = r.box({
      name: 'slab', at: [NOSE - LEN / 2, LIFT + HIGH / 2, Z], size: [LEN, HIGH, WIDE], mass: 60 * (LEN / 1.2), friction: 1.0,
      linearDamping: 3, angularDamping: 1, color: '#b9b3ad',
    });

    // The ram: a housing on the floor behind the slab, a beam sliding out of it, a plate on the beam's end. Its last
    // stop puts the slab on its outline; the housing and beam are as much longer or shorter than v0's as its stroke,
    // and it pushes as hard for its slab's weight.
    const plateX = tail - v.gap;
    const clicks = Math.round((RUN + v.gap) / STEP);
    const extraStroke = (clicks - 10) * STEP;
    const housing = r.body({
      at: [plateX - 1.0 - extraStroke / 2, 0, Z], fixed: true,
      parts: [
        part.box([1.1 + extraStroke, 0.44, 0.3], { at: [-0.15, 0.22, 0] }),
        part.box([1.3 + extraStroke, 0.04, 0.5], { at: [-0.15, 0.02, 0] }),
      ],
    });
    const ram = r.body({
      name: 'ram', at: [plateX, RAM_Y, Z], mass: 4, role: 'worked', friction: 0.6,
      parts: [
        part.box([0.05, PLATE_HIGH - PLATE_LOW, 0.42], { at: [-0.025, (PLATE_LOW + PLATE_HIGH) / 2 - RAM_Y, 0] }),
        part.box([1.6 + extraStroke, 0.12, 0.12], { at: [-0.05 - (1.6 + extraStroke) / 2, 0, 0] }),
      ],
    });
    r.slide(housing, ram, {
      at: [plateX, RAM_Y, Z], axis: [1, 0, 0], stops: Array.from({ length: clicks + 1 }, (_, i) => i * STEP),
      stiffness: 2500, damping: 700, maxForce: 60 * (LEN / 1.2),
      handle: { name: 'ram', at: [-0.025, PLATE_HIGH - RAM_Y, 0], look: 'slide' },
    });

    // The rollers, lying by the wall.
    // Each is a many-sided prism, drawn as a round log: a true cylinder in the physics engine rolls off by itself.
    const corner = R / trig.cos(Math.PI / SIDES);
    const prism: [number, number, number][] = [];
    for (let i = 0; i < SIDES; i++) {
      const a = ((i + 0.5) / SIDES) * 2 * Math.PI;
      for (const z of [-ROLL_LEN / 2, ROLL_LEN / 2]) prism.push([corner * trig.sin(a), -corner * trig.cos(a), z]);
    }
    const roller = (name: string, x: number) => r.body({
      name, at: [x, R, -2.6], mass: 2, carry: true, friction: 0.8, color: '#c99a5e', linearDamping: 0.2, angularDamping: 0.2,
      parts: [part.hull(prism), part.cylinder(corner + 0.0006, ROLL_LEN + 0.001, { rot: [90, 0, 0], visualOnly: true })],
    });
    const rollers = [roller('left roller', -1.5), roller('right roller', -1.1)];
    // A place on every chalk line under the slab's middle, so a roller put near a line goes onto it (see the header).
    LINES.forEach((l, i) => r.seat({ name: `line ${i + 1}`, at: [NOSE - l, R + 0.001, Z], radius: 0.1, accepts: rollers }));

    r.goal(r.outline(slab, { at: [NOSE + RUN - LEN / 2, 2 * R + HIGH / 2 - 0.005, Z], angle: ANGLE }));
  },
});
