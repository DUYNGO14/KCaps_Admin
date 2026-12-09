import { useCallback, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/lib/products"

type Photos = NonNullable<Product["photos"]>

export function ProductPhoto({
  file,
  className,
}: {
  file: File
  className: string
}) {
  const attach = useCallback(
    (node: HTMLImageElement | null) => {
      if (!node) return
      const url = URL.createObjectURL(file)
      node.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file]
  )
  // Local files are displayed directly from IndexedDB.
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={attach} alt={file.name} className={className} />
}

export function ProductPhotos({
  photos,
  onChange,
}: {
  photos: Photos
  onChange: (photos: Photos) => void
}) {
  const [error, setError] = useState("")
  return (
    <div className="grid gap-3">
      <label className="grid gap-2">
        Tải ảnh sản phẩm
        <Input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? [])
            e.target.value = ""
            if (
              files.some(
                (file) =>
                  ![
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "image/avif",
                    "image/gif",
                  ].includes(file.type)
              )
            ) {
              setError("Hãy chọn ảnh JPEG, PNG, WebP, AVIF hoặc GIF.")
              return
            }
            setError("")
            onChange([
              ...photos,
              ...files.map((file) => ({ id: crypto.randomUUID(), file })),
            ])
          }}
        />
      </label>
      <p className="text-xs text-muted-foreground">
        Ảnh đầu tiên là ảnh đại diện trên thẻ sản phẩm. Bạn có thể chọn nhiều
        ảnh cùng lúc.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, i) => (
          <div key={photo.id} className="grid content-start gap-1">
            <ProductPhoto
              file={photo.file}
              className="aspect-square w-full rounded-xl border object-contain"
            />
            {i === 0 ? (
              <span className="py-1 text-center font-medium">Ảnh đại diện</span>
            ) : (
              <Button
                size="sm"
                variant="outline"
                type="button"
                onClick={() =>
                  onChange([photo, ...photos.filter((p) => p.id !== photo.id)])
                }
              >
                Đặt làm đại diện
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              type="button"
              aria-label={`Xóa ảnh ${photo.file.name}`}
              onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
            >
              Xóa ảnh
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
