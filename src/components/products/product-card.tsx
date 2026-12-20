
"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import type { MouseEvent } from "react"
import {
  Heart,
  Scale,
  ShoppingCart,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { StarRating } from "@/components/products/star-rating"
import { useHydrated } from "@/hooks/use-hydrated"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import { formatPrice } from "@/lib/utils"
import { useCartStore } from "@/store/cart"
import { useCompareStore } from "@/store/redux-store"
import { useWishlistStore } from "@/store/wishlist"
import type { Product } from "@/types"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const defaultVariant = product.variants[0]
  const price = defaultVariant?.price ?? 0
  const compareAtPrice = defaultVariant?.compareAtPrice

  const isOnSale = Boolean(
    compareAtPrice && compareAtPrice > price,
  )

  const isAvailable = Boolean(
    defaultVariant &&
      (
        defaultVariant.inventory.quantity > 0 ||
        defaultVariant.inventory.allowBackorder
      ),
  )

  const image = product.images[0]
  const imageUrl = image?.url ?? PLACEHOLDER_IMAGE

  const [failedImageUrl, setFailedImageUrl] = useState<
    string | null
  >(null)

  const displayedImage =
    failedImageUrl === imageUrl
      ? PLACEHOLDER_IMAGE
      : imageUrl

  const wishlistItems = useWishlistStore(
    (state) => state.items,
  )

  const addWishlistItem = useWishlistStore(
    (state) => state.addItem,
  )

  const removeWishlistItem = useWishlistStore(
    (state) => state.removeItem,
  )

  const addToCart = useCartStore(
    (state) => state.addItem,
  )

  const openCart = useCartStore(
    (state) => state.openCart,
  )

  const compareItems = useCompareStore(
    (state) => state.products,
  )

  const addCompare = useCompareStore(
    (state) => state.addItem,
  )

  const removeCompare = useCompareStore(
    (state) => state.removeItem,
  )

  const mounted = useHydrated()

  const isWishlisted =
    mounted &&
    wishlistItems.some(
      (item) => item.productId === product.id,
    )

  const isCompared =
    mounted &&
    compareItems.some(
      (item) => item.id === product.id,
    )

  if (!defaultVariant) return null

  function handleWishlist(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()

    if (isWishlisted) {
      removeWishlistItem(product.id)
      toast("Removed from wishlist")
    } else {
      addWishlistItem({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price,
        image: image ?? {
          url: PLACEHOLDER_IMAGE,
          alt: product.name,
        },
      })

      toast.success("Saved to wishlist")
    }
  }

  function handleCompare(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()

    if (isCompared) {
      removeCompare(product.id)
      toast("Removed from comparison")
    } else if (compareItems.length >= 4) {
      toast.error("Compare up to 4 products at a time")
    } else {
      addCompare(product)
      toast.success("Added to comparison")
    }
  }

  function handleAddToCart(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()

    if (!isAvailable) {
      toast.error("This product is currently unavailable")
      return
    }

    addToCart({
      variantId: defaultVariant.id,
      productId: product.id,
      name: product.name,
      variantName: defaultVariant.name,
      image: image ?? {
        url: PLACEHOLDER_IMAGE,
        alt: product.name,
      },
      slug: product.slug,
      price,
      quantity: 1,
    })

    openCart()
    toast.success("Added to cart")
  }

  return (
    <article className="mk-product-card group">
      <div className="mk-product-image-wrap">
        <Link href={`/${product.slug}`} className="block">
          <div className="relative aspect-square overflow-hidden rounded-[15px] bg-muted">
            <Image
              src={displayedImage}
              alt={image?.alt ?? product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              onError={() => setFailedImageUrl(imageUrl)}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </div>
        </Link>

        {isOnSale && (
          <Badge
            variant="secondary"
            className="mk-product-sale-badge"
          >
            Sale
          </Badge>
        )}

        <div className="mk-product-actions">
          <button
            type="button"
            onClick={handleWishlist}
            className="mk-product-icon-button"
            aria-label={
              isWishlisted
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted
                  ? "fill-current text-rose-500"
                  : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={handleCompare}
            className={`mk-product-icon-button ${
              isCompared ? "is-active" : ""
            }`}
            aria-label={
              isCompared
                ? "Remove from comparison"
                : "Compare product"
            }
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mk-product-info">
        {product.id.startsWith("local-product-") &&
          product.tags[1] && (
            <p className="mb-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-violet-600">
              {product.tags[1]}
            </p>
          )}

        <StarRating
          rating={product.rating}
          reviewCount={product.reviewCount}
          size="sm"
        />

        <Link
          href={`/${product.slug}`}
          className="mk-product-title"
        >
          {product.name}
        </Link>

        <div className="mk-product-price-row">
          <strong>
            {formatPrice(price, defaultVariant.currency)}
          </strong>

          {isOnSale && (
            <span className="mk-product-compare-price">
              {formatPrice(
                compareAtPrice ?? price,
                defaultVariant.currency,
              )}
            </span>
          )}
        </div>

        {product.variants.length > 1 && (
          <p className="mk-product-options">
            {product.variants.length} options available
          </p>
        )}

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={!isAvailable}
          className="mk-add-cart-button disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          {isAvailable ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </article>
  )
}
