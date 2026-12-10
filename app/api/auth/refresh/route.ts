import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { authError, clearAuthCookies, hasValidOrigin, setAuthCookies } from "@/lib/auth/http"
import { REFRESH_COOKIE, rotateRefreshToken } from "@/lib/auth/service"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 })
  try {
    const jar = await cookies()
    const tokens = rotateRefreshToken(jar.get(REFRESH_COOKIE)?.value ?? "")
    if (!tokens) return clearAuthCookies(NextResponse.json({ error: "Phiên đăng nhập đã hết hạn." }, { status: 401 }))
    return setAuthCookies(NextResponse.json(tokens), tokens)
  } catch (error) {
    if (error instanceof Error && error.message.includes("AUTH_TOKEN_SECRET")) {
      return NextResponse.json({ error: "Máy chủ chưa được cấu hình đăng nhập." }, { status: 503 })
    }
    return authError(error)
  }
}
