import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Settings,
  Search,
  TrendingUp,
  TrendingDown,
  Calendar,
  BriefcaseBusiness,
  PieChart as PieChartIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Layout() {
  const location = useLocation()
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <div className="bg-amber-100 text-amber-800 px-4 py-2 text-sm text-center font-medium flex items-center justify-center gap-2">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        Modo Demo: Os dados são locais e não serão salvos. Serão perdidos ao recarregar a página.
      </div>
      <header className="sticky top-0 z-20 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-xl shadow-inner">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-slate-900 hidden sm:block">
                Gestor Financeiro
              </h1>
              <h1 className="text-xl font-bold text-slate-900 sm:hidden">GF</h1>
            </Link>
            <nav className="hidden md:flex ml-8 gap-1">
              {[
                { path: '/', label: 'Dashboard', icon: LayoutDashboard },
                { path: '/contas-a-receber', label: 'A Receber', icon: TrendingUp },
                { path: '/external-entries', label: 'Entradas Ext.', icon: BriefcaseBusiness },
                { path: '/external-expenses', label: 'Saídas Ext.', icon: TrendingDown },
                { path: '/previsao', label: 'Previsão', icon: Calendar },
                { path: '/reports', label: 'Relatórios', icon: PieChartIcon },
                { path: '/search', label: 'Busca Avançada', icon: Search },
                { path: '/settings', label: 'Configurações', icon: Settings },
              ].map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
        {/* Mobile Nav */}
        <div className="md:hidden border-t bg-slate-50 px-4 py-2 flex overflow-x-auto gap-2 scrollbar-none">
          {[
            { path: '/', label: 'Dashboard', icon: LayoutDashboard },
            { path: '/contas-a-receber', label: 'A Receber', icon: TrendingUp },
            { path: '/external-entries', label: 'Entradas Ext.', icon: BriefcaseBusiness },
            { path: '/external-expenses', label: 'Saídas Ext.', icon: TrendingDown },
            { path: '/previsao', label: 'Previsão', icon: Calendar },
            { path: '/reports', label: 'Relatórios', icon: PieChartIcon },
            { path: '/search', label: 'Busca Avançada', icon: Search },
            { path: '/settings', label: 'Configurações', icon: Settings },
          ].map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors',
                  isActive ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200',
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </div>
      </header>
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 relative">
        <Outlet />
      </main>
    </div>
  )
}
