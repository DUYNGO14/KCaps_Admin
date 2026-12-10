export type NavItem = {
  title: string
  href: string
  iconName:
    | "dashboard"
    | "orders"
    | "preorder"
    | "products"
    | "categories"
    | "inventory"
    | "promotions"
    | "sound"
    | "guides"
    | "software"
    | "warranty"
    | "mods"
    | "customers"
    | "reviews"
    | "cms"
    | "settings"
    | "staff"
  badge?: string
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const OVERVIEW_ITEM: NavItem = {
  title: "Tổng quan",
  href: "/",
  iconName: "dashboard",
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Bán hàng",
    items: [
      { title: "Đơn hàng", href: "/orders", iconName: "orders", badge: "12" },
      { title: "Pre-order", href: "/pre-orders", iconName: "preorder" },
      { title: "Sản phẩm", href: "/products", iconName: "products" },
      { title: "Danh mục", href: "/categories", iconName: "categories" },
      { title: "Tồn kho", href: "/inventory", iconName: "inventory" },
      { title: "Khuyến mãi", href: "/promotions", iconName: "promotions" },
    ],
  },
  {
    label: "Cộng đồng",
    items: [
      { title: "Âm gõ", href: "/sound-tests", iconName: "sound", badge: "3" },
      { title: "Hướng dẫn", href: "/guides", iconName: "guides" },
      { title: "Phần mềm", href: "/software", iconName: "software" },
    ],
  },
  {
    label: "Sau bán",
    items: [
      { title: "Bảo hành", href: "/warranty", iconName: "warranty" },
      { title: "Dịch vụ mods", href: "/mod-services", iconName: "mods", badge: "4" },
      { title: "Khách hàng", href: "/customers", iconName: "customers" },
      { title: "Đánh giá", href: "/reviews", iconName: "reviews" },
    ],
  },
  {
    label: "Hệ thống",
    items: [
      { title: "Banner và menu web", href: "/cms", iconName: "cms" },
      { title: "Nhân viên", href: "/staff", iconName: "staff" },
      { title: "Cài đặt", href: "/settings", iconName: "settings" },
    ],
  },
]

export const ADMIN_ONLY_HREFS = new Set(["/categories", "/cms", "/settings", "/staff"])

export function getBreadcrumbByPath(pathname: string): {
  groupLabel?: string
  pageTitle: string
} {
  if (pathname === "/") {
    return { pageTitle: OVERVIEW_ITEM.title }
  }

  for (const group of NAV_GROUPS) {
    const match = group.items.find((item) => item.href === pathname)
    if (match) {
      return {
        groupLabel: group.label,
        pageTitle: match.title,
      }
    }
  }

  return { pageTitle: "Tổng quan" }
}
