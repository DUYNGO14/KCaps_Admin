import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-20 sm:px-8">
      <div className="w-full max-w-5xl">
        <LoginForm />
      </div>
    </main>
  )
}
