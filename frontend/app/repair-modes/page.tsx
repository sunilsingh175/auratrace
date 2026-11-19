"use client";

import React from "react";
import Link from "next/link";
import {
  Wrench,
  GitPullRequest,
  Bell,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ArrowRight,
} from "lucide-react";

export default function RepairModesPage() {
  const modes = [
    {
      id: "pull_request",
      title: "Automatic PR",
      badge: "Recommended",
      badgeColor: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
      description:
        "AuraTrace detects the bug, synthesizes a patch, executes sandbox tests, and automatically opens a well-documented GitHub Pull Request. You review the diff and merge when ready.",
      workflow: "Detect → Analyse → Fix → Test → Open GitHub PR → Developer Reviews & Merges",
      points: [
        "Human-in-the-loop governance for production systems",
        "Includes full root-cause analysis in PR description",
        "Attaches sandbox test execution evidence",
        "Zero disruption to existing CI/CD pipelines",
      ],
    },
    {
      id: "autonomous",
      title: "Autonomous Repair",
      badge: "Full Automation",
      badgeColor: "border-red-500/30 bg-red-500/10 text-red-400",
      description:
        "Full end-to-end self-healing. AuraTrace detects the failure, validates the patch in sandbox isolation, pushes the fix to the target branch, triggers deployment, and conducts post-deploy canary health verification.",
      workflow: "Detect → Analyse → Fix → Test → PR → Authorized Auto-Merge → Deployment",
      points: [
        "Immediate resolution for high-impact runtime incidents",
        "Strict AST and security gate inspection prior to merge",
        "Requires explicit repository authorization policy",
        "Canary health check with automatic rollback safeguard",
      ],
    },
    {
      id: "notification_only",
      title: "Notification Only",
      badge: "Zero Git Access",
      badgeColor: "border-amber-500/30 bg-amber-500/10 text-amber-400",
      description:
        "AuraTrace captures anomalies and produces root-cause diagnoses and suggested unified diffs, but makes zero changes to your repository. Alerts are delivered via Slack, email, or CLI Doctor.",
      workflow: "Detect → Analyse → Generate Suggested Fix → Notify Developer",
      points: [
        "Ideal for air-gapped or proprietary security setups",
        "No GitHub access tokens or app permissions required",
        "Developers manually copy-paste or apply patches",
        "Full diagnostic insights without any write risk",
      ],
    },
  ];

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Three Repair Modes
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Every engineering team has different risk tolerances. Choose between fully autonomous healing, developer-reviewed Pull Requests, or read-only diagnostic alerts.
        </p>
      </div>

      {/* Mode Cards */}
      <div className="grid gap-8 lg:grid-cols-3">
        {modes.map((mode) => (
          <div
            key={mode.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-slate-700 hover:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${mode.badgeColor}`}>
                  {mode.badge}
                </span>
                <span className="font-mono text-xs text-slate-500">{mode.id}</span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">{mode.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{mode.description}</p>

              {/* Workflow pill */}
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] text-red-400">
                {mode.workflow}
              </div>

              {/* Bullet list */}
              <ul className="mt-5 space-y-2 text-xs text-slate-300">
                {mode.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Table */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white">Permissions & Workflow Comparison</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-semibold">Capability</th>
                <th className="py-2 pr-4 font-semibold">Autonomous Repair</th>
                <th className="py-2 pr-4 font-semibold">Automatic PR</th>
                <th className="py-2 font-semibold">Notification Only</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">GitHub Access Token Required</td>
                <td className="py-3 pr-4 text-red-400">Yes (Write)</td>
                <td className="py-3 pr-4 text-emerald-400">Yes (PR only)</td>
                <td className="py-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Sandbox AST Safety Gate</td>
                <td className="py-3 pr-4 text-red-400">Enforced</td>
                <td className="py-3 pr-4 text-emerald-400">Enforced</td>
                <td className="py-3 text-slate-400">Simulated</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Modifies Repository Code</td>
                <td className="py-3 pr-4 text-red-400">Yes (Auto-merged)</td>
                <td className="py-3 pr-4 text-emerald-400">No (Branch only)</td>
                <td className="py-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-semibold text-white">Developer Review Required</td>
                <td className="py-3 pr-4 text-slate-400">No (Post-deploy alert)</td>
                <td className="py-3 pr-4 text-emerald-400">Yes (Before merge)</td>
                <td className="py-3 text-slate-400">Yes (Manual fix)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
