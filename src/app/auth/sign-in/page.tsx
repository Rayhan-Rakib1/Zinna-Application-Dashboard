import { LoginForm } from "@/components/login-form"

export default function SignInPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
      <div className="w-full max-w-[560px]">
        <LoginForm />
      </div>
    </div>
  )
}
