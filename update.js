let visitedCount = 0;

function updateStats(pathLength, time){
  document.getElementById("visited").innerText = visitedCount;
  document.getElementById("pathLen").innerText = pathLength;
  document.getElementById("time").innerText = time;
}
