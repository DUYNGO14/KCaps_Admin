"use client"

import { useCallback, useEffect, useState, type FormEvent } from "react"
import { RiRefreshLine, RiUserAddLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type StaffUser = { id: string; name: string; email: string; active: boolean; createdAt: string }

export function StaffManagement() {
  const [users, setUsers] = useState<StaffUser[]>([])
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [createdPassword, setCreatedPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/auth/staff", { cache: "no-store" })
      const result = await response.json() as { users?: StaffUser[]; error?: string }
      if (!response.ok) throw new Error(result.error ?? "Không tải được danh sách nhân viên.")
      setUsers(result.users ?? [])
      setError("")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tải được danh sách nhân viên.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void loadUsers(), 0)
    return () => window.clearTimeout(timer)
  }, [loadUsers])

  function generatePassword() {
    const bytes = crypto.getRandomValues(new Uint8Array(18))
    setPassword(Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join(""))
    setCreatedPassword("")
  }

  async function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError("")
    setCreatedPassword("")
    try {
      const response = await fetch("/api/auth/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      })
      const result = await response.json() as { user?: StaffUser; error?: string }
      if (!response.ok) throw new Error(result.error ?? "Không tạo được tài khoản.")
      setCreatedPassword(password)
      setName("")
      setEmail("")
      setPassword("")
      await loadUsers()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không tạo được tài khoản.")
    } finally {
      setPending(false)
    }
  }

  async function toggleActive(user: StaffUser) {
    setError("")
    try {
      const response = await fetch(`/api/auth/staff/${encodeURIComponent(user.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) throw new Error(result.error ?? "Không cập nhật được tài khoản.")
      await loadUsers()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không cập nhật được tài khoản.")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Quản lý nhân viên</h1>
        <p className="text-sm text-muted-foreground">Tạo tài khoản nội bộ và bật hoặc vô hiệu hóa quyền đăng nhập.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tạo tài khoản nhân viên</CardTitle>
          <CardDescription>Nhân viên đăng nhập bằng email và mật khẩu được cấp tại đây.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={createUser}>
            <FieldGroup className="grid gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="staff-name">Tên nhân viên</FieldLabel>
                <Input id="staff-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required />
              </Field>
              <Field>
                <FieldLabel htmlFor="staff-email">Email</FieldLabel>
                <Input id="staff-email" type="email" autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
              </Field>
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="staff-password">Mật khẩu ban đầu (ít nhất 12 ký tự)</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input id="staff-password" type="text" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={1024} required />
                  <Button type="button" variant="outline" onClick={generatePassword}>Tạo mật khẩu an toàn</Button>
                </div>
              </Field>
              {createdPassword ? <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm md:col-span-2">Tài khoản đã tạo. Mật khẩu ban đầu: <strong className="break-all">{createdPassword}</strong></p> : null}
              {error ? <p role="alert" className="text-sm text-destructive md:col-span-2">{error}</p> : null}
              <div className="md:col-span-2">
                <Button type="submit" disabled={pending}>
                  <RiUserAddLine data-icon="inline-start" />
                  {pending ? "Đang tạo…" : "Tạo tài khoản"}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Tài khoản nhân viên</CardTitle>
            <CardDescription>{users.length} tài khoản</CardDescription>
          </div>
          <Button variant="outline" size="icon" aria-label="Tải lại danh sách" onClick={() => void loadUsers()} disabled={loading}>
            <RiRefreshLine />
          </Button>
        </CardHeader>
        <CardContent>
          {error ? <p role="alert" className="mb-4 text-sm text-destructive">{error}</p> : null}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead>Ngày tạo</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell><Badge variant={user.active ? "default" : "secondary"}>{user.active ? "Đang hoạt động" : "Đã vô hiệu hóa"}</Badge></TableCell>
                    <TableCell>{new Date(user.createdAt).toLocaleDateString("vi-VN")}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => void toggleActive(user)}>
                        {user.active ? "Vô hiệu hóa" : "Kích hoạt lại"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && users.length === 0 ? <TableRow><TableCell colSpan={5} className="py-8 text-center text-muted-foreground">Chưa có tài khoản nhân viên.</TableCell></TableRow> : null}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
