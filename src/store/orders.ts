"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Order, OrderStatus, PaymentStatus } from "@/types"

const statusLabels: Record<OrderStatus, string> = {
  pending: "Order confirmed",
  processing: "Seller is processing your order",
  packed: "Order packed",
  shipped: "Dispatched",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Order cancelled",
  refunded: "Refund completed",
}

interface TrackingUpdate {
  estimatedDelivery?: string
  courierName?: string
  trackingNumber?: string
}

interface OrdersState {
  orders: Order[]
  addOrder: (order: Order) => void
  getOrderById: (id: string) => Order | undefined
  getOrdersByEmail: (email: string) => Order[]
  updateOrderStatus: (id: string, status: OrderStatus) => void
  updateOrderPaymentStatus: (id: string, status: PaymentStatus) => void
  updateOrderTracking: (id: string, details: TrackingUpdate) => void
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (order) => {
        set((state) => ({ orders: [order, ...state.orders] }))
      },

      getOrderById: (id) => get().orders.find((order) => order.id === id),

      getOrdersByEmail: (email) =>
        get().orders.filter((order) => order.customerEmail.toLowerCase() === email.toLowerCase()),

      updateOrderStatus: (id, status) => {
        const timestamp = new Date().toISOString()
        set((state) => ({
          orders: state.orders.map((order) => {
            if (order.id !== id || order.status === status) return order
            const previousEvents = order.tracking?.events ?? []
            return {
              ...order,
              status,
              updatedAt: timestamp,
              tracking: {
                ...order.tracking,
                events: [
                  ...previousEvents,
                  {
                    status,
                    label: statusLabels[status],
                    timestamp,
                    note: status === "shipped" ? "The seller marked this parcel as dispatched." : undefined,
                  },
                ],
              },
            }
          }),
        }))
      },

      updateOrderPaymentStatus: (id, status) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? { ...order, paymentStatus: status, updatedAt: new Date().toISOString() }
              : order
          ),
        }))
      },

      updateOrderTracking: (id, details) => {
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  updatedAt: new Date().toISOString(),
                  tracking: {
                    events: order.tracking?.events ?? [],
                    ...order.tracking,
                    ...details,
                  },
                }
              : order
          ),
        }))
      },
    }),
    { name: "orders-storage" }
  )
)
