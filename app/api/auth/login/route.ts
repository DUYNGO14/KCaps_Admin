import { NextResponse } from "next/server"

import { authenticate } from "@/lib/auth/service"
import { hasValidOrigin, setAuthCookies } from "@/lib/auth/http"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 })
  let input: { email?: unknown; password?: unknown }
  try {
    input = await request.json()
  } catch {
    return NextResponse.json({ error: "Dữ liệu đăng nhập không hợp lệ." }, { status: 400 })
  }
  if (typeof input.email !== "string" || typeof input.password !== "string" || input.email.length > 254 || input.password.length > 1024) {
    return NextResponse.json({ error: "Vui lòng nhập email và mật khẩu hợp lệ." }, { status: 400 })
  }
  try {
    const tokens = authenticate(input.email, input.password)
    if (!tokens) return NextResponse.json({ error: "Email hoặc mật khẩu không đúng." }, { status: 401 })
    return setAuthCookies(NextResponse.json(tokens), tokens)
  } catch {
    return NextResponse.json({ error: "Máy chủ chưa được cấu hình đăng nhập." }, { status: 503 })
  }
}
