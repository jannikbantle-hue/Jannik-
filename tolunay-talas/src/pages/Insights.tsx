import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RiskNote } from '../components/layout/Footer';
import { SubPage } from '../components/layout/Page';
import { ArticleCard, CategoryFilter, useArticles } from '../components/sections/InsightsTeaser';
import { Art } from '../components/ui/Art';
import { Button } from '../components/ui/Button';
import { Reveal } from '../components/ui/Reveal';
import { formatDate, getArticle, type Article, type Category } from '../lib/cms';
import { useSectionNav, useSeo } from '../lib/hooks';
import NotFound from './NotFound';

export function InsightsIndex() {
  useSeo({
    title: 'Insights und Wissen',
    description:
      'Beiträge zu Edelmetallen, Immobilien, Finanzmärkten, Unternehmertum und persönlicher Entwicklung.',
  });
  const articles = useArticles();
  const [category, setCategory] = useState<Category | 'Alle'>('Alle');
  const shown = articles.filter((a) => category === 'Alle' || a.category === category);

  return (
    <SubPage
      eyebrow="Insights und Wissen"
      title={[
        'Das Magazin für',
        <>
          langfristiges <em className="font-normal italic text-gold-light">Denken.</em>
        </>,
      ]}
      intro="Einordnungen und Grundlagen zu Sachwerten, Märkten und Unternehmertum. Sachlich, verständlich und ohne Versprechen."
    >
      <CategoryFilter value={category} onChange={setCategory} />
      <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((a, i) => (
          <ArticleCard key={a.slug} article={a} index={i % 3} />
        ))}
      </div>
      {shown.length === 0 && articles.length > 0 && (
        <p className="mt-10 text-snow/60">In dieser Kategorie ist noch kein Beitrag erschienen.</p>
      )}
    </SubPage>
  );
}

export function InsightArticle() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<Article | null | undefined>(null);
  const go = useSectionNav();

  useEffect(() => {
    let alive = true;
    getArticle(slug).then((a) => alive && setArticle(a));
    return () => {
      alive = false;
    };
  }, [slug]);

  useSeo({
    title: article?.title,
    description: article?.excerpt,
    type: 'article',
  });

  if (article === undefined) return <NotFound />;
  if (article === null) return <div className="min-h-screen" />;

  return (
    <SubPage
      narrow
      eyebrow={article.category}
      title={[article.title]}
      intro={
        <>
          <p>{article.excerpt}</p>
          <p className="mt-5 text-[0.8rem] tabular-nums text-ash">
            <time dateTime={article.date}>{formatDate(article.date)}</time> ·{' '}
            {article.readingMinutes} Min. Lesezeit · {article.category}
          </p>
        </>
      }
    >
      <Reveal>
        <div className="group border border-gold/20">
          <Art kind={article.category} className="aspect-[21/9] w-full" />
        </div>
      </Reveal>
      <Reveal delay={0.1}>
        <article className="prose-lux mt-12" dangerouslySetInnerHTML={{ __html: article.html }} />
      </Reveal>

      <div className="glass mt-16 flex flex-col gap-6 p-8 md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <p className="font-serif text-[1.8rem] leading-tight text-snow">
            Fragen zu diesem Thema?
          </p>
          <p className="mt-2 text-[0.95rem] text-snow/65">
            Im persönlichen Gespräch gehen wir auf Ihre Situation ein.
          </p>
        </div>
        <Button onClick={() => go('kontakt')}>Gespräch vereinbaren</Button>
      </div>

      <RiskNote className="mt-10" />

      <Link
        to="/insights"
        className="group mt-12 inline-flex items-center gap-3 text-[0.7rem] font-bold uppercase tracking-[0.22em] text-gold-light"
      >
        <ArrowLeft
          className="h-4 w-4 transition-transform duration-500 ease-lux group-hover:-translate-x-1"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        Alle Beiträge
      </Link>
    </SubPage>
  );
}
