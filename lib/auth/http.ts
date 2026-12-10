import { NextResponse } from "next/server"

import { ACCESS_COOKIE, REFRESH_COOKIE, type AuthTokens } from "@/lib/auth/service"

export function setAuthCookies(response: NextResponse, tokens: AuthTokens) {
  const secure = process.env.NODE_ENV === "production"
  response.cookies.set(ACCESS_COOKIE, tokens.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 15 * 60,
  })
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  })
  return response
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
  response.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })
  return response
}

export function hasValidOrigin(request: Request) {
  const origin = request.headers.get("origin")
  if (!origin) return true
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch {
    return false
  }
}

export function authError(error: unknown) {
  const message = error instanceof Error ? error.message : ""
  if (message === "UNAUTHENTICATED") return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 })
  if (message === "FORBIDDEN") return NextResponse.json({ error: "Bạn không có quyền thực hiện thao tác này." }, { status: 403 })
  return NextResponse.json({ error: "Không thể xử lý yêu cầu." }, { status: 500 })
}
