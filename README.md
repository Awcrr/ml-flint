![Flint, Fluid Intelligence: a puzzle room built from simple machines, its balance beam brought level and the robot cheering under falling balloons](docs/flint.svg)

# Flint

[![Project Page](https://img.shields.io/badge/Project-Page-green)](https://apple-aiml-research.github.io/ml-flint/)

This software project accompanies the research paper, *Benchmarking Embodied Fluid Intelligence*.

Flint is a benchmark of fluid intelligence for people and AI models: 295 small first-person puzzle rooms built from
simple machines such as levers, pulleys, gears, springs, water, mirrors, circuits and fire. A room explains nothing,
not even its goal, so the player has to work out by looking and trying what it wants and how to get there. People and
models play the same rooms through the same actions. You can play them in the browser on the
[project page](https://apple-aiml-research.github.io/ml-flint/).

![A room from each of Flint's 23 families of mechanism: ratchets and clutches, patterns and rules, belts and chains, springs, finding the way, circuits, light and mirrors, fire, planning in tight spaces, water, building and stacking, cranes and grippers, pulleys and winches, locks and linkages, cams and linkages, rolling balls, gears and cranks, hydraulics, turning and folding, levers and weights, maps and models, screws and wedges, and tools and reach](docs/teaser.jpg)

## Getting started

You need Node 22.18 or later. On Debian or Ubuntu, `./linux-install.sh` sets everything up, including Node.

```
npm install
npx playwright install chromium   # the headless browser the harness plays in
npm run dev                       # play the rooms locally; ?room=balance opens one room
npm test                          # every room checked and every solution played
```

Each room is one file in `src/rooms/`, and the file opens with the room's answer, so don't read it before playing.

## Evaluating a model

```
npm run build
export ANTHROPIC_API_KEY=...
node harness/play.ts balance --model claude-opus-5-5              # one room
node harness/suite.ts --models claude-opus-5-5,gemini-3.8-flash   # every puzzle room
node harness/tally.ts --latest                                    # the results
node harness/play.ts balance --model claude-opus-5-5 --quiz pre   # one room's quiz, before any play
node harness/quiz-suite.ts --models claude-opus-5-5 --when pre    # every quizzed room
node harness/quiz-tally.ts runs/quiz/claude-opus-5-5/high/pre     # the answers scored
```

The model sees only the frames and acts through a single tool. [harness/README.md](harness/README.md) covers the rest:
what the model is told and sees, the limits, the record, the quiz, open models and adding your own.

## Citation

```bibtex
@misc{Deng2026,
  author = {Boyang Deng and Carl Vondrick and Raja Giryes and Santhosh Kumar Ramakrishnan and Kevin Chen and Gordon Wetzstein and Philipp Kr{\"a}henb{\"u}hl and Vladlen Koltun},
  title = {Benchmarking Embodied Fluid Intelligence},
  year = {2026}
}
```

## License

See [LICENSE](LICENSE).
