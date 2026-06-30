import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Loader2, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/stores/auth-context'
import { authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function OtpLoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { loginWithOtp } = useAuth()
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (USE_MOCK) {
        await new Promise((r) => setTimeout(r, 800))
      } else {
        await authApi.sendOtp(phone)
      }
      setStep('otp')
      toast({ title: 'OTP sent', description: USE_MOCK ? 'Use 123456 for demo' : 'Check your phone', variant: 'success' })
    } catch (err) {
      toast({
        title: 'Failed to send OTP',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await loginWithOtp(phone, otp)
      toast({ title: 'Login successful!', variant: 'success' })
      navigate('/dashboard')
    } catch (err) {
      toast({
        title: 'Invalid OTP',
        description: err instanceof Error ? err.message : 'Please try again',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t('auth.otpLogin')}</h1>
        <p className="text-muted-foreground mt-1">Login securely with your phone number</p>
      </div>

      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="phone">{t('auth.phone')}</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('auth.sendOtp')}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">Enter 6-digit OTP</Label>
            <Input
              id="otp"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              required
              className="text-center text-2xl tracking-widest"
            />
            <p className="text-xs text-muted-foreground">Sent to {phone}</p>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('auth.verifyOtp')}
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={() => setStep('phone')}>
            Change phone number
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="text-primary hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="h-3 w-3" /> Back to login
        </Link>
      </p>
    </motion.div>
  )
}
