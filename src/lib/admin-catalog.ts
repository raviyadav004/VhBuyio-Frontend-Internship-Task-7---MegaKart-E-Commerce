import type { Product } from "@/types"
import catalog from "@/data/products.json"

export const ADMIN_PRODUCTS_KEY = "megakart-admin-products-v1"
export const ADMIN_CAMPAIGNS_KEY = "megakart-admin-campaigns-v1"
export type LocalAdminProduct = {
  id: string; name: string; category: string; price: number; compareAtPrice?: number; stock: number; sku: string; rating: number;
  sizes?: string; brand?: string; deliveryPincodes?: string; dispatchAddress?: string; image?: string; imageUrls?: string[]; productUrl?: string; description?: string; createdAt: string; featured?: boolean;
}
export function toStoreProduct(item: LocalAdminProduct): Product {
  const normalizedCategory = item.category.toLowerCase() === "fashion" ? "clothing" : item.category.toLowerCase()
  const category = catalog.categories.find((c) => c.name.toLowerCase() === normalizedCategory)
  const imageUrls = [item.image, ...(item.imageUrls ?? [])].filter((url): url is string => Boolean(url && url.trim()))
  const images = [...new Set(imageUrls)].map((url) => ({ url, alt: item.name, width: 900, height: 900 }))
  if (!images.length) images.push({ url: "/images/products/placeholder.svg", alt: item.name, width: 800, height: 800 })
  const options = (item.sizes ?? "").split(",").map((v) => v.trim()).filter(Boolean)
  const variantOptions = options.length ? options : ["Default"]
  return {
    id: item.id, name: item.name, slug: slugify(item.name), description: item.description ?? "", body: item.description ?? "", images, status: "active", brandId: slugify(item.brand ?? "MegaKart Select"),
    categoryIds: category ? [category.id] : [], tags: [item.category.toLowerCase(), (item.brand ?? "MegaKart Select").toLowerCase()],
    variants: variantOptions.map((name, index) => ({ id: `${item.id}-variant-${index+1}`, productId: item.id, sku: options.length ? `${item.sku}-${name.toUpperCase().replace(/[^A-Z0-9]/g,"-")}` : item.sku, name, price: Math.round(item.price*100), compareAtPrice: item.compareAtPrice ? Math.round(item.compareAtPrice*100) : undefined, currency: "INR", inventory: { quantity: item.stock, trackInventory: true, allowBackorder: false }, options: options.length ? [{name: /^(XS|S|M|L|XL|XXL)$/i.test(name) ? "Size" : "Variant", value:name}] : [], images, })),
    rating: item.rating ?? 0, reviewCount: 0, featured: item.featured ?? true, createdAt: item.createdAt, updatedAt: item.createdAt,
  }
}
export function slugify(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"") }
