const ROWS = 17;
const COLS = 33;

let grid = [];
let start = null;
let end = null;
let isRunning = false;

const DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getAnimationDelay() {
  const slider = document.getElementById("speedRange");
  const level = slider ? Number(slider.value) : 4;
  const delays = { 1: 45, 2: 28, 3: 16, 4: 8, 5: 2 };
  return delays[level] ?? 8;
}

function setControlsDisabled(disabled) {
  document.querySelectorAll(".toolbar button, .toolbar select, .compare-panel button").forEach(el => {
    el.disabled = disabled;
  });
}

function buildGrid() {
  const container = document.getElementById("grid");
  container.innerHTML = "";
  container.style.gridTemplateColumns = `repeat(${COLS}, var(--cell-size))`;

  grid = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      const el = document.createElement("div");
      el.className = "cell";
      el.setAttribute("role", "gridcell");
      el.setAttribute("aria-label", `Row ${r + 1}, Column ${c + 1}`);

      const node = {
        r,
        c,
        wall: false,
        weight: 1,
        el
      };

      attachCellEvents(el, node);
      container.appendChild(el);
      row.push(node);
    }
    grid.push(row);
  }

  setStartNode(grid[Math.floor(ROWS / 2)][5]);
  setEndNode(grid[Math.floor(ROWS / 2)][COLS - 6]);
  resetStats();
}

function clearPath() {
  if (isRunning) return;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      grid[r][c].el.classList.remove("visited", "path");
    }
  }
  resetStats();
}

function resetGrid() {
  if (isRunning) return;
  closeComparePanel();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const node = grid[r][c];
      node.wall = false;
      node.weight = 1;
      node.el.classList.remove("wall", "weight", "visited", "path", "start", "end");
    }
  }
  setStartNode(grid[Math.floor(ROWS / 2)][5]);
  setEndNode(grid[Math.floor(ROWS / 2)][COLS - 6]);
  resetStats();
}

function getNeighbors(node) {
  const neighbors = [];
  for (const [dr, dc] of DIRS) {
    const nr = node.r + dr;
    const nc = node.c + dc;
    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
      const next = grid[nr][nc];
      if (!next.wall) neighbors.push(next);
    }
  }
  return neighbors;
}

function reconstructPath(parentMap, targetNode) {
  const path = [];
  let current = targetNode;
  while (current) {
    path.push(current);
    current = parentMap.get(current) || null;
  }
  path.reverse();
  if (path[0] !== start) return [];
  return path;
}

function computePathCost(path) {
  let cost = 0;
  for (let i = 1; i < path.length; i++) {
    cost += path[i].weight;
  }
  return cost;
}

function runBFS() {
  const queue = [start];
  let head = 0;
  const seen = new Set([start]);
  const parent = new Map();
  const visitedOrder = [];

  while (head < queue.length) {
    const current = queue[head++];
    visitedOrder.push(current);

    if (current === end) {
      const path = reconstructPath(parent, end);
      return { name: "BFS", key: "bfs", visitedOrder, path, cost: computePathCost(path), found: true };
    }

    for (const next of getNeighbors(current)) {
      if (!seen.has(next)) {
        seen.add(next);
        parent.set(next, current);
        queue.push(next);
      }
    }
  }

  return { name: "BFS", key: "bfs", visitedOrder, path: [], cost: 0, found: false };
}

function runDijkstra() {
  const dist = new Map();
  const parent = new Map();
  const visited = new Set();
  const visitedOrder = [];
  const open = [{ node: start, d: 0 }];
  dist.set(start, 0);

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].d < open[bestIdx].d) bestIdx = i;
    }
    const { node: current, d } = open.splice(bestIdx, 1)[0];
    if (visited.has(current)) continue;
    visited.add(current);
    visitedOrder.push(current);

    if (current === end) {
      const path = reconstructPath(parent, end);
      return { name: "Dijkstra", key: "dijkstra", visitedOrder, path, cost: d, found: true };
    }

    for (const next of getNeighbors(current)) {
      if (visited.has(next)) continue;
      const alt = d + next.weight;
      if (alt < (dist.get(next) ?? Infinity)) {
        dist.set(next, alt);
        parent.set(next, current);
        open.push({ node: next, d: alt });
      }
    }
  }

  return { name: "Dijkstra", key: "dijkstra", visitedOrder, path: [], cost: 0, found: false };
}

function manhattan(a, b) {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

function runAStar() {
  const gScore = new Map([[start, 0]]);
  const parent = new Map();
  const closed = new Set();
  const visitedOrder = [];
  const open = [{ node: start, f: manhattan(start, end) }];

  while (open.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const { node: current } = open.splice(bestIdx, 1)[0];
    if (closed.has(current)) continue;
    closed.add(current);
    visitedOrder.push(current);

    if (current === end) {
      const path = reconstructPath(parent, end);
      return {
        name: "A* Search",
        key: "astar",
        visitedOrder,
        path,
        cost: gScore.get(end) ?? 0,
        found: true
      };
    }

    const currentG = gScore.get(current) ?? Infinity;
    for (const next of getNeighbors(current)) {
      if (closed.has(next)) continue;
      const tentativeG = currentG + next.weight;
      if (tentativeG < (gScore.get(next) ?? Infinity)) {
        gScore.set(next, tentativeG);
        parent.set(next, current);
        open.push({ node: next, f: tentativeG + manhattan(next, end) });
      }
    }
  }

  return { name: "A* Search", key: "astar", visitedOrder, path: [], cost: 0, found: false };
}

function getAlgorithmRunner(key) {
  if (key === "bfs") return runBFS;
  if (key === "dijkstra") return runDijkstra;
  return runAStar;
}

function countExplored(result) {
  return result.visitedOrder.filter(n => n !== start && n !== end).length;
}

async function animateResult(result) {
  isRunning = true;
  setControlsDisabled(true);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      grid[r][c].el.classList.remove("visited", "path");
    }
  }
  resetStats();

  const delay = getAnimationDelay();
  for (const node of result.visitedOrder) {
    if (node !== start && node !== end) {
      node.el.classList.add("visited");
      incrementVisited();
      await sleep(delay);
    }
  }

  for (const node of result.path) {
    if (node !== start && node !== end) {
      node.el.classList.add("path");
      await sleep(Math.max(12, delay * 2));
    }
  }

  const pathSteps = result.found ? Math.max(0, result.path.length - 1) : 0;
  updateStats(pathSteps, result.formattedTime, result.found ? result.cost : 0);

  if (!result.found) {
    showToast(`${result.name}: No path found!`);
  } else {
    showToast(`${result.name}: Found path (${pathSteps} steps, cost ${result.cost}).`);
  }

  isRunning = false;
  setControlsDisabled(false);
}

async function bfs() {
  if (!validateStartAndEnd()) return null;
  const result = measureAlgorithm(runBFS);
  await animateResult(result);
  return result;
}

async function runBackend() {
  if (!validateStartAndEnd()) return null;
  const algoSelect = document.getElementById("algoSelect");
  const key = algoSelect && algoSelect.value === "dijkstra" ? "dijkstra" : "astar";
  const result = measureAlgorithm(getAlgorithmRunner(key));
  await animateResult(result);
  return result;
}

async function runSelectedAlgorithm(overrideKey) {
  if (isRunning || !validateStartAndEnd()) return;
  const algoSelect = document.getElementById("algoSelect");
  const key = overrideKey || (algoSelect ? algoSelect.value : "astar");
  const result = measureAlgorithm(getAlgorithmRunner(key));
  await animateResult(result);
}

async function compare() {
  if (isRunning || !validateStartAndEnd()) return;

  const results = [
    measureAlgorithm(runBFS),
    measureAlgorithm(runDijkstra),
    measureAlgorithm(runAStar)
  ];

  const panel = document.getElementById("comparePanel");
  const body = document.getElementById("compareBody");
  body.innerHTML = "";

  results.forEach(res => {
    const steps = res.found ? Math.max(0, res.path.length - 1) : "—";
    const cost = res.found ? res.cost : "—";
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${res.name}</strong></td>
      <td>${countExplored(res)}</td>
      <td>${steps}</td>
      <td>${cost}</td>
      <td>${res.formattedTime}</td>
      <td><button class="btn-small" onclick="runSelectedAlgorithm('${res.key}')">Replay</button></td>
    `;
    body.appendChild(row);
  });

  panel.classList.remove("hidden");

  const selectedKey = document.getElementById("algoSelect")?.value || "astar";
  const toAnimate = results.find(r => r.key === selectedKey) || results[2];
  await animateResult(toAnimate);
}

function closeComparePanel() {
  const panel = document.getElementById("comparePanel");
  if (panel) panel.classList.add("hidden");
}

function generateMaze() {
  if (isRunning) return;
  clearPath();

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const node = grid[r][c];
      node.wall = false;
      node.weight = 1;
      node.el.classList.remove("wall", "weight");

      if (node === start || node === end) continue;
      const rand = Math.random();
      if (rand < 0.25) {
        node.wall = true;
        node.el.classList.add("wall");
      } else if (rand < 0.34) {
        node.weight = 5;
        node.el.classList.add("weight");
      }
    }
  }

  showToast("Random maze with weighted cells generated.");
}

bindGlobalDragHandlers();
buildGrid();
