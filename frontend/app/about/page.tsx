"use client";

import React from "react";
import Link from "next/link";
import {
  Info,
  Target,
  Layers,
  Code2,
  Cpu,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function AboutPage() {
  const techStack = [
    { category: "SDK Clients", tech: "Python (3.9+), Node.js / TypeScript, Express, Fastify, FastAPI" },
    { category: "Backend Ingestion", tech: "FastAPI, Python 3.12, Redis Streams, PostgreSQL, Pydantic" },
    { category: "Anomaly & Diagnostics", tech: "Isolation Forest (scikit-learn), ChromaDB Vector RAG, Google Gemini / LLMs" },
    { category: "Repair & Validation", tech: "Git CLI, Python AST parser, Docker ephemeral test containers, GitHub REST API" },
    { category: "Developer Portal", tech: "Next.js 14, React 18, TypeScript, Tailwind CSS, Lucide Icons" },
  ];

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          About AuraTrace
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          AuraTrace is an autonomous AI bug-repair SDK built to eliminate manual debugging fatigue for modern engineering teams.
        </p>
      </div>

      {/* Vision & Problem Statement */}
      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-red-400 font-semibold text-sm">
            <Target className="h-4 w-4" />
            <span>Problem Statement</span>
          </div>
          <h2 className="text-xl font-bold text-white">Monitoring is broken by noise and manual triage</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Conventional APMs and observability tools alert developers when things break, but dump raw stack traces into complex dashboards. Developers spend hours deciphering crashes, reproducing issues locally, and writing boilerplate patches.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
            <Sparkles className="h-4 w-4" />
            <span>The AuraTrace Vision</span>
          </div>
          <h2 className="text-xl font-bold text-white">From passive monitoring to active self-healing</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            AuraTrace transforms telemetry into autonomous action. Instead of forcing developers to stare at charts, our backend isolates the anomaly, identifies the root cause, writes a surgical unified diff, validates it in a sandbox, and opens a GitHub Pull Request automatically.
          </p>
        </div>
      </div>

      {/* Technology Stack Table */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white">Technology Stack</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-semibold">Layer</th>
                <th className="py-2 font-semibold">Technologies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              {techStack.map((item) => (
                <tr key={item.category}>
                  <td className="py-3 pr-4 font-semibold text-white font-sans">{item.category}</td>
                  <td className="py-3 text-slate-400">{item.tech}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Future Scope */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
        <h2 className="text-xl font-bold text-white">Future Scope & Research Roadmap</h2>
        <div className="grid gap-4 md:grid-cols-3 text-xs text-slate-400">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="font-semibold text-white">Multi-File Cross-Repo Patches</h3>
            <p className="mt-1 leading-relaxed">Expanding single-file surgical diffs to multi-repository microservice contract repair.</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="font-semibold text-white">Predictive Crash Prevention</h3>
            <p className="mt-1 leading-relaxed">Catching memory leaks and latency regressions before exceptions occur in production.</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <h3 className="font-semibold text-white">Formal Verification Gates</h3>
            <p className="mt-1 leading-relaxed">Adding SMT/SAT solver verification to guarantee that generated patches preserve invariants.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
