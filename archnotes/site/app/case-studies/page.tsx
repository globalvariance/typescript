import Link from 'next/link';
import { listCaseStudies } from '../../lib/content';

export const metadata = { title: 'Case Studies — NexusWorks Playbook' };

export default function CaseStudiesIndexPage() {
  const caseStudies = listCaseStudies();

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold">All Case Studies</h1>
      <ul className="space-y-4">
        {caseStudies.map((cs) => (
          <li key={cs.slug} className="rounded-lg border border-slate-200 p-5 dark:border-slate-800">
            <Link href={`/case-studies/${cs.slug}`} className="font-display text-xl font-semibold text-forge-teal">
              {cs.title}
            </Link>
            {cs.summary && <p className="mt-2 text-slate-600 dark:text-slate-400">{cs.summary}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
