import { useState, useEffect, useMemo } from 'react'
import { getReceivables, updateReceivable } from '@/services/receivables'
import { getClients } from '@/services/clients'
import { Receivable, Client } from '@/types'
import { useRealtime } from '@/hooks/use-realtime'
import {
  format,
  isBefore,
  isToday,
  addDays,
  isWithinInterval,
  startOfDay,
  endOfDay,
} from 'date-fns'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog'
import ReceivableForm from '@/components/receivables/ReceivableForm'
import ClientForm from '@/components/receivables/ClientForm'
import { CheckCircle } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { formatCurrency } from '@/lib/formatters'

export default function Receivables() {
  const [receivables, setReceivables] = useState<Receivable[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [periodFilter, setPeriodFilter] = useState('All')
  const [isReceivableOpen, setIsReceivableOpen] = useState(false)
  const [isClientOpen, setIsClientOpen] = useState(false)
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const [r, c] = await Promise.all([getReceivables(), getClients()])
      setReceivables(r)
      setClients(c)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useRealtime('receivables', () => loadData())
  useRealtime('clients', () => loadData())

  const handleMarkAsPaid = async (id: string) => {
    try {
      await updateReceivable(id, { status: 'Paid' })
      toast({ title: 'Success', description: 'Account marked as paid.' })
    } catch (e) {
      toast({ title: 'Error', description: 'Could not update.', variant: 'destructive' })
    }
  }

  const filtered = useMemo(() => {
    return receivables.filter((r) => {
      const mappedStatus = r.status === 'Pago' ? 'Paid' : 'Pending'
      if (statusFilter !== 'All' && mappedStatus !== statusFilter) return false

      const dueDate = startOfDay(new Date(r.due_date))
      const today = startOfDay(new Date())

      if (periodFilter === 'Overdue') {
        if (!isBefore(dueDate, today) || mappedStatus !== 'Pending') return false
      } else if (periodFilter === 'Today') {
        if (!isToday(dueDate)) return false
      } else if (periodFilter === '7days') {
        if (!isWithinInterval(dueDate, { start: today, end: endOfDay(addDays(today, 7)) }))
          return false
      } else if (periodFilter === '30days') {
        if (!isWithinInterval(dueDate, { start: today, end: endOfDay(addDays(today, 30)) }))
          return false
      }

      return true
    })
  }, [receivables, statusFilter, periodFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Accounts Receivable</h2>
          <p className="text-slate-500 text-sm">
            Manage receivables, pending payments, and collections.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isClientOpen} onOpenChange={setIsClientOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">New Client</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Client</DialogTitle>
                <DialogDescription className="sr-only">Form to add a client</DialogDescription>
              </DialogHeader>
              <ClientForm onSuccess={() => setIsClientOpen(false)} />
            </DialogContent>
          </Dialog>

          <Dialog open={isReceivableOpen} onOpenChange={setIsReceivableOpen}>
            <DialogTrigger asChild>
              <Button>New Receivable</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Account Receivable</DialogTitle>
                <DialogDescription className="sr-only">Form to add a receivable</DialogDescription>
              </DialogHeader>
              <ReceivableForm clients={clients} onSuccess={() => setIsReceivableOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 bg-white p-4 rounded-lg border shadow-sm">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium text-slate-500">Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium text-slate-500">Due Date Period</label>
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All periods</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
              <SelectItem value="Today">Due Today</SelectItem>
              <SelectItem value="7days">Next 7 days</SelectItem>
              <SelectItem value="30days">Next 30 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Original Amount</TableHead>
              <TableHead>Interest (%)</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                  No accounts receivable found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((r) => {
                const total = r.original_value * (1 + r.interest_rate / 100)
                const isOverdue =
                  isBefore(startOfDay(new Date(r.due_date)), startOfDay(new Date())) &&
                  (r.status === 'Pendente' || r.status === 'Pending')

                const mappedStatus = r.status === 'Pago' ? 'Paid' : 'Pending'

                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium whitespace-nowrap">
                      {r.expand?.client_id?.name || '---'}
                    </TableCell>
                    <TableCell>{r.description}</TableCell>
                    <TableCell>{formatCurrency(r.original_value)}</TableCell>
                    <TableCell>{r.interest_rate}%</TableCell>
                    <TableCell className="font-semibold text-slate-900">
                      {formatCurrency(total)}
                    </TableCell>
                    <TableCell
                      className={`whitespace-nowrap ${isOverdue ? 'text-rose-600 font-medium' : ''}`}
                    >
                      {format(new Date(r.due_date), 'MM/dd/yyyy')}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          mappedStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : isOverdue
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {mappedStatus}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {mappedStatus === 'Pending' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsPaid(r.id)}
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Pay
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
