"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Server,
  EyeOff,
  CheckCircle2,
  AlertOctagon,
  FileCode,
  ArrowRight,
} from "lucide-react";

export default function SecurityPage() {
  const pillars = [
    {
      icon: Lock,
      title: "Repository Access Security",
      description:
        "GitHub access tokens or GitHub App installations are strictly scoped. AuraTrace only touches branches it creates (auratrace/fix-*) and does not hold persistent clone access to entire customer codebases.",
    },
    {
      icon: Server,
      title: "Isolated Patch Sandboxing",
      description:
        "All AI-generated code patches are validated inside ephemeral Docker sandbox containers. Network access is blocked during patch execution to prevent SSRF and unauthorized egress.",
    },
    {
      icon: AlertOctagon,
      title: "AST Safety & Forbidden Pattern Filter",
      description:
        "Before any patch can be tested or proposed, a strict AST parser inspects the diff. Any attempt to introduce eval(), exec(), os.system(), raw subprocess commands, or hardcoded tokens is blocked instantly.",
    },
    {
      icon: EyeOff,
      title: "Zero Personal Data Collection",
      description:
        "SDK installation IDs are randomized UUIDs (inst_xxxx). AuraTrace collects zero end-user personally identifiable information (PII), database credentials, or secret keys.",
    },
  ];

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Security & Safety Gates
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Autonomous bug repair requires unwavering trust. Learn how AuraTrace isolates patches, sanitizes telemetry, and enforces safety boundaries.
        </p>
      </div>

      {/* Security Pillars Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 transition hover:border-slate-700"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-white">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* Safety Gate Inspection Spec */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
        <h2 className="text-xl font-bold text-white">How the Safety Gate Rejects Dangerous Code</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          The <code className="text-red-400">patch_validator.py</code> engine checks every LLM-synthesized change. If a patch attempts to introduce any of the following patterns, it is rejected immediately:
        </p>

        <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs text-slate-300">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="text-red-400 font-bold">BLOCKED:</span> Dynamic Code Execution
            <p className="text-[11px] text-slate-500 mt-1">eval(), exec(), compile() calls</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="text-red-400 font-bold">BLOCKED:</span> Shell Command Execution
            <p className="text-[11px] text-slate-500 mt-1">os.system(), subprocess.Popen(..., shell=True)</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="text-red-400 font-bold">BLOCKED:</span> File System Destruction
            <p className="text-[11px] text-slate-500 mt-1">shutil.rmtree(), os.remove() on root/system dirs</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
            <span className="text-red-400 font-bold">BLOCKED:</span> Credential Leaks
            <p className="text-[11px] text-slate-500 mt-1">Hardcoded API keys, bearer tokens, private keys</p>
          </div>
        </div>
      </section>
    </div>
  );
}
