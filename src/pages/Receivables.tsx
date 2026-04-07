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

export default function Receivables() {
  const [receivables, setReceivables] = useState<Receivable[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [statusFilter, setStatusFilter] = useState('Todos')
  const [periodFilter, setPeriodFilter] = useState('Todos')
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
      await updateReceivable(id, { status: 'Pago' })
      toast({ title: 'Sucesso', description: 'Conta marcada como paga.' })
    } catch (e) {
      toast({ title: 'Erro', description: 'Não foi possível atualizar.', variant: 'destructive' })
    }
  }

  const filtered = useMemo(() => {
    return receivables.filter((r) => {
      if (statusFilter !== 'Todos' && r.status !== statusFilter) return false

      const dueDate = startOfDay(new Date(r.due_date))
      const today = startOfDay(new Date())

      if (periodFilter === 'Vencido') {
        if (!isBefore(dueDate, today) || r.status !== 'Pendente') return false
      } else if (periodFilter === 'Hoje') {
        if (!isToday(dueDate)) return false
      } else if (periodFilter === '7dias') {
        if (!isWithinInterval(dueDate, { start: today, end: endOfDay(addDays(today, 7)) }))
          return false
      } else if (periodFilter === '30dias') {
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
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Contas a Receber</h2>
          <p className="text-slate-500 text-sm">Gerencie recebíveis, pendências e cobranças.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isClientOpen} onOpenChange={setIsClientOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">Novo Cliente</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Cliente</DialogTitle>
                <DialogDescription className="sr-only">
                  Formulário para adicionar cliente
                </DialogDescription>
              </DialogHeader>
              <ClientForm onSuccess={() => setIsClientOpen(false)} />
            </DialogContent>
          </Dialog>

          <Dialog open={isReceivableOpen} onOpenChange={setIsReceivableOpen}>
            <DialogTrigger asChild>
              <Button>Novo Recebível</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Adicionar Conta a Receber</DialogTitle>
                <DialogDescription className="sr-only">
                  Formulário para adicionar conta a receber
                </DialogDescription>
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
              <SelectValue placeholder="Filtrar por Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos</SelectItem>
              <SelectItem value="Pendente">Pendente</SelectItem>
              <SelectItem value="Pago">Pago</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium text-slate-500">Período de Vencimento</label>
          <Select value={periodFilter} onValueChange={setPeriodFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos os períodos</SelectItem>
              <SelectItem value="Vencido">Vencido</SelectItem>
              <SelectItem value="Hoje">Vencendo Hoje</SelectItem>
              <SelectItem value="7dias">Próximos 7 dias</SelectItem>
              <SelectItem value="30dias">Próximos 30 dias</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Valor Original</TableHead>
              <TableHead>Juros (%)</TableHead>
              <TableHead>Valor Total</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-slate-500">
                  Nenhuma conta a receber encontrada.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((r) => {
                const total = r.original_value * (1 + r.interest_rate / 100)
                const isOverdue =
                  isBefore(startOfDay(new Date(r.due_date)), startOfDay(new Date())) &&
                  r.status === 'Pendente'

                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium whitespace-nowrap">
                      {r.expand?.client_id?.name || '---'}
                    </TableCell>
                    <TableCell>{r.description}</TableCell>
                    <TableCell>R$ {r.original_value.toFixed(2)}</TableCell>
                    <TableCell>{r.interest_rate}%</TableCell>
                    <TableCell className="font-semibold text-slate-900">
                      R$ {total.toFixed(2)}
                    </TableCell>
                    <TableCell
                      className={`whitespace-nowrap ${isOverdue ? 'text-rose-600 font-medium' : ''}`}
                    >
                      {format(new Date(r.due_date), 'dd/MM/yyyy')}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          r.status === 'Pago'
                            ? 'bg-emerald-100 text-emerald-700'
                            : isOverdue
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {r.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {r.status === 'Pendente' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsPaid(r.id)}
                          className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Pagar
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
