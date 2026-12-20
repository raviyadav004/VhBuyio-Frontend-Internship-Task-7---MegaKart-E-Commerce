"use client"

import Link from "next/link"

import { useEffect, useState } from "react"
import { useHydrated } from "@/hooks/use-hydrated"
import { ProductDetailView } from "@/app/(store)/[slug]/product-detail-view"
import { ADMIN_PRODUCTS_KEY, toStoreProduct, type LocalAdminProduct } from "@/lib/admin-catalog"
import type { Product } from "@/types"
import { ProductGrid } from "@/components/products/product-grid"
import { slugify } from "@/lib/admin-catalog"

export function LocalProductPage({slug}:{slug:string}){
 const [product,setProduct]=useState<Product|null>(null); const [productUrl,setProductUrl]=useState(""); const [customCategory,setCustomCategory]=useState(""); const [deliveryInfo,setDeliveryInfo]=useState(""); const ready=useHydrated();
 useEffect(()=>{let active=true;queueMicrotask(()=>{if(!active)return;try{const raw=localStorage.getItem(ADMIN_PRODUCTS_KEY);const items=raw?JSON.parse(raw):[];const match=Array.isArray(items)?items.find((item:LocalAdminProduct)=>toStoreProduct(item).slug===slug):null;if(match){setProduct(toStoreProduct(match));setProductUrl(match.productUrl??"");setDeliveryInfo([match.deliveryPincodes?`Available PINs: ${match.deliveryPincodes}`:"",match.dispatchAddress?`Dispatch from: ${match.dispatchAddress}`:""].filter(Boolean).join(" · "))}const rawCats=localStorage.getItem("megakart-admin-categories-v1");const cats=rawCats?JSON.parse(rawCats):[];if(Array.isArray(cats)){const found=cats.find((name:string)=>slugify(name)===slug);if(found)setCustomCategory(found)}}catch{}});return()=>{active=false}},[slug]);
 if(!ready)return <div className="mx-auto max-w-7xl px-4 py-20"><div className="h-80 animate-pulse rounded-3xl bg-muted"/></div>
 if(!product&&customCategory)return <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8"><p className="text-xs font-bold uppercase tracking-[.15em] text-violet-600">Admin-managed collection</p><h1 className="mt-2 text-3xl font-black tracking-tight">{customCategory}</h1><p className="mt-2 text-sm text-muted-foreground">Explore products in this collection.</p><div className="mt-7"><ProductGrid products={[]} localCategoryName={customCategory}/></div></div>
 if(!product)return <div className="mx-auto max-w-3xl px-4 py-24 text-center"><h1 className="text-2xl font-black">Product not found</h1><p className="mt-2 text-sm text-muted-foreground">This product may have been removed from this browser’s local catalogue.</p><Link href="/shop" className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white">Browse products</Link></div>
 return <><div className="mx-auto max-w-7xl px-4 pt-5">{deliveryInfo&&<p className="mb-2 text-[10px] text-muted-foreground">{deliveryInfo}</p>}{productUrl&&<a href={productUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-violet-600 underline underline-offset-4">View original product reference ↗</a>}</div><ProductDetailView product={product} relatedProducts={[]} brand={null} categoryAncestors={[]}/></>
}
