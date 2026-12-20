"use client"

import { configureStore, createSlice, type PayloadAction, type Middleware } from "@reduxjs/toolkit"
import { useDispatch, useSelector } from "react-redux"
import { useMemo } from "react"
import type { CartItem, ProductImage, Product } from "@/types"
import type { WishlistItem } from "@/store/wishlist-types"

interface CartReduxState { items: CartItem[]; isOpen: boolean }
interface WishlistReduxState { items: WishlistItem[] }
interface CheckoutReduxState { step: "address" | "delivery" | "payment" | "review"; selectedAddressId: string | null; deliveryOption: string }
interface UiReduxState { mobileMenuOpen: boolean; searchOpen: boolean }
interface CompareReduxState { products: Product[] }
interface RootState { cart: CartReduxState; wishlist: WishlistReduxState; checkout: CheckoutReduxState; ui: UiReduxState; compare: CompareReduxState }

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], isOpen: false } as CartReduxState,
  reducers: {
    addCartItem(state, action: PayloadAction<{ variantId: string; productId: string; name: string; variantName: string; image: ProductImage; slug: string; price: number; quantity?: number }>) {
      const item = action.payload
      const quantity = Math.max(1, item.quantity ?? 1)
      const existing = state.items.find((entry) => entry.variantId === item.variantId)
      if (existing) { existing.quantity += quantity; existing.lineTotal = existing.price * existing.quantity; return }
      state.items.push({ id: item.variantId, variantId: item.variantId, productId: item.productId, name: item.name, variantName: item.variantName, image: item.image, slug: item.slug, price: item.price, quantity, lineTotal: item.price * quantity })
    },
    removeCartItem(state, action: PayloadAction<string>) { state.items = state.items.filter((item) => item.variantId !== action.payload) },
    setCartQuantity(state, action: PayloadAction<{ variantId: string; quantity: number }>) {
      const { variantId, quantity } = action.payload
      if (quantity <= 0) { state.items = state.items.filter((item) => item.variantId !== variantId); return }
      const item = state.items.find((entry) => entry.variantId === variantId)
      if (item) { item.quantity = Math.min(99, quantity); item.lineTotal = item.price * item.quantity }
    },
    clearCartItems(state) { state.items = [] },
    setCartOpen(state, action: PayloadAction<boolean>) { state.isOpen = action.payload },
    hydrateCart(state, action: PayloadAction<CartItem[]>) { state.items = Array.isArray(action.payload) ? action.payload : [] },
  },
})
const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { items: [] } as WishlistReduxState,
  reducers: {
    addWishlistItem(state, action: PayloadAction<WishlistItem>) { if (!state.items.some((item) => item.productId === action.payload.productId)) state.items.push(action.payload) },
    removeWishlistItem(state, action: PayloadAction<string>) { state.items = state.items.filter((item) => item.productId !== action.payload) },
    clearWishlistItems(state) { state.items = [] },
    hydrateWishlist(state, action: PayloadAction<WishlistItem[]>) { state.items = Array.isArray(action.payload) ? action.payload : [] },
  },
})
const checkoutSlice = createSlice({
  name: "checkout",
  initialState: { step: "address", selectedAddressId: null, deliveryOption: "standard" } as CheckoutReduxState,
  reducers: {
    setCheckoutStep(state, action: PayloadAction<CheckoutReduxState["step"]>) { state.step = action.payload },
    setCheckoutAddress(state, action: PayloadAction<string | null>) { state.selectedAddressId = action.payload },
    setDeliveryOption(state, action: PayloadAction<string>) { state.deliveryOption = action.payload },
    resetCheckout(state) { state.step = "address"; state.selectedAddressId = null; state.deliveryOption = "standard" },
  },
})
const compareSlice = createSlice({
  name: "compare",
  initialState: { products: [] } as CompareReduxState,
  reducers: {
    addCompareProduct(state, action: PayloadAction<Product>) {
      if (state.products.some((product) => product.id === action.payload.id)) return
      if (state.products.length >= 4) return
      state.products.push(action.payload)
    },
    removeCompareProduct(state, action: PayloadAction<string>) { state.products = state.products.filter((product) => product.id !== action.payload) },
    clearCompareProducts(state) { state.products = [] },
    hydrateCompare(state, action: PayloadAction<Product[]>) { state.products = Array.isArray(action.payload) ? action.payload.slice(0, 4) : [] },
  },
})
const uiSlice = createSlice({
  name: "ui",
  initialState: { mobileMenuOpen: false, searchOpen: false } as UiReduxState,
  reducers: {
    setMobileMenuOpen(state, action: PayloadAction<boolean>) { state.mobileMenuOpen = action.payload },
    setSearchOpen(state, action: PayloadAction<boolean>) { state.searchOpen = action.payload },
  },
})

const persistMiddleware: Middleware<unknown, RootState> = (storeApi) => (next) => (action) => {
  const result = next(action)
  if (typeof window !== "undefined") {
    try {
      const state = storeApi.getState()
      window.localStorage.setItem("megakart-redux-v1", JSON.stringify({ cart: state.cart.items, wishlist: state.wishlist.items, compare: state.compare.products }))
    } catch { /* storage may be blocked or full; app state remains usable for this session */ }
  }
  return result
}

export const megaStore = configureStore({
  reducer: { cart: cartSlice.reducer, wishlist: wishlistSlice.reducer, checkout: checkoutSlice.reducer, ui: uiSlice.reducer, compare: compareSlice.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistMiddleware),
})
export type MegaDispatch = typeof megaStore.dispatch
export const cartActions = cartSlice.actions
export const wishlistActions = wishlistSlice.actions
export const checkoutActions = checkoutSlice.actions
export const uiActions = uiSlice.actions
export const compareActions = compareSlice.actions
export const hydrateMegaStore = () => {
  if (typeof window === "undefined") return
  try {
    const raw = window.localStorage.getItem("megakart-redux-v1")
    if (!raw) return
    const parsed = JSON.parse(raw) as { cart?: CartItem[]; wishlist?: WishlistItem[]; compare?: Product[] }
    megaStore.dispatch(cartActions.hydrateCart(Array.isArray(parsed.cart) ? parsed.cart : []))
    megaStore.dispatch(wishlistActions.hydrateWishlist(Array.isArray(parsed.wishlist) ? parsed.wishlist : []))
    megaStore.dispatch(compareActions.hydrateCompare(Array.isArray(parsed.compare) ? parsed.compare : []))
  } catch { /* malformed persisted data is ignored safely */ }
}

interface CartFacade extends CartReduxState {
  addItem: (item: { variantId: string; productId: string; name: string; variantName: string; image: ProductImage; slug: string; price: number; quantity?: number }) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
  getSubtotal: () => number
  getItemCount: () => number
}
export function useCartStore<T>(selector: (state: CartFacade) => T): T {
  const items = useSelector((state: RootState) => state.cart.items)
  const isOpen = useSelector((state: RootState) => state.cart.isOpen)
  const dispatch = useDispatch<MegaDispatch>()
  const facade = useMemo<CartFacade>(() => ({
    items, isOpen,
    addItem: (item) => dispatch(cartActions.addCartItem(item)),
    removeItem: (id) => dispatch(cartActions.removeCartItem(id)),
    updateQuantity: (id, quantity) => dispatch(cartActions.setCartQuantity({ variantId: id, quantity })),
    clearCart: () => dispatch(cartActions.clearCartItems()),
    toggleCart: () => dispatch(cartActions.setCartOpen(!isOpen)),
    openCart: () => dispatch(cartActions.setCartOpen(true)),
    closeCart: () => dispatch(cartActions.setCartOpen(false)),
    getSubtotal: () => items.reduce((sum, item) => sum + item.lineTotal, 0),
    getItemCount: () => items.reduce((sum, item) => sum + item.quantity, 0),
  }), [items, isOpen, dispatch])
  return selector(facade)
}

interface WishlistFacade { items: WishlistItem[]; addItem: (item: WishlistItem) => void; removeItem: (id: string) => void; hasItem: (id: string) => boolean; clearAll: () => void }
export function useWishlistStore<T>(selector: (state: WishlistFacade) => T): T {
  const items = useSelector((state: RootState) => state.wishlist.items)
  const dispatch = useDispatch<MegaDispatch>()
  const facade = useMemo<WishlistFacade>(() => ({
    items,
    addItem: (item) => dispatch(wishlistActions.addWishlistItem(item)),
    removeItem: (id) => dispatch(wishlistActions.removeWishlistItem(id)),
    hasItem: (id) => items.some((item) => item.productId === id),
    clearAll: () => dispatch(wishlistActions.clearWishlistItems()),
  }), [items, dispatch])
  return selector(facade)
}

interface CompareFacade { products: Product[]; addItem: (product: Product) => void; removeItem: (id: string) => void; clear: () => void; hasItem: (id: string) => boolean }
export function useCompareStore<T>(selector: (state: CompareFacade) => T): T {
  const products = useSelector((state: RootState) => state.compare.products)
  const dispatch = useDispatch<MegaDispatch>()
  const facade = useMemo<CompareFacade>(() => ({
    products,
    addItem: (product) => dispatch(compareActions.addCompareProduct(product)),
    removeItem: (id) => dispatch(compareActions.removeCompareProduct(id)),
    clear: () => dispatch(compareActions.clearCompareProducts()),
    hasItem: (id) => products.some((product) => product.id === id),
  }), [products, dispatch])
  return selector(facade)
}

if (typeof window !== "undefined") hydrateMegaStore()
