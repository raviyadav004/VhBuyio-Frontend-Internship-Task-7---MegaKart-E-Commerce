"use client"

import { useEffect, useState } from "react"
import { useHydrated } from "@/hooks/use-hydrated"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCartStore } from "@/store/cart"
import { useCreateDemoOrderMutation } from "@/lib/queries"
import { formatPrice } from "@/lib/utils"
import { toast } from "sonner"
import { siteConfig } from "@/lib/config"
import { checkoutActions, type MegaDispatch } from "@/store/redux-store"
import { useAuthStore } from "@/store/auth"
import type { Order, OrderPaymentMethod } from "@/types"
import { DELIVERY_PIN_KEY, withDefaultDemoPin } from "@/lib/delivery-pins"
import { useCartInventoryQuery } from "@/lib/queries"
import { ArrowLeft, ArrowRight, Check, LockKeyhole, Truck, CreditCard, MapPin, ClipboardCheck, Smartphone, Landmark, Wallet, ShieldCheck, BadgeCheck } from "lucide-react"

const addressSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  firstName: z.string().trim().min(2, "First name must contain at least 2 characters."),
  lastName: z.string().trim().min(2, "Last name must contain at least 2 characters."),
  line1: z.string().trim().min(5, "Enter a complete street address."),
  line2: z.string().optional(),
  city: z.string().trim().min(2, "Enter your city."),
  state: z.string().trim().min(2, "Enter your state."),
  postalCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code."),
  country: z.string().min(2),
})

const steps = [
  { id: "address", title: "Address", icon: MapPin },
  { id: "delivery", title: "Delivery", icon: Truck },
  { id: "payment", title: "Payment", icon: CreditCard },
  { id: "review", title: "Review", icon: ClipboardCheck },
] as const
const COUPON_KEY = "megakart-admin-coupons-v1"
type DemoCoupon = { id:string; code:string; percent:number; minimum:number; active:boolean }
type DemoPin = { id:string; pin:string; city:string; eta:string; fee:number; active:boolean }
const deliveryOptions = [
  { id: "standard", name: "Standard delivery", description: "3–5 business days", price: 5900 },
  { id: "express", name: "Express delivery", description: "1–2 business days", price: 12900 },
]

export default function CheckoutPage() {
  const router = useRouter()
  const dispatch = useDispatch<MegaDispatch>()
  const step = useSelector((state: { checkout: { step: "address" | "delivery" | "payment" | "review"; deliveryOption: string } }) => state.checkout.step)
  const selectedAddressId = useSelector((state: { checkout: { selectedAddressId: string | null } }) => state.checkout.selectedAddressId)
  const deliveryOption = useSelector((state: { checkout: { step: "address" | "delivery" | "payment" | "review"; deliveryOption: string } }) => state.checkout.deliveryOption)
  const items = useCartStore((state) => state.items)
  const inventoryQuery = useCartInventoryQuery(items)
  const unavailableItems = items.filter((item) => {
    if (!inventoryQuery.data) return false
    const product = inventoryQuery.data.find((entry) => entry.id === item.productId)
    const variant = product?.variants.find((entry) => entry.id === item.variantId)
    return !product || !variant || (variant.inventory.trackInventory && !variant.inventory.allowBackorder && variant.inventory.quantity < item.quantity)
  })
  const getSubtotal = useCartStore((state) => state.getSubtotal)
  const clearCart = useCartStore((state) => state.clearCart)
  const createOrderMutation = useCreateDemoOrderMutation()
  const user = useAuthStore((state) => state.user)
  const savedAddresses = user?.addresses ?? []
  const mounted = useHydrated()
  const [loading, setLoading] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<OrderPaymentMethod>("upi")
  const [demoUpiId, setDemoUpiId] = useState("")
  const [demoBank, setDemoBank] = useState("")
  const [couponInput, setCouponInput] = useState("")
  const [coupons, setCoupons] = useState<DemoCoupon[]>([])
  const [appliedCoupon, setAppliedCoupon] = useState<DemoCoupon | null>(null)
  const [deliveryPins, setDeliveryPins] = useState<DemoPin[]>(() => withDefaultDemoPin([]))
  const [form, setForm] = useState({
    email: "", firstName: "", lastName: "", line1: "", line2: "", city: "Kushinagar", state: "Uttar Pradesh", postalCode: "274403", country: "IN",
  })

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      try {
        const c = localStorage.getItem(COUPON_KEY)
        if (c) { const parsed = JSON.parse(c); if (Array.isArray(parsed)) setCoupons(parsed) }
        const p = localStorage.getItem(DELIVERY_PIN_KEY)
        setDeliveryPins(withDefaultDemoPin(p ? JSON.parse(p) : []))
      } catch {}
    })
    return () => { active = false }
  }, [])
  const subtotal = getSubtotal()
  const selectedDelivery = deliveryOptions.find((option) => option.id === deliveryOption) ?? deliveryOptions[0]
  const pinService = deliveryPins.find(pin => pin.pin === form.postalCode && pin.active)
  const pinBaseShipping = pinService ? Math.round(pinService.fee * 100) : selectedDelivery.price
  const shipping = subtotal >= siteConfig.freeShippingThreshold && deliveryOption === "standard" ? 0 : (deliveryOption === "express" && pinService ? pinBaseShipping + 7000 : pinBaseShipping)
  const tax = Math.round(subtotal * siteConfig.taxRate)
  const couponValid = Boolean(appliedCoupon && subtotal >= appliedCoupon.minimum * 100)
  const discount = couponValid && appliedCoupon ? Math.round(subtotal * appliedCoupon.percent / 100) : 0
  const total = Math.max(0, subtotal + shipping + tax - discount)
  const currentStepIndex = steps.findIndex((item) => item.id === step)

  function updateForm(event: React.ChangeEvent<HTMLInputElement>) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function goNext() {
    if (step === "address") {
      const result = addressSchema.safeParse(form)
      if (!result.success) { toast.error(result.error.issues[0]?.message ?? "Check your address details."); return }
      const activePins = deliveryPins.filter(pin => pin.active)
      if (!activePins.some(pin => pin.pin === form.postalCode)) { toast.error("Delivery is not available for this PIN code in the demo. Try 274403 (Kushinagar)."); return }
      dispatch(checkoutActions.setCheckoutAddress(selectedAddressId ?? "demo-address"))
      dispatch(checkoutActions.setCheckoutStep("delivery"))
      return
    }
    if (step === "delivery") { dispatch(checkoutActions.setCheckoutStep("payment")); return }
    if (step === "payment") {
      if (paymentMethod === "upi" && demoUpiId.trim() && !/^[\w.-]+@[\w.-]+$/.test(demoUpiId.trim())) {
        toast.error("Enter a demo UPI ID in a valid format, or leave it blank.")
        return
      }
      if (paymentMethod === "net_banking" && !demoBank) {
        toast.error("Choose a demo bank to continue.")
        return
      }
      dispatch(checkoutActions.setCheckoutStep("review")); return
    }
  }

  function goBack() {
    if (step === "review") dispatch(checkoutActions.setCheckoutStep("payment"))
    else if (step === "payment") dispatch(checkoutActions.setCheckoutStep("delivery"))
    else if (step === "delivery") dispatch(checkoutActions.setCheckoutStep("address"))
    else router.push("/cart")
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase()
    const coupon = coupons.find(item => item.code === code && item.active)
    if (!coupon) { toast.error("Coupon code is not valid or active."); return }
    if (subtotal < coupon.minimum * 100) { toast.error(`This coupon requires a minimum order of ${formatPrice(coupon.minimum, "INR")}.`); return }
    setAppliedCoupon(coupon); setCouponInput(code); toast.success(`${coupon.percent}% coupon applied`)
  }

  async function placeOrder() {
    if (inventoryQuery.isFetching) { toast.info("Checking the latest product availability. Please wait."); return }
    if (inventoryQuery.isError) { toast.error("We couldn’t verify product stock. Please retry before placing your order."); return }
    if (unavailableItems.length > 0) { toast.error("One or more cart items are unavailable or have insufficient stock. Update your cart before placing the order."); return }
    const result = addressSchema.safeParse(form)
    if (!result.success) { dispatch(checkoutActions.setCheckoutStep("address")); toast.error(result.error.issues[0]?.message ?? "Please check your address."); return }
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 750))
    const now = new Date()
    const orderId = `MK-${now.getTime().toString(36).toUpperCase()}`
    const isCod = paymentMethod === "cod"
    const estimatedDelivery = new Date(now)
    estimatedDelivery.setDate(estimatedDelivery.getDate() + (deliveryOption === "express" ? 2 : 4))
    const initialStatus = isCod ? "pending" : "processing"
    const order: Order = {
      id: orderId,
      orderNumber: orderId,
      items: items.map((item) => ({ id: item.id, productId: item.productId, variantId: item.variantId, name: item.name, variantName: item.variantName, sku: "", image: item.image, price: item.price, quantity: item.quantity, total: item.lineTotal })),
      status: initialStatus,
      paymentStatus: isCod ? "pending" : "captured",
      paymentMethod,
      paymentReference: isCod ? undefined : `DEMO-${now.getTime().toString(36).toUpperCase()}`,
      tracking: {
        estimatedDelivery: estimatedDelivery.toISOString(),
        events: [
          { status: "pending", label: "Order confirmed", timestamp: now.toISOString(), note: "Your demo order has been received." },
          ...(isCod ? [] : [{ status: "processing" as const, label: "Seller is processing your order", timestamp: now.toISOString(), note: "Payment was completed in the demo checkout." }]),
        ],
      },
      subtotal, tax, shipping, discount, couponCode: couponValid ? appliedCoupon?.code : undefined, total,
      currency: "INR",
      shippingAddress: { id: "demo-address", type: "shipping", firstName: form.firstName, lastName: form.lastName, line1: form.line1, line2: form.line2 || undefined, city: form.city, state: form.state, postalCode: form.postalCode, country: form.country, isDefault: true },
      customerEmail: form.email,
      customerName: `${form.firstName} ${form.lastName}`,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
    try {
      await createOrderMutation.mutateAsync(order)
    } catch {
      setLoading(false)
      toast.error("We couldn’t save your demo order. Your cart is still available; please retry.")
      return
    }
    clearCart()
    dispatch(checkoutActions.resetCheckout())
    toast.success(isCod ? "Demo COD order placed" : "Demo payment completed · Order confirmed")
    router.push(`/checkout/success?order_id=${orderId}`)
  }

  function simulatePaymentFailure() {
    toast.error("Demo payment declined. No order was created. You can retry the payment.")
  }

  const paymentMethodLabel: Record<OrderPaymentMethod, string> = {
    upi: "UPI",
    card: "Credit / Debit Card",
    net_banking: "Net Banking",
    cod: "Cash on Delivery",
  }

  if (!mounted) return <div className="mx-auto max-w-5xl px-4 py-16"><h1 className="text-3xl font-black">Checkout</h1><p className="mt-3 text-sm text-muted-foreground">Preparing your secure demo checkout…</p></div>
  if (!items.length) return <div className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-3xl font-black">Your cart is empty</h1><p className="mt-3 text-sm text-muted-foreground">Add a few products before checking out.</p><Button asChild className="mk-primary-button mt-6 rounded-xl"><Link href="/shop">Continue shopping</Link></Button></div>

  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-600">Your order, your way</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Checkout</h1><p className="mt-2 text-xs text-muted-foreground">A simple, secure-feeling demo flow. No real payment is collected.</p></div><span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs font-semibold text-muted-foreground"><LockKeyhole className="h-3.5 w-3.5 text-emerald-600" /> Demo checkout</span></div>
    <div className="mt-8 grid grid-cols-4 gap-2">{steps.map((item,index) => { const Icon=item.icon; const active=index===currentStepIndex; const complete=index<currentStepIndex; return <div key={item.id} className="min-w-0"><div className={`flex items-center gap-2 ${active ? "text-violet-700" : complete ? "text-emerald-600" : "text-muted-foreground"}`}><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${active ? "bg-violet-100 text-violet-700" : complete ? "bg-emerald-100 text-emerald-700" : "bg-muted"}`}>{complete ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}</span><span className="hidden truncate text-xs font-bold sm:block">{item.title}</span></div><div className={`mt-2 h-1 rounded-full ${active || complete ? "bg-violet-500" : "bg-muted"}`} /></div>})}</div>

    <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="space-y-5">
      {step === "address" && <Card className="rounded-2xl"><CardHeader><CardTitle className="text-lg">Delivery address</CardTitle></CardHeader><CardContent className="space-y-4">{savedAddresses.length > 0 && <div className="space-y-2"><Label htmlFor="savedAddress">Use a saved address</Label><select id="savedAddress" value={selectedAddressId ?? ""} onChange={(event) => { const address = savedAddresses.find((item) => item.id === event.target.value); dispatch(checkoutActions.setCheckoutAddress(address?.id ?? null)); if (address) setForm((current) => ({ ...current, firstName: address.firstName, lastName: address.lastName, line1: address.line1, line2: address.line2 ?? "", city: address.city, state: address.state, postalCode: address.postalCode, country: address.country })) }} className="h-10 w-full rounded-lg border bg-background px-3 text-sm"><option value="">Enter a new address</option>{savedAddresses.map((address) => <option key={address.id} value={address.id}>{address.line1}, {address.city} {address.postalCode}</option>)}</select></div>}<div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="firstName">First name</Label><Input id="firstName" name="firstName" value={form.firstName} onChange={updateForm} required /></div><div className="space-y-2"><Label htmlFor="lastName">Last name</Label><Input id="lastName" name="lastName" value={form.lastName} onChange={updateForm} required /></div></div><div className="space-y-2"><Label htmlFor="email">Email address</Label><Input id="email" name="email" type="email" value={form.email} onChange={updateForm} placeholder="you@example.com" required /></div><div className="space-y-2"><Label htmlFor="line1">House / street / area</Label><Input id="line1" name="line1" value={form.line1} onChange={updateForm} required /></div><div className="space-y-2"><Label htmlFor="line2">Landmark (optional)</Label><Input id="line2" name="line2" value={form.line2} onChange={updateForm} /></div><div className="grid gap-4 sm:grid-cols-3"><div className="space-y-2"><Label htmlFor="city">City</Label><Input id="city" name="city" value={form.city} onChange={updateForm} required /></div><div className="space-y-2"><Label htmlFor="state">State</Label><Input id="state" name="state" value={form.state} onChange={updateForm} required /></div><div className="space-y-2"><Label htmlFor="postalCode">PIN code</Label><Input id="postalCode" name="postalCode" inputMode="numeric" maxLength={6} value={form.postalCode} onChange={updateForm} required /></div></div></CardContent></Card>}
      {step === "delivery" && <Card className="rounded-2xl"><CardHeader><CardTitle className="text-lg">Choose delivery</CardTitle></CardHeader><CardContent className="space-y-3">{deliveryOptions.map((option) => <label key={option.id} className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${deliveryOption===option.id ? "border-violet-400 bg-violet-50/70 dark:bg-violet-950/30" : "hover:border-violet-200"}`}><input type="radio" name="delivery" value={option.id} checked={deliveryOption===option.id} onChange={() => dispatch(checkoutActions.setDeliveryOption(option.id))} className="accent-violet-600" /><span className="flex-1"><strong className="block text-sm">{option.name}</strong><small className="mt-1 block text-xs text-muted-foreground">{option.description}{option.id==="standard" && subtotal>=siteConfig.freeShippingThreshold ? " · Free for this order" : ""}{deliveryPins.find(pin=>pin.pin===form.postalCode&&pin.active)?` · PIN service: ${deliveryPins.find(pin=>pin.pin===form.postalCode&&pin.active)?.eta}`:""}</small></span><strong className="text-sm">{option.id==="standard" && subtotal>=siteConfig.freeShippingThreshold ? "FREE" : formatPrice(pinService ? pinBaseShipping + (option.id==="express" ? 7000 : 0) : option.price,"INR")}</strong></label>)}</CardContent></Card>}
      {step === "payment" && <Card className="overflow-hidden rounded-[28px] border-border/70 shadow-[0_24px_70px_-42px_rgba(91,33,182,0.45)]">
        <CardHeader className="relative overflow-hidden border-b border-violet-200/60 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 px-5 py-6 dark:border-violet-900/50 dark:from-violet-950/50 dark:via-card dark:to-fuchsia-950/30 sm:px-7">
          <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-violet-700 shadow-sm dark:border-violet-800 dark:bg-card/70 dark:text-violet-300"><ShieldCheck className="h-3.5 w-3.5" /> Secure checkout experience</div>
              <CardTitle className="text-2xl font-black tracking-tight sm:text-[30px]">How would you like to pay?</CardTitle>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Choose a payment method to continue. This portfolio checkout is simulated—no money moves.</p>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-border dark:bg-card/80"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-muted-foreground">Payable today</p><p className="mt-1 text-xl font-black tracking-tight text-foreground">{formatPrice(total,"INR")}</p><p className="mt-1 text-[10px] font-medium text-emerald-600">Demo transaction</p></div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid gap-5 xl:grid-cols-[minmax(190px,.72fr)_minmax(0,1.28fr)]">
            <div className="space-y-2">
              <p className="mb-3 px-1 text-[10px] font-extrabold uppercase tracking-[.15em] text-muted-foreground">Payment options</p>
              {([{id:"upi",title:"UPI",description:"Instant demo transfer",icon:Smartphone,tag:"POPULAR"},{id:"card",title:"Cards",description:"Credit or debit card",icon:CreditCard,tag:""},{id:"net_banking",title:"Net banking",description:"Select your bank",icon:Landmark,tag:""},{id:"cod",title:"Cash on delivery",description:"Pay when it arrives",icon:Wallet,tag:""}] as const).map((method)=>{const Icon=method.icon;const selected=paymentMethod===method.id;return <button key={method.id} type="button" aria-pressed={selected} onClick={()=>setPaymentMethod(method.id)} className={`group flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${selected?"border-violet-500 bg-violet-50/80 shadow-[0_8px_24px_-16px_rgba(109,40,217,.65)] dark:bg-violet-950/30":"border-border/70 bg-card hover:border-violet-300 hover:bg-muted/50"}`}><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors ${selected?"bg-violet-600 text-white shadow-md shadow-violet-600/20":"bg-muted text-muted-foreground group-hover:text-violet-600"}`}><Icon className="h-[18px] w-[18px]"/></span><span className="min-w-0 flex-1"><strong className="block text-sm font-bold">{method.title}</strong><small className="mt-1 block text-[11px] leading-4 text-muted-foreground">{method.description}</small></span>{method.tag&&<span className="hidden rounded-md bg-violet-100 px-1.5 py-1 text-[8px] font-black tracking-wide text-violet-700 sm:inline-flex dark:bg-violet-900/60 dark:text-violet-300">{method.tag}</span>}<span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border ${selected?"border-violet-600 bg-violet-600 text-white":"border-muted-foreground/30"}`}>{selected&&<Check className="h-3 w-3"/>}</span></button>})}
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-[10px] leading-5 text-muted-foreground"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"/><span>Your payment details are not sent to a bank or gateway in this demo.</span></div>
            </div>
            <div className="min-w-0 overflow-hidden rounded-[22px] border border-border/70 bg-gradient-to-br from-muted/50 via-card to-violet-50/60 p-4 dark:to-violet-950/20 sm:p-5">
              {paymentMethod==="upi"&&<div className="space-y-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-violet-600">UPI payment</p><h3 className="mt-1 text-lg font-black tracking-tight">Pay with your UPI ID</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">A familiar UPI-style demo flow.</p></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300"><Smartphone className="h-5 w-5"/></span></div><div className="rounded-2xl bg-gradient-to-br from-violet-700 via-violet-600 to-fuchsia-600 p-4 text-white shadow-lg shadow-violet-900/15 sm:p-5"><div className="flex items-start justify-between"><span className="text-xs font-black tracking-wide">MegaKart<span className="ml-1 font-medium text-white/70">Pay</span></span><span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-bold tracking-wide">DEMO</span></div><p className="mt-5 text-[10px] font-semibold uppercase tracking-[.15em] text-white/70">Amount to pay</p><p className="mt-1 text-3xl font-black tracking-tight">{formatPrice(total,"INR")}</p><div className="mt-4 flex items-center justify-between border-t border-white/20 pt-3 text-[10px] text-white/75"><span>UPI · Simulated</span><span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3"/> Protected demo</span></div></div><div><Label htmlFor="demo-upi" className="text-xs font-bold">UPI ID <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="demo-upi" value={demoUpiId} onChange={e=>setDemoUpiId(e.target.value)} placeholder="yourname@bank" className="mt-2 h-12 rounded-xl bg-background" autoComplete="off"/><p className="mt-2 text-[11px] leading-5 text-muted-foreground">Enter a sample UPI ID or leave blank to continue with the demo flow. No QR code or real payment is created.</p></div><div className="flex flex-wrap gap-2"><span className="rounded-lg border bg-card px-3 py-1.5 text-[10px] font-bold text-muted-foreground">UPI ID</span><span className="rounded-lg border bg-card px-3 py-1.5 text-[10px] font-bold text-muted-foreground">Demo only</span><span className="rounded-lg border bg-card px-3 py-1.5 text-[10px] font-bold text-muted-foreground">No real transfer</span></div></div>}
              {paymentMethod==="card"&&<div className="space-y-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-violet-600">Card payment</p><h3 className="mt-1 text-lg font-black tracking-tight">Credit or debit card</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Preview the card checkout experience.</p></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300"><CreditCard className="h-5 w-5"/></span></div><div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-violet-950 to-indigo-900 p-5 text-white shadow-xl shadow-violet-950/20 sm:p-6"><div className="absolute -right-12 -top-16 h-40 w-40 rounded-full border-[24px] border-white/5"/><div className="relative flex items-start justify-between"><span className="text-xs font-bold tracking-[.12em] text-white/75">MEGAKART</span><CreditCard className="h-6 w-6 text-white/75"/></div><div className="relative mt-8 flex items-center gap-2"><span className="h-7 w-9 rounded-md border border-white/20 bg-gradient-to-br from-amber-200 to-amber-500/80"/><span className="text-[10px] font-medium tracking-widest text-white/60">••••  ••••  ••••  ••••</span></div><div className="relative mt-6 flex items-end justify-between"><div><p className="text-[8px] uppercase tracking-[.15em] text-white/50">Cardholder</p><p className="mt-1 text-xs font-semibold">DEMO CUSTOMER</p></div><span className="rounded-md border border-white/20 px-2 py-1 text-[9px] font-black tracking-wider text-white/80">CARD</span></div></div><div className="rounded-xl border border-border/70 bg-card p-4"><p className="text-xs font-bold">Secure card simulation</p><p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">For safety, this portfolio demo does not ask for or store real card number, expiry or CVV. Continue to review to simulate the payment.</p></div></div>}
              {paymentMethod==="net_banking"&&<div className="space-y-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-violet-600">Bank transfer</p><h3 className="mt-1 text-lg font-black tracking-tight">Choose your bank</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Select a bank for the simulated net banking flow.</p></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300"><Landmark className="h-5 w-5"/></span></div><Label htmlFor="demo-bank" className="text-xs font-bold">Available demo banks</Label><select id="demo-bank" value={demoBank} onChange={e=>setDemoBank(e.target.value)} className="h-12 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"><option value="">Choose your bank</option><option value="State Bank of India">State Bank of India</option><option value="HDFC Bank">HDFC Bank</option><option value="ICICI Bank">ICICI Bank</option><option value="Axis Bank">Axis Bank</option><option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option></select><div className="rounded-xl border border-border/70 bg-card p-4"><p className="text-xs font-bold">Transfer summary</p><div className="mt-3 flex justify-between text-xs"><span className="text-muted-foreground">Amount</span><strong>{formatPrice(total,"INR")}</strong></div><div className="mt-2 flex justify-between text-xs"><span className="text-muted-foreground">Bank</span><strong className="max-w-[55%] truncate">{demoBank||"Not selected"}</strong></div></div><p className="text-[11px] leading-5 text-muted-foreground">No bank login, account details or actual transfer is involved.</p></div>}
              {paymentMethod==="cod"&&<div className="space-y-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-amber-600">Pay on delivery</p><h3 className="mt-1 text-lg font-black tracking-tight">Cash on delivery</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">Place the demo order now, pay when it arrives in a real store.</p></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"><Wallet className="h-5 w-5"/></span></div><div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 p-5 dark:border-amber-900/50 dark:bg-amber-950/20"><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-amber-700 dark:text-amber-300">Due on delivery</p><p className="mt-2 text-3xl font-black tracking-tight">{formatPrice(total,"INR")}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">This is a simulated COD order. Payment status will remain pending in the demo.</p></div><div className="flex items-center gap-2 rounded-xl border bg-card p-3 text-[11px] text-muted-foreground"><Truck className="h-4 w-4 text-violet-600"/> Your shipment timeline starts after order confirmation.</div></div>}
            </div>
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-3.5 py-3 text-[11px] leading-5 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-200"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0"/><span><strong>Transparent demo checkout.</strong> No live gateway, QR scan, bank transfer or real money movement is connected.</span></div>
        </CardContent>
      </Card>}
      {step === "review" && <Card className="rounded-2xl"><CardHeader><CardTitle className="text-lg">Review your order</CardTitle></CardHeader><CardContent className="space-y-4"><div className="rounded-xl bg-muted p-4"><p className="text-xs font-bold">Delivering to</p><p className="mt-2 text-sm font-semibold">{form.firstName} {form.lastName}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{form.line1}{form.line2 ? `, ${form.line2}` : ""}, {form.city}, {form.state} {form.postalCode}</p><p className="mt-1 text-xs text-muted-foreground">{form.email}</p><button type="button" onClick={() => dispatch(checkoutActions.setCheckoutStep("address"))} className="mt-2 text-xs font-bold text-violet-600">Edit address</button></div><div className="rounded-xl bg-muted p-4"><p className="text-xs font-bold">Delivery & payment</p><p className="mt-2 text-sm">{selectedDelivery.name} · {paymentMethodLabel[paymentMethod]}</p><p className="mt-1 text-xs text-muted-foreground">{paymentMethod === "cod" ? "Payment due on delivery (demo)" : `Payment status after confirmation: Paid (demo)`}</p><button type="button" onClick={() => dispatch(checkoutActions.setCheckoutStep("delivery"))} className="mt-2 text-xs font-bold text-violet-600">Edit delivery</button></div><p className="text-xs leading-5 text-muted-foreground">By continuing, you confirm this is a simulated checkout. No real payment is collected and delivery tracking is demo-only.</p></CardContent></Card>}
      {inventoryQuery.isError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">We couldn’t verify stock right now. Retry before placing your order.</p>}
      {unavailableItems.length > 0 && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">Stock changed for: {unavailableItems.map((item) => item.name).join(", ")}. Please update your cart.</p>}
      <div className="flex flex-wrap justify-between gap-3"><Button type="button" variant="outline" onClick={goBack} className="rounded-xl"><ArrowLeft className="mr-2 h-4 w-4" />{step==="address" ? "Back to cart" : "Back"}</Button>{step==="review" ? <div className="flex flex-wrap items-center justify-end gap-2"><Button type="button" variant="ghost" onClick={simulatePaymentFailure} disabled={loading || paymentMethod === "cod"} className="rounded-xl text-xs text-muted-foreground">Test declined payment</Button><Button type="button" disabled={loading || inventoryQuery.isFetching || unavailableItems.length > 0 || inventoryQuery.isError} onClick={placeOrder} className="mk-primary-button rounded-xl px-6">{loading ? "Processing demo…" : paymentMethod === "cod" ? "Place COD order · " + formatPrice(total,"INR") : "Pay " + formatPrice(total,"INR") + " · Demo"}</Button></div> : <Button type="button" onClick={goNext} className="mk-primary-button rounded-xl px-6">Continue <ArrowRight className="ml-2 h-4 w-4" /></Button>}</div>
    </div><aside><Card className="rounded-2xl lg:sticky lg:top-28"><CardHeader><CardTitle className="text-lg">Order summary</CardTitle></CardHeader><CardContent className="space-y-4"><div className="max-h-64 space-y-3 overflow-y-auto">{items.map((item) => <div key={item.variantId} className="flex justify-between gap-3 text-xs"><span className="min-w-0"><strong className="block truncate">{item.name}</strong><small className="mt-1 block text-muted-foreground">{item.variantName} · Qty {item.quantity}</small></span><strong className="shrink-0">{formatPrice(item.lineTotal,"INR")}</strong></div>)}</div><div className="border-t pt-3"><label htmlFor="checkout-coupon" className="mb-2 block text-xs font-semibold">Coupon code</label><div className="flex gap-2"><Input id="checkout-coupon" value={couponInput} onChange={e=>{setCouponInput(e.target.value);if(appliedCoupon&&e.target.value.trim().toUpperCase()!==appliedCoupon.code)setAppliedCoupon(null)}} placeholder="Enter code" className="h-9 text-xs"/><Button type="button" variant="outline" onClick={applyCoupon} className="h-9 rounded-lg px-3 text-xs">Apply</Button></div>{appliedCoupon&&<p className="mt-2 text-[10px] font-semibold text-emerald-600">{appliedCoupon.code} · {appliedCoupon.percent}% off{!couponValid?" (minimum not met)":" applied"}</p>}</div><div className="border-t pt-3 text-xs"><div className="flex justify-between py-1.5"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal,"INR")}</span></div><div className="flex justify-between py-1.5"><span className="text-muted-foreground">Delivery</span><span>{shipping===0 ? "FREE" : formatPrice(shipping,"INR")}</span></div><div className="flex justify-between py-1.5"><span className="text-muted-foreground">Estimated tax</span><span>{formatPrice(tax,"INR")}</span></div>{discount>0&&<div className="flex justify-between py-1.5 text-emerald-600"><span>Coupon ({appliedCoupon?.code})</span><span>−{formatPrice(discount,"INR")}</span></div>}<div className="mt-2 flex justify-between border-t pt-3 text-sm font-black"><span>Total</span><span>{formatPrice(total,"INR")}</span></div></div><p className="text-[10px] leading-5 text-muted-foreground"><LockKeyhole className="mr-1 inline h-3 w-3" /> Demo only. Your details remain in this browser session.</p></CardContent></Card></aside></div></div>
}
