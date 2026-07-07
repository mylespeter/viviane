// // app/client//reservation/page.tsx
// 'use client'

// import { useState, useEffect } from 'react'
// import { useRouter, useSearchParams } from 'next/navigation'
// import { supabase } from '@/lib/supabase'
// import { useAuth } from '@/context/AuthContext'
// import { Suspense } from 'react'

// import { showToast } from '@/components/ui/Toast'
// import {
//   ArrowLeft, Check, CreditCard, Smartphone, 
//   Loader2, X, AlertTriangle, Calendar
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
//   details?: RoomDetail[]
// }

// type Step = 'details' | 'auth' | 'payment' | 'success'

// export default function ReservationPage() {
//   const router = useRouter()
//   const searchParams = useSearchParams()
//   const { user, login } = useAuth()
  
//   const roomId = searchParams.get('room')
//   const roomNumber = searchParams.get('number')

//   const [room, setRoom] = useState<Room | null>(null)
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')
//   const [alreadyBooked, setAlreadyBooked] = useState(false)
//   const [existingBooking, setExistingBooking] = useState<any>(null)
  
//   const [step, setStep] = useState<Step>('details')
  
//   // 🆕 Gestion des dates et prix
//   const [checkInDate, setCheckInDate] = useState<string>(
//     new Date().toISOString().split('T')[0]
//   )
//   const [checkOutDate, setCheckOutDate] = useState<string>(
//     new Date(Date.now() + 86400000).toISOString().split('T')[0]
//   )
//   const [numberOfNights, setNumberOfNights] = useState(1)
//   const [totalPrice, setTotalPrice] = useState(0)
  
//   // Authentification
//   const [showAuthModal, setShowAuthModal] = useState(false)
//   const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
//   const [loginEmail, setLoginEmail] = useState('')
//   const [loginPassword, setLoginPassword] = useState('')
//   const [loginError, setLoginError] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
  
//   // Inscription
//   const [signupForm, setSignupForm] = useState({
//     username: '',
//     email: '',
//     password: '',
//     confirmPassword: '',
//     phone: '',
//     genre: 'M' as 'M' | 'F'
//   })
//   const [signupError, setSignupError] = useState('')
//   const [signupSuccess, setSignupSuccess] = useState(false)
  
//   // Paiement
//   const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile'>('card')
//   const [cardNumber, setCardNumber] = useState('')
//   const [cardExpiry, setCardExpiry] = useState('')
//   const [cardCVC, setCardCVC] = useState('')
//   const [phoneNumber, setPhoneNumber] = useState('')
//   const [isProcessing, setIsProcessing] = useState(false)
//   const [bookingId, setBookingId] = useState<number | null>(null)

//   const steps = [
//     { num: 1, label: 'Détails', key: 'details' as Step },
//     { num: 2, label: 'Connexion', key: 'auth' as Step },
//     { num: 3, label: 'Paiement', key: 'payment' as Step },
//     { num: 4, label: 'Confirmation', key: 'success' as Step }
//   ]

//   const getStepStatus = (stepKey: Step) => {
//     if (step === 'success') return 'completed'
//     if (step === stepKey) return 'active'
    
//     const stepOrder = steps.map(s => s.key)
//     const currentIndex = stepOrder.indexOf(step)
//     const stepIndex = stepOrder.indexOf(stepKey)
    
//     if (stepIndex < currentIndex) return 'completed'
//     return 'inactive'
//   }

//   // 🆕 Calculer le prix total quand les dates ou la chambre changent
//   useEffect(() => {
//     if (checkInDate && checkOutDate && room) {
//       const checkIn = new Date(checkInDate + 'T12:00:00')
//       const checkOut = new Date(checkOutDate + 'T12:00:00')
//       const diffTime = checkOut.getTime() - checkIn.getTime()
//       const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
//       const nights = Math.max(1, diffDays)
//       setNumberOfNights(nights)
      
//       const pricePerNight = room.details?.[0]?.price || 0
//       setTotalPrice(pricePerNight * nights)
//     }
//   }, [checkInDate, checkOutDate, room])

//   useEffect(() => {
//     if (roomId) {
//       fetchRoom()
//     } else {
//       setError('Aucune chambre spécifiée')
//       setLoading(false)
//     }
//   }, [roomId])

//   useEffect(() => {
//     if (user && roomId) {
//       checkExistingBooking()
//       if (step === 'auth') {
//         setStep('payment')
//       }
//     }
//   }, [user, roomId])

//   const fetchRoom = async () => {
//     try {
//       const { data, error: roomError } = await supabase
//         .from('rooms')
//         .select('*, details:room_details(*)')
//         .eq('id', roomId)
//         .single()

//       if (roomError || !data) {
//         setError('Chambre introuvable')
//         setLoading(false)
//         return
//       }

//       if (data.statut !== 'libre') {
//         setError('Cette chambre n\'est plus disponible')
//         setLoading(false)
//         return
//       }

//       setRoom(data)
//     } catch (error) {
//       setError('Erreur lors du chargement')
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Vérifier si l'utilisateur a déjà réservé cette chambre
//   const checkExistingBooking = async () => {
//     if (!user || !roomId) return

//     try {
//       const { data, error } = await supabase
//         .from('bookings')
//         .select('*, rooms:room_id(room_number)')
//         .eq('client_id', user.id)
//         .eq('room_id', roomId)
//         .order('created_at', { ascending: false })
//         .limit(1)
//         .maybeSingle()

//       if (data) {
//         setAlreadyBooked(true)
//         setExistingBooking(data)
//         // Si la réservation est encore pending ou confirmed, bloquer
//         if (data.status === 'pending' || data.status === 'confirmed') {
//           setError('')
//         }
//       }
//     } catch (error) {
//       console.error('Erreur vérification réservation:', error)
//     }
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
//       // Vérifier si déjà réservé après connexion
//       await checkExistingBooking()
//       if (!alreadyBooked) {
//         setStep('payment')
//       }
//       showToast('Connecté avec succès', 'success')
//     } else {
//       setLoginError(result.error || 'Erreur de connexion')
//     }
//   }

//   const handleSignup = async () => {
//     setSignupError('')
    
//     if (!signupForm.username || !signupForm.email || !signupForm.password) {
//       setSignupError('Veuillez remplir tous les champs obligatoires')
//       return
//     }

//     if (signupForm.password.length < 6) {
//       setSignupError('Le mot de passe doit contenir au moins 6 caractères')
//       return
//     }

//     if (signupForm.password !== signupForm.confirmPassword) {
//       setSignupError('Les mots de passe ne correspondent pas')
//       return
//     }

//     const { data: existingUser } = await supabase
//       .from('users')
//       .select('id')
//       .eq('email', signupForm.email.toLowerCase().trim())
//       .single()

//     if (existingUser) {
//       setSignupError('Cet email est déjà utilisé')
//       return
//     }

//     const { error } = await supabase
//       .from('users')
//       .insert([{
//         username: signupForm.username,
//         email: signupForm.email.toLowerCase().trim(),
//         password: signupForm.password,
//         telephone: signupForm.phone,
//         genre: signupForm.genre,
//         role: 'client',
//         first_login: false
//       }])

//     if (error) {
//       setSignupError('Erreur lors de la création du compte')
//       return
//     }

//     const result = await login(signupForm.email.toLowerCase().trim(), signupForm.password)
    
//     if (result.success) {
//       setShowAuthModal(false)
//       setStep('payment')
//       showToast('Compte créé avec succès !', 'success')
//     }
//   }

//   const handlePayment = async () => {
//     if (!room || !user) return
    
//     // Validation des dates
//     if (!checkInDate || !checkOutDate) {
//       showToast('Veuillez sélectionner les dates du séjour', 'warning')
//       return
//     }
    
//     if (new Date(checkOutDate) <= new Date(checkInDate)) {
//       showToast('La date de départ doit être après la date d\'arrivée', 'warning')
//       return
//     }
    
//     // Double vérification avant paiement
//     if (alreadyBooked) {
//       showToast('Vous avez déjà réservé cette chambre', 'warning')
//       return
//     }

//     setIsProcessing(true)

//     // Simulation de traitement de paiement
//     await new Promise(resolve => setTimeout(resolve, 2000))

//     try {
//       // 1. Créer la réservation avec les dates et le prix total
//       const { data: booking, error } = await supabase
//         .from('bookings')
//         .insert([{
//           room_id: room.id,
//           client_id: user.id,
//           amount: totalPrice,
//           status: 'pending',
//           payment_method: paymentMethod,
//           payment_status: 'paid',
//           checkin_date: checkInDate,
//           checkout_date: checkOutDate,
//           created_at: new Date().toISOString()
//         }])
//         .select()
//         .single()

//       if (error) throw error

//       // 2. Changer le statut de la chambre à "reservee"
//       const { error: roomError } = await supabase
//         .from('rooms')
//         .update({ 
//           statut: 'reservee'
//         })
//         .eq('id', room.id)

//       if (roomError) {
//         console.error('Erreur lors du changement de statut:', roomError)
//       }

//       setBookingId(booking.id)
//       setAlreadyBooked(true)
//       setExistingBooking(booking)
//       setStep('success')
      
//     } catch (error: any) {
//       showToast(error.message || 'Erreur lors du paiement', 'error')
//     } finally {
//       setIsProcessing(false)
//     }
//   }

//   const formatCardNumber = (value: string) => {
//     const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
//     const matches = v.match(/\d{4,16}/g)
//     const match = matches && matches[0] || ''
//     const parts = []
//     for (let i = 0; i < match.length; i += 4) {
//       parts.push(match.substring(i, i + 4))
//     }
//     return parts.length ? parts.join(' ') : value
//   }

//   const getTypeLabel = (type: string) => {
//     const types: Record<string, string> = {
//       standard: 'Standard',
//       deluxe: 'Deluxe',
//       suite: 'Suite',
//       familiale: 'Familiale'
//     }
//     return types[type] || type
//   }

//   const getStatusLabel = (status: string) => {
//     const labels: Record<string, string> = {
//       pending: 'En attente',
//       confirmed: 'Confirmée',
//       rejected: 'Refusée'
//     }
//     return labels[status] || status
//   }

//   const formatDateOnly = (dateString: string | null) => {
//     if (!dateString) return 'N/A'
//     return new Date(dateString + 'T12:00:00').toLocaleDateString('fr-FR', {
//       day: '2-digit',
//       month: '2-digit',
//       year: 'numeric'
//     })
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-white flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
//           <p className="text-gray-400 text-sm">Chargement...</p>
//         </div>
//       </div>
//     )
//   }

//   if (error) {
//     return (
//       <div className="min-h-screen bg-white flex items-center justify-center">
//         <div className="text-center max-w-md">
//           <span className="text-4xl mb-4 block">🏨</span>
//           <p className="text-gray-500 text-sm mb-4">{error}</p>
//           <button
//             onClick={() => router.push('/client/chambre')}
//             className="inline-flex items-center gap-2 text-sm text-gray-900 hover:text-gray-600"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             Retour aux chambres
//           </button>
//         </div>
//       </div>
//     )
//   }

//   if (!room) return null

//   // Si déjà réservé, afficher un message au lieu du formulaire
//   if (alreadyBooked && existingBooking && step !== 'success') {
//     return (
//       <div className="min-h-screen bg-white">
//         <div className="max-w-2xl mx-auto px-6 py-8">
//           {/* Logo + Titre */}
//           <div className="mb-8">
//             <div className="flex items-center gap-3">
//               <img src='/logoicon.png' className='w-32' alt="Logo" />
//               <div>
//                 <h1 className="text-xl font-medium text-gray-900">Réservation</h1>
//                 <p className="text-xs text-gray-400 mt-0.5">
//                   Chambre {room.room_number} · {getTypeLabel(room.details?.[0]?.type || 'standard')}
//                 </p>
//               </div>
//             </div>
//           </div>

//           <div className="border border-amber-200 bg-amber-50 rounded-lg p-6 mb-6">
//             <div className="flex items-start gap-3">
//               <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
//               <div>
//                 <p className="text-sm font-medium text-amber-800 mb-2">
//                   Vous avez déjà une réservation pour cette chambre
//                 </p>
//                 <div className="space-y-2 text-sm text-amber-700">
//                   <p>
//                     <span className="text-amber-600">Statut :</span>{' '}
//                     <span className="font-medium">{getStatusLabel(existingBooking.status)}</span>
//                   </p>
//                   <p>
//                     <span className="text-amber-600">N° Réservation :</span>{' '}
//                     <span className="font-mono">#{String(existingBooking.id).padStart(6, '0')}</span>
//                   </p>
//                   <p>
//                     <span className="text-amber-600">Montant :</span>{' '}
//                     <span className="font-medium">{existingBooking.amount}$</span>
//                   </p>
//                   <p>
//                     <span className="text-amber-600">Date :</span>{' '}
//                     {new Date(existingBooking.created_at).toLocaleDateString('fr-FR', {
//                       day: 'numeric',
//                       month: 'long',
//                       year: 'numeric',
//                       hour: '2-digit',
//                       minute: '2-digit'
//                     })}
//                   </p>
//                   {existingBooking.checkin_date && (
//                     <p>
//                       <span className="text-amber-600">Séjour :</span>{' '}
//                       {formatDateOnly(existingBooking.checkin_date)} → {formatDateOnly(existingBooking.checkout_date)}
//                     </p>
//                   )}
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="flex gap-3">
//             <button
//               onClick={() => router.push('/client/chambre')}
//               className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
//               type="button"
//             >
//               Voir les chambres
//             </button>
//             <button
//               onClick={() => router.push('/client//bookings')}
//               className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
//               type="button"
//             >
//               Mes réservations
//             </button>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//      <Suspense fallback={<div>Chargement...</div>}>


//     <div className="min-h-screen bg-white">
//       <div className="max-w-2xl mx-auto px-6 py-8">
//         {/* Logo + Titre */}
//         <div className="mb-8">
//           <div className="flex items-center gap-3">
//             <img src='/logoicon.png' className='w-32' alt="Logo" />
//             <div>
//               <h1 className="text-xl font-medium text-gray-900">Réservation</h1>
//               <p className="text-xs text-gray-400 mt-0.5">
//                 Chambre {room.room_number} · {getTypeLabel(room.details?.[0]?.type || 'standard')}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Étapes */}
//         <div className="flex items-center gap-2 mb-8">
//           {steps.map((s, i) => {
//             const status = getStepStatus(s.key)
//             return (
//               <div key={s.num} className="flex items-center gap-2 flex-1">
//                 <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
//                   status === 'completed'
//                     ? 'bg-gray-900 text-white'
//                     : status === 'active'
//                     ? 'bg-gray-900 text-white'
//                     : 'bg-gray-100 text-gray-400'
//                 }`}>
//                   {status === 'completed' ? <Check className="h-3.5 w-3.5" /> : s.num}
//                 </div>
//                 <span className={`text-xs hidden sm:block ${
//                   status === 'active' || status === 'completed'
//                     ? 'text-gray-900 font-medium'
//                     : 'text-gray-400'
//                 }`}>
//                   {s.label}
//                 </span>
//                 {i < 3 && (
//                   <div className={`flex-1 h-0.5 transition-colors ${
//                     status === 'completed' ? 'bg-gray-900' : 'bg-gray-200'
//                   }`} />
//                 )}
//               </div>
//             )
//           })}
//         </div>

//         {/* ÉTAPE 1 : Détails de la chambre */}
//         {step === 'details' && (
//           <>
//             {room.details?.[0]?.images?.[0] && (
//               <div className="mb-6 rounded-lg overflow-hidden bg-gray-50">
//                 <img
//                   src={room.details[0].images[0]}
//                   alt={`Chambre ${room.room_number}`}
//                   className="w-full h-48 object-cover"
//                 />
//               </div>
//             )}

//             <div className="mb-6">
//               <p className="text-xs text-gray-400 mb-3">INFORMATIONS</p>
//               <div className="flex gap-8">
//                 <div>
//                   <p className="text-2xl font-light text-gray-900">{room.details?.[0]?.capacity || 1}</p>
//                   <p className="text-xs text-gray-400">Personnes</p>
//                 </div>
//                 {room.details?.[0]?.size && (
//                   <div>
//                     <p className="text-2xl font-light text-gray-900">{room.details[0].size} m²</p>
//                     <p className="text-xs text-gray-400">Surface</p>
//                   </div>
//                 )}
//                 {room.details?.[0]?.floor && (
//                   <div>
//                     <p className="text-2xl font-light text-gray-900">{room.details[0].floor}</p>
//                     <p className="text-xs text-gray-400">Étage</p>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {room.details?.[0]?.description && (
//               <div className="mb-6">
//                 <p className="text-xs text-gray-400 mb-3">DESCRIPTION</p>
//                 <p className="text-sm text-gray-500 leading-relaxed">{room.details[0].description}</p>
//               </div>
//             )}

//             {/* 🆕 SÉLECTION DES DATES */}
//             <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
//               <div className="flex items-center gap-2 mb-4">
//                 <Calendar className="h-5 w-5 text-blue-600" />
//                 <h3 className="font-semibold text-blue-900">Dates du séjour</h3>
//               </div>
              
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-xs font-medium text-blue-700 mb-1">
//                     Arrivée
//                   </label>
//                   <input
//                     type="date"
//                     value={checkInDate}
//                     onChange={(e) => {
//                       setCheckInDate(e.target.value)
//                       // Si la date de départ est avant ou égale à la nouvelle date d'arrivée
//                       if (e.target.value >= checkOutDate) {
//                         const nextDay = new Date(e.target.value + 'T12:00:00')
//                         nextDay.setDate(nextDay.getDate() + 1)
//                         setCheckOutDate(nextDay.toISOString().split('T')[0])
//                       }
//                     }}
//                     className="w-full px-3 py-2.5 border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
//                     min={new Date().toISOString().split('T')[0]}
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-medium text-blue-700 mb-1">
//                     Départ
//                   </label>
//                   <input
//                     type="date"
//                     value={checkOutDate}
//                     onChange={(e) => setCheckOutDate(e.target.value)}
//                     className="w-full px-3 py-2.5 border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
//                     min={new Date(new Date(checkInDate + 'T12:00:00').getTime() + 86400000).toISOString().split('T')[0]}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* 🆕 RÉSUMÉ DU PRIX */}
//             <div className="mb-8">
//               <p className="text-xs text-gray-400 mb-3">TARIF</p>
//               <div className="border border-gray-100 rounded-lg p-4">
//                 <div className="flex justify-between mb-2">
//                   <span className="text-sm text-gray-500">
//                     {numberOfNights} nuit{numberOfNights > 1 ? 's' : ''} × {room.details?.[0]?.price || 0}$
//                   </span>
//                   <span className="text-sm text-gray-900">
//                     {numberOfNights * (room.details?.[0]?.price || 0)}$
//                   </span>
//                 </div>
//                 <div className="flex justify-between mb-2">
//                   <span className="text-sm text-gray-500">Frais de service</span>
//                   <span className="text-sm text-emerald-500">Offert</span>
//                 </div>
//                 <div className="border-t pt-3 mt-2 flex justify-between">
//                   <span className="text-sm font-medium text-gray-900">Total</span>
//                   <span className="text-lg font-semibold text-gray-900">{totalPrice}$</span>
//                 </div>
//                 {numberOfNights > 1 && (
//                   <p className="text-xs text-gray-400 mt-2">
//                     Du {formatDateOnly(checkInDate)} au {formatDateOnly(checkOutDate)}
//                   </p>
//                 )}
//               </div>
//             </div>

//             <div className="flex gap-3">
//               <button
//                 onClick={() => router.push('/client/chambre')}
//                 className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
//                 type="button"
//               >
//                 Annuler
//               </button>
//               <button
//                 onClick={() => {
//                   if (user) {
//                     if (alreadyBooked) {
//                       showToast('Vous avez déjà réservé cette chambre', 'warning')
//                     } else {
//                       setStep('payment')
//                     }
//                   } else {
//                     setStep('auth')
//                     setShowAuthModal(true)
//                   }
//                 }}
//                 className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
//                 type="button"
//               >
//                 {user ? 'Payer maintenant' : 'Se connecter pour réserver'}
//               </button>
//             </div>
//           </>
//         )}

//         {/* ÉTAPE 2 : Authentification */}
//         {step === 'auth' && !user && (
//           <div className="border border-gray-100 rounded-lg p-6">
//             <p className="text-xs text-gray-400 mb-4">CONNEXION REQUISE</p>
//             <p className="text-sm text-gray-500 mb-6">
//               Connectez-vous ou créez un compte pour finaliser votre réservation.
//             </p>

//             {!showAuthModal ? (
//               <div className="flex gap-3">
//                 <button
//                   onClick={() => { setAuthMode('login'); setShowAuthModal(true) }}
//                   className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
//                   type="button"
//                 >
//                   Se connecter
//                 </button>
//                 <button
//                   onClick={() => { setAuthMode('signup'); setShowAuthModal(true) }}
//                   className="flex-1 py-3 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
//                   type="button"
//                 >
//                   Créer un compte
//                 </button>
//               </div>
//             ) : (
//               <div>
//                 {authMode === 'login' ? (
//                   <div>
//                     {loginError && (
//                       <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
//                         {loginError}
//                       </div>
//                     )}
//                     <div className="space-y-3">
//                       <div>
//                         <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
//                         <input
//                           type="email"
//                           value={loginEmail}
//                           onChange={(e) => setLoginEmail(e.target.value)}
//                           className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                           placeholder="votre@email.com"
//                         />
//                       </div>
//                       <div>
//                         <label className="block text-xs font-medium text-gray-500 mb-1">Mot de passe</label>
//                         <div className="relative">
//                           <input
//                             type={showPassword ? 'text' : 'password'}
//                             value={loginPassword}
//                             onChange={(e) => setLoginPassword(e.target.value)}
//                             onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
//                             className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 pr-10"
//                             placeholder="••••••••"
//                           />
//                           <button
//                             onClick={() => setShowPassword(!showPassword)}
//                             className="absolute right-3 top-1/2 -translate-y-1/2"
//                             type="button"
//                           >
//                             {showPassword ? (
//                               <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
//                               </svg>
//                             ) : (
//                               <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
//                               </svg>
//                             )}
//                           </button>
//                         </div>
//                       </div>
//                       <button
//                         onClick={handleLogin}
//                         className="w-full py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
//                         type="button"
//                       >
//                         Se connecter
//                       </button>
//                     </div>
//                     <p className="text-center text-xs text-gray-500 mt-4">
//                       Pas encore de compte ?{' '}
//                       <button
//                         onClick={() => { setAuthMode('signup'); setLoginError('') }}
//                         className="text-gray-900 underline font-medium"
//                         type="button"
//                       >
//                         S'inscrire
//                       </button>
//                     </p>
//                   </div>
//                 ) : (
//                   <div>
//                     {signupSuccess ? (
//                       <div className="text-center py-6">
//                         <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                           <Check className="h-6 w-6 text-emerald-600" />
//                         </div>
//                         <p className="text-sm font-medium text-gray-900">Compte créé !</p>
//                         <p className="text-xs text-gray-500">Redirection...</p>
//                       </div>
//                     ) : (
//                       <>
//                         {signupError && (
//                           <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
//                             {signupError}
//                           </div>
//                         )}
//                         <div className="space-y-3">
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Nom complet *</label>
//                             <input
//                               type="text"
//                               value={signupForm.username}
//                               onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
//                               className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                               placeholder="Jean Dupont"
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Email *</label>
//                             <input
//                               type="email"
//                               value={signupForm.email}
//                               onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
//                               className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                               placeholder="jean@email.com"
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Téléphone</label>
//                             <input
//                               type="tel"
//                               value={signupForm.phone}
//                               onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
//                               className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                               placeholder="+243 123 456 789"
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Genre</label>
//                             <div className="flex gap-2">
//                               <button
//                                 onClick={() => setSignupForm({ ...signupForm, genre: 'M' })}
//                                 className={`flex-1 py-2 text-xs rounded border ${
//                                   signupForm.genre === 'M' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
//                                 }`}
//                                 type="button"
//                               >
//                                 Homme
//                               </button>
//                               <button
//                                 onClick={() => setSignupForm({ ...signupForm, genre: 'F' })}
//                                 className={`flex-1 py-2 text-xs rounded border ${
//                                   signupForm.genre === 'F' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
//                                 }`}
//                                 type="button"
//                               >
//                                 Femme
//                               </button>
//                             </div>
//                           </div>
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Mot de passe *</label>
//                             <input
//                               type="password"
//                               value={signupForm.password}
//                               onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
//                               className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                               placeholder="Minimum 6 caractères"
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-xs font-medium text-gray-500 mb-1">Confirmer le mot de passe *</label>
//                             <input
//                               type="password"
//                               value={signupForm.confirmPassword}
//                               onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
//                               className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
//                               placeholder="Répétez le mot de passe"
//                             />
//                           </div>
//                           <button
//                             onClick={handleSignup}
//                             className="w-full py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
//                             type="button"
//                           >
//                             Créer mon compte
//                           </button>
//                         </div>
//                         <p className="text-center text-xs text-gray-500 mt-4">
//                           Déjà un compte ?{' '}
//                           <button
//                             onClick={() => { setAuthMode('login'); setSignupError('') }}
//                             className="text-gray-900 underline font-medium"
//                             type="button"
//                           >
//                             Se connecter
//                           </button>
//                         </p>
//                       </>
//                     )}
//                   </div>
//                 )}
//               </div>
//             )}

//             <button
//               onClick={() => setStep('details')}
//               className="mt-4 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
//               type="button"
//             >
//               <ArrowLeft className="h-3 w-3" />
//               Retour aux détails
//             </button>
//           </div>
//         )}

//         {/* ÉTAPE 3 : Paiement */}
//         {step === 'payment' && user && !alreadyBooked && (
//           <>
//             <div className="mb-6">
//               <p className="text-xs text-gray-400 mb-4">PAIEMENT</p>
              
//               {/* 🆕 Résumé du séjour avant paiement */}
//               <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
//                 <div className="flex items-center gap-2 mb-3">
//                   <Calendar className="h-4 w-4 text-blue-600" />
//                   <span className="text-sm font-medium text-blue-900">Résumé du séjour</span>
//                 </div>
//                 <div className="space-y-2 text-sm">
//                   <div className="flex justify-between">
//                     <span className="text-blue-700">Arrivée</span>
//                     <span className="font-medium text-blue-900">{formatDateOnly(checkInDate)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-blue-700">Départ</span>
//                     <span className="font-medium text-blue-900">{formatDateOnly(checkOutDate)}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-blue-700">Durée</span>
//                     <span className="font-medium text-blue-900">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
//                   </div>
//                   <div className="border-t border-blue-200 pt-2 flex justify-between">
//                     <span className="font-medium text-blue-900">Total</span>
//                     <span className="font-bold text-blue-600 text-lg">{totalPrice}$</span>
//                   </div>
//                 </div>
//               </div>
              
//               <div className="space-y-2 mb-4">
//                 <button
//                   onClick={() => setPaymentMethod('card')}
//                   className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
//                     paymentMethod === 'card' ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
//                   }`}
//                   type="button"
//                 >
//                   <CreditCard className="h-5 w-5 text-gray-600" />
//                   <span className="text-sm font-medium">Carte bancaire</span>
//                 </button>
//                 <button
//                   onClick={() => setPaymentMethod('mobile')}
//                   className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
//                     paymentMethod === 'mobile' ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
//                   }`}
//                   type="button"
//                 >
//                   <Smartphone className="h-5 w-5 text-gray-600" />
//                   <span className="text-sm font-medium">Mobile Money</span>
//                 </button>
//               </div>

//               {paymentMethod === 'card' && (
//                 <div className="space-y-3 mb-4">
//                   <input
//                     type="text"
//                     value={cardNumber}
//                     onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
//                     placeholder="1234 5678 9012 3456"
//                     maxLength={19}
//                     className="w-full px-3 py-2.5 text-sm border rounded-lg"
//                   />
//                   <div className="grid grid-cols-2 gap-3">
//                     <input
//                       type="text"
//                       value={cardExpiry}
//                       onChange={(e) => {
//                         let val = e.target.value.replace(/[^0-9]/g, '')
//                         if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4)
//                         setCardExpiry(val.slice(0, 5))
//                       }}
//                       placeholder="MM/AA"
//                       maxLength={5}
//                       className="px-3 py-2.5 text-sm border rounded-lg"
//                     />
//                     <input
//                       type="text"
//                       value={cardCVC}
//                       onChange={(e) => setCardCVC(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
//                       placeholder="CVC"
//                       maxLength={3}
//                       className="px-3 py-2.5 text-sm border rounded-lg"
//                     />
//                   </div>
//                 </div>
//               )}

//               {paymentMethod === 'mobile' && (
//                 <div className="mb-4">
//                   <input
//                     type="tel"
//                     value={phoneNumber}
//                     onChange={(e) => setPhoneNumber(e.target.value)}
//                     placeholder="+243 123 456 789"
//                     className="w-full px-3 py-2.5 text-sm border rounded-lg"
//                   />
//                 </div>
//               )}

//               <div className="border border-gray-100 rounded-lg p-4 mb-4">
//                 <div className="flex justify-between mb-2">
//                   <span className="text-xs text-gray-500">Chambre {room.room_number}</span>
//                   <span className="text-xs text-gray-900">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
//                 </div>
//                 <div className="border-t pt-2 flex justify-between">
//                   <span className="text-sm font-medium">Total</span>
//                   <span className="text-lg font-semibold">{totalPrice}$</span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setStep('details')}
//                 className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
//                 type="button"
//               >
//                 Retour
//               </button>
//               <button
//                 onClick={handlePayment}
//                 disabled={isProcessing}
//                 className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
//                 type="button"
//               >
//                 {isProcessing ? (
//                   <><Loader2 className="h-4 w-4 animate-spin" /> Traitement...</>
//                 ) : (
//                   <><Check className="h-4 w-4" /> Payer {totalPrice}$</>
//                 )}
//               </button>
//             </div>
//           </>
//         )}

//         {/* ÉTAPE 4 : Succès */}
//         {step === 'success' && (
//           <div className="border border-gray-100 rounded-lg p-8 text-center">
//             <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
//               <Check className="h-8 w-8 text-emerald-500" />
//             </div>
            
//             <h2 className="text-lg font-medium text-gray-900 mb-2">Réservation confirmée !</h2>
//             <p className="text-sm text-gray-500 mb-6">
//               Votre réservation a été enregistrée avec succès
//             </p>

//             <div className="border border-gray-100 rounded-lg p-4 mb-6 text-left space-y-2">
//               {bookingId && (
//                 <div className="flex justify-between">
//                   <span className="text-xs text-gray-500">N° Réservation</span>
//                   <span className="text-sm font-mono font-medium">#{String(bookingId).padStart(6, '0')}</span>
//                 </div>
//               )}
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Chambre</span>
//                 <span className="text-sm font-medium">{room.room_number}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Type</span>
//                 <span className="text-sm">{getTypeLabel(room.details?.[0]?.type || 'standard')}</span>
//               </div>
//               {/* 🆕 Dates du séjour */}
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Arrivée</span>
//                 <span className="text-sm">{formatDateOnly(checkInDate)}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Départ</span>
//                 <span className="text-sm">{formatDateOnly(checkOutDate)}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Durée</span>
//                 <span className="text-sm">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Montant</span>
//                 <span className="text-sm font-semibold">{totalPrice}$</span>
//               </div>
//               <div className="flex justify-between">
//                 <span className="text-xs text-gray-500">Statut</span>
//                 <span className="text-xs text-emerald-500 font-medium">Payé</span>
//               </div>
//             </div>

//             <div className="flex gap-3">
//               <button
//                 onClick={() => router.push('/client/mes-reservations')}
//                 className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
//                 type="button"
//               >
//                 Voir mes réservations
//               </button>
//               <button
//                 onClick={() => router.push('/client/chambre')}
//                 className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
//                 type="button"
//               >
//                 Autres chambres
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//      </Suspense>
//   )
// }

// app/client/reservation/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { Suspense } from 'react'

import { showToast } from '@/components/ui/Toast'
import {
  ArrowLeft, Check, CreditCard, Smartphone, 
  Loader2, X, AlertTriangle, Calendar, Key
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

type Step = 'details' | 'auth' | 'payment' | 'success'

// 🆕 Fonction pour générer une clé numérique simple
function generateDigitalKey(bookingId: number, roomNumber: string): string {
  const seed = `${bookingId}-${roomNumber}-${Date.now()}`
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  
  // Générer 6 chiffres basés sur le hash
  const digits: number[] = []
  let currentHash = Math.abs(hash)
  for (let i = 0; i < 6; i++) {
    digits.push(currentHash % 10)
    currentHash = Math.floor(currentHash / 10)
    if (currentHash === 0) currentHash = Math.abs(hash) + i
  }
  
  return digits.join('')
}

export default function ReservationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, login } = useAuth()
  
  const roomId = searchParams.get('room')
  const roomNumber = searchParams.get('number')

  const [room, setRoom] = useState<Room | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [alreadyBooked, setAlreadyBooked] = useState(false)
  const [existingBooking, setExistingBooking] = useState<any>(null)
  
  const [step, setStep] = useState<Step>('details')
  
  // 🆕 Gestion des dates et prix
  const [checkInDate, setCheckInDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  )
  const [checkOutDate, setCheckOutDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  )
  const [numberOfNights, setNumberOfNights] = useState(1)
  const [totalPrice, setTotalPrice] = useState(0)
  
  // 🆕 Clé numérique
  const [digitalKey, setDigitalKey] = useState<string>('')
  
  // Authentification
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  // Inscription
  const [signupForm, setSignupForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    genre: 'M' as 'M' | 'F'
  })
  const [signupError, setSignupError] = useState('')
  const [signupSuccess, setSignupSuccess] = useState(false)
  
  // Paiement
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mobile'>('card')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCVC, setCardCVC] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [bookingId, setBookingId] = useState<number | null>(null)

  const steps = [
    { num: 1, label: 'Détails', key: 'details' as Step },
    { num: 2, label: 'Connexion', key: 'auth' as Step },
    { num: 3, label: 'Paiement', key: 'payment' as Step },
    { num: 4, label: 'Confirmation', key: 'success' as Step }
  ]

  const getStepStatus = (stepKey: Step) => {
    if (step === 'success') return 'completed'
    if (step === stepKey) return 'active'
    
    const stepOrder = steps.map(s => s.key)
    const currentIndex = stepOrder.indexOf(step)
    const stepIndex = stepOrder.indexOf(stepKey)
    
    if (stepIndex < currentIndex) return 'completed'
    return 'inactive'
  }

  // Calculer le prix total
  useEffect(() => {
    if (checkInDate && checkOutDate && room) {
      const checkIn = new Date(checkInDate + 'T12:00:00')
      const checkOut = new Date(checkOutDate + 'T12:00:00')
      const diffTime = checkOut.getTime() - checkIn.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      const nights = Math.max(1, diffDays)
      setNumberOfNights(nights)
      
      const pricePerNight = room.details?.[0]?.price || 0
      setTotalPrice(pricePerNight * nights)
    }
  }, [checkInDate, checkOutDate, room])

  useEffect(() => {
    if (roomId) {
      fetchRoom()
    } else {
      setError('Aucune chambre spécifiée')
      setLoading(false)
    }
  }, [roomId])

  useEffect(() => {
    if (user && roomId) {
      checkExistingBooking()
      if (step === 'auth') {
        setStep('payment')
      }
    }
  }, [user, roomId])

  const fetchRoom = async () => {
    try {
      const { data, error: roomError } = await supabase
        .from('rooms')
        .select('*, details:room_details(*)')
        .eq('id', roomId)
        .single()

      if (roomError || !data) {
        setError('Chambre introuvable')
        setLoading(false)
        return
      }

      if (data.statut !== 'libre') {
        setError('Cette chambre n\'est plus disponible')
        setLoading(false)
        return
      }

      setRoom(data)
    } catch (error) {
      setError('Erreur lors du chargement')
    } finally {
      setLoading(false)
    }
  }

  // Vérifier si l'utilisateur a déjà réservé cette chambre
  const checkExistingBooking = async () => {
    if (!user || !roomId) return

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*, rooms:room_id(room_number)')
        .eq('client_id', user.id)
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (data) {
        setAlreadyBooked(true)
        setExistingBooking(data)
        if (data.status === 'pending' || data.status === 'confirmed') {
          setError('')
        }
      }
    } catch (error) {
      console.error('Erreur vérification réservation:', error)
    }
  }

  // 🆕 Créer la clé numérique dans la base de données
  const createDigitalKey = async (bookingId: number, roomNumber: string) => {
    try {
      const keyCode = generateDigitalKey(bookingId, roomNumber)
      
      const { error } = await supabase
        .from('digital_keys')
        .insert([{
          booking_id: bookingId,
          key_code: keyCode,
          is_active: true
        }])

      if (error) {
        console.error('Erreur création clé numérique:', error)
        return null
      }

      setDigitalKey(keyCode)
      return keyCode
    } catch (error) {
      console.error('Erreur création clé numérique:', error)
      return null
    }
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
      await checkExistingBooking()
      if (!alreadyBooked) {
        setStep('payment')
      }
      showToast('Connecté avec succès', 'success')
    } else {
      setLoginError(result.error || 'Erreur de connexion')
    }
  }

  const handleSignup = async () => {
    setSignupError('')
    
    if (!signupForm.username || !signupForm.email || !signupForm.password) {
      setSignupError('Veuillez remplir tous les champs obligatoires')
      return
    }

    if (signupForm.password.length < 6) {
      setSignupError('Le mot de passe doit contenir au moins 6 caractères')
      return
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      setSignupError('Les mots de passe ne correspondent pas')
      return
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', signupForm.email.toLowerCase().trim())
      .single()

    if (existingUser) {
      setSignupError('Cet email est déjà utilisé')
      return
    }

    const { error } = await supabase
      .from('users')
      .insert([{
        username: signupForm.username,
        email: signupForm.email.toLowerCase().trim(),
        password: signupForm.password,
        telephone: signupForm.phone,
        genre: signupForm.genre,
        role: 'client',
        first_login: false
      }])

    if (error) {
      setSignupError('Erreur lors de la création du compte')
      return
    }

    const result = await login(signupForm.email.toLowerCase().trim(), signupForm.password)
    
    if (result.success) {
      setShowAuthModal(false)
      setStep('payment')
      showToast('Compte créé avec succès !', 'success')
    }
  }

  // 🆕 Paiement avec création de clé numérique
  const handlePayment = async () => {
    if (!room || !user) return
    
    if (!checkInDate || !checkOutDate) {
      showToast('Veuillez sélectionner les dates du séjour', 'warning')
      return
    }
    
    if (new Date(checkOutDate) <= new Date(checkInDate)) {
      showToast('La date de départ doit être après la date d\'arrivée', 'warning')
      return
    }
    
    if (alreadyBooked) {
      showToast('Vous avez déjà réservé cette chambre', 'warning')
      return
    }

    setIsProcessing(true)

    // Simulation de traitement de paiement
    await new Promise(resolve => setTimeout(resolve, 2000))

    try {
      // 1. Créer la réservation
      const { data: booking, error } = await supabase
        .from('bookings')
        .insert([{
          room_id: room.id,
          client_id: user.id,
          amount: totalPrice,
          status: 'pending',
          payment_method: paymentMethod,
          payment_status: 'paid',
          checkin_date: checkInDate,
          checkout_date: checkOutDate,
          created_at: new Date().toISOString()
        }])
        .select()
        .single()

      if (error) throw error

      // 2. 🆕 CRÉER LA CLÉ NUMÉRIQUE
      const keyCode = await createDigitalKey(booking.id, room.room_number)
      console.log('🔑 Clé numérique créée:', keyCode)

      // 3. Changer le statut de la chambre
      const { error: roomError } = await supabase
        .from('rooms')
        .update({ 
          statut: 'reservee'
        })
        .eq('id', room.id)

      if (roomError) {
        console.error('Erreur lors du changement de statut:', roomError)
      }

      setBookingId(booking.id)
      setAlreadyBooked(true)
      setExistingBooking(booking)
      setStep('success')
      
    } catch (error: any) {
      showToast(error.message || 'Erreur lors du paiement', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    return parts.length ? parts.join(' ') : value
  }

  const formatKeyDisplay = (key: string) => {
    if (key.length !== 6) return key
    return `${key.substring(0, 2)} ${key.substring(2, 4)} ${key.substring(4, 6)}`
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

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      rejected: 'Refusée'
    }
    return labels[status] || status
  }

  const formatDateOnly = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString + 'T12:00:00').toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Chargement...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center max-w-md">
          <span className="text-4xl mb-4 block">🏨</span>
          <p className="text-gray-500 text-sm mb-4">{error}</p>
          <button
            onClick={() => router.push('/client/chambre')}
            className="inline-flex items-center gap-2 text-sm text-gray-900 hover:text-gray-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour aux chambres
          </button>
        </div>
      </div>
    )
  }

  if (!room) return null

  // Si déjà réservé
  if (alreadyBooked && existingBooking && step !== 'success') {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-2xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <img src='/logoicon.png' className='w-32' alt="Logo" />
              <div>
                <h1 className="text-xl font-medium text-gray-900">Réservation</h1>
                <p className="text-xs text-gray-400 mt-0.5">
                  Chambre {room.room_number} · {getTypeLabel(room.details?.[0]?.type || 'standard')}
                </p>
              </div>
            </div>
          </div>

          <div className="border border-amber-200 bg-amber-50 rounded-lg p-6 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800 mb-2">
                  Vous avez déjà une réservation pour cette chambre
                </p>
                <div className="space-y-2 text-sm text-amber-700">
                  <p>
                    <span className="text-amber-600">Statut :</span>{' '}
                    <span className="font-medium">{getStatusLabel(existingBooking.status)}</span>
                  </p>
                  <p>
                    <span className="text-amber-600">N° Réservation :</span>{' '}
                    <span className="font-mono">#{String(existingBooking.id).padStart(6, '0')}</span>
                  </p>
                  <p>
                    <span className="text-amber-600">Montant :</span>{' '}
                    <span className="font-medium">{existingBooking.amount}$</span>
                  </p>
                  {existingBooking.checkin_date && (
                    <p>
                      <span className="text-amber-600">Séjour :</span>{' '}
                      {formatDateOnly(existingBooking.checkin_date)} → {formatDateOnly(existingBooking.checkout_date)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push('/client/chambre')}
              className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              type="button"
            >
              Voir les chambres
            </button>
            <button
              onClick={() => router.push('/client/bookings')}
              className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
              type="button"
            >
              Mes réservations
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <div className="min-h-screen bg-white">
        <div className="max-w-2xl mx-auto px-6 py-8">
          {/* Logo + Titre */}
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <img src='/logoicon.png' className='w-32' alt="Logo" />
              <div>
                <h1 className="text-xl font-medium text-gray-900">Réservation</h1>
                <p className="text-xs text-gray-400 mt-0.5">
                  Chambre {room.room_number} · {getTypeLabel(room.details?.[0]?.type || 'standard')}
                </p>
              </div>
            </div>
          </div>

          {/* Étapes */}
          <div className="flex items-center gap-2 mb-8">
            {steps.map((s, i) => {
              const status = getStepStatus(s.key)
              return (
                <div key={s.num} className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors ${
                    status === 'completed'
                      ? 'bg-gray-900 text-white'
                      : status === 'active'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-400'
                  }`}>
                    {status === 'completed' ? <Check className="h-3.5 w-3.5" /> : s.num}
                  </div>
                  <span className={`text-xs hidden sm:block ${
                    status === 'active' || status === 'completed'
                      ? 'text-gray-900 font-medium'
                      : 'text-gray-400'
                  }`}>
                    {s.label}
                  </span>
                  {i < 3 && (
                    <div className={`flex-1 h-0.5 transition-colors ${
                      status === 'completed' ? 'bg-gray-900' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>

          {/* ÉTAPE 1 : Détails */}
          {step === 'details' && (
            <>
              {room.details?.[0]?.images?.[0] && (
                <div className="mb-6 rounded-lg overflow-hidden bg-gray-50">
                  <img
                    src={room.details[0].images[0]}
                    alt={`Chambre ${room.room_number}`}
                    className="w-full h-48 object-cover"
                  />
                </div>
              )}

              <div className="mb-6">
                <p className="text-xs text-gray-400 mb-3">INFORMATIONS</p>
                <div className="flex gap-8">
                  <div>
                    <p className="text-2xl font-light text-gray-900">{room.details?.[0]?.capacity || 1}</p>
                    <p className="text-xs text-gray-400">Personnes</p>
                  </div>
                  {room.details?.[0]?.size && (
                    <div>
                      <p className="text-2xl font-light text-gray-900">{room.details[0].size} m²</p>
                      <p className="text-xs text-gray-400">Surface</p>
                    </div>
                  )}
                  {room.details?.[0]?.floor && (
                    <div>
                      <p className="text-2xl font-light text-gray-900">{room.details[0].floor}</p>
                      <p className="text-xs text-gray-400">Étage</p>
                    </div>
                  )}
                </div>
              </div>

              {room.details?.[0]?.description && (
                <div className="mb-6">
                  <p className="text-xs text-gray-400 mb-3">DESCRIPTION</p>
                  <p className="text-sm text-gray-500 leading-relaxed">{room.details[0].description}</p>
                </div>
              )}

              {/* Sélection des dates */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold text-blue-900">Dates du séjour</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-blue-700 mb-1">Arrivée</label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => {
                        setCheckInDate(e.target.value)
                        if (e.target.value >= checkOutDate) {
                          const nextDay = new Date(e.target.value + 'T12:00:00')
                          nextDay.setDate(nextDay.getDate() + 1)
                          setCheckOutDate(nextDay.toISOString().split('T')[0])
                        }
                      }}
                      className="w-full px-3 py-2.5 border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-blue-700 mb-1">Départ</label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full px-3 py-2.5 border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      min={new Date(new Date(checkInDate + 'T12:00:00').getTime() + 86400000).toISOString().split('T')[0]}
                    />
                  </div>
                </div>
              </div>

              {/* Résumé du prix */}
              <div className="mb-8">
                <p className="text-xs text-gray-400 mb-3">TARIF</p>
                <div className="border border-gray-100 rounded-lg p-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-500">
                      {numberOfNights} nuit{numberOfNights > 1 ? 's' : ''} × {room.details?.[0]?.price || 0}$
                    </span>
                    <span className="text-sm text-gray-900">
                      {numberOfNights * (room.details?.[0]?.price || 0)}$
                    </span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-500">Frais de service</span>
                    <span className="text-sm text-emerald-500">Offert</span>
                  </div>
                  <div className="border-t pt-3 mt-2 flex justify-between">
                    <span className="text-sm font-medium text-gray-900">Total</span>
                    <span className="text-lg font-semibold text-gray-900">{totalPrice}$</span>
                  </div>
                  {numberOfNights > 1 && (
                    <p className="text-xs text-gray-400 mt-2">
                      Du {formatDateOnly(checkInDate)} au {formatDateOnly(checkOutDate)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push('/client/chambre')}
                  className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  type="button"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    if (user) {
                      if (alreadyBooked) {
                        showToast('Vous avez déjà réservé cette chambre', 'warning')
                      } else {
                        setStep('payment')
                      }
                    } else {
                      setStep('auth')
                      setShowAuthModal(true)
                    }
                  }}
                  className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                  type="button"
                >
                  {user ? 'Payer maintenant' : 'Se connecter pour réserver'}
                </button>
              </div>
            </>
          )}

          {/* ÉTAPE 2 : Auth */}
          {step === 'auth' && !user && (
            <div className="border border-gray-100 rounded-lg p-6">
              <p className="text-xs text-gray-400 mb-4">CONNEXION REQUISE</p>
              <p className="text-sm text-gray-500 mb-6">
                Connectez-vous ou créez un compte pour finaliser votre réservation.
              </p>

              {!showAuthModal ? (
                <div className="flex gap-3">
                  <button
                    onClick={() => { setAuthMode('login'); setShowAuthModal(true) }}
                    className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                    type="button"
                  >
                    Se connecter
                  </button>
                  <button
                    onClick={() => { setAuthMode('signup'); setShowAuthModal(true) }}
                    className="flex-1 py-3 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
                    type="button"
                  >
                    Créer un compte
                  </button>
                </div>
              ) : (
                <div>
                  {authMode === 'login' ? (
                    <div>
                      {loginError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                          {loginError}
                        </div>
                      )}
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
                          <input
                            type="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                            placeholder="votre@email.com"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Mot de passe</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                              className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 pr-10"
                              placeholder="••••••••"
                            />
                            <button
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                              type="button"
                            >
                              {showPassword ? (
                                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                </svg>
                              ) : (
                                <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              )}
                            </button>
                          </div>
                        </div>
                        <button
                          onClick={handleLogin}
                          className="w-full py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                          type="button"
                        >
                          Se connecter
                        </button>
                      </div>
                      <p className="text-center text-xs text-gray-500 mt-4">
                        Pas encore de compte ?{' '}
                        <button
                          onClick={() => { setAuthMode('signup'); setLoginError('') }}
                          className="text-gray-900 underline font-medium"
                          type="button"
                        >
                          S'inscrire
                        </button>
                      </p>
                    </div>
                  ) : (
                    <div>
                      {signupSuccess ? (
                        <div className="text-center py-6">
                          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <Check className="h-6 w-6 text-emerald-600" />
                          </div>
                          <p className="text-sm font-medium text-gray-900">Compte créé !</p>
                          <p className="text-xs text-gray-500">Redirection...</p>
                        </div>
                      ) : (
                        <>
                          {signupError && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                              {signupError}
                            </div>
                          )}
                          <div className="space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Nom complet *</label>
                              <input
                                type="text"
                                value={signupForm.username}
                                onChange={(e) => setSignupForm({ ...signupForm, username: e.target.value })}
                                className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                                placeholder="Jean Dupont"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Email *</label>
                              <input
                                type="email"
                                value={signupForm.email}
                                onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                                className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                                placeholder="jean@email.com"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Téléphone</label>
                              <input
                                type="tel"
                                value={signupForm.phone}
                                onChange={(e) => setSignupForm({ ...signupForm, phone: e.target.value })}
                                className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                                placeholder="+243 123 456 789"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Genre</label>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setSignupForm({ ...signupForm, genre: 'M' })}
                                  className={`flex-1 py-2 text-xs rounded border ${
                                    signupForm.genre === 'M' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                                  }`}
                                  type="button"
                                >
                                  Homme
                                </button>
                                <button
                                  onClick={() => setSignupForm({ ...signupForm, genre: 'F' })}
                                  className={`flex-1 py-2 text-xs rounded border ${
                                    signupForm.genre === 'F' ? 'bg-gray-900 text-white border-gray-900' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                                  }`}
                                  type="button"
                                >
                                  Femme
                                </button>
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Mot de passe *</label>
                              <input
                                type="password"
                                value={signupForm.password}
                                onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                                className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                                placeholder="Minimum 6 caractères"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-500 mb-1">Confirmer le mot de passe *</label>
                              <input
                                type="password"
                                value={signupForm.confirmPassword}
                                onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                                className="w-full px-3 py-2.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
                                placeholder="Répétez le mot de passe"
                              />
                            </div>
                            <button
                              onClick={handleSignup}
                              className="w-full py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                              type="button"
                            >
                              Créer mon compte
                            </button>
                          </div>
                          <p className="text-center text-xs text-gray-500 mt-4">
                            Déjà un compte ?{' '}
                            <button
                              onClick={() => { setAuthMode('login'); setSignupError('') }}
                              className="text-gray-900 underline font-medium"
                              type="button"
                            >
                              Se connecter
                            </button>
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={() => setStep('details')}
                className="mt-4 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
                type="button"
              >
                <ArrowLeft className="h-3 w-3" />
                Retour aux détails
              </button>
            </div>
          )}

          {/* ÉTAPE 3 : Paiement */}
          {step === 'payment' && user && !alreadyBooked && (
            <>
              <div className="mb-6">
                <p className="text-xs text-gray-400 mb-4">PAIEMENT</p>
                
                <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Résumé du séjour</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Arrivée</span>
                      <span className="font-medium text-blue-900">{formatDateOnly(checkInDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Départ</span>
                      <span className="font-medium text-blue-900">{formatDateOnly(checkOutDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">Durée</span>
                      <span className="font-medium text-blue-900">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
                    </div>
                    <div className="border-t border-blue-200 pt-2 flex justify-between">
                      <span className="font-medium text-blue-900">Total</span>
                      <span className="font-bold text-blue-600 text-lg">{totalPrice}$</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4">
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
                      paymentMethod === 'card' ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
                    }`}
                    type="button"
                  >
                    <CreditCard className="h-5 w-5 text-gray-600" />
                    <span className="text-sm font-medium">Carte bancaire</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod('mobile')}
                    className={`w-full p-4 border rounded-lg flex items-center gap-3 ${
                      paymentMethod === 'mobile' ? 'border-gray-900 bg-gray-50' : 'border-gray-200'
                    }`}
                    type="button"
                  >
                    <Smartphone className="h-5 w-5 text-gray-600" />
                    <span className="text-sm font-medium">Mobile Money</span>
                  </button>
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-3 mb-4">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      className="w-full px-3 py-2.5 text-sm border rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => {
                          let val = e.target.value.replace(/[^0-9]/g, '')
                          if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4)
                          setCardExpiry(val.slice(0, 5))
                        }}
                        placeholder="MM/AA"
                        maxLength={5}
                        className="px-3 py-2.5 text-sm border rounded-lg"
                      />
                      <input
                        type="text"
                        value={cardCVC}
                        onChange={(e) => setCardCVC(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
                        placeholder="CVC"
                        maxLength={3}
                        className="px-3 py-2.5 text-sm border rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'mobile' && (
                  <div className="mb-4">
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+243 123 456 789"
                      className="w-full px-3 py-2.5 text-sm border rounded-lg"
                    />
                  </div>
                )}

                <div className="border border-gray-100 rounded-lg p-4 mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-gray-500">Chambre {room.room_number}</span>
                    <span className="text-xs text-gray-900">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="text-sm font-medium">Total</span>
                    <span className="text-lg font-semibold">{totalPrice}$</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('details')}
                  className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
                  type="button"
                >
                  Retour
                </button>
                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 disabled:opacity-50 flex items-center justify-center gap-2"
                  type="button"
                >
                  {isProcessing ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Traitement...</>
                  ) : (
                    <><Check className="h-4 w-4" /> Payer {totalPrice}$</>
                  )}
                </button>
              </div>
            </>
          )}

          {/* ÉTAPE 4 : Succès avec clé numérique */}
          {step === 'success' && (
            <div className="border border-gray-100 rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="h-8 w-8 text-emerald-500" />
              </div>
              
              <h2 className="text-lg font-medium text-gray-900 mb-2">Réservation confirmée !</h2>
              <p className="text-sm text-gray-500 mb-6">
                Votre réservation a été enregistrée avec succès
              </p>

              {/* 🆕 CLÉ NUMÉRIQUE */}
              {digitalKey && (
                <div className="mb-6 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Key className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-semibold text-blue-900 uppercase tracking-wider">
                      Votre Clé Numérique
                    </span>
                  </div>
                  
                  <div className="bg-white rounded-xl p-4 mb-3 border-2 border-blue-300 shadow-lg">
                    <div className="flex items-center justify-center gap-3">
                      {formatKeyDisplay(digitalKey).split('').map((char, index) => (
                        char === ' ' ? (
                          <div key={index} className="w-2 h-2 rounded-full bg-blue-300 mx-1" />
                        ) : (
                          <span 
                            key={index} 
                            className="text-3xl font-bold text-blue-600 font-mono"
                          >
                            {char}
                          </span>
                        )
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-xs text-blue-600 font-medium">
                      🚪 Chambre {room.room_number}
                    </span>
                  </div>
                  
                  <p className="text-xs text-blue-500 mt-2">
                    Cette clé sera disponible dans votre espace client
                  </p>
                </div>
              )}

              <div className="border border-gray-100 rounded-lg p-4 mb-6 text-left space-y-2">
                {bookingId && (
                  <div className="flex justify-between">
                    <span className="text-xs text-gray-500">N° Réservation</span>
                    <span className="text-sm font-mono font-medium">#{String(bookingId).padStart(6, '0')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Chambre</span>
                  <span className="text-sm font-medium">{room.room_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Type</span>
                  <span className="text-sm">{getTypeLabel(room.details?.[0]?.type || 'standard')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Arrivée</span>
                  <span className="text-sm">{formatDateOnly(checkInDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Départ</span>
                  <span className="text-sm">{formatDateOnly(checkOutDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Durée</span>
                  <span className="text-sm">{numberOfNights} nuit{numberOfNights > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Montant</span>
                  <span className="text-sm font-semibold">{totalPrice}$</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-500">Statut</span>
                  <span className="text-xs text-emerald-500 font-medium">Payé</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => router.push('/client/mes-reservations')}
                  className="flex-1 py-3 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
                  type="button"
                >
                  Voir mes réservations
                </button>
                <button
                  onClick={() => router.push('/client/chambre')}
                  className="flex-1 py-3 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800"
                  type="button"
                >
                  Autres chambres
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Suspense>
  )
}