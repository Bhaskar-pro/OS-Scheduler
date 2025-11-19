import React, { useMemo } from "react";
import { motion } from "framer-motion";

// nodes: string[]
// edges: { from, to }[]
// cycleNodes: string[]
export default function GraphVisualizer({ nodes, edges, cycleNodes }) {
  const highlighted = new Set(cycleNodes || []);

  const positionedNodes = useMemo(() => {
    const count = nodes.length || 1;
    const radius = 120;
    const centerX = 160;
    const centerY = 130;

    return nodes.map((id, index) => {
      const angle = (2 * Math.PI * index) / count;
      return {
        id,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });
  }, [nodes]);

  const nodeMap = useMemo(() => {
    const map = {};
    positionedNodes.forEach((n) => {
      map[n.id] = n;
    });
    return map;
  }, [positionedNodes]);

  if (!nodes.length) {
    return (
      <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60 text-sm text-slate-400">
        Add edges to build the wait-for graph.
      </div>
    );
  }

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-900/60 p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-3">
        Wait-For Graph
      </h3>
      <svg
        viewBox="0 0 320 260"
        className="w-full h-64 bg-slate-950/60 rounded-lg border border-slate-800"
      >
        {/* Edges */}
        {edges.map((e, idx) => {
          const from = nodeMap[e.from];
          const to = nodeMap[e.to];
          if (!from || !to) return null;

          const isCycleEdge =
            highlighted.has(e.from) && highlighted.has(e.to);

          // shorten the line a bit so it doesn't overlap nodes
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const startX = from.x + ux * 18;
          const startY = from.y + uy * 18;
          const endX = to.x - ux * 18;
          const endY = to.y - uy * 18;

          return (
            <g key={idx}>
              <motion.line
                x1={startX}
                y1={startY}
                x2={endX}
                y2={endY}
                stroke={isCycleEdge ? "#f97316" : "#64748b"}
                strokeWidth={isCycleEdge ? 2.5 : 1.5}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              />
              {/* arrow head */}
              <polygon
                points={computeArrowPoints(endX, endY, ux, uy)}
                fill={isCycleEdge ? "#f97316" : "#64748b"}
              />
            </g>
          );
        })}

        {/* Nodes */}
        {positionedNodes.map((n) => {
          const isCycle = highlighted.has(n.id);
          return (
            <g key={n.id}>
              <motion.circle
                cx={n.x}
                cy={n.y}
                r={16}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                fill={isCycle ? "#f97316" : "#22c55e"}
              />
              <text
                x={n.x}
                y={n.y + 4}
                textAnchor="middle"
                className="text-[10px] fill-slate-950 font-semibold"
              >
                {n.id}
              </text>
            </g>
          );
        })}
      </svg>
      {cycleNodes?.length ? (
        <p className="mt-2 text-xs text-amber-300">
          Cycle detected involving: {cycleNodes.join(", ")}
        </p>
      ) : (
        <p className="mt-2 text-xs text-emerald-300">
          No deadlock cycle detected in the wait-for graph.
        </p>
      )}
    </div>
  );
}

function computeArrowPoints(x, y, ux, uy) {
  const size = 6;
  const perpX = -uy;
  const perpY = ux;
  const p1x = x;
  const p1y = y;
  const p2x = x - ux * size + perpX * size * 0.6;
  const p2y = y - uy * size + perpY * size * 0.6;
  const p3x = x - ux * size - perpX * size * 0.6;
  const p3y = y - uy * size - perpY * size * 0.6;
  return `${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`;
}
