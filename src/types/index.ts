export type TransactionType = 'income' | 'expense'

export interface Method {
  id: string
  name: string
  color: string
  is_custom: boolean
  type?: 'income' | 'expense' | 'both'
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

export type CardType = 'debit' | 'credit'

export interface Card {
  id: string
  name: string
  bank: string
  tax_percentage: number
  type: CardType
  user_id: string
  created?: string
  updated?: string
}

export interface CardTransaction {
  id: string
  user_id: string
  card_id: string
  gross_value: number
  tax_percentage: number
  net_value: number
  transaction_date: string
  created?: string
  updated?: string
  expand?: {
    card_id: Card
  }
}

export interface Transaction {
  id: string
  type: TransactionType
  categoryId: string
  amount: number
  date: string // ISO date string
  method: string
  user_id: string
  external_id?: string
  created?: string
  updated?: string
}

export interface Client {
  id: string
  user_id: string
  name: string
  email: string
  phone: string
  created?: string
  updated?: string
}

export type ReceivableStatus = 'Pendente' | 'Pago'

export type RecurrenceType = 'única' | 'mensal' | 'trimestral' | 'anual'

export interface Forecast {
  id: string
  user_id: string
  type: TransactionType
  category_id: string
  value: number
  forecast_date: string
  recurrence: RecurrenceType
  created?: string
  updated?: string
  expand?: {
    category_id: Category
  }
}

export interface ExternalEntry {
  id: string
  user_id: string
  source: string
  description: string
  value: number
  entry_date: string
  created?: string
  updated?: string
}

export interface ExternalExpense {
  id: string
  user_id: string
  source: string
  description: string
  value: number
  entry_date: string
  created?: string
  updated?: string
}

export interface Receivable {
  id: string
  user_id: string
  client_id: string
  description: string
  original_value: number
  interest_rate: number
  due_date: string
  status: ReceivableStatus
  created?: string
  updated?: string
  expand?: {
    client_id: Client
  }
}
