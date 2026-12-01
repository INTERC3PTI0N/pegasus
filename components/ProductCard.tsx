import Link from 'next/link';
import type { Catalogue, Product } from '@/lib/cms';
import { hairTypeNames, productHref, productName, productUse } from '@/lib/products';

/** Catalogue card, as printed: "211 Sectioning Cutting Comb", use line, size, detail and hair-type tags. */
export default function ProductCard({ product: p, catalogue }: { product: Product; catalogue: Catalogue }) {
  const fn = catalogue.functions.find((f) => f.id === p.function);
  const hair = hairTypeNames(catalogue, p);
  const use = productUse(p);

  return (
    <Link href={productHref(p)} className="group flex flex-col bg-white border border-black/5 hover:border-accent/40 transition-colors">
      {/* White panel: most source photos have a white (not transparent) background. */}
      <div className="relative aspect-square bg-white border-b border-black/5 flex items-center justify-center overflow-hidden">
        <img
          src={p.image}
          alt={productName(p)}
          loading="lazy"
          className="h-[86%] w-auto object-contain rotate-[30deg] transition-transform duration-700 group-hover:rotate-[24deg] group-hover:scale-105"
          draggable={false}
        />
        <span className="absolute top-3 left-3 mono-tag text-[11px] text-ink/60">{p.model}</span>
      </div>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="editorial-text text-xl text-ink group-hover:text-accent transition-colors leading-tight">{productName(p)}</h3>
        {use && <p className="text-[13px] text-ink/70 leading-snug">{use}</p>}
        {(p.size || p.detail) && (
          <p className="text-xs text-silver leading-snug">
            {p.size}
            {p.size && p.detail && <br />}
            {p.detail}
          </p>
        )}
        {hair.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 mt-auto pt-1" aria-label={fn ? `${fn.name} · hair types` : 'Hair types'}>
            {hair.map((h) => (
              <li key={h} className="mono-tag text-[10px] px-2 py-1 border border-black/10 text-ink/60">{h}</li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
