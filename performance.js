function measureAlgorithm(algorithmFn) {
  const t0 = performance.now();
  const result = algorithmFn();
  const t1 = performance.now();
  const elapsedMs = t1 - t0;

  return {
    ...result,
    timeMs: elapsedMs,
    formattedTime: elapsedMs.toFixed(2)
  };
}
