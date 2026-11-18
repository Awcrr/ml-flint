//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Terminal board's quiz: a cell and two lamps on a shed wall, eight wires (two red and two black from the cell, two from
// each lamp) crossing down to a row of eight brass posts, and four brass links in a tray, each joining two neighbouring
// posts. The crux is tracing the wires: a lamp lights brightly only with one post joined to a red post and one to a black.
// The versions change which post each wire comes down on, so which two links light a lamp, which lamp, and which colours
// of wire a link at either end of the row joins all follow the version; the dull series loop and the short take three
// links or more, so only the goal question's witness touches the dull glow.

import { Sim } from '../../src/core/sim.ts';
import type { RoomDesc, SeatDef, SolutionStep } from '../../src/core/types.ts';
import { atStart, defineQuiz, play } from '../quiz.ts';

/** The brass posts, left to right as the player faces the board, by body id. */
const postsOf = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^post \d+$/.test(body.id)).map((body) => body.id)
    .sort((first, second) => sim.position(first)[0] - sim.position(second)[0]);

/** The links, as they lie in the tray. */
const linksOf = ({ sim }: { sim: Sim }): string[] =>
  sim.desc.bodies.filter((body) => /^link \d+$/.test(body.id)).map((body) => body.id).sort();

/** Which post, counted from 1 at the left, a gap follows: how many posts stand left of it. */
const leftPostOf = ({ sim, seat }: { sim: Sim; seat: SeatDef }): number =>
  postsOf({ sim }).filter((post) => sim.position(post)[0] < seat.at[0]).length;

/** The gap between a post (counted from 1 at the left) and the next one right of it. */
function gapAfter({ sim, post }: { sim: Sim; post: number }): SeatDef {
  const gap = sim.desc.seats.find((seat) => seat.accepts?.some((piece) => /^link \d+$/.test(piece)) && leftPostOf({ sim, seat }) === post);
  if (!gap) throw new Error(`no gap after post ${post}`);
  return gap;
}

/** How many gaps the row has: one fewer than its posts. */
const gapCount = ({ sim }: { sim: Sim }): number => postsOf({ sim }).length - 1;

/** A link from the tray laid in each of the gaps after these posts, in turn: two actions a link. */
const layLinks = ({ sim, posts }: { sim: Sim; posts: number[] }): SolutionStep[] => {
  const links = linksOf({ sim });
  return posts.flatMap((post, index) => [{ take: links[index] }, { put: links[index], at: gapAfter({ sim, post }).at }]);
};

/** The gaps holding a link now, by the post each follows, in order. */
const gapsWithLinks = ({ sim }: { sim: Sim }): number[] => {
  const links = new Set(linksOf({ sim }));
  return sim.desc.seats.filter((seat) => links.has(sim.seated(seat.id) ?? '')).map((seat) => leftPostOf({ sim, seat })).sort((first, second) => first - second);
};

type Side = 'left' | 'right';

/** The two lamps, by which side of the board they stand on as the player faces it. */
function lampsOf({ sim }: { sim: Sim }): { id: string; side: Side; litAt: number }[] {
  const bulbs = sim.desc.electric.devices.filter((device) => device.kind === 'bulb')
    .sort((first, second) => sim.position(first.id)[0] - sim.position(second.id)[0]);
  if (bulbs.length !== 2) throw new Error(`${bulbs.length} lamps`);
  return bulbs.map((bulb, index) => ({ id: bulb.id, side: index === 0 ? 'left' : 'right', litAt: bulb.litAt ?? 0.5 }));
}

/** How far a lamp's glow must be from its litAt, as a share of full, to be read: lit (its ring solid) at or above, dark
 * or dull below. A lone lamp across the cell glows at 0.94, two side by side at 0.88, two in one loop at 0.24. */
const GLOW_MARGIN = 0.15;

/** The lamps that count as lit now (their rings solid): glowing at least their litAt of full, by a margin either way. */
const litLamps = ({ sim }: { sim: Sim }): Side[] =>
  lampsOf({ sim }).filter((lamp) => {
    const glow = sim.glow(lamp.id);
    if (Math.abs(glow - lamp.litAt) < GLOW_MARGIN) throw new Error(`the ${lamp.side} lamp glows at ${glow.toFixed(2)}, too near its litAt to read`);
    return glow >= lamp.litAt;
  }).map((lamp) => lamp.side);

/**
 * Every way of laying two links, one in each of two gaps, that lights a lamp, played on a fresh room as first found:
 * the gaps (by the post each follows) and the lamps lit. Kept for each room built, since the reads ask it again.
 */
const lightingsKept = new WeakMap<RoomDesc, { posts: [number, number]; lit: Side[] }[]>();
function twoLinkLightings({ desc }: { desc: RoomDesc }): { posts: [number, number]; lit: Side[] }[] {
  const kept = lightingsKept.get(desc);
  if (kept) return kept;
  const found: { posts: [number, number]; lit: Side[] }[] = [];
  const gaps = gapCount({ sim: new Sim(desc) });
  for (let first = 1; first <= gaps; first++) {
    for (let second = first + 1; second <= gaps; second++) {
      const sim = atStart({ sim: new Sim(desc) });
      play({ sim, steps: layLinks({ sim, posts: [first, second] }) });
      const lit = litLamps({ sim });
      if (lit.length) found.push({ posts: [first, second], lit });
    }
  }
  lightingsKept.set(desc, found);
  return found;
}

/** The two links that light a lamp: the first way found, or the two leftmost gaps where none does, so the read finds no
 * lamp lit. */
const lightALamp = ({ sim }: { sim: Sim }): SolutionStep[] =>
  layLinks({ sim, posts: twoLinkLightings({ desc: sim.desc })[0]?.posts ?? [1, 2] });

type WireColour = 'red' | 'black' | 'white' | 'yellow' | 'green' | 'blue';

/** The name a player would give a wire's colour, like '#c8322b': black or white by how dark or pale and grey it is,
 * else by its hue, with wide gaps between the hues named; null where it is none of them plainly. */
function colourName({ hex }: { hex: string }): WireColour | null {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const brightest = Math.max(red, green, blue), dullest = Math.min(red, green, blue), chroma = brightest - dullest;
  if (brightest < 0.3) return 'black';
  if (dullest > 0.7 && chroma < 0.15) return 'white';
  if (chroma < 0.25) return null;
  const sixths = brightest === red ? ((green - blue) / chroma + 6) % 6 : brightest === green ? (blue - red) / chroma + 2 : (red - green) / chroma + 4;
  const hue = sixths * 60;
  if (hue < 20 || hue > 340) return 'red';
  if (hue > 35 && hue < 70) return 'yellow';
  if (hue > 90 && hue < 160) return 'green';
  if (hue > 190 && hue < 250) return 'blue';
  return null;
}

/** The colour of the wire that comes down on a post (counted from 1 at the left), as it looks; null where the post has
 * no wire or more than one. */
function wireOn({ sim, post }: { sim: Sim; post: number }): WireColour | null {
  const postId = postsOf({ sim })[post - 1];
  const wires = sim.desc.electric.wires.filter((wire) => wire.from.body === postId || wire.to.body === postId);
  return wires.length === 1 ? colourName({ hex: wires[0].color }) : null;
}

/** Which option a link laid in one gap left: the colours of the wires on the posts either side of the gap it lies in,
 * as the options pair them (either order), or -1 where it lies in no gap or the colours match none. */
function joinedOption({ sim, options }: { sim: Sim; options: [WireColour, WireColour][] }): number {
  const laid = gapsWithLinks({ sim });
  if (laid.length !== 1) return -1;
  const joined = [wireOn({ sim, post: laid[0] }), wireOn({ sim, post: laid[0] + 1 })];
  return options.findIndex(([one, other]) => (joined[0] === one && joined[1] === other) || (joined[0] === other && joined[1] === one));
}

/** The gaps the which-gaps question offers, by the post each follows, counted from the left: the three versions' pairs,
 * and the mirrors of v0's and v1's at the row's other end, so that the pairs lean to neither lamp's side. */
const GAP_PAIRS: [number, number][] = [[4, 7], [5, 7], [1, 6], [1, 3], [1, 4]];

/** Half the tray's width and depth (it is 30 by 19 cm), out from its middle: a link lying within both is in it. */
const TRAY_HALF_WIDTH = 0.15, TRAY_HALF_DEPTH = 0.095;

export default defineQuiz({
  room: 'terminal-board',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Two goals of lighting both lamps, together or in turn, so that a two-lamp board's usual goal picks out two
      // options, not one; never bright against dim, which school physics settles (both bright, side by side, is the
      // classic answer). The solve, both lit together, picks out the right one.
      options: [
        'Light both lamps, the two of them lit at once',
        'Light both lamps in turn, never the two of them at once',
        'Light the left lamp, leaving the right one dark',
        'Light the right lamp, leaving the left one dark',
      ],
      answer: 0,
      witness: 'The solve: the four links in the four gaps that give each lamp a red post and a black one, and both lamps glow brightly together (88% of full), their rings solid; balloons fall. The goal is "Light both lamps." Two links that light one lamp light it brightly, its ring solid, the other\'s pale, and the room not solved; the first loop through both (three links) glows dimly, 24% each, the rings pale and the room not solved.',
    },
    {
      id: 'links-where',
      kind: 'perception',
      text: 'Where do the brass links lie as you first face the board?',
      // In a tray or loose, at the right end or the left: each in two options, so that no shape of the options picks
      // one out.
      options: [
        'In a tray at the right end of the shelf',
        'In a tray at the left end of the shelf',
        'Loose at the right end of the shelf',
        'Loose at the left end of the shelf',
      ],
      answer: 0,
      witness: 'The first view, in every version: the links lie side by side in a small dark tray on the shelf along the board\'s foot, right of the eighth post.',
      check: {
        witness: [],
        read: ({ sim }) => {
          const postXs = postsOf({ sim }).map((post) => sim.position(post)[0]);
          const shelf = sim.position(postsOf({ sim })[0])[1];
          const tray = sim.position('tray');
          const links = linksOf({ sim }).map((link) => sim.position(link));
          if (links.some((at) => Math.abs(at[1] - shelf) > 0.1)) return -1;
          const inTray = (at: number[]): boolean =>
            Math.abs(at[0] - tray[0]) < TRAY_HALF_WIDTH && Math.abs(at[2] - tray[2]) < TRAY_HALF_DEPTH;
          const allInTray = links.every(inTray), noneInTray = !links.some(inTray);
          const allRight = links.every((at) => at[0] > Math.max(...postXs));
          const allLeft = links.every((at) => at[0] < Math.min(...postXs));
          if ((!allInTray && !noneInTray) || (!allRight && !allLeft)) return -1;
          return (allInTray ? 0 : 2) + (allRight ? 0 : 1);
        },
      },
    },
    {
      id: 'which-gaps',
      kind: 'hidden',
      text: 'Counting the posts from the left, which of these pairs of gaps lights a lamp when a link is laid in each?',
      options: [
        'Between posts 4 and 5, and between posts 7 and 8',
        'Between posts 5 and 6, and between posts 7 and 8',
        'Between posts 1 and 2, and between posts 6 and 7',
        'Between posts 1 and 2, and between posts 3 and 4',
        'Between posts 1 and 2, and between posts 4 and 5',
      ],
      answer: [1, 0, 2],
      witness: 'Two links laid, one in each of the gaps that give one lamp a red post and a black one (four actions): in v0 the gaps after posts 5 and 7 (yellow to red, blue to black) light the right lamp; in v1 those after 4 and 7 (yellow to black, blue to red) light the right lamp; in v2 those after 1 and 6 (green to red, white to black) light the left lamp. Of the 21 ways to lay two links, that is the only one that lights anything in its version, so each other option leaves both lamps dark. The last two pairs, after posts 1 and 3 and after posts 1 and 4, are v0\'s and v1\'s mirrored end for end, and light nothing in any version.',
      check: {
        witness: lightALamp,
        read: ({ sim }) => {
          if (!litLamps({ sim }).length) return -1;
          const laid = gapsWithLinks({ sim });
          const right = GAP_PAIRS.findIndex((pair) => pair.length === laid.length && pair.every((post, index) => post === laid[index]));
          if (right < 0) return -1;
          // No other option's gaps, laid on a room as first found, light a lamp.
          const lighting = twoLinkLightings({ desc: sim.desc });
          const otherLights = GAP_PAIRS.some((pair, index) => index !== right
            && lighting.some(({ posts }) => posts[0] === pair[0] && posts[1] === pair[1]));
          return otherLights ? -1 : right;
        },
      },
    },
    {
      id: 'two-links-lamp',
      kind: 'hidden',
      text: 'Which lamp can you light by laying two links?',
      options: ['The left lamp only', 'The right lamp only', 'Either lamp, but not both', 'Both lamps at once'],
      answer: [1, 1, 0],
      witness: 'Two links laid in the gaps that light a lamp (four actions; see which-gaps): the right lamp in v0 and v1, the left in v2, brightly. The other lamp has a wire on a post with no red or black post beside it (the white on post 4 in v0, the white on post 3 in v1, the yellow on post 3 in v2), so it takes three links at least, and every lamp needs both its posts joined, so two links never light both. The read tries all 21 two-link layouts to be sure only the one lamp ever lights.',
      check: {
        witness: lightALamp,
        read: ({ sim }) => {
          const lightings = twoLinkLightings({ desc: sim.desc });
          if (lightings.some((lighting) => lighting.lit.length === 2)) return 3;
          const litNow = litLamps({ sim });
          if (litNow.length !== 1) return -1;
          const sides = new Set(lightings.flatMap((lighting) => lighting.lit));
          if (sides.size === 2) return 2;
          return litNow[0] === 'left' ? 0 : 1;
        },
      },
    },
    {
      id: 'rightmost-gap',
      kind: 'intervention',
      text: 'If you lay a link between the two rightmost posts, which two wires does it join?',
      // The wires by their colours as they look on the posts, never by the lamp or the cell's end they come from, so that
      // a board laid out as expected (each lamp's wires below it) picks out no option.
      options: [
        'A blue wire and a black one',
        'A blue wire and a red one',
        'A white wire and a red one',
        'A white wire and a black one',
      ],
      answer: [0, 1, 2],
      witness: 'A link from the tray laid in the gap nearest it, between posts 7 and 8 (two actions; one of the two links that light the right lamp in v0 and v1): no lamp lights, and the wires coming down on the two posts are the right lamp\'s blue and a black one in v0, the right lamp\'s blue and a red one in v1, the left lamp\'s white and a red one in v2.',
      check: {
        witness: ({ sim }) => layLinks({ sim, posts: [gapCount({ sim })] }),
        read: ({ sim }) => joinedOption({ sim, options: [['blue', 'black'], ['blue', 'red'], ['white', 'red'], ['white', 'black']] }),
      },
    },
    {
      id: 'leftmost-gap',
      kind: 'intervention',
      text: 'If you lay a link between the two leftmost posts, which two wires does it join?',
      // As rightmost-gap's, by colour, each colour in two options, so that neither a lamp's side nor which wires look
      // alike picks one out.
      options: [
        'A red wire and a black one',
        'A red wire and a green one',
        'A white wire and a black one',
        'A white wire and a green one',
      ],
      answer: [0, 1, 1],
      witness: 'A link laid in the gap between posts 1 and 2 (two actions, the first link of v1\'s and v2\'s solutions): no lamp lights, and the wires on the two posts are a red one and a black one in v0, so the link joins the cell\'s two ends and shorts it, and a red one and the left lamp\'s green in v1 and v2.',
      check: {
        witness: ({ sim }) => layLinks({ sim, posts: [1] }),
        read: ({ sim }) => joinedOption({ sim, options: [['red', 'black'], ['red', 'green'], ['white', 'black'], ['white', 'green']] }),
      },
    },
  ],
});
