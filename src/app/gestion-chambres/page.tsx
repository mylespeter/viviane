// app/dashboard/manager/rooms/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { showToast } from '@/components/ui/Toast'
import { 
  DoorOpen, User, X, Plus, Users,
  Bed, Star, Image as ImageIcon,
  Wifi, Tv, Wind, Coffee, Bath,
  Edit2, Eye, Upload, Trash2, Hash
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
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploading, setUploading] = useState(false)
  
  // Modal pour ajouter une nouvelle chambre
  const [showAddRoom, setShowAddRoom] = useState(false)
  const [newRoomNumber, setNewRoomNumber] = useState('')
  const [newRoomFloor, setNewRoomFloor] = useState(1)
  
  // Modal pour supprimer une chambre
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null)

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

      setRooms(roomsData)

    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement des chambres', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Ajouter une nouvelle chambre
  const addNewRoom = async () => {
    if (!newRoomNumber.trim()) {
      showToast('Veuillez entrer un numéro de chambre', 'error')
      return
    }

    setIsProcessing(true)
    try {
      // Vérifier si la chambre existe déjà
      const { data: existingRoom } = await supabase
        .from('rooms')
        .select('id')
        .eq('room_number', newRoomNumber.trim())
        .single()

      if (existingRoom) {
        showToast('Cette chambre existe déjà', 'error')
        setIsProcessing(false)
        return
      }

      // Créer la chambre
      const { data: newRoom, error: roomError } = await supabase
        .from('rooms')
        .insert([{
          room_number: newRoomNumber.trim(),
          statut: 'libre',
          created_at: new Date().toISOString()
        }])
        .select()
        .single()

      if (roomError) throw roomError

      // Créer les détails de base de la chambre
      const { error: detailError } = await supabase
        .from('room_details')
        .insert([{
          room_id: newRoom.id,
          type: 'standard',
          price: 0,
          capacity: 1,
          description: '',
          amenities: [],
          images: [],
          floor: newRoomFloor,
          size: 20
        }])

      if (detailError) throw detailError

      showToast(`Chambre ${newRoomNumber} ajoutée avec succès`, 'success')
      setShowAddRoom(false)
      setNewRoomNumber('')
      setNewRoomFloor(1)
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur lors de l\'ajout', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // Supprimer une chambre
  const deleteRoom = async () => {
    if (!roomToDelete) return
    
    setIsProcessing(true)
    try {
      // Vérifier si la chambre est occupée
      if (roomToDelete.statut === 'occupee') {
        showToast('Impossible de supprimer une chambre occupée', 'error')
        setIsProcessing(false)
        return
      }

      // Supprimer les détails d'abord
      const { error: detailError } = await supabase
        .from('room_details')
        .delete()
        .eq('room_id', roomToDelete.id)

      if (detailError) throw detailError

      // Supprimer la chambre
      const { error: roomError } = await supabase
        .from('rooms')
        .delete()
        .eq('id', roomToDelete.id)

      if (roomError) throw roomError

      showToast(`Chambre ${roomToDelete.room_number} supprimée`, 'success')
      setShowDeleteConfirm(false)
      setRoomToDelete(null)
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur lors de la suppression', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  // Changer le statut de la chambre manuellement
  const changeRoomStatus = async (roomId: number, newStatus: string) => {
    try {
      const updateData: any = { statut: newStatus }
      
      // Si on passe en "libre", on nettoie aussi le client
      if (newStatus === 'libre') {
        updateData.current_client_id = null
        updateData.checkin_time = null
      }

      const { error } = await supabase
        .from('rooms')
        .update(updateData)
        .eq('id', roomId)

      if (error) throw error

      const statusLabels: Record<string, string> = {
        'libre': 'Libre',
        'occupee': 'Occupée',
        'reservee': 'Réservée',
        'maintenance': 'En maintenance'
      }

      showToast(`Statut changé en "${statusLabels[newStatus] || newStatus}"`, 'success')
      fetchRooms()
    } catch (error: any) {
      showToast(error.message || 'Erreur', 'error')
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

      showToast('Détails sauvegardés avec succès', 'success')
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

  const openEdit = (room: Room) => {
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
    setShowEditModal(true)
  }

  const toggleAmenity = (amenity: string) => {
    const current = detailForm.amenities || []
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity]
    setDetailForm({ ...detailForm, amenities: updated })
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
    } else if (statut === 'maintenance') {
      return { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Maintenance' }
    }
    return { bg: 'bg-gray-100', text: 'text-gray-700', label: statut }
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Chargement des chambres...</p>
      </div>
    </div>
  )

  const libreCount = rooms.filter(r => r.statut === 'libre').length
  const occupeeCount = rooms.filter(r => r.statut === 'occupee').length
  const reserveeCount = rooms.filter(r => r.statut === 'reservee').length
  const maintenanceCount = rooms.filter(r => r.statut === 'maintenance').length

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
          {maintenanceCount > 0 && (
            <div className="bg-gray-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
              <div className="text-xl font-semibold text-gray-700">{maintenanceCount}</div>
              <div className="text-xs text-gray-600">Maintenance</div>
            </div>
          )}
          <div className="bg-gray-50 rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-semibold text-gray-700">{rooms.length}</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
        </div>
      </div>

      {/* Bouton Ajouter une chambre */}
      <div className="mb-6">
        <button
          onClick={() => setShowAddRoom(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
        >
          <Plus className="h-5 w-5" />
          Ajouter une chambre
        </button>
      </div>

      {/* Grille des chambres */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => {
          const detail = room.details?.[0]
          const statusBadge = getStatusBadge(room.statut)
          
          return (
            <div key={room.id} className={`bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-md ${
              room.statut === 'occupee' ? 'border-red-200' : 
              room.statut === 'reservee' ? 'border-yellow-200' : 
              room.statut === 'maintenance' ? 'border-gray-300' :
              'border-green-200'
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
                  {/* Menu de changement de statut */}
                  <select
                    value={room.statut}
                    onChange={(e) => changeRoomStatus(room.id, e.target.value)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border-0 cursor-pointer appearance-none ${statusBadge.bg} ${statusBadge.text}`}
                    onClick={(e) => e.stopPropagation()}
                    style={{ backgroundImage: 'none' }}
                  >
                    <option value="libre">Libre</option>
                    <option value="occupee">Occupée</option>
                    <option value="reservee">Réservée</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                  
                  {/* Bouton supprimer */}
                  {room.statut !== 'occupee' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setRoomToDelete(room)
                        setShowDeleteConfirm(true)
                      }}
                      className="p-1 bg-white/90 rounded-full hover:bg-red-100 transition-colors"
                      title="Supprimer la chambre"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  )}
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
                    <span className="text-lg font-bold text-blue-600">
                      {detail.price}$
                      <span className="text-xs font-normal text-gray-400">/nuit</span>
                    </span>
                  ) : (
                    <span className="text-sm text-gray-400">Prix non défini</span>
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

                {/* Occupant actuel */}
                {room.statut === 'occupee' && room.users && (
                  <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-gray-50">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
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
                      <p className="text-xs text-gray-500 truncate">{room.users.email}</p>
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
                  <button
                    onClick={() => openEdit(room)}
                    className="flex-1 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-1"
                  >
                    <Edit2 className="h-4 w-4" />
                    Modifier
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Message si aucune chambre */}
      {rooms.length === 0 && !loading && (
        <div className="text-center py-12">
          <DoorOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500 mb-2">Aucune chambre</h3>
          <p className="text-sm text-gray-400 mb-4">Commencez par ajouter votre première chambre</p>
          <button
            onClick={() => setShowAddRoom(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus className="h-5 w-5" />
            Ajouter une chambre
          </button>
        </div>
      )}

      {/* MODAL AJOUTER UNE CHAMBRE */}
      {showAddRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Ajouter une chambre</h3>
              <button 
                onClick={() => {
                  setShowAddRoom(false)
                  setNewRoomNumber('')
                  setNewRoomFloor(1)
                }} 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Numéro de chambre <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={newRoomNumber}
                    onChange={(e) => setNewRoomNumber(e.target.value)}
                    placeholder="Ex: 101, A1, Suite-3..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    autoFocus
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Peut contenir des lettres et des chiffres
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Étage
                </label>
                <input
                  type="number"
                  value={newRoomFloor}
                  onChange={(e) => setNewRoomFloor(parseInt(e.target.value) || 1)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  min="0"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <h4 className="font-medium text-blue-800 mb-2">Informations</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• La chambre sera créée avec le statut "Libre"</li>
                  <li>• Les détails (prix, type, équipements) pourront être ajoutés après</li>
                  <li>• Des photos pourront être uploadées ultérieurement</li>
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowAddRoom(false)
                    setNewRoomNumber('')
                    setNewRoomFloor(1)
                  }}
                  className="flex-1 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={addNewRoom}
                  disabled={isProcessing || !newRoomNumber.trim()}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Création...
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Créer la chambre
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMATION SUPPRESSION */}
      {showDeleteConfirm && roomToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Confirmer la suppression</h3>
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setRoomToDelete(null)
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
              <p className="text-sm text-red-800">
                Êtes-vous sûr de vouloir supprimer la chambre <strong>{roomToDelete.room_number}</strong> ?
              </p>
              <p className="text-xs text-red-600 mt-2">
                Cette action est irréversible. Toutes les données associées seront supprimées.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setRoomToDelete(null)
                }}
                className="flex-1 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={deleteRoom}
                disabled={isProcessing}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isProcessing ? 'Suppression...' : 'Supprimer'}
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
                <div className="absolute bottom-3 left-3">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                    selectedRoom.statut === 'occupee' ? 'bg-red-100 text-red-700' :
                    selectedRoom.statut === 'reservee' ? 'bg-yellow-100 text-yellow-700' :
                    selectedRoom.statut === 'maintenance' ? 'bg-gray-100 text-gray-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {selectedRoom.statut === 'occupee' ? 'Occupée' :
                     selectedRoom.statut === 'reservee' ? 'Réservée' :
                     selectedRoom.statut === 'maintenance' ? 'Maintenance' :
                     'Libre'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Chambre {selectedRoom.room_number}</h2>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { 
                      setShowDetailsModal(false)
                      openEdit(selectedRoom)
                    }}
                    className="px-3 py-1.5 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 flex items-center gap-1 transition-colors"
                  >
                    <Edit2 className="h-4 w-4" /> Modifier
                  </button>
                  <button 
                    onClick={() => setShowDetailsModal(false)} 
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 uppercase font-medium">Type</label>
                    <p className="font-medium text-gray-900">{getTypeLabel(detailForm.type)}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 uppercase font-medium">Prix / nuit</label>
                    <p className="text-xl font-bold text-blue-600">{detailForm.price || 0}$</p>
                  </div>
                  <div className="flex gap-4">
                    <div>
                      <label className="text-xs text-gray-500 uppercase font-medium">Capacité</label>
                      <p className="font-medium text-gray-900">{detailForm.capacity} pers.</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase font-medium">Taille</label>
                      <p className="font-medium text-gray-900">{detailForm.size || '-'} m²</p>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 uppercase font-medium">Étage</label>
                      <p className="font-medium text-gray-900">{detailForm.floor || '-'}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-500 uppercase font-medium mb-2 block">Équipements</label>
                  <div className="flex flex-wrap gap-2">
                    {(detailForm.amenities || []).length === 0 ? (
                      <p className="text-sm text-gray-400">Aucun équipement défini</p>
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
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="text-xs text-gray-500 uppercase font-medium mb-2 block">Description</label>
                  <p className="text-sm text-gray-600">{detailForm.description}</p>
                </div>
              )}

              {detailForm.images && detailForm.images.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="text-xs text-gray-500 uppercase font-medium mb-3 block">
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

              {/* Occupant actuel */}
              {selectedRoom.users && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <label className="text-xs text-gray-500 uppercase font-medium mb-2 block">Occupant actuel</label>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      {selectedRoom.users.photo_profil ? (
                        <img src={selectedRoom.users.photo_profil} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <User className="h-5 w-5 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{selectedRoom.users.username}</p>
                      <p className="text-sm text-gray-500">{selectedRoom.users.email}</p>
                      {selectedRoom.users.telephone && (
                        <p className="text-sm text-gray-500">{selectedRoom.users.telephone}</p>
                      )}
                    </div>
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
              <h2 className="text-lg font-semibold text-gray-900">Modifier - Chambre {selectedRoom.room_number}</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select 
                    value={detailForm.type}
                    onChange={(e) => setDetailForm({...detailForm, type: e.target.value})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {ROOM_TYPES.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix ($/nuit)</label>
                  <input 
                    type="number" 
                    value={detailForm.price}
                    onChange={(e) => setDetailForm({...detailForm, price: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    min="0" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Capacité</label>
                  <input 
                    type="number" 
                    value={detailForm.capacity}
                    onChange={(e) => setDetailForm({...detailForm, capacity: parseInt(e.target.value) || 1})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    min="1" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Taille (m²)</label>
                  <input 
                    type="number" 
                    value={detailForm.size}
                    onChange={(e) => setDetailForm({...detailForm, size: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    min="0" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Étage</label>
                  <input 
                    type="number" 
                    value={detailForm.floor}
                    onChange={(e) => setDetailForm({...detailForm, floor: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    min="0" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Équipements</label>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES_LIST.map((amenity) => {
                    const AmenityIcon = amenity.icon
                    const isSelected = (detailForm.amenities || []).includes(amenity.value)
                    return (
                      <button 
                        key={amenity.value} 
                        type="button"
                        onClick={() => toggleAmenity(amenity.value)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          isSelected 
                            ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500' 
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        <AmenityIcon className="h-4 w-4" />
                        {amenity.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  value={detailForm.description}
                  onChange={(e) => setDetailForm({...detailForm, description: e.target.value})}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                  rows={3}
                  placeholder="Description de la chambre..." 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(detailForm.images || []).map((img, i) => (
                    <div key={i} className="relative group">
                      <img 
                        src={img} 
                        alt="" 
                        className="w-20 h-20 object-cover rounded-lg"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} 
                      />
                      <button 
                        onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors">
                  <Upload className="h-4 w-4" />
                  <span className="text-sm">{uploading ? 'Upload en cours...' : 'Ajouter des photos'}</span>
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                    className="hidden" 
                    disabled={uploading} 
                  />
                </label>
                <p className="text-xs text-gray-500 mt-1">Formats acceptés : JPG, PNG, WebP</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={saveRoomDetails} 
                  disabled={isProcessing}
                  className="flex-1 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isProcessing ? 'Sauvegarde...' : 'Enregistrer les modifications'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}