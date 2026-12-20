// MegaKart storefront configuration — keep brand and demo-store settings in one place.
export const siteConfig = {
  name: "MegaKart",
  tagline: "Everything. One Destination.",
  description:
    "Discover everyday essentials, trending styles and thoughtful picks at MegaKart — a modern shopping experience built around effortless discovery and confident checkout.",
  announcement: "",
  url: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
  contact: {
    email: "ry3683948@gmail.com",
    phone: "+91 80000 00000",
    address: {
      street: "",
      suite: "",
      city: "New Delhi",
      state: "Delhi",
      zip: "110001",
    },
  },
  social: {
    twitter: "",
    instagram: "",
    facebook: "",
    youtube: "",
    tiktok: "",
  },
  freeShippingThreshold: 49900,
  taxRate: 0.18,
  currency: "INR",
  locale: "en-IN",
  copyrightYear: new Date().getFullYear(),
} as const

export type SiteConfig = typeof siteConfig
