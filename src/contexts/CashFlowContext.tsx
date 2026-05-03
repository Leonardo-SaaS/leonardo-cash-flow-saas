import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from 'react'
import { Transaction, Category } from '@/types'
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/services/categories'
import { getTransactions, createTransaction } from '@/services/transactions'
import { useRealtime } from '@/hooks/use-realtime'

interface CashFlowContextType {
  transactions: Transaction[]
  categories: Category[]
  addTransaction: (t: Omit<Transaction, 'id' | 'created' | 'updated'>) => Promise<Transaction>
  addCategory: (c: Omit<Category, 'id' | 'created' | 'updated'>) => Promise<Category>
  updateCategory: (id: string, data: Partial<Category>) => Promise<Category>
  deleteCategory: (id: string) => Promise<boolean>
}

const CashFlowContext = createContext<CashFlowContextType | undefined>(undefined)

export function CashFlowProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const loadData = useCallback(async () => {
    try {
      const [cats, trans] = await Promise.all([getCategories(), getTransactions()])
      setCategories(cats)
      setTransactions(trans)
    } catch (e) {
      console.error('Failed to load data', e)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useRealtime('categories', () => loadData())
  useRealtime('transactions', () => loadData())

  const addTransaction = async (
    transactionData: Omit<Transaction, 'id' | 'created' | 'updated'>,
  ) => {
    const newTransaction = await createTransaction(transactionData)
    return newTransaction
  }

  const addCategory = async (categoryData: Omit<Category, 'id' | 'created' | 'updated'>) => {
    const exists = categories.some(
      (c) => c.name.trim().toLowerCase() === categoryData.name.trim().toLowerCase(),
    )
    if (exists) {
      throw new Error('A category with this name already exists.')
    }
    return await createCategory(categoryData)
  }

  const updateCategoryHandler = async (id: string, data: Partial<Category>) => {
    if (data.name) {
      const exists = categories.some(
        (c) => c.id !== id && c.name.trim().toLowerCase() === data.name!.trim().toLowerCase(),
      )
      if (exists) {
        throw new Error('A category with this name already exists.')
      }
    }
    return await updateCategory(id, data)
  }

  const deleteCategoryHandler = async (id: string) => {
    return await deleteCategory(id)
  }

  return (
    <CashFlowContext.Provider
      value={{
        transactions,
        categories,
        addTransaction,
        addCategory,
        updateCategory: updateCategoryHandler,
        deleteCategory: deleteCategoryHandler,
      }}
    >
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
