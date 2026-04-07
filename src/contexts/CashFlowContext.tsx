import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Transaction, Category, TransactionType } from '@/types'

const INITIAL_CATEGORIES: Category[] = [
  { id: '1', name: 'Venda a Crédito', type: 'income' },
  { id: '2', name: 'Venda a Débito', type: 'income' },
  { id: '3', name: 'Venda a Dinheiro', type: 'income' },
  { id: '4', name: 'Salário', type: 'income' },
  { id: '5', name: 'Água', type: 'expense' },
  { id: '6', name: 'Aluguel', type: 'expense' },
  { id: '7', name: 'Energia Elétrica', type: 'expense' },
]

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
    date: new Date(Date.now() - 86400000).toISOString(),
    method: 'Transferência',
  },
  {
    id: 't3',
    type: 'expense',
    categoryId: '7',
    amount: 185.5,
    date: new Date(Date.now() - 172800000).toISOString(),
    method: 'Débito',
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
