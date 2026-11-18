#
# For licensing see accompanying LICENSE file.
# Copyright (C) 2026 Apple Inc. All Rights Reserved.
#

"""Solve rate against what a model spent: `python3 harness/curves.py runs/<model>/<effort>/<date>-<commit>`.

For an eval folder (a suite's, as tally.ts takes them), the share of its puzzle rooms solved within so many actions,
dollars and minutes of the model's time, each run counted at what it had spent when it solved: three panels on one
scale of rooms. A room counts once, solved or not, so each line rises to the folder's solve rate and stays there. The
tutorial rooms (ids diagnostic-*) are left out, as a suite leaves them out unless asked, and so are runs not finished.
Each panel runs to the folder's limit where it has one (its time and money, and its budget of actions unless it played
with none), else to the most any of its runs spent. It writes curves.png in the folder, or where --out says, and prints
the solve rate at a few marks on each axis, the numbers the picture shows.

Needs matplotlib: `pip install -r requirements.txt`.
"""

import argparse
import json
import math
from pathlib import Path

import matplotlib

matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter, PercentFormatter

# The chart's colours: the line's, and the surface and inks the text and chrome wear.
SERIES = '#2a78d6'
SURFACE = '#fcfcfb'
INK = '#0b0b0b'
SECONDARY_INK = '#52514e'
MUTED_INK = '#898781'
GRIDLINE = '#e1e0d9'
BASELINE = '#c3c2b7'

# What each panel measures: the run's field and the limit's, how an amount of it is said (its ticks bare, the units in
# its axis's label) and the marks the printed table gives it at.
METRICS = [
    {'field': 'actions', 'limit': 'budget', 'title': 'Actions', 'axis': 'actions used (clicks, pushes, resets, undos)',
     'scale': 1, 'tick': lambda value: f'{value:,.0f}', 'format': lambda value: f'{value:,.0f}',
     'marks': [10, 25, 50, 100, 150]},
    {'field': 'costUsd', 'limit': 'costLimitUsd', 'title': 'Dollars', 'axis': 'dollars spent',
     'scale': 1, 'tick': lambda value: f'${value:,.0f}', 'format': lambda value: f'${value:,.0f}',
     'marks': [1, 5, 10, 25, 50, 100]},
    {'field': 'modelSeconds', 'limit': 'timeoutSeconds', 'title': 'Model time', 'axis': "minutes of the model's time",
     'scale': 1 / 60, 'tick': lambda value: f'{value:,.0f}', 'format': lambda value: f'{value:,.0f} min',
     'marks': [5, 15, 30, 60, 90, 120]},
]


def eval_of(folder: Path) -> dict:
    """A folder's finished puzzle runs, what played them (as tally.ts names it) and its limits, from suite.json."""
    suite = json.loads((folder / 'suite.json').read_text()) if (folder / 'suite.json').exists() else {}
    runs = []
    for record_path in sorted(folder.glob('*/run.json')):
        record = json.loads(record_path.read_text())
        if record['room'].startswith('diagnostic-') or record['status'] in ('running', 'error'):
            continue
        runs.append(record)
    if not runs:
        raise SystemExit(f'no finished puzzle runs in {folder}')
    limits = suite.get('limits') or runs[0].get('limits') or {}
    name = f"{suite.get('model', runs[0]['player'])}/{suite.get('effort', runs[0].get('effort'))}"
    return {'folder': folder, 'name': name, 'runs': runs, 'limits': limits}


def extent_of(evaluation: dict, metric: dict) -> float:
    """How far a panel's axis runs, in its shown units: the limit the runs played under (a run passes its time by the
    seconds of its last call, since the time is checked before each), else the most any run spent, rounded up to a
    clean number."""
    limit = evaluation['limits'].get(metric['limit'])
    if limit:
        return limit * metric['scale']
    extent = max(run[metric['field']] for run in evaluation['runs']) * metric['scale']
    step = 10 ** math.floor(math.log10(extent)) / 2
    return math.ceil(extent / step) * step


def curve_of(runs: list[dict], metric: dict, extent: float) -> tuple[list[float], list[float]]:
    """The share of the rooms solved within each amount: a step at each solve, from nothing spent to the axis's end."""
    spent = sorted(run[metric['field']] * metric['scale'] for run in runs if run['status'] == 'solved')
    amounts = [0.0, *spent, extent]
    shares = [0.0, *[(index + 1) / len(runs) for index in range(len(spent))], len(spent) / len(runs)]
    return amounts, shares


def share_within(runs: list[dict], metric: dict, amount: float) -> float:
    """The share of the rooms solved having spent at most `amount`, in the panel's shown units."""
    return sum(run['status'] == 'solved' and run[metric['field']] * metric['scale'] <= amount for run in runs) / len(runs)


def limits_said(limits: dict, runs: list[dict]) -> str:
    """The limits the runs played under, as the subtitle says them: their time and money, and their budget of actions,
    which is each room's own unless one was given (ten times its solution's, play.ts) or none."""
    said = []
    if limits.get('timeoutSeconds'):
        seconds = limits['timeoutSeconds']
        said.append(f'{seconds / 3600:g} h' if seconds >= 3600 else f'{seconds / 60:g} min')
    if limits.get('costLimitUsd'):
        said.append(f"${limits['costLimitUsd']:g}")
    budgets = {(run.get('limits') or {}).get('budget') for run in runs}
    said.append('no action budget' if budgets == {None} else f'{budgets.pop()} actions' if len(budgets) == 1 else "each room's action budget")
    return ', '.join(said)


def draw(evaluation: dict, out: Path) -> None:
    plt.rcParams.update({'font.family': 'sans-serif', 'font.size': 11, 'axes.edgecolor': BASELINE,
                         'xtick.color': MUTED_INK, 'ytick.color': MUTED_INK, 'xtick.labelcolor': SECONDARY_INK,
                         'ytick.labelcolor': SECONDARY_INK})
    figure, panels = plt.subplots(nrows=1, ncols=len(METRICS), figsize=(15, 5.4), sharey=True, facecolor=SURFACE)
    runs = evaluation['runs']
    for panel, metric in zip(panels, METRICS):
        extent = extent_of(evaluation=evaluation, metric=metric)
        amounts, shares = curve_of(runs=runs, metric=metric, extent=extent)
        panel.set_facecolor(SURFACE)
        panel.step(x=amounts, y=shares, where='post', color=SERIES, linewidth=2, solid_joinstyle='round',
                   solid_capstyle='round', zorder=3)
        panel.fill_between(x=amounts, y1=shares, step='post', color=SERIES, alpha=0.10, linewidth=0, zorder=2)
        # The last solve, ringed in the surface colour, and the share it ends at over it: centred, or ending at it when
        # it is near the axis's end, so the label stays inside.
        last_solve = amounts[-2]
        panel.scatter(x=[last_solve], y=[shares[-1]], s=70, color=SERIES, edgecolors=SURFACE, linewidths=2, zorder=4)
        near_end = last_solve > 0.8 * extent
        panel.annotate(text=f'{shares[-1]:.0%} solved', xy=(last_solve, shares[-1]), xytext=(6 if near_end else 0, 10),
                       textcoords='offset points', ha='right' if near_end else 'center', va='bottom', color=INK,
                       fontsize=11, fontweight='semibold', parse_math=False)
        # Where half the rooms were solved, when they were.
        halfway = next((amount for amount, share in zip(amounts, shares) if share >= 0.5), None)
        if halfway is not None:
            panel.vlines(x=halfway, ymin=0, ymax=0.5, color=MUTED_INK, linewidth=0.8, zorder=1)
            panel.annotate(text=f"half solved by {metric['format'](halfway)}", xy=(halfway, 0.5), xytext=(6, -4),
                           textcoords='offset points', ha='left', va='top', color=SECONDARY_INK, fontsize=10,
                           parse_math=False)
        panel.set_xlim(left=0, right=extent)
        panel.set_ylim(bottom=0, top=1)
        panel.set_title(label=metric['title'], loc='left', color=INK, fontsize=12, fontweight='semibold', pad=10)
        panel.set_xlabel(xlabel=metric['axis'], color=SECONDARY_INK, labelpad=8)
        panel.xaxis.set_major_formatter(formatter=FuncFormatter(lambda value, position, metric=metric: metric['tick'](value)))
        panel.yaxis.set_major_formatter(formatter=PercentFormatter(xmax=1, decimals=0))
        panel.set_yticks(ticks=[0, 0.25, 0.5, 0.75, 1])
        panel.grid(visible=True, axis='y', color=GRIDLINE, linewidth=0.8)
        panel.set_axisbelow(b=True)
        panel.tick_params(axis='both', length=0, pad=6)
        for side in ('top', 'right', 'left'):
            panel.spines[side].set_visible(False)
        panel.spines['bottom'].set_linewidth(0.8)
    panels[0].set_ylabel(ylabel='puzzle rooms solved', color=SECONDARY_INK, labelpad=8)
    subtitle = (f"{evaluation['name']} · {len(runs)} puzzle rooms, one run each · limits "
                f"{limits_said(limits=evaluation['limits'], runs=runs)} · {evaluation['folder'].name}")
    figure.text(x=0.012, y=0.965, s='Rooms solved within a given spend', color=INK, fontsize=15, fontweight='semibold')
    figure.text(x=0.012, y=0.915, s=subtitle, color=SECONDARY_INK, fontsize=11, parse_math=False)
    figure.tight_layout(rect=(0, 0, 1, 0.9), w_pad=3)
    figure.savefig(fname=out, dpi=200, facecolor=SURFACE)


def main() -> None:
    parser = argparse.ArgumentParser(description='Solve rate against actions, dollars and model time.')
    parser.add_argument('folder', type=Path, help='an eval folder, runs/<model>/<effort>/<date>-<commit>')
    parser.add_argument('--out', type=Path, help='the picture to write (default curves.png in the folder)')
    arguments = parser.parse_args()
    evaluation = eval_of(folder=arguments.folder)
    out = arguments.out or arguments.folder / 'curves.png'
    draw(evaluation=evaluation, out=out)
    print(f"{evaluation['name']} ({evaluation['folder']}): {len(evaluation['runs'])} puzzle rooms")
    for metric in METRICS:
        said = ', '.join(f"{metric['format'](mark)} {share_within(runs=evaluation['runs'], metric=metric, amount=mark):.0%}" for mark in metric['marks'])
        print(f"  solved within {metric['title'].lower()}: {said}")
    print(f'wrote {out}')


if __name__ == '__main__':
    main()
