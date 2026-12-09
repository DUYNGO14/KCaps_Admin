import { notFound } from "next/navigation"

import { SectionView } from "@/components/section-view"
import { ProductsView } from "@/components/products-view"
import { SoundTestsView } from "@/components/sound-tests-view"
import { SECTION_CONFIGS } from "@/lib/section-data"

export function generateStaticParams() {
  return Object.keys(SECTION_CONFIGS).map((section) => ({ section }))
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>
}) {
  const { section } = await params

  if (section === "products") return <ProductsView />

  if (section === "sound-tests") {
    return <SoundTestsView />
  }

  if (!SECTION_CONFIGS[section]) {
    notFound()
  }

  return <SectionView sectionKey={section} />
}
