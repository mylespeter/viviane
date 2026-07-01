// app/dashboard/client/bookings/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { showToast } from '@/components/ui/Toast'
import {
  Calendar, Clock, DollarSign, Search, Eye, X,
  Bed, DoorOpen, CheckCircle, XCircle, AlertCircle,
  ChevronDown, ChevronUp, Filter, CreditCard, User,
  Phone, Mail, MapPin, ArrowLeft, Home
} from 'lucide-react'

type Booking = {
  id: number
  room_id: number
  client_id: number
  amount: number
  status: string
  payment_method: string
  payment_status: string
  checkin_date: string | null
  checkout_date: string | null
  created_at: string
  rooms?: {
    id: number
    room_number: string
    statut: string
    details?: {
      id: number
      type: string
      price: number
      capacity: number
      description: string
      amenities: string[]
      images: string[]
      floor: number
      size: number
    }[]
  }
  clients?: {
    id: number
    username: string
    email: string
    telephone: string
    genre: string
    photo_profil: string
  }
}

export default function ClientBookingsPage() {
  const router = useRouter()
  const { user } = useAuth()
  
  const [bookings, setBookings] = useState<Booking[]>([])
  const [filteredBookings, setFilteredBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  
  // Modal détails
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    if (user) {
      fetchBookings()
    }
  }, [user])

  useEffect(() => {
    applyFilters()
  }, [bookings, searchQuery, statusFilter, sortOrder])

  const fetchBookings = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          rooms:room_id (
            id,
            room_number,
            statut,
            details:room_details (*)
          ),
          clients:client_id (
            id,
            username,
            email,
            telephone,
            genre,
            photo_profil
          )
        `)
        .eq('client_id', user?.id)
        .order('created_at', { ascending: false })

      if (error) throw error

      setBookings(data || [])
    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement des réservations', 'error')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...bookings]

    // Recherche par numéro de chambre
    if (searchQuery) {
      filtered = filtered.filter(booking => 
        booking.rooms?.room_number?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filtre par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter(booking => booking.status === statusFilter)
    }

    // Tri par date
    filtered.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime()
      const dateB = new Date(b.created_at).getTime()
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB
    })

    setFilteredBookings(filtered)
  }

  const getStatusConfig = (status: string) => {
    const configs: Record<string, {
      bg: string;
      text: string;
      border: string;
      icon: any;
      label: string;
      description: string;
    }> = {
      pending: {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        icon: Clock,
        label: 'En attente',
        description: 'Votre réservation est en cours de traitement'
      },
      confirmed: {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        icon: CheckCircle,
        label: 'Confirmée',
        description: 'Votre réservation a été confirmée'
      },
      completed: {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        icon: CheckCircle,
        label: 'Terminée',
        description: 'Votre séjour est terminé'
      },
      rejected: {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        icon: XCircle,
        label: 'Refusée',
        description: 'Votre réservation a été refusée'
      },
      cancelled: {
        bg: 'bg-gray-50',
        text: 'text-gray-700',
        border: 'border-gray-200',
        icon: XCircle,
        label: 'Annulée',
        description: 'Cette réservation a été annulée'
      }
    }

    return configs[status] || configs.pending
  }

  const getPaymentStatusConfig = (status: string) => {
    const configs: Record<string, { bg: string; text: string; label: string }> = {
      paid: { bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Payé' },
      pending: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'En attente' },
      refunded: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Remboursé' },
      failed: { bg: 'bg-red-50', text: 'text-red-700', label: 'Échoué' }
    }
    return configs[status] || configs.pending
  }

  const getPaymentMethodLabel = (method: string) => {
    const methods: Record<string, string> = {
      card: 'Carte bancaire',
      mobile: 'Mobile Money',
      cash: 'Espèces'
    }
    return methods[method] || method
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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString + 'T12:00:00').toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const calculateNights = (checkin: string | null, checkout: string | null) => {
    if (!checkin || !checkout) return 0
    const start = new Date(checkin + 'T12:00:00')
    const end = new Date(checkout + 'T12:00:00')
    const diffTime = end.getTime() - start.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  }

  const getStatusCounts = () => {
    const counts = {
      all: bookings.length,
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      rejected: bookings.filter(b => b.status === 'rejected').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length
    }
    return counts
  }

  const statusCounts = getStatusCounts()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Chargement de vos réservations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Calendar className="h-7 w-7" />
                Mes Réservations
              </h1>
              <p className="text-gray-500 mt-1 text-sm">
                {bookings.length} réservation{bookings.length > 1 ? 's' : ''} au total
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => router.push('/client/chambre')}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
                <Home className="h-4 w-4" />
                Voir tous les chambres
              </button>
            </div>
          </div>

          {/* Statistiques rapides */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {[
              { key: 'all', label: 'Toutes', icon: Calendar, color: 'bg-gray-900' },
              { key: 'pending', label: 'En attente', icon: Clock, color: 'bg-amber-500' },
              { key: 'confirmed', label: 'Confirmées', icon: CheckCircle, color: 'bg-emerald-500' },
              { key: 'completed', label: 'Terminées', icon: CheckCircle, color: 'bg-blue-500' },
              { key: 'rejected', label: 'Refusées', icon: XCircle, color: 'bg-red-500' },
              { key: 'cancelled', label: 'Annulées', icon: XCircle, color: 'bg-gray-500' }
            ].map(stat => {
              const count = statusCounts[stat.key as keyof typeof statusCounts] || 0
              const Icon = stat.icon
              const isActive = statusFilter === stat.key || (stat.key === 'all' && statusFilter === 'all')

              return (
                <button
                  key={stat.key}
                  onClick={() => setStatusFilter(stat.key)}
                  className={`p-3 rounded-xl text-left transition-all ${
                    isActive
                      ? `${stat.color} text-white shadow-lg scale-105`
                      : 'bg-white border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    <span className={`text-xs ${isActive ? 'text-white/80' : 'text-gray-400'}`}>
                      {((count / (bookings.length || 1)) * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className={`text-2xl font-bold ${isActive ? 'text-white' : 'text-gray-900'}`}>
                    {count}
                  </p>
                  <p className={`text-xs mt-0.5 ${isActive ? 'text-white/80' : 'text-gray-500'}`}>
                    {stat.label}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Barre de recherche et tri */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par numéro de chambre..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>
            <button
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
            >
              {sortOrder === 'desc' ? (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Plus récentes
                </>
              ) : (
                <>
                  <ChevronUp className="h-4 w-4" />
                  Plus anciennes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Liste des réservations */}
        {filteredBookings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {bookings.length === 0 ? 'Aucune réservation' : 'Aucun résultat'}
            </h3>
            <p className="text-gray-500 text-sm mb-6">
              {bookings.length === 0 
                ? 'Vous n\'avez pas encore effectué de réservation.'
                : 'Essayez de modifier vos filtres de recherche.'}
            </p>
            {bookings.length === 0 && (
              <button
                onClick={() => router.push('/client/chambre')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <Home className="h-4 w-4" />
                Découvrir nos chambres
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const statusConfig = getStatusConfig(booking.status)
              const paymentConfig = getPaymentStatusConfig(booking.payment_status)
              const StatusIcon = statusConfig.icon
              const nights = calculateNights(booking.checkin_date, booking.checkout_date)
              
              return (
                <div
                  key={booking.id}
                  className={`bg-white rounded-xl border-2 ${statusConfig.border} overflow-hidden hover:shadow-lg transition-all duration-300`}
                >
                  <div className="p-5">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Image de la chambre */}
                      <div className="lg:w-48 flex-shrink-0">
                        <div className="relative h-32 lg:h-full rounded-lg overflow-hidden bg-gray-100">
                          {booking.rooms?.details?.[0]?.images?.[0] ? (
                            <img
                              src={booking.rooms.details[0].images[0]}
                              alt={`Chambre ${booking.rooms.room_number}`}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none'
                              }}
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full">
                              <Bed className="h-10 w-10 text-gray-300" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Informations principales */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-bold text-gray-900">
                                Chambre {booking.rooms?.room_number}
                              </h3>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                                {statusConfig.label}
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${paymentConfig.bg} ${paymentConfig.text}`}>
                                {paymentConfig.label}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500">
                              Réservation #{String(booking.id).padStart(6, '0')}
                            </p>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-2xl font-bold text-blue-600">
                              {booking.amount}€
                            </p>
                            <p className="text-xs text-gray-400">
                              {nights > 0 ? `${nights} nuit${nights > 1 ? 's' : ''}` : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Détails rapides */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-gray-500">Arrivée</p>
                              <p className="font-medium text-gray-900">
                                {formatDate(booking.checkin_date)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-gray-500">Départ</p>
                              <p className="font-medium text-gray-900">
                                {formatDate(booking.checkout_date)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <CreditCard className="h-4 w-4 text-gray-400 flex-shrink-0" />
                            <div>
                              <p className="text-xs text-gray-500">Paiement</p>
                              <p className="font-medium text-gray-900">
                                {getPaymentMethodLabel(booking.payment_method)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Type de chambre et capacite */}
                        {booking.rooms?.details?.[0] && (
                          <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                            <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-medium">
                              {getTypeLabel(booking.rooms.details[0].type)}
                            </span>
                            <span>•</span>
                            <span>{booking.rooms.details[0].capacity} pers.</span>
                            {booking.rooms.details[0].size > 0 && (
                              <>
                                <span>•</span>
                                <span>{booking.rooms.details[0].size} m²</span>
                              </>
                            )}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-between">
                          <p className="text-xs text-gray-400">
                            Réservé le {formatDateTime(booking.created_at)}
                          </p>
                          <button
                            onClick={() => {
                              setSelectedBooking(booking)
                              setShowDetailsModal(true)
                            }}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-1.5"
                          >
                            <Eye className="h-4 w-4" />
                            Voir les détails
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* MODAL DÉTAILS COMPLETS */}
      {showDetailsModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-3xl my-8 shadow-2xl">
            {/* En-tête du modal */}
            <div className="relative h-48 bg-gray-100 rounded-t-2xl overflow-hidden">
              {selectedBooking.rooms?.details?.[0]?.images?.[0] ? (
                <img
                  src={selectedBooking.rooms.details[0].images[0]}
                  alt={`Chambre ${selectedBooking.rooms?.room_number}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-gradient-to-r from-blue-500 to-purple-600">
                  <Bed className="h-20 w-20 text-white/30" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              
              <button
                onClick={() => setShowDetailsModal(false)}
                className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
              >
                <X className="h-5 w-5 text-gray-600" />
              </button>

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h2 className="text-2xl font-bold">
                  Réservation #{String(selectedBooking.id).padStart(6, '0')}
                </h2>
                <p className="text-white/80 text-sm">
                  Chambre {selectedBooking.rooms?.room_number}
                </p>
              </div>
            </div>

            <div className="p-6">
              {/* Statuts */}
              <div className="flex flex-wrap gap-2 mb-6">
                {(() => {
                  const statusConfig = getStatusConfig(selectedBooking.status)
                  const paymentConfig = getPaymentStatusConfig(selectedBooking.payment_status)
                  const StatusIcon = statusConfig.icon
                  
                  return (
                    <>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${statusConfig.bg} ${statusConfig.text} border ${statusConfig.border}`}>
                        <StatusIcon className="h-4 w-4" />
                        {statusConfig.label}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${paymentConfig.bg} ${paymentConfig.text}`}>
                        <DollarSign className="h-4 w-4" />
                        {paymentConfig.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200">
                        <CreditCard className="h-4 w-4" />
                        {getPaymentMethodLabel(selectedBooking.payment_method)}
                      </span>
                    </>
                  )
                })()}
              </div>

              {/* Détails du séjour */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h3 className="text-sm font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Détails du séjour
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-blue-700">Arrivée</span>
                      <span className="font-semibold text-blue-900">
                        {formatDate(selectedBooking.checkin_date)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-blue-700">Départ</span>
                      <span className="font-semibold text-blue-900">
                        {formatDate(selectedBooking.checkout_date)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-blue-700">Durée</span>
                      <span className="font-semibold text-blue-900">
                        {calculateNights(selectedBooking.checkin_date, selectedBooking.checkout_date)} nuits
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                  <h3 className="text-sm font-semibold text-emerald-900 mb-4 flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Détails du paiement
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-emerald-700">Prix par nuit</span>
                      <span className="font-semibold text-emerald-900">
                        {selectedBooking.rooms?.details?.[0]?.price || 0}€
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-emerald-700">Nombre de nuits</span>
                      <span className="font-semibold text-emerald-900">
                        × {calculateNights(selectedBooking.checkin_date, selectedBooking.checkout_date)}
                      </span>
                    </div>
                    <div className="border-t border-emerald-200 pt-3 flex justify-between items-center">
                      <span className="font-semibold text-emerald-900">Total payé</span>
                      <span className="text-xl font-bold text-emerald-600">
                        {selectedBooking.amount}€
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations sur la chambre */}
              {selectedBooking.rooms?.details?.[0] && (
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <DoorOpen className="h-4 w-4" />
                    Informations sur la chambre
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {getTypeLabel(selectedBooking.rooms.details[0].type)}
                      </p>
                      <p className="text-xs text-gray-500">Type</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-gray-900">
                        {selectedBooking.rooms.details[0].capacity}
                      </p>
                      <p className="text-xs text-gray-500">Personnes</p>
                    </div>
                    {selectedBooking.rooms.details[0].size > 0 && (
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {selectedBooking.rooms.details[0].size} m²
                        </p>
                        <p className="text-xs text-gray-500">Surface</p>
                      </div>
                    )}
                    {selectedBooking.rooms.details[0].floor > 0 && (
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {selectedBooking.rooms.details[0].floor}
                        </p>
                        <p className="text-xs text-gray-500">Étage</p>
                      </div>
                    )}
                  </div>

                  {selectedBooking.rooms.details[0].amenities && 
                   selectedBooking.rooms.details[0].amenities.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs font-medium text-gray-500 mb-2">Équipements</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedBooking.rooms.details[0].amenities.map((amenity: string) => (
                          <span
                            key={amenity}
                            className="px-3 py-1 bg-white rounded-lg text-sm text-gray-700 border border-gray-200"
                          >
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Informations client */}
              {selectedBooking.clients && (
                <div className="bg-white rounded-xl p-4 border border-gray-200 mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Vos informations
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        {selectedBooking.clients.photo_profil ? (
                          <img
                            src={selectedBooking.clients.photo_profil}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none'
                            }}
                          />
                        ) : (
                          <User className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedBooking.clients.username}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Mail className="h-3 w-3" />
                          {selectedBooking.clients.email}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1 text-sm">
                      {selectedBooking.clients.telephone && (
                        <p className="text-gray-600 flex items-center gap-2">
                          <Phone className="h-3.5 w-3.5 text-gray-400" />
                          {selectedBooking.clients.telephone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Date de création */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  Réservation créée le {formatDateTime(selectedBooking.created_at)}
                </p>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-6 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}