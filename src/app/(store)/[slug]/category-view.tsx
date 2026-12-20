
"use client"

import Link from "next/link"
import { breadcrumbJsonLd } from "@/lib/structured-data"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { QueryProductResults } from "@/components/products/query-product-results"
import { useCategoryQuery } from "@/lib/queries"
import type {
  Category,
  Product,
  PaginationMeta,
} from "@/types"

interface CategoryViewProps {
  readonly category: Category
  readonly products: Product[]
  readonly pagination: PaginationMeta
  readonly subcategories?: Category[]
  readonly ancestors?: Category[]
}

/** Strip parent name prefix from a subcategory display name */
function stripParentPrefix(
  name: string,
  parentName: string
): string {
  const patterns = [
    new RegExp(String.raw`^${parentName}\s*[-–—:|]\s*`, "i"),
    new RegExp(String.raw`^${parentName}\s+`, "i"),
  ]

  for (const pattern of patterns) {
    if (pattern.test(name)) {
      return name.replace(pattern, "")
    }
  }

  return name
}

export function CategoryView({
  category,
  products,
  pagination,
  subcategories = [],
  ancestors = [],
}: CategoryViewProps) {
  const categoryQuery = useCategoryQuery(
    category.slug,
    category
  )

  const activeCategory = categoryQuery.data ?? category

  const trail = [
    { name: "Shop", href: "/shop" },
    ...ancestors.map((item) => ({
      name: item.name,
      href: `/${item.slug}`,
    })),
  ]

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(trail)),
        }}
      />

      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/shop" />}>
              Shop
            </BreadcrumbLink>
          </BreadcrumbItem>

          {ancestors.map((cat, index) => {
            const isLast = index === ancestors.length - 1

            return (
              <div key={cat.id} className="contents">
                <BreadcrumbSeparator />

                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>
                      {cat.name}
                    </BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink
                      render={<Link href={`/${cat.slug}`} />}
                    >
                      {cat.name}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </div>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>

      {/* Category Header */}
      <div className="mt-2">
        <h1 className="text-3xl font-bold tracking-tight">
          {activeCategory.name}
        </h1>

        {activeCategory.description && (
          <p className="mt-2 text-muted-foreground">
            {activeCategory.description}
          </p>
        )}

        <p className="mt-1 text-sm text-muted-foreground">
          {pagination.total}{" "}
          {pagination.total === 1 ? "product" : "products"}
        </p>
      </div>

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/${sub.slug}`}
              className="rounded-full border border-border px-3 py-1 text-xs font-medium transition-colors hover:border-foreground"
            >
              {stripParentPrefix(
                sub.name,
                activeCategory.name
              )}
            </Link>
          ))}
        </div>
      )}

      {/* Product Results */}
      <div className="mt-6">
        <QueryProductResults
          initialData={{
            items: products,
            pagination,
          }}
          filters={{
            category: activeCategory.slug,
          }}
          sort={{
            field: "createdAt",
            order: "desc",
          }}
          page={pagination.page}
          basePath={`/${activeCategory.slug}`}
          localCategorySlug={activeCategory.slug}
        />
      </div>
    </div>
  )
}
