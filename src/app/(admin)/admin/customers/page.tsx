"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, Users, ShieldCheck, ShieldAlert, Trash2, RefreshCw, ShoppingBag } from "lucide-react"
import { PageHeader } from "@/components/ui/page-header"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useHydrated } from "@/hooks/use-hydrated"
import { CUSTOMER_DIRECTORY_KEY, type CustomerRecord } from "@/store/auth"
import { useOrdersStore } from "@/store/orders"
import { toast } from "sonner"

function readDirectory(): CustomerRecord[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CUSTOMER_DIRECTORY_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed as CustomerRecord[] : []
  } catch { return [] }
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([])
  const [query, setQuery] = useState("")
  const ready = useHydrated()
  const orders = useOrdersStore((state) => state.orders)

  useEffect(() => {
    const load = () => queueMicrotask(() => setCustomers(readDirectory()))
    load()
    window.addEventListener("megakart-customers-updated", load)
    window.addEventListener("storage", load)
    return () => { window.removeEventListener("megakart-customers-updated", load); window.removeEventListener("storage", load) }
  }, [])

  function persist(next: CustomerRecord[]) {
    localStorage.setItem(CUSTOMER_DIRECTORY_KEY, JSON.stringify(next))
    setCustomers(next)
    window.dispatchEvent(new Event("megakart-customers-updated"))
  }

  function toggleStatus(customer: CustomerRecord) {
    const status = customer.status === "blocked" ? "active" : "blocked"
    persist(customers.map((item) => item.id === customer.id ? { ...item, status } : item))
    toast.success(status === "blocked" ? "Customer access blocked" : "Customer access restored")
  }

  function removeCustomer(customer: CustomerRecord) {
    if (!confirm(`Remove ${customer.email} from the local customer directory?`)) return
    persist(customers.filter((item) => item.id !== customer.id))
    toast.success("Customer removed from local directory")
  }

  const visible = useMemo(() => customers.filter((customer) => `${customer.firstName} ${customer.lastName} ${customer.email}`.toLowerCase().includes(query.toLowerCase())), [customers, query])
  const blockedCount = customers.filter((customer) => customer.status === "blocked").length

  return <div className="mx-auto max-w-7xl"><PageHeader title="Customer management" description="Review customer accounts created in this browser demo, monitor order activity, and manage local account access."/><div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Users className="h-4 w-4 text-violet-600"/>Total customers</div><p className="mt-2 text-2xl font-black">{ready ? customers.length : "—"}</p></div><div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><ShoppingBag className="h-4 w-4 text-violet-600"/>Orders placed</div><p className="mt-2 text-2xl font-black">{ready ? orders.length : "—"}</p></div><div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldAlert className="h-4 w-4 text-rose-600"/>Blocked accounts</div><p className="mt-2 text-2xl font-black">{ready ? blockedCount : "—"}</p></div></div><div className="mt-6 flex flex-wrap items-center justify-between gap-3"><div className="relative w-full sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" className="pl-9"/></div><Button type="button" variant="outline" onClick={() => setCustomers(readDirectory())} className="rounded-xl"><RefreshCw className="mr-2 h-4 w-4"/>Refresh</Button></div>{!visible.length ? <div className="mt-5 rounded-2xl border border-dashed p-12 text-center"><Users className="mx-auto h-8 w-8 text-violet-600"/><h2 className="mt-3 text-sm font-bold">{customers.length ? "No matching customers" : "No customer accounts yet"}</h2><p className="mt-1 text-xs text-muted-foreground">Customer accounts appear here after a user signs in or registers in this browser.</p></div> : <div className="mt-5 overflow-hidden rounded-2xl border bg-card"><div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(120px,1fr)_100px_160px] gap-3 border-b bg-muted/40 px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground md:grid"><span>Customer</span><span>Last login</span><span>Orders</span><span className="text-right">Actions</span></div><div className="divide-y">{visible.map((customer) => { const orderCount = orders.filter((order) => order.customerEmail.toLowerCase() === customer.email.toLowerCase()).length; return <article key={customer.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.5fr)_minmax(120px,1fr)_100px_160px] md:items-center"><div className="min-w-0"><div className="flex items-center gap-2"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-100 text-xs font-black text-violet-700 dark:bg-violet-900/40 dark:text-violet-200">{customer.firstName.slice(0,1)}{customer.lastName.slice(0,1)}</span><div className="min-w-0"><p className="truncate text-sm font-bold">{customer.firstName} {customer.lastName}</p><p className="truncate text-xs text-muted-foreground">{customer.email}</p></div></div><span className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-bold ${customer.status === "blocked" ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"}`}>{customer.status === "blocked" ? "Blocked" : "Active"}</span></div><p className="text-xs text-muted-foreground md:text-foreground">Last login: {new Date(customer.lastLoginAt).toLocaleDateString("en-IN")}</p><p className="text-xs font-semibold">{orderCount} order(s)</p><div className="flex gap-2 md:justify-end"><Button size="sm" variant="outline" onClick={() => toggleStatus(customer)} className="rounded-lg">{customer.status === "blocked" ? <><ShieldCheck className="mr-1.5 h-3.5 w-3.5"/>Unblock</> : <><ShieldAlert className="mr-1.5 h-3.5 w-3.5"/>Block</>}</Button><Button size="icon" variant="ghost" onClick={() => removeCustomer(customer)} aria-label={`Remove ${customer.email}`} className="text-muted-foreground hover:text-rose-600"><Trash2 className="h-4 w-4"/></Button></div></article> })}</div></div>}<p className="mt-4 rounded-xl bg-violet-50 p-3 text-[11px] leading-5 text-violet-900 dark:bg-violet-950/30 dark:text-violet-200">Demo limitation: customer directory and access controls are stored in this browser only. This is not server-side identity verification or a production account security system.</p></div>
}
