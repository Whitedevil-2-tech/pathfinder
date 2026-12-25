const STORAGE_KEY = "pathfinder_grid_v1";

function saveGrid() {
  try {
    const payload = {
      rows: grid.length,
      cols: grid[0] ? grid[0].length : 0,
      start: start ? { r: start.r, c: start.c } : null,
      end: end ? { r: end.r, c: end.c } : null,
      cells: grid.map(row =>
        row.map(n => ({
          wall: n.wall,
          weight: n.weight
        }))
      )
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    showToast("Grid saved to browser storage.");
  } catch (err) {
    showToast("Unable to save grid: storage unavailable.");
  }
}

function loadGrid() {
  if (isRunning) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      showToast("No saved grid found.");
      return;
    }

    const data = JSON.parse(raw);
    const cells = Array.isArray(data) ? data : data.cells;
    if (!Array.isArray(cells) || cells.length === 0) {
      showToast("Saved grid data is invalid.");
      return;
    }

    clearPath();

    const maxRows = Math.min(grid.length, cells.length);
    const maxCols = Math.min(grid[0].length, cells[0].length);

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[0].length; c++) {
        const node = grid[r][c];
        node.wall = false;
        node.weight = 1;
        node.el.classList.remove("wall", "weight", "start", "end");
      }
    }

    for (let r = 0; r < maxRows; r++) {
      for (let c = 0; c < maxCols; c++) {
        const saved = cells[r][c];
        if (!saved) continue;
        const node = grid[r][c];
        node.wall = Boolean(saved.wall);
        node.weight = Number(saved.weight) > 1 ? Number(saved.weight) : 1;

        if (node.wall) {
          node.el.classList.add("wall");
        } else if (node.weight > 1) {
          node.el.classList.add("weight");
        }
      }
    }

    if (data.start && grid[data.start.r] && grid[data.start.r][data.start.c]) {
      setStartNode(grid[data.start.r][data.start.c]);
    } else {
      setStartNode(grid[Math.floor(ROWS / 2)][Math.floor(COLS / 5)]);
    }

    if (data.end && grid[data.end.r] && grid[data.end.r][data.end.c]) {
      setEndNode(grid[data.end.r][data.end.c]);
    } else {
      setEndNode(grid[Math.floor(ROWS / 2)][Math.floor((COLS * 4) / 5)]);
    }

    showToast("Saved grid loaded.");
  } catch (err) {
    showToast("Failed to load saved grid.");
  }
}
