"use client"

import { ArrowLeft, ArrowRight } from "lucide-react"
import { cn } from "@/lib/utils"

export type MobilePaginationProps = {
  currentPage: number
  totalPages: number
  disabled?: boolean
  onPageChange: (page: number) => void
  className?: string
}

export function getMobilePaginationPages(currentPage: number, totalPages: number) {
  const safeTotal = Math.max(1, totalPages)
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal)
  const start = Math.min(Math.max(1, safeCurrent - 1), Math.max(1, safeTotal - 3))

  return Array.from({ length: Math.min(4, safeTotal) }, (_, index) => start + index).filter((page) => page <= safeTotal)
}

export function MobilePagination({
  currentPage,
  totalPages,
  disabled,
  onPageChange,
  className,
}: MobilePaginationProps) {
  const safeTotal = Math.max(1, totalPages)
  const safeCurrent = Math.min(Math.max(1, currentPage), safeTotal)
  const pages = getMobilePaginationPages(safeCurrent, safeTotal)

  return (
    <div
      className={cn("flex min-w-0 items-center justify-center gap-2", className)}
      aria-label="Pagination"
    >
      <button
        type="button"
        disabled={disabled || safeCurrent <= 1}
        onClick={() => onPageChange(Math.max(1, safeCurrent - 1))}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-950 shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition active:scale-[0.97] disabled:opacity-45"
        aria-label="Previous page"
      >
        <ArrowLeft className="size-5 stroke-[2.3]" />
      </button>

      {pages.map((page) => {
        const isActive = page === safeCurrent

        return (
          <button
            key={page}
            type="button"
            disabled={disabled}
            onClick={() => onPageChange(page)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-950 shadow-[0_8px_20px_rgba(15,23,42,0.04)] transition active:scale-[0.97] disabled:opacity-55",
              isActive &&
                "border-[#030a2f] bg-[#030a2f] text-white shadow-[0_14px_28px_rgba(3,10,47,0.24)]"
            )}
          >
            {page}
          </button>
        )
      })}

      <button
        type="button"
        disabled={disabled || safeCurrent >= safeTotal}
        onClick={() => onPageChange(Math.min(safeTotal, safeCurrent + 1))}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-950 shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition active:scale-[0.97] disabled:opacity-45"
        aria-label="Next page"
      >
        <ArrowRight className="size-5 stroke-[2.3]" />
      </button>
    </div>
  )
}
