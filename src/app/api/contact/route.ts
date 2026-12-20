import { NextRequest, NextResponse } from "next/server"
import { contactFormSchema } from "@/lib/validators"

export const runtime = "nodejs"

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX_REQUESTS = 5
const submissions = new Map<string, { count: number; resetAt: number }>()

function getClientKey(request: NextRequest) {
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  )
}

function isRateLimited(key: string) {
  const now = Date.now()
  const current = submissions.get(key)

  if (!current || current.resetAt <= now) {
    submissions.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS)
    return true

  current.count += 1
  return false
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }
    return entities[character]
  })
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY
  const recipient = process.env.CONTACT_EMAIL || "ry3683948@gmail.com"
  const sender = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev"

  if (!apiKey) {
    return NextResponse.json(
      { message: "Contact email is not configured yet. Please try again later." },
      { status: 503 }
    )
  }

  const clientKey = getClientKey(request)
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      { message: "Too many messages. Please wait a few minutes and try again." },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    const contentLength = Number(request.headers.get("content-length") || 0)
    if (contentLength > 12_000) {
      return NextResponse.json({ message: "Message is too large." }, { status: 413 })
    }
    body = await request.json()
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 })
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid form submission." }, { status: 400 })
  }

  const payload = body as Record<string, unknown>

  // Honeypot: bots often fill hidden fields. Return a generic success without
  // sending an email so the field does not reveal the protection.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ message: "Message sent successfully." })
  }

  const parsed = contactFormSchema.safeParse({
    name: payload.name,
    email: payload.email,
    subject: payload.subject,
    message: payload.message,
  })

  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message || "Please check your form details." },
      { status: 400 }
    )
  }

  const { name, email, subject, message } = parsed.data
  const safeSubject = subject.replace(/[\r\n]+/g, " ").slice(0, 150)
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#242033;max-width:640px;margin:auto">
      <h2 style="color:#7137d8">New MegaKart contact message</h2>
      <p>You received a new message through the MegaKart contact form.</p>
      <table style="border-collapse:collapse;width:100%">
        <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Name</strong></td><td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Email</strong></td><td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(email)}</td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #eee"><strong>Subject</strong></td><td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(safeSubject)}</td></tr>
      </table>
      <h3>Message</h3>
      <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    </div>
  `

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `MegaKart Contact: ${safeSubject}`,
        html,
      }),
      cache: "no-store",
    })

    if (!response.ok) {
      const error = await response.json().catch(() => null)
      console.error("Resend email delivery failed:", response.status, error)
      return NextResponse.json(
        { message: "We couldn't send your message right now. Please try again later." },
        { status: 502 }
      )
    }

    return NextResponse.json({ message: "Your message has been sent successfully." })
  } catch (error) {
    console.error("Contact email request failed:", error)
    return NextResponse.json(
      { message: "We couldn't send your message right now. Please try again later." },
      { status: 502 }
    )
  }
}
