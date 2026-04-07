import { useCashFlow } from '@/contexts/CashFlowContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCurrency } from '@/lib/formatters'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Transaction } from '@/types'

export function TransactionHistory({ transactions }: { transactions: Transaction[] }) {
  const { categories } = useCashFlow()

  const getCategory = (id: string) => {
    return categories.find((c) => c.id === id)
  }

  return (
    <Card
      className="shadow-sm border-slate-200 lg:col-span-8 animate-slide-up"
      style={{ animationDelay: '100ms' }}
    >
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Transações</CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <div className="bg-slate-100 p-4 rounded-full mb-4">
              <ArrowDownRight className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-lg font-medium">Nenhuma transação encontrada</p>
            <p className="text-sm">Tente ajustar os filtros de período.</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead>Data</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="hidden sm:table-cell">Método</TableHead>
                <TableHead className="text-right">Valor</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id} className="group">
                  <TableCell className="text-slate-500 whitespace-nowrap">
                    {format(new Date(t.date), 'dd/MM/yyyy')}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'px-2.5 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1',
                        t.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700',
                      )}
                    >
                      {t.type === 'income' ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3" />
                      )}
                      {t.type === 'income' ? 'Entrada' : 'Saída'}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full shadow-inner"
                        style={{ backgroundColor: getCategory(t.categoryId)?.color || '#ccc' }}
                      />
                      {getCategory(t.categoryId)?.name || 'Desconhecida'}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-slate-500">{t.method}</TableCell>
                  <TableCell
                    className={cn(
                      'text-right font-semibold tabular-nums',
                      t.type === 'income' ? 'text-emerald-600' : 'text-rose-600',
                    )}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {formatCurrency(t.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
