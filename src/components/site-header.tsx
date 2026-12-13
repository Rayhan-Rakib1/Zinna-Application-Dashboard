"use client"

import { usePathname } from "next/navigation"

const sectionTitles: Array<[string, string]> = [
  ["/dashboard/categories", "Categories"],
  ["/dashboard/products", "Products"],
  ["/dashboard/orders", "Orders"],
  ["/dashboard/customers", "Customers"],
  ["/dashboard/variants", "Variants"],
  ["/dashboard/coupons", "Coupons"],
  ["/dashboard/banners", "Banners"],
  ["/dashboard", "Overview"],
]

function getSectionTitle(pathname: string) {
  return sectionTitles.find(([href]) => pathname.startsWith(href))?.[1] || "Dashboard"
}

export function SiteHeader() {
  const pathname = usePathname()
  const title = getSectionTitle(pathname)

  return (
    <header className="sticky top-0 z-30 hidden h-(--header-height) min-w-0 shrink-0 items-center border-b bg-background/95 transition-[width,height] ease-linear supports-backdrop-filter:backdrop-blur lg:flex">
      <div className="flex min-w-0 w-full items-center px-6">
        <h1 className="truncate text-2xl font-semibold leading-8 tracking-normal text-foreground">
          {title}
        </h1>
      </div>
    </header>
  )
}
