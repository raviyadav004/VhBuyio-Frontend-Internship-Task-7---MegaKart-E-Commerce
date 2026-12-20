"use client"

import Link from "next/link"
import { ArrowRight, Grid2X2, Headphones, House, Shirt, ShoppingBag, Sparkles } from "lucide-react"
import type { Category } from "@/types"
import { useCategoriesQuery } from "@/lib/queries"

const visuals: Record<string, { icon: typeof Shirt; tone: string; label: string; photo: string }> = {
  clothing: { icon: Shirt, tone: "from-rose-100 to-orange-50", label: "Style for every day", photo: "photo-1483985988355-763728e1935b" },
  electronics: { icon: Headphones, tone: "from-violet-100 to-indigo-50", label: "Smart essentials", photo: "photo-1505740420928-5e560c06d30e" },
  "home-kitchen": { icon: House, tone: "from-amber-100 to-stone-50", label: "Make it feel home", photo: "photo-1616486338812-3dadae4b4ace" },
  accessories: { icon: ShoppingBag, tone: "from-sky-100 to-cyan-50", label: "The finishing touch", photo: "photo-1553062407-98eeb64c6a62" },
  "food-drink": { icon: Sparkles, tone: "from-emerald-100 to-lime-50", label: "Little daily joys", photo: "photo-1495474472287-4d71bcdd2085" },
}

export function QueryCategoryGrid({ initialCategories }: { initialCategories: Category[] }) {
  const query = useCategoriesQuery(initialCategories)
  const categories = (query.data ?? initialCategories).filter((category) => !category.parentId)
  return <div className="mk-category-grid">{categories.map((category, index) => {
    const visual = visuals[category.slug] ?? { icon: Grid2X2, tone: "from-violet-100 to-fuchsia-50", label: "Explore the collection", photo: "photo-1513364776144-60967b0f800f" }
    const Icon = visual.icon
    return <Link key={category.id} href={`/${category.slug}`} className={`mk-category-card bg-gradient-to-br ${visual.tone}`} style={{ backgroundImage: `linear-gradient(180deg,rgba(28,12,48,.02) 15%,rgba(28,12,48,.76) 100%),url(https://images.unsplash.com/${visual.photo}?auto=format&fit=crop&w=700&q=80)` }}><span className="mk-category-number">0{index + 1}</span><span className="mk-category-icon"><Icon className="h-8 w-8" /></span><span className="mk-category-name">{category.name}</span><span className="mk-category-subtitle">{visual.label}</span><span className="mk-category-arrow"><ArrowRight className="h-4 w-4" /></span></Link>
  })}</div>
}
