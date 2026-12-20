
"use client"

import { useEffect, useState } from "react"
import type { FormEvent } from "react"
import Image from "next/image"
import {
  Eye,
  EyeOff,
  ImagePlus,
  Pencil,
  Save,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { useHydrated } from "@/hooks/use-hydrated"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/components/ui/page-header"
import { ADMIN_CAMPAIGNS_KEY } from "@/lib/admin-catalog"

type Campaign = {
  id: string
  badge: string
  title: string
  accent: string
  description: string
  offer: string
  imageUrl: string
  cta: string
  href: string
  active: boolean
  createdAt: string
}

const blank = {
  badge: "MEGAKART MEGA SALE",
  title: "Up to",
  accent: "50% OFF",
  description: "On selected products and collections.",
  offer: "MEGA DEALS",
  imageUrl: "",
  cta: "Shop now",
  href: "/shop?sale=true",
  active: true,
}

export default function AdminCampaignsPage() {
  const [items, setItems] = useState<Campaign[]>([])
  const [form, setForm] = useState(blank)
  const [editId, setEditId] = useState<string | null>(null)

  const ready = useHydrated()

  useEffect(() => {
    let active = true

    queueMicrotask(() => {
      if (!active) return

      try {
        const raw = localStorage.getItem(ADMIN_CAMPAIGNS_KEY)
        const data = raw ? JSON.parse(raw) : []

        if (Array.isArray(data)) {
          setItems(data)
        }
      } catch {
        // Ignore invalid stored campaign data.
      }
    })

    return () => {
      active = false
    }
  }, [])

  function save(next: Campaign[]) {
    setItems(next)

    localStorage.setItem(
      ADMIN_CAMPAIGNS_KEY,
      JSON.stringify(next),
    )

    window.dispatchEvent(
      new Event("megakart-campaigns-updated"),
    )
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (
      !form.badge.trim() ||
      !form.title.trim() ||
      !form.imageUrl.trim() ||
      !form.href.trim()
    ) {
      toast.error(
        "Add a campaign label, headline, image URL and destination.",
      )
      return
    }

    const campaign: Campaign = {
      ...form,
      id: editId ?? `campaign-${Date.now()}`,
      createdAt:
        items.find((item) => item.id === editId)?.createdAt ??
        new Date().toISOString(),
    }

    const next = editId
      ? items.map((item) =>
          item.id === editId ? campaign : item,
        )
      : [campaign, ...items]

    save(next)
    setForm(blank)
    setEditId(null)

    toast.success(
      editId ? "Campaign updated" : "Campaign created",
    )
  }

  function edit(campaign: Campaign) {
    setEditId(campaign.id)
    setForm({ ...campaign })

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })
  }

  function cancelEdit() {
    setEditId(null)
    setForm(blank)
  }

  async function handleImageUpload(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.")
      event.target.value = ""
      return
    }

    if (file.size > 1024 * 1024) {
      toast.error("Use an image smaller than 1 MB.")
      event.target.value = ""
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((current) => ({
          ...current,
          imageUrl: reader.result as string,
        }))
      }
    }

    reader.onerror = () => {
      toast.error("Could not read the selected image.")
    }

    reader.readAsDataURL(file)
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Campaign studio"
        description="Create hero-slider promotions, sale posters and upcoming launch campaigns for this browser’s storefront."
      />

      <div className="mt-7 grid gap-6 xl:grid-cols-[390px_1fr]">
        {/* Campaign form */}
        <form
          onSubmit={submit}
          className="space-y-3 rounded-2xl border bg-card p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">
              {editId ? "Edit campaign" : "Create campaign"}
            </h2>

            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="text-xs text-muted-foreground"
              >
                Cancel
              </button>
            )}
          </div>

          <label className="block text-xs font-semibold">
            Campaign label

            <Input
              className="mt-1"
              value={form.badge}
              onChange={(event) =>
                setForm({
                  ...form,
                  badge: event.target.value,
                })
              }
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              Headline

              <Input
                className="mt-1"
                value={form.title}
                onChange={(event) =>
                  setForm({
                    ...form,
                    title: event.target.value,
                  })
                }
              />
            </label>

            <label className="block text-xs font-semibold">
              Offer / accent

              <Input
                className="mt-1"
                value={form.accent}
                onChange={(event) =>
                  setForm({
                    ...form,
                    accent: event.target.value,
                  })
                }
              />
            </label>
          </div>

          <label className="block text-xs font-semibold">
            Description

            <textarea
              rows={3}
              className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm"
              value={form.description}
              onChange={(event) =>
                setForm({
                  ...form,
                  description: event.target.value,
                })
              }
            />
          </label>

          <label className="block text-xs font-semibold">
            Poster image URL

            <Input
              className="mt-1"
              type="url"
              placeholder="https://…/campaign-poster.webp"
              value={form.imageUrl}
              onChange={(event) =>
                setForm({
                  ...form,
                  imageUrl: event.target.value,
                })
              }
            />
          </label>

          {/* Image upload */}
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed p-3 text-xs text-muted-foreground hover:border-violet-400">
            <ImagePlus className="h-4 w-4" />

            Upload campaign poster (max 1 MB)

            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageUpload}
            />
          </label>

          {/* Image preview */}
          {form.imageUrl && (
            <div className="relative h-40 overflow-hidden rounded-xl border">
              <Image
                src={form.imageUrl}
                alt="Campaign poster preview"
                fill
                unoptimized
                sizes="(max-width: 1280px) 100vw, 390px"
                className="object-cover"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold">
              CTA label

              <Input
                className="mt-1"
                value={form.cta}
                onChange={(event) =>
                  setForm({
                    ...form,
                    cta: event.target.value,
                  })
                }
              />
            </label>

            <label className="block text-xs font-semibold">
              Destination URL

              <Input
                className="mt-1"
                value={form.href}
                onChange={(event) =>
                  setForm({
                    ...form,
                    href: event.target.value,
                  })
                }
              />
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) =>
                setForm({
                  ...form,
                  active: event.target.checked,
                })
              }
            />

            Show in homepage slider
          </label>

          <Button
            type="submit"
            className="mk-primary-button w-full rounded-xl"
          >
            <Save className="mr-2 h-4 w-4" />

            {editId ? "Save campaign" : "Publish campaign"}
          </Button>

          <p className="text-[10px] leading-4 text-muted-foreground">
            Campaigns are saved in localStorage for this browser
            demo. Use a direct image URL or hosted poster; no
            remote website scraping is performed.
          </p>
        </form>

        {/* Campaign catalogue */}
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">
                Campaigns

                <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-[10px]">
                  {items.length}
                </span>
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {ready
                  ? "Saved in this browser"
                  : "Loading campaigns…"}
              </p>
            </div>
          </div>

          {!items.length ? (
            <div className="rounded-2xl border border-dashed p-10 text-center">
              <ImagePlus className="mx-auto h-7 w-7 text-violet-600" />

              <h3 className="mt-3 text-sm font-bold">
                No custom campaigns yet
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                The homepage uses built-in demo campaigns until
                you publish your own.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((campaign) => (
                <article
                  key={campaign.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-3 sm:flex-nowrap"
                >
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl">
                    <Image
                      src={campaign.imageUrl}
                      alt={campaign.badge}
                      fill
                      unoptimized
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-extrabold tracking-wide text-violet-600">
                        {campaign.badge}
                      </span>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          campaign.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {campaign.active ? "Live" : "Hidden"}
                      </span>
                    </div>

                    <h3 className="mt-1 truncate text-sm font-bold">
                      {campaign.title} {campaign.accent}
                    </h3>

                    <p className="mt-1 truncate text-[10px] text-muted-foreground">
                      {campaign.href}
                    </p>
                  </div>

                  {/* Campaign actions */}
                  <div className="flex gap-1">
                    <button
                      onClick={() =>
                        save(
                          items.map((item) =>
                            item.id === campaign.id
                              ? {
                                  ...item,
                                  active: !item.active,
                                }
                              : item,
                          ),
                        )
                      }
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                      aria-label={
                        campaign.active
                          ? "Hide campaign"
                          : "Show campaign"
                      }
                    >
                      {campaign.active ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      onClick={() => edit(campaign)}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                      aria-label="Edit campaign"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (confirm("Delete this campaign?")) {
                          save(
                            items.filter(
                              (item) => item.id !== campaign.id,
                            ),
                          )
                        }
                      }}
                      className="rounded-lg p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete campaign"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
