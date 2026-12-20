
import { notFound } from "next/navigation"
import ReactRouterStoreClient from "@/components/shopping-experience/react-router-store-client"

export const metadata = {
  title: "Shopping Experience Lab",
  description:
    "A separately navigable React Router shopping experience powered by MegaKart mock catalog data.",
}

type ShoppingExperiencePageProps = {
  params: Promise<{
    path?: string[]
  }>
}

export default async function ShoppingExperiencePage({
  params,
}: ShoppingExperiencePageProps) {
  const { path = [] } = await params

  const isValidRoute =
    path.length === 0 ||
    (path.length === 1 && path[0] === "compare") ||
    (path.length === 2 &&
      (path[0] === "category" || path[0] === "product"))

  if (!isValidRoute) {
    notFound()
  }

  return <ReactRouterStoreClient />
}
