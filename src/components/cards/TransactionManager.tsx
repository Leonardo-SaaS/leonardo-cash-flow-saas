import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useRealtime } from '@/hooks/use-realtime'
import { getCardTransactions, deleteCardTransaction } from '@/services/card_transactions'
import { getCards } from '@/services/cards'
import { CardTransaction, Card } from '@/types'
import { toast } from 'sonner'
import { Card as UICard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Trash2 } from 'lucide-react'
import AddTransactionForm from './AddTransactionForm'

export default function TransactionManager() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<CardTransaction[]>([])
  const [cards, setCards] = useState<Card[]>([])

  // Filters
  const [filterPeriodDay, setFilterPeriodDay] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('')
  const [filterMonth, setFilterMonth] = useState<string>('all')
  const [filterYear, setFilterYear] = useState<string>('all')
  const [filterQuarter, setFilterQuarter] = useState<string>('all')
  const [filterFortnight, setFilterFortnight] = useState<string>('all')

  const loadData = async () => {
    try {
      const [txs, cds] = await Promise.all([getCardTransactions(), getCards()])
      setTransactions(txs)
      setCards(cds)
    } catch {
      toast.error('Erro ao carregar dados')
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('card_transactions', () => {
    loadData()
  })
  useRealtime('cards', () => {
    loadData()
  })

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const dateObj = new Date(tx.transaction_date)
      const hour = dateObj.getHours()
      const day = dateObj.getDate()
      const month = dateObj.getMonth() + 1
      const year = dateObj.getFullYear()
      const quarter = Math.floor((dateObj.getMonth() + 3) / 3)

      if (filterPeriodDay !== 'all') {
        if (filterPeriodDay === 'morning' && (hour < 6 || hour >= 12)) return false
        if (filterPeriodDay === 'afternoon' && (hour < 12 || hour >= 18)) return false
        if (filterPeriodDay === 'night' && hour >= 6 && hour < 18) return false
      }

      if (filterDate) {
        const [fYear, fMonth, fDay] = filterDate.split('-').map(Number)
        if (day !== fDay || month !== fMonth || year !== fYear) return false
      }

      if (filterMonth !== 'all' && month.toString() !== filterMonth) return false
      if (filterYear !== 'all' && year.toString() !== filterYear) return false
      if (filterQuarter !== 'all' && quarter.toString() !== filterQuarter) return false

      if (filterFortnight !== 'all') {
        if (filterFortnight === '1' && day > 15) return false
        if (filterFortnight === '2' && day <= 15) return false
      }

      return true
    })
  }, [
    transactions,
    filterPeriodDay,
    filterDate,
    filterMonth,
    filterYear,
    filterQuarter,
    filterFortnight,
  ])

  return (
    <div className="space-y-6">
      <AddTransactionForm cards={cards} userId={user?.id || ''} />

      <UICard>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Transações Registradas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6 bg-slate-50 p-3 rounded-lg border">
            <div>
              <Label className="text-xs mb-1 block">Período do Dia</Label>
              <Select value={filterPeriodDay} onValueChange={setFilterPeriodDay}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="morning">Manhã (06-12)</SelectItem>
                  <SelectItem value="afternoon">Tarde (12-18)</SelectItem>
                  <SelectItem value="night">Noite (18-06)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Data Específica</Label>
              <Input
                type="date"
                className="h-8 text-xs"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
              />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Mês</Label>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {Array.from({ length: 12 }, (_, i) => (
                    <SelectItem key={i + 1} value={(i + 1).toString()}>
                      Mês {i + 1}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Ano</Label>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2026">2026</SelectItem>
                  <SelectItem value="2027">2027</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Trimestre</Label>
              <Select value={filterQuarter} onValueChange={setFilterQuarter}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="1">1º Tri</SelectItem>
                  <SelectItem value="2">2º Tri</SelectItem>
                  <SelectItem value="3">3º Tri</SelectItem>
                  <SelectItem value="4">4º Tri</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Quinzena</Label>
              <Select value={filterFortnight} onValueChange={setFilterFortnight}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="1">1ª (1-15)</SelectItem>
                  <SelectItem value="2">2ª (16+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Cartão</TableHead>
                  <TableHead className="text-right">Valor Bruto</TableHead>
                  <TableHead className="text-right">Taxa (%)</TableHead>
                  <TableHead className="text-right">Valor Líquido</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                      Nenhuma transação encontrada.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(tx.transaction_date).toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {tx.expand?.card_id?.name || 'Desconhecido'}
                        </span>
                        <span className="text-xs text-slate-500 ml-2 block sm:inline">
                          ({tx.expand?.card_id?.bank})
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-rose-600 font-medium">
                        R$ {tx.gross_value.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">{tx.tax_percentage}%</TableCell>
                      <TableCell className="text-right text-emerald-600 font-medium">
                        R$ {tx.net_value.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={async () => {
                            if (confirm('Excluir transação?')) {
                              try {
                                await deleteCardTransaction(tx.id)
                                toast.success('Excluída')
                              } catch {
                                toast.error('Erro')
                              }
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </UICard>
    </div>
  )
}
