"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowUpRight, ChevronRight, LayoutDashboard, Package, Users,
  PackagePlus, Images, Settings2, LogOut, Store, ShieldCheck,
  Sparkles,
} from "lucide-react"
import { useAuthStore } from "@/store/auth"
import { useAuthGuard } from "@/hooks/use-auth-guard"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { siteConfig } from "@/lib/config"

const adminNav = [
  { name: "Overview", href: "/admin", icon: LayoutDashboard, detail: "Store pulse" },
  { name: "Products", href: "/admin/products", icon: PackagePlus, detail: "Catalogue" },
  { name: "Orders", href: "/admin/orders", icon: Package, detail: "Fulfillment" },
  { name: "Customers", href: "/admin/customers", icon: Users, detail: "Customer directory" },
  { name: "Campaigns", href: "/admin/campaigns", icon: Images, detail: "Promotions" },
  { name: "Store settings", href: "/admin/store-settings", icon: Settings2, detail: "Store configuration" },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isReady } = useAuthGuard()
  const router = useRouter()
  const pathname = usePathname()
  const logout = useAuthStore((state) => state.logout)

  if (!isReady) return <div className="min-h-screen bg-[#f7f6fb] dark:bg-[#100e1b]" />

  if (!user || user.role !== "admin" || user.email.toLowerCase() !== "adminaccess1105@gmail.com") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f6fb] px-5 dark:bg-[#100e1b]">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-xl shadow-violet-950/5">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-rose-500/10 text-rose-600"><ShieldCheck className="h-7 w-7" /></span>
          <h1 className="mt-5 text-2xl font-black tracking-tight">Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">This workspace is restricted to the MegaKart store administrator.</p>
          <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700">Return to storefront <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
      </div>
    )
  }

  const current = adminNav.find((item) => item.href === pathname) ?? adminNav.find((item) => pathname.startsWith(`${item.href}/`)) ?? adminNav[0]

  function signOut() {
    logout()
    router.replace("/auth/login")
  }

  return (
    <div className="min-h-screen bg-[#f7f6fb] text-slate-900 dark:bg-[#100e1b] dark:text-slate-100 lg:flex">
      <aside className="relative z-20 hidden w-[272px] shrink-0 flex-col border-r border-slate-200/80 bg-white/90 dark:border-white/[0.07] dark:bg-[#171426] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex h-[88px] items-center border-b border-slate-200/80 px-6 dark:border-white/[0.07]">
          <Link href="/" aria-label="MegaKart storefront home" className="inline-flex min-w-0 items-center gap-2.5">
            <Image
              src="/images/megakart-logo.png"
              alt="MegaKart logo"
              width={46}
              height={46}
              priority
              className="h-[46px] w-[46px] shrink-0 object-contain"
            />
            <span className="min-w-0">
              <strong className="block text-xl font-black tracking-tight text-violet-700">MegaKart</strong>
              <small className="block truncate text-[10px] text-muted-foreground">{siteConfig.tagline}</small>
            </span>
          </Link>
        </div>

        <div className="px-5 pt-7 pb-3"><p className="px-3 text-[10px] font-extrabold uppercase tracking-[.18em] text-slate-400 dark:text-slate-500">Workspace</p></div>
        <nav className="flex-1 space-y-1 px-4" aria-label="Admin navigation">
          {adminNav.map((item) => {
            const active = current.href === item.href
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-all duration-200 ${active ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white"}`}>
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${active ? "bg-white/15" : "bg-slate-100 text-slate-500 group-hover:bg-violet-100 group-hover:text-violet-700 dark:bg-white/[0.05] dark:text-slate-400 dark:group-hover:bg-violet-500/15 dark:group-hover:text-violet-300"}`}><item.icon className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[13px] font-bold">{item.name}</span><span className={`mt-0.5 block text-[10px] ${active ? "text-violet-100" : "text-slate-400 dark:text-slate-500"}`}>{item.detail}</span></span>
                {active ? <ChevronRight className="h-4 w-4 text-white/80" /> : <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-60" />}
              </Link>
            )
          })}
        </nav>

        <div className="m-4 rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-4 dark:border-violet-400/10 dark:from-violet-500/10 dark:to-fuchsia-500/[0.04]">
          <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300"><Sparkles className="h-4 w-4" /><span className="text-[11px] font-extrabold">Demo workspace</span></div>
          <p className="mt-2 text-[11px] leading-5 text-slate-600 dark:text-slate-400">Changes are stored in this browser and are not synced to a remote database.</p>
        </div>
        <div className="border-t border-slate-200/80 p-4 dark:border-white/[0.07]">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-violet-700 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-white"><Store className="h-4 w-4" />Back to storefront<ArrowUpRight className="ml-auto h-3.5 w-3.5" /></Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#141222]/90">
          <div className="mx-auto flex min-h-[76px] max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <Link href="/" aria-label="MegaKart storefront home" className="grid h-10 w-10 shrink-0 place-items-center lg:hidden"><Image src="/images/megakart-logo.png" alt="MegaKart logo" width={40} height={40} priority className="h-10 w-10 object-contain" /></Link>
              <div className="min-w-0"><p className="truncate text-[10px] font-extrabold uppercase tracking-[.19em] text-violet-600 dark:text-violet-400">MegaKart administration</p><p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{current.name} <span className="px-1 text-slate-300">/</span> Manage your store operations</p></div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <Link href="/" className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-violet-200 hover:text-violet-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-violet-400/30 sm:inline-flex"><Store className="h-4 w-4" /><span>View store</span></Link>
              <div className="hidden h-8 w-px bg-slate-200 dark:bg-white/10 sm:block" />
              <div className="hidden items-center gap-2.5 md:flex"><span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 text-xs font-black text-white">MK</span><span className="max-w-[170px]"><span className="block truncate text-xs font-bold">Store administrator</span><span className="block max-w-[170px] truncate text-[10px] text-slate-400">{user.email}</span></span></div>
              <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid h-10 w-10 place-items-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 dark:border-rose-400/15 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"><LogOut className="h-4 w-4" /></button>
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto border-t border-slate-100 px-4 py-2.5 dark:border-white/[0.05] lg:hidden" aria-label="Mobile admin navigation">
            {adminNav.map((item) => { const active = current.href === item.href; return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-bold transition ${active ? "bg-violet-600 text-white" : "bg-slate-100 text-slate-600 dark:bg-white/[0.05] dark:text-slate-400"}`}><item.icon className="h-3.5 w-3.5" />{item.name}</Link> })}
          </nav>
        </header>
        <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1600px] px-4 py-7 sm:px-6 sm:py-9 xl:px-9">{children}</main>
        <footer className="border-t border-slate-200/70 px-4 py-5 text-center text-[10px] text-slate-400 dark:border-white/[0.06] dark:text-slate-500">MegaKart Control Center <span className="px-1.5">·</span> Frontend demo workspace <span className="px-1.5">·</span> Data stored locally in this browser</footer>
      </div>
    </div>
  )
}
