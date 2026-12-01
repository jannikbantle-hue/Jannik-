import { marked } from 'marked';

/**
 * Inhaltsschicht für den Magazinbereich.
 *
 * Aktuell liegen die Artikel als Markdown-Dateien mit Frontmatter in
 * `src/content/insights`. Die Funktionen sind bewusst asynchron: Für ein
 * Headless-CMS (Sanity, Contentful, Strapi, Decap …) müssen nur
 * `getArticles` und `getArticle` ausgetauscht werden – die Seiten bleiben gleich.
 */
export const categories = [
  'Edelmetalle',
  'Immobilien',
  'Finanzmärkte',
  'Unternehmertum',
  'Persönliche Entwicklung',
] as const;
export type Category = (typeof categories)[number];

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: Category;
  date: string;
  readingMinutes: number;
  html: string;
}

const files = import.meta.glob<string>('../content/insights/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function parse(path: string, raw: string): Article {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: Record<string, string> = {};
  const body = match ? match[2] : raw;
  if (match) {
    for (const line of match[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, '');
    }
  }
  const words = body.trim().split(/\s+/).length;
  return {
    slug: path.split('/').pop()!.replace(/\.md$/, ''),
    title: meta.title ?? 'Ohne Titel',
    excerpt: meta.excerpt ?? '',
    category: (categories as readonly string[]).includes(meta.category)
      ? (meta.category as Category)
      : 'Unternehmertum',
    date: meta.date ?? '',
    readingMinutes: Math.max(2, Math.round(words / 190)),
    html: marked.parse(body, { async: false }) as string,
  };
}

const all: Article[] = Object.entries(files)
  .map(([path, raw]) => parse(path, raw))
  .sort((a, b) => b.date.localeCompare(a.date));

export async function getArticles(): Promise<Article[]> {
  return all;
}

export async function getArticle(slug: string): Promise<Article | undefined> {
  return all.find((a) => a.slug === slug);
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
}
