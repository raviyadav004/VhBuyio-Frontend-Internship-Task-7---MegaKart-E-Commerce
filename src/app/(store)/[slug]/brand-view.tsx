"use client"

import Link from "next/link"
import { useBrandProductsQuery, useBrandQuery } from "@/lib/queries"
import { ProductGrid } from "@/components/products/product-grid"
import { Pagination } from "@/components/products/pagination"
import type { Brand, Product, PaginationMeta } from "@/types"
import { Button } from "@/components/ui/button"

interface BrandViewProps { brand: Brand; products: Product[]; pagination: PaginationMeta }

export function BrandView({ brand, products, pagination }: BrandViewProps) {
  const brandQuery = useBrandQuery(brand.slug, brand)
  const activeBrand = brandQuery.data ?? brand
  const query = useBrandProductsQuery(activeBrand.id, pagination.page, pagination.limit, { items: products, pagination })
  const result = query.data ?? { items: products, pagination }
  return <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted-foreground"><Link href="/brands" className="hover:text-violet-600">Brands</Link><span className="mx-2">/</span><span aria-current="page">{brand.name}</span></nav>
    <div className="mt-2"><h1 className="text-3xl font-bold tracking-tight">{activeBrand.name}</h1><p className="mt-2 text-muted-foreground">{activeBrand.description}</p><p className="mt-1 text-sm text-muted-foreground">{result.pagination.total} {result.pagination.total === 1 ? "product" : "products"}</p></div>
    {query.isError && !query.data && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Could not refresh this brand catalogue. <Button variant="outline" className="ml-2" onClick={() => query.refetch()}>Retry</Button></div>}
    <div className="mt-6"><ProductGrid products={result.items} /></div>
    <div className="mt-12"><Pagination pagination={result.pagination} basePath={`/${brand.slug}`} /></div>
  </div>
}
