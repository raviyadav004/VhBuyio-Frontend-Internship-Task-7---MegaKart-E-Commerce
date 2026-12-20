"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User, Address } from "@/types"

export const ADMIN_EMAIL = "adminaccess1105@gmail.com"
export const ADMIN_PASSWORD = "admin1105"
export const CUSTOMER_DIRECTORY_KEY = "megakart-customer-directory-v1"

export interface CustomerRecord {
  id: string
  email: string
  firstName: string
  lastName: string
  createdAt: string
  lastLoginAt: string
  status: "active" | "blocked"
}

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => boolean
  register: (data: { firstName: string; lastName: string; email: string; password: string }) => boolean
  logout: () => void
  updateProfile: (data: Partial<Pick<User, "firstName" | "lastName" | "email">>) => void
  addAddress: (address: Omit<Address, "id">) => void
  removeAddress: (id: string) => void
}

function readCustomers(): CustomerRecord[] {
  if (typeof window === "undefined") return []
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(CUSTOMER_DIRECTORY_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed as CustomerRecord[] : []
  } catch { return [] }
}

function recordCustomer(email: string, firstName: string, lastName: string) {
  if (typeof window === "undefined") return
  const now = new Date().toISOString()
  const customers = readCustomers()
  const normalized = email.trim().toLowerCase()
  const existing = customers.find((customer) => customer.email.toLowerCase() === normalized)
  const next: CustomerRecord = existing
    ? { ...existing, firstName: firstName || existing.firstName, lastName: lastName || existing.lastName, lastLoginAt: now, status: existing.status ?? "active" }
    : { id: `customer-${Date.now()}`, email: normalized, firstName, lastName, createdAt: now, lastLoginAt: now, status: "active" }
  const updated = existing ? customers.map((customer) => customer.id === existing.id ? next : customer) : [next, ...customers]
  localStorage.setItem(CUSTOMER_DIRECTORY_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event("megakart-customers-updated"))
}

function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "Customer"
  const words = local.replace(/[._-]+/g, " ").split(/\s+/).filter(Boolean)
  const first = (words.shift() ?? "Customer").replace(/\b\w/g, (letter) => letter.toUpperCase())
  const last = words.join(" ").replace(/\b\w/g, (letter) => letter.toUpperCase())
  return { firstName: first, lastName: last }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,

      login: (email, password) => {
        const normalizedEmail = email.trim().toLowerCase()
        if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !password) return false

        if (normalizedEmail === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
          const now = new Date().toISOString()
          set({ user: { id: "megakart-admin", email: ADMIN_EMAIL, firstName: "MegaKart", lastName: "Administrator", role: "admin", addresses: [], createdAt: now, updatedAt: now }, isAuthenticated: true })
          return true
        }
        // The requested open customer sign-in is a frontend demo convenience, not production authentication.
        if (normalizedEmail === ADMIN_EMAIL) return false
        const existingCustomer = readCustomers().find((customer) => customer.email.toLowerCase() === normalizedEmail)
        if (existingCustomer?.status === "blocked") return false
        const { firstName, lastName } = nameFromEmail(normalizedEmail)
        recordCustomer(normalizedEmail, firstName, lastName)
        const now = new Date().toISOString()
        const existing = get().user?.email.toLowerCase() === normalizedEmail ? get().user : null
        set({ user: { id: existing?.id ?? `customer-${Date.now()}`, email: normalizedEmail, firstName: existing?.firstName ?? firstName, lastName: existing?.lastName ?? lastName, role: "customer", addresses: existing?.addresses ?? [], createdAt: existing?.createdAt ?? now, updatedAt: now }, isAuthenticated: true })
        return true
      },

      register: (data) => {
        const email = data.email.trim().toLowerCase()
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !data.password) return false
        if (email === ADMIN_EMAIL || readCustomers().some((customer) => customer.email.toLowerCase() === email)) return false
        const now = new Date().toISOString()
        const newUser: User = { id: `customer-${Date.now()}`, email, firstName: data.firstName.trim(), lastName: data.lastName.trim(), role: "customer", addresses: [], createdAt: now, updatedAt: now }
        recordCustomer(email, newUser.firstName, newUser.lastName)
        set({ user: newUser, isAuthenticated: true })
        return true
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updateProfile: (data) => {
        const user = get().user
        if (!user) return
        const updated = { ...user, ...data, updatedAt: new Date().toISOString() }
        set({ user: updated })
        if (updated.role === "customer") recordCustomer(updated.email, updated.firstName, updated.lastName)
      },

      addAddress: (address) => {
        const user = get().user
        if (!user) return
        set({ user: { ...user, addresses: [...user.addresses, { ...address, id: `addr-${Date.now()}` }] } })
      },

      removeAddress: (id) => {
        const user = get().user
        if (!user) return
        set({ user: { ...user, addresses: user.addresses.filter((address) => address.id !== id) } })
      },
    }),
    { name: "auth-storage", partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }) }
  )
)
