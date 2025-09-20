"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { deleteExpense, type Expense } from "@/lib/auth"
import { Trash2, Calendar, FileText, IndianRupee } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface ExpenseListProps {
  expenses: Expense[]
  userMobile: string
  onExpenseDeleted: () => void
}

const categoryColors = {
  Food: "bg-orange-100 text-orange-800 border-orange-200",
  Transport: "bg-blue-100 text-blue-800 border-blue-200",
  Groceries: "bg-green-100 text-green-800 border-green-200",
  Bills: "bg-purple-100 text-purple-800 border-purple-200",
  Other: "bg-gray-100 text-gray-800 border-gray-200",
}

const categoryIcons = {
  Food: "🍽️",
  Transport: "🚗",
  Groceries: "🛒",
  Bills: "💡",
  Other: "📦",
}

export function ExpenseList({ expenses, userMobile, onExpenseDeleted }: ExpenseListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (expenseId: string) => {
    setDeletingId(expenseId)
    const success = deleteExpense(userMobile, expenseId)

    if (success) {
      onExpenseDeleted()
    }

    setDeletingId(null)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <IndianRupee className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl mb-2">No expenses yet</CardTitle>
          <CardDescription className="text-center">
            Start tracking your expenses by adding your first transaction
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Recent Expenses</h2>
        <Badge variant="secondary">{expenses.length} transactions</Badge>
      </div>

      <div className="space-y-3">
        {sortedExpenses.map((expense) => (
          <Card key={expense.id} className="transition-all hover:shadow-md">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className="text-2xl">{categoryIcons[expense.category]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className={categoryColors[expense.category]}>
                        {expense.category}
                      </Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(expense.date)}
                      </div>
                    </div>

                    {expense.note && (
                      <div className="flex items-start gap-1 text-sm text-muted-foreground mt-1">
                        <FileText className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        <span className="break-words">{expense.note}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <div className="text-right">
                    <div className="font-semibold text-lg">₹{expense.amount.toLocaleString()}</div>
                  </div>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={deletingId === expense.id}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Expense</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete this expense of ₹{expense.amount.toLocaleString()}? This
                          action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(expense.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
