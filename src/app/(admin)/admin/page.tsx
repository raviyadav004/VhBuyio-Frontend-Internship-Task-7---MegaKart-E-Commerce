import Link from "next/link"
import {
  ArrowUpRight, PackagePlus, ShoppingBag, Users, ShieldCheck,
  Images, Settings2, Sparkles, ChevronRight, Command,
} from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"

const adminCards = [
  { title: "Product catalogue", eyebrow: "MERCHANDISING", description: "Create and maintain products, pricing, stock levels, variants, SKU details and imagery.", href: "/admin/products", icon: PackagePlus, action: "Manage catalogue", tone: "violet" },
  { title: "Orders & fulfillment", eyebrow: "OPERATIONS", description: "Review demo orders, update fulfillment progress and manage tracking information.", href: "/admin/orders", icon: ShoppingBag, action: "Open orders", tone: "blue" },
  { title: "Customer directory", eyebrow: "RELATIONSHIPS", description: "Explore customer accounts and manage locally stored demo customer records.", href: "/admin/customers", icon: Users, action: "View customers", tone: "emerald" },
  { title: "Campaign studio", eyebrow: "GROWTH", description: "Build promotional campaigns, manage hero artwork and control storefront visibility.", href: "/admin/campaigns", icon: Images, action: "Manage campaigns", tone: "fuchsia" },
  { title: "Store configuration", eyebrow: "CONFIGURATION", description: "Manage demo coupons, delivery PIN coverage, product categories and brands.", href: "/admin/store-settings", icon: Settings2, action: "Configure store", tone: "amber" },
]

const toneClasses: Record<string, string> = {
  violet: "bg-violet-500/10 text-violet-600 dark:text-violet-300 group-hover:bg-violet-600 group-hover:text-white",
  blue: "bg-sky-500/10 text-sky-600 dark:text-sky-300 group-hover:bg-sky-600 group-hover:text-white",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 group-hover:bg-emerald-600 group-hover:text-white",
  fuchsia: "bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300 group-hover:bg-fuchsia-600 group-hover:text-white",
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-300 group-hover:bg-amber-500 group-hover:text-white",
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.16em] text-violet-700 dark:border-violet-400/15 dark:bg-violet-500/10 dark:text-violet-300"><Sparkles className="h-3 w-3" /> Admin workspace</div><PageHeader title="Store overview" description="A focused workspace to manage your MegaKart storefront." /></div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 sm:self-auto"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Demo environment active</div>
      </div>

      <section className="relative overflow-hidden rounded-[28px] border border-violet-300/20 bg-[#211638] p-6 text-white shadow-xl shadow-violet-950/10 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-violet-300"><ShieldCheck className="h-4 w-4" /> Control center</div><h2 className="mt-3 text-xl font-black tracking-tight sm:text-2xl">Your store, in one place.</h2><p className="mt-2 text-xs leading-6 text-violet-100/75 sm:text-sm">Manage the catalogue, customer orders, campaigns and store preferences from one streamlined workspace.</p></div>
          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur"><span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-950/30"><Command className="h-5 w-5" /></span><div><p className="text-xs font-extrabold">Admin tools</p><p className="mt-1 text-[10px] text-violet-200/70">5 management areas</p></div></div>
        </div>
      </section>

      <section aria-labelledby="management-heading">
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-violet-600 dark:text-violet-400">Manage your business</p><h2 id="management-heading" className="mt-1 text-lg font-black tracking-tight">Workspace modules</h2></div><span className="text-[10px] font-semibold text-slate-400">5 modules</span></div>
        <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {adminCards.map(({ title, eyebrow, description, href, icon: Icon, action, tone }) => (
            <Link key={title} href={href} className="group relative flex min-h-[218px] flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-950/[0.02] transition duration-300 hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-950/[0.07] dark:border-white/[0.08] dark:bg-[#191629] dark:hover:border-violet-400/30 sm:p-6">
              <div className="flex items-start justify-between"><span className={`grid h-12 w-12 place-items-center rounded-2xl transition duration-300 ${toneClasses[tone]}`}><Icon className="h-5 w-5" /></span><ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-500" /></div>
              <div className="mt-5"><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-slate-400">{eyebrow}</p><h3 className="mt-1.5 text-base font-extrabold tracking-tight">{title}</h3><p className="mt-2 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">{description}</p></div>
              <div className="mt-auto flex items-center gap-1.5 pt-5 text-[11px] font-extrabold text-violet-600 dark:text-violet-400">{action}<ChevronRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-[24px] border border-slate-200/80 bg-white p-5 dark:border-white/[0.08] dark:bg-[#191629] sm:p-6"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300"><ShieldCheck className="h-5 w-5" /></span><div><h3 className="text-sm font-extrabold">Demo environment & data</h3><p className="mt-0.5 text-[10px] text-slate-400">Know where your changes are stored</p></div></div><p className="mt-4 text-xs leading-6 text-slate-500 dark:text-slate-400">MegaKart is a frontend demonstration. Admin changes, products, campaigns and customer activity use browser-local demo storage and are visible in this browser. They are not synced to a remote database or other devices.</p></div>
        <div className="rounded-[24px] border border-violet-200/70 bg-gradient-to-br from-violet-50 to-fuchsia-50 p-5 dark:border-violet-400/10 dark:from-violet-500/[0.09] dark:to-fuchsia-500/[0.04] sm:p-6"><div className="flex items-center gap-2 text-violet-700 dark:text-violet-300"><PackagePlus className="h-4 w-4" /><h3 className="text-sm font-extrabold">Quick start</h3></div><p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-400">Start by reviewing your catalogue, then check incoming demo orders and storefront campaigns.</p><Link href="/admin/products" className="mt-4 inline-flex items-center gap-2 text-[11px] font-extrabold text-violet-700 dark:text-violet-300">Open product catalogue <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
      </section>
    </div>
  )
}
