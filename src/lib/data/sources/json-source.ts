import type { CatalogSource } from "../catalog-source";
import raw from "@/data/services.json";
import type { Service, ServiceCategory } from "../types";

const data = raw as { categories: ServiceCategory[]; services: Service[] };

/**
 * Reads the catalog from the bundled JSON file. Static export friendly:
 * no network call, works fully offline inside the Cordova/Capacitor shell.
 */
export const jsonCatalogSource: CatalogSource = {
  async getCategories() {
    return data.categories;
  },
  async getServices() {
    return data.services;
  },
};
