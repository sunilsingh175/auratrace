import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'AuraTrace | Automatic AI Bug-Fixing SDK',
  description:
    'Install once. Monitor continuously. Repair automatically. Zero-registration background AI self-healing SDK for modern applications.',
};

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Features' },
  { href: '/docs', label: 'Documentation' },
  { href: '/install', label: 'Installation' },
  { href: '/github', label: 'GitHub Integration' },
  { href: '/repair-modes', label: 'Repair Modes' },
  { href: '/security', label: 'Security' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-red-500/20 selection:text-red-400">
        {/* Navigation Bar */}
        <nav className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Top row: Logo + Brand + Install Button always visible on top */}
            <div className="flex h-16 items-center justify-between gap-4">
              <Link href="/" className="flex items-center gap-3 group" aria-label="AuraTrace Home">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 p-1.5 shadow-md shadow-red-500/10 group-hover:border-red-500/40 transition">
                  <Image
                    src="/logo-icon.svg"
                    alt="AuraTrace Shield Logo"
                    width={36}
                    height={36}
                    className="h-full w-full object-contain"
                    priority
                  />
                </div>
                <div>
                  <span className="block text-base font-bold tracking-tight text-white group-hover:text-red-400 transition">
                    AuraTrace
                  </span>
                  <span className="block text-[10px] font-semibold tracking-wider text-red-500 uppercase">
                    SDK PLATFORM
                  </span>
                </div>
              </Link>

              {/* Top CTA Button */}
              <div className="flex items-center gap-3">
                <Link
                  href="/install"
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-red-600/30 hover:bg-red-500 transition-colors"
                >
                  Install SDK
                </Link>
              </div>
            </div>

            {/* Bottom row: Clean text-only Nav links with no icons or emojis */}
            <div className="flex items-center gap-1 overflow-x-auto pb-2.5 pt-0.5 scrollbar-none text-slate-300">
              {navItems.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-900 hover:text-white"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="mt-20 border-t border-slate-800/80 bg-slate-950/60 py-12 text-slate-400">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Product</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li><Link href="/features" className="hover:text-white">Features</Link></li>
                  <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
                  <li><Link href="/repair-modes" className="hover:text-white">Repair Modes</Link></li>
                  <li><Link href="/security" className="hover:text-white">Security Architecture</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Developers</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li><Link href="/install" className="hover:text-white">SDK Installation</Link></li>
                  <li><Link href="/docs" className="hover:text-white">Documentation</Link></li>
                  <li><Link href="/github" className="hover:text-white">GitHub Integration</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">AuraTrace</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li><Link href="/about" className="hover:text-white">About the Project</Link></li>
                  <li><Link href="/contact" className="hover:text-white">Contact & Support</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-200">Autonomous Self-Healing</h3>
                <p className="mt-3 text-xs leading-5 text-slate-400">
                  Zero-registration background telemetry and automated patch validation. No monitoring dashboard required.
                </p>
              </div>
            </div>
            <div className="mt-8 border-t border-slate-800/60 pt-6 text-center text-xs text-slate-400">
              © {new Date().getFullYear()} AuraTrace SDK Platform. All rights reserved.
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
