"use client"

export async function refreshAuthSession() {
  const renew = () => fetch("/api/auth/refresh", { method: "POST" })
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("kcapz-auth-refresh", renew)
  }
  return renew()
}
