import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import FrameTable from "../components/FrameTable.jsx";
import { allocateProcess, deallocateProcess } from "../utils/paging.js";

export default function MemoryManagement() {
  const [numFrames, setNumFrames] = useState(8);
  const [frames, setFrames] = useState([]);
  const [pageSize, setPageSize] = useState(1); // purely informational
  const [processes, setProcesses] = useState({});
  const [newProc, setNewProc] = useState({
    pid: "P1",
    numPages: 3,
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const initFrames = [];
    for (let i = 0; i < numFrames; i++) {
      initFrames.push({
        frameIndex: i,
        pid: null,
        pageNumber: null,
      });
    }
    setFrames(initFrames);
    setProcesses({});
  }, [numFrames]);

  function handleAllocate(e) {
    e.preventDefault();
    const pid = newProc.pid.trim();
    const numPages = Number(newProc.numPages) || 0;
    if (!pid || numPages <= 0) return;

    const result = allocateProcess(frames, pid, numPages);
    if (!result.success) {
      setMessage(result.message);
      return;
    }

    setFrames(result.frames);
    setProcesses((prev) => ({
      ...prev,
      [pid]: result.pageTable.entries,
    }));
    setNewProc((prev) => ({
      ...prev,
      pid: `P${Object.keys(processes).length + 2}`,
    }));
    setMessage(`Allocated ${numPages} pages for ${pid}.`);
  }

  function handleDeallocate(pid) {
    const { frames: updatedFrames } = deallocateProcess(frames, pid);
    setFrames(updatedFrames);
    setProcesses((prev) => {
      const copy = { ...prev };
      delete copy[pid];
      return copy;
    });
    setMessage(`Deallocated all pages of ${pid}.`);
  }

  const pageTableProcesses = Object.keys(processes);

  return (
    <div className="space-y-5">
      <motion.div
        className="border border-slate-800 rounded-xl bg-slate-900/60 p-4 flex flex-col md:flex-row gap-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-slate-200 mb-3">
            Paging Configuration
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Number of Frames
              </label>
              <input
                type="number"
                min="1"
                max="64"
                value={numFrames}
                onChange={(e) =>
                  setNumFrames(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Page Size (KB)
              </label>
              <input
                type="number"
                min="1"
                value={pageSize}
                onChange={(e) =>
                  setPageSize(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            This simulator models paging with a fixed number of frames. Each
            process is split into equal-sized pages which are mapped onto frames.
          </p>
        </div>

        <div className="w-full md:w-72">
          <h2 className="text-sm font-semibold text-slate-200 mb-3">
            Allocate / Deallocate
          </h2>
          <form
            className="space-y-2 text-xs"
            onSubmit={handleAllocate}
          >
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                PID
              </label>
              <input
                value={newProc.pid}
                onChange={(e) =>
                  setNewProc((p) => ({ ...p, pid: e.target.value }))
                }
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Number of Pages
              </label>
              <input
                type="number"
                min="1"
                value={newProc.numPages}
                onChange={(e) =>
                  setNewProc((p) => ({
                    ...p,
                    numPages: e.target.value,
                  }))
                }
                className="w-full px-2 py-1 rounded-md bg-slate-950 border border-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="w-full px-3 py-2 rounded-md bg-emerald-500 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              Allocate
            </button>
          </form>
          {pageTableProcesses.length > 0 && (
            <div className="mt-3 space-y-1 text-xs">
              <p className="text-[11px] text-slate-400">
                Deallocate a process:
              </p>
              <div className="flex flex-wrap gap-2">
                {pageTableProcesses.map((pid) => (
                  <button
                    key={pid}
                    onClick={() => handleDeallocate(pid)}
                    className="px-2 py-1 rounded-md border border-slate-700 bg-slate-950 text-[11px] hover:border-red-400 hover:text-red-300"
                  >
                    Free {pid}
                  </button>
                ))}
              </div>
            </div>
          )}
          {message && (
            <p className="mt-2 text-[11px] text-emerald-300">
              {message}
            </p>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrameTable frames={frames} numFrames={numFrames} />

        <div className="border border-slate-800 rounded-xl bg-slate-900/60 p-4 text-xs">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">
            Page Tables
          </h3>
          {pageTableProcesses.length === 0 && (
            <p className="text-slate-400">
              Allocate processes to see their page tables.
            </p>
          )}
          <div className="space-y-3">
            {pageTableProcesses.map((pid) => (
              <div
                key={pid}
                className="border border-slate-800 rounded-lg p-2 bg-slate-950/70"
              >
                <p className="text-[11px] text-slate-300 mb-1">
                  Process <span className="font-semibold">{pid}</span>
                </p>
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="px-2 py-1 text-left">Page #</th>
                      <th className="px-2 py-1 text-left">Frame #</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processes[pid].map((entry) => (
                      <tr
                        key={entry.pageNumber}
                        className="border-b border-slate-800/60"
                      >
                        <td className="px-2 py-1">
                          {entry.pageNumber}
                        </td>
                        <td className="px-2 py-1">
                          {entry.frameIndex}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            Page tables map logical pages of each process to physical
            frame numbers in memory.
          </p>
        </div>
      </div>
    </div>
  );
}
