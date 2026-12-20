
"use client"

import { useEffect, useState } from "react"
import type { SyntheticEvent } from "react"
import { MapPin, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import {
  DELIVERY_PIN_KEY,
  DEFAULT_DEMO_PIN,
  getDeliveryPinLabel,
  withDefaultDemoPin,
  type DeliveryPinRecord,
} from "@/lib/delivery-pins"

const DEFAULT_LABEL = getDeliveryPinLabel(DEFAULT_DEMO_PIN)

interface DeliveryLocationProps {
  readonly compact?: boolean
}

export function DeliveryLocation({
  compact = false,
}: DeliveryLocationProps) {
  const [pins, setPins] = useState<DeliveryPinRecord[]>(() =>
    withDefaultDemoPin([])
  )

  const [pin, setPin] = useState<string>(DEFAULT_DEMO_PIN.pin)
  const [label, setLabel] = useState<string>(DEFAULT_LABEL)
  const [draft, setDraft] = useState<string>(DEFAULT_DEMO_PIN.pin)

  useEffect(() => {
    const load = () => {
      queueMicrotask(() => {
        try {
          const saved = localStorage.getItem("megakart-delivery-pin")

          const nextPins = withDefaultDemoPin(
            JSON.parse(
              localStorage.getItem(DELIVERY_PIN_KEY) ?? "[]"
            )
          )

          setPins(nextPins)

          const selected =
            nextPins.find(
              (item) => item.pin === saved && item.active
            ) ??
            nextPins.find(
              (item) => item.pin === DEFAULT_DEMO_PIN.pin
            )!

          setPin(selected.pin)
          setDraft(selected.pin)
          setLabel(getDeliveryPinLabel(selected))

          localStorage.setItem(
            "megakart-delivery-pin",
            selected.pin
          )
        } catch {
          setPins(withDefaultDemoPin([]))
          setPin(DEFAULT_DEMO_PIN.pin)
          setDraft(DEFAULT_DEMO_PIN.pin)
          setLabel(DEFAULT_LABEL)
        }
      })
    }

    load()

    window.addEventListener(
      "megakart-delivery-pins-updated",
      load
    )

    return () => {
      window.removeEventListener(
        "megakart-delivery-pins-updated",
        load
      )
    }
  }, [])

  function save(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!/^\d{6}$/.test(draft)) {
      toast.error("Enter a valid 6-digit PIN code.")
      return
    }

    const match = pins.find(
      (item) => item.pin === draft && item.active
    )

    if (!match) {
      toast.error(
        "Delivery is not available for this PIN. Try 274403 (Kushinagar)."
      )
      return
    }

    localStorage.setItem(
      "megakart-delivery-pin",
      match.pin
    )

    setPin(match.pin)
    setLabel(getDeliveryPinLabel(match))

    toast.success(
      `Delivery available at ${getDeliveryPinLabel(match)}`
    )
  }

  return (
    <details
      className={`mk-delivery-picker ${
        compact ? "is-compact" : ""
      }`}
    >
      <summary>
        <MapPin className="h-[18px] w-[18px] text-violet-700" />

        <span>
          <small>Deliver to</small>
          <strong>{label}</strong>
        </span>

        <ChevronDown className="h-3 w-3" />
      </summary>

      <div className="mk-delivery-popover">
        <p className="text-xs font-bold">
          Choose delivery location
        </p>

        <p className="mt-1 text-[10px] text-muted-foreground">
          Check availability for your PIN code.
        </p>

        <form
          onSubmit={save}
          className="mt-3 flex gap-2"
        >
          <input
            aria-label="Delivery PIN code"
            inputMode="numeric"
            maxLength={6}
            value={draft}
            onChange={(event) =>
              setDraft(
                event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6)
              )
            }
            className="h-9 min-w-0 flex-1 rounded-lg border bg-background px-3 text-xs outline-none focus:border-violet-400"
          />

          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-3 text-xs font-bold text-white"
          >
            Apply
          </button>
        </form>

        <p className="mt-2 text-[9px] text-muted-foreground">
          Current PIN: {pin} · Default: 274403, Kushinagar
        </p>
      </div>
    </details>
  )
}
