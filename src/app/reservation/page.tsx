

// // // app/dashboard/client/rooms/page.tsx
// // 'use client'

// // import { useState, useEffect } from 'react'
// // import { supabase } from '@/lib/supabase'
// // import { useAuth } from '@/context/AuthContext'
// // import { showToast } from '@/components/ui/Toast'
// // import {
// //   DoorOpen, User, X, CreditCard, Check, Calendar,
// //   Wifi, Tv, Wind, Coffee, Bath, Star, Users,
// //   DollarSign, ArrowLeft, Bed, ImageIcon,
// //   Clock, Shield, Smartphone, Loader2, Search,
// //   UserPlus, Mail, Lock, Phone, AlertCircle, Eye, EyeOff,
// //   LogOut, ChevronDown, UserCircle, Home, Filter
// // } from 'lucide-react'

// // // Types
// // type RoomDetail = {
// //   id: number
// //   room_id: number
// //   type: string
// //   price: number
// //   capacity: number
// //   description: string
// //   amenities: string[]
// //   images: string[]
// //   floor: number
// //   size: number
// // }

// // type Room = {
// //   id: number
// //   room_number: string
// //   statut: string
// //   current_client_id: number | null
// //   details?: RoomDetail[]
// // }

// // type Booking = {
// //   id: number
// //   room_id: number
// //   client_id: number
// //   amount: number
// //   status: 'pending' | 'confirmed' | 'rejected'
// //   payment_method: string
// //   payment_status: 'pending' | 'paid' | 'failed'
// //   created_at: string
// //   rooms?: {
// //     room_number: string
// //   }
// // }

// // type SignupForm = {
// //   username: string
// //   email: string
// //   password: string
// //   confirmPassword: string
// //   phone: string
// //   genre: 'M' | 'F'
// // }

// // const AMENITIES_LIST = [
// //   { value: 'wifi', label: 'WiFi', icon: Wifi },
// //   { value: 'tv', label: 'TV', icon: Tv },
// //   { value: 'climatisation', label: 'Climatisation', icon: Wind },
// //   { value: 'minibar', label: 'Mini-bar', icon: Coffee },
// //   { value: 'douche', label: 'Douche', icon: Bath },
// //   { value: 'balcon', label: 'Balcon', icon: Star }
// // ]

// // const ROOM_TYPES = [
// //   { value: 'all', label: 'Tous les types' },
// //   { value: 'standard', label: 'Standard' },
// //   { value: 'deluxe', label: 'Deluxe' },
// //   { value: 'suite', label: 'Suite' },
// //   { value: 'familiale', label: 'Familiale' }
// // ]

// // export default function ClientRoomsPage() {
// //   const { user, login, logout } = useAuth()
// //   const [rooms, setRooms] = useState<Room[]>([])
// //   const [loading, setLoading] = useState(true)
// //   const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
// //   const [showDetails, setShowDetails] = useState(false)
// //   const [showPayment, setShowPayment] = useState(false)
// //   const [isProcessing, setIsProcessing] = useState(false)
// //   const [myBookings, setMyBookings] = useState<Booking[]>([])
// //   const [userBookedRoomIds, setUserBookedRoomIds] = useState<number[]>([])
  
// //   // États pour l'authentification
// //   const [showAuthModal, setShowAuthModal] = useState(false)
// //   const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  
// //   // États pour la vue
// //   const [currentView, setCurrentView] = useState<'rooms' | 'bookings'>('rooms')
  
// //   // Formulaire de connexion
// //   const [loginEmail, setLoginEmail] = useState('')
// //   const [loginPassword, setLoginPassword] = useState('')
// //   const [loginError, setLoginError] = useState('')
// //   const [showPassword, setShowPassword] = useState(false)
  
// //   // Formulaire d'inscription
// //   const [signupForm, setSignupForm] = useState<SignupForm>({
// //     username: '',
// //     email: '',
// //     password: '',
// //     confirmPassword: '',
// //     phone: '',
// //     genre: 'M'
// //   })
// //   const [signupError, setSignupError] = useState('')
// //   const [signupSuccess, setSignupSuccess] = useState(false)
  
// //   // Filtres
// //   const [searchQuery, setSearchQuery] = useState('')
// //   const [typeFilter, setTypeFilter] = useState('all')
// //   const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null)
// //   const [bookingFilter, setBookingFilter] = useState('all')
  
// //   // Paiement
// //   const [paymentStep, setPaymentStep] = useState(1)
// //   const [paymentMethod, setPaymentMethod] = useState('card')
// //   const [cardNumber, setCardNumber] = useState('')
// //   const [cardExpiry, setCardExpiry] = useState('')
// //   const [cardCVC, setCardCVC] = useState('')
// //   const [phoneNumber, setPhoneNumber] = useState('')
// //   const [paymentSuccess, setPaymentSuccess] = useState(false)
// //   const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

// //   useEffect(() => {
// //     fetchRooms()
// //     if (user) {
// //       fetchMyBookings()
// //     }
// //   }, [user])

// //   const fetchRooms = async () => {
// //     try {
// //       const { data, error } = await supabase
// //         .from('rooms')
// //         .select('*, details:room_details(*)')
// //         .order('room_number')

// //       if (error) throw error
// //       if (data) setRooms(data)
// //     } catch (error) {
// //       console.error('Erreur:', error)
// //     } finally {
// //       setLoading(false)
// //     }
// //   }

// //   const fetchMyBookings = async () => {
// //     if (!user) return
// //     try {
// //       const { data } = await supabase
// //         .from('bookings')
// //         .select('*, rooms:room_id(room_number)')
// //         .eq('client_id', user.id)
// //         .order('created_at', { ascending: false })

// //       if (data) {
// //         setMyBookings(data)
// //         const bookedIds = data.map(b => b.room_id)
// //         setUserBookedRoomIds(bookedIds)
// //       }
// //     } catch (error) {
// //       console.error('Erreur bookings:', error)
// //     }
// //   }

// //   const hasAlreadyBooked = (roomId: number) => {
// //     return userBookedRoomIds.includes(roomId)
// //   }

// //   const handleLogin = async () => {
// //     setLoginError('')
    
// //     if (!loginEmail || !loginPassword) {
// //       setLoginError('Veuillez remplir tous les champs')
// //       return
// //     }

// //     const result = await login(loginEmail, loginPassword)
    
// //     if (result.success) {
// //       setShowAuthModal(false)
// //       setLoginEmail('')
// //       setLoginPassword('')
// //       showToast('Connexion réussie !', 'success')
// //       fetchMyBookings()
// //     } else {
// //       setLoginError(result.error || 'Erreur de connexion')
// //     }
// //   }

// //   const handleSignup = async () => {
// //     setSignupError('')
    
// //     if (!signupForm.username || !signupForm.email || !signupForm.password) {
// //       setSignupError('Veuillez remplir tous les champs obligatoires')
// //       return
// //     }

// //     if (signupForm.password.length < 6) {
// //       setSignupError('Le mot de passe doit contenir au moins 6 caractères')
// //       return
// //     }

// //     if (signupForm.password !== signupForm.confirmPassword) {
// //       setSignupError('Les mots de passe ne correspondent pas')
// //       return
// //     }

// //     const { data: existingUser } = await supabase
// //       .from('users')
// //       .select('id')
// //       .eq('email', signupForm.email.toLowerCase().trim())
// //       .single()

// //     if (existingUser) {
// //       setSignupError('Cet email est déjà utilisé')
// //       return
// //     }

// //     const { error } = await supabase
// //       .from('users')
// //       .insert([{
// //         username: signupForm.username,
// //         email: signupForm.email.toLowerCase().trim(),
// //         password: signupForm.password,
// //         telephone: signupForm.phone,
// //         genre: signupForm.genre,
// //         role: 'client',
// //         first_login: false
// //       }])

// //     if (error) {
// //       setSignupError('Erreur lors de la création du compte')
// //       return
// //     }

// //     setSignupSuccess(true)
// //     showToast('Compte créé avec succès ! Vous pouvez maintenant vous connecter.', 'success')
    
// //     setTimeout(() => {
// //       setAuthMode('login')
// //       setSignupSuccess(false)
// //       setSignupForm({
// //         username: '',
// //         email: '',
// //         password: '',
// //         confirmPassword: '',
// //         phone: '',
// //         genre: 'M'
// //       })
// //     }, 2000)
// //   }

// //   const handleBooking = () => {
// //     if (!user) {
// //       setShowAuthModal(true)
// //     } else {
// //       openPaymentModal()
// //     }
// //   }

// //   const handleLogout = () => {
// //     logout()
// //     setMyBookings([])
// //     setUserBookedRoomIds([])
// //     setCurrentView('rooms')
// //     showToast('Déconnecté avec succès', 'success')
// //   }

// //   const filteredRooms = rooms
// //     .filter(room => {
// //       const detail = room.details?.[0]
// //       const matchesSearch = 
// //         room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
// //         detail?.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
// //         detail?.description?.toLowerCase().includes(searchQuery.toLowerCase())
// //       const matchesType = typeFilter === 'all' || detail?.type === typeFilter
// //       return matchesSearch && matchesType
// //     })
// //     .sort((a, b) => {
// //       if (priceSort === 'asc') return (a.details?.[0]?.price || 0) - (b.details?.[0]?.price || 0)
// //       if (priceSort === 'desc') return (b.details?.[0]?.price || 0) - (a.details?.[0]?.price || 0)
// //       return 0
// //     })

// //   const filteredBookings = myBookings.filter(booking => {
// //     return bookingFilter === 'all' || booking.status === bookingFilter
// //   })

// //   const getTypeLabel = (type: string) => {
// //     const types: Record<string, string> = {
// //       standard: 'Standard', deluxe: 'Deluxe', suite: 'Suite', familiale: 'Familiale'
// //     }
// //     return types[type] || type
// //   }

// //   const getAmenityIcon = (amenity: string) => {
// //     return AMENITIES_LIST.find(a => a.value === amenity)?.icon || Star
// //   }

// //   const getStatusBadge = (status: string) => {
// //     const badges = {
// //       pending: 'bg-yellow-100 text-yellow-700',
// //       confirmed: 'bg-green-100 text-green-700',
// //       rejected: 'bg-red-100 text-red-700'
// //     }
// //     return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-700'
// //   }

// //   const getStatusLabel = (status: string) => {
// //     const labels = {
// //       pending: 'En attente',
// //       confirmed: 'Confirmé',
// //       rejected: 'Refusé'
// //     }
// //     return labels[status as keyof typeof labels] || status
// //   }

// //   const getPaymentStatusBadge = (status: string) => {
// //     const badges = {
// //       pending: 'bg-yellow-100 text-yellow-700',
// //       paid: 'bg-green-100 text-green-700',
// //       failed: 'bg-red-100 text-red-700'
// //     }
// //     return badges[status as keyof typeof badges] || 'bg-gray-100 text-gray-700'
// //   }

// //   const getPaymentStatusLabel = (status: string) => {
// //     const labels = {
// //       pending: 'Paiement en attente',
// //       paid: 'Payé',
// //       failed: 'Paiement échoué'
// //     }
// //     return labels[status as keyof typeof labels] || status
// //   }

// //   const openDetails = (room: Room) => {
// //     setSelectedRoom(room)
// //     setShowDetails(true)
// //   }

// //   const openPaymentModal = () => {
// //     if (!user) {
// //       setShowAuthModal(true)
// //       return
// //     }
// //     setPaymentStep(1)
// //     setPaymentMethod('card')
// //     setCardNumber('')
// //     setCardExpiry('')
// //     setCardCVC('')
// //     setPhoneNumber('')
// //     setPaymentSuccess(false)
// //     setShowPayment(true)
// //   }

// //   const closePaymentModal = () => {
// //     setShowPayment(false)
// //     setPaymentSuccess(false)
// //     setConfirmedBooking(null)
// //   }

// //   const simulatePayment = async () => {
// //     if (!selectedRoom || !user) return
// //     setIsProcessing(true)

// //     await new Promise(resolve => setTimeout(resolve, 2000))

// //     try {
// //       const amount = selectedRoom.details?.[0]?.price || 0

// //       const { data: booking, error } = await supabase
// //         .from('bookings')
// //         .insert([{
// //           room_id: selectedRoom.id,
// //           client_id: user.id,
// //           amount: amount,
// //           status: 'pending',
// //           payment_method: paymentMethod,
// //           payment_status: 'paid',
// //           created_at: new Date().toISOString()
// //         }])
// //         .select('*, rooms:room_id(room_number)')
// //         .single()

// //       if (error) throw error

// //       setPaymentSuccess(true)
// //       setConfirmedBooking(booking)
      
// //       showToast('Réservation effectuée avec succès !', 'success')
// //       fetchMyBookings()
      
// //     } catch (error: any) {
// //       showToast(error.message || 'Erreur lors de la réservation', 'error')
// //     } finally {
// //       setIsProcessing(false)
// //     }
// //   }

// //   const formatCardNumber = (value: string) => {
// //     const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
// //     const matches = v.match(/\d{4,16}/g)
// //     const match = matches && matches[0] || ''
// //     const parts = []
// //     for (let i = 0; i < match.length; i += 4) {
// //       parts.push(match.substring(i, i + 4))
// //     }
// //     return parts.length ? parts.join(' ') : value
// //   }

// //   if (loading) {
// //     return (
// //       <div className="min-h-screen flex items-center justify-center bg-gray-50">
// //         <div className="text-center">
// //           <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
// //           <p className="text-gray-500 text-sm">Chargement...</p>
// //         </div>
// //       </div>
// //     )
// //   }

// //   return (
// //     <div className="min-h-screen bg-gray">
// //       {/* Contenu principal */}
// //       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
// //         {/* En-tête de la page */}
// //         <div className="">
// //           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
// //             <div className="flex items-center gap-3">
             
// //             </div>

// //             <div className="flex items-center gap-3 w-full sm:w-auto">
// //               {/* Navigation */}
// //               <div className="flex bg-gray-100 rounded-full p-1 flex-1 sm:flex-none">
// //                 <button
// //                   onClick={() => setCurrentView('rooms')}
// //                   className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium transition-colors ${
// //                     currentView === 'rooms'
// //                       ? 'bg-white text-blue-600 shadow-sm'
// //                       : 'text-gray-600 hover:text-gray-900'
// //                   }`}
// //                 >
// //                   <Home className="h-4 w-4 inline mr-1.5" />
// //                   Chambres
// //                 </button>
// //                 <button
// //                   onClick={() => {
// //                     if (!user) {
// //                       setShowAuthModal(true)
// //                     } else {
// //                       setCurrentView('bookings')
// //                     }
// //                   }}
// //                   className={`flex-1 sm:flex-none px-4 py-2 rounded-full text-sm font-medium transition-colors relative ${
// //                     currentView === 'bookings'
// //                       ? 'bg-white text-blue-600 shadow-sm'
// //                       : 'text-gray-600 hover:text-gray-900'
// //                   }`}
// //                 >
// //                   <Calendar className="h-4 w-4 inline mr-1.5" />
// //                   Mes réservations
// //                   {myBookings.length > 0 && (
// //                     <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">
// //                       {myBookings.length}
// //                     </span>
// //                   )}
// //                 </button>
// //               </div>

// //               {/* Profil utilisateur */}
// //               {user ? (
// //                 <div className="flex items-center gap-2">
                 
                
// //                 </div>
// //               ) : (
// //                 <button
// //                   onClick={() => { setAuthMode('login'); setShowAuthModal(true) }}
// //                   className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
// //                 >
// //                   <User className="h-4 w-4" />
// //                   Connexion
// //                 </button>
// //               )}
// //             </div>
// //           </div>
// //         </div>

// //         {/* Vue Chambres */}
// //         {currentView === 'rooms' && (
// //           <>
// //             {/* Message de bienvenue si connecté */}
// //             {user && myBookings.length > 0 && (
// //               <div className="mb-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
// //                 <div className="flex items-center justify-between">
// //                   <div>
// //                     <h2 className="text-lg font-semibold mb-1">Bonjour, {user.username} 👋</h2>
// //                     <p className="text-blue-100 text-sm">
// //                       Vous avez {myBookings.length} réservation{myBookings.length > 1 ? 's' : ''}
// //                     </p>
// //                   </div>
// //                   <button
// //                     onClick={() => setCurrentView('bookings')}
// //                     className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium backdrop-blur-sm transition-colors"
// //                   >
// //                     Voir mes réservations
// //                   </button>
// //                 </div>
// //               </div>
// //             )}

// //             {/* Filtres */}
// //             <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
// //               <div className="relative flex-1 max-w-xs">
// //                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                 <input
// //                   type="text"
// //                   value={searchQuery}
// //                   onChange={(e) => setSearchQuery(e.target.value)}
// //                   placeholder="Rechercher une chambre..."
// //                   className="w-full pl-9 pr-4 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white"
// //                 />
// //               </div>
// //               <select
// //                 value={typeFilter}
// //                 onChange={(e) => setTypeFilter(e.target.value)}
// //                 className="px-3 py-2.5 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
// //               >
// //                 {ROOM_TYPES.map(t => (
// //                   <option key={t.value} value={t.value}>{t.label}</option>
// //                 ))}
// //               </select>
// //               <button
// //                 onClick={() => setPriceSort(priceSort === 'asc' ? 'desc' : priceSort === 'desc' ? null : 'asc')}
// //                 className={`px-3 py-2.5 text-sm border rounded-lg transition-colors flex items-center gap-1.5 ${
// //                   priceSort ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white hover:bg-gray-50'
// //                 }`}
// //               >
// //                 <DollarSign className="h-4 w-4" />
// //                 Prix
// //                 {priceSort === 'asc' && ' ↑'}
// //                 {priceSort === 'desc' && ' ↓'}
// //               </button>
// //             </div>

// //             {/* Grille des chambres */}
// //             {filteredRooms.length === 0 ? (
// //               <div className="bg-white border rounded-xl p-12 text-center">
// //                 <DoorOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
// //                 <p className="text-gray-500">Aucune chambre trouvée</p>
// //               </div>
// //             ) : (
// //               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
// //                 {filteredRooms.map((room) => {
// //                   const detail = room.details?.[0]
// //                   const isAvailable = room.statut === 'libre'
// //                   const isBookedByUser = hasAlreadyBooked(room.id)
                  
// //                   return (
// //                     <div
// //                       key={room.id}
// //                       onClick={() => openDetails(room)}
// //                       className={`bg-white rounded-xl border-2 overflow-hidden transition-all hover:shadow-lg cursor-pointer ${
// //                         isAvailable ? 'border-gray-200 hover:border-blue-300' : 'border-gray-200 opacity-60'
// //                       }`}
// //                     >
// //                       <div className="relative h-48 bg-gray-100">
// //                         {detail?.images?.[0] ? (
// //                           <img src={detail.images[0]} alt={`Chambre ${room.room_number}`} className="w-full h-full object-cover" />
// //                         ) : (
// //                           <div className="flex items-center justify-center h-full">
// //                             <ImageIcon className="h-12 w-12 text-gray-300" />
// //                           </div>
// //                         )}
// //                         <div className="absolute top-3 left-3">
// //                           <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 backdrop-blur-sm shadow-sm">
// //                             {getTypeLabel(detail?.type || 'standard')}
// //                           </span>
// //                         </div>
                        
// //                         {isBookedByUser && (
// //                           <div className="absolute top-3 right-3">
// //                             <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500 text-white flex items-center gap-1">
// //                               <Check className="h-3 w-3" />
// //                               Déjà réservé
// //                             </span>
// //                           </div>
// //                         )}
                        
// //                         {!isAvailable && !isBookedByUser && (
// //                           <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
// //                             <span className="px-4 py-2 bg-red-500 text-white rounded-full text-sm font-medium">
// //                               Occupée
// //                             </span>
// //                           </div>
// //                         )}
                        
// //                         {isAvailable && !isBookedByUser && (
// //                           <div className="absolute top-3 right-3">
// //                             <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-500 text-white">
// //                               Libre
// //                             </span>
// //                           </div>
// //                         )}
// //                       </div>

// //                       <div className="p-4">
// //                         <div className="flex items-center justify-between mb-2">
// //                           <h3 className="text-lg font-semibold">Chambre {room.room_number}</h3>
// //                           <span className="text-xl font-bold text-blue-600">
// //                             {detail?.price ? `${detail.price}€` : '—'}
// //                           </span>
// //                         </div>
                        
// //                         <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
// //                           <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {detail?.capacity || 1} pers.</span>
// //                           {detail?.size && <span>{detail.size} m²</span>}
// //                           {detail?.floor && <span>Étage {detail.floor}</span>}
// //                         </div>

// //                         {detail?.amenities && (
// //                           <div className="flex flex-wrap gap-1.5">
// //                             {detail.amenities.slice(0, 3).map((amenity) => {
// //                               const AmenityIcon = getAmenityIcon(amenity)
// //                               return (
// //                                 <span key={amenity} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
// //                                   <AmenityIcon className="h-3 w-3" />
// //                                   {AMENITIES_LIST.find(a => a.value === amenity)?.label}
// //                                 </span>
// //                               )
// //                             })}
// //                             {detail.amenities.length > 3 && (
// //                               <span className="text-xs text-gray-400">+{detail.amenities.length - 3}</span>
// //                             )}
// //                           </div>
// //                         )}
// //                       </div>
// //                     </div>
// //                   )
// //                 })}
// //               </div>
// //             )}
// //           </>
// //         )}

// //         {/* Vue Mes Réservations */}
// //         {currentView === 'bookings' && user && (
// //           <>
// //             <div className="mb-6">
// //               <h2 className="text-xl font-semibold text-gray-900 mb-4">Mes Réservations</h2>
              
// //               {/* Filtres */}
// //               <div className="flex gap-2 mb-4">
// //                 {[
// //                   { value: 'all', label: 'Toutes' },
// //                   { value: 'pending', label: 'En attente' },
// //                   { value: 'confirmed', label: 'Confirmées' },
// //                   { value: 'rejected', label: 'Refusées' }
// //                 ].map(f => (
// //                   <button
// //                     key={f.value}
// //                     onClick={() => setBookingFilter(f.value)}
// //                     className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
// //                       bookingFilter === f.value
// //                         ? 'bg-blue-600 text-white'
// //                         : 'bg-white border text-gray-700 hover:bg-gray-50'
// //                     }`}
// //                   >
// //                     {f.label}
// //                   </button>
// //                 ))}
// //               </div>
// //             </div>

// //             {filteredBookings.length === 0 ? (
// //               <div className="bg-white border rounded-xl p-12 text-center">
// //                 <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
// //                 <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune réservation</h3>
// //                 <p className="text-gray-500 mb-4">
// //                   {myBookings.length === 0 
// //                     ? "Vous n'avez pas encore fait de réservation" 
// //                     : "Aucune réservation ne correspond à ce filtre"}
// //                 </p>
// //                 <button
// //                   onClick={() => setCurrentView('rooms')}
// //                   className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
// //                 >
// //                   <DoorOpen className="h-5 w-5" />
// //                   Voir les chambres disponibles
// //                 </button>
// //               </div>
// //             ) : (
// //               <div className="space-y-4">
// //                 {filteredBookings.map((booking) => (
// //                   <div key={booking.id} className="bg-white border rounded-xl p-6">
// //                     <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
// //                       <div className="flex items-start gap-4 flex-1">
// //                         <div className={`p-3 rounded-xl ${getStatusBadge(booking.status).split(' ')[0]}`}>
// //                           <Calendar className="h-6 w-6" />
// //                         </div>
// //                         <div>
// //                           <div className="flex items-center gap-2 mb-1">
// //                             <span className="font-mono text-sm text-gray-500">
// //                               #{booking.id.toString().padStart(6, '0')}
// //                             </span>
// //                             <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(booking.status)}`}>
// //                               {getStatusLabel(booking.status)}
// //                             </span>
// //                           </div>
// //                           <h3 className="text-lg font-semibold">
// //                             Chambre {booking.rooms?.room_number}
// //                           </h3>
// //                           <p className="text-sm text-gray-500">
// //                             {new Date(booking.created_at).toLocaleDateString('fr-FR', {
// //                               day: 'numeric',
// //                               month: 'long',
// //                               year: 'numeric',
// //                               hour: '2-digit',
// //                               minute: '2-digit'
// //                             })}
// //                           </p>
// //                         </div>
// //                       </div>
// //                       <div className="flex items-center gap-4">
// //                         <div className="text-right">
// //                           <p className="text-2xl font-bold text-blue-600">{booking.amount}€</p>
// //                           <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusBadge(booking.payment_status)}`}>
// //                             {getPaymentStatusLabel(booking.payment_status)}
// //                           </span>
// //                         </div>
// //                       </div>
// //                     </div>
// //                   </div>
// //                 ))}
// //               </div>
// //             )}
// //           </>
// //         )}
// //       </div>

// //       {/* MODAL AUTHENTIFICATION */}
// //       {showAuthModal && (
// //         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
// //           <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6">
// //             <div className="flex items-center justify-between mb-6">
// //               <h3 className="text-xl font-semibold">
// //                 {authMode === 'login' ? 'Connexion' : 'Créer un compte'}
// //               </h3>
// //               <button onClick={() => setShowAuthModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
// //                 <X className="h-5 w-5" />
// //               </button>
// //             </div>

// //             {authMode === 'login' ? (
// //               <div>
// //                 {loginError && (
// //                   <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
// //                     {loginError}
// //                   </div>
// //                 )}
// //                 <div className="space-y-4">
// //                   <div>
// //                     <label className="block text-sm font-medium mb-1.5">Email</label>
// //                     <div className="relative">
// //                       <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                       <input
// //                         type="email"
// //                         value={loginEmail}
// //                         onChange={(e) => setLoginEmail(e.target.value)}
// //                         className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                         placeholder="votre@email.com"
// //                       />
// //                     </div>
// //                   </div>
// //                   <div>
// //                     <label className="block text-sm font-medium mb-1.5">Mot de passe</label>
// //                     <div className="relative">
// //                       <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                       <input
// //                         type={showPassword ? 'text' : 'password'}
// //                         value={loginPassword}
// //                         onChange={(e) => setLoginPassword(e.target.value)}
// //                         onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
// //                         className="w-full pl-10 pr-10 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                         placeholder="••••••••"
// //                       />
// //                       <button
// //                         onClick={() => setShowPassword(!showPassword)}
// //                         className="absolute right-3 top-1/2 -translate-y-1/2"
// //                       >
// //                         {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
// //                       </button>
// //                     </div>
// //                   </div>
// //                   <button
// //                     onClick={handleLogin}
// //                     className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors"
// //                   >
// //                     Se connecter
// //                   </button>
// //                 </div>
// //                 <p className="text-center text-sm text-gray-500 mt-4">
// //                   Pas encore de compte ?{' '}
// //                   <button
// //                     onClick={() => {
// //                       setAuthMode('signup')
// //                       setLoginError('')
// //                     }}
// //                     className="text-blue-600 hover:underline font-medium"
// //                   >
// //                     S'inscrire
// //                   </button>
// //                 </p>
// //               </div>
// //             ) : (
// //               <div>
// //                 {signupSuccess ? (
// //                   <div className="text-center py-8">
// //                     <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
// //                       <Check className="h-8 w-8 text-green-600" />
// //                     </div>
// //                     <h4 className="text-lg font-medium text-gray-900 mb-2">Compte créé !</h4>
// //                     <p className="text-gray-500">Redirection vers la connexion...</p>
// //                   </div>
// //                 ) : (
// //                   <>
// //                     {signupError && (
// //                       <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
// //                         {signupError}
// //                       </div>
// //                     )}
// //                     <div className="space-y-3 max-h-[60vh] overflow-y-auto">
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Nom d'utilisateur *</label>
// //                         <div className="relative">
// //                           <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                           <input
// //                             type="text"
// //                             value={signupForm.username}
// //                             onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
// //                             className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                             placeholder="Votre nom"
// //                           />
// //                         </div>
// //                       </div>
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Email *</label>
// //                         <div className="relative">
// //                           <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                           <input
// //                             type="email"
// //                             value={signupForm.email}
// //                             onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
// //                             className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                             placeholder="votre@email.com"
// //                           />
// //                         </div>
// //                       </div>
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Téléphone</label>
// //                         <div className="relative">
// //                           <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                           <input
// //                             type="tel"
// //                             value={signupForm.phone}
// //                             onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
// //                             className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                             placeholder="+243 123 456 789"
// //                           />
// //                         </div>
// //                       </div>
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Genre</label>
// //                         <div className="flex gap-2">
// //                           <button
// //                             onClick={() => setSignupForm({ ...signupForm, genre: 'M' })}
// //                             className={`flex-1 py-2 px-3 rounded-lg border text-sm transition-colors ${
// //                               signupForm.genre === 'M' 
// //                                 ? 'bg-blue-50 border-blue-300 text-blue-700' 
// //                                 : 'hover:bg-gray-50'
// //                             }`}
// //                           >
// //                             Homme
// //                           </button>
// //                           <button
// //                             onClick={() => setSignupForm({ ...signupForm, genre: 'F' })}
// //                             className={`flex-1 py-2 px-3 rounded-lg border text-sm transition-colors ${
// //                               signupForm.genre === 'F' 
// //                                 ? 'bg-pink-50 border-pink-300 text-pink-700' 
// //                                 : 'hover:bg-gray-50'
// //                             }`}
// //                           >
// //                             Femme
// //                           </button>
// //                         </div>
// //                       </div>
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Mot de passe *</label>
// //                         <div className="relative">
// //                           <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                           <input
// //                             type="password"
// //                             value={signupForm.password}
// //                             onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
// //                             className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                             placeholder="Minimum 6 caractères"
// //                           />
// //                         </div>
// //                       </div>
// //                       <div>
// //                         <label className="block text-sm font-medium mb-1.5">Confirmer le mot de passe *</label>
// //                         <div className="relative">
// //                           <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
// //                           <input
// //                             type="password"
// //                             value={signupForm.confirmPassword}
// //                             onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
// //                             className="w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
// //                             placeholder="Répétez le mot de passe"
// //                           />
// //                         </div>
// //                       </div>
// //                       <button
// //                         onClick={handleSignup}
// //                         className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors flex items-center justify-center gap-2"
// //                       >
// //                         <UserPlus className="h-4 w-4" />
// //                         Créer mon compte
// //                       </button>
// //                     </div>
// //                     <p className="text-center text-sm text-gray-500 mt-4">
// //                       Déjà un compte ?{' '}
// //                       <button
// //                         onClick={() => {
// //                           setAuthMode('login')
// //                           setSignupError('')
// //                         }}
// //                         className="text-blue-600 hover:underline font-medium"
// //                       >
// //                         Se connecter
// //                       </button>
// //                     </p>
// //                   </>
// //                 )}
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       )}

// //       {/* MODAL DÉTAILS CHAMBRE */}
// //       {showDetails && selectedRoom && (
// //         <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
// //           <div className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-xl">
// //             <div className="relative h-64 bg-gray-100 rounded-t-2xl overflow-hidden">
// //               {selectedRoom.details?.[0]?.images?.[0] ? (
// //                 <img 
// //                   src={selectedRoom.details[0].images[0]} 
// //                   alt={`Chambre ${selectedRoom.room_number}`}
// //                   className="w-full h-full object-cover"
// //                 />
// //               ) : (
// //                 <div className="flex items-center justify-center h-full">
// //                   <ImageIcon className="h-16 w-16 text-gray-300" />
// //                 </div>
// //               )}
// //               <button
// //                 onClick={() => { setShowDetails(false); setSelectedRoom(null) }}
// //                 className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white shadow-sm"
// //               >
// //                 <X className="h-5 w-5" />
// //               </button>
// //             </div>

// //             <div className="p-6">
// //               <div className="flex items-center justify-between mb-4">
// //                 <div>
// //                   <h2 className="text-2xl font-semibold">Chambre {selectedRoom.room_number}</h2>
// //                   <p className="text-gray-500">{getTypeLabel(selectedRoom.details?.[0]?.type || 'standard')}</p>
// //                 </div>
// //                 <div className="text-right">
// //                   <p className="text-3xl font-bold text-blue-600">{selectedRoom.details?.[0]?.price || 0}€</p>
// //                   <p className="text-sm text-gray-500">par nuit</p>
// //                 </div>
// //               </div>

// //               <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
// //                 <div className="text-center">
// //                   <Users className="h-5 w-5 text-gray-400 mx-auto mb-1" />
// //                   <p className="text-sm font-medium">{selectedRoom.details?.[0]?.capacity || 1}</p>
// //                   <p className="text-xs text-gray-500">Personnes</p>
// //                 </div>
// //                 <div className="text-center">
// //                   <Bed className="h-5 w-5 text-gray-400 mx-auto mb-1" />
// //                   <p className="text-sm font-medium">{selectedRoom.details?.[0]?.size || '-'} m²</p>
// //                   <p className="text-xs text-gray-500">Taille</p>
// //                 </div>
// //                 <div className="text-center">
// //                   <DoorOpen className="h-5 w-5 text-gray-400 mx-auto mb-1" />
// //                   <p className="text-sm font-medium">Étage {selectedRoom.details?.[0]?.floor || '-'}</p>
// //                   <p className="text-xs text-gray-500">Étage</p>
// //                 </div>
// //               </div>

// //               {selectedRoom.details?.[0]?.amenities && selectedRoom.details[0].amenities.length > 0 && (
// //                 <div className="mb-6">
// //                   <h3 className="font-medium text-gray-900 mb-3">Équipements</h3>
// //                   <div className="flex flex-wrap gap-2">
// //                     {selectedRoom.details[0].amenities.map((amenity) => {
// //                       const AmenityIcon = getAmenityIcon(amenity)
// //                       return (
// //                         <span key={amenity} className="inline-flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg text-sm text-blue-700">
// //                           <AmenityIcon className="h-4 w-4" />
// //                           {AMENITIES_LIST.find(a => a.value === amenity)?.label}
// //                         </span>
// //                       )
// //                     })}
// //                   </div>
// //                 </div>
// //               )}

// //               {selectedRoom.details?.[0]?.description && (
// //                 <div className="mb-6">
// //                   <h3 className="font-medium text-gray-900 mb-2">Description</h3>
// //                   <p className="text-sm text-gray-600">{selectedRoom.details[0].description}</p>
// //                 </div>
// //               )}

// //               {selectedRoom.statut === 'libre' ? (
// //                 hasAlreadyBooked(selectedRoom.id) ? (
// //                   <div className="w-full py-3.5 bg-purple-50 border border-purple-200 text-purple-700 rounded-xl font-medium text-center">
// //                     <Check className="h-5 w-5 inline mr-2" />
// //                     Vous avez déjà réservé cette chambre
// //                   </div>
// //                 ) : (
// //                   <button
// //                     onClick={handleBooking}
// //                     className="w-full py-3.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium text-lg transition-colors flex items-center justify-center gap-2"
// //                   >
// //                     {user ? (
// //                       <>
// //                         <CreditCard className="h-5 w-5" />
// //                         Réserver maintenant - {selectedRoom.details?.[0]?.price || 0}€
// //                       </>
// //                     ) : (
// //                       <>
// //                         <UserPlus className="h-5 w-5" />
// //                         Se connecter pour réserver
// //                       </>
// //                     )}
// //                   </button>
// //                 )
// //               ) : (
// //                 <div className="w-full py-3.5 bg-gray-100 text-gray-500 rounded-xl font-medium text-lg text-center">
// //                   Cette chambre est actuellement occupée
// //                 </div>
// //               )}
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {/* MODAL PAIEMENT */}
// //       {showPayment && selectedRoom && user && (
// //         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
// //           <div className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6">
// //             {!paymentSuccess ? (
// //               <>
// //                 <div className="flex items-center justify-between mb-6">
// //                   <button
// //                     onClick={() => {
// //                       if (paymentStep > 1) setPaymentStep(paymentStep - 1)
// //                       else closePaymentModal()
// //                     }}
// //                     className="p-2 hover:bg-gray-100 rounded-lg"
// //                   >
// //                     <ArrowLeft className="h-5 w-5" />
// //                   </button>
// //                   <h3 className="text-lg font-semibold">
// //                     {paymentStep === 1 ? 'Résumé' : paymentStep === 2 ? 'Paiement' : 'Confirmation'}
// //                   </h3>
// //                   <button onClick={closePaymentModal} className="p-2 hover:bg-gray-100 rounded-lg">
// //                     <X className="h-5 w-5" />
// //                   </button>
// //                 </div>

// //                 <div className="flex items-center gap-2 mb-6">
// //                   {[1, 2, 3].map((step) => (
// //                     <div key={step} className="flex items-center gap-2 flex-1">
// //                       <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
// //                         paymentStep >= step ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'
// //                       }`}>
// //                         {paymentStep > step ? <Check className="h-4 w-4" /> : step}
// //                       </div>
// //                       {step < 3 && (
// //                         <div className={`flex-1 h-0.5 transition-colors ${
// //                           paymentStep > step ? 'bg-blue-600' : 'bg-gray-200'
// //                         }`} />
// //                       )}
// //                     </div>
// //                   ))}
// //                 </div>

// //                 {paymentStep === 1 && (
// //                   <div>
// //                     <div className="bg-gray-50 rounded-xl p-4 mb-4">
// //                       <p className="text-sm text-gray-500 mb-2">
// //                         Chambre {selectedRoom.room_number} - {getTypeLabel(selectedRoom.details?.[0]?.type || 'standard')}
// //                       </p>
// //                       <div className="flex justify-between py-2">
// //                         <span className="text-gray-600">Prix par nuit</span>
// //                         <span className="font-medium">{selectedRoom.details?.[0]?.price || 0}€</span>
// //                       </div>
// //                       <div className="flex justify-between py-2">
// //                         <span className="text-gray-600">Frais de service</span>
// //                         <span className="font-medium text-green-600">Offert</span>
// //                       </div>
// //                       <div className="border-t pt-3 mt-2 flex justify-between">
// //                         <span className="font-semibold">Total</span>
// //                         <span className="font-bold text-xl text-blue-600">{selectedRoom.details?.[0]?.price || 0}€</span>
// //                       </div>
// //                     </div>
// //                     <button
// //                       onClick={() => setPaymentStep(2)}
// //                       className="w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors"
// //                     >
// //                       Continuer
// //                     </button>
// //                   </div>
// //                 )}

// //                 {paymentStep === 2 && (
// //                   <div>
// //                     <div className="space-y-3 mb-4">
// //                       <button
// //                         onClick={() => setPaymentMethod('card')}
// //                         className={`w-full p-4 border-2 rounded-xl flex items-center gap-4 ${
// //                           paymentMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
// //                         }`}
// //                       >
// //                         <CreditCard className="h-5 w-5 text-blue-600" />
// //                         <span className="font-medium">Carte bancaire</span>
// //                       </button>
// //                       <button
// //                         onClick={() => setPaymentMethod('mobile')}
// //                         className={`w-full p-4 border-2 rounded-xl flex items-center gap-4 ${
// //                           paymentMethod === 'mobile' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
// //                         }`}
// //                       >
// //                         <Smartphone className="h-5 w-5 text-green-600" />
// //                         <span className="font-medium">Mobile Money</span>
// //                       </button>
// //                     </div>

// //                     {paymentMethod === 'card' && (
// //                       <div className="space-y-3 mb-4">
// //                         <input
// //                           type="text"
// //                           value={cardNumber}
// //                           onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
// //                           placeholder="1234 5678 9012 3456"
// //                           className="w-full px-3 py-2.5 border rounded-lg text-sm"
// //                         />
// //                         <div className="grid grid-cols-2 gap-3">
// //                           <input
// //                             type="text"
// //                             value={cardExpiry}
// //                             onChange={(e) => setCardExpiry(e.target.value)}
// //                             placeholder="MM/AA"
// //                             className="px-3 py-2.5 border rounded-lg text-sm"
// //                           />
// //                           <input
// //                             type="text"
// //                             value={cardCVC}
// //                             onChange={(e) => setCardCVC(e.target.value)}
// //                             placeholder="CVC"
// //                             className="px-3 py-2.5 border rounded-lg text-sm"
// //                           />
// //                         </div>
// //                       </div>
// //                     )}

// //                     {paymentMethod === 'mobile' && (
// //                       <div className="mb-4">
// //                         <input
// //                           type="tel"
// //                           value={phoneNumber}
// //                           onChange={(e) => setPhoneNumber(e.target.value)}
// //                           placeholder="+243 123 456 789"
// //                           className="w-full px-3 py-2.5 border rounded-lg text-sm"
// //                         />
// //                       </div>
// //                     )}

// //                     <div className="flex gap-3">
// //                       <button onClick={() => setPaymentStep(1)} className="flex-1 py-3 border rounded-xl">
// //                         Retour
// //                       </button>
// //                       <button onClick={() => setPaymentStep(3)} className="flex-1 py-3 bg-blue-600 text-white rounded-xl">
// //                         Continuer
// //                       </button>
// //                     </div>
// //                   </div>
// //                 )}

// //                 {paymentStep === 3 && (
// //                   <div>
// //                     <div className="bg-gray-50 rounded-xl p-4 mb-4">
// //                       <div className="flex justify-between mb-2">
// //                         <span>Chambre</span>
// //                         <span className="font-medium">{selectedRoom.room_number}</span>
// //                       </div>
// //                       <div className="border-t pt-2 flex justify-between">
// //                         <span className="font-semibold">Total</span>
// //                         <span className="font-bold text-xl text-blue-600">{selectedRoom.details?.[0]?.price || 0}€</span>
// //                       </div>
// //                     </div>
// //                     <div className="flex gap-3">
// //                       <button onClick={() => setPaymentStep(2)} className="flex-1 py-3 border rounded-xl">
// //                         Retour
// //                       </button>
// //                       <button
// //                         onClick={simulatePayment}
// //                         disabled={isProcessing}
// //                         className="flex-1 py-3 bg-green-600 text-white rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
// //                       >
// //                         {isProcessing ? (
// //                           <><Loader2 className="h-4 w-4 animate-spin" /> Traitement...</>
// //                         ) : (
// //                           <><Check className="h-4 w-4" /> Payer</>
// //                         )}
// //                       </button>
// //                     </div>
// //                   </div>
// //                 )}
// //               </>
// //             ) : (
// //               <div className="py-4 text-center">
// //                 <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
// //                   <Check className="h-10 w-10 text-green-600" />
// //                 </div>
// //                 <h3 className="text-2xl font-bold mb-2">Réservation confirmée !</h3>
// //                 <p className="text-gray-500 mb-4">Votre réservation a été enregistrée avec succès</p>
                
// //                 {confirmedBooking && (
// //                   <div className="bg-gray-50 rounded-xl p-4 mb-4 text-left space-y-2">
// //                     <div className="flex justify-between">
// //                       <span className="text-gray-600">N° Réservation</span>
// //                       <span className="font-bold text-blue-600">#{confirmedBooking.id.toString().padStart(6, '0')}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-gray-600">Chambre</span>
// //                       <span className="font-medium">{confirmedBooking.rooms?.room_number}</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-gray-600">Montant</span>
// //                       <span className="font-bold">{confirmedBooking.amount}€</span>
// //                     </div>
// //                     <div className="flex justify-between">
// //                       <span className="text-gray-600">Paiement</span>
// //                       <span className="text-green-600 font-medium">Payé</span>
// //                     </div>
// //                   </div>
// //                 )}

// //                 <button
// //                   onClick={() => {
// //                     closePaymentModal()
// //                     setShowDetails(false)
// //                     setSelectedRoom(null)
// //                   }}
// //                   className="w-full py-3 bg-blue-600 text-white rounded-xl"
// //                 >
// //                   Fermer
// //                 </button>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   )
// // }

// // app/dashboard/client/rooms/page.tsx
// 'use client'

// import { useState, useEffect } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useAuth } from '@/context/AuthContext'
// import { useRouter } from 'next/navigation'
// import { showToast } from '@/components/ui/Toast'
// import {
//   DoorOpen, User, X, CreditCard, Check, Calendar,
//   Wifi, Tv, Wind, Coffee, Bath, Star, Users,
//   DollarSign, Bed, ImageIcon,
//   Smartphone, Loader2, Search,
//   UserPlus, Mail, Lock, Phone, Eye, EyeOff,
// } from 'lucide-react'

// type RoomDetail = {
//   id: number
//   room_id: number
//   type: string
//   price: number
//   capacity: number
//   description: string
//   amenities: string[]
//   images: string[]
//   floor: number
//   size: number
// }

// type Room = {
//   id: number
//   room_number: string
//   statut: string
//   current_client_id: number | null
//   details?: RoomDetail[]
// }

// type Booking = {
//   id: number
//   room_id: number
//   client_id: number
//   amount: number
//   status: 'pending' | 'confirmed' | 'rejected'
//   payment_method: string
//   payment_status: 'pending' | 'paid' | 'failed'
//   created_at: string
//   rooms?: {
//     room_number: string
//   }
// }

// const AMENITIES_LIST = [
//   { value: 'wifi', label: 'WiFi', icon: Wifi },
//   { value: 'tv', label: 'TV', icon: Tv },
//   { value: 'climatisation', label: 'Climatisation', icon: Wind },
//   { value: 'minibar', label: 'Mini-bar', icon: Coffee },
//   { value: 'douche', label: 'Douche', icon: Bath },
//   { value: 'balcon', label: 'Balcon', icon: Star }
// ]

// const ROOM_TYPES = [
//   { value: 'all', label: 'Tous les types' },
//   { value: 'standard', label: 'Standard' },
//   { value: 'deluxe', label: 'Deluxe' },
//   { value: 'suite', label: 'Suite' },
//   { value: 'familiale', label: 'Familiale' }
// ]

// export default function ClientRoomsPage() {
//   const { user, login } = useAuth()
//   const router = useRouter()
//   const [rooms, setRooms] = useState<Room[]>([])
//   const [loading, setLoading] = useState(true)
//   const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
//   const [showDetails, setShowDetails] = useState(false)
//   const [showPayment, setShowPayment] = useState(false)
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [myBookings, setMyBookings] = useState<Booking[]>([])
//   const [userBookedRoomIds, setUserBookedRoomIds] = useState<number[]>([])
  
//   // Authentification
//   const [showAuthModal, setShowAuthModal] = useState(false)
//   const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
//   const [loginEmail, setLoginEmail] = useState('')
//   const [loginPassword, setLoginPassword] = useState('')
//   const [loginError, setLoginError] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
  
//   // Filtres
//   const [searchQuery, setSearchQuery] = useState('')
//   const [typeFilter, setTypeFilter] = useState('all')
//   const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null)

//   useEffect(() => {
//     fetchRooms()
//     if (user) {
//       fetchMyBookings()
//     }
//   }, [user])

//   const fetchRooms = async () => {
//     try {
//       const { data, error } = await supabase
//         .from('rooms')
//         .select('*, details:room_details(*)')
//         .order('room_number')

//       if (error) throw error
//       if (data) setRooms(data)
//     } catch (error) {
//       console.error('Erreur:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const fetchMyBookings = async () => {
//     if (!user) return
//     try {
//       const { data } = await supabase
//         .from('bookings')
//         .select('*, rooms:room_id(room_number)')
//         .eq('client_id', user.id)
//         .order('created_at', { ascending: false })

//       if (data) {
//         setMyBookings(data)
//         const bookedIds = data.map(b => b.room_id)
//         setUserBookedRoomIds(bookedIds)
//       }
//     } catch (error) {
//       console.error('Erreur bookings:', error)
//     }
//   }

//   const hasAlreadyBooked = (roomId: number) => {
//     return userBookedRoomIds.includes(roomId)
//   }

//   const handleLogin = async () => {
//     setLoginError('')
    
//     if (!loginEmail || !loginPassword) {
//       setLoginError('Veuillez remplir tous les champs')
//       return
//     }

//     const result = await login(loginEmail, loginPassword)
    
//     if (result.success) {
//       setShowAuthModal(false)
//       setLoginEmail('')
//       setLoginPassword('')
//       showToast('Connexion réussie !', 'success')
//       fetchMyBookings()
//     } else {
//       setLoginError(result.error || 'Erreur de connexion')
//     }
//   }

//   const handleBooking = (room: Room) => {
//     setSelectedRoom(room)
//     if (!user) {
//       setShowAuthModal(true)
//     } else {
//       // Rediriger vers la page de réservation
//       router.push(`/dashboard/client/reservation?room=${room.id}&number=${room.room_number}`)
//     }
//   }

//   const filteredRooms = rooms
//     .filter(room => {
//       const detail = room.details?.[0]
//       const matchesSearch = 
//         room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         detail?.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         detail?.description?.toLowerCase().includes(searchQuery.toLowerCase())
//       const matchesType = typeFilter === 'all' || detail?.type === typeFilter
//       return matchesSearch && matchesType
//     })
//     .sort((a, b) => {
//       if (priceSort === 'asc') return (a.details?.[0]?.price || 0) - (b.details?.[0]?.price || 0)
//       if (priceSort === 'desc') return (b.details?.[0]?.price || 0) - (a.details?.[0]?.price || 0)
//       return 0
//     })

//   const getTypeLabel = (type: string) => {
//     const types: Record<string, string> = {
//       standard: 'Standard', deluxe: 'Deluxe', suite: 'Suite', familiale: 'Familiale'
//     }
//     return types[type] || type
//   }

//   const getAmenityIcon = (amenity: string) => {
//     return AMENITIES_LIST.find(a => a.value === amenity)?.icon || Star
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-white flex items-center justify-center">
//         <p className="text-gray-400 text-sm">Chargement...</p>
//       </div>
//     )
//   }

//   const libreCount = rooms.filter(r => r.statut === 'libre').length
//   const occupeeCount = rooms.filter(r => r.statut === 'occupee').length

//   return (
//     <div className="min-h-screen bg-white">
//       <div className="max-w-7xl mx-auto px-6 py-8">
//         {/* Logo + Titre */}
//         <div className="mb-8">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <img src='/logoicon.png' className='w-32' alt="Logo" />
//               <div>
//                 <h1 className="text-xl font-medium text-gray-900">Chambres</h1>
//                 <p className="text-xs text-gray-400 mt-0.5">Découvrez nos chambres disponibles</p>
//               </div>
//             </div>
            
//             <div className="flex items-center gap-3">
//               {/* Badges stats */}
//               <div className="hidden sm:flex gap-3">
//                 <div className="text-center">
//                   <p className="text-lg font-light text-emerald-600">{libreCount}</p>
//                   <p className="text-xs text-gray-400">Libres</p>
//                 </div>
//                 <div className="text-center">
//                   <p className="text-lg font-light text-red-400">{occupeeCount}</p>
//                   <p className="text-xs text-gray-400">Occupées</p>
//                 </div>
//               </div>

//               {/* Liens */}
//               <button
//                 onClick={() => router.push('/dashboard/client/bookings')}
//                 className="text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1.5"
//               >
//                 <Calendar className="h-3.5 w-3.5" />
//                 Mes réservations
//                 {myBookings.length > 0 && (
//                   <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">
//                     {myBookings.length}
//                   </span>
//                 )}
//               </button>

//               {/* Profil */}
//               {user ? (
//                 <span className="text-xs text-gray-400 flex items-center gap-1.5">
//                   <User className="h-3.5 w-3.5" />
//                   {user.username}
//                 </span>
//               ) : (
//                 <button
//                   onClick={() => { setAuthMode('login'); setShowAuthModal(true) }}
//                   className="text-xs text-gray-500 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded"
//                 >
//                   Connexion
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Message de bienvenue */}
//         {user && myBookings.length > 0 && (
//           <div className="border border-gray-100 rounded-lg p-4 mb-8 flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <span className="text-lg">👋</span>
//               <div>
//                 <p className="text-sm font-medium text-gray-900">Bonjour, {user.username}</p>
//                 <p className="text-xs text-gray-500">
//                   Vous avez {myBookings.length} réservation{myBookings.length > 1 ? 's' : ''}
//                 </p>
//               </div>
//             </div>
//             <button
//               onClick={() => router.push('/dashboard/client/bookings')}
//               className="text-xs text-gray-500 hover:text-gray-900 underline"
//             >
//               Voir mes réservations
//             </button>
//           </div>
//         )}

//         {/* Filtres */}
//         <div className="flex items-center gap-3 mb-6">
//           <div className="relative flex-1 max-w-xs">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
//             <input
//               type="text"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               placeholder="Rechercher..."
//               className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded focus:outline-none focus:border-gray-300"
//             />
//           </div>
//           <select
//             value={typeFilter}
//             onChange={(e) => setTypeFilter(e.target.value)}
//             className="px-3 py-2 text-xs border border-gray-200 rounded focus:outline-none focus:border-gray-300 bg-white"
//           >
//             {ROOM_TYPES.map(t => (
//               <option key={t.value} value={t.value}>{t.label}</option>
//             ))}
//           </select>
//           <button
//             onClick={() => setPriceSort(priceSort === 'asc' ? 'desc' : priceSort === 'desc' ? null : 'asc')}
//             className={`px-3 py-2 text-xs border rounded transition-colors flex items-center gap-1.5 ${
//               priceSort ? 'bg-gray-50 border-gray-300 text-gray-900' : 'border-gray-200 text-gray-500 hover:border-gray-300'
//             }`}
//           >
//             <DollarSign className="h-3.5 w-3.5" />
//             Prix
//             {priceSort === 'asc' && ' ↑'}
//             {priceSort === 'desc' && ' ↓'}
//           </button>
//         </div>

//         {/* Grille des chambres */}
//         {filteredRooms.length === 0 ? (
//           <div className="border border-gray-100 rounded-lg p-12 text-center">
//             <DoorOpen className="h-12 w-12 text-gray-200 mx-auto mb-3" />
//             <p className="text-gray-400 text-sm">Aucune chambre trouvée</p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//             {filteredRooms.map((room) => {
//               const detail = room.details?.[0]
//               const isAvailable = room.statut === 'libre'
//               const isBookedByUser = hasAlreadyBooked(room.id)
              
//               return (
//                 <div
//                   key={room.id}
//                   className={`bg-white rounded-lg border overflow-hidden transition-all hover:border-gray-300 cursor-pointer ${
//                     isAvailable ? 'border-gray-100' : 'border-gray-100 opacity-60'
//                   }`}
//                 >
//                   {/* Image */}
//                   <div className="relative h-48 bg-gray-50">
//                     {detail?.images?.[0] ? (
//                       <img 
//                         src={detail.images[0]} 
//                         alt={`Chambre ${room.room_number}`} 
//                         className="w-full h-full object-cover"
//                         onError={(e) => {
//                           (e.target as HTMLImageElement).style.display = 'none'
//                         }}
//                       />
//                     ) : (
//                       <div className="flex items-center justify-center h-full">
//                         <ImageIcon className="h-12 w-12 text-gray-200" />
//                       </div>
//                     )}
                    
//                     {/* Badges */}
//                     <div className="absolute top-3 left-3">
//                       <span className="px-2.5 py-1 rounded text-xs font-medium bg-white/90 text-gray-700">
//                         {getTypeLabel(detail?.type || 'standard')}
//                       </span>
//                     </div>
                    
//                     <div className="absolute top-3 right-3">
//                       {isBookedByUser ? (
//                         <span className="px-2.5 py-1 rounded text-xs font-medium bg-purple-100 text-purple-600 flex items-center gap-1">
//                           <Check className="h-3 w-3" />
//                           Réservé
//                         </span>
//                       ) : !isAvailable ? (
//                         <span className="px-2.5 py-1 rounded text-xs font-medium bg-red-100 text-red-600">
//                           Occupée
//                         </span>
//                       ) : (
//                         <span className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-600">
//                           Libre
//                         </span>
//                       )}
//                     </div>
//                   </div>

//                   {/* Infos */}
//                   <div className="p-4">
//                     <div className="flex items-center justify-between mb-2">
//                       <h3 className="text-sm font-medium text-gray-900">
//                         Chambre {room.room_number}
//                       </h3>
//                       <span className="text-sm font-semibold text-gray-900">
//                         {detail?.price ? `${detail.price}€` : '—'}
//                       </span>
//                     </div>
                    
//                     <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
//                       <span className="flex items-center gap-1">
//                         <Users className="h-3 w-3" /> {detail?.capacity || 1} pers.
//                       </span>
//                       {detail?.size && <span>{detail.size} m²</span>}
//                       {detail?.floor && <span>Étage {detail.floor}</span>}
//                     </div>

//                     {detail?.amenities && detail.amenities.length > 0 && (
//                       <div className="flex flex-wrap gap-1.5">
//                         {detail.amenities.slice(0, 3).map((amenity) => {
//                           const AmenityIcon = getAmenityIcon(amenity)
//                           return (
//                             <span key={amenity} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 rounded text-xs text-gray-500">
//                               <AmenityIcon className="h-3 w-3" />
//                               {AMENITIES_LIST.find(a => a.value === amenity)?.label}
//                             </span>
//                           )
//                         })}
//                         {detail.amenities.length > 3 && (
//                           <span className="text-xs text-gray-400">+{detail.amenities.length - 3}</span>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               )
//             })}
//           </div>
//         )}
//       </div>

//       {/* MODAL AUTHENTIFICATION */}
//       {showAuthModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg w-full max-w-sm p-6">
//             <div className="flex items-center justify-between mb-6">
//               <h3 className="text-lg font-medium text-gray-900">
//                 {authMode === 'login' ? 'Connexion' : 'Créer un compte'}
//               </h3>
//               <button onClick={() => setShowAuthModal(false)} className="p-1 hover:bg-gray-50 rounded">
//                 <X className="h-5 w-5 text-gray-400" />
//               </button>
//             </div>

//             {authMode === 'login' ? (
//               <div>
//                 {loginError && (
//                   <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
//                     {loginError}
//                   </div>
//                 )}
//                 <div className="space-y-3">
//                   <div>
//                     <label className="block text-xs text-gray-500 mb-1">Email</label>
//                     <input
//                       type="email"
//                       value={loginEmail}
//                       onChange={(e) => setLoginEmail(e.target.value)}
//                       className="w-full px-3 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:border-gray-300"
//                       placeholder="votre@email.com"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs text-gray-500 mb-1">Mot de passe</label>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? 'text' : 'password'}
//                         value={loginPassword}
//                         onChange={(e) => setLoginPassword(e.target.value)}
//                         onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
//                         className="w-full px-3 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:border-gray-300 pr-10"
//                         placeholder="••••••••"
//                       />
//                       <button
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3 top-1/2 -translate-y-1/2"
//                         type="button"
//                       >
//                         {showPassword ? (
//                           <EyeOff className="h-4 w-4 text-gray-400" />
//                         ) : (
//                           <Eye className="h-4 w-4 text-gray-400" />
//                         )}
//                       </button>
//                     </div>
//                   </div>
//                   <button
//                     onClick={handleLogin}
//                     className="w-full py-2.5 text-sm font-medium text-white bg-gray-900 rounded hover:bg-gray-800"
//                   >
//                     Se connecter
//                   </button>
//                 </div>
//                 <p className="text-center text-xs text-gray-500 mt-4">
//                   Pas encore de compte ?{' '}
//                   <button
//                     onClick={() => { setAuthMode('signup'); setLoginError('') }}
//                     className="text-gray-900 underline"
//                     type="button"
//                   >
//                     S'inscrire
//                   </button>
//                 </p>
//               </div>
//             ) : (
//               <div>
//                 <p className="text-xs text-gray-500 mb-4 text-center">
//                   Pour créer un compte, veuillez contacter la réception.
//                 </p>
//                 <button
//                   onClick={() => setAuthMode('login')}
//                   className="w-full py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded hover:bg-gray-50"
//                   type="button"
//                 >
//                   Retour à la connexion
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   )
// }


// app/dashboard/client/rooms/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { showToast } from '@/components/ui/Toast'
import {
  DoorOpen, User, X, CreditCard, Check, Calendar,
  Wifi, Tv, Wind, Coffee, Bath, Star, Users,
  DollarSign, Bed, ImageIcon,
  Smartphone, Loader2, Search,
  UserPlus, Mail, Lock, Phone, Eye, EyeOff,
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
  details?: RoomDetail[]
}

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
}

const AMENITIES_LIST = [
  { value: 'wifi', label: 'WiFi', icon: Wifi },
  { value: 'tv', label: 'TV', icon: Tv },
  { value: 'climatisation', label: 'Climatisation', icon: Wind },
  { value: 'minibar', label: 'Mini-bar', icon: Coffee },
  { value: 'douche', label: 'Douche', icon: Bath },
  { value: 'balcon', label: 'Balcon', icon: Star }
]

const ROOM_TYPES = [
  { value: 'all', label: 'Tous les types' },
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'suite', label: 'Suite' },
  { value: 'familiale', label: 'Familiale' }
]

export default function ClientRoomsPage() {
  const { user, login } = useAuth()
  const router = useRouter()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [myBookings, setMyBookings] = useState<Booking[]>([])
  const [userBookedRoomIds, setUserBookedRoomIds] = useState<number[]>([])
  
  // Authentification
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null)
  const [statusFilter, setStatusFilter] = useState<'all' | 'libre' | 'occupee'>('all')

  useEffect(() => {
    fetchRooms()
    if (user) {
      fetchMyBookings()
    }
  }, [user])

  const fetchRooms = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*, details:room_details(*)')
        .order('room_number')

      if (error) throw error
      if (data) setRooms(data)
    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMyBookings = async () => {
    if (!user) return
    try {
      const { data } = await supabase
        .from('bookings')
        .select('*, rooms:room_id(room_number)')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        setMyBookings(data)
        const bookedIds = data.map(b => b.room_id)
        setUserBookedRoomIds(bookedIds)
      }
    } catch (error) {
      console.error('Erreur bookings:', error)
    }
  }

  const hasAlreadyBooked = (roomId: number) => {
    return userBookedRoomIds.includes(roomId)
  }

  const handleLogin = async () => {
    setLoginError('')
    
    if (!loginEmail || !loginPassword) {
      setLoginError('Veuillez remplir tous les champs')
      return
    }

    const result = await login(loginEmail, loginPassword)
    
    if (result.success) {
      setShowAuthModal(false)
      setLoginEmail('')
      setLoginPassword('')
      showToast('Connexion réussie !', 'success')
      fetchMyBookings()
    } else {
      setLoginError(result.error || 'Erreur de connexion')
    }
  }

  const openDetails = (room: Room) => {
    setSelectedRoom(room)
    setShowDetails(true)
  }

  const handleReserve = (room: Room) => {
    if (!user) {
      setShowAuthModal(true)
    } else {
      router.push(`/client/reservation?room=${room.id}&number=${room.room_number}`)
    }
  }

  const filteredRooms = rooms
    .filter(room => {
      const detail = room.details?.[0]
      const matchesSearch = 
        room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        detail?.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        detail?.description?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = typeFilter === 'all' || detail?.type === typeFilter
      const matchesStatus = statusFilter === 'all' || room.statut === statusFilter
      return matchesSearch && matchesType && matchesStatus
    })
    .sort((a, b) => {
      if (priceSort === 'asc') return (a.details?.[0]?.price || 0) - (b.details?.[0]?.price || 0)
      if (priceSort === 'desc') return (b.details?.[0]?.price || 0) - (a.details?.[0]?.price || 0)
      return 0
    })

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      standard: 'Standard', deluxe: 'Deluxe', suite: 'Suite', familiale: 'Familiale'
    }
    return types[type] || type
  }

  const getAmenityIcon = (amenity: string) => {
    return AMENITIES_LIST.find(a => a.value === amenity)?.icon || Star
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">Chargement...</p>
      </div>
    )
  }

  const libreCount = rooms.filter(r => r.statut === 'libre').length
  const occupeeCount = rooms.filter(r => r.statut === 'occupee').length

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Logo + Titre */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src='/logoicon.png' className='w-32' alt="Logo" />
              <div>
                <h1 className="text-xl font-medium text-gray-900">Chambres</h1>
                <p className="text-xs text-gray-400 mt-0.5">Découvrez nos chambres</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Badges stats */}
              <div className="hidden sm:flex gap-3">
                <div className="text-center">
                  <p className="text-lg font-light text-emerald-600">{libreCount}</p>
                  <p className="text-xs text-gray-400">Libres</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-light text-red-400">{occupeeCount}</p>
                  <p className="text-xs text-gray-400">Occupées</p>
                </div>
              </div>

              {/* Liens */}
              <button
                onClick={() => router.push('/dashboard/client/bookings')}
                className="text-xs text-gray-500 hover:text-gray-900 flex items-center gap-1.5"
              >
                <Calendar className="h-3.5 w-3.5" />
                Mes réservations
                {myBookings.length > 0 && (
                  <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full text-xs">
                    {myBookings.length}
                  </span>
                )}
              </button>

              {/* Profil */}
              {user ? (
                <span className="text-xs text-gray-400 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {user.username}
                </span>
              ) : (
                <button
                  onClick={() => { setAuthMode('login'); setShowAuthModal(true) }}
                  className="text-xs text-gray-500 hover:text-gray-900 border border-gray-200 px-3 py-1.5 rounded"
                >
                  Connexion
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Message de bienvenue */}
        {user && myBookings.length > 0 && (
          <div className="border border-gray-100 rounded-lg p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-lg">👋</span>
              <div>
                <p className="text-sm font-medium text-gray-900">Bonjour, {user.username}</p>
                <p className="text-xs text-gray-500">
                  Vous avez {myBookings.length} réservation{myBookings.length > 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <button
              onClick={() => router.push('/dashboard/client/bookings')}
              className="text-xs text-gray-500 hover:text-gray-900 underline"
            >
              Voir mes réservations
            </button>
          </div>
        )}

        {/* Filtres */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded focus:outline-none focus:border-gray-300"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-gray-200 rounded focus:outline-none focus:border-gray-300 bg-white"
          >
            {ROOM_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'libre' | 'occupee')}
            className="px-3 py-2 text-xs border border-gray-200 rounded focus:outline-none focus:border-gray-300 bg-white"
          >
            <option value="all">Toutes</option>
            <option value="libre">Libres</option>
            <option value="occupee">Occupées</option>
          </select>
          <button
            onClick={() => setPriceSort(priceSort === 'asc' ? 'desc' : priceSort === 'desc' ? null : 'asc')}
            className={`px-3 py-2 text-xs border rounded transition-colors flex items-center gap-1.5 ${
              priceSort ? 'bg-gray-50 border-gray-300 text-gray-900' : 'border-gray-200 text-gray-500 hover:border-gray-300'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" />
            Prix
            {priceSort === 'asc' && ' ↑'}
            {priceSort === 'desc' && ' ↓'}
          </button>
        </div>

        {/* Grille des chambres */}
        {filteredRooms.length === 0 ? (
          <div className="border border-gray-100 rounded-lg p-12 text-center">
            <DoorOpen className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Aucune chambre trouvée</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRooms.map((room) => {
              const detail = room.details?.[0]
              const isAvailable = room.statut === 'libre'
              const isBookedByUser = hasAlreadyBooked(room.id)
              
              return (
                <div
                  key={room.id}
                  onClick={() => openDetails(room)}
                  className={`bg-white rounded-lg border overflow-hidden transition-all hover:border-gray-300 cursor-pointer ${
                    isAvailable ? 'border-gray-100' : 'border-gray-100'
                  }`}
                >
                  {/* Image */}
                  <div className="relative h-48 bg-gray-50">
                    {detail?.images?.[0] ? (
                      <img 
                        src={detail.images[0]} 
                        alt={`Chambre ${room.room_number}`} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="h-12 w-12 text-gray-200" />
                      </div>
                    )}
                    
                    {/* Badges */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded text-xs font-medium bg-white/90 text-gray-700">
                        {getTypeLabel(detail?.type || 'standard')}
                      </span>
                    </div>
                    
                    <div className="absolute top-3 right-3">
                      {isBookedByUser ? (
                        <span className="px-2.5 py-1 rounded text-xs font-medium bg-purple-100 text-purple-600 flex items-center gap-1">
                          <Check className="h-3 w-3" />
                          Réservé
                        </span>
                      ) : !isAvailable ? (
                        <span className="px-2.5 py-1 rounded text-xs font-medium bg-red-100 text-red-600">
                          Occupée
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded text-xs font-medium bg-emerald-100 text-emerald-600">
                          Libre
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Infos */}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        Chambre {room.room_number}
                      </h3>
                      <span className="text-sm font-semibold text-gray-900">
                        {detail?.price ? `${detail.price}€` : '—'}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {detail?.capacity || 1} pers.
                      </span>
                      {detail?.size && <span>{detail.size} m²</span>}
                      {detail?.floor && <span>Étage {detail.floor}</span>}
                    </div>

                    {detail?.amenities && detail.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {detail.amenities.slice(0, 3).map((amenity) => {
                          const AmenityIcon = getAmenityIcon(amenity)
                          return (
                            <span key={amenity} className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 rounded text-xs text-gray-500">
                              <AmenityIcon className="h-3 w-3" />
                              {AMENITIES_LIST.find(a => a.value === amenity)?.label}
                            </span>
                          )
                        })}
                        {detail.amenities.length > 3 && (
                          <span className="text-xs text-gray-400">+{detail.amenities.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* MODAL DÉTAILS CHAMBRE */}
      {showDetails && selectedRoom && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl my-8 shadow-xl">
            {/* Image */}
            <div className="relative h-64 bg-gray-50 rounded-t-2xl overflow-hidden">
              {selectedRoom.details?.[0]?.images?.[0] ? (
                <img 
                  src={selectedRoom.details[0].images[0]} 
                  alt={`Chambre ${selectedRoom.room_number}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none'
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ImageIcon className="h-16 w-16 text-gray-200" />
                </div>
              )}
              <button
                onClick={() => { setShowDetails(false); setSelectedRoom(null) }}
                className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white shadow-sm"
                type="button"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-medium text-gray-900">Chambre {selectedRoom.room_number}</h2>
                  <p className="text-xs text-gray-400 mt-1">{getTypeLabel(selectedRoom.details?.[0]?.type || 'standard')}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-light text-gray-900">{selectedRoom.details?.[0]?.price || 0}€</p>
                  <p className="text-xs text-gray-400">par nuit</p>
                </div>
              </div>

              {/* Statut */}
              <div className="mb-6">
                {selectedRoom.statut === 'libre' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Disponible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs text-red-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                    Occupée
                  </span>
                )}
              </div>

              {/* Infos */}
              <div className="mb-6">
                <p className="text-xs text-gray-400 mb-3">INFORMATIONS</p>
                <div className="flex gap-8">
                  <div>
                    <p className="text-2xl font-light text-gray-900">{selectedRoom.details?.[0]?.capacity || 1}</p>
                    <p className="text-xs text-gray-400">Personnes</p>
                  </div>
                  {selectedRoom.details?.[0]?.size && (
                    <div>
                      <p className="text-2xl font-light text-gray-900">{selectedRoom.details[0].size} m²</p>
                      <p className="text-xs text-gray-400">Surface</p>
                    </div>
                  )}
                  {selectedRoom.details?.[0]?.floor && (
                    <div>
                      <p className="text-2xl font-light text-gray-900">{selectedRoom.details[0].floor}</p>
                      <p className="text-xs text-gray-400">Étage</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Équipements */}
              {selectedRoom.details?.[0]?.amenities && selectedRoom.details[0].amenities.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs text-gray-400 mb-3">ÉQUIPEMENTS</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedRoom.details[0].amenities.map((amenity) => {
                      const AmenityIcon = getAmenityIcon(amenity)
                      return (
                        <span key={amenity} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 rounded text-xs text-gray-600">
                          <AmenityIcon className="h-3.5 w-3.5" />
                          {AMENITIES_LIST.find(a => a.value === amenity)?.label}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Description */}
              {selectedRoom.details?.[0]?.description && (
                <div className="mb-6">
                  <p className="text-xs text-gray-400 mb-3">DESCRIPTION</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{selectedRoom.details[0].description}</p>
                </div>
              )}

              {/* Prix */}
              <div className="mb-8">
                <p className="text-xs text-gray-400 mb-3">TARIF</p>
                <div className="border border-gray-100 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-500">Prix par nuit</span>
                    <span className="text-sm text-gray-900">{selectedRoom.details?.[0]?.price || 0}€</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-500">Frais de service</span>
                    <span className="text-sm text-emerald-500">Offert</span>
                  </div>
                  <div className="border-t pt-3 mt-2 flex justify-between">
                    <span className="text-sm font-medium text-gray-900">Total</span>
                    <span className="text-lg font-semibold text-gray-900">{selectedRoom.details?.[0]?.price || 0}€</span>
                  </div>
                </div>
              </div>

              {/* Bouton d'action */}
              {selectedRoom.statut === 'libre' ? (
                hasAlreadyBooked(selectedRoom.id) ? (
                  <div className="w-full py-3 text-sm font-medium text-purple-600 bg-purple-50 border border-purple-200 rounded-lg text-center">
                    <Check className="h-4 w-4 inline mr-2" />
                    Vous avez déjà réservé cette chambre
                  </div>
                ) : (
                  <button
                    onClick={() => handleReserve(selectedRoom)}
                    className="w-full py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                    type="button"
                  >
                    {user ? `Réserver · ${selectedRoom.details?.[0]?.price || 0}€` : 'Se connecter pour réserver'}
                  </button>
                )
              ) : (
                <div className="w-full py-3 text-sm font-medium text-gray-400 bg-gray-50 border border-gray-100 rounded-lg text-center">
                  Cette chambre est actuellement occupée
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL AUTHENTIFICATION */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-900">
                {authMode === 'login' ? 'Connexion' : 'Créer un compte'}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="p-1 hover:bg-gray-50 rounded" type="button">
                <X className="h-5 w-5 text-gray-400" />
              </button>
            </div>

            {authMode === 'login' ? (
              <div>
                {loginError && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                    {loginError}
                  </div>
                )}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Email</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:border-gray-300"
                      placeholder="votre@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Mot de passe</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:border-gray-300 pr-10"
                        placeholder="••••••••"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                        type="button"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4 text-gray-400" />
                        ) : (
                          <Eye className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleLogin}
                    className="w-full py-2.5 text-sm font-medium text-white bg-gray-900 rounded hover:bg-gray-800"
                    type="button"
                  >
                    Se connecter
                  </button>
                </div>
                <p className="text-center text-xs text-gray-500 mt-4">
                  Pas encore de compte ?{' '}
                  <button
                    onClick={() => { setAuthMode('signup'); setLoginError('') }}
                    className="text-gray-900 underline"
                    type="button"
                  >
                    S'inscrire
                  </button>
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs text-gray-500 mb-4 text-center">
                  Pour créer un compte, veuillez contacter la réception.
                </p>
                <button
                  onClick={() => setAuthMode('login')}
                  className="w-full py-2.5 text-sm font-medium text-gray-700 border border-gray-200 rounded hover:bg-gray-50"
                  type="button"
                >
                  Retour à la connexion
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}