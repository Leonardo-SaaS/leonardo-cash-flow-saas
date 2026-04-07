import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useRealtime } from '@/hooks/use-realtime'
import { getCards, createCard, deleteCard } from '@/services/cards'
import { Card, CardType } from '@/types'
import { toast } from 'sonner'
import { extractFieldErrors } from '@/lib/pocketbase/errors'
import { Card as UICard, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Trash2, CreditCard } from 'lucide-react'

export default function CardManager() {
  const { user } = useAuth()
  const [cards, setCards] = useState<Card[]>([])

  const loadCards = async () => {
    try {
      const data = await getCards()
      setCards(data)
    } catch {
      toast.error('Erro ao carregar cartões')
    }
  }

  useEffect(() => {
    loadCards()
  }, [])
  useRealtime('cards', () => {
    loadCards()
  })

  const debitCards = cards.filter((c) => c.type === 'debit')
  const creditCards = cards.filter((c) => c.type === 'credit')

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <CardSection type="debit" title="Débito" cards={debitCards} userId={user?.id} />
      <CardSection type="credit" title="Crédito" cards={creditCards} userId={user?.id} />
    </div>
  )
}

function CardSection({
  type,
  title,
  cards,
  userId,
}: {
  type: CardType
  title: string
  cards: Card[]
  userId: string
}) {
  const [name, setName] = useState('')
  const [bank, setBank] = useState('')
  const [tax, setTax] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !bank || !tax) {
      toast.error('Preencha todos os campos')
      return
    }
    setLoading(true)
    setErrors({})
    try {
      await createCard({
        name,
        bank,
        tax_percentage: parseFloat(tax),
        type,
        user_id: userId,
      })
      toast.success('Cartão adicionado com sucesso!')
      setName('')
      setBank('')
      setTax('')
    } catch (error) {
      toast.error('Erro ao salvar os dados. Tente novamente.')
      setErrors(extractFieldErrors(error))
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este cartão?')) return
    try {
      await deleteCard(id)
      toast.success('Cartão excluído')
    } catch {
      toast.error('Erro ao excluir cartão')
    }
  }

  return (
    <UICard>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-indigo-500" />
          Cartões de {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleAdd} className="space-y-4 bg-slate-50 p-4 rounded-lg border">
          <div className="space-y-2">
            <Label>Nome do Cartão</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Visa Principal"
            />
            {errors.name && <p className="text-sm text-rose-500">{errors.name}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Banco</Label>
              <Input
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                placeholder="Ex: Nubank"
              />
              {errors.bank && <p className="text-sm text-rose-500">{errors.bank}</p>}
            </div>
            <div className="space-y-2">
              <Label>Taxa (%)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                placeholder="Ex: 1.99"
              />
              {errors.tax_percentage && (
                <p className="text-sm text-rose-500">{errors.tax_percentage}</p>
              )}
            </div>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            Adicionar Cartão
          </Button>
        </form>

        <div className="space-y-3">
          {cards.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">Nenhum cartão cadastrado.</p>
          ) : (
            cards.map((card) => (
              <div
                key={card.id}
                className="flex items-center justify-between p-3 border rounded-md bg-white shadow-sm"
              >
                <div>
                  <p className="font-medium text-slate-900">{card.name}</p>
                  <p className="text-xs text-slate-500">
                    {card.bank} • Taxa: {card.tax_percentage}%
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(card.id)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </UICard>
  )
}
