"use client"

import * as React from "react"
import Image from "next/image"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { useAdminSession } from "@/hooks/use-auth"
import { useLogout } from "@/hooks/use-auth"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Boxes,
  Gift,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboard />,
    },
    {
      title: "Orders",
      url: "/dashboard/orders",
      icon: <ShoppingBag />,
    },
    {
      title: "Products",
      url: "/dashboard/products",
      icon: <Package />,
    },
    {
      title: "Landing Pages",
      url: "/dashboard/landing-pages",
      icon: <Megaphone />,
    },
    {
      title: "Categories",
      url: "/dashboard/categories",
      icon: <Boxes />,
    },
    {
      title: "Customers",
      url: "/dashboard/customers",
      icon: <Users />,
    },
    {
      title: "Coupons",
      url: "/dashboard/coupons",
      icon: <Gift />,
    },
    {
      title: "Banners",
      url: "/dashboard/banners",
      icon: <ImageIcon />,
    },
  ],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useAdminSession()
  const { isMobile } = useSidebar()
  const { mutate: logout, isPending: isLoggingOut } = useLogout()
  const admin = session?.user
  const user = {
    name: admin?.name || "Admin",
    email: admin?.email || "Loading account...",
  }

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="px-4 pb-5 pt-5 md:px-5 md:py-5">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="h-auto gap-3 p-0 hover:bg-transparent data-[slot=sidebar-menu-button]:h-auto! data-[slot=sidebar-menu-button]:p-0!"
              render={<a href="#" />}
            >
              <Image
                src="/images/zinnia-logo.png"
                alt="Zinnia"
                width={44}
                height={44}
                priority
                className="size-9 shrink-0 object-contain md:size-10"
              />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-2xl font-semibold leading-8 tracking-normal text-red-600">
                  Zinnia
                </span>
                {isMobile ? (
                  <span className="text-sm font-medium leading-5 text-muted-foreground">
                    Admin
                  </span>
                ) : null}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="px-3 md:px-2">
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/80 px-4 py-4">
        {isMobile ? (
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => logout()}
            className="flex h-11 items-center gap-3 rounded-md px-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:pointer-events-none disabled:opacity-50"
          >
            <LogOut className="size-5" />
            Logout
          </button>
        ) : (
          <NavUser user={user} />
        )}
      </SidebarFooter>
    </Sidebar>
  )
}
