//
// For licensing see accompanying LICENSE file.
// Copyright (C) 2026 Apple Inc. All Rights Reserved.
//

// The results figure, which build.ts puts in the page: the paper's Figure 4, its left column, drawn here as the paper
// draws it (overleaf's figs/release_plot.tex, release_row.tex and plot_style.tex) in the page's look. Two plots, each
// model's solve rate against its release date at a cost limit of $500 and at one of $20 per environment: each model a
// marker in the paper's colour and shape, ringed in the ground's colour, with its name beside it as the paper sets it;
// the paper's grey line through the highest solve rate among models on any date; and the human testers' rate dashed across.
// The numbers are results.json's, from the paper's figs/data/eval_release_500.tex and eval_release.tex, and the grey
// line is worked out here from them and checked against the paper's own.
//
// Each plot is drawn three times, for a wide, a middling and a narrow plot, so that its words keep about the page's
// size and stay clear of each other at any width; style.css shows the one that fits, and the page's script marks a
// model in both plots and names its rates as a point is hovered, focused or tapped.

/** Where a label is, from its point: the paper's TikZ anchor, read as the side of the point it is on. */
type Side = 'above' | 'below' | 'left' | 'right' | 'above-left' | 'above-right' | 'below-left' | 'below-right';
type Marker = 'circle' | 'triangle' | 'star' | 'diamond' | 'pentagon' | 'hexagon';
export interface Model {
  key: string;
  name: string;
  /** The name as the paper's Figure 5 shortens it, for a narrow plot. */
  short: string;
  /** Who made the model, which the paper's figures do not show, and so neither does the page. */
  maker: string;
  colour: string;
  marker: Marker;
  /** The paper's mark size, in points: the radius of a circle, the outer radius of the other shapes. */
  markSize: number;
  releaseDate: string;
  solveRate500: number;
  solveRate20: number;
  label500: Side;
  label20: Side;
  /** Accessed only by the Stanford authors (the paper's footnote at GPT-6 Astra's first mention). */
  dagger?: boolean;
}
export interface Results {
  source: string;
  caption: string;
  daggerNote: string;
  /** The plots' span of release dates. */
  dates: { from: string; to: string };
  human: { label: string; solveRate500: number; solveRate20: number };
  /** The paper's grey lines: (days since 1 January 2026, solve rate) at each record. */
  record500: [number, number][];
  record20: [number, number][];
  models: Model[];
}

// The two plots, as the paper's column has them, $500 over $20; here side by side where there is room.
const LIMITS = [
  { limit: 500, rate: 'solveRate500', label: 'label500', record: 'record500', human: 'solveRate500' },
  { limit: 20, rate: 'solveRate20', label: 'label20', record: 'record20', human: 'solveRate20' },
] as const;
type Limit = (typeof LIMITS)[number];

/** A placement of a label that a plot of some size changes from the paper's, by side, or by nudging it. */
interface Moved { side?: Side; dx?: number; dy?: number }
/**
 * A size to draw a plot at, in the SVG's own units, which are the page's pixels at that width: its plotted area, the
 * size of its words (the labels'; ticks a little smaller, the title a little larger), the pixels a marker has for each
 * of the paper's points, the names it labels with, and the labels it moves from where the paper puts them.
 */
interface Layout {
  name: 'wide' | 'medium' | 'narrow';
  width: number;
  height: number;
  plot: { left: number; right: number; top: number; bottom: number };
  font: number;
  mark: number;
  names: 'name' | 'short';
  moved: Record<string, Partial<Record<500 | 20, Moved>>>;
}
// The paper's placements, and its own nudges, moved only where a plot of this size needs it. At $500 the paper ends
// GPT-6 Astra's label 7pt left of its point and Gemini 4 Argon's 2pt right of its own, to part them, and so does this
// plot (a label above and to one side of its point ends half the marker's radius short of it, hence -3 and 6). The
// paper also moves GPT-5.6 Sol's label 5pt left at $500, clear of the grey line where it rises to Claude Opus 5; this
// plot's words are larger for its size than the paper's, so here the label is above and to the left of its point, clear
// of that rise and of Claude Opus 5's marker. For the same reason, in a font wider than the page's, the label of Claude
// Opus 4.8 would cross the grey line where it rises to GPT-5.6 Sol, so here it is under its point at $500, and above
// it, clear of the rise, at $20. At $20 GPT-6 Astra's label is beside its point, under the dashed line rather than
// through it, and Claude Opus 5.5's is beside its point, clear of Claude Sonnet 5.5's marker. Kimi K3's is above and to
// the right of its point, clear of Claude Opus 5's marker just over it; to the left of its point, it would cross the
// rise to GPT-5.6 Sol. Claude Opus 5's is two pixels lower, so that its halo leaves the grey line above it whole.
const WIDE: Layout = {
  name: 'wide', width: 570, height: 336, plot: { left: 46, right: 548, top: 56, bottom: 284 }, font: 13.5, mark: 1.2, names: 'name',
  moved: {
    opus48: { 500: { side: 'below-right' }, 20: { side: 'above' } },
    astra: { 500: { dx: -3 }, 20: { side: 'left' } },
    argon: { 500: { dx: 6 } },
    opus55: { 20: { side: 'right' } },
    opus: { 20: { dy: 2 } },
    sol: { 500: { side: 'above-left' } },
    kimi: { 20: { side: 'above-right' } },
  },
};
// The middling plot moves the same labels as the wide one, and, as its points are closer together, parts GPT-6 Astra's
// and Gemini 4 Argon's further, as the paper does but by more, so that they stay apart in a wider font. Where the paper
// puts it, Claude Opus 4.8's label would cross the rise to GPT-5.6 Sol here even in the page's font. Gemini 4 Neon's is
// a little to the left, so as not to run off the plot's right edge; at $500 Kimi K3's is above and to the right of its
// point, clear of Claude Opus 4.8's label; and at $20 Kimi K3's is a little further right, clear of Claude Opus 5's
// marker.
const MEDIUM: Layout = {
  name: 'medium', width: 460, height: 316, plot: { left: 42, right: 446, top: 54, bottom: 266 }, font: 13, mark: 1.1, names: 'name',
  moved: {
    opus48: { 500: { side: 'below-right' }, 20: { side: 'above' } },
    astra: { 500: { dx: -15 }, 20: { side: 'left' } },
    argon: { 500: { dx: 9 } },
    neon: { 500: { dx: -12 }, 20: { dx: -12 } },
    opus55: { 20: { side: 'right' } },
    opus: { 20: { dy: 2 } },
    sol: { 500: { side: 'above-left' } },
    kimi: { 500: { side: 'above-right' }, 20: { side: 'above-right', dx: 3 } },
  },
};
// The narrow plot names each model as the paper's Figure 5 does, Neon, Argon, Astra and so on, and moves the same
// labels as the wide one, with the paper's nudges, but for three: GPT-6 Astra's at $20 is a little lower, clear of
// the words Human Reference; GPT-5.6 Sol's short name stays above its point at $500, moved left by the paper's nudge
// alone, clear of Claude Opus 5's marker; and Kimi K3's is above and to the right of its point at both limits, clear
// of Claude Opus 4.8's label at $500, and a little further right at $20, clear of Claude Opus 5's marker.
const NARROW: Layout = {
  name: 'narrow', width: 320, height: 300, plot: { left: 40, right: 310, top: 48, bottom: 252 }, font: 13, mark: 1.05, names: 'short',
  moved: {
    opus48: { 500: { side: 'below-right' }, 20: { side: 'above' } },
    astra: { 500: { dx: -3.5 }, 20: { side: 'left', dy: 6 } },
    argon: { 500: { dx: 5.5 } },
    opus55: { 20: { side: 'right' } },
    opus: { 20: { dy: 2 } },
    sol: { 500: { dx: -5 } },
    kimi: { 500: { side: 'above-right' }, 20: { side: 'above-right', dx: 3 } },
  },
};
const LAYOUTS = [WIDE, MEDIUM, NARROW];

const esc = (text: string) => text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!);
/** A coordinate, to a tenth of a pixel. */
const f = (value: number) => String(Math.round(value * 10) / 10);
const percent = (rate: number) => `${rate.toFixed(1)}%`;
const DAY = 86_400_000;
/** Days since 1 January of the plots' year, as the paper's x is. */
const dayOf = ({ date, year }: { date: string; year: number }) => (Date.parse(`${date}T00:00:00Z`) - Date.UTC(year, 0, 1)) / DAY;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The markers, as pgfplots and plot_style.tex draw them about their point (y down here): a circle; a triangle, a
// pentagon and a five-point star with a point up; a diamond three quarters as wide as it is tall; a hexagon with flat
// sides left and right. Each with how far it reaches above, below and to either side, for its label to keep clear.
const polar = (degrees: number, radius: number): [number, number] =>
  [radius * Math.cos((degrees * Math.PI) / 180), -radius * Math.sin((degrees * Math.PI) / 180)];
const SHAPES: Record<Marker, { corners: (radius: number) => [number, number][]; up: number; down: number; side: number }> = {
  circle: { corners: () => [], up: 1, down: 1, side: 1 },
  triangle: { corners: (radius) => [90, -30, -150].map((degrees) => polar(degrees, radius)), up: 1, down: 0.5, side: 0.87 },
  star: { corners: (radius) => Array.from({ length: 10 }, (_, index) => polar(90 + 36 * index, index % 2 ? 0.45 * radius : radius)), up: 1, down: 0.81, side: 0.95 },
  diamond: { corners: (radius) => [[0, -radius], [0.75 * radius, 0], [0, radius], [-0.75 * radius, 0]], up: 1, down: 1, side: 0.75 },
  pentagon: { corners: (radius) => [90, 18, -54, 234, 162].map((degrees) => polar(degrees, radius)), up: 1, down: 0.81, side: 0.95 },
  hexagon: { corners: (radius) => [30, 90, 150, 210, 270, 330].map((degrees) => polar(degrees, radius)), up: 1, down: 1, side: 0.87 },
};
const markOf = ({ marker, radius }: { marker: Marker; radius: number }) => (marker === 'circle'
  ? `<circle class="mark" r="${f(radius)}"/>`
  : `<path class="mark" d="M${SHAPES[marker].corners(radius).map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z"/>`);

// A label's place beside its marker: its baseline above the marker's top (by the descenders' depth and a gap), under
// its foot (by the capitals' height), or level with its middle; its text ending, starting or centred on the point.
const GAP = 3;
const labelAt = ({ x, y, radius, marker, side, dx = 0, dy = 0, size }: { x: number; y: number; radius: number; marker: Marker; side: Side; dx?: number; dy?: number; size: number }) => {
  const shape = SHAPES[marker];
  const [vertical, across] = side.includes('-') ? side.split('-') : side === 'left' || side === 'right' ? ['', side] : [side, ''];
  const baseline = vertical === 'above' ? y - shape.up * radius - GAP - 0.21 * size
    : vertical === 'below' ? y + shape.down * radius + GAP + 0.71 * size
      : y + 0.355 * size;
  const reach = vertical ? 0.5 * radius : shape.side * radius + GAP + 1;
  return {
    x: (across === 'left' ? x - reach : across === 'right' ? x + reach : x) + dx,
    y: baseline + dy,
    anchor: across === 'left' ? 'end' : across === 'right' ? 'start' : 'middle',
  };
};

/**
 * The grey line: each model in order of release that beats every model released before it, holding its solve rate
 * until the next does. It must be the paper's (record500, record20), to the day and to the paper's precision.
 */
const recordOf = ({ results, limit, year }: { results: Results; limit: Limit; year: number }) => {
  const byDate = [...results.models].sort((first, second) => first.releaseDate.localeCompare(second.releaseDate));
  const steps: { model: Model; day: number; rate: number }[] = [];
  for (const model of byDate) {
    const rate = model[limit.rate];
    if (!steps.length || rate > steps[steps.length - 1].rate) steps.push({ model, day: dayOf({ date: model.releaseDate, year }), rate });
  }
  const paper = results[limit.record];
  const same = steps.length === paper.length && steps.every((step, index) => step.day === paper[index][0] && Math.abs(step.rate - paper[index][1]) < 5e-7);
  if (!same) {
    throw new Error(`results.json: the highest solve rate at $${limit.limit} by release date runs ${steps.map((step) => `(${step.day}, ${step.rate})`).join(' ')}, `
      + `but the paper's grey line (${limit.record}) runs ${paper.map(([day, rate]) => `(${day}, ${rate})`).join(' ')}`);
  }
  return steps;
};

/** One plot, at one limit, drawn at one size. */
const plotOf = ({ results, limit, layout, year }: { results: Results; limit: Limit; layout: Layout; year: number }) => {
  const { plot, font } = layout;
  const start = dayOf({ date: results.dates.from, year }), end = dayOf({ date: results.dates.to, year });
  const x = (day: number) => plot.left + ((day - start) / (end - start)) * (plot.right - plot.left);
  const y = (rate: number) => plot.bottom - (rate / 100) * (plot.bottom - plot.top);
  const title = `Solve rate at $${limit.limit}`;
  const steps = recordOf({ results, limit, year });
  const [first, last] = [steps[0], steps[steps.length - 1]];
  const human = results.human[limit.human];
  const monthOf = (date: string) => `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
  // The plot in words, for a screen reader: the grey line's first and last records, named as the caption names the
  // line, rather than as though they were the lowest and highest rates, and the human testers'.
  const summary = `${title} by model release date. The highest solve rate on any date rose from ${percent(first.rate)} for ${first.model.name} `
    + `in ${monthOf(first.model.releaseDate)} to ${percent(last.rate)} for ${last.model.name} in ${monthOf(last.model.releaseDate)}; human testers solved ${percent(human)}.`;
  const tick = font - 1.5;
  // Gridlines every 20%, the page's (the paper's plots have none), the one at 0% the axis; and under it a tick at the
  // first of each month, named.
  const rates = [0, 20, 40, 60, 80, 100];
  const firsts = MONTHS.map((month, index) => ({ month, day: dayOf({ date: `${year}-${String(index + 1).padStart(2, '0')}-01`, year }) }))
    .filter(({ day }) => day > start && day < end);
  const grid = rates.map((rate) => `<line class="${rate ? 'grid' : 'axis'}" x1="${plot.left}" x2="${plot.right}" y1="${f(y(rate))}" y2="${f(y(rate))}"/>`
    + `<text class="tick" x="${plot.left - 6}" y="${f(y(rate) + 0.355 * tick)}" font-size="${tick}" text-anchor="end">${rate}%</text>`).join('\n            ');
  const ticks = firsts.map(({ month, day }) => `<line class="axis" x1="${f(x(day))}" x2="${f(x(day))}" y1="${plot.bottom}" y2="${plot.bottom + 5}"/>`
    + `<text class="tick" x="${f(x(day))}" y="${f(plot.bottom + 8 + 0.71 * tick)}" font-size="${tick}" text-anchor="middle">${month.slice(0, 3)}</text>`).join('\n            ');
  // The grey line, from the first record, held level until the next and rising to it, to the last; and the human
  // testers' rate dashed across the plot behind it, named under its left end as the paper names it.
  const record = `M${f(x(first.day))} ${f(y(first.rate))}${steps.slice(1).map((step) => `H${f(x(step.day))}V${f(y(step.rate))}`).join('')}`;
  const humanY = y(human);
  // The models in order of release, which is the order a keyboard visits them in.
  const models = [...results.models].sort((first, second) => first.releaseDate.localeCompare(second.releaseDate));
  const placed = models.map((model) => {
    const rate = model[limit.rate];
    const at = { x: x(dayOf({ date: model.releaseDate, year })), y: y(rate) };
    const radius = model.markSize * layout.mark;
    const moved = layout.moved[model.key]?.[limit.limit] ?? {};
    const label = labelAt({ ...at, radius, marker: model.marker, side: moved.side ?? model[limit.label], dx: moved.dx, dy: moved.dy, size: font });
    const name = layout.names === 'short' ? model.short : model.name;
    const dagger = model.dagger ? '†' : '';
    return {
      point: `<g class="point" data-model="${esc(model.key)}" style="--model: var(--chart-${esc(model.key)}, ${esc(model.colour)})" transform="translate(${f(at.x)} ${f(at.y)})" tabindex="0" role="img">`
        + `<title>${esc(`${model.name}${dagger}: ${percent(rate)} at $${limit.limit}`)}</title><circle class="hit" r="13"/>${markOf({ marker: model.marker, radius })}</g>`,
      label: `<text class="label" data-model="${esc(model.key)}" x="${f(label.x)}" y="${f(label.y)}" text-anchor="${label.anchor}">${esc(name)}`
        + `${dagger ? `<tspan class="dagger" dy="-0.3em">${dagger}</tspan>` : ''}</text>`,
    };
  });
  // The points are drawn after the labels, over their halos, so that a focused point's ring is drawn whole.
  return `<svg class="${layout.name}" viewBox="0 0 ${layout.width} ${layout.height}" width="${layout.width}" height="${layout.height}" font-size="${font}" role="group" aria-label="${esc(summary)}">
          <g aria-hidden="true">
            <text class="title" x="${f((plot.left + plot.right) / 2)}" y="${f(plot.top - 30)}" font-size="${font + 2}" text-anchor="middle">${esc(title)}</text>
            ${grid}
            ${ticks}
            <text class="axis-label" x="${f((plot.left + plot.right) / 2)}" y="${layout.height - 6}" text-anchor="middle">${esc(`Release date (${year})`)}</text>
            <line class="human" x1="${plot.left}" x2="${plot.right}" y1="${f(humanY)}" y2="${f(humanY)}"/>
            <path class="record" d="${record}"/>
          </g>
          <g class="labels" aria-hidden="true">
            <text class="human-label" x="${f(plot.left + 0.02 * (plot.right - plot.left))}" y="${f(humanY + 3 + 0.71 * tick)}" font-size="${tick}">${esc(results.human.label)}</text>
            ${placed.map(({ label }) => label).join('\n            ')}
          </g>
          <g class="points">
            ${placed.map(({ point }) => point).join('\n            ')}
          </g>
        </svg>`;
};

// results.json as the figure needs it, each fault named rather than met as it is drawn: its caption and the dagger's
// note, in words; the plots' dates, running forward within the one year the axis label names; the human testers' rate
// at both limits, under its label; the paper's grey lines, as pairs of numbers; and every model with a key of its own,
// a name and a short name, a colour, a marker and its size, a release date within the plots' dates, both rates, and a
// side for each label.
const SIDES = new Set(['above', 'below', 'left', 'right', 'above-left', 'above-right', 'below-left', 'below-right']);
const isRate = (rate: unknown) => typeof rate === 'number' && rate >= 0 && rate <= 100;
const isDate = (date: unknown): date is string => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
const isLine = (line: unknown) => Array.isArray(line) && line.length > 0
  && line.every((step) => Array.isArray(step) && step.length === 2 && step.every((value) => Number.isFinite(value)));
const check = ({ results }: { results: Results }) => {
  const { caption, daggerNote, dates, human, models } = results;
  const missing = [
    typeof caption === 'string' && typeof daggerNote === 'string' ? '' : 'a caption and a note for the dagger',
    isDate(dates?.from) && isDate(dates?.to) && dates.to > dates.from && dates.to.slice(0, 4) === dates.from.slice(0, 4) ? '' : 'the plots\' dates, running forward within one year',
    typeof human?.label === 'string' && isRate(human.solveRate500) && isRate(human.solveRate20) ? '' : 'the human testers\' label and their solve rates from 0 to 100',
    isLine(results.record500) && isLine(results.record20) ? '' : 'the paper\'s grey lines (record500 and record20), each a list of pairs of numbers',
    Array.isArray(models) && models.length ? '' : 'models',
  ].filter(Boolean);
  if (missing.length) throw new Error(`results.json needs ${missing.join('; ')}`);
  const problems = models.flatMap((model) => {
    const wrong = [
      typeof model.key === 'string' && /^[a-z0-9]+$/.test(model.key) ? '' : 'a key of small letters and digits',
      typeof model.name === 'string' && typeof model.short === 'string' ? '' : 'a name and a short name',
      /^#[0-9A-Fa-f]{6}$/.test(model.colour) ? '' : 'a colour',
      Object.hasOwn(SHAPES, model.marker) && Number.isFinite(model.markSize) && model.markSize > 0 ? '' : 'a marker and its size',
      isDate(model.releaseDate) && model.releaseDate >= dates.from && model.releaseDate <= dates.to ? '' : 'a release date within the plots\' dates',
      isRate(model.solveRate500) && isRate(model.solveRate20) ? '' : 'solve rates from 0 to 100',
      SIDES.has(model.label500) && SIDES.has(model.label20) ? '' : 'a side for each label',
    ].filter(Boolean);
    return wrong.length ? [`${model.key ?? 'a model'} needs ${wrong.join(', ')}`] : [];
  });
  if (new Set(models.map((model) => model.key)).size !== models.length) problems.push('two models share a key');
  if (problems.length) throw new Error(`results.json: ${problems.join('; ')}`);
};

/**
 * The figure: for the page's script, each model's name and rates; then the two plots, each at the three sizes, over
 * its caption and the note the dagger marks, which ends the figure, as a caption must.
 */
export const resultsFigure = ({ results }: { results: Results }): string => {
  check({ results });
  const year = Number(results.dates.from.slice(0, 4));
  const panels = LIMITS.map((limit) => `<div class="panel">
        ${LAYOUTS.map((layout) => plotOf({ results, limit, layout, year })).join('\n        ')}
          </div>`);
  const models = Object.fromEntries(results.models.map((model) => [model.key, {
    name: `${model.name}${model.dagger ? '†' : ''}`,
    rates: LIMITS.map((limit) => `${percent(model[limit.rate])} at $${limit.limit}`),
  }]));
  const daggered = results.models.some((model) => model.dagger);
  return `<figure class="chart" data-chart>
          <script type="application/json">${JSON.stringify({ models }).replace(/</g, '\\u003c')}</script>
          <div class="panels">
          ${panels.join('\n          ')}
          </div>
          <figcaption>
            <p>${esc(results.caption)}</p>
            ${daggered ? `<p class="footnote"><sup>†</sup>${esc(results.daggerNote)}</p>` : ''}
          </figcaption>
        </figure>`;
};
