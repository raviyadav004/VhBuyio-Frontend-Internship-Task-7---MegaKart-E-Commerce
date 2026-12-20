
"use client"

import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, Search, Sparkles, TrendingUp, X } from "lucide-react"
import { StarRating } from "@/components/products/star-rating"
import { formatPrice } from "@/lib/utils"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import type { Product } from "@/types"
import {
  ADMIN_PRODUCTS_KEY,
  toStoreProduct,
  type LocalAdminProduct,
} from "@/lib/admin-catalog"
import { useDebouncedProductSearch } from "@/lib/queries"

const popularSearches = [
  "Headphones",
  "Coffee",
  "Leather",
  "Wireless",
  "Organic",
  "Candle",
]

interface SearchModalProps {
  mobile?: boolean
}

/** Inline navbar search. Suggestions are anchored to the field; no page overlay or modal. */
export function SearchModal({ mobile = false }: SearchModalProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const [focused, setFocused] = useState(false)
  const {
    data: remoteSearch,
    isFetching: isSearching,
  } = useDebouncedProductSearch(query, 250, 1, 6)

  const [localProducts, setLocalProducts] = useState<Product[]>([])
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    () => new Set()
  )

  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const readLocalProducts = () => {
      try {
        const raw = localStorage.getItem(ADMIN_PRODUCTS_KEY)
        const parsed: unknown = raw ? JSON.parse(raw) : []

        setLocalProducts(
          Array.isArray(parsed)
            ? parsed.map((item: LocalAdminProduct) => toStoreProduct(item))
            : []
        )
      } catch {
        setLocalProducts([])
      }
    }

    readLocalProducts()

    window.addEventListener("storage", readLocalProducts)
    window.addEventListener(
      "megakart-admin-catalog-updated",
      readLocalProducts
    )

    return () => {
      window.removeEventListener("storage", readLocalProducts)
      window.removeEventListener(
        "megakart-admin-catalog-updated",
        readLocalProducts
      )
    }
  }, [])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setFocused(false)
      }
    }

    const onShortcut = (event: KeyboardEvent) => {
      if (mobile) return

      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault()
        inputRef.current?.focus()
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onShortcut)

    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onShortcut)
    }
  }, [mobile])

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()

    if (normalizedQuery.length < 2) return []

    const uniqueProducts = new Map<string, Product>()

    ;[...(remoteSearch?.items ?? []), ...localProducts].forEach(
      (product) => {
        if (product.status !== "active") return

        const searchableText = [
          product.name,
          product.description,
          ...(product.tags ?? []),
        ]
          .join(" ")
          .toLocaleLowerCase()

        if (searchableText.includes(normalizedQuery)) {
          uniqueProducts.set(product.id, product)
        }
      }
    )

    return Array.from(uniqueProducts.values()).slice(0, 6)
  }, [query, localProducts, remoteSearch])

  const closeSuggestions = useCallback(() => setFocused(false), [])

  const submitSearch = useCallback(
    (selectedProduct?: Product) => {
      const term = query.trim()

      if (!term && !selectedProduct) return

      setFocused(false)
      setQuery("")

      router.push(
        selectedProduct
          ? `/${selectedProduct.slug}`
          : `/search?q=${encodeURIComponent(term)}`
      )
    },
    [query, router]
  )

  const handleImageError = (imageUrl: string) => {
    setFailedImageUrls((current) => {
      if (current.has(imageUrl)) return current

      const updated = new Set(current)
      updated.add(imageUrl)
      return updated
    })
  }

  const hasQuery = query.trim().length > 0
  const showSuggestions = focused

  return (
    <div
      ref={wrapperRef}
      className={`mk-inline-search ${mobile ? "mk-inline-search-mobile" : ""}`}
    >
      <form
        className="mk-inline-search-field"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          submitSearch()
        }}
      >
        <Search
          aria-hidden="true"
          className="h-[18px] w-[18px] shrink-0 text-muted-foreground"
        />

        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setFocused(true)}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault()

              if (focused) closeSuggestions()
              else setQuery("")
            } else if (event.key === "ArrowDown" && results.length) {
              event.preventDefault()
              setActiveIndex((index) => (index + 1) % results.length)
            } else if (event.key === "ArrowUp" && results.length) {
              event.preventDefault()
              setActiveIndex(
                (index) => (index - 1 + results.length) % results.length
              )
            } else if (
              event.key === "Enter" &&
              hasQuery &&
              results[activeIndex]
            ) {
              event.preventDefault()
              submitSearch(results[activeIndex])
            }
          }}
          placeholder="Search products, brands and more..."
          aria-label="Search products, brands and categories"
          aria-autocomplete="list"
          aria-controls={
            mobile
              ? "mk-mobile-search-results"
              : "mk-desktop-search-results"
          }
          autoComplete="off"
          spellCheck={false}
          className="mk-inline-search-input"
        />

        {hasQuery && (
          <button
            type="button"
            className="mk-inline-search-clear"
            onClick={() => {
              setQuery("")
              setActiveIndex(0)
              inputRef.current?.focus()
            }}
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <button
          type="submit"
          className="mk-inline-search-submit"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {showSuggestions && (
        <div
          id={
            mobile
              ? "mk-mobile-search-results"
              : "mk-desktop-search-results"
          }
          className="mk-inline-search-dropdown"
          role="listbox"
          aria-label="Search suggestions"
        >
          {!hasQuery && (
            <section className="mk-search-suggestions">
              <div className="mk-search-section-heading">
                <span>POPULAR SEARCHES</span>
                <TrendingUp className="h-4 w-4" />
              </div>

              <div className="mk-search-chips">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term)
                      inputRef.current?.focus()
                    }}
                    className="mk-search-chip"
                  >
                    {term}
                  </button>
                ))}
              </div>

              <div className="mk-search-hint">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Discover something you’ll love</span>
                <span className="ml-auto">
                  Type to see matching products
                </span>
              </div>
            </section>
          )}

          {hasQuery &&
            query.trim().length >= 2 &&
            isSearching &&
            results.length === 0 && (
              <div className="mk-search-empty" role="status">
                Searching the catalogue…
              </div>
            )}

          {hasQuery && results.length > 0 && (
            <section className="mk-search-results-section">
              <div className="mk-search-section-heading">
                <span>PRODUCT SUGGESTIONS</span>
                <span>
                  {results.length} MATCH
                  {results.length === 1 ? "" : "ES"}
                </span>
              </div>

              <div className="mk-search-result-list">
                {results.map((product, index) => {
                  const variant = product.variants?.[0]
                  const imageUrl =
                    product.images?.[0]?.url ?? PLACEHOLDER_IMAGE

                  const displayedImage = failedImageUrls.has(imageUrl)
                    ? PLACEHOLDER_IMAGE
                    : imageUrl

                  return (
                    <Link
                      key={product.id}
                      href={`/${product.slug}`}
                      role="option"
                      aria-selected={activeIndex === index}
                      onClick={() => {
                        closeSuggestions()
                        setQuery("")
                      }}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`mk-search-result ${
                        activeIndex === index ? "is-active" : ""
                      }`}
                    >
                      <div className="mk-search-result-image">
                        <Image
                          src={displayedImage}
                          alt={
                            product.images?.[0]?.alt ?? product.name
                          }
                          fill
                          unoptimized
                          sizes="48px"
                          onError={() => handleImageError(imageUrl)}
                        />
                      </div>

                      <div className="mk-search-result-copy min-w-0">
                        <p>{product.name}</p>
                        <StarRating
                          rating={product.rating}
                          reviewCount={product.reviewCount}
                          size="sm"
                        />
                      </div>

                      {variant && (
                        <span className="mk-search-result-price">
                          {formatPrice(variant.price, variant.currency)}
                        </span>
                      )}

                      <ArrowRight className="mk-search-result-arrow h-4 w-4" />
                    </Link>
                  )
                })}
              </div>

              <button
                type="button"
                onClick={() => submitSearch()}
                className="mk-search-view-all"
              >
                <span>
                  View all results for <strong>“{query.trim()}”</strong>
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </section>
          )}

          {hasQuery &&
            query.trim().length >= 2 &&
            !isSearching &&
            results.length === 0 && (
              <div className="mk-search-empty">
                <div className="mk-search-empty-icon">
                  <Search className="h-5 w-5" />
                </div>

                <strong>No products found</strong>

                <p>
                  We couldn’t find a match for “{query.trim()}”. Try another
                  keyword or browse a popular search.
                </p>

                <button type="button" onClick={() => setQuery("")}>
                  Explore popular searches
                </button>
              </div>
            )}
        </div>
      )}
    </div>
  )
}
