import { useCashFlow } from '@/contexts/CashFlowContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/formatters'
import { ArrowDownCircle, ArrowUpCircle, Wallet } from 'lucide-react'
import { useMemo } from 'react'

export function SummaryCards() {
  const { transactions } = useCashFlow()

  const { income, expense, balance } = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        if (curr.type === 'income') acc.income += curr.amount
        else acc.expense += curr.amount
        acc.balance = acc.income - acc.expense
        return acc
      },
      { income: 0, expense: 0, balance: 0 },
    )
  }, [transactions])

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-fade-in-up">
      <Card className="border-emerald-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-500">Total Entradas</CardTitle>
          <ArrowUpCircle className="h-5 w-5 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-emerald-600 tabular-nums">
            {formatCurrency(income)}
          </div>
        </CardContent>
      </Card>

      <Card className="border-rose-100 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-500">Total Saídas</CardTitle>
          <ArrowDownCircle className="h-5 w-5 text-rose-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-rose-600 tabular-nums">
            {formatCurrency(expense)}
          </div>
        </CardContent>
      </Card>

      <Card className="border-indigo-100 shadow-sm bg-indigo-50/30">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-slate-600">Saldo Atual</CardTitle>
          <Wallet className="h-5 w-5 text-indigo-600" />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(balance)}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
