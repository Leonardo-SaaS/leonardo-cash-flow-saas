import { useState, useEffect, useMemo } from 'react'
import { Plus, CalendarIcon, TrendingDown, Trash2 } from 'lucide-react'
import { format, parseISO, getMonth, getYear, getQuarter, getDate } from 'date-fns'
import { enUS } from 'date-fns/locale'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

import { ExternalExpense } from '@/types'
import {
  getExternalExpenses,
  createExternalExpense,
  deleteExternalExpense,
} from '@/services/external_expenses'
import { useRealtime } from '@/hooks/use-realtime'
import { formatCurrencyInput, parseCurrencyInput, formatCurrency } from '@/lib/formatters'

const formSchema = z.object({
  source: z.string().min(1, 'Source is required'),
  description: z.string().min(1, 'Description is required'),
  value: z.coerce.number().min(0.01, 'Amount must be greater than zero'),
  entry_date: z.date({ required_error: 'Date is required' }),
})

export default function ExternalExpenses() {
  const [expenses, setExpenses] = useState<ExternalExpense[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null)
  const { toast } = useToast()

  const [filterMonth, setFilterMonth] = useState<string>('all')
  const [filterQuarter, setFilterQuarter] = useState<string>('all')
  const [filterYear, setFilterYear] = useState<string>('all')
  const [filterPeriod, setFilterPeriod] = useState<string>('all')

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      source: '',
      description: '',
      value: undefined,
    },
  })

  const loadExpenses = async () => {
    try {
      const data = await getExternalExpenses()
      setExpenses(data)
    } catch (error) {
      console.error(error)
      toast({
        title: 'Error',
        description: 'Could not load external expenses.',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    loadExpenses()
  }, [])

  useRealtime('external_expenses', () => {
    loadExpenses()
  })

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await createExternalExpense({
        source: values.source,
        description: values.description,
        value: values.value,
        entry_date: values.entry_date.toISOString(),
      })
      toast({
        title: 'Success',
        description: 'External expense logged successfully!',
      })
      setIsDialogOpen(false)
      form.reset()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Error',
        description: 'Could not log external expense.',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteExternalExpense(id)
      toast({
        title: 'Success',
        description: 'Expense deleted successfully.',
      })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Error',
        description: 'Could not delete expense.',
        variant: 'destructive',
      })
    } finally {
      setExpenseToDelete(null)
    }
  }

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const date = parseISO(expense.entry_date)
      const m = getMonth(date).toString()
      const q = getQuarter(date).toString()
      const y = getYear(date).toString()
      const d = getDate(date)
      const p = d <= 15 ? '1' : '2'

      if (filterMonth !== 'all' && m !== filterMonth) return false
      if (filterQuarter !== 'all' && q !== filterQuarter) return false
      if (filterYear !== 'all' && y !== filterYear) return false
      if (filterPeriod !== 'all' && p !== filterPeriod) return false

      return true
    })
  }, [expenses, filterMonth, filterQuarter, filterYear, filterPeriod])

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString())

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <TrendingDown className="w-6 h-6 text-rose-600" />
            External Expenses
          </h2>
          <p className="text-slate-500">Manage and sync your external expenses.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-rose-600 hover:bg-rose-700">
              <Plus className="w-4 h-4 mr-2" />
              New Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log External Expense</DialogTitle>
              <DialogDescription>
                Fill in the details for the new expense. It will be automatically synced to the cash
                flow.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="source">Source / Destination</Label>
                <Input
                  id="source"
                  placeholder="E.g.: Supplier Payment, Random Purchase..."
                  {...form.register('source')}
                />
                {form.formState.errors.source && (
                  <p className="text-sm text-red-500">{form.formState.errors.source.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="E.g.: Materials for project..."
                  {...form.register('description')}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="value">Amount ($)</Label>
                <Controller
                  name="value"
                  control={form.control}
                  render={({ field: { onChange, value, ref } }) => (
                    <Input
                      ref={ref}
                      id="value"
                      type="text"
                      placeholder="$ 0.00"
                      value={formatCurrencyInput(String(value || ''))}
                      onChange={(e) => {
                        onChange(parseCurrencyInput(e.target.value))
                      }}
                    />
                  )}
                />
                {form.formState.errors.value && (
                  <p className="text-sm text-red-500">{form.formState.errors.value.message}</p>
                )}
              </div>
              <div className="space-y-2 flex flex-col">
                <Label>Expense Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !form.watch('entry_date') && 'text-muted-foreground',
                      )}
                    >
                      {form.watch('entry_date') ? (
                        format(form.watch('entry_date'), 'MM/dd/yyyy')
                      ) : (
                        <span>Select a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={form.watch('entry_date')}
                      onSelect={(date) => form.setValue('entry_date', date as Date)}
                      disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {form.formState.errors.entry_date && (
                  <p className="text-sm text-red-500">{form.formState.errors.entry_date.message}</p>
                )}
              </div>
              <Button type="submit" className="w-full bg-rose-600 hover:bg-rose-700">
                Save Expense
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-full sm:w-[180px]">
            <Select value={filterYear} onValueChange={setFilterYear}>
              <SelectTrigger>
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[180px]">
            <Select value={filterQuarter} onValueChange={setFilterQuarter}>
              <SelectTrigger>
                <SelectValue placeholder="Quarter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Quarters</SelectItem>
                <SelectItem value="1">1st Quarter (Q1)</SelectItem>
                <SelectItem value="2">2nd Quarter (Q2)</SelectItem>
                <SelectItem value="3">3rd Quarter (Q3)</SelectItem>
                <SelectItem value="4">4th Quarter (Q4)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[180px]">
            <Select value={filterMonth} onValueChange={setFilterMonth}>
              <SelectTrigger>
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Months</SelectItem>
                {Array.from({ length: 12 }, (_, i) => {
                  const monthName = format(new Date(2024, i, 1), 'MMMM', { locale: enUS })
                  return (
                    <SelectItem key={i} value={i.toString()} className="capitalize">
                      {monthName}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full sm:w-[180px]">
            <Select value={filterPeriod} onValueChange={setFilterPeriod}>
              <SelectTrigger>
                <SelectValue placeholder="Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Month</SelectItem>
                <SelectItem value="1">1st Half (1-15)</SelectItem>
                <SelectItem value="2">2nd Half (16-31)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead>Date</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24 text-slate-500">
                    No expenses found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="font-medium text-slate-600 whitespace-nowrap">
                      {format(parseISO(expense.entry_date), 'MM/dd/yyyy')}
                    </TableCell>
                    <TableCell>{expense.source}</TableCell>
                    <TableCell className="text-slate-500">{expense.description}</TableCell>
                    <TableCell className="text-right font-medium text-rose-600">
                      - {formatCurrency(expense.value)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => setExpenseToDelete(expense.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <AlertDialog
        open={!!expenseToDelete}
        onOpenChange={(open) => !open && setExpenseToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The external expense and its synchronized transaction in
              the cash flow will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => {
                if (expenseToDelete) handleDelete(expenseToDelete)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
