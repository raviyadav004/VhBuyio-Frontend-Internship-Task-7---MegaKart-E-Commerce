"use client"

import { useSyncExternalStore } from "react"
import { X } from "lucide-react"
import { siteConfig } from "@/lib/config"

const STORAGE_KEY = "announcement-dismissed"
const EVENT_NAME = "megakart-announcement-updated"

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(EVENT_NAME, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(EVENT_NAME, onChange)
  }
}

function getSnapshot() {
  return window.sessionStorage.getItem(STORAGE_KEY) === "true"
}

function getServerSnapshot() {
  return false
}

export function AnnouncementBar() {
  const dismissed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  function handleDismiss() {
    window.sessionStorage.setItem(STORAGE_KEY, "true")
    window.dispatchEvent(new Event(EVENT_NAME))
  }

  if (dismissed || !siteConfig.announcement) return null

  return (
    <div className="relative bg-foreground px-4 py-2.5 text-center text-xs font-medium text-background sm:text-sm">
      <p>{siteConfig.announcement}</p>
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-background/60 hover:text-background"
        aria-label="Dismiss announcement"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
