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
import { NAV_GROUPS, OVERVIEW_ITEM, type NavItem } from "@/lib/nav-data"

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
  }
}

const ADMIN_USER = {
  name: "Admin Kcapz",
  email: "admin@kcapz.vn",
  avatar: "/logo-icon-dark.png",
}

export function AppSidebar() {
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

        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={pathname === item.href}
                      render={
                        <Link href={item.href} onClick={handleNavClick} />
                      }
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
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={ADMIN_USER} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
