import React from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function FrameTable({ frames, numFrames }) {
  if (!frames || !frames.length) {
    return (
      <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60 text-sm text-slate-400">
        Configure frames to see the frame table.
      </div>
    );
  }

  return (
    <div className="border border-slate-800 rounded-xl bg-slate-900/60 p-4">
      <h3 className="text-sm font-semibold text-slate-200 mb-3">
        Frame Table ({numFrames} frames)
      </h3>
      <div className="grid grid-cols-4 md:grid-cols-8 gap-2 text-xs">
        <AnimatePresence>
          {frames.map((frame) => (
            <motion.div
              key={frame.frameIndex}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className={`rounded-lg border px-2 py-1.5 flex flex-col items-center justify-center ${
                frame.pid
                  ? "bg-emerald-500/10 border-emerald-500/60"
                  : "bg-slate-900 border-slate-700"
              }`}
            >
              <span className="text-[10px] text-slate-400">
                Frame {frame.frameIndex}
              </span>
              {frame.pid ? (
                <>
                  <span className="text-xs font-semibold text-emerald-300">
                    {frame.pid}
                  </span>
                  <span className="text-[11px] text-emerald-200/80">
                    Page {frame.pageNumber}
                  </span>
                </>
              ) : (
                <span className="text-[11px] text-slate-500">Free</span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
