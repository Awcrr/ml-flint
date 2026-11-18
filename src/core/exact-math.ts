//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// Correctly rounded sines, cosines, tangents, their inverses and cube roots, and V8's hypot, the same to the bit in every
// JavaScript engine, for the physics and the rooms: src/core and src/rooms call `trig.sin` and the rest, never Math's own
// (tests/exact-math.test.ts sees to it).
//
// Why: engines differ in the last bit of Math.sin and the rest (Node 22 and the harness's Chromium on one input in ten
// or so), and the physics feeds each answer back, step after step, as the rooms build their start from them. So a run
// recorded in the page would drift from its replay in node. A recording must play back alike wherever it is played.
// These work each out in double-double arithmetic, about 104 bits, from + - * / and sqrt, which IEEE 754 makes exact
// everywhere, and round once, to the double nearest the true value, as Chromium does.
//
// Drawing (src/view, src/play, three.js) keeps Math's, some thirty times faster: a frame makes thousands of calls where
// a step makes a hundred at most. Math.sqrt is the same everywhere already. Math.hypot is not: Safari's and V8's differ
// in the last bit on a third of inputs, so a run played in Safari would come apart from its replay in node and
// Chromium. `trig.hypot` is V8's, step for step, not a correctly rounded one, so that what node and Chromium work out
// is kept to the bit, and every recording made in either plays back. Math.exp, log and pow differ too but have no
// version here: the core and the rooms call none (the test refuses them), and their few powers beyond squares, x ** 3
// of constants, come out alike in node, Chromium and Safari.

/** A double-double: a value as the unevaluated sum of two doubles, the second under half an ulp of the first. */
type Double2 = readonly [number, number];

const SPLITTER = 134217729; // 2^27 + 1
/** pi/2 as the sum of three doubles. */
const HALF_PI = [1.5707963267948966, 6.123233995736766e-17, -1.4973849048591698e-33];
/** 1/n! for n from 0 to 31, as double-doubles. */
const INVERSE_FACTORIAL: Double2[] = [
  [1, 0], [1, 0], [0.5, 0], [0.16666666666666666, 9.25185853854297e-18], [0.041666666666666664, 2.3129646346357427e-18],
  [0.008333333333333333, 1.1564823173178714e-19], [0.001388888888888889, -5.300543954373577e-20],
  [0.0001984126984126984, 1.7209558293420705e-22], [2.48015873015873e-05, 2.1511947866775882e-23],
  [2.7557319223985893e-06, -1.858393274046472e-22], [2.755731922398589e-07, 2.3767714622250297e-23],
  [2.505210838544172e-08, -1.448814070935912e-24], [2.08767569878681e-09, -1.20734505911326e-25],
  [1.6059043836821613e-10, 1.2585294588752098e-26], [1.1470745597729725e-11, 2.0655512752830745e-28],
  [7.647163731819816e-13, 7.03872877733453e-30], [4.779477332387385e-14, 4.399205485834081e-31],
  [2.8114572543455206e-15, 1.6508842730861433e-31], [1.5619206968586225e-16, 1.1910679660273754e-32],
  [8.22063524662433e-18, 2.2141894119604265e-34], [4.110317623312165e-19, 1.4412973378659527e-36],
  [1.9572941063391263e-20, -1.3643503830087908e-36], [8.896791392450574e-22, -7.911402614872376e-38],
  [3.868170170630684e-23, -8.843177655482344e-40], [1.6117375710961184e-24, -3.6846573564509766e-41],
  [6.446950284384474e-26, -1.9330404233703465e-42], [2.4795962632247976e-27, -1.2953730964765229e-43],
  [9.183689863795546e-29, 1.4303150396787322e-45], [3.279889237069838e-30, 1.5117542744029879e-46],
  [1.1309962886447716e-31, 1.0498015412959506e-47], [3.7699876288159054e-33, 2.5870347832750324e-49],
  [1.216125041553518e-34, 5.586290567888806e-51],
];
/** The series' last terms: past 1/29!, (pi/4)^29/29! is under 2^-110 of a sine or cosine. */
const TERMS = 14;
/** Beyond this the arguments are left to the engine: no room comes near it, and it keeps every product finite. */
const LARGEST = 2 ** 20, SMALLEST = 2 ** -500;

/** The engine's own: the first answer of angleOf and cbrt, and what is left to the engine. */
const native = Math;

function twoSum({ a, b }: { a: number; b: number }): Double2 {
  const sum = a + b, bPart = sum - a;
  return [sum, (a - (sum - bPart)) + (b - bPart)];
}

/** a + b, |a| >= |b|. */
function fastTwoSum({ a, b }: { a: number; b: number }): Double2 {
  const sum = a + b;
  return [sum, b - (sum - a)];
}

/** a * b exactly, by Dekker's splitting (no fused multiply-add in JavaScript). */
function twoProduct({ a, b }: { a: number; b: number }): Double2 {
  const product = a * b;
  const aSplit = SPLITTER * a, aHigh = aSplit - (aSplit - a), aLow = a - aHigh;
  const bSplit = SPLITTER * b, bHigh = bSplit - (bSplit - b), bLow = b - bHigh;
  return [product, ((aHigh * bHigh - product) + aHigh * bLow + aLow * bHigh) + aLow * bLow];
}

function plus({ x, y }: { x: Double2; y: Double2 }): Double2 {
  const [sum, sumError] = twoSum({ a: x[0], b: y[0] });
  const [low, lowError] = twoSum({ a: x[1], b: y[1] });
  const [high, error] = fastTwoSum({ a: sum, b: sumError + low });
  return fastTwoSum({ a: high, b: error + lowError });
}

const negated = ({ x }: { x: Double2 }): Double2 => [-x[0], -x[1]];

function times({ x, y }: { x: Double2; y: Double2 }): Double2 {
  const [product, error] = twoProduct({ a: x[0], b: y[0] });
  return fastTwoSum({ a: product, b: error + (x[0] * y[1] + x[1] * y[0]) });
}

function over({ x, y }: { x: Double2; y: Double2 }): Double2 {
  const first = x[0] / y[0];
  let rest = plus({ x, y: negated({ x: times({ x: y, y: [first, 0] }) }) });
  const second = rest[0] / y[0];
  rest = plus({ x: rest, y: negated({ x: times({ x: y, y: [second, 0] }) }) });
  return plus({ x: fastTwoSum({ a: first, b: second }), y: [rest[0] / y[0], 0] });
}

/** The square root of a positive double-double: the engine's, and one Newton step. */
function root({ x }: { x: Double2 }): Double2 {
  const first = Math.sqrt(x[0]);
  const rest = plus({ x, y: negated({ x: twoProduct({ a: first, b: first }) }) });
  return fastTwoSum({ a: first, b: rest[0] / (2 * first) });
}

/**
 * One step of Horner's rule in double-double, value * square + term: times and then plus, written out with no arrays,
 * as it runs thirty times a call. The square comes split already (see twoProduct).
 */
function hornerStep({ value, square, squareSplit, term }: { value: Double2; square: Double2; squareSplit: Double2; term: Double2 }): Double2 {
  const [high, low] = value;
  const product = high * square[0];
  const highSplit = SPLITTER * high, highHigh = highSplit - (highSplit - high), highLow = high - highHigh;
  let error = ((highHigh * squareSplit[0] - product) + highHigh * squareSplit[1] + highLow * squareSplit[0]) + highLow * squareSplit[1];
  error += high * square[1] + low * square[0];
  const productHigh = product + error, productLow = error - (productHigh - product);
  const sum = productHigh + term[0], sumPart = sum - productHigh, sumError = (productHigh - (sum - sumPart)) + (term[0] - sumPart);
  const lows = productLow + term[1], lowsPart = lows - productLow, lowsError = (productLow - (lows - lowsPart)) + (term[1] - lowsPart);
  const middle = sumError + lows, partial = sum + middle, partialError = middle - (partial - sum) + lowsError;
  const result = partial + partialError;
  return [result, partialError - (result - partial)];
}

/** The sine and cosine of a double-double r, |r| <= pi/4 or a little over, by their series. */
function sineAndCosineNear({ r }: { r: Double2 }): { sine: Double2; cosine: Double2 } {
  const square = times({ x: r, y: r });
  const split = SPLITTER * square[0], squareSplit: Double2 = [split - (split - square[0]), square[0] - (split - (split - square[0]))];
  let sine: Double2 = [0, 0], cosine: Double2 = [0, 0];
  for (let n = TERMS; n >= 0; n--) {
    const odd = INVERSE_FACTORIAL[2 * n + 1], even = INVERSE_FACTORIAL[2 * n];
    sine = hornerStep({ value: sine, square, squareSplit, term: n % 2 ? [-odd[0], -odd[1]] : odd });
    cosine = hornerStep({ value: cosine, square, squareSplit, term: n % 2 ? [-even[0], -even[1]] : even });
  }
  return { sine: times({ x: sine, y: r }), cosine };
}

/** The sine and cosine of a double x, |x| <= LARGEST: x less the nearest multiple of pi/2, each product exact. */
function sineAndCosine({ x }: { x: number }): { sine: Double2; cosine: Double2 } {
  const k = Math.round(x / HALF_PI[0]);
  let r: Double2 = [x, 0];
  for (const part of HALF_PI) r = plus({ x: r, y: negated({ x: twoProduct({ a: k, b: part }) }) });
  const { sine, cosine } = sineAndCosineNear({ r });
  switch (((k % 4) + 4) % 4) {
    case 0: return { sine, cosine };
    case 1: return { sine: cosine, cosine: negated({ x: sine }) };
    case 2: return { sine: negated({ x: sine }), cosine: negated({ x: cosine }) };
    default: return { sine: negated({ x: cosine }), cosine: sine };
  }
}

/**
 * The angle of the point (x, y), as double-doubles: the engine's angle, within an ulp or so, put right by the angle
 * between it and the point, whose tangent is (y cos a - x sin a) / (x cos a + y sin a). That angle is under 1e-15,
 * so its tangent is it to well past the last bit.
 */
function angleOf({ y, x }: { y: Double2; x: Double2 }): Double2 {
  const first = native.atan2(y[0], x[0]);
  const { sine, cosine } = sineAndCosine({ x: first });
  const across = plus({ x: times({ x: y, y: cosine }), y: negated({ x: times({ x, y: sine }) }) });
  const along = plus({ x: times({ x, y: cosine }), y: times({ x: y, y: sine }) });
  return plus({ x: [first, 0], y: over({ x: across, y: along }) });
}

/** Whether the engine's answer is left as it is: zeros, infinities and NaN, which every engine answers alike. */
const special = (x: number): boolean => x === 0 || !Number.isFinite(x) || Math.abs(x) > LARGEST || Math.abs(x) < SMALLEST;

function exactSin(x: number): number {
  return special(x) ? native.sin(x) : sineAndCosine({ x }).sine[0];
}

function exactCos(x: number): number {
  return special(x) ? native.cos(x) : sineAndCosine({ x }).cosine[0];
}

function exactTan(x: number): number {
  if (special(x)) return native.tan(x);
  const { sine, cosine } = sineAndCosine({ x });
  return over({ x: sine, y: cosine })[0];
}

function exactAtan2(y: number, x: number): number {
  const outside = (v: number) => v === 0 || !Number.isFinite(v) || Math.abs(v) > 2 ** 400 || Math.abs(v) < 2 ** -400;
  return outside(y) || outside(x) ? native.atan2(y, x) : angleOf({ y: [y, 0], x: [x, 0] })[0];
}

/**
 * Under 2^-26 the angle itself, as Chromium gives it: its one shortcut, which is not correctly rounded from about 1.354e-8
 * up (atan(x) is a little under x there), and which the recordings made in it keep.
 */
function exactAtan(x: number): number {
  if (Math.abs(x) < 2 ** -26) return x;
  return special(x) ? native.atan(x) : angleOf({ y: [x, 0], x: [1, 0] })[0];
}

/** sqrt(1 - x^2) for |x| < 1, as a double-double: (1 - x) and (1 + x) are exact as double-doubles. */
const complement = ({ x }: { x: number }): Double2 => root({ x: times({ x: twoSum({ a: 1, b: -x }), y: twoSum({ a: 1, b: x }) }) });

function exactAsin(x: number): number {
  return special(x) || Math.abs(x) >= 1 ? native.asin(x) : angleOf({ y: [x, 0], x: complement({ x }) })[0];
}

function exactAcos(x: number): number {
  return special(x) || Math.abs(x) >= 1 ? native.acos(x) : angleOf({ y: complement({ x }), x: [x, 0] })[0];
}

/** The engine's cube root, put right by a Newton step on its cube, which is worked out exactly. */
function exactCbrt(x: number): number {
  if (special(x)) return native.cbrt(x);
  const first = native.cbrt(x);
  const [square, squareError] = twoProduct({ a: first, b: first });
  const cube = twoProduct({ a: square, b: first }), cubeRest = twoProduct({ a: squareError, b: first });
  const excess = plus({ x: plus({ x: cube, y: [-x, 0] }), y: cubeRest });
  return first - excess[0] / (3 * square);
}

/**
 * Math.hypot as V8 works it out (MathHypot in its src/builtins/math.tq): each value over the largest, their squares
 * summed with Kahan's compensation, and the root of the sum times the largest. An infinity answers Infinity, even beside
 * a NaN, and all zeros 0, as the language asks. Adapted from V8, Copyright 2014 the V8 project authors, under the
 * BSD license in ACKNOWLEDGEMENTS.
 */
function v8Hypot(...values: number[]): number {
  let largest = 0, anyNaN = false;
  for (const value of values) {
    if (Number.isNaN(value)) anyNaN = true;
    else if (Math.abs(value) > largest) largest = Math.abs(value);
  }
  if (largest === Infinity) return Infinity;
  if (anyNaN) return NaN;
  if (largest === 0) return 0;
  let sum = 0, compensation = 0;
  for (const value of values) {
    const scaled = Math.abs(value) / largest;
    const summand = scaled * scaled - compensation;
    const preliminary = sum + summand;
    compensation = (preliminary - sum) - summand;
    sum = preliminary;
  }
  return Math.sqrt(sum) * largest;
}

/**
 * These under Math's names, called as Math's would be: `trig.sin(a)` for `Math.sin(a)`, the same length, so no line of
 * a room grows. A namespace, not names of their own, so that none meets a room's own `sin` or `cos`.
 */
export const trig = {
  sin: exactSin, cos: exactCos, tan: exactTan, atan: exactAtan, atan2: exactAtan2, asin: exactAsin, acos: exactAcos, cbrt: exactCbrt,
  hypot: v8Hypot,
} as const;
