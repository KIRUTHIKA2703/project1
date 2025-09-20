"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getCurrentUser, logout, getUserExpenses, type User, type Expense } from "@/lib/auth"
import { ExpenseForm } from "@/components/expense-form"
import { ExpenseList } from "@/components/expense-list"
import { ExpenseChart } from "@/components/expense-chart"
import { MonthlyWarning } from "@/components/monthly-warning"
import { ExpenseFilters } from "@/components/expense-filters"
import { ThemeToggle } from "@/components/theme-toggle"
import { exportToCSV, exportToJSON } from "@/lib/export"
import { LogOut, Plus, BarChart3, List, Settings, UserIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface DashboardProps {
  onLogout: () => void
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [user, setUser] = useState<User | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [activeTab, setActiveTab] = useState<"overview" | "list">("overview")

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      setUser(currentUser)
      loadExpenses(currentUser.mobile)
    }
  }, [])

  const loadExpenses = (mobile: string) => {
    const userExpenses = getUserExpenses(mobile)
    setExpenses(userExpenses)
    setFilteredExpenses(userExpenses)
  }

  const handleLogout = () => {
    logout()
    onLogout()
  }

  const handleExpenseAdded = () => {
    if (user) {
      loadExpenses(user.mobile)
    }
    setShowForm(false)
  }

  const handleExpenseDeleted = () => {
    if (user) {
      loadExpenses(user.mobile)
    }
  }

  const handleExport = () => {
    const timestamp = new Date().toISOString().split("T")[0]

    // Show export options
    const exportFormat = window.confirm("Export as CSV? (Cancel for JSON)")

    if (exportFormat) {
      exportToCSV(filteredExpenses, `expenses-${timestamp}.csv`)
    } else {
      exportToJSON(filteredExpenses, `expenses-${timestamp}.json`)
    }
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  // Calculate current month expenses
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const currentMonthExpenses = expenses
    .filter((expense) => {
      const expenseDate = new Date(expense.date)
      return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
    })
    .reduce((sum, expense) => sum + expense.amount, 0)

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">₹</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">ExpenseTracker</h1>
              <p className="text-sm text-muted-foreground hidden sm:block">Welcome back, {user.name}!</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <UserIcon className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Monthly Warning */}
        <MonthlyWarning currentMonthExpenses={currentMonthExpenses} />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription>Total Expenses</CardDescription>
              <CardTitle className="text-3xl text-primary">₹{totalExpenses.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription>This Month</CardDescription>
              <CardTitle className="text-3xl text-secondary">₹{currentMonthExpenses.toLocaleString()}</CardTitle>
            </CardHeader>
          </Card>
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardDescription>Total Transactions</CardDescription>
              <CardTitle className="text-3xl">{expenses.length}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Filters */}
        <ExpenseFilters expenses={expenses} onFilteredExpenses={setFilteredExpenses} onExport={handleExport} />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 my-6">
          <Button onClick={() => setShowForm(true)} className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
          <div className="flex border rounded-lg">
            <Button
              variant={activeTab === "overview" ? "default" : "ghost"}
              onClick={() => setActiveTab("overview")}
              size="sm"
              className="flex-1 sm:flex-none"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Overview
            </Button>
            <Button
              variant={activeTab === "list" ? "default" : "ghost"}
              onClick={() => setActiveTab("list")}
              size="sm"
              className="flex-1 sm:flex-none"
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
          </div>
        </div>

        {/* Content */}
        {activeTab === "overview" ? (
          <ExpenseChart expenses={filteredExpenses} />
        ) : (
          <ExpenseList expenses={filteredExpenses} userMobile={user.mobile} onExpenseDeleted={handleExpenseDeleted} />
        )}

        {/* Expense Form Modal */}
        {showForm && (
          <ExpenseForm
            userMobile={user.mobile}
            onClose={() => setShowForm(false)}
            onExpenseAdded={handleExpenseAdded}
          />
        )}
      </div>
    </div>
  )
}
