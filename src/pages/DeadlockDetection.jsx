import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { bankersIsSafe } from "../utils/bankers.js";
import { detectCycle } from "../utils/cycleDetect.js";
import GraphVisualizer from "../components/GraphVisualizer.jsx";

export default function DeadlockDetection() {
  // Sample data for Banker's Algorithm
  const [availableText, setAvailableText] = useState("3 3 2");
  const [maxText, setMaxText] = useState(
    ["7 5 3", "3 2 2", "9 0 2", "2 2 2", "4 3 3"].join("\n")
  );
  const [allocationText, setAllocationText] = useState(
    ["0 1 0", "2 0 0", "3 0 2", "2 1 1", "0 0 2"].join("\n")
  );
  const [bankersResult, setBankersResult] = useState(null);

  const [edgesInput, setEdgesInput] = useState("P1->P2, P2->P3, P3->P1");
  const [graphResult, setGraphResult] = useState(null);

  function parseMatrix(text) {
    return text
      .split("\n")
      .map((row) =>
        row
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((x) => Number(x))
      )
      .filter((row) => row.length);
  }

  function parseVector(text) {
    return text
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((x) => Number(x));
  }

  function handleRunBankers() {
    try {
      const available = parseVector(availableText);
      const max = parseMatrix(maxText);
      const allocation = parseMatrix(allocationText);
      if (!max.length || !allocation.length) {
        throw new Error("Matrices cannot be empty");
      }
      const res = bankersIsSafe(available, max, allocation);
      setBankersResult(res);
    } catch (err) {
      setBankersResult({
        error: err.message,
      });
    }
  }

  function handleAnalyzeGraph() {
    const edges = [];
    const graph = {};
    const raw = edgesInput
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    raw.forEach((token) => {
      const parts = token.split("->").map((p) => p.trim());
      if (parts.length === 2 && parts[0] && parts[1]) {
        edges.push({ from: parts[0], to: parts[1] });
        if (!graph[parts[0]]) graph[parts[0]] = [];
        if (!graph[parts[1]]) graph[parts[1]] = [];
        graph[parts[0]].push(parts[1]);
      }
    });

    const { hasCycle, cycleNodes } = detectCycle(graph);
    setGraphResult({
      edges,
      nodes: Object.keys(graph),
      hasCycle,
      cycleNodes,
    });
  }

  const nodes = useMemo(
    () => graphResult?.nodes || [],
    [graphResult]
  );
  const edges = useMemo(
    () => graphResult?.edges || [],
    [graphResult]
  );
  const cycleNodes = useMemo(
    () => graphResult?.cycleNodes || [],
    [graphResult]
  );

  return (
    <div className="space-y-5">
      {/* Banker's Algorithm */}
      <motion.div
        className="border border-slate-800 rounded-xl bg-slate-900/60 p-4 space-y-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-sm font-semibold text-slate-200">
          Banker's Algorithm (Safety Check)
        </h2>
        <p className="text-[11px] text-slate-400 mb-1">
          Specify available vector, maximum demand and allocation matrices.
          Each row is a process, columns are resource types.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Available (e.g. 3 3 2)
            </label>
            <textarea
              className="w-full h-16 px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              value={availableText}
              onChange={(e) => setAvailableText(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Max Matrix
            </label>
            <textarea
              className="w-full h-24 px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              value={maxText}
              onChange={(e) => setMaxText(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Allocation Matrix
            </label>
            <textarea
              className="w-full h-24 px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              value={allocationText}
              onChange={(e) => setAllocationText(e.target.value)}
            />
          </div>
        </div>
        <button
          onClick={handleRunBankers}
          className="px-3 py-2 rounded-md bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
        >
          Run Banker's Algorithm
        </button>

        {bankersResult && (
          <div className="mt-3 text-xs border border-slate-800 rounded-lg p-3 bg-slate-950/70">
            {bankersResult.error ? (
              <p className="text-red-400">
                Error: {bankersResult.error}
              </p>
            ) : (
              <>
                <p className="mb-1">
                  State:{" "}
                  {bankersResult.safe ? (
                    <span className="text-emerald-300 font-semibold">
                      SAFE
                    </span>
                  ) : (
                    <span className="text-red-300 font-semibold">
                      UNSAFE (Deadlock Possible)
                    </span>
                  )}
                </p>
                <p className="mb-1">
                  Safe Sequence (process indices):{" "}
                  {bankersResult.safeSequence.length
                    ? bankersResult.safeSequence
                        .map((i) => `P${i}`)
                        .join(" → ")
                    : "None"}
                </p>
                <p className="text-[11px] text-slate-400">
                  Need matrix is computed internally as Need = Max − Allocation.
                </p>
              </>
            )}
          </div>
        )}
      </motion.div>

      {/* Wait-for Graph & Cycle Detection */}
      <motion.div
        className="border border-slate-800 rounded-xl bg-slate-900/60 p-4 space-y-3"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-sm font-semibold text-slate-200">
          Deadlock Detection via Wait-For Graph
        </h2>
        <p className="text-[11px] text-slate-400">
          Describe edges as <code>Pi -&gt; Pj</code>. A cycle indicates a
          deadlock among those processes.
        </p>
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 text-xs">
            <label className="block text-[11px] text-slate-400 mb-1">
              Edges (comma or newline separated, e.g. P1-&gt;P2, P2-&gt;P3,
              P3-&gt;P1)
            </label>
            <textarea
              className="w-full h-24 px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              value={edgesInput}
              onChange={(e) => setEdgesInput(e.target.value)}
            />
            <button
              onClick={handleAnalyzeGraph}
              className="mt-2 px-3 py-2 rounded-md bg-sky-500 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition"
            >
              Analyze Wait-For Graph
            </button>
            {graphResult && (
              <p className="mt-2 text-xs">
                Result:{" "}
                {graphResult.hasCycle ? (
                  <span className="text-amber-300 font-semibold">
                    Cycle detected (Deadlock)
                  </span>
                ) : (
                  <span className="text-emerald-300 font-semibold">
                    No cycle (No deadlock)
                  </span>
                )}
              </p>
            )}
          </div>
          <div className="flex-1">
            <GraphVisualizer
              nodes={nodes}
              edges={edges}
              cycleNodes={cycleNodes}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
