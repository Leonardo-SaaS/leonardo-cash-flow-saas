import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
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
import { useCashFlow } from '@/contexts/CashFlowContext'
import { TransactionType } from '@/types'
import { useToast } from '@/hooks/use-toast'
import { Plus } from 'lucide-react'

export function NewCategoryDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const { addCategory } = useCashFlow()
  const { toast } = useToast()

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const handleSave = async () => {
    if (!name.trim()) return
    setFieldErrors({})

    try {
      await addCategory({
        name,
        type,
        color: type === 'income' ? '#10b981' : '#f43f5e',
        is_custom: true,
      } as any)
      toast({
        title: 'Sucesso!',
        description: 'Nova categoria adicionada.',
      })
      setOpen(false)
      setName('')
      setType('expense')
    } catch (error: any) {
      if (error instanceof Error && error.message === 'Uma categoria com este nome já existe.') {
        setFieldErrors({ name: error.message })
        toast({ title: 'Erro de validação', description: error.message, variant: 'destructive' })
      } else if (error.response?.data) {
        const errors: Record<string, string> = {}
        Object.entries(error.response.data).forEach(([key, val]: any) => {
          errors[key] = val.message
        })
        setFieldErrors(errors)
      } else {
        toast({ title: 'Erro ao salvar categoria', variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" type="button" className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Nova Categoria
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nova Categoria</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Nome da Categoria</Label>
            <Input
              id="name"
              placeholder="Ex: Assinaturas"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {fieldErrors.name && <span className="text-xs text-red-500">{fieldErrors.name}</span>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="type">Tipo Padrão</Label>
            <Select value={type} onValueChange={(val) => setType(val as TransactionType)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Entrada</SelectItem>
                <SelectItem value="expense">Saída</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
