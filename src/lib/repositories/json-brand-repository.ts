import type { Brand } from "@/types"
import data from "@/data/products.json"

const brands = (data as { brands: Brand[] }).brands

function throwIfAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("The brand request was cancelled.", "AbortError")
}

export const jsonBrandRepository = {
  async list(options?: { signal?: AbortSignal }): Promise<Brand[]> {
    throwIfAborted(options?.signal)
    return brands
  },

  async getBySlug(slug: string, options?: { signal?: AbortSignal }): Promise<Brand | null> {
    throwIfAborted(options?.signal)
    return brands.find((b) => b.slug === slug) ?? null
  },

  async getById(id: string): Promise<Brand | null> {
    return brands.find((b) => b.id === id) ?? null
  },
}
