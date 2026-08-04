import Link from 'next/link';
import { listCaseStudies } from '../lib/content';

export default function HomePage() {
  const caseStudies = listCaseStudies();

  return (
    <div>
      <section className="mb-12">
        <h1 className="font-display text-4xl font-bold tracking-tight">
          Modern System Design <span className="text-forge-teal">Playbook</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
          Interview-ready case studies, capacity worksheets, and decision
          matrices — documentation excellence over code dumps. Every case
          study ships explicit capacity math, a Mermaid architecture diagram,
          and named trade-offs against rejected alternatives.
        </p>
        <div className="mt-6 flex gap-4">
          <Link
            href="/case-studies"
            className="rounded-md bg-forge-teal px-5 py-2.5 font-semibold text-white hover:bg-teal-800"
          >
            Browse Case Studies
          </Link>
          <a
            href="https://github.com/nexusworks/archnotes"
            className="rounded-md border border-forge-teal px-5 py-2.5 font-semibold text-forge-teal hover:bg-teal-50"
          >
            View on GitHub
          </a>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-bold">Featured Case Studies</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {caseStudies.map((cs) => (
            <Link
              key={cs.slug}
              href={`/case-studies/${cs.slug}`}
              className="rounded-lg border border-slate-200 p-5 transition hover:border-forge-teal hover:shadow-md dark:border-slate-800"
            >
              <h3 className="font-display text-lg font-semibold">{cs.title}</h3>
              {cs.summary && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{cs.summary}</p>}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
