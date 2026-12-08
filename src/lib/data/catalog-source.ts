import type { Service, ServiceCategory } from "./types";

export interface CatalogSource {
  getCategories(): Promise<ServiceCategory[]>;
  getServices(): Promise<Service[]>;
}
