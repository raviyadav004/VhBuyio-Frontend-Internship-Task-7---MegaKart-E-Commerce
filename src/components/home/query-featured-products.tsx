"use client"

import type { Product } from "@/types"
import { useFeaturedProductsQuery } from "@/lib/queries"
import { ProductGrid } from "@/components/products/product-grid"

export function QueryFeaturedProducts({ initialProducts }: { initialProducts: Product[] }) {
  const query = useFeaturedProductsQuery(8, initialProducts)
  if (query.isError && !query.data) return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">Featured products are temporarily unavailable. <button className="font-bold underline" onClick={() => query.refetch()}>Retry</button></div>
  return <ProductGrid products={query.data ?? initialProducts} featuredOnly />
}
