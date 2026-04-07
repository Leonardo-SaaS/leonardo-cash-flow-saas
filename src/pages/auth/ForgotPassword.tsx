import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { KeyRound } from 'lucide-react'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)

    if (error) {
      toast({
        title: 'Erro',
        description: 'Não foi possível solicitar a recuperação. Verifique o e-mail informado.',
        variant: 'destructive',
      })
    } else {
      setSuccess(true)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-indigo-100 p-3 rounded-xl mb-4">
            <KeyRound className="h-6 w-6 text-indigo-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Recuperar senha</h1>
          <p className="text-sm text-slate-500 mt-2 text-center">
            Informe seu e-mail para receber as instruções de recuperação.
          </p>
        </div>

        {success ? (
          <div className="text-center space-y-6">
            <div className="bg-emerald-50 text-emerald-800 p-4 rounded-lg text-sm border border-emerald-100">
              Um e-mail de recuperação foi enviado para <strong>{email}</strong>.
            </div>
            <Link to="/login">
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                Voltar para o Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail cadastrado</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700"
              disabled={loading}
            >
              {loading ? 'Enviando...' : 'Enviar instruções'}
            </Button>
          </form>
        )}

        {!success && (
          <div className="mt-6 text-center text-sm">
            <Link to="/login" className="text-indigo-600 hover:underline font-medium">
              Voltar para o Login
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
