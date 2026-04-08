import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarIcon, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { extractFieldErrors, getErrorMessage } from '@/lib/pocketbase/errors'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCashFlow } from '@/contexts/CashFlowContext'
import { TransactionType } from '@/types'
import { formatCurrencyInput, parseCurrencyInput } from '@/lib/formatters'
import { useToast } from '@/hooks/use-toast'
import { NewCategoryDialog } from './NewCategoryDialog'
import { useMethods } from '@/hooks/use-methods'
import { useAuth } from '@/hooks/use-auth'

export function TransactionForm() {
  const { categories, addTransaction } = useCashFlow()
  const { methods, loading: methodsLoading } = useMethods()
  const { toast } = useToast()
  const { user } = useAuth()

  const [type, setType] = useState<TransactionType>('income')
  const [amountStr, setAmountStr] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [method, setMethod] = useState('')
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [isLoading, setIsLoading] = useState(false)

  const filteredCategories = categories.filter((c) => c.type === type)

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmountStr(formatCurrencyInput(e.target.value))
  }

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const isFormValid =
    amountStr.trim() !== '' && categoryId !== '' && method !== '' && date !== undefined

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseCurrencyInput(amountStr)
    setFieldErrors({})

    if (!isFormValid) {
      toast({
        title: 'Campos incompletos',
        description: 'Por favor, preencha todos os campos.',
        variant: 'destructive',
      })
      return
    }

    if (amount <= 0) {
      setFieldErrors({ amount: 'O valor deve ser maior que zero.' })
      return
    }

    setIsLoading(true)

    try {
      await addTransaction({
        user_id: user?.id,
        type,
        categoryId,
        amount,
        method,
        date: date!.toISOString(),
      } as any)

      toast({
        title: 'Sucesso',
        description: 'Transação registrada com sucesso!',
        className: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      })

      setAmountStr('')
      setCategoryId('')
      setMethod('')
      setDate(new Date())
    } catch (error: unknown) {
      const extractedErrors = extractFieldErrors(error)
      if (Object.keys(extractedErrors).length > 0) {
        setFieldErrors(extractedErrors)
      } else {
        toast({
          title: 'Erro ao salvar transação',
          description: getErrorMessage(error) || 'Ocorreu um erro inesperado.',
          variant: 'destructive',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="shadow-sm border-slate-200 lg:col-span-4 h-fit animate-slide-up">
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Novo Lançamento</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs
          value={type}
          onValueChange={(val) => setType(val as TransactionType)}
          className="w-full mb-6"
        >
          <TabsList className="grid w-full grid-cols-2 bg-slate-100 p-1">
            <TabsTrigger
              value="income"
              className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all"
            >
              Entrada
            </TabsTrigger>
            <TabsTrigger
              value="expense"
              className="data-[state=active]:bg-rose-500 data-[state=active]:text-white transition-all"
            >
              Saída
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Categoria</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category">
                <SelectValue placeholder="Selecione uma categoria" />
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

          <div className="space-y-2">
            <Label htmlFor="amount">Valor</Label>
            <Input
              id="amount"
              placeholder="R$ 0,00"
              value={amountStr}
              onChange={handleAmountChange}
              className="text-lg font-medium"
            />
            {fieldErrors.amount && (
              <span className="text-xs text-red-500">{fieldErrors.amount}</span>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="method">Método de Transação</Label>
            <Select value={method} onValueChange={setMethod} disabled={methodsLoading}>
              <SelectTrigger id="method">
                <SelectValue
                  placeholder={methodsLoading ? 'Carregando...' : 'Selecione o método'}
                />
              </SelectTrigger>
              <SelectContent>
                {methods
                  .filter((m) => !m.type || m.type === 'both' || m.type === type)
                  .map((m) => (
                    <SelectItem key={m.id} value={m.name}>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: m.color }}
                        />
                        {m.name}
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Data</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !date && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP', { locale: ptBR }) : <span>Selecione uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <NewCategoryDialog />
            <Button
              type="submit"
              className="w-full sm:flex-1 bg-indigo-600 hover:bg-indigo-700"
              disabled={!isFormValid || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                'Registrar'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
