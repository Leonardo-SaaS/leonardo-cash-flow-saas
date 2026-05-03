import { useState, useEffect } from 'react'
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
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)

  const [type, setType] = useState<TransactionType>('expense')
  const [categoryId, setCategoryId] = useState('')
  const [value, setValue] = useState('')
  const [date, setDate] = useState('')
  const [recurrence, setRecurrence] = useState<RecurrenceType>('Monthly')
  const [suggesting, setSuggesting] = useState(false)

  useEffect(() => {
    pb.collection('categories').getFullList<Category>().then(setCategories)
  }, [])

  const filteredCategories = categories.filter((c) => c.type === type)

  const handleSuggest = async () => {
    if (!categoryId || !date) {
      toast({
        title: 'Attention',
        description: 'Select a category and date first.',
        variant: 'destructive',
      })
      return
    }
    setSuggesting(true)
    try {
      const val = await suggestForecastValue(categoryId, date, type)
      setValue(val.toString())
      toast({ title: 'Suggested value applied based on history!' })
    } catch (err: any) {
      toast({
        title: 'Could not suggest',
        description: err.message || 'Not enough data',
        variant: 'destructive',
      })
    } finally {
      setSuggesting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!categoryId || !value || !date) return

    setLoading(true)
    try {
      await createForecast({
        type,
        category_id: categoryId,
        value: Number(value),
        forecast_date: new Date(date).toISOString(),
        recurrence,
      })
      toast({ title: 'Forecast added successfully!' })
      setValue('')
      setDate('')
      setCategoryId('')
    } catch (error: any) {
      toast({ title: 'Error adding', description: error.message, variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New Forecast</CardTitle>
        <CardDescription>Add a future income or expense.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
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
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select..." />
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
                <Label>Amount ($)</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-indigo-600 hover:text-indigo-700 -mr-2"
                  onClick={handleSuggest}
                  disabled={!categoryId || !date || suggesting}
                  title="Suggest based on history"
                >
                  {suggesting ? (
                    <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  ) : (
                    <Wand2 className="h-3 w-3 mr-1" />
                  )}
                  <span className="text-xs">AI Suggestion</span>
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
                <Label>Start Date</Label>
              </div>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Recurrence</Label>
            <Select value={recurrence} onValueChange={(v: RecurrenceType) => setRecurrence(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Once">Once</SelectItem>
                <SelectItem value="Monthly">Monthly</SelectItem>
                <SelectItem value="Quarterly">Quarterly</SelectItem>
                <SelectItem value="Yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Adding...' : 'Save Forecast'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
