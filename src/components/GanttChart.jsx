import React, { useMemo } from "react";
import { motion } from "framer-motion";

export default function GanttChart({ data }) {
  const gantt = data || [];

  const totalTime = useMemo(() => {
    if (!gantt.length) return 0;
    return Math.max(...gantt.map((g) => g.end));
  }, [gantt]);

  if (!gantt.length) {
    return (
      <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60 text-sm text-slate-400">
        Run an algorithm to see the Gantt chart.
      </div>
    );
  }

  return (
    <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60">
      <h3 className="text-sm font-semibold text-slate-200 mb-3">
        Gantt Chart
      </h3>
      <div className="overflow-x-auto">
        <div className="relative flex items-stretch min-w-[400px] border border-slate-800 rounded-lg bg-slate-950/80">
          {gantt.map((segment, index) => {
            const widthPercent =
              totalTime > 0
                ? ((segment.end - segment.start) / totalTime) * 100
                : 0;
            return (
              <motion.div
                key={`${segment.pid}-${index}`}
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: `${widthPercent}%`, opacity: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className={`relative flex items-center justify-center text-xs border-r border-slate-800 last:border-r-0 ${
                  segment.pid === "Idle"
                    ? "bg-slate-800/70 text-slate-300"
                    : "text-slate-900"
                }`}
                style={{
                  backgroundColor: segment.pid === "Idle" ? undefined : segment.color,
                }}
              >
                <span className="font-medium">{segment.pid}</span>
                <span className="absolute left-1 bottom-1 text-[10px] text-slate-200/80">
                  {segment.start}
                </span>
                {index === gantt.length - 1 && (
                  <span className="absolute right-1 bottom-1 text-[10px] text-slate-200/80">
                    {segment.end}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
      <p className="text-[11px] text-slate-400 mt-2">
        Timeline scaled from 0 to {totalTime}.
      </p>
    </div>
  );
}
