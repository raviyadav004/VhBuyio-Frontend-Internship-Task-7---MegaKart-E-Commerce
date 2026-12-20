"use client"

import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useOrdersStore } from "@/store/orders"
import type { Order, OrderStatus, PaymentStatus } from "@/types"
import { queryKeys } from "./keys"

/**
 * The persisted Zustand order store is the local demo-adapter (source of truth).
 * TanStack Query provides the server-style read cache and synchronizes it with
 * store changes; cart/wishlist/checkout UI state remains in Redux.
 */
export function useOrdersQuery() {
  const client = useQueryClient()
  const query = useQuery({ queryKey: queryKeys.orders.all, queryFn: async () => useOrdersStore.getState().orders, staleTime: 10_000 })
  useEffect(() => useOrdersStore.subscribe((state, previous) => {
    if (state.orders !== previous.orders) {
      client.setQueryData(queryKeys.orders.all, state.orders)
      state.orders.forEach((order) => client.setQueryData(queryKeys.orders.detail(order.id), order))
    }
  }), [client])
  return query
}

export function useOrderQuery(id: string) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: queryKeys.orders.detail(id), queryFn: async () => useOrdersStore.getState().orders.find((order) => order.id === id) ?? null, enabled: Boolean(id), staleTime: 10_000 })
  useEffect(() => useOrdersStore.subscribe((state) => {
    const order = state.orders.find((item) => item.id === id) ?? null
    client.setQueryData(queryKeys.orders.detail(id), order)
  }), [client, id])
  return query
}

function useOrderMutation<TVariables>(mutationFn: (variables: TVariables) => unknown) {
  const client = useQueryClient()
  return useMutation({
    scope: { id: "megakart-order-writes" },
    mutationFn: async (variables: TVariables) => mutationFn(variables),
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: queryKeys.orders.all })
    },
  })
}

export function useUpdateOrderStatusMutation() {
  return useOrderMutation(({ id, status }: { id: string; status: OrderStatus }) => useOrdersStore.getState().updateOrderStatus(id, status))
}
export function useUpdateOrderPaymentMutation() {
  return useOrderMutation(({ id, status }: { id: string; status: PaymentStatus }) => useOrdersStore.getState().updateOrderPaymentStatus(id, status))
}
export function useUpdateOrderTrackingMutation() {
  return useOrderMutation(({ id, details }: { id: string; details: { estimatedDelivery?: string; courierName?: string; trackingNumber?: string } }) => useOrdersStore.getState().updateOrderTracking(id, details))
}

export function useCreateDemoOrderMutation() {
  return useOrderMutation((order: Order) => useOrdersStore.getState().addOrder(order))
}
