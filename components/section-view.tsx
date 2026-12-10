"use client"

import { useEffect, useState, type FormEvent } from "react"
import { ProductPhoto } from "@/components/product-photos"
import { RiAddLine, RiSearchLine } from "@remixicon/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SECTION_CONFIGS, type SectionRow } from "@/lib/section-data"
import {
  readCustomCategories,
  writeCustomCategories,
} from "@/lib/category-storage"

type SectionViewProps = {
  sectionKey: string
  rows?: SectionRow[]
  onAdd?: () => void
  onEdit?: (sku: string) => void
}

export function SectionView({
  sectionKey,
  rows,
  onAdd,
  onEdit,
}: SectionViewProps) {
  const config = SECTION_CONFIGS[sectionKey]
  const [activeTab, setActiveTab] = useState("Tất cả")
  const [query, setQuery] = useState("")
  const [customCategories, setCustomCategories] = useState<SectionRow[]>([])
  const [categorySheetOpen, setCategorySheetOpen] = useState(false)
  const [categoryName, setCategoryName] = useState("")
  const [categoryParent, setCategoryParent] = useState("")
  const [categoryStatus, setCategoryStatus] = useState("Đang hiển thị")
  const [categoryError, setCategoryError] = useState("")

  useEffect(() => {
    if (sectionKey !== "categories") return
    const frame = requestAnimationFrame(() =>
      setCustomCategories(readCustomCategories())
    )
    return () => cancelAnimationFrame(frame)
  }, [sectionKey])

  if (!config) {
    return null
  }

  const categoryRows = [...config.rows, ...customCategories]
  const filteredRows = (rows ?? (sectionKey === "categories" ? categoryRows : config.rows)).filter((row) => {
    const matchesTab = activeTab === "Tất cả" || row.category === activeTab
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.primary.toLowerCase().includes(q) ||
      row.secondary.toLowerCase().includes(q)
    return matchesTab && matchesQuery
  })

  const rootCategories = categoryRows.filter(
    (row) => row.category === "Danh mục gốc"
  )
  const slugify = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("vi")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

  function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = categoryName.trim()
    const segment = slugify(name)
    if (!name || !segment) {
      setCategoryError("Nhập tên danh mục hợp lệ.")
      return
    }
    const parent = rootCategories.find((row) => row.id === categoryParent)
    const id = `${parent?.id ?? ""}/${segment}`
    if (categoryRows.some((row) => row.id.toLowerCase() === id.toLowerCase())) {
      setCategoryError("Danh mục hoặc đường dẫn này đã tồn tại.")
      return
    }
    const next = [
      ...customCategories,
      {
        id,
        primary: name,
        secondary: parent?.primary ?? "Danh mục gốc",
        meta: "0 sản phẩm",
        status: categoryStatus,
        statusVariant: categoryStatus === "Đang hiển thị" ? "default" : "secondary",
        category: parent ? "Danh mục con" : "Danh mục gốc",
      } satisfies SectionRow,
    ]
    try {
      writeCustomCategories(next)
      setCustomCategories(next)
      setCategoryName("")
      setCategoryParent("")
      setCategoryStatus("Đang hiển thị")
      setCategoryError("")
      setCategorySheetOpen(false)
    } catch {
      setCategoryError("Không thể lưu danh mục trên trình duyệt này.")
    }
  }

  function handleAdd() {
    if (sectionKey === "categories") {
      setCategoryError("")
      setCategorySheetOpen(true)
      return
    }
    onAdd?.()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {config.title}
          </h1>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </div>
        <Button onClick={handleAdd}>
          <RiAddLine data-icon="inline-start" />
          {config.actionLabel}
        </Button>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Danh sách {config.title.toLowerCase()}</CardTitle>
            <CardDescription>
              Hiển thị {filteredRows.length} mục phù hợp với bộ lọc hiện tại.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <RiSearchLine className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Tìm kiếm ${config.title.toLowerCase()}...`}
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              {config.tabs.map((tab) => (
                <TabsTrigger key={tab} value={tab}>
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{config.columns[0]}</TableHead>
                <TableHead>{config.columns[1]}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {config.columns[2]}
                </TableHead>
                <TableHead>{config.columns[3]}</TableHead>
                <TableHead className="text-right">
                  {config.columns[4]}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    Không tìm thấy dữ liệu phù hợp.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {row.id}
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {row.cover && (
                          <ProductPhoto
                            file={row.cover}
                            className="size-12 rounded-lg border object-contain"
                          />
                        )}
                        {onEdit ? (
                          <button
                            type="button"
                            className="text-left hover:underline focus-visible:underline"
                            onClick={() => onEdit(row.id)}
                          >
                            {row.primary}
                          </button>
                        ) : (
                          row.primary
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      {row.secondary}
                    </TableCell>
                    <TableCell>{row.meta}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={row.statusVariant}>{row.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {sectionKey === "categories" && (
        <Sheet
          open={categorySheetOpen}
          onOpenChange={setCategorySheetOpen}
        >
          <SheetContent className="gap-0 sm:max-w-lg">
            <SheetHeader className="border-b">
              <SheetTitle>Thêm danh mục</SheetTitle>
              <SheetDescription>
                Tạo danh mục gốc hoặc danh mục con. Slug sẽ được tạo từ tên danh mục.
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={addCategory} className="flex min-h-0 flex-1 flex-col">
              <div className="grid gap-4 overflow-y-auto p-6">
                <label className="grid gap-1.5 text-sm font-medium">
                  Tên danh mục
                  <Input
                    autoFocus
                    required
                    value={categoryName}
                    onChange={(event) => setCategoryName(event.target.value)}
                    placeholder="Ví dụ: Switch linear"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Slug xem trước
                  <Input
                    readOnly
                    value={`${categoryParent || ""}/${slugify(categoryName)}`}
                    placeholder="/switch-linear"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Danh mục cha
                  <select
                    className="h-9 rounded-xl border bg-background px-3 text-sm"
                    value={categoryParent}
                    onChange={(event) => setCategoryParent(event.target.value)}
                  >
                    <option value="">Không có — tạo danh mục gốc</option>
                    {rootCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.primary}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Trạng thái
                  <select
                    className="h-9 rounded-xl border bg-background px-3 text-sm"
                    value={categoryStatus}
                    onChange={(event) => setCategoryStatus(event.target.value)}
                  >
                    <option>Đang hiển thị</option>
                    <option>Đang ẩn</option>
                  </select>
                </label>
                {categoryError && (
                  <p role="alert" className="text-sm text-destructive">
                    {categoryError}
                  </p>
                )}
              </div>
              <SheetFooter className="border-t">
                <Button type="submit">Lưu danh mục</Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
