import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BadgeCheck, Truck, RotateCcw, ShieldCheck, Sparkles } from "lucide-react"
import { QueryFeaturedProducts } from "@/components/home/query-featured-products"
import { QueryCategoryGrid } from "@/components/home/query-category-grid"
import { NewsletterForm } from "@/components/layout/newsletter-form"
import { siteConfig } from "@/lib/config"
import { formatPrice } from "@/lib/utils"
import { CampaignSlider } from "@/components/home/campaign-slider"
import { productRepository, categoryRepository } from "@/lib/repositories"

export const metadata: Metadata = {
  title: "Shop smarter, live better",
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    type: "website",
    url: siteConfig.url,
  },
  keywords: ["MegaKart", "online shopping", "fashion", "electronics", "home essentials", "e-commerce"],
}

const benefits = [
  { icon: Truck, title: "Free delivery", detail: `On orders above ${formatPrice(siteConfig.freeShippingThreshold)}` },
  { icon: ShieldCheck, title: "Secure payments", detail: "Safe and encrypted checkout" },
  { icon: RotateCcw, title: "Easy returns", detail: "7-day return window" },
  { icon: BadgeCheck, title: "Genuine products", detail: "Quality you can trust" },
]

export default async function HomePage() {
  const [categories, featuredProducts] = await Promise.all([
    categoryRepository.getTopLevel(),
    productRepository.getFeatured(8),
  ])

  return (
    <div className="mk-home">
      <CampaignSlider />

      <section className="mk-benefits" aria-label="Shopping benefits">
        {benefits.map(({ icon: Icon, title, detail }) => (
          <div className="mk-benefit" key={title}><span className="mk-benefit-icon"><Icon className="h-5 w-5" /></span><span><strong>{title}</strong><small>{detail}</small></span></div>
        ))}
      </section>

      <section className="mk-section mk-category-section">
        <div className="mk-section-heading"><div><span className="mk-section-kicker">Explore your world</span><h2>Shop by category</h2><p>Find something made for your everyday.</p></div><Link href="/shop" className="mk-view-link">All categories <ArrowRight className="h-4 w-4" /></Link></div>
        <QueryCategoryGrid initialCategories={categories} />
      </section>

      <section className="mk-campaign-tiles" aria-label="Featured campaigns">
        <Link href="/shop?sort=newest" className="mk-campaign-tile mk-tile-launch"><span>NEW LAUNCH</span><strong>Fresh arrivals.<br/>First favourites.</strong><small>Explore new drops <ArrowRight className="inline h-3 w-3"/></small></Link>
        <Link href="/clothing" className="mk-campaign-tile mk-tile-fashion"><span>FASHION EDIT</span><strong>Find your<br/>signature style.</strong><small>Shop fashion <ArrowRight className="inline h-3 w-3"/></small></Link>
        <Link href="/home-kitchen" className="mk-campaign-tile mk-tile-home"><span>HOME ESSENTIALS</span><strong>Make space<br/>for better living.</strong><small>Shop home <ArrowRight className="inline h-3 w-3"/></small></Link>
      </section>

      <section className="mk-section mk-featured-section">
        <div className="mk-section-heading"><div><span className="mk-section-kicker">Limited-time picks</span><h2>Flash deals</h2><p>Great finds at prices worth a second look.</p></div><Link href="/shop" className="mk-view-link">View all <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="mt-7"><QueryFeaturedProducts initialProducts={featuredProducts} /></div>
      </section>

      <section className="mk-editorial-cta"><div><span className="mk-section-kicker">The MegaKart edit</span><h2>Good products.<br/><em>Better everyday.</em></h2><p>Browse thoughtfully selected essentials for your style, home and everyday tech.</p></div><Link href="/shop" className="mk-campaign-cta">Explore the store <ArrowRight className="h-4 w-4"/></Link></section>

      <section className="mk-newsletter">
        <div className="mk-newsletter-icon"><Sparkles className="h-5 w-5" /></div><span className="mk-section-kicker">The good stuff, first</span><h2>Get the inside scoop.</h2><p>New drops, special offers and inspiration — delivered occasionally, never excessively.</p><NewsletterForm />
      </section>
    </div>
  )
}
