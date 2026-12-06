// The labs on the Sankofa Snake Teaching page. Each one runs a small piece of the game's rules,
// copied from packages/core in the sankofa-snake repository, so a class can try an idea from a
// lesson without installing anything.

type Dir = "up" | "down" | "left" | "right";
interface Cell { x: number; y: number }

const STEP: Record<Dir, Cell> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const key = (c: Cell) => `${c.x},${c.y}`;
const cellText = (c: Cell) => `(${c.x}, ${c.y})`;

// mulberry32 and FNV-1a, exactly as in packages/core/src/rng.ts.
export function nextRandom(state: number): [number, number] {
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
}

function el<T extends HTMLElement = HTMLElement>(root: ParentNode, sel: string): T | null {
  return root.querySelector<T>(sel);
}

// Lab 1: the grid, the state and the collision checks.
function gridLab(box: HTMLElement) {
  const W = 20;
  const H = 20;
  const grid = el(box, "[data-grid]")!;
  const stateOut = el(box, "[data-state]")!;
  const moveOut = el(box, "[data-move]")!;
  const runBtn = el<HTMLButtonElement>(box, "[data-run]")!;
  const cells: HTMLElement[] = [];
  for (let i = 0; i < W * H; i++) {
    const c = document.createElement("span");
    c.className = "c";
    grid.append(c);
    cells.push(c);
  }

  let edges: "wrap" | "walls" = "wrap";
  let timer = 0;
  let rng = 1;
  let s = start();

  function start() {
    return {
      snake: [{ x: 5, y: 10 }, { x: 4, y: 10 }, { x: 3, y: 10 }] as Cell[],
      dir: "right" as Dir,
      queue: [] as Dir[],
      food: null as Cell | null,
      grow: 0,
      moves: 0,
      status: "ready" as "ready" | "running" | "over",
      crash: null as string | null,
      crashAt: null as Cell | null,
    };
  }

  function placeFood() {
    const taken = new Set(s.snake.map(key));
    const open: Cell[] = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!taken.has(`${x},${y}`)) open.push({ x, y });
    const [r, next] = nextRandom(rng);
    rng = next;
    s.food = open[Math.floor(r * open.length)];
  }

  function turn(d: Dir) {
    if (s.status === "over") return;
    const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
    if (d === OPPOSITE[last]) {
      moveOut.textContent = `Turning ${d} would put the head on the neck, so turn returns the same state and nothing changes.`;
      return;
    }
    s.status = "running";
    if (d !== last && s.queue.length < 2) s.queue = [...s.queue, d];
    moveOut.textContent = `Queued a turn ${d}. Press Step to move.`;
    draw();
  }

  function tick() {
    if (s.status !== "running") {
      if (s.status === "ready") moveOut.textContent = "Press a direction first. The snake waits until the player picks one.";
      return;
    }
    const step = s.queue.length ? s.queue[0] : s.dir;
    s.queue = s.queue.slice(1);
    const head = s.snake[0];
    const raw = { x: head.x + STEP[step].x, y: head.y + STEP[step].y };
    let text = `Head ${cellText(head)} plus ${step} (${STEP[step].x}, ${STEP[step].y}) gives ${cellText(raw)}.`;
    const outside = raw.x < 0 || raw.y < 0 || raw.x >= W || raw.y >= H;
    if (outside && edges === "walls") return crash("wall", raw, `${text} That cell is off the board and the edges are walls, so the run ends.`);
    const next = { x: ((raw.x % W) + W) % W, y: ((raw.y % H) + H) % H };
    if (outside) text += ` The remainder wraps it to ${cellText(next)}.`;
    const eating = s.food !== null && key(next) === key(s.food);
    const tailMoves = !eating && s.grow === 0;
    const body = tailMoves ? s.snake.slice(0, -1) : s.snake;
    if (body.some((c) => key(c) === key(next))) return crash("self", next, `${text} The snake's body is there, so the run ends.`);
    s.snake = [next, ...body];
    s.dir = step;
    s.moves += 1;
    if (!eating && s.grow > 0) s.grow -= 1;
    if (eating) {
      text += " The head lands on the cowrie, so the tail stays and the snake grows by one.";
      placeFood();
    } else if (tailMoves) {
      text += " The tail moves on.";
    } else {
      text += " grow was more than 0, so the tail stayed put and the snake grew.";
    }
    moveOut.textContent = text;
    draw();
  }

  function crash(cause: string, at: Cell, text: string) {
    s.status = "over";
    s.crash = cause;
    s.crashAt = at.x >= 0 && at.y >= 0 && at.x < W && at.y < H ? at : null;
    moveOut.textContent = text;
    stop();
    draw();
  }

  function stop() {
    window.clearInterval(timer);
    timer = 0;
    runBtn.textContent = "Run";
  }

  function draw() {
    cells.forEach((c) => (c.className = "c"));
    if (s.food) cells[s.food.y * W + s.food.x].classList.add("food");
    s.snake.forEach((c, i) => cells[c.y * W + c.x].classList.add(i === 0 ? "head" : "snake"));
    if (s.crashAt) cells[s.crashAt.y * W + s.crashAt.x].classList.add("crash");
    const snake = s.snake.length > 5 ? `${s.snake.slice(0, 5).map(cellText).join(", ")}, ...` : s.snake.map(cellText).join(", ");
    stateOut.textContent = [
      `status: "${s.status}"`,
      `dir:    "${s.dir}"`,
      `queue:  [${s.queue.map((q) => `"${q}"`).join(", ")}]`,
      `snake:  ${snake}`,
      `length: ${s.snake.length}`,
      `food:   ${s.food ? cellText(s.food) : "none"}`,
      `grow:   ${s.grow}`,
      `moves:  ${s.moves}`,
      `crash:  ${s.crash ? `"${s.crash}"` : "none"}`,
      `edges:  "${edges}"`,
    ].join("\n");
  }

  function reset() {
    stop();
    rng = 1;
    s = start();
    placeFood();
    moveOut.textContent = "Press a direction to start.";
    draw();
  }

  box.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((b) => b.addEventListener("click", () => turn(b.dataset.dir as Dir)));
  el(box, "[data-step]")!.addEventListener("click", tick);
  el(box, "[data-grow]")!.addEventListener("click", () => {
    s.grow += 1;
    moveOut.textContent = "grow is now one more, so the tail will stay put on the next move.";
    draw();
  });
  el(box, "[data-reset]")!.addEventListener("click", reset);
  runBtn.addEventListener("click", () => {
    if (timer) return stop();
    timer = window.setInterval(tick, 1000 / 6);
    runBtn.textContent = "Pause";
  });
  box.querySelectorAll<HTMLButtonElement>("[data-edges]").forEach((b) =>
    b.addEventListener("click", () => {
      edges = b.dataset.edges as "wrap" | "walls";
      box.querySelectorAll("[data-edges]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      draw();
    }),
  );
  grid.addEventListener("keydown", (e) => {
    const d = ({ ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" } as Record<string, Dir>)[e.key];
    if (d) {
      e.preventDefault();
      turn(d);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      tick();
    }
  });
  reset();
}

// Lab 2: the remainder operator in JavaScript, Python and R.
function remainderLab(box: HTMLElement) {
  const xIn = el<HTMLInputElement>(box, "[data-rx]")!;
  const nIn = el<HTMLInputElement>(box, "[data-rn]")!;
  const out = el(box, "[data-rtable]")!;
  const num = (v: number) => (Object.is(v, -0) ? "0" : String(v));
  const float = (v: number) => `${Object.is(v, -0) ? "-0" : String(v)}${Number.isInteger(v) ? ".0" : ""}`;
  function show() {
    const x = Math.trunc(Number(xIn.value) || 0);
    const n = Math.max(1, Math.trunc(Number(nIn.value) || 1));
    const floorMod = ((x % n) + n) % n;
    const rows: [string, string, string, boolean][] = [
      ["JavaScript", `${x} % ${n}`, num(x % n), x % n !== floorMod],
      ["TypeScript game", `((${x} % ${n}) + ${n}) % ${n}`, num(floorMod), false],
      ["Python", `${x} % ${n}`, num(floorMod), false],
      ["Python", `math.fmod(${x}, ${n})`, float(x % n), x % n !== floorMod],
      ["R", `${x} %% ${n}`, num(floorMod), false],
      ["R", `${x} %/% ${n}`, num(Math.floor(x / n)), false],
    ];
    out.replaceChildren(
      ...rows.map(([lang, code, result, diff]) => {
        const tr = document.createElement("tr");
        const a = document.createElement("td");
        a.textContent = lang;
        const b = document.createElement("td");
        const c = document.createElement("code");
        c.textContent = code;
        b.append(c);
        const r = document.createElement("td");
        r.textContent = result;
        if (diff) r.className = "diff";
        tr.append(a, b, r);
        return tr;
      }),
    );
  }
  xIn.addEventListener("input", show);
  nIn.addEventListener("input", show);
  show();
}

// Lab 3: a 10 by 10 map, the text a level file keeps, and the flood fill from allOpenConnected.
function mapLab(box: HTMLElement) {
  const N = 10;
  const start = { x: 2, y: 2 };
  const fixed = new Set(["2,2", "1,2", "0,2"]);
  const board = el(box, "[data-map]")!;
  const text = el(box, "[data-maptext]")!;
  const result = el(box, "[data-mapresult]")!;
  const presets: Record<string, string[]> = {
    gap: ["..........", "..........", "..........", "..........", "#####.####", "..........", "..........", "...##.....", "...##.....", ".........."],
    closed: ["..........", "..........", "..........", "..........", "##########", "..........", "..........", "...##.....", "...##.....", ".........."],
    empty: Array(N).fill(".........."),
  };
  let rows = [...presets.gap];
  let filling = 0;
  const cells: HTMLButtonElement[] = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "c";
      b.dataset.x = String(x);
      b.dataset.y = String(y);
      b.addEventListener("click", () => {
        if (fixed.has(`${x},${y}`)) {
          result.textContent = `(${x}, ${y}) is part of the starting snake, so it has to stay open.`;
          return;
        }
        const row = rows[y].split("");
        row[x] = row[x] === "#" ? "." : "#";
        rows[y] = row.join("");
        draw();
      });
      board.append(b);
      cells.push(b);
    }
  }

  function draw() {
    window.clearTimeout(filling);
    cells.forEach((c, i) => {
      const x = i % N;
      const y = Math.floor(i / N);
      const wall = rows[y][x] === "#";
      c.className = `c${wall ? " wall" : ""}${fixed.has(`${x},${y}`) ? " start" : ""}`;
      c.textContent = x === start.x && y === start.y ? "S" : "";
      c.setAttribute("aria-label", `Cell ${x}, ${y}: ${fixed.has(`${x},${y}`) ? "the snake" : wall ? "stall" : "open"}`);
    });
    text.textContent = `"map": [\n${rows.map((r) => `  "${r}"`).join(",\n")}\n]`;
    const walls = rows.join("").split("").filter((c) => c === "#").length;
    result.textContent = `${walls} stall cells and ${N * N - walls} open cells. Run the flood fill to check that every open cell can be reached.`;
  }

  function fill() {
    draw();
    const blocked = new Set<string>();
    rows.forEach((r, y) => [...r].forEach((ch, x) => ch === "#" && blocked.add(`${x},${y}`)));
    const open = N * N - blocked.size;
    const first = key(start);
    const seen = new Set([first]);
    const stack = [first];
    const order: string[] = [first];
    while (stack.length) {
      const [x, y] = stack.pop()!.split(",").map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        const k = `${nx},${ny}`;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || seen.has(k) || blocked.has(k)) continue;
        seen.add(k);
        stack.push(k);
        order.push(k);
      }
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const finish = () => {
      cells.forEach((c, j) => {
        const k = `${j % N},${Math.floor(j / N)}`;
        if (!blocked.has(k) && !fixed.has(k)) c.classList.add(seen.has(k) ? "reached" : "unreached");
      });
      const ok = seen.size === open;
      result.textContent = ok
        ? `The fill reached all ${open} open cells, so all_open_connected returns True in Python, TRUE in R and allOpenConnected returns true in TypeScript.`
        : `The fill reached ${seen.size} of ${open} open cells. The cells in red can't be reached, so all_open_connected returns False in Python, FALSE in R and allOpenConnected returns false in TypeScript.`;
    };
    if (reduce) return finish();
    const stepFill = () => {
      for (let j = 0; j < 3 && i < order.length; j++, i++) {
        const [x, y] = order[i].split(",").map(Number);
        if (!fixed.has(order[i])) cells[y * N + x].classList.add("reached");
      }
      result.textContent = `The fill has reached ${Math.min(i, order.length)} cells so far.`;
      if (i < order.length) filling = window.setTimeout(stepFill, 30);
      else finish();
    };
    stepFill();
  }

  box.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((b) =>
    b.addEventListener("click", () => {
      rows = [...presets[b.dataset.preset!]];
      draw();
    }),
  );
  el(box, "[data-fill]")!.addEventListener("click", fill);
  draw();
}

// Lab 4: numbers from a seed, the cell each one picks and a fairness check.
function randomLab(box: HTMLElement) {
  const seedIn = el<HTMLInputElement>(box, "[data-seed]")!;
  const info = el(box, "[data-seedinfo]")!;
  const out = el(box, "[data-numbers]")!;
  const play = el<HTMLAnchorElement>(box, "[data-playseed]")!;
  const hist = el(box, "[data-hist]")!;
  const chi = el(box, "[data-chi]")!;
  const playBase = play.href.split("?")[0];

  function seed(): number {
    const raw = seedIn.value.trim();
    return /^\d+$/.test(raw) ? Number(raw) >>> 0 : seedFrom(raw);
  }

  function show() {
    const raw = seedIn.value.trim();
    const s = seed();
    info.textContent = /^\d+$/.test(raw) ? `The seed is ${s}.` : `seedFrom("${raw}") turns the text into the seed ${s}.`;
    play.href = `${playBase}?seed=${s}`;
    let state = s;
    const rows = [];
    for (let i = 1; i <= 5; i++) {
      const [v, next] = nextRandom(state);
      state = next;
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${i}</td><td>${v.toFixed(5)}</td><td>${Math.floor(v * 300)}</td>`;
      rows.push(tr);
    }
    out.replaceChildren(...rows);
    hist.replaceChildren();
    chi.textContent = "";
  }

  function draw() {
    const counts = Array(10).fill(0);
    let state = seed();
    for (let i = 0; i < 10000; i++) {
      const [v, next] = nextRandom(state);
      state = next;
      counts[Math.floor(v * 10)] += 1;
    }
    const most = Math.max(...counts, 1200);
    hist.replaceChildren(
      ...counts.map((c, i) => {
        const bar = document.createElement("div");
        bar.className = "bar";
        bar.style.height = `${(c / most) * 100}%`;
        bar.title = `${(i / 10).toFixed(1)} to ${((i + 1) / 10).toFixed(1)}: ${c}`;
        bar.innerHTML = `<span>${c}</span><i>${(i / 10).toFixed(1)}</i>`;
        return bar;
      }),
    );
    const x2 = counts.reduce((sum, c) => sum + (c - 1000) ** 2 / 1000, 0);
    chi.textContent = `Each tenth should hold about 1,000 numbers. The chi-square value is ${x2.toFixed(2)} with 9 degrees of freedom. ${
      x2 > 16.92 ? "That is above 16.92, which happens about one time in twenty even for a fair generator. Try another seed." : "That is below 16.92, so these numbers look fair at the 5% level."
    }`;
  }

  seedIn.addEventListener("input", show);
  el(box, "[data-draw]")!.addEventListener("click", draw);
  show();
}

// Lab 5: the daily challenge, as dailyLevel in packages/core/src/modes.ts picks it.
const WORLDS = [
  { name: "Farm" },
  { name: "Park" },
  { name: "Market" },
  { name: "City" },
  { name: "Road", vehicles: true },
  { name: "Lab", powerUps: true },
  { name: "Maze", powerUps: true },
  { name: "Ocean" },
  { name: "Weaving village", powerUps: true, vehicles: true },
];
const PACES = ["steady", "brisk", "fast"];

export function dailyChallenge(date: string) {
  const seed = seedFrom(`sankofa-daily:${date}`);
  let rng = seed;
  const draws: number[] = [];
  const pick = () => {
    const [r, next] = nextRandom(rng);
    rng = next;
    draws.push(r);
    return r;
  };
  const base = WORLDS[Math.floor(pick() * WORLDS.length)];
  const edges = pick() < 0.5 ? "walls" : "wrap";
  const pace = PACES[Math.floor(pick() * PACES.length)];
  const powerUps = base.powerUps ?? pick() < 0.5;
  const parts = [edges === "walls" ? "solid walls" : "wrap-around edges", `a ${pace} pace`];
  if (powerUps) parts.push("power-ups");
  if (base.vehicles) parts.push("road traffic");
  const last = parts.pop();
  return { seed, draws, base, edges, pace, powerUps, challenge: `The ${base.name}, with ${parts.join(", ")} and ${last}.` };
}

function dailyLab(box: HTMLElement) {
  const input = el<HTMLInputElement>(box, "[data-date]")!;
  const out = el(box, "[data-daily]")!;
  const steps = el(box, "[data-dailysteps]")!;
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  input.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function show() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.value)) return;
    const c = dailyChallenge(input.value);
    out.textContent = c.challenge;
    const [w, e, p, u] = c.draws;
    const lines = [
      `seedFrom("sankofa-daily:${input.value}") = ${c.seed}`,
      `1st number ${w.toFixed(4)}  world  floor(${w.toFixed(4)} * 9) = ${Math.floor(w * 9)}, the ${c.base.name}`,
      `2nd number ${e.toFixed(4)}  edges  ${e < 0.5 ? "below 0.5, so walls" : "0.5 or more, so wrap"}`,
      `3rd number ${p.toFixed(4)}  pace   floor(${p.toFixed(4)} * 3) = ${Math.floor(p * 3)}, ${c.pace}`,
    ];
    lines.push(u === undefined ? `The ${c.base.name} always has power-ups, so no 4th number is needed.` : `4th number ${u.toFixed(4)}  power-ups ${u < 0.5 ? "below 0.5, so yes" : "0.5 or more, so no"}`);
    steps.textContent = lines.join("\n");
  }
  input.addEventListener("input", show);
  show();
}

// Lab 6: the frame loop, counting in whole units so that 10 frames of 1/60 second equal one move of 1/6 second exactly.
export function loopMoves(fps: number, speed: number, drop: boolean) {
  const frame = speed;
  const move = fps;
  let carry = 0;
  let moves = 0;
  const moved: boolean[] = [];
  for (let f = 0; f < fps; f++) {
    carry += frame;
    let m = false;
    while (carry >= move) {
      carry -= move;
      moves += 1;
      m = true;
    }
    if (drop && m) carry = 0;
    moved.push(m);
  }
  return { moves, moved };
}

function loopLab(box: HTMLElement) {
  const fpsIn = el<HTMLInputElement>(box, "[data-fps]")!;
  const speedIn = el<HTMLInputElement>(box, "[data-speed]")!;
  const dropIn = el<HTMLInputElement>(box, "[data-drop]")!;
  const out = el(box, "[data-loopresult]")!;
  const frames = el(box, "[data-frames]")!;
  function show() {
    const fps = Math.min(240, Math.max(1, Math.round(Number(fpsIn.value) || 60)));
    const speed = Math.min(20, Math.max(1, Math.round(Number(speedIn.value) || 6)));
    const kept = loopMoves(fps, speed, false);
    const run = dropIn.checked ? loopMoves(fps, speed, true) : kept;
    const frameMs = (1000 / fps).toFixed(1);
    const moveMs = (1000 / speed).toFixed(1);
    let text = `A frame takes ${frameMs} ms and a move takes ${moveMs} ms. In one second the snake made ${run.moves} moves over ${fps} frames.`;
    if (dropIn.checked) {
      text += run.moves === kept.moves
        ? " Here every move fits a whole number of frames, so no time was lost. Try 50 frames a second."
        : ` Keeping the leftover gives ${kept.moves}, so throwing it away makes the snake slower on this screen than on others.`;
    }
    out.textContent = text;
    frames.replaceChildren(
      ...run.moved.map((m) => {
        const b = document.createElement("b");
        if (m) b.className = "m";
        return b;
      }),
    );
  }
  [fpsIn, speedIn, dropIn].forEach((i) => i.addEventListener("input", show));
  show();
}

export function initLabs(root: Document) {
  const labs: [string, (b: HTMLElement) => void][] = [
    ["#lab-grid", gridLab],
    ["#lab-remainder", remainderLab],
    ["#lab-map", mapLab],
    ["#lab-random", randomLab],
    ["#lab-daily", dailyLab],
    ["#lab-loop", loopLab],
  ];
  for (const [sel, init] of labs) {
    const box = root.querySelector<HTMLElement>(sel);
    if (box) init(box);
  }
}
