
"use client"

import { useState } from "react"
import Image from "next/image"
import type { ProductImage } from "@/types"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import { cn } from "@/lib/utils"

interface ProductGalleryProps {
  images: ProductImage[]
  productName?: string
}

export function ProductGallery({
  images,
  productName = "Product",
}: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [failedImageUrls, setFailedImageUrls] = useState<Set<string>>(
    () => new Set()
  )

  const currentImage = images[selectedIndex]

  function handleImageError(imageUrl: string) {
    setFailedImageUrls((current) => {
      if (current.has(imageUrl)) return current

      const updated = new Set(current)
      updated.add(imageUrl)
      return updated
    })
  }

  const mainImageUrl = currentImage?.url ?? PLACEHOLDER_IMAGE
  const displayedMainImage = failedImageUrls.has(mainImageUrl)
    ? PLACEHOLDER_IMAGE
    : mainImageUrl

  return (
    <div className="flex flex-col gap-4">
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-neutral-100">
        <Image
          src={displayedMainImage}
          alt={currentImage?.alt ?? productName}
          fill
          unoptimized
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-contain"
          onError={() => handleImageError(mainImageUrl)}
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((image, index) => {
            const thumbnailUrl = image.url ?? PLACEHOLDER_IMAGE
            const displayedThumbnail = failedImageUrls.has(thumbnailUrl)
              ? PLACEHOLDER_IMAGE
              : thumbnailUrl

            return (
              <button
                key={`${thumbnailUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "relative h-16 w-16 overflow-hidden rounded-md border-2 bg-neutral-100 transition-colors",
                  selectedIndex === index
                    ? "border-foreground"
                    : "border-transparent hover:border-neutral-300"
                )}
                aria-label={`View image ${index + 1}`}
                aria-pressed={selectedIndex === index}
              >
                <Image
                  src={displayedThumbnail}
                  alt={image.alt ?? `${productName} thumbnail ${index + 1}`}
                  fill
                  unoptimized
                  sizes="64px"
                  className="object-cover"
                  onError={() => handleImageError(thumbnailUrl)}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
