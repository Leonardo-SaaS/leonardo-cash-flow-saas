import {
  Category,
  Transaction,
  Client,
  Receivable,
  Method,
  Forecast,
  ExternalEntry,
  ExternalExpense,
} from '@/types'

const generateId = () => Math.random().toString(36).substring(2, 15)

export const mockCategories: Category[] = [
  {
    id: 'c1',
    name: 'Salary',
    type: 'income',
    color: '#10b981',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
  {
    id: 'c2',
    name: 'Sales',
    type: 'income',
    color: '#3b82f6',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
  {
    id: 'c3',
    name: 'Food & Dining',
    type: 'expense',
    color: '#ef4444',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
  {
    id: 'c4',
    name: 'Transportation',
    type: 'expense',
    color: '#f59e0b',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
  {
    id: 'c5',
    name: 'Entertainment',
    type: 'expense',
    color: '#8b5cf6',
    is_custom: true,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
  {
    id: 'c6',
    name: 'Education',
    type: 'expense',
    color: '#6366f1',
    is_custom: true,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Category,
]

export const mockClients: Client[] = [
  {
    id: 'cl1',
    name: 'Acme Corp',
    email: 'contact@acme.com',
    phone: '11999999999',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Client,
  {
    id: 'cl2',
    name: 'Globex',
    email: 'contact@globex.com',
    phone: '11888888888',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Client,
  {
    id: 'cl3',
    name: 'Initech',
    email: 'contact@initech.com',
    phone: '11777777777',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Client,
]

export const mockMethods: Method[] = [
  {
    id: 'm1',
    name: 'Instant Transfer (Pix)',
    color: '#06b6d4',
    type: 'both',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Method,
  {
    id: 'm2',
    name: 'Credit Card',
    color: '#a855f7',
    type: 'expense',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Method,
  {
    id: 'm3',
    name: 'Bank Slip',
    color: '#f97316',
    type: 'income',
    is_custom: false,
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Method,
]

export const mockReceivables: Receivable[] = [
  {
    id: 'r1',
    client_id: 'cl1',
    description: 'Consulting Service',
    original_value: 5000,
    interest_rate: 2,
    due_date: new Date(Date.now() + 86400000 * 5).toISOString(),
    status: 'Pending',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Receivable,
  {
    id: 'r2',
    client_id: 'cl2',
    description: 'Software Maintenance',
    original_value: 2000,
    interest_rate: 1.5,
    due_date: new Date(Date.now() + 86400000 * 10).toISOString(),
    status: 'Pending',
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
  } as Receivable,
]

export const mockTransactions: Transaction[] = Array.from({ length: 25 }).map((_, i) => {
  const isIncome = i % 3 === 0
  const category = isIncome ? mockCategories[i % 2] : mockCategories[2 + (i % 4)]
  const method = isIncome ? mockMethods[0] : mockMethods[1]
  const date = new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000)
  return {
    id: `t${i}`,
    categoryId: category.id,
    type: category.type,
    amount: Math.floor(Math.random() * 1000) + 50,
    method: method.name,
    date: date.toISOString().split('T')[0],
    created: date.toISOString(),
    updated: date.toISOString(),
  } as Transaction
})

class Store<T extends { id: string }> {
  data: T[]
  listeners: Set<() => void> = new Set()

  constructor(initialData: T[]) {
    this.data = [...initialData]
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  notify() {
    this.listeners.forEach((l) => l())
  }

  getAll() {
    return [...this.data]
  }

  getOne(id: string) {
    return this.data.find((item) => item.id === id)
  }

  create(item: any) {
    const newItem = {
      ...item,
      id: generateId(),
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    } as T
    this.data.push(newItem)
    this.notify()
    return newItem
  }

  update(id: string, item: any) {
    const index = this.data.findIndex((i) => i.id === id)
    if (index > -1) {
      this.data[index] = { ...this.data[index], ...item, updated: new Date().toISOString() }
      this.notify()
      return this.data[index]
    }
    throw new Error('Not found')
  }

  delete(id: string) {
    const index = this.data.findIndex((i) => i.id === id)
    if (index > -1) {
      this.data.splice(index, 1)
      this.notify()
      return true
    }
    return false
  }
}

export const stores = {
  categories: new Store<Category>(mockCategories),
  clients: new Store<Client>(mockClients),
  methods: new Store<Method>(mockMethods),
  receivables: new Store<Receivable>(mockReceivables),
  transactions: new Store<Transaction>(mockTransactions),
  forecasts: new Store<Forecast>([]),
  external_entries: new Store<ExternalEntry>([]),
  external_expenses: new Store<ExternalExpense>([]),
}
