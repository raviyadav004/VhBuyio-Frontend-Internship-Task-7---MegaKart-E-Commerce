"use client"

import { useSyncExternalStore } from "react"

const subscribe = () => () => undefined
const getClientSnapshot = () => true
const getServerSnapshot = () => false

/**
 * Returns false during server rendering and the first hydration snapshot,
 * then true on the client without scheduling a setState effect.
 * Use this before rendering values backed by browser-only persisted stores.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot)
}
