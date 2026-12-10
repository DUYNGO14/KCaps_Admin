import type { SectionRow } from "@/lib/section-data"

export const CATEGORY_STORAGE_KEY = "kcaps-product-categories"

export function readCustomCategories(): SectionRow[] {
  if (typeof window === "undefined") return []
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(CATEGORY_STORAGE_KEY) ?? "[]"
    )
    if (!Array.isArray(value)) return []
    return value.filter(
      (row): row is SectionRow =>
        row &&
        typeof row === "object" &&
        typeof row.id === "string" &&
        typeof row.primary === "string" &&
        typeof row.secondary === "string" &&
        typeof row.meta === "string" &&
        typeof row.status === "string" &&
        (row.statusVariant === "default" ||
          row.statusVariant === "secondary" ||
          row.statusVariant === "outline" ||
          row.statusVariant === "destructive") &&
        typeof row.category === "string"
    )
  } catch {
    return []
  }
}

export function writeCustomCategories(rows: SectionRow[]) {
  window.localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(rows))
}
