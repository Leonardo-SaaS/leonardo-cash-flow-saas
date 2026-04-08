import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { createForecast, suggestForecastValue } from '@/services/forecasts'
import pb from '@/lib/pocketbase/client'
import type { Category, TransactionType, RecurrenceType } from '@/types'
import { Button } from '@/components/ui/button'
import { Wand2, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

export default function ForecastForm() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)

  const [type, setType] = useState<TransactionType>('expense')
  const [categoryId, setCategoryId] = useState('')
  const [value, setValue] = useState('')
  const [date, setDate] = useState('')
  const [recurrence, setRecurrence] = useState<RecurrenceType>('mensal')
  const [suggesting, setSuggesting] = useState(false)

  useEffect(() => {
    pb.collection('categories').getFullList<Category>().then(setCategories)
  }, [])

  const filteredCategories = categories.filter((c) => c.type === type)

  const handleSuggest = async () => {
    if (!categoryId || !date) {
      toast({
        title: 'Atenção',
        description: 'Selecione uma categoria e data primeiro.',
        variant: 'destructive',
      })
      return
    }
    setSuggesting(true)
    try {
      const val = await suggestForecastValue(categoryId, date, type)
      setValue(val.toString())
      toast({ title: 'Valor sugerido aplicado com base no histórico!' })
    } catch (err: any) {
      toast({
        title: 'Não foi possível sugerir',
        description: err.message || 'Dados insuficientes',
        variant: 'destructive',
      })
    } finally {
      setSuggesting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !categoryId || !value || !date) return

    setLoading(true)
    try {
      await createForecast({
        user_id: user.id,
        type,
        category_id: categoryId,
        value: Number(value),
        forecast_date: new Date(date).toISOString(),
        recurrence,
      })
      toast({ title: 'Previsão adicionada com sucesso!' })
      setValue('')
      setDate('')
      setCategoryId('')
    } catch (error: any) {
      toast({ title: 'Erro ao adicionar', description: error.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nova Previsão</CardTitle>
        <CardDescription>Adicione uma entrada ou saída futura.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select
                value={type}
                onValueChange={(v: TransactionType) => {
                  setType(v)
                  setCategoryId('')
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Entrada</SelectItem>
                  <SelectItem value="expense">Saída</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select value={categoryId} onValueChange={setCategoryId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between h-5">
                <Label>Valor (R$)</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-indigo-600 hover:text-indigo-700 -mr-2"
                  onClick={handleSuggest}
                  disabled={!categoryId || !date || suggesting}
                  title="Sugerir baseado no histórico"
                >
                  {suggesting ? (
                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  ) : (
                    <Wand2 className="h-3 w-3 mr-1" />
                  )}
                  <span className="text-xs">Sugerir IA</span>
                </Button>
              </div>
              <Input
                type="number"
                step="0.01"
                min="0"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center h-5">
                <Label>Data de Início</Label>
              </div>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Recorrência</Label>
            <Select value={recurrence} onValueChange={(v: RecurrenceType) => setRecurrence(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="única">Única</SelectItem>
                <SelectItem value="mensal">Mensal</SelectItem>
                <SelectItem value="trimestral">Trimestral</SelectItem>
                <SelectItem value="anual">Anual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Adicionando...' : 'Salvar Previsão'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
