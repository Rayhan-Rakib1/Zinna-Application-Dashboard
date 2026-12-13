"use client"

import { usePathname } from "next/navigation"
import { LogOut, UserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { useLogout } from "@/hooks/use-auth"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const sectionTitles: Array<[string, string]> = [
  ["/dashboard/landing-pages", "Landing Pages"],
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

export function DashboardMobileNav() {
  const { mutate: logout, isPending: isLoggingOut } = useLogout()
  const pathname = usePathname()
  const title = getSectionTitle(pathname)
  const isProducts = pathname === "/dashboard/products" || pathname.startsWith("/dashboard/products/")
  const isCustomers = pathname === "/dashboard/customers" || pathname.startsWith("/dashboard/customers/")
  const isCoupons = pathname === "/dashboard/coupons" || pathname.startsWith("/dashboard/coupons/")
  const isBanners = pathname === "/dashboard/banners" || pathname.startsWith("/dashboard/banners/")
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-white px-4 py-2 pt-[calc(env(safe-area-inset-top)+0.45rem)] supports-backdrop-filter:backdrop-blur sm:px-8 sm:py-2.5 lg:hidden",
        (isProducts || isCustomers || isCoupons || isBanners) && "border-b-0"
      )}
    >
      <div className="flex h-9 items-center gap-3 sm:h-10 sm:gap-6">
        <h1 className={cn(
          "min-w-0 flex-1 truncate text-xl font-semibold leading-7 tracking-normal text-slate-950 sm:text-2xl sm:leading-8",
          (isCustomers || isCoupons || isBanners) && "text-[1.45rem] leading-8 min-[360px]:text-[1.6rem]"
        )}>
          {title}
        </h1>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-950 shadow-xs transition-colors hover:bg-slate-50 sm:size-10"
                aria-label="Open user menu"
              />
            }
          >
            <UserRound className="size-5 stroke-[2.2] sm:size-6" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className="w-40 rounded-2xl p-1.5">
            <DropdownMenuItem
              disabled={isLoggingOut}
              onClick={() => logout()}
              className="gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 focus:text-red-600"
            >
              <LogOut className="size-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
