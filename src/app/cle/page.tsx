// app/agent/cles-numeriques/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import {
  Key, Search, ToggleLeft, ToggleRight, RefreshCw,
  Eye, EyeOff, History, AlertTriangle, Check, X,
  Loader2, Copy, RotateCcw, DoorOpen, Calendar,
  User, Phone, Mail, Shield, ShieldOff
} from 'lucide-react'

type DigitalKey = {
  id: number
  booking_id: number
  key_code: string
  is_active: boolean
  disabled_by: number | null
  disabled_at: string | null
  disabled_reason: string | null
  created_at: string
  updated_at: string
}

type Booking = {
  id: number
  room_id: number
  client_id: number
  amount: number
  status: string
  checkin_date: string
  checkout_date: string
  client: {
    id: number
    username: string
    email: string
    telephone: string
    genre: string
  }
  room: {
    id: number
    room_number: string
    statut: string
  }
}

type KeyWithBooking = DigitalKey & {
  booking: Booking
}

type DisableModal = {
  isOpen: boolean
  keyId: number
  bookingId: number
  reason: string
}

type HistoryModal = {
  isOpen: boolean
  bookingId: number
  roomNumber: string
  clientName: string
}

export default function DigitalKeysManagementPage() {
  const { user } = useAuth()
  
  const [keys, setKeys] = useState<KeyWithBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showKeyModal, setShowKeyModal] = useState<{ isOpen: boolean; key: KeyWithBooking | null }>({
    isOpen: false,
    key: null
  })
  const [disableModal, setDisableModal] = useState<DisableModal>({
    isOpen: false,
    keyId: 0,
    bookingId: 0,
    reason: ''
  })
  const [historyModal, setHistoryModal] = useState<HistoryModal>({
    isOpen: false,
    bookingId: 0,
    roomNumber: '',
    clientName: ''
  })
  const [keyHistory, setKeyHistory] = useState<DigitalKey[]>([])

  useEffect(() => {
    fetchKeys()
  }, [])

  const fetchKeys = async () => {
    setLoading(true)
    try {
      // Récupérer toutes les clés numériques avec les réservations associées
      const { data: keysData, error: keysError } = await supabase
        .from('digital_keys')
        .select('*')
        .order('created_at', { ascending: false })

      if (keysError) {
        console.error('Erreur récupération clés:', keysError)
        return
      }

      // Récupérer les réservations associées
      const bookingIds = keysData.map(k => k.booking_id)
      
      if (bookingIds.length > 0) {
        const { data: bookingsData, error: bookingsError } = await supabase
          .from('bookings')
          .select(`
            *,
            client:client_id(id, username, email, telephone, genre),
            room:room_id(id, room_number, statut)
          `)
          .in('id', bookingIds)

        if (bookingsError) {
          console.error('Erreur récupération réservations:', bookingsError)
          return
        }

        // Fusionner les données
        const merged = keysData.map(key => {
          const booking = bookingsData?.find(b => b.id === key.booking_id)
          return { ...key, booking } as KeyWithBooking
        })

        setKeys(merged)
      }
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleKeyStatus = async (keyId: number, bookingId: number, currentStatus: boolean) => {
    if (!user) return
    
    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from('digital_keys')
        .update({
          is_active: !currentStatus,
          disabled_by: currentStatus ? null : user.id,
          disabled_at: currentStatus ? null : new Date().toISOString(),
          disabled_reason: currentStatus ? null : 'Désactivée manuellement par la réception'
        })
        .eq('id', keyId)

      if (error) throw error

      // Mettre à jour l'état local
      setKeys(prev => prev.map(k => 
        k.id === keyId ? { ...k, is_active: !currentStatus, disabled_by: currentStatus ? null : Number(user.id) } : k
      ))

      showToast(
        currentStatus ? 'Clé désactivée avec succès' : 'Clé réactivée avec succès',
        'success'
      )
    } catch (error) {
      console.error('Erreur toggle clé:', error)
      showToast('Erreur lors de la modification', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const disableKeyWithReason = async () => {
    if (!user || !disableModal.reason.trim()) return
    
    setIsProcessing(true)
    try {
      const { error } = await supabase
        .from('digital_keys')
        .update({
          is_active: false,
          disabled_by: user.id,
          disabled_at: new Date().toISOString(),
          disabled_reason: disableModal.reason
        })
        .eq('id', disableModal.keyId)

      if (error) throw error

      setKeys(prev => prev.map(k => 
        k.id === disableModal.keyId ? { ...k, is_active: false, disabled_by: Number(user.id), disabled_reason: disableModal.reason } : k
      ))

      setDisableModal({ isOpen: false, keyId: 0, bookingId: 0, reason: '' })
      showToast('Clé désactivée avec motif', 'success')
    } catch (error) {
      console.error('Erreur désactivation clé:', error)
      showToast('Erreur lors de la désactivation', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const regenerateKey = async (bookingId: number, roomNumber: string, oldKeyId: number) => {
    if (!user) return
    
    setIsProcessing(true)
    try {
      // Désactiver l'ancienne clé
      await supabase
        .from('digital_keys')
        .update({
          is_active: false,
          disabled_by: user.id,
          disabled_at: new Date().toISOString(),
          disabled_reason: 'Régénération de clé'
        })
        .eq('id', oldKeyId)

      // Générer une nouvelle clé
      const newKeyCode = generateKeyCode(bookingId, roomNumber)
      
      const { data: newKey, error } = await supabase
        .from('digital_keys')
        .insert([{
          booking_id: bookingId,
          key_code: newKeyCode,
          is_active: true
        }])
        .select()
        .single()

      if (error) throw error

      // Rafraîchir la liste
      await fetchKeys()
      showToast('Nouvelle clé générée avec succès', 'success')
    } catch (error) {
      console.error('Erreur régénération:', error)
      showToast('Erreur lors de la régénération', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const fetchKeyHistory = async (bookingId: number) => {
    try {
      const { data, error } = await supabase
        .from('digital_keys')
        .select('*')
        .eq('booking_id', bookingId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setKeyHistory(data || [])
    } catch (error) {
      console.error('Erreur historique:', error)
    }
  }

  const generateKeyCode = (bookingId: number, roomNumber: string): string => {
    const seed = `${bookingId}-${roomNumber}-${Date.now()}`
    let hash = 0
    for (let i = 0; i < seed.length; i++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(i)
      hash = hash & hash
    }
    
    const digits: number[] = []
    let currentHash = Math.abs(hash)
    for (let i = 0; i < 6; i++) {
      digits.push(currentHash % 10)
      currentHash = Math.floor(currentHash / 10)
      if (currentHash === 0) currentHash = Math.abs(hash) + i
    }
    
    return digits.join('')
  }

  const formatKey = (key: string) => {
    if (key.length !== 6) return key
    return `${key.substring(0, 2)} ${key.substring(2, 4)} ${key.substring(4, 6)}`
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const showToast = (message: string, type: 'success' | 'error' | 'warning') => {
    // Implémentation simple du toast
    const colors = {
      success: 'bg-green-50 border-green-200 text-green-800',
      error: 'bg-red-50 border-red-200 text-red-800',
      warning: 'bg-yellow-50 border-yellow-200 text-yellow-800'
    }
    
    const toast = document.createElement('div')
    toast.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded-lg border ${colors[type]} shadow-lg animate-slide-in`
    toast.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="text-sm font-medium">${message}</span>
      </div>
    `
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
  }

  const filteredKeys = keys.filter(key => {
    if (!key.booking) return false
    
    const matchesSearch = 
      key.booking.client?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      key.booking.room?.room_number?.includes(searchTerm) ||
      key.key_code.includes(searchTerm)
    
    const matchesFilter = 
      filterStatus === 'all' ||
      (filterStatus === 'active' && key.is_active) ||
      (filterStatus === 'inactive' && !key.is_active)
    
    return matchesSearch && matchesFilter
  })

  const stats = {
    total: keys.length,
    active: keys.filter(k => k.is_active).length,
    inactive: keys.filter(k => !k.is_active).length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement des clés...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Key className="h-8 w-8 text-blue-600" />
                Gestion des Clés Numériques
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Activez, désactivez et régénérez les clés d'accès aux chambres
              </p>
            </div>
            <button
              onClick={fetchKeys}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <RefreshCw className="h-4 w-4" />
              Actualiser
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-xs text-gray-500 mt-1">Total clés</p>
          </div>
          <div className="bg-white rounded-xl border border-green-200 p-4">
            <p className="text-2xl font-bold text-green-600">{stats.active}</p>
            <p className="text-xs text-gray-500 mt-1">Clés actives</p>
          </div>
          <div className="bg-white rounded-xl border border-red-200 p-4">
            <p className="text-2xl font-bold text-red-600">{stats.inactive}</p>
            <p className="text-xs text-gray-500 mt-1">Clés inactives</p>
          </div>
        </div>

        {/* Filtres */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par client, chambre ou clé..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              {(['all', 'active', 'inactive'] as const).map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                    filterStatus === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'Toutes' : status === 'active' ? 'Actives' : 'Inactives'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Liste des clés */}
        {filteredKeys.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <Key className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Aucune clé trouvée</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredKeys.map(key => (
              <div
                key={key.id}
                className={`bg-white rounded-xl border p-6 transition-all ${
                  key.is_active 
                    ? 'border-gray-200 hover:border-blue-300' 
                    : 'border-red-200 bg-red-50/30'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Informations clé */}
                  <div className="flex-1 space-y-4">
                    {/* En-tête avec statut */}
                    <div className="flex items-center gap-3">
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                        key.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {key.is_active ? 'ACTIVE' : 'INACTIVE'}
                      </div>
                      <span className="text-xs text-gray-500">
                        Créée le {formatDate(key.created_at)}
                      </span>
                    </div>

                    {/* Clé */}
                    <div className="flex items-center gap-4">
                      <div className="bg-gray-50 rounded-lg px-4 py-2 border border-gray-200">
                        <span className="text-2xl font-bold font-mono text-gray-900 tracking-wider">
                          {formatKey(key.key_code)}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(key.key_code)
                          showToast('Clé copiée !', 'success')
                        }}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Détails client et chambre */}
                    {key.booking && (
                      <div className="grid grid-cols-3 gap-4 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Client</p>
                            <p className="text-sm font-medium text-gray-900">
                              {key.booking.client?.username || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DoorOpen className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Chambre</p>
                            <p className="text-sm font-medium text-gray-900">
                              {key.booking.room?.room_number || 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-xs text-gray-500">Séjour</p>
                            <p className="text-sm font-medium text-gray-900">
                              {key.booking.checkin_date ? formatDate(key.booking.checkin_date).split(' ')[0] : 'N/A'}
                              {' → '}
                              {key.booking.checkout_date ? formatDate(key.booking.checkout_date).split(' ')[0] : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Raison de désactivation */}
                    {!key.is_active && key.disabled_reason && (
                      <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
                        <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-medium text-red-800">Motif de désactivation :</p>
                          <p className="text-sm text-red-700">{key.disabled_reason}</p>
                          {key.disabled_at && (
                            <p className="text-xs text-red-500 mt-1">
                              Désactivée le {formatDate(key.disabled_at)}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (key.booking) {
                          fetchKeyHistory(key.booking.id)
                          setHistoryModal({
                            isOpen: true,
                            bookingId: key.booking.id,
                            roomNumber: key.booking.room?.room_number || '',
                            clientName: key.booking.client?.username || ''
                          })
                        }
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                      title="Historique"
                    >
                      <History className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => {
                        if (key.booking) {
                          regenerateKey(key.booking.id, key.booking.room?.room_number || '', key.id)
                        }
                      }}
                      className="p-2 text-gray-400 hover:text-orange-600 rounded-lg hover:bg-orange-50"
                      title="Régénérer la clé"
                      disabled={isProcessing}
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    
                    <button
                      onClick={() => {
                        if (!key.is_active) {
                          // Réactiver directement
                          toggleKeyStatus(key.id, key.booking_id, key.is_active)
                        } else {
                          // Ouvrir le modal de désactivation
                          setDisableModal({
                            isOpen: true,
                            keyId: key.id,
                            bookingId: key.booking_id,
                            reason: ''
                          })
                        }
                      }}
                      disabled={isProcessing}
                      className={`p-2 rounded-lg transition-colors ${
                        key.is_active
                          ? 'text-green-600 hover:bg-green-50'
                          : 'text-red-600 hover:bg-red-50'
                      }`}
                      title={key.is_active ? 'Désactiver' : 'Réactiver'}
                    >
                      {key.is_active ? (
                        <ToggleRight className="h-5 w-5" />
                      ) : (
                        <ToggleLeft className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de désactivation avec motif */}
      {disableModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <ShieldOff className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Désactiver la clé</h3>
                <p className="text-sm text-gray-500">Veuillez indiquer le motif de désactivation</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif *
                </label>
                <select
                  value={disableModal.reason}
                  onChange={(e) => setDisableModal(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sélectionner un motif...</option>
                  <option value="Téléphone volé ou perdu">Téléphone volé ou perdu</option>
                  <option value="Comportement suspect du client">Comportement suspect du client</option>
                  <option value="Non-respect du règlement">Non-respect du règlement</option>
                  <option value="Demande du client">Demande du client</option>
                  <option value="Check-out anticipé">Check-out anticipé</option>
                  <option value="Sécurité - Accès restreint">Sécurité - Accès restreint</option>
                  <option value="Autre raison de sécurité">Autre raison de sécurité</option>
                </select>
              </div>

              {disableModal.reason === 'Autre raison de sécurité' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Précisez la raison
                  </label>
                  <textarea
                    value={disableModal.reason === 'Autre raison de sécurité' ? '' : disableModal.reason}
                    onChange={(e) => setDisableModal(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={3}
                    placeholder="Décrivez la raison..."
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDisableModal({ isOpen: false, keyId: 0, bookingId: 0, reason: '' })}
                className="flex-1 py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Annuler
              </button>
              <button
                onClick={disableKeyWithReason}
                disabled={!disableModal.reason.trim() || isProcessing}
                className="flex-1 py-2.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Désactivation...</>
                ) : (
                  <><ShieldOff className="h-4 w-4" /> Désactiver</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'historique */}
      {historyModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Historique des clés</h3>
                <p className="text-sm text-gray-500">
                  {historyModal.clientName} · Chambre {historyModal.roomNumber}
                </p>
              </div>
              <button
                onClick={() => setHistoryModal({ isOpen: false, bookingId: 0, roomNumber: '', clientName: '' })}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              {keyHistory.map(key => (
                <div
                  key={key.id}
                  className={`p-4 rounded-lg border ${
                    key.is_active ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-mono font-bold text-gray-900">
                      {formatKey(key.key_code)}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      key.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {key.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Créée le {formatDate(key.created_at)}</p>
                    {key.disabled_at && (
                      <p>Désactivée le {formatDate(key.disabled_at)}</p>
                    )}
                    {key.disabled_reason && (
                      <p className="text-red-600">Motif : {key.disabled_reason}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}