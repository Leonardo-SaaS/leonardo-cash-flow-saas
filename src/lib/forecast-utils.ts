import {
  differenceInMonths,
  startOfMonth,
  isBefore,
  addMonths,
  format,
  parseISO,
  isSameMonth,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { Forecast } from '@/types'

export function isForecastInMonth(f: Forecast, targetDate: Date) {
  const fDate = startOfMonth(parseISO(f.forecast_date))
  const target = startOfMonth(targetDate)

  if (isBefore(target, fDate)) return false

  if (f.recurrence === 'única') return isSameMonth(target, fDate)
  if (f.recurrence === 'mensal') return true
  if (f.recurrence === 'trimestral') return differenceInMonths(target, fDate) % 3 === 0
  if (f.recurrence === 'anual') return differenceInMonths(target, fDate) % 12 === 0

  return false
}

export function generate12MonthProjection(forecasts: Forecast[], transactions: any[] = []) {
  const today = new Date()
  const data = []

  const monthlyIncomeTotals: Record<string, number> = {}
  const monthlyExpenseTotals: Record<string, number> = {}

  transactions.forEach((t) => {
    if (!t.date) return
    const d = parseISO(t.date)
    const key = `${d.getFullYear()}-${d.getMonth()}`
    if (t.type === 'income') {
      monthlyIncomeTotals[key] = (monthlyIncomeTotals[key] || 0) + t.amount
    } else {
      monthlyExpenseTotals[key] = (monthlyExpenseTotals[key] || 0) + t.amount
    }
  })

  const calcTrend = (
    monthlyTotals: Record<string, number>,
    targetYear: number,
    targetMonth: number,
  ) => {
    let primarySum = 0,
      primaryWeight = 0
    for (let y = targetYear - 1; y >= targetYear - 5; y--) {
      const val = monthlyTotals[`${y}-${targetMonth}`]
      if (val !== undefined) {
        const d = 1 / (targetYear - y)
        primarySum += val * d
        primaryWeight += d
      }
    }
    const pAvg = primaryWeight > 0 ? primarySum / primaryWeight : 0

    let secondarySum = 0,
      secondaryWeight = 0
    for (let i = 1; i <= 3; i++) {
      let m = targetMonth - i
      let y = targetYear
      if (m < 0) {
        m += 12
        y -= 1
      }
      const val = monthlyTotals[`${y}-${m}`]
      if (val !== undefined) {
        const d = 1 / i
        secondarySum += val * d
        secondaryWeight += d
      }
    }
    const sAvg = secondaryWeight > 0 ? secondarySum / secondaryWeight : 0

    let totalVal = 0,
      count = 0
    Object.values(monthlyTotals).forEach((v) => {
      totalVal += v
      count++
    })
    const tAvg = count > 0 ? totalVal / count : 0

    let final = 0,
      weight = 0
    if (primaryWeight > 0) {
      final += pAvg * 0.5
      weight += 0.5
    }
    if (secondaryWeight > 0) {
      final += sAvg * 0.3
      weight += 0.3
    }
    if (count > 0) {
      final += tAvg * 0.2
      weight += 0.2
    }

    return weight > 0 ? final / weight : 0
  }

  for (let i = 0; i < 12; i++) {
    const targetMonthDate = addMonths(today, i)
    const tMonth = targetMonthDate.getMonth()
    const tYear = targetMonthDate.getFullYear()

    let income = 0
    let expense = 0

    forecasts.forEach((f) => {
      if (isForecastInMonth(f, targetMonthDate)) {
        if (f.type === 'income') income += f.value
        else expense += f.value
      }
    })

    const suggestedIncome = calcTrend(monthlyIncomeTotals, tYear, tMonth)
    const suggestedExpense = calcTrend(monthlyExpenseTotals, tYear, tMonth)

    data.push({
      month: format(targetMonthDate, 'MMM/yy', { locale: ptBR }),
      income,
      expense,
      suggestedIncome,
      suggestedExpense,
      date: targetMonthDate,
    })
  }
  return data
}
