import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function isBareRemoteUrl(value: string) {
  return /^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(value)
}

export function getImageUrl(imagePath: string | undefined | null): string {
  if (!imagePath) return "/placeholder-product.svg"

  const normalizedImagePath = imagePath.trim()

  if (
    normalizedImagePath.startsWith("http://") ||
    normalizedImagePath.startsWith("https://") ||
    normalizedImagePath.startsWith("blob:") ||
    normalizedImagePath.startsWith("data:")
  ) {
    return normalizedImagePath
  }

  if (isBareRemoteUrl(normalizedImagePath)) {
    return `https://${normalizedImagePath.replace(/^\/+/, "")}`
  }

  if (normalizedImagePath.startsWith("/") && !normalizedImagePath.startsWith("/uploads")) {
    return normalizedImagePath
  }

  const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/$/, "")
  if (r2PublicUrl) {
    return `${r2PublicUrl}/${normalizedImagePath.replace(/^\/+/, "")}`
  }

  const serverUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1")
    .replace(/\/api\/v1\/?$/, "")
    .replace(/\/$/, "")

  if (normalizedImagePath.startsWith("/uploads")) {
    return `${serverUrl}${normalizedImagePath}`
  }

  return `${serverUrl}/${normalizedImagePath.replace(/^\/+/, "")}`
}
