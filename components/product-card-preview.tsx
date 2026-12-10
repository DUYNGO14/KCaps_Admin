import { useState } from "react"
import {
  RiImageLine,
  RiShieldCheckLine,
  RiShoppingCartLine,
  RiHeadphoneLine,
} from "@remixicon/react"
import { ProductPhoto } from "@/components/product-photos"
import type { Product } from "@/lib/products"

type Option = { switchName: string; color: string; price: string }

export function ProductCardPreview({
  name,
  sku,
  brand,
  status,
  photos,
  variants,
  price,
}: {
  name: string
  sku: string
  brand: string
  status: string
  photos: NonNullable<Product["photos"]>
  variants: Option[]
  price: string
}) {
  const [photoId, setPhotoId] = useState("")
  const [choice, setChoice] = useState({ switchName: "", color: "" })
  const [quantity, setQuantity] = useState(1)
  const photo = photos.find((p) => p.id === photoId) ?? photos[0]
  const selected =
    variants.find(
      (v) => v.switchName === choice.switchName && v.color === choice.color
    ) ??
    variants.find((v) => v.switchName === choice.switchName) ??
    variants[0]
  const amount = selected?.price ?? price
  const chip =
    "rounded-md border border-(--preview-border) bg-(--preview-elevated) px-2.5 py-2 text-xs font-semibold aria-pressed:border-(--preview-accent) aria-pressed:bg-(--preview-accent-subtle) aria-pressed:text-(--preview-accent-text)"

  return (
    <div className="@container rounded-2xl bg-(--preview-bg) p-4 text-(--preview-fg)">
      <div className="grid items-start gap-5 @min-[430px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 gap-2">
          <div className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-(--preview-border) bg-(--preview-panel)">
            {photo ? (
              <ProductPhoto
                file={photo.file}
                className="size-full object-contain"
              />
            ) : (
              <span className="grid justify-items-center gap-2 text-xs text-(--preview-muted)">
                <RiImageLine />
                Ảnh sản phẩm
              </span>
            )}
          </div>
          {photos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto rounded-lg border border-(--preview-border) p-1.5">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Xem ảnh ${i + 1}`}
                  aria-pressed={p.id === photo.id}
                  onClick={() => setPhotoId(p.id)}
                  className="size-12 shrink-0 overflow-hidden rounded border border-(--preview-border) aria-pressed:border-(--preview-accent)"
                >
                  <ProductPhoto
                    file={p.file}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="grid min-w-0 gap-3 text-xs wrap-anywhere">
          <div>
            <h3 className="text-xl leading-tight font-bold tracking-tight">
              {name.trim() || "Tên sản phẩm"}
            </h3>
            <p className="mt-1 flex flex-wrap gap-x-3 text-[10px] uppercase">
              <span>
                SKU: <b>{sku.trim() || "—"}</b>
              </span>
              <span>
                Thương hiệu: <b>{brand.trim() || "—"}</b>
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-y border-(--preview-border) py-2">
            <strong className="text-2xl">
              {amount !== ""
                ? Number(amount).toLocaleString("vi-VN") + "₫"
                : "—"}
            </strong>
            <span className="text-(--preview-accent-text)">{status}</span>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-(--preview-accent) bg-(--preview-accent-subtle) p-2 text-(--preview-accent-text)">
            <RiShieldCheckLine className="size-4" />
            Chính sách bảo hành
          </div>
          <div className="flex flex-wrap items-center gap-2 border-b border-(--preview-border) pb-2">
            <span
              aria-label="Chưa có đánh giá"
              className="text-lg text-(--preview-accent-text)"
            >
              ☆☆☆☆☆
            </span>
            Viết đánh giá của bạn
          </div>
          {(["switchName", "color"] as const).map((field) => {
            const options =
              field === "color"
                ? variants.filter((v) => v.switchName === selected?.switchName)
                : variants
            const values = [...new Set(options.map((v) => v[field]))]
            if (!values.some(Boolean)) return null
            return (
              <div key={field} className="grid gap-1.5">
                <strong>{field === "color" ? "Màu sắc" : "Phân loại"}</strong>
                <div className="flex flex-wrap gap-1">
                  {values.map((value) => (
                    <button
                      type="button"
                      className={chip}
                      key={value}
                      aria-pressed={selected?.[field] === value}
                      onClick={() =>
                        setChoice({
                          switchName: selected?.switchName ?? "",
                          color: selected?.color ?? "",
                          [field]: value,
                        })
                      }
                    >
                      {value || "Tiêu chuẩn"}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          <div className="grid gap-1.5 border-t border-(--preview-border) pt-3">
            <div className="flex flex-wrap gap-1">
              <div className="flex items-center gap-2 rounded-lg border border-(--preview-border)">
                <button
                  type="button"
                  aria-label="Giảm số lượng"
                  disabled={quantity === 1}
                  className="p-2"
                  onClick={() => setQuantity(quantity - 1)}
                >
                  −
                </button>
                {quantity}
                <button
                  type="button"
                  aria-label="Tăng số lượng"
                  className="p-2"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled
                aria-label="Giỏ hàng"
                className="grid flex-1 place-items-center rounded-lg border border-(--preview-border)"
              >
                <RiShoppingCartLine className="size-4" />
              </button>
              <button
                type="button"
                disabled
                className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-(--preview-border) px-2"
              >
                <RiHeadphoneLine className="size-4" />
                Nghe thử
              </button>
            </div>
            <button
              type="button"
              disabled
              className="rounded-md bg-(--preview-button) p-2 text-center font-semibold text-(--preview-button-text)"
            >
              {status === "Hết hàng"
                ? "Hết hàng"
                : status === "Sắp về hàng"
                  ? "Đặt trước"
                  : "Mua ngay"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
