import { CategoriesSettings } from '@/components/settings/CategoriesSettings'
import { MethodsSettings } from '@/components/settings/MethodsSettings'

export default function Settings() {
  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Configurações</h2>
        <p className="text-slate-500">
          Gerencie as classificações e preferências do seu fluxo de caixa.
        </p>
      </div>

      <CategoriesSettings />
      <MethodsSettings />
    </div>
  )
}
