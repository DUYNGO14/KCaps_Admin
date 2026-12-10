"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  RiArchiveLine,
  RiBookOpenLine,
  RiCalendarCheckLine,
  RiCpuLine,
  RiDashboardLine,
  RiDiscountPercentLine,
  RiGroupLine,
  RiKeyboardBoxLine,
  RiLayoutMasonryLine,
  RiPriceTag3Line,
  RiSettings3Line,
  RiShieldCheckLine,
  RiShoppingBag3Line,
  RiStarLine,
  RiToolsLine,
  RiUserSettingsLine,
  RiVolumeUpLine,
} from "@remixicon/react"

import { NavUser } from "@/components/nav-user"
import { Badge } from "@/components/ui/badge"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { ADMIN_ONLY_HREFS, NAV_GROUPS, OVERVIEW_ITEM, type NavItem } from "@/lib/nav-data"
import type { UserRole } from "@/lib/auth/database"

function renderNavIcon(iconName: NavItem["iconName"]) {
  switch (iconName) {
    case "dashboard":
      return <RiDashboardLine />
    case "orders":
      return <RiShoppingBag3Line />
    case "preorder":
      return <RiCalendarCheckLine />
    case "products":
      return <RiKeyboardBoxLine />
    case "categories":
      return <RiPriceTag3Line />
    case "inventory":
      return <RiArchiveLine />
    case "promotions":
      return <RiDiscountPercentLine />
    case "sound":
      return <RiVolumeUpLine />
    case "guides":
      return <RiBookOpenLine />
    case "software":
      return <RiCpuLine />
    case "warranty":
      return <RiShieldCheckLine />
    case "mods":
      return <RiToolsLine />
    case "customers":
      return <RiGroupLine />
    case "reviews":
      return <RiStarLine />
    case "cms":
      return <RiLayoutMasonryLine />
    case "settings":
      return <RiSettings3Line />
    case "staff":
      return <RiUserSettingsLine />
  }
}

export function AppSidebar({ user }: { user: { name: string; email: string; role: UserRole } }) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  const handleNavClick = () => {
    setOpenMobile(false)
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/" onClick={handleNavClick} />}
              tooltip="Kcapz Admin"
            >
              <div className="flex w-full items-center group-data-[collapsible=icon]:hidden">
                <Image
                  src="/logo-full-light.png"
                  alt="Kcapz"
                  width={136}
                  height={32}
                  priority
                  className="h-8 w-auto object-contain dark:hidden"
                />
                <Image
                  src="/logo-full-dark.png"
                  alt="Kcapz"
                  width={136}
                  height={32}
                  priority
                  className="hidden h-8 w-auto object-contain dark:block"
                />
              </div>
              <div className="hidden size-8 items-center justify-center group-data-[collapsible=icon]:flex">
                <Image
                  src="/logo-icon-light.png"
                  alt="Kcapz"
                  width={28}
                  height={28}
                  className="size-7 object-contain dark:hidden"
                />
                <Image
                  src="/logo-icon-dark.png"
                  alt="Kcapz"
                  width={28}
                  height={28}
                  className="hidden size-7 object-contain dark:block"
                />
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={pathname === OVERVIEW_ITEM.href}
                  render={
                    <Link href={OVERVIEW_ITEM.href} onClick={handleNavClick} />
                  }
                  tooltip={OVERVIEW_ITEM.title}
                >
                  {renderNavIcon(OVERVIEW_ITEM.iconName)}
                  <span>{OVERVIEW_ITEM.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((item) => user.role === "admin" || !ADMIN_ONLY_HREFS.has(item.href))
          if (items.length === 0) return null
          return (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={pathname === item.href}
                        render={<Link href={item.href} onClick={handleNavClick} />}
                        tooltip={item.title}
                      >
                        {renderNavIcon(item.iconName)}
                        <span className="flex-1 truncate">{item.title}</span>
                        {item.badge ? (
                          <Badge
                            variant="secondary"
                            className="ml-auto px-1.5 py-0 text-[11px] group-data-[collapsible=icon]:hidden"
                          >
                            {item.badge}
                          </Badge>
                        ) : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        })}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={{ ...user, avatar: "/logo-icon-dark.png" }} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
