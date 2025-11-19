// SJF Non-preemptive & Preemptive (SRTF)

function cloneProcesses(processes) {
  return processes.map((p) => ({ ...p }));
}

export function sjfNonPreemptive(processes) {
  const procs = cloneProcesses(processes);
  const n = procs.length;
  const completed = new Set();
  const gantt = [];
  const metrics = [];

  let time = 0;

  while (completed.size < n) {
    const available = procs.filter(
      (p) => p.arrivalTime <= time && !completed.has(p.pid)
    );

    if (!available.length) {
      const nextArrival = Math.min(
        ...procs
          .filter((p) => !completed.has(p.pid))
          .map((p) => p.arrivalTime)
      );
      gantt.push({
        pid: "Idle",
        start: time,
        end: nextArrival,
        color: "#64748b",
      });
      time = nextArrival;
      continue;
    }

    available.sort(
      (a, b) =>
        a.burstTime - b.burstTime ||
        a.arrivalTime - b.arrivalTime ||
        a.pid.localeCompare(b.pid)
    );

    const current = available[0];
    const start = time;
    const end = start + current.burstTime;

    gantt.push({
      pid: current.pid,
      start,
      end,
      color: current.color || "#38bdf8",
    });

    const completionTime = end;
    const turnaroundTime = completionTime - current.arrivalTime;
    const waitingTime = turnaroundTime - current.burstTime;
    const responseTime = waitingTime;

    metrics.push({
      ...current,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
    });

    completed.add(current.pid);
    time = end;
  }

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

export function sjfPreemptive(processes) {
  const procs = cloneProcesses(processes);
  const n = procs.length;
  const remaining = {};
  const firstResponse = {};
  procs.forEach((p) => {
    remaining[p.pid] = p.burstTime;
  });

  const ganttRaw = [];
  let time = Math.min(...procs.map((p) => p.arrivalTime));
  let completed = 0;

  while (completed < n) {
    const available = procs.filter(
      (p) => p.arrivalTime <= time && remaining[p.pid] > 0
    );

    if (!available.length) {
      const nextArrival = Math.min(
        ...procs.filter((p) => remaining[p.pid] > 0).map((p) => p.arrivalTime)
      );
      ganttRaw.push({ pid: "Idle", time });
      time = nextArrival;
      continue;
    }

    available.sort(
      (a, b) =>
        remaining[a.pid] - remaining[b.pid] ||
        a.arrivalTime - b.arrivalTime ||
        a.pid.localeCompare(b.pid)
    );

    const current = available[0];

    if (!(current.pid in firstResponse)) {
      firstResponse[current.pid] = time;
    }

    ganttRaw.push({ pid: current.pid, time });

    remaining[current.pid] -= 1;
    time += 1;

    if (remaining[current.pid] === 0) {
      completed += 1;
    }
  }

  // Compress raw timeline into segments
  const gantt = [];
  for (let i = 0; i < ganttRaw.length; i++) {
    const { pid } = ganttRaw[i];
    const start = ganttRaw[i].time;
    let end = start + 1;
    while (i + 1 < ganttRaw.length && ganttRaw[i + 1].pid === pid) {
      end += 1;
      i += 1;
    }
    if (gantt.length && gantt[gantt.length - 1].pid === pid) {
      gantt[gantt.length - 1].end = end;
    } else {
      const color = pid === "Idle" ? "#64748b" : procs.find((p) => p.pid === pid)?.color || "#a855f7";
      gantt.push({ pid, start, end, color });
    }
  }

  const metrics = [];
  procs.forEach((p) => {
    const completionTime = Math.max(
      ...gantt
        .filter((g) => g.pid === p.pid)
        .map((g) => g.end)
    );
    const turnaroundTime = completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    const responseTime = (firstResponse[p.pid] ?? p.arrivalTime) - p.arrivalTime;
    metrics.push({
      ...p,
      completionTime,
      waitingTime,
      turnaroundTime,
      responseTime,
    });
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
