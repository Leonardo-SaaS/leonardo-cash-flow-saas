import { useEffect, useState, useMemo } from 'react'
import { getForecasts } from '@/services/forecasts'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'
import type { Forecast, Transaction } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import { generate12MonthProjection, isForecastInMonth } from '@/lib/forecast-utils'
import { TrendingDown, TrendingUp, DollarSign } from 'lucide-react'
import { isSameMonth, parseISO } from 'date-fns'

const chartConfig = {
  income: { label: 'Entradas (Manual)', color: '#10b981' },
  expense: { label: 'Saídas (Manual)', color: '#f43f5e' },
  suggestedIncome: { label: 'Entradas (IA)', color: '#059669' },
  suggestedExpense: { label: 'Saídas (IA)', color: '#e11d48' },
}

export default function ForecastDashboard() {
  const [forecasts, setForecasts] = useState<Forecast[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const loadData = async () => {
    const [f, t] = await Promise.all([
      getForecasts(),
      pb.collection('transactions').getFullList<Transaction>(),
    ])
    setForecasts(f)
    setTransactions(t)
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('forecasts', loadData)
  useRealtime('transactions', loadData)

  const { projection, cards } = useMemo(() => {
    const proj = generate12MonthProjection(forecasts, transactions)
    const today = new Date()

    // Current Month Realized
    let realIncome = 0
    let realExpense = 0
    transactions.forEach((t) => {
      if (isSameMonth(parseISO(t.date), today)) {
        if (t.type === 'income') realIncome += t.amount
        else realExpense += t.amount
      }
    })

    // Current Month Forecasted
    let foreIncome = 0
    let foreExpense = 0
    forecasts.forEach((f) => {
      if (isForecastInMonth(f, today)) {
        if (f.type === 'income') foreIncome += f.value
        else foreExpense += f.value
      }
    })

    const calcVar = (r: number, f: number) => {
      if (f === 0) return r > 0 ? 100 : 0
      return ((r - f) / f) * 100
    }

    return {
      projection: proj,
      cards: {
        realIncome,
        foreIncome,
        varIncome: calcVar(realIncome, foreIncome),
        realExpense,
        foreExpense,
        varExpense: calcVar(realExpense, foreExpense),
        realBal: realIncome - realExpense,
        foreBal: foreIncome - foreExpense,
      },
    }
  }, [forecasts, transactions])

  const formatBRL = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v)
  const formatPct = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Entradas (Mês Atual)</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBRL(cards.realIncome)}</div>
            <p className="text-xs text-slate-500 mt-1">
              Previsto: {formatBRL(cards.foreIncome)}
              <span
                className={`ml-2 font-medium ${cards.varIncome >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                ({formatPct(cards.varIncome)})
              </span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saídas (Mês Atual)</CardTitle>
            <TrendingDown className="h-4 w-4 text-rose-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBRL(cards.realExpense)}</div>
            <p className="text-xs text-slate-500 mt-1">
              Previsto: {formatBRL(cards.foreExpense)}
              <span
                className={`ml-2 font-medium ${cards.varExpense <= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                ({formatPct(cards.varExpense)})
              </span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo (Mês Atual)</CardTitle>
            <DollarSign className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBRL(cards.realBal)}</div>
            <p className="text-xs text-slate-500 mt-1">Previsto: {formatBRL(cards.foreBal)}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="col-span-4">
        <CardHeader>
          <CardTitle>Projeção para os Próximos 12 Meses</CardTitle>
        </CardHeader>
        <CardContent className="pl-0">
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <ComposedChart data={projection} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis
                tickFormatter={(val) => `R$ ${val}`}
                tickLine={false}
                axisLine={false}
                width={80}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey="income"
                fill="var(--color-income)"
                radius={[4, 4, 0, 0]}
                name="Entradas"
                opacity={0.8}
              />
              <Bar
                dataKey="expense"
                fill="var(--color-expense)"
                radius={[4, 4, 0, 0]}
                name="Saídas"
                opacity={0.8}
              />
              <Line
                type="monotone"
                dataKey="suggestedIncome"
                stroke="var(--color-suggestedIncome)"
                strokeWidth={2}
                dot={false}
                name="Tendência Entradas (IA)"
              />
              <Line
                type="monotone"
                dataKey="suggestedExpense"
                stroke="var(--color-suggestedExpense)"
                strokeWidth={2}
                dot={false}
                name="Tendência Saídas (IA)"
              />
            </ComposedChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
