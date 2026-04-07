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

export function useReportsData(transactions: Transaction[], period: 'month' | 'quarter' | 'year') {
  const periodFilteredTransactions = useMemo(() => {
    const now = new Date()
    let start, end
    if (period === 'month') {
      start = startOfMonth(now)
      end = endOfMonth(now)
    } else if (period === 'quarter') {
      start = startOfQuarter(now)
      end = endOfQuarter(now)
    } else {
      start = startOfYear(now)
      end = endOfYear(now)
    }
    return transactions.filter((t) => isWithinInterval(parseISO(t.date), { start, end }))
  }, [transactions, period])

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

  const expenseDistribution = useMemo(() => {
    const expenses = periodFilteredTransactions.filter((t) => t.type === 'expense')
    const grouped = expenses.reduce(
      (acc, t) => {
        const name = t.expand?.categoryId?.name || 'Outros'
        const color = t.expand?.categoryId?.color || '#cbd5e1'
        if (!acc[name]) acc[name] = { name, value: 0, fill: color }
        acc[name].value += t.amount
        return acc
      },
      {} as Record<string, { name: string; value: number; fill: string }>,
    )
    return Object.values(grouped)
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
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

  return { summary, expenseDistribution, last12MonthsData }
}
