import type { ComponentProps, ReactNode } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { cn } from "@/lib/utils"

type HugeIcon = ComponentProps<typeof HugeiconsIcon>["icon"]

type DashboardPageProps = {
    children: ReactNode
    className?: string
    wide?: boolean
}

type DashboardPageHeaderProps = {
    title: string
    description?: string
    icon?: HugeIcon
    actions?: ReactNode
    meta?: ReactNode
    className?: string
}

type DashboardStatCardProps = {
    label: string
    value: ReactNode
    icon?: HugeIcon
    helper?: ReactNode
    className?: string
}

export function DashboardPage({ children, className, wide = false }: DashboardPageProps) {
    return (
        <div className={cn(wide ? "dashboard-page-wide" : "dashboard-page", className)}>
            {children}
        </div>
    )
}

export function DashboardPageHeader({
    title,
    description,
    icon,
    actions,
    meta,
    className,
}: DashboardPageHeaderProps) {
    return (
        <div className={cn("dashboard-page-header", className)}>
            <div className="min-w-0 space-y-0.5 min-[360px]:space-y-1">
                <div className="dashboard-title-row">
                    {icon ? (
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md border bg-muted/40 text-primary min-[360px]:size-8">
                            <HugeiconsIcon icon={icon} strokeWidth={2} className="size-3.5 min-[360px]:size-4" />
                        </span>
                    ) : null}
                    <h1 className="dashboard-title">{title}</h1>
                </div>
                {description ? <p className="dashboard-subtitle">{description}</p> : null}
                {meta ? <div className="pt-1 text-xs text-muted-foreground min-[360px]:text-sm">{meta}</div> : null}
            </div>
            {actions ? (
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:justify-end">
                    {actions}
                </div>
            ) : null}
        </div>
    )
}

export function DashboardStatCard({
    label,
    value,
    icon,
    helper,
    className,
}: DashboardStatCardProps) {
    return (
        <div className={cn("dashboard-card", className)}>
            <div className="flex items-center gap-1.5 text-muted-foreground min-[360px]:gap-2">
                {icon ? <HugeiconsIcon icon={icon} strokeWidth={2} className="size-3.5 min-[3600]:size-4" /> : null}
                <span className="text-[11px] font-medium min-[3600]:text-xs">{label}</span>
            </div>
            <div className="mt-1.5 text-xl font-semibold leading-7 tabular-nums text-foreground min-[3600]:mt-2 min-[3600]:text-2xl min-[3600]:leading-8">{value}</div>
            {helper ? <div className="mt-1 text-[11px] leading-4 text-muted-foreground min-[3600]:text-xs">{helper}</div> : null}
        </div>
    )
}
