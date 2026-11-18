//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// What the watch page's charts reckon their axes and labels by: the list of a page of memento runs (watch.ts), and the
// overview of a suite's runs (overview.ts).

/** The middle of some numbers, or null if there are none. */
export const median = ({ values }: { values: number[] }) => {
  if (!values.length) return null;
  const sorted = [...values].sort((first, second) => first - second);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
/** A number as an axis or a label gives it: whole, or to a tenth. */
export const plain = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1));
/** A round step for an axis from zero up past `most`, in about four: 1, 2 or 5 times a power of ten. */
export const tickStep = ({ most }: { most: number }) => {
  const rough = Math.max(most, 1e-6) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((multiple) => multiple * power).find((step) => step >= rough)!;
};
