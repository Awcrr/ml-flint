//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the view draws to mark a goal, so that a room can be played with its goal hidden (default): a receiver's disc by
// its look (lit in the goal's colour, a warning red for one a goal wants dark, a pale light for one no goal reads), a
// ring round a bulb a goal wants lit, pale until the bulb counts as lit, an indicator, pale until what it shows holds,
// and parts painted in the goal's colour (`color: 'goal'`). How it all looks is checked by eye.

import { beforeAll, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { defineRoom, describe as build, part, type Builder } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import type { IndicatorLook, ReceiverLook } from '../src/core/types.ts';
import { buildView } from '../src/view/scene.ts';
import { PALETTES, paletteById } from '../src/view/style.ts';

beforeAll(async () => {
  await initPhysics();
});

const room = ({ palette = 'meadow', builds }: { palette?: string; builds: (r: Builder) => void }) => build(defineRoom({
  id: 'test', title: 'test', group: 'test', goal: 'test', palette, size: [6, 3, 6],
  spawn: { at: [0, 2.5], look: [0, 1, 0] }, dressing: { plants: false }, build: builds,
}));

/** A part's colour as drawn, as a CSS colour: the first mesh drawn for `body`, or its `index`th. */
const drawnColour = ({ view, body, index = 0 }: { view: ReturnType<typeof buildView>; body: string; index?: number }): string => {
  const mesh = view.pickables.filter((picked) => picked.userData.body === body)[index] as THREE.Mesh;
  return `#${(mesh.material as THREE.MeshToonMaterial).color.getHexString()}`;
};

describe('a receiver, by its look', () => {
  /** A lamp on a target of that look, or on a light cell's window, or the lamp turned away from it (`lit: false`). */
  const target = ({ look, photocell = false, lit = true, palette }: { look?: ReceiverLook; photocell?: boolean; lit?: boolean; palette?: string }) => {
    const desc = room({
      palette,
      builds: (r) => {
        r.emitter({ at: [-1.5, 1, 0], dir: lit ? [1, 0, 0] : [0, 0, 1] });
        const made = photocell
          ? r.photocell({ name: 'target', at: [1.5, 0.91, 0], rot: [0, -90, 0], look })
          : r.receiver({ name: 'target', at: [1.5, 1, 0], facing: [-1, 0, 0], look });
        r.goal(made.lit);
      },
    });
    const sim = new Sim(desc);
    sim.run(0.2);
    expect(sim.lit('target')).toBe(lit);
    const view = buildView(desc);
    view.update(sim, 0);
    return { desc, colour: drawnColour({ view, body: 'target' }) };
  };

  it('keeps its look in the room\'s description: the goal\'s by default', () => {
    expect(target({}).desc.receivers[0].look).toBe('goal');
    expect(target({ look: 'dark' }).desc.receivers[0].look).toBe('dark');
    expect(target({ look: 'sensor', photocell: true }).desc.receivers[0].look).toBe('sensor');
  });

  it('looks the same unlit whatever its look', () => {
    const unlit = target({ lit: false }).colour;
    expect(target({ look: 'dark', lit: false }).colour).toBe(unlit);
    expect(target({ look: 'sensor', lit: false }).colour).toBe(unlit);
  });

  it('lit, turns the goal\'s colour as a goal, a red as one the goal wants dark, and a pale light as a sensor, in every palette', () => {
    for (const palette of PALETTES) {
      const goal = target({ palette: palette.id }).colour;
      const dark = target({ look: 'dark', palette: palette.id }).colour;
      const sensor = target({ look: 'sensor', palette: palette.id }).colour;
      expect(goal, palette.id).toBe(palette.goal);
      expect(dark, palette.id).not.toBe(palette.goal);
      expect(sensor, palette.id).not.toBe(palette.goal);
      const asSeen = (css: string) => new THREE.Color(css).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
      const red = asSeen(dark), pale = asSeen(sensor);
      // Red: far more red in it than green or blue. Pale: light in every channel.
      expect(red.r - Math.max(red.g, red.b), palette.id).toBeGreaterThan(0.4);
      expect(Math.min(pale.r, pale.g, pale.b), palette.id).toBeGreaterThan(0.7);
    }
  });

  it('on a light cell\'s window, as on a target\'s disc', () => {
    const goal = paletteById('meadow').goal;
    expect(target({ photocell: true }).colour).toBe(goal);
    expect(target({ photocell: true, look: 'sensor' }).colour).toBe(target({ look: 'sensor' }).colour);
    expect(target({ photocell: true, lit: false }).colour).toBe(target({ lit: false }).colour);
  });
});

describe('a goal bulb', () => {
  const TOP = 0.8;
  /**
   * A cell lighting one bulb (`wired: 'one'`), two in series (dimly, under the half of full that counts as lit), or
   * none; the bulbs a goal's (`goal`), or not.
   */
  const bulbs = ({ wired, goal = true }: { wired: 'one' | 'series' | 'none'; goal?: boolean }) => {
    const desc = room({
      palette: 'workshop',
      builds: (r) => {
        r.box({ at: [0, TOP / 2, 0], size: [2.4, TOP, 1.2], fixed: true });
        const cell = r.battery({ at: [0, TOP + 0.045, 0.3] });
        const one = r.bulb({ name: 'one', at: [-0.3, TOP, -0.2], goal });
        const two = r.bulb({ name: 'two', at: [0.3, TOP, -0.2], goal });
        if (wired === 'one') {
          r.wire({ from: cell.plus, to: one.b });
          r.wire({ from: one.a, to: cell.minus });
        } else if (wired === 'series') {
          r.wire({ from: cell.plus, to: two.b });
          r.wire({ from: two.a, to: one.b });
          r.wire({ from: one.a, to: cell.minus });
        }
        r.goal(one.lit);
      },
    });
    const sim = new Sim(desc);
    sim.run(0.2);
    const view = buildView(desc);
    view.update(sim, 0);
    const rings: THREE.Mesh[] = [];
    view.scene.traverse((object) => { if (object.name === 'goal ring') rings.push(object as THREE.Mesh); });
    /** Each ring by the bulb it is round, and how see-through it is now. */
    const ringOf = (bulb: string) => rings.find((ring) => ring.parent!.userData.body === bulb);
    const opacity = (bulb: string) => (ringOf(bulb)!.material as THREE.MeshBasicMaterial).opacity;
    return { desc, sim, rings, ringOf, opacity };
  };

  it('is kept as one in the room\'s description', () => {
    const { desc } = bulbs({ wired: 'none' });
    expect(desc.electric.devices.filter((device) => device.kind === 'bulb').map((device) => device.goal)).toEqual([true, true]);
    expect(bulbs({ wired: 'none', goal: false }).desc.electric.devices.some((device) => device.goal)).toBe(false);
  });

  it('has a ring round its glass in the goal\'s colour, which no other bulb has', () => {
    const { rings, ringOf } = bulbs({ wired: 'none' });
    expect(rings).toHaveLength(2);
    expect(`#${(ringOf('one')!.material as THREE.MeshBasicMaterial).color.getHexString()}`).toBe(paletteById('workshop').goal);
    // Round the glass: the ring hangs on the glass's mesh, wider than the glass, and nothing picks it.
    expect(ringOf('one')!.parent!.userData.body).toBe('one');
    expect(new THREE.Box3().setFromObject(ringOf('one')!).getSize(new THREE.Vector3()).x).toBeGreaterThan(2 * 0.042);
    expect(bulbs({ wired: 'none', goal: false }).rings).toHaveLength(0);
  });

  it('is pale and see-through dark, and dimly lit under its litAt, and solid once it counts as lit', () => {
    const dark = bulbs({ wired: 'none' });
    expect(dark.opacity('one')).toBeLessThan(0.5);
    // Two in series glow a dim orange, a quarter of full, which does not count: the ring stays pale.
    const series = bulbs({ wired: 'series' });
    expect(series.sim.glow('one')).toBeGreaterThan(0.2);
    expect(series.opacity('one')).toBe(dark.opacity('one'));
    expect(series.opacity('two')).toBe(dark.opacity('one'));
    // One on the cell glows near full, which counts: the ring is solid, and the other, dark, stays pale.
    const one = bulbs({ wired: 'one' });
    expect(one.sim.glow('one')).toBeGreaterThan(0.5);
    expect(one.opacity('one')).toBe(1);
    expect(one.opacity('two')).toBe(dark.opacity('one'));
  });
});

describe('an indicator', () => {
  /** A crate in a zone or out of it, and a lamp facing `facing` that shows it in. */
  const indicated = ({ inside, facing = [0, 0, 1], look }: { inside: boolean; facing?: [number, number, number]; look?: IndicatorLook }) => {
    const desc = room({
      palette: 'workshop',
      builds: (r) => {
        const crate = r.box({ name: 'crate', at: [inside ? 0 : 1.5, 0.1, 0], size: [0.2, 0.2, 0.2] });
        const patch = r.zone({ name: 'patch', at: [0, 0.1, 0], size: [0.4, 0.2, 0.4] });
        r.indicator({ name: 'lamp', at: [0, 1, -2], facing, shows: patch.holds(crate), look });
        r.goal(patch.holds(crate));
      },
    });
    const sim = new Sim(desc);
    sim.run(0.2);
    const view = buildView(desc);
    view.update(sim, 0);
    let lamp: THREE.Mesh | undefined;
    view.scene.traverse((object) => { if (object.name === 'indicator') lamp = object as THREE.Mesh; });
    return { desc, view, lamp: lamp!, material: lamp!.material as THREE.MeshBasicMaterial };
  };

  it('is kept in the room\'s description, and is no body', () => {
    const { desc } = indicated({ inside: false });
    expect(desc.indicators.map((indicator) => indicator.id)).toEqual(['lamp']);
    expect(desc.bodies.map((body) => body.id)).toEqual(['crate']);
  });

  it('is a disc in the goal\'s colour, facing the way it is given, which nothing picks', () => {
    const { view, lamp, material } = indicated({ inside: false, facing: [1, 0, 0] });
    expect(`#${material.color.getHexString()}`).toBe(paletteById('workshop').goal);
    expect(new THREE.Vector3(0, 1, 0).applyQuaternion(lamp.quaternion).distanceTo(new THREE.Vector3(1, 0, 0))).toBeLessThan(1e-6);
    expect(view.pickables).not.toContain(lamp);
  });

  it('is pale and see-through until what it shows holds, and solid while it does', () => {
    expect(indicated({ inside: false }).material.opacity).toBeLessThan(0.5);
    expect(indicated({ inside: true }).material.opacity).toBe(1);
  });

  it('as a signal, is solid, red until what it shows holds and green while it does', () => {
    const unmet = indicated({ inside: false, look: 'signal' }).material;
    const met = indicated({ inside: true, look: 'signal' }).material;
    expect([unmet.opacity, met.opacity]).toEqual([1, 1]);
    expect(unmet.color.r).toBeGreaterThan(unmet.color.g);
    expect(met.color.g).toBeGreaterThan(met.color.r);
  });
});

describe('a part in the goal\'s colour', () => {
  it('is drawn in the palette\'s goal colour, on a part and on a whole body, in every palette', () => {
    for (const palette of PALETTES) {
      const desc = room({
        palette: palette.id,
        builds: (r) => {
          r.body({
            name: 'shelf', at: [0, 1, -2], fixed: true,
            parts: [part.box([1, 0.04, 0.3]), part.cylinder(0.08, 0.004, { at: [0, 0.022, 0], color: 'goal', visualOnly: true, unlined: true })],
          });
          r.box({ name: 'cup', at: [1, 0.1, 0], size: [0.2, 0.2, 0.2], fixed: true, color: 'goal' });
          r.goal(() => false);
        },
      });
      const view = buildView(desc);
      expect(drawnColour({ view, body: 'shelf', index: 1 }), palette.id).toBe(palette.goal);
      expect(drawnColour({ view, body: 'shelf', index: 0 }), palette.id).toBe(palette.fixed);
      expect(drawnColour({ view, body: 'cup' }), palette.id).toBe(palette.goal);
    }
  });
});
