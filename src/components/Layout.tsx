import { Outlet, Link, useLocation } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  LayoutDashboard,
  Settings,
  Search,
  LogOut,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Calendar,
  BriefcaseBusiness,
  PieChart as PieChartIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/hooks/use-auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function Layout() {
  const location = useLocation()
  const { user, signOut } = useAuth()
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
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
                { path: '/cards', label: 'Cartões', icon: CreditCard },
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
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-slate-900 leading-none">
                {user?.name || 'Usuário'}
              </p>
              <p className="text-xs text-slate-500 mt-1">{user?.email}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger className="outline-none">
                <Avatar className="h-10 w-10 border-2 border-indigo-100 cursor-pointer">
                  <AvatarImage
                    src={`https://img.usecurling.com/ppl/thumbnail?seed=${user?.id || '1'}`}
                  />
                  <AvatarFallback>
                    {user?.name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={signOut} className="text-rose-600 cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair da Conta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {/* Mobile Nav */}
        <div className="md:hidden border-t bg-slate-50 px-4 py-2 flex overflow-x-auto gap-2 scrollbar-none">
          {[
            { path: '/', label: 'Dashboard', icon: LayoutDashboard },
            { path: '/cards', label: 'Cartões', icon: CreditCard },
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
