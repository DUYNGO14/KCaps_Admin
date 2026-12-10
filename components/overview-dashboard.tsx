"use client"

import Link from "next/link"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  RiAddLine,
  RiArrowRightUpLine,
  RiCalendarCheckLine,
  RiKeyboardBoxLine,
  RiMoneyDollarCircleLine,
  RiShoppingBag3Line,
  RiToolsLine,
} from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const KPI_CARDS = [
  {
    title: "Doanh thu tháng 12",
    value: "428.500.000₫",
    change: "+18.4% so với tháng trước",
    icon: RiMoneyDollarCircleLine,
  },
  {
    title: "Đơn hàng mới",
    value: "142",
    change: "12 đơn chờ xác nhận",
    icon: RiShoppingBag3Line,
  },
  {
    title: "Pre-order đang mở",
    value: "6 đợt",
    change: "318 suất đã đặt cọc",
    icon: RiCalendarCheckLine,
  },
  {
    title: "Dịch vụ Mods & Bảo hành",
    value: "24 yêu cầu",
    change: "4 máy đang trên bàn mod",
    icon: RiToolsLine,
  },
]

const MONTHLY_STATS = [
  { month: "Th 7", revenue: 236_000_000, orders: 83 },
  { month: "Th 8", revenue: 278_000_000, orders: 96 },
  { month: "Th 9", revenue: 265_000_000, orders: 91 },
  { month: "Th 10", revenue: 329_000_000, orders: 113 },
  { month: "Th 11", revenue: 361_900_000, orders: 126 },
  { month: "Th 12", revenue: 428_500_000, orders: 142 },
]

const revenueChartConfig = {
  revenue: { label: "Doanh thu", color: "var(--chart-1)" },
} satisfies ChartConfig

const ordersChartConfig = {
  orders: { label: "Đơn hàng", color: "var(--chart-2)" },
} satisfies ChartConfig

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value)

const RECENT_ORDERS = [
  {
    id: "#KC-9042",
    customer: "Nguyễn Minh Tuấn",
    product: "Neo65 Custom Kit + HMX Xinhai (x70)",
    total: "4.650.000₫",
    status: "Chờ xử lý",
    variant: "secondary" as const,
  },
  {
    id: "#KC-9041",
    customer: "Trần Bảo Ngọc",
    product: "Wooting 60HE+ (ARM)",
    total: "5.290.000₫",
    status: "Đang giao",
    variant: "default" as const,
  },
  {
    id: "#KC-9040",
    customer: "Lê Hoàng Nam",
    product: "Gateron Oil King (x90) + Krytox 205g0",
    total: "1.420.000₫",
    status: "Hoàn thành",
    variant: "outline" as const,
  },
  {
    id: "#KC-9039",
    customer: "Phạm Gia Huy",
    product: "Logitech G Pro X Superlight 2 Dex",
    total: "3.790.000₫",
    status: "Đang giao",
    variant: "default" as const,
  },
  {
    id: "#KC-9038",
    customer: "Đỗ Khánh Linh",
    product: "GMK Olivia R3 Base Kit + Deskmat",
    total: "3.950.000₫",
    status: "Hoàn thành",
    variant: "outline" as const,
  },
]

const PREORDER_BATCHES = [
  {
    name: "Neo65 Cu / Brass Bottom — Batch 4",
    sold: 84,
    target: 100,
    eta: "Dự kiến về kho: 22/12",
  },
  {
    name: "HMX Xinhai Linear Switch (Pack 35)",
    sold: 145,
    target: 150,
    eta: "Dự kiến về kho: 18/12",
  },
  {
    name: "PBTfans Resonance Keycap Set",
    sold: 42,
    target: 80,
    eta: "Dự kiến về kho: 05/01",
  },
]

const LOW_STOCK_ITEMS = [
  { name: "Switch Gateron Oil King (Hộp 35)", sku: "SW-GAT-OK35", stock: 6 },
  { name: "Stab TX AP Rev.4 (1.6mm)", sku: "ST-TX-AP4", stock: 4 },
  { name: "Chuột Pulsar X2H Mini Wireless", sku: "MS-PLS-X2HM", stock: 3 },
  { name: "Dây Coiled Aviator Custom Tím", sku: "CB-COIL-PRP", stock: 5 },
]

export function OverviewDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tổng quan</h1>
          <p className="text-sm text-muted-foreground">
            Theo dõi doanh thu, đơn hàng, đợt pre-order và tình trạng kho Kcapz.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            render={<Link href="/products" />}
            nativeButton={false}
          >
            <RiKeyboardBoxLine data-icon="inline-start" />
            Quản lý sản phẩm
          </Button>
          <Button render={<Link href="/orders" />} nativeButton={false}>
            <RiAddLine data-icon="inline-start" />
            Xem đơn hàng
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription className="font-medium">
                  {card.title}
                </CardDescription>
                <Icon className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent className="flex flex-col gap-1">
                <div className="text-2xl font-bold tracking-tight">
                  {card.value}
                </div>
                <p className="text-xs text-muted-foreground">{card.change}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu theo tháng</CardTitle>
            <CardDescription>6 tháng gần đây · Dữ liệu mẫu</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={revenueChartConfig} className="h-64 w-full aspect-auto">
              <AreaChart accessibilityLayer data={MONTHLY_STATS} margin={{ left: 0, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `${Math.round(value / 1_000_000)} tr`}
                  width={48}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} />}
                />
                <Area
                  dataKey="revenue"
                  type="monotone"
                  fill="var(--color-revenue)"
                  fillOpacity={0.18}
                  stroke="var(--color-revenue)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đơn hàng theo tháng</CardTitle>
            <CardDescription>6 tháng gần đây · Dữ liệu mẫu</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={ordersChartConfig} className="h-64 w-full aspect-auto">
              <BarChart accessibilityLayer data={MONTHLY_STATS} margin={{ left: 0, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={32} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="orders" fill="var(--color-orders)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Đơn hàng gần đây</CardTitle>
              <CardDescription>
                Các đơn bàn phím cơ, switch và phụ kiện mới nhất.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/orders" />}
              nativeButton={false}
            >
              Tất cả
              <RiArrowRightUpLine data-icon="inline-end" />
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mã đơn</TableHead>
                  <TableHead>Khách hàng</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Sản phẩm
                  </TableHead>
                  <TableHead>Tổng tiền</TableHead>
                  <TableHead className="text-right">Trạng thái</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_ORDERS.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {order.id}
                    </TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell className="hidden max-w-56 truncate text-muted-foreground md:table-cell">
                      {order.product}
                    </TableCell>
                    <TableCell className="font-medium">{order.total}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={order.variant}>{order.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Tiến độ Pre-order</CardTitle>
              <CardDescription>
                Các đợt Group Buy & Pre-order đang mở cọc.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {PREORDER_BATCHES.map((batch) => {
                const percent = Math.round((batch.sold / batch.target) * 100)
                return (
                  <div key={batch.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="truncate font-medium">{batch.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {batch.sold}/{batch.target}
                      </span>
                    </div>
                    <Progress value={percent} />
                    <span className="text-xs text-muted-foreground">
                      {batch.eta}
                    </span>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Cảnh báo tồn kho thấp</CardTitle>
                <CardDescription>
                  Các mã switch, stab và chuột sắp hết hàng.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/inventory" />}
                nativeButton={false}
              >
                Kho hàng
                <RiArrowRightUpLine data-icon="inline-end" />
              </Button>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {LOW_STOCK_ITEMS.map((item) => (
                <div
                  key={item.sku}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {item.sku}
                    </p>
                  </div>
                  <Badge variant="destructive">Còn {item.stock}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
