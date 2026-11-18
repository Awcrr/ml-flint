//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

import { beforeAll, describe, expect, it } from 'vitest';
import { ROOMS, roomById } from '../src/rooms/index.ts';
import { describe as build, solutionOf, variantCount } from '../src/core/builder.ts';
import { Sim, initPhysics } from '../src/core/sim.ts';
import { fingerprint, playBack, replay } from '../src/core/replay.ts';
import { Show, hint, litAt, playSolution, putFits, standingOf, stillLit } from '../src/play/solution.ts';

beforeAll(async () => {
  await initPhysics();
});

// The solution as a person is given it: played out of sight, then watched from its actions at their steps, and asked
// for hints along the way. A few rooms, their first variant: each takes a second or two. Every room with a body, whose
// walks a hint lights. `HINT_ROOMS=all`, or a list of room ids, runs it on those instead, every variant of each, and
// `HINT_ROOMS_SHARD=k/n` on every nth of them from the kth, k counting from 0 (all of them, 808 versions, take about 20
// minutes on one core; 24 shards, a minute or so).
const asked = process.env.HINT_ROOMS;
const shard = process.env.HINT_ROOMS_SHARD?.split('/').map(Number);
const sample = asked
  ? ROOMS.filter((room) => asked === 'all' || asked.split(',').includes(room.id)).filter((_, i) => !shard || i % shard[1] === shard[0])
  : ROOMS.filter((room, i) => i % 11 === 0 || room.body);
const versions = sample.flatMap((room) => Array.from({ length: asked ? variantCount(room) : 1 }, (_, variant) => [variant ? `${room.id} v${variant}` : room.id, room, variant] as const));

describe.each(versions)('%s', (_id, room, variant) => {
  const desc = build(room, variant);
  let sol: ReturnType<typeof playSolution>;
  beforeAll(() => { sol = playSolution(desc, solutionOf(room, variant)); });

  it('is solved when played out of sight, and again from its actions at their steps', () => {
    expect(sol.problem).toBe('');
    expect(sol.solved).not.toBeNull();
    const again = new Sim(desc);
    playBack(again, sol.played, (r) => expect(fingerprint(again)).toBe((r as (typeof sol.played)[number]).print));
    while (again.steps < sol.solved!) again.step();
    expect(again.solved).toBe(true);
  });

  it('hints at each action from where the room stood before it', () => {
    for (const p of sol.played) {
      if (p.call.act !== 'turn') expect(hint(sol, desc, p.before).lit).toEqual(p.lit);
    }
  });
});

describe('a hint off the way', () => {
  const room = (id: string) => {
    const desc = build(roomById(id)!);
    const sim = new Sim(desc);
    sim.settle(12);
    return { desc, sim, sol: playSolution(desc, solutionOf(roomById(id)!)) };
  };

  it('says to put down a piece carried too soon, where it lay, and then what comes first', () => {
    const { desc, sim, sol } = room('balance');
    const lay = sim.position('weight 2');
    sim.take('weight 2');
    const put = hint(sol, desc, standingOf(sim, true));
    expect(put.lit?.put?.body).toBe('weight 2');
    expect(Math.hypot(...put.lit!.put!.at.map((v, i) => v - lay[i]))).toBeLessThan(0.01);
    sim.place(put.lit!.put!.at);
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: sol.played[0].lit, say: 'Take the lit piece.' });
  });

  // A hint off the solution's way asks the room whether it would take the carried piece where its copy stands, as a put
  // aimed at the copy would, before saying to put it there: nothing done, the piece still in hand and turned as it was.
  it('asks the room, doing nothing, whether a put at a copy would be taken', () => {
    const { sim } = room('balance');
    const lay = sim.position('weight 2'), rot = sim.rotation('weight 2'), other = sim.position('weight 1');
    sim.take('weight 2');
    const carried = sim.carriedRotation();
    const fits = putFits({ sim });
    expect(fits({ body: 'weight 2', at: lay, rot })).toBe(true);
    expect(fits({ body: 'weight 2', at: other, rot })).toBe(false);
    // A piece not carried, only a put once it is taken can tell.
    expect(fits({ body: 'weight 1', at: lay, rot })).toBe(true);
    expect(sim.held()).toBe('weight 2');
    expect(sim.carriedRotation()).toEqual(carried);
  });

  it('says to work a part back that was worked the wrong way', () => {
    const { desc, sim, sol } = room('tip-or-slide');
    sim.click(sim.handle('near turntable').id, 1);
    sim.click(sim.handle('far turntable').id, 1);
    sim.settle(4);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: { handle: sim.handle('far turntable').id }, say: 'Right-click the lit part.', clicks: { way: -1, times: 1 } });
  });

  it('says to turn a piece carried the wrong way round before putting it where the lit copy is', () => {
    // The loose gear lies flat on the bench, and goes on its axle only stood up to face the board.
    const { desc, sim, sol } = room('ring-of-gears');
    sim.take('gear A');
    const flat = hint(sol, desc, standingOf(sim, true));
    expect(flat.lit?.put?.body).toBe('gear A');
    expect(flat.say).toBe('Turn it as the lit copy is turned, and put it there.');
    sim.turnCarried(Math.PI / 2, [-1, 0, 0]);
    expect(hint(sol, desc, standingOf(sim, true)).say).toBe('Put it where the lit copy is.');
  });

  it('counts the clicks still to make on the part', () => {
    const { desc, sim, sol } = room('tip-or-slide');
    sim.click(sim.handle('near turntable').id, 1);
    sim.settle(4);
    sim.click(sim.handle('left lift bar').id, 1, 2);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: { handle: sim.handle('left lift bar').id }, say: 'Click the lit part 4 times.', clicks: { way: 1, times: 4 } });
  });

  it('says to hold R once a body only the reset puts back has gone further astray than its room lets it', () => {
    // Field gate swung out of its catch unbraced racks, its latch stile 15 cm down: near enough to square for a body a
    // room says nothing of, but its timbers may go only 5 cm astray, so the hint is the reset, not bracing the gate
    // and swinging it.
    const { desc, sim, sol } = room('brace-the-gate');
    sim.click(sim.handle('gate').id, 1);
    sim.settle(10);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: null, say: 'Hold R to start the room again.' });
    sim.take('strut');
    sim.settle(2);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: null, say: 'Hold R to start the room again.' });
    sim.reset();
    sim.settle(12);
    expect(hint(sol, desc, standingOf(sim, true))).toEqual({ lit: sol.played[0].lit, say: 'Take the lit piece.' });
  });

  // A person told to move a piece takes it, and its copy stays lit after the take, so the put can be aimed at it.
  it('keeps the copy of a piece to move lit once it is taken, saying to put it there, and not once it is put elsewhere', () => {
    const { desc, sim, sol } = room('crossing-trestles');
    const home = sim.position('middling block');
    sim.take('middling block');
    sim.place([home[0] - 0.6, 0, home[2] + 0.8]);
    sim.settle(6);
    const move = hint(sol, desc, standingOf(sim, true));
    expect(move.say).toBe('Move the lit piece to the lit copy.');
    sim.take('middling block');
    sim.settle(2);
    const put = hint(sol, desc, standingOf(sim, true));
    expect(put).toEqual({ lit: { put: move.lit!.put }, say: 'Put it where the lit copy is.' });
    expect(stillLit({ shown: move.lit, now: put.lit })).toBe(true);
    // Put down elsewhere again, it is a piece to move once more: a hint asked for afresh.
    sim.place([home[0] - 0.6, 0, home[2] + 0.8]);
    sim.settle(6);
    const again = hint(sol, desc, standingOf(sim, true));
    expect(again).toEqual(move);
    expect(stillLit({ shown: put.lit, now: again.lit })).toBe(false);
    // Another piece taken instead is not the one it said to move; and a copy that has gone elsewhere is another hint.
    const copy = move.lit!.put!;
    expect(stillLit({ shown: move.lit, now: { put: { ...copy, body: 'post' } } })).toBe(false);
    expect(stillLit({ shown: move.lit, now: { put: { ...copy, at: [copy.at[0] + 0.005, copy.at[1], copy.at[2]] } } })).toBe(true);
    expect(stillLit({ shown: move.lit, now: { put: { ...copy, at: [copy.at[0] + 0.05, copy.at[1], copy.at[2]] } } })).toBe(false);
  });

  it('counts a part a stop out as one thing to put back, not each body on it as well', () => {
    // Drums on posts: one click too many on the crane's jib puts one thing out of place, the jib's stop, not the jib,
    // its trolley, crosspiece and both jaws as well. At the start the hint is to click the jib back, not to start
    // again; and with the jib a stop past the grey drum it is to lift, it is to click the jib back, not round a whole
    // turn.
    const roomFile = roomById('drum-rotation')!;
    const variant = 2;
    const desc = build(roomFile, variant);
    const steps = solutionOf(roomFile, variant);
    const sol = playSolution(desc, steps);
    const atStart = new Sim(desc);
    atStart.settle(12);
    const jib = atStart.handle('jib').id;
    atStart.click(jib, 1, 3);
    atStart.settle(4);
    expect(hint(sol, desc, standingOf(atStart, true))).toEqual({ lit: { handle: jib }, say: 'Right-click the lit part.', clicks: { way: -1, times: 1 } });
    // Red in the nook, the crane swung back over the grey drum and its jaws spread, about to come down on it.
    const overGrey = new Sim(desc);
    overGrey.settle(12);
    replay(overGrey, steps.slice(0, 12));
    expect(hint(sol, desc, standingOf(overGrey, true)).lit).toEqual({ handle: overGrey.handle('crosspiece').id });
    overGrey.click(jib, -1);
    overGrey.settle(4);
    expect(hint(sol, desc, standingOf(overGrey, true))).toEqual({ lit: { handle: jib }, say: 'Click the lit part.', clicks: { way: 1, times: 1 } });
  });

  // Stacked drums: the crank winds its twelve turns at two seconds a turn, and a hint asked two seconds after the last
  // click (HINT_WAIT in src/main.ts), the crank seven turns on, would say to wind some back. The page waits on until
  // every clicked part has come to its stop (Sim.partsArrived), and by then the room is solved.
  it('waits for a crank still winding before a hint', () => {
    const { sim } = room('slip-where-it-stops');
    replay(sim, solutionOf(roomById('slip-where-it-stops')!).slice(0, 4));
    const crank = sim.handle('crank').id;
    for (let k = 0; k < 12; k++) { sim.click(crank, 1); sim.run(0.3); }
    // A second holding H, then the two seconds of HINT_WAIT.
    sim.run(3);
    expect(sim.atRest()).toBe(false);
    expect(sim.partsArrived()).toBe(false);
    let waited = 0;
    while (!sim.partsArrived() && waited < 3600) { sim.step(); waited++; }
    expect(sim.partsArrived()).toBe(true);
    expect(sim.solved).toBe(true);
  });
});

describe('watching the solution', () => {
  /**
   * The viewer for a room's first variant, played to its end as the page plays it. The page's window is stood in for
   * while it is made, which frames its camera, and only then, as for a player (see tests/player-puts.test.ts).
   */
  function watched({ id, variant = 0 }: { id: string; variant?: number }): { show: Show; sol: ReturnType<typeof playSolution> } {
    const desc = build(roomById(id)!, variant);
    const sol = playSolution(desc, solutionOf(roomById(id)!, variant));
    const globals = globalThis as Record<string, unknown>;
    globals.window = { innerWidth: 1440, innerHeight: 900, addEventListener: () => {} };
    let show: Show;
    try { show = new Show(desc, sol, {}); } finally { delete globals.window; }
    for (let frame = 0; !show.done && frame < 100000; frame++) show.update(1 / 60);
    return { show, sol };
  }

  // Capstan's solution walks its laps on past the goal, and its last three walks come after the end: counted, they
  // would leave the viewer at "Step 15 of 17", the next step forward doing nothing, never saying it was done.
  it('in Capstan counts only the steps that play before its end, and is done at the end', () => {
    const { show } = watched({ id: 'capstan-bars' });
    expect(show.place).toEqual({ step: 15, of: 14, going: false });
    expect(show.stops.slice(0, -1).every((stop) => stop < show.end)).toBe(true);
  });

  // A stroke lights the part it reaches, with where it was made from as a ring and where it was aimed as a mark, hinted
  // and watched. The words alone ("Click to thrust what you carry.") leave a person thrusting the pole short of the dog
  // in Rope swing and loft, or of the latch in Well windlass; the part alone, for a part out of sight (behind the
  // brushes in Cabinet behind the partition), is nothing a person could copy.
  it('lights the part a stroke reaches, with where it was made from as a ring and where it was aimed as a mark', () => {
    const { sol } = watched({ id: 'rope-swing-loft' });
    const jab = sol.played.find((p) => p.call.act === 'stroke')!;
    expect(jab.stand).toEqual([-2.75, 0, expect.closeTo(0.7, 6)]);
    expect(jab.aim).toBeDefined();
    expect(jab.lit).toEqual({ body: 'dog', stand: jab.stand, aim: jab.aim });
    expect(litAt(sol, jab.step)).toEqual({ body: 'dog', stand: jab.stand, aim: jab.aim });
    expect(hint(sol, build(roomById('rope-swing-loft')!), jab.before)).toEqual({
      lit: { body: 'dog', stand: jab.stand, aim: jab.aim }, say: 'Stand in the lit ring, put the crosshair on the lit mark and click to thrust what you carry.',
    });
  });

  it('says Shift for a long stroke, and lights where to stand and aim for one that reaches no part in sight', () => {
    // Cabinet behind the partition: the pole is thrust blind through the brushes over the slot at the latch's tail.
    const { sol } = watched({ id: 'cabinet-behind-the-partition', variant: 2 });
    const blindStrokes = sol.played.filter((p) => p.call.act === 'stroke');
    expect(blindStrokes.length).toBeGreaterThan(0);
    for (const blindStroke of blindStrokes) {
      expect(blindStroke.lit?.stand).toEqual(blindStroke.stand);
      expect(blindStroke.lit?.aim).toEqual(blindStroke.aim);
      expect(hint(sol, build(roomById('cabinet-behind-the-partition')!, 2), blindStroke.before).say).toMatch(/^Stand in the lit ring, put the crosshair on the lit mark and (shift-)?click to thrust/);
    }
    const gate = watched({ id: 'gate-latch', variant: 2 }).sol;
    const long = gate.played.find((p) => p.call.act === 'stroke' && p.call.long)!;
    expect(hint(gate, build(roomById('gate-latch')!, 2), long.before).say).toMatch(/and shift-(right-)?click to/);
  });
});
