"use client"

import { useState } from "react"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SECTION_CONFIGS, type SectionRow } from "@/lib/section-data"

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

  if (!config) {
    return null
  }

  const filteredRows = (rows ?? config.rows).filter((row) => {
    const matchesTab = activeTab === "Tất cả" || row.category === activeTab
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.primary.toLowerCase().includes(q) ||
      row.secondary.toLowerCase().includes(q)
    return matchesTab && matchesQuery
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {config.title}
          </h1>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </div>
        <Button onClick={onAdd}>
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
    </div>
  )
}
