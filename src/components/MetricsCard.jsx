import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function MetricsCard({ averages, metrics }) {
  const { avgWaiting, avgTurnaround, avgResponse, cpuUtilization } =
    averages || {};

  const chartData =
    metrics?.map((m) => ({
      pid: m.pid,
      waiting: m.waitingTime,
      turnaround: m.turnaroundTime,
      response: m.responseTime,
    })) || [];

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-900/60 p-4 flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <MetricBox label="Avg Waiting" value={avgWaiting} />
        <MetricBox label="Avg Turnaround" value={avgTurnaround} />
        <MetricBox label="Avg Response" value={avgResponse} />
        <MetricBox
          label="CPU Utilization"
          value={
            cpuUtilization != null
              ? cpuUtilization.toFixed(1) + "%"
              : "—"
          }
        />
      </div>
      <div className="h-48">
        {chartData.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="pid" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="waiting" stackId="a" />
              <Bar dataKey="turnaround" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-xs text-slate-400">
            Run an algorithm to see bar chart of waiting & turnaround times.
          </p>
        )}
      </div>
    </div>
  );
}

function MetricBox({ label, value }) {
  return (
    <div className="border border-slate-800 rounded-lg px-3 py-2 bg-slate-950/70">
      <p className="text-[10px] uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="text-sm font-semibold text-slate-100">
        {value != null ? value.toFixed ? value.toFixed(2) : value : "—"}
      </p>
    </div>
  );
}
