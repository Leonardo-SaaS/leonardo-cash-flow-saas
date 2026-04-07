import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import CardManager from '@/components/cards/CardManager'
import TransactionManager from '@/components/cards/TransactionManager'
import { CreditCard, Receipt } from 'lucide-react'

export default function Cards() {
  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Cartões</h1>
        <p className="text-slate-500">Gerencie seus cartões e controle as taxas de transação.</p>
      </div>

      <Tabs defaultValue="transactions" className="space-y-6">
        <TabsList className="bg-white border shadow-sm">
          <TabsTrigger value="transactions" className="gap-2">
            <Receipt className="w-4 h-4" /> Transações
          </TabsTrigger>
          <TabsTrigger value="cards" className="gap-2">
            <CreditCard className="w-4 h-4" /> Meus Cartões
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="space-y-6">
          <TransactionManager />
        </TabsContent>

        <TabsContent value="cards" className="space-y-6">
          <CardManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}
