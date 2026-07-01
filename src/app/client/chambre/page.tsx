// app/dashboard/client/rooms/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { showToast } from '@/components/ui/Toast'
import {
  Search, Users, DoorOpen, Wifi, Tv, Wind, Coffee, Bath, Star,
  ArrowRight, Filter, X, Calendar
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
  details?: RoomDetail[]
}

const ROOM_TYPES = [
  { value: 'all', label: 'Toutes' },
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'suite', label: 'Suite' },
  { value: 'familiale', label: 'Familiale' }
]

const AMENITIES_LIST = [
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'tv', label: 'TV', icon: Tv },
  { value: 'climatisation', label: 'Climatisation', icon: Wind },
  { value: 'minibar', label: 'Mini-bar', icon: Coffee },
  { value: 'douche', label: 'Douche', icon: Bath },
  { value: 'balcon', label: 'Balcon', icon: Star }
]

export default function ClientRoomsPage() {
  const router = useRouter()
  const { user } = useAuth()
  
  const [rooms, setRooms] = useState<Room[]>([])
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [maxPrice, setMaxPrice] = useState(1000)
  const [selectedCapacity, setSelectedCapacity] = useState<number | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedAmenity, setSelectedAmenity] = useState<string | null>(null)

  // Modal détails
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  useEffect(() => {
    fetchRooms()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [rooms, searchQuery, selectedType, priceRange, selectedCapacity, selectedAmenity])

  const fetchRooms = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('rooms')
        .select(`
          *,
          details:room_details(*)
        `)
        .order('room_number')

      if (error) throw error

      if (!data) {
        setRooms([])
        return
      }

      // Filtrer uniquement les chambres libres pour les clients
      const availableRooms = data.filter(room => room.statut === 'libre')
      setRooms(availableRooms)

      // Calculer le prix max pour le range slider
      const prices = availableRooms
        .map(r => r.details?.[0]?.price || 0)
        .filter(p => p > 0)
      
      if (prices.length > 0) {
        const max = Math.max(...prices)
        setMaxPrice(max)
        setPriceRange([0, max])
      }

    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement des chambres', 'error')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...rooms]

    // Recherche par numéro de chambre
    if (searchQuery) {
      filtered = filtered.filter(room => 
        room.room_number.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filtre par type
    if (selectedType !== 'all') {
      filtered = filtered.filter(room => 
        room.details?.[0]?.type === selectedType
      )
    }

    // Filtre par prix
    filtered = filtered.filter(room => {
      const price = room.details?.[0]?.price || 0
      return price >= priceRange[0] && price <= priceRange[1]
    })

    // Filtre par capacité
    if (selectedCapacity) {
      filtered = filtered.filter(room => 
        (room.details?.[0]?.capacity || 1) >= selectedCapacity
      )
    }

    // Filtre par équipement
    if (selectedAmenity) {
      filtered = filtered.filter(room => 
        room.details?.[0]?.amenities?.includes(selectedAmenity)
      )
    }

    setFilteredRooms(filtered)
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

  const getAmenityLabel = (amenity: string) => {
    const found = AMENITIES_LIST.find(a => a.value === amenity)
    return found?.label || amenity
  }

  const handleReserve = (room: Room) => {
    if (!user) {
      showToast('Veuillez vous connecter pour réserver', 'warning')
      // Rediriger vers la page de réservation avec les paramètres
      router.push(`/dashboard/client/reservation?room=${room.id}&number=${room.room_number}`)
      return
    }
    
    router.push(`/dashboard/client/reservation?room=${room.id}&number=${room.room_number}`)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedType('all')
    setPriceRange([0, maxPrice])
    setSelectedCapacity(null)
    setSelectedAmenity(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Chargement des chambres...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-2">
                <DoorOpen className="h-7 w-7" />
                Nos Chambres
              </h1>
              <p className="text-gray-500 mt-1 text-sm">
                {filteredRooms.length} chambre{filteredRooms.length > 1 ? 's' : ''} disponible{filteredRooms.length > 1 ? 's' : ''}
              </p>
            </div>
            
            {/* Barre de recherche */}
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par numéro..."
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2.5 border rounded-lg text-sm font-medium flex items-center gap-2 transition-colors ${
                  showFilters ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
              >
                <Filter className="h-4 w-4" />
                Filtres
                {(selectedType !== 'all' || selectedCapacity || selectedAmenity) && (
                  <span className="w-2 h-2 bg-blue-500 rounded-full" />
                )}
              </button>
            </div>
          </div>

          {/* Filtres avancés */}
          {showFilters && (
            <div className="mt-4 p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Filtres</h3>
                <button
                  onClick={resetFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <X className="h-3 w-3" />
                  Réinitialiser
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Type de chambre */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Type</label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {ROOM_TYPES.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                {/* Capacité */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    Capacité minimum
                  </label>
                  <select
                    value={selectedCapacity || ''}
                    onChange={(e) => setSelectedCapacity(e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Peu importe</option>
                    <option value="1">1 personne</option>
                    <option value="2">2 personnes</option>
                    <option value="3">3 personnes</option>
                    <option value="4">4 personnes</option>
                    <option value="5">5+ personnes</option>
                  </select>
                </div>

                {/* Équipement */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    Équipement
                  </label>
                  <select
                    value={selectedAmenity || ''}
                    onChange={(e) => setSelectedAmenity(e.target.value || null)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Tous</option>
                    {AMENITIES_LIST.map(amenity => (
                      <option key={amenity.value} value={amenity.value}>
                        {amenity.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Prix max */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">
                    Prix maximum : {priceRange[1]}€
                  </label>
                  <input
                    type="range"
                    min="0"
                    max={maxPrice}
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>0€</span>
                    <span>{maxPrice}€</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Grille des chambres */}
        {filteredRooms.length === 0 ? (
          <div className="text-center py-16">
            <DoorOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune chambre trouvée</h3>
            <p className="text-gray-500 text-sm mb-4">
              Essayez de modifier vos filtres pour trouver une chambre disponible.
            </p>
            <button
              onClick={resetFilters}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => {
              const detail = room.details?.[0]
              
              return (
                <div key={room.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 group">
                  {/* Image */}
                  <div className="relative h-52 bg-gray-100 overflow-hidden">
                    {detail?.images?.[0] ? (
                      <img
                        src={detail.images[0]}
                        alt={`Chambre ${room.room_number}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <DoorOpen className="h-16 w-16 text-gray-300" />
                      </div>
                    )}
                    
                    {/* Badge type */}
                    {detail?.type && (
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700 shadow-sm">
                          {getTypeLabel(detail.type)}
                        </span>
                      </div>
                    )}

                    {/* Badge disponibilité */}
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 bg-green-500 rounded-full text-xs font-medium text-white shadow-sm flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                        Disponible
                      </span>
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="p-5">
                    {/* En-tête */}
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-bold text-gray-900">
                        Chambre {room.room_number}
                      </h3>
                      <div className="text-right">
                        <span className="text-2xl font-bold text-blue-600">
                          {detail?.price || 0}€
                        </span>
                        <span className="text-xs text-gray-400 block">/nuit</span>
                      </div>
                    </div>

                    {/* Infos */}
                    {detail && (
                      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3 pb-3 border-b border-gray-100">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-4 w-4" />
                          {detail.capacity} pers.
                        </span>
                        {detail.size > 0 && (
                          <span>{detail.size} m²</span>
                        )}
                        {detail.floor > 0 && (
                          <span>Étage {detail.floor}</span>
                        )}
                      </div>
                    )}

                    {/* Équipements */}
                    {detail?.amenities && detail.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {detail.amenities.slice(0, 4).map((amenity) => {
                          const AmenityIcon = getAmenityIcon(amenity)
                          return (
                            <span
                              key={amenity}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-gray-50 rounded-md text-xs text-gray-600"
                              title={getAmenityLabel(amenity)}
                            >
                              <AmenityIcon className="h-3 w-3" />
                              {getAmenityLabel(amenity)}
                            </span>
                          )
                        })}
                        {detail.amenities.length > 4 && (
                          <span className="text-xs text-gray-400 self-center">
                            +{detail.amenities.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Description courte */}
                    {detail?.description && (
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                        {detail.description}
                      </p>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedRoom(room)
                          setShowDetailsModal(true)
                        }}
                        className="flex-1 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        Détails
                      </button>
                      <button
                        onClick={() => handleReserve(room)}
                        className="flex-1 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-1.5"
                      >
                        Réserver
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* MODAL DÉTAILS */}
      {showDetailsModal && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-xl">
            {/* Images */}
            {selectedRoom.details?.[0]?.images?.[0] && (
              <div className="relative h-64 bg-gray-100 rounded-t-2xl overflow-hidden">
                <img
                  src={selectedRoom.details[0].images[0]}
                  alt={`Chambre ${selectedRoom.room_number}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-sm"
                >
                  <X className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            )}

            <div className="p-6">
              {/* En-tête */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Chambre {selectedRoom.room_number}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {getTypeLabel(selectedRoom.details?.[0]?.type || 'standard')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-bold text-blue-600">
                    {selectedRoom.details?.[0]?.price || 0}€
                  </span>
                  <span className="text-sm text-gray-400 block">/nuit</span>
                </div>
              </div>

              {/* Infos */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <Users className="h-5 w-5 text-gray-600 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900">
                    {selectedRoom.details?.[0]?.capacity || 1}
                  </p>
                  <p className="text-xs text-gray-500">Personnes</p>
                </div>
                {selectedRoom.details?.[0]?.size && (
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {selectedRoom.details[0].size} m²
                    </div>
                    <p className="text-xs text-gray-500">Surface</p>
                  </div>
                )}
                {selectedRoom.details?.[0]?.floor && (
                  <div className="bg-gray-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {selectedRoom.details[0].floor}
                    </div>
                    <p className="text-xs text-gray-500">Étage</p>
                  </div>
                )}
              </div>

              {/* Description */}
              {selectedRoom.details?.[0]?.description && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {selectedRoom.details[0].description}
                  </p>
                </div>
              )}

              {/* Équipements */}
              {selectedRoom.details?.[0]?.amenities && selectedRoom.details[0].amenities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Équipements</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedRoom.details[0].amenities.map((amenity) => {
                      const AmenityIcon = getAmenityIcon(amenity)
                      return (
                        <span
                          key={amenity}
                          className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg text-sm text-blue-700"
                        >
                          <AmenityIcon className="h-4 w-4" />
                          {getAmenityLabel(amenity)}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="flex-1 py-3 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Fermer
                </button>
                <button
                  onClick={() => {
                    setShowDetailsModal(false)
                    handleReserve(selectedRoom)
                  }}
                  className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Calendar className="h-4 w-4" />
                  Réserver cette chambre
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}