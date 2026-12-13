"use client"

import { Badge } from "@/components/ui/badge"
import { DashboardStatCard } from "@/components/shared"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ChartUpIcon,
  DiscountIcon,
  PackageIcon,
  ShoppingBasketIcon,
  UserIcon,
} from "@hugeicons/core-free-icons"

const metrics = [
  {
    label: "Total Revenue",
    value: "$1,250.00",
    helper: "Last 30 days",
    trend: "+12.5%",
    icon: ChartUpIcon,
  },
  {
    label: "Orders",
    value: "428",
    helper: "64 awaiting fulfillment",
    trend: "+8.2%",
    icon: ShoppingBasketIcon,
  },
  {
    label: "Customers",
    value: "1,234",
    helper: "New and returning",
    trend: "+4.1%",
    icon: UserIcon,
  },
  {
    label: "Catalog",
    value: "318",
    helper: "Products and variants",
    trend: "+2.8%",
    icon: PackageIcon,
  },
]

export function SectionCards() {
  return (
    <div className="grid grid-cols-1 gap-3 px-3 sm:grid-cols-2 sm:px-4 md:gap-4 lg:px-6 @5xl/main:grid-cols-4">
      {metrics.map((metric) => (
        <DashboardStatCard
          key={metric.label}
          label={metric.label}
          value={metric.value}
          icon={metric.icon}
          helper={
            <span className="flex items-center justify-between gap-2">
              <span>{metric.helper}</span>
              <Badge variant="outline" className="h-5 gap-1 text-primary">
                <HugeiconsIcon icon={metric.label === "Catalog" ? DiscountIcon : ChartUpIcon} strokeWidth={2} className="size-3" />
                {metric.trend}
              </Badge>
            </span>
          }
        />
      ))}
    </div>
  )
}
