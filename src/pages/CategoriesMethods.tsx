import { CategoriesSettings } from '@/components/settings/CategoriesSettings'
import { MethodsSettings } from '@/components/settings/MethodsSettings'

export default function CategoriesMethods() {
  return (
    <div className="space-y-6 animate-fade-in-up pb-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Categories & Methods</h2>
        <p className="text-slate-500">
          Manage classifications and payment methods for your cash flow.
        </p>
      </div>

      <CategoriesSettings />
      <MethodsSettings />
    </div>
  )
}
