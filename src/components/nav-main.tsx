"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: React.ReactNode
  }[]
}) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup className="p-0">
      <SidebarGroupContent className="flex flex-col">
        <SidebarMenu className="gap-1">
          {items.map((item) => {
            const active = item.url !== "#" && item.url.startsWith("/")
              ? item.url === "/dashboard"
                ? pathname === item.url
                : pathname === item.url || pathname.startsWith(`${item.url}/`)
              : false

            return (
              <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={item.title}
                isActive={active}
                className={cn(
                  "h-11 gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground data-active:bg-green-50 data-active:text-green-600 hover:bg-muted/60 hover:text-foreground",
                  isMobile && "h-12 text-base"
                )}
                render={
                  <Link
                    href={item.url}
                    className="w-full"
                    onClick={() => {
                      if (isMobile) setOpenMobile(false)
                    }}
                  />
                }
              >
                <span className="flex size-5 items-center justify-center [&_svg]:size-5">
                  {item.icon}
                </span>
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
