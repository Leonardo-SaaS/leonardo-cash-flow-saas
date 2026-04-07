import { useState, useMemo } from 'react'
import { useCashFlow } from '@/contexts/CashFlowContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { TransactionHistory } from '@/components/dashboard/TransactionHistory'
import { Filter } from 'lucide-react'

export default function Search() {
  const { transactions, categories } = useCashFlow()

  const [f, setF] = useState({
    date: '',
    period: 'all',
    month: 'all',
    quarter: 'all',
    year: 'all',
    categoryId: 'all',
    type: 'all',
    method: 'all',
    min: '',
    max: '',
  })

  const u = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }))

  const years = useMemo(
    () =>
      Array.from(new Set(transactions.map((t) => new Date(t.date).getFullYear().toString())))
        .sort()
        .reverse(),
    [transactions],
  )
  const months = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ]
  const methods = ['Dinheiro', 'Débito', 'Crédito', 'Transferência']

  const filtered = useMemo(
    () =>
      transactions.filter((t) => {
        const d = new Date(t.date)
        const day = d.getDate()
        const m = d.getMonth()
        const y = d.getFullYear()
        const q = Math.floor(m / 3) + 1

        if (f.date && t.date.split('T')[0] !== f.date) return false
        if (f.period === '1-10' && (day < 1 || day > 10)) return false
        if (f.period === '11-20' && (day < 11 || day > 20)) return false
        if (f.period === '21-end' && day < 21) return false
        if (f.month !== 'all' && m.toString() !== f.month) return false
        if (f.quarter !== 'all' && q.toString() !== f.quarter) return false
        if (f.year !== 'all' && y.toString() !== f.year) return false
        if (f.categoryId !== 'all' && t.categoryId !== f.categoryId) return false
        if (f.type !== 'all' && t.type !== f.type) return false
        if (f.method !== 'all' && t.method !== f.method) return false
        if (f.min && t.amount < parseFloat(f.min)) return false
        if (f.max && t.amount > parseFloat(f.max)) return false

        return true
      }),
    [transactions, f],
  )

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Busca Avançada</h2>
        <p className="text-slate-500">
          Utilize os filtros abaixo para localizar transações específicas em tempo real.
        </p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-600" />
            Painel de Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">
              Data Específica
            </Label>
            <Input
              type="date"
              value={f.date}
              onChange={(e) => u('date', e.target.value)}
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Período do Mês</Label>
            <Select value={f.period} onValueChange={(v) => u('period', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Qualquer período</SelectItem>
                <SelectItem value="1-10">Dias 1 ao 10</SelectItem>
                <SelectItem value="11-20">Dias 11 ao 20</SelectItem>
                <SelectItem value="21-end">Dia 21 até o fim</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Mês</Label>
            <Select value={f.month} onValueChange={(v) => u('month', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Qualquer mês</SelectItem>
                {months.map((m, i) => (
                  <SelectItem key={i} value={i.toString()}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Trimestre</Label>
            <Select value={f.quarter} onValueChange={(v) => u('quarter', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Qualquer trimestre</SelectItem>
                <SelectItem value="1">1º Trimestre (Jan-Mar)</SelectItem>
                <SelectItem value="2">2º Trimestre (Abr-Jun)</SelectItem>
                <SelectItem value="3">3º Trimestre (Jul-Set)</SelectItem>
                <SelectItem value="4">4º Trimestre (Out-Dez)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Ano</Label>
            <Select value={f.year} onValueChange={(v) => u('year', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Qualquer ano</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Categoria</Label>
            <Select value={f.categoryId} onValueChange={(v) => u('categoryId', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Tipo</Label>
            <Select value={f.type} onValueChange={(v) => u('type', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tipos</SelectItem>
                <SelectItem value="income">Entrada</SelectItem>
                <SelectItem value="expense">Saída</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">Método</Label>
            <Select value={f.method} onValueChange={(v) => u('method', v)}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Qualquer método</SelectItem>
                {methods.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">
              Valor Mínimo (R$)
            </Label>
            <Input
              type="number"
              placeholder="0.00"
              value={f.min}
              onChange={(e) => u('min', e.target.value)}
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-500 uppercase">
              Valor Máximo (R$)
            </Label>
            <Input
              type="number"
              placeholder="999.00"
              value={f.max}
              onChange={(e) => u('max', e.target.value)}
              className="h-9"
            />
          </div>
        </CardContent>
      </Card>

      <SummaryCards transactions={filtered} />

      <div className="mt-8">
        <TransactionHistory transactions={filtered} />
      </div>
    </div>
  )
}
