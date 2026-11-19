"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  GitPullRequest,
  CheckCircle2,
  Copy,
  Terminal,
  Zap,
  Layers,
  Bug,
  RefreshCw,
} from "lucide-react";

export default function HomePage() {
  const [copied, setCopied] = useState(false);

  const copyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-24 py-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900/80 to-slate-950 p-8 sm:p-14 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-white">
          Install. Detect. Analyse.{" "}
          <span className="bg-gradient-to-r from-red-400 via-rose-500 to-amber-400 bg-clip-text text-transparent">
            Repair.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-400">
          AuraTrace is an automatic bug-repair SDK for developers. No mandatory registration, no monitoring dashboard to configure.
          Install the SDK, connect GitHub, and let the backend diagnose and repair bugs in the background.
        </p>

        {/* Quickstart Code Box */}
        <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-slate-800 bg-slate-950 p-4 text-left shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <span className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-red-400" />
              terminal installation
            </span>
            <button
              onClick={() => copyCommand("pip install auratrace-sdk")}
              className="flex items-center gap-1 rounded px-2 py-0.5 text-xs text-slate-400 hover:text-white"
            >
              <Copy className="h-3 w-3" />
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="pt-3 font-mono text-xs text-slate-200">
            <span className="text-red-400">$</span> pip install auratrace-sdk<br />
            <span className="text-slate-500"># or: npm install @auratrace/sdk</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/install"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition hover:bg-red-500"
          >
            <span>Install SDK</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 hover:text-white"
          >
            <span>How It Works Overview</span>
          </Link>
        </div>
      </section>

      {/* Main Features & Benefits Grid */}
      <section className="space-y-10">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-red-400">Capabilities</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Everything Happens Behind the Scenes
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400">
            Traditional tools force you to monitor dashboards and manually interpret stack traces. AuraTrace detects failures, validates patches in isolated sandboxes, and delivers automated Pull Requests.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-slate-700">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Zero Dashboard Overhead</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              No account creation, project onboarding forms, or dashboard setup. The SDK self-generates an anonymous installation identifier upon initialization.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-slate-700">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <Cpu className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">AI Root Cause & Patching</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Uses Isolation Forest for anomaly detection, RAG for historical fix matching, and LLMs to synthesize targeted unified diff patches.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-slate-700">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Sandbox Safety Gate</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Every patch undergoes AST safety verification, forbidden pattern blocking, and isolated unit test execution before any GitHub action occurs.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Outcome Modes Overview */}
      <section className="rounded-3xl border border-slate-800 bg-slate-900/40 p-8 sm:p-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-red-400">Repair Outcomes</span>
            <h2 className="mt-1 text-2xl font-bold text-white">Flexible Developer Control</h2>
            <p className="mt-2 text-sm text-slate-400">
              Choose the degree of automation that matches your team's workflow.
            </p>
          </div>
          <Link
            href="/repair-modes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300"
          >
            Compare Repair Modes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <div className="text-xs font-mono font-bold text-red-400 uppercase">1. Autonomous Repair</div>
            <p className="mt-2 text-xs text-slate-300">
              Detect → Analyse → Fix → Test → PR → Auto-Merge → Deployment. Fully automated workflow for rapid hotfixes.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <div className="text-xs font-mono font-bold text-rose-400 uppercase">2. Automatic PR (Recommended)</div>
            <p className="mt-2 text-xs text-slate-300">
              Detect → Analyse → Fix → Test → Create PR → Developer reviews and merges with complete test evidence.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <div className="text-xs font-mono font-bold text-amber-400 uppercase">3. Notification Only</div>
            <p className="mt-2 text-xs text-slate-300">
              Detect → Analyse → Generate Suggested Fix → Notify Developer. No repository access or code modifications.
            </p>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-950 p-8 text-center sm:p-12">
        <h2 className="text-2xl font-bold text-white sm:text-3xl">
          Ready to let your application repair its own bugs?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400">
          Get started in under two minutes. Install the SDK into your Python or Node.js codebase.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/install"
            className="rounded-xl bg-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-red-500"
          >
            Get Started
          </Link>
          <Link
            href="/docs"
            className="rounded-xl border border-slate-700 bg-slate-900 px-6 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            Read Documentation
          </Link>
        </div>
      </section>
    </div>
  );
}
