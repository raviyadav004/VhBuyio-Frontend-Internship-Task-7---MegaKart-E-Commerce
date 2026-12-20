
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { productRepository, categoryRepository } from "@/lib/repositories"
import { QueryProductResults } from "@/components/products/query-product-results"
import { SortDropdown } from "@/components/products/sort-dropdown"
import type { Category, SortOption } from "@/types"
import { siteConfig } from "@/lib/config"

interface ShopPageProps {
  readonly searchParams: Promise<{
    page?: string
    sort?: string
    category?: string
    q?: string
    minPrice?: string
    maxPrice?: string
    inStock?: string
  }>
}

interface ShopSearchValues {
  readonly sortKey: string
  readonly categorySlug?: string
  readonly searchQuery?: string
  readonly minPrice?: string
  readonly maxPrice?: string
  readonly inStock: boolean
}

export async function generateMetadata({
  searchParams,
}: ShopPageProps): Promise<Metadata> {
  const params = await searchParams
  const page = Math.max(1, Number(params.page) || 1)

  const canonical =
    page > 1
      ? `${siteConfig.url}/shop?page=${page}`
      : `${siteConfig.url}/shop`

  return {
    title: "Shop",
    description: "Browse our full collection of quality products.",
    alternates: { canonical },
  }
}

const SORT_OPTIONS: Record<string, SortOption> = {
  newest: { field: "createdAt", order: "desc" },
  "price-asc": { field: "price", order: "asc" },
  "price-desc": { field: "price", order: "desc" },
  name: { field: "name", order: "asc" },
}

function buildSearchParams({
  sortKey,
  categorySlug,
  searchQuery,
  minPrice,
  maxPrice,
  inStock,
}: ShopSearchValues): Record<string, string> {
  const currentParams: Record<string, string> = {}

  if (sortKey !== "newest") {
    currentParams.sort = sortKey
  }

  if (categorySlug) {
    currentParams.category = categorySlug
  }

  if (searchQuery) {
    currentParams.q = searchQuery
  }

  if (minPrice) {
    currentParams.minPrice = minPrice
  }

  if (maxPrice) {
    currentParams.maxPrice = maxPrice
  }

  if (inStock) {
    currentParams.inStock = "true"
  }

  return currentParams
}

function getShopHeading(
  categorySlug: string | undefined,
  searchQuery: string | undefined,
  categories: Category[]
): string {
  if (categorySlug) {
    const category = categories.find(
      (item) => item.slug === categorySlug
    )

    return category?.name ?? "Shop"
  }

  if (searchQuery) {
    return `Results for "${searchQuery}"`
  }

  return "All Products"
}

function getCategoryLinkClassName(
  isActive: boolean
): string {
  const base =
    "rounded-full border px-3 py-1 text-xs font-medium transition-colors"

  if (isActive) {
    return `${base} border-foreground bg-foreground text-background`
  }

  return `${base} border-border hover:border-foreground`
}

function getShopAllClassName(
  isActive: boolean
): string {
  return getCategoryLinkClassName(isActive)
}

export default async function ShopPage({
  searchParams,
}: ShopPageProps) {
  const params = await searchParams

  const page = Math.max(1, Number(params.page) || 1)
  const sortKey = params.sort || "newest"
  const categorySlug = params.category
  const searchQuery = params.q

  const minPrice = params.minPrice
    ? Number(params.minPrice)
    : undefined

  const maxPrice = params.maxPrice
    ? Number(params.maxPrice)
    : undefined

  const inStock = params.inStock === "true"

  const sort = SORT_OPTIONS[sortKey] ?? SORT_OPTIONS.newest

  const filters = {
    category: categorySlug,
    search: searchQuery,
    priceRange: {
      min: minPrice !== undefined ? minPrice * 100 : undefined,
      max: maxPrice !== undefined ? maxPrice * 100 : undefined,
    },
    inStock: inStock ? true : undefined,
  }

  const initialProducts = await productRepository.list(
    filters,
    sort,
    { page, limit: 40 }
  )

  const allCategories = await categoryRepository.list()

  const categories = allCategories.filter(
    (category) => !category.parentId
  )

  const currentParams = buildSearchParams({
    sortKey,
    categorySlug,
    searchQuery,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    inStock,
  })

  const heading = getShopHeading(
    categorySlug,
    searchQuery,
    categories
  )

  const hiddenFilters = [
    ...(sortKey !== "newest"
      ? [{ name: "sort", value: sortKey }]
      : []),
    ...(categorySlug
      ? [{ name: "category", value: categorySlug }]
      : []),
    ...(searchQuery
      ? [{ name: "q", value: searchQuery }]
      : []),
  ]

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {heading}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Explore the full collection, including products added
            in this browser’s Admin demo.
          </p>
        </div>

        <Suspense>
          <SortDropdown currentSort={sortKey} />
        </Suspense>
      </div>

      {/* Category filter pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/shop"
          className={getShopAllClassName(!categorySlug)}
        >
          Shop All
        </Link>

        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/${category.slug}`}
            className={getCategoryLinkClassName(
              categorySlug === category.slug
            )}
          >
            {category.name}
          </Link>
        ))}
      </div>

      {/* Price and availability filters */}
      <form
        action="/shop"
        method="get"
        className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border bg-card p-4"
      >
        {hiddenFilters.map((filter) => (
          <input
            key={filter.name}
            type="hidden"
            name={filter.name}
            value={filter.value}
          />
        ))}

        <label className="text-xs font-semibold">
          <span className="block">Min price (₹)</span>
          <input
            name="minPrice"
            type="number"
            min="0"
            defaultValue={params.minPrice}
            className="mt-1 block h-9 w-28 rounded-lg border bg-background px-2 text-xs"
          />
        </label>

        <label className="text-xs font-semibold">
          <span className="block">Max price (₹)</span>
          <input
            name="maxPrice"
            type="number"
            min="0"
            defaultValue={params.maxPrice}
            className="mt-1 block h-9 w-28 rounded-lg border bg-background px-2 text-xs"
          />
        </label>

        <label className="flex h-9 items-center gap-2 text-xs font-medium">
          <input
            type="checkbox"
            name="inStock"
            value="true"
            defaultChecked={inStock}
          />
          <span>In stock only</span>
        </label>

        <button
          type="submit"
          className="mk-primary-button h-9 rounded-lg px-4 text-xs font-bold"
        >
          Apply filters
        </button>

        <Link
          href="/shop"
          className="h-9 rounded-lg border px-4 py-2 text-xs font-semibold"
        >
          Reset
        </Link>
      </form>

      {/* Server-rendered initial data and TanStack Query updates */}
      <div className="mt-8">
        <QueryProductResults
          initialData={initialProducts}
          filters={filters}
          sort={sort}
          page={page}
          basePath="/shop"
          searchParams={currentParams}
          localCategorySlug={categorySlug}
          localSearch={searchQuery}
          localSort={sortKey}
          localPage={page}
          localMinPrice={
            minPrice !== undefined ? minPrice * 100 : undefined
          }
          localMaxPrice={
            maxPrice !== undefined ? maxPrice * 100 : undefined
          }
          localInStock={inStock}
        />
      </div>
    </div>
  )
}