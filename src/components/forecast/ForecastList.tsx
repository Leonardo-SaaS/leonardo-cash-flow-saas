import { useEffect, useState } from 'react'
import { getForecasts, deleteForecast } from '@/services/forecasts'
import { useRealtime } from '@/hooks/use-realtime'
import type { Forecast } from '@/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useToast } from '@/hooks/use-toast'

export default function ForecastList() {
  const [forecasts, setForecasts] = useState<Forecast[]>([])
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const data = await getForecasts()
      setForecasts(data)
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    loadData()
  }, [])
  useRealtime('forecasts', () => {
    loadData()
  })

  const handleDelete = async (id: string) => {
    try {
      await deleteForecast(id)
      toast({ title: 'Previsão removida' })
    } catch (error: any) {
      toast({ title: 'Erro ao remover', variant: 'destructive' })
    }
  }

  return (
    <div className="rounded-md border bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tipo</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Valor</TableHead>
            <TableHead>Data Início</TableHead>
            <TableHead>Recorrência</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {forecasts.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-slate-500 py-8">
                Nenhuma previsão cadastrada.
              </TableCell>
            </TableRow>
          )}
          {forecasts.map((f) => (
            <TableRow key={f.id}>
              <TableCell>
                {f.type === 'income' ? (
                  <Badge
                    variant="outline"
                    className="text-emerald-600 bg-emerald-50 border-emerald-200"
                  >
                    <ArrowUpCircle className="w-3 h-3 mr-1" /> Entrada
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-rose-600 bg-rose-50 border-rose-200">
                    <ArrowDownCircle className="w-3 h-3 mr-1" /> Saída
                  </Badge>
                )}
              </TableCell>
              <TableCell className="font-medium">{f.expand?.category_id?.name}</TableCell>
              <TableCell>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                  f.value,
                )}
              </TableCell>
              <TableCell>
                {format(parseISO(f.forecast_date), 'dd/MM/yyyy', { locale: ptBR })}
              </TableCell>
              <TableCell className="capitalize">{f.recurrence}</TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(f.id)}
                  className="text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
