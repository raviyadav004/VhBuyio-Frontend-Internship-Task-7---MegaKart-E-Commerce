export const DELIVERY_PIN_KEY = "megakart-admin-pincodes-v1"
export const DEFAULT_DEMO_PIN = {
  id: "megakart-default-demo-pin",
  pin: "274403",
  city: "Kushinagar",
  eta: "3–5 days",
  fee: 0,
  active: true,
} as const

export type DeliveryPinRecord = {
  id: string
  pin: string
  city: string
  eta: string
  fee: number
  active: boolean
}

export function withDefaultDemoPin(value: unknown): DeliveryPinRecord[] {
  const stored = Array.isArray(value)
    ? value.filter((item): item is DeliveryPinRecord => Boolean(item && typeof item === "object" && /^\d{6}$/.test(String((item as DeliveryPinRecord).pin ?? ""))))
    : []
  const existing = stored.find((item) => item.pin === DEFAULT_DEMO_PIN.pin)
  const defaultRecord: DeliveryPinRecord = existing
    ? { ...DEFAULT_DEMO_PIN, ...existing, city: "Kushinagar", active: true }
    : { ...DEFAULT_DEMO_PIN }
  return [defaultRecord, ...stored.filter((item) => item.pin !== DEFAULT_DEMO_PIN.pin)]
}

export function getDeliveryPinLabel(pin: DeliveryPinRecord) {
  return `${pin.city} - ${pin.pin}`
}
