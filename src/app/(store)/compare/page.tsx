
"use client"

import Image from "next/image"
import Link from "next/link"
import {
  ArrowLeft,
  Scale,
  ShoppingCart,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { PLACEHOLDER_IMAGE } from "@/lib/constants"
import { formatPrice } from "@/lib/utils"
import { useCartStore } from "@/store/cart"
import { useCompareStore } from "@/store/redux-store"

export default function ComparePage() {
  const products = useCompareStore((state) => state.products)
  const remove = useCompareStore((state) => state.removeItem)
  const clear = useCompareStore((state) => state.clear)

  const addToCart = useCartStore((state) => state.addItem)
  const openCart = useCartStore((state) => state.openCart)

  if (!products.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-violet-100 text-violet-700">
          <Scale className="h-7 w-7" />
        </span>

        <h1 className="mt-6 text-3xl font-black tracking-tight">
          Compare your shortlist
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Add up to four products from the product cards to compare
          key details side by side.
        </p>

        <Button
          asChild
          className="mk-primary-button mt-7 rounded-xl"
        >
          <Link href="/shop">Explore products</Link>
        </Button>
      </div>
    )
  }

  const rows = [
    {
      label: "Price",
      value: (product: (typeof products)[number]) => {
        const variant = product.variants[0]

        return variant ? (
          <strong className="text-lg">
            {formatPrice(variant.price, variant.currency)}
          </strong>
        ) : (
          "—"
        )
      },
    },
    {
      label: "Rating",
      value: (product: (typeof products)[number]) => (
        <span className="font-semibold">
          ★ {product.rating.toFixed(1)}{" "}
          <span className="text-xs font-normal text-muted-foreground">
            ({product.reviewCount.toLocaleString()})
          </span>
        </span>
      ),
    },
    {
      label: "Availability",
      value: (product: (typeof products)[number]) => {
        const quantity = product.variants.reduce(
          (sum, variant) => sum + variant.inventory.quantity,
          0,
        )

        return quantity > 0 ? (
          <span className="text-emerald-600">In stock</span>
        ) : (
          <span className="text-rose-600">Out of stock</span>
        )
      },
    },
    {
      label: "Options",
      value: (product: (typeof products)[number]) =>
        `${product.variants.length} variants`,
    },
    {
      label: "About",
      value: (product: (typeof products)[number]) => (
        <span className="text-sm leading-6 text-muted-foreground">
          {product.description}
        </span>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold text-violet-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue shopping
          </Link>

          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Product comparison
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Compare up to 4 products, side by side.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={clear}
          className="rounded-xl"
        >
          Clear comparison
        </Button>
      </div>

      <div className="mt-8 overflow-x-auto rounded-2xl border bg-card">
        <table className="w-full min-w-[720px] border-collapse">
          <thead>
            <tr>
              <th className="w-36 border-b p-4 text-left text-xs text-muted-foreground">
                Feature
              </th>

              {products.map((product) => (
                <th
                  key={product.id}
                  className="relative w-[220px] border-b border-l p-4 text-left align-top"
                >
                  <button
                    onClick={() => remove(product.id)}
                    className="absolute right-3 top-3 rounded-full p-1.5 text-muted-foreground hover:bg-muted"
                    aria-label={`Remove ${product.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <Link href={`/${product.slug}`} className="block">
                    <div className="relative mx-auto aspect-square max-w-[150px] overflow-hidden rounded-xl bg-muted">
                      <Image
                        src={
                          product.images[0]?.url ??
                          PLACEHOLDER_IMAGE
                        }
                        alt={
                          product.images[0]?.alt ??
                          product.name
                        }
                        fill
                        unoptimized
                        sizes="150px"
                        className="object-cover"
                      />
                    </div>

                    <p className="mt-3 pr-5 text-sm font-bold">
                      {product.name}
                    </p>
                  </Link>

                  <Button
                    size="sm"
                    className="mk-primary-button mt-3 w-full rounded-lg"
                    onClick={() => {
                      const variant = product.variants[0]

                      if (!variant) return

                      addToCart({
                        variantId: variant.id,
                        productId: product.id,
                        name: product.name,
                        variantName: variant.name,
                        image: product.images[0] ?? {
                          url: PLACEHOLDER_IMAGE,
                          alt: product.name,
                        },
                        slug: product.slug,
                        price: variant.price,
                      })

                      openCart()
                      toast.success("Added to cart")
                    }}
                  >
                    <ShoppingCart className="mr-2 h-3.5 w-3.5" />
                    Add to cart
                  </Button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <th className="border-b p-4 text-left text-xs font-semibold text-muted-foreground">
                  {row.label}
                </th>

                {products.map((product) => (
                  <td
                    key={product.id}
                    className="border-b border-l p-4 align-top text-sm"
                  >
                    {row.value(product)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
