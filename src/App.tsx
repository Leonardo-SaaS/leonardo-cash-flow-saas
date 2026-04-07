import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import Settings from './pages/Settings'
import Search from './pages/Search'
import Cards from './pages/Cards'
import Receivables from './pages/Receivables'
import Forecast from './pages/Forecast'
import ExternalEntries from './pages/ExternalEntries'
import ExternalExpenses from './pages/ExternalExpenses'
import Reports from './pages/Reports'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import { AuthProvider, useAuth } from './hooks/use-auth'
import { CashFlowProvider } from './contexts/CashFlowContext'

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth()
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  return <CashFlowProvider>{children}</CashFlowProvider>
}

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/forgot-password" element={<ForgotPassword />} />
    <Route
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route path="/" element={<Index />} />
      <Route path="/cards" element={<Cards />} />
      <Route path="/contas-a-receber" element={<Receivables />} />
      <Route path="/previsao" element={<Forecast />} />
      <Route path="/external-entries" element={<ExternalEntries />} />
      <Route path="/external-expenses" element={<ExternalExpenses />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="/search" element={<Search />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
)

const App = () => (
  <AuthProvider>
    <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppRoutes />
      </TooltipProvider>
    </BrowserRouter>
  </AuthProvider>
)

export default App
