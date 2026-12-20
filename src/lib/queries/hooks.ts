"use client"

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import type { PaginationParams, ProductFilters, SortOption, PaginatedResult, Product, Brand, Category } from "@/types"
import { productRepository, categoryRepository, brandRepository, pageRepository, blogRepository } from "@/lib/repositories"
import { queryKeys } from "./keys"
import { ADMIN_PRODUCTS_KEY, toStoreProduct, type LocalAdminProduct } from "@/lib/admin-catalog"

const DEFAULT_PAGE: PaginationParams = { page: 1, limit: 24 }

/** Product catalogue queries. Query functions always forward TanStack's AbortSignal. */
export function useProductsQuery(args: { filters?: ProductFilters; sort?: SortOption; pagination?: PaginationParams; initialData?: PaginatedResult<Product> } = {}) {
  const { filters, sort, pagination = DEFAULT_PAGE, initialData } = args
  return useQuery({
    queryKey: queryKeys.products.list(filters ?? {}, sort ?? null, pagination),
    queryFn: ({ signal }) => productRepository.list(filters, sort, pagination, { signal }),
    initialData,
    placeholderData: (previous) => previous,
  })
}

export function useInfiniteProductsQuery(args: { filters?: ProductFilters; sort?: SortOption; limit?: number } = {}) {
  const { filters, sort, limit = 24 } = args
  return useInfiniteQuery({
    queryKey: queryKeys.products.list(filters ?? {}, sort ?? null, { mode: "infinite", limit }),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => productRepository.list(filters, sort, { page: pageParam, limit }, { signal }),
    getNextPageParam: (last) => last.pagination.hasNext ? last.pagination.page + 1 : undefined,
  })
}

export function useProductQuery(slug: string, initialData?: Product) {
  return useQuery({ queryKey: queryKeys.products.detail(slug), queryFn: ({ signal }) => productRepository.getBySlug(slug, { signal }), enabled: Boolean(slug), initialData })
}

export function useFeaturedProductsQuery(limit = 8, initialData?: Product[]) {
  return useQuery({ queryKey: queryKeys.products.featured(limit), queryFn: ({ signal }) => productRepository.getFeatured(limit, { signal }), initialData })
}

export function useProductSearchQuery(term: string, page = 1, limit = 24, initialData?: PaginatedResult<Product>) {
  return useQuery({
    queryKey: queryKeys.products.search(term.trim(), { page, limit }),
    queryFn: ({ signal }) => productRepository.search(term.trim(), { page, limit }, { signal }),
    enabled: term.trim().length >= 2,
    initialData,
    placeholderData: (previous) => previous,
  })
}

export function useCategoryProductsQuery(slug: string, page = 1, limit = 24, initialData?: PaginatedResult<Product>) {
  return useQuery({ queryKey: queryKeys.products.category(slug, { page, limit }), queryFn: ({ signal }) => productRepository.getByCategory(slug, { page, limit }, { signal }), enabled: Boolean(slug), initialData, placeholderData: (previous) => previous })
}

export function useCartInventoryQuery(items: Array<{ productId: string; variantId: string; quantity: number }>) {
  const productIds = [...new Set(items.map((item) => item.productId))].sort()
  return useQuery({
    queryKey: queryKeys.cart.inventory(productIds),
    enabled: productIds.length > 0,
    queryFn: async ({ signal }) => {
      const products = await Promise.all(productIds.map((id) => productRepository.getById(id, { signal })))
      let localProducts: Product[] = []
      try {
        const raw = localStorage.getItem(ADMIN_PRODUCTS_KEY)
        const saved: unknown = raw ? JSON.parse(raw) : []
        if (Array.isArray(saved)) localProducts = saved.map((item) => toStoreProduct(item as LocalAdminProduct))
      } catch { /* static catalogue records remain available if local storage is unavailable */ }
      const merged = new Map<string, Product>()
      for (const product of [...products, ...localProducts]) if (product) merged.set(product.id, product)
      return [...merged.values()]
    },
    staleTime: 15_000,
  })
}

export function useBrandProductsQuery(brandId: string, page = 1, limit = 40, initialData?: PaginatedResult<Product>) {
  return useQuery({
    queryKey: queryKeys.products.brand(brandId, { page, limit }),
    queryFn: async ({ signal }) => {
      const all = await productRepository.list({}, { field: "createdAt", order: "desc" }, { page: 1, limit: 10_000 }, { signal })
      const matches = all.items.filter((product) => product.brandId === brandId)
      const total = matches.length
      const totalPages = Math.ceil(total / limit)
      return { items: matches.slice((page - 1) * limit, page * limit), pagination: { total, page, limit, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } }
    },
    enabled: Boolean(brandId), initialData, placeholderData: (previous) => previous,
  })
}

export function useCategoriesQuery(initialData?: Awaited<ReturnType<typeof categoryRepository.list>>) { return useQuery({ queryKey: queryKeys.categories.all, queryFn: ({ signal }) => categoryRepository.list({ signal }), initialData }) }
export function useCategoryQuery(slug: string, initialData?: Category) { return useQuery({ queryKey: queryKeys.categories.detail(slug), queryFn: ({ signal }) => categoryRepository.getBySlug(slug, { signal }), enabled: Boolean(slug), initialData }) }
export function useBrandsQuery(initialData?: Brand[]) { return useQuery({ queryKey: queryKeys.brands.all, queryFn: ({ signal }) => brandRepository.list({ signal }), initialData }) }
export function useBrandQuery(slug: string, initialData?: Brand) { return useQuery({ queryKey: queryKeys.brands.detail(slug), queryFn: ({ signal }) => brandRepository.getBySlug(slug, { signal }), enabled: Boolean(slug), initialData }) }
export function useCmsPagesQuery() { return useQuery({ queryKey: queryKeys.pages.all, queryFn: () => pageRepository.list() }) }
export function useCmsPageQuery(slug: string) { return useQuery({ queryKey: queryKeys.pages.detail(slug), queryFn: () => pageRepository.getBySlug(slug), enabled: Boolean(slug) }) }
export function useBlogPostsQuery(page = 1, limit = 9) { return useQuery({ queryKey: queryKeys.blog.list({ page, limit }), queryFn: () => blogRepository.list({ page, limit }), placeholderData: (previous) => previous }) }
export function useBlogPostQuery(slug: string) { return useQuery({ queryKey: queryKeys.blog.detail(slug), queryFn: () => blogRepository.getBySlug(slug), enabled: Boolean(slug) }) }
export function useBlogTagQuery(tag: string, page = 1, limit = 9) { return useQuery({ queryKey: queryKeys.blog.tag(tag, { page, limit }), queryFn: () => blogRepository.getByTag(tag, { page, limit }), enabled: Boolean(tag) }) }

/** Reusable mutation primitive for browser-backed catalog writes; invalidates all dependent catalogue views. */
export function useCatalogMutation<TVariables, TResult>(mutationFn: (variables: TVariables) => Promise<TResult>) {
  const client = useQueryClient()
  return useMutation({
    scope: { id: "megakart-catalog-writes" },
    mutationFn,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.products.all }),
        client.invalidateQueries({ queryKey: queryKeys.categories.all }),
        client.invalidateQueries({ queryKey: queryKeys.brands.all }),
      ])
    },
  })
}

/** Debounce search input so rapid keystrokes do not create unnecessary requests. */
export function useDebouncedProductSearch(term: string, delay = 300, page = 1, limit = 8) {
  const [debouncedTerm, setDebouncedTerm] = useState(term.trim())
  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedTerm(term.trim()), delay)
    return () => window.clearTimeout(timeout)
  }, [term, delay])
  const query = useProductSearchQuery(debouncedTerm, page, limit)
  return { ...query, debouncedTerm, isDebouncing: term.trim() !== debouncedTerm }
}

/**
 * Optimistic catalogue mutation with snapshot rollback. The updater must only
 * touch cache entries it owns; on failure the exact previous snapshots return.
 */
export function useOptimisticCatalogMutation<TVariables, TResult>(args: {
  mutationFn: (variables: TVariables) => Promise<TResult>
  optimisticUpdate: (client: ReturnType<typeof useQueryClient>, variables: TVariables) => void
}) {
  const client = useQueryClient()
  return useMutation({
    scope: { id: "megakart-catalog-writes" },
    mutationFn: args.mutationFn,
    onMutate: async (variables) => {
      await Promise.all([
        client.cancelQueries({ queryKey: queryKeys.products.all }),
        client.cancelQueries({ queryKey: queryKeys.categories.all }),
        client.cancelQueries({ queryKey: queryKeys.brands.all }),
      ])
      const keys = [queryKeys.products.all, queryKeys.categories.all, queryKeys.brands.all] as const
      const snapshots = keys.flatMap((queryKey) => client.getQueriesData({ queryKey }))
      args.optimisticUpdate(client, variables)
      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      context?.snapshots.forEach(([key, value]) => client.setQueryData(key, value))
    },
    onSettled: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.products.all }),
        client.invalidateQueries({ queryKey: queryKeys.categories.all }),
        client.invalidateQueries({ queryKey: queryKeys.brands.all }),
      ])
    },
  })
}
