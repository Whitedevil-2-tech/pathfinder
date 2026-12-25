# Pathfinder DSA Visualizer

Interactive pathfinding algorithm visualizer built with plain HTML, CSS, and JavaScript.

Live site: https://pathfinder-dsa.netlify.app

## Features

- **Algorithms**: BFS (unweighted shortest path), Dijkstra (weighted shortest path), and A* Search (Manhattan heuristic)
- **Interactive Grid**: Draw walls and weighted cells (cost 5), drag Start (`S`) and End (`E`) nodes directly, or hold `Shift` to paint weights
- **Compare All**: Runs BFS, Dijkstra, and A* on the current grid and compares visited nodes, path length, path cost, and compute time (ms) with one-click replay
- **Save & Load**: Persists walls, weights, and Start/End positions to `localStorage`
- **Random Maze**: Generates a random grid with walls and weighted terrain
- **Live Stats**: Tracks visited nodes, path length, path cost, and execution time in a glassmorphic overlay

## Project Structure

- `index.html` — main runnable web application
- `ui.css` — layout, grid, animation, and glassmorphic styles
- `function.js` — grid creation, BFS, Dijkstra, A*, maze generation, and comparison logic
- `drag.js` — pointer drag-and-drop for Start/End nodes, walls, and weights
- `load.js` — `localStorage` save/load with validation
- `update.js` — stats rendering and toast notifications
- `visited.js` — visited counter helper
- `start.js` — Start/End validation helper
- `performance.js` — `performance.now()` timing helper
- `netlify.toml` — Netlify static publishing configuration

## Run Locally

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.
