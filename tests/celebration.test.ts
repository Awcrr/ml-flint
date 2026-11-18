//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The celebration once a room is solved: the robot's dances, hoorays and endings, the room it needs for each, and
// bursting the balloons. How it all looks is checked by eye, frame by frame in a headless browser; these check what
// can go wrong unseen: a dance, a hooray or an ending, in any combination, that ends somewhere other than where the bow
// ends or sinks through the floor, one played where it would go through the machine or roll off what the robot stands
// on, a deck that deals one twice before another once, and a click that bursts a balloon it cannot see.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { initPhysics } from '../src/core/sim.ts';
import { buildView } from '../src/view/scene.ts';
import { buildBalloons } from '../src/view/balloons.ts';
import { DANCES, ENDINGS, HOORAYS, buildFigure, celebratedAs, dealAfter, stillAt, tryOrder, waveAt, type Dance, type Ending, type Help, type Hooray, type Stance } from '../src/view/figure.ts';
import { paletteById } from '../src/view/style.ts';

beforeAll(async () => {
  await initPhysics();
});

const unaided: Help = { hints: 0, watched: false }, hinted: Help = { hints: 1, watched: false }, watched: Help = { hints: 0, watched: true };
const toon = (colour: string) => new THREE.MeshToonMaterial({ color: colour });
/** Which way it turns to face the camera: from looking along −z (yaw 0), a little round to its left. */
const face = 0.3;
const standing = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, carrying: false };

/** The robot's spheres through a celebration, `step` seconds apart, from the solve to `until`. */
function danced({ dance = 'bow', hooray, ending, help = unaided, until, step = 1 / 60 }: { dance?: Dance; hooray?: Hooray; ending?: Ending; help?: Help; until: number; step?: number }) {
  const figure = buildFigure(toon);
  const frames: { t: number; spheres: { at: THREE.Vector3; r: number }[] }[] = [];
  for (let t = 0; t <= until + 1e-9; t += step) {
    const stance: Stance = { ...standing, cheer: { t, face, help, dance, hooray, ending } };
    figure.pose(stance, t === 0 ? 0 : step);
    frames.push({ t, spheres: figure.spheres() });
  }
  return frames;
}

const room = (b: (r: Builder) => void) => build(defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette: 'meadow', size: [6, 3, 6],
  spawn: { at: [0, 0], look: [0, 1, -2] }, build: b,
}));

describe('the dances', () => {
  it('each wave at the same time, so the card comes up 5 s in, as the bow\'s always did', () => {
    for (const dance of DANCES) expect(waveAt({ help: unaided, dance })).toBe(4.75);
    // With help, whatever the dance would have been, the cut-down celebration.
    for (const dance of DANCES) {
      expect(waveAt({ help: { hints: 2, watched: false }, dance })).toBe(2.5);
      expect(waveAt({ help: { hints: 0, watched: true }, dance })).toBe(1.75);
    }
  });

  it('in a tutorial room are a short hooray at most, as with a hint, so its card comes up sooner, the ceremony kept for the puzzles', () => {
    for (const dance of DANCES) {
      expect(waveAt({ help: celebratedAs({ help: unaided, tutorial: true }), dance })).toBe(2.5);
      expect(waveAt({ help: celebratedAs({ help: unaided, tutorial: false }), dance })).toBe(4.75);
      // Watching the solution cuts it further, in a tutorial room too.
      expect(waveAt({ help: celebratedAs({ help: watched, tutorial: true }), dance })).toBe(1.75);
    }
    // A puzzle room's celebration is the person's own help, untouched.
    expect(celebratedAs({ help: hinted, tutorial: false })).toEqual(hinted);
  });

  /** Every celebration there is: each dance, each hooray with hints and the turn once the solution was watched, each with each ending. */
  const everyCombination = [
    ...DANCES.map((dance) => ({ dance, help: unaided })), ...HOORAYS.map((hooray) => ({ hooray, help: hinted })), { help: watched },
  ].flatMap((played) => ENDINGS.map((ending) => ({ ...played, ending })));

  it('each, with each ending, ends where the bow ends: upright, on the floor, facing the camera', () => {
    const end = stillAt({ help: unaided, dance: 'bow' }) + 0.5;
    const bowed = danced({ dance: 'bow', until: end }).at(-1)!.spheres;
    expect(everyCombination.length).toBe(45);
    for (const played of everyCombination) {
      const last = danced({ ...played, until: end }).at(-1)!.spheres;
      last.forEach((sphere, i) => expect(sphere.at.distanceTo(bowed[i].at), `${JSON.stringify(played)}, sphere ${i}`).toBeLessThan(0.005));
    }
  });

  it('a hooray is as long as the cheer it can stand in for, and an ending as the wave, so the card comes up as it did', () => {
    const lasts = (played: { dance?: Dance; hooray?: Hooray; ending?: Ending; help: Help }) => {
      const frames = danced({ ...played, until: 7, step: 1 / 30 });
      // The last frame it moves in.
      const moving = frames.filter(({ spheres }, k) => k > 0 && spheres.some((sphere, i) => sphere.at.distanceTo(frames[k - 1].spheres[i].at) > 1e-4));
      return moving.at(-1)!.t;
    };
    for (const hooray of HOORAYS) expect(lasts({ hooray, help: hinted }), hooray).toBeLessThanOrEqual(stillAt({ help: hinted, dance: 'bow' }) + 0.05);
    for (const ending of ENDINGS) expect(lasts({ dance: 'dab', ending, help: unaided }), ending).toBeLessThanOrEqual(stillAt({ help: unaided, dance: 'dab' }) + 0.05);
  });

  it('never goes through the floor', () => {
    for (const played of everyCombination) {
      for (const { t, spheres } of danced({ ...played, until: 7, step: 1 / 30 })) {
        for (const sphere of spheres) expect(sphere.at.y - sphere.r, `${JSON.stringify(played)} at ${t.toFixed(2)} s`).toBeGreaterThan(-0.01);
      }
    }
  });

  it('goes round a victory lap behind where it stood, its ball rolling, and back', () => {
    const frames = danced({ dance: 'lap', until: 6.75 });
    const ball = (k: number) => frames[k].spheres[0].at;
    // Facing the camera, behind it is away from it (see `behind` below): its loop goes 84 cm that way.
    const back = Math.max(...frames.map((_, k) => ball(k).x * Math.sin(face) + ball(k).z * Math.cos(face)));
    expect(back).toBeGreaterThan(0.8);
    expect(back).toBeLessThan(0.9);
    expect(Math.hypot(ball(frames.length - 1).x, ball(frames.length - 1).z)).toBeLessThan(0.005);
  });
});

describe('the deck of dances', () => {
  /** A random() that runs through `values` and round again. */
  const seeded = (values: number[]) => { let k = 0; return () => values[k++ % values.length]; };

  it('deals each dance, hooray and ending once before any comes again, and never the same one twice running', () => {
    for (const all of [DANCES, HOORAYS, ENDINGS] as string[][]) {
      for (const values of [[0], [0.999], [0.5, 0.1, 0.9], [0.3, 0.7]]) {
        const random = seeded(values);
        let deck = dealAfter({ deck: [], all, random });
        let last: string | undefined;
        for (let round = 0; round < 3; round++) {
          const seen: string[] = [];
          for (let k = 0; k < all.length; k++) {
            const one = tryOrder({ deck, all })[0];
            expect(one, `after ${last}`).not.toBe(last);
            seen.push(one);
            deck = dealAfter({ deck, dealt: one, all, random });
            last = one;
          }
          expect([...seen].sort()).toEqual([...all].sort());
        }
      }
    }
  });

  it('tries the rest after those still to come, and keeps one passed over for next time', () => {
    const deck: Dance[] = ['lap', 'dab'];
    const order = tryOrder({ deck, all: DANCES });
    expect(order.slice(0, 2)).toEqual(['lap', 'dab']);
    expect([...order].sort()).toEqual([...DANCES].sort());
    // No room for the lap here, so it danced the dab: the lap comes next time.
    expect(dealAfter({ deck, dealt: 'dab', all: DANCES })).toEqual(['lap']);
    // Nor for either, so it danced one already danced: both still to come.
    expect(dealAfter({ deck, dealt: 'bow', all: DANCES })).toEqual(['lap', 'dab']);
  });
});

describe('room to dance', () => {
  const stance = (dance: Dance): Stance => ({ ...standing, cheer: { t: 0, face, help: unaided, dance } });

  it('every dance, hooray and ending fits in an empty room', () => {
    const view = buildView(room(() => {}));
    for (const dance of DANCES) expect(view.danceFits({ stance: stance(dance) }), dance).toBe(true);
    for (const hooray of HOORAYS) expect(view.danceFits({ stance: { ...standing, cheer: { t: 0, face, help: hinted, dance: 'bow', hooray } } }), hooray).toBe(true);
    for (const ending of ENDINGS) expect(view.danceFits({ stance: { ...standing, cheer: { t: 0, face, help: watched, dance: 'bow', ending } } }), ending).toBe(true);
  });

  it('a post at its left stops pointing at the card, the only ending that reaches out there', () => {
    // Facing the camera (`face`), its left is (−cos face, 0, sin face) and behind it (sin face, 0, cos face): the post
    // 78 cm out, on the line of its arm, which ends a little behind straight out, its trunk turned a touch to the card.
    const view = buildView(room((r) => {
      r.body({ name: 'post', at: [-0.78 * Math.cos(face) + 0.075 * Math.sin(face), 1.2, 0.78 * Math.sin(face) + 0.075 * Math.cos(face)], fixed: true, parts: [part.box([0.12, 0.4, 0.12])] });
    }));
    for (const ending of ENDINGS) expect(view.danceFits({ stance: { ...standing, cheer: { t: 0, face, help: unaided, dance: 'bow', ending } } }), ending).toBe(ending !== 'point');
  });

  // The robot faces the camera (`face`), looking along (−sin face, 0, −cos face): behind it is the other way.
  const behind = (far: number, up: number): [number, number, number] => [far * Math.sin(face), up, far * Math.cos(face)];

  it('a wall its hands reach cheering, as the bow\'s do, stops only a dance that goes further in', () => {
    // Its right side half a metre from the wall, which the bow's cheer reaches 73 cm out to; the pirouette's arms, out
    // wide, reach 79 cm.
    const view = buildView(room(() => {}));
    const atWall = (dance: Dance): Stance => ({ ...stance(dance), x: 3 - 0.5 });
    expect(view.danceFits({ stance: atWall('bow') })).toBe(true);
    expect(view.danceFits({ stance: atWall('pirouette') })).toBe(false);
  });

  it('what it already touches standing there does not stop it, but a victory lap off it does', () => {
    // Standing on a crate, the ball on its top; a lap goes 84 cm behind, past its edge.
    const view = buildView(room((r) => {
      r.body({ name: 'crate', at: [0, 0.2, 0], fixed: true, parts: [part.box([1.2, 0.4, 1.2])] });
    }));
    for (const dance of DANCES) expect(view.danceFits({ stance: { ...stance(dance), y: 0.4 } }), dance).toBe(dance !== 'lap');
  });

  it('a victory lap fits on a platform wide enough to go round on', () => {
    const view = buildView(room((r) => {
      r.body({ name: 'platform', at: [0, 0.2, 0], fixed: true, parts: [part.box([2.8, 0.4, 2.8])] });
    }));
    expect(view.danceFits({ stance: { ...stance('lap'), y: 0.4 } })).toBe(true);
  });

  it('a victory lap does not fit where its loop would go into the machine', () => {
    const view = buildView(room((r) => {
      r.body({ name: 'crate', at: behind(0.7, 0.3), fixed: true, parts: [part.box([0.5, 0.6, 0.5])] });
    }));
    expect(view.danceFits({ stance: stance('lap') })).toBe(false);
    expect(view.danceFits({ stance: stance('dab') })).toBe(true);
  });
});

describe('bursting balloons', () => {
  const desc = room(() => {});
  /** Balloons dropped in front of a camera and left to settle on the floor, with the parts given to bounce off. */
  const settled = ({ solids = [] }: { solids?: THREE.Mesh[] } = {}) => {
    const balloons = buildBalloons(desc, paletteById(desc.palette), toon);
    const camera = new THREE.PerspectiveCamera(60, 1.6, 0.05, 50);
    camera.position.set(0, 1.6, 2.6);
    camera.lookAt(0, 0.8, 0);
    camera.updateMatrixWorld();
    balloons.drop(camera, new THREE.Vector3(0, 0, 0), 0, unaided);
    for (let k = 0; k < 600; k++) balloons.update(1 / 60, solids, []);
    // Each balloon is a group holding the group it turns within; a flash holds two meshes.
    const shown = () => balloons.group.children.filter((o) => o.children.length === 1 && o.children[0] instanceof THREE.Group && o.visible);
    const shreds = balloons.group.children.find((o): o is THREE.InstancedMesh => o instanceof THREE.InstancedMesh)!;
    const at = (target: THREE.Vector3) => new THREE.Ray(camera.position.clone(), target.clone().sub(camera.position).normalize());
    return { balloons, camera, shown, shreds, at };
  };

  it('bursts the one a click lands on, into shreds that come to lie on the floor', () => {
    const { balloons, shown, shreds, at } = settled();
    const before = shown();
    expect(before.length).toBe(42);
    const target = before[0].position.clone();
    const popped = balloons.pop({ ray: at(target) });
    expect(popped).not.toBeNull();
    expect(popped!.left).toBe(41);
    expect(shown().length).toBe(41);
    // The one burst is the one in front along that line: maybe another, but one the line passes through.
    const hidden = before.find((o) => !o.visible)!;
    expect(hidden.position.distanceTo(popped!.at)).toBeLessThan(1e-9);
    for (let k = 0; k < 240; k++) balloons.update(1 / 60, [], []);
    expect(shreds.count).toBe(9);
    const matrix = new THREE.Matrix4(), where = new THREE.Vector3();
    for (let i = 0; i < shreds.count; i++) {
      shreds.getMatrixAt(i, matrix);
      expect(where.setFromMatrixPosition(matrix).y).toBeLessThan(0.02);
    }
  });

  it('finds none where a click lands on nothing', () => {
    const { balloons, camera } = settled();
    const up = new THREE.Ray(camera.position.clone(), new THREE.Vector3(0, 1, 0));
    expect(balloons.aimedAt({ ray: up })).toBe(false);
    expect(balloons.pop({ ray: up })).toBeNull();
  });

  it('bursts none behind a part of the machine', () => {
    const screen = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.05));
    screen.position.set(0, 1.5, 2.2);
    screen.updateMatrixWorld();
    const { balloons, shown, at } = settled({ solids: [screen] });
    const target = shown()[0].position.clone();
    expect(balloons.aimedAt({ ray: at(target) })).toBe(false);
    expect(balloons.pop({ ray: at(target) })).toBeNull();
  });
});
