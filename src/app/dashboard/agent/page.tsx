
// app/dashboard/manager/rooms/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { showToast } from '@/components/ui/Toast'
import { 
  DoorOpen, User, X, Check, Search, 
  Plus, UserPlus, Phone, Mail,
  ChevronRight, Users, AlertCircle, AlertTriangle,
  Calendar, Bed, DollarSign, Settings, Image as ImageIcon,
  Wifi, Tv, Wind, Coffee, Bath, Star,
  Edit2, Eye, Upload
} from 'lucide-react'

type RoomDetail = {
  id: number
  room_id: number
  type: string
  price: number
  capacity: number
  description: string
  amenities: string[]
  images: string[]
  floor: number
  size: number
}

type Room = {
  id: number
  room_number: string
  statut: string
  current_client_id: number | null
  checkin_time: string | null
  details?: RoomDetail[]
  users?: {
    id: number
    username: string
    email: string
    telephone: string
    genre: string
    photo_profil: string
  }
}

type Client = {
  id: number
  username: string
  email: string
  telephone: string
  genre: string
  adresse: string
  photo_profil: string
  created_at: string
  active_reservation?: {
    room_number: string
    checkin_date: string
  } | null
}

const ROOM_TYPES = [
  { value: 'standard', label: 'Standard', icon: Bed },
  { value: 'deluxe', label: 'Deluxe', icon: Star },
  { value: 'suite', label: 'Suite', icon: Star },
  { value: 'familiale', label: 'Familiale', icon: Users }
]

const AMENITIES_LIST = [
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'tv', label: 'TV', icon: Tv },
  { value: 'climatisation', label: 'Climatisation', icon: Wind },
  { value: 'minibar', label: 'Mini-bar', icon: Coffee },
  { value: 'douche', label: 'Douche', icon: Bath },
  { value: 'balcon', label: 'Balcon', icon: Star }
]

export default function RoomsManagementPage() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showCheckIn, setShowCheckIn] = useState(false)
  const [showCheckOut, setShowCheckOut] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showNewClientForm, setShowNewClientForm] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  // Recherche clients
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [showClientProfile, setShowClientProfile] = useState(false)
  const [clientAlreadyCheckedIn, setClientAlreadyCheckedIn] = useState(false)
  const [clientCurrentRoom, setClientCurrentRoom] = useState('')
  
  // Form nouveau client
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    telephone: '',
    adresse: '',
    password: '123456',
    genre: 'M'
  })

  // Form détails chambre
  const [detailForm, setDetailForm] = useState<RoomDetail>({
    id: 0,
    room_id: 0,
    type: 'standard',
    price: 0,
    capacity: 1,
    description: '',
    amenities: [],
    images: [],
    floor: 1,
    size: 20
  })

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select(`
          *,
          details:room_details(*),
          users:current_client_id (
            id,
            username,
            email,
            telephone,
            genre,
            photo_profil
          )
        `)
        .order('room_number')

      if (error) throw error
      if (data) setRooms(data)
    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Upload d'image
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    const urls: string[] = [...(detailForm.images || [])]

    try {
      for (const file of Array.from(files)) {
        const fileExt = file.name.split('.').pop()
        const fileName = `room-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
        
        const { error } = await supabase.storage
          .from('rooms')
          .upload(fileName, file)

        if (error) throw error

        // Construction de l'URL publique
        const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/rooms/${fileName}`
        urls.push(publicUrl)
      }

      setDetailForm({ ...detailForm, images: urls })
      showToast('Images uploadées avec succès', 'success')
    } catch (error: any) {
      showToast(error.message || 'Erreur upload', 'error')
    } finally {
      setUploading(false)
    }
  }

  // Supprimer une image
  const removeImage = (index: number) => {
    const newImages = detailForm.images.filter((_, i) => i !== index)
    setDetailForm({ ...detailForm, images: newImages })
  }

  // Sauvegarder les détails
  const saveRoomDetails = async () => {
    if (!selectedRoom) return
    setIsProcessing(true)

    try {
      const existingDetail = selectedRoom.details?.[0]
      
      if (existingDetail) {
        const { error } = await supabase
          .from('room_details')
          .update({
            type: detailForm.type,
            price: detailForm.price,
            capacity: detailForm.capacity,
            description: detailForm.description,
            amenities: detailForm.amenities,
            images: detailForm.images,
            floor: detailForm.floor,
            size: detailForm.size
          })
          .eq('id', existingDetail.id)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('room_details')
          .insert([{
            room_id: selectedRoom.id,
            type: detailForm.type,
            price: detailForm.price,
            capacity: detailForm.capacity,
            description: detailForm.description,
            amenities: detailForm.amenities,
            images: detailForm.images,
            floor: detailForm.floor,
            size: detailForm.size
          }])

        if (error) throw error
      }

      showToast('Détails sauvegardés', 'success')
      setShowEditModal(false)
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // Ouvrir les détails
  const openDetails = (room: Room) => {
    setSelectedRoom(room)
    const detail = room.details?.[0]
    if (detail) {
      setDetailForm(detail)
    } else {
      setDetailForm({
        id: 0,
        room_id: room.id,
        type: 'standard',
        price: 0,
        capacity: 1,
        description: '',
        amenities: [],
        images: [],
        floor: 1,
        size: 20
      })
    }
    setShowDetailsModal(true)
  }

  // Toggle équipement
  const toggleAmenity = (amenity: string) => {
    const current = detailForm.amenities || []
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity]
    setDetailForm({ ...detailForm, amenities: updated })
  }

  // Vérifier si un client a déjà une chambre
  const checkClientActiveReservation = async (clientId: number) => {
    const { data } = await supabase
      .from('rooms')
      .select('room_number')
      .eq('current_client_id', clientId)
      .eq('statut', 'occupee')
      .single()
    return data ? data.room_number : null
  }

  // Rechercher des clients
  const searchClients = async (query: string) => {
    setSearchQuery(query)
    if (query.length < 2) { setSearchResults([]); return }
    
    const { data } = await supabase
      .from('users').select('*').eq('role', 'client')
      .or(`username.ilike.%${query}%,email.ilike.%${query}%,telephone.ilike.%${query}%`)
      .order('username').limit(10)
      
    if (data) {
      const clientsWithStatus = await Promise.all(data.map(async (client) => {
        const activeRoom = await checkClientActiveReservation(client.id)
        return { 
          ...client, 
          active_reservation: activeRoom ? { 
            room_number: activeRoom, 
            checkin_date: new Date().toISOString() 
          } : null 
        }
      }))
      setSearchResults(clientsWithStatus)
    }
  }

  const selectClient = async (client: Client) => {
    const activeRoom = await checkClientActiveReservation(client.id)
    if (activeRoom) {
      setClientAlreadyCheckedIn(true)
      setClientCurrentRoom(activeRoom)
      showToast(`Ce client occupe déjà la chambre ${activeRoom}`, 'warning')
    } else {
      setClientAlreadyCheckedIn(false)
      setClientCurrentRoom('')
    }
    setSelectedClient({ 
      ...client, 
      active_reservation: activeRoom ? { 
        room_number: activeRoom, 
        checkin_date: new Date().toISOString() 
      } : null 
    })
    setShowClientProfile(true)
  }

  // CHECK-IN client existant
  const handleCheckInExistingClient = async () => {
    if (!selectedRoom || !selectedClient || clientAlreadyCheckedIn) return
    setIsProcessing(true)

    try {
      const activeRoom = await checkClientActiveReservation(selectedClient.id)
      if (activeRoom) {
        showToast(`Ce client est déjà dans la chambre ${activeRoom}`, 'error')
        setIsProcessing(false)
        return
      }

      const { error } = await supabase
        .from('rooms')
        .update({
          statut: 'occupee',
          current_client_id: selectedClient.id,
          checkin_time: new Date().toISOString()
        })
        .eq('id', selectedRoom.id)
        .eq('statut', 'libre')

      if (error) throw error

      showToast(`✅ ${selectedClient.username} installé chambre ${selectedRoom.room_number}`, 'success')
      resetCheckIn()
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // CHECK-IN nouveau client
  const handleCheckInNewClient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRoom) return
    setIsProcessing(true)

    try {
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', formData.email)
        .single()

      if (existingUser) {
        showToast('Cet email est déjà utilisé', 'warning')
        setIsProcessing(false)
        return
      }

      const { data: newUser, error: userError } = await supabase
        .from('users')
        .insert([{
          email: formData.email,
          username: formData.username,
          password: formData.password,
          telephone: formData.telephone,
          adresse: formData.adresse,
          role: 'client',
          genre: formData.genre,
          first_login: true
        }])
        .select()
        .single()

      if (userError) throw userError

      const { error: roomError } = await supabase
        .from('rooms')
        .update({
          statut: 'occupee',
          current_client_id: newUser.id,
          checkin_time: new Date().toISOString()
        })
        .eq('id', selectedRoom.id)

      if (roomError) throw roomError

      showToast(`✅ ${formData.username} ajouté chambre ${selectedRoom.room_number}`, 'success')
      resetCheckIn()
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // CHECK-OUT
  const handleCheckOut = async () => {
    if (!selectedRoom) return
    setIsProcessing(true)

    try {
      const clientName = selectedRoom.users?.username || 'Client'
      
      const { error } = await supabase
        .from('rooms')
        .update({
          statut: 'libre',
          current_client_id: null,
          checkin_time: null
        })
        .eq('id', selectedRoom.id)

      if (error) throw error

      showToast(`👋 ${clientName} a quitté la chambre ${selectedRoom.room_number}`, 'success')
      setShowCheckOut(false)
      setSelectedRoom(null)
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const openCheckIn = (room: Room) => {
    if (room.statut !== 'libre') {
      showToast('Cette chambre est déjà occupée', 'warning')
      return
    }
    setSelectedRoom(room)
    setShowCheckIn(true)
    resetCheckInForm()
  }

  const resetCheckIn = () => {
    setShowCheckIn(false)
    setShowClientProfile(false)
    setSelectedRoom(null)
    setSelectedClient(null)
    setClientAlreadyCheckedIn(false)
    setClientCurrentRoom('')
    setSearchQuery('')
    setSearchResults([])
    setShowNewClientForm(false)
    setFormData({ username: '', email: '', telephone: '', adresse: '', password: '123456', genre: 'M' })
  }

  const resetCheckInForm = () => {
    setSelectedClient(null)
    setClientAlreadyCheckedIn(false)
    setClientCurrentRoom('')
    setSearchQuery('')
    setSearchResults([])
    setShowNewClientForm(false)
    setShowClientProfile(false)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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

  const getAmenityIcon = (amenity: string) => {
    const found = AMENITIES_LIST.find(a => a.value === amenity)
    return found?.icon || Star
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Chargement...</p>
      </div>
    </div>
  )

  const libreCount = rooms.filter(r => r.statut === 'libre').length
  const occupeeCount = rooms.filter(r => r.statut === 'occupee').length

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            <DoorOpen className="h-7 w-7" />
            Gestion des Chambres
          </h1>
          <p className="text-sm text-gray-500 mt-1">Check In & Check Out</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-green-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-green-700">{libreCount}</div>
            <div className="text-xs text-green-600">Libres</div>
          </div>
          <div className="bg-red-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-red-700">{occupeeCount}</div>
            <div className="text-xs text-red-600">Occupées</div>
          </div>
          <div className="bg-gray-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-gray-700">{rooms.length}</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
        </div>
      </div>

      {/* Grille des chambres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => {
          const detail = room.details?.[0]
          return (
            <div key={room.id} className={`bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-md ${
              room.statut === 'occupee' ? 'border-red-200' : 'border-green-200'
            }`}>
              {/* Image de la chambre */}
              <div className="relative h-48 bg-gray-100">
                {detail?.images?.[0] ? (
                  <img 
                    src={detail.images[0]} 
                    alt={`Chambre ${room.room_number}`} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                ) : null}
                {!detail?.images?.[0] && (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="h-12 w-12 text-gray-300" />
                  </div>
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                    room.statut === 'occupee' 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-green-100 text-green-700'
                  }`}>
                    {room.statut === 'occupee' ? 'Occupée' : 'Libre'}
                  </span>
                </div>
                {detail?.type && (
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-sm shadow-sm">
                      {getTypeLabel(detail.type)}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Chambre {room.room_number}
                  </h3>
                  {detail?.price ? (
                    <span className="text-lg font-bold text-blue-600">{detail.price}€</span>
                  ) : (
                    <span className="text-sm text-gray-400">—</span>
                  )}
                </div>

                {/* Infos rapides */}
                {detail && (
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {detail.capacity} pers.
                    </span>
                    {detail.size > 0 && <span>{detail.size} m²</span>}
                    {detail.floor > 0 && <span>Étage {detail.floor}</span>}
                  </div>
                )}

                {/* Équipements */}
                {detail?.amenities && detail.amenities.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {detail.amenities.slice(0, 4).map((amenity) => {
                      const AmenityIcon = getAmenityIcon(amenity)
                      const label = AMENITIES_LIST.find(a => a.value === amenity)?.label
                      return (
                        <span key={amenity} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
                          <AmenityIcon className="h-3 w-3" />
                          {label}
                        </span>
                      )
                    })}
                    {detail.amenities.length > 4 && (
                      <span className="text-xs text-gray-400">+{detail.amenities.length - 4}</span>
                    )}
                  </div>
                )}

                {/* Occupant */}
                {room.statut === 'occupee' && room.users && (
                  <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      {room.users.photo_profil ? (
                        <img 
                          src={room.users.photo_profil} 
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <User className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{room.users.username}</p>
                      {room.checkin_time && (
                        <p className="text-xs text-gray-500">{formatDate(room.checkin_time)}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => openDetails(room)}
                    className="flex-1 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-1"
                  >
                    <Eye className="h-4 w-4" />
                    Détails
                  </button>
                  {room.statut === 'libre' ? (
                    <button
                      onClick={() => openCheckIn(room)}
                      className="flex-1 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-1"
                    >
                      <UserPlus className="h-4 w-4" />
                      Check-in
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedRoom(room)
                        setShowCheckOut(true)
                      }}
                      className="flex-1 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-1"
                    >
                      <X className="h-4 w-4" />
                      Check-out
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* MODAL CHECK-IN */}
      {showCheckIn && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg my-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">
                Check-in - Chambre {selectedRoom.room_number}
              </h3>
              <button onClick={() => resetCheckIn()} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Recherche clients */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Rechercher un client existant</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => searchClients(e.target.value)}
                  placeholder="Rechercher par nom, email, téléphone..."
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {searchResults.length > 0 && !selectedClient && (
                <div className="mt-2 border rounded-lg divide-y max-h-60 overflow-y-auto">
                  {searchResults.map((client) => (
                    <div
                      key={client.id}
                      onClick={() => selectClient(client)}
                      className={`p-3 hover:bg-blue-50 cursor-pointer flex items-center justify-between ${
                        client.active_reservation ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center relative">
                          {client.photo_profil ? (
                            <img src={client.photo_profil} className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <User className="h-5 w-5 text-gray-400" />
                          )}
                          {client.active_reservation && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{client.username}</p>
                          <p className="text-xs text-gray-500">{client.email}</p>
                          {client.active_reservation && (
                            <p className="text-xs text-red-500 flex items-center gap-1 mt-0.5">
                              <AlertTriangle className="h-3 w-3" />
                              Chambre {client.active_reservation.room_number}
                            </p>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              )}

              {searchQuery.length >= 2 && searchResults.length === 0 && !selectedClient && (
                <div className="mt-2 p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-500">
                  <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  Aucun client trouvé
                </div>
              )}
            </div>

            {/* Profil client sélectionné */}
            {selectedClient && showClientProfile && (
              <div className={`mb-4 p-4 rounded-lg border-2 ${
                clientAlreadyCheckedIn ? 'bg-red-50 border-red-300' : 'bg-blue-50 border-blue-200'
              }`}>
                {clientAlreadyCheckedIn && (
                  <div className="flex items-start gap-2 mb-4 p-3 bg-red-100 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-red-800">Client déjà enregistré</p>
                      <p className="text-sm text-red-700">
                        Ce client occupe la <strong>chambre {clientCurrentRoom}</strong>
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 mb-3">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    clientAlreadyCheckedIn ? 'bg-red-200' : 'bg-blue-200'
                  }`}>
                    {selectedClient.photo_profil ? (
                      <img src={selectedClient.photo_profil} className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <User className={`h-8 w-8 ${clientAlreadyCheckedIn ? 'text-red-600' : 'text-blue-600'}`} />
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-lg">{selectedClient.username}</p>
                    <p className="text-sm text-gray-700">{selectedClient.email}</p>
                    {selectedClient.telephone && (
                      <p className="text-sm text-gray-700 flex items-center gap-1 mt-1">
                        <Phone className="h-3 w-3" />
                        {selectedClient.telephone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCheckInExistingClient}
                    disabled={clientAlreadyCheckedIn || isProcessing}
                    className={`flex-1 py-2.5 text-white rounded-lg font-medium flex items-center justify-center gap-2 ${
                      clientAlreadyCheckedIn || isProcessing
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {isProcessing ? 'Traitement...' : clientAlreadyCheckedIn ? (
                      <>Déjà en chambre {clientCurrentRoom}</>
                    ) : (
                      <><Check className="h-4 w-4" /> Check-in ce client</>
                    )}
                  </button>
                  <button
                    onClick={resetCheckInForm}
                    className="px-4 py-2.5 border rounded-lg hover:bg-gray-100"
                  >
                    Changer
                  </button>
                </div>
              </div>
            )}

            {/* Séparateur */}
            {!showNewClientForm && (
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-3 bg-white text-gray-500">ou</span>
                </div>
              </div>
            )}

            {/* Nouveau client */}
            {!showNewClientForm ? (
              <button
                onClick={() => {
                  setShowNewClientForm(true)
                  setSelectedClient(null)
                  setShowClientProfile(false)
                }}
                className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 rounded-lg hover:bg-blue-50 flex items-center justify-center gap-2 font-medium"
              >
                <Plus className="h-5 w-5" />
                Ajouter un nouveau client
              </button>
            ) : (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-semibold text-lg">Nouveau client</h4>
                  <button onClick={() => setShowNewClientForm(false)} className="text-sm text-gray-500 hover:text-gray-700">
                    Annuler
                  </button>
                </div>

                <form onSubmit={handleCheckInNewClient} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nom complet *</label>
                      <input type="text" required value={formData.username}
                        onChange={(e) => setFormData({...formData, username: e.target.value})}
                        className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500" placeholder="Jean Dupont" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Genre</label>
                      <select value={formData.genre}
                        onChange={(e) => setFormData({...formData, genre: e.target.value})}
                        className="w-full border rounded-lg p-2.5">
                        <option value="M">M</option>
                        <option value="F">F</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input type="email" required value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full border rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500" placeholder="jean@email.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Téléphone</label>
                    <input type="tel" value={formData.telephone}
                      onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                      className="w-full border rounded-lg p-2.5" placeholder="+243 123 456 789" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Adresse</label>
                    <input type="text" value={formData.adresse}
                      onChange={(e) => setFormData({...formData, adresse: e.target.value})}
                      className="w-full border rounded-lg p-2.5" placeholder="Adresse du client" />
                  </div>
                  <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                    Mot de passe par défaut: <strong>123456</strong>
                  </div>
                  <button type="submit" disabled={isProcessing}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 disabled:opacity-50">
                    {isProcessing ? 'Création...' : <><UserPlus className="h-5 w-5" /> Créer le compte et Check-in</>}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL CHECK-OUT */}
      {showCheckOut && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">Check-out - Chambre {selectedRoom.room_number}</h3>
              <button onClick={() => { setShowCheckOut(false); setSelectedRoom(null) }} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedRoom.users && (
              <div className="bg-orange-50 p-4 rounded-lg mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-200 rounded-full flex items-center justify-center">
                    {selectedRoom.users.photo_profil ? (
                      <img src={selectedRoom.users.photo_profil} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <User className="h-6 w-6 text-orange-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-bold">{selectedRoom.users.username}</p>
                    <p className="text-sm text-gray-600">{selectedRoom.users.email}</p>
                    {selectedRoom.users.telephone && (
                      <p className="text-sm text-gray-600">{selectedRoom.users.telephone}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg mb-4 flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800">Cette action libérera la chambre. Le client ne pourra plus y accéder.</p>
            </div>

            <div className="flex gap-3">
              <button onClick={() => { setShowCheckOut(false); setSelectedRoom(null) }}
                className="flex-1 py-2.5 border rounded-lg hover:bg-gray-50">Annuler</button>
              <button onClick={handleCheckOut} disabled={isProcessing}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50">
                {isProcessing ? 'Traitement...' : 'Confirmer Check-out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DÉTAILS CHAMBRE */}
      {showDetailsModal && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-xl">
            {/* Galerie images */}
            {detailForm.images && detailForm.images.length > 0 && (
              <div className="relative h-64 bg-gray-100 rounded-t-2xl overflow-hidden">
                <img 
                  src={detailForm.images[0]} 
                  alt={`Chambre ${selectedRoom.room_number}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              </div>
            )}

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Chambre {selectedRoom.room_number}</h2>
                <div className="flex gap-2">
                  <button onClick={() => { setShowDetailsModal(false); setShowEditModal(true) }}
                    className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 flex items-center gap-1">
                    <Edit2 className="h-4 w-4" /> Modifier
                  </button>
                  <button onClick={() => setShowDetailsModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                    <X className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 uppercase">Type</label>
                    <p className="font-medium">{getTypeLabel(detailForm.type)}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase">Prix / nuit</label>
                    <p className="text-xl font-bold text-blue-600">{detailForm.price || 0}€</p>
                  </div>
                  <div className="flex gap-4">
                    <div>
                      <label className="text-xs text-gray-500 uppercase">Capacité</label>
                      <p className="font-medium">{detailForm.capacity} pers.</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase">Taille</label>
                      <p className="font-medium">{detailForm.size || '-'} m²</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase">Étage</label>
                      <p className="font-medium">{detailForm.floor || '-'}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase mb-2 block">Équipements</label>
                  <div className="flex flex-wrap gap-2">
                    {(detailForm.amenities || []).length === 0 ? (
                      <p className="text-sm text-gray-400">Aucun équipement</p>
                    ) : (
                      detailForm.amenities.map((amenity) => {
                        const AmenityIcon = getAmenityIcon(amenity)
                        return (
                          <span key={amenity} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 rounded-lg text-sm text-blue-700">
                            <AmenityIcon className="h-4 w-4" />
                            {AMENITIES_LIST.find(a => a.value === amenity)?.label}
                          </span>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>

              {detailForm.description && (
                <div className="mt-6 pt-6 border-t">
                  <label className="text-xs text-gray-500 uppercase mb-2 block">Description</label>
                  <p className="text-sm text-gray-600">{detailForm.description}</p>
                </div>
              )}

              {/* Galerie */}
              {detailForm.images && detailForm.images.length > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <label className="text-xs text-gray-500 uppercase mb-3 block">
                    Galerie ({detailForm.images.length} photos)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {detailForm.images.map((img, i) => (
                      <img 
                        key={i} 
                        src={img} 
                        alt={`Photo ${i+1}`} 
                        className="w-full h-20 object-cover rounded-lg"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL ÉDITION DÉTAILS */}
      {showEditModal && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg my-8 shadow-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">Modifier - Chambre {selectedRoom.room_number}</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select value={detailForm.type}
                    onChange={(e) => setDetailForm({...detailForm, type: e.target.value})}
                    className="w-full px-3 py-2 text-sm border rounded-lg">
                    {ROOM_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Prix ($/nuit)</label>
                  <input type="number" value={detailForm.price}
                    onChange={(e) => setDetailForm({...detailForm, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border rounded-lg" min="0" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Capacité</label>
                  <input type="number" value={detailForm.capacity}
                    onChange={(e) => setDetailForm({...detailForm, capacity: parseInt(e.target.value) || 1})}
                    className="w-full px-3 py-2 text-sm border rounded-lg" min="1" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Taille (m²)</label>
                  <input type="number" value={detailForm.size}
                    onChange={(e) => setDetailForm({...detailForm, size: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border rounded-lg" min="0" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Étage</label>
                  <input type="number" value={detailForm.floor}
                    onChange={(e) => setDetailForm({...detailForm, floor: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border rounded-lg" min="0" />
                </div>
              </div>

              {/* Équipements */}
              <div>
                <label className="block text-sm font-medium mb-2">Équipements</label>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES_LIST.map((amenity) => {
                    const AmenityIcon = amenity.icon
                    const isSelected = (detailForm.amenities || []).includes(amenity.value)
                    return (
                      <button key={amenity.value} type="button"
                        onClick={() => toggleAmenity(amenity.value)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          isSelected ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}>
                        <AmenityIcon className="h-4 w-4" />
                        {amenity.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea value={detailForm.description}
                  onChange={(e) => setDetailForm({...detailForm, description: e.target.value})}
                  className="w-full px-3 py-2 text-sm border rounded-lg" rows={3}
                  placeholder="Description de la chambre..." />
              </div>

              {/* Upload images */}
              <div>
                <label className="block text-sm font-medium mb-2">Photos</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(detailForm.images || []).map((img, i) => (
                    <div key={i} className="relative">
                      <img src={img} alt="" className="w-20 h-20 object-cover rounded-lg"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                      <button onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200">
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">{uploading ? 'Upload...' : 'Ajouter des photos'}</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
                  Annuler
                </button>
                <button onClick={saveRoomDetails} disabled={isProcessing}
                  className="flex-1 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50">
                  {isProcessing ? 'Sauvegarde...' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}