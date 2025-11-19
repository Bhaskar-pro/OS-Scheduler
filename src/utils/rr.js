// Round Robin
export function roundRobin(processes, quantum = 2) {
  const procs = processes.map((p) => ({ ...p }));
  const remaining = {};
  procs.forEach((p) => {
    remaining[p.pid] = p.burstTime;
  });

  const gantt = [];
  const firstResponse = {};
  const completionTimeMap = {};
  const queue = [];
  let time = Math.min(...procs.map((p) => p.arrivalTime));

  // Helper to enqueue newly arrived
  function enqueueArrivals() {
    procs
      .filter(
        (p) =>
          p.arrivalTime <= time &&
          remaining[p.pid] > 0 &&
          !queue.includes(p.pid)
      )
      .sort((a, b) => a.arrivalTime - b.arrivalTime)
      .forEach((p) => queue.push(p.pid));
  }

  enqueueArrivals();

  while (
    Object.values(remaining).some((r) => r > 0)
  ) {
    if (!queue.length) {
      const nextArrival = Math.min(
        ...procs
          .filter((p) => remaining[p.pid] > 0)
          .map((p) => p.arrivalTime)
      );
      if (nextArrival > time) {
        gantt.push({
          pid: "Idle",
          start: time,
          end: nextArrival,
          color: "#64748b",
        });
        time = nextArrival;
      }
      enqueueArrivals();
      continue;
    }

    const pid = queue.shift();
    const proc = procs.find((p) => p.pid === pid);
    if (!proc || remaining[pid] <= 0) {
      continue;
    }

    if (!(pid in firstResponse)) {
      firstResponse[pid] = time;
    }

    const slice = Math.min(quantum, remaining[pid]);
    const start = time;
    const end = start + slice;

    gantt.push({
      pid,
      start,
      end,
      color: proc.color || "#f97316",
    });

    time = end;
    remaining[pid] -= slice;

    enqueueArrivals();

    if (remaining[pid] > 0) {
      if (!queue.includes(pid)) {
        queue.push(pid);
      }
    } else {
      completionTimeMap[pid] = time;
    }
  }

  const metrics = procs.map((p) => {
    const completionTime = completionTimeMap[p.pid];
    const turnaroundTime = completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    const responseTime = (firstResponse[p.pid] ?? p.arrivalTime) - p.arrivalTime;
    return {
      ...p,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
    };
  });

  const avgWaiting = metrics.reduce((s, m) => s + m.waitingTime, 0) / (metrics.length || 1);
  const avgTurnaround =
    metrics.reduce((s, m) => s + m.turnaroundTime, 0) / (metrics.length || 1);
  const avgResponse =
    metrics.reduce((s, m) => s + m.responseTime, 0) / (metrics.length || 1);

  const totalTime = gantt.length ? gantt[gantt.length - 1].end - gantt[0].start : 0;
  const busyTime = gantt
    .filter((g) => g.pid !== "Idle")
    .reduce((sum, g) => sum + (g.end - g.start), 0);
  const cpuUtilization = totalTime ? (busyTime / totalTime) * 100 : 0;

  return {
    gantt,
    metrics,
    averages: {
      avgWaiting,
      avgTurnaround,
      avgResponse,
      cpuUtilization,
    },
  };
}
