// Banker's Algorithm for deadlock avoidance (safety check)
export function bankersIsSafe(available, max, allocation) {
  const n = max.length; // processes
  const m = available.length; // resources

  const need = Array.from({ length: n }, (_, i) =>
    Array.from({ length: m }, (_, j) => max[i][j] - allocation[i][j])
  );

  const work = [...available];
  const finish = Array.from({ length: n }, () => false);
  const safeSequence = [];

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;

      let canFinish = true;
      for (let j = 0; j < m; j++) {
        if (need[i][j] > work[j]) {
          canFinish = false;
          break;
        }
      }

      if (canFinish) {
        for (let j = 0; j < m; j++) {
          work[j] += allocation[i][j];
        }
        finish[i] = true;
        safeSequence.push(i);
        progress = true;
      }
    }
  }

  const safe = finish.every((f) => f);
  return {
    safe,
    safeSequence,
    need,
  };
}
