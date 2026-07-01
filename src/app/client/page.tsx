// app/dashboard/client/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { 
  ArrowUpRight, Calendar, Clock, CreditCard, 
  Home, Plus, User, Loader2
} from 'lucide-react'

type Booking = {
  id: number
  room_id: number
  amount: number
  status: string
  payment_status: string
  checkin_date: string | null
  checkout_date: string | null
  created_at: string
  rooms?: {
    room_number: string
    details?: { type: string; price: number; images: string[]; capacity: number }[]
  }
}

type Stats = {
  total: number
  active: number
  upcoming: number
  spent: number
}

export default function ClientDashboard() {
  const { user } = useAuth()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, upcoming: 0, spent: 0 })

  useEffect(() => {
    if (user) fetchData()
  }, [user])

  const fetchData = async () => {
    if (!user?.id) return
    try {
      const { data } = await supabase
        .from('bookings')
        .select(`*, rooms:room_id(room_number, details:room_details(type, price, images, capacity))`)
        .eq('client_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        setBookings(data)
        const today = new Date().toISOString().split('T')[0]
        const active = data.filter(b => 
          b.status === 'confirmed' && b.payment_status === 'paid' &&
          b.checkin_date && b.checkout_date &&
          b.checkin_date <= today && b.checkout_date >= today
        )
        setStats({
          total: data.length,
          active: active.length,
          upcoming: data.filter(b => b.checkin_date && b.checkin_date > today && b.status === 'confirmed').length,
          spent: data.filter(b => b.payment_status === 'paid').reduce((sum, b) => sum + (b.amount || 0), 0)
        })
      }
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: string) => new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  
  const nights = (checkin: string | null, checkout: string | null) => {
    if (!checkin || !checkout) return 1
    return Math.max(1, Math.ceil((new Date(checkout).getTime() - new Date(checkin).getTime()) / (1000 * 60 * 60 * 24)))
  }

  const today = new Date().toISOString().split('T')[0]
  const activeBooking = bookings.find(b => 
    b.status === 'confirmed' && b.payment_status === 'paid' &&
    b.checkin_date && b.checkout_date &&
    b.checkin_date <= today && b.checkout_date >= today
  )
  const upcoming = bookings.filter(b => b.checkin_date && b.checkin_date > today && b.status === 'confirmed').slice(0, 5)
  const recent = bookings.filter(b => b.payment_status === 'paid').slice(0, 5)

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gray-300" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-xl font-medium text-gray-900">{user?.username || 'Client'}</h1>
            <p className="text-sm text-gray-400 mt-1">{user?.email}</p>
          </div>
          <button
            onClick={() => router.push('/dashboard/client/rooms')}
            className="flex items-center gap-2 px-4 py-2 bg-black text-white text-sm hover:bg-gray-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Réserver
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-8 mb-12">
          <div>
            <p className="text-3xl font-light text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">Réservations</p>
          </div>
          <div>
            <p className="text-3xl font-light text-emerald-600">{stats.active}</p>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">En cours</p>
          </div>
          <div>
            <p className="text-3xl font-light text-gray-900">{stats.upcoming}</p>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">À venir</p>
          </div>
          <div>
            <p className="text-3xl font-light text-gray-900">{stats.spent}€</p>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wide">Dépensé</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-12">
            {/* Séjour en cours */}
            {activeBooking && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-4">Séjour en cours</p>
                <div className="border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      {activeBooking.rooms?.details?.[0]?.images?.[0] ? (
                        <img src={activeBooking.rooms.details[0].images[0]} alt="" className="w-20 h-20 object-cover" />
                      ) : (
                        <div className="w-20 h-20 bg-gray-100 flex items-center justify-center">
                          <Home className="h-6 w-6 text-gray-300" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">Chambre {activeBooking.rooms?.room_number}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {activeBooking.checkin_date && activeBooking.checkout_date && (
                            <>{formatDate(activeBooking.checkin_date)} → {formatDate(activeBooking.checkout_date)}</>
                          )}
                        </p>
                      </div>
                    </div>
                    <p className="font-medium text-gray-900">{activeBooking.amount}€</p>
                  </div>
                </div>
              </div>
            )}

            {/* Prochains séjours */}
            {upcoming.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Prochains séjours</p>
                  <button onClick={() => router.push('/dashboard/client/bookings')} className="text-xs text-gray-400 hover:text-gray-900 flex items-center gap-1">
                    Tout voir <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
                <div className="border border-gray-200 divide-y divide-gray-100">
                  {upcoming.map(b => (
                    <div key={b.id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Chambre {b.rooms?.room_number}</p>
                        {b.checkin_date && <p className="text-xs text-gray-400 mt-0.5">Check-in {formatDate(b.checkin_date)}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{b.amount}€</p>
                        <p className="text-xs text-gray-400">{nights(b.checkin_date, b.checkout_date)} nuits</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dernières réservations */}
            {recent.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">Dernières réservations</p>
                  <button onClick={() => router.push('/dashboard/client/bookings')} className="text-xs text-gray-400 hover:text-gray-900 flex items-center gap-1">
                    Historique <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
                <div className="border border-gray-200 divide-y divide-gray-100">
                  {recent.map(b => (
                    <div key={b.id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">Chambre {b.rooms?.room_number}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(b.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`text-xs ${b.status === 'confirmed' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {b.status === 'confirmed' ? 'Confirmée' : 'En attente'}
                        </span>
                        <p className="text-sm font-medium">{b.amount}€</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="space-y-8">
            {/* Navigation */}
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-4">Navigation</p>
              <div className="space-y-1">
                <button onClick={() => router.push('/dashboard/client/rooms')} className="w-full flex items-center justify-between p-3 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors">
                  Chambres <ArrowUpRight className="h-3 w-3 text-gray-300" />
                </button>
                <button onClick={() => router.push('/dashboard/client/bookings')} className="w-full flex items-center justify-between p-3 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors">
                  Réservations <ArrowUpRight className="h-3 w-3 text-gray-300" />
                </button>
                <button onClick={() => router.push('/dashboard/client/profile')} className="w-full flex items-center justify-between p-3 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors">
                  Profil <ArrowUpRight className="h-3 w-3 text-gray-300" />
                </button>
              </div>
            </div>

            {/* Stats rapides */}
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-4">Résumé</p>
              <div className="border border-gray-200 divide-y divide-gray-100">
                <div className="p-3 flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-300" />
                  <p className="text-sm text-gray-600">{stats.total} réservation{stats.total > 1 ? 's' : ''}</p>
                </div>
                <div className="p-3 flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-300" />
                  <p className="text-sm text-gray-600">{stats.upcoming} à venir</p>
                </div>
                <div className="p-3 flex items-center gap-3">
                  <CreditCard className="h-4 w-4 text-gray-300" />
                  <p className="text-sm text-gray-600">{stats.spent}€ dépensés</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}