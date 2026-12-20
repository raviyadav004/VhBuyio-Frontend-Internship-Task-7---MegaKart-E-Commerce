import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, Mail, ShieldCheck, Truck, RotateCcw } from "lucide-react"
import { siteConfig } from "@/lib/config"

type SocialBrand = "Facebook" | "Instagram" | "GitHub" | "LinkedIn"

function SocialBrandIcon({ brand }: { brand: SocialBrand }) {
  if (brand === "Facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]" fill="currentColor">
        <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.2H7.7V13h2.7v8h3.1Z" />
      </svg>
    )
  }
  if (brand === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  if (brand === "GitHub") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]" fill="currentColor">
        <path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.2.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.3.8 1 .8 2v3c0 .4.2.7.8.6A11.1 11.1 0 0 0 12 .9Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]" fill="currentColor">
      <path d="M20.4 2H3.6A1.6 1.6 0 0 0 2 3.6v16.8A1.6 1.6 0 0 0 3.6 22h16.8a1.6 1.6 0 0 0 1.6-1.6V3.6A1.6 1.6 0 0 0 20.4 2ZM8 18.7H5V9h3v9.7ZM6.5 7.7a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Zm12.2 11h-3v-4.7c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4v4.8h-3V9h2.9v1.3h.1a3.2 3.2 0 0 1 2.9-1.6c3.1 0 3.7 2 3.7 4.6v5.4Z" />
    </svg>
  )
}

const footerGroups = [
  { title: "Shop", links: [
    { label: "All products", href: "/shop" },
    { label: "New arrivals", href: "/shop?sort=newest" },
    { label: "Product comparison", href: "/compare" },
    { label: "Recently viewed", href: "/recently-viewed" },
  ] },
  { title: "Your MegaKart", links: [
    { label: "My account", href: "/account" },
    { label: "My orders", href: "/account/orders" },
    { label: "Track an order", href: "/track-order" },
    { label: "Saved addresses", href: "/account/addresses" },
  ] },
  { title: "Help & Support", links: [
    { label: "Contact support", href: "/contact" },
    { label: "FAQs", href: "/faq" },
    { label: "Shipping policy", href: "/policies/shipping" },
    { label: "Returns & refunds", href: "/policies/returns" },
  ] },
]

export function Footer() {
  const socialLinks = [
    { label: "Facebook", href: "https://www.facebook.com/ravi04y", brand: "Facebook" as const },
    { label: "Instagram", href: "https://www.instagram.com/ravi04y", brand: "Instagram" as const },
    { label: "GitHub", href: "https://github.com/raviyadav004", brand: "GitHub" as const },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ravi-yadav-36bb0b2b7", brand: "LinkedIn" as const },
    { label: "Email", href: `mailto:${siteConfig.contact.email}`, brand: null },
  ]

  return <footer className="mk-footer border-t bg-card"><div className="mx-auto max-w-[1552px] px-4 py-12 sm:px-6 lg:px-8"><div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_repeat(3,1fr)]"><div><Link href="/" className="inline-flex items-center gap-2.5"><Image src="/images/megakart-logo.png" alt="MegaKart logo" width={42} height={42} className="h-10 w-10 object-contain" /><span><strong className="block text-xl font-black tracking-tight text-violet-700">MegaKart</strong><small className="text-[10px] text-muted-foreground">{siteConfig.tagline}</small></span></Link><p className="mt-4 max-w-xs text-xs leading-6 text-muted-foreground">A thoughtful shopping experience for everyday finds, useful essentials and little upgrades that make life better.</p><div className="mt-5 flex flex-wrap gap-2"><span className="mk-footer-trust"><Truck className="h-3.5 w-3.5" /> Free delivery over {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(siteConfig.freeShippingThreshold / 100)}</span><span className="mk-footer-trust"><ShieldCheck className="h-3.5 w-3.5" /> Secure demo checkout</span><span className="mk-footer-trust"><RotateCcw className="h-3.5 w-3.5" /> Easy returns</span></div><Link href="/shopping-experience" className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-600">Explore the React Router experience <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>{footerGroups.map((group) => <div key={group.title}><h2 className="text-xs font-extrabold">{group.title}</h2><ul className="mt-4 space-y-3">{group.links.map((link) => <li key={link.href}><Link href={link.href} className="text-xs text-muted-foreground transition-colors hover:text-violet-600">{link.label}</Link></li>)}</ul></div>)}</div><div className="mt-10 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between"><p className="text-[10px] text-muted-foreground">© {siteConfig.copyrightYear} {siteConfig.name}. All rights reserved. Demo storefront — checkout and delivery are simulated.</p><div className="flex items-center gap-2.5" aria-label="Social media links">{socialLinks.map(({ label, href, brand }) => <a key={label} href={href} target={label === "Email" ? undefined : "_blank"} rel={label === "Email" ? undefined : "noopener noreferrer"} aria-label={label} title={label} className="group rounded-xl border border-border/70 bg-background/60 p-2.5 text-muted-foreground shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">{brand ? <SocialBrandIcon brand={brand} /> : <Mail className="h-[17px] w-[17px]" />}</a>)}</div></div></div></footer>
}
