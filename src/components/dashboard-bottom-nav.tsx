"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import {
  Boxes,
  Image,
  LayoutDashboard,
  Megaphone,
  MoreHorizontal,
  Package,
  Plus,
  Shapes,
  ShoppingBag,
  Tags,
  type LucideIcon,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MobilePagination, type MobilePaginationProps } from "@/components/shared/MobilePagination"

export type DashboardMobilePagination = MobilePaginationProps

export type DashboardMobileCreateAction = {
  label: string
  onClick: () => void
}

export type DashboardBottomNavProps = {
  pagination?: DashboardMobilePagination
  createAction?: DashboardMobileCreateAction
}

type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  exact?: boolean
}

const primaryNavItems: DashboardNavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    title: "Orders",
    href: "/dashboard/orders",
    icon: ShoppingBag,
  },
  {
    title: "Products",
    href: "/dashboard/products",
    icon: Package,
  },
]

const defaultFourthNavItem: DashboardNavItem = {
  title: "Customers",
  href: "/dashboard/customers",
  icon: Users,
}

const customerFourthNavItem: DashboardNavItem = {
  title: "Customers",
  href: "/dashboard/customers",
  icon: Users,
}

const moreItems: DashboardNavItem[] = [
  {
    title: "Categories",
    href: "/dashboard/categories",
    icon: Boxes,
  },
  {
    title: "Coupons",
    href: "/dashboard/coupons",
    icon: Tags,
  },
  {
    title: "Banners",
    href: "/dashboard/banners",
    icon: Image,
  },
  {
    title: "Landing Pages",
    href: "/dashboard/landing-pages",
    icon: Megaphone,
  },
  {
    title: "Variants",
    href: "/dashboard/variants",
    icon: Shapes,
  },
]

const dropdownMoreItems: DashboardNavItem[] = [
  {
    title: "Customers",
    href: "/dashboard/customers",
    icon: Users,
  },
  ...moreItems,
]

export function DashboardBottomNav({ pagination, createAction }: DashboardBottomNavProps) {
  const pathname = usePathname()
  const [isAtPageBottom, setIsAtPageBottom] = useState(false)
  const isCustomersList = pathname === "/dashboard/customers" || pathname.startsWith("/dashboard/customers/")
  const isCouponsList = pathname === "/dashboard/coupons" || pathname.startsWith("/dashboard/coupons/")
  const activeMoreItem = moreItems.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
  const fourthNavItem = activeMoreItem || (isCustomersList ? customerFourthNavItem : defaultFourthNavItem)
  const visibleNavItems = [...primaryNavItems, fourthNavItem]
  const displayMoreActive = false
  const useCompactLabels = isCustomersList || isCouponsList || Boolean(activeMoreItem)
  const showPagination = Boolean(pagination && isAtPageBottom)

  useEffect(() => {
    const updateIsAtPageBottom = () => {
      const documentElement = document.documentElement
      const maxScrollY = Math.max(0, documentElement.scrollHeight - window.innerHeight)
      setIsAtPageBottom(window.scrollY >= maxScrollY - 2)
    }

    updateIsAtPageBottom()
    window.addEventListener("scroll", updateIsAtPageBottom, { passive: true })
    window.addEventListener("resize", updateIsAtPageBottom)

    return () => {
      window.removeEventListener("scroll", updateIsAtPageBottom)
      window.removeEventListener("resize", updateIsAtPageBottom)
    }
  }, [pathname, pagination?.currentPage, pagination?.totalPages])

  return (
    <nav
      aria-label="Dashboard mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      {showPagination && pagination ? (
        <MobilePagination
          {...pagination}
          className="mb-2 bg-white/85 px-2 py-1.5 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-xl"
        />
      ) : null}

      {createAction ? (
        <div className="mb-2 flex justify-center px-3">
          <button
            type="button"
            onClick={createAction.onClick}
            className="flex h-11 min-w-0 items-center justify-center gap-2 rounded-full bg-[#030a2f] px-5 text-sm font-semibold text-white shadow-[0_12px_26px_rgba(3,10,47,0.22)] transition-transform active:scale-[0.98]"
          >
            <Plus className="size-4" />
            <span className="truncate">{createAction.label}</span>
          </button>
        </div>
      ) : null}

      <div className="w-full overflow-hidden border-t border-slate-200/80 bg-white/96 px-2 pb-[calc(env(safe-area-inset-bottom)+0.35rem)] pt-1.5 shadow-[0_-10px_30px_rgba(15,23,42,0.12)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/88">
        {createAction ? (
          <span className="sr-only">{createAction.label}</span>
        ) : null}

        <div className="grid min-h-16 grid-cols-5 items-center gap-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 font-medium leading-none text-slate-600 transition-all duration-200",
                  useCompactLabels ? "text-[9px] min-[360px]:text-[10px]" : "text-[10px]",
                  "hover:bg-slate-100 hover:text-slate-950 active:scale-[0.97]",
                  isActive && "text-blue-600"
                )}
              >
                <Icon className={cn("size-5 stroke-[2.05] transition-transform duration-200 group-hover:-translate-y-0.5", isActive && "text-blue-600")} />
                <span className={cn("max-w-full", useCompactLabels ? "text-center leading-3" : "truncate")}>{item.title}</span>
              </Link>
            )
          })}

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "group relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[10px] font-medium leading-none text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-950 active:scale-[0.97]",
                    displayMoreActive && "min-h-[3.75rem] bg-[#030a2f] text-white shadow-[0_14px_30px_rgba(3,10,47,0.24)]"
                  )}
                  aria-current={displayMoreActive ? "page" : undefined}
                />
              }
            >
              <MoreHorizontal className="size-5 stroke-[2.1]" />
              <span className="max-w-full truncate">More</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" sideOffset={12} className="w-44 rounded-2xl p-1.5">
              {dropdownMoreItems.map((item) => {
                const Icon = item.icon
                return (
                  <DropdownMenuItem key={item.title} render={<Link href={item.href} />} className="gap-2 rounded-xl px-2.5 py-2">
                    <Icon className="size-4" />
                    {item.title}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}
