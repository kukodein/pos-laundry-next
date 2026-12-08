import { jsonCatalogSource } from "./sources/json-source";
import { apiCatalogSource } from "./sources/api-source";
import type { CatalogSource } from "./catalog-source";

/**
 * This is the ONLY place that decides where catalog data comes from.
 * Components should always import { catalog } from "@/lib/data" and never
 * import a specific source directly — that's what makes the future
 * JSON -> API migration a one-line change instead of a rewrite.
 *
 * Switch by setting NEXT_PUBLIC_CATALOG_SOURCE=api in .env.local.
 */
const activeSource: CatalogSource =
  process.env.NEXT_PUBLIC_CATALOG_SOURCE === "api"
    ? apiCatalogSource
    : jsonCatalogSource;

export const catalog = activeSource;
export type { Service, ServiceCategory, Order, OrderItem, OrderStatus } from "./types";
