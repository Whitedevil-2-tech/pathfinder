let visitedCount = 0;
let toastTimer = null;

function updateStats(pathLength, time, pathCost = 0) {
  const visitedEl = document.getElementById("visited");
  const pathLenEl = document.getElementById("pathLen");
  const pathCostEl = document.getElementById("pathCost");
  const timeEl = document.getElementById("time");

  if (visitedEl) visitedEl.innerText = visitedCount;
  if (pathLenEl) pathLenEl.innerText = pathLength;
  if (pathCostEl) pathCostEl.innerText = pathCost;
  if (timeEl) timeEl.innerText = time;
}

function resetStats() {
  visitedCount = 0;
  updateStats(0, "0.00", 0);
}

function showToast(message, duration = 2600) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, duration);
}
