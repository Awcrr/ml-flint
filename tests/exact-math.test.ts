//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The physics and the rooms work out sines, cosines and the rest with `trig` from src/core/exact-math.ts, correctly
// rounded, and hypotenuses as V8 does, never with Math's own, which differ in the last bit from one engine to another: a
// run recorded in the browser must play back to the bit in node (see exact-math.ts). Drawing (src/view, src/play,
// three.js) keeps Math's.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { trig } from '../src/core/exact-math.ts';

const root = resolve(import.meta.dirname, '..');
const EXACT_MATH = join(root, 'src/core/exact-math.ts');
/** Math's functions that `trig` stands in for. */
const COVERED = new Set(['sin', 'cos', 'tan', 'atan', 'atan2', 'asin', 'acos', 'cbrt', 'hypot']);
/** Math's functions that differ from engine to engine as those do, and have no exact version yet: unused here. */
const UNCOVERED = new Set(['exp', 'expm1', 'log', 'log1p', 'log2', 'log10', 'pow', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh']);

const sourceFiles = ({ folder }: { folder: string }): string[] => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  if (statSync(path).isDirectory()) return sourceFiles({ folder: path });
  return name.endsWith('.ts') ? [path] : [];
});

/** Strings and comments, so that a comment is told from code (a glob's './*.ts' opens none). */
const STRING_OR_COMMENT = /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;

/**
 * Each use of Math in some source's code (its comments blanked, its lines kept) that is not allowed there, as `line
 * Math.sin`: one of `functions`, or Math itself handed on, taken apart or looked up by name, which a scan cannot follow.
 */
function usesIn({ source, functions }: { source: string; functions: Set<string> }): string[] {
  const code = source.replace(STRING_OR_COMMENT, (match) => (match.startsWith('/') ? match.replace(/[^\n]/g, ' ') : match));
  return [...code.matchAll(/\bMath\b(\s*\.\s*(\w+))?/g)]
    .filter((use) => use[2] === undefined || functions.has(use[2]))
    .map((use) => `${code.slice(0, use.index).split('\n').length} ${use[0].replace(/\s/g, '')}`);
}

const physicsFiles = [...sourceFiles({ folder: join(root, 'src/core') }), ...sourceFiles({ folder: join(root, 'src/rooms') })]
  .filter((path) => path !== EXACT_MATH);
const usesInFiles = ({ functions }: { functions: Set<string> }) => physicsFiles
  .flatMap((path) => usesIn({ source: readFileSync(path, 'utf8'), functions }).map((use) => `${relative(root, path)}:${use}`));

describe('exact trig in the physics and the rooms', () => {
  it('finds the core and the rooms to scan', () => {
    expect(physicsFiles.length).toBeGreaterThan(200);
    expect(physicsFiles.some((path) => path.endsWith('src/core/sim.ts'))).toBe(true);
  });

  it('calls trig, never Math, for a sine, cosine, tangent, their inverses, a cube root or a hypotenuse', () => {
    // `trig.sin(a)` for `Math.sin(a)`: import { trig } from '../core/exact-math.ts'.
    expect(usesInFiles({ functions: COVERED })).toEqual([]);
  });

  it('calls none of the others that differ from engine to engine, which have no exact version yet', () => {
    // One wanted needs a version in exact-math.ts first, checked against Chromium's as those were.
    expect(usesInFiles({ functions: UNCOVERED })).toEqual([]);
  });

  it('would catch each way of calling Math, and not one in a comment', () => {
    const source = [
      'const a = Math.sin(x) + Math.abs(y) + trig.cos(x); // Math.cos in a comment',
      "/* Math.tan */ const b = Math . atan2(y, x), glob = './*.ts';",
      'const c = angles.map(Math.cos);',
      'const { sin } = Math;',
      'const M = Math;',
      "const d = Math['sin'](x);",
    ].join('\n');
    expect(usesIn({ source, functions: COVERED })).toEqual(['1 Math.sin', '2 Math.atan2', '3 Math.cos', '4 Math', '5 Math', '6 Math']);
  });
});

describe('trig', () => {
  // Inputs on which node 22's Math and Chromium 153's differ in the last bit, with Chromium's answers, which are
  // correctly rounded (exact-math.ts was checked against it on some 3.5 million inputs).
  const KNOWN: Record<keyof typeof trig, [number[], number][]> = {
    sin: [[[-1.0090700387954712], -0.8463368686703645], [[-3.987072352319956], 0.7482894171580264], [[-0.7119162008166313], -0.6532857470687242]],
    cos: [[[2.500182654708624], -0.8012529159372527], [[-2.4157633651047945], -0.7479492340638342], [[0.7547244615852833], 0.7284603388879795]],
    tan: [[[-0.8179020448587835], -1.067216224137083], [[-0.568892281036824], -0.6394068449245472], [[-0.5020013060420752], -0.5489039261617528]],
    atan: [[[-1.4110038466751575], -0.9542450920024995], [[-2.6613615788519382], -1.2113704619454875], [[2.503145079128444], 1.190723283717981]],
    atan2: [
      [[0.7556083993986249, -0.013562845531851053], 1.5887439690300846], [[-0.809972021728754, -0.0011455933563411236], -1.5722106874909711],
      [[-0.4533792370930314, 0.10137610835954547], -1.3508137501472317],
    ],
    asin: [[[0.5712265595793724], 0.6079994397562468], [[0.8368198489770293], 0.9914484460181813], [[0.5740876160562038], 0.6114894098298932]],
    acos: [[[0.4309111968614161], 1.1252940383799175], [[-0.2814877778291702], 1.8561405556146557], [[-0.19516404578462243], 1.767221036308796]],
    cbrt: [[[-4.3145792512223125], -1.627969072978468], [[2.9645514907315373], 1.436546425947204], [[3.3781817369163036], 1.50047122038411]],
    // Not node's and Chromium's difference but Safari's, which answers each of these an ulp lower: V8's answers.
    hypot: [
      [[-0.4659554213285446, -1.503415004350245], 1.5739666864234798],
      [[0.843158794566989, -0.16320149134844542, -0.018114879727363586], 0.8589992016885415],
      [[1.5545879267156124, -0.5870118038728833, 1.121430380269885, 1.8479906218126416], 2.7265366155391675],
    ],
  };

  it.each(Object.keys(KNOWN) as (keyof typeof trig)[])('%s rounds as Chromium does, to the bit', (name) => {
    const call = trig[name] as (...args: number[]) => number;
    for (const [args, expected] of KNOWN[name]) expect(call(...args)).toBe(expected);
  });

  it('works out hypot as V8 does, to the bit, wherever it runs', () => {
    // Node is V8: its Math.hypot is the answer. Room-sized values, tiny and large ones, and two to five of them.
    let seed = 20261020;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
    for (let index = 0; index < 100000; index++) {
      const scale = [1, 1e-3, 30, 1e-9, 1e12][index % 5];
      const values = Array.from({ length: 2 + (index % 4) }, () => (random() * 2 - 1) * scale);
      expect(trig.hypot(...values)).toBe(Math.hypot(...values));
    }
    expect(trig.hypot()).toBe(Math.hypot());
    expect(trig.hypot(3)).toBe(Math.hypot(3));
    expect(trig.hypot(NaN, Infinity)).toBe(Infinity);
    expect(trig.hypot(-0, -0)).toBe(0);
  });

  it('leaves zeros, infinities and NaN to Math, as every engine answers them alike', () => {
    for (const name of Object.keys(trig) as (keyof typeof trig)[]) {
      const call = trig[name] as (...args: number[]) => number, builtIn = Math[name] as (...args: number[]) => number;
      for (const x of [0, -0, Infinity, -Infinity, NaN]) for (const y of [1, -1]) expect(call(x, y)).toBe(builtIn(x, y));
    }
  });
});
