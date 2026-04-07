export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  type: TransactionType
  color?: string
  isDefault?: boolean
}

export interface Transaction {
  id: string
  type: TransactionType
  categoryId: string
  amount: number
  date: string // ISO date string
  method: string
}
