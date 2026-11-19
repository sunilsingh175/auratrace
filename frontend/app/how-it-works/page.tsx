"use client";

import React from "react";
import Link from "next/link";
import {
  Workflow,
  Download,
  GitBranch,
  Settings,
  Activity,
  Server,
  BrainCircuit,
  Wrench,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ArrowDown,
  ArrowRight,
} from "lucide-react";

export default function HowItWorksPage() {
  const steps = [
    {
      num: 1,
      title: "SDK Installation",
      desc: "Developer installs AuraTrace SDK using pip or npm and initializes it in their application.",
      icon: Download,
    },
    {
      num: 2,
      title: "GitHub Authorization",
      desc: "Developer connects their GitHub account through the official AuraTrace GitHub App or terminal CLI and selects target repositories.",
      icon: GitBranch,
    },
    {
      num: 3,
      title: "Select Repair Mode",
      desc: "Developer chooses Autonomous Repair, Automatic PR, or Notification Only based on their operational workflow.",
      icon: Settings,
    },
    {
      num: 4,
      title: "Application Monitoring",
      desc: "Developer runs application normally. SDK captures supported exceptions, API failures, database errors, and runtime context in the background.",
      icon: Activity,
    },
    {
      num: 5,
      title: "Telemetry Ingestion",
      desc: "SDK sends telemetry to AuraTrace backend. FastAPI validates headers (X-Installation-Id) and enqueues events into Redis.",
      icon: Server,
    },
    {
      num: 6,
      title: "Anomaly Detection",
      desc: "Isolation Forest machine learning models analyze incoming telemetry and identify unusual or severe application anomalies.",
      icon: BrainCircuit,
    },
    {
      num: 7,
      title: "AI Diagnosis",
      desc: "AI analyses the error, surrounding source code, and historical fixes using ChromaDB Vector RAG and LLM inference.",
      icon: BrainCircuit,
    },
    {
      num: 8,
      title: "Code Fix Generation",
      desc: "The diagnostic engine generates a surgical, minimal unified Git diff to repair the culprit function.",
      icon: Wrench,
    },
    {
      num: 9,
      title: "Patch Validation",
      desc: "AuraTrace validates the patch inside an isolated sandbox using AST security filters and relevant test executions.",
      icon: ShieldCheck,
    },
    {
      num: 10,
      title: "Automated Repair",
      desc: "Based on the selected mode, AuraTrace creates a GitHub Pull Request, executes an authorized merge, or delivers a diagnostic notification.",
      icon: CheckCircle2,
    },
    {
      num: 11,
      title: "Final Health Check",
      desc: "After deployment, AuraTrace checks application telemetry to ensure stability, with automated rollback guards if anomalies re-spike.",
      icon: RefreshCw,
    },
  ];

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          How the Pipeline Works
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          From SDK install to automated bug repair in 11 continuous steps. The website is purely documentation; monitoring and repair happen entirely in the background.
        </p>
      </div>

      {/* 11 Steps Flow */}
      <div className="space-y-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={step.num}>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-slate-700 hover:bg-slate-900">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 font-mono text-xs font-bold text-red-400">
                  {step.num}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-slate-400" />
                    <h2 className="text-base font-semibold text-white">{step.title}</h2>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.desc}</p>
                </div>
              </div>

              {idx < steps.length - 1 && (
                <div className="flex justify-center py-2 text-slate-700">
                  <ArrowDown className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Three Outcomes Summary Box */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 space-y-6">
        <h2 className="text-xl font-bold text-white">Three Possible Repair Outcomes</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="text-xs font-mono font-bold text-red-400 uppercase">1. Autonomous Repair</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Automatic workflow: Detect → Analyse → Fix → Test → PR → Authorized Merge → Deployment
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="text-xs font-mono font-bold text-rose-400 uppercase">2. Automatic PR</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Developer approval: Detect → Analyse → Fix → Test → Create PR → Developer Reviews & Merges
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="text-xs font-mono font-bold text-amber-400 uppercase">3. Notification Only</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              No repo changes: Detect → Analyse → Generate Suggested Fix → Notify Developer
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
