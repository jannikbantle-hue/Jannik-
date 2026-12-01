import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categories, formatDate, getArticles, type Article, type Category } from '../../lib/cms';
import { Art } from '../ui/Art';
import { Button } from '../ui/Button';
import { Eyebrow, Headline, Reveal } from '../ui/Reveal';

export function ArticleCard({ article, index = 0 }: { article: Article; index?: number }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Link
        to={`/insights/${article.slug}`}
        className="glass group flex h-full flex-col transition-colors duration-500 hover:border-gold/50"
      >
        <Art kind={article.category} className="aspect-[16/10] w-full" />
        <div className="flex flex-1 flex-col p-7">
          <div className="flex items-center justify-between gap-4">
            <span className="label !text-[0.6rem]">{article.category}</span>
            <span className="text-[0.72rem] tabular-nums text-ash">
              {article.readingMinutes} Min. Lesezeit
            </span>
          </div>
          <h3 className="mt-5 font-serif text-[1.65rem] leading-[1.15] text-snow transition-colors duration-500 group-hover:text-gold-light">
            {article.title}
          </h3>
          <p className="mt-4 text-[0.92rem] leading-relaxed text-snow/65">{article.excerpt}</p>
          <div className="mt-auto flex items-center justify-between pt-8 text-[0.74rem] text-ash">
            <time dateTime={article.date}>{formatDate(article.date)}</time>
            <ArrowUpRight
              aria-hidden="true"
              className="h-5 w-5 text-gold transition-transform duration-500 ease-lux group-hover:-translate-y-1 group-hover:translate-x-1"
              strokeWidth={1.3}
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export function CategoryFilter({
  value,
  onChange,
}: {
  value: Category | 'Alle';
  onChange: (c: Category | 'Alle') => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Kategorie wählen">
      {(['Alle', ...categories] as const).map((c) => {
        const active = c === value;
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c)}
            className={`border px-4 py-[0.55rem] text-[0.66rem] font-bold uppercase tracking-[0.18em] transition-colors duration-300 ${
              active
                ? 'border-gold bg-gold text-ink'
                : 'border-snow/20 text-snow/70 hover:border-gold hover:text-gold-light'
            }`}
          >
            {c}
          </button>
        );
      })}
    </div>
  );
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  useEffect(() => {
    let alive = true;
    getArticles().then((a) => alive && setArticles(a));
    return () => {
      alive = false;
    };
  }, []);
  return articles;
}

export function InsightsTeaser() {
  const articles = useArticles();
  const [category, setCategory] = useState<Category | 'Alle'>('Alle');
  const shown = articles.filter((a) => category === 'Alle' || a.category === category).slice(0, 3);

  return (
    <section id="insights" data-chapter className="relative z-10 py-32 md:py-48">
      <div className="scrim-center pointer-events-none absolute inset-0" />
      <div className="shell relative">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <Eyebrow>Insights und Wissen</Eyebrow>
            </Reveal>
            <Headline
              className="display mt-6 text-[clamp(2.5rem,5.4vw,5rem)]"
              lines={[
                'Wissen, das',
                <>
                  Entscheidungen <em className="font-normal italic text-gold-light">trägt.</em>
                </>,
              ]}
            />
          </div>
          <Reveal delay={0.15}>
            <Button variant="text" to="/insights">
              Alle Beiträge ansehen
            </Button>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-10">
          <CategoryFilter value={category} onChange={setCategory} />
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((a, i) => (
            <ArticleCard key={a.slug} article={a} index={i} />
          ))}
        </div>
        {shown.length === 0 && articles.length > 0 && (
          <p className="mt-10 text-snow/60">In dieser Kategorie ist noch kein Beitrag erschienen.</p>
        )}
      </div>
    </section>
  );
}
