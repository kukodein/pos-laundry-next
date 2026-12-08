import type { CatalogSource } from "../catalog-source";

/**
 * Swap-in replacement for jsonCatalogSource once a real backend exists.
 * Set NEXT_PUBLIC_CATALOG_SOURCE=api and NEXT_PUBLIC_API_BASE_URL in .env
 * to activate this without touching any component.
 *
 * Because the app is statically exported, this fetch runs entirely in the
 * browser/WebView at runtime — there is no Next.js server to proxy through.
 */
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export const apiCatalogSource: CatalogSource = {
  async getCategories() {
    const res = await fetch(`${BASE_URL}/categories`);
    if (!res.ok) throw new Error(`Gagal memuat kategori (${res.status})`);
    return res.json();
  },
  async getServices() {
    const res = await fetch(`${BASE_URL}/services`);
    if (!res.ok) throw new Error(`Gagal memuat layanan (${res.status})`);
    return res.json();
  },
};
