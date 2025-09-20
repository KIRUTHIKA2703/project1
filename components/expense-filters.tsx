"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Search, Filter, X, Download } from "lucide-react"
import type { Expense } from "@/lib/auth"

interface ExpenseFiltersProps {
  expenses: Expense[]
  onFilteredExpenses: (filtered: Expense[]) => void
  onExport: () => void
}

export function ExpenseFilters({ expenses, onFilteredExpenses, onExport }: ExpenseFiltersProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [dateRange, setDateRange] = useState<string>("all")
  const [amountRange, setAmountRange] = useState<string>("all")
  const [showFilters, setShowFilters] = useState(false)

  const applyFilters = () => {
    let filtered = [...expenses]

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (expense) =>
          expense.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          expense.category.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Category filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((expense) => expense.category === categoryFilter)
    }

    // Date range filter
    if (dateRange !== "all") {
      const now = new Date()
      const startDate = new Date()

      switch (dateRange) {
        case "today":
          startDate.setHours(0, 0, 0, 0)
          break
        case "week":
          startDate.setDate(now.getDate() - 7)
          break
        case "month":
          startDate.setMonth(now.getMonth() - 1)
          break
        case "quarter":
          startDate.setMonth(now.getMonth() - 3)
          break
      }

      filtered = filtered.filter((expense) => new Date(expense.date) >= startDate)
    }

    // Amount range filter
    if (amountRange !== "all") {
      switch (amountRange) {
        case "low":
          filtered = filtered.filter((expense) => expense.amount < 500)
          break
        case "medium":
          filtered = filtered.filter((expense) => expense.amount >= 500 && expense.amount < 2000)
          break
        case "high":
          filtered = filtered.filter((expense) => expense.amount >= 2000)
          break
      }
    }

    onFilteredExpenses(filtered)
  }

  const clearFilters = () => {
    setSearchTerm("")
    setCategoryFilter("all")
    setDateRange("all")
    setAmountRange("all")
    onFilteredExpenses(expenses)
  }

  const hasActiveFilters = searchTerm || categoryFilter !== "all" || dateRange !== "all" || amountRange !== "all"

  // Apply filters whenever any filter changes
  React.useEffect(() => {
    applyFilters()
  }, [searchTerm, categoryFilter, dateRange, amountRange, expenses])

  return (
    <div className="space-y-4">
      {/* Search and Toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className={hasActiveFilters ? "border-primary text-primary" : ""}
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
        </Button>
        <Button variant="outline" onClick={onExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Food">Food & Dining</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Groceries">Groceries</SelectItem>
                    <SelectItem value="Bills">Bills & Utilities</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">Last 7 Days</SelectItem>
                    <SelectItem value="month">Last Month</SelectItem>
                    <SelectItem value="quarter">Last 3 Months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Amount Range</Label>
                <Select value={amountRange} onValueChange={setAmountRange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Amounts</SelectItem>
                    <SelectItem value="low">Under ₹500</SelectItem>
                    <SelectItem value="medium">₹500 - ₹2,000</SelectItem>
                    <SelectItem value="high">Above ₹2,000</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-between items-center mt-4 pt-4 border-t">
                <span className="text-sm text-muted-foreground">{expenses.length} expenses found</span>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Clear Filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
