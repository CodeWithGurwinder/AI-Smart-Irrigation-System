import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export function EmailVerificationPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setStatus('error')
        return
      }
      try {
        if (USE_MOCK) {
          await new Promise((r) => setTimeout(r, 1500))
        } else {
          await authApi.verifyEmail(token)
        }
        setStatus('success')
      } catch {
        setStatus('error')
      }
    }
    void verify()
  }, [token])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center text-center py-8"
    >
      {status === 'loading' && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <h1 className="text-2xl font-bold">Verifying your email...</h1>
          <p className="text-muted-foreground mt-2">Please wait a moment</p>
        </>
      )}
      {status === 'success' && (
        <>
          <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
          <h1 className="text-2xl font-bold">Email Verified!</h1>
          <p className="text-muted-foreground mt-2 mb-6">
            Your email has been successfully verified. You can now access all features.
          </p>
          <Link to="/login">
            <Button>Continue to Login</Button>
          </Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="h-12 w-12 text-destructive mb-4" />
          <h1 className="text-2xl font-bold">Verification Failed</h1>
          <p className="text-muted-foreground mt-2 mb-6">
            The verification link is invalid or has expired.
          </p>
          <Link to="/login">
            <Button variant="outline">Back to Login</Button>
          </Link>
        </>
      )}
    </motion.div>
  )
}
