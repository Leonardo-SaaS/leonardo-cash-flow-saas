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
  Download,
  Loader2,
  CalendarIcon,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useReportsData, getPeriodDates, type Transaction } from '@/hooks/use-reports-data'
import { parseISO, format } from 'date-fns'
import { downloadStructuredCSV } from '@/lib/export-utils'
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
import { cn } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

export default function Reports() {
  const { toast } = useToast()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [isExportingCsv, setIsExportingCsv] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [period, setPeriod] = useState<'month' | 'quarter' | 'year'>('month')

  const [exportConfig, setExportConfig] = useState<{
    isOpen: boolean
    type: 'pdf' | 'csv' | null
    period: 'month' | 'quarter' | 'year' | 'custom'
    startDate?: Date
    endDate?: Date
  }>({ isOpen: false, type: 'pdf', period: 'month' })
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
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val)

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
    let maxIncome = { name: '-', amount: 0 }
    let maxExpense = { name: '-', amount: 0 }
    const categoriesMap: Record<string, { name: string; type: string; value: number }> = {}

    const differenceInDays = (endOfDay.getTime() - start.getTime()) / (1000 * 3600 * 24)
    const groupBy = differenceInDays <= 60 ? 'day' : 'month'
    const chartDataMap: Record<string, any> = {}

    filtered.forEach((t) => {
      const isIncome = t.type === 'income'
      const catName = t.expand?.categoryId?.name || 'Uncategorized'

      if (isIncome) {
        income += t.amount
        if (t.amount > maxIncome.amount) {
          maxIncome = { name: catName, amount: t.amount }
        }
      } else {
        expense += t.amount
        if (t.amount > maxExpense.amount) {
          maxExpense = { name: catName, amount: t.amount }
        }
      }

      const key = `${catName}-${t.type}`
      if (!categoriesMap[key])
        categoriesMap[key] = { name: catName, type: isIncome ? 'Income' : 'Expense', value: 0 }
      categoriesMap[key].value += t.amount

      const d = parseISO(t.date)
      const chartKey = groupBy === 'day' ? format(d, 'yyyy-MM-dd') : format(d, 'yyyy-MM')
      const label = groupBy === 'day' ? format(d, 'MM/dd') : format(d, 'MMM/yy')

      if (!chartDataMap[chartKey]) {
        chartDataMap[chartKey] = { key: chartKey, label, income: 0, expense: 0, net: 0 }
      }
      if (isIncome) chartDataMap[chartKey].income += t.amount
      else chartDataMap[chartKey].expense += t.amount
      chartDataMap[chartKey].net = chartDataMap[chartKey].income - chartDataMap[chartKey].expense
    })

    const chartDataList = Object.values(chartDataMap).sort((a: any, b: any) =>
      a.key.localeCompare(b.key),
    )
    let runningNet = 0
    chartDataList.forEach((d: any) => {
      runningNet += d.net
      d.cumulativeNet = runningNet
    })

    return {
      periodLabel:
        exportConfig.period === 'custom'
          ? `${format(start, 'MM/dd/yyyy')} to ${format(end, 'MM/dd/yyyy')}`
          : exportConfig.period === 'month'
            ? 'This Month'
            : exportConfig.period === 'quarter'
              ? 'This Quarter'
              : 'This Year',
      transactions: filtered
        .map((t) => ({
          ...t,
          dateStr: format(parseISO(t.date), 'MM/dd/yyyy'),
          category: t.expand?.categoryId?.name || '-',
        }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
      summary: { income, expense, net: income - expense },
      maxIncome,
      maxExpense,
      categories: Object.values(categoriesMap).sort((a, b) => b.value - a.value),
      chartData: chartDataList,
    }
  }

  const executeExport = () => {
    const data = getFilteredExportData()

    if (data.transactions.length === 0) {
      toast({
        title: 'No data found',
        description: 'There are no transactions in the selected period.',
        variant: 'destructive',
      })
      return
    }

    if (exportConfig.type === 'csv') {
      setIsExportingCsv(true)
      setExportConfig((prev) => ({ ...prev, isOpen: false }))
      setTimeout(() => {
        downloadStructuredCSV(`financial-report.csv`, data)
        setIsExportingCsv(false)
        toast({
          title: 'Export completed',
          description: 'CSV file successfully generated.',
        })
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Reports</h2>
            <p className="text-sm text-slate-500">Analyze your business's financial performance.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={period} onValueChange={(val: any) => setPeriod(val)}>
              <SelectTrigger className="w-[180px] bg-white">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() =>
                setExportConfig({
                  isOpen: true,
                  type: 'pdf',
                  period: 'month',
                  startDate: new Date(),
                  endDate: new Date(),
                })
              }
              disabled={isExportingPdf || isExportingCsv}
            >
              {isExportingPdf || isExportingCsv ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Export Report
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Income</CardTitle>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {formatCurrency(summary.income)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total Expenses</CardTitle>
              <TrendingDown className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {formatCurrency(summary.expense)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Net Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-indigo-500" />
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                {formatCurrency(summary.net)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Top Income</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold text-slate-900">
                {formatCurrency(summary.maxIncome.amount)}
              </div>
              <p className="text-xs text-slate-500 truncate">{summary.maxIncome.name}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Top Expense</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-rose-500" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold text-slate-900">
                {formatCurrency(summary.maxExpense.amount)}
              </div>
              <p className="text-xs text-slate-500 truncate">{summary.maxExpense.name}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Expenses by Category</CardTitle>
              <CardDescription>Top 10 in selected period</CardDescription>
            </CardHeader>
            <CardContent>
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
                  No expenses in this period.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Income vs Expenses</CardTitle>
              <CardDescription>Last 12 months comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  income: { label: 'Income', color: '#10b981' },
                  expense: { label: 'Expenses', color: '#f43f5e' },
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
                      val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`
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
                    name="Income"
                  />
                  <Bar
                    dataKey="expense"
                    fill="var(--color-expense)"
                    radius={[4, 4, 0, 0]}
                    name="Expenses"
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Balance Evolution</CardTitle>
            <CardDescription>Monthly net balance over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ net: { label: 'Balance', color: '#6366f1' } }}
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
                    val >= 1000 || val <= -1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`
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
                  name="Net Balance"
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-900">Summary by Category</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Income</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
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
                          No income in this period
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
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
                          No expenses in this period
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200">
          <h3 className="text-lg font-semibold mb-4 text-slate-900">Transactions in Period</h3>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead className="text-right pr-4">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {periodFilteredTransactions.length > 0 ? (
                    periodFilteredTransactions.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="pl-4">
                          {format(parseISO(t.date), 'MM/dd/yyyy')}
                        </TableCell>
                        <TableCell>{t.expand?.categoryId?.name || '-'}</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>
                          <Badge
                            variant={t.type === 'income' ? 'default' : 'destructive'}
                            className={t.type === 'income' ? 'bg-emerald-500' : ''}
                          >
                            {t.type === 'income' ? 'Income' : 'Expense'}
                          </Badge>
                        </TableCell>
                        <TableCell>{t.method}</TableCell>
                        <TableCell
                          className={`text-right font-medium pr-4 ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}
                        >
                          {formatCurrency(t.amount)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-slate-500 h-12">
                        No transactions in this period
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
            <DialogTitle>Export Report</DialogTitle>
            <DialogDescription>Select format and period for export.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-3 mb-2">
              <Label className="text-sm font-semibold text-slate-900">Export Format</Label>
              <RadioGroup
                value={exportConfig.type || 'pdf'}
                onValueChange={(val: any) => setExportConfig((prev) => ({ ...prev, type: val }))}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pdf" id="f-pdf" />
                  <Label htmlFor="f-pdf">PDF (Formal)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="csv" id="f-csv" />
                  <Label htmlFor="f-csv">CSV Spreadsheet</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3 mb-2">
              <Label className="text-sm font-semibold text-slate-900">Reference Period</Label>
              <RadioGroup
                value={exportConfig.period}
                onValueChange={(val: any) => setExportConfig((prev) => ({ ...prev, period: val }))}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="month" id="r-month" />
                  <Label htmlFor="r-month">This Month</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="quarter" id="r-quarter" />
                  <Label htmlFor="r-quarter">This Quarter</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="year" id="r-year" />
                  <Label htmlFor="r-year">This Year</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="custom" id="r-custom" />
                  <Label htmlFor="r-custom">Custom Period</Label>
                </div>
              </RadioGroup>
            </div>

            {exportConfig.period === 'custom' && (
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label>Start Date</Label>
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
                          format(exportConfig.startDate, 'MM/dd/yyyy')
                        ) : (
                          <span>Select</span>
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
                  <Label>End Date</Label>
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
                          format(exportConfig.endDate, 'MM/dd/yyyy')
                        ) : (
                          <span>Select</span>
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
              Cancel
            </Button>
            <Button
              onClick={executeExport}
              disabled={
                exportConfig.period === 'custom' &&
                (!exportConfig.startDate || !exportConfig.endDate)
              }
            >
              Export File
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isPrintingFormal && formalPrintData && (
        <div className="hidden print:block p-8 bg-white text-black min-h-screen">
          <div className="border-b-2 border-slate-900 pb-4 mb-6">
            <h1 className="text-3xl font-bold uppercase tracking-wider text-center">
              Cash Flow Report (DFC)
            </h1>
            <p className="text-center text-slate-500 mt-2">Period: {formalPrintData.periodLabel}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Total Income</div>
              <div className="text-2xl font-bold text-emerald-600 mt-1">
                {formatCurrency(formalPrintData.summary.income)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Total Expenses</div>
              <div className="text-2xl font-bold text-rose-600 mt-1">
                {formatCurrency(formalPrintData.summary.expense)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg text-center bg-slate-50">
              <div className="text-sm text-slate-500 uppercase font-medium">Net Balance</div>
              <div
                className={`text-2xl font-bold mt-1 ${formalPrintData.summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                {formatCurrency(formalPrintData.summary.net)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Top Income</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {formalPrintData.maxIncome.name}
              </div>
              <div className="text-emerald-600 font-medium">
                {formatCurrency(formalPrintData.maxIncome.amount)}
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg text-center">
              <div className="text-sm text-slate-500 uppercase font-medium">Top Expense</div>
              <div className="text-lg font-bold text-slate-900 mt-1">
                {formalPrintData.maxExpense.name}
              </div>
              <div className="text-rose-600 font-medium">
                {formatCurrency(formalPrintData.maxExpense.amount)}
              </div>
            </div>
          </div>

          {formalPrintData.chartData.length > 0 && (
            <div className="mb-8 grid grid-cols-2 gap-8 print:break-inside-avoid">
              <div>
                <h2 className="text-lg font-bold mb-4 border-b border-slate-200 pb-2">
                  Income vs Expenses
                </h2>
                <div className="h-[250px] w-full">
                  <ChartContainer
                    config={{
                      income: { label: 'Income', color: '#10b981' },
                      expense: { label: 'Expenses', color: '#f43f5e' },
                    }}
                  >
                    <BarChart
                      data={formalPrintData.chartData}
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
                          `${val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val}`
                        }
                      />
                      <Bar dataKey="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expense" fill="var(--color-expense)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </div>
              </div>
              <div>
                <h2 className="text-lg font-bold mb-4 border-b border-slate-200 pb-2">
                  Balance Evolution
                </h2>
                <div className="h-[250px] w-full">
                  <ChartContainer config={{ net: { label: 'Balance', color: '#6366f1' } }}>
                    <LineChart
                      data={formalPrintData.chartData}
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
                          `${val >= 1000 || val <= -1000 ? (val / 1000).toFixed(0) + 'k' : val}`
                        }
                      />
                      <Line
                        type="monotone"
                        dataKey="cumulativeNet"
                        stroke="var(--color-net)"
                        strokeWidth={2}
                        dot={{ fill: 'var(--color-net)', r: 3 }}
                      />
                    </LineChart>
                  </ChartContainer>
                </div>
              </div>
            </div>
          )}

          <div className="mb-8 print:break-inside-avoid">
            <h2 className="text-lg font-bold mb-4 border-b border-slate-200 pb-2">
              Summary by Category
            </h2>
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="py-2 px-4 font-semibold border-b">Category</th>
                  <th className="py-2 px-4 font-semibold border-b">Type</th>
                  <th className="py-2 px-4 font-semibold text-right border-b">Amount</th>
                </tr>
              </thead>
              <tbody>
                {formalPrintData.categories.length > 0 ? (
                  formalPrintData.categories.map((c: any, i: number) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="py-2 px-4">{c.name}</td>
                      <td className="py-2 px-4">{c.type}</td>
                      <td
                        className={`py-2 px-4 text-right font-medium ${c.type === 'Income' ? 'text-emerald-600' : 'text-rose-600'}`}
                      >
                        {formatCurrency(c.value)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-slate-500">
                      No categories registered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mb-6 print:break-inside-avoid">
            <h2 className="text-lg font-bold mb-4 border-b border-slate-200 pb-2">
              Transactions in Period
            </h2>
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="py-2 px-4 font-semibold border-b">Date</th>
                  <th className="py-2 px-4 font-semibold border-b">Category</th>
                  <th className="py-2 px-4 font-semibold border-b">Method</th>
                  <th className="py-2 px-4 font-semibold text-right border-b">Amount</th>
                </tr>
              </thead>
              <tbody>
                {formalPrintData.transactions.length > 0 ? (
                  formalPrintData.transactions.map((t: any, i: number) => (
                    <tr key={t.id || i} className="border-b border-slate-100">
                      <td className="py-2 px-4">{t.dateStr}</td>
                      <td className="py-2 px-4">{t.category}</td>
                      <td className="py-2 px-4">{t.method}</td>
                      <td
                        className={`py-2 px-4 text-right font-medium ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}
                      >
                        {t.type === 'income' ? '+' : '-'}
                        {formatCurrency(t.amount)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No transactions in this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-center text-xs text-slate-400">
            Generated on {format(new Date(), "MM/dd/yyyy 'at' HH:mm")}
          </div>
        </div>
      )}
    </>
  )
}
