'use client';

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { useState, FormEvent } from "react"
import { useLoginAdmin } from "@/hooks/use-auth"
import Image from "next/image"
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const { mutate: login, isPending } = useLoginAdmin()

  const validateForm = () => {
    const newErrors: typeof errors = {}

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!password || password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    login({ email, password })
  }

  return (
    <div
      className={cn(
        "w-full rounded-xl border border-border bg-card px-5 py-5 shadow-[0_12px_34px_rgba(0,0,0,0.08)] sm:px-7 sm:py-6 md:px-8",
        className
      )}
      {...props}
    >
      <div className="mx-auto flex w-full max-w-[440px] flex-col items-center">
        <Image
          src="/images/zinnia-logo.png"
          alt="Zinnia"
          width={104}
          height={104}
          priority
          className="size-20 object-contain sm:size-24"
        />

        <p className="mt-1 text-center text-xs font-medium uppercase leading-4 tracking-normal text-muted-foreground">
          Admin Panel
        </p>
        <h1 className="mt-2 text-center text-2xl font-semibold leading-7 tracking-normal text-foreground sm:text-[28px] sm:leading-8">
          Login to your account
        </h1>
        <p className="mt-2 text-center text-sm leading-5 text-muted-foreground">
          Enter your credentials to access the dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex w-full flex-col gap-4">
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-semibold leading-5 text-foreground">
              Email address <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (errors.email) setErrors({ ...errors, email: undefined })
                }}
                disabled={isPending}
                aria-invalid={!!errors.email}
                required
                className="h-10 rounded-md border-border bg-background pl-10 pr-3 text-sm shadow-none placeholder:text-muted-foreground/65 focus-visible:ring-ring/15 sm:h-11"
              />
            </div>
            {errors.email && (
              <p className="text-xs leading-4 text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-semibold leading-5 text-foreground">
              Password <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors({ ...errors, password: undefined })
                }}
                disabled={isPending}
                aria-invalid={!!errors.password}
                required
                className="h-10 rounded-md border-border bg-background pl-10 pr-10 text-sm shadow-none placeholder:text-muted-foreground/65 focus-visible:ring-ring/15 sm:h-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2.5 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs leading-4 text-destructive">
                {errors.password}
              </p>
            )}
          </div>

          <label className="flex w-fit items-center gap-2 text-sm leading-5 text-muted-foreground">
            <Checkbox
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
              disabled={isPending}
              className="size-4 rounded border-border data-checked:border-green-600 data-checked:bg-green-600 data-checked:text-white"
            />
            Remember me
          </label>

          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-full rounded-md bg-black text-sm font-semibold text-white shadow-[0_6px_14px_rgba(0,0,0,0.14)] hover:bg-black/90 sm:h-11"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </Button>
        </form>

        <div className="mt-5 flex w-full items-center gap-3 text-muted-foreground">
          <div className="h-px flex-1 bg-border" />
          <div className="flex shrink-0 items-center gap-2 text-xs leading-4 sm:text-sm sm:leading-5">
            <ShieldCheck className="size-4 text-green-600" />
            <span>Secure admin access</span>
          </div>
          <div className="h-px flex-1 bg-border" />
        </div>
      </div>
    </div>
  )
}
