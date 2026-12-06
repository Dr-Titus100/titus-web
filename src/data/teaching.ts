// The Sankofa Snake Teaching page: six lessons, each taught in Python, R and TypeScript.
// The code comes from the sankofa-snake repository (docs/teaching and the three versions of the
// rules), so a student who opens the file named next to a snippet finds the same lines there.

export const repo = "https://github.com/Dr-Titus100/sankofa-snake";

export interface Lab { href: string; label: string }

export interface Lesson {
  n: number;
  title: string;
  idea: string;
  learn: string[];
  labs: Lab[];
}

export const lessons: Lesson[] = [
  {
    n: 1,
    title: "The grid and how the snake moves",
    idea: "Coordinates, lists of cells and the remainder operator",
    learn: ["x counts across from the left and y counts down from the top, both from 0", "a move adds a new head and drops the tail", "the remainder operator brings the snake back on the other side of the board"],
    labs: [{ href: "#lab-grid", label: "Steer a snake on a 20 by 20 grid" }, { href: "#lab-remainder", label: "Compare the remainder in each language" }],
  },
  {
    n: 2,
    title: "Rules as functions",
    idea: "One value for the whole game, and rules that return a new value",
    learn: ["everything about a run lives in one state value", "each rule takes a state and returns a new one", "a rule with no hidden state is easy to test"],
    labs: [{ href: "#lab-grid", label: "Watch the state change after each move" }],
  },
  {
    n: 3,
    title: "Levels as data",
    idea: "JSON files, maps drawn as text and a flood fill",
    learn: ["a level is a JSON file the code reads", "a map is a list of strings, one character per cell", "a flood fill checks that every open cell can be reached"],
    labs: [{ href: "#lab-map", label: "Draw a map and run the flood fill" }],
  },
  {
    n: 4,
    title: "Randomness and seeds",
    idea: "A seeded random number generator that gives the same numbers in every language",
    learn: ["a seed fixes the whole sequence of numbers", "32-bit arithmetic needs care in Python and R", "a histogram and a chi-square test check that the numbers look fair"],
    labs: [{ href: "#lab-random", label: "Make numbers from a seed and test them" }, { href: "#lab-daily", label: "Find the daily challenge for any date" }],
  },
  {
    n: 5,
    title: "The game loop and timing",
    idea: "Frames, moves per second and carrying leftover time",
    learn: ["the screen redraws many times for each move", "leftover time carries over to the next frame", "rounding works differently in each language"],
    labs: [{ href: "#lab-loop", label: "Run the game loop at any frame rate" }],
  },
  {
    n: 6,
    title: "Collision checks",
    idea: "Sets and dicts for quick lookup, and the order of the checks",
    learn: ["walls, obstacles and the snake's own body each end a run", "the head may move into the cell the tail is leaving", "looking up a cell in a set takes the same time however many cells it holds"],
    labs: [{ href: "#lab-grid", label: "Switch the grid to walls and crash on purpose" }],
  },
];

export interface Block { label: string; code: string }

export interface LangLesson {
  read: { file: string; text: string; code: string };
  tryIt: { text: string; code: string; after?: string };
  questions: string[];
  answers: string[];
}

export interface Language {
  id: "python" | "r" | "typescript";
  name: string;
  needs: string;
  guide: string;
  setup: { text: string; block?: Block }[];
  testFile: { text: string; block: Block; run: Block };
  lessons: LangLesson[];
  projects: string[];
}

const python: Language = {
  id: "python",
  name: "Python",
  needs: "Python 3.10 or newer. Pygame draws the window, and the rules in `sankofa_snake/core` run without it, so every exercise works even where Pygame won't install.",
  guide: `${repo}/tree/main/docs/teaching/python`,
  setup: [
    { text: "Clone the repository and move into the Python version.", block: { label: "Terminal", code: "git clone https://github.com/Dr-Titus100/sankofa-snake.git\ncd sankofa-snake/ports/pygame" } },
    { text: "Install Pygame and start the game. Students who use conda can run `conda env create -f environment.yml` and then `conda activate sankofa-snake` instead of pip.", block: { label: "Terminal", code: "python -m pip install -r requirements.txt\npython -m sankofa_snake" } },
    { text: "Give the whole class the same board. A fixed seed puts the cowries and stalls in the same places for everyone, and `--fixed` plays every level exactly as its file draws it.", block: { label: "Terminal", code: "python -m sankofa_snake --seed 42\npython -m sankofa_snake --fixed" } },
  ],
  testFile: {
    text: "Students write their tests in a new file, `tests/test_lesson.py`. Each exercise adds a method to `LessonTest`. Paste each test below the line `class LessonTest(unittest.TestCase):` in place of `pass`. The copied tests already have the four spaces they need inside the class.",
    block: { label: "tests/test_lesson.py", code: `import sys
import unittest
from dataclasses import replace
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sankofa_snake.core import *  # noqa: E402,F403


class LessonTest(unittest.TestCase):
    pass` },
    run: { label: "Run the lesson tests from ports/pygame", code: "python -m unittest discover -s tests -p test_lesson.py" },
  },
  lessons: [
    {
      read: {
        file: "sankofa_snake/core/game.py",
        text: "A cell is a tuple (x, y), and the snake is a tuple of cells with the head first. Python's `%` gives an answer with the sign of the number on its right, so `-1 % 20` is already 19 and the wrap needs one line.",
        code: `STEP = {"up": (0, -1), "down": (0, 1), "left": (-1, 0), "right": (1, 0)}

def wrap_cell(c: Cell, level: dict) -> Cell:
    return (c[0] % level["width"], c[1] % level["height"])

# In _move_once: add the new head and drop the tail
hx, hy = state.snake[0]
nx, ny = hx + STEP[step][0], hy + STEP[step][1]
tail_moves = not eating and state.grow == 0
body = state.snake[:-1] if tail_moves else state.snake
snake = (nxt,) + tuple(body)`,
      },
      tryIt: {
        text: "Add this test to LessonTest. It turns the Farm's snake up and moves it 11 times.",
        code: `def test_wraps_around_the_top_of_the_farm(self):
    game = create_game(LEVELS[0], 1)
    game = turn(game, "up")
    for _ in range(11):
        game, _events = tick(game)
    self.assertEqual(game.snake[0], (5, 19))`,
        after: "Then type `-1 % 20` and `math.fmod(-1, 20)` in a Python shell and ask which one behaves like JavaScript.",
      },
      questions: [
        "The Farm's snake starts at (5, 10), (4, 10), (3, 10), facing right. Write its cells after three moves to the right with no cowries.",
        "The head is at (19, 4) on the 20 by 20 Farm, moving right. Where is it after the next move?",
        "Work out `x % 20` for x = -1, 7 and 20. Which one gives a different answer in JavaScript?",
        "What is the difference between `(nxt,)` and `(nxt)`?",
      ],
      answers: [
        "(8, 10), (7, 10), (6, 10). The middle cell is new, which surprises some students. Ask them to draw it.",
        "(0, 4).",
        "19, 7 and 0. JavaScript gives -1 for the first one. `math.fmod(-1, 20)` gives -1.0, like JavaScript.",
        "`(nxt,)` is a tuple holding one cell. `(nxt)` is just the cell, because brackets only group. Without the comma the new snake would start with two loose numbers.",
        "In the test, the head goes from row 10 to row 0 in 10 moves, and the 11th move goes to row -1, which wraps to row 19. Many students expect row 20.",
      ],
    },
    {
      read: {
        file: "sankofa_snake/core/game.py",
        text: "`GameState` holds the whole run in one frozen dataclass. Nothing can change a field after the state exists, so every rule builds a new state with `replace` and returns it.",
        code: `@dataclass(frozen=True)
class GameState:
    level: dict
    snake: tuple[Cell, ...]
    dir: str
    queue: tuple[str, ...]
    food: Optional[Cell]
    status: str   # "ready", "running", "paused", "over" or "cleared"
    rng: int
    ...

# create_game(level, seed) returns the first state
# turn(state, d) returns the state after a key press
# tick(state) moves one cell and returns (state, events)
return replace(state, status="paused")`,
      },
      tryIt: {
        text: "Add these two tests. The first checks that `turn` hands back the very same state when the turn would go into the neck. The second checks that a state can't change.",
        code: `def test_ignores_a_turn_back_into_the_neck(self):
    start = create_game(LEVELS[0], 1)  # facing right
    after = turn(start, "left")
    self.assertIs(after, start)
    self.assertEqual(after.status, "ready")

def test_a_state_cannot_change(self):
    from dataclasses import FrozenInstanceError

    game = create_game(LEVELS[0], 1)
    with self.assertRaises(FrozenInstanceError):
        game.status = "paused"`,
        after: "Then write a test that runs the City (`LEVELS[3]`, with walls at the edge) straight up until the run ends, and count the ticks.",
      },
      questions: [
        "A snake is heading right and the player presses left. What should `turn` return, and why?",
        "Why might a game keep turns in a queue instead of using only the last key pressed?",
        "The state keeps the snake as a tuple. What could go wrong with a list, even with `frozen=True`?",
      ],
      answers: [
        "The same state it was given. Turning left would put the head on the neck, so the game drops the turn.",
        "A quick up then right would lose the up. The queue keeps up to two turns, so quick presses happen in order.",
        "`frozen=True` stops a new value going into a field, but a list inside could still change in place with `append`, which would change the old state too.",
        "The City run ends with crash \"wall\" after 11 ticks. Ten moves reach row 0 and the 11th hits the wall.",
      ],
    },
    {
      read: {
        file: "sankofa_snake/core/levels.py and layout.py",
        text: "Each level is a JSON file in `levels/`. The map is a list of strings with `#` for a stall. `obstacle_keys` turns the map into a dict of cells, and `all_open_connected` runs a flood fill from the start.",
        code: `def obstacle_keys(level: dict) -> dict[tuple[int, int], None]:
    keys: dict[tuple[int, int], None] = {}
    for y, row in enumerate(level.get("map") or []):
        for x, ch in enumerate(row):
            if ch == "#":
                keys[(x, y)] = None
    return keys

# The flood fill in all_open_connected
seen = {first}
stack = [first]
while stack:
    x, y = stack.pop()
    for dx, dy in SIDES:
        nx, ny = x + dx, y + dy
        k = (nx, ny)
        if nx < 0 or ny < 0 or nx >= width or ny >= height or k in seen or k in blocked:
            continue
        seen.add(k)
        stack.append(k)
return len(seen) == open_count`,
      },
      tryIt: {
        text: "This test builds a 10 by 10 level with a wall across row 4 that has one gap, and checks it with the game's own validator.",
        code: `def test_my_level_has_no_mistakes(self):
    mine = {
        **LEVELS[0],
        "id": "mine",
        "name": "My level",
        "width": 10,
        "height": 10,
        "start": {"x": 2, "y": 2, "dir": "right", "length": 3},
        "map": [
            "..........",
            "..........",
            "..........",
            "..........",
            "#####.####",
            "..........",
            "..........",
            "...##.....",
            "...##.....",
            "..........",
        ],
    }
    self.assertEqual(validate_level(mine), [])
    self.assertTrue(all_open_connected(mine))`,
        after: "Then close the gap in row 4 and check that `all_open_connected` returns False. Draw the same map in the map lab below to watch the fill stop at the wall.",
      },
      questions: [
        "Count the stall cells in the Market's map. Then check with `len(obstacle_keys(LEVELS[2]))`.",
        "What would the flood fill do without the `seen` set?",
        "Why does `obstacle_keys` return a dict instead of a set?",
      ],
      answers: [
        "47 cells.",
        "It would keep adding the same cells to the stack, going back and forth between two neighbours forever.",
        "A dict keeps its keys in the order they went in, and a set doesn't promise any order. The layout code places pieces in that order, so a set could give a different board from the web game for the same seed.",
        "With the gap closed, the fill from (2, 2) reaches only the 40 cells above the wall, so `all_open_connected` returns False.",
      ],
    },
    {
      read: {
        file: "sankofa_snake/core/rng.py",
        text: "The game makes its own random numbers with mulberry32, so the same seed gives the same cowries in Python, R and the web game. Python's whole numbers never overflow, so the code masks each result back to 32 bits.",
        code: `MASK = 0xFFFFFFFF

def imul(a: int, b: int) -> int:
    return (a * b) & MASK

def next_random(state: int) -> tuple[float, int]:
    s = (state + 0x6D2B79F5) & MASK
    t = s
    t = imul(t ^ (t >> 15), t | 1)
    t ^= (t + imul(t ^ (t >> 7), t | 61)) & MASK
    value = (t ^ (t >> 14)) / 4294967296
    return value, s`,
      },
      tryIt: {
        text: "Call the generator three times, passing the state along. Run the test twice and check you get the same numbers.",
        code: `def test_same_numbers_from_the_same_seed(self):
    numbers = []
    state = 1
    for _ in range(3):
        value, state = next_random(state)
        numbers.append(value)
    print(numbers)
    self.assertAlmostEqual(numbers[0], 0.6271, places=4)`,
        after: "Then make 10,000 numbers and count how many fall in each tenth with `int(value * 10)`. The random lab below does the same in your browser.",
      },
      questions: [
        "A board has 300 open cells and the game picks `open[int(r * 300)]`. Which cell does it pick for r = 0, r = 0.5 and r = 0.999?",
        "Why doesn't the game use Python's `random` module?",
        "What does `(4294967295 * 4294967295) & 0xFFFFFFFF` keep?",
      ],
      answers: [
        "Positions 0, 150 and 299. It can never pick 300, because r is always less than 1.",
        "Python's `random` uses a different generator, so the cowries wouldn't match the other versions. Its state also lives inside the module, so two games, a replay or a test would disturb each other's numbers.",
        "The low 32 bits of the product, which is 1.",
        "The first number from seed 1 is about 0.62707. With nine degrees of freedom, a chi-square value above about 16.9 would be surprising at the 5% level.",
      ],
    },
    {
      read: {
        file: "sankofa_snake/core/game.py",
        text: "A level sets a speed in moves per second. `move_ms` turns that into milliseconds. `js_round` rounds halves up the way JavaScript does, because Python's `round(2.5)` gives 2.",
        code: `def js_round(x: float) -> int:
    """Rounds the way JavaScript's Math.round does: halves go up."""
    return math.floor(x + 0.5)

def move_ms(state: GameState) -> float:
    return 1000 / speed_now(state)`,
      },
      tryIt: {
        text: "The first test checks one move on the Farm. The second is a loop for students to finish as a method of `LessonTest`: it plays frames of `frame_ms` milliseconds for one second and counts the moves.",
        code: `def test_one_move_on_the_farm(self):
    game = create_game(LEVELS[0], 1)
    self.assertAlmostEqual(move_ms(game), 1000 / 6)


def moves_in_one_second(self, frame_ms):
    game = turn(create_game(LEVELS[0], 1), "up")
    carry = 0.0
    moves = 0
    time = 0.0
    while time < 1000:
        # Add frame_ms to carry. While carry holds a whole move,
        # take it out, tick, and count the move.
        time += frame_ms
    return moves`,
        after: "Check it with `self.assertEqual(self.moves_in_one_second(1000 / 60), 6)`. It should give 6 at 60 frames a second and still 6 at 30. The loop lab below shows the same count, and what goes wrong if the leftover time is thrown away.",
      },
      questions: [
        "A level moves 8 cells a second. How long does one move take?",
        "At 60 frames a second and 6 moves a second, about how many frames pass between moves?",
        "What do `round(10.5)` and `js_round(10.5)` give?",
      ],
      answers: [
        "1000 / 8 = 125 milliseconds.",
        "About 10. A frame takes about 16.7 milliseconds and a move about 166.7.",
        "10 and 11. The web game gives 11, so `js_round` matches it.",
        "The loop body adds `frame_ms` to `carry`. Then, `while carry >= move_ms(game)`, it takes `move_ms(game)` out of `carry`, calls `tick` and adds 1 to `moves`. At 30 frames a second the snake moves every fifth frame, so the count is still 6.",
      ],
    },
    {
      read: {
        file: "sankofa_snake/core/game.py",
        text: "`_move_once` checks the edge first, then wraps, then looks for an obstacle, a vehicle and the snake's own body. The obstacles live in a dict with tuple keys, so a lookup takes the same time however many there are.",
        code: `outside = nx < 0 or ny < 0 or nx >= level["width"] or ny >= level["height"]
if outside and level["edges"] == "walls":
    return fail("wall")
nx, ny = wrap_cell((nx, ny), level)
nxt: Cell = (nx, ny)

if nxt in state.obstacles:
    return fail("obstacle")

eating = state.food is not None and nxt == state.food
tail_moves = not eating and state.grow == 0
body = state.snake[:-1] if tail_moves else state.snake
if nxt in body:
    return fail("self")`,
      },
      tryIt: {
        text: "Put one obstacle right in front of the head and check that the run ends.",
        code: `def test_crashes_into_an_obstacle_straight_ahead(self):
    game = create_game(LEVELS[0], 1)  # the Farm, facing right
    hx, hy = game.snake[0]
    game = replace(game, obstacles={(hx + 1, hy): None})
    game, _events = tick(turn(game, "right"))
    self.assertEqual(game.status, "over")
    self.assertEqual(game.crash, "obstacle")`,
        after: "Then try `{[7, 12]: None}` in a Python shell, read the error, and try `{(7, 12): None}`.",
      },
      questions: [
        "The head is about to move into the cell the tail is in. Does the run end?",
        "Why does the code check for a wall before it calls `wrap_cell`?",
        "Why can a tuple be a dict key when a list can't?",
      ],
      answers: [
        "No. The tail leaves that cell on the same move. Only when the snake is still growing does the tail stay, and then the run ends with crash \"self\".",
        "After `wrap_cell`, a cell off the right edge becomes a cell on the left edge, so the check would never see it as outside.",
        "A tuple can't change, so Python can work out its hash once and find it again. A list can change, so `{[7, 12]: None}` raises `TypeError: unhashable type: 'list'`.",
      ],
    },
  ],
  projects: [
    "Write a computer player that steers toward the cowrie and measure how often it clears each level. The rules don't need Pygame, so it can play thousands of runs in a few seconds.",
    "Record every turn in a run and replay it afterward. The seed and the list of turns are enough.",
    "Read `tests/test_reference.py`, which replays 61 runs recorded from the TypeScript rules, and add a check of your own.",
  ],
};

const r: Language = {
  id: "r",
  name: "R",
  needs: "R 4.1 or newer with the shiny, jsonlite and testthat packages. Shiny draws the game, and the rules in `R/` run without it, so every exercise works at the console.",
  guide: `${repo}/tree/main/docs/teaching/r`,
  setup: [
    { text: "Clone the repository. In RStudio, choose File, New Project, Existing Directory and pick `sankofa-snake/ports/shiny`. In any other R session, `setwd()` to that folder.", block: { label: "Terminal", code: "git clone https://github.com/Dr-Titus100/sankofa-snake.git" } },
    { text: "Install the packages and start the game. The last line prints an address to open in a browser.", block: { label: "R console", code: 'install.packages(c("shiny", "jsonlite", "testthat"))\nshiny::runApp(".")' } },
    { text: "Load the rules at the console to try them by hand.", block: { label: "R console", code: 'for (f in sort(list.files("R", pattern = "\\\\.R$", full.names = TRUE))) source(f)' } },
    { text: "Add `?seed=42` to the app's address to give everyone the same board, or `?layout=fixed` to play every level as its file draws it." },
  ],
  testFile: {
    text: "Students write their tests in a new file, `tests/testthat/test-lesson.R`. Each exercise adds a `test_that()` block. testthat loads the game's R files first, through `helper-load.R`.",
    block: { label: "tests/testthat/test-lesson.R", code: `test_that("the Farm starts facing right", {
  game <- create_game(LEVELS[[1]], 1)
  expect_equal(game$dir, "right")
})` },
    run: { label: "Run the lesson tests from ports/shiny", code: `Rscript -e 'testthat::test_file("tests/testthat/test-lesson.R")'` },
  },
  lessons: [
    {
      read: {
        file: "R/game.R",
        text: "The R version keeps the snake as two numeric vectors, `sx` and `sy`, head first. R's `%%` gives an answer with the sign of the number on its right, so `-1 %% 20` is already 19. Cells count from 0, while R vectors count from 1.",
        code: `STEP <- list(up = c(0, -1), down = c(0, 1), left = c(-1, 0), right = c(1, 0))

wrap_xy <- function(x, y, level) c(x %% level$width, y %% level$height)

# In move_once: add the new head and drop the tail
nx <- state$sx[1] + STEP[[step]][1]
ny <- state$sy[1] + STEP[[step]][2]
tail_moves <- !eating && state$grow == 0
n <- length(state$sx)
bx <- if (tail_moves) state$sx[-n] else state$sx
by <- if (tail_moves) state$sy[-n] else state$sy
sx <- c(nx, bx)
sy <- c(ny, by)`,
      },
      tryIt: {
        text: "Add this test. `tick` returns a list with the new state and the events, so the loop keeps only `$state`. `LEVELS[[1]]` is the Farm, because R counts from 1.",
        code: `test_that("wraps around the top of the Farm", {
  game <- create_game(LEVELS[[1]], 1)
  game <- turn(game, "up")
  for (i in 1:11) game <- tick(game)$state
  expect_equal(c(game$sx[1], game$sy[1]), c(5, 19))
})`,
        after: "Then type `-1 %% 20` and `-1 %/% 20` at the console and check that `20 * (-1 %/% 20) + (-1 %% 20)` gives back -1.",
      },
      questions: [
        "The Farm's snake starts with `sx` = 5 4 3 and `sy` = 10 10 10, facing right. Write both vectors after three moves right with no cowries.",
        "The head is at (19, 4) on the 20 by 20 Farm, moving right. Where is it after the next move?",
        "Work out `x %% 20` for x = -1, 7 and 20. Which one gives a different answer in JavaScript?",
        "What do `state$sx[0]` and `state$sx[-1]` give for the starting snake?",
      ],
      answers: [
        "`sx` = 8 7 6 and `sy` = 10 10 10.",
        "(0, 4).",
        "19, 7 and 0. JavaScript gives -1 for the first one.",
        "`state$sx[0]` gives `numeric(0)`, an empty vector, with no error. `state$sx[-1]` gives 4 3, everything except the first item. Students coming from Python often write `[0]`, so warn them.",
        "In the test, the head goes from row 10 to row 0 in 10 moves, and the 11th move goes to row -1, which wraps to row 19.",
      ],
    },
    {
      read: {
        file: "R/game.R",
        text: "The state is one list. R copies a list when a function changes it, so `turn` changes its own copy and returns it, and the caller's state stays as it was.",
        code: `turn <- function(state, dir) {
  if (!state$status %in% c("ready", "running")) return(state)
  q <- state$queue
  last <- if (length(q)) q[length(q)] else state$dir
  if (dir == OPPOSITE[[last]]) return(state)
  state$status <- "running"
  if (dir == last || length(q) >= MAX_QUEUED_TURNS) return(state)
  state$queue <- c(q, dir)
  state
}`,
      },
      tryIt: {
        text: "Add these two tests. The first checks that a `turn` into the neck changes nothing. The second shows that changing a copy leaves the original alone.",
        code: `test_that("ignores a turn back into the neck", {
  start <- create_game(LEVELS[[1]], 1) # facing right
  after <- turn(start, "left")
  expect_identical(after, start)
  expect_equal(after$status, "ready")
})

test_that("changing a copy leaves the original alone", {
  a <- create_game(LEVELS[[1]], 1)
  b <- a
  b$status <- "paused"
  expect_equal(a$status, "ready")
  expect_equal(b$status, "paused")
})`,
        after: "Then write a test with a while loop that runs the City (`LEVELS[[4]]`) straight up until the run ends, and count the ticks.",
      },
      questions: [
        "A snake is heading right and the player presses left. What should `turn` return, and why?",
        "Why might a game keep turns in a queue instead of using only the last key pressed?",
        "`turn` sets `state$status` inside the function. Why doesn't that change the caller's state?",
      ],
      answers: [
        "The same state it was given. Turning left would put the head on the neck, so the game drops the turn.",
        "A quick up then right would lose the up. The queue keeps up to two turns, so quick presses happen in order.",
        "R copies the list when the function changes it, so the function works on its own copy and returns it.",
        "The City run ends with crash \"wall\" after 11 ticks.",
      ],
    },
    {
      read: {
        file: "R/levels.R and R/layout.R",
        text: "Each level is a JSON file read with jsonlite. `map_cells` splits the map strings into vectors of x, y and character, and `obstacle_keys` keeps the `#` cells as \"x,y\" keys. `all_open_connected` runs a flood fill on a logical matrix.",
        code: `levels <- lapply(files, function(f) jsonlite::read_json(f, simplifyVector = FALSE))

key <- function(x, y) if (length(x)) paste0(x, ",", y) else character(0)

obstacle_keys <- function(level) {
  m <- map_cells(level)
  hit <- m$ch == "#"
  key(m$x[hit], m$y[hit])
}

# In all_open_connected
seen <- matrix(FALSE, w, h)
seen[level$start$x + 1, level$start$y + 1] <- TRUE
stack <- list(c(level$start$x, level$start$y))`,
      },
      tryIt: {
        text: "This test builds a 10 by 10 level with a wall across row 4 that has one gap, and checks it with the game's validator.",
        code: `test_that("my level has no mistakes", {
  mine <- modifyList(LEVELS[[1]], list(
    id = "mine",
    name = "My level",
    width = 10,
    height = 10,
    start = list(x = 2, y = 2, dir = "right", length = 3),
    map = list(
      "..........", "..........", "..........", "..........",
      "#####.####",
      "..........", "..........", "...##.....", "...##.....",
      ".........."
    )
  ))
  expect_equal(validate_level(mine), character(0))
  expect_true(all_open_connected(mine))
})`,
        after: "Then close the gap with `mine$map[[5]] <- \"##########\"` and check that `all_open_connected` returns FALSE. Try `table(map_cells(LEVELS[[3]])$ch)` to count the Market's cells by character.",
      },
      questions: [
        "Count the stall cells in the Market's map. Then check with `length(obstacle_keys(LEVELS[[3]]))`.",
        "What would the flood fill do without the `seen` matrix?",
        "Why does the code add 1 to x and y before it indexes the `seen` matrix?",
      ],
      answers: [
        "47 cells.",
        "It would keep adding the same cells to the stack, going back and forth between two neighbours forever.",
        "Cells count from 0 and R matrices count from 1, so cell (0, 0) is `seen[1, 1]`.",
        "With the gap closed, the fill from (2, 2) reaches only the 40 cells above the wall, so `all_open_connected` returns FALSE.",
      ],
    },
    {
      read: {
        file: "R/rng.R",
        text: "R has no unsigned 32-bit integers, so the R version keeps 32-bit values as doubles and splits them into 16-bit halves for the bit operations. The result matches the web game number for number.",
        code: `U32 <- 4294967296
u32 <- function(x) x %% U32

# Multiplies two 32-bit numbers and keeps the low 32 bits, like Math.imul.
imul32 <- function(a, b) {
  ah <- a %/% 65536
  al <- a %% 65536
  bh <- b %/% 65536
  bl <- b %% 65536
  (((ah * bl + al * bh) %% 65536) * 65536 + al * bl) %% U32
}

next_random <- function(state) {
  s <- u32(state + 0x6d2b79f5)
  t <- s
  t <- imul32(xor32(t, shr32(t, 15)), or32(t, 1))
  t <- xor32(t, u32(t + imul32(xor32(t, shr32(t, 7)), or32(t, 61))))
  list(value = xor32(t, shr32(t, 14)) / U32, state = s)
}`,
      },
      tryIt: {
        text: "Call the generator three times, passing the state along. Run the test twice and check you get the same numbers.",
        code: `test_that("gives the same numbers from the same seed", {
  numbers <- numeric(0)
  state <- 1
  for (i in 1:3) {
    r <- next_random(state)
    numbers <- c(numbers, r$value)
    state <- r$state
  }
  print(numbers)
  expect_equal(numbers[1], 0.6271, tolerance = 1e-4)
})`,
        after: "Then draw 10,000 numbers with `r <- rand_stream(5)` and `x <- replicate(10000, r())`, count them with `table(floor(x * 10))`, and run `chisq.test` on the counts.",
      },
      questions: [
        "A board has 300 open cells and the game picks `open[floor(r * 300) + 1]` in R. Which item does it pick for r = 0 and r = 0.999?",
        "What happens when you try `bitwXor(4294967295, 1)`? Why does the code need `xor32`?",
        "Why does the game make its own numbers instead of calling `runif` with `set.seed`?",
      ],
      answers: [
        "Items 1 and 300, which are cells 0 and 299 in the web game's counting.",
        "4294967295 is bigger than R's largest integer, so `as.integer` turns it into NA with a warning and the result is NA. `xor32` splits each number into two 16-bit halves that fit, and `xor32(4294967295, 1)` gives 4294967294.",
        "`runif` uses R's own generator, so the cowries wouldn't match the Python and web versions for the same seed. Its state also lives in `.Random.seed`, so two games, a replay or a test would disturb each other's numbers.",
        "The first number from seed 1 is about 0.62707. `chisq.test` on the ten counts should give a p-value above 0.05 about 19 times in 20.",
      ],
    },
    {
      read: {
        file: "R/game.R",
        text: "A level sets a speed in moves per second, and `move_ms` turns it into milliseconds. `js_round` rounds halves up the way JavaScript does, because R's `round(2.5)` gives 2.",
        code: `js_round <- function(x) floor(x + 0.5)

move_ms <- function(state) 1000 / speed_now(state)`,
      },
      tryIt: {
        text: "The first test checks one move on the Farm. The second is a loop for students to finish: it plays frames of `frame_ms` milliseconds for one second and counts the moves.",
        code: `test_that("takes a sixth of a second for one move on the Farm", {
  game <- create_game(LEVELS[[1]], 1)
  expect_equal(move_ms(game), 1000 / 6)
})

moves_in_one_second <- function(frame_ms) {
  game <- turn(create_game(LEVELS[[1]], 1), "up")
  carry <- 0
  moves <- 0
  time <- 0
  while (time < 1000) {
    # Add frame_ms to carry. While carry holds a whole move,
    # take it out, tick, and count the move.
    time <- time + frame_ms
  }
  moves
}`,
        after: "It should give 6 moves at 60 frames a second and still 6 at 30. The loop lab below shows the same count.",
      },
      questions: [
        "A level moves 8 cells a second. How long does one move take?",
        "At 60 frames a second and 6 moves a second, about how many frames pass between moves?",
        "What do `round(2.5)` and `js_round(2.5)` give in R?",
      ],
      answers: [
        "1000 / 8 = 125 milliseconds.",
        "About 10.",
        "2 and 3. R rounds halves to the even number, and JavaScript rounds them up.",
        "The loop body adds `frame_ms` to `carry`. Then, `while (carry >= move_ms(game))`, it takes `move_ms(game)` out of `carry`, sets `game <- tick(game)$state` and adds 1 to `moves`.",
      ],
    },
    {
      read: {
        file: "R/game.R",
        text: "`move_once` checks the edge first, then wraps, then looks up the new cell's \"x,y\" key among the obstacles with `%in%`.",
        code: `outside <- nx < 0 || ny < 0 || nx >= level$width || ny >= level$height
if (outside && level$edges == "walls") return(fail("wall"))
w <- wrap_xy(nx, ny, level)
nx <- w[1]
ny <- w[2]

if (key(nx, ny) %in% state$obstacles) return(fail("obstacle"))`,
      },
      tryIt: {
        text: "Put one obstacle right in front of the head and check that the run ends.",
        code: `test_that("crashes into an obstacle straight ahead", {
  game <- create_game(LEVELS[[1]], 1) # the Farm, facing right
  game$obstacles <- key(game$sx[1] + 1, game$sy[1])
  game <- tick(turn(game, "right"))$state
  expect_equal(game$status, "over")
  expect_equal(game$crash, "obstacle")
})`,
        after: "Then set `bx <- c(5, 5, 6)` and `by <- c(5, 6, 6)` and work out `any(bx == 5 & by == 6)`. That is how the R version finds the head in the body.",
      },
      questions: [
        "The head is about to move into the cell the tail is in. Does the run end?",
        "Why does the code check for a wall before it calls `wrap_xy`?",
        "Why does the code use `||` in the outside check and `&` in `any(bx == 5 & by == 6)`?",
      ],
      answers: [
        "No. The tail leaves that cell on the same move. Only when the snake is still growing does the tail stay, and then the run ends with crash \"self\".",
        "After `wrap_xy`, a cell off the right edge becomes a cell on the left edge, so the check would never see it as outside.",
        "|| works on one TRUE or FALSE and stops early. & works item by item on whole vectors, which the body check needs.",
      ],
    },
  ],
  projects: [
    "Play 1,000 runs with a computer player that steers toward the cowrie, keep each run's level, score and crash in a data frame, and summarise them by level.",
    "Keep the head's cell after every move and plot the path with `plot()` or ggplot2, coloured by move number.",
    "Read `tests/testthat/test-reference.R`, which replays 61 runs recorded from the TypeScript rules, and add a check of your own.",
  ],
};

const typescript: Language = {
  id: "typescript",
  name: "TypeScript",
  needs: "Node.js 22. The web game and its rules live in `packages/core`, and Vitest runs the tests.",
  guide: `${repo}/tree/main/docs/teaching`,
  setup: [
    { text: "Clone the repository and install the packages.", block: { label: "Terminal", code: "git clone https://github.com/Dr-Titus100/sankofa-snake.git\ncd sankofa-snake\nnpm install" } },
    { text: "Run the tests, which should all pass before you start. Then start the game at `http://localhost:5173`. It rebuilds after every change.", block: { label: "Terminal", code: "npm test\nnpm run dev" } },
    { text: "Add `?seed=42` to the game's address to give everyone the same board, or `?layout=fixed` to play every level as its file draws it. Both work on this site's copy of the game too." },
  ],
  testFile: {
    text: "Students write their tests in a new file, `packages/core/test/lesson.test.ts`.",
    block: { label: "packages/core/test/lesson.test.ts", code: `import { expect, it } from "vitest";
import { LEVELS, createGame, tick, turn } from "../src";` },
    run: { label: "Run the lesson tests", code: "npx vitest run lesson" },
  },
  lessons: [
    {
      read: {
        file: "packages/core/src/game.ts",
        text: "A cell is an object `{ x, y }`, and the snake is an array of cells with the head first. In JavaScript `-1 % 20` is -1, so `wrapCell` adds the width and takes the remainder a second time.",
        code: `const STEP: Record<Direction, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function wrapCell(c: Cell, level: LevelDef): Cell {
  return {
    x: ((c.x % level.width) + level.width) % level.width,
    y: ((c.y % level.height) + level.height) % level.height,
  };
}`,
      },
      tryIt: {
        text: "Add this test under the imports and run it.",
        code: `it("wraps around the top of the Farm", () => {
  let game = createGame(LEVELS[0], 1);
  game = turn(game, "up");
  for (let i = 0; i < 11; i++) game = tick(game).state;
  expect(game.snake[0]).toEqual({ x: 5, y: 19 });
});`,
        after: "Then open the browser console (F12) and type `-1 % 20` and `((-1 % 20) + 20) % 20`.",
      },
      questions: [
        "The Farm's snake starts at (5, 10), (4, 10), (3, 10), facing right. Write its cells after three moves to the right with no cowries.",
        "The head is at (19, 4) on the 20 by 20 Farm, moving right. Where is it after the next move?",
        "Work out `((x % 20) + 20) % 20` for x = -1, 7 and 20.",
      ],
      answers: [
        "(8, 10), (7, 10), (6, 10).",
        "(0, 4).",
        "19, 7 and 0. A plain `x % 20` would give -1 for the first one.",
        "In the test, the head goes from row 10 to row 0 in 10 moves, and the 11th move goes to row -1, which wraps to row 19.",
      ],
    },
    {
      read: {
        file: "packages/core/src/game.ts",
        text: "`GameState` holds the whole run. `turn` and `tick` never change the state they get. They copy it with the spread operator, change the copy and return it.",
        code: `export function turn(state: GameState, dir: Direction): GameState {
  if (state.status !== "ready" && state.status !== "running") return state;
  const last = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
  if (dir === OPPOSITE[last]) return state;
  const status = "running" as const;
  if (dir === last || state.queue.length >= MAX_QUEUED_TURNS) return { ...state, status };
  return { ...state, status, queue: [...state.queue, dir] };
}`,
      },
      tryIt: {
        text: "Add these two tests. The second copies the snake, makes a move and checks that the old state didn't change.",
        code: `it("ignores a turn back into the neck", () => {
  const start = createGame(LEVELS[0], 1); // facing right
  const after = turn(start, "left");
  expect(after.status).toBe("ready");
});

it("leaves the old state alone", () => {
  const before = turn(createGame(LEVELS[0], 1), "up");
  const copy = structuredClone(before.snake);
  tick(before);
  expect(before.snake).toEqual(copy);
});`,
        after: "Then write a test that runs the City (`LEVELS[3]`) straight up until the run ends, and count the ticks.",
      },
      questions: [
        "A snake is heading right and the player presses left. What should `turn` return, and why?",
        "Why might a game keep turns in a queue instead of using only the last key pressed?",
        "What does `{ ...state, status }` make, and why does the old state stay the same?",
      ],
      answers: [
        "The same state it was given. Turning left would put the head on the neck, so the game drops the turn.",
        "A quick up then right would lose the up. The queue keeps up to two turns, so quick presses happen in order.",
        "A new object with every field of state and a new status. The old object is never written to.",
        "The City run ends with crash \"wall\" after 11 ticks.",
      ],
    },
    {
      read: {
        file: "packages/core/src/levels.ts and layout.ts",
        text: "Each level is a JSON file in `levels/`. `obstacleKeys` turns the map into a Set of \"x,y\" keys, and `allOpenConnected` runs a flood fill from the start.",
        code: `export function obstacleKeys(level: LevelDef): Set<string> {
  const keys = new Set<string>();
  level.map?.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === "#") keys.add(\`\${x},\${y}\`);
    });
  });
  return keys;
}

// In allOpenConnected
const seen = new Set([first]);
const stack = [first];
while (stack.length) {
  const [x, y] = stack.pop()!.split(",").map(Number);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const k = \`\${x + dx},\${y + dy}\`;
    ...
  }
}`,
      },
      tryIt: {
        text: "This test builds a 10 by 10 level with a wall across row 4 that has one gap, and checks it with the game's validator.",
        code: `import { allOpenConnected, validateLevel, type LevelDef } from "../src";

const mine: LevelDef = {
  ...LEVELS[0],
  id: "mine",
  name: "My level",
  width: 10,
  height: 10,
  start: { x: 2, y: 2, dir: "right", length: 3 },
  map: [
    "..........", "..........", "..........", "..........",
    "#####.####",
    "..........", "..........", "...##.....", "...##.....",
    "..........",
  ],
};

it("my level has no mistakes", () => {
  expect(validateLevel(mine)).toEqual([]);
  expect(allOpenConnected(mine)).toBe(true);
});`,
        after: "Then save a level as `levels/10-mine.json`, add it to the LEVELS list in `packages/core/src/levels.ts`, and play it with `npm run dev`.",
      },
      questions: [
        "Count the stall cells in the Market's map. Then check with `obstacleKeys(LEVELS[2]).size`.",
        "What would the flood fill do without the `seen` set?",
        "Why does the game turn each cell into a \"x,y\" string before it puts it in a Set?",
      ],
      answers: [
        "47 cells.",
        "It would keep adding the same cells to the stack, going back and forth between two neighbours forever.",
        "Two objects with the same numbers are different objects to a Set, so { x: 1, y: 2 } would never be found. Two strings with the same text are equal.",
        "With the gap closed, the fill from (2, 2) reaches only the 40 cells above the wall, so `allOpenConnected` returns false.",
      ],
    },
    {
      read: {
        file: "packages/core/src/rng.ts",
        text: "The game makes its own random numbers with mulberry32. `Math.imul` multiplies two 32-bit numbers and keeps the low 32 bits, and `>>> 0` turns the result into an unsigned number.",
        code: `export function nextRandom(state: number): [number, number] {
  const s = (state + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, s];
}

export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}`,
      },
      tryIt: {
        text: "Call the generator three times, passing the state along. Run the test twice and check you get the same numbers.",
        code: `import { nextRandom } from "../src";

it("gives the same numbers from the same seed", () => {
  const numbers: number[] = [];
  let state = 1;
  for (let i = 0; i < 3; i++) {
    const [value, next] = nextRandom(state);
    numbers.push(value);
    state = next;
  }
  console.log(numbers);
  expect(numbers[0]).toBeCloseTo(0.6271, 4);
});`,
        after: "Then find the daily challenge for your birthday with `dailyLevel(\"YYYY-MM-DD\").name`, and compare it with the daily lab below.",
      },
      questions: [
        "A board has 300 open cells and the game picks `open[Math.floor(r * 300)]`. Which cell does it pick for r = 0, r = 0.5 and r = 0.999?",
        "Why doesn't the game use `Math.random`?",
        "What would go wrong without the `>>> 0` at the end of `seedFrom`?",
      ],
      answers: [
        "Positions 0, 150 and 299.",
        "`Math.random` can't take a seed, so nobody could replay a run or share a daily board.",
        "The result could be negative, because the bit operators give signed 32-bit numbers, and the seed wouldn't match the Python and R versions.",
        "The first number from seed 1 is about 0.62707.",
      ],
    },
    {
      read: {
        file: "packages/core/src/game.ts",
        text: "A level sets a speed in moves per second. `moveMs` turns it into milliseconds, and the browser's frame loop ticks the game whenever a whole move's time has built up.",
        code: `export function speedNow(state: GameState): number {
  const speed = isSlow(state)
    ? Math.max(MIN_SPEED, Math.round(state.speed * SLOW_SHARE))
    : state.speed;
  if (ridingCurrent(state)) return Math.round(speed * CURRENT_BOOST);
  if (againstCurrent(state)) return Math.max(1, Math.round(speed * CURRENT_DRAG));
  return speed;
}

/** How long one move takes right now, in milliseconds. */
export const moveMs = (state: GameState) => 1000 / speedNow(state);`,
      },
      tryIt: {
        text: "The first test checks one move on the Farm. The second is a loop for students to finish: it plays frames of `frameMs` milliseconds for one second and counts the moves.",
        code: `import { moveMs } from "../src";

it("takes a sixth of a second for one move on the Farm", () => {
  const game = createGame(LEVELS[0], 1);
  expect(moveMs(game)).toBeCloseTo(1000 / 6);
});

function movesInOneSecond(frameMs: number): number {
  let game = turn(createGame(LEVELS[0], 1), "up");
  let carry = 0;
  let moves = 0;
  for (let time = 0; time < 1000; time += frameMs) {
    // Add frameMs to carry. While carry holds a whole move,
    // take it out, tick, and count the move.
  }
  return moves;
}`,
        after: "It should give 6 moves at 60 frames a second and still 6 at 30. The loop lab below shows the same count.",
      },
      questions: [
        "A level moves 8 cells a second. How long does one move take?",
        "At 60 frames a second and 6 moves a second, about how many frames pass between moves?",
        "What do `Math.round(2.5)` and `Math.round(-2.5)` give?",
      ],
      answers: [
        "1000 / 8 = 125 milliseconds.",
        "About 10.",
        "3 and -2. `Math.round` sends halves toward the larger number.",
        "The loop body adds `frameMs` to `carry`. Then, `while (carry >= moveMs(game))`, it takes `moveMs(game)` out of `carry`, sets `game = tick(game).state` and adds 1 to `moves`.",
      ],
    },
    {
      read: {
        file: "packages/core/src/game.ts",
        text: "`moveOnce` checks the edge first, then wraps, then looks up the new cell's key in the obstacles Set. The comment explains why the head may move into the tail's cell.",
        code: `const outside = next.x < 0 || next.y < 0 || next.x >= level.width || next.y >= level.height;
if (outside && level.edges === "walls") return fail("wall");
next = wrapCell(next, level);

if (state.obstacles.has(key(next))) return fail("obstacle");

const eating = state.food !== null && sameCell(next, state.food);
// The tail moves out of its cell on this move unless the snake is growing,
// so the head may safely move into the cell the tail is leaving.
const tailMoves = !eating && state.grow === 0;`,
      },
      tryIt: {
        text: "Put one obstacle right in front of the head and check that the run ends.",
        code: `import { key } from "../src";

it("crashes into an obstacle straight ahead", () => {
  let game = createGame(LEVELS[0], 1); // the Farm, facing right
  const head = game.snake[0];
  game = { ...game, obstacles: new Set([key({ x: head.x + 1, y: head.y })]) };
  game = tick(turn(game, "right")).state;
  expect(game.status).toBe("over");
  expect(game.crash).toBe("obstacle");
});`,
        after: "Then build a snake of four cells in a 2 by 2 square and check that the head can follow its own tail.",
      },
      questions: [
        "The head is about to move into the cell the tail is in. Does the run end?",
        "Why does the code check for a wall before it calls `wrapCell`?",
        "Why is obstacles a Set instead of an array?",
      ],
      answers: [
        "No. The tail leaves that cell on the same move. Only when the snake is still growing does the tail stay, and then the run ends with crash \"self\".",
        "After `wrapCell`, a cell off the right edge becomes a cell on the left edge, so the check would never see it as outside.",
        "`Set.has` takes about the same time however many cells it holds. An array would be checked one item at a time.",
      ],
    },
  ],
  projects: [
    "Design a tenth level with its own map and rules, and add it to the game.",
    "Invent a new power-up. Add its name to `PowerKind` in `packages/core/src/types.ts`, give it an effect in `moveOnce`, and write its tests first.",
    "Write a computer player that steers toward the cowrie and measure how often it clears each level.",
  ],
};

// Each Python test is a method of LessonTest, so the copy keeps the four spaces it needs inside the class.
for (const l of python.lessons) l.tryIt.code = l.tryIt.code.split("\n").map((line) => (line ? `    ${line}` : line)).join("\n");

export const languages: Language[] = [python, r, typescript];
