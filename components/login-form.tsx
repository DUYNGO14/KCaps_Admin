"use client"

import { useEffect, useState, type FormEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { RiMoonLine, RiSunLine } from "@remixicon/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { refreshAuthSession } from "@/lib/auth/client"

export function LoginForm({ className = "" }: { className?: string }) {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    void refreshAuthSession().then((response) => {
      if (active && response.ok) {
        router.replace("/")
        router.refresh()
      }
    }).catch(() => undefined)
    return () => { active = false }
  }, [router])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError("")
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json() as { error?: string }
      if (!response.ok) {
        setError(result.error ?? "Không thể đăng nhập. Vui lòng thử lại.")
        return
      }
      router.replace("/")
      router.refresh()
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={`relative w-full ${className}`}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Chuyển giao diện sáng hoặc tối"
        className="absolute -top-14 right-0 rounded-full"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      >
        <RiSunLine className="hidden dark:block" />
        <RiMoonLine className="block dark:hidden" />
      </Button>

      <Card className="overflow-hidden rounded-3xl border-border/70 bg-card p-0 shadow-2xl shadow-black/10">
        <CardContent className="grid p-0 md:min-h-[520px] md:grid-cols-2">
          <div className="flex items-center justify-center p-6 sm:p-10 md:p-9 lg:p-12">
            <form className="w-full max-w-sm" onSubmit={submit}>
              <FieldGroup className="gap-6">
                <div className="flex flex-col items-center gap-2 text-center">
                  <p className="text-xs font-semibold tracking-[0.22em] text-primary uppercase">Kcapz Admin</p>
                  <h1 className="text-2xl font-bold tracking-tight">Chào mừng trở lại</h1>
                  <p className="text-sm text-muted-foreground">Đăng nhập bằng tài khoản do quản trị viên cấp</p>
                </div>

                <FieldGroup className="gap-4">
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      autoComplete="username"
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="name@example.com"
                      maxLength={254}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
                    <Input
                      autoComplete="current-password"
                      id="password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Nhập mật khẩu"
                      maxLength={1024}
                      required
                    />
                  </Field>
                </FieldGroup>

                {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}

                <Button className="w-full rounded-full" type="submit" disabled={pending}>
                  {pending ? "Đang đăng nhập…" : "Đăng nhập"}
                </Button>
                <p className="text-center text-xs text-muted-foreground">Liên hệ quản trị viên nếu bạn cần cấp hoặc đặt lại tài khoản.</p>
              </FieldGroup>
            </form>
          </div>

          <div className="relative order-first min-h-56 overflow-hidden bg-muted md:order-last md:min-h-full">
            <Image
              src="/login-light.png"
              alt="Minh họa bàn phím Kcapz"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-center dark:hidden"
            />
            <Image
              src="/login-dark.png"
              alt="Minh họa bàn phím Kcapz trong giao diện tối"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="hidden object-cover object-center dark:block"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
