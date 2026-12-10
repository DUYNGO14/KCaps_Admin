import type { DetailBlock } from "@/lib/products"

export type DescriptionImage = { id: string; file: File }
type Section = { title: string; lines: string[] }

function makeBlock(
  template: NonNullable<DetailBlock["template"]>,
  title: string,
  body = "",
  eyebrow = ""
): DetailBlock {
  return {
    id: crypto.randomUUID(),
    kind:
      template === "hero" || template === "imageText"
        ? "image"
        : template === "statement"
          ? "text"
          : "specs",
    template,
    title,
    body,
    eyebrow,
    imageUrl: "",
    imageSide: "right",
    specs: [],
    metrics:
      template === "metrics"
        ? Array.from({ length: 4 }, () => ({ label: "", value: "", note: "" }))
        : undefined,
    columns:
      template === "comparison"
        ? [
            { title: "", body: "", points: [""] },
            { title: "", body: "", points: [""] },
          ]
        : undefined,
    background: "#111315",
    color: "#fff",
    colorMode: "theme",
    align: "left",
    titleSize: template === "hero" || template === "statement" ? 36 : 28,
  }
}

function cleanLine(line: string) {
  return line
    .replace(/\\([\\`*_{}\[\]()#+.!|>-])/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim()
}

function parseHeading(line: string) {
  const value = cleanLine(line.trim())
  const match = value.match(/^(?:#{1,4}\s+)?(?:(\d{1,2})\s*[.)、]\s*)?\*{0,2}(.+?)\*{0,2}$/)
  if (!match) return null
  const title = match[2].trim()
  // Numbered prose and short bold lines are headings; ordinary numbered list items are not.
  if (/^\d{1,2}\s*[.)、]/.test(value) && title.length > 90) return null
  if (/^[-•●▪◦*+]\s+/.test(line.trim())) return null
  if (!match[1] && !/^#{1,4}\s+/.test(line.trim()) && !/^\*\*.+\*\*$/.test(line.trim())) return null
  return title
}

function sectionsFromText(source: string): Section[] {
  const sections: Section[] = []
  let active: Section = { title: "", lines: [] }
  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const original = raw.trim()
    if (
      !original ||
      /^\[ANH_\d+\]$/i.test(original) ||
      /^(?:-{3,}|_{3,}|\*{3,})$/.test(original)
    ) continue
    const heading = parseHeading(original)
    if (heading) {
      if (active.title || active.lines.length) sections.push(active)
      active = { title: heading, lines: [] }
      continue
    }
    const line = cleanLine(original.replace(/^\s*(?:[-•●▪◦*+]\s+|\d+\s*[.)、]\s+)/, ""))
    if (line) active.lines.push(line)
  }
  if (active.title || active.lines.length) sections.push(active)
  return sections
}

function splitLabel(line: string, fallback: string) {
  const match = line.match(/^(.{2,72}?):\s*(.+)$/)
  return match
    ? { label: match[1].replace(/\s*\([^)]*\)\s*$/, "").trim(), value: match[2].trim() }
    : { label: fallback, value: line }
}

function isCompactAttributeList(lines: string[]) {
  return (
    lines.length >= 3 &&
    lines.every((line) => {
      const pair = line.match(/^(.{2,56}?):\s*(.{1,60})$/)
      return Boolean(pair && pair[1].trim().length <= 40)
    })
  )
}

function sectionTemplate(title: string, lines: string[]) {
  const value = title.toLocaleLowerCase("vi")
  if (/switch|phiên bản|lựa chọn|màu sắc|color|thông số|thông tin kỹ thuật|cấu hình|đặc điểm|nổi bật|features/.test(value)) return "featureList" as const
  if (/cấu trúc|cảm giác gõ|kết nối|pin|phần mềm|thiết kế|layout|keycap|âm thanh|tính năng/.test(value))
    return "features" as const
  return lines.length >= 2 ? ("features" as const) : ("numbered" as const)
}

function findSwitchOptions(lines: string[]) {
  const candidates = lines.filter((line) =>
    /(?:switch|linear|silent|tactile|clicky|pearl\s*white|silent\s*blue)/i.test(line) &&
    /\b(?:\d[\d.,]*\s*(?:₫|đ|vnd)|(?:Pearl\s*White|Silent\s*Blue))/i.test(line)
  )
  return candidates.slice(0, 4).map((line) => {
    const price = line.match(/\(?((?:\d{1,3}(?:[.,]\d{3})+|\d+)\s*(?:₫|đ|VND))\)?/i)?.[1] ?? ""
    const name = line.match(/(?:CIDOO\s+)?([\p{L}][\p{L}\d -]{1,35}?)(?=\s*\(|\s*[-–—:]|$)/iu)?.[1]?.trim()
    const title = name || line.split(/[(:–—-]/)[0].trim()
    const body = price ? line.replace(price, "").replace(/[()]/g, " ").trim() : line
    return { title, body, points: [price ? `Giá: ${price}` : "", body].filter(Boolean) }
  })
}

/** Deterministic, editable layout suggestions for pasted product copy. */
export function analyzeDescriptionByRules(source: string): DetailBlock[] {
  const sections = sectionsFromText(source)
  if (!sections.length) return []
  const result: DetailBlock[] = []
  const isKeyboard = /bàn\s+phím|keyboard|phím\s+cơ/i.test(source)

  // A plain first line is commonly the product name, followed by one or more intro paragraphs.
  const first = sections[0]
  const likelyName = !first.title && first.lines.length > 1 ? first.lines[0] : ""
  if (likelyName && likelyName.length < 90) first.lines.shift()
  const introIndex = first.lines.findIndex((line) => line.length >= 70)
  const intro = introIndex >= 0 ? first.lines.splice(introIndex, 1)[0] : ""
  if (intro || likelyName) {
    const hero = makeBlock(
      "hero",
      likelyName || first.title || "Giới thiệu sản phẩm",
      intro,
      first.title && likelyName ? first.title : "GIỚI THIỆU"
    )
    result.push(hero)
  }

  const technicalRows: { label: string; value: string }[] = []
  for (const section of sections) {
    const title = section.title || "Thông tin sản phẩm"
    const titleKey = title.toLocaleLowerCase("vi")
    if (section === first && !section.lines.length) continue

    let lines = section.lines
    const switchOptions = findSwitchOptions(lines)
    if (switchOptions.length >= 2) {
      const block = makeBlock("comparison", "Chọn phiên bản phù hợp", "", title)
      block.columns = switchOptions.slice(0, 2)
      result.push(block)
      lines = lines.filter((line) => !/(?:switch|linear|silent|tactile|clicky|pearl\s*white|silent\s*blue)/i.test(line) || !/\b(?:\d[\d.,]*\s*(?:₫|đ|vnd)|(?:Pearl\s*White|Silent\s*Blue))/i.test(line))
      if (!lines.length) continue
    }

    const rows = lines.map((line) => splitLabel(line, title))
    const isTechnicalSection = /thông số|thông tin kỹ thuật|cấu hình|specification/.test(titleKey)
    const isTechnical = isKeyboard && isTechnicalSection
    const compactAttributes = !isKeyboard && isCompactAttributeList(lines)
    const isSales = /thông tin bán hàng|bảo hành|đặt trước|pre-order|video thực tế/.test(titleKey)
    if (isTechnical) {
      for (const row of rows) {
        if (row.label !== title) technicalRows.push(row)
      }
      continue
    }
    if (!lines.length) continue

    const template = isSales
      ? "statement"
      : compactAttributes
        ? "attributeTable"
      : isTechnicalSection
        ? "featureList"
        : sectionTemplate(title, lines)
    const block = makeBlock(template, title, template === "statement" ? lines.join("\n\n") : "", title.toLocaleUpperCase("vi"))
    if (template !== "statement") {
      block.specs = rows.map((row) => ({ label: row.label, value: row.value }))
    }
    result.push(block)
  }

  if (technicalRows.length) {
    const block = makeBlock("technical", "Thông số kỹ thuật", "", "THÔNG SỐ CHÍNH")
    block.specs = technicalRows.map((row) => ({ label: row.label, value: row.value }))
    result.push(block)
  }

  if (!result.length) {
    const block = makeBlock("numbered", "Thông tin sản phẩm", "", "CHI TIẾT")
    block.specs = sections.flatMap((section) => section.lines.map((line) => ({ label: section.title || "Thông tin", value: line })))
    result.push(block)
  }
  return result
}

export function attachDescriptionImages(
  blocks: DetailBlock[],
  images: DescriptionImage[],
  source: string
) {
  if (!images.length || !blocks.length) return blocks
  const placeholders = [...source.matchAll(/\[ANH_(\d+)\]/gi)]
  const result = blocks.map((block) => ({ ...block }))
  for (const match of placeholders) {
    const image = images[Number(match[1]) - 1]
    if (!image || result.some((block) => block.imageFile === image.file)) continue
    const target =
      result.find((block) => block.template === "hero" && !block.imageFile) ??
      result.find((block) => block.template === "imageFeature" && !block.imageFile) ??
      result.find((block) => block.template === "imageText" && !block.imageFile)
    if (target) target.imageFile = image.file
    else {
      const before = source.slice(0, match.index)
      const heading = [...before.matchAll(/^(?:\d+\s*[.)、]\s*|#{1,3}\s*)(.+)$/gm)].at(-1)?.[1] ?? "Hình ảnh sản phẩm"
      const imageBlock = makeBlock("imageText", cleanLine(heading))
      imageBlock.imageFile = image.file
      const index = result.findIndex((block) => block.title === heading)
      result.splice(index >= 0 ? index + 1 : result.length, 0, imageBlock)
    }
  }
  if (!result.some((block) => block.imageFile)) result[0].imageFile = images[0].file
  return result
}

export function createBlocksFromAi(value: unknown): DetailBlock[] {
  if (!value || typeof value !== "object" || !Array.isArray((value as { blocks?: unknown }).blocks)) {
    throw new Error("AI trả về dữ liệu không đúng định dạng.")
  }
  return (value as { blocks: unknown[] }).blocks.slice(0, 20).flatMap((raw): DetailBlock[] => {
    if (!raw || typeof raw !== "object") return []
    const item = raw as Record<string, unknown>
    const known = ["hero", "features", "featureList", "technical", "attributeTable", "statement", "metrics", "imageText", "imageFeature", "comparison", "numbered"] as const
    if (!known.includes(item.template as (typeof known)[number])) return []
    const template = item.template as (typeof known)[number]
    const block = makeBlock(template, typeof item.title === "string" ? item.title : "", typeof item.body === "string" ? item.body : "", typeof item.eyebrow === "string" ? item.eyebrow : "")
    if (Array.isArray(item.specs)) block.specs = item.specs.slice(0, 40).flatMap((row) => {
      if (!row || typeof row !== "object") return []
      const spec = row as Record<string, unknown>
      return [{ label: typeof spec.label === "string" ? spec.label : "", value: typeof spec.value === "string" ? spec.value : "" }]
    })
    if (Array.isArray(item.columns)) {
      const columns = item.columns as unknown[]
      block.columns = block.columns?.map((_, index) => {
      const value = columns[index]
      if (!value || typeof value !== "object") return { title: "", body: "", points: [""] }
      const column = value as Record<string, unknown>
      return { title: typeof column.title === "string" ? column.title : "", body: typeof column.body === "string" ? column.body : "", points: Array.isArray(column.points) ? column.points.filter((p): p is string => typeof p === "string").slice(0, 12) : [] }
      })
    }
    if (Array.isArray(item.metrics)) {
      const metrics = item.metrics as unknown[]
      block.metrics = block.metrics?.map((_, index) => {
      const value = metrics[index]
      if (!value || typeof value !== "object") return { label: "", value: "", note: "" }
      const metric = value as Record<string, unknown>
      return { label: typeof metric.label === "string" ? metric.label : "", value: typeof metric.value === "string" ? metric.value : "", note: typeof metric.note === "string" ? metric.note : "" }
      })
    }
    return [block]
  })
}
