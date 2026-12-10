import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard-shell"
import { getSessionUser } from "@/lib/auth/service"
import { ADMIN_ONLY_HREFS } from "@/lib/nav-data"

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ section?: string }>
}) {
  const user = await getSessionUser()
  if (!user) redirect("/login")

  const { section } = await params
  if (user.role !== "admin" && section && ADMIN_ONLY_HREFS.has(`/${section}`)) {
    redirect("/")
  }

  return (
    <DashboardShell
      user={{ id: user.id, name: user.name, email: user.email, role: user.role }}
    >
      {children}
    </DashboardShell>
  )
}
