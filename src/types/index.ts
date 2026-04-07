export type TransactionType = 'income' | 'expense'

export interface Method {
  id: string
  name: string
  color: string
  is_custom: boolean
  user_id: string
  created?: string
  updated?: string
}

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  is_custom: boolean
  user_id: string
  created?: string
  updated?: string
}

export interface Transaction {
  id: string
  type: TransactionType
  categoryId: string
  amount: number
  date: string // ISO date string
  method: string
  user_id: string
  created?: string
  updated?: string
}
