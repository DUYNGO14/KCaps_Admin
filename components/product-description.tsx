import { useRef, useState } from "react"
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
  RiSparkling2Line,
} from "@remixicon/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TECHNICAL_FIELDS, type DetailBlock } from "@/lib/products"
import {
  analyzeDescriptionByRules,
  attachDescriptionImages,
  createBlocksFromAi,
  type DescriptionImage,
} from "@/lib/description-import"
import { ProductPhoto } from "@/components/product-photos"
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
  featureList: "Danh sách mô tả",
  technical: "Thông số chính",
  attributeTable: "Bảng thông tin sản phẩm",
  statement: "Câu kết",
  metrics: "Số liệu nổi bật",
  imageText: "Ảnh và nội dung",
  imageFeature: "Ảnh lớn và thông tin",
  comparison: "So sánh hai lựa chọn",
  numbered: "Danh sách tính năng",
}

export function prepareSpecs(block: DetailBlock): DetailBlock {
  return block
}

type DescriptionLayoutId = "highlights" | "highlightsPhoto" | "longForm"

const descriptionLayouts: {
  id: DescriptionLayoutId
  label: string
  description: string
}[] = [
  {
    id: "highlights",
    label: "Mô tả và điểm nổi bật",
    description: "Phần giới thiệu kèm các dòng mô tả nổi bật.",
  },
  {
    id: "highlightsPhoto",
    label: "Điểm nổi bật và ảnh thực tế",
    description: "Giới thiệu, các dòng mô tả và ảnh minh họa.",
  },
  {
    id: "longForm",
    label: "Bài viết nhiều đoạn",
    description: "Các phần văn bản riêng cho hướng dẫn và nội dung dài.",
  },
]

function makeDescriptionLayout(id: DescriptionLayoutId): DetailBlock[] {
  const intro = {
    ...newBlock("image", "hero"),
    eyebrow: "GIỚI THIỆU",
    title: "Giới thiệu sản phẩm",
    colorMode: "theme" as const,
    align: "left" as const,
  }
  const highlights = {
    ...newBlock("specs", "featureList"),
    title: "Đặc điểm nổi bật",
    colorMode: "theme" as const,
    align: "left" as const,
    specs: Array.from({ length: id === "highlightsPhoto" ? 6 : 5 }, (_, index) => ({
      label: `Đặc điểm ${index + 1}`,
      value: "",
    })),
  }

  if (id === "highlights") return [intro, highlights]

  if (id === "highlightsPhoto") {
    const photo = {
      ...newBlock("image", "imageText"),
      title: "Ảnh chụp thực tế",
      colorMode: "theme" as const,
      align: "left" as const,
    }
    return [intro, highlights, photo]
  }

  return [
    { ...newBlock("text"), title: "Mô tả chi tiết", colorMode: "theme" },
    { ...newBlock("text"), title: "Lưu ý", colorMode: "theme" },
    { ...newBlock("text"), title: "Chi tiết thêm", colorMode: "theme" },
  ]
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
    specs:
      template === "technical"
        ? TECHNICAL_FIELDS.map((label) => ({ label, value: "" }))
        : template === "imageFeature"
        ? [
            { label: "", value: "" },
            { label: "", value: "" },
          ]
        : [{ label: "", value: "" }],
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
            aria-label={`${block.template === "features" ? "Tên tính năng" : "Tên thông số"} ${index + 1}`}
            placeholder={
              block.template === "features" || block.template === "featureList" || block.template === "numbered"
                ? "Tên tính năng"
                : "Tên thông số"
            }
            value={row.label}
            onChange={(e) => change(index, "label", e.target.value)}
          />
          <textarea
            aria-label={row.label || `Giá trị ${index + 1}`}
            rows={2}
            className="min-h-9 w-full resize-y rounded-3xl border border-transparent bg-input/50 px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            placeholder={
              block.template === "comparison" || block.template === "numbered"
                ? "Mô tả"
                : "Giá trị (không bắt buộc)"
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
              block.template === "imageFeature"
            }
            onClick={() =>
              update({ specs: block.specs.filter((_, i) => i !== index) })
            }
          >
            <RiDeleteBinLine />
          </Button>
        </div>
      ))}
      {block.template !== "imageFeature" && (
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
          {block.template === "numbered" || block.template === "features" || block.template === "featureList"
            ? "Thêm thẻ tính năng"
            : "Thêm dòng thông số"}
        </Button>
      )}
    </div>
  )
}

export function DescriptionEditor({
  blocks,
  onChange,
  images,
  onImagesChange,
}: {
  blocks: DetailBlock[]
  onChange: (blocks: DetailBlock[]) => void
  images: DescriptionImage[]
  onImagesChange: (images: DescriptionImage[]) => void
}) {
  const dragging = useRef<string | null>(null)
  const [source, setSource] = useState("")
  const [mode, setMode] = useState<"rules" | "ai">("rules")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const textArea = useRef<HTMLTextAreaElement>(null)
  function appendImages(files: FileList | File[]) {
    const selected = Array.from(files)
    const accepted = selected.filter((file) =>
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)
    )
    if (selected.length !== accepted.length) {
      setError("Chỉ hỗ trợ ảnh JPEG, PNG, WebP hoặc GIF.")
      return
    }
    if (!accepted.length) {
      setError("Chọn ảnh JPEG, PNG, WebP hoặc GIF.")
      return
    }
    if (images.length + accepted.length > 30) {
      setError("Tối đa 30 ảnh cho mỗi lần soạn mô tả.")
      return
    }
    if (accepted.some((file) => file.size > 3 * 1024 * 1024)) {
      setError("Mỗi ảnh dùng để phân tích tối đa 3 MB.")
      return
    }
    const next = [
      ...images,
      ...accepted.map((file) => ({ id: crypto.randomUUID(), file })),
    ]
    const tokens = accepted
      .map((_, index) => `[ANH_${images.length + index + 1}]`)
      .join(" ")
    const textarea = textArea.current
    if (textarea) {
      const start = textarea.selectionStart,
        end = textarea.selectionEnd
      setSource(source.slice(0, start) + tokens + source.slice(end))
      requestAnimationFrame(() => {
        textarea.focus()
        textarea.setSelectionRange(start + tokens.length, start + tokens.length)
      })
    } else setSource((current) => current + `\n${tokens}`)
    onImagesChange(next)
    setError("")
  }
  function removeImage(index: number) {
    onImagesChange(images.filter((_, i) => i !== index))
    setSource((value) =>
      value
        .replace(new RegExp(`\\s*\\[ANH_${index + 1}\\]`, "gi"), "")
        .replace(/\[ANH_(\d+)\]/gi, (_, n: string) =>
          Number(n) > index + 1 ? `[ANH_${Number(n) - 1}]` : `[ANH_${n}]`
        )
    )
  }
  async function generate() {
    if (!source.trim()) {
      setError("Dán nội dung mô tả trước khi tạo bố cục.")
      return
    }
    setBusy(true)
    setError("")
    try {
      let suggested: DetailBlock[]
      if (mode === "rules") suggested = analyzeDescriptionByRules(source)
      else {
        const encoded = await Promise.all(
          images.map(
            (image) =>
              new Promise<{ name: string; type: string; data: string }>(
                (resolve, reject) => {
                  const reader = new FileReader()
                  reader.onload = () =>
                    resolve({
                      name: image.file.name,
                      type: image.file.type,
                      data: String(reader.result),
                    })
                  reader.onerror = () =>
                    reject(new Error("Không đọc được tệp ảnh."))
                  reader.readAsDataURL(image.file)
                }
              )
          )
        )
        const response = await fetch("/api/description", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: source, images: encoded }),
        })
        const data = await response.json()
        if (!response.ok)
          throw new Error(data.error || "Không thể phân tích nội dung.")
        suggested = createBlocksFromAi(data)
        if (Array.isArray(data.blocks))
          for (const [index, raw] of data.blocks.entries()) {
            const imageIndex =
              raw && typeof raw === "object"
                ? (raw as { imageIndex?: unknown }).imageIndex
                : undefined
            if (
              typeof imageIndex === "number" &&
              imageIndex > 0 &&
              imageIndex <= images.length &&
              suggested[index]
            )
              suggested[index].imageFile = images[imageIndex - 1].file
          }
      }
      if (!suggested.length)
        throw new Error(
          "Chưa nhận diện được bố cục. Hãy bổ sung tiêu đề và gạch đầu dòng, hoặc thử chế độ AI."
        )
      suggested = attachDescriptionImages(suggested, images, source)
      const blank =
        blocks.length === 1 &&
        blocks[0].kind === "text" &&
        !blocks[0].title &&
        !blocks[0].body
      onChange([...(blank ? [] : blocks), ...suggested])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không thể tạo bố cục.")
    } finally {
      setBusy(false)
    }
  }
  function addTemplates(keys: typeof templateKeys) {
    const additions = keys.map((template) => ({
      ...newBlock(templates[template].kind, template),
      background:
        template === "hero" || template === "technical" ? "#191c19" : "#111315",
      color: "#ffffff",
      titleSize: template === "hero" || template === "statement" ? 36 : 28,
      align: template === "hero" ? ("left" as const) : ("center" as const),
    }))
    appendBlocks(additions)
  }
  function appendBlocks(additions: DetailBlock[]) {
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
        <h3 className="font-semibold">Dán nội dung để tạo bố cục</h3>
        <p className="text-sm text-muted-foreground">
          Dán văn bản nguồn. Thêm tối đa 12 ảnh JPEG, PNG, WebP hoặc GIF, mỗi
          ảnh tối đa 3 MB. Kéo thả, chọn tệp hoặc dán ảnh. Mã ảnh xuất hiện
          trong nội dung.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={mode === "rules" ? "default" : "outline"}
            onClick={() => setMode("rules")}
          >
            Theo quy tắc
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === "ai" ? "default" : "outline"}
            onClick={() => setMode("ai")}
          >
            <RiSparkling2Line />
            AI phân tích
          </Button>
        </div>
        <textarea
          ref={textArea}
          aria-label="Nội dung nguồn mô tả sản phẩm"
          rows={9}
          value={source}
          onChange={(e) => setSource(e.target.value)}
          onPaste={(e) => {
            const files = Array.from(e.clipboardData.files)
            if (files.length) {
              e.preventDefault()
              appendImages(files)
            }
          }}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("Files")) e.preventDefault()
          }}
          onDrop={(e) => {
            if (e.dataTransfer.files.length) {
              e.preventDefault()
              appendImages(e.dataTransfer.files)
            }
          }}
          placeholder="Dán mô tả sản phẩm vào đây. Ví dụ: 1. Thiết kế & Layout…"
          className="min-h-44 rounded-xl border bg-background p-3 text-sm"
        />
        <label className="grid cursor-pointer gap-2 rounded-xl border border-dashed p-3 text-sm">
          Thêm ảnh hoặc kéo thả ảnh vào ô soạn
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            onChange={(e) => {
              if (e.target.files) appendImages(e.target.files)
              e.target.value = ""
            }}
          />
        </label>
        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {images.map((image, index) => (
              <div key={image.id} className="grid gap-1 rounded-xl border p-2">
                <ProductPhoto
                  file={image.file}
                  className="aspect-video w-full rounded-lg object-contain"
                />
                <code className="text-xs">[ANH_{index + 1}]</code>
                <span className="truncate text-xs text-muted-foreground">
                  {image.file.name}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => removeImage(index)}
                >
                  Xóa ảnh
                </Button>
              </div>
            ))}
          </div>
        )}
        <Button
          type="button"
          disabled={busy || !source.trim()}
          onClick={generate}
        >
          {busy
            ? "Đang phân tích…"
            : mode === "ai"
              ? "Tạo bố cục bằng AI"
              : "Tạo bố cục theo quy tắc"}
        </Button>
        {mode === "ai" && (
          <p className="text-xs text-muted-foreground">
            Văn bản và ảnh sẽ gửi tới OpenAI để phân tích. Cần cấu hình
            OPENAI_API_KEY trên server.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
      <div className="grid gap-3 rounded-2xl border p-4">
        <h3 className="font-semibold">Bố cục kết hợp</h3>
        <div className="grid gap-2 sm:grid-cols-3">
          {descriptionLayouts.map((layout) => (
            <button
              key={layout.id}
              type="button"
              className="grid content-start gap-2 rounded-xl border p-3 text-left hover:bg-muted focus-visible:ring-2"
              onClick={() => appendBlocks(makeDescriptionLayout(layout.id))}
            >
              <span className="font-medium">{layout.label}</span>
              <span className="text-xs text-muted-foreground">
                {layout.description}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-3 rounded-2xl border p-4">
        <h3 className="font-semibold">Chọn mẫu thiết kế</h3>
        <p className="text-xs text-muted-foreground">
          Thông số chính chỉ dành cho bàn phím. Dùng Bảng thông tin sản phẩm cho các cặp tên–giá trị ngắn, hoặc Danh sách mô tả cho nội dung dài.
        </p>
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
                    value={block.title}
                    onChange={(e) => update({ title: e.target.value })}
                  />
                </label>
                {block.template === "hero" && (
                  <TemplatePhoto block={block} update={update} />
                )}
                {block.template === "imageFeature" && (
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
                        <textarea
                          rows={2}
                          className="min-h-9 resize-y rounded-xl border bg-background p-2 font-normal"
                          placeholder="Mô tả ngắn (không bắt buộc)"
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

export function DescriptionPreview({
  blocks,
  onChange,
}: {
  blocks: DetailBlock[]
  onChange: (blocks: DetailBlock[]) => void
}) {
  const visible = blocks.filter(
    (b) =>
      b.title.trim() ||
      b.imageFile ||
      b.eyebrow?.trim() ||
      b.body.trim() ||
      b.imageUrl.trim() ||
      (b.template === "metrics" &&
        (b.metrics ?? []).some(
          (item) => item.value.trim() || item.label.trim() || item.note.trim()
        )) ||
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
          <TemplatePreview
            key={block.id}
            block={block}
            onChange={(patch) =>
              onChange(
                blocks.map((item) =>
                  item.id === block.id ? { ...item, ...patch } : item
                )
              )
            }
          />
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
            className="flex min-w-0 flex-col gap-3 p-5 wrap-anywhere sm:p-7 [&_input]:[text-align:inherit] [&_textarea]:[text-align:inherit] [&_th]:[text-align:inherit] [&_td]:[text-align:inherit]"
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
            {(block.title ||
              block.kind === "text" ||
              block.kind === "specs") && (
              <h3
                className="font-bold tracking-tight"
                style={{ fontSize: block.titleSize, lineHeight: 1.15 }}
              >
                  <textarea
                  aria-label="Sửa tiêu đề mô tả"
                    className="min-h-9 w-full resize-none whitespace-pre-wrap rounded border border-transparent bg-transparent px-1 py-0.5 [field-sizing:content] hover:border-current/20 focus:border-current/40 focus:outline-none"
                    rows={1}
                  value={block.title}
                  placeholder="Nhập tiêu đề"
                  onChange={(e) =>
                    onChange(
                      blocks.map((item) =>
                        item.id === block.id
                          ? { ...item, title: e.target.value }
                          : item
                      )
                    )
                  }
                />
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
            {(block.body || block.kind === "text") && (
              <div className="leading-relaxed whitespace-pre-line">
                <textarea
                  aria-label="Sửa nội dung mô tả"
                  className="min-h-16 w-full resize-y whitespace-pre-wrap rounded border border-transparent bg-transparent px-1 py-0.5 [field-sizing:content] hover:border-current/20 focus:border-current/40 focus:outline-none"
                  rows={3}
                  value={block.body}
                  placeholder="Nhập nội dung"
                  onChange={(e) =>
                    onChange(
                      blocks.map((item) =>
                        item.id === block.id
                          ? { ...item, body: e.target.value }
                          : item
                      )
                    )
                  }
                />
              </div>
            )}
            {block.kind === "specs" && block.specs.some((row) => row.label.trim() || row.value.trim()) && (
              <table className="w-full table-fixed text-sm">
                <tbody>
                  {block.specs
                    .map((row, index) => ({ row, index }))
                    .filter(({ row }) => row.label.trim() || row.value.trim())
                    .map(({ row, index }) => (
                    <tr key={index} className="border-b border-current/20">
                      <th scope="row" className="w-2/5 py-2 pr-2 text-inherit">
                        <input
                          aria-label={`Sửa tên thông số ${index + 1}`}
                          className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 hover:border-current/20 focus:border-current/40 focus:outline-none"
                          value={row.label}
                          placeholder="Thông số"
                          onChange={(e) =>
                            onChange(
                              blocks.map((item) =>
                                item.id === block.id
                                  ? {
                                      ...item,
                                      specs: item.specs.map((spec, n) =>
                                        n === index
                                          ? { ...spec, label: e.target.value }
                                          : spec
                                      ),
                                    }
                                  : item
                              )
                            )
                          }
                        />
                      </th>
                      <td className="py-2">
                        <textarea
                          aria-label={`Sửa giá trị thông số ${index + 1}`}
                          className="min-h-9 w-full resize-y whitespace-pre-wrap rounded border border-transparent bg-transparent px-1 py-1 [field-sizing:content] hover:border-current/20 focus:border-current/40 focus:outline-none"
                          rows={2}
                          value={row.value}
                          placeholder="Giá trị"
                          onChange={(e) =>
                            onChange(
                              blocks.map((item) =>
                                item.id === block.id
                                  ? {
                                      ...item,
                                      specs: item.specs.map((spec, n) =>
                                        n === index
                                          ? { ...spec, value: e.target.value }
                                          : spec
                                      ),
                                    }
                                  : item
                              )
                            )
                          }
                        />
                      </td>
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
