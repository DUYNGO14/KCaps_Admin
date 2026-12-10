import { NextResponse } from "next/server"

import { authError, hasValidOrigin } from "@/lib/auth/http"
import { requireAdmin, setStaffActive } from "@/lib/auth/service"

export const runtime = "nodejs"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasValidOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 })
  try {
    await requireAdmin()
    const { id } = await params
    const input = await request.json() as { active?: unknown }
    if (typeof input.active !== "boolean") {
      return NextResponse.json({ error: "Trạng thái tài khoản không hợp lệ." }, { status: 400 })
    }
    if (!setStaffActive(id, input.active)) return NextResponse.json({ error: "Không tìm thấy tài khoản nhân viên." }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    return authError(error)
  }
}
