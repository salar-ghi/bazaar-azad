import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const NEW_PRODUCT_DAYS = 10;

/** True when the product's creation date is within the last 10 days. */
export function isNewProduct(product: { createdAt?: string; isNew?: boolean }): boolean {
  if (product.createdAt) {
    const created = new Date(product.createdAt).getTime();
    if (!Number.isNaN(created)) {
      return Date.now() - created < NEW_PRODUCT_DAYS * 24 * 60 * 60 * 1000;
    }
  }
  return Boolean(product.isNew);
}
