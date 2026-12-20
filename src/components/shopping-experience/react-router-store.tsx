"use client"

import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query"
import { useEffect, useState, type ReactNode } from "react"
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, ShoppingBag, Search, LoaderCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { productRepository } from "@/lib/repositories"
import { formatPrice } from "@/lib/utils"
import { useCompareStore } from "@/store/redux-store"
import type { Product } from "@/types"
import catalogData from "@/data/products.json"
import { toast } from "sonner"

function useProducts() {
  return useQuery({
    queryKey: ["react-router-shopping-products"],
    queryFn: async ({ signal }) => {
      const response = await productRepository.list({}, { field: "createdAt", order: "desc" }, { page: 1, limit: 100 }, { signal })
      if (!response || !Array.isArray(response.items)) throw new Error("The product catalogue returned an unexpected response.")
      return response.items
    },
  })
}

function ExperienceShell({ children }: { children: ReactNode }) {
  return <div className="min-h-[70vh] bg-background"><header className="border-b bg-card"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"><Link to="/" className="flex items-center gap-2 font-black tracking-tight text-violet-700"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-600 text-white">M</span>MegaKart <span className="ml-1 rounded-full bg-violet-100 px-2 py-1 text-[9px] font-bold text-violet-700">ROUTER LAB</span></Link><nav className="flex items-center gap-4 text-xs font-semibold"><Link to="/" className="hover:text-violet-600">Discover</Link><Link to="/compare" className="hover:text-violet-600">Compare</Link><Link to="/" className="hover:text-violet-600">All products</Link></nav></div></header><main className="mx-auto max-w-6xl px-4 py-8">{children}</main><footer className="border-t py-5 text-center text-xs text-muted-foreground">Separate React Router navigation · Mock catalog · No backend required</footer></div>
}

function LoadingState() { return <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading catalogue…</div> }
function ErrorState({ message }: { message: string }) { return <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700"><AlertCircle className="mb-2 h-5 w-5" />{message}</div> }

function DiscoverPage() {
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(search.trim()), 250)
    return () => window.clearTimeout(handle)
  }, [search])

  const infiniteQuery = useInfiniteQuery({
    queryKey: ["react-router-shopping-products", "infinite"],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => {
      if (signal.aborted) throw new DOMException("Request cancelled", "AbortError")
      const response = await productRepository.list({}, { field: "createdAt", order: "desc" }, { page: pageParam, limit: 8 }, { signal })
      if (!response || !Array.isArray(response.items) || !response.pagination) throw new Error("The product catalogue returned an unexpected response.")
      return response
    },
    getNextPageParam: (lastPage) => lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined,
  })
  const searchQuery = useQuery({
    queryKey: ["react-router-shopping-search", debouncedSearch],
    enabled: debouncedSearch.length >= 2,
    queryFn: async ({ signal }) => {
      if (signal.aborted) throw new DOMException("Search cancelled", "AbortError")
      const response = await productRepository.search(debouncedSearch, { page: 1, limit: 30 }, { signal })
      if (!response || !Array.isArray(response.items)) throw new Error("Search returned an unexpected response.")
      return response.items
    },
  })

  if (infiniteQuery.isLoading) return <LoadingState />
  if (infiniteQuery.isError) return <ErrorState message={infiniteQuery.error instanceof Error ? infiniteQuery.error.message : "Could not load products."} />
  const products = infiniteQuery.data?.pages.flatMap((page) => page.items) ?? []
  const searchResults = searchQuery.data ?? []
  const displayedProducts = debouncedSearch.length >= 2 ? searchResults : products

  return <><div className="mb-8 rounded-3xl bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 p-7 text-violet-950 sm:p-10"><span className="text-[10px] font-black uppercase tracking-[.18em] text-violet-700">React Router section</span><h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Discover something<br />worth keeping.</h1><p className="mt-3 max-w-lg text-sm text-violet-800">Nested routes, cached catalogue queries, paginated discovery and a shared product comparison shortlist.</p></div><div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-2xl font-black tracking-tight">{debouncedSearch.length >= 2 ? "Search results" : "Explore products"}</h2><p className="mt-1 text-xs text-muted-foreground">{displayedProducts.length} products {debouncedSearch.length >= 2 ? "matched" : "loaded"}</p></div><div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the catalogue" className="h-11 w-full rounded-xl border bg-card pl-9 pr-3 text-sm outline-none focus:border-violet-400" aria-label="Search catalogue" /></div><Link to="/compare" className="text-xs font-bold text-violet-600">Compare shortlist <ArrowRight className="inline h-3.5 w-3.5" /></Link></div>{searchQuery.isError && <ErrorState message={searchQuery.error instanceof Error ? searchQuery.error.message : "Search failed."} />}{searchQuery.isLoading && debouncedSearch.length >= 2 && <p className="mb-3 text-xs text-muted-foreground">Searching…</p>}{displayedProducts.length ? <ProductCards products={displayedProducts} /> : <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">No products matched your search.</div>}{debouncedSearch.length < 2 && infiniteQuery.hasNextPage && <div className="mt-8 text-center"><Button onClick={() => infiniteQuery.fetchNextPage()} disabled={infiniteQuery.isFetchingNextPage} variant="outline" className="rounded-xl px-6">{infiniteQuery.isFetchingNextPage ? "Loading more…" : "Load more products"}</Button></div>}</>
}


function ProductCards({ products }: { products: Product[] }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{products.map((product) => { const variant = product.variants[0]; return <Link key={product.id} to={`/product/${product.slug}`} className="rounded-2xl border bg-card p-3 transition hover:-translate-y-1 hover:shadow-lg"><div className="grid aspect-square place-items-center rounded-xl bg-gradient-to-br from-violet-100 to-slate-100 text-3xl text-violet-600"><ShoppingBag className="h-10 w-10" /></div><h3 className="mt-3 line-clamp-2 text-sm font-bold">{product.name}</h3><p className="mt-1 text-sm font-black">{variant ? formatPrice(variant.price, variant.currency) : "Price unavailable"}</p><p className="mt-1 text-[10px] text-muted-foreground">★ {product.rating.toFixed(1)} · {product.reviewCount} reviews</p></Link>})}</div>
}

function CategoryPage() {
  const { slug } = useParams()
  const { data, isLoading, isError, error } = useProducts()
  if (isLoading) return <LoadingState />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : "Could not load category."} />
  const category = catalogData.categories.find((item) => item.slug === slug)
  const filtered = (data ?? []).filter((product) => (category ? product.categoryIds.includes(category.id) : product.tags.includes(slug ?? "")))
  return <><Link to="/" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-violet-600"><ArrowLeft className="h-3.5 w-3.5" /> Back to discovery</Link><h1 className="mb-6 text-3xl font-black capitalize">{slug?.replaceAll("-", " ")}</h1>{filtered.length ? <ProductCards products={filtered} /> : <p className="rounded-2xl border p-8 text-sm text-muted-foreground">No products are currently mapped to this category in the demo catalogue.</p>}</>
}

function ProductPage() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { data, isLoading, isError, error } = useProducts()
  const compareProducts = useCompareStore((state) => state.products)
  const addCompare = useCompareStore((state) => state.addItem)
  const removeCompare = useCompareStore((state) => state.removeItem)
  const compareMutation = useMutation({
    mutationFn: async (product: Product) => {
      await new Promise((resolve) => window.setTimeout(resolve, 160))
      if (compareProducts.length >= 4 && !compareProducts.some((item) => item.id === product.id)) throw new Error("Comparison is limited to four products.")
      return product
    },
    onMutate: (product) => {
      // Apply only this mutation's optimistic change. Never clear and rebuild the
      // whole shortlist during rollback: that can erase unrelated concurrent edits.
      const alreadyCompared = compareProducts.some((item) => item.id === product.id)
      if (!alreadyCompared) addCompare(product)
      return { insertedOptimistically: !alreadyCompared, productId: product.id }
    },
    onError: (mutationError, _product, context) => {
      if (context?.insertedOptimistically) removeCompare(context.productId)
      toast.error(mutationError instanceof Error ? mutationError.message : "Could not update comparison.")
    },
    onSuccess: () => {
      toast.success("Added to comparison")
    },
  })
  if (isLoading) return <LoadingState />
  if (isError) return <ErrorState message={error instanceof Error ? error.message : "Could not load product."} />
  const product = data?.find((item) => item.slug === slug)
  if (!product) return <ErrorState message="Product not found in the mock catalogue." />
  const variant = product.variants[0]
  const isCompared = compareProducts.some((item) => item.id === product.id)
  return <div className="grid gap-8 md:grid-cols-2"><div className="grid min-h-72 place-items-center rounded-3xl bg-gradient-to-br from-violet-100 to-slate-100 text-violet-600"><ShoppingBag className="h-20 w-20" /></div><div><button onClick={() => navigate(-1)} className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-violet-600"><ArrowLeft className="h-3.5 w-3.5" /> Go back</button><p className="text-xs font-bold uppercase tracking-widest text-violet-600">Product details</p><h1 className="mt-2 text-3xl font-black tracking-tight">{product.name}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{product.description}</p><p className="mt-6 text-2xl font-black">{variant ? formatPrice(variant.price, variant.currency) : "Price unavailable"}</p><p className="mt-2 text-xs text-muted-foreground">★ {product.rating.toFixed(1)} ({product.reviewCount} reviews)</p><div className="mt-6 flex flex-wrap gap-3"><Button onClick={() => navigate("/")} className="mk-primary-button rounded-xl">Continue discovering <ArrowRight className="ml-2 h-4 w-4" /></Button><Button variant="outline" className="rounded-xl" disabled={compareMutation.isPending} onClick={() => { if (isCompared) { removeCompare(product.id); toast("Removed from comparison") } else compareMutation.mutate(product) }}>{compareMutation.isPending ? "Updating…" : isCompared ? "Remove from compare" : "Add to compare"}</Button></div></div></div>
}


function ComparePage() {
  const products = useCompareStore((state) => state.products)
  return <><Link to="/" className="mb-5 inline-flex items-center gap-2 text-xs font-semibold text-violet-600"><ArrowLeft className="h-3.5 w-3.5" /> Back to discovery</Link><h1 className="mb-5 text-3xl font-black">Your comparison</h1>{products.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{products.map((product) => <div key={product.id} className="rounded-2xl border bg-card p-4"><h2 className="text-sm font-bold">{product.name}</h2><p className="mt-2 text-sm">{product.variants[0] ? formatPrice(product.variants[0].price, product.variants[0].currency) : "—"}</p><p className="mt-1 text-xs text-muted-foreground">Rating {product.rating.toFixed(1)} / 5</p></div>)}</div> : <p className="rounded-2xl border p-7 text-sm text-muted-foreground">Add products to comparison from the main MegaKart storefront.</p>}</>
}

function RouterFallback() { return <div className="py-20 text-center"><Search className="mx-auto h-8 w-8 text-violet-600" /><h1 className="mt-4 text-2xl font-black">Page not found</h1><Link to="/" className="mt-4 inline-block text-sm font-bold text-violet-600">Return to discovery</Link></div> }

export function ReactRouterStore() {
  return <BrowserRouter basename="/shopping-experience"><ExperienceShell><Routes><Route path="/" element={<DiscoverPage />} /><Route path="/category/:slug" element={<CategoryPage />} /><Route path="/product/:slug" element={<ProductPage />} /><Route path="/compare" element={<ComparePage />} /><Route path="*" element={<RouterFallback />} /></Routes></ExperienceShell></BrowserRouter>
}
