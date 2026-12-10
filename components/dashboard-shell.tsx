"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { RiMoonLine, RiSunLine } from "@remixicon/react"

import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { getBreadcrumbByPath } from "@/lib/nav-data"
import type { UserRole } from "@/lib/auth/database"
import { refreshAuthSession } from "@/lib/auth/client"

type DashboardUser = { id: string; name: string; email: string; role: UserRole }

export function DashboardShell({ children, user }: { children: React.ReactNode; user: DashboardUser }) {
  const pathname = usePathname()
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const { groupLabel, pageTitle } = getBreadcrumbByPath(pathname)

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }

  useEffect(() => {
    const refresh = async () => {
      if (document.visibilityState !== "visible") return
      const response = await refreshAuthSession()
      if (response.status === 401) {
        router.replace("/login")
      }
    }
    const timer = window.setInterval(refresh, 10 * 60 * 1000)
    return () => window.clearInterval(timer)
  }, [router])

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:inline-flex">
                  {pathname === "/" ? (
                    <BreadcrumbPage>Kcapz Admin</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={<Link href="/" />}>
                      Kcapz Admin
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {groupLabel ? (
                  <>
                    <BreadcrumbSeparator className="hidden md:inline-flex" />
                    <BreadcrumbItem className="hidden md:inline-flex">
                      <span>{groupLabel}</span>
                    </BreadcrumbItem>
                  </>
                ) : null}
                <BreadcrumbSeparator className="hidden md:inline-flex" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label="Chuyển giao diện sáng/tối"
          >
            <RiSunLine className="hidden dark:block" />
            <RiMoonLine className="block dark:hidden" />
          </Button>
        </header>

        <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
