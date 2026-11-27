import type { Catalogue, Product } from './cms';

/** Display name for a comb, catalogue style: "211 Sectioning Cutting Comb", else "PEGASUS® 211". */
export const productName = (p: Product) => (p.name ? `${p.model} ${p.name}` : `PEGASUS® ${p.model}`);

/** The catalogue's one-line use, e.g. "fast, clean horizontal sectioning before a cut" (the `description` field). */
export const productUse = (p: Product) => p.description.trim();

export const productHref = (p: Product) => `/products/${encodeURIComponent(p.model)}`;

export const findProduct = (c: Catalogue, model: string) =>
  c.products.find((p) => p.model.toLowerCase() === model.toLowerCase());

/** Hair-type tags a comb carries, resolved to their names (unknown ids are dropped). */
export const hairTypeNames = (c: Catalogue, p: Product) =>
  p.hairTypes.map((id) => c.hairTypes.find((h) => h.id === id.toLowerCase())?.name).filter(Boolean) as string[];

/** Natural model order: 101 < 121 < 514A < 514B < B1. */
export const byModel = (a: Product, b: Product) => a.model.localeCompare(b.model, undefined, { numeric: true });
