import type { ProductImage } from "@/types"
export interface WishlistItem {
  productId: string
  name: string
  slug: string
  price: number
  image: ProductImage
}
