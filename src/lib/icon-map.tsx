import { Shirt, Sparkles, Zap, Timer, Package, type LucideIcon } from "lucide-react";

export const iconMap: Record<string, LucideIcon> = {
  Shirt,
  Sparkles,
  Zap,
  Timer,
  Package,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Package;
}
