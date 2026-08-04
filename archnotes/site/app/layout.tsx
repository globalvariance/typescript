import type { Metadata } from 'next';
import Link from 'next/link';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'NexusWorks System Design Playbook',
  description:
    'Curated system design case studies, ADRs, and decision frameworks — documentation excellence for interview prep and real design docs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-slate-200 dark:border-slate-800">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="font-display text-lg font-bold text-forge-teal">
              NexusWorks <span className="text-forge-amber">Playbook</span>
            </Link>
            <div className="flex gap-6 text-sm font-medium">
              <Link href="/case-studies">Case Studies</Link>
              <a href="https://github.com/nexusworks/archnotes" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-6 py-10 text-sm text-slate-500">
          Apache-2.0 © NexusWorks Contributors — part of the{' '}
          <a href="https://github.com/nexusworks" className="text-forge-teal">
            NexusWorks
          </a>{' '}
          portfolio.
        </footer>
      </body>
    </html>
  );
}
