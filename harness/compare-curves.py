#
# For licensing see accompanying LICENSE file.
# Copyright (C) 2026 Apple Inc. All Rights Reserved.
#

"""Several models' solve rates on the same rooms: `python3 harness/compare-curves.py --order <order>
runs/claude-opus-5-5/high/<date>-<commit> runs/gemini-4-argon/high/<date>-<commit>`.

For eval folders of several models (as tally.ts takes them), the share of the rooms solved within so many minutes of
the model's time, and within so many times the actions each room's recorded solution takes, a line a model, in two
panels on one scale of rooms. With --order, the order the suites were given the rooms in (a rooms file or a folder of
batches, as tally.ts takes it), the rooms are those from the start of it every model has played: up to the first room
some model has not finished, passing over a room where some model's run was refused, so that the rooms are a fair
sample of an order dealt fairly whatever their runs came to; without it, every room every model has finished.

A run that solved counts at what it had spent when it solved. A run stopped by its provider rather than by play
(refused: a provider's prompt filter blocking a long conversation, say) or still playing counts as unsolved for as
long as it played and is then left out (Kaplan-Meier), since it cannot say whether it would have solved; a run that
gave up, ran out of time or money, or was cut off counts as never solved. Where a model's line rests on a few runs, most
of the runs still unsolved having been left out, it is dashed. It writes compare.png, or where --out says, a CSV of the
lines beside it, and prints the solve rates at a few marks on each axis.

Needs matplotlib: `pip install -r requirements.txt`.
"""

import argparse
import csv
import json
import math
from pathlib import Path

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import FixedLocator, FuncFormatter, NullLocator, PercentFormatter

# The categorical slots in their fixed order (the first model given takes the first), and the surface and inks the
# text and chrome wear, as curves.py has them.
SERIES = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948']
SURFACE = '#fcfcfb'
INK = '#0b0b0b'
SECONDARY_INK = '#52514e'
MUTED_INK = '#898781'
GRIDLINE = '#e1e0d9'
BASELINE = '#c3c2b7'

# A model's line is dashed from where fewer than this share of its runs still unsolved remain in the count.
THIN = 0.5

# What each panel measures: how far a run had got (when it solved, or when it stopped), its axis's ticks and label, the
# marks the printed table gives it at, and the limits drawn on it.
METRICS = [
    {'name': 'minutes', 'title': 'Within a given time', 'axis': "the model's time (log scale)",
     'amount': lambda run: run['modelSeconds'] / 60, 'start': 1, 'end': 480,
     'ticks': [1, 2, 5, 10, 30, 60, 120, 240, 480], 'tick': lambda value: f'{value:g}m' if value < 60 else f'{value / 60:g}h',
     'marks': [5, 15, 30, 60, 120, 240, 480], 'said': lambda value: f'{value:g} min',
     'limits': [(480, '8 h limit')]},
    {'name': 'actions', 'title': 'Within a given number of actions', 'axis': "actions, as a multiple of the room's solution (log scale)",
     'amount': lambda run: run['actions'] / max(1, run['solutionActions']), 'start': 1, 'end': 100,
     'ticks': [1, 2, 5, 10, 20, 50, 100], 'tick': lambda value: f'{value:g}×',
     'marks': [1, 2, 3, 5, 10, 20, 50, 100], 'said': lambda value: f'{value:g}×',
     'limits': [(10, 'old action budget')]},
]

STOPPED = ('refused', 'running')
UNFINISHED = ('running', 'error')


def runs_of(folder: Path) -> dict:
    """A folder's runs of puzzle rooms by room, as they stand (those still playing among them, not those set aside), and
    what played them, as tally.ts names it."""
    runs = {}
    for record_path in sorted(folder.glob('*/run.json')):
        record = json.loads(record_path.read_text())
        if not record['room'].startswith('diagnostic-'):
            runs[record['room']] = record
    if not runs:
        raise SystemExit(f'no runs of puzzle rooms in {folder}')
    first = next(iter(runs.values()))
    return {'folder': folder, 'name': f"{first['player']}/{first.get('effort', 'high')}", 'runs': runs}


def order_in(path: Path) -> list[str]:
    """The rooms in the order the suites were given them: a rooms file, a room id a line, or a folder of batches,
    its batch-<n>.txt one after another (as tally.ts reads --order)."""
    files = sorted(path.glob('batch-*.txt'), key=lambda file: int(file.stem.split('-')[1])) if path.is_dir() else [path]
    return [line.split('#')[0].strip() for file in files for line in file.read_text().splitlines() if line.split('#')[0].strip()]


def rooms_compared(evaluations: list[dict], order: list[str] | None) -> list[str]:
    """The rooms every model has played: with an order, those from its start up to the first that some model has not
    finished, passing over one where some model's run was refused (left out of its count, below); without one, every
    room every model has finished."""
    def finished_by_all(room: str) -> bool:
        return all(room in evaluation['runs'] and evaluation['runs'][room]['status'] not in UNFINISHED for evaluation in evaluations)

    def refused_by_some(room: str) -> bool:
        return all(room in evaluation['runs'] and evaluation['runs'][room]['status'] != 'error' for evaluation in evaluations) and any(
            evaluation['runs'][room]['status'] == 'refused' for evaluation in evaluations)

    if order is None:
        return sorted(room for room in evaluations[0]['runs'] if finished_by_all(room))
    compared = []
    for room in order:
        if not (finished_by_all(room) or refused_by_some(room)):
            break
        compared.append(room)
    return compared


def curve_of(runs: list[dict], metric: dict) -> list[dict]:
    """The share of the rooms solved within each amount (Kaplan-Meier): a step at each solve, from the axis's start."""
    def point_of(run: dict) -> tuple[float, bool]:
        if run['status'] == 'solved':
            return metric['amount'](run), True
        if run['status'] in STOPPED:
            return metric['amount'](run), False
        return math.inf, False

    points = [point_of(run) for run in runs]
    steps = [{'amount': metric['start'], 'share': 0.0}]
    surviving = 1.0
    for amount in sorted({amount for amount, solved in points if solved}):
        at_risk = sum(point_amount >= amount for point_amount, _ in points)
        solved_here = sum(point_amount == amount and solved for point_amount, solved in points)
        surviving *= 1 - solved_here / at_risk
        steps.append({'amount': max(amount, metric['start']), 'share': 1 - surviving})
    return steps


def thin_from(runs: list[dict], metric: dict) -> float | None:
    """Where a model's line comes to rest on a few runs: the first amount at which fewer than THIN of its runs still
    unsolved remain in the count, the rest stopped by their provider or still playing; None if that never happens."""
    stops = sorted(metric['amount'](run) for run in runs if run['status'] in STOPPED)
    for stop in stops:
        unsolved = [run for run in runs if not (run['status'] == 'solved' and metric['amount'](run) <= stop)]
        counted = [run for run in unsolved if not (run['status'] in STOPPED and metric['amount'](run) <= stop)]
        if unsolved and len(counted) / len(unsolved) < THIN:
            return stop
    return None


def share_at(steps: list[dict], amount: float) -> float:
    """The share solved within `amount`: the last step at or before it."""
    return max((step['share'] for step in steps if step['amount'] <= amount), default=0.0)


def draw(evaluations: list[dict], rooms: list[str], out: Path, title: str, scope: str) -> None:
    plt.rcParams.update({'font.family': 'sans-serif', 'font.size': 11, 'axes.edgecolor': BASELINE,
                         'xtick.color': MUTED_INK, 'ytick.color': MUTED_INK, 'xtick.labelcolor': SECONDARY_INK,
                         'ytick.labelcolor': SECONDARY_INK})
    figure, panels = plt.subplots(nrows=1, ncols=len(METRICS), figsize=(13, 5.6), sharey=True, facecolor=SURFACE)
    for panel, metric in zip(panels, METRICS):
        panel.set_facecolor(SURFACE)
        for limit, said in metric['limits']:
            panel.axvline(x=limit, color=MUTED_INK, linewidth=0.8, linestyle=(0, (2, 3)), zorder=1)
            panel.annotate(text=said, xy=(limit, 0), xytext=(-4, 4), textcoords='offset points', ha='right', va='bottom',
                           color=SECONDARY_INK, fontsize=9.5, parse_math=False)
        ends = []
        for slot, evaluation in enumerate(evaluations):
            runs = [evaluation['runs'][room] for room in rooms]
            steps = curve_of(runs=runs, metric=metric)
            color = SERIES[slot]
            amounts = [step['amount'] for step in steps] + [metric['end']]
            shares = [step['share'] for step in steps] + [steps[-1]['share']]
            thin = thin_from(runs=runs, metric=metric)
            solid_to = metric['end'] if thin is None else max(thin, metric['start'])
            solid = [(amount, share) for amount, share in zip(amounts, shares) if amount <= solid_to]
            solid_amounts = [amount for amount, _ in solid] + [solid_to]
            solid_shares = [share for _, share in solid] + [share_at(steps=steps, amount=solid_to)]
            panel.step(x=solid_amounts, y=solid_shares, where='post', color=color, linewidth=2, solid_joinstyle='round',
                       solid_capstyle='round', zorder=3, label=evaluation['label'])
            if thin is not None:
                rest = [(amount, share) for amount, share in zip(amounts, shares) if amount > solid_to]
                panel.step(x=[solid_to] + [amount for amount, _ in rest], y=[solid_shares[-1]] + [share for _, share in rest],
                           where='post', color=color, linewidth=2, linestyle=(0, (1.5, 2.5)), dash_capstyle='round', zorder=3)
            ends.append({'share': shares[-1], 'color': color, 'label': evaluation['label']})
        # Each line's end labelled in the margin past the axis, in ink, its colour beside it; nudged apart if close.
        ends.sort(key=lambda end: end['share'])
        placed = []
        for end in ends:
            y = end['share'] if not placed or end['share'] - placed[-1] >= 0.06 else placed[-1] + 0.06
            placed.append(y)
            panel.annotate(text=f"{end['share']:.0%}", xy=(metric['end'], end['share']), xytext=(8, (y - end['share']) * 300),
                           textcoords='offset points', ha='left', va='center', color=INK, fontsize=11, fontweight='semibold',
                           annotation_clip=False, parse_math=False)
            panel.scatter(x=[metric['end']], y=[end['share']], s=50, color=end['color'], edgecolors=SURFACE, linewidths=2,
                          zorder=4, clip_on=False)
        panel.set_xscale(value='log')
        panel.set_xlim(left=metric['start'], right=metric['end'])
        panel.set_ylim(bottom=0, top=1)
        panel.xaxis.set_major_locator(locator=FixedLocator(locs=metric['ticks']))
        panel.xaxis.set_minor_locator(locator=NullLocator())
        panel.xaxis.set_major_formatter(formatter=FuncFormatter(lambda value, position, metric=metric: metric['tick'](value)))
        panel.yaxis.set_major_formatter(formatter=PercentFormatter(xmax=1, decimals=0))
        panel.set_yticks(ticks=[0, 0.25, 0.5, 0.75, 1])
        panel.set_title(label=metric['title'], loc='left', color=INK, fontsize=12, fontweight='semibold', pad=10)
        panel.set_xlabel(xlabel=metric['axis'], color=SECONDARY_INK, labelpad=8)
        panel.grid(visible=True, axis='y', color=GRIDLINE, linewidth=0.8)
        panel.set_axisbelow(b=True)
        panel.tick_params(axis='both', length=0, pad=6)
        for side in ('top', 'right', 'left'):
            panel.spines[side].set_visible(False)
        panel.spines['bottom'].set_linewidth(0.8)
    panels[0].set_ylabel(ylabel='rooms solved', color=SECONDARY_INK, labelpad=8)
    legend = panels[0].legend(loc='upper left', frameon=False, fontsize=10.5, handlelength=1.6, labelcolor=INK)
    legend.set_zorder(5)
    subtitle = (f"{scope}, one run each per model, no action budget, 8 h or $500 a run.\n"
                "Dashed: most of the model's runs still unsolved by then were stopped by its provider's safety filter, not by play.")
    figure.text(x=0.012, y=0.965, s=title, color=INK, fontsize=15, fontweight='semibold', parse_math=False)
    figure.text(x=0.012, y=0.935, s=subtitle, color=SECONDARY_INK, fontsize=10.5, va='top', linespacing=1.5, parse_math=False)
    figure.tight_layout(rect=(0, 0, 0.97, 0.86), w_pad=4)
    figure.savefig(fname=out, dpi=200, facecolor=SURFACE)


def write_table(evaluations: list[dict], rooms: list[str], out: Path) -> None:
    """The lines as a table, a row a model and a mark: the share solved within it."""
    with out.open('w', newline='') as table:
        writer = csv.writer(table)
        writer.writerow(['model', 'axis', 'within', 'share_solved'])
        for evaluation in evaluations:
            runs = [evaluation['runs'][room] for room in rooms]
            for metric in METRICS:
                steps = curve_of(runs=runs, metric=metric)
                for mark in metric['marks']:
                    writer.writerow([evaluation['label'], metric['name'], mark, round(share_at(steps=steps, amount=mark), 4)])


def main() -> None:
    parser = argparse.ArgumentParser(description="Several models' solve rates on the same rooms, by time and by actions.")
    parser.add_argument('folders', type=Path, nargs='+', help='eval folders, runs/<model>/<effort>/<date>-<commit>, a model each')
    parser.add_argument('--order', type=Path, help='the order the suites were given the rooms in: a rooms file or a folder of batches')
    parser.add_argument('--labels', help="the models' names on the chart, comma-separated, in the folders' order")
    parser.add_argument('--title', default='Rooms solved within a given time and number of actions', help="the chart's title")
    parser.add_argument('--out', type=Path, default=Path('compare.png'), help='the picture to write; the table goes beside it, as .csv')
    arguments = parser.parse_args()
    evaluations = [runs_of(folder=folder) for folder in arguments.folders]
    if len(evaluations) > len(SERIES):
        raise SystemExit(f'at most {len(SERIES)} models on one chart')
    labels = arguments.labels.split(',') if arguments.labels else [evaluation['name'] for evaluation in evaluations]
    if len(labels) != len(evaluations):
        raise SystemExit('give a label for each folder')
    for evaluation, label in zip(evaluations, labels):
        evaluation['label'] = label.strip()
    order = order_in(path=arguments.order) if arguments.order else None
    rooms = rooms_compared(evaluations=evaluations, order=order)
    if not rooms:
        raise SystemExit('no room every model has played')
    scope = f'Early results: the first {len(rooms)} of {len(order)} puzzle rooms' if order and len(rooms) < len(order) else f'{len(rooms)} puzzle rooms'
    draw(evaluations=evaluations, rooms=rooms, out=arguments.out, title=arguments.title, scope=scope)
    write_table(evaluations=evaluations, rooms=rooms, out=arguments.out.with_suffix('.csv'))
    print(f'{len(rooms)} rooms compared')
    for evaluation in evaluations:
        runs = [evaluation['runs'][room] for room in rooms]
        ended = {}
        for run in runs:
            ended[run['status']] = ended.get(run['status'], 0) + 1
        print(f"{evaluation['label']}: {', '.join(f'{status} {count}' for status, count in sorted(ended.items(), key=lambda item: -item[1]))}")
        for metric in METRICS:
            steps = curve_of(runs=runs, metric=metric)
            said = ', '.join(f"{metric['said'](mark)} {share_at(steps=steps, amount=mark):.0%}" for mark in metric['marks'])
            print(f'  {metric["name"]}: {said}')
    print(f"wrote {arguments.out} and {arguments.out.with_suffix('.csv')}")


if __name__ == '__main__':
    main()
