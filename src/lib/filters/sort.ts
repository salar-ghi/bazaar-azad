import type { Product } from "@/types/product";
import type { CategoryAttributeDefinition } from "./types";
import { effectivePrice, searchableText } from "./engine";

function discountScore(p: Product): number {
  if (typeof p.discountPercentage === "number" && p.discountPercentage > 0) {
    return p.discountPercentage;
  }
  if (typeof p.discount === "number" && p.discount > 0) return p.discount;
  const orig = p.originalPrice && p.originalPrice > p.price ? p.originalPrice : p.price;
  const eff = effectivePrice(p);
  if (orig > eff && orig > 0) return Math.round(((orig - eff) / orig) * 100);
  return 0;
}

export function filterAndSortProducts(
  products: Product[],
  searchTerm: string,
  sortOption: string,
  defs: CategoryAttributeDefinition[],
): Product[] {
  const q = searchTerm.trim().toLowerCase();
  const list = q
    ? products.filter((p) => searchableText(p, defs).includes(q))
    : [...products];

  list.sort((a, b) => {
    switch (sortOption) {
      case "price-asc":
      case "price-low":
        return effectivePrice(a) - effectivePrice(b);
      case "price-desc":
      case "price-high":
        return effectivePrice(b) - effectivePrice(a);
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "discount":
        return discountScore(b) - discountScore(a);
      case "newest":
        return b.id - a.id;
      case "popularity":
      case "popular":
      default:
        return (
          (b.reviewCount ?? 0) * 0.01 +
          (b.rating ?? 0) -
          ((a.reviewCount ?? 0) * 0.01 + (a.rating ?? 0))
        );
    }
  });

  return list;
}
