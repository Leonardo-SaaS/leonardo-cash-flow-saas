import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Transaction, Category } from '@/types'

const INITIAL_CATEGORIES: Category[] = [
  { id: '1', name: 'Venda a Crédito', type: 'income' },
  { id: '2', name: 'Venda a Débito', type: 'income' },
  { id: '3', name: 'Venda a Dinheiro', type: 'income' },
  { id: '4', name: 'Salário', type: 'income' },
  { id: '5', name: 'Água', type: 'expense' },
  { id: '6', name: 'Aluguel', type: 'expense' },
  { id: '7', name: 'Energia Elétrica', type: 'expense' },
]

const getMockDate = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString()
const getMockMonthDate = (monthOffset: number, day: number) => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() - monthOffset, day).toISOString()
}

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    type: 'income',
    categoryId: '1',
    amount: 3500.0,
    date: new Date().toISOString(),
    method: 'Crédito',
  },
  {
    id: 't2',
    type: 'expense',
    categoryId: '6',
    amount: 1200.0,
    date: getMockDate(1),
    method: 'Transferência',
  },
  {
    id: 't3',
    type: 'expense',
    categoryId: '7',
    amount: 185.5,
    date: getMockDate(2),
    method: 'Débito',
  },
  {
    id: 't4',
    type: 'income',
    categoryId: '4',
    amount: 5000.0,
    date: getMockMonthDate(0, 5),
    method: 'Transferência',
  },
  {
    id: 't5',
    type: 'expense',
    categoryId: '5',
    amount: 95.0,
    date: getMockMonthDate(0, 15),
    method: 'Débito',
  },
  {
    id: 't6',
    type: 'income',
    categoryId: '2',
    amount: 800.0,
    date: getMockMonthDate(1, 10),
    method: 'Crédito',
  },
  {
    id: 't7',
    type: 'expense',
    categoryId: '6',
    amount: 1200.0,
    date: getMockMonthDate(1, 25),
    method: 'Dinheiro',
  },
  {
    id: 't8',
    type: 'income',
    categoryId: '3',
    amount: 2000.0,
    date: new Date(new Date().getFullYear(), 1, 15).toISOString(),
    method: 'Dinheiro',
  },
  {
    id: 't9',
    type: 'income',
    categoryId: '1',
    amount: 15000.0,
    date: new Date(new Date().getFullYear() - 1, 5, 20).toISOString(),
    method: 'Crédito',
  },
]

interface CashFlowContextType {
  transactions: Transaction[]
  categories: Category[]
  addTransaction: (t: Omit<Transaction, 'id'>) => void
  addCategory: (c: Omit<Category, 'id'>) => void
}

const CashFlowContext = createContext<CashFlowContextType | undefined>(undefined)

export function CashFlowProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS)
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES)

  const addTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    const newTransaction = {
      ...transactionData,
      id: Math.random().toString(36).substr(2, 9),
    }
    setTransactions((prev) => [newTransaction, ...prev])
  }

  const addCategory = (categoryData: Omit<Category, 'id'>) => {
    const newCategory = {
      ...categoryData,
      id: Math.random().toString(36).substr(2, 9),
    }
    setCategories((prev) => [...prev, newCategory])
  }

  return (
    <CashFlowContext.Provider value={{ transactions, categories, addTransaction, addCategory }}>
      {children}
    </CashFlowContext.Provider>
  )
}

export function useCashFlow() {
  const context = useContext(CashFlowContext)
  if (context === undefined) {
    throw new Error('useCashFlow must be used within a CashFlowProvider')
  }
  return context
}
