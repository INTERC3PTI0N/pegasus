import PageHeader from '@/components/PageHeader';

export interface LegalContent {
  seoTitle: string;
  seoDescription: string;
  kicker: string;
  title: string;
  updated: string;
  /** Shown above the text while the page is still a template awaiting legal review. Empty hides it. */
  notice: string;
  sections: { heading: string; body: string }[];
}

/** Privacy Policy / Terms & Conditions. Paragraphs split on blank lines; lines starting "- " become a list. */
export default function LegalPage({ c }: { c: LegalContent }) {
  return (
    <main className="pt-32 md:pt-40 pb-24 px-6 md:px-12 lg:px-24">
      <PageHeader kicker={c.kicker} title={c.title} intro={c.updated ? `Last updated: ${c.updated}` : undefined} />

      <div className="max-w-6xl mx-auto">
      <article className="max-w-3xl mt-12 space-y-12">
        {c.notice && (
          <p className="border-l-2 border-accent bg-mist px-5 py-4 text-sm text-ink/80 leading-relaxed">{c.notice}</p>
        )}

        {c.sections.map((s, i) => (
          <section key={i} className="space-y-4">
            <h2 className="editorial-text text-2xl md:text-3xl text-ink">
              <span className="text-accent mr-3">{String(i + 1).padStart(2, '0')}</span>
              {s.heading}
            </h2>
            {s.body.split(/\n\s*\n/).map((block, j) => {
              const lines = block.split('\n');
              return lines.every((l) => l.startsWith('- ')) ? (
                <ul key={j} className="list-disc pl-5 space-y-1.5 text-sm md:text-base text-silver leading-[1.8]">
                  {lines.map((l, k) => <li key={k}>{l.slice(2)}</li>)}
                </ul>
              ) : (
                <p key={j} className="text-sm md:text-base text-silver leading-[1.8]">{block}</p>
              );
            })}
          </section>
        ))}
      </article>
      </div>
    </main>
  );
}
