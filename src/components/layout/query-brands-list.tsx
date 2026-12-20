"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { useBrandsQuery } from "@/lib/queries"
import type { Brand } from "@/types"

export function QueryBrandsList({ initialBrands }: { initialBrands: Brand[] }) {
  const query = useBrandsQuery(initialBrands)
  const brands = query.data ?? initialBrands
  return <>
    {query.isError && <p role="status" className="mb-4 text-xs text-amber-700">Showing saved brand data; refresh failed.</p>}
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{brands.map((brand) => <Link key={brand.id} href={`/${brand.slug}`}><Card className="h-full transition-shadow hover:shadow-md"><CardContent className="pt-6"><h2 className="text-lg font-semibold">{brand.name}</h2><p className="mt-2 text-sm text-muted-foreground">{brand.description}</p></CardContent></Card></Link>)}</div>
  </>
}
