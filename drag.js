let dragging = null;
let paintAction = null;

function setStartNode(node) {
  if (!node || node === end) return;
  if (start) start.el.classList.remove("start");
  node.wall = false;
  node.weight = 1;
  node.el.classList.remove("wall", "weight");
  node.el.classList.add("start");
  start = node;
}

function setEndNode(node) {
  if (!node || node === start) return;
  if (end) end.el.classList.remove("end");
  node.wall = false;
  node.weight = 1;
  node.el.classList.remove("wall", "weight");
  node.el.classList.add("end");
  end = node;
}

function applyPaint(node, action) {
  if (!node || node === start || node === end) return;
  if (action === "add-wall") {
    node.wall = true;
    node.weight = 1;
    node.el.classList.remove("weight", "visited", "path");
    node.el.classList.add("wall");
  } else if (action === "remove-wall") {
    node.wall = false;
    node.el.classList.remove("wall");
  } else if (action === "add-weight") {
    node.wall = false;
    node.weight = 5;
    node.el.classList.remove("wall", "visited", "path");
    node.el.classList.add("weight");
  } else if (action === "remove-weight") {
    node.weight = 1;
    node.el.classList.remove("weight");
  }
}

function attachCellEvents(cell, node) {
  cell.addEventListener("pointerdown", (e) => {
    if (isRunning) return;
    e.preventDefault();

    const modeSelect = document.getElementById("modeSelect");
    const mode = e.shiftKey ? "weight" : (modeSelect ? modeSelect.value : "wall");

    if (node === start || mode === "start") {
      dragging = "start";
      setStartNode(node);
      return;
    }

    if (node === end || mode === "end") {
      dragging = "end";
      setEndNode(node);
      return;
    }

    if (mode === "weight") {
      paintAction = node.weight > 1 ? "remove-weight" : "add-weight";
      applyPaint(node, paintAction);
      return;
    }

    paintAction = node.wall ? "remove-wall" : "add-wall";
    applyPaint(node, paintAction);
  });

  cell.addEventListener("pointerenter", () => {
    if (isRunning) return;
    if (dragging === "start") {
      setStartNode(node);
    } else if (dragging === "end") {
      setEndNode(node);
    } else if (paintAction) {
      applyPaint(node, paintAction);
    }
  });
}

function bindGlobalDragHandlers() {
  window.addEventListener("pointerup", () => {
    dragging = null;
    paintAction = null;
  });
}
