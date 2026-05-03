import { useState } from 'react'
import { useCashFlow } from '@/contexts/CashFlowContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Category, TransactionType } from '@/types'
import { Edit, Trash2, Plus, ShieldCheck } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

export function CategoriesSettings() {
  const { categories, addCategory, updateCategory, deleteCategory } = useCashFlow()
  const { toast } = useToast()

  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  const [name, setName] = useState('')
  const [type, setType] = useState<TransactionType>('expense')
  const [color, setColor] = useState('#6366f1')

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const openModal = (cat?: Category) => {
    setEditing(cat || null)
    setName(cat?.name || '')
    setType(cat?.type || 'expense')
    setColor(cat?.color || '#6366f1')
    setIsOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) return
    setFieldErrors({})

    try {
      if (editing) {
        await updateCategory(editing.id, { name, type, color })
        toast({ title: 'Category updated' })
      } else {
        await addCategory({ name, type, color, is_custom: true } as any)
        toast({ title: 'Category created successfully' })
      }
      setIsOpen(false)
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

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id)
      toast({ title: 'Category removed' })
    } catch (e) {
      toast({ title: 'Error removing', variant: 'destructive' })
    }
  }

  return (
    <>
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Custom Categories</CardTitle>
            <CardDescription>Create, edit or remove transaction categories.</CardDescription>
          </div>
          <Button
            onClick={() => openModal()}
            className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Category
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-4 border rounded-xl bg-white hover:bg-slate-50 transition-colors shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-full shadow-inner flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: cat.color || '#94a3b8' }}
                  >
                    {cat.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 leading-none mb-1.5">{cat.name}</p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        cat.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {cat.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!cat.is_custom ? (
                    <div className="flex items-center text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Default
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openModal(cat)}
                        className="text-slate-400 hover:text-indigo-600"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(cat.id)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Category' : 'New Category'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Category Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g.: Monthly Subscriptions"
              />
              {fieldErrors.name && <span className="text-xs text-red-500">{fieldErrors.name}</span>}
            </div>
            <div className="grid gap-2">
              <Label>Transaction Type</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as TransactionType)}
                disabled={!!editing}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Identification Color</Label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 h-12 p-1 border rounded-lg cursor-pointer bg-white"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-medium uppercase text-slate-700">{color}</span>
                  <span className="text-xs text-slate-500">Select to change</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">
              Save Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
