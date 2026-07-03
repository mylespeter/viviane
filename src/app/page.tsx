// app/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { 
  Star, Wifi, Coffee, Car, Waves, 
  ChevronRight, Phone, Mail, Clock, Menu, X,
  Loader2, LogOut, User as UserIcon,MapPin,
} from 'lucide-react'
import Link from 'next/link'

type Room = {
  id: number
  room_number: string
  statut: 'libre' | 'occupee' | 'maintenance'
  current_client_id: number | null
  checkin_time: string | null
  details?: {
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

export default function LandingPage() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRooms()
  }, [])

const fetchRooms = async () => {
  try {
    setLoading(true)
    
    // SIMPLE : ne pas afficher les chambres "occupee" ou "reservee"
    const { data, error } = await supabase
      .from('rooms')
      .select('*, details:room_details(type, price, capacity, description, amenities, images, floor, size)')
      .neq('statut', 'occupee')
      .neq('statut', 'reservee')
      .order('room_number', { ascending: true })

    if (error) {
      console.error('Erreur:', error)
      throw error
    }

    console.log('✅ Chambres affichées:', data?.map(r => r.room_number))
    setRooms(data || [])
    
  } catch (error) {
    console.error('Erreur:', error)
    setRooms([])
  } finally {
    setLoading(false)
  }
}

  const handleReservation = (roomId?: number, roomNumber?: string) => {
    if (!user) {
      const returnUrl = roomId 
        ? `/client/reservation?room=${roomId}&number=${roomNumber}`
        : '/client/reservation'
      
      router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`)
    } else {
      if (roomId) {
        router.push(`/client/reservation?room=${roomId}&number=${roomNumber}`)
      } else {
        router.push('/client/reservation')
      }
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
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

  const getRoomImage = (room: Room) => {
    // Utiliser l'image de la chambre depuis les détails si disponible
    if (room.details?.[0]?.images?.[0]) {
      return room.details[0].images[0]
    }
    
    // Fallback par numéro de chambre
    const images: Record<string, string> = {
      '101': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400',
      '102': 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=400',
      '103': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400',
      '104': 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400',
    }
    return images[room.room_number] || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400'
  }

  const amenitiesIcons: Record<string, any> = {
    wifi: Wifi,
    tv: Wifi,
    climatisation: Waves,
    minibar: Coffee,
    douche: Waves,
    balcon: Star
  }

  const amenitiesLabels: Record<string, string> = {
    wifi: 'WiFi',
    tv: 'TV',
    climatisation: 'Climatisation',
    minibar: 'Mini-bar',
    douche: 'Douche',
    balcon: 'Balcon'
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 w-3/4 mx-auto mt-2 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img src='/logoicon.png' className='w-16' alt="Logo" />
            </div>

            {/* Menu Desktop */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#rooms" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Chambres</a>
              <a href="#services" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Services</a>
              <a href="#contact" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Contact</a>
              
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 flex items-center gap-1.5">
                    <UserIcon className="h-3.5 w-3.5" />
                    {user.username || user.email}
                  </span>
                  <Link
                    href="/dashboard"
                    className="text-xs text-gray-500 hover:text-gray-900"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Déconnexion
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="text-xs text-gray-500 hover:text-gray-900"
                  >
                    Connexion
                  </Link>
                  <button
                    onClick={() => handleReservation()}
                    className="px-4 py-2 text-xs font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Réserver
                  </button>
                </div>
              )}
            </div>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Menu Mobile */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100">
              <div className="flex flex-col gap-3">
                <a href="#rooms" className="text-sm text-gray-500 py-2" onClick={() => setMobileMenuOpen(false)}>Chambres</a>
                <a href="#services" className="text-sm text-gray-500 py-2" onClick={() => setMobileMenuOpen(false)}>Services</a>
                <a href="#contact" className="text-sm text-gray-500 py-2" onClick={() => setMobileMenuOpen(false)}>Contact</a>
                
                {user ? (
                  <>
                    <div className="flex items-center gap-2 py-2 text-sm text-gray-400">
                      <UserIcon className="h-4 w-4" />
                      {user.username || user.email}
                    </div>
                    <Link
                      href="/dashboard"
                      className="text-sm text-gray-500 py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout()
                        setMobileMenuOpen(false)
                      }}
                      className="text-sm text-red-400 py-2"
                    >
                      Déconnexion
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="text-sm text-gray-500 py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Connexion
                    </Link>
                    <button
                      onClick={() => {
                        handleReservation()
                        setMobileMenuOpen(false)
                      }}
                      className="text-sm font-medium text-white bg-gray-900 rounded-lg py-2 text-center"
                    >
                      Réserver
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs mb-6">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>Hôtel de luxe</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 leading-tight mb-6">
                Votre séjour
                <span className="text-amber-600"> d'exception</span>
              </h1>
              <p className="text-sm text-gray-500 mb-8 leading-relaxed max-w-md">
                Découvrez le luxe et le confort au cœur de la ville. 
                Des chambres élégantes, un service impeccable et une expérience inoubliable.
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleReservation()}
                  className="px-6 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors inline-flex items-center gap-2"
                >
                  {user ? 'Réserver maintenant' : 'Se connecter'}
                  <ChevronRight className="h-4 w-4" />
                </button>
                <a href="#rooms" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  Voir les chambres
                </a>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-[4/3] rounded-lg bg-gray-50 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
                  alt="Hotel lobby"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white rounded-lg shadow-sm border border-gray-100 p-3 hidden md:block">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-emerald-50 rounded flex items-center justify-center">
                    <Waves className="h-4 w-4 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900">Piscine</p>
                    <p className="text-xs text-gray-400">Accès inclus</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-12 px-6 border-y border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center">
                <Wifi className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900">WiFi Gratuit</p>
                <p className="text-xs text-gray-400">Haut débit</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center">
                <Coffee className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900">Restaurant</p>
                <p className="text-xs text-gray-400">Gastronomique</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center">
                <Car className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900">Parking</p>
                <p className="text-xs text-gray-400">Sécurisé 24/7</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center">
                <Waves className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-900">Piscine</p>
                <p className="text-xs text-gray-400">Extérieure</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chambres disponibles */}
      <section id="rooms" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h2 className="text-2xl font-medium text-gray-900 mb-2">Chambres disponibles</h2>
            <p className="text-xs text-gray-400">
              {loading ? 'Chargement...' : `${rooms.length} chambre${rooms.length > 1 ? 's' : ''} disponible${rooms.length > 1 ? 's' : ''}`}
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-gray-300" />
            </div>
          ) : rooms.length === 0 ? (
            <div className="border border-gray-100 rounded-lg p-12 text-center">
              <span className="text-3xl mb-3 block">🏨</span>
              <p className="text-gray-400 text-sm">Aucune chambre disponible pour le moment</p>
              <p className="text-gray-300 text-xs mt-1">Revenez plus tard ou contactez-nous</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => {
                const detail = room.details?.[0]
                return (
                  <div key={room.id} className="group bg-white border border-gray-100 rounded-lg overflow-hidden hover:border-gray-300 transition-all">
                    {/* Image */}
                    <div className="aspect-[4/3] bg-gray-50 overflow-hidden relative">
                      <img
                        src={getRoomImage(room)}
                        alt={`Chambre ${room.room_number}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 bg-emerald-500 text-white text-xs rounded">
                          Disponible
                        </span>
                      </div>
                      {detail?.type && (
                        <div className="absolute top-3 right-3">
                          <span className="px-2.5 py-1 bg-white/90 text-gray-700 text-xs rounded">
                            {getTypeLabel(detail.type)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="text-sm font-medium text-gray-900 mb-1">
                        Chambre {room.room_number}
                      </h3>
                      
                      {/* Infos */}
                      {detail && (
                        <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                          <span>{detail.capacity} pers.</span>
                          {detail.size > 0 && <span>{detail.size} m²</span>}
                          {detail.floor > 0 && <span>Étage {detail.floor}</span>}
                        </div>
                      )}

                      {/* Équipements */}
                      {detail?.amenities && detail.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {detail.amenities.slice(0, 3).map((amenity) => {
                            const AmenityIcon = amenitiesIcons[amenity] || Star
                            return (
                              <span key={amenity} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 rounded text-xs text-gray-500">
                                <AmenityIcon className="h-3 w-3" />
                                {amenitiesLabels[amenity] || amenity}
                              </span>
                            )
                          })}
                          {detail.amenities.length > 3 && (
                            <span className="text-xs text-gray-400">+{detail.amenities.length - 3}</span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div>
                          <span className="text-xs text-gray-400">À partir de</span>
                          <p className="text-sm font-medium text-gray-900">
                            {detail?.price ? `${detail.price}$` : 'Sur devis'}
                          </p>
                        </div>
                        <button
                          onClick={() => handleReservation(room.id, room.room_number)}
                          className="px-4 py-2 text-xs font-medium text-white bg-gray-900 rounded hover:bg-gray-800 transition-colors"
                        >
                          {user ? 'Réserver' : 'Se connecter et réserver'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-gray-50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl font-medium text-gray-900 mb-3">
            Prêt à vivre l'expérience ?
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Réservez votre chambre en quelques clics et profitez d'un séjour inoubliable.
          </p>
          <button
            onClick={() => handleReservation()}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
          >
            {user ? 'Réserver maintenant' : 'Se connecter pour réserver'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs text-gray-400 text-center mb-8">CONTACT</p>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-4">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center mx-auto mb-3">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-xs font-medium text-gray-900 mb-1">Adresse</p>
              <p className="text-xs text-gray-400">123 Avenue du Palace<br />Paris, France</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center mx-auto mb-3">
                <Phone className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-xs font-medium text-gray-900 mb-1">Téléphone</p>
              <p className="text-xs text-gray-400">+33 1 23 45 67 89</p>
            </div>
            <div className="text-center p-4">
              <div className="w-10 h-10 bg-gray-50 rounded flex items-center justify-center mx-auto mb-3">
                <Clock className="h-5 w-5 text-gray-400" />
              </div>
              <p className="text-xs font-medium text-gray-900 mb-1">Horaires</p>
              <p className="text-xs text-gray-400">24h/24 • 7j/7</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} RoyalPalace. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Mentions légales</a>
            <a href="#" className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Confidentialité</a>
          </div>
        </div>
      </footer>
    </div>
  )
}