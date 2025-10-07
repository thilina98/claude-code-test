import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export function generateSKU(productName: string, variantName: string): string {
  const productCode = productName
    .substring(0, 3)
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  const variantCode = variantName
    .substring(0, 3)
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${productCode}${variantCode}${random}`;
}
