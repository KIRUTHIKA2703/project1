"use client"

import { useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Expense } from "@/lib/auth"
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts"
import { TrendingUp, PieChartIcon, BarChart3, Calendar } from "lucide-react"

interface ExpenseChartProps {
  expenses: Expense[]
}

const categoryColors = {
  Food: "#f59e0b",
  Transport: "#3b82f6",
  Groceries: "#10b981",
  Bills: "#8b5cf6",
  Other: "#6b7280",
}

const categoryIcons = {
  Food: "🍽️",
  Transport: "🚗",
  Groceries: "🛒",
  Bills: "💡",
  Other: "📦",
}

export function ExpenseChart({ expenses }: ExpenseChartProps) {
  const chartData = useMemo(() => {
    // Category-wise data
    const categoryData = expenses.reduce(
      (acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const pieData = Object.entries(categoryData).map(([category, amount]) => ({
      name: category,
      value: amount,
      color: categoryColors[category as keyof typeof categoryColors],
      icon: categoryIcons[category as keyof typeof categoryIcons],
    }))

    // Monthly trend data (last 6 months)
    const monthlyData = expenses.reduce(
      (acc, expense) => {
        const date = new Date(expense.date)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
        acc[monthKey] = (acc[monthKey] || 0) + expense.amount
        return acc
      },
      {} as Record<string, number>,
    )

    const last6Months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
      const monthName = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
      last6Months.push({
        month: monthName,
        amount: monthlyData[monthKey] || 0,
      })
    }

    // Daily spending for current month
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()
    const currentMonthExpenses = expenses.filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
    })

    const dailyData = currentMonthExpenses.reduce(
      (acc, expense) => {
        const day = new Date(expense.date).getDate()
        acc[day] = (acc[day] || 0) + expense.amount
        return acc
      },
      {} as Record<number, number>,
    )

    const dailyChartData = Array.from({ length: 31 }, (_, i) => ({
      day: i + 1,
      amount: dailyData[i + 1] || 0,
    })).filter((item) => item.day <= new Date(currentYear, currentMonth + 1, 0).getDate())

    return { pieData, monthlyData: last6Months, dailyData: dailyChartData }
  }, [expenses])

  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <PieChartIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl mb-2">No data to visualize</CardTitle>
          <CardDescription className="text-center">
            Add some expenses to see beautiful charts and insights
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              Category Breakdown
            </CardTitle>
            <CardDescription>Your spending by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {chartData.pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-sm">
                    {item.icon} {item.name}
                  </span>
                  <Badge variant="outline" className="ml-auto text-xs">
                    ₹{item.value.toLocaleString()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Category Comparison
            </CardTitle>
            <CardDescription>Compare spending across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.pieData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-45} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {chartData.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Monthly Spending Trend
          </CardTitle>
          <CardDescription>Your spending pattern over the last 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#d97706"
                  strokeWidth={3}
                  dot={{ fill: "#d97706", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Daily Spending (Current Month) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Daily Spending This Month
          </CardTitle>
          <CardDescription>
            Your daily spending pattern for {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.dailyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} tickFormatter={(value) => `${value}`} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `₹${value}`} />
                <Tooltip
                  formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]}
                  labelFormatter={(label) => `Day ${label}`}
                />
                <Bar dataKey="amount" fill="#ec4899" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-primary">₹{(totalAmount / expenses.length).toFixed(0)}</div>
            <p className="text-sm text-muted-foreground">Average per transaction</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-secondary">
              {chartData.pieData.length > 0
                ? chartData.pieData.reduce((max, item) => (item.value > max.value ? item : max)).name
                : "N/A"}
            </div>
            <p className="text-sm text-muted-foreground">Top spending category</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              ₹{Math.max(...chartData.monthlyData.map((m) => m.amount)).toLocaleString()}
            </div>
            <p className="text-sm text-muted-foreground">Highest monthly spend</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
