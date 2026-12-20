"use client"

import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useHydrated } from "@/hooks/use-hydrated"
import { Search, ShoppingCart, UserRound, Menu, Heart, LogOut, ChevronDown, Grid2X2, Home, X, PackageCheck, ArrowRight, Scale } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { SearchModal } from "@/components/search/search-modal"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { DeliveryLocation } from "@/components/layout/delivery-location"
import { cn } from "@/lib/utils"
import { siteConfig } from "@/lib/config"
import { headerCopy } from "@/localization/ui-copy"
import type { Category } from "@/types"
import { useCartStore } from "@/store/cart"
import { useAuthStore } from "@/store/auth"
import { useRouter } from "next/navigation"

interface HeaderProps { categories?: Category[] }

export function Header({ categories = [] }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null)
  const openCart = useCartStore((state) => state.openCart)
  const getItemCount = useCartStore((state) => state.getItemCount)
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const logout = useAuthStore((state) => state.logout)
  const router = useRouter()
  const mounted = useHydrated()
  const [adminCategories, setAdminCategories] = useState<Category[]>([])
  const itemCount = mounted ? getItemCount() : 0
  const topCategories = [...categories.filter((category) => !category.parentId), ...adminCategories]

  useEffect(() => {
    const readAdminCategories=()=>{try{const raw=localStorage.getItem("megakart-admin-categories-v1");const saved=raw?JSON.parse(raw):[];if(Array.isArray(saved)){const custom=saved.filter((name:string)=>!categories.some(category=>category.name.toLowerCase()===name.toLowerCase()||((category.name.toLowerCase()==="clothing")&&name.toLowerCase()==="fashion"))).map((name:string,index)=>({id:`admin-category-${index}`,name,slug:name.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""),description:`Browse ${name.toLowerCase()} products`,order:100+index}));setAdminCategories(custom)}}catch{}};readAdminCategories();window.addEventListener("storage",readAdminCategories);window.addEventListener("megakart-admin-categories-updated",readAdminCategories)
    return () => { window.removeEventListener("storage", readAdminCategories); window.removeEventListener("megakart-admin-categories-updated", readAdminCategories) }
  }, [categories])

  return <>
    <header className="mk-header sticky top-0 z-50">
      <div className="mk-header-main">
        <div className="mk-header-inner">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger className="mk-mobile-menu-button lg:hidden" aria-label={headerCopy.openMenu} aria-expanded={mobileMenuOpen}><Menu className="h-5 w-5" /></SheetTrigger>
            <SheetContent side="left" className="!w-[min(88vw,360px)] !gap-0 p-0" showCloseButton={false}>
              <div className="flex items-center justify-between border-b px-5 py-4">
                <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2"><Image src="/images/megakart-logo.png" alt="MegaKart" width={34} height={34} /><strong className="text-lg text-violet-700">MegaKart</strong></Link>
                <button onClick={() => setMobileMenuOpen(false)} className="rounded-lg p-2 hover:bg-muted" aria-label="Close menu"><X className="h-5 w-5" /></button>
              </div>
              <div className="border-b bg-violet-50/70 px-5 py-3 dark:bg-violet-950/30"><DeliveryLocation compact /></div>
              <nav className="flex flex-col overflow-y-auto px-5 py-4">
                <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-muted"><Grid2X2 className="h-4 w-4 text-violet-600" /> All categories</Link>
                {topCategories.map((category) => {
                  const subcategories = categories.filter((item) => item.parentId === category.id)
                  const expanded = expandedCategory === category.id
                  return <div key={category.id} className="border-b border-border/60"><div className="flex items-center"><Link href={`/${category.slug}`} onClick={() => setMobileMenuOpen(false)} className="flex-1 px-3 py-3 text-sm font-medium hover:text-violet-700">{category.name}</Link>{subcategories.length > 0 && <button className="p-3" onClick={() => setExpandedCategory(expanded ? null : category.id)} aria-expanded={expanded} aria-label={`Toggle ${category.name}`}><ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} /></button>}</div>{expanded && <div className="mb-2 ml-4 flex flex-col border-l pl-4">{subcategories.map((sub) => <Link key={sub.id} href={`/${sub.slug}`} onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-muted-foreground">{sub.name}</Link>)}</div>}</div>
                })}
                <div className="my-4 border-t" />
                <Link href="/account/orders" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><PackageCheck className="h-4 w-4" /> My orders</Link>
                <Link href="/wishlist" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><Heart className="h-4 w-4" /> Wishlist</Link>
                <Link href="/compare" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><Scale className="h-4 w-4" /> Compare products</Link>
                <Link href="/track-order" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><PackageCheck className="h-4 w-4" /> Track order</Link>
                <Link href="/recently-viewed" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><Search className="h-4 w-4" /> Recently viewed</Link>
                <Link href="/account/addresses" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-muted"><UserRound className="h-4 w-4" /> Saved addresses</Link>
              </nav>
            </SheetContent>
          </Sheet>

          <Link href="/" className="mk-brand" aria-label="MegaKart home">
            <Image src="/images/megakart-logo.png" alt="MegaKart logo" width={46} height={46} priority className="mk-brand-logo" />
            <span><strong>MegaKart</strong><small>{siteConfig.tagline}</small></span>
          </Link>

          <div className="hidden xl:block"><DeliveryLocation /></div>

          <div className="mk-header-search"><SearchModal /></div>

          <div className="mk-header-actions">
            <ThemeToggle />
            <Link href="/wishlist" className="mk-header-action hidden sm:inline-flex" aria-label={headerCopy.wishlist}><Heart className="h-[19px] w-[19px]" /><span className="mk-action-label">Wishlist</span></Link>
            <Link href="/compare" className="mk-header-action hidden xl:inline-flex" aria-label="Compare products"><Scale className="h-[19px] w-[19px]" /><span className="mk-action-label">Compare</span></Link>
            <button type="button" onClick={openCart} className="mk-header-action relative" aria-label={headerCopy.openCart}><ShoppingCart className="h-[19px] w-[19px]" /><span className="mk-action-label">Cart</span>{itemCount > 0 && <span className="mk-count-badge" aria-live="polite">{itemCount > 99 ? "99+" : itemCount}</span>}</button>
            {mounted && isAuthenticated ? <DropdownMenu>
              <DropdownMenuTrigger className="mk-header-action hidden sm:inline-flex" aria-label={headerCopy.accountMenu}><span className="mk-account-avatar">{user?.firstName?.[0] ?? "U"}</span><span className="mk-action-label">Account</span><ChevronDown className="h-3 w-3" /></DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56"><div className="px-3 py-2"><p className="text-sm font-semibold">Hello, {user?.firstName}</p><p className="text-xs text-muted-foreground">{user?.email}</p></div><DropdownMenuSeparator /><DropdownMenuItem onClick={() => router.push("/account")}>My profile</DropdownMenuItem><DropdownMenuItem onClick={() => router.push("/account/orders")}>My orders</DropdownMenuItem><DropdownMenuItem onClick={() => router.push("/account/addresses")}>Saved addresses</DropdownMenuItem><DropdownMenuItem onClick={() => router.push("/wishlist")}>My wishlist</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem onClick={() => { logout(); router.push("/") }}><LogOut className="mr-2 h-4 w-4" /> Sign out</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu> : <Link href="/auth/login" className="mk-header-action hidden sm:inline-flex" aria-label={headerCopy.signIn}><UserRound className="h-[19px] w-[19px]" /><span className="mk-action-label">Account</span></Link>}
          </div>
        </div>
      </div>

      <div className="mk-mobile-header-tools">
        <div className="mk-mobile-delivery-row"><DeliveryLocation compact /></div>
        <div className="mk-mobile-search-row"><SearchModal mobile /></div>
        <nav className="mk-mobile-categories" aria-label="Browse categories">{topCategories.map((category) => <Link key={category.id} href={`/${category.slug}`} className="mk-mobile-category-chip"><Grid2X2 className="h-3.5 w-3.5" /><span>{category.name}</span></Link>)}</nav>
      </div>

      <div className="mk-category-bar hidden lg:block"><div className="mk-category-inner">
        <details className="mk-mega-menu"><summary><Grid2X2 className="h-4 w-4" /> All Categories <ChevronDown className="h-3.5 w-3.5" /></summary><div className="mk-mega-panel"><div className="mk-mega-categories">{topCategories.map((category) => <div key={category.id}><Link href={`/${category.slug}`} className="mk-mega-category">{category.name}<ChevronDown className="h-3.5 w-3.5 -rotate-90" /></Link>{categories.filter((item) => item.parentId === category.id).map((sub) => <Link key={sub.id} href={`/${sub.slug}`} className="mk-mega-subcategory">{sub.name}</Link>)}</div>)}</div><Link href="/shop" className="mk-mega-feature"><span className="mk-mega-feature-label">MEGAKART EDIT</span><strong>Find your<br />next favourite.</strong><span className="mk-mega-feature-link">Explore all <ArrowRight className="h-3.5 w-3.5" /></span></Link></div></details>
        <nav className="mk-category-links">{topCategories.map((category) => <Link key={category.id} href={`/${category.slug}`}>{category.name}<ChevronDown className="h-3 w-3" /></Link>)}<Link href="/shop?sort=newest">New arrivals</Link></nav>
        <Link href="/shop?sale=true" className="mk-sale-link">Sale <span>↗</span></Link>
      </div></div>
    </header>

    <nav className="mk-mobile-bottom-nav lg:hidden" aria-label="Primary mobile navigation">
      <Link href="/" className="mk-bottom-nav-item"><Home className="h-5 w-5" /><span>Home</span></Link>
      <Link href="/shop" className="mk-bottom-nav-item"><Grid2X2 className="h-5 w-5" /><span>Categories</span></Link>
      <Link href="/wishlist" className="mk-bottom-nav-item"><Heart className="h-5 w-5" /><span>Wishlist</span></Link>
      <Link href="/account" className="mk-bottom-nav-item"><UserRound className="h-5 w-5" /><span>Account</span></Link>
      <button type="button" onClick={openCart} className="mk-bottom-nav-item relative"><ShoppingCart className="h-5 w-5" />{itemCount > 0 && <span className="mk-bottom-badge">{itemCount}</span>}<span>Cart</span></button>
    </nav>
  </>
}
