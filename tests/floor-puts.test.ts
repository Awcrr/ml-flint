//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// A seat-only piece a player sets down on the floor is one a player can take back: aimed at from where the player can
// walk to, a click takes it again. A piece put where nobody could reach it again would be lost until the room is reset.
// Each room's floor puts are found as a player makes them, standing all over the room and looking down all round, with
// each seat-only piece that may go down on the floor in hand as the room starts; a few of those puts, spread over the
// floor, are made, and each piece is taken back.
//
// It runs on a few rooms whose floor lies in a hold, a trench or a pit, or behind a slot. `FLOOR_PUTS=all`, or a list of
// room ids, runs it on those instead, every variant, and `FLOOR_PUTS_OUT=<file>` adds what it found for each piece to the
// file, a line of JSON each.

import { beforeAll, describe, expect, it } from 'vitest';
import { appendFileSync } from 'node:fs';
import { describe as build, variantCount } from '../src/core/builder.ts';
import { REACH, Sim, initPhysics } from '../src/core/sim.ts';
import type { Vec3 } from '../src/core/math.ts';
import type { RoomDesc } from '../src/core/types.ts';
import { ROOMS } from '../src/rooms/index.ts';
import { buildView } from '../src/view/scene.ts';
import { EYE, Player, type Aim } from '../src/play/player.ts';

beforeAll(async () => {
  await initPhysics();
});

/** A player in the room, without a page, as in tests/player-puts.test.ts. */
function playerIn(sim: Sim): { player: Player; sync: () => void } {
  const view = buildView(sim.desc);
  const listener = { addEventListener: () => {} };
  const globals = globalThis as Record<string, unknown>;
  globals.window = listener;
  globals.document = listener;
  let player: Player;
  try {
    player = new Player(listener as unknown as HTMLCanvasElement, sim.desc, view, () => sim);
  } finally {
    delete globals.window;
    delete globals.document;
  }
  const sync = () => {
    view.update(sim, 0);
    player.update(0);
  };
  sync();
  return { player, sync };
}

/** Where a player can walk to from where the room starts them, on a 10 cm grid, as in tests/player-puts.test.ts. */
function walkable({ player, desc }: { player: Player; desc: RoomDesc }): [number, number][] {
  const step = 0.1;
  const [startX, startZ] = desc.spawn.at;
  const cell = (x: number, z: number) => `${Math.round((x - startX) / step)},${Math.round((z - startZ) / step)}`;
  const seen = new Set([cell(startX, startZ)]);
  const queue: [number, number][] = [[startX, startZ]];
  for (let next = 0; next < queue.length; next++) {
    const [x, z] = queue[next];
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      if (seen.has(cell(x + dx, z + dz))) continue;
      player.x = x;
      player.z = z;
      if (!player.tryMove(dx, dz) || Math.abs(player.x - (x + dx)) > 1e-9 || Math.abs(player.z - (z + dz)) > 1e-9) continue;
      seen.add(cell(x + dx, z + dz));
      queue.push([x + dx, z + dz]);
    }
  }
  [player.x, player.z] = desc.spawn.at;
  return queue;
}

/** What a left click would act on now: the player's own choice (Player.target, with what a click may work or take). */
function targetOf(player: Player): Aim | null {
  const inside = player as unknown as { target: (wanted: (aim: Aim) => boolean) => Aim | null; workable: (aim: Aim) => boolean };
  return inside.target((aim) => inside.workable(aim));
}

/** One of each `size` square: the first found there. */
function onePer<T>({ items, size, at }: { items: T[]; size: number; at: (item: T) => [number, number] }): T[] {
  const taken = new Set<string>();
  return items.filter((item) => {
    const [x, z] = at(item);
    const square = `${Math.floor(x / size)},${Math.floor(z / size)}`;
    if (taken.has(square)) return false;
    taken.add(square);
    return true;
  });
}

/** The pieces that go down only into a seat or on the floor: seat-only, not strict, on no cable. */
function floorPieces(desc: RoomDesc): string[] {
  const onCables = new Set(desc.cables.flatMap((c) => c.points.map((p) => p.body)));
  return desc.bodies.filter((b) => b.seatsOnly === true && !onCables.has(b.id)).map((b) => b.id);
}

/** What came of a piece's floor puts: how many aims put it on the floor, how many were made, and those not taken back. */
interface FloorCheck { piece: string; aims: number; floorAims: number; made: number; lost: { at: Vec3; from: [number, number] }[] }

/**
 * Each floor piece in hand as the room starts: aimed from places all over the room, down all round, where it would go;
 * up to `most` of the floor puts, a square metre apart, made, and the piece taken back by a click from the nearest place
 * that can, or found lost.
 */
function checkFloorPuts({ desc, most = 8 }: { desc: RoomDesc; most?: number }): FloorCheck[] {
  const sim = new Sim(desc);
  sim.run(1);
  const { player, sync } = playerIn(sim);
  const stands = walkable({ player, desc });
  const spread = onePer({ items: stands, size: 0.6, at: (s) => s });
  const checks: FloorCheck[] = [];
  for (const piece of floorPieces(desc)) {
    if (!sim.take(piece).ok) continue;
    sim.settle(6);
    sync();
    const check: FloorCheck = { piece, aims: 0, floorAims: 0, made: 0, lost: [] };
    checks.push(check);
    const puts: { at: Vec3; from: [number, number]; rest: Vec3 }[] = [];
    for (const [x, z] of spread) {
      for (let k = 0; k < 12; k++) {
        const yaw = (2 * Math.PI * k) / 12;
        for (const pitch of [-1.15, -0.9, -0.65, -0.45, -0.3]) {
          player.x = x;
          player.z = z;
          const out = Math.cos(pitch);
          player.lookAt([x - Math.sin(yaw) * out, EYE + Math.sin(pitch), z - Math.cos(yaw) * out]);
          check.aims++;
          const drop = player.drop(player.aim());
          if (!drop || drop.pose.seat) continue;
          check.floorAims++;
          puts.push({ at: drop.at, from: [x, z], rest: drop.pose.at });
        }
      }
    }
    for (const put of onePer({ items: puts, size: 1, at: (p) => [p.rest[0], p.rest[2]] }).slice(0, most)) {
      if (!sim.held() && !sim.take(piece).ok) break;
      if (!sim.place(put.at).ok) continue;
      check.made++;
      sim.settle(4);
      sync();
      // Aimed at its middle, the middles of its faces and near its corners: any part of it in sight will do.
      const lies = sim.bounds(piece), middle: Vec3 = [0, 1, 2].map((i) => (lies.min[i] + lies.max[i]) / 2) as Vec3;
      const towards = (share: Vec3): Vec3 => [0, 1, 2].map((i) => lies.min[i] + (lies.max[i] - lies.min[i]) * share[i]) as Vec3;
      const targets: Vec3[] = [middle];
      for (const i of [0, 1, 2]) for (const end of [0.02, 0.98]) targets.push(towards([0, 1, 2].map((k) => (k === i ? end : 0.5)) as Vec3));
      for (const x of [0.1, 0.9]) for (const y of [0.1, 0.9]) for (const z of [0.1, 0.9]) targets.push(towards([x, y, z]));
      // From where it was put first, which saw the spot, then from the nearest places out.
      const nearest = [put.from, ...[...stands].sort((a, b) => Math.hypot(a[0] - middle[0], a[1] - middle[2]) - Math.hypot(b[0] - middle[0], b[1] - middle[2]))];
      let taken = false;
      search: for (const [x, z] of nearest) {
        for (const target of targets) {
          player.x = x;
          player.z = z;
          player.lookAt(target);
          // Only a click that would take this piece, by the player's own rule for what a click acts on (the crosshair's
          // part, or a part in plain view just off it), so it never takes another instead.
          const wouldTake = targetOf(player);
          if (wouldTake?.body !== piece || wouldTake.distance > REACH) continue;
          if (player.click(1, false)?.ok && sim.held() === piece) { taken = true; break search; }
        }
      }
      if (!taken) {
        check.lost.push({ at: put.at, from: put.from });
        sim.take(piece);
      }
      sim.settle(4);
      sync();
    }
    // Back into a seat, as the room had it, before the next piece.
    if (sim.held() === piece) {
      const home = desc.seats.find((s) => s.holding === piece) ?? desc.seats.find((s) => !s.accepts || s.accepts.includes(piece));
      if (home) sim.place(home.at);
      if (sim.held()) sim.place(sim.openSeats()[0]?.at ?? home?.at ?? [0, 0, 0]);
      sim.settle(4);
      sync();
    }
    if (sim.held()) break;
  }
  sim.world.free();
  return checks;
}

const DEFAULT_ROOMS = ['cabinet-behind-the-partition', 'deck-hatch', 'plank-bridges', 'launching-nose', 'leaning-pair'];
const wanted = process.env.FLOOR_PUTS;
const rooms = ROOMS.filter((room) => floorPieces(build(room)).length || (variantCount(room) > 1 && floorPieces(build(room, 1)).length))
  .filter((room) => (wanted === 'all' ? true : (wanted ? wanted.split(',') : DEFAULT_ROOMS).includes(room.id)));
const versions = rooms.flatMap((room) => Array.from({ length: wanted ? variantCount(room) : 1 }, (_, v) => [`${room.id} v${v}`, room, v] as const));

describe('a seat-only piece a player sets down on the floor', () => {
  // A room of many pieces takes a few minutes.
  it.each(versions)('in %s can be taken back', { timeout: 600_000 }, (_name, room, variant) => {
    const checks = checkFloorPuts({ desc: build(room, variant) });
    const out = process.env.FLOOR_PUTS_OUT;
    if (out) for (const check of checks) appendFileSync(out, `${JSON.stringify({ room: room.id, variant, ...check })}\n`);
    // Every floor piece has somewhere on the floor a player can set it.
    for (const check of checks) expect(check.floorAims, `${check.piece}: no aim puts it on the floor`).toBeGreaterThan(0);
    expect(checks.flatMap((check) => check.lost.map((lost) => ({ piece: check.piece, ...lost })))).toEqual([]);
  });
});
