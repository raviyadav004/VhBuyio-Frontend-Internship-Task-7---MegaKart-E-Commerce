/** Central, serialisable query-key factory. Keep every key deterministic. */
export const queryKeys = {
  all: ["megakart"] as const,
  products: {
    all: ["megakart", "products"] as const,
    lists: () => ["megakart", "products", "list"] as const,
    list: (filters: unknown, sort: unknown, page: unknown) => ["megakart", "products", "list", filters, sort, page] as const,
    detail: (slug: string) => ["megakart", "products", "detail", slug] as const,
    featured: (limit: number) => ["megakart", "products", "featured", limit] as const,
    category: (slug: string, page: unknown) => ["megakart", "products", "category", slug, page] as const,
    brand: (brandId: string, page: unknown) => ["megakart", "products", "brand", brandId, page] as const,
    search: (term: string, page: unknown) => ["megakart", "products", "search", term, page] as const,
  },
  categories: { all: ["megakart", "categories"] as const, detail: (slug: string) => ["megakart", "categories", slug] as const },
  brands: { all: ["megakart", "brands"] as const, detail: (slug: string) => ["megakart", "brands", slug] as const },
  pages: { all: ["megakart", "cms-pages"] as const, detail: (slug: string) => ["megakart", "cms-pages", slug] as const },
  cart: { inventory: (productIds: string[]) => ["megakart", "cart", "inventory", ...productIds] as const },
  orders: { all: ["megakart", "orders"] as const, detail: (id: string) => ["megakart", "orders", "detail", id] as const },
  blog: { all: ["megakart", "blog"] as const, list: (page: unknown) => ["megakart", "blog", "list", page] as const, detail: (slug: string) => ["megakart", "blog", "detail", slug] as const, tag: (tag: string, page: unknown) => ["megakart", "blog", "tag", tag, page] as const },
} as const
