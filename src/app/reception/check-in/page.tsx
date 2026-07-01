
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
  Edit2, Eye, Upload, Clock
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
  booking?: {
    id: number
    checkin_date: string
    checkout_date: string
    amount: number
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
  reservation_status?: {
    type: 'active_checkin' | 'confirmed_booking'
    roomNumber: string
    message: string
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
  
  // Recherche clients (uniquement pour chambres libres)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Client[]>([])
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [showClientProfile, setShowClientProfile] = useState(false)
  
  // Form nouveau client
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    telephone: '',
    adresse: '',
    password: '123456',
    genre: 'M'
  })

  // 🆕 Gestion des dates et prix
  const [checkInDate, setCheckInDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [checkOutDate, setCheckOutDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  )
  const [numberOfNights, setNumberOfNights] = useState(1)
  const [totalPrice, setTotalPrice] = useState(0)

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

  // 🆕 Calculer le prix total quand les dates ou la chambre changent
  useEffect(() => {
    if (checkInDate && checkOutDate && selectedRoom) {
      const checkIn = new Date(checkInDate)
      const checkOut = new Date(checkOutDate)
      const diffTime = checkOut.getTime() - checkIn.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      const nights = Math.max(1, diffDays)
      setNumberOfNights(nights)
      
      const pricePerNight = selectedRoom.details?.[0]?.price || 0
      setTotalPrice(pricePerNight * nights)
    }
  }, [checkInDate, checkOutDate, selectedRoom])

  const fetchRooms = async () => {
    try {
      setLoading(true)
      
      const { data: roomsData, error } = await supabase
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

      if (!roomsData) {
        setRooms([])
        return
      }

      // Récupérer les bookings pour les chambres réservées et occupées
      const roomsWithClients = await Promise.all(
        roomsData.map(async (room) => {
          if (room.statut === 'reservee' || room.statut === 'occupee') {
            const { data: booking } = await supabase
              .from('bookings')
              .select(`
                id,
                client_id,
                amount,
                payment_status,
                status,
                created_at,
                checkin_date,
                checkout_date,
                clients:client_id(
                  id,
                  username,
                  email,
                  telephone,
                  genre,
                  photo_profil
                )
              `)
              .eq('room_id', room.id)
              .eq('payment_status', 'paid')
              .in('status', ['confirmed', 'pending'])
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle()

            if (booking?.clients) {
              const clientData = Array.isArray(booking.clients) ? booking.clients[0] : booking.clients
              room.users = {
                id: clientData.id,
                username: clientData.username,
                email: clientData.email,
                telephone: clientData.telephone || '',
                genre: clientData.genre || 'M',
                photo_profil: clientData.photo_profil || ''
              }
              room.checkin_time = booking.created_at
              
              // Ajouter les infos de booking
              if (booking.checkin_date || booking.checkout_date) {
                room.booking = {
                  id: booking.id,
                  checkin_date: booking.checkin_date,
                  checkout_date: booking.checkout_date,
                  amount: booking.amount
                }
              }
            }
          }
          return room
        })
      )

      setRooms(roomsWithClients)

    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const removeImage = (index: number) => {
    const newImages = detailForm.images.filter((_, i) => i !== index)
    setDetailForm({ ...detailForm, images: newImages })
  }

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

  const toggleAmenity = (amenity: string) => {
    const current = detailForm.amenities || []
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity]
    setDetailForm({ ...detailForm, amenities: updated })
  }

  const verifyClientBooking = async (clientId: number, roomId: number) => {
    const { data } = await supabase
      .from('bookings')
      .select('id, status, payment_status, checkin_date, checkout_date, amount')
      .eq('client_id', clientId)
      .eq('room_id', roomId)
      .eq('payment_status', 'paid')
      .in('status', ['confirmed', 'pending'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    return data
  }

  const openCheckIn = (room: Room) => {
    if (room.statut !== 'libre' && room.statut !== 'reservee') {
      showToast('Cette chambre n\'est pas disponible', 'warning')
      return
    }
    
    setSelectedRoom(room)
    setShowCheckIn(true)
    resetCheckInForm()
    
    // Réinitialiser les dates
    setCheckInDate(new Date().toISOString().split('T')[0])
    setCheckOutDate(new Date(Date.now() + 86400000).toISOString().split('T')[0])
    
    // Si la chambre est réservée, charger le client qui a réservé
    if (room.statut === 'reservee') {
      loadReservedClient(room)
    }
  }

  const loadReservedClient = async (room: Room) => {
    try {
      const { data: booking } = await supabase
        .from('bookings')
        .select(`
          id,
          client_id,
          amount,
          created_at,
          checkin_date,
          checkout_date,
          clients:client_id(
            id,
            username,
            email,
            telephone,
            genre,
            photo_profil
          )
        `)
        .eq('room_id', room.id)
        .eq('payment_status', 'paid')
        .in('status', ['confirmed', 'pending'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (booking?.clients) {
        const clientData = Array.isArray(booking.clients) ? booking.clients[0] : booking.clients
        
        setSelectedClient({
          id: clientData.id,
          username: clientData.username,
          email: clientData.email,
          telephone: clientData.telephone || '',
          genre: clientData.genre || 'M',
          adresse: '',
          photo_profil: clientData.photo_profil || '',
          created_at: booking.created_at || ''
        })
        setShowClientProfile(true)
        
        // Si la réservation a des dates, les utiliser
        if (booking.checkin_date) setCheckInDate(booking.checkin_date)
        if (booking.checkout_date) setCheckOutDate(booking.checkout_date)
      }
    } catch (error) {
      console.error('Erreur chargement client réservé:', error)
    }
  }

  const handleCheckInExistingClient = async () => {
    if (!selectedRoom || !selectedClient) return
    setIsProcessing(true)

    try {
      const existingBooking = await verifyClientBooking(selectedClient.id, selectedRoom.id)
      
      if (!existingBooking) {
        // Créer une nouvelle réservation
        const { error: bookingError } = await supabase
          .from('bookings')
          .insert([{
            room_id: selectedRoom.id,
            client_id: selectedClient.id,
            amount: totalPrice,
            status: 'confirmed',
            payment_method: 'cash',
            payment_status: 'paid',
            checkin_date: checkInDate,
            checkout_date: checkOutDate
          }])

        if (bookingError) throw bookingError
      } else {
        // Mettre à jour la réservation existante
        const { error: updateError } = await supabase
          .from('bookings')
          .update({
            checkin_date: checkInDate,
            checkout_date: checkOutDate,
            status: 'confirmed',
            amount: totalPrice
          })
          .eq('id', existingBooking.id)

        if (updateError) throw updateError
      }

      const { data: roomCheck } = await supabase
        .from('rooms')
        .select('statut')
        .eq('id', selectedRoom.id)
        .single()
      
      if (roomCheck?.statut !== 'libre' && roomCheck?.statut !== 'reservee') {
        showToast('❌ Cette chambre n\'est plus disponible', 'error')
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

      if (error) throw error

      showToast(`✅ ${selectedClient.username} installé chambre ${selectedRoom.room_number} (${numberOfNights} nuit${numberOfNights > 1 ? 's' : ''} - ${totalPrice}€)`, 'success')
      resetCheckIn()
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const searchClients = async (query: string) => {
    setSearchQuery(query)
    if (query.length < 2) { setSearchResults([]); return }
    
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'client')
      .or(`username.ilike.%${query}%,email.ilike.%${query}%,telephone.ilike.%${query}%`)
      .order('username')
      .limit(10)
      
    if (data) {
      setSearchResults(data)
    }
  }

  const selectClient = (client: Client) => {
    setSelectedClient(client)
    setShowClientProfile(true)
  }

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

      // Créer la réservation avec les dates et le prix total
      const { error: bookingError } = await supabase
        .from('bookings')
        .insert([{
          room_id: selectedRoom.id,
          client_id: newUser.id,
          amount: totalPrice,
          status: 'confirmed',
          payment_method: 'cash',
          payment_status: 'paid',
          checkin_date: checkInDate,
          checkout_date: checkOutDate
        }])

      if (bookingError) throw bookingError

      const { error: roomError } = await supabase
        .from('rooms')
        .update({
          statut: 'occupee',
          current_client_id: newUser.id,
          checkin_time: new Date().toISOString()
        })
        .eq('id', selectedRoom.id)

      if (roomError) throw roomError

      showToast(`✅ ${formData.username} ajouté chambre ${selectedRoom.room_number} (${numberOfNights} nuit${numberOfNights > 1 ? 's' : ''} - ${totalPrice}€)`, 'success')
      resetCheckIn()
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCheckOut = async () => {
    if (!selectedRoom) return
    setIsProcessing(true)

    try {
      const clientName = selectedRoom.users?.username || 'Client'
      const now = new Date().toISOString()
      
      // Libérer la chambre
      const { error } = await supabase
        .from('rooms')
        .update({
          statut: 'libre',
          current_client_id: null,
          checkin_time: null
        })
        .eq('id', selectedRoom.id)

      if (error) throw error

      // Mettre à jour la réservation
      if (selectedRoom.current_client_id) {
        await supabase
          .from('bookings')
          .update({
            checkout_date: now.split('T')[0],
            status: 'completed'
          })
          .eq('room_id', selectedRoom.id)
          .eq('client_id', selectedRoom.current_client_id)
          .eq('status', 'confirmed')
          .order('created_at', { ascending: false })
          .limit(1)
      }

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

  const resetCheckIn = () => {
    setShowCheckIn(false)
    setShowClientProfile(false)
    setSelectedRoom(null)
    setSelectedClient(null)
    setSearchQuery('')
    setSearchResults([])
    setShowNewClientForm(false)
    setFormData({ username: '', email: '', telephone: '', adresse: '', password: '123456', genre: 'M' })
    setCheckInDate(new Date().toISOString().split('T')[0])
    setCheckOutDate(new Date(Date.now() + 86400000).toISOString().split('T')[0])
    setNumberOfNights(1)
    setTotalPrice(0)
  }

  const resetCheckInForm = () => {
    setSelectedClient(null)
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

  const formatDateOnly = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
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

  const getStatusBadge = (statut: string) => {
    if (statut === 'occupee') {
      return { bg: 'bg-red-100', text: 'text-red-700', label: 'Occupée' }
    } else if (statut === 'libre') {
      return { bg: 'bg-green-100', text: 'text-green-700', label: 'Libre' }
    } else if (statut === 'reservee') {
      return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Réservée' }
    }
    return { bg: 'bg-gray-100', text: 'text-gray-700', label: statut }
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
  const reserveeCount = rooms.filter(r => r.statut === 'reservee').length

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            <DoorOpen className="h-7 w-7" />
            Gestion des Chambres
          </h1>
          <p className="text-sm text-gray-500 mt-1">Gérez les chambres, prix et équipements</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-green-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-green-700">{libreCount}</div>
            <div className="text-xs text-green-600">Libres</div>
          </div>
          <div className="bg-yellow-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-yellow-700">{reserveeCount}</div>
            <div className="text-xs text-yellow-600">Réservées</div>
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
          const statusBadge = getStatusBadge(room.statut)
          
          return (
            <div key={room.id} className={`bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-md ${
              room.statut === 'occupee' ? 'border-red-200' : 
              room.statut === 'reservee' ? 'border-yellow-200' : 'border-green-200'
            }`}>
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
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge.bg} ${statusBadge.text}`}>
                    {statusBadge.label}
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
                    <span className="text-lg font-bold text-blue-600">{detail.price}€<span className="text-xs font-normal text-gray-400">/nuit</span></span>
                  ) : (
                    <span className="text-sm text-gray-400">—</span>
                  )}
                </div>

                {detail && (
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {detail.capacity} pers.
                    </span>
                    {detail.size > 0 && <span>{detail.size} m²</span>}
                    {detail.floor > 0 && <span>Étage {detail.floor}</span>}
                  </div>
                )}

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

                {/* Occupant / Réservation */}
                {(room.statut === 'occupee' || room.statut === 'reservee') && room.users && (
                  <div className={`flex items-center gap-3 mb-4 p-3 rounded-lg ${
                    room.statut === 'reservee' ? 'bg-yellow-50' : 'bg-gray-50'
                  }`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      room.statut === 'reservee' ? 'bg-yellow-100' : 'bg-blue-100'
                    }`}>
                      {room.users.photo_profil ? (
                        <img 
                          src={room.users.photo_profil} 
                          className="w-10 h-10 rounded-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none'
                          }}
                        />
                      ) : (
                        <User className={`h-5 w-5 ${room.statut === 'reservee' ? 'text-yellow-600' : 'text-blue-600'}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{room.users.username}</p>
                      {room.booking && (
                        <div className="text-xs text-gray-500 space-y-0.5 mt-0.5">
                          <p className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDateOnly(room.booking.checkin_date)} → {formatDateOnly(room.booking.checkout_date)}
                          </p>
                          {room.booking.amount > 0 && (
                            <p className="flex items-center gap-1 text-blue-600 font-medium">
                              <DollarSign className="h-3 w-3" />
                              {room.booking.amount}€
                            </p>
                          )}
                        </div>
                      )}
                      {room.statut === 'reservee' && !room.booking && (
                        <p className="text-xs text-yellow-600 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Réservée et payée
                        </p>
                      )}
                      {room.statut === 'occupee' && room.checkin_time && !room.booking && (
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
                  ) : room.statut === 'reservee' ? (
                    <button
                      onClick={() => openCheckIn(room)}
                      className="flex-1 py-2 text-sm font-medium text-white bg-yellow-600 rounded-lg hover:bg-yellow-700 transition-colors flex items-center justify-center gap-1"
                    >
                      <Calendar className="h-4 w-4" />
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
                {selectedRoom.statut === 'reservee' && (
                  <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                    Réservée et payée
                  </span>
                )}
              </h3>
              <button onClick={() => resetCheckIn()} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 🆕 SÉLECTION DES DATES ET CALCUL DU PRIX */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <h4 className="font-semibold text-blue-900">Dates du séjour</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-blue-700 mb-1">
                    Check-in
                  </label>
                  <input
                    type="date"
                    value={checkInDate}
                    onChange={(e) => {
                      setCheckInDate(e.target.value)
                      // Si la date de check-out est avant la nouvelle date de check-in
                      if (e.target.value >= checkOutDate) {
                        const nextDay = new Date(e.target.value)
                        nextDay.setDate(nextDay.getDate() + 1)
                        setCheckOutDate(nextDay.toISOString().split('T')[0])
                      }
                    }}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-700 mb-1">
                    Check-out
                  </label>
                  <input
                    type="date"
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min={checkInDate}
                  />
                </div>
              </div>

              {/* Résumé du prix */}
              {selectedRoom.details?.[0]?.price && selectedRoom.details[0].price > 0 && (
                <div className="mt-4 pt-3 border-t border-blue-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-blue-700">
                      {numberOfNights} nuit{numberOfNights > 1 ? 's' : ''} × {selectedRoom.details[0].price}€
                    </span>
                    <span className="text-sm text-blue-700">
                      = {totalPrice}€
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-200">
                    <span className="font-semibold text-blue-900">Total à payer</span>
                    <span className="text-xl font-bold text-blue-600">{totalPrice}€</span>
                  </div>
                </div>
              )}
            </div>

            {/* SI CHAMBRE RÉSERVÉE : Afficher directement le client qui a réservé */}
            {selectedRoom.statut === 'reservee' && selectedClient && (
              <div className="mb-4 p-4 rounded-lg border-2 bg-blue-50 border-blue-200">
                <div className="mb-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="h-4 w-4 text-yellow-600" />
                    <p className="text-xs font-medium text-yellow-800">Réservation payée et confirmée</p>
                  </div>
                  <p className="text-xs text-yellow-700">Ce client a déjà payé pour cette chambre</p>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center">
                    {selectedClient.photo_profil ? (
                      <img src={selectedClient.photo_profil} className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <User className="h-8 w-8 text-blue-600" />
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
                    disabled={isProcessing}
                    className="flex-1 py-2.5 text-white rounded-lg font-medium flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50"
                  >
                    {isProcessing ? 'Traitement...' : (
                      <><Check className="h-4 w-4" /> Check-in ({totalPrice}€)</>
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

            {/* SI CHAMBRE LIBRE : Recherche de clients */}
            {selectedRoom.statut === 'libre' && (
              <>
                {!showClientProfile && (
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

                    {searchResults.length > 0 && (
                      <div className="mt-2 border rounded-lg divide-y max-h-60 overflow-y-auto">
                        {searchResults.map((client) => (
                          <div
                            key={client.id}
                            onClick={() => selectClient(client)}
                            className="p-3 hover:bg-blue-50 cursor-pointer flex items-center justify-between"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                {client.photo_profil ? (
                                  <img src={client.photo_profil} className="w-10 h-10 rounded-full object-cover" />
                                ) : (
                                  <User className="h-5 w-5 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{client.username}</p>
                                <p className="text-xs text-gray-500">{client.email}</p>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-gray-400" />
                          </div>
                        ))}
                      </div>
                    )}

                    {searchQuery.length >= 2 && searchResults.length === 0 && (
                      <div className="mt-2 p-4 bg-gray-50 rounded-lg text-center text-sm text-gray-500">
                        <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        Aucun client trouvé
                      </div>
                    )}
                  </div>
                )}

                {/* Profil client sélectionné pour chambre libre */}
                {selectedClient && showClientProfile && (
                  <div className="mb-4 p-4 rounded-lg border-2 bg-blue-50 border-blue-200">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center">
                        {selectedClient.photo_profil ? (
                          <img src={selectedClient.photo_profil} className="w-16 h-16 rounded-full object-cover" />
                        ) : (
                          <User className="h-8 w-8 text-blue-600" />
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
                        disabled={isProcessing}
                        className="flex-1 py-2.5 text-white rounded-lg font-medium flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50"
                      >
                        {isProcessing ? 'Traitement...' : (
                          <><Check className="h-4 w-4" /> Check-in ({totalPrice}€)</>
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
                      <div className="bg-green-50 p-3 rounded-lg text-sm">
                        <p className="font-medium text-green-800">Résumé du séjour</p>
                        <p className="text-green-700 mt-1">
                          {numberOfNights} nuit{numberOfNights > 1 ? 's' : ''} × {selectedRoom.details?.[0]?.price || 0}€ = <strong>{totalPrice}€</strong>
                        </p>
                      </div>
                      <button type="submit" disabled={isProcessing}
                        className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 disabled:opacity-50">
                        {isProcessing ? 'Création...' : <><UserPlus className="h-5 w-5" /> Créer le compte et Check-in ({totalPrice}€)</>}
                      </button>
                    </form>
                  </div>
                )}
              </>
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
                    {selectedRoom.booking && (
                      <div className="mt-2 pt-2 border-t border-orange-200">
                        <p className="text-xs text-gray-600 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDateOnly(selectedRoom.booking.checkin_date)} → {formatDateOnly(selectedRoom.booking.checkout_date)}
                        </p>
                        {selectedRoom.booking.amount > 0 && (
                          <p className="text-xs font-medium text-orange-700 mt-0.5">
                            Payé : {selectedRoom.booking.amount}€
                          </p>
                        )}
                      </div>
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

              <div className="mt-6 pt-6 border-t">
                <label className="text-xs text-gray-500 uppercase mb-2 block">Statut actuel</label>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                    selectedRoom.statut === 'occupee' ? 'bg-red-100 text-red-700' :
                    selectedRoom.statut === 'reservee' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {selectedRoom.statut === 'occupee' ? 'Occupée' :
                     selectedRoom.statut === 'reservee' ? 'Réservée' :
                     'Libre'}
                  </span>
                  {selectedRoom.users && (
                    <span className="text-sm text-gray-500">
                      par {selectedRoom.users.username}
                    </span>
                  )}
                </div>
                {selectedRoom.booking && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p>Séjour : {formatDateOnly(selectedRoom.booking.checkin_date)} → {formatDateOnly(selectedRoom.booking.checkout_date)}</p>
                    <p>Montant payé : <span className="font-medium text-blue-600">{selectedRoom.booking.amount}€</span></p>
                  </div>
                )}
              </div>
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
                  <label className="block text-sm font-medium mb-1">Prix (€/nuit)</label>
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