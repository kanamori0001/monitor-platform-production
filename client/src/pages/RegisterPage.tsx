import { useEffect } from 'react'
import { useLocation } from 'wouter'
import { useAuth } from '@/_core/hooks/useAuth'

export default function RegisterPage() {
  const [, setLocation] = useLocation()
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      setLocation('/dashboard')
    } else {
      setLocation('/login')
    }
  }, [user, setLocation])

  return null
}
