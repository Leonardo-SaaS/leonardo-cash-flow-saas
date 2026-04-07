import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { getTransactions } from '@/services/transactions'
import { getCards } from '@/services/cards'
import { getCardTransactions } from '@/services/card_transactions'
import { getReceivables } from '@/services/receivables'
import { getForecasts } from '@/services/forecasts'
import { getExternalEntries } from '@/services/external_entries'
import { useRealtime } from '@/hooks/use-realtime'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Table as TableIcon,
  Loader2,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useReportsData, getPeriodDates, type Transaction } from '@/hooks/use-reports-data'
import { isWithinInterval, parseISO } from 'date-fns'
import { buildExcelSheets, generateExcelXML, downloadExcel } from '@/lib/export-utils'

export default function Reports() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isExportingExcel, setIsExportingExcel] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month')

  const loadData = async () => {
    try {
      const data = await getTransactions()
      setTransactions(data as unknown as Transaction[])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('transactions', () => loadData())
  useRealtime('categories', () => loadData())

  const { summary, incomeDistribution, expenseDistribution, last12MonthsData } = useReportsData(
    transactions,
    period,
  )

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)

  const handleExportPdf = () => {
    setIsExportingPdf(true)
    setTimeout(() => {
      window.print()
      setIsExportingPdf(false)
    }, 500)
  }

  const handleExportExcel = async () => {
    setIsExportingExcel(true)
    try {
      const [cards, cardTx, receivables, forecasts, externalEntries] = await Promise.all([
        getCards(),
        getCardTransactions(),
        getReceivables(),
        getForecasts(),
        getExternalEntries(),
      ])

      const { start, end } = getPeriodDates(period)

      const filterByDate = (items: any[], dateField: string) =>
        items.filter((item) => isWithinInterval(parseISO(item[dateField]), { start, end }))

      const filteredTransactions = transactions.filter((t) =>
        isWithinInterval(parseISO(t.date), { start, end }),
      )
      const sheets = buildExcelSheets(
        filteredTransactions,
        filterByDate(cardTx, 'transaction_date'),
        filterByDate(receivables, 'due_date'),
        filterByDate(externalEntries, 'entry_date'),
        filterByDate(forecasts, 'forecast_date'),
      )

      const xml = generateExcelXML(sheets)
      downloadExcel(xml, `relatorio-${period}.xls`)
    } catch (error) {
      console.error('Error exporting Excel', error)
    } finally {
      setIsExportingExcel(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="hidden print:block mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Relatório Financeiro</h1>
        <p className="text-slate-500">
          Período:{' '}
          {period === 'month' ? 'Este Mês' : period === 'quarter' ? 'Este Trimestre' : 'Este Ano'}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Relatórios</h2>
          <p className="text-sm text-slate-500">Analise o desempenho financeiro do seu negócio.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={period} onValueChange={(val: any) => setPeriod(val)}>
            <SelectTrigger className="w-[180px] bg-white">
              <SelectValue placeholder="Selecione o período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">Este Mês</SelectItem>
              <SelectItem value="quarter">Este Trimestre</SelectItem>
              <SelectItem value="year">Este Ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExportPdf} disabled={isExportingPdf}>
            {isExportingPdf ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            Exportar PDF
          </Button>
          <Button variant="outline" onClick={handleExportExcel} disabled={isExportingExcel}>
            {isExportingExcel ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <TableIcon className="mr-2 h-4 w-4" />
            )}
            Exportar Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <Card className="print:shadow-none print:border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 print:p-4">
            <CardTitle className="text-sm font-medium text-slate-600">Total Entradas</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="print:p-4">
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(summary.income)}
            </div>
          </CardContent>
        </Card>
        <Card className="print:shadow-none print:border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 print:p-4">
            <CardTitle className="text-sm font-medium text-slate-600">Total Saídas</CardTitle>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="print:p-4">
            <div className="text-2xl font-bold text-slate-900">
              {formatCurrency(summary.expense)}
            </div>
          </CardContent>
        </Card>
        <Card className="print:shadow-none print:border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 print:p-4">
            <CardTitle className="text-sm font-medium text-slate-600">Saldo Líquido</CardTitle>
            <DollarSign className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent className="print:p-4">
            <div
              className={`text-2xl font-bold ${summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
            >
              {formatCurrency(summary.net)}
            </div>
          </CardContent>
        </Card>
        <Card className="print:shadow-none print:border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 print:p-4">
            <CardTitle className="text-sm font-medium text-slate-600">Maior Receita</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="print:p-4">
            <div className="text-lg font-bold text-slate-900">
              {formatCurrency(summary.maxIncome.amount)}
            </div>
            <p className="text-xs text-slate-500 truncate">{summary.maxIncome.name}</p>
          </CardContent>
        </Card>
        <Card className="print:shadow-none print:border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between pb-2 print:p-4">
            <CardTitle className="text-sm font-medium text-slate-600">Maior Despesa</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="print:p-4">
            <div className="text-lg font-bold text-slate-900">
              {formatCurrency(summary.maxExpense.amount)}
            </div>
            <p className="text-xs text-slate-500 truncate">{summary.maxExpense.name}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 print:shadow-none print:border-slate-200">
          <CardHeader className="print:p-4">
            <CardTitle>Despesas por Categoria</CardTitle>
            <CardDescription className="print:hidden">
              Top 10 no período selecionado
            </CardDescription>
          </CardHeader>
          <CardContent className="print:p-4">
            {expenseDistribution.length > 0 ? (
              <ChartContainer config={{}} className="h-[250px] w-full">
                <PieChart>
                  <Pie
                    data={expenseDistribution.slice(0, 10)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                  >
                    {expenseDistribution.slice(0, 10).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent formatter={(val) => formatCurrency(val as number)} />
                    }
                  />
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-slate-400 text-sm">
                Nenhuma despesa no período.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 print:shadow-none print:border-slate-200">
          <CardHeader className="print:p-4">
            <CardTitle>Receitas vs Despesas</CardTitle>
            <CardDescription className="print:hidden">
              Comparativo dos últimos 12 meses
            </CardDescription>
          </CardHeader>
          <CardContent className="print:p-4">
            <ChartContainer
              config={{
                income: { label: 'Receitas', color: '#10b981' },
                expense: { label: 'Despesas', color: '#f43f5e' },
              }}
              className="h-[250px] w-full"
            >
              <BarChart
                data={last12MonthsData}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  className="stroke-slate-200"
                />
                <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) =>
                    val >= 1000 ? `R$${(val / 1000).toFixed(0)}k` : `R$${val}`
                  }
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent formatter={(val) => formatCurrency(val as number)} />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="income"
                  fill="var(--color-income)"
                  radius={[4, 4, 0, 0]}
                  name="Receitas"
                />
                <Bar
                  dataKey="expense"
                  fill="var(--color-expense)"
                  radius={[4, 4, 0, 0]}
                  name="Despesas"
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="print:shadow-none print:border-slate-200 print:break-inside-avoid">
        <CardHeader className="print:p-4">
          <CardTitle>Evolução do Saldo</CardTitle>
          <CardDescription className="print:hidden">
            Saldo líquido mensal dos últimos 12 meses
          </CardDescription>
        </CardHeader>
        <CardContent className="print:p-4">
          <ChartContainer
            config={{ net: { label: 'Saldo', color: '#6366f1' } }}
            className="h-[250px] w-full"
          >
            <LineChart data={last12MonthsData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-slate-200" />
              <XAxis dataKey="label" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) =>
                  val >= 1000 || val <= -1000 ? `R$${(val / 1000).toFixed(0)}k` : `R$${val}`
                }
              />
              <ChartTooltip
                content={<ChartTooltipContent formatter={(val) => formatCurrency(val as number)} />}
              />
              <Line
                type="monotone"
                dataKey="net"
                stroke="var(--color-net)"
                strokeWidth={2}
                dot={{ fill: 'var(--color-net)', r: 4 }}
                activeDot={{ r: 6 }}
                name="Saldo Líquido"
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="mt-8 pt-6 border-t border-slate-200 print:mt-8 print:pt-0 print:border-none print:break-inside-avoid">
        <h3 className="text-lg font-semibold mb-4 text-slate-900">Resumo por Categoria</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="print:shadow-none print:border-slate-200">
            <CardHeader className="print:p-4">
              <CardTitle>Entradas</CardTitle>
            </CardHeader>
            <CardContent className="print:p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomeDistribution.length > 0 ? (
                    incomeDistribution.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right font-medium text-emerald-600">
                          {formatCurrency(item.value)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-slate-500 h-12">
                        Nenhuma entrada no período
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card className="print:shadow-none print:border-slate-200">
            <CardHeader className="print:p-4">
              <CardTitle>Saídas</CardTitle>
            </CardHeader>
            <CardContent className="print:p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenseDistribution.length > 0 ? (
                    expenseDistribution.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell>{item.name}</TableCell>
                        <TableCell className="text-right font-medium text-rose-600">
                          {formatCurrency(item.value)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-slate-500 h-12">
                        Nenhuma saída no período
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
