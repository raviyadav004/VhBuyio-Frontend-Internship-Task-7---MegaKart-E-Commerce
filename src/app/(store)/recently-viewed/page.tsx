
"use client"

import Image from "next/image"
import Link from "next/link"
import { Clock3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"
import { formatPrice } from "@/lib/utils"
import { useRecentlyViewedStore } from "@/store/recently-viewed"

export default function RecentlyViewedPage() {
  const getItems = useRecentlyViewedStore(
    (state) => state.getItems,
  )

  const mounted = useHydrated()
  const items = mounted ? getItems(undefined, 12) : []

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet-100 text-violet-700">
          <Clock3 className="h-5 w-5" />
        </span>

        <div>
          <h1 className="text-3xl font-black tracking-tight">
            Recently viewed
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Pick up where you left off.
          </p>
        </div>
      </div>

      {!items.length ? (
        <div className="py-20 text-center">
          <p className="text-sm text-muted-foreground">
            Products you visit will appear here.
          </p>

          <Button
            asChild
            className="mk-primary-button mt-5 rounded-xl"
          >
            <Link href="/shop">Browse products</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <Link
              key={item.productId}
              href={`/${item.slug}`}
              className="rounded-2xl border bg-card p-3 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                <Image
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 20vw"
                  className="object-cover"
                />
              </div>

              <h2 className="mt-3 line-clamp-2 text-sm font-semibold">
                {item.name}
              </h2>

              <p className="mt-1 text-sm font-bold">
                {formatPrice(item.price)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
