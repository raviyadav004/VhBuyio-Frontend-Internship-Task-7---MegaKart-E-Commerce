import type { Metadata } from "next"
import { QueryBrandsList } from "@/components/layout/query-brands-list"
import { PageHeader } from "@/components/ui/page-header"
import { brandRepository } from "@/lib/repositories"

export const metadata: Metadata = {
  title: "All Brands",
  description: "Browse all brands in our store.",
}

export default async function BrandsPage() {
  const brands = await brandRepository.list()

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
      <PageHeader
        title="All Brands"
        description={`${brands.length} brands`}
      />

      <QueryBrandsList initialBrands={brands} />
    </div>
  )
}
