"use client"

import { useHydrated } from "@/hooks/use-hydrated"
import { useState } from "react"
import { Package, Search, ClipboardList, Truck, CalendarDays, Barcode, CreditCard } from "lucide-react"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { useOrdersQuery, useUpdateOrderPaymentMutation, useUpdateOrderStatusMutation, useUpdateOrderTrackingMutation } from "@/lib/queries"
import { formatPrice } from "@/lib/utils"
import type { OrderStatus, PaymentStatus } from "@/types"

const statuses: OrderStatus[] = ["pending", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "refunded"]
const statusLabels: Record<OrderStatus, string> = {
  pending: "Order confirmed",
  processing: "Processing",
  packed: "Packed",
  shipped: "Dispatched",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

export default function AdminOrdersPage() {
  const ordersQuery = useOrdersQuery()
  const orders = ordersQuery.data ?? []
  const updateStatus = useUpdateOrderStatusMutation()
  const updatePaymentStatus = useUpdateOrderPaymentMutation()
  const updateTracking = useUpdateOrderTrackingMutation()
  const [query, setQuery] = useState("")
  const ready = useHydrated()

  const visible = orders.filter((order) => `${order.orderNumber} ${order.customerName} ${order.customerEmail}`.toLowerCase().includes(query.toLowerCase()))

  return <div className="mx-auto max-w-7xl"><PageHeader title="Order & shipment management" description="Update demo fulfillment statuses, delivery estimates and courier details. Customer tracking pages reflect these changes in this browser."/><div className="mt-6 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs"><ClipboardList className="h-4 w-4 text-violet-600"/><strong>{ready ? orders.length : "—"}</strong><span className="text-muted-foreground">orders recorded</span></div><div className="relative w-full sm:w-80"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" placeholder="Search order or customer"/></div></div>
    {!visible.length ? <div className="mt-6 rounded-2xl border border-dashed p-12 text-center"><Package className="mx-auto h-8 w-8 text-violet-600"/><h2 className="mt-3 text-sm font-bold">{orders.length ? "No matching orders" : "No orders yet"}</h2><p className="mt-1 text-xs text-muted-foreground">Orders placed through the demo checkout will appear here.</p></div> : <div className="mt-6 space-y-4">{visible.map((order) => <article key={order.id} className="rounded-2xl border bg-card p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-wider text-violet-600">{order.orderNumber}</p><h2 className="mt-1 text-sm font-bold">{order.customerName}</h2><p className="mt-1 text-xs text-muted-foreground">{order.customerEmail} · {new Date(order.createdAt).toLocaleDateString("en-IN")}</p></div><div className="text-right"><p className="text-sm font-black">{formatPrice(order.total, order.currency)}</p><p className="mt-1 text-[10px] text-muted-foreground">{order.items.length} line item(s)</p><p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold capitalize text-muted-foreground"><CreditCard className="h-3 w-3"/>{order.paymentMethod?.replaceAll("_", " ") || "demo"}</p></div></div>
      <div className="mt-4 border-t pt-4"><div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-xl text-xs leading-5 text-muted-foreground">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}</p><label className="flex items-center gap-2 text-xs font-semibold">Fulfillment<select value={order.status} onChange={(event) => updateStatus.mutate({ id: order.id, status: event.target.value as OrderStatus })} className="h-9 rounded-lg border bg-background px-2 text-xs font-semibold">{statuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4"><label className="space-y-1.5 text-xs font-semibold"><span className="flex items-center gap-1.5 text-muted-foreground"><CreditCard className="h-3.5 w-3.5"/>Payment status</span><select value={order.paymentStatus} onChange={(event) => updatePaymentStatus.mutate({ id: order.id, status: event.target.value as PaymentStatus })} className="h-9 w-full rounded-lg border bg-background px-2 text-xs capitalize"><option value="pending">Pending</option><option value="captured">Paid / captured</option><option value="failed">Failed</option><option value="refunded">Refunded</option><option value="authorized">Authorized</option></select></label><label className="space-y-1.5 text-xs font-semibold"><span className="flex items-center gap-1.5 text-muted-foreground"><CalendarDays className="h-3.5 w-3.5"/>Estimated delivery</span><Input type="date" defaultValue={order.tracking?.estimatedDelivery?.slice(0, 10) ?? ""} onBlur={(event) => updateTracking.mutate({ id: order.id, details: { estimatedDelivery: event.target.value ? new Date(`${event.target.value}T12:00:00`).toISOString() : undefined } })} className="h-9 text-xs"/></label><label className="space-y-1.5 text-xs font-semibold"><span className="flex items-center gap-1.5 text-muted-foreground"><Truck className="h-3.5 w-3.5"/>Courier / carrier</span><Input defaultValue={order.tracking?.courierName ?? ""} placeholder="Demo logistics" onBlur={(event) => updateTracking.mutate({ id: order.id, details: { courierName: event.target.value.trim() || undefined } })} className="h-9 text-xs"/></label><label className="space-y-1.5 text-xs font-semibold"><span className="flex items-center gap-1.5 text-muted-foreground"><Barcode className="h-3.5 w-3.5"/>Tracking number</span><Input defaultValue={order.tracking?.trackingNumber ?? ""} placeholder="Enter tracking ID" onBlur={(event) => updateTracking.mutate({ id: order.id, details: { trackingNumber: event.target.value.trim() || undefined } })} className="h-9 text-xs"/></label></div>
      <p className="mt-3 text-[10px] leading-5 text-muted-foreground">Status updates are timestamped automatically. Changes are stored locally in this browser and are not sent to a real seller or courier.</p></div></article>)}</div>}</div>
}
