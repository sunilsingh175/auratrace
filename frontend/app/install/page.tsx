"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Download,
  Terminal,
  CheckCircle2,
  Copy,
  Code2,
  PlayCircle,
  FileCheck,
  ArrowRight,
} from "lucide-react";

export default function InstallPage() {
  const [activeTab, setActiveTab] = useState<"python" | "nodejs">("python");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          SDK Installation & Setup
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Get AuraTrace running in your codebase in under two minutes. No account creation required.
        </p>
      </div>

      {/* Language Selector */}
      <div className="flex gap-3 border-b border-slate-800 pb-4">
        <button
          onClick={() => setActiveTab("python")}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition ${
            activeTab === "python"
              ? "bg-red-600 text-white shadow-md shadow-red-600/30"
              : "border border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-900 hover:text-white"
          }`}
        >
          <Code2 className="h-4 w-4" />
          Python SDK
        </button>
        <button
          onClick={() => setActiveTab("nodejs")}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition ${
            activeTab === "nodejs"
              ? "bg-red-600 text-white shadow-md shadow-red-600/30"
              : "border border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-900 hover:text-white"
          }`}
        >
          <Terminal className="h-4 w-4" />
          JavaScript / Node.js SDK
        </button>
      </div>

      {activeTab === "python" ? (
        /* Python SDK Steps */
        <div className="space-y-8">
          {/* Step 1: Install */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Step 1</span>
              <span className="text-xs font-mono text-slate-400">pip / pipenv / poetry</span>
            </div>
            <h2 className="text-lg font-bold text-white">Install the Python SDK</h2>
            <p className="text-xs text-slate-400">
              Install the lightweight client library. Works with standard Python 3.9+ environments.
            </p>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
              <span>pip install auratrace-sdk</span>
              <button
                onClick={() => copyCode("pip install auratrace-sdk", "pip")}
                className="text-slate-400 hover:text-white"
              >
                {copiedId === "pip" ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          {/* Step 2: Initialize */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Step 2</span>
              <span className="text-xs font-mono text-slate-400">main.py / app.py</span>
            </div>
            <h2 className="text-lg font-bold text-white">Initialize in your Application Entrypoint</h2>
            <p className="text-xs text-slate-400">
              Call <code className="text-red-400">auratrace.init()</code> once when starting your app. It automatically creates an anonymous installation UUID.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200 relative">
              <button
                onClick={() => copyCode(`import auratrace\n\n# Initialize AuraTrace in your main application\nauratrace.init(\n    service_name="payment-service",\n    environment="production"\n)`, "py_init")}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                {copiedId === "py_init" ? "Copied!" : "Copy"}
              </button>
              <pre>
{`import auratrace

# Initialize AuraTrace at application startup
auratrace.init(
    service_name="payment-service",
    environment="production"
)

# Continue running your FastAPI, Django, Flask, or script normally`}
              </pre>
            </div>
          </div>

          {/* Step 3: First-Time Verification */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Step 3</span>
              <span className="text-xs font-mono text-slate-400">verification test</span>
            </div>
            <h2 className="text-lg font-bold text-white">First-Time Verification</h2>
            <p className="text-xs text-slate-400">
              Trigger a test exception to verify telemetry capture and local AI doctor diagnosis:
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200 relative">
              <button
                onClick={() => copyCode(`import auratrace\nauratrace.init()\n\ntry:\n    # Deliberate test bug\n    _ = {"id": 101}["user_id"]\nexcept Exception as err:\n    auratrace.capture_exception(err)\n    print("Telemetry captured and sent to AuraTrace backend.")`, "py_test")}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                {copiedId === "py_test" ? "Copied!" : "Copy"}
              </button>
              <pre>
{`import auratrace
auratrace.init()

try:
    # Deliberate KeyError test bug
    _ = {"id": 101}["user_id"]
except Exception as err:
    auratrace.capture_exception(err)
    print("Telemetry captured and sent to AuraTrace backend.")`}
              </pre>
            </div>
          </div>
        </div>
      ) : (
        /* Node.js SDK Steps */
        <div className="space-y-8">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Step 1</span>
              <span className="text-xs font-mono text-slate-400">npm / pnpm / yarn</span>
            </div>
            <h2 className="text-lg font-bold text-white">Install the JavaScript / TypeScript SDK</h2>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
              <span>npm install @auratrace/sdk</span>
              <button
                onClick={() => copyCode("npm install @auratrace/sdk", "npm")}
                className="text-slate-400 hover:text-white"
              >
                {copiedId === "npm" ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-400">Step 2</span>
              <span className="text-xs font-mono text-slate-400">index.ts / server.js</span>
            </div>
            <h2 className="text-lg font-bold text-white">Initialize in Express / Fastify / Next.js</h2>
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
              <pre>
{`import * as AuraTrace from "@auratrace/sdk";

AuraTrace.init({
  serviceName: "web-checkout-api",
  environment: "production",
});`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Next Step Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-6 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">Next: Connect your GitHub Repository</h3>
          <p className="mt-1 text-xs text-slate-400">
            Authorize repository access to enable automatic Pull Request generation and code repair.
          </p>
        </div>
        <Link
          href="/github"
          className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
        >
          <span>GitHub Setup Guide</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
