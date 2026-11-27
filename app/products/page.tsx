import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProductCard from '@/components/ProductCard';
import { getContent, type Catalogue, type Product } from '@/lib/cms';
import { byModel } from '@/lib/products';

export async function generateMetadata(): Promise<Metadata> {
  const c = (await getContent())['products.catalogue'];
  return { title: c.seoTitle, description: c.seoDescription };
}

const chip = (active: boolean) =>
  `mono-tag text-[11px] px-4 py-2 border transition-colors whitespace-nowrap ${
    active ? 'border-ink bg-ink text-white' : 'border-black/10 text-ink/70 hover:border-accent hover:text-accent'
  }`;

/** PEGASUS® Hard Rubber (Ebonite) combs, organised by function and filtered by hair type. */
export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ function?: string; hair?: string }> }) {
  const c = (await getContent())['products.catalogue'] as Catalogue;
  const params = await searchParams;
  const fn = c.functions.find((f) => f.id === params.function);
  const hair = c.hairTypes.find((h) => h.id === params.hair);

  const href = (next: { function?: string; hair?: string }) => {
    const q = new URLSearchParams();
    const f = 'function' in next ? next.function : fn?.id;
    const h = 'hair' in next ? next.hair : hair?.id;
    if (f) q.set('function', f);
    if (h) q.set('hair', h);
    return `/products${q.size ? `?${q}` : ''}`;
  };

  // "All hair types" combs suit any hair, so they stay in every hair-type filter.
  const matchesHair = (types: string[]) => !hair || types.includes(hair.id) || (hair.id !== 'all' && types.includes('all'));
  const all = [...c.products].sort(byModel);
  const products = all.filter((p) => (!fn || p.function === fn.id) && matchesHair(p.hairTypes));
  const count = (id: string) => all.filter((p) => p.function === id && matchesHair(p.hairTypes)).length;

  // Grouped by function, in catalogue order; combs not yet given a function come last.
  const known = new Set(c.functions.map((f) => f.id));
  const groups: { id: string; name: string; purpose: string; items: Product[] }[] = [
    ...c.functions.map((f) => ({ ...f, items: products.filter((p) => p.function === f.id) })),
    { id: 'other', name: 'More combs', purpose: '', items: products.filter((p) => !known.has(p.function)) },
  ].filter((g) => g.items.length > 0);
  const grouped = groups.some((g) => g.id !== 'other');

  // Range matrix: function × hair type, each cell listing the comb numbers.
  const showMatrix = all.some((p) => known.has(p.function));
  const inCell = (fnId: string, hairId: string) => all.filter((p) => p.function === fnId && p.hairTypes.includes(hairId));

  return (
    <main className="pt-32 md:pt-40 pb-24 px-6 md:px-12 lg:px-24">
      <PageHeader kicker={c.kicker} title={c.title} intro={c.intro} />

      {/* What every comb shares */}
      <section className="max-w-6xl mx-auto mt-12 grid md:grid-cols-3 gap-px bg-black/10 border border-black/10">
        {c.advantages.map((a) => (
          <div key={a.title} className="bg-white p-6">
            <h2 className="editorial-text text-xl text-ink">{a.title}</h2>
            <p className="text-xs text-silver leading-relaxed mt-2">{a.text}</p>
          </div>
        ))}
      </section>

      {/* The whole range at a glance */}
      {showMatrix && (
        <section id="range" className="max-w-6xl mx-auto mt-20 scroll-mt-28">
          <p className="mono-tag text-xs text-accent mb-3">The range at a glance</p>
          <h2 className="editorial-text text-3xl md:text-5xl text-ink mb-3">Every comb, by function and hair type</h2>
          <p className="text-sm text-silver mb-8 max-w-2xl">Find the job in the left column, then the hair in the chair. Each number opens that comb; the full list follows below.</p>
          <div className="overflow-x-auto border border-black/10">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="bg-ink text-white">
                  <th className="mono-tag text-[11px] font-normal p-4 w-52">Function</th>
                  {c.hairTypes.map((h) => (
                    <th key={h.id} className="mono-tag text-[11px] font-normal p-4" title={h.desc}>{h.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.functions.map((f) => (
                  <tr key={f.id} className="border-t border-black/10 align-top">
                    <th className="p-4 bg-mist font-normal">
                      <Link href={href({ function: f.id, hair: undefined })} className="editorial-text text-lg text-ink hover:text-accent">{f.name}</Link>
                      <span className="block mono-tag text-[10px] text-silver mt-1">
                        {(() => { const n = all.filter((p) => p.function === f.id).length; return `${n} ${n === 1 ? 'comb' : 'combs'}`; })()}
                      </span>
                    </th>
                    {c.hairTypes.map((h) => (
                      <td key={h.id} className="p-4 border-l border-black/5">
                        <div className="flex flex-wrap gap-1.5">
                          {inCell(f.id, h.id).map((p) => (
                            <Link
                              key={p.model}
                              href={`/products/${encodeURIComponent(p.model)}`}
                              title={p.name || undefined}
                              className="mono-tag text-[11px] px-2 py-1 border border-black/10 text-ink hover:bg-accent hover:border-accent hover:text-white transition-colors"
                            >
                              {p.model}
                            </Link>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Filters */}
      <section id="combs" className="max-w-6xl mx-auto mt-16 space-y-5 scroll-mt-28">
        <div>
          <p className="mono-tag text-[11px] text-silver mb-3">Function</p>
          <div className="flex flex-wrap gap-2">
            <Link href={href({ function: undefined })} className={chip(!fn)} scroll={false}>All · {all.filter((p) => matchesHair(p.hairTypes)).length}</Link>
            {c.functions.map((f) => (
              <Link key={f.id} href={href({ function: f.id })} className={chip(fn?.id === f.id)} scroll={false}>
                {f.name} · {count(f.id)}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="mono-tag text-[11px] text-silver mb-3">Hair type</p>
          <div className="flex flex-wrap gap-2">
            <Link href={href({ hair: undefined })} className={chip(!hair)} scroll={false}>Any</Link>
            {c.hairTypes.map((h) => (
              <Link key={h.id} href={href({ hair: h.id })} className={chip(hair?.id === h.id)} scroll={false} title={h.desc}>
                {h.name}
              </Link>
            ))}
          </div>
        </div>
        {(fn || hair) && (
          <div className="border-l-2 border-accent pl-4 py-1 space-y-1">
            {fn && <p className="text-sm text-ink"><strong className="font-medium">{fn.name}:</strong> {fn.purpose}</p>}
            {hair && <p className="text-sm text-ink"><strong className="font-medium">{hair.name}:</strong> {hair.desc}</p>}
          </div>
        )}
      </section>

      {/* Combs, grouped by function */}
      <section className="max-w-6xl mx-auto mt-10 space-y-16">
        {groups.length ? (
          groups.map((g) => (
            <div key={g.id} id={`fn-${g.id}`} className="scroll-mt-28">
              {grouped && (
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-black/10 pb-4 mb-6">
                  <h2 className="editorial-text text-3xl md:text-4xl text-ink">
                    {g.name} <span className="text-accent text-2xl md:text-3xl align-top ml-1">{g.items.length}</span>
                  </h2>
                  {g.purpose && <p className="text-sm text-silver max-w-md">{g.purpose}</p>}
                </div>
              )}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {g.items.map((p) => (
                  <ProductCard key={p.model} product={p} catalogue={c} />
                ))}
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-silver py-16 text-center border border-dashed border-black/10">
            No combs match this filter yet. <Link href="/products" className="text-accent hover:underline">Show all combs</Link>
          </p>
        )}
      </section>

    </main>
  );
}
