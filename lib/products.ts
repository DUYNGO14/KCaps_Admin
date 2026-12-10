import { SECTION_CONFIGS, type SectionRow } from "@/lib/section-data"

export const TECHNICAL_FIELDS = [
  "Model",
  "SKU KICAP",
  "Layout",
  "Case",
  "Mount",
  "Plate",
  "Acoustic structure",
  "Kết nối",
  "Polling rate",
  "Pin",
  "Màn hình",
  "Keycap bản PBT",
  "Keycap bản PC",
  "Phần mềm",
  "Phân loại KICAP",
] as const

export type DetailBlock = {
  colorMode?: "theme" | "design"
  template?:
    | "hero"
    | "features"
    | "featureList"
    | "technical"
    | "attributeTable"
    | "statement"
    | "metrics"
    | "imageText"
    | "imageFeature"
    | "comparison"
    | "numbered"
  metrics?: { label: string; value: string; note: string }[]
  columns?: { title: string; body: string; points: string[] }[]
  imageSide?: "left" | "right"
  imageFile?: File
  eyebrow?: string
  id: string
  kind: "text" | "image" | "specs" | "html"
  title: string
  body: string
  imageUrl: string
  specs: { label: string; value: string }[]
  background: string
  color: string
  align: "left" | "center" | "right"
  titleSize: number
  frameHeight?: number
}

export type Product = {
  photos?: { id: string; file: File }[]
  variants?: { id: string; switchName: string; color: string; price: number }[]
  sku: string
  name: string
  brand?: string
  category: string
  price: number
  status: string
  blocks: DetailBlock[]
}

export const categories = SECTION_CONFIGS.products.tabs.slice(1)
export const sampleProducts: Product[] = SECTION_CONFIGS.products.rows.map(
  (row) => ({
    sku: row.id,
    name: row.primary,
    category: row.category,
    price: Number(row.meta.replace(/\D/g, "")),
    status: row.status,
    blocks: [],
  })
)

export function productRow(product: Product): SectionRow {
  return {
    id: product.sku,
    cover: product.photos?.[0]?.file,
    primary: product.name,
    secondary: product.category,
    category: product.category,
    meta: productPriceLabel(product.price, product.variants),
    status: product.status,
    statusVariant:
      product.status === "Đang bán"
        ? "default"
        : product.status === "Sắp hết"
          ? "destructive"
          : "secondary",
  }
}

export function productPriceLabel(base: number, variants: Product["variants"]) {
  const prices = variants?.map((v) => v.price) ?? []
  const min = prices.length ? Math.min(...prices) : base
  return (
    (prices.some((p) => p !== min) ? "Từ " : "") +
    min.toLocaleString("vi-VN") +
    "₫"
  )
}

async function openCatalog(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("kcaps-product-catalog", 1)
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore("products", {
        keyPath: "sku",
      })
      sampleProducts.forEach((product) => store.add(product))
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function readProducts(): Promise<Product[]> {
  const db = await openCatalog()
  try {
    return await new Promise<Product[]>((resolve, reject) => {
      const request = db
        .transaction("products")
        .objectStore("products")
        .getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  } finally {
    db.close()
  }
}

export async function saveProduct(product: Product, editing: boolean) {
  const db = await openCatalog()
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("products", "readwrite")
      const store = tx.objectStore("products")
      if (editing) store.put(product)
      else store.add(product)
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}
