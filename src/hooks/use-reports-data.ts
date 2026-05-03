import { useMemo } from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfQuarter,
  endOfQuarter,
  startOfYear,
  endOfYear,
  subMonths,
  format,
  isWithinInterval,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'

export type Transaction = {
  id: string
  amount: number
  type: 'income' | 'expense'
  date: string
  expand?: { categoryId?: { name: string; color: string } }
}

export function getPeriodDates(
  period: 'month' | 'quarter' | 'year' | 'custom',
  customStart?: Date,
  customEnd?: Date,
) {
  const now = new Date()
  if (period === 'month') return { start: startOfMonth(now), end: endOfMonth(now) }
  if (period === 'quarter') return { start: startOfQuarter(now), end: endOfQuarter(now) }
  if (period === 'year') return { start: startOfYear(now), end: endOfYear(now) }
  return { start: customStart || now, end: customEnd || now }
}

export function useReportsData(
  transactions: Transaction[],
  period: 'month' | 'quarter' | 'year' | 'custom',
  customStart?: Date,
  customEnd?: Date,
) {
  const periodFilteredTransactions = useMemo(() => {
    const { start, end } = getPeriodDates(period, customStart, customEnd)
    // Add time to end date to include the whole day
    const endOfDay = new Date(end)
    endOfDay.setHours(23, 59, 59, 999)
    return transactions.filter((t) => {
      const d = parseISO(t.date)
      return d >= start && d <= endOfDay
    })
  }, [transactions, period, customStart, customEnd])

  const summary = useMemo(() => {
    let income = 0,
      expense = 0
    let maxIncome = { name: '-', amount: 0 }
    let maxExpense = { name: '-', amount: 0 }

    periodFilteredTransactions.forEach((t) => {
      if (t.type === 'income') {
        income += t.amount
        if (t.amount > maxIncome.amount)
          maxIncome = { name: t.expand?.categoryId?.name || 'Sem Categoria', amount: t.amount }
      } else {
        expense += t.amount
        if (t.amount > maxExpense.amount)
          maxExpense = { name: t.expand?.categoryId?.name || 'Sem Categoria', amount: t.amount }
      }
    })
    return { income, expense, net: income - expense, maxIncome, maxExpense }
  }, [periodFilteredTransactions])

  const { incomeDistribution, expenseDistribution } = useMemo(() => {
    const expenses: Record<string, { name: string; value: number; fill: string }> = {}
    const incomes: Record<string, { name: string; value: number; fill: string }> = {}

    periodFilteredTransactions.forEach((t) => {
      const name = t.expand?.categoryId?.name || 'Outros'
      const color = t.expand?.categoryId?.color || '#cbd5e1'

      if (t.type === 'expense') {
        if (!expenses[name]) expenses[name] = { name, value: 0, fill: color }
        expenses[name].value += t.amount
      } else {
        if (!incomes[name]) incomes[name] = { name, value: 0, fill: color }
        incomes[name].value += t.amount
      }
    })

    return {
      incomeDistribution: Object.values(incomes).sort((a, b) => b.value - a.value),
      expenseDistribution: Object.values(expenses).sort((a, b) => b.value - a.value),
    }
  }, [periodFilteredTransactions])

  const last12MonthsData = useMemo(() => {
    const now = new Date()
    const months = Array.from({ length: 12 }).map((_, i) => {
      const d = subMonths(now, 11 - i)
      return {
        key: format(d, 'yyyy-MM'),
        label: format(d, 'MMM/yy', { locale: ptBR }),
        income: 0,
        expense: 0,
        net: 0,
      }
    })
    const twelveMonthsAgo = startOfMonth(subMonths(now, 11))
    transactions.forEach((t) => {
      const date = parseISO(t.date)
      if (date >= twelveMonthsAgo) {
        const key = format(date, 'yyyy-MM')
        const monthData = months.find((m) => m.key === key)
        if (monthData) {
          if (t.type === 'income') monthData.income += t.amount
          else monthData.expense += t.amount
          monthData.net = monthData.income - monthData.expense
        }
      }
    })
    return months
  }, [transactions])

  return {
    summary,
    incomeDistribution,
    expenseDistribution,
    last12MonthsData,
    periodFilteredTransactions,
  }
}
