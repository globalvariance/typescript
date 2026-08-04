import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeHighlight from 'rehype-highlight';
import rehypeMermaid from 'rehype-mermaid';
import rehypeStringify from 'rehype-stringify';

// The Markdown files in ../docs are the single source of truth (see
// docs/adr/0003-nextjs-docs-site.md). This module reads them at build time
// only — there is no runtime filesystem dependency in the exported site.
const DOCS_ROOT = path.join(process.cwd(), '..', 'docs');
const CASE_STUDIES_DIR = path.join(DOCS_ROOT, 'case-studies');

export interface CaseStudyMeta {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
}

export interface CaseStudy extends CaseStudyMeta {
  html: string;
}

function deriveTitle(markdown: string, fallback: string): string {
  const match = markdown.match(/^#\s+Case Study:\s*(.+)$/m) ?? markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function deriveSummary(markdown: string): string {
  const match = markdown.match(/^>\s*(.+)$/m);
  return match ? match[1].trim() : '';
}

export function listCaseStudies(): CaseStudyMeta[] {
  if (!fs.existsSync(CASE_STUDIES_DIR)) return [];

  return fs
    .readdirSync(CASE_STUDIES_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(CASE_STUDIES_DIR, file), 'utf-8');
      const { content, data } = matter(raw);
      return {
        slug,
        title: (data.title as string) ?? deriveTitle(content, slug),
        summary: (data.summary as string) ?? deriveSummary(content),
        tags: (data.tags as string[]) ?? [],
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const filePath = path.join(CASE_STUDIES_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { content, data } = matter(raw);

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeMermaid, { strategy: 'inline-svg' })
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .process(content);

  return {
    slug,
    title: (data.title as string) ?? deriveTitle(content, slug),
    summary: (data.summary as string) ?? deriveSummary(content),
    tags: (data.tags as string[]) ?? [],
    html: String(file),
  };
}
