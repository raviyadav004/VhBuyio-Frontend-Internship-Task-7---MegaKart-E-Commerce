"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import { ADMIN_CAMPAIGNS_KEY } from "@/lib/admin-catalog"

type Campaign = { id:string; badge:string; title:string; accent:string; description:string; offer:string; imageUrl:string; cta:string; href:string; active?:boolean }
const defaults: Campaign[] = [
 {id:"campaign-mega",badge:"MEGAKART MEGA SALE",title:"Up to",accent:"70% OFF",description:"On top brands · Electronics · Fashion · Home & more",offer:"MEGA DEALS",imageUrl:"https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=88",cta:"Shop the sale",href:"/shop?sale=true",active:true},
 {id:"campaign-new",badge:"UPCOMING NEW LAUNCH",title:"Meet your next",accent:"daily essential.",description:"Fresh arrivals, thoughtful design and first access to new favourites.",offer:"NEW DROP",imageUrl:"https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1400&q=88",cta:"Explore new arrivals",href:"/shop?sort=newest",active:true},
 {id:"campaign-style",badge:"FASHION EDIT",title:"Your style.",accent:"Your season.",description:"Discover standout pieces and everyday wardrobe favourites.",offer:"STYLE EVENT",imageUrl:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=88",cta:"Shop fashion",href:"/clothing",active:true},
]
export function CampaignSlider(){
 const [campaigns,setCampaigns]=useState<Campaign[]>(defaults); const [active,setActive]=useState(2);
 useEffect(()=>{ const read=()=>{try { const raw=localStorage.getItem(ADMIN_CAMPAIGNS_KEY); const saved=raw?JSON.parse(raw):[]; if(Array.isArray(saved)&&saved.length) { const live=saved.filter((c:Campaign)=>c.active!==false); if(live.length){setCampaigns(live);setActive(0)} } } catch {}};read();window.addEventListener("megakart-campaigns-updated",read);return()=>window.removeEventListener("megakart-campaigns-updated",read)},[]);
 useEffect(()=>{ if(campaigns.length<2)return; const timer=window.setInterval(()=>setActive(i=>(i+1)%campaigns.length),6500); return()=>window.clearInterval(timer) },[campaigns.length]);
 const slide=campaigns[active%campaigns.length]??defaults[0];
 return <section className="mk-campaign-wrap" aria-label="Promotional campaigns"><div className="mk-campaign-slider" key={slide.id}>
  <div className="mk-campaign-image" style={{backgroundImage:`url("${slide.imageUrl}")`}} role="img" aria-label={slide.badge}/><div className="mk-campaign-shade"/>
  <div className="mk-campaign-content"><span className="mk-campaign-badge"><Sparkles className="h-3.5 w-3.5"/>{slide.badge}</span><h1>{slide.title}<br/><strong>{slide.accent}</strong></h1><p>{slide.description}</p><Link className="mk-campaign-cta" href={slide.href}>{slide.cta}<ArrowRight className="h-4 w-4"/></Link><span className="mk-campaign-footnote">MegaKart · Curated finds, better everyday</span></div>
  <button className="mk-campaign-arrow mk-campaign-prev" aria-label="Previous campaign" onClick={()=>setActive(i=>(i-1+campaigns.length)%campaigns.length)}><ArrowLeft className="h-4 w-4"/></button><button className="mk-campaign-arrow mk-campaign-next" aria-label="Next campaign" onClick={()=>setActive(i=>(i+1)%campaigns.length)}><ArrowRight className="h-4 w-4"/></button>
  <div className="mk-campaign-dots">{campaigns.map((c,i)=><button key={c.id} aria-label={`Show campaign ${i+1}`} aria-current={i===active} className={i===active?"is-active":""} onClick={()=>setActive(i)}/>)}</div>
 </div></section>
}
