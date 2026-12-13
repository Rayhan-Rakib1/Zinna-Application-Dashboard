import { HugeiconsIcon } from "@hugeicons/react"
import { Loading03Icon } from "@hugeicons/core-free-icons"

interface LoadingStateProps {
    message?: string
    className?: string
}

export function LoadingState({ message = "Loading...", className = "" }: LoadingStateProps) {
    return (
        <div className={`flex min-h-64 items-center justify-center p-6 sm:min-h-80 ${className}`}>
            <div className="flex flex-col items-center gap-3">
                <HugeiconsIcon icon={Loading03Icon} strokeWidth={2} className="size-7 animate-spin text-primary" />
                {message && <p className="text-sm text-muted-foreground">{message}</p>}
            </div>
        </div>
    )
}
