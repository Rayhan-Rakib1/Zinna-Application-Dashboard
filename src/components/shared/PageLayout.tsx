"use client"

import type { CSSProperties, ReactNode } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { DashboardBottomNav, type DashboardBottomNavProps } from "@/components/dashboard-bottom-nav"
import { DashboardMobileNav } from "@/components/dashboard-mobile-nav"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

interface PageLayoutProps {
    children: ReactNode
    mobileBottomNav?: Pick<DashboardBottomNavProps, "pagination" | "createAction">
}

export function PageLayout({ children, mobileBottomNav }: PageLayoutProps) {
    const hasMobilePagination = Boolean(mobileBottomNav?.pagination)
    const hasMobileCreateAction = Boolean(mobileBottomNav?.createAction)

    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                } as CSSProperties
            }
        >
            <AppSidebar variant="inset" />
            <SidebarInset
                className={cn(
                    "min-w-0 overflow-x-clip sm:m-2 sm:overflow-hidden sm:rounded-xl sm:shadow-sm lg:pb-0",
                    hasMobilePagination && hasMobileCreateAction && "pb-[calc(env(safe-area-inset-bottom)+11.25rem)]",
                    hasMobilePagination && !hasMobileCreateAction && "pb-[calc(env(safe-area-inset-bottom)+8.25rem)]",
                    !hasMobilePagination && hasMobileCreateAction && "pb-[calc(env(safe-area-inset-bottom)+7.25rem)]",
                    !hasMobilePagination && !hasMobileCreateAction && "pb-[calc(env(safe-area-inset-bottom)+5.25rem)]"
                )}
            >
                <SiteHeader />
                <DashboardMobileNav />
                {children}
                <DashboardBottomNav
                    pagination={mobileBottomNav?.pagination}
                    createAction={mobileBottomNav?.createAction}
                />
            </SidebarInset>
        </SidebarProvider>
    )
}
