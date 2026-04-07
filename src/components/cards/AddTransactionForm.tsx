import { useState } from 'react'
import { createCardTransaction } from '@/services/card_transactions'
import { Card } from '@/types'
import { toast } from 'sonner'
import { Card as UICard, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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

export default function AddTransactionForm({ cards, userId }: { cards: Card[]; userId: string }) {
  const [cardId, setCardId] = useState('')
  const [gross, setGross] = useState('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)

  const selectedCard = cards.find((c) => c.id === cardId)
  const tax = selectedCard?.tax_percentage || 0
  const net = gross ? (parseFloat(gross) - (parseFloat(gross) * tax) / 100).toFixed(2) : '0.00'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardId || !gross || !date) {
      toast.error('Preencha todos os campos')
      return
    }
    setLoading(true)
    try {
      await createCardTransaction({
        user_id: userId,
        card_id: cardId,
        gross_value: parseFloat(gross),
        tax_percentage: tax,
        net_value: parseFloat(net),
        transaction_date: new Date(date).toISOString(),
      })
      toast.success('Transação registrada!')
      setGross('')
      setDate('')
      setCardId('')
    } catch {
      toast.error('Erro ao salvar os dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <UICard>
      <CardHeader>
        <CardTitle className="text-lg">Nova Transação</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div className="space-y-2 md:col-span-2">
            <Label>Cartão</Label>
            <Select value={cardId} onValueChange={setCardId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {cards.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} ({c.type === 'credit' ? 'Crédito' : 'Débito'})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valor Bruto (R$)</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={gross}
              onChange={(e) => setGross(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label>Data e Hora</Label>
            <Input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="md:col-span-5 flex items-center justify-between pt-2 border-t mt-2">
            <div className="text-sm">
              Taxa aplicada: <span className="font-semibold">{tax}%</span>
              <span className="mx-2 text-slate-300">|</span>
              Valor Líquido: <span className="font-bold text-emerald-600">R$ {net}</span>
            </div>
            <Button type="submit" disabled={loading || cards.length === 0}>
              Registrar
            </Button>
          </div>
        </form>
      </CardContent>
    </UICard>
  )
}
