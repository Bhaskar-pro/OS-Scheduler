import React, { useState } from "react";
import { motion } from "framer-motion";
import CPUScheduler from "./pages/CPUScheduler.jsx";
import MemoryManagement from "./pages/MemoryManagement.jsx";
import DeadlockDetection from "./pages/DeadlockDetection.jsx";

const TABS = [
  { id: "cpu", label: "CPU Scheduling" },
  { id: "memory", label: "Memory Management" },
  { id: "deadlock", label: "Deadlock Detection" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("cpu");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              OS Simulator
            </h1>
            <p className="text-sm text-slate-400">
              Interactive visualization of CPU Scheduling, Memory Management & Deadlock Detection
            </p>
          </div>
          <nav className="flex gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 text-sm rounded-full border border-slate-700/60 transition ${
                  activeTab === tab.id
                    ? "bg-slate-100 text-slate-900"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="tab-pill"
                    className="absolute inset-0 rounded-full bg-slate-100"
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === "cpu" && <CPUScheduler />}
          {activeTab === "memory" && <MemoryManagement />}
          {activeTab === "deadlock" && <DeadlockDetection />}
        </motion.div>
      </main>
    </div>
  );
}
