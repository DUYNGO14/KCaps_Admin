import { useState } from "react"
import { ProductPhoto } from "@/components/product-photos"
import { Button } from "@/components/ui/button"
import type { DetailBlock } from "@/lib/products"

type Template = NonNullable<DetailBlock["template"]>
export const templates = {
  hero: { label: "Giới thiệu kèm ảnh", kind: "image" },
  features: { label: "Thẻ tính năng", kind: "specs" },
  technical: { label: "Thông số kỹ thuật", kind: "specs" },
  statement: { label: "Thông điệp kết", kind: "text" },
  metrics: { label: "Dải số liệu nổi bật", kind: "specs" },
  imageText: { label: "Ảnh kèm nội dung", kind: "image" },
  comparison: { label: "So sánh hai lựa chọn", kind: "specs" },
  numbered: { label: "Danh sách tính năng", kind: "specs" },
} as const
export const templateKeys = Object.keys(templates) as Template[]

export function TemplateThumbnail({ layout }: { layout: Template }) {
  const lines = (
    <span className="grid gap-1">
      <i className="h-1.5 w-9 rounded bg-white/85" />
      <i className="h-1 w-7 rounded bg-white/35" />
    </span>
  )
  return (
    <span
      aria-hidden="true"
      className="flex h-14 w-full flex-col items-center justify-center gap-1.5 rounded-lg bg-neutral-900"
    >
      {layout === "hero" || layout === "imageText" ? (
        <span className="flex items-center gap-3">
          {lines}
          <i className="h-8 w-10 rounded bg-neutral-600" />
        </span>
      ) : layout === "technical" ? (
        <span className="grid w-3/5 gap-1">
          {[0, 1, 2].map((n) => (
            <i key={n} className="h-1.5 rounded-sm bg-white/35" />
          ))}
        </span>
      ) : layout === "features" ||
        layout === "comparison" ||
        layout === "numbered" ? (
        <>
          {lines}
          <span className="flex gap-1">
            {[0, 1, 2].map((n) => (
              <i
                key={n}
                className={`h-3 w-5 rounded-sm ${layout === "numbered" ? "bg-orange-400/80" : "bg-white/30"}`}
              />
            ))}
          </span>
        </>
      ) : layout === "metrics" ? (
        <span className="flex gap-1">
          {[0, 1, 2, 3].map((n) => (
            <i
              key={n}
              className="grid h-7 w-7 place-items-center rounded border border-white/25 text-[5px] text-white"
            >
              10
            </i>
          ))}
        </span>
      ) : (
        lines
      )}
    </span>
  )
}

export function TemplatePhoto({
  block,
  update,
}: {
  block: DetailBlock
  update: (patch: Partial<DetailBlock>) => void
}) {
  const [error, setError] = useState("")
  function select(file?: File) {
    if (!file) return
    if (
      ![
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/avif",
        "image/gif",
      ].includes(file.type)
    ) {
      setError("Chọn ảnh PNG, JPEG, WebP, AVIF hoặc GIF.")
      return
    }
    setError("")
    update({ imageFile: file })
  }
  return (
    <div className="grid gap-2">
      <label
        className="grid cursor-pointer gap-2 rounded-xl border border-dashed p-4"
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) e.preventDefault()
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files.length) {
            e.preventDefault()
            e.stopPropagation()
            select(e.dataTransfer.files[0])
          }
        }}
      >
        Chọn hoặc thả ảnh minh họa
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
          onChange={(e) => {
            select(e.target.files?.[0])
            e.target.value = ""
          }}
        />
      </label>
      {block.imageFile && (
        <div className="flex items-center gap-2">
          <ProductPhoto
            file={block.imageFile}
            className="size-14 rounded-lg object-cover"
          />
          <Button
            type="button"
            variant="ghost"
            onClick={() => update({ imageFile: undefined })}
          >
            Xóa ảnh
          </Button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

export function TemplatePreview({ block }: { block: DetailBlock }) {
  const { template, title, body, eyebrow, specs } = block
  const surfaceStyle =
    block.colorMode === "theme"
      ? {
          backgroundColor: "var(--preview-elevated)",
          borderColor: "var(--preview-border)",
        }
      : undefined
  const heading = (
    <div className="grid min-w-0 gap-3">
      {eyebrow && (
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{
            color:
              block.colorMode === "theme"
                ? "var(--preview-accent-text)"
                : undefined,
          }}
        >
          {eyebrow}
        </p>
      )}
      {title && (
        <h3
          className="font-bold tracking-tight whitespace-pre-line"
          style={{ fontSize: block.titleSize, lineHeight: 1.05 }}
        >
          {title}
        </h3>
      )}
      {body && (
        <p className="text-sm leading-relaxed whitespace-pre-line opacity-85">
          {body}
        </p>
      )}
    </div>
  )
  return (
    <section
      className="@container grid gap-6 px-5 py-10 wrap-anywhere"
      style={{
        backgroundColor:
          block.colorMode === "theme" ? "var(--preview-bg)" : block.background,
        color: block.colorMode === "theme" ? "var(--preview-fg)" : block.color,
        textAlign: block.align,
      }}
    >
      {template === "hero" || template === "imageText" ? (
        <div
          className={`grid items-center gap-5 @min-[360px]:grid-cols-2 ${template === "imageText" && block.imageSide === "left" ? "[&>img]:-order-1" : ""}`}
        >
          {heading}
          {block.imageFile && (
            <ProductPhoto
              file={block.imageFile}
              className="w-full rounded-xl object-contain"
            />
          )}
        </div>
      ) : (
        heading
      )}
      {template === "metrics" && (
        <div className="grid grid-cols-2 gap-2 @min-[380px]:grid-cols-4">
          {(block.metrics ?? [])
            .filter((item) => item.value || item.label || item.note)
            .map((item, i) => (
              <div
                key={i}
                className="grid gap-1 border border-current/20 bg-current/5 p-3 text-start"
                style={surfaceStyle}
              >
                <strong className="text-2xl">{item.value || "—"}</strong>
                <span className="text-xs font-semibold">
                  {item.label || "Tiêu đề"}
                </span>
                {item.note && (
                  <span className="text-xs opacity-75">{item.note}</span>
                )}
              </div>
            ))}
        </div>
      )}
      {template === "comparison" && (
        <div className="grid gap-3 @min-[380px]:grid-cols-2">
          {(block.columns ?? []).map((column, i) => (
            <article
              key={i}
              className="grid content-start gap-2 rounded-xl border border-current/20 bg-current/5 p-4 text-start"
              style={surfaceStyle}
            >
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: "var(--preview-accent-text)" }}
              >
                {column.title || `Lựa chọn ${i + 1}`}
              </p>
              <h4 className="text-lg font-bold">
                {column.body || "Mô tả lựa chọn"}
              </h4>
              {column.points.filter(Boolean).map((point, j) => (
                <p key={j} className="border-t border-current/15 pt-2 text-sm">
                  {point}
                </p>
              ))}
            </article>
          ))}
        </div>
      )}
      {template === "numbered" && (
        <div className="grid gap-2 @min-[380px]:grid-cols-2">
          {specs.map((item, i) => (
            <article
              key={i}
              className="flex items-start gap-3 rounded-xl border border-current/20 bg-current/5 p-3 text-start"
              style={surfaceStyle}
            >
              <strong
                className="text-lg"
                style={{ color: "var(--preview-accent-text)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </strong>
              <div>
                <h4 className="font-semibold">{item.label}</h4>
                <p className="mt-1 text-sm opacity-80">{item.value}</p>
              </div>
            </article>
          ))}
        </div>
      )}
      {template === "features" && (
        <div className="grid gap-2 @min-[380px]:grid-cols-3">
          {specs.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-current/20 bg-current/5 p-3 text-start"
              style={surfaceStyle}
            >
              <h4 className="font-semibold">{item.label}</h4>
              <p className="mt-2 text-sm whitespace-pre-line opacity-80">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
      {template === "technical" && (
        <dl
          className="overflow-hidden rounded-xl border border-current/20 text-start"
          style={surfaceStyle}
        >
          {specs.map((item, i) => (
            <div
              key={i}
              className="grid grid-cols-[2fr_3fr] gap-3 border-b border-current/15 bg-current/5 px-4 py-2 text-sm last:border-0"
              style={surfaceStyle}
            >
              <dt className="font-semibold">{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
