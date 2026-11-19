"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MessageSquare,
  Github,
  Send,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", topic: "general", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-16 py-6">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Contact & Community
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-400">
          Have questions about the AuraTrace SDK, integration, or self-healing pipeline? Reach out or connect via GitHub.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Contact Form */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">Send a Message</h2>
          <p className="mt-1 text-xs text-slate-400">
            Submit feedback, feature requests, or technical questions to the AuraTrace team.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Thank you for your message!</h3>
              <p className="text-xs text-slate-400">
                We have received your feedback. Our team will review your inquiry.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-3 text-xs text-emerald-400 underline hover:text-emerald-300"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white placeholder-slate-600 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white placeholder-slate-600 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Inquiry Topic</label>
                <select
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="general">General Inquiry</option>
                  <option value="sdk">SDK Integration & Troubleshooting</option>
                  <option value="github">GitHub App & Permissions</option>
                  <option value="research">Academic & Research Collaboration</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="How can we help?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-white placeholder-slate-600 focus:border-red-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-xs font-semibold text-white shadow-md hover:bg-red-500"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>

        {/* Resources & Links */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
            <h2 className="text-xl font-bold text-white">Project Resources</h2>
            <p className="text-xs text-slate-400">
              Access the open repository, issue tracker, and documentation materials.
            </p>

            <div className="space-y-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs transition hover:border-slate-700 hover:text-white"
              >
                <div className="flex items-center gap-3">
                  <Github className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="font-semibold text-white">GitHub Repository</div>
                    <div className="text-[11px] text-slate-500">Source code, issues, and discussions</div>
                  </div>
                </div>
              </a>

              <Link
                href="/docs"
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs transition hover:border-slate-700 hover:text-white"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="h-5 w-5 text-red-400" />
                  <div>
                    <div className="font-semibold text-white">Documentation Portal</div>
                    <div className="text-[11px] text-slate-500">API references and setup guides</div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
