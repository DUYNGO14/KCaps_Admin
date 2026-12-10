import { NextResponse } from "next/server"
import { authError } from "@/lib/auth/http"
import { requireUser } from "@/lib/auth/service"

export const maxDuration = 60
export const runtime = "nodejs"

type IncomingImage = { name?: string; type?: string; data?: string }

const allowedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
])
const maxImageBytes = 3 * 1024 * 1024

export async function POST(request: Request) {
  try {
    await requireUser()
  } catch (error) {
    return authError(error)
  }
  const origin = request.headers.get("origin")
  if (origin && new URL(origin).origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Yêu cầu không cùng nguồn." },
      { status: 403 }
    )
  }
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "Chưa cấu hình OPENAI_API_KEY trên server." },
      { status: 503 }
    )
  }
  let body: { text?: unknown; images?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    )
  }
  if (typeof body.text !== "string" || !body.text.trim()) {
    return NextResponse.json(
      { error: "Hãy dán nội dung sản phẩm trước khi phân tích." },
      { status: 400 }
    )
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0)
  if (contentLength > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Tổng dung lượng yêu cầu vượt giới hạn 5 MB." },
      { status: 413 }
    )
  }
  if (body.text.length > 40_000) {
    return NextResponse.json(
      { error: "Nội dung quá dài. Giới hạn là 40.000 ký tự." },
      { status: 413 }
    )
  }
  if (!Array.isArray(body.images) || body.images.length > 12) {
    return NextResponse.json(
      { error: "Tối đa 12 ảnh cho mỗi lần phân tích." },
      { status: 400 }
    )
  }
  const images: IncomingImage[] = body.images
  let imageBytes = 0
  const imageContent = []
  for (const image of images) {
    if (
      !image ||
      typeof image.data !== "string" ||
      !allowedImageTypes.has(image.type ?? "")
    ) {
      return NextResponse.json(
        { error: "Ảnh cần ở định dạng JPEG, PNG, WebP hoặc GIF." },
        { status: 400 }
      )
    }
    const match = image.data.match(
      /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/
    )
    if (!match || match[1] !== image.type) {
      return NextResponse.json(
        { error: "Không đọc được dữ liệu một trong các ảnh." },
        { status: 400 }
      )
    }
    imageBytes += Math.floor((match[2].length * 3) / 4)
    if (imageBytes > maxImageBytes) {
      return NextResponse.json(
        { error: "Tổng dung lượng ảnh gửi AI tối đa 3 MB." },
        { status: 413 }
      )
    }
    imageContent.push({
      type: "image_url",
      image_url: { url: image.data, detail: "low" },
    })
  }

  const system = `Bạn sắp xếp nội dung sản phẩm KICAP thành các khối mô tả có thể chỉnh sửa. Chỉ dùng thông tin có trong nguồn, không bịa thông số, giá, lợi ích hoặc dữ kiện. Bỏ câu quảng cáo kêu gọi cuối bài, video và câu hỏi không thuộc mô tả. Dùng hình ảnh người dùng tải lên, trả imageIndex 1-based phù hợp với từng khối. Chọn template trong hero, features, featureList, attributeTable, technical, statement, metrics, imageText, imageFeature, comparison, numbered. Dùng featureList cho các điểm nổi bật dạng dòng có nhãn và mô tả. Dùng attributeTable cho từ ba cặp tên–giá trị ngắn được cung cấp rõ ràng; đây là bảng thông tin linh hoạt, không phải bảng thông số chính. Dùng imageFeature cho một ảnh lớn kèm tối đa hai ý mô tả nổi bật. Chỉ dùng technical khi sản phẩm là bàn phím, với đúng 15 trường Model, SKU KICAP, Layout, Case, Mount, Plate, Acoustic structure, Kết nối, Polling rate, Pin, Màn hình, Keycap bản PBT, Keycap bản PC, Phần mềm, Phân loại KICAP; giữ trống mục không có trong nguồn và bỏ các thông số khác. Với sản phẩm không phải bàn phím, không dùng technical; nội dung dạng mô tả dùng featureList hoặc numbered. Trả JSON object duy nhất theo schema: {"blocks":[{"template":"hero","eyebrow":"","title":"","body":"","imageIndex":1,"specs":[{"label":"","value":""}],"metrics":[{"value":"","label":"","note":""}],"columns":[{"title":"","body":"","points":[]}]}]}. Với comparison columns có đúng hai mục. Tách thông tin thành các cặp label/value. Giữ văn phong tiếng Việt rõ ràng, tránh lặp.`
  const userContent = [{ type: "text", text: body.text }, ...imageContent]
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
      }),
      signal: AbortSignal.timeout(50_000),
      cache: "no-store",
    })
    if (!response.ok) {
      const detail = await response.text()
      console.error(
        "OpenAI description request failed",
        response.status,
        detail.slice(0, 500)
      )
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "AI đang bận. Hãy thử lại sau."
              : "AI chưa thể phân tích nội dung lúc này.",
        },
        { status: response.status === 429 ? 429 : 502 }
      )
    }
    const result = await response.json()
    const content = result.choices?.[0]?.message?.content
    if (typeof content !== "string")
      throw new Error("OpenAI returned no content")
    return NextResponse.json(JSON.parse(content), {
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    console.error("Description generation failed", error)
    return NextResponse.json(
      {
        error:
          error instanceof DOMException && error.name === "TimeoutError"
            ? "Phân tích hết thời gian chờ. Hãy thử lại hoặc dùng chế độ quy tắc."
            : "Không kết nối được AI. Hãy thử lại hoặc dùng chế độ quy tắc.",
      },
      { status: 502 }
    )
  }
}
