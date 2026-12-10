"use client"

import { useEffect, useState, type FormEvent } from "react"
import { RiEyeLine } from "@remixicon/react"
import { useTheme } from "next-themes"
import { SectionView } from "@/components/section-view"
import { ProductPhotos } from "@/components/product-photos"
import { ProductCardPreview } from "@/components/product-card-preview"
import {
  DescriptionEditor,
  DescriptionPreview,
  newBlock,
  prepareSpecs,
} from "@/components/product-description"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  categories,
  productRow,
  readProducts,
  sampleProducts,
  saveProduct,
  type Product,
} from "@/lib/products"
import { readCustomCategories } from "@/lib/category-storage"

const fieldClass = "flex min-w-0 flex-col gap-1.5 text-sm font-medium"
const selectClass = "h-9 rounded-xl border bg-background px-3 text-sm"

function splitColors(value: string) {
  const colors = new Map<string, string>()
  for (const part of value.split(",")) {
    const color = part.trim()
    if (color) colors.set(color.toLocaleLowerCase("vi"), color)
  }
  return colors.size ? [...colors.values()] : [""]
}

function expandVariant<T extends { id: string; color: string }>(variant: T) {
  return splitColors(variant.color).map((color, index) => ({
    ...variant,
    id: index === 0 ? variant.id : crypto.randomUUID(),
    color,
  }))
}

function ProductForm({
  initial,
  editing,
  onClose,
  onSaved,
}: {
  initial: Product
  editing: boolean
  onClose: () => void
  onSaved: (product: Product) => void
}) {
  const [blocks, setBlocks] = useState(() => initial.blocks.map(prepareSpecs))
  const [categoryOptions, setCategoryOptions] = useState(categories)
  const [photos, setPhotos] = useState(initial.photos ?? [])
  const [variants, setVariants] = useState(() =>
    (initial.variants ?? []).map((v) => ({ ...v, price: String(v.price) }))
  )
  const [namePreview, setNamePreview] = useState(initial.name)
  const [previewMode, setPreviewMode] = useState("auto")
  const { systemTheme } = useTheme()
  const colorScheme =
    (previewMode === "auto" ? systemTheme : previewMode) === "dark"
      ? "dark"
      : "light"
  const [skuPreview, setSkuPreview] = useState(initial.sku)
  const [brandPreview, setBrandPreview] = useState(initial.brand ?? "")
  const [statusPreview, setStatusPreview] = useState(initial.status)
  const [basePrice, setBasePrice] = useState(
    editing ? String(initial.price) : ""
  )
  const pricedVariants = variants.map((v) => ({
    ...v,
    switchName: v.switchName.trim(),
    color: v.color.trim(),
    price: Number(v.price),
  }))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    const frame = requestAnimationFrame(() =>
      setCategoryOptions((current) =>
        [...new Set([...current, ...readCustomCategories().map((row) => row.primary)])]
      )
    )
    return () => cancelAnimationFrame(frame)
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const name = String(fields.get("name")).trim()
    const sku = String(fields.get("sku")).trim().toUpperCase()
    if (!name || !sku) {
      setError("Vui lòng nhập tên sản phẩm và SKU.")
      return
    }
    const combinations = new Set<string>()
    const savedVariants = pricedVariants.flatMap((v) => expandVariant(v))
    for (const v of savedVariants) {
      const key = JSON.stringify([
        v.switchName.toLocaleLowerCase("vi"),
        v.color.toLocaleLowerCase("vi"),
      ])
      if ((!v.switchName && !v.color) || combinations.has(key)) {
        setError("Mỗi phiên bản cần có switch hoặc màu và tổ hợp riêng.")
        return
      }
      combinations.add(key)
    }
    const product: Product = {
      photos,
      variants: savedVariants,
      brand: String(fields.get("brand") ?? "").trim(),
      sku,
      name,
      category: String(fields.get("category")),
      price: pricedVariants.length
        ? Math.min(...pricedVariants.map((v) => v.price))
        : Number(basePrice),
      status: String(fields.get("status")),
      blocks: blocks.filter(
        (b) => b.kind !== "text" || b.title.trim() || b.body.trim()
      ),
    }
    setPending(true)
    setError("")
    try {
      await saveProduct(product, editing)
      onSaved(product)
    } catch (cause) {
      setError(
        cause instanceof DOMException && cause.name === "ConstraintError"
          ? "SKU này đã tồn tại. Vui lòng nhập SKU khác."
          : "Không thể lưu trên trình duyệt này. Vui lòng kiểm tra dung lượng và thử lại."
      )
      setPending(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">
          {editing ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            disabled={pending}
            variant="outline"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang lưu…" : "Lưu sản phẩm"}
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <fieldset
        disabled={pending}
        className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin sản phẩm</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <label className={fieldClass + " sm:col-span-2"}>
                Tên sản phẩm
                <Input
                  name="name"
                  required
                  value={namePreview}
                  onChange={(e) => setNamePreview(e.target.value)}
                  placeholder="Ví dụ: Cidoo QK100"
                />
              </label>
              <label className={fieldClass}>
                Thương hiệu
                <Input
                  name="brand"
                  value={brandPreview}
                  onChange={(e) => setBrandPreview(e.target.value)}
                  placeholder="Ví dụ: Cidoo"
                />
              </label>
              <label className={fieldClass}>
                SKU
                <Input
                  name="sku"
                  required
                  readOnly={editing}
                  value={skuPreview}
                  onChange={(e) => setSkuPreview(e.target.value)}
                  placeholder="KB-QK100"
                />
              </label>
              {!variants.length && (
                <label className={fieldClass}>
                  Giá bán (₫)
                  <Input
                    name="price"
                    type="number"
                    required
                    min={0}
                    max={Number.MAX_SAFE_INTEGER}
                    step={1}
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                  />
                </label>
              )}
              <label className={fieldClass}>
                Phân loại
                <select
                  name="category"
                  className={selectClass}
                  defaultValue={initial.category}
                >
                  {categoryOptions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className={fieldClass}>
                Trạng thái
                <select
                  name="status"
                  className={selectClass}
                  value={statusPreview}
                  onChange={(e) => setStatusPreview(e.target.value)}
                >
                  {[
                    "Đang bán",
                    "Sắp hết",
                    "Sắp về hàng",
                    "Hết hàng",
                    "Bản nháp",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Ảnh sản phẩm</CardTitle>
            </CardHeader>
            <CardContent>
              <ProductPhotos photos={photos} onChange={setPhotos} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Phiên bản và giá bán</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <p className="text-sm text-muted-foreground">
                Với các màu cùng giá, nhập switch và giá một lần. Ngăn cách các
                màu bằng dấu phẩy. Tách màu nếu cần chỉnh giá riêng.
              </p>
              {variants.map((v, i) => (
                <fieldset
                  key={v.id}
                  aria-label={`Phiên bản ${i + 1}`}
                  className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2"
                >
                  {(["switchName", "color", "price"] as const).map((field) => (
                    <label key={field} className={fieldClass}>
                      {
                        {
                          switchName: "Phân loại",
                          color: "Màu sắc",
                          price: "Giá phiên bản (₫)",
                        }[field]
                      }
                      <Input
                        type={field === "price" ? "number" : "text"}
                        required={field === "price"}
                        placeholder={
                          field === "color" ? "Trắng, Đen, Hồng" : undefined
                        }
                        min={0}
                        max={Number.MAX_SAFE_INTEGER}
                        value={v[field]}
                        onChange={(e) =>
                          setVariants(
                            variants.map((row) =>
                              row.id === v.id
                                ? { ...row, [field]: e.target.value }
                                : row
                            )
                          )
                        }
                      />
                    </label>
                  ))}
                  {splitColors(v.color).length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      className="self-end"
                      onClick={() =>
                        setVariants(
                          variants.flatMap((row) =>
                            row.id === v.id ? expandVariant(row) : [row]
                          )
                        )
                      }
                    >
                      Tách thành {splitColors(v.color).length} phiên bản
                    </Button>
                  )}
                  <Button
                    className="self-end"
                    type="button"
                    variant="ghost"
                    onClick={() =>
                      setVariants(variants.filter((row) => row.id !== v.id))
                    }
                  >
                    Xóa phiên bản
                  </Button>
                </fieldset>
              ))}
              <Button
                className="justify-self-start"
                type="button"
                variant="outline"
                onClick={() =>
                  setVariants([
                    ...variants,
                    {
                      id: crypto.randomUUID(),
                      switchName: "",
                      color: "",
                      price: basePrice,
                    },
                  ])
                }
              >
                Thêm phiên bản
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Mô tả chi tiết</CardTitle>
            </CardHeader>
            <CardContent>
              <DescriptionEditor
                blocks={blocks}
                onChange={setBlocks}
                images={photos}
                onImagesChange={setPhotos}
              />
            </CardContent>
          </Card>
        </div>
        <div className="grid min-w-0 gap-6 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle>Xem trước thẻ sản phẩm</CardTitle>
              <label className="flex flex-wrap items-center gap-2 text-sm">
                Giao diện website KICAP
                <select
                  className={selectClass}
                  value={previewMode}
                  onChange={(e) => setPreviewMode(e.target.value)}
                >
                  <option value="auto">Theo hệ thống</option>
                  <option value="light">Sáng</option>
                  <option value="dark">Tối</option>
                </select>
              </label>
            </CardHeader>
            <CardContent
              className="product-preview"
              data-theme={colorScheme}
              style={{ colorScheme }}
            >
              <ProductCardPreview
                name={namePreview}
                sku={skuPreview}
                brand={brandPreview}
                status={statusPreview}
                photos={photos}
                price={basePrice}
                variants={variants.flatMap((v) =>
                  splitColors(v.color).map((color) => ({
                    ...v,
                    switchName: v.switchName.trim(),
                    color,
                  }))
                )}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RiEyeLine className="size-4" />
                Xem trước mô tả
              </CardTitle>
            </CardHeader>
            <CardContent
              className="product-preview"
              data-theme={colorScheme}
              style={{ colorScheme }}
            >
              <DescriptionPreview blocks={blocks} onChange={setBlocks} />
            </CardContent>
          </Card>
        </div>
      </fieldset>
    </form>
  )
}

export function ProductsView() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [draft, setDraft] = useState<Product | null>(null)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    let active = true
    readProducts()
      .then((rows) => {
        if (active) setProducts(rows)
      })
      .catch(() => {
        if (active)
          setNotice("Không thể đọc dữ liệu sản phẩm đã lưu trong trình duyệt.")
      })
    return () => {
      active = false
    }
  }, [])

  function open(product: Product) {
    setNotice("")
    setDraft(product)
    window.scrollTo(0, 0)
  }

  if (draft)
    return (
      <ProductForm
        initial={draft}
        editing={Boolean(draft.sku)}
        onClose={() => setDraft(null)}
        onSaved={(product) => {
          setProducts((rows) => [
            product,
            ...(rows ?? sampleProducts).filter(
              (row) => row.sku !== product.sku
            ),
          ])
          setDraft(null)
          setNotice(`Đã lưu ${product.name}.`)
          window.scrollTo(0, 0)
        }}
      />
    )

  return (
    <>
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      <SectionView
        sectionKey="products"
        rows={(products ?? sampleProducts).map(productRow)}
        onAdd={() =>
          open({
            sku: "",
            name: "",
            category: categories[0],
            price: 0,
            status: "Đang bán",
            blocks: [newBlock("text")],
          })
        }
        onEdit={
          products
            ? (sku) => {
                const product = products.find((row) => row.sku === sku)
                if (product) open(product)
              }
            : undefined
        }
      />
    </>
  )
}
