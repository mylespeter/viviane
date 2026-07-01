// app/dashboard/client/bookings/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'

type Booking = {
  id: number
  room_id: number
  amount: number
  status: 'pending' | 'confirmed' | 'rejected'
  payment_method: string
  payment_status: 'pending' | 'paid' | 'failed'
  created_at: string
  rooms?: {
    room_number: string
    details?: {
      type: string
      price: number
      images: string[]
    }[]
  }
}

export default function BookingHistoryPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBookings()
  }, [user?.id])

  const fetchBookings = async () => {
    if (!user?.id) return

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          rooms:room_id(
            room_number,
            details:room_details(
              type,
              price,
              images
            )
          )
        `)
        .eq('client_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      if (data) setBookings(data)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return '✅'
      case 'pending': return '⏳'
      case 'rejected': return '❌'
      default: return '•'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'confirmed': return 'Confirmée'
      case 'pending': return 'En attente'
      case 'rejected': return 'Refusée'
      default: return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-emerald-500'
      case 'pending': return 'text-amber-500'
      case 'rejected': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getPaymentIcon = (status: string) => {
    switch (status) {
      case 'paid': return '💳'
      case 'pending': return '🕐'
      case 'failed': return '⚠️'
      default: return '•'
    }
  }

  const getPaymentLabel = (status: string) => {
    switch (status) {
      case 'paid': return 'Payé'
      case 'pending': return 'En attente'
      case 'failed': return 'Échoué'
      default: return status
    }
  }

  const getPaymentColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-emerald-500'
      case 'pending': return 'text-amber-500'
      case 'failed': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getPaymentMethodLabel = (method: string) => {
    switch (method) {
      case 'card': return 'Carte bancaire'
      case 'mobile': return 'Mobile Money'
      case 'cash': return 'Espèces'
      default: return method
    }
  }

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      standard: 'Standard',
      deluxe: 'Deluxe',
      suite: 'Suite',
      familiale: 'Familiale'
    }
    return types[type] || type
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">Chargement...</p>
      </div>
    )
  }

  // Statistiques
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length
  const pendingCount = bookings.filter(b => b.status === 'pending').length
  const totalSpent = bookings
    .filter(b => b.status === 'confirmed' && b.payment_status === 'paid')
    .reduce((sum, b) => sum + (b.amount || 0), 0)

  return (
    <div className="min-h-screen bg-white">
      <div className="max-6 py-8">
        {/* Logo + Titre */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <img src='/logoicon.png' className='w-32' alt="Logo" />
            <div>
              <h1 className="text-xl font-medium text-gray-900">Réservations</h1>
              <p className="text-xs text-gray-400 mt-0.5">Historique de mes réservations</p>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        {bookings.length > 0 && (
          <div className="mb-8">
            <p className="text-xs text-gray-400 mb-3">RÉSUMÉ</p>
            <div className="flex gap-12">
              <div>
                <p className="text-4xl font-light text-gray-900">{bookings.length}</p>
                <p className="text-xs text-gray-400">Total réservations</p>
              </div>
              <div>
                <p className="text-4xl font-light text-emerald-600">{confirmedCount}</p>
                <p className="text-xs text-gray-400">Confirmées</p>
              </div>
              {pendingCount > 0 && (
                <div>
                  <p className="text-4xl font-light text-amber-500">{pendingCount}</p>
                  <p className="text-xs text-gray-400">En attente</p>
                </div>
              )}
              {totalSpent > 0 && (
                <div>
                  <p className="text-4xl font-light text-gray-900">{totalSpent}€</p>
                  <p className="text-xs text-gray-400">Dépensé</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Liste des réservations */}
        {bookings.length === 0 ? (
          <div className="border border-gray-100 rounded-lg p-12 text-center">
            <span className="text-4xl mb-3 block">📋</span>
            <p className="text-gray-400 text-sm">Aucune réservation</p>
            <p className="text-gray-300 text-xs mt-1">Vos réservations apparaîtront ici</p>
          </div>
        ) : (
          <div>
            <p className="text-xs text-gray-400 mb-3">HISTORIQUE</p>
            <div className="space-y-3">
              {bookings.map((booking) => {
                const detail = booking.rooms?.details?.[0]
                return (
                  <div key={booking.id} className="border border-gray-100 rounded-lg p-5 hover:border-gray-200 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        {/* Image de la chambre */}
                        {detail?.images?.[0] ? (
                          <img
                            src={detail.images[0]}
                            alt={`Chambre ${booking.rooms?.room_number}`}
                            className="w-16 h-16 rounded object-cover flex-shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gray-50 rounded flex items-center justify-center flex-shrink-0">
                            <span className="text-gray-300">🏨</span>
                          </div>
                        )}

                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-medium text-gray-900">
                              Chambre {booking.rooms?.room_number}
                            </h3>
                            {detail?.type && (
                              <span className="text-xs text-gray-400">
                                · {getTypeLabel(detail.type)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs text-gray-400">
                              {formatDate(booking.created_at)} à {formatTime(booking.created_at)}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className={`text-xs flex items-center gap-1 ${getStatusColor(booking.status)}`}>
                              {getStatusIcon(booking.status)} {getStatusLabel(booking.status)}
                            </span>
                            <span className={`text-xs flex items-center gap-1 ${getPaymentColor(booking.payment_status)}`}>
                              {getPaymentIcon(booking.payment_status)} {getPaymentLabel(booking.payment_status)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-medium text-gray-900">{booking.amount}€</p>
                        <p className="text-xs text-gray-400 mt-1">{getPaymentMethodLabel(booking.payment_method)}</p>
                        <p className="text-xs text-gray-300 mt-1 font-mono">#{String(booking.id).padStart(6, '0')}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}