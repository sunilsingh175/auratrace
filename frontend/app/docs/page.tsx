"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Code2,
  Terminal,
  Settings,
  HelpCircle,
  AlertTriangle,
  Copy,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
} from "lucide-react";

export default function DocsPage() {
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
          SDK Documentation & API Reference
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Everything you need to integrate, customize, and troubleshoot the AuraTrace automatic bug-repair SDK in Python and Node.js.
        </p>
      </div>

      {/* Quick Navigation Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Python SDK Guide", href: "/install", desc: "pip install, init(), exception hooks" },
          { title: "GitHub Setup", href: "/github", desc: "GitHub App connection & permissions" },
          { title: "Repair Modes", href: "/repair-modes", desc: "Autonomous, PR, and Notification" },
          { title: "Security Model", href: "/security", desc: "AST sandbox & credential protection" },
        ].map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-slate-700 hover:bg-slate-900"
          >
            <div>
              <div className="text-sm font-semibold text-white">{item.title}</div>
              <div className="mt-1 text-xs text-slate-400">{item.desc}</div>
            </div>
            <div className="mt-3 flex items-center text-[11px] font-medium text-red-400">
              Read Guide <ChevronRight className="h-3 w-3 ml-0.5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Section 1: Python SDK Reference */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <Code2 className="h-5 w-5 text-red-400" />
          <h2 className="text-xl font-bold text-white">Python SDK Reference</h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-6">
          <div>
            <h3 className="text-base font-semibold text-white">auratrace.init()</h3>
            <p className="mt-1 text-sm text-slate-400">
              Initializes the AuraTrace client and installs the global exception hook. Generates or loads the local anonymous installation ID.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Parameter</th>
                  <th className="py-2 pr-4 font-semibold">Type</th>
                  <th className="py-2 pr-4 font-semibold">Default</th>
                  <th className="py-2 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                <tr>
                  <td className="py-2.5 pr-4 text-red-400">endpoint</td>
                  <td className="py-2.5 pr-4 text-slate-400">str | None</td>
                  <td className="py-2.5 pr-4">http://localhost:8000</td>
                  <td className="py-2.5 font-sans">AuraTrace Ingestion backend URL (or AURATRACE_ENDPOINT env).</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-red-400">service_name</td>
                  <td className="py-2.5 pr-4 text-slate-400">str | None</td>
                  <td className="py-2.5 pr-4">"python-service"</td>
                  <td className="py-2.5 font-sans">Application service identifier for multi-service environments.</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-red-400">environment</td>
                  <td className="py-2.5 pr-4 text-slate-400">str | None</td>
                  <td className="py-2.5 pr-4">"production"</td>
                  <td className="py-2.5 font-sans">Deployment environment (production, staging, development).</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-red-400">install_global_hook</td>
                  <td className="py-2.5 pr-4 text-slate-400">bool</td>
                  <td className="py-2.5 pr-4">True</td>
                  <td className="py-2.5 font-sans">Automatically attaches sys.excepthook to intercept unhandled crashes.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="text-xs font-mono text-slate-400 mb-2"># Basic Initialization Example</div>
            <pre className="font-mono text-xs text-slate-200">
{`import auratrace

# Initialize with zero registration
auratrace.init(service_name="payment-api", environment="production")

# All unhandled exceptions in the application are automatically
# intercepted, diagnosed, and repaired in the backend.`}
            </pre>
          </div>
        </div>
      </section>

      {/* Section 2: Terminal CLI Setup */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <Terminal className="h-5 w-5 text-red-400" />
          <h2 className="text-xl font-bold text-white">CLI Setup Tool (Zero Dashboard Login)</h2>
        </div>

        <p className="text-sm text-slate-400">
          Developers configure their GitHub repository and preferred repair mode directly in the terminal:
        </p>

        <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 font-mono text-xs text-slate-300 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-slate-400">terminal command</span>
            <button
              onClick={() => copyText("python -m auratrace.setup", "cli")}
              className="text-slate-400 hover:text-white"
            >
              {copiedId === "cli" ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="text-red-400">$ python -m auratrace.setup</div>
          <div className="text-slate-400">
            ====================================================================<br />
            AuraTrace Developer Setup — Automatic AI Bug-Fixing SDK<br />
            ====================================================================<br />
            • Anonymous Installation ID : inst_8164d9f57c984fef<br />
            • Ingestion Endpoint         : http://localhost:8000<br />
            <br />
            How do you want AuraTrace to handle bugs?<br />
            &nbsp;&nbsp;[1] Automatic PR (Recommended) — detects, fixes, tests, opens PR<br />
            &nbsp;&nbsp;[2] Autonomous Repair — detects, fixes, tests, auto-merges & deploys<br />
            &nbsp;&nbsp;[3] Notification Only — diagnoses & alerts with NO GitHub changes<br />
          </div>
        </div>
      </section>

      {/* Section 3: Troubleshooting & FAQ */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
          <HelpCircle className="h-5 w-5 text-red-400" />
          <h2 className="text-xl font-bold text-white">Frequently Asked Questions & Troubleshooting</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-semibold text-white">Does AuraTrace modify running application code?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              No. AuraTrace never alters in-memory processes directly. All code fixes are created in authorized Git branches, validated in isolated sandboxes, and merged through GitHub Pull Requests or automated deployments according to your chosen mode.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-semibold text-white">Where is my installation ID stored?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              The SDK creates a local directory at <code className="text-red-400">.auratrace/installation_id</code>. This anonymous UUID ensures you do not need to register an account or create dashboard credentials.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-semibold text-white">What if the AI patch breaks existing tests?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              AuraTrace runs candidate patches against your test suite in an isolated Docker sandbox. If tests fail or the AST safety validator flags dangerous patterns, the patch is blocked and a diagnostic alert is sent instead.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
            <h3 className="text-sm font-semibold text-white">How does adoption tracking protect privacy?</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Adoption metrics count aggregate installation IDs and error totals. No personally identifiable information, proprietary source code, or end-user data is collected or exposed publicly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
