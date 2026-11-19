"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GitBranch,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  ArrowRight,
} from "lucide-react";

export default function GitHubIntegrationPage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          GitHub Integration
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Connect your GitHub repositories securely to enable automatic bug repair and Pull Request creation. Zero dashboard registration required.
        </p>
      </div>

      {/* Two Ways to Authorize */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Method 1: Terminal CLI Setup */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Method 1 (Fastest)</span>
              <Terminal className="h-4 w-4 text-slate-400" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-white">Interactive Terminal CLI</h2>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Run the setup command from your project folder. The CLI links your anonymous installation UUID to your GitHub repository and asks whether you want PRs, full auto-merge, or notification only.
            </p>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200 space-y-2">
              <div className="flex justify-between items-center text-slate-400 pb-1 border-b border-slate-800">
                <span>terminal</span>
                <button
                  onClick={() => copyText("python -m auratrace.setup", "cli")}
                  className="hover:text-white"
                >
                  {copiedId === "cli" ? "Copied!" : "Copy"}
                </button>
              </div>
              <div className="text-red-400">$ python -m auratrace.setup</div>
              <div className="text-slate-400 text-[11px]">
                Choose option: [1] Automatic PR (default)<br />
                Enter GitHub repository: owner/repo<br />
                Enter access token: ghp_xxxx
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>Config saved locally at <code className="text-red-400">.auratrace/installation_id</code></span>
          </div>
        </div>

        {/* Method 2: Official GitHub App */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Method 2 (Recommended for Teams)</span>
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-white">Official AuraTrace GitHub App</h2>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Install the AuraTrace GitHub App on your organization or personal account. Select only specific repositories you want AuraTrace to monitor.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-red-400 font-bold">•</span>
                <span>Granular permission scoping (no broad read/write access)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-400 font-bold">•</span>
                <span>Select single or multiple repositories</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-400 font-bold">•</span>
                <span>Revoke repository access instantly from GitHub settings</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-center">
            <div className="text-xs font-semibold text-white">AuraTrace GitHub App</div>
            <p className="text-[11px] text-slate-400 mt-1">Scoped to <code className="text-slate-300">pull_requests:write</code> and <code className="text-slate-300">contents:write</code></p>
          </div>
        </div>
      </div>

      {/* Repository Permissions Breakdown */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-white">Repository Permissions Explained</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-4 font-semibold">Permission</th>
                <th className="py-2 pr-4 font-semibold">Access Level</th>
                <th className="py-2 font-semibold">Why AuraTrace Needs It</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
              <tr>
                <td className="py-3 pr-4 text-red-400">contents</td>
                <td className="py-3 pr-4 text-slate-400">Read & Write (Branches only)</td>
                <td className="py-3 font-sans">
                  To checkout the culprit code snippet, validate the sandbox patch, and push the repair branch (<code className="text-slate-200">auratrace/fix-*</code>).
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 text-red-400">pull_requests</td>
                <td className="py-3 pr-4 text-slate-400">Read & Write</td>
                <td className="py-3 font-sans">
                  To open Pull Requests with full diagnostic summaries, root-cause explanations, and validation test evidence.
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 text-red-400">checks / actions</td>
                <td className="py-3 pr-4 text-slate-400">Read only</td>
                <td className="py-3 font-sans">
                  To verify that your existing CI/CD test workflows pass successfully before recommending merge.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
