
"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Barcode,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock3,
  MapPin,
  PackageCheck,
  Search,
  Truck,
} from "lucide-react"

import { useHydrated } from "@/hooks/use-hydrated"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useOrdersQuery } from "@/lib/queries"
import { formatPrice } from "@/lib/utils"
import type { OrderStatus, OrderTrackingEvent } from "@/types"

const stages: {
  status: OrderStatus
  title: string
  detail: string
}[] = [
  {
    status: "pending",
    title: "Order confirmed",
    detail: "Your order has been received.",
  },
  {
    status: "processing",
    title: "Seller processing",
    detail: "The seller is preparing your items.",
  },
  {
    status: "packed",
    title: "Packed",
    detail: "Your parcel is packed and ready for dispatch.",
  },
  {
    status: "shipped",
    title: "Dispatched",
    detail: "The parcel has been handed over to the demo courier.",
  },
  {
    status: "out_for_delivery",
    title: "Out for delivery",
    detail: "Your parcel is on its way to the delivery address.",
  },
  {
    status: "delivered",
    title: "Delivered",
    detail: "Your order has reached its destination.",
  },
]

const stageIndex = (status: OrderStatus) =>
  stages.findIndex((stage) => stage.status === status)

const formatDateTime = (value?: string) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Awaiting update"

export default function TrackOrderPage() {
  const ordersQuery = useOrdersQuery()

  // Keep the orders reference stable between renders.
  const orders = useMemo(
    () => ordersQuery.data ?? [],
    [ordersQuery.data],
  )

  const [orderNumber, setOrderNumber] = useState("")
  const [email, setEmail] = useState("")
  const [searched, setSearched] = useState(false)

  const mounted = useHydrated()

  useEffect(() => {
    let active = true

    queueMicrotask(() => {
      if (!active) return

      const params = new URLSearchParams(window.location.search)
      const orderParam = params.get("order")
      const emailParam = params.get("email")

      if (orderParam && emailParam) {
        setOrderNumber(orderParam)
        setEmail(emailParam)
        setSearched(true)
      }
    })

    return () => {
      active = false
    }
  }, [])

  const order = useMemo(
    () =>
      searched
        ? orders.find(
            (item) =>
              item.orderNumber.toLowerCase() ===
                orderNumber.trim().toLowerCase() &&
              item.customerEmail.toLowerCase() ===
                email.trim().toLowerCase(),
          )
        : undefined,
    [searched, orders, orderNumber, email],
  )

  const currentIndex = order ? stageIndex(order.status) : -1

  const events: OrderTrackingEvent[] =
    order?.tracking?.events ??
    (order
      ? [
          {
            status: order.status,
            label: order.status.replaceAll("_", " "),
            timestamp: order.createdAt,
            note: undefined,
          },
        ]
      : [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {/* Page heading */}
      <div className="text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-violet-700">
          <PackageCheck className="h-6 w-6" />
        </span>

        <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-violet-600">
          MegaKart shipment updates
        </p>

        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          Track your order
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Follow the order from seller processing to delivery.
        </p>
      </div>

      {/* Tracking form */}
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSearched(true)
        }}
        className="mt-8 grid gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      >
        <div className="space-y-2">
          <Label htmlFor="orderNumber">Order number</Label>

          <Input
            id="orderNumber"
            value={orderNumber}
            onChange={(event) => {
              setOrderNumber(event.target.value)
              setSearched(false)
            }}
            placeholder="MK-XXXXXXXX"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="trackingEmail">Email address</Label>

          <Input
            id="trackingEmail"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setSearched(false)
            }}
            placeholder="you@example.com"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={!mounted}
          className="mk-primary-button rounded-xl"
        >
          <Search className="mr-2 h-4 w-4" />
          Track order
        </Button>
      </form>

      {/* Not found message */}
      {searched && !order && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          We couldn&apos;t find a matching order in this browser. Check the
          order number and checkout email.
        </p>
      )}

      {/* Order details */}
      {order && (
        <section className="mt-8 space-y-5">
          <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            {/* Order information */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-5">
              <div>
                <p className="text-xs text-muted-foreground">
                  Order number
                </p>

                <h2 className="mt-1 text-xl font-black tracking-tight">
                  {order.orderNumber}
                </h2>

                <p className="mt-1 text-xs text-muted-foreground">
                  Placed {formatDateTime(order.createdAt)}
                </p>
              </div>

              <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold capitalize text-violet-800">
                {order.status.replaceAll("_", " ")}
              </span>
            </div>

            {/* Delivery information */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-muted/70 p-4">
                <CalendarDays className="h-4 w-4 text-violet-600" />

                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Estimated delivery
                </p>

                <p className="mt-1 text-sm font-bold">
                  {order.tracking?.estimatedDelivery
                    ? new Date(
                        order.tracking.estimatedDelivery,
                      ).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                      })
                    : "To be updated"}
                </p>
              </div>

              <div className="rounded-xl bg-muted/70 p-4">
                <Truck className="h-4 w-4 text-violet-600" />

                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Courier
                </p>

                <p className="mt-1 text-sm font-bold">
                  {order.tracking?.courierName ||
                    "Assigned after dispatch"}
                </p>
              </div>

              <div className="rounded-xl bg-muted/70 p-4">
                <Barcode className="h-4 w-4 text-violet-600" />

                <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Tracking ID
                </p>

                <p className="mt-1 break-all text-sm font-bold">
                  {order.tracking?.trackingNumber ||
                    "Available after dispatch"}
                </p>
              </div>
            </div>

            {/* Shipment progress */}
            {order.status === "cancelled" ||
            order.status === "refunded" ? (
              <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                This order is marked {order.status}. Please refer to the
                order details for the latest information.
              </div>
            ) : (
              <div className="mt-7">
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Shipment progress
                  </h3>

                  <span className="text-xs text-muted-foreground">
                    {currentIndex >= 0
                      ? `${currentIndex + 1} of ${stages.length}`
                      : "Status updated"}
                  </span>
                </div>

                <div className="space-y-0">
                  {stages.map((stage, index) => {
                    const completed = currentIndex >= index
                    const active = currentIndex === index

                    const event = [...events]
                      .reverse()
                      .find(
                        (entry) => entry.status === stage.status,
                      )

                    return (
                      <div
                        key={stage.status}
                        className="relative flex gap-4 pb-7 last:pb-0"
                      >
                        <div className="relative flex w-7 shrink-0 justify-center">
                          {index < stages.length - 1 && (
                            <span
                              className={`absolute top-7 bottom-0 w-px ${
                                completed
                                  ? "bg-violet-500"
                                  : "bg-border"
                              }`}
                            />
                          )}

                          {completed ? (
                            <CheckCircle2
                              className={`relative z-10 h-6 w-6 ${
                                active
                                  ? "text-violet-600"
                                  : "text-emerald-600"
                              }`}
                            />
                          ) : (
                            <Circle className="relative z-10 h-6 w-6 text-muted-foreground/35" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4
                              className={`text-sm font-semibold ${
                                completed
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {stage.title}
                            </h4>

                            {event && (
                              <span className="text-[10px] text-muted-foreground">
                                {formatDateTime(event.timestamp)}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            {event?.note || stage.detail}
                          </p>

                          {active && (
                            <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold text-violet-600">
                              <Clock3 className="h-3 w-3" />
                              Current status
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Payment and total */}
            <div className="mt-5 border-t pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold">
                    Order total
                  </p>

                  <p className="mt-1 text-lg font-black">
                    {formatPrice(order.total, order.currency)}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold">
                    Payment
                  </p>

                  <p className="mt-1 text-sm font-bold capitalize">
                    {order.paymentMethod?.replaceAll("_", " ") ||
                      "Demo"}{" "}
                    ·{" "}
                    {order.paymentStatus === "captured"
                      ? "Paid (demo)"
                      : order.paymentStatus}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Demo tracking notice */}
          <div className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-xs leading-5 text-violet-900 dark:border-violet-900 dark:bg-violet-950/20 dark:text-violet-200">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

            <p>
              <strong>Demo tracking notice.</strong> Shipment status,
              courier details and delivery estimates are managed by
              the MegaKart demo admin in this browser. This is not
              connected to a real courier or live GPS.
            </p>
          </div>
        </section>
      )}
    </div>
  )
}
