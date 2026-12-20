
"use client"

import dynamic from "next/dynamic"

const ReactRouterStore = dynamic(
  () =>
    import("@/components/shopping-experience/react-router-store").then(
      (module) => module.ReactRouterStore
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />
          Loading shopping experience...
        </div>
      </div>
    ),
  }
)

export default function ReactRouterStoreClient() {
  return <ReactRouterStore />
}
