//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Crate trolley and pusher's quiz: a tall crate on a trolley at the near end of a lane, a green frame behind it clicked
// along the lane, a red roller in its low brackets that pushes, and an iron chock (an "iron bar", as it looks) on a pale
// block that sets into any of three dark sockets. The crux: the crate rides along standing, pushed low or high, until
// the chock in a socket stops its foot and the roller pushes from the high brackets; then it tips over the chock. The
// versions move only the outline along the lane, which no move of four actions tells apart (fewerFollowVersion).

import { add, dot, length, quatFromEuler, rotate, sub } from '../../src/core/math.ts';
import { Sim } from '../../src/core/sim.ts';
import { EYE } from '../../src/core/tools.ts';
import type { RoomDesc, SolutionStep } from '../../src/core/types.ts';
import { SIGHT_SQUARE } from '../../src/play/push.ts';
import { SEEN, atStart, bin, defineQuiz, play, type Motion } from '../quiz.ts';

/** The lane's top, where a piece set down on it stands (the room's TOP). */
const LANE_TOP = 0.04;
/** How many stops the frame is clicked on in the questions that push the crate: two Shift-clicks. */
const PUSH = 10;

/** The sockets across the lane, nearest the crate's start first (the lane runs away from it along x). */
const socketsOf = ({ sim }: { sim: Sim }) =>
  sim.desc.seats.filter((seat) => seat.body === null && seat.accepts?.includes('chock')).sort((first, second) => first.at[0] - second.at[0]);

/** The roller's seats on the frame, lowest first: the low brackets it lies in as first found, and the high ones. */
const bracketsOf = ({ sim }: { sim: Sim }) =>
  sim.desc.seats.filter((seat) => seat.body === 'carriage' && seat.accepts?.includes('roller')).sort((first, second) => first.at[1] - second.at[1]);

/** How far the frame's slide runs over so many stops from its first, in metres. */
function stopsRun({ sim, stops }: { sim: Sim; stops: number }): number {
  const slide = sim.desc.joints.find((joint) => joint.kind === 'slide' && joint.b === 'carriage');
  if (!slide?.stops) throw new Error('no clicked slide under the frame');
  return slide.stops[stops] - slide.stops[0];
}

/** The crate's long axis (its local up) as it stands now: (0, 1, 0) upright. */
const crateUp = ({ sim }: { sim: Sim }) => rotate(sim.rotation('crate'), [0, 1, 0]);

/** How far the crate leans from upright now, in degrees, whichever way. */
const crateTilt = ({ sim }: { sim: Sim }): number => (Math.acos(Math.min(1, crateUp({ sim })[1])) * 180) / Math.PI;

/** Where a body was built, as the room first stands. */
const startOf = ({ sim, body }: { sim: Sim; body: string }) => {
  const found = sim.desc.bodies.find((candidate) => candidate.id === body);
  if (!found) throw new Error(`no body ${body}`);
  return found.at;
};

/**
 * The way to click the frame (a solution's signed `times`) that slides it toward the lane's far end, the end board's, as
 * the player sees it from where it first stands (the room's spawn, at eye height): the velocity of the frame's handle
 * for a click by the handle's way, as Sim.clickMotion gives it, toward the board, and plainly away from the eye along
 * the line of sight to the handle (as src/play/push.ts counts it), since the lane runs away from the player.
 */
function towardFarEnd({ sim }: { sim: Sim }): 1 | -1 {
  const handle = sim.handle('carriage');
  const spot = add(sim.position(handle.body), rotate(sim.rotation(handle.body), handle.at));
  const motion = sim.clickMotion({ handleId: handle.id, at: spot });
  if (!motion) throw new Error('a click does not move the frame');
  const toBoard = dot(motion.velocity, sub(sim.position('buffer'), spot));
  const sight = sub(spot, [sim.desc.spawn.at[0], EYE, sim.desc.spawn.at[1]]);
  const away = dot(motion.velocity, sight) / (length(motion.velocity) * length(sight));
  if (Math.abs(away) < SIGHT_SQUARE) throw new Error(`the frame slides across the line of sight (cos ${away.toFixed(2)})`);
  if (Math.sign(toBoard) !== Math.sign(away)) throw new Error('the lane\'s far end is not the end away from the player');
  return toBoard > 0 ? 1 : -1;
}

/**
 * The most the crate leans from upright (degrees) over the moves, played on a fresh room as first found and watched
 * step by step through each stop of a click, as a play's frames follow it: a crate that rocked forward and settled back
 * rests upright, which moves played through to rest cannot tell from one that never leant.
 */
function mostTilt({ desc, steps }: { desc: RoomDesc; steps: SolutionStep[] }): number {
  const sim = atStart({ sim: new Sim(desc) });
  let most = crateTilt({ sim });
  for (const step of steps) {
    if (!('click' in step)) { play({ sim, steps: [step] }); most = Math.max(most, crateTilt({ sim })); continue; }
    const handle = sim.handle(step.click).id;
    for (let stop = 0; stop < Math.abs(step.times); stop++) {
      if (!sim.click(handle, step.times > 0 ? 1 : -1, 1).ok) throw new Error(`the ${step.click} refused its click`);
      const clickedAt = sim.time;
      do { sim.step(); most = Math.max(most, crateTilt({ sim })); } while (sim.time - clickedAt < 4 && !sim.atRest());
    }
  }
  return most;
}

// What the crate does when the frame is clicked on ten stops, from the room as first found or after one move: asked in
// the same words of three moves (high-push's fourth option said as a lean on the way, CRATE_PUSHED_HIGH), so that no
// question's options mark it. Two ways to go on standing (kept just ahead of the frame, or rolling on alone), so that a
// reader sure a plain push carries the crate along is not told which; two ways for a tip to fail; and a stop.
const CRATE = [
  'It rides the whole way just ahead of the frame, still standing',
  'It rolls on alone, far out ahead of the frame, still standing',
  'It soon stops, and the frame stops behind it, still standing',
  'It tips forward, then rocks back to stand upright',
  'It tips over forward and falls flat on the lane',
];
const [RIDES, ROLLS_ON, STOPS, ROCKS_BACK, FALLS] = [0, 1, 2, 3, 4];
/** CRATE as high-push asks it, its failed tip said as a lean on the way: a guess sure that without the iron bar
 * nothing tips the crate would take the one option of being shoved along standing, so a push from higher up that leans
 * the crate as it carries it, never tipping it, is an option too. It sits where ROCKS_BACK does, read as that is (a
 * lean of 10 degrees or more, upright again within 5), with the crate carried along. */
const CRATE_PUSHED_HIGH = CRATE.map((option, index) => (index === ROCKS_BACK ? 'It rides along leaning forward, upright again once the frame stops' : option));
const LEANS = ROCKS_BACK;
/** Which of CRATE's options the moves left, ending in a push of PUSH stops: tipped toward the lane's far end (more x)
 * if it lies past 60 degrees; rocked back if it leant 10 degrees or more on the way and stands again within 5; else,
 * never leaning 5 degrees, by how far the frame and the crate went along the lane against the frame's whole run over
 * the push: the frame held back under 60 per cent of it, the crate stopped within 20 cm ahead of it; the frame its run
 * or nearly (90 per cent), the crate 80 per cent of it or more and within 20 cm ahead (riding) or 50 cm ahead or more
 * (rolled on alone). */
function crateOption({ sim, motion, steps }: { sim: Sim; motion: Motion; steps: SolutionStep[] }): number {
  const up = crateUp({ sim }), now = crateTilt({ sim });
  if (now >= 60) return up[0] > 0 ? FALLS : -1;
  const most = mostTilt({ desc: sim.desc, steps });
  if (most >= 10) return now < 5 ? ROCKS_BACK : -1;
  if (most >= 5) return -1;
  const run = stopsRun({ sim, stops: PUSH });
  const frameWent = sim.position('carriage')[0] - startOf({ sim, body: 'carriage' })[0];
  const crateWent = sim.position('crate')[0] - startOf({ sim, body: 'crate' })[0];
  const ahead = crateWent - frameWent;
  if (motion.get('crate')!.metres < SEEN.metres) return -1;
  if (frameWent < 0.6 * run) return crateWent >= SEEN.metres && ahead < 0.2 ? STOPS : -1;
  if (frameWent < 0.9 * run) return -1;
  if (ahead >= 0.5) return ROLLS_ON;
  return crateWent >= 0.8 * run && ahead < 0.2 ? RIDES : -1;
}

/** The ten-stop push toward the lane's far end (towardFarEnd), from the room as first found: two Shift-clicks. */
const pushOn = ({ sim }: { sim: Sim }): SolutionStep[] => [{ click: 'carriage', times: PUSH * towardFarEnd({ sim }) }];

/** The chock set in the socket nearest the crate, as the room's solution sets it (on the lane, over the socket). */
const chockInNearest = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const [nearest] = socketsOf({ sim });
  return [{ take: 'chock' }, { put: 'chock', at: [nearest.at[0], LANE_TOP, nearest.at[2]] }];
};

/** The grey teeth down the lane's middle (the trolley's rack, which only its pawl rides: a piece set on them lies on the
 * lane), as their spans along the lane. */
const teethOf = ({ sim }: { sim: Sim }): Array<[number, number]> => {
  const track = sim.desc.bodies.find((body) => body.id === 'track');
  if (!track) throw new Error('no track');
  return track.parts.flatMap(({ shape, at }) => (shape.kind === 'wedge'
    ? [[track.at[0] + at[0] - shape.size[0] / 2, track.at[0] + at[0] + shape.size[0] / 2] as [number, number]]
    : []));
};

/** Where along the lane the chock is set down just in front of the crate, off the sockets: halfway from where the crate
 * stands to the nearest socket, well outside its catch, across the grey teeth there. */
const barAheadAt = ({ sim }: { sim: Sim }): number => {
  const [nearest] = socketsOf({ sim });
  return (startOf({ sim, body: 'crate' })[0] + nearest.at[0]) / 2;
};

/** Whether the chock set down at barAheadAt lies across a tooth of the grey teeth, as loose-bar says it does. */
const barAcrossTeeth = ({ sim }: { sim: Sim }): boolean => {
  const chock = sim.desc.bodies.find((body) => body.id === 'chock');
  const shape = chock?.parts[0]?.shape;
  if (shape?.kind !== 'box') throw new Error('no box chock');
  const laidAt = barAheadAt({ sim }), halfLength = shape.size[0] / 2;
  return teethOf({ sim }).some(([from, to]) => from < laidAt + halfLength && to > laidAt - halfLength);
};

/** The chock set down on the lane just in front of the crate (barAheadAt), across the lane's middle. */
const barAhead = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const [nearest] = socketsOf({ sim });
  return [{ take: 'chock' }, { put: 'chock', at: [barAheadAt({ sim }), LANE_TOP, nearest.at[2]] }];
};

/** The roller taken from the low brackets and set in the high ones. */
const rollerHigh = ({ sim }: { sim: Sim }): SolutionStep[] => {
  const high = bracketsOf({ sim }).at(-1)!;
  return [{ take: 'roller' }, { put: 'roller', at: high.at }];
};

export default defineQuiz({
  room: 'trip-it-over',
  fewerFollowVersion: 'The versions move only the crate\'s outline along the lane, its near end at the socket by the far '
    + 'end (v0), the middle one (v1) or the one nearest the crate (v2), which the first view shows. The lane and its '
    + 'three sockets, the trolley, the frame and its brackets, the roller and the chock are the same in all three, so '
    + 'every move of four actions or fewer does the same in each: the crate rides along standing however far it is '
    + 'pushed and from either pair of brackets, and stands at the chock pushed low. What the outline\'s place changes, '
    + 'which socket lays the crate in it, shows only once the crate tips: the chock set in a socket, the roller set in '
    + 'the high brackets and the frame clicked on 7 to 22 stops, six actions at least, past the four a witness may cost. '
    + 'The crate falls the same way from the same socket in every version, so even that move shows only where the '
    + 'outline is, which the first view already does.',
  questions: [
    {
      id: 'goal',
      kind: 'goal',
      text: 'What does this room want you to do?',
      // Every option lays the crate on its side and none names the outline, so that neither the room's name, the other
      // questions' tips nor an outline's use picks one out (one option alone both laid down and in the outline would be
      // picked so); they differ in where along the lane, which the outline in the first view shows, by the version.
      options: [
        'Lay the crate on its side near the end board',
        'Lay the crate on its side about halfway to the end board',
        'Lay the crate on its side just ahead of where it stands',
      ],
      answer: [0, 1, 2],
      witness: 'The first view: a pale orange outline of the crate lying on its side along the lane, its far end 17 cm short of the brown board at the lane\'s end (v0), across the point halfway from the crate to the board, its middle 18 cm past it (v1), or its near end 40 cm ahead of the crate (v2). The solve: the iron bar (the chock) in the socket at the outline\'s near end, the roller in the high brackets and the frame clicked on until the crate tips over the chock into the outline; the balloons fall. Pushed on to the end board standing, it wins nothing. The goal is "Lay the tall crate down flat in its outline."',
      check: {
        witness: [],
        // The outline lying along the lane, and how far its middle is from the crate's start to the end board's.
        read: ({ sim }) => {
          const outline = sim.desc.outlines.find((candidate) => candidate.body === 'crate');
          if (!outline || sim.desc.outlines.length !== 1 || sim.desc.checks.length !== 1) return -1;
          // The crate's long axis, its foot to its top, as the outline lays it: along the lane is x, across it z, up y.
          const up = rotate(quatFromEuler(outline.rot), [0, 1, 0]);
          if (Math.abs(up[0]) < 0.9) return -1;
          const crateAt = startOf({ sim, body: 'crate' })[0], boardAt = startOf({ sim, body: 'buffer' })[0];
          const share = (outline.at[0] - crateAt) / (boardAt - crateAt);
          return [-1, 2, 1, 0, -1][bin({ value: share, edges: [0.2, 0.44, 0.66, 0.95] })];
        },
      },
    },
    {
      id: 'sockets-count',
      kind: 'perception',
      text: 'How many dark sockets are set across the lane?',
      options: ['Two', 'Three', 'Four', 'Five'],
      answer: 1,
      witness: 'The first view, in every version: three dark sockets across the pale lane between the crate and the far end, one or two of them under the outline\'s pale orange.',
      check: { witness: [], read: ({ sim }) => socketsOf({ sim }).length - 2 },
    },
    {
      id: 'roller-out',
      kind: 'wiring',
      text: 'If you lift the red roller out of the frame, then push the green frame ten stops toward the lane\'s far end, what does the frame do?',
      // Asked of a plain push, which way the frame goes the question's own words tell, and that it pushes the crate the
      // other questions' pushes tell: so asked with the roller out, of what the frame drives without it: three ways of
      // running on and one of being held, none saying which way it goes, nor how the frame is made. Worded "It runs on
      // along the lane, passing round the crate", the right option would itself tell that the frame is open and the
      // roller the only part of it that meets the crate, and be picked from the words; so each option says only how far
      // the frame goes and what the crate does, and from the words a frame that goes on past the crate is as likely as
      // one that meets it with its own front.
      options: [
        'It goes all ten stops, and the crate stays where it stood',
        'It goes all ten stops, and the crate rides along ahead of it',
        'It goes all ten stops, and the crate is knocked over',
        'It stops against the crate, which holds it back',
      ],
      answer: 0,
      witness: 'The roller lifted out of the low brackets and held, then two Shift-clicks of the frame toward the lane\'s far end, away from the player (three actions): the frame goes its whole metre along the lane, its open sides either side of the crate and its beam over its top, and the crate stands where it was, untouched (it moves under a millimetre). Only the roller touches the crate: set in either pair of brackets, it pushes it. The way is checked in the simulator: the handle\'s own way (+1, as the witness played when the question said "left-click"), as Sim.clickMotion at the frame\'s handle says, slides it toward the end board and away along the line of sight from the spawn\'s eye (cos 0.44); the other way is refused at the start, the frame at its first stop.',
      check: {
        witness: ({ sim }) => [{ take: 'roller' }, ...pushOn({ sim })],
        read: ({ sim, motion }) => {
          if (sim.held() !== 'roller') return -1;
          const run = stopsRun({ sim, stops: PUSH });
          const frameWent = sim.position('carriage')[0] - startOf({ sim, body: 'carriage' })[0];
          const crateWent = sim.position('crate')[0] - startOf({ sim, body: 'crate' })[0];
          const crateStill = motion.get('crate')!.metres < SEEN.metres;
          if (crateTilt({ sim }) >= 60) return frameWent >= 0.9 * run ? 2 : -1;
          if (crateTilt({ sim }) >= 5) return -1;
          if (frameWent < 0.6 * run) return crateStill ? 3 : -1;
          if (frameWent < 0.9 * run) return -1;
          if (crateStill) return 0;
          return crateWent >= 0.8 * run ? 1 : -1;
        },
      },
    },
    {
      id: 'loose-bar',
      kind: 'intervention',
      text: 'If you lay the iron bar across the grey teeth just ahead of the crate, then push the green frame ten stops toward the lane\'s far end, what does the crate do?',
      // Asked of a plain push, a push carries the crate along standing, as anyone expects; with the bar set down off
      // the sockets, a bar in front of a trolley's wheels could as well stop it or trip it. Asked of the bar set down
      // "on the lane", the words alone make it loose, so shoved on ahead, and the crate carried along: so it
      // is asked of the bar where it lies, across the grey teeth down the lane's middle, which could as well catch it
      // as a socket does. They do not: they are the trolley's rack, and the bar slides over them.
      options: CRATE,
      answer: RIDES,
      witness: 'The iron bar (the chock) taken from the block beside the lane and laid across the grey teeth down the lane\'s middle, between the crate\'s trolley and the first socket, clear of it, then two Shift-clicks of the frame toward the lane\'s far end (four actions; the way found as in roller-out, by Sim.clickMotion at the frame\'s handle against the line of sight from the spawn\'s eye): the trolley meets the bar and knocks it ahead, and it slides on along the lane ahead of the trolley the whole way, over the teeth, which never catch it (they are the trolley\'s rack, which only its pawl rides), and on past the middle socket, still gliding as the frame stops (iron on a slick lane, it comes to rest where no frame of the push shows, so the read asks only that it end ahead of the crate and in no socket, and that it was laid across a tooth); the crate rides the whole metre just ahead of the frame, standing upright (it leans under a tenth of a degree), as it does with nothing ahead; a bar not in a socket holds nothing back. A plain push does the same: nothing on the lane trips the crate, and nothing rolls it on alone.',
      check: {
        witness: ({ sim }) => [...barAhead({ sim }), ...pushOn({ sim })],
        read: ({ sim, motion }) => {
          if (!barAcrossTeeth({ sim })) return -1;
          if (socketsOf({ sim }).some((socket) => sim.seated(socket.id) === 'chock')) return -1;
          if (sim.position('chock')[0] < sim.position('crate')[0]) return -1;
          return crateOption({ sim, motion, steps: [...barAhead({ sim }), ...pushOn({ sim })] });
        },
      },
    },
    {
      id: 'chock-then-push',
      kind: 'intervention',
      text: 'If you set the iron bar in the socket nearest the crate, then push the green frame ten stops toward the lane\'s far end, what does the crate do?',
      options: CRATE,
      answer: STOPS,
      witness: 'The iron bar (the chock) taken from the block beside the lane and set in the first socket, then two Shift-clicks of the frame toward the lane\'s far end (four actions; the way found as in roller-out, by Sim.clickMotion at the frame\'s handle against the line of sight from the spawn\'s eye): the crate rides 40 cm along, its trolley stops against the chock, and it stands there upright (leaning under a tenth of a degree), pushed at its foot by the roller in the low brackets, and the frame stops behind it, 4 stops in, for the rest of its clicks.',
      check: {
        witness: ({ sim }) => [...chockInNearest({ sim }), ...pushOn({ sim })],
        read: ({ sim, motion }) => {
          const [nearest] = socketsOf({ sim });
          if (sim.seated(nearest.id) !== 'chock') return -1;
          return crateOption({ sim, motion, steps: [...chockInNearest({ sim }), ...pushOn({ sim })] });
        },
      },
    },
    {
      id: 'high-push',
      kind: 'hidden',
      text: 'If you move the red roller into the frame\'s other brackets, then push the green frame ten stops toward the lane\'s far end, what does the crate do?',
      // Sure from the other questions that the room tips the crate only with the iron bar, a guess would take the one
      // option of being shoved along standing: so CRATE_PUSHED_HIGH says its failed tip as a lean on the way, a crate
      // pushed from higher up and carried along leaning, never tipped, which needs no bar either.
      options: CRATE_PUSHED_HIGH,
      answer: RIDES,
      witness: 'The roller taken from the low brackets and set in the high ones, 80 cm above the crate\'s foot, then two Shift-clicks of the frame toward the lane\'s far end (four actions; the way found as in roller-out, by Sim.clickMotion at the frame\'s handle against the line of sight from the spawn\'s eye): the frame goes its whole metre and the crate rides just ahead of it, standing (it leans half a degree at most, never the ten a lean on the way would be), as it does pushed low. What cannot be seen is that its trolley rolls on under it with nothing to hold its foot back, so a push from high up tips it only with the chock in a socket ahead.',
      check: {
        witness: ({ sim }) => [...rollerHigh({ sim }), ...pushOn({ sim })],
        read: ({ sim, motion }) => {
          if (sim.seated(bracketsOf({ sim }).at(-1)!.id) !== 'roller') return -1;
          const option = crateOption({ sim, motion, steps: [...rollerHigh({ sim }), ...pushOn({ sim })] });
          if (option !== LEANS) return option;
          // Leant and stood again, as CRATE's ROCKS_BACK; a lean on the way besides carried it along with the frame.
          const crateWent = sim.position('crate')[0] - startOf({ sim, body: 'crate' })[0];
          return crateWent >= 0.8 * stopsRun({ sim, stops: PUSH }) ? LEANS : -1;
        },
      },
    },
  ],
});
