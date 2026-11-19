"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Bug,
  BrainCircuit,
  Wrench,
  ShieldCheck,
  GitPullRequest,
  Terminal,
  Activity,
  Zap,
  Layers,
  ArrowRight,
} from "lucide-react";

export default function FeaturesPage() {
  const features = [
    {
      icon: Bug,
      title: "Automatic Bug Detection",
      badge: "In-App Monitoring",
      description:
        "Hooks automatically into runtime error channels (sys.excepthook, Express error middleware, ASGI/WSGI handlers). Captures unhandled exceptions, stack frames, and environment context without manual logging.",
    },
    {
      icon: BrainCircuit,
      title: "AI-Powered Diagnosis",
      badge: "Isolation Forest + RAG",
      description:
        "Layer 1 Machine Learning isolates genuine anomalies from ambient noise. Layer 2 vector search finds matching historical fixes, while Gemini/LLMs infer the root cause from runtime traces and surrounding code context.",
    },
    {
      icon: Wrench,
      title: "Code Fix Generation",
      badge: "Unified Git Diffs",
      description:
        "The diagnostic engine generates clean, surgical unified diff patches rather than broad rewrites. It corrects boundary errors, null pointer checks, invalid lookups, and unhandled data validations directly.",
    },
    {
      icon: ShieldCheck,
      title: "Automated Testing & Safety Gates",
      badge: "Isolated Sandboxes",
      description:
        "Every generated patch is evaluated in an isolated execution sandbox. AuraTrace enforces strict AST syntax verification, rejects forbidden patterns (eval, system calls, credential leaks), and executes test suites.",
    },
    {
      icon: GitPullRequest,
      title: "GitHub Integration",
      badge: "Branching & PR Automation",
      description:
        "Connect your repository via the official AuraTrace GitHub App or directly through the terminal CLI. Automatically opens well-documented Pull Requests with test results or auto-merges based on your selected policy.",
    },
    {
      icon: Activity,
      title: "Verifiable Adoption Analytics",
      badge: "Public Metrics",
      description:
        "AuraTrace tracks real-time anonymized adoption metrics: total SDK installations, active installations, errors analyzed, and verified repairs. Clean distinction between installations and end users.",
    },
  ];

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Features Built for Developer Autonomy
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-400">
          AuraTrace eliminates manual debugging triage. Discover how detection, diagnosis, patch generation, and GitHub automation collaborate behind the scenes.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="group relative flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition-all hover:border-slate-700 hover:bg-slate-900/90"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400 transition-colors group-hover:bg-red-500/20 group-hover:text-red-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-800 bg-slate-950 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Workflow highlights banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 p-8 sm:p-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl font-bold text-white">How it connects to your application</h2>
            <p className="mt-2 max-w-xl text-sm text-slate-400">
              Install the SDK with one line of code. All error analysis and repair workloads execute remotely on AuraTrace backend workers so your application runtime maintains peak latency.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/install"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              <span>Install SDK</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/repair-modes"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
            >
              Explore Repair Modes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
