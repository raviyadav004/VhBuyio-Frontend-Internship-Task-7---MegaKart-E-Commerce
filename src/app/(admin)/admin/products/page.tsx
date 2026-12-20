
"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { queryKeys } from "@/lib/queries"
import { z } from "zod"
import {
  PackagePlus,
  Pencil,
  Trash2,
  Search,
  ImagePlus,
  X,
  Save,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"

const adminProductSchema = z.object({
  name: z.string().trim().min(3, "Product name must contain at least 3 characters.").max(90),
  category: z.string().trim().min(1, "Choose a category."),
  brand: z.string().trim().max(70).optional(),
  price: z.coerce.number().positive("Enter a price greater than zero.").max(1000000),
  compareAtPrice: z.coerce.number().nonnegative().optional(),
  stock: z.coerce.number().int().min(0).max(100000),
  sku: z.string().trim().min(3, "SKU must contain at least 3 characters.").max(40),
  rating: z.coerce.number().min(0).max(5),
  sizes: z.string().optional(),
  deliveryPincodes: z.string().optional().refine(
    (value) =>
      !value ||
      value.split(",").every((pin) => /^\s*\d{6}\s*$/.test(pin)),
    "Use comma-separated 6-digit PIN codes."
  ),
  dispatchAddress: z.string().trim().max(180).optional(),
  image: z.string().optional(),
  imageUrls: z.array(z.string()).optional(),
  productUrl: z.string().url().or(z.literal("")).optional(),
  featured: z.boolean().optional(),
  description: z.string().trim().max(500).optional(),
})

type AdminProduct = z.infer<typeof adminProductSchema> & {
  id: string
  createdAt: string
}

const STORAGE_KEY = "megakart-admin-products-v1"

const defaultCategories = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Accessories",
  "Beauty & Health",
  "Sports & Fitness",
  "Books & Stationery",
  "Toys & Games",
  "Grocery",
]

const emptyForm = {
  name: "",
  category: "Electronics",
  brand: "MegaKart Select",
  price: "",
  compareAtPrice: "",
  stock: "0",
  sku: "",
  rating: "4.5",
  sizes: "",
  deliveryPincodes: "274403",
  dispatchAddress: "Kushinagar, Uttar Pradesh, India",
  image: "",
  imageUrls: "",
  productUrl: "",
  featured: "true",
  description: "",
}

export default function AdminProductsPage() {
  const queryClient = useQueryClient()

  const productsQuery = useQuery({
    queryKey: ["megakart", "admin", "products"],
    queryFn: async (): Promise<AdminProduct[]> => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        const parsed: unknown = raw ? JSON.parse(raw) : []

        return Array.isArray(parsed) ? (parsed as AdminProduct[]) : []
      } catch {
        throw new Error("Saved admin products could not be read.")
      }
    },
    staleTime: 15_000,
  })

  const products = useMemo(
    () => productsQuery.data ?? [],
    [productsQuery.data]
  )

  const productsMutation = useMutation({
    scope: {
      id: "megakart-admin-products",
    },

    mutationFn: async (next: AdminProduct[]) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))

      window.dispatchEvent(
        new Event("megakart-admin-catalog-updated")
      )

      return next
    },

    onMutate: async (next) => {
      await queryClient.cancelQueries({
        queryKey: ["megakart", "admin", "products"],
      })

      const previous = queryClient.getQueryData<AdminProduct[]>([
        "megakart",
        "admin",
        "products",
      ])

      queryClient.setQueryData(
        ["megakart", "admin", "products"],
        next
      )

      return { previous }
    },

    onError: (_error, _next, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          ["megakart", "admin", "products"],
          context.previous
        )
      }

      toast.error(
        "Could not save the local catalogue. Your previous list has been restored."
      )
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["megakart", "admin", "products"],
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.products.all,
        }),
      ])
    },
  })

  const [categoryOptions, setCategoryOptions] = useState(defaultCategories)
  const [brandOptions, setBrandOptions] = useState(["MegaKart Select"])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  useEffect(() => {
    let active = true

    queueMicrotask(() => {
      if (!active) return

      try {
        // Admin product records are loaded and cached by TanStack Query.
      } catch {
        toast.error(
          "Saved admin catalogue could not be read. A fresh local catalogue is ready."
        )
      }

      try {
        const cats = localStorage.getItem("megakart-admin-categories-v1")

        if (cats) {
          const parsed = JSON.parse(cats)

          if (Array.isArray(parsed) && parsed.length) {
            setCategoryOptions(parsed)
          }
        }

        const brands = localStorage.getItem("megakart-admin-brands-v1")

        if (brands) {
          const parsed = JSON.parse(brands)

          if (Array.isArray(parsed) && parsed.length) {
            setBrandOptions(parsed)
          }
        }
      } catch {
        // Keep the default category and brand options.
      }
    })

    return () => {
      active = false
    }
  }, [])

  function persist(next: AdminProduct[], onSuccess?: () => void) {
    productsMutation.mutate(next, { onSuccess })
  }

  async function handleImage(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.")
      return
    }

    if (file.size > 1024 * 1024) {
      toast.error(
        "Use an image smaller than 1 MB for this local demo."
      )
      return
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () =>
        typeof reader.result === "string"
          ? resolve(reader.result)
          : reject(new Error("Image read failed"))

      reader.onerror = () => reject(new Error("Image read failed"))

      reader.readAsDataURL(file)
    }).catch(() => "")

    if (dataUrl) {
      setForm((current) => ({
        ...current,
        image: dataUrl,
      }))
    }

    event.target.value = ""
  }

  async function handleAdditionalImages(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []).slice(0, 3)

    if (!files.length) return

    if (files.some((file) => !file.type.startsWith("image/"))) {
      toast.error("Choose image files only.")
      event.target.value = ""
      return
    }

    if (files.some((file) => file.size > 650 * 1024)) {
      toast.error(
        "Each additional image must be under 650 KB to keep local storage fast."
      )
      event.target.value = ""
      return
    }

    const read = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("Image read failed"))

        reader.onerror = () =>
          reject(new Error("Image read failed"))

        reader.readAsDataURL(file)
      })

    try {
      const urls = await Promise.all(files.map(read))

      setForm((current) => ({
        ...current,
        imageUrls: [current.imageUrls, ...urls]
          .filter(Boolean)
          .join("\n"),
      }))

      toast.success(`${urls.length} additional image(s) attached`)
    } catch {
      toast.error("Could not read one of the selected images.")
    }

    event.target.value = ""
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsed = adminProductSchema.safeParse({
      ...form,
      imageUrls: (form.imageUrls ?? "")
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean),
      productUrl: form.productUrl,
      featured: form.featured === "true",
      price: form.price,
      compareAtPrice: form.compareAtPrice
        ? Number(form.compareAtPrice)
        : undefined,
      stock: form.stock,
    })

    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message ?? "Check the product details."
      )
      return
    }

    const product: AdminProduct = {
      ...parsed.data,
      id: editingId ?? `local-product-${Date.now()}`,
      createdAt: editingId
        ? products.find((item) => item.id === editingId)?.createdAt ??
          new Date().toISOString()
        : new Date().toISOString(),
    }

    const nextProducts = editingId
      ? products.map((item) =>
          item.id === editingId ? product : item
        )
      : [product, ...products]

    persist(nextProducts, () => {
      toast.success(
        editingId ? "Local product updated" : "Local product created"
      )

      setForm(emptyForm)
      setEditingId(null)
    })
  }

  function edit(product: AdminProduct) {
    setEditingId(product.id)

    setForm({
      name: product.name,
      category: product.category,
      brand: product.brand ?? "MegaKart Select",
      price: String(product.price),
      compareAtPrice: product.compareAtPrice
        ? String(product.compareAtPrice)
        : "",
      stock: String(product.stock),
      sku: product.sku,
      rating: String(product.rating),
      sizes: product.sizes ?? "",
      deliveryPincodes: product.deliveryPincodes ?? "",
      dispatchAddress: product.dispatchAddress ?? "",
      image: product.image ?? "",
      imageUrls: (product.imageUrls ?? []).join("\n"),
      productUrl: product.productUrl ?? "",
      featured: String(product.featured ?? true),
      description: product.description ?? "",
    })

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  const visible = useMemo(
    () =>
      products.filter((product) =>
        `${product.name} ${product.sku} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [products, search]
  )

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Product catalogue"
        description="Create and manage demo products. Product records are saved in this browser and appear in this browser’s customer storefront."
      />

      <div className="mt-7 grid gap-6 xl:grid-cols-[minmax(320px,400px)_1fr]">
        {/* Product form */}
        <section className="rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">
              {editingId ? "Edit product" : "Add a product"}
            </h2>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setForm(emptyForm)
                }}
                className="rounded-lg p-1.5 hover:bg-muted"
                aria-label="Cancel edit"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="admin-product-name"
                className="mb-1.5 block text-xs font-semibold"
              >
                Product name
              </label>

              <Input
                id="admin-product-name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="e.g. Studio Wireless Headphones"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-product-category"
                className="mb-1.5 block text-xs font-semibold"
              >
                Category
              </label>

              <select
                id="admin-product-category"
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
              >
                {categoryOptions.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="admin-product-brand"
                className="mb-1.5 block text-xs font-semibold"
              >
                Brand
              </label>

              <Input
                id="admin-product-brand"
                value={form.brand ?? ""}
                onChange={(event) =>
                  setForm({ ...form, brand: event.target.value })
                }
                placeholder="Brand name"
                list="admin-brand-options"
              />

              <datalist id="admin-brand-options">
                {brandOptions.map((brand) => (
                  <option key={brand} value={brand} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-product-price"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Price (₹)
                </label>

                <Input
                  id="admin-product-price"
                  type="number"
                  min="1"
                  step="1"
                  value={form.price}
                  onChange={(event) =>
                    setForm({ ...form, price: event.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-product-compare"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  MRP (₹)
                </label>

                <Input
                  id="admin-product-compare"
                  type="number"
                  min="0"
                  step="1"
                  value={form.compareAtPrice}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      compareAtPrice: event.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-product-stock"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Stock
                </label>

                <Input
                  id="admin-product-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(event) =>
                    setForm({ ...form, stock: event.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-product-sku"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  SKU
                </label>

                <Input
                  id="admin-product-sku"
                  value={form.sku}
                  onChange={(event) =>
                    setForm({ ...form, sku: event.target.value })
                  }
                  placeholder="MK-001"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-product-rating"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Rating (0–5)
                </label>

                <Input
                  id="admin-product-rating"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={(event) =>
                    setForm({ ...form, rating: event.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="admin-product-sizes"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Sizes / variants
                </label>

                <Input
                  id="admin-product-sizes"
                  value={form.sizes}
                  onChange={(event) =>
                    setForm({ ...form, sizes: event.target.value })
                  }
                  placeholder="S, M, L / Black, White"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-product-pins"
                className="mb-1.5 block text-xs font-semibold"
              >
                Delivery PIN codes
              </label>

              <Input
                id="admin-product-pins"
                value={form.deliveryPincodes}
                onChange={(event) =>
                  setForm({
                    ...form,
                    deliveryPincodes: event.target.value,
                  })
                }
                placeholder="274403, 400001"
              />
            </div>

            <div>
              <label
                htmlFor="admin-product-dispatch"
                className="mb-1.5 block text-xs font-semibold"
              >
                Dispatch / delivery address
              </label>

              <Input
                id="admin-product-dispatch"
                value={form.dispatchAddress}
                onChange={(event) =>
                  setForm({
                    ...form,
                    dispatchAddress: event.target.value,
                  })
                }
                placeholder="Warehouse / dispatch location"
              />
            </div>

            {/* Product images */}
            <div className="space-y-2">
              <label
                htmlFor="admin-product-page-url"
                className="mb-1.5 block text-xs font-semibold"
              >
                Product page URL{" "}
                <span className="font-normal text-muted-foreground">
                  (reference link)
                </span>
              </label>

              <Input
                id="admin-product-page-url"
                type="url"
                value={form.productUrl ?? ""}
                onChange={(event) =>
                  setForm({ ...form, productUrl: event.target.value })
                }
                placeholder="https://brand.com/product/…"
              />

              <label
                htmlFor="admin-product-image"
                className="mb-1.5 block text-xs font-semibold"
              >
                Direct product image URL
              </label>

              <Input
                id="admin-product-image"
                type="url"
                value={form.image.startsWith("data:") ? "" : form.image}
                onChange={(event) =>
                  setForm({ ...form, image: event.target.value })
                }
                placeholder="https://cdn.site.com/product.webp"
              />

              <p className="text-[10px] leading-4 text-muted-foreground">
                Paste a direct image link here. A product-page URL usually
                cannot be used as an image source automatically; fill details
                manually or use the image URL from the product page.
              </p>

              <label
                htmlFor="admin-product-more-images"
                className="mb-1.5 block text-xs font-semibold"
              >
                Additional image URLs{" "}
                <span className="font-normal text-muted-foreground">
                  (one per line)
                </span>
              </label>

              <textarea
                id="admin-product-more-images"
                rows={3}
                value={form.imageUrls ?? ""}
                onChange={(event) =>
                  setForm({ ...form, imageUrls: event.target.value })
                }
                className="w-full rounded-lg border bg-background px-3 py-2 text-xs"
                placeholder={
                  "https://cdn.site.com/angle-2.webp\nhttps://cdn.site.com/detail.webp"
                }
              />

              <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground hover:border-violet-400">
                <ImagePlus className="h-4 w-4" />
                Upload primary image (max 1 MB)

                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImage}
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground hover:border-violet-400">
                <ImagePlus className="h-4 w-4" />
                Upload up to 3 additional images (650 KB each)

                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={handleAdditionalImages}
                />
              </label>

              {(form.imageUrls ?? "").trim() && (
                <p className="text-[10px] text-muted-foreground">
                  Additional images attached:{" "}
                  {(form.imageUrls ?? "").split("\n").filter(Boolean).length}
                </p>
              )}

              {/* Responsive primary image preview */}
              {form.image && (
                <div className="mt-2 overflow-hidden rounded-xl border bg-muted">
                  <div className="relative h-40 w-full">
                    <Image
                      src={form.image}
                      alt="Product preview"
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 640px"
                      className="object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between px-3 py-2 text-xs">
                    <span className="truncate">Image preview</span>

                    <button
                      type="button"
                      onClick={() =>
                        setForm({ ...form, image: "" })
                      }
                      aria-label="Remove image"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={form.featured === "true"}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      featured: String(event.target.checked),
                    })
                  }
                />
                Feature on storefront
              </label>
            </div>

            <div>
              <label
                htmlFor="admin-product-description"
                className="mb-1.5 block text-xs font-semibold"
              >
                Description
              </label>

              <textarea
                id="admin-product-description"
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                rows={3}
                maxLength={500}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                placeholder="Short product description"
              />
            </div>

            <Button
              type="submit"
              className="mk-primary-button w-full rounded-xl"
            >
              <Save className="mr-2 h-4 w-4" />
              {editingId ? "Save changes" : "Create product"}
            </Button>
          </form>
        </section>

        {/* Local product catalogue */}
        <section className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">
                Local products{" "}
                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px]">
                  {products.length}
                </span>
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {productsQuery.isPending
                  ? "Loading saved records…"
                  : productsQuery.isError
                    ? "Could not load saved records"
                    : "Stored in localStorage · Query cached"}
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search local products"
                className="pl-9"
              />
            </div>
          </div>

          {productsQuery.isError ? (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700"
            >
              {productsQuery.error.message}

              <button
                className="ml-2 font-bold underline"
                onClick={() => productsQuery.refetch()}
              >
                Retry
              </button>
            </div>
          ) : !visible.length ? (
            <div className="mt-5 rounded-2xl border border-dashed p-10 text-center">
              <PackagePlus className="mx-auto h-7 w-7 text-violet-600" />

              <h3 className="mt-3 text-sm font-bold">
                No local products yet
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Create your first demo product using the form.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {visible.map((product) => (
                <article
                  key={product.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-3 sm:flex-nowrap"
                >
                  {/* Responsive catalogue thumbnail */}
                  <div className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted text-violet-600">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <PackagePlus className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {product.category} ·{" "}
                      {product.brand || "MegaKart Select"} · SKU{" "}
                      {product.sku} · Stock {product.stock} · ★{" "}
                      {product.rating}
                    </p>

                    <p className="mt-1 truncate text-[9px] text-muted-foreground">
                      PINs: {product.deliveryPincodes || "All"} · Dispatch:{" "}
                      {product.dispatchAddress || "Not set"}
                    </p>

                    <p className="mt-1 text-xs font-bold">
                      ₹{product.price.toLocaleString("en-IN")}

                      {product.compareAtPrice ? (
                        <span className="ml-2 text-[10px] font-normal text-muted-foreground line-through">
                          ₹
                          {product.compareAtPrice.toLocaleString("en-IN")}
                        </span>
                      ) : null}
                    </p>
                  </div>

                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => edit(product)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-violet-600"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm(
                            `Delete ${product.name} from the local demo catalogue?`
                          )
                        ) {
                          persist(
                            products.filter(
                              (item) => item.id !== product.id
                            ),
                            () => {
                              if (editingId === product.id) {
                                setEditingId(null)
                                setForm(emptyForm)
                              }

                              toast.success("Local product deleted")
                            }
                          )
                        }
                      }}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
