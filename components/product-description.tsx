import { useRef } from "react"
import Image from "next/image"
import {
  RiAddLine,
  RiArrowDownLine,
  RiArrowUpLine,
  RiCodeLine,
  RiDeleteBinLine,
  RiDraggable,
  RiImageLine,
  RiTableLine,
  RiText,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { DetailBlock } from "@/lib/products"
import {
  templates,
  templateKeys,
  TemplatePhoto,
  TemplatePreview,
  TemplateThumbnail,
} from "@/components/description-templates"

const kinds = {
  text: { label: "Văn bản", icon: RiText },
  image: { label: "Hình ảnh", icon: RiImageLine },
  specs: { label: "Bảng thông số", icon: RiTableLine },
  html: { label: "HTML/CSS", icon: RiCodeLine },
}
const templateInputNames: Record<string, string> = {
  hero: "Tiêu đề nổi bật",
  features: "Điểm nổi bật",
  technical: "Thông số chính",
  statement: "Câu kết",
  metrics: "Số liệu nổi bật",
  imageText: "Ảnh và nội dung",
  comparison: "So sánh hai lựa chọn",
  numbered: "Danh sách tính năng",
}

const requiredSpecs = [
  "Model",
  "SKU KICAP",
  "Layout",
  "Case",
  "Mounting",
  "PCB",
  "Plate",
  "Kết nối",
  "Polling rate",
  "Pins",
  "Switches",
  "Keycaps",
  "RGB",
  "Phần mềm",
  "Màu sắc",
  "Bảo hành",
]

export function prepareSpecs(block: DetailBlock): DetailBlock {
  if (block.kind !== "specs" || block.template === "features") return block
  const extra = block.specs.filter(
    (row) => row.label.trim() || row.value.trim()
  )
  const required = requiredSpecs.map((label) => {
    const index = extra.findIndex(
      (row) => row.label.trim().toLowerCase() === label.toLowerCase()
    )
    return { label, value: index < 0 ? "" : extra.splice(index, 1)[0].value }
  })
  return { ...block, specs: [...required, ...extra] }
}

export function newBlock(
  kind: DetailBlock["kind"],
  template?: DetailBlock["template"]
): DetailBlock {
  const comparison = template === "comparison"
  return prepareSpecs({
    id: crypto.randomUUID(),
    kind,
    template,
    title: "",
    body: "",
    imageUrl: "",
    specs: [{ label: "", value: "" }],
    columns: comparison
      ? [
          { title: "", body: "", points: [""] },
          { title: "", body: "", points: [""] },
        ]
      : undefined,
    metrics:
      template === "metrics"
        ? [
            { label: "", value: "", note: "" },
            { label: "", value: "", note: "" },
            { label: "", value: "", note: "" },
            { label: "", value: "", note: "" },
          ]
        : undefined,
    imageSide: "right",
    background: "#ffffff",
    colorMode: "theme",
    color: "#202124",
    titleSize: 28,
    align: "left",
    frameHeight: kind === "html" ? 360 : undefined,
  })
}

const fieldClass = "flex min-w-0 flex-col gap-1.5 text-sm font-medium"
const selectClass = "h-9 rounded-xl border bg-background px-2 text-sm"

function SpecFields({
  block,
  update,
}: {
  block: DetailBlock
  update: (patch: Partial<DetailBlock>) => void
}) {
  function change(index: number, field: "label" | "value", value: string) {
    update({
      specs: block.specs.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      ),
    })
  }
  return (
    <div className="flex flex-col gap-2">
      {block.specs.map((row, index) => (
        <div
          key={index}
          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] items-center gap-2"
        >
          <Input
            required
            readOnly={
              block.template !== "features" && index < requiredSpecs.length
            }
            aria-label={`${block.template === "features" ? "Tên tính năng" : "Tên thông số"} ${index + 1}`}
            placeholder={
              block.template === "features" ? "Tên tính năng" : "Tên thông số"
            }
            value={row.label}
            onChange={(e) => change(index, "label", e.target.value)}
          />
          <Input
            required
            aria-label={row.label || `Giá trị ${index + 1}`}
            pattern={
              block.template !== "features" && index < requiredSpecs.length
                ? ".*\\S.*"
                : undefined
            }
            placeholder={
              block.template === "features" ||
              block.template === "comparison" ||
              block.template === "numbered"
                ? "Mô tả"
                : "Giá trị"
            }
            value={row.value}
            onChange={(e) => change(index, "value", e.target.value)}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Xóa dòng ${index + 1}`}
            disabled={
              block.specs.length === 1 ||
              (block.template !== "features" && index < requiredSpecs.length)
            }
            onClick={() =>
              update({ specs: block.specs.filter((_, i) => i !== index) })
            }
          >
            <RiDeleteBinLine />
          </Button>
        </div>
      ))}
      <Button
        className="self-start"
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          update({ specs: [...block.specs, { label: "", value: "" }] })
        }
      >
        <RiAddLine />
        {block.template === "features" || block.template === "numbered"
          ? "Thêm thẻ tính năng"
          : "Thêm dòng"}
      </Button>
    </div>
  )
}

export function DescriptionEditor({
  blocks,
  onChange,
}: {
  blocks: DetailBlock[]
  onChange: (blocks: DetailBlock[]) => void
}) {
  const dragging = useRef<string | null>(null)
  function addTemplates(keys: typeof templateKeys) {
    const additions = keys.map((template) => ({
      ...newBlock(templates[template].kind, template),
      background:
        template === "hero" || template === "technical" ? "#191c19" : "#111315",
      color: "#ffffff",
      titleSize: template === "hero" || template === "statement" ? 36 : 28,
      align: template === "hero" ? ("left" as const) : ("center" as const),
    }))
    const onlyBlank =
      blocks.length === 1 &&
      blocks[0].kind === "text" &&
      !blocks[0].template &&
      !blocks[0].title &&
      !blocks[0].body
    onChange([...(onlyBlank ? [] : blocks), ...additions])
  }
  function move(from: number, to: number) {
    if (from < 0 || to < 0 || to >= blocks.length || from === to) return
    const ordered = [...blocks]
    ordered.splice(to, 0, ordered.splice(from, 1)[0])
    onChange(ordered)
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 rounded-2xl border p-4">
        <h3 className="font-semibold">Chọn mẫu thiết kế</h3>
        <Button
          type="button"
          variant="secondary"
          onClick={() => addTemplates(templateKeys)}
        >
          Thêm bộ 4 phần kiểu QK100
        </Button>
        <div className="grid grid-cols-2 gap-2">
          {templateKeys.map((key) => (
            <button
              key={key}
              type="button"
              className="grid gap-2 rounded-xl border p-2 text-left text-sm font-medium hover:bg-muted focus-visible:ring-2"
              onClick={() => addTemplates([key])}
            >
              <TemplateThumbnail layout={key} />
              {templates[key].label}
            </button>
          ))}
        </div>
      </div>
      {blocks.map((block, index) => {
        const { label, icon: Icon } = kinds[block.kind]
        const update = (patch: Partial<DetailBlock>) =>
          onChange(
            blocks.map((b) => (b.id === block.id ? { ...b, ...patch } : b))
          )
        return (
          <fieldset
            key={block.id}
            aria-label={`${label} ${index + 1}`}
            className="flex min-w-0 flex-col gap-4 rounded-2xl border p-4"
            onDragOver={(e) => {
              if (dragging.current) e.preventDefault()
            }}
            onDrop={(e) => {
              if (dragging.current) {
                e.preventDefault()
                move(
                  blocks.findIndex((b) => b.id === dragging.current),
                  index
                )
                dragging.current = null
              }
            }}
          >
            <div className="flex items-center gap-1">
              <span
                draggable
                title="Kéo để sắp xếp"
                className="cursor-grab text-muted-foreground"
                onDragStart={(e) => {
                  dragging.current = block.id
                  e.dataTransfer.setData("text/plain", block.id)
                  e.dataTransfer.effectAllowed = "move"
                }}
                onDragEnd={() => {
                  dragging.current = null
                }}
              >
                <RiDraggable className="size-4" />
              </span>
              <span className="mr-auto inline-flex items-center gap-2 font-semibold">
                <Icon className="size-4" />
                {block.template ? templateInputNames[block.template] : label}
              </span>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={index === 0}
                aria-label="Di chuyển lên"
                onClick={() => move(index, index - 1)}
              >
                <RiArrowUpLine />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={index === blocks.length - 1}
                aria-label="Di chuyển xuống"
                onClick={() => move(index, index + 1)}
              >
                <RiArrowDownLine />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                aria-label="Xóa khối"
                onClick={() =>
                  onChange(blocks.filter((b) => b.id !== block.id))
                }
              >
                <RiDeleteBinLine />
              </Button>
            </div>
            <label className={fieldClass}>
              Màu sắc của khối
              <select
                className={selectClass}
                value={block.colorMode ?? "design"}
                onChange={(e) =>
                  update({
                    colorMode: e.target.value === "theme" ? "theme" : "design",
                  })
                }
              >
                <option value="theme">Theo website KICAP</option>
                <option value="design">Giữ màu thiết kế</option>
              </select>
            </label>
            {block.kind === "html" ? (
              <>
                <label className={fieldClass}>
                  Mã HTML và CSS
                  <textarea
                    required
                    spellCheck={false}
                    rows={8}
                    className="rounded-xl border bg-background p-3 font-mono text-sm"
                    placeholder={
                      "<style>h2 { color: #3457ad; }</style>\n<h2>Điểm nổi bật</h2>"
                    }
                    value={block.body}
                    onChange={(e) => update({ body: e.target.value })}
                  />
                </label>
                <label className={fieldClass}>
                  Chiều cao khối (px)
                  <Input
                    type="number"
                    min={80}
                    max={4000}
                    required
                    value={block.frameHeight ?? ""}
                    onChange={(e) =>
                      update({
                        frameHeight: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                </label>
              </>
            ) : (
              <>
                {block.template && (
                  <label className={fieldClass}>
                    Dòng chữ trên tiêu đề
                    <Input
                      value={block.eyebrow ?? ""}
                      onChange={(e) => update({ eyebrow: e.target.value })}
                    />
                  </label>
                )}
                <label className={fieldClass}>
                  {block.template === "hero"
                    ? "Tiêu đề lớn"
                    : block.template === "imageText"
                      ? "Tiêu đề nội dung"
                      : "Tiêu đề"}
                  <Input
                    required={Boolean(block.template)}
                    value={block.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                {block.template === "hero" && (
                  <TemplatePhoto block={block} update={update} />
                )}
                {block.template === "imageText" && (
                  <>
                    <TemplatePhoto block={block} update={update} />
                    <label className={fieldClass}>
                      Vị trí ảnh
                      <select
                        className={selectClass}
                        value={block.imageSide ?? "right"}
                        onChange={(e) =>
                          update({
                            imageSide:
                              e.target.value === "left" ? "left" : "right",
                          })
                        }
                      >
                        <option value="right">Bên phải</option>
                        <option value="left">Bên trái</option>
                      </select>
                    </label>
                  </>
                )}
                {block.template === "metrics" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {block.metrics?.map((metric, i) => (
                      <fieldset
                        key={i}
                        className="grid gap-2 rounded-xl border p-3"
                      >
                        <strong>Số liệu {i + 1}</strong>
                        <Input
                          aria-label={`Nhãn số liệu ${i + 1}`}
                          placeholder="Giá trị lớn, ví dụ 8.000mAh"
                          value={metric.value}
                          onChange={(e) =>
                            update({
                              metrics: block.metrics?.map((v, n) =>
                                n === i ? { ...v, value: e.target.value } : v
                              ),
                            })
                          }
                        />
                        <Input
                          aria-label={`Tiêu đề số liệu ${i + 1}`}
                          placeholder="Tiêu đề, ví dụ Pin dung lượng lớn"
                          value={metric.label}
                          onChange={(e) =>
                            update({
                              metrics: block.metrics?.map((v, n) =>
                                n === i ? { ...v, label: e.target.value } : v
                              ),
                            })
                          }
                        />
                        <Input
                          aria-label={`Ghi chú số liệu ${i + 1}`}
                          placeholder="Ghi chú thêm (không bắt buộc)"
                          value={metric.note}
                          onChange={(e) =>
                            update({
                              metrics: block.metrics?.map((v, n) =>
                                n === i ? { ...v, note: e.target.value } : v
                              ),
                            })
                          }
                        />
                      </fieldset>
                    ))}
                  </div>
                )}
                {block.template === "comparison" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {block.columns?.map((column, i) => (
                      <fieldset
                        key={i}
                        className="grid content-start gap-2 rounded-xl border p-3"
                      >
                        <strong>Lựa chọn {i + 1}</strong>
                        <Input
                          required
                          aria-label={`Tên lựa chọn ${i + 1}`}
                          placeholder="Ví dụ: Pearl White"
                          value={column.title}
                          onChange={(e) =>
                            update({
                              columns: block.columns?.map((v, n) =>
                                n === i ? { ...v, title: e.target.value } : v
                              ),
                            })
                          }
                        />
                        <Input
                          placeholder="Mô tả ngắn"
                          value={column.body}
                          onChange={(e) =>
                            update({
                              columns: block.columns?.map((v, n) =>
                                n === i ? { ...v, body: e.target.value } : v
                              ),
                            })
                          }
                        />
                        {column.points.map((point, j) => (
                          <div key={j} className="flex gap-1">
                            <Input
                              aria-label={`Đặc điểm lựa chọn ${i + 1} dòng ${j + 1}`}
                              placeholder="Đặc điểm"
                              value={point}
                              onChange={(e) =>
                                update({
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
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={column.points.length === 1}
                              aria-label="Xóa đặc điểm"
                              onClick={() =>
                                update({
                                  columns: block.columns?.map((v, n) =>
                                    n === i
                                      ? {
                                          ...v,
                                          points: v.points.filter(
                                            (_, k) => k !== j
                                          ),
                                        }
                                      : v
                                  ),
                                })
                              }
                            >
                              ×
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="justify-self-start"
                          onClick={() =>
                            update({
                              columns: block.columns?.map((v, n) =>
                                n === i
                                  ? { ...v, points: [...v.points, ""] }
                                  : v
                              ),
                            })
                          }
                        >
                          <RiAddLine />
                          Thêm đặc điểm
                        </Button>
                      </fieldset>
                    ))}
                  </div>
                )}
                {block.kind === "image" && !block.template && (
                  <label className={fieldClass}>
                    Đường dẫn ảnh
                    <Input
                      type="url"
                      required
                      pattern="https?://.+"
                      placeholder="https://…"
                      value={block.imageUrl}
                      onChange={(e) => update({ imageUrl: e.target.value })}
                    />
                  </label>
                )}
                {block.kind === "specs" ? (
                  <SpecFields block={block} update={update} />
                ) : (
                  <label className={fieldClass}>
                    {block.kind === "image" && !block.template
                      ? "Chú thích ảnh"
                      : "Nội dung"}
                    <textarea
                      rows={3}
                      className="rounded-xl border bg-background p-3 font-normal"
                      value={block.body}
                      onChange={(e) => update({ body: e.target.value })}
                    />
                  </label>
                )}
                <div className="flex flex-wrap items-end gap-x-4 gap-y-3 border-t pt-3">
                  <label className={fieldClass}>
                    Màu chữ
                    <input
                      disabled={block.colorMode === "theme"}
                      type="color"
                      className="h-9 w-12 cursor-pointer"
                      value={block.color}
                      onChange={(e) => update({ color: e.target.value })}
                    />
                  </label>
                  <label className={fieldClass}>
                    Màu nền
                    <input
                      disabled={block.colorMode === "theme"}
                      type="color"
                      className="h-9 w-12 cursor-pointer"
                      value={block.background}
                      onChange={(e) => update({ background: e.target.value })}
                    />
                  </label>
                  <label className={fieldClass}>
                    Cỡ tiêu đề
                    <select
                      className={selectClass}
                      value={block.titleSize}
                      onChange={(e) =>
                        update({ titleSize: Number(e.target.value) })
                      }
                    >
                      {[20, 28, 36, 48].map((n) => (
                        <option key={n} value={n}>
                          {n} px
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={fieldClass}>
                    Căn lề
                    <select
                      className={selectClass}
                      value={block.align}
                      onChange={(e) =>
                        update({
                          align: e.target.value as DetailBlock["align"],
                        })
                      }
                    >
                      <option value="left">Trái</option>
                      <option value="center">Giữa</option>
                      <option value="right">Phải</option>
                    </select>
                  </label>
                </div>
              </>
            )}
          </fieldset>
        )
      })}
      <div aria-label="Thêm khối mô tả" className="flex flex-wrap gap-2">
        {(Object.keys(kinds) as DetailBlock["kind"][]).map((kind) => (
          <Button
            key={kind}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onChange([...blocks, newBlock(kind)])}
          >
            <RiAddLine />
            {kinds[kind].label}
          </Button>
        ))}
      </div>
    </div>
  )
}

export function DescriptionPreview({ blocks }: { blocks: DetailBlock[] }) {
  const visible = blocks.filter(
    (b) =>
      b.title.trim() ||
      b.imageFile ||
      b.eyebrow?.trim() ||
      b.body.trim() ||
      b.imageUrl.trim() ||
      (b.kind === "specs" && b.specs.some((row) => row.label || row.value))
  )
  if (!visible.length)
    return (
      <p className="rounded-2xl border border-dashed border-(--preview-border) bg-(--preview-bg) px-5 py-10 text-center text-sm text-(--preview-muted)">
        Nhập mô tả để xem trước tại đây.
      </p>
    )
  return (
    <div className="overflow-hidden rounded-2xl border">
      {visible.map((block) =>
        block.template ? (
          <TemplatePreview key={block.id} block={block} />
        ) : block.kind === "html" ? (
          <iframe
            key={block.id}
            sandbox=""
            referrerPolicy="no-referrer"
            title="Bản xem trước HTML/CSS"
            className="block w-full border-0"
            style={{
              colorScheme: block.colorMode === "theme" ? "inherit" : "light",
              backgroundColor:
                block.colorMode === "theme" ? "var(--preview-bg)" : "#fff",
            }}
            height={block.frameHeight ?? 360}
            srcDoc={`<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'"><style>${block.colorMode === "theme" ? ":root{color-scheme:light dark}body{background:light-dark(#f6f6f2,#161916);color:light-dark(#171817,#f0eee7)}" : ""}*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}img{max-width:100%;height:auto}</style></head><body>${block.body}</body></html>`}
          />
        ) : (
          <section
            key={block.id}
            className="flex min-w-0 flex-col gap-3 p-5 wrap-anywhere sm:p-7"
            style={{
              backgroundColor:
                block.colorMode === "theme"
                  ? "var(--preview-bg)"
                  : block.background,
              color:
                block.colorMode === "theme" ? "var(--preview-fg)" : block.color,
              textAlign: block.align,
            }}
          >
            {block.title && (
              <h3
                className="font-bold tracking-tight"
                style={{ fontSize: block.titleSize, lineHeight: 1.15 }}
              >
                {block.title}
              </h3>
            )}
            {block.kind === "image" && /^https?:\/\//i.test(block.imageUrl) && (
              <Image
                src={block.imageUrl}
                unoptimized
                alt={block.title || block.body || "Ảnh sản phẩm"}
                width={1000}
                height={650}
                className="h-auto w-full rounded-lg"
              />
            )}
            {block.body && (
              <p className="leading-relaxed whitespace-pre-line">
                {block.body}
              </p>
            )}
            {block.kind === "specs" && (
              <table className="w-full table-fixed text-sm">
                <tbody>
                  {block.specs
                    .filter((row) => row.label || row.value)
                    .map((row, i) => (
                      <tr key={i} className="border-b border-current/20">
                        <th
                          scope="row"
                          className="w-2/5 py-2 pr-2 text-inherit"
                        >
                          {row.label}
                        </th>
                        <td className="py-2">{row.value}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </section>
        )
      )}
    </div>
  )
}
