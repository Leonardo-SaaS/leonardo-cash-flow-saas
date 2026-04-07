import { useState, useMemo } from 'react'
import { CashFlowProvider, useCashFlow } from '@/contexts/CashFlowContext'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { TransactionForm } from '@/components/dashboard/TransactionForm'
import { TransactionHistory } from '@/components/dashboard/TransactionHistory'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CalendarIcon, Filter } from 'lucide-react'
import { format, isSameDay, getMonth, getYear, getQuarter, getDate, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

type TabType = 'day' | 'month-period' | 'month' | 'quarter' | 'year'

function DashboardContent() {
  const { transactions } = useCashFlow()

  const [activeTab, setActiveTab] = useState<TabType>('month')
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [selectedMonthPeriod, setSelectedMonthPeriod] = useState<'1-10' | '11-20' | '21-end'>(
    '1-10',
  )
  const [selectedQuarter, setSelectedQuarter] = useState<number>(
    Math.floor(new Date().getMonth() / 3) + 1,
  )

  const years = useMemo(() => {
    const current = new Date().getFullYear()
    return [current - 2, current - 1, current, current + 1]
  }, [])

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const d = parseISO(t.date)
      switch (activeTab) {
        case 'day':
          return isSameDay(d, selectedDate)
        case 'month-period': {
          if (getMonth(d) !== selectedMonth || getYear(d) !== selectedYear) return false
          const day = getDate(d)
          if (selectedMonthPeriod === '1-10') return day >= 1 && day <= 10
          if (selectedMonthPeriod === '11-20') return day >= 11 && day <= 20
          if (selectedMonthPeriod === '21-end') return day >= 21
          return false
        }
        case 'month':
          return getMonth(d) === selectedMonth && getYear(d) === selectedYear
        case 'quarter':
          return getQuarter(d) === selectedQuarter && getYear(d) === selectedYear
        case 'year':
          return getYear(d) === selectedYear
        default:
          return true
      }
    })
  }, [
    transactions,
    activeTab,
    selectedDate,
    selectedMonth,
    selectedYear,
    selectedMonthPeriod,
    selectedQuarter,
  ])

  const monthNames = Array.from({ length: 12 }).map((_, i) => {
    const name = format(new Date(2024, i, 1), 'MMMM', { locale: ptBR })
    return name.charAt(0).toUpperCase() + name.slice(1)
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Visão Geral do Caixa</h2>
        <p className="text-slate-500 mt-1">
          Acompanhe suas finanças e filtre por períodos específicos.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Filter className="w-4 h-4" />
            <span>Filtros de Período</span>
          </div>
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as TabType)}
            className="w-full sm:w-auto"
          >
            <TabsList className="flex flex-wrap h-auto gap-1 bg-slate-100 p-1 rounded-lg">
              <TabsTrigger value="day" className="text-xs sm:text-sm">
                Dia
              </TabsTrigger>
              <TabsTrigger value="month-period" className="text-xs sm:text-sm">
                Período do Mês
              </TabsTrigger>
              <TabsTrigger value="month" className="text-xs sm:text-sm">
                Mês
              </TabsTrigger>
              <TabsTrigger value="quarter" className="text-xs sm:text-sm">
                Trimestre
              </TabsTrigger>
              <TabsTrigger value="year" className="text-xs sm:text-sm">
                Ano
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          {activeTab === 'day' && (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-[240px] justify-start text-left font-normal',
                    !selectedDate && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? (
                    format(selectedDate, "dd 'de' MMMM, yyyy", { locale: ptBR })
                  ) : (
                    <span>Selecione uma data</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(d) => d && setSelectedDate(d)}
                  initialFocus
                  locale={ptBR}
                />
              </PopoverContent>
            </Popover>
          )}

          {(activeTab === 'month-period' || activeTab === 'month') && (
            <Select
              value={selectedMonth.toString()}
              onValueChange={(v) => setSelectedMonth(parseInt(v))}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Selecione o mês" />
              </SelectTrigger>
              <SelectContent>
                {monthNames.map((name, i) => (
                  <SelectItem key={i} value={i.toString()}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {activeTab === 'quarter' && (
            <Select
              value={selectedQuarter.toString()}
              onValueChange={(v) => setSelectedQuarter(parseInt(v))}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Trimestre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1º Trimestre (Q1)</SelectItem>
                <SelectItem value="2">2º Trimestre (Q2)</SelectItem>
                <SelectItem value="3">3º Trimestre (Q3)</SelectItem>
                <SelectItem value="4">4º Trimestre (Q4)</SelectItem>
              </SelectContent>
            </Select>
          )}

          {(activeTab === 'month-period' ||
            activeTab === 'month' ||
            activeTab === 'quarter' ||
            activeTab === 'year') && (
            <Select
              value={selectedYear.toString()}
              onValueChange={(v) => setSelectedYear(parseInt(v))}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {activeTab === 'month-period' && (
            <div className="flex items-center gap-2 sm:border-l border-slate-200 sm:pl-3 sm:ml-1 mt-2 sm:mt-0">
              <span className="text-sm text-slate-500 mr-1">Dias:</span>
              <ToggleGroup
                type="single"
                value={selectedMonthPeriod}
                onValueChange={(v) => v && setSelectedMonthPeriod(v as any)}
                className="bg-slate-50 border border-slate-200 rounded-md p-0.5"
              >
                <ToggleGroupItem
                  value="1-10"
                  className="h-8 px-3 text-xs data-[state=on]:bg-white data-[state=on]:shadow-sm"
                >
                  1-10
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="11-20"
                  className="h-8 px-3 text-xs data-[state=on]:bg-white data-[state=on]:shadow-sm"
                >
                  11-20
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="21-end"
                  className="h-8 px-3 text-xs data-[state=on]:bg-white data-[state=on]:shadow-sm"
                >
                  21-Fim
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          )}
        </div>
      </div>

      <SummaryCards transactions={filteredTransactions} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <TransactionForm />
        <TransactionHistory transactions={filteredTransactions} />
      </div>
    </div>
  )
}

export default function Index() {
  return (
    <CashFlowProvider>
      <DashboardContent />
    </CashFlowProvider>
  )
}
