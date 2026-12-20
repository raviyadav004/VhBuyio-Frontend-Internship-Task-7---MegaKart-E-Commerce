
import fs from "node:fs"
import path from "node:path"
import assert from "node:assert/strict"

const root = process.cwd()
const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
const pkg = JSON.parse(read("package.json"))
const productData = JSON.parse(read("src/data/products.json"))

const requiredPackages = [
  "next",
  "react",
  "react-router-dom",
  "@tanstack/react-query",
  "@reduxjs/toolkit",
  "react-redux",
  "framer-motion",
]

for (const name of requiredPackages) {
  assert.ok(
    pkg.dependencies?.[name],
    `Missing required dependency: ${name}`
  )
}

const requiredRoutes = [
  "src/app/(store)/page.tsx",
  "src/app/(store)/shop/page.tsx",
  "src/app/(store)/cart/page.tsx",
  "src/app/(store)/wishlist/page.tsx",
  "src/app/(store)/checkout/page.tsx",
  "src/app/(store)/account/orders/page.tsx",
  "src/app/(store)/track-order/page.tsx",
  "src/app/(store)/compare/page.tsx",
  "src/app/(store)/recently-viewed/page.tsx",
  "src/app/(store)/shopping-experience/[[...path]]/page.tsx",
]

for (const file of requiredRoutes) {
  assert.ok(
    fs.existsSync(path.join(root, file)),
    `Missing required route: ${file}`
  )
}

assert.ok(
  Array.isArray(productData.products) && productData.products.length > 0,
  "Mock product catalogue must contain products"
)

assert.ok(
  Array.isArray(productData.categories) && productData.categories.length > 0,
  "Mock catalogue must contain categories"
)

const types = read("src/types/index.ts")
const repository = read("src/lib/repositories/json-product-repository.ts")
const router = read(
  "src/components/shopping-experience/react-router-store.tsx"
)

assert.match(
  types,
  /options\?: \{ signal\?: AbortSignal \}/,
  "Product repository must expose optional AbortSignal"
)

assert.match(
  repository,
  /throwIfAborted\(options\?\.signal\)/,
  "JSON adapter must respect cancellation"
)

assert.match(
  router,
  /productRepository\.search\(debouncedSearch,[^\n]*\{ signal \}\)/,
  "Search query must forward TanStack Query cancellation signal"
)

assert.match(
  router,
  /productRepository\.list\(\{\},[^\n]*\{ signal \}\)/,
  "Catalogue query must forward TanStack Query cancellation signal"
)

assert.match(
  router,
  /insertedOptimistically: !alreadyCompared/,
  "Comparison mutation must track its own optimistic insertion"
)

assert.match(
  router,
  /if \(context\?\.insertedOptimistically\) removeCompare\(context\.productId\)/,
  "Comparison rollback must revert only its own optimistic item"
)

assert.doesNotMatch(
  router,
  /onError:[\s\S]{0,500}clearCompare\(\)/,
  "Comparison rollback must not clear unrelated shortlist items"
)

const queryHooks = read("src/lib/queries/hooks.ts")
const queryKeys = read("src/lib/queries/keys.ts")

for (const hook of [
  "useProductsQuery",
  "useInfiniteProductsQuery",
  "useProductQuery",
  "useFeaturedProductsQuery",
  "useProductSearchQuery",
  "useCategoryProductsQuery",
  "useCategoriesQuery",
  "useCategoryQuery",
  "useBrandsQuery",
  "useBrandQuery",
  "useCmsPagesQuery",
  "useCmsPageQuery",
  "useBlogPostsQuery",
  "useBlogPostQuery",
  "useBlogTagQuery",
  "useCatalogMutation",
  "useDebouncedProductSearch",
  "useOptimisticCatalogMutation",
]) {
  assert.match(
    queryHooks,
    new RegExp(`export function ${hook}\\b`),
    `Missing reusable query hook: ${hook}`
  )
}

assert.match(
  queryHooks,
  /queryFn: \(\{ signal \}\)/,
  "Product query hooks must consume AbortSignal"
)

assert.match(
  queryHooks,
  /setTimeout\(\(\) => setDebouncedTerm/,
  "Search hook must debounce input"
)

assert.match(
  queryHooks,
  /onError: \(_error, _variables, context\)/,
  "Optimistic mutations must restore snapshots on failure"
)

assert.match(
  queryHooks,
  /cancelQueries\(\{ queryKey: queryKeys\.products\.all \}\)/,
  "Optimistic mutations must cancel stale catalogue queries"
)

assert.match(
  queryKeys,
  /products:[\s\S]*categories:[\s\S]*brands:[\s\S]*pages:[\s\S]*blog:/,
  "Central query-key factory must cover catalogue and CMS domains"
)

const providers = read("src/providers/app-providers.tsx")

assert.match(
  providers,
  /dehydrate\(queryClient/,
  "Public query cache should persist across refreshes"
)

assert.match(
  providers,
  /hydrate\(queryClient/,
  "Persisted query cache should hydrate on startup"
)

assert.match(
  providers,
  /Redux remains the source of truth|Redux remains the source/i,
  "Client state ownership must be documented in provider"
)

const adminProducts = read("src/app/(admin)/admin/products/page.tsx")

assert.match(
  adminProducts,
  /useMutation/,
  "Admin product writes must use TanStack mutations"
)

// Accept single-line, multiline and trailing-comma formatting.
assert.match(
  adminProducts,
  /invalidateQueries\(\{\s*queryKey:\s*queryKeys\.products\.all\s*,?\s*\}\)/,
  "Admin product writes must invalidate storefront product queries"
)

const orders = read("src/lib/queries/orders.ts")

assert.match(
  orders,
  /useOrdersStore\.subscribe/,
  "Order query cache must synchronize with the local demo order adapter"
)

assert.match(
  orders,
  /useUpdateOrderStatusMutation/,
  "Order status updates must expose a query mutation"
)

const checkout = read("src/app/(store)/checkout/page.tsx")

assert.match(
  checkout,
  /useCartInventoryQuery/,
  "Checkout must query product inventory before placing an order"
)

const searchModal = read("src/components/search/search-modal.tsx")

assert.match(
  searchModal,
  /useDebouncedProductSearch/,
  "Search suggestions must use debounced cancellable query results"
)

const shop = read("src/app/(store)/shop/page.tsx")

assert.match(
  shop,
  /QueryProductResults/,
  "Shop results must hydrate and use the query cache"
)

console.log(
  `Source contracts passed: ${requiredPackages.length} dependencies, ${requiredRoutes.length} routes, catalogue data, cancellation wiring and reusable query-hook contracts.`
)
