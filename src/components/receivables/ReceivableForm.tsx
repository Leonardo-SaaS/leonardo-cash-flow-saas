import { useState } from 'react'
import { createReceivable } from '@/services/receivables'
import { Client } from '@/types'
import { extractFieldErrors } from '@/lib/pocketbase/errors'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

export default function ReceivableForm({
  clients,
  onSuccess,
}: {
  clients: Client[]
  onSuccess: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { toast } = useToast()

  const [clientId, setClientId] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    if (!clientId) {
      setErrors({ client_id: 'Selecione um cliente' })
      setLoading(false)
      return
    }

    const fd = new FormData(e.currentTarget)
    const dueDateString = fd.get('due_date') as string
    // Avoid timezone shifting by parsing strictly as local noon or using string + 'T12:00:00Z'
    const dueIso = new Date(`${dueDateString}T12:00:00`).toISOString()

    const data = {
      client_id: clientId,
      description: fd.get('description') as string,
      original_value: parseFloat(fd.get('original_value') as string),
      interest_rate: parseFloat(fd.get('interest_rate') as string) || 0,
      due_date: dueIso,
      status: 'Pendente' as const,
    }

    if (data.original_value <= 0) {
      setErrors({ original_value: 'O valor deve ser positivo' })
      setLoading(false)
      return
    }
    if (data.interest_rate < 0) {
      setErrors({ interest_rate: 'A taxa não pode ser negativa' })
      setLoading(false)
      return
    }

    try {
      await createReceivable(data)
      toast({ title: 'Sucesso', description: 'Conta a receber adicionada.' })
      onSuccess()
    } catch (err) {
      setErrors(extractFieldErrors(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      <div className="space-y-2">
        <Label>Cliente *</Label>
        <Select value={clientId} onValueChange={setClientId}>
          <SelectTrigger>
            <SelectValue placeholder="Selecione..." />
          </SelectTrigger>
          <SelectContent>
            {clients.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.client_id && <p className="text-xs text-rose-500">{errors.client_id}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Descrição *</Label>
        <Input id="description" name="description" required />
        {errors.description && <p className="text-xs text-rose-500">{errors.description}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="original_value">Valor Original (R$) *</Label>
          <Input
            id="original_value"
            name="original_value"
            type="number"
            step="0.01"
            min="0.01"
            required
          />
          {errors.original_value && (
            <p className="text-xs text-rose-500">{errors.original_value}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="interest_rate">Taxa Juros (%)</Label>
          <Input
            id="interest_rate"
            name="interest_rate"
            type="number"
            step="0.01"
            min="0"
            defaultValue="0"
          />
          {errors.interest_rate && <p className="text-xs text-rose-500">{errors.interest_rate}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="due_date">Data de Vencimento *</Label>
        <Input id="due_date" name="due_date" type="date" required />
        {errors.due_date && <p className="text-xs text-rose-500">{errors.due_date}</p>}
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Salvar
      </Button>
    </form>
  )
}
