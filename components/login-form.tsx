"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { loginWithMobile, registerUser } from "@/lib/auth"

interface LoginFormProps {
  onLogin: () => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [mobile, setMobile] = useState("")
  const [name, setName] = useState("")
  const [step, setStep] = useState<"mobile" | "name">("mobile")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleMobileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Validate mobile number
    if (!/^\d{10}$/.test(mobile)) {
      setError("Please enter a valid 10-digit mobile number")
      setLoading(false)
      return
    }

    // Try to login existing user
    const loginSuccess = loginWithMobile(mobile)

    if (loginSuccess) {
      onLogin()
    } else {
      // New user, ask for name
      setStep("name")
    }

    setLoading(false)
  }

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (!name.trim()) {
      setError("Please enter your name")
      setLoading(false)
      return
    }

    const registerSuccess = registerUser(mobile, name)

    if (registerSuccess) {
      onLogin()
    } else {
      setError("Registration failed. Please try again.")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary flex items-center justify-center">
            <span className="text-2xl">₹</span>
          </div>
          <CardTitle className="text-2xl font-bold">ExpenseTracker</CardTitle>
          <CardDescription>
            {step === "mobile" ? "Enter your mobile number to continue" : "Welcome! Please tell us your name"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "mobile" ? (
            <form onSubmit={handleMobileSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  className="text-lg"
                  maxLength={10}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading || mobile.length !== 10}>
                {loading ? "Please wait..." : "Continue"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleNameSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-lg"
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStep("mobile")} className="flex-1">
                  Back
                </Button>
                <Button type="submit" className="flex-1" disabled={loading || !name.trim()}>
                  {loading ? "Creating..." : "Get Started"}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
