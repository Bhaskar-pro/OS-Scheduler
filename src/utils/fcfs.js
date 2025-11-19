// First-Come, First-Served (Non-preemptive)
export function fcfs(processes) {
  const procs = processes
    .map((p) => ({ ...p }))
    .sort((a, b) => a.arrivalTime - b.arrivalTime || a.pid.localeCompare(b.pid));

  let time = 0;
  const gantt = [];
  const metrics = [];

  procs.forEach((p) => {
    if (time < p.arrivalTime) {
      // CPU idle
      gantt.push({
        pid: "Idle",
        start: time,
        end: p.arrivalTime,
        color: "#64748b",
      });
      time = p.arrivalTime;
    }

    const start = time;
    const end = start + p.burstTime;

    gantt.push({
      pid: p.pid,
      start,
      end,
      color: p.color || "#22c55e",
    });

    const completionTime = end;
    const turnaroundTime = completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    const responseTime = waitingTime;

    metrics.push({
      ...p,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
    });

    time = end;
  });

  const n = metrics.length || 1;
  const avgWaiting =
    metrics.reduce((sum, m) => sum += m.waitingTime, 0) / n;
  const avgTurnaround =
    metrics.reduce((sum, m) => sum += m.turnaroundTime, 0) / n;
  const avgResponse =
    metrics.reduce((sum, m) => sum += m.responseTime, 0) / n;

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
