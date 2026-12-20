import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Shipping Policy",
  description:
    "Learn about MegaKart shipping options, delivery charges, order processing, and tracking information across India.",
}

export default function ShippingPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Shipping Policy
      </h1>

      <p className="mt-4 leading-7 text-muted-foreground">
        At MegaKart, we aim to deliver your orders safely and on time.
        Please review our shipping options, delivery charges, and
        order-processing information below.
      </p>

      <div className="mt-8 space-y-8 text-muted-foreground">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            Domestic Shipping (India)
          </h2>

          <p>
            We offer the following delivery options for eligible
            locations across India:
          </p>

          <ul className="list-inside list-disc space-y-2">
            <li>Standard Delivery (5–7 business days): ₹49</li>
            <li>Express Delivery (2–3 business days): ₹99</li>
            <li>Priority Delivery (subject to availability): ₹199</li>
            <li>Free Standard Delivery on eligible orders above ₹999.</li>
          </ul>

          <p className="text-sm leading-6">
            Delivery timelines and charges may vary depending on
            your location, product availability, and serviceability.
            The applicable shipping charge will be displayed at
            checkout before you place your order.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            International Shipping
          </h2>

          <p>
            International shipping availability, delivery charges,
            and estimated delivery times depend on the destination
            country and package details. Where international
            delivery is supported, applicable charges and estimated
            timelines will be displayed at checkout.
          </p>

          <p className="text-sm leading-6">
            Customs duties, import taxes, and other destination-country
            charges, if applicable, may be payable by the customer.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            Order Processing
          </h2>

          <p>
            Orders are processed on business days, excluding
            applicable public holidays. Orders placed after the
            daily processing cut-off or on non-business days may
            be processed on the next business day.
          </p>

          <p>
            Order processing time is separate from the estimated
            delivery time. You can review the available delivery
            estimate during checkout.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            Order Tracking
          </h2>

          <p>
            Once your order is dispatched, tracking information
            will be made available when supported. You can also
            visit our order tracking page to check the latest
            available status of your order.
          </p>

          <p>
            <Link
              href="/track-order"
              className="font-medium text-primary underline underline-offset-4 transition-colors hover:text-primary/80"
            >
              Track Your Order
            </Link>
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            Delivery Delays
          </h2>

          <p>
            Although we aim to meet the estimated delivery
            timelines, delays may occur due to weather conditions,
            transportation disruptions, public holidays, or other
            circumstances beyond our control.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">
            Need Help?
          </h2>

          <p>
            If you have questions about shipping or your delivery,
            our support team can help.
          </p>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Contact Support
          </Link>
        </section>
      </div>
    </div>
  )
}