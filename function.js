async function compare(){
  let startTime = performance.now();
  await bfs();
  let bfsTime = performance.now() - startTime;

  startTime = performance.now();
  await runBackend(); // Dijkstra/A*
  let dijTime = performance.now() - startTime;

  alert(
    "BFS Time: " + bfsTime.toFixed(2) + "ms\n" +
    "Dijkstra/A*: " + dijTime.toFixed(2) + "ms"
  );
}
