// app/dashboard/manager/bookings/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { showToast } from '@/components/ui/Toast'
import {
  Search, Check, X, Eye, Calendar, ArrowUpDown,
  Download, RefreshCw, Mail, Phone, Loader2,
  CreditCard, DollarSign, Home, Clock, Filter,
  ChevronLeft, ChevronRight, AlertCircle
} from 'lucide-react'

type Booking = {
  id: number
  room_id: number
  client_id: number
  amount: number
  status: 'pending' | 'confirmed' | 'rejected'
  payment_method: string
  payment_status: 'pending' | 'paid' | 'failed'
  created_at: string
  rooms?: {
    room_number: string
  }
  clients?: {
    username: string
    email: string
    telephone: string
  }
}

const BOOKINGS_PER_PAGE = 8

export default function AdminBookingsPage() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    rejected: 0,
    revenue: 0
  })

  useEffect(() => {
    fetchBookings()
    
    // Souscription temps réel
    const channel = supabase
      .channel('bookings-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'bookings' },
        () => {
          fetchBookings()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, rooms:room_id(room_number), clients:client_id(username, email, telephone)')
        .order('created_at', { ascending: false })

      if (error) throw error
      if (data) {
        setBookings(data)
        
        // Calculer les statistiques
        const stats = {
          total: data.length,
          pending: data.filter(b => b.status === 'pending').length,
          confirmed: data.filter(b => b.status === 'confirmed').length,
          rejected: data.filter(b => b.status === 'rejected').length,
          revenue: data
            .filter(b => b.status === 'confirmed' && b.payment_status === 'paid')
            .reduce((sum, b) => sum + (b.amount || 0), 0)
        }
        setStats(stats)
      }
    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement des réservations', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (booking: Booking) => {
    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'confirmed' })
        .eq('id', booking.id)

      if (error) throw error

      // Mettre à jour le statut de la chambre
      await supabase
        .from('rooms')
        .update({ statut: 'occupée', current_client_id: booking.client_id })
        .eq('id', booking.room_id)

      showToast('Réservation confirmée avec succès', 'success')
      fetchBookings()
      setShowConfirmModal(false)
      setShowDetails(false)
      setSelectedBooking(null)
    } catch (error: any) {
      showToast(error.message || 'Erreur lors de la confirmation', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReject = async (booking: Booking) => {
    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'rejected' })
        .eq('id', booking.id)

      if (error) throw error

      showToast('Réservation refusée', 'success')
      fetchBookings()
      setShowRejectModal(false)
      setShowDetails(false)
      setSelectedBooking(null)
    } catch (error: any) {
      showToast(error.message || 'Erreur lors du refus', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // Filtrage et tri
  const filteredBookings = bookings
    .filter(booking => {
      const matchesSearch = 
        booking.id.toString().includes(searchQuery) ||
        booking.rooms?.room_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.clients?.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.clients?.email?.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesStatus = statusFilter === 'all' || booking.status === statusFilter
      const matchesPayment = paymentFilter === 'all' || booking.payment_status === paymentFilter
      
      return matchesSearch && matchesStatus && matchesPayment
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return sortOrder === 'desc' 
          ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          : new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      } else {
        return sortOrder === 'desc' 
          ? (b.amount || 0) - (a.amount || 0)
          : (a.amount || 0) - (b.amount || 0)
      }
    })

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / BOOKINGS_PER_PAGE)
  const startIndex = (currentPage - 1) * BOOKINGS_PER_PAGE
  const paginatedBookings = filteredBookings.slice(startIndex, startIndex + BOOKINGS_PER_PAGE)

  // Reset page quand les filtres changent
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, statusFilter, paymentFilter])

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)))
  }

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i)
        pages.push(-1)
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 2) {
        pages.push(1)
        pages.push(-1)
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push(-1)
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i)
        pages.push(-1)
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700'
    }
    return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-700'
  }

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      rejected: 'Refusée'
    }
    return labels[status as keyof typeof labels] || status
  }

  const getPaymentStatusBadge = (status: string) => {
    const badges = {
      pending: 'bg-yellow-50 text-yellow-700',
      paid: 'bg-green-50 text-green-700',
      failed: 'bg-red-50 text-red-700'
    }
    return badges[status as keyof typeof badges] || ''
  }

  const getPaymentStatusLabel = (status: string) => {
    const labels = {
      pending: 'En attente',
      paid: 'Payé',
      failed: 'Échoué'
    }
    return labels[status as keyof typeof labels] || status
  }

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      card: '💳 Carte',
      mobile: '📱 Mobile Money',
      cash: '💵 Espèces'
    }
    return labels[method] || method
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const exportBookings = () => {
    const csv = [
      ['ID', 'Chambre', 'Client', 'Email', 'Montant', 'Statut', 'Paiement', 'Méthode', 'Date'],
      ...filteredBookings.map(b => [
        b.id,
        b.rooms?.room_number || '',
        b.clients?.username || '',
        b.clients?.email || '',
        b.amount,
        getStatusLabel(b.status),
        getPaymentStatusLabel(b.payment_status),
        getPaymentMethodLabel(b.payment_method),
        formatDateTime(b.created_at)
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `reservations-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* En-tête */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Réservations</h1>
          <p className="text-sm text-gray-500 mt-1">Validez ou refusez les réservations des clients</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportBookings}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </button>
          <button
            onClick={fetchBookings}
            className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
          <p className="text-sm text-gray-500">Total</p>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-yellow-600">{stats.pending}</p>
          <p className="text-sm text-gray-500">En attente</p>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-green-600">{stats.confirmed}</p>
          <p className="text-sm text-gray-500">Confirmées</p>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-red-600">{stats.rejected}</p>
          <p className="text-sm text-gray-500">Refusées</p>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-blue-600">{stats.revenue}€</p>
          <p className="text-sm text-gray-500">Revenus</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xs w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
            className="w-full pl-9 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-300"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
        >
          <option value="all">Tous les statuts</option>
          <option value="pending">En attente</option>
          <option value="confirmed">Confirmées</option>
          <option value="rejected">Refusées</option>
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
        >
          <option value="all">Tous les paiements</option>
          <option value="paid">Payé</option>
          <option value="pending">En attente</option>
          <option value="failed">Échoué</option>
        </select>
        <button
          onClick={() => {
            if (sortBy === 'date') {
              setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
            } else {
              setSortBy('date')
              setSortOrder('desc')
            }
          }}
          className="inline-flex items-center px-3 py-2 text-sm border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ArrowUpDown className="h-4 w-4 mr-2" />
          Trier
        </button>
        <span className="text-sm text-gray-500">
          {filteredBookings.length} réservation{filteredBookings.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50/50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Réservation
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Client
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Chambre
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Montant
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Paiement
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Statut
                </th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Date
                </th>
                <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-6 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Calendar className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Aucune réservation trouvée</p>
                  </td>
                </tr>
              ) : (
                paginatedBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-sm font-mono font-medium text-gray-900">
                        #{booking.id.toString().padStart(6, '0')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="text-sm font-medium text-gray-900">{booking.clients?.username}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-gray-400" />
                          {booking.clients?.email}
                        </p>
                        {booking.clients?.telephone && (
                          <p className="text-xs text-gray-500 flex items-center gap-1.5">
                            <Phone className="h-3 w-3 text-gray-400" />
                            {booking.clients?.telephone}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 flex items-center gap-1.5">
                        <Home className="h-3 w-3 text-gray-400" />
                        Chambre {booking.rooms?.room_number}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-blue-600">{booking.amount}€</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusBadge(booking.payment_status)}`}>
                          {getPaymentStatusLabel(booking.payment_status)}
                        </span>
                        <p className="text-xs text-gray-500">{getPaymentMethodLabel(booking.payment_method)}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(booking.status)}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-500 flex items-center gap-1.5">
                        <Clock className="h-3 w-3 text-gray-400" />
                        {formatDate(booking.created_at)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedBooking(booking)
                            setShowDetails(true)
                          }}
                          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Voir détails"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => {
                                setSelectedBooking(booking)
                                setShowConfirmModal(true)
                              }}
                              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Confirmer"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedBooking(booking)
                                setShowRejectModal(true)
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Refuser"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t bg-gray-50/50">
            <p className="text-sm text-gray-500">
              {startIndex + 1}-{Math.min(startIndex + BOOKINGS_PER_PAGE, filteredBookings.length)} sur {filteredBookings.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              {getPageNumbers().map((page, index) => (
                page === -1 ? (
                  <span key={`ellipsis-${index}`} className="px-2 text-gray-400">...</span>
                ) : (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`w-8 h-8 text-sm rounded-lg transition-colors ${
                      currentPage === page
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {page}
                  </button>
                )
              ))}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Détails */}
      {showDetails && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowDetails(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Détails de la réservation</h2>
              <button onClick={() => setShowDetails(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b">
                <span className="text-sm text-gray-500">N° Réservation</span>
                <span className="text-sm font-mono font-semibold text-gray-900">
                  #{selectedBooking.id.toString().padStart(6, '0')}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">Client</h4>
                <div className="bg-gray-50 rounded-xl p-3 space-y-2">
                  <p className="text-sm font-medium text-gray-900">{selectedBooking.clients?.username}</p>
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    {selectedBooking.clients?.email}
                  </p>
                  {selectedBooking.clients?.telephone && (
                    <p className="text-sm text-gray-600 flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      {selectedBooking.clients?.telephone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Chambre</h4>
                  <p className="text-sm font-medium text-gray-900 flex items-center gap-1.5">
                    <Home className="h-4 w-4 text-gray-400" />
                    Chambre {selectedBooking.rooms?.room_number}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Montant</h4>
                  <p className="text-lg font-semibold text-blue-600 flex items-center gap-1.5">
                    <DollarSign className="h-4 w-4" />
                    {selectedBooking.amount}€
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Paiement</h4>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusBadge(selectedBooking.payment_status)}`}>
                    {getPaymentStatusLabel(selectedBooking.payment_status)}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Méthode</h4>
                  <p className="text-sm text-gray-900 flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-gray-400" />
                    {getPaymentMethodLabel(selectedBooking.payment_method)}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Statut</h4>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(selectedBooking.status)}`}>
                  {getStatusLabel(selectedBooking.status)}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Date</h4>
                <p className="text-sm text-gray-900 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {formatDateTime(selectedBooking.created_at)}
                </p>
              </div>
            </div>

            {selectedBooking.status === 'pending' && (
              <div className="flex gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => {
                    setShowDetails(false)
                    setShowRejectModal(true)
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Refuser
                </button>
                <button
                  onClick={() => {
                    setShowDetails(false)
                    setShowConfirmModal(true)
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Confirmer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Confirmation */}
      {showConfirmModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Confirmer la réservation</h2>
              <p className="text-sm text-gray-500 mt-2">
                Confirmer la réservation <strong>#{selectedBooking.id.toString().padStart(6, '0')}</strong> de <strong>{selectedBooking.clients?.username}</strong> pour la <strong>Chambre {selectedBooking.rooms?.room_number}</strong> ?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleConfirm(selectedBooking)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Confirmation...
                  </>
                ) : (
                  'Confirmer'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Rejet */}
      {showRejectModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowRejectModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Refuser la réservation</h2>
              <p className="text-sm text-gray-500 mt-2">
                Êtes-vous sûr de vouloir refuser la réservation <strong>#{selectedBooking.id.toString().padStart(6, '0')}</strong> de <strong>{selectedBooking.clients?.username}</strong> ?
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => handleReject(selectedBooking)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Refus...
                  </>
                ) : (
                  'Refuser'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}