"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Provider } from "react-redux"
import { dehydrate, hydrate, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { megaStore, hydrateMegaStore } from "@/store/redux-store"

const QUERY_CACHE_STORAGE_KEY = "megakart-query-cache-v1"
const QUERY_CACHE_VERSION = 1

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 24 * 60 * 60_000,
        retry: (failureCount, error) => error instanceof DOMException && error.name === "AbortError" ? false : failureCount < 2,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: { retry: 0 },
    },
  }))

  useEffect(() => {
    hydrateMegaStore()

    // Persist only successful public query data. Redux remains the source of
    // truth for cart, wishlist, compare and checkout selections.
    try {
      const raw = window.localStorage.getItem(QUERY_CACHE_STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as { version?: number; cache?: ReturnType<typeof dehydrate> }
        if (saved.version === QUERY_CACHE_VERSION && saved.cache) hydrate(queryClient, saved.cache)
      }
    } catch {
      try { window.localStorage.removeItem(QUERY_CACHE_STORAGE_KEY) } catch { /* storage may be unavailable */ }
    }

    const unsubscribe = queryClient.getQueryCache().subscribe(() => {
      try {
        const cache = dehydrate(queryClient, {
          shouldDehydrateQuery: (query) => query.state.status === "success" && query.queryKey[0] === "megakart" && query.queryKey[1] !== "admin" && query.queryKey[1] !== "orders",
        })
        window.localStorage.setItem(QUERY_CACHE_STORAGE_KEY, JSON.stringify({ version: QUERY_CACHE_VERSION, cache }))
      } catch {
        // Storage may be disabled/full; live in-memory query caching still works.
      }
    })
    return unsubscribe
  }, [queryClient])

  return <Provider store={megaStore}><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></Provider>
}
