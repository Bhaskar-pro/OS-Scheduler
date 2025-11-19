import React, { useState } from "react";
import { motion } from "framer-motion";
import GanttChart from "../components/GanttChart.jsx";
import ProcessTable from "../components/ProcessTable.jsx";
import MetricsCard from "../components/MetricsCard.jsx";
import { fcfs } from "../utils/fcfs.js";
import { sjfNonPreemptive, sjfPreemptive } from "../utils/sjf.js";
import { roundRobin } from "../utils/rr.js";

const ALGORITHMS = [
  { id: "fcfs", label: "FCFS" },
  { id: "sjf-np", label: "SJF (Non-preemptive)" },
  { id: "sjf-p", label: "SJF (Preemptive)" },
  { id: "rr", label: "Round Robin" },
];

const COLORS = ["#22c55e", "#38bdf8", "#f97316", "#a855f7", "#ec4899", "#eab308"];

export default function CPUScheduler() {
  const [processes, setProcesses] = useState([
    { pid: "P1", arrivalTime: 0, burstTime: 5, color: COLORS[0] },
    { pid: "P2", arrivalTime: 1, burstTime: 3, color: COLORS[1] },
    { pid: "P3", arrivalTime: 2, burstTime: 8, color: COLORS[2] },
  ]);
  const [newProcess, setNewProcess] = useState({
    pid: "P4",
    arrivalTime: 3,
    burstTime: 6,
  });
  const [algorithm, setAlgorithm] = useState("fcfs");
  const [quantum, setQuantum] = useState(2);
  const [result, setResult] = useState(null);

  function handleAddProcess(e) {
    e.preventDefault();
    if (!newProcess.pid) return;

    const color = COLORS[processes.length % COLORS.length];
    setProcesses((prev) => [
      ...prev,
      {
        pid: newProcess.pid,
        arrivalTime: Number(newProcess.arrivalTime),
        burstTime: Number(newProcess.burstTime),
        color,
      },
    ]);
    setNewProcess((prev) => ({
      ...prev,
      pid: `P${processes.length + 2}`,
    }));
  }

  function handleDelete(pid) {
    setProcesses((prev) => prev.filter((p) => p.pid !== pid));
  }

  function handleRun() {
    if (!processes.length) return;
    let res;
    switch (algorithm) {
      case "fcfs":
        res = fcfs(processes);
        break;
      case "sjf-np":
        res = sjfNonPreemptive(processes);
        break;
      case "sjf-p":
        res = sjfPreemptive(processes);
        break;
      case "rr":
        res = roundRobin(processes, Number(quantum) || 1);
        break;
      default:
        res = null;
    }
    setResult(res);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Left: process input */}
        <motion.div
          className="flex-1 border border-slate-800 rounded-xl bg-slate-900/60 p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-sm font-semibold text-slate-200 mb-3">
            Processes
          </h2>
          <form
            className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs"
            onSubmit={handleAddProcess}
          >
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                PID
              </label>
              <input
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                value={newProcess.pid}
                onChange={(e) =>
                  setNewProcess((p) => ({ ...p, pid: e.target.value }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Arrival Time
              </label>
              <input
                type="number"
                min="0"
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                value={newProcess.arrivalTime}
                onChange={(e) =>
                  setNewProcess((p) => ({
                    ...p,
                    arrivalTime: e.target.value,
                  }))
                }
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Burst Time
              </label>
              <input
                type="number"
                min="1"
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                value={newProcess.burstTime}
                onChange={(e) =>
                  setNewProcess((p) => ({
                    ...p,
                    burstTime: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full px-3 py-1.5 rounded-md bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                Add Process
              </button>
            </div>
          </form>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="px-2 py-1 text-left">PID</th>
                  <th className="px-2 py-1 text-left">Arrival</th>
                  <th className="px-2 py-1 text-left">Burst</th>
                  <th className="px-2 py-1 text-left"></th>
                </tr>
              </thead>
              <tbody>
                {processes.map((p) => (
                  <tr
                    key={p.pid}
                    className="border-b border-slate-800/60 hover:bg-slate-800/50"
                  >
                    <td className="px-2 py-1 flex items-center gap-2">
                      <span
                        className="inline-block w-3 h-3 rounded-sm"
                        style={{ backgroundColor: p.color }}
                      />
                      <span className="font-semibold">{p.pid}</span>
                    </td>
                    <td className="px-2 py-1">{p.arrivalTime}</td>
                    <td className="px-2 py-1">{p.burstTime}</td>
                    <td className="px-2 py-1 text-right">
                      <button
                        onClick={() => handleDelete(p.pid)}
                        className="text-[11px] text-slate-400 hover:text-red-400"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {!processes.length && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-2 py-2 text-center text-slate-500"
                    >
                      No processes defined.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Right: algorithm selection */}
        <motion.div
          className="w-full md:w-72 border border-slate-800 rounded-xl bg-slate-900/60 p-4 flex flex-col gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-sm font-semibold text-slate-200">
            Algorithm
          </h2>
          <div className="space-y-1">
            {ALGORITHMS.map((alg) => (
              <button
                key={alg.id}
                onClick={() => setAlgorithm(alg.id)}
                className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition ${
                  algorithm === alg.id
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-200"
                    : "border-slate-800 bg-slate-950 hover:bg-slate-800/60 text-slate-300"
                }`}
              >
                {alg.label}
              </button>
            ))}
          </div>
          {algorithm === "rr" && (
            <div className="mt-2">
              <label className="block text-[11px] text-slate-400 mb-1">
                Time Quantum
              </label>
              <input
                type="number"
                min="1"
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value) || 1)}
              />
            </div>
          )}
          <button
            onClick={handleRun}
            className="mt-3 w-full px-3 py-2 rounded-md bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            Run Scheduling
          </button>
          <p className="text-[11px] text-slate-400 mt-2">
            Visualize FCFS, SJF (both variants) and Round Robin with
            Gantt chart and metrics.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <GanttChart data={result?.gantt} />
          <ProcessTable metrics={result?.metrics || []} />
        </div>
        <MetricsCard
          averages={result?.averages}
          metrics={result?.metrics || []}
        />
      </div>
    </div>
  );
}
