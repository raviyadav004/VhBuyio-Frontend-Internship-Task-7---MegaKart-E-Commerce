import type { Metadata } from "next"
import Link from "next/link"
import { siteConfig } from "@/lib/config"

export const metadata: Metadata = {
  title: "About MegaKart",
  description: "Learn about the MegaKart shopping experience and its product-first approach.",
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border bg-card p-8 sm:p-12">
        <span className="mk-section-kicker">The MegaKart story</span>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Everything.<br /><span className="text-violet-600">One destination.</span></h1>
        <div className="mt-7 max-w-2xl space-y-5 text-sm leading-7 text-muted-foreground">
          <p>{siteConfig.name} is a modern demo storefront built to make product discovery feel simple, confident and enjoyable. Browse curated categories, compare product details, save favourites and move through a clear checkout experience.</p>
          <p>The project focuses on responsive frontend engineering: reusable components, accessible interactions, persistent shopping state, clear loading and empty states, and a polished experience across desktop, tablet and mobile.</p>
          <h2 className="!mt-10 text-xl font-bold text-foreground">Designed for everyday shopping</h2>
          <ul className="list-inside list-disc space-y-2">
            <li>Explore products with search, filters and category navigation</li>
            <li>Keep a wishlist and shopping cart across browsing sessions</li>
            <li>Review demo orders and follow simulated order progress</li>
            <li>Use a responsive storefront with light and dark themes</li>
          </ul>
          <p className="rounded-xl bg-muted p-4 text-xs">MegaKart is a frontend portfolio/demo experience. Checkout and payment are simulated; no real payment is collected and no order is sent to a fulfillment provider.</p>
          <p>Have a question? Visit our <Link href="/contact" className="font-semibold text-violet-600 underline underline-offset-4">Help & Support</Link> page.</p>
        </div>
      </div>
    </div>
  )
}
