# Agent harness

Plays one room with one model and keeps the record. The model is called directly through its API, and its only
tool is `act(token)`: it gets the room's brief and a view, plays an action, and gets the frames it produced. It has no
shell, no files and no network of its own, so there is nothing for it to look at but the room. That is the isolation;
no sandbox is needed. An action is parsed against the grammar here and again in the page, and handed to the page as
data, never as code, so a player cannot run JavaScript in the room or reach `window.game`. The game runs in a headless
browser on this side, driven through the same `?agent` interface as `scripts/agent-demo.mjs`.

```
npm run build
node harness/play.ts balance --model claude-opus-5-5                   # a run, recorded under runs/
node harness/play.ts balance --model gemini-3.8-flash                  # Gemini (its key in GEMINI_API_KEY)
node harness/serve.ts qwen3.8-27b --gpus 0 &                           # an open model, served by vLLM on GPU 0 (below)
node harness/play.ts balance --model qwen3.8-27b --effort xhigh        # ... and played
node harness/play.ts balance --script "turn_right 30, sforward"        # actions from a script, no model
node harness/play.ts --replay runs/<run>                               # a recorded run's actions, played again
node scripts/watch.ts runs/<run>                                       # watch a run in the game, as a person's attempt
node harness/frames.ts runs/<run>                                      # the frames the model saw, live or after
node harness/play.ts balance --model claude-opus-5-5 --quiz pre        # the room's quiz, before any play (The quiz, below)
```

Options: `--effort` (Claude's `low` to `max`, Gemini's thinking levels `minimal` to `high`, an open model's
`reasoning_effort`, as far as the model takes them; default `high`), `--variant <n>` (which version of a room with
variants; default 0, the room as first built, and a replay plays its run's), `--notes` (give the room's notes with the
goal, as a hint), `--old-frames clear|keep` (Gemini and open models only, below; default `clear`), `--out <dir>` (must
be new or empty; default `runs/scratch/<time>-<room>-<model>-<effort>/`), `--budget` (actions; default none),
`--walk-budget` (metres; default none), `--cost-limit` (USD, default 500), `--timeout` (seconds of the model's time,
default 28800, eight hours; a tutorial room has limits of its own by default, below), `--build` (default `dist/`),
`--builds <dir>` (where the copy of the build is kept; default `builds/` beside the run's folder), and, for one play of
a memento run (below), `--episode <play>/<of>`, `--memo <text>` (the note the play before it left) and `--memo-limit
<characters>` (default 1000). A script is actions separated by commas or new lines. The models are those in
`models.ts`. Claude is reached through the Anthropic API as its client reaches it by default: with the key in
`ANTHROPIC_API_KEY`, at `ANTHROPIC_BASE_URL` where that is set. Gemini is reached through Google's Gemini API, with the
key in `GEMINI_API_KEY`; without one, a Gemini run stops before it starts. An open model is reached at our own vLLM
server for it (Open models, below). Where the models are reached and how a request signs in, where finished runs are
kept, and how many of a model's runs a suite plays at once are the site's (`site.ts`). Those given here are the default
site's, used where the tree has no site of its own.

## The actions

What a player can do, one action at a time; `src/play/agent.ts` has the grammar.

- `forward back left right` walk 0.6 m (in short steps, sliding along what is in the way; in a room with a body the
  room walks the robot there and runs on as it walks, and the model is told, as a person is, that the robot is solid
  and weighs 60 kg); `turn_left turn_right turn_up turn_down <deg>` turn the camera by any angle.
- `forward 5` (and `back`, `left` and `right`, and their `s` forms, 1 to 20 steps) walks that many steps as one
  action, free as a step is: each step played as a token of its own would be, the room running on after it, and the
  frames taken only after the last, or after a step held back, where the walk stops (`blocked`). So it plays as that
  many steps would, to the frame (`forward 5` and five `forward`s end on the same frame, by its hash), and the record
  keeps each step, as the walking it was (a person's attempt in the record, below): only the frames between are not
  taken. It is there so that crossing a room is not a reply a step, since walking is scored (Limits, below).
- `left_click` takes a piece or works a part one stop; `right_click` puts the carried piece down where the crosshair
  is, or works a part back. With the crosshair on nothing a click can act on, it acts on the part in plain view
  nearest the crosshair within about 3.4° and 4.5 m (for a person too; the highlight shows a part a click will
  work, but never a piece a click would take).
- `drag_up drag_down drag_left drag_right` drag the part under the crosshair a stop that way across the view, as a
  person drags it (`Player.dragToward`): a press on the part, and the hand moved that way. A click works a part as a
  push at the spot clicked (`src/play/push.ts`), so the same click can work a crank the other way once its handle has
  gone round past the crosshair; a drag works it the way the spot pressed follows the hand, a sliding part's spot the
  way it is dragged and a turning part's top (on an upright axis, its side nearest the eye), the same wherever it is
  pressed and wherever its handle stands. Dragged no way near the way the part goes (more than about 70° off it), it
  works nothing, and is told "Drag it the way it should go", as a person who presses a part and lets it go is; it
  counts, as theirs does. Each is a click's stop, made and counted as one click is; on nothing, it is a click on
  nothing.
- `push pull` slide a set-down piece 2 cm; `turn_piece_left turn_piece_right` turn the carried piece 15° about the
  vertical; `tilt_piece_forward tilt_piece_back` tilt it 15° forward (its top away) and back, about the level line
  square to the line of sight; `roll_piece_left roll_piece_right` roll it 15° about the line of sight, its top to that
  side; `reset` puts the room back; `undo` takes back the last action the room took, as a person's U does (the room
  stands again as it did just before it, and `undo` again takes back the one before, back to the last reset; refused
  with nothing to take back); `wait` lets it run on.
- Carrying a tool, `push` thrusts it from the hand toward the crosshair and back, and `pull` reaches it out, dips it and
  draws it back: a stroke, one action, the room running on through it (`src/core/tools.ts`).
- An `s` prefix is Shift: 1.8 times as far a step, five stops a click or a drag, 10 cm a push, a tool's stroke twice as far, 90° a
  piece turn, tilt or roll.

The room has come to rest before the first look. After each action it runs on in steps of 0.3, 0.5, 0.7, 1.0, 1.4,
1.9, 2.5 and 3.5 s, a frame taken after each while anything still moves, then on until at rest.

## What the player is told

`brief.ts` has all of it: the controls, one sentence on playing through the tool, with the clicks described as a
person's help card describes them, the card's sentence
on the pale copy of a carried piece, a line of its own on what push and pull do while a pole or a hook is carried (as
the card has in a room with a tool), that the game ends by itself at the solve, which a person sees as balloons
and a card, and how large a frame is, that the crosshair is its centre and how far the view reaches from it (1024
by 640 pixels, 44 degrees to each side and 31 up and down), since a turn is given in degrees, where a person turns
by looking: a model told none of it may aim from the centre of a screen of its own guessing and take the view to be
narrower than it is. It is told, too, what a frame does not show a model and a person learns by playing: that a click
reaches 8 m, that a carried piece is not drawn, that a part a click would work lights
and a piece never does, that the view turns up or down at most 69 degrees, what Actions used counts, and that a reply
without an action is told the room is not solved, and a second in a row ends the play. An action's results also give
what a person's screen says of it under the crosshair, word for word and on the same occasions (`inputRefusal` in
`src/play/hud.ts`, which the page's caption and the agent's result both use): why the room refused it ("It goes no
further that way. Right-click to bring it back."), that an undo took the room back, and a notice of the room
("Something is holding it back"), after the count as `The game says: "..."`; the step's line in `steps.jsonl` keeps
them as `told`. Only where a person's screen would say why: a push or pull on what is not a piece, or a take with full
hands, which a person never makes, says nothing, and the system prompt says that not every refusal says why, so that a
silence is not taken for a success. The system prompt is the room's own where the room differs (`system` in
`brief.ts`): in a room with a body the reset puts the player back where it started, facing as it was, as the room
does; and in a room with a reach of its own (Crate and latch, High latch and Sawpit: 0.9 m out from where the robot
stands, 2.2 m up from its feet) a click reaches that far, where every other room's brief says 8 m. And Actions used is
said to count every click, push and pull, whether or not it reaches anything, and every turn, tilt or roll of a carried
piece. Those numbers are the game's own (`src/play/limits.ts`, and `REACH` in `src/core/body.ts`), so a change there
changes what the player is told. The brief does not say that time is limited, nor ask for several actions a reply. The
first message gives the first view, and nothing else about the
room: not its title or family, which can name the crux, and not its notes, which say how its parts behave and so give
away much of what the player is meant to find out. With `--notes` it gives the notes too, as a hint, the way `&notes`
puts them on a person's help card; a run records which. It gives no goal: in its place the
opening says "This game does not tell you its goal: work out from the room itself what it wants.", and the page is
opened with `&nogoal`, so `window.agent.goal` gives none either; but a room that keeps its goal (`keepsGoal` in its
file: a tutorial room, or one whose goal only words can carry) is given its goal. A memento play, a tutorial room and a puzzle room played after
the tutorial say where they stand before the goal (see Memento runs and The tutorial). The opening is
the harness's, not a backend's, so this holds for every model. After each action the player gets the frames taken while the room moved, the frame at rest, and the
actions used, as a person's display shows them. It is never told whether an action did anything (`ok`, `reason`), its budget of actions or of
walking, how far it has walked, its time, or the room's id; the record keeps the first two for analysis. Not the
walking budget, as not the actions': a person's display shows neither, and is not stopped at either, so a model told
its walking budget would be told what no person is, and could plan to it; the brief's own line on being efficient in
its navigations is what a person playing for us is told too.

## Limits

- **Budget**: actions as the room counts them, the count a person's display shows: every click, push and pull,
  whether it reaches something (a part worked, even if it is held back; a take or put the room tries, even if it
  refuses) or nothing (`Sim.missed`), each step a carried piece is turned (`turn_piece_*`, `tilt_piece_*` and
  `roll_piece_*`, 15 degrees, or a quarter turn with Shift, as a person's key, wheel step or 15 degrees of a drag), and
  resets and undos. A click on nothing and a turn of a carried piece count for an agent as for a person, so that people
  and agents are measured alike and stray clicks cost (every click tried is also kept as `commands`). Moving, turning
  the view and waiting are free. A recorded solution's turns are made in one turn each, and count nothing toward its
  actions. A puzzle room has no budget by default, as a person plays, whose counter has no limit: the run ends at its
  time or money instead, and the record keeps the budget as null (`--budget none` says the same). `--budget <n>` gives
  one, and the run ends when it is used up. A tutorial room, won in seconds, has by default ten times the actions the
  room's recorded solution takes (at least 10), five times its route, $20 and 900 seconds a run. A replay plays with
  its run's budget.
- **Walking**, in a room with a route (`route` in its file): metres walked over the floor,
  none by default in a puzzle room, as a person plays, and five times the route in a tutorial room (`WALK_BUDGET` in
  `play.ts`); `--walk-budget <metres>` gives one, and the run ends `walk-exhausted` once the walk is past it
  (`--walk-budget none` gives none). Five times, because Loft maze's brief accepts a player who keeps a hand on a wall, who walks 2.2 to
  2.9 times the route, and five lets that and as far again in looking about; and a run past it has scored an SPL of
  0.2 or less whatever it does next, so the budget ends what is already lost, not what might yet score. A room without
  a route has no walking budget unless `--walk-budget` gives one. It is checked after each action, so a walk of many
  steps can pass it by most of one walk. How far is the body's feet in a room with a body, else the eye, each step as
  far as it took the player (a body's step walks to a point and, up a stair, is stepped onto each tread a little past
  it and walks back: that is not counted twice).
- **Spend**: checked before each model call, from the usage the API reports and the model's prices in `prices.json`
  (its price per token, under its id), so one call can overshoot. Cache writes are charged at the five-minute rate,
  and a request whose prompt passes a price's threshold at the rates above it. A model without a price is refused
  rather than run uncapped.
- **Time**: the model's own time, the seconds spent waiting for its replies, checked before each call. The room's
  stepping and drawing do not count: they are the machine's, and slow as more runs share it. Nor
  does waiting on a request refused as too many or busy (HTTP 429, 5xx, 529), which the backend sends again itself;
  a run sends four or five requests a minute, so many runs at once can reach a model's quota. The record keeps that
  time as the usage's `waitedSeconds`, and each reply's as `waited`. Nor does a run's time held by a suite's daily
  spend limit (`--daily-limit`, below), kept as the usage's `heldSeconds`, and each reply's as `held`.

A run ends `solved`, `budget-exhausted`, `walk-exhausted`, `out-of-money`, `timeout`, `gave-up` (the model replied
without acting twice in a row), `cut-off` (a reply ran out of output tokens, or an open model's conversation filled its context),
`refused`, `end-of-script`, or `error`. A reply with nothing in it at
all, no thinking, no words and no action, is not taken for giving up: the same request is sent again, up to twice, and
then once more with "Your reply was empty; the room is waiting for your next action." (`NUDGE` in `brief.ts`) after
what it answered, which stays in the conversation from then on; an empty reply to that ends the run `gave-up`. Opus 5
sends such replies at times (two output tokens, then the turn ends), deep in a long conversation, and the same
request sent again most often draws a reply that acts. The empty replies are charged and kept in
the transcript on the reply that followed them (`empties`, and `nudge` if it was given), and the usage counts them
(`emptyReplies`) and the nudges (`nudges`), so a count can take a nudged run as lost.

A reply that calls no act, with words or thinking in it, is told "The room is not solved; act to go on." (`NOT_SOLVED`
in `brief.ts`), as a person who stops sees no balloons, and plays on if it acts; a second such reply in a row ends the
run `gave-up`. The system prompt says so. The
words go after the reply as the harness's (`said` on the next results in the transcript), and `run.json` counts how
many replies were told so (`toldNotSolved`).

## The record

```
run.json          room, variant (which version; the player is not told), player, effort, served (an open model's
                  weights and their revision), oldFrames (cleared or kept),
                  notes (whether they were given), goalHidden (whether the goal was: not in a room that keeps its
                  goal),
                  memento (in a memento run: which play of how many, the note's
                  limit, the note given, the note written and its length before it was cut, how many times it was
                  asked for, whether it was cut, what asking cost), build digest,
                  commit, dirty (uncommitted changes to what plays, not to a README or a tally: tree.ts), buildStale
                  (the build is older than src/), the first view's
                  frame and hash, limits (the walking budget among them, in a room with a route), status, moves
                  (replies), steps (actions played), actions (as the room counts them: the budget, and what a person's
                  display shows), commands (every click, push, pull, reset and undo tried, found or not), resets (how
                  many came before the solve: the run ends at it, so every one it played, and in a run not solved all
                  it played), undos (how many took something back, counted the same way) and firstTry (solved with
                  neither), toldNotSolved (how many replies called no act and were told the room is not solved),
                  walked (metres over the floor), route (its length, in a room
                  with one) and spl (solved, times the route over the longer of it and the walk), seconds (wall clock),
                  modelSeconds (waiting for replies: the time limit), cost, usage
steps.jsonl       one line per action: the action, what the room said (ok, reason), counts, solved, walked (so far),
                  its frames' names and hashes, ms; an action that is not one is logged as rejected
transcript.json   the conversation, in the same form for every model: first the setup (backend, model, the system
                  prompt, and what every request carries as the backend sends it: effort, thinking, tool), then the
                  opening (its text and frame), each reply (the reasoning the API shows, the text, the actions, why
                  it stopped, usage, seconds, the old results the backend cleared before it, if it did, where the
                  backend had got to after it (state: what it had cleared, and what it knew of the last request and
                  the model's context, to go on from there), and in raw the response as the API returned it, with
                  Claude's thinking signatures or Gemini's thought signatures),
                  and after each reply its results (each action's text and frames, and what the harness said after
                  them, if anything: a memento run's asks for a note); frames by file
results.json      the run as the results file a person sends back (see scripts/release.ts), holding one
                  attempt: the page records an agent's play as it records a person's, each call on the room at the
                  step it came with where every body was after it, misses, the solve and the camera,
                  and the harness logs each reply in it where its first action was played; the player as the tester,
                  the run's seconds as its time, and why it ended if not solved
```

A run is a few kilobytes: its frames are not saved, only their hashes, since replaying its actions on its build draws
them again. A copy of each build is kept once beside the runs, in `builds/<digest>/` (5 MB), for that. `run.json` and the transcript are rewritten after every move, so a killed run
keeps what it had. While it plays, the harness prints a line per reply: the time, the actions, and the start of what
the model said or thought.

A first try is a run solved with no reset or undo before the solve (an undo takes back only the last action, but a
solve after one was found by trying all the same). Every room may be tried and reset, which the rules allow,
and a run is scored by its actions and its walk, so nothing else tells a player who worked the answer out from one who
tried an answer, reset, and tried the next until one worked, which a run with no budget of actions leaves room for.
The resets are counted from the actions played (`reset`), so a run whose `run.json` does not keep them has them
in its steps, and `tally.ts` reads them there; a run kept without its steps (only its `run.json`) has them unknown,
`-` in `tally.csv` and left out of the tally's counts and means. A person's first try is reckoned from their record
(`scripts/report.ts`), and asks for no help too: solved with no reset or undo before the solve, no hint asked for and no
solution watched in any attempt at the room they opened until the solve (started or not), and no try before it that
acted on the room (one that did, left and opened again, starts the room again as a reset does; one that only looked
changed nothing). `tests/first-try.test.ts` runs both on worked examples: runs with resets and without, and one
with an undo, recorded with their resets only in their steps and without their steps, and a results file of nine people's tries at Sliding
block, three of them first tries, and one of them played again with an undo, no first try.

## Every room

```
nohup node harness/suite.ts --models claude-opus-5-5,claude-opus-5,claude-opus-4-6,gemini-3.8-flash &
node harness/tally.ts --latest                         # each model's newest eval, compared on the rooms all finished
node harness/tally.ts --latest --order <order>   # while they play: the rooms all finished, in order
nohup node harness/suite.ts --models claude-opus-5-5 --variant 1 &   # later, a pass of each room's variant 1
nohup node harness/suite.ts --models claude-opus-5-5 --order <order> --variant 1 &   # in an order
node harness/share.ts runs/<model>/<effort>/<date>-<commit> --each   # a page a run too, in html/
python3 harness/curves.py runs/<model>/<effort>/<date>-<commit>      # solve rate against actions, dollars and time
python3 harness/compare-curves.py --order <order> <folder> <folder>   # several models, same rooms
node harness/states.ts <folder>... [--people <results.json>,...] --out states.csv   # the game states each run reached, against the solution's
```

`suite.ts` plays every puzzle room (the tutorial rooms left out, or those given with `--rooms`, or with `--order` as a
rooms file or a folder of batches gives them, as for `tally.ts`; with `--tutorial`,
the tutorial rooms, and with `--primed`, every puzzle room after a warm-up: see The tutorial) with each model,
`--concurrency` runs at once (default 60), each run `play.ts` as above, so the limits are each run's own. A model
whose quota calls for it plays at most so many runs at once, as the site's `atOnce` gives (`site.ts`; the default site
caps none), or as `--per-model claude-opus-4-6=4` says (or `kimi-k3=4/copy`, so many for each copy of an open model
up, below). Each room is played by every model before the next starts, so a suite stopped part way has compared
them on the same rooms.

Every run of a suite plays the same version of its room, for every model: variant 0, the room as first built, unless
`--variant <n>` asks for another, which plays only the rooms that have that variant (a room named with `--rooms` that
has not is refused, and one in `--order`'s rooms is left out, so that one order serves every variant) and goes in a
folder of its own, so that variant 0 can be played first and another added later as
a pass of its own. A memento run plays a room's variants in an order of its own, and takes no `--variant`.

Each model's runs go in a folder of their own, `runs/<model>/<effort>/<date>-<commit>/`, at the effort (its thinking
level: Claude's `low` to `max`, Gemini's `minimal` to `high`) and the commit the tree is at when the suite starts, with
`-dirty` after it if the tree has changes to what plays, and `-v<n>` after that for a variant other than 0; in it a folder a room,
`logs/` with each run's printed lines, `builds/`, and `set-aside/` with the runs that ended in errors, each played
again, up to `--retries` times (default 2), in its room's place in the order rather than after every other room, so that
rooms given first (a batch) finish before those after them. `suite.json` says what the folder holds: the model, effort,
commit, variant, limits and builds, when it started and ended, how many runs finished and solved, what they cost, and
whether it finished, kept up as runs finish. When the suite ends it writes the folder's `tally.txt` and `tally.csv`
(`tally.ts`) and `all-rooms.html` (`share.ts`), copies the folder wherever the site keeps runs (see Where runs are
kept), and prints the models' tally.

Started again on code that plays the same, a suite plays on in a model's folder it left unfinished, whatever the day,
and plays only the runs not finished: on the same commit, or on a later one whose changes are all to files no play
loads, which `tree.ts` names (the READMEs, the suites and tallies, the plots, the batches, the docs and tests), so a
README or a tally can be changed and committed while suites play, and they are started again in their folders. A run
records `dirty` only for a change to what plays, likewise. A suite takes each folder it plays, a `suite.lock` in it
(`machine.ts`), and does not play one another suite or an eval is playing. A model already played on that code is not
played again (twice the money for one measure, by a slip) unless `--again` is given, which plays it in a new folder,
today's, with `-2` and on after it if that is taken; a tree with changes to what plays may hold other code under the
same commit, so its folder is played on only on that commit and is never taken as finished. Six runs in a row ending in
errors are the backend or the machine, not the rooms (another program killing every browser on the machine, say): the
suite waits two minutes and goes on, and stops only if errors go on with no run finished since. `--spend-limit` (USD,
over the whole suite) is checked before each run starts, so runs already playing finish. `--daily-limit` (USD) holds
the suite while the billed runs on the machine have spent that much in the last 24 hours: every model's and every
suite's under `runs/` (and `--runs`), those played by hand there among them, but not an open model's, which bills
nothing; a run's spend is taken to fall evenly over the time it has played. While held, no run starts, and every run
the suite plays waits before its next request, its room as it was, until the day's spend falls below the limit, rather
than being stopped, since a run stopped is played again from its start. The time held is not the model's (the usage
keeps it as `heldSeconds`). It is looked at once a minute, so the day goes past the limit by about a minute of spend.
`--folder <dir>` plays one model's runs on in the folder given, whatever commit its runs were played on (each run
records its own): to finish a suite in its folder with code changed only where its runs did not reach.
`--replay-refused` plays again each run its provider refused, set aside like one that errored, and keeps the rest.
`--runs <dir>` puts the model folders somewhere other than `runs/`. `--budget` (a number of actions, or `none`),
`--walk-budget` (metres, or `none`), `--cost-limit` and `--timeout` are given to each run.

`tally.ts` takes eval folders, or `--latest` for each model's newest of variant 0 (or of `--variant <n>`'s), and says,
from the runs as they stand, how many rooms each model solved of those every one has finished (with `--order <rooms file
or folder of batches>`, the order the suites were given the rooms in, only those from the start of it up to the first
that some model has not finished, since while the suites play the rooms all have finished are those whose runs ended
soonest, the quick solves among them; it says which room is next, and which models it waits on; with
`--without-refused`, a room where some model's run ended refused, by its provider rather than by play, is left out for
every model, and passed over in order), how its runs ended and what they cost, how many it solved at a first try (of the
rooms, and of its solves) and how many resets came before a solve and in a run (the means), by family, which rooms only
some solved, and, over the rooms with a route, each model's mean SPL and how far it walked against the route (the
median, of its runs solved and of all); with `--write` and one folder it writes that as `tally.txt` and a line a run as
`tally.csv`, with resets, firstTry, walked, route, walkBudget and spl among its columns. `share.ts` writes
`all-rooms.html` in an eval folder: every room's run in one page that opens from disk, as `scripts/watch.ts --html`
makes one of a person's results; `--each` adds a page a run in `html/`. It opens on an overview of the runs
(`src/play/overview.ts`): a card a run with its room's picture (the page carries them, as a release does), how it ended
and what it took; a table of the same, each run's details under its row (its last words, its room's goal, the variant
played, its time on the clock and waiting on a busy API, its clicks on nothing, and when its old frames were cleared, by
the server and by the harness: `clearing.ts`); or a scatter of any two of what the runs took, a dot a run coloured by
how it ended; or every reply in them that says what is searched for, each opening the replay paused at that reply (the
watch page's `&at=<step>`). They are sorted by the room or by what the runs took, and narrowed by how the runs ended
(solved in fewer actions than the room's recorded solution among them), the tutorial or the puzzles, ability, family,
solution length, whether their frames were cleared, what is flagged (empty replies, nudges, waiting) or a name; over
them, the totals and solve-rate charts of the runs shown. A click on a run plays it. The overview is in the watch page,
so runs played on a build without it get it with `--build dist`, after `npm run build`; each run still says whether it
plays as it went. `curves.py` draws `curves.png` in an eval folder: the share of its puzzle rooms solved within so many
actions, dollars and minutes of the model's time, each axis to the folder's limit where it has one, and prints the same
at a few marks. `compare-curves.py` draws several models' folders on the rooms all have played (with `--order`, those
from the start of the order, as `tally.ts --order` takes them), a line a model, within so many minutes of the model's
time and so many times each room's solution's actions; a run refused by its provider or still playing counts as
unsolved for as long as it played and is then left out (Kaplan-Meier), and a line resting on few runs is dashed. Both
are Python, for matplotlib (`requirements.txt`: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`,
then `.venv/bin/python harness/curves.py ...`). `states.ts` counts the game states each solved run of its folders
brought its room to, from the room as first seen to the solve, and those its room's solution passes through in the same
version: a state is where every body stands and how it is turned, the piece in the hand and how it is turned, the water
and the fire, but not where the robot stands, and a state come back to (a reset, an undo, a crank turned back) counts
once. It plays each run again from its `results.json` rather than counting the fingerprints its record kept, which
count where a body is but not how it is turned (a crank turned on its axis changes nothing in them), and checks each
action played again against them. It writes a line a run to `--out` (a run not solved with its states blank: it is not
played again, being solved within no number of states, and the longest), and on a later run keeps the lines of `--out`
for runs that ended as they did, so that a model added or a suite gone on plays only its new runs; `--fresh` counts all
again, as once `src/` or what it counts has changed. People are counted with `--people`, from the results files they
sent (one a person): a person's attempts at a room in one version are one run, its states those of every attempt up to
the one that solved it, each played again from its record. The paper's Fig. 5 is drawn from it. Runs by hand go in
`runs/scratch/`.

## An eval

```
node harness/eval.ts <eval>.json              # plays it, in one shell (or under nohup)
node harness/eval.ts <eval>.json --status     # from any shell: where it stands
node harness/eval.ts <eval>.json --accept     # after a commit that changes what plays: play on with it
```

`eval.ts` plays an eval: several models over the rooms of an order, each room in every variant asked for, from one file
that says what it is:

```json
{
  "name": "all-rooms",
  "order": "rooms.txt",
  "variants": [0, 1, 2, 3],
  "effort": "high",
  "dailyLimit": 10000,
  "dayStartsUtc": "00:00",
  "models": { "gemini-4-argon": 35, "claude-opus-5-5": 75, "claude-sonnet-5-5": 140, "claude-opus-5": 0 }
}
```

Each model's runs of a variant go in a folder named by the eval, not by a commit: `runs/<model>/<effort>/<name>/` for
variant 0, and `<name>-v<variant>/` for another, a folder a room as a suite keeps them, with `logs/`, `set-aside/` and
`suite.json`, each run `play.ts` as by hand, with its limits (no budget of actions, eight hours, $500). So the eval plays
on in its folders whenever it is started again, on whatever commit, and an eval named as a suite's folders were plays on
in them, their runs as they are. It plays the rooms in the order's order, each room in every variant (as far as the room
has it) by every model before the next, as many runs of a model at once as the file gives it, whatever the site's caps
(`atOnce`). It reads the file again once a minute: a model's runs at once can be changed while it plays (0 holds the
model: its runs playing finish, and no more start), a model added, and the daily limit changed; the name, the order, the
variants and the effort are the eval's as it was started, and a change to them is said and not taken. The daily limit
holds every billed run as `suite.ts --daily-limit` does, on the spend of every billed run under `runs/` (`machine.ts`),
so the suites and an eval on one machine are held together, while an open model's runs, which bill nothing, play on.
With `dayStartsUtc` the day it counts begins then, where the provider's budget resets, so the whole limit is there to
spend from the reset, as the provider counts it; without it, the day is the last 24 hours, as a suite counts it, which
takes in spend from before a reset and gives the budget back only as the day's spend grows a day old. The provider's
own budget is another matter: where it is shared, others' spend can use it up while this machine's is under its limit.
A run refused for it waits until it comes back at its reset rather than ending (`waitForBudget` in `players.ts`), and
says so to the eval, which starts no billed run until a request goes through again and says why in `--status`.

Its runs play the code it was first started on, kept in `runs/evals/<name>.code`. A commit that changes only what no play
loads (`tree.ts`) changes nothing; one that changes what plays, or a change to it not committed, stops runs starting,
those playing going on, and is said so, until `--accept` takes the tree as it is, committed, or the change is undone. The
eval does not start on such a tree either. So an eval is not played on two codes unawares, and each run still records
its commit. A folder another process is playing is left to it (`machine.ts`): a suite or an eval holds a `suite.lock` in
each folder it plays, and a suite started before they did is found by its `--folder`; the eval takes the folder when it
ends, passing over the runs it finished. Each folder's `tally.txt`, `tally.csv` and `all-rooms.html` are written as its
runs all end, and it is copied where the site keeps runs; when every folder's runs have ended, the eval prints each
variant's tally, the models compared on the rooms in order.

`--status` says, from the runs as they stand, how many rooms each model has finished in each variant and the share of
them solved, what each has spent, and the day's spend against the limit (and when the day begins again); and, while
the eval plays, how many of each
model's runs are playing, whether it is holding and why (the daily limit, a change to what plays, errors), which folders
it is leaving to a suite, and its last lines. The eval keeps where it stands in `runs/evals/<name>.json` and what it has
said in `runs/evals/<name>.log`. Stopped with Ctrl-C or a kill, it stops its runs, which are played again from their
start when it is started again, as a suite's are; to stop without losing any, give every model 0 and wait for
`--status` to show none playing. A run ending in an error is played again up to twice, and six in a row wait two
minutes, as in a suite.

## Memento runs

A memento run tests fluid intelligence: one room played several times by one model, each time in
another of its variants, and each play a fresh conversation that remembers nothing of the one before but a note the
model wrote itself at its end. The variants keep a room's trick and change its answer (which piece, which side, how
much), so a model that worked out the trick and wrote it down should solve the later plays more often, and sooner; one
that wrote down its moves, or got in by a cheap trick of its own, should not.

```
node harness/memento.ts balance-and-jar --model claude-opus-5-5                   # one room, three plays
nohup node harness/suite.ts --models claude-opus-5-5,gemini-3.8-flash --memento &  # every room with 3+ variants  
node harness/memento-tally.ts --latest                                          # by play: solved, how soon, what notes did
```

Each play is a run of `play.ts` as above, with its own limits, record and transcript, so it is watched, replayed and
its frames looked at as any run is. What it is told differs only in its opening, before the goal: that it is playing
the room so many times, each in a different version, set up differently, so that what solved one version may not
solve the next; that it will remember nothing of one play in the next but a note of at most so many characters that it
writes itself at its end; which play this is; and, after the first, its note, between `<note>` tags (`memento` in
`brief.ts`). The system prompt is the same as a single run's. When a play other than the last ends, however it ends
(solved, out of actions, time or money, or having stopped acting), the harness says after its last results whether
the room was solved and asks for the note, "at most 1000 characters (about 150 words)", as a reply of words alone
(`memoAsk`). The note is what the reply says, not what it thought. A reply that calls `act` (the call is answered "Not
played.") or says nothing is asked again; a note over the limit is asked for again, told its length; three asks in all,
and then the last words given are cut to the limit. Models count characters badly, hence the words in the ask. The
ask goes after the conversation as it stands, the tools unchanged, so it is read from the cache
and costs cents; it is the run's cost but not the model's time for the play, which is over. A note is counted in
characters, the same measure for every model, where tokens are each provider's own.

The plays go in `episode-1/`, `episode-2/` and on in the run's folder (default
`runs/scratch/<time>-<room>-<model>-<effort>-memento/`), and `chain.json` says what was played and how each play went:
its variant, how it ended, its actions against its solution's, replies, the model's time, cost, and the note it left
(none from the last). Which variants it plays, and in which order, is a shuffle of the room's variants by a hash of the
room's id (and `--seed`), unless `--order 2,0,1` gives them: every model plays a room's variants in the same order, so
models are compared on the same plays, and across rooms each play is as likely to be any variant, so a variant harder
than the others does not pass for what a note taught. `--episodes` (default 3) is how many plays, `--memo-limit` the
note's characters (default 1000); `--notes`, `--budget`, `--walk-budget`, `--cost-limit`, `--timeout`,
`--build` and `--old-frames` are
given to each play.

`--memo-limit 0` is the control: the same rooms and plays in the same order, the player told the same but that it
remembers nothing of one play in the next, and never asked for a note. Every model plays a room's variants in one
order, so in a room the last play is always the same variant, and one easier than the first would pass for learning;
what the control's later plays gain, they gain without a note, and the rest of what a note run gains is the note's.
The tally names it "no notes". Started again on the same folder, a memento run plays on from its first play not finished, with
the note the one before it left, setting a play that ended in an error aside in `set-aside/`; it keeps the settings it
was started with and refuses others. The kept build goes beside the run's folder, as a single run's does.

`suite.ts --memento` plays a memento run of every puzzle room with a variant for each play (218 rooms have three or
more; the five with four play three of them), or of those `--rooms` names, in `runs/memento/<model>/<effort>/
<date>-<commit>/`, a folder a room, as it plays single runs, with `--episodes`, `--memo-limit` and `--seed` given to
each. A run left unfinished is played on in its folder. Its `suite.json` counts the rooms solved at each play
(`solvedAtPlay`), and it writes `memento-tally.ts`'s tally and the page of every play (`share.ts`) when it ends. A
memento run costs about three runs.

A memento run is watched as any run is (below), its plays in order: `node scripts/watch.ts runs/<memento run>` opens
its plays together, and `--html <page.html>` makes them one page to send; `share.ts --each` makes a page of each
memento run in a suite's folder (`html/<room>.html`), and `all-rooms.html` holds every play. Each play's results keep
which play it was and its notes (`memento` in the attempt), and the watch page shows them: the list puts the rooms
under their families, as the room list does, and gives each memento run a row, its plays in order as columns (each with
its variant, how it ended, green if solved, its actions and time), with the note each play left between it and the next
(a long one cut short, opened with a click, or all at once with Show all notes); over each family's columns, how many
of its rooms each play solved. Above them, three small charts: the solve rate at each play, and the median actions and
minutes of the plays solved, with a table of the numbers. The panel beside the room shows the note it began with and
links to the
plays before and after it, and the card at the end shows the note it left, with a button to watch the next play. The
notes are shown as the model wrote them and read them, markdown and all. A run played on a build whose watch page does not show
them plays on its own build without them: `share.ts --build dist` makes the pages on the working
tree's build instead, and each still checks that it plays as it went.

`memento-tally.ts` takes memento eval folders, or `--latest` for the newest of each model at each effort and note
limit anywhere under `runs/memento/` (a suite's `--runs` can keep each limit in a folder of its own, as
`runs/memento/memo-100/`). A model is named with its note limit, so several limits are compared side by side: rooms
solved at each play, the minutes and the actions to solve at each (a play not solved counted at the time limit and at
its budget of actions, so that solving more often and solving sooner count alike), the last play against the first
room by room, the solves lost at the next play, the notes and the cost. Then, for each, on the rooms every one has
finished: how many rooms each play solved, how its plays ended, and how soon it solved (the median of the model's
time, of its actions over the solution's, and of its replies); how often a play solved after the one before it
solved, and after it did not; of the rooms solved both times, how much sooner the later play was; the rooms each later
play solved and the first did not, and the other way, with the exact sign test of that split, and the change in
minutes to solve; the notes' lengths; and each variant's solves at any play, which says whether the variants are about as
hard as each other. The first play is the room played without a note, so it is the baseline: told only that more
plays will follow. With `--write` and one folder it writes `tally.txt` and `tally.csv`, a line a play.

## The quiz

`--quiz blind|pre|look|post` asks the room's quiz (`harness/quiz/<room-id>.ts`, `quiz.ts`): a few multiple-choice
questions on how the room works (what it wants, what drives what, what a move does, what cannot be seen but matters),
the same in every condition, so that what a model knows of the room can be seen to grow as it learns it. Blind asks
them with the opening and no view; pre with the first view, before any action; look after walking, turning and waiting
as much as it likes, up to `--look-limit` actions (60), anything that would touch the room refused (not in a room with
a body, whose walking pushes things); post at the end of the play, in the same conversation, as a memento run's note
is asked. Each question is asked alone unless `--together`: before play in a conversation of its own, after looking
or a play from that conversation, forked. No condition sees the questions before it answers
them, and blind, pre and look runs end after the quiz,
`quizzed`. It is not for a memento play, a tutorial room, a play after the tutorial or a replay. The run's `quiz` keeps
when it was asked, the quiz's digest, each question as answered (the right letter as shown, the letter given, how
sure, whether right, whether its answer follows the version), how many were right and answered, what asking cost, and
in look how many actions it played looking and how many were refused. `quiz-suite.ts` plays every version of every
quizzed room in the conditions given, and `quiz-tally.ts` scores them.

`quiz-after.ts` asks the post quiz of plays already made, by rebuilding each one's conversation from its transcript
and its frames drawn again on its build, every frame and result held to the record, its backend started where it had
got to (`Reply.state`, which every backend keeps with each reply), and sending the last move's results with the quiz,
as a post run would. `--at` asks it part way through each play too, as
percentages of its moves (`--at 10,20,30,40,50,60,70,80,90,100`: mid-10 to mid-90, and post), from the conversation as
it stood after the move that far through, each in `<out>/<condition>/<room>-v<variant>/`. A Claude
play whose replies did not keep their backend's state has it worked out from its replies; another model's is refused.

```
node harness/play.ts beam-scale --variant 1 --quiz pre --model claude-opus-5-5
node harness/quiz-after.ts runs/claude-opus-5-5/high/<suite> --out runs/quiz/claude-opus-5-5/high
node harness/quiz-after.ts runs/claude-opus-5-5/high/<suite> --at 10,20,30,40,50,60,70,80,90,100
node harness/quiz-suite.ts --models claude-opus-5-5 --when blind,pre,look,post --shuffle --spend-limit 500
node harness/quiz-tally.ts runs/quiz/claude-opus-5-5/high --csv answers.csv
```

## The tutorial

The tutorial is the rooms of the Tutorial family (their ids `diagnostic-*`), in the order they teach the controls
(`TUTORIAL_ORDER` in `src/core/builder.ts`): Lever row (a click reaches 8 m, and a part with two stops goes back on a
second click), Sliding block (a click and a right click), Flag winch (Shift-click), Crate and table (take and put),
Plank and trestles (turning a carried piece), Gear and axle (tilting one up to fit), Pole and ball (a tool's thrust, and
the undo and the reset), Hook and bucket (a tool's pull), Hook and rack (putting a tool down), Plank and flag (the robot's weight), Crate and latch (its
reach, and stepping up) and Lamp and crate (the goal hidden: a crate to its outline and a target to light, read from the
room). Each is one control, won in seconds, and its goal says what to do and with which control, where a puzzle room's
goal names only its parts: they are taught, not found out. The last is the exception: it hides its goal as the puzzle
rooms do, so a model is told, as in them, to work it out from the room. A tutorial room's `lesson`, what to do and how
with the mouse and keys, shown to a person in the goal's place, is never given to a model. A person meets them first in
the room list, in that order, as a release with `--all` offers them. A model plays them two ways.

```
nohup node harness/suite.ts --models claude-opus-5-5,gemini-3.8-flash --tutorial &   # a score of the controls alone
node harness/tutorial-tally.ts runs/tutorial/<model>/<effort>/<date>-<commit> ...    # room by room, and how each used them
node harness/tutorial.ts --model claude-opus-5-5                                  # a warm-up: the rooms in order, a note carried on
node harness/play.ts balance --model claude-opus-5-5 --primer runs/scratch/<warm-up>  # a puzzle room given the warm-up's note
nohup node harness/suite.ts --models claude-opus-5-5,gemini-3.8-flash --primed &     # each model warmed up, then every puzzle room
node harness/tally.ts runs/claude-opus-5-5/high/<date>-<commit> runs/primed/claude-opus-5-5/high/<date>-<commit>  # without and with
```

**A score.** `suite.ts --tutorial` plays each tutorial room afresh, a run as any other (`play.ts`, the same brief, limits
and record), in `runs/tutorial/<model>/<effort>/<date>-<commit>/`, and ends with `tutorial-tally.ts`'s tally besides
`tally.ts`'s. Since a tutorial room says what to do, one a model does not solve is a control it cannot work, and its
failures in a puzzle room that needs that control are not failures of reasoning: the score tells the two apart, where a
puzzle suite mixes them. `tutorial-tally.ts` takes tutorial folders (or a warm-up's, below) and gives, for each model,
the rooms solved and at a first try, each room in the order they teach (solved, its actions against the solution's,
its resets, or how it ended), and how it used the controls over them all: clicks, pushes and pulls on nothing (aimed
where nothing was), what the room refused and why (`too far`, `blocked`, a put that would not go), how many of its
clicks and of its piece's turns, tilts and rolls were made with Shift, how far it walked and its resets; with `--write`
and one folder, `tutorial-tally.txt` and a line a run as `tutorial-tally.csv`.

**A warm-up.** `tutorial.ts` plays the tutorial rooms one after another with one model, each a fresh conversation, as a
memento run plays a room's variants: each remembers nothing of the one before but a note the model wrote itself at its
end (`--memo-limit`, default 1000 characters), and every room asks for one, the last too, since that is the one kept.
What it is told differs from a single run's only in its opening, before the goal (`tutorialOpening` in `brief.ts`):
which tutorial room of how many this is; that they are short rooms, each teaching one control, easy, their goals saying
what to do; that it remembers nothing of one in the next but its note, and that the note after the last goes with it
into every puzzle room it plays after them, so to keep in it what it learns of the controls; and, after the first, the
note the room before left. Each room's note is asked for after its last results (`tutorialAsk`), as a memento play's is,
three asks at most. A room not solved is played past: what the model made of it is still in its note. The rooms go in
`01-diagnostic-reach/`, `02-diagnostic-slide/` and on (default `runs/scratch/<time>-tutorial-<model>-<effort>/`),
and `tutorial.json` says what was played, how each room went, the note each left, and once finished the note kept
(`note`). Started again on the same folder it plays on from the first room not finished, setting one that ended in an
error aside. `--rooms` plays others than all of them (tutorial rooms or any), `--cost-limit`, `--timeout`, `--build` and
`--old-frames` are given to each room, and `--script "<tokens>"` plays every room by those actions, asking no notes, to
try the harness without a model.

`play.ts <room> --primer <warm-up>` (its folder, or its `tutorial.json`) plays a puzzle room given that note: before the
goal, that it played so many short tutorial rooms first, each teaching one control, and the note it wrote after the
last, between `<note>` tags (`primed` in `brief.ts`). The warm-up must be finished. `run.json` keeps `primer` (the
warm-up's record, whose it was, how many rooms, and the note given), and a replay is given what its run was. Given
another model's note, it says so and plays: whether one model's note helps another is a measure too. `suite.ts --primed`
plays each model's warm-up first, all at once, in its folder's `warm-up/` (its log in `logs/warm-up.log`, played on in
place after an error, as often as a run is), then every puzzle room (or those `--rooms` names) with `--primer` that
warm-up, in `runs/primed/<model>/<effort>/<date>-<commit>/`; a model whose warm-up does not finish plays no puzzle room.
Its `suite.json` says how many tutorial rooms the warm-up solved and the note it left, and its cost counts the warm-up.
`tally.ts` names a primed run's model with "primed" after it, so given a model's folder without and with, it compares
the two side by side, on the rooms both finished; `--latest` leaves `runs/tutorial/` and `runs/primed/` out, as it does
memento runs. A person who played the tutorial rooms first remembers them all; a model keeps what it chose to write,
which is the fairer measure of what it learned than handing it the controls.

## Where runs are kept

Runs are kept in `runs/`, and copied as well wherever else the site keeps them (its `RunStore`, in `site.ts`), at the
same path there as under `runs/` (`store.ts`). Every model's run is copied there as it ends, with its build; a suite
copies each model's folder when it ends, with its logs, the runs it set aside, `suite.json`, the tallies and
`all-rooms.html`. Scripted runs, replays and runs kept outside `runs/` stay local. A copy that fails says so and the
run goes on. The default site keeps runs nowhere else, so by default nothing is copied.

## Watching a run

A run keeps the results file a person sends back, so it is watched as a person's attempt is (see scripts/release.ts):
`node scripts/watch.ts runs/<run>` builds the working tree and opens the game's own watch page on the run, in
Chrome, as it was played in. The room plays in the page at its own sixty steps a second, through the game's view rather
than the few frames the model got for each action, and the page checks each action against where the run left every
body, so it says if the room no longer plays as it did. An agent makes a step or a turn at once, so the record keeps the
camera gliding to it while the room runs on after it, over a second at most. What the model was thinking is under the
view as it plays, like subtitles: the reply the playing actions came from, in full (its thinking summary and what it
said), with the actions it asked for; each reply is also a line in the list, to jump to. The frames the model was shown,
all it saw of the room, are ticks along the timeline, and those taken while the room moved blink the edge of the view
softly as the playing passes them; Pause on frames the model saw, ticked to start with, stops on each for half a second,
and Option and the arrows step from one to the next. Free camera (F) floats out to stand behind and above the model's
robot, then lets you orbit the room while it plays, to see what the model was not looking at, its robot standing where
it stood. It ends on a card saying it was solved, or why it stopped (out of time, its actions used, out of money, gave
up, an error). On a run still playing, loading the page again brings the actions since. `node scripts/report.ts
runs/*/results.json` counts runs as it counts people's results, with them or apart. To send a run to someone, `node
scripts/watch.ts runs/<run> --html run.html` makes one page that plays it, opened from disk.

## The frames the model saw

`node harness/frames.ts runs/<run>` replays the run in a headless browser on its kept build, exactly as the harness
played it, checks every frame against the hash the run recorded, and serves a page at the address it prints: the
frames as the agent saw them, played step by step or scrubbed, with the reply that chose each action beside it (its
thinking summary, what it said, the actions it asked for), what the model was shown back, what the room said (which
the model was not shown), and what the agent was told. The header says whether every replayed frame matched. The
harness prints the command when a run starts; on a run still playing, the replay follows each new action as it is
logged, and the page opens at the newest frame, playing, and follows along while it plays. Keys:
Space plays, the arrows step a frame, Shift and the arrows step a reply.

## Playing a run back

Everything a run did is on disk: every action and what it produced, everything the model said and the
summaries of its thinking (the API never returns the raw thinking), each frame's hash, and the commit and build it was
played on. The room only moves when an action is played, and an agent's frames animate on the room's time, so the same
actions on the same build draw the same frames: `--replay <run>` plays a run's actions again, in its room, with its
limits (its budget of actions, and of walking, if it had one), its notes given or not and its goal hidden or not, as
the run had them, and reports the first step that differs (in what the
room said, in a frame's hash, or, where the run recorded it, in how far it had walked), or that it
matches step for step.
A frame's hash is compared only when the replay plays on the build the run was played on (`build` in `run.json`, the
digest of `--build`): another build may draw the same room otherwise (the robot's ball below the eye where a run looked
down, some 49 degrees or more, its chest and hands, and a hand held up as it works something), so a run would differ
there with the
token, what the room said and the actions all alike. On another build the replay checks how many frames each step drew,
not their hashes, nor the first view's, and says so when it matches (`its frames counted, not compared`); to compare
the frames, replay on the run's own build, kept in the `builds/` folder beside the run's (`--build <that
folder>/<digest>`).
The
transcript keeps each reply as the API returned it, so the conversation can be rebuilt from it and the replayed frames.

## Claude

The Claude backend (`claude.ts`): adaptive thinking with summaries (kept in the transcript), the effort given, and the
history only ever appended to: each request renders the whole conversation, every earlier turn exactly as it was sent
before, but for a clear as a request nears the API's limits (below).
The action is free text, since camera turns carry their degrees. Prompt caching uses breakpoints on
the two newest messages, placed by hand rather than left to top-level automatic caching, which goes uncached
through a gateway; with them each reply pays full price only for its new frames. Once a conversation passes 100k input
tokens the server clears old frames, keeping the last ten results, in batches of at least 40k tokens (`CLEARING` in
`players.ts`, which Gemini's clearing follows too), because editing earlier turns here would invalidate the model's
thinking. The server's clearing does not keep a request under the API's limits, though, which are checked on the
request as sent: at most 600 images, and a body of at most 30 MB through Vertex (32 MB at the Anthropic API). A long
run can pass them, at about 600 frames, or about 500 where frames are larger, and every request after would be refused,
so the run would end in an error. The API also refuses a prompt over 1M tokens, which the thinking the server's
clearing keeps can take a long run past. So a request that would carry more than 580 images or 28 MB, or that follows
one of more than 900k tokens (`LIMITS` in `claude.ts`), is cleared by the backend first, as the server clears: every
result but the last ten is emptied to a short placeholder, and stays so. The thinking of every turn after
the first result emptied is left out from then on too, since it was thought with that result as sent, and the API
refuses a thinking block whose conversation has changed before it (Opus 5.5's preserved thinking); the model loses
that thinking at each clear. A run under the limits is cleared by the server alone; the transcript records a
clear on the reply it preceded, as Gemini's. Refusal fallbacks are off: a run must be played by the model it names.
Busy, failing and over-quota answers
(HTTP 429, 500, 502, 503, 504, 529, or no connection) are sent again by the backend, not the client, after Retry-After
where the answer gives one, else after 4 s doubling to at most a minute, up to fifteen times, so the wait is known and
kept off the model's time; so are the same errors sent inside a stream already begun, which have no status but their
type (`overloaded_error`, `api_error`, `timeout_error`, `rate_limit_error`), and once ended a run, and an answer with
nothing in it (a stream that ended before its message began, or a request that sent no chunks), which the gateway sent
Opus 4.8 in bursts.

## Gemini

The Gemini backend (`gemini.ts`) plays the same game through Google's Gemini API, its `generateContent`
(`https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent`, the key in `GEMINI_API_KEY` sent as
`x-goog-api-key`), or wherever the site's gateway says: the same system prompt, opening, text after each action and
`act` tool, so the models can be compared, with thinking summaries (kept in the transcript) at the thinking level
`--effort` gives (`gemini-4-argon`, `gemini-3.8-flash` and `gemini-3.7-flash` take `low`, `medium` and `high`;
`gemini-3.6-flash` also `minimal`). The gateway is asked how to sign in as the run starts, and again once if a request
is refused with 401; without the key, the run stops before it starts. Where it differs from Claude:

- An action's frames go inside its function response, with its text, which is where Gemini 3 takes them (its
  multimodal function responses). Each model turn goes back exactly as it came, with the thought signatures Gemini 3
  needs to go on after a function call.
- Gemini's server clears nothing, so with `--old-frames clear` the backend clears old frames itself, by Claude's rule:
  once a request's prompt passes 100k tokens, the next replaces every action result but the last ten with a short
  placeholder, keeping each call paired with its response, but only if that clears at least 40k tokens (reckoned from
  the image tokens Gemini counted). Cleared results stay cleared, so Gemini's implicit caching works between clears.
  The transcript records each clear on the reply it preceded. `--old-frames keep` sends every frame, and a long run's
  requests grow to tens of megabytes (a frame is about 1,100 tokens).
- Caching is implicit: the usage reports cache reads, charged at the cache-read price, and never cache writes.
- Busy and failing answers (HTTP 429, 500, 502, 503, 504, 529) are tried again as Claude's are, after 4 s doubling to
  at most a minute, up to fifteen times, and the wait is kept off the model's time; so is a request whose connection
  broke (a socket hung up or timed out) or that had no answer in ten minutes, a reply made before the break charged but
  not counted. A spent budget, where the gateway
  can tell one (`Gateway.spent` in `site.ts`), is waited out: the run asks again a minute after the budget's reset
  (`Gateway.budgetResetsUtc`), and every five minutes after that, the room waiting as it was and the time not the
  model's (`waitForBudget` in `players.ts`), as Claude's backend does; the default
  gateway tells none, so its 429s are all tried again. A nudge after a turn's function responses goes in a user turn
  of its own. A request waits up to ten minutes for its answer: through the gateway no answer comes later, so a reply
  that thinks longer is lost. A reply cut off at 65,536 output tokens ends the run
  `cut-off`; one stopped for safety, prohibited content, a blocklist or recitation, or whose prompt was blocked,
  `refused`. A prompt blocked outright is first sent again, up to three times: Gemini 4 Argon's long conversations
  were blocked so, naming no category (about 4 in 1,000 requests past 100k tokens, never Gemini 3.8 Flash's), and the
  same request, rebuilt from a run blocked at it, went through twice in three sends. Every send is charged, its time
  is not the model's, and the reply says how many were blocked (`blocked`; the usage's `blockedPrompts`).

`GEMINI_BASE_URL` stands in for the API's address, `https://generativelanguage.googleapis.com/v1beta/models`, to check
the backend against a local stand-in for the API, with any key the stand-in takes in `GEMINI_API_KEY`.

## Open models

An open model is played on our own GPUs. `node harness/serve.ts qwen3.8-27b --gpus 0` serves it with vLLM, under its
id, at the port its entry in `models.ts` gives, the weights its entry names (`weights`: on Hugging Face, and the
revision) as it says to serve them (`served`: the GPUs a copy takes, and the flags its vLLM recipe gives it, its
parsers for reasoning and tool calls among them), and runs until stopped; flags after `--` go to vLLM too. More GPUs
than a copy takes (`--gpus 0,1,2,3,4,5,6,7`) run as many copies, each a vLLM server of its own, behind a router on the
model's port (`route.ts`) that keeps each conversation on one copy, where its prefix cache is, gives a new one to the
copy up with the most room in its KV cache, and moves one whose copy has gone to another; a site may put it in front
of servers elsewhere too. vLLM's own data parallel balances each request by load, which sends a run's turns to every
copy in turn and misses their caches. `--vllm` (or `VLLM`) names the vllm to run, and `HF_HOME` where the weights are
kept. Every site's gateway sends an open model's requests to that server (`ownServer` in `models.ts`), where we serve
it; `OPENAI_BASE_URL` stands in for its address, to reach one elsewhere. An open model with no `served` entry, as
`kimi-k3` (a copy of which takes two machines of eight B200s, more than serve.ts serves), is played on a server
elsewhere that the site gives, by the name that server serves it under; the default site gives none. The run records
which weights played, wherever they were served (`served` in `run.json`), and the daily limit leaves every open
model's spend out (`weights` in its entry).

A suite plays at most `runsAtOnce` runs of an open model at once for each copy of it up (its router says how many:
GET `/copies`, asked again once a minute, so the runs follow copies as they come and go, and with none up the suite
waits for one), unless the site or `--per-model` says otherwise, since the model's time is our server's, and how fast
it answers depends on how many runs share a copy. On a B200, a copy of `qwen3.8-27b` at `xhigh` holds 1.72M tokens of
KV cache, 6.6 conversations at its full context of 262k, and runs with no budget of actions get there: with 8 at once,
each past 200k, vLLM evicts them and its replies all but stop. So it plays 5, and so 40 on a machine of eight, leaving
room for a sixth on a copy, since the router counts a conversation for a quarter of an hour after its last turn and so
can give one copy a run more than the rest while another's run has just ended.

The openai backend (`openai.ts`) plays through the OpenAI Chat Completions API that vLLM serves: the same system
prompt, opening, text after each action and `act` tool as Claude and Gemini, so the models can be compared, with
the reasoning vLLM shows (kept in the transcript) at the `reasoning_effort` `--effort` gives, in the model's own words
(`qwen3.8-27b` takes `low`, `medium` and `xhigh`, its default, and refuses `high`; `kimi-k3` takes `low`, `high`
and `max`, its default, and refuses the rest). Where it differs:

- An action's frames go inside its tool message, as images, which vLLM takes there and Qwen3.8's chat template draws
  (a 1024 by 640 frame is 642 tokens to it). Each assistant message goes back exactly as it came, its reasoning with
  it: vLLM gives it as `reasoning` and hands it back to the chat template, and the models trained to keep their
  thinking across turns (Qwen3.8, Kimi K3) are meant to be given it, until the prompt nears the end of the context
  (below).
- The server clears nothing, so with `--old-frames clear` the backend clears old frames itself, by Claude's rule, as
  Gemini's does, reckoning a frame's tokens from the image tokens vLLM counts.
- Caching is vLLM's prefix cache, and the usage reports its reads (`--enable-prompt-tokens-details`, which serve.ts
  gives), charged at the cache-read price, never cache writes; a server that reports none (one started without that
  flag) has every prompt token charged as uncached. Qwen3.8 mixes linear attention into its layers, and vLLM 0.31
  caches those layers' state only where a step ends on a block's edge, which with speculative decoding (its MTP head)
  none does, so nothing would be read from the cache: speculative decoding is left off.
- Nothing is billed, so a model's price in `prices.json` is its maker's list price, and its spend, and the cost limit,
  are what it would have cost through its maker's API: capped as a billed model is, but not money spent.
- Busy and failing answers (HTTP 429, 500, 502, 503, 504, 529), and a server not there (one starting, or started
  again), are tried again as Claude's are, after 4 s doubling to at most a minute, up to fifteen times, the wait kept
  off the model's time. A request waits up to 40 minutes for its answer, since nothing comes until the reply is done,
  and a reply of 65,536 tokens can take about half an hour at the speed of a long run's last replies. A reply cut off
  at 65,536 output tokens ends the run `cut-off`, and so does a conversation that fills the model's context: vLLM
  refuses a request whose prompt's text and that limit together pass the context, saying how long the context is, and
  from then on the backend asks for no more output than the room the prompt leaves (reckoned from the last request),
  sending a refused request again once asking for that; vLLM gives a reply only the room there is once the images are
  counted, and a prompt too long by itself is refused for good. Claude's and Gemini's runs stay inside their contexts,
  but a long Opus 5.5 run can pass the 196,608 tokens a 262,144 context leaves a prompt beside a 65,536 limit.
  Qwen3.8 is given its reasoning back, which no clearing removes and which is nearly all it writes, so a run with no
  budget of actions can fill its context in about an hour. So once the server has said how long the context is and
  the room a prompt leaves for the reply falls below a quarter of it (or 65,536 tokens, if less), the reasoning of
  every turn but the last ten is left out, for good, and the run plays on, as Claude's backend leaves out the thinking
  of the turns it clears to keep a request within the API's limits. It is left out in batches, as frames are cleared,
  so the cached conversation is rewritten only at each. Tool call arguments that are not the JSON the tool asks for
  are played as they came, which the harness refuses as no action, and the player is told so.
- The model's time is our server's: how fast it answers depends on the GPUs, vLLM's flags, and how many runs share a
  copy of the model, all ours to choose, so the flags are pinned in its entry and a suite caps the runs a copy plays
  at once (above).

What serve.ts does for this machine's image: vLLM's torch is a CUDA 13 build, which finds no GPU through the CUDA 12.9
compat libcuda the image puts first on `LD_LIBRARY_PATH`, so compat paths are left out; FlashInfer compiles kernels as
the server starts with the nvcc under `CUDA_HOME`, which must be CUDA 13 too (`apt-get install cuda-nvcc-13-0
cuda-cudart-dev-13-0 cuda-nvrtc-dev-13-0 cuda-cccl-13-0 libcublas-dev-13-0 libcurand-dev-13-0` puts it in
`/usr/local/cuda-13.0`, where serve.ts looks); and each process preprocesses images on one thread, since several on
every core thrash the CPU.

## Checking the harness

This script plays 16 actions in `balance`, 4 of them commands, exercising the browser, the actions, the frames taken
while the room moves and the record, without a model. It does not solve the room, so the run ends `end-of-script`; with `--variant 2` it draws the same frames, by their hashes, every time:

```
node harness/play.ts balance --variant 2 --out /tmp/balance-check --script "turn_right 23.13, forward, forward,
  forward, turn_right 47.83, turn_down 19.12, left_click, turn_left 79.87, turn_up 14.22, right_click,
  turn_right 70.47, turn_down 23.45, left_click, turn_left 79.22, turn_up 23.45, right_click"
```

## Adding a model

A model is an entry in `models.ts`, under its id, the name its provider's API knows it by: the backend that speaks to
its API and the efforts it takes. Its price is its entry in `prices.json`, under the same id. A model from a provider
the harness already speaks to needs only the entry (and its price in the file). An open model is the same, with
its weights and their revision (`weights`) and its maker's list price, and, where we serve it ourselves, how it is
served (`served`: the GPUs a copy takes, a port of its own, and the flags its vLLM recipe gives it), its id being the
name serve.ts serves it under; one we do not is played on the server the site gives for it.

A new provider needs a backend (`Backend` in `players.ts`), in its own file as `claude.ts`, `gemini.ts` and `openai.ts` are, chosen
by name in `play.ts`. The harness keeps the conversation (a `Log`: the opening, then each reply with the results of its
actions) and hands all of it to the backend for each reply; the backend renders it as one request, in the provider's
own shapes for images, tool calls and caching, and reads the response back as one `Reply`: the reasoning, the text,
the actions, whether it refused or ran out of output tokens, the tokens as a price list counts them, and the response
itself as `raw`, which it may send back on later turns (Claude's thinking signatures and Gemini's thought signatures
must be). It must render an earlier turn the same every time, since a model's thinking, and the provider's cache, can
depend on the history never changing. The rest is the harness's, the same for every model: giving up, the spend, the
transcript and the line it prints. A backend gets the brief and frames and returns actions; it must not be handed
anything else.

A backend asks the site's gateway where its provider's API is and how to sign in to it, so a new provider needs a way
to reach it in the `Gateway` (`site.ts`) too: in the default site's, `direct`, and in any other site a tree has.
