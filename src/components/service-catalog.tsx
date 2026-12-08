"use client";
import { useEffect, useState } from "react";
import { catalog, type Service, type ServiceCategory } from "@/lib/data";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { formatIDR } from "@/lib/format";
import { getIcon } from "@/lib/icon-map";
import { useCartStore } from "@/store/cart-store";

export function ServiceCatalog() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const addService = useCartStore((s) => s.addService);

  useEffect(() => {
    let cancelled = false;
    Promise.all([catalog.getCategories(), catalog.getServices()])
      .then(([cats, svcs]) => {
        if (cancelled) return;
        setCategories(cats);
        setServices(svcs);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Gagal memuat layanan");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
        Gagal memuat katalog: {error}
      </Card>
    );
  }

  return (
    <Tabs defaultValue={categories[0]?.id} className="w-full">
      <TabsList className="w-full flex-wrap h-auto justify-start">
        {categories.map((cat) => {
          const Icon = getIcon(cat.icon);
          return (
            <TabsTrigger key={cat.id} value={cat.id} className="gap-1.5">
              <Icon className="size-3.5" />
              {cat.name}
            </TabsTrigger>
          );
        })}
      </TabsList>

      {categories.map((cat) => (
        <TabsContent key={cat.id} value={cat.id}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {services
              .filter((s) => s.categoryId === cat.id)
              .map((service) => (
                <button
                  key={service.id}
                  onClick={() => addService(service)}
                  className="text-left"
                >
                  <Card className="gap-2 p-4 transition-transform hover:border-primary/40 hover:shadow-md active:scale-[0.97]">
                    <p className="font-display text-sm font-semibold leading-snug">
                      {service.name}
                    </p>
                    <p className="text-primary font-mono text-base font-semibold">
                      {formatIDR(service.price)}
                      <span className="text-muted-foreground text-xs font-sans font-normal">
                        {" "}
                        /{service.unit}
                      </span>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Estimasi {service.etaHours} jam
                    </p>
                  </Card>
                </button>
              ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
