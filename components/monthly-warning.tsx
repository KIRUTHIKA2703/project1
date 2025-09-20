"use client"

import type React from "react"

import { useMemo } from "react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { AlertTriangle, TrendingUp, CheckCircle, XCircle } from "lucide-react"

interface MonthlyWarningProps {
  currentMonthExpenses: number
}

const MONTHLY_LIMIT = 7000

export function MonthlyWarning({ currentMonthExpenses }: MonthlyWarningProps) {
  const warningData = useMemo(() => {
    const percentage = (currentMonthExpenses / MONTHLY_LIMIT) * 100
    const remaining = MONTHLY_LIMIT - currentMonthExpenses

    let status: "safe" | "warning" | "danger" | "exceeded"
    let message: string
    let icon: React.ReactNode
    let alertVariant: "default" | "destructive" = "default"

    if (currentMonthExpenses >= MONTHLY_LIMIT) {
      status = "exceeded"
      message = `You've exceeded your monthly budget by ₹${(currentMonthExpenses - MONTHLY_LIMIT).toLocaleString()}!`
      icon = <XCircle className="h-4 w-4" />
      alertVariant = "destructive"
    } else if (percentage >= 90) {
      status = "danger"
      message = `Critical: Only ₹${remaining.toLocaleString()} left in your monthly budget!`
      icon = <AlertTriangle className="h-4 w-4" />
      alertVariant = "destructive"
    } else if (percentage >= 75) {
      status = "warning"
      message = `Warning: You've used ${percentage.toFixed(0)}% of your monthly budget. ₹${remaining.toLocaleString()} remaining.`
      icon = <AlertTriangle className="h-4 w-4" />
    } else if (percentage >= 50) {
      status = "safe"
      message = `You're halfway through your monthly budget. ₹${remaining.toLocaleString()} remaining.`
      icon = <TrendingUp className="h-4 w-4" />
    } else {
      status = "safe"
      message = `Great! You're well within budget. ₹${remaining.toLocaleString()} remaining this month.`
      icon = <CheckCircle className="h-4 w-4" />
    }

    return {
      status,
      message,
      icon,
      percentage: Math.min(percentage, 100),
      remaining,
      alertVariant,
    }
  }, [currentMonthExpenses])

  const getProgressColor = () => {
    if (warningData.status === "exceeded") return "bg-destructive"
    if (warningData.status === "danger") return "bg-destructive"
    if (warningData.status === "warning") return "bg-yellow-500"
    return "bg-primary"
  }

  const getCardBorderColor = () => {
    if (warningData.status === "exceeded") return "border-destructive"
    if (warningData.status === "danger") return "border-destructive"
    if (warningData.status === "warning") return "border-yellow-500"
    return "border-primary"
  }

  return (
    <div className="space-y-4 mb-6">
      {/* Alert Banner */}
      {(warningData.status === "warning" || warningData.status === "danger" || warningData.status === "exceeded") && (
        <Alert variant={warningData.alertVariant} className="animate-pulse">
          {warningData.icon}
          <AlertDescription className="font-medium">{warningData.message}</AlertDescription>
        </Alert>
      )}

      {/* Budget Progress Card */}
      <Card className={`border-2 ${getCardBorderColor()}`}>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Monthly Budget Tracker</h3>
                <p className="text-sm text-muted-foreground">
                  {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">₹{currentMonthExpenses.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">of ₹{MONTHLY_LIMIT.toLocaleString()}</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span className="font-medium">{warningData.percentage.toFixed(1)}%</span>
              </div>
              <div className="relative">
                <Progress value={warningData.percentage} className="h-3" />
                <div
                  className={`absolute top-0 left-0 h-3 rounded-full transition-all duration-500 ${getProgressColor()}`}
                  style={{ width: `${Math.min(warningData.percentage, 100)}%` }}
                />
              </div>
            </div>

            {/* Status Message */}
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              {warningData.icon}
              <span className="text-sm font-medium">{warningData.message}</span>
            </div>

            {/* Budget Breakdown */}
            <div className="grid grid-cols-3 gap-4 pt-2 border-t">
              <div className="text-center">
                <div className="text-lg font-semibold text-primary">₹{currentMonthExpenses.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Spent</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold text-secondary">
                  ₹{Math.max(0, warningData.remaining).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">Remaining</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-semibold">₹{MONTHLY_LIMIT.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Budget</div>
              </div>
            </div>

            {/* Daily Average */}
            <div className="text-center p-2 bg-card rounded-lg border">
              <div className="text-sm text-muted-foreground">Daily Average</div>
              <div className="font-semibold">
                ₹{Math.round(currentMonthExpenses / new Date().getDate()).toLocaleString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
