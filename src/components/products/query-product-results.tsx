
"use client"

import { useSyncExternalStore } from "react"

import type {
  Product,
  ProductFilters,
  SortOption,
  PaginationMeta,
  PaginatedResult,
} from "@/types"

import { useProductsQuery } from "@/lib/queries"
import { ProductGrid } from "@/components/products/product-grid"
import { Pagination } from "@/components/products/pagination"
import { Button } from "@/components/ui/button"

interface Props {
  readonly initialData: PaginatedResult<Product>
  readonly filters: ProductFilters
  readonly sort: SortOption
  readonly page: number
  readonly basePath?: string
  readonly searchParams?: Record<string, string>
  readonly localCategorySlug?: string
  readonly localSearch?: string
  readonly localSort?: string
  readonly localPage?: number
  readonly localMinPrice?: number
  readonly localMaxPrice?: number
  readonly localInStock?: boolean
}

const subscribe = () => () => {}

export function QueryProductResults({
  initialData,
  filters,
  sort,
  page,
  basePath = "/shop",
  searchParams,
  ...localProps
}: Props) {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  const query = useProductsQuery({
    filters,
    sort,
    pagination: { page, limit: 40 },
    initialData,
  })

  if (query.isError && !query.data) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700"
      >
        <p>We couldn’t load these products.</p>

        <Button
          variant="outline"
          className="mt-3"
          onClick={() => query.refetch()}
        >
          Try again
        </Button>
      </div>
    )
  }

  if (query.isPending) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="aspect-[3/4] animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>
    )
  }

  const result = query.data ?? initialData

  return (
    <>
      <div
        className="mb-3 flex items-center justify-between text-xs text-muted-foreground"
        aria-live="polite"
      >
        <span>{result.pagination.total} products</span>

        {isMounted && query.isFetching && (
          <span>Refreshing catalogue…</span>
        )}
      </div>

      <ProductGrid
        products={result.items}
        {...localProps}
      />

      <div className="mt-12">
        <Pagination
          pagination={result.pagination as PaginationMeta}
          basePath={basePath}
          searchParams={searchParams}
        />
      </div>
    </>
  )
}
