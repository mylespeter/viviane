// app/dashboard/page.tsx
'use client'

import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { Loader } from '@/components/ui/Loader'
import ManagerDashboard from '../manager/page'
import ClientDashboard from '../client/page'

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" />
      </div>
    )
  }

  if (!user) return null

  // Router vers le bon dashboard selon le rôle
  switch (user.role) {
    case 'agent':
      return <ManagerDashboard />
    case 'manager':
      return <ManagerDashboard/>
    case 'client':
      return <ClientDashboard />
    default:
      return <div>Rôle non reconnu</div>
  }
}