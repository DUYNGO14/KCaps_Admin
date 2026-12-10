import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { clearAuthCookies, hasValidOrigin } from "@/lib/auth/http"
import { REFRESH_COOKIE, revokeRefreshToken } from "@/lib/auth/service"

export const runtime = "nodejs"

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 })
  const jar = await cookies()
  revokeRefreshToken(jar.get(REFRESH_COOKIE)?.value)
  return clearAuthCookies(NextResponse.json({ success: true }))
}
