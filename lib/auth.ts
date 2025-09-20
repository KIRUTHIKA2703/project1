// Authentication utilities for mobile number based login
export interface User {
  mobile: string
  name: string
  joinedAt: string
}

export interface UserData {
  user: User
  expenses: Expense[]
}

export interface Expense {
  id: string
  date: string
  amount: number
  category: "Food" | "Transport" | "Groceries" | "Bills" | "Other"
  note?: string
  createdAt: string
}

// Get current authenticated user
export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null

  const userData = localStorage.getItem("currentUser")
  return userData ? JSON.parse(userData) : null
}

// Login with mobile number
export function loginWithMobile(mobile: string): boolean {
  if (!mobile || mobile.length !== 10) return false

  // Check if user exists
  const existingUserData = localStorage.getItem(`user_${mobile}`)

  if (existingUserData) {
    const userData: UserData = JSON.parse(existingUserData)
    localStorage.setItem("currentUser", JSON.stringify(userData.user))
    return true
  }

  return false // User doesn't exist, need to register
}

// Register new user with mobile and name
export function registerUser(mobile: string, name: string): boolean {
  if (!mobile || !name || mobile.length !== 10) return false

  const user: User = {
    mobile,
    name: name.trim(),
    joinedAt: new Date().toISOString(),
  }

  const userData: UserData = {
    user,
    expenses: [],
  }

  // Store user data
  localStorage.setItem(`user_${mobile}`, JSON.stringify(userData))
  localStorage.setItem("currentUser", JSON.stringify(user))

  return true
}

// Logout current user
export function logout(): void {
  localStorage.removeItem("currentUser")
}

// Get user's expenses
export function getUserExpenses(mobile: string): Expense[] {
  const userData = localStorage.getItem(`user_${mobile}`)
  if (!userData) return []

  const parsedData: UserData = JSON.parse(userData)
  return parsedData.expenses || []
}

// Add expense for user
export function addExpense(mobile: string, expense: Omit<Expense, "id" | "createdAt">): boolean {
  const userData = localStorage.getItem(`user_${mobile}`)
  if (!userData) return false

  const parsedData: UserData = JSON.parse(userData)
  const newExpense: Expense = {
    ...expense,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }

  parsedData.expenses.push(newExpense)
  localStorage.setItem(`user_${mobile}`, JSON.stringify(parsedData))

  return true
}

// Delete expense
export function deleteExpense(mobile: string, expenseId: string): boolean {
  const userData = localStorage.getItem(`user_${mobile}`)
  if (!userData) return false

  const parsedData: UserData = JSON.parse(userData)
  parsedData.expenses = parsedData.expenses.filter((exp) => exp.id !== expenseId)
  localStorage.setItem(`user_${mobile}`, JSON.stringify(parsedData))

  return true
}
