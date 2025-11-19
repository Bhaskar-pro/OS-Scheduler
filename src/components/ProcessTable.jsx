import React from "react";

export default function ProcessTable({ metrics }) {
  if (!metrics || metrics.length === 0) {
    return (
      <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60 text-sm text-slate-400">
        Add processes and run a scheduling algorithm to see details.
      </div>
    );
  }

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-900/60 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-200">
          Process Metrics
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-900">
            <tr className="text-slate-400">
              <th className="px-3 py-2 text-left">PID</th>
              <th className="px-3 py-2 text-left">Arrival</th>
              <th className="px-3 py-2 text-left">Burst</th>
              <th className="px-3 py-2 text-left">Completion</th>
              <th className="px-3 py-2 text-left">Turnaround</th>
              <th className="px-3 py-2 text-left">Waiting</th>
              <th className="px-3 py-2 text-left">Response</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((m) => (
              <tr
                key={m.pid}
                className="border-t border-slate-800 hover:bg-slate-800/50"
              >
                <td className="px-3 py-1.5 font-semibold text-slate-100">
                  {m.pid}
                </td>
                <td className="px-3 py-1.5">{m.arrivalTime}</td>
                <td className="px-3 py-1.5">{m.burstTime}</td>
                <td className="px-3 py-1.5">{m.completionTime}</td>
                <td className="px-3 py-1.5">{m.turnaroundTime}</td>
                <td className="px-3 py-1.5">{m.waitingTime}</td>
                <td className="px-3 py-1.5">{m.responseTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
