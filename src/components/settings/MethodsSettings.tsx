import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Method } from '@/types'
import { Edit, Trash2, Plus, ShieldCheck } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { useMethods } from '@/hooks/use-methods'
import { createMethod, updateMethod, deleteMethod } from '@/services/methods'

export function MethodsSettings() {
  const { methods } = useMethods()
  const { toast } = useToast()

  const [isOpen, setIsOpen] = useState(false)
  const [editing, setEditing] = useState<Method | null>(null)

  const [name, setName] = useState('')
  const [color, setColor] = useState('#3b82f6')
  const [type, setType] = useState<'income' | 'expense' | 'both'>('both')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const openModal = (method?: Method) => {
    setEditing(method || null)
    setName(method?.name || '')
    setColor(method?.color || '#3b82f6')
    setType(method?.type || 'both')
    setIsOpen(true)
  }

  const handleSave = async () => {
    if (!name.trim()) return
    setFieldErrors({})

    const exists = methods.find(
      (m) => m.name.toLowerCase() === name.trim().toLowerCase() && m.id !== editing?.id,
    )

    if (exists) {
      setFieldErrors({ name: 'A method with this name already exists.' })
      toast({
        title: 'Validation Error',
        description: 'A method with this name already exists.',
        variant: 'destructive',
      })
      return
    }

    try {
      if (editing) {
        await updateMethod(editing.id, { name, color, type })
        toast({ title: 'Method updated' })
      } else {
        await createMethod({ name, color, type, is_custom: true })
        toast({ title: 'Method created successfully' })
      }
      setIsOpen(false)
    } catch (error: any) {
      if (error.response?.data) {
        const errors: Record<string, string> = {}
        Object.entries(error.response.data).forEach(([key, val]: any) => {
          errors[key] = val.message
        })
        setFieldErrors(errors)
      } else {
        toast({ title: 'Error saving method', variant: 'destructive' })
      }
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMethod(id)
      toast({ title: 'Method removed' })
    } catch (e) {
      toast({ title: 'Error removing', variant: 'destructive' })
    }
  }

  return (
    <>
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <CardTitle>Transaction Methods</CardTitle>
            <CardDescription>Manage your payment and receipt methods.</CardDescription>
          </div>
          <Button
            onClick={() => openModal()}
            className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Method
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {methods.map((method) => (
              <div
                key={method.id}
                className="flex items-center justify-between p-4 border rounded-xl bg-white hover:bg-slate-50 transition-colors shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="w-10 h-10 rounded-full shadow-inner flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: method.color || '#94a3b8' }}
                  >
                    {method.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 leading-none mb-1.5">{method.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center text-[10px] font-semibold tracking-wider uppercase text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {method.type === 'income'
                      ? 'Income'
                      : method.type === 'expense'
                        ? 'Expense'
                        : 'Both'}
                  </div>
                  {!method.is_custom ? (
                    <div className="flex items-center text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full ml-2">
                      <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Default
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openModal(method)}
                        className="text-slate-400 hover:text-indigo-600"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete method?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete the method "{method.name}"? This
                              action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(method.id)}
                              className="bg-rose-500 hover:bg-rose-600 text-white"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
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
            <DialogTitle>{editing ? 'Edit Method' : 'New Method'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Method Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g.: Meal Voucher"
              />
              {fieldErrors.name && <span className="text-xs text-red-500">{fieldErrors.name}</span>}
            </div>
            <div className="grid gap-2">
              <Label>Transaction Type</Label>
              <Select value={type} onValueChange={(val: any) => setType(val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">Both (Income and Expense)</SelectItem>
                  <SelectItem value="income">Income Only</SelectItem>
                  <SelectItem value="expense">Expense Only</SelectItem>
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
              Save Method
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
