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
import { parseISO, format } from 'date-fns'
import { downloadCSV, downloadExcel } from '@/lib/export-utils'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { CalendarIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Reports() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isExportingExcel, setIsExportingExcel] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month')

  const [exportConfig, setExportConfig] = useState<{
    isOpen: boolean
    type: 'pdf' | 'excel' | null
    period: 'month' | 'quarter' | 'year' | 'custom'
    startDate?: Date
    endDate?: Date
  }>({ isOpen: false, type: null, period: 'month' })
  const [isPrintingFormal, setIsPrintingFormal] = useState(false)
  const [formalPrintData, setFormalPrintData] = useState<any>(null)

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

  const {
    summary,
    incomeDistribution,
    expenseDistribution,
    last12MonthsData,
    periodFilteredTransactions,
  } = useReportsData(transactions, period)

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val)

  const handleExportPdf = () => {
    setExportConfig({
      isOpen: true,
      type: 'pdf',
      period: 'month',
      startDate: new Date(),
      endDate: new Date(),
    })
  }

  const handleExportExcel = () => {
    setExportConfig({
      isOpen: true,
      type: 'excel',
      period: 'month',
      startDate: new Date(),
      endDate: new Date(),
    })
  }

  const getFilteredExportData = () => {
    const { start, end } = getPeriodDates(
      exportConfig.period,
      exportConfig.startDate,
      exportConfig.endDate,
    )
    const endOfDay = new Date(end)
    endOfDay.setHours(23, 59, 59, 999)

    const filtered = transactions.filter((t) => {
      const d = parseISO(t.date)
      return d >= start && d <= endOfDay
    })

    let income = 0,
      expense = 0
    const categoriesMap: Record<string, { name: string; type: string; value: number }> = {}

    filtered.forEach((t) => {
      const isIncome = t.type === 'income'
      if (isIncome) income += t.amount
      else expense += t.amount

      const catName = t.expand?.categoryId?.name || 'Sem Categoria'
      const key = `${catName}-${t.type}`
      if (!categoriesMap[key])
        categoriesMap[key] = { name: catName, type: isIncome ? 'Entrada' : 'Saída', value: 0 }
      categoriesMap[key].value += t.amount
    })

    return {
      periodLabel:
        exportConfig.period === 'custom'
          ? `${format(start, 'dd/MM/yyyy')} a ${format(end, 'dd/MM/yyyy')}`
          : exportConfig.period === 'month'
            ? 'Este Mês'
            : exportConfig.period === 'quarter'
              ? 'Este Trimestre'
              : 'Este Ano',
      transactions: filtered.map((t) => ({
        ...t,
        dateStr: format(parseISO(t.date), 'dd/MM/yyyy'),
        category: t.expand?.categoryId?.name || '-',
      })),
      summary: { income, expense, net: income - expense },
      categories: Object.values(categoriesMap).sort((a, b) => b.value - a.value),
    }
  }

  const executeExport = () => {
    const data = getFilteredExportData()
    if (exportConfig.type === 'excel') {
      setIsExportingExcel(true)
      setExportConfig((prev) => ({ ...prev, isOpen: false }))
      setTimeout(() => {
        downloadExcel(`relatorio-financeiro.xls`, data)
        setIsExportingExcel(false)
      }, 500)
    } else {
      setIsExportingPdf(true)
      setFormalPrintData(data)
      setIsPrintingFormal(true)
      setExportConfig((prev) => ({ ...prev, isOpen: false }))
      setTimeout(() => {
        window.print()
        setIsPrintingFormal(false)
        setIsExportingPdf(false)
      }, 500)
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
    <>
      <div className={cn('space-y-6 pb-10', isPrintingFormal ? 'hidden' : 'block')}>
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
            <p className="text-sm text-slate-500">
              Analise o desempenho financeiro do seu negócio.
            </p>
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
              <LineChart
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
                    val >= 1000 || val <= -1000 ? `R$${(val / 1000).toFixed(0)}k` : `R$${val}`
                  }
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent formatter={(val) => formatCurrency(val as number)} />
                  }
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

        <div className="mt-8 pt-6 border-t border-slate-200 print:mt-8 print:pt-0 print:border-none print:break-inside-avoid">
          <h3 className="text-lg font-semibold mb-4 text-slate-900">Transações do Período</h3>
          <Card className="print:shadow-none print:border-slate-200">
            <CardContent className="p-0 print:p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Data</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead className="text-right pr-4">Valor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {periodFilteredTransactions.length > 0 ? (
                    periodFilteredTransactions.map((t) => (
                      <TableRow key={t.id} className="print:break-inside-avoid">
                        <TableCell className="pl-4">
                          {format(parseISO(t.date), 'dd/MM/yyyy')}
                        </TableCell>
                        <TableCell>{t.expand?.categoryId?.name || '-'}</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>
                          <Badge
                            variant={t.type === 'income' ? 'default' : 'destructive'}
                            className={
                              t.type === 'income'
                                ? 'bg-emerald-500 print:bg-emerald-500 print:text-white'
                                : 'print:bg-rose-500 print:text-white'
                            }
                          >
                            {t.type === 'income' ? 'Entrada' : 'Saída'}
                          </Badge>
                        </TableCell>
                        <TableCell>{t.method}</TableCell>
                        <TableCell
                          className={`text-right font-medium pr-4 ${t.type === 'income' ? 'text-emerald-600 print:text-emerald-600' : 'text-rose-600 print:text-rose-600'}`}
                        >
                          {formatCurrency(t.amount)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-500 h-12">
                        Nenhuma transação no período
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={exportConfig.isOpen}
        onOpenChange={(open) => setExportConfig((prev) => ({ ...prev, isOpen: open }))}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              Exportar {exportConfig.type === 'excel' ? 'Excel (.xlsx)' : 'PDF'}
            </DialogTitle>
            <DialogDescription>
              Selecione o período para gerar o seu relatório formal.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <RadioGroup
              value={exportConfig.period}
              onValueChange={(val: any) => setExportConfig((prev) => ({ ...prev, period: val }))}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="month" id="r-month" />
                <Label htmlFor="r-month">Este Mês</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="quarter" id="r-quarter" />
                <Label htmlFor="r-quarter">Este Trimestre</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="year" id="r-year" />
                <Label htmlFor="r-year">Este Ano</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="custom" id="r-custom" />
                <Label htmlFor="r-custom">Período Personalizado</Label>
              </div>
            </RadioGroup>

            {exportConfig.period === 'custom' && (
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label>Data Inicial</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !exportConfig.startDate && 'text-muted-foreground',
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {exportConfig.startDate ? (
                          format(exportConfig.startDate, 'dd/MM/yyyy')
                        ) : (
                          <span>Selecione</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={exportConfig.startDate}
                        onSelect={(d) => setExportConfig((prev) => ({ ...prev, startDate: d }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>Data Final</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !exportConfig.endDate && 'text-muted-foreground',
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {exportConfig.endDate ? (
                          format(exportConfig.endDate, 'dd/MM/yyyy')
                        ) : (
                          <span>Selecione</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={exportConfig.endDate}
                        onSelect={(d) => setExportConfig((prev) => ({ ...prev, endDate: d }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setExportConfig((prev) => ({ ...prev, isOpen: false }))}
            >
              Cancelar
            </Button>
            <Button
              onClick={executeExport}
              disabled={
                exportConfig.period === 'custom' &&
                (!exportConfig.startDate || !exportConfig.endDate)
              }
            >
              Exportar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isPrintingFormal && formalPrintData && (
        <div className="hidden print:block p-8 bg-white text-black min-h-screen">
          <div className="border-b-2 border-slate-900 pb-4 mb-6">
            <h1 className="text-3xl font-bold uppercase tracking-wider text-center">
              Relatório de Fluxo de Caixa
            </h1>
            <p className="text-center text-slate-500 mt-2">
              Período: {formalPrintData.periodLabel}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Total de Entradas</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">
                {formatCurrency(formalPrintData.summary.income)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Total de Saídas</div>
              <div className="text-2xl font-bold text-rose-600 mt-1">
                {formatCurrency(formalPrintData.summary.expense)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg text-center bg-slate-50">
              <div className="text-sm text-slate-500 uppercase font-medium">Saldo Líquido</div>
              <div
                className={`text-2xl font-bold mt-1 ${formalPrintData.summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                {formatCurrency(formalPrintData.summary.net)}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4 border-b border-slate-200 pb-2">
              Transações do Período
            </h2>
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-semibold border-b">Data</th>
                  <th className="py-3 px-4 font-semibold border-b">Categoria</th>
                  <th className="py-3 px-4 font-semibold border-b">Método</th>
                  <th className="py-3 px-4 font-semibold text-right border-b">Valor</th>
                </tr>
              </thead>
              <tbody>
                {formalPrintData.transactions.length > 0 ? (
                  formalPrintData.transactions.map((t: any, i: number) => (
                    <tr key={t.id || i} className="border-b border-slate-100">
                      <td className="py-3 px-4">{t.dateStr}</td>
                      <td className="py-3 px-4">{t.category}</td>
                      <td className="py-3 px-4">{t.method}</td>
                      <td
                        className={`py-3 px-4 text-right font-medium ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}
                      >
                        {t.type === 'income' ? '+' : '-'}
                        {formatCurrency(t.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      Nenhuma transação no período.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400">
            Gerado em {format(new Date(), "dd/MM/yyyy 'às' HH:mm")}
          </div>
        </div>
      )}
    </>
  )
}
