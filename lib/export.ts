// Export utilities for expense data
import type { Expense } from "./auth"

export function exportToCSV(expenses: Expense[], filename = "expenses.csv") {
  const headers = ["Date", "Category", "Amount (₹)", "Note"]
  const csvContent = [
    headers.join(","),
    ...expenses.map((expense) =>
      [expense.date, expense.category, expense.amount.toString(), `"${expense.note || ""}"`].join(","),
    ),
  ].join("\n")

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export function exportToJSON(expenses: Expense[], filename = "expenses.json") {
  const jsonContent = JSON.stringify(expenses, null, 2)
  const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export function generateExpenseReport(expenses: Expense[]): string {
  const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const categoryTotals = expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>,
  )

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const currentMonthExpenses = expenses.filter((expense) => {
    const expenseDate = new Date(expense.date)
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear
  })
  const currentMonthTotal = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0)

  return `
EXPENSE REPORT
Generated on: ${new Date().toLocaleDateString("en-IN")}

SUMMARY:
- Total Expenses: ₹${totalAmount.toLocaleString()}
- Total Transactions: ${expenses.length}
- Average per Transaction: ₹${Math.round(totalAmount / expenses.length).toLocaleString()}
- Current Month Total: ₹${currentMonthTotal.toLocaleString()}

CATEGORY BREAKDOWN:
${Object.entries(categoryTotals)
  .sort(([, a], [, b]) => b - a)
  .map(
    ([category, amount]) =>
      `- ${category}: ₹${amount.toLocaleString()} (${((amount / totalAmount) * 100).toFixed(1)}%)`,
  )
  .join("\n")}

RECENT TRANSACTIONS:
${expenses
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  .slice(0, 10)
  .map(
    (expense) =>
      `${expense.date} | ${expense.category} | ₹${expense.amount.toLocaleString()} | ${expense.note || "No note"}`,
  )
  .join("\n")}
  `
}
