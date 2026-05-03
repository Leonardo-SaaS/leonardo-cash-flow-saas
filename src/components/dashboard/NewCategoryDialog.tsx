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
        title: 'Success!',
        description: 'New category added.',
      })
      setOpen(false)
      setName('')
      setType('expense')
    } catch (error: any) {
      if (error instanceof Error && error.message === 'A category with this name already exists.') {
        setFieldErrors({ name: error.message })
        toast({ title: 'Validation Error', description: error.message, variant: 'destructive' })
      } else if (error.response?.data) {
        const errors: Record<string, string> = {}
        Object.entries(error.response.data).forEach(([key, val]: any) => {
          errors[key] = val.message
        })
        setFieldErrors(errors)
      } else {
        toast({ title: 'Error saving category', variant: 'destructive' })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" type="button" className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Add New Category
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>New Category</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Category Name</Label>
            <Input
              id="name"
              placeholder="E.g.: Subscriptions"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {fieldErrors.name && <span className="text-xs text-red-500">{fieldErrors.name}</span>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="type">Default Type</Label>
            <Select value={type} onValueChange={(val) => setType(val as TransactionType)}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
