function incrementVisited() {
  visitedCount++;
  const visitedEl = document.getElementById("visited");
  if (visitedEl) visitedEl.innerText = visitedCount;
}
