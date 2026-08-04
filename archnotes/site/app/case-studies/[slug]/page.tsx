import { notFound } from 'next/navigation';
import { getCaseStudy, listCaseStudies } from '../../../lib/content';

export function generateStaticParams() {
  return listCaseStudies().map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const caseStudy = await getCaseStudy(params.slug);
  return { title: caseStudy ? `${caseStudy.title} — NexusWorks Playbook` : 'Not found' };
}

export default async function CaseStudyPage({ params }: { params: { slug: string } }) {
  const caseStudy = await getCaseStudy(params.slug);
  if (!caseStudy) {
    notFound();
  }

  return (
    <article
      className="prose prose-forge max-w-none dark:prose-invert"
      dangerouslySetInnerHTML={{ __html: caseStudy!.html }}
    />
  );
}
