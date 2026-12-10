import { useState } from "react"
import { ProductPhoto } from "@/components/product-photos"
import { Button } from "@/components/ui/button"
import type { DetailBlock } from "@/lib/products"

type Template = NonNullable<DetailBlock["template"]>
export const templates = {
  hero: { label: "Giới thiệu kèm ảnh", kind: "image" },
  features: { label: "Thẻ tính năng", kind: "specs" },
  featureList: { label: "Danh sách mô tả", kind: "specs" },
  technical: { label: "Thông số kỹ thuật", kind: "specs" },
  attributeTable: { label: "Bảng thông tin sản phẩm", kind: "specs" },
  statement: { label: "Thông điệp kết", kind: "text" },
  metrics: { label: "Dải số liệu nổi bật", kind: "specs" },
  imageText: { label: "Ảnh kèm nội dung", kind: "image" },
  imageFeature: { label: "Ảnh lớn và thông tin", kind: "specs" },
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
      ) : layout === "imageFeature" ? (
        <span className="flex w-3/4 items-center gap-1">
          <i className="grid flex-1 gap-1">
            <i className="h-1.5 w-8 rounded bg-white/85" />
            <i className="h-1 w-6 rounded bg-white/35" />
          </i>
          <i className="h-8 w-12 rounded bg-neutral-600" />
        </span>
      ) : layout === "technical" || layout === "attributeTable" ? (
        <span className="grid w-3/5 gap-1">
          {[0, 1, 2].map((n) => (
            <i key={n} className="h-1.5 rounded-sm bg-white/35" />
          ))}
        </span>
      ) : layout === "features" ||
        layout === "featureList" ||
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

const inlineInput =
  "w-full rounded border border-transparent bg-transparent px-1 py-0.5 transition-colors hover:border-current/20 focus:border-current/40 focus:outline-none"
const inlineTextarea = `${inlineInput} min-h-9 resize-y whitespace-pre-wrap [field-sizing:content]`

export function TemplatePreview({
  block,
  onChange,
}: {
  block: DetailBlock
  onChange: (patch: Partial<DetailBlock>) => void
}) {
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
      {(eyebrow?.trim() || (block.template && block.template !== "metrics")) && (
        <p
          className="text-xs font-semibold tracking-widest uppercase"
          style={{
            color:
              block.colorMode === "theme"
                ? "var(--preview-accent-text)"
                : undefined,
          }}
        >
          <input
            aria-label="Sửa dòng nhãn"
            className={`${inlineInput} text-xs font-semibold tracking-widest uppercase`}
            value={eyebrow ?? ""}
            placeholder="Dòng nhãn"
            onChange={(e) => onChange({ eyebrow: e.target.value })}
          />
        </p>
      )}
      {(title.trim() || (block.template && block.template !== "metrics")) && (
        <h3
          className="font-bold tracking-tight whitespace-pre-line"
          style={{ fontSize: block.titleSize, lineHeight: 1.05 }}
        >
          <textarea
            aria-label="Sửa tiêu đề mô tả"
            className={`${inlineTextarea} resize-none`}
            rows={1}
            value={title}
            placeholder="Nhập tiêu đề"
            onChange={(e) => onChange({ title: e.target.value })}
          />
        </h3>
      )}
      {(body ||
        block.template === "hero" ||
        block.template === "imageText" ||
        block.template === "imageFeature" ||
        block.template === "statement") && (
        <div className="text-sm leading-relaxed whitespace-pre-line opacity-85">
          <textarea
            aria-label="Sửa nội dung mô tả"
            className={`${inlineTextarea} min-h-16`}
            rows={3}
            value={body}
            placeholder="Nhập nội dung"
            onChange={(e) => onChange({ body: e.target.value })}
          />
        </div>
      )}
    </div>
  )
  return (
    <section
      className="@container grid gap-6 px-5 py-10 wrap-anywhere [&_input]:[text-align:inherit] [&_textarea]:[text-align:inherit]"
      style={{
        backgroundColor:
          block.colorMode === "theme" ? "var(--preview-bg)" : block.background,
        color: block.colorMode === "theme" ? "var(--preview-fg)" : block.color,
        textAlign: block.align,
      }}
    >
      {template === "imageFeature" ? (
        <>
          <div className="mx-auto grid max-w-4xl gap-3">{heading}</div>
          <div
            className="grid overflow-hidden rounded-2xl border border-current/15 bg-current/5 @min-[520px]:grid-cols-2"
            style={surfaceStyle}
          >
            <div className="flex flex-col justify-center gap-8 p-6 @min-[760px]:p-10">
              {specs.slice(0, 2).map((item, i) => (
                <div key={i} className="grid gap-2">
                  <strong className="text-3xl font-semibold tracking-tight">
                    <input
                      aria-label={`Sửa giá trị nổi bật ${i + 1}`}
                      className={inlineInput}
                      value={item.value}
                      placeholder="Giá trị nổi bật"
                      onChange={(e) => onChange({ specs: block.specs.map((v, n) => n === i ? { ...v, value: e.target.value } : v) })}
                    />
                  </strong>
                  <span className="text-sm opacity-75">
                    <input
                      aria-label={`Sửa mô tả giá trị ${i + 1}`}
                      className={inlineInput}
                      value={item.label}
                      placeholder="Mô tả ngắn"
                      onChange={(e) => onChange({ specs: block.specs.map((v, n) => n === i ? { ...v, label: e.target.value } : v) })}
                    />
                  </span>
                </div>
              ))}
            </div>
            {block.imageFile ? (
              <ProductPhoto file={block.imageFile} className="h-full min-h-64 w-full object-cover" />
            ) : (
              <div className="grid min-h-64 place-items-center bg-current/5 text-sm opacity-60">Thêm ảnh minh họa</div>
            )}
          </div>
        </>
      ) : template === "hero" || template === "imageText" ? (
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
      ) : template === "metrics" && !title.trim() && !eyebrow?.trim() ? null : (
        heading
      )}
      {template === "metrics" &&
        (block.metrics ?? []).some(
          (item) => item.value.trim() || item.label.trim() || item.note.trim()
        ) && (
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 12rem), 1fr))" }}
        >
          {(block.metrics ?? [])
            .map((item, index) => ({ item, index }))
            .filter(({ item }) => item.value.trim() || item.label.trim() || item.note.trim())
            .map(({ item, index }) => (
            <div
              key={index}
              className="grid gap-1 border border-current/20 bg-current/5 p-3"
              style={surfaceStyle}
            >
              {item.value.trim() && <strong className="text-2xl">
                <input
                  aria-label={`Sửa số liệu ${index + 1}`}
                  className={inlineInput}
                  value={item.value}
                  placeholder="Số liệu"
                  onChange={(e) =>
                    onChange({
                      metrics: block.metrics?.map((v, n) =>
                        n === index ? { ...v, value: e.target.value } : v
                      ),
                    })
                  }
                />
              </strong>}
              {item.label.trim() && <span className="text-xs font-semibold">
                <input
                  aria-label={`Sửa nhãn số liệu ${index + 1}`}
                  className={inlineInput}
                  value={item.label}
                  placeholder="Tiêu đề"
                  onChange={(e) =>
                    onChange({
                      metrics: block.metrics?.map((v, n) =>
                        n === index ? { ...v, label: e.target.value } : v
                      ),
                    })
                  }
                />
              </span>}
              {item.note.trim() && (
                <input
                  aria-label={`Sửa ghi chú số liệu ${index + 1}`}
                  className={`${inlineInput} text-xs opacity-75`}
                  value={item.note}
                  placeholder="Ghi chú"
                  onChange={(e) =>
                    onChange({
                      metrics: block.metrics?.map((v, n) =>
                        n === index ? { ...v, note: e.target.value } : v
                      ),
                    })
                  }
                />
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
              className="grid content-start gap-2 rounded-xl border border-current/20 bg-current/5 p-4"
              style={surfaceStyle}
            >
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: "var(--preview-accent-text)" }}
              >
                <input
                  aria-label={`Sửa tên lựa chọn ${i + 1}`}
                  className={inlineInput}
                  value={column.title}
                  placeholder={`Lựa chọn ${i + 1}`}
                  onChange={(e) =>
                    onChange({
                      columns: block.columns?.map((v, n) =>
                        n === i ? { ...v, title: e.target.value } : v
                      ),
                    })
                  }
                />
              </p>
              <h4 className="text-lg font-bold">
                <textarea
                  aria-label={`Sửa mô tả lựa chọn ${i + 1}`}
                  className={inlineTextarea}
                  rows={2}
                  value={column.body}
                  placeholder="Mô tả lựa chọn"
                  onChange={(e) =>
                    onChange({
                      columns: block.columns?.map((v, n) =>
                        n === i ? { ...v, body: e.target.value } : v
                      ),
                    })
                  }
                />
              </h4>
              {column.points.map((point, j) => (
                <p key={j} className="border-t border-current/15 pt-2 text-sm">
                  <input
                    aria-label={`Sửa đặc điểm ${j + 1} của lựa chọn ${i + 1}`}
                    className={inlineInput}
                    value={point}
                    placeholder="Đặc điểm"
                    onChange={(e) =>
                      onChange({
                        columns: block.columns?.map((v, n) =>
                          n === i
                            ? {
                                ...v,
                                points: v.points.map((p, k) =>
                                  k === j ? e.target.value : p
                                ),
                              }
                            : v
                        ),
                      })
                    }
                  />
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
              className="flex items-start gap-3 rounded-xl border border-current/20 bg-current/5 p-3"
              style={surfaceStyle}
            >
              <strong
                className="text-lg"
                style={{ color: "var(--preview-accent-text)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </strong>
              <div>
                <h4 className="font-semibold">
                  <input
                    aria-label={`Sửa tiêu đề tính năng ${i + 1}`}
                    className={inlineInput}
                    value={item.label}
                    placeholder="Tên tính năng"
                    onChange={(e) =>
                      onChange({
                        specs: block.specs.map((v, n) =>
                          n === i ? { ...v, label: e.target.value } : v
                        ),
                      })
                    }
                  />
                </h4>
                <p className="mt-1 text-sm opacity-80">
                  <textarea
                    aria-label={`Sửa nội dung tính năng ${i + 1}`}
                    className={`${inlineInput} resize-y`}
                    value={item.value}
                    placeholder="Mô tả"
                    rows={2}
                    onChange={(e) =>
                      onChange({
                        specs: block.specs.map((v, n) =>
                          n === i ? { ...v, value: e.target.value } : v
                        ),
                      })
                    }
                  />
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
      {template === "featureList" && (
        <ul className="grid gap-3">
          {specs.map((item, i) => (
            <li key={i} className="flex items-start gap-3 leading-relaxed">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-current opacity-80"
              />
              <p className="min-w-0 flex-1 text-sm">
                <strong>
                  <input
                    aria-label={`Sửa tiêu đề dòng ${i + 1}`}
                    className={inlineInput}
                    value={item.label}
                    placeholder="Tiêu đề"
                    onChange={(e) => onChange({ specs: block.specs.map((v, n) => n === i ? { ...v, label: e.target.value } : v) })}
                  />
                </strong>
                <textarea
                  aria-label={`Sửa mô tả dòng ${i + 1}`}
                  className={`${inlineInput} resize-y`}
                  rows={2}
                  value={item.value}
                  placeholder="Mô tả"
                  onChange={(e) => onChange({ specs: block.specs.map((v, n) => n === i ? { ...v, value: e.target.value } : v) })}
                />
              </p>
            </li>
          ))}
        </ul>
      )}
      {template === "features" && (
        <div className="grid gap-2 @min-[380px]:grid-cols-3">
          {specs.map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-current/20 bg-current/5 p-3"
              style={surfaceStyle}
            >
              <h4 className="font-semibold">
                <input
                  aria-label={`Sửa tên tính năng ${i + 1}`}
                  className={inlineInput}
                  value={item.label}
                  placeholder="Tên tính năng"
                  onChange={(e) =>
                    onChange({
                      specs: block.specs.map((v, n) =>
                        n === i ? { ...v, label: e.target.value } : v
                      ),
                    })
                  }
                />
              </h4>
              <textarea
                aria-label={`Sửa mô tả tính năng ${i + 1}`}
                className={`${inlineInput} mt-2 resize-y text-sm whitespace-pre-line opacity-80`}
                value={item.value}
                placeholder="Mô tả"
                rows={2}
                onChange={(e) =>
                  onChange({
                    specs: block.specs.map((v, n) =>
                      n === i ? { ...v, value: e.target.value } : v
                    ),
                  })
                }
              />
            </div>
          ))}
        </div>
      )}
      {(template === "technical" || template === "attributeTable") &&
        specs.some((item) => item.label.trim() || item.value.trim()) && (
        <dl
          className="overflow-hidden rounded-xl border border-current/20"
          style={surfaceStyle}
        >
          {specs
            .map((item, index) => ({ item, index }))
            .filter(({ item }) => item.label.trim() || item.value.trim())
            .map(({ item, index }) => (
            <div
              key={index}
              className="grid grid-cols-[2fr_3fr] gap-3 border-b border-current/15 bg-current/5 px-4 py-2 text-sm last:border-0"
              style={surfaceStyle}
            >
              <dt className="font-semibold">
                <input
                  aria-label={`Sửa tên thông tin ${index + 1}`}
                  className={inlineInput}
                  value={item.label}
                  placeholder="Tên thông tin"
                  onChange={(e) =>
                    onChange({
                      specs: block.specs.map((v, n) =>
                        n === index ? { ...v, label: e.target.value } : v
                      ),
                    })
                  }
                />
              </dt>
              <dd>
                <textarea
                  aria-label={`Sửa giá trị thông số ${index + 1}`}
                  className={inlineTextarea}
                  rows={2}
                  value={item.value}
                  placeholder="Giá trị"
                  onChange={(e) =>
                    onChange({
                      specs: block.specs.map((v, n) =>
                        n === index ? { ...v, value: e.target.value } : v
                      ),
                    })
                  }
                />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
