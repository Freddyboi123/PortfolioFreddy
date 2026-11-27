// Step-by-step visualization of the backtracking maze solver.
// Two modes, matching the two Java versions in the AdvancedPrograming-backtracking repo:
//   first: MazeExercise.solveMaze  (int[][] path, stops at the first solution)
//   all:   Solver.solveMaze        (prev map over MazeNodes, finds every solution)
// Like the Dijkstra and A* demos, the algorithm runs once up front and records a snapshot
// after every step, so the page can step both forwards and backwards.

const N = 6;
const START_MAZE = [
    [1, 0, 1, 1, 1, 0],
    [1, 1, 1, 0, 1, 0],
    [0, 0, 1, 0, 1, 1],
    [0, 1, 1, 1, 0, 1],
    [0, 1, 0, 0, 0, 1],
    [0, 1, 1, 1, 1, 1],
];
// down, right, up, left (the order the assignment asks for)
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const DIR_NAMES = ["down", "right", "up", "left"];
const START = [0, 0];
const GOAL = [N - 1, N - 1];

const key = (r, c) => r + "," + c;
const pos = (r, c) => `(${r},${c})`;
const emptyGrid = () => Array.from({ length: N }, () => Array(N).fill(0));
const inside = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
const isGoal = (r, c) => r === GOAL[0] && c === GOAL[1];
const isStart = (r, c) => r === START[0] && c === START[1];

// Cells with an order number, sorted by that number: the current path from start.
function pathFrom(order) {
    const cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (order[r][c]) cells.push([r, c, order[r][c]]);
    return cells.sort((a, b) => a[2] - b[2]).map(([r, c]) => [r, c]);
}

function recorder() {
    const steps = [];
    const order = emptyGrid();          // path[r][c] in the Java code: 0 = not on the path, else the step number
    const dead = new Set();             // cells we have backtracked from (only for colouring)
    const stack = [];                   // the call stack: one frame per active solveMaze call
    const solutions = [];
    const snap = (extra) => steps.push({
        order: order.map(row => [...row]),
        dead: new Set(dead),
        stack: stack.map(f => ({ ...f })),
        solutions: solutions.map(s => s.map(p => [...p])),
        current: null, reject: null, outside: null, kind: null,
        ...extra,
    });
    return { steps, order, dead, stack, solutions, snap };
}

// ---- Mode 1: MazeExercise.solveMaze (first solution) ----
function recordFirst(maze) {
    const { steps, order, dead, stack, solutions, snap } = recorder();
    snap({ kind: "start", msg: "Start: solveMaze(0,0) is called with step = 1. Press Step (→) to follow the calls one at a time." });

    function solve(r, c, step) {
        const parent = stack[stack.length - 1];
        const via = parent ? `From ${pos(parent.r, parent.c)} try ${DIR_NAMES[parent.dir]}: ` : "";
        stack.push({ r, c, dir: null });
        const fail = (reason, extra) => {
            snap({ kind: "reject", ...extra, msg: `${via}solveMaze${pos(r, c)} → ${reason}. Return false.` });
            stack.pop();
            return false;
        };

        // 1-3: the three checks, in the same order as the Java code
        if (!inside(r, c)) return fail("outside the maze", { current: [parent.r, parent.c], outside: `${pos(r, c)} is outside the maze` });
        if (maze[r][c] !== 1) return fail("wall", { reject: [r, c] });
        if (order[r][c] !== 0) return fail(`already on the path (step ${order[r][c]})`, { reject: [r, c] });

        // 4: mark the cell
        order[r][c] = step;
        dead.delete(key(r, c));

        // 5: goal?
        if (isGoal(r, c)) {
            solutions.push(pathFrom(order));
            snap({ kind: "goal", current: [r, c], msg: `${via}${pos(r, c)} is the goal, reached in ${step - 1} steps. true is returned all the way up the call stack, so nothing else is tried.` });
            return true;
        }
        snap({ kind: "mark", current: [r, c], msg: `${via}${pos(r, c)} is open and not on the path, so it gets step ${step}.` });

        // 6: try the four directions
        for (let i = 0; i < DIRS.length; i++) {
            stack[stack.length - 1].dir = i;
            if (solve(r + DIRS[i][0], c + DIRS[i][1], step + 1)) return true;
        }

        // 7: dead end, backtrack
        order[r][c] = 0;
        dead.add(key(r, c));
        stack[stack.length - 1].dir = null;
        snap({ kind: "back", current: [r, c], msg: `All four directions from ${pos(r, c)} failed: dead end. path${pos(r, c)} is set back to 0 and the call returns false (backtrack).` });
        stack.pop();
        return false;
    }

    const solved = solve(START[0], START[1], 1);
    stack.length = 0;
    snap({
        kind: "done",
        msg: solved
            ? `Done after ${steps.length} steps. The numbers show the first solution (${solutions[0].length - 1} steps). Red cells were tried and backtracked from.`
            : "No solution: every route was tried and backtracked from.",
    });
    return steps;
}

// ---- Mode 2: Solver.solveMaze (all solutions) ----
function recordAll(maze) {
    const { steps, order, dead, stack, solutions, snap } = recorder();
    // Maze.addNeighbors: only open cells inside the maze become neighbours, in the order down, right, up, left
    const neighbours = (r, c) => DIRS.map(([dr, dc], i) => [r + dr, c + dc, i])
        .filter(([nr, nc]) => inside(nr, nc) && maze[nr][nc] === 1);

    order[START[0]][START[1]] = 1;      // prev.put(start, null)
    snap({ kind: "start", msg: "Start: prev = {(0,0): null} and solveMaze(0,0) is called. Walls are not neighbours in this version, so only open cells are visited. It keeps searching after it finds the goal." });

    function solve(r, c, depth) {
        stack.push({ r, c, dir: null });
        if (isGoal(r, c)) {
            solutions.push(pathFrom(order));
            snap({ kind: "goal", current: [r, c], msg: `${pos(r, c)} is the goal! A copy of prev is saved as solution ${solutions.length} (${depth - 1} steps). Return, and keep looking for more.` });
            stack.pop();
            return;
        }
        snap({ kind: "mark", current: [r, c], msg: `solveMaze${pos(r, c)}: it is step ${depth} on the path. Now look at its neighbours.` });

        for (const [nr, nc, i] of neighbours(r, c)) {
            stack[stack.length - 1].dir = i;
            if (order[nr][nc] !== 0) {
                snap({ kind: "reject", current: [r, c], reject: [nr, nc], msg: `${pos(r, c)} → ${DIR_NAMES[i]} ${pos(nr, nc)} is already in prev (on the path), so it is skipped.` });
                continue;
            }
            order[nr][nc] = depth + 1;      // prev.put(node, currentNode)
            dead.delete(key(nr, nc));
            solve(nr, nc, depth + 1);
            order[nr][nc] = 0;              // prev.remove(node)
            dead.add(key(nr, nc));
            stack[stack.length - 1].dir = i;
            snap({ kind: "back", current: [r, c], msg: `Back in ${pos(r, c)}: prev.remove${pos(nr, nc)}. That is the backtrack. Then try the next neighbour.` });
        }
        stack.pop();
    }

    solve(START[0], START[1], 1);
    snap({
        kind: "done",
        msg: solutions.length
            ? `Done after ${steps.length} steps: ${solutions.length} solution(s) found. Pick one in the list to show it on the maze.`
            : "No solution: every route was tried and backtracked from.",
    });
    return steps;
}

// ---- UI ----
const params = new URLSearchParams(location.search);
let mode = params.get("mode") === "all" ? "all" : "first";
let maze = START_MAZE.map(row => [...row]);
let steps = [];
let i = 0;
let timer = null;
let shownSolution = 0;

const el = (tag, attrs = {}, html = "") => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    e.innerHTML = html;
    return e;
};

document.body.insertAdjacentHTML("beforeend", `
<div id="toolbar" class="card">
    <div class="group">
        <label for="mode">Version</label>
        <select id="mode">
            <option value="first">First solution (MazeExercise)</option>
            <option value="all">All solutions (Solver)</option>
        </select>
    </div>
    <div class="group">
        <button id="reset">⟲ Reset</button>
        <button id="back">← Back</button>
        <button id="step" class="primary">Step →</button>
        <button id="play">▶ Play</button>
        <button id="end">⏭ Result</button>
    </div>
    <div class="group">
        <label for="speed">Speed</label>
        <input id="speed" type="range" min="100" max="1500" value="900">
    </div>
    <span class="spacer"></span>
    <span id="stepLabel"></span>
    <div id="progress"><div id="progressBar"></div></div>
</div>
<div id="wrap">
    <div id="mapCard" class="card">
        <div id="maze"></div>
        <div id="outside"></div>
        <div id="legend">
            <span style="--c:var(--wall)">Wall</span>
            <span style="--c:var(--path)">On the path (step no.)</span>
            <span style="--c:var(--current)">Current call</span>
            <span style="--c:var(--reject)">Rejected</span>
            <span style="--c:var(--dead)">Backtracked from</span>
            <span style="--c:var(--solution)">Solution</span>
        </div>
        <div class="hint" id="editHint">Before you start (step 1), click a cell to add or remove a wall. <button id="resetMaze" style="font-size:12px;padding:2px 8px">Original maze</button></div>
    </div>
    <div id="side">
        <div class="card"><h3>What happens</h3><div id="msg"></div></div>
        <div class="card"><h3>Call stack <span style="text-transform:none;letter-spacing:0">(top = running now)</span></h3><div id="stack"></div></div>
        <div class="card"><h3>Solutions found</h3><div id="solutions"></div>
            <div class="hint"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>space</kbd> play/pause</div></div>
    </div>
</div>`);

const $ = (id) => document.getElementById(id);
$("mode").value = mode;

function rebuild() {
    steps = mode === "all" ? recordAll(maze) : recordFirst(maze);
    i = 0;
    shownSolution = 0;
    render();
}

function render() {
    const s = steps[i];
    const last = s.kind === "done";
    const editable = i === 0 && !timer;
    const solution = last && s.solutions[shownSolution];
    const solutionStep = new Map((solution || []).map(([r, c], k) => [key(r, c), k + 1]));

    const grid = $("maze");
    grid.innerHTML = "";
    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            const cls = ["cell"];
            let label = "";
            if (maze[r][c] !== 1) cls.push("wall");
            else if (solution && solutionStep.has(key(r, c))) { cls.push("solution"); label = solutionStep.get(key(r, c)); }
            else if (!last && s.order[r][c]) { cls.push("path"); label = s.order[r][c]; }
            else if (s.dead.has(key(r, c))) cls.push("dead");
            if (s.current && s.current[0] === r && s.current[1] === c) cls.push("current");
            if (s.reject && s.reject[0] === r && s.reject[1] === c) cls.push("reject");
            if (isGoal(r, c)) cls.push("goal");
            if (editable && !isStart(r, c) && !isGoal(r, c)) cls.push("editable");
            const tag = isStart(r, c) ? "START" : isGoal(r, c) ? "GOAL" : "";
            const cell = el("div", { class: cls.join(" ") }, `<span class="coord">${r},${c}</span>${label}<span class="tag">${tag}</span>`);
            if (editable && !isStart(r, c) && !isGoal(r, c)) {
                cell.onclick = () => { maze[r][c] = maze[r][c] === 1 ? 0 : 1; rebuild(); };
            }
            grid.appendChild(cell);
        }
    }
    $("outside").textContent = s.outside ? "✗ " + s.outside : "";
    $("editHint").style.visibility = editable ? "visible" : "hidden";

    $("msg").className = s.kind;
    $("msg").textContent = s.msg;

    const frames = [...s.stack].reverse();
    $("stack").innerHTML = frames.length
        ? frames.map((f, k) => `<div class="frame${k === 0 ? " top" : ""}">solveMaze${pos(f.r, f.c)}${f.dir !== null ? ` <span class="dir">trying ${DIR_NAMES[f.dir]}</span>` : ""}</div>`).join("")
        : `<span class="empty">empty</span>`;

    $("solutions").innerHTML = s.solutions.length
        ? s.solutions.map((p, k) => `<div class="sol" data-k="${k}" style="${last && k === shownSolution ? "outline:2px solid #10b981;" : ""}${last ? "cursor:pointer" : ""}"><strong>Solution ${k + 1}</strong>: ${p.length - 1} steps<code>${p.map(([r, c]) => pos(r, c)).join(" → ")}</code></div>`).join("")
        : `<span class="empty">none yet</span>`;
    if (last) for (const d of $("solutions").querySelectorAll(".sol")) d.onclick = () => { shownSolution = +d.dataset.k; render(); };

    $("stepLabel").textContent = `Step ${i + 1} / ${steps.length}`;
    $("progressBar").style.width = (steps.length > 1 ? (i / (steps.length - 1)) * 100 : 100) + "%";
    $("back").disabled = i === 0;
    $("step").disabled = $("end").disabled = i === steps.length - 1;
}

function stop() {
    clearInterval(timer);
    timer = null;
    $("play").textContent = "▶ Play";
}
function forward() {
    if (i < steps.length - 1) { i++; render(); }
    if (i === steps.length - 1) stop();
}
function play() {
    if (timer) { stop(); render(); return; }
    if (i === steps.length - 1) i = 0;
    $("play").textContent = "⏸ Pause";
    timer = setInterval(forward, 1600 - $("speed").value);
    render();
}

$("step").onclick = () => { stop(); forward(); };
$("back").onclick = () => { stop(); if (i > 0) { i--; render(); } };
$("reset").onclick = () => { stop(); i = 0; render(); };
$("end").onclick = () => { stop(); i = steps.length - 1; render(); };
$("play").onclick = play;
$("speed").oninput = () => { if (timer) { stop(); play(); } };
$("mode").onchange = (e) => { stop(); mode = e.target.value; rebuild(); };
$("resetMaze").onclick = () => { maze = START_MAZE.map(row => [...row]); rebuild(); };
document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "SELECT") return;
    if (e.key === "ArrowRight") { e.preventDefault(); $("step").click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); $("back").click(); }
    if (e.key === " ") { e.preventDefault(); play(); }
});

rebuild();
