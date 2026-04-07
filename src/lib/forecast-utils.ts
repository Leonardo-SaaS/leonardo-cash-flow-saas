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

export function generate12MonthProjection(forecasts: Forecast[]) {
  const today = new Date()
  const data = []

  for (let i = 0; i < 12; i++) {
    const targetMonth = addMonths(today, i)
    let income = 0
    let expense = 0

    forecasts.forEach((f) => {
      if (isForecastInMonth(f, targetMonth)) {
        if (f.type === 'income') income += f.value
        else expense += f.value
      }
    })

    data.push({
      month: format(targetMonth, 'MMM/yy', { locale: ptBR }),
      income,
      expense,
      date: targetMonth,
    })
  }
  return data
}
