import { CashFlowProvider } from '@/contexts/CashFlowContext'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { TransactionForm } from '@/components/dashboard/TransactionForm'
import { TransactionHistory } from '@/components/dashboard/TransactionHistory'

export default function Index() {
  return (
    <CashFlowProvider>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Visão Geral</h2>
          <p className="text-slate-500 mt-1">Gerencie suas entradas e saídas de caixa.</p>
        </div>

        <SummaryCards />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <TransactionForm />
          <TransactionHistory />
        </div>
      </div>
    </CashFlowProvider>
  )
}
