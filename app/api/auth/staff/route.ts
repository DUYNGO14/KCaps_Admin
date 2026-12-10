import { NextResponse } from "next/server"

import { authError, hasValidOrigin } from "@/lib/auth/http"
import { createStaffUser, listStaff, requireAdmin } from "@/lib/auth/service"

export const runtime = "nodejs"

export async function GET() {
  try {
    await requireAdmin()
    return NextResponse.json({ users: listStaff() })
  } catch (error) {
    return authError(error)
  }
}

export async function POST(request: Request) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 })
  try {
    await requireAdmin()
    const input = await request.json() as { name?: unknown; email?: unknown; password?: unknown }
    if (typeof input.name !== "string" || input.name.trim().length < 2 || input.name.trim().length > 100) {
      return NextResponse.json({ error: "Tên cần có từ 2 đến 100 ký tự." }, { status: 400 })
    }
    if (typeof input.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length > 254) {
      return NextResponse.json({ error: "Email không hợp lệ." }, { status: 400 })
    }
    if (typeof input.password !== "string" || input.password.length < 12 || input.password.length > 1024) {
      return NextResponse.json({ error: "Mật khẩu cần có ít nhất 12 ký tự." }, { status: 400 })
    }
    return NextResponse.json({ user: createStaffUser({ name: input.name, email: input.email, password: input.password }) }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && /UNIQUE constraint failed: users.email/.test(error.message)) {
      return NextResponse.json({ error: "Email này đã có tài khoản." }, { status: 409 })
    }
    return authError(error)
  }
}
