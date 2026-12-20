"use client"

import type { PaginatedResult, Product } from "@/types"
import { useProductSearchQuery } from "@/lib/queries"
import { ProductGrid } from "@/components/products/product-grid"
import { Pagination } from "@/components/products/pagination"
import { Button } from "@/components/ui/button"

export function QuerySearchResults({ query: term, page, initialData }: { query: string; page: number; initialData: PaginatedResult<Product> }) {
  const query = useProductSearchQuery(term, page, 40, initialData)
  const result = query.data ?? initialData
  return <div className="mt-8">
    <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><p>{result.pagination.total} {result.pagination.total === 1 ? "result" : "results"} for &quot;{term}&quot;</p>{query.isFetching && <span role="status" className="text-xs">Updating…</span>}</div>
    {query.isError && !query.data && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Search could not be refreshed. <Button variant="outline" className="ml-2" onClick={() => query.refetch()}>Retry</Button></div>}
    <div className="mt-6"><ProductGrid products={result.items} localSearch={term} localPage={page} /></div>
    <div className="mt-12"><Pagination pagination={result.pagination} basePath="/search" searchParams={{ q: term }} /></div>
  </div>
}
