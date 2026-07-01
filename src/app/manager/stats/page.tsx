// // app/dashboard/manager/stats/page.tsx
// 'use client'

// import { useState, useEffect } from 'react'
// import { supabase } from '@/lib/supabase'
// import { showToast } from '@/components/ui/Toast'
// import {
//   TrendingUp, TrendingDown, Users, Bed, Calendar,
//   DollarSign, ChevronRight, Clock, CheckCircle,
//   XCircle, AlertCircle, ArrowUp, ArrowDown,
//   Download, Filter, Eye
// } from 'lucide-react'
// import {
//   LineChart, Line, BarChart, Bar, PieChart, Pie,
//   Cell, XAxis, YAxis, CartesianGrid, Tooltip,
//   Legend, ResponsiveContainer, AreaChart, Area
// } from 'recharts'

// type DashboardStats = {
//   totalRooms: number
//   occupiedRooms: number
//   freeRooms: number
//   reservedRooms: number
//   occupancyRate: number
//   totalClients: number
//   totalRevenue: number
//   averagePrice: number
//   monthlyRevenue: number
//   monthlyGrowth: number
//   totalBookings: number
//   pendingBookings: number
//   cancelledBookings: number
//   completedBookings: number
// }

// type BookingTrend = {
//   month: string
//   bookings: number
//   revenue: number
// }

// type RoomTypeDistribution = {
//   name: string
//   value: number
//   color: string
// }

// type RecentActivity = {
//   id: number
//   type: 'checkin' | 'checkout' | 'booking' | 'payment'
//   clientName: string
//   roomNumber: string
//   amount: number
//   timestamp: string
//   status: 'success' | 'pending' | 'cancelled'
// }

// type MonthlyRevenue = {
//   month: string
//   revenue: number
//   bookings: number
//   occupancy: number
// }

// const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

// export default function StatsPage() {
//   const [loading, setLoading] = useState(true)
//   const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month')
//   const [stats, setStats] = useState<DashboardStats | null>(null)
//   const [bookingTrends, setBookingTrends] = useState<BookingTrend[]>([])
//   const [roomDistribution, setRoomDistribution] = useState<RoomTypeDistribution[]>([])
//   const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
//   const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([])
//   const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'bookings' | 'occupancy'>('revenue')

//   useEffect(() => {
//     fetchDashboardData()
//   }, [period])

//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true)

//       // Fetch rooms
//       const { data: rooms } = await supabase
//         .from('rooms')
//         .select('statut, details:room_details(price)')

//       // Fetch bookings
//       const { data: bookings } = await supabase
//         .from('bookings')
//         .select('*')
//         .order('created_at', { ascending: false })

//       // Fetch clients
//       const { data: clients } = await supabase
//         .from('users')
//         .select('id')
//         .eq('role', 'client')

//       // Calcul des statistiques
//       const totalRooms = rooms?.length || 0
//       const occupiedRooms = rooms?.filter(r => r.statut === 'occupee').length || 0
//       const freeRooms = rooms?.filter(r => r.statut === 'libre').length || 0
//       const reservedRooms = rooms?.filter(r => r.statut === 'reservee').length || 0
//       const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0

//       // Revenus
//       const paidBookings = bookings?.filter(b => b.payment_status === 'paid') || []
//       const totalRevenue = paidBookings.reduce((sum, b) => sum + (b.amount || 0), 0)

//       // Prix moyen
//       const avgPrice = rooms?.reduce((sum, r) => sum + (r.details?.[0]?.price || 0), 0) / totalRooms || 0

//       // Statistiques des réservations
//       const confirmedBookings = bookings?.filter(b => b.status === 'confirmed') || []
//       const pendingBookings = bookings?.filter(b => b.status === 'pending') || []
//       const cancelledBookings = bookings?.filter(b => b.status === 'cancelled') || []
//       const completedBookings = bookings?.filter(b => b.status === 'completed') || []

//       setStats({
//         totalRooms,
//         occupiedRooms,
//         freeRooms,
//         reservedRooms,
//         occupancyRate,
//         totalClients: clients?.length || 0,
//         totalRevenue,
//         averagePrice: avgPrice,
//         monthlyRevenue: totalRevenue,
//         monthlyGrowth: 12.5,
//         totalBookings: bookings?.length || 0,
//         pendingBookings: pendingBookings.length,
//         cancelledBookings: cancelledBookings.length,
//         completedBookings: completedBookings.length
//       })

//       // Tendances des réservations (12 derniers mois)
//       const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
//       const trends: BookingTrend[] = []
//       const now = new Date()
      
//       for (let i = 11; i >= 0; i--) {
//         const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
//         const monthStr = `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`
        
//         const monthBookings = bookings?.filter(b => {
//           const date = new Date(b.created_at)
//           return date.getMonth() === d.getMonth() && date.getFullYear() === d.getFullYear()
//         }) || []
        
//         const monthRevenue = monthBookings
//           .filter(b => b.payment_status === 'paid')
//           .reduce((sum, b) => sum + (b.amount || 0), 0)
        
//         trends.push({
//           month: monthNames[d.getMonth()],
//           bookings: monthBookings.length,
//           revenue: monthRevenue
//         })
//       }
//       setBookingTrends(trends)

//       // Distribution par type de chambre
//       const roomTypes = ['standard', 'deluxe', 'suite', 'familiale']
//       const distribution = roomTypes.map((type, index) => {
//         const count = rooms?.filter(r => r.details?.[0]?.type === type).length || 0
//         return {
//           name: type.charAt(0).toUpperCase() + type.slice(1),
//           value: count,
//           color: COLORS[index % COLORS.length]
//         }
//       }).filter(d => d.value > 0)
//       setRoomDistribution(distribution)

//       // Revenus mensuels
//       const monthlyData: MonthlyRevenue[] = trends.map((t, i) => ({
//         month: t.month,
//         revenue: t.revenue,
//         bookings: t.bookings,
//         occupancy: 65 + Math.random() * 25 // Simulation pour l'exemple
//       }))
//       setMonthlyRevenue(monthlyData)

//       // Activités récentes
//       const activities: RecentActivity[] = bookings?.slice(0, 8).map(b => ({
//         id: b.id,
//         type: ['checkin', 'checkout', 'booking', 'payment'][Math.floor(Math.random() * 4)] as any,
//         clientName: 'Client ' + (b.client_id || 'N/A'),
//         roomNumber: '101',
//         amount: b.amount || 0,
//         timestamp: b.created_at,
//         status: b.status === 'confirmed' ? 'success' : 
//                 b.status === 'pending' ? 'pending' : 'cancelled'
//       })) || []
//       setRecentActivities(activities)

//     } catch (error) {
//       console.error('Erreur:', error)
//       showToast('Erreur lors du chargement des données', 'error')
//     } finally {
//       setLoading(false)
//     }
//   }

//   const formatCurrency = (amount: number) => {
//     return new Intl.NumberFormat('fr-FR', {
//       style: 'currency',
//       currency: 'USD',
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0
//     }).format(amount)
//   }

//   const getStatusIcon = (status: string) => {
//     switch(status) {
//       case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
//       case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />
//       case 'cancelled': return <XCircle className="h-4 w-4 text-red-500" />
//       default: return <AlertCircle className="h-4 w-4 text-gray-500" />
//     }
//   }

//   const getActivityLabel = (type: string) => {
//     const labels = {
//       checkin: 'Check-in',
//       checkout: 'Check-out',
//       booking: 'Réservation',
//       payment: 'Paiement'
//     }
//     return labels[type as keyof typeof labels] || type
//   }

//   if (loading) {
//     return (
//       <div className="p-8 flex items-center justify-center min-h-[400px]">
//         <div className="text-center">
//           <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
//           <p className="text-gray-500 text-sm">Chargement des statistiques...</p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="p-6 max-w-7xl mx-auto">
//       {/* Header */}
//       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
//         <div>
//           <h1 className="text-2xl font-semibold text-gray-900">Statistiques</h1>
//           <p className="text-sm text-gray-500 mt-1">Aperçu des performances de l'hôtel</p>
//         </div>
//         <div className="flex items-center gap-3">
//           <select
//             value={period}
//             onChange={(e) => setPeriod(e.target.value as any)}
//             className="px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
//           >
//             <option value="today">Aujourd'hui</option>
//             <option value="week">Cette semaine</option>
//             <option value="month">Ce mois</option>
//             <option value="year">Cette année</option>
//           </select>
//           <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
//             <Download className="h-5 w-5" />
//           </button>
//         </div>
//       </div>

//       {/* KPI Cards */}
//       <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-gray-900">{stats?.totalRooms}</p>
//           <div className="flex items-center gap-1 mt-1">
//             <Bed className="h-3.5 w-3.5 text-gray-400" />
//             <p className="text-xs text-gray-500">Total chambres</p>
//           </div>
//         </div>
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-green-600">{stats?.occupiedRooms}</p>
//           <div className="flex items-center gap-1 mt-1">
//             <TrendingUp className="h-3.5 w-3.5 text-green-500" />
//             <p className="text-xs text-gray-500">Occupées</p>
//           </div>
//         </div>
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-blue-600">{stats?.freeRooms}</p>
//           <div className="flex items-center gap-1 mt-1">
//             <Bed className="h-3.5 w-3.5 text-blue-500" />
//             <p className="text-xs text-gray-500">Libres</p>
//           </div>
//         </div>
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-yellow-600">{stats?.reservedRooms}</p>
//           <div className="flex items-center gap-1 mt-1">
//             <Calendar className="h-3.5 w-3.5 text-yellow-500" />
//             <p className="text-xs text-gray-500">Réservées</p>
//           </div>
//         </div>
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-purple-600">
//             {stats?.occupancyRate.toFixed(0)}%
//           </p>
//           <div className="flex items-center gap-1 mt-1">
//             <Users className="h-3.5 w-3.5 text-purple-500" />
//             <p className="text-xs text-gray-500">Taux d'occupation</p>
//           </div>
//         </div>
//         <div className="bg-white border rounded-xl p-4">
//           <p className="text-2xl font-semibold text-indigo-600">
//             {formatCurrency(stats?.totalRevenue || 0)}
//           </p>
//           <div className="flex items-center gap-1 mt-1">
//             <DollarSign className="h-3.5 w-3.5 text-indigo-500" />
//             <p className="text-xs text-gray-500">Revenus</p>
//           </div>
//         </div>
//       </div>

//       {/* Charts Row */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
//         {/* Revenue & Bookings Chart */}
//         <div className="bg-white border rounded-xl p-6">
//           <div className="flex items-center justify-between mb-4">
//             <h3 className="font-medium text-gray-900">Revenus & Réservations</h3>
//             <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
//               <button
//                 onClick={() => setSelectedMetric('revenue')}
//                 className={`px-3 py-1 text-xs rounded-lg transition-colors ${
//                   selectedMetric === 'revenue' 
//                     ? 'bg-white shadow-sm text-gray-900' 
//                     : 'text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 Revenus
//               </button>
//               <button
//                 onClick={() => setSelectedMetric('bookings')}
//                 className={`px-3 py-1 text-xs rounded-lg transition-colors ${
//                   selectedMetric === 'bookings' 
//                     ? 'bg-white shadow-sm text-gray-900' 
//                     : 'text-gray-500 hover:text-gray-700'
//                 }`}
//               >
//                 Réservations
//               </button>
//             </div>
//           </div>
//           <div className="h-64">
//             <ResponsiveContainer width="100%" height="100%">
//               <AreaChart data={monthlyRevenue}>
//                 <defs>
//                   <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
//                     <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
//                   </linearGradient>
//                   <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
//                     <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
//                     <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
//                   </linearGradient>
//                 </defs>
//                 <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
//                 <XAxis dataKey="month" tick={{ fontSize: 12 }} />
//                 <YAxis tick={{ fontSize: 12 }} />
//                 <Tooltip />
//                 {selectedMetric === 'revenue' ? (
//                   <Area 
//                     type="monotone" 
//                     dataKey="revenue" 
//                     stroke="#3B82F6" 
//                     fill="url(#revenueGradient)"
//                     name="Revenus"
//                   />
//                 ) : (
//                   <Area 
//                     type="monotone" 
//                     dataKey="bookings" 
//                     stroke="#10B981" 
//                     fill="url(#bookingsGradient)"
//                     name="Réservations"
//                   />
//                 )}
//               </AreaChart>
//             </ResponsiveContainer>
//           </div>
//         </div>

//         {/* Room Distribution Pie Chart */}
//         <div className="bg-white border rounded-xl p-6">
//           <h3 className="font-medium text-gray-900 mb-4">Distribution des chambres</h3>
//           <div className="h-64 flex items-center justify-center">
//             {roomDistribution.length > 0 ? (
//               <ResponsiveContainer width="100%" height="100%">
//                 <PieChart>
//                   <Pie
//                     data={roomDistribution}
//                     cx="50%"
//                     cy="50%"
//                     innerRadius={60}
//                     outerRadius={80}
//                     paddingAngle={4}
//                     dataKey="value"
//                   >
//                     {roomDistribution.map((entry, index) => (
//                       <Cell key={`cell-${index}`} fill={entry.color} />
//                     ))}
//                   </Pie>
//                   <Tooltip />
//                   <Legend />
//                 </PieChart>
//               </ResponsiveContainer>
//             ) : (
//               <p className="text-gray-400 text-sm">Aucune donnée disponible</p>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Recent Activities & Additional Stats */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         {/* Recent Activities */}
//         <div className="lg:col-span-2 bg-white border rounded-xl p-6">
//           <div className="flex items-center justify-between mb-4">
//             <h3 className="font-medium text-gray-900">Activités récentes</h3>
//             <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
//               Voir tout <ChevronRight className="h-4 w-4" />
//             </button>
//           </div>
//           <div className="space-y-4">
//             {recentActivities.length > 0 ? (
//               recentActivities.map((activity) => (
//                 <div key={activity.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
//                   <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
//                     {getStatusIcon(activity.status)}
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <div className="flex items-center gap-2">
//                       <span className="text-sm font-medium text-gray-900">{activity.clientName}</span>
//                       <span className="text-xs text-gray-500">• {getActivityLabel(activity.type)}</span>
//                     </div>
//                     <div className="flex items-center gap-2 text-xs text-gray-500">
//                       <span>Chambre {activity.roomNumber}</span>
//                       <span>•</span>
//                       <span>{formatCurrency(activity.amount)}</span>
//                       <span>•</span>
//                       <span>{new Date(activity.timestamp).toLocaleDateString('fr-FR')}</span>
//                     </div>
//                   </div>
//                   <span className={`text-xs px-2 py-1 rounded-full ${
//                     activity.status === 'success' ? 'bg-green-100 text-green-700' :
//                     activity.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
//                     'bg-red-100 text-red-700'
//                   }`}>
//                     {activity.status === 'success' ? 'Confirmé' :
//                      activity.status === 'pending' ? 'En attente' : 'Annulé'}
//                   </span>
//                 </div>
//               ))
//             ) : (
//               <p className="text-center text-gray-400 py-8">Aucune activité récente</p>
//             )}
//           </div>
//         </div>

//         {/* Quick Stats */}
//         <div className="bg-white border rounded-xl p-6">
//           <h3 className="font-medium text-gray-900 mb-4">Aperçu rapide</h3>
//           <div className="space-y-4">
//             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <Users className="h-4 w-4 text-gray-400" />
//                 <span className="text-sm text-gray-600">Total clients</span>
//               </div>
//               <span className="font-medium text-gray-900">{stats?.totalClients}</span>
//             </div>
//             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <DollarSign className="h-4 w-4 text-gray-400" />
//                 <span className="text-sm text-gray-600">Prix moyen</span>
//               </div>
//               <span className="font-medium text-gray-900">{formatCurrency(stats?.averagePrice || 0)}</span>
//             </div>
//             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <CheckCircle className="h-4 w-4 text-green-400" />
//                 <span className="text-sm text-gray-600">Réservations confirmées</span>
//               </div>
//               <span className="font-medium text-gray-900">{stats?.totalBookings}</span>
//             </div>
//             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <Clock className="h-4 w-4 text-yellow-400" />
//                 <span className="text-sm text-gray-600">En attente</span>
//               </div>
//               <span className="font-medium text-gray-900">{stats?.pendingBookings}</span>
//             </div>
//             <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
//               <div className="flex items-center gap-2">
//                 <TrendingUp className="h-4 w-4 text-blue-400" />
//                 <span className="text-sm text-gray-600">Croissance mensuelle</span>
//               </div>
//               <span className="font-medium text-green-600">+{stats?.monthlyGrowth.toFixed(1)}%</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }


// app/dashboard/manager/stats/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { showToast } from '@/components/ui/Toast'
import {
  TrendingUp, TrendingDown, Users, Bed, Calendar,
  DollarSign, ChevronRight, Clock, CheckCircle,
  XCircle, AlertCircle, ArrowUp, ArrowDown,
  Download, Filter, Eye
} from 'lucide-react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts'

type DashboardStats = {
  totalRooms: number
  occupiedRooms: number
  freeRooms: number
  reservedRooms: number
  occupancyRate: number
  totalClients: number
  totalRevenue: number
  averagePrice: number
  monthlyRevenue: number
  monthlyGrowth: number
  totalBookings: number
  pendingBookings: number
  cancelledBookings: number
  completedBookings: number
}

type BookingTrend = {
  month: string
  bookings: number
  revenue: number
}

type RoomTypeDistribution = {
  name: string
  value: number
  color: string
}

type RecentActivity = {
  id: number
  type: 'checkin' | 'checkout' | 'booking' | 'payment'
  clientName: string
  roomNumber: string
  amount: number
  timestamp: string
  status: 'success' | 'pending' | 'cancelled'
}

type MonthlyRevenue = {
  month: string
  revenue: number
  bookings: number
  occupancy: number
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function StatsPage() {
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'year'>('month')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [bookingTrends, setBookingTrends] = useState<BookingTrend[]>([])
  const [roomDistribution, setRoomDistribution] = useState<RoomTypeDistribution[]>([])
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([])
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'bookings' | 'occupancy'>('revenue')

  useEffect(() => {
    fetchDashboardData()
  }, [period])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch rooms
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select('statut, details:room_details(price, type)')

      if (roomsError) throw roomsError

      // Fetch bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false })

      if (bookingsError) throw bookingsError

      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from('users')
        .select('id')
        .eq('role', 'client')

      if (clientsError) throw clientsError

      // ✅ CORRECTION: Utiliser des tableaux vides si les données sont null/undefined
      const rooms = roomsData || []
      const bookings = bookingsData || []
      const clients = clientsData || []

      // Calcul des statistiques
      const totalRooms = rooms.length
      const occupiedRooms = rooms.filter(r => r.statut === 'occupee').length
      const freeRooms = rooms.filter(r => r.statut === 'libre').length
      const reservedRooms = rooms.filter(r => r.statut === 'reservee').length
      const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0

      // Revenus
      const paidBookings = bookings.filter(b => b.payment_status === 'paid')
      const totalRevenue = paidBookings.reduce((sum, b) => sum + (b.amount || 0), 0)

      // ✅ CORRECTION: Prix moyen avec gestion des cas undefined
      let avgPrice = 0
      if (rooms.length > 0) {
        const totalPrice = rooms.reduce((sum, r) => {
          const price = r.details?.[0]?.price || 0
          return sum + price
        }, 0)
        avgPrice = totalPrice / rooms.length
      }

      // Statistiques des réservations
      const confirmedBookings = bookings.filter(b => b.status === 'confirmed')
      const pendingBookings = bookings.filter(b => b.status === 'pending')
      const cancelledBookings = bookings.filter(b => b.status === 'cancelled')
      const completedBookings = bookings.filter(b => b.status === 'completed')

      setStats({
        totalRooms,
        occupiedRooms,
        freeRooms,
        reservedRooms,
        occupancyRate,
        totalClients: clients.length,
        totalRevenue,
        averagePrice: avgPrice,
        monthlyRevenue: totalRevenue,
        monthlyGrowth: 12.5,
        totalBookings: bookings.length,
        pendingBookings: pendingBookings.length,
        cancelledBookings: cancelledBookings.length,
        completedBookings: completedBookings.length
      })

      // Tendances des réservations (12 derniers mois)
      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
      const trends: BookingTrend[] = []
      const now = new Date()
      
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthStr = `${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`
        
        const monthBookings = bookings.filter(b => {
          const date = new Date(b.created_at)
          return date.getMonth() === d.getMonth() && date.getFullYear() === d.getFullYear()
        })
        
        const monthRevenue = monthBookings
          .filter(b => b.payment_status === 'paid')
          .reduce((sum, b) => sum + (b.amount || 0), 0)
        
        trends.push({
          month: monthNames[d.getMonth()],
          bookings: monthBookings.length,
          revenue: monthRevenue
        })
      }
      setBookingTrends(trends)

      // ✅ CORRECTION: Distribution par type de chambre avec vérification
      const roomTypes = ['standard', 'deluxe', 'suite', 'familiale']
      const distribution: RoomTypeDistribution[] = []
      
      roomTypes.forEach((type, index) => {
        // Filtrer les chambres qui ont des détails et dont le type correspond
        const count = rooms.filter(r => {
          const roomDetail = r.details?.[0]
          return roomDetail && roomDetail.type === type
        }).length
        
        if (count > 0) {
          distribution.push({
            name: type.charAt(0).toUpperCase() + type.slice(1),
            value: count,
            color: COLORS[index % COLORS.length]
          })
        }
      })
      setRoomDistribution(distribution)

      // Revenus mensuels
      const monthlyData: MonthlyRevenue[] = trends.map((t, i) => ({
        month: t.month,
        revenue: t.revenue,
        bookings: t.bookings,
        occupancy: 65 + Math.random() * 25 // Simulation pour l'exemple
      }))
      setMonthlyRevenue(monthlyData)

      // Activités récentes
      const activityTypes: ('checkin' | 'checkout' | 'booking' | 'payment')[] = 
        ['checkin', 'checkout', 'booking', 'payment']
      
      const activities: RecentActivity[] = bookings.slice(0, 8).map((b) => ({
        id: b.id,
        type: activityTypes[Math.floor(Math.random() * activityTypes.length)],
        clientName: 'Client ' + (b.client_id || 'N/A'),
        roomNumber: '101',
        amount: b.amount || 0,
        timestamp: b.created_at,
        status: b.status === 'confirmed' ? 'success' : 
                b.status === 'pending' ? 'pending' : 'cancelled'
      }))
      setRecentActivities(activities)

    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement des données', 'error')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />
      case 'cancelled': return <XCircle className="h-4 w-4 text-red-500" />
      default: return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getActivityLabel = (type: string) => {
    const labels = {
      checkin: 'Check-in',
      checkout: 'Check-out',
      booking: 'Réservation',
      payment: 'Paiement'
    }
    return labels[type as keyof typeof labels] || type
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Chargement des statistiques...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Statistiques</h1>
          <p className="text-sm text-gray-500 mt-1">Aperçu des performances de l'hôtel</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
            className="px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
          >
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="year">Cette année</option>
          </select>
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Download className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-gray-900">{stats?.totalRooms || 0}</p>
          <div className="flex items-center gap-1 mt-1">
            <Bed className="h-3.5 w-3.5 text-gray-400" />
            <p className="text-xs text-gray-500">Total chambres</p>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-green-600">{stats?.occupiedRooms || 0}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="h-3.5 w-3.5 text-green-500" />
            <p className="text-xs text-gray-500">Occupées</p>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-blue-600">{stats?.freeRooms || 0}</p>
          <div className="flex items-center gap-1 mt-1">
            <Bed className="h-3.5 w-3.5 text-blue-500" />
            <p className="text-xs text-gray-500">Libres</p>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-yellow-600">{stats?.reservedRooms || 0}</p>
          <div className="flex items-center gap-1 mt-1">
            <Calendar className="h-3.5 w-3.5 text-yellow-500" />
            <p className="text-xs text-gray-500">Réservées</p>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-purple-600">
            {stats?.occupancyRate.toFixed(0) || 0}%
          </p>
          <div className="flex items-center gap-1 mt-1">
            <Users className="h-3.5 w-3.5 text-purple-500" />
            <p className="text-xs text-gray-500">Taux d'occupation</p>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <p className="text-2xl font-semibold text-indigo-600">
            {formatCurrency(stats?.totalRevenue || 0)}
          </p>
          <div className="flex items-center gap-1 mt-1">
            <DollarSign className="h-3.5 w-3.5 text-indigo-500" />
            <p className="text-xs text-gray-500">Revenus</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue & Bookings Chart */}
        <div className="bg-white border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900">Revenus & Réservations</h3>
            <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
              <button
                onClick={() => setSelectedMetric('revenue')}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                  selectedMetric === 'revenue' 
                    ? 'bg-white shadow-sm text-gray-900' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Revenus
              </button>
              <button
                onClick={() => setSelectedMetric('bookings')}
                className={`px-3 py-1 text-xs rounded-lg transition-colors ${
                  selectedMetric === 'bookings' 
                    ? 'bg-white shadow-sm text-gray-900' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                Réservations
              </button>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                {selectedMetric === 'revenue' ? (
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#3B82F6" 
                    fill="url(#revenueGradient)"
                    name="Revenus"
                  />
                ) : (
                  <Area 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke="#10B981" 
                    fill="url(#bookingsGradient)"
                    name="Réservations"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Distribution Pie Chart */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-4">Distribution des chambres</h3>
          <div className="h-64 flex items-center justify-center">
            {roomDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roomDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {roomDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400 text-sm">Aucune donnée disponible</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activities & Additional Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-gray-900">Activités récentes</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Voir tout <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-4">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                    {getStatusIcon(activity.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-900">{activity.clientName}</span>
                      <span className="text-xs text-gray-500">• {getActivityLabel(activity.type)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>Chambre {activity.roomNumber}</span>
                      <span>•</span>
                      <span>{formatCurrency(activity.amount)}</span>
                      <span>•</span>
                      <span>{new Date(activity.timestamp).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    activity.status === 'success' ? 'bg-green-100 text-green-700' :
                    activity.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {activity.status === 'success' ? 'Confirmé' :
                     activity.status === 'pending' ? 'En attente' : 'Annulé'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-400 py-8">Aucune activité récente</p>
            )}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-4">Aperçu rapide</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">Total clients</span>
              </div>
              <span className="font-medium text-gray-900">{stats?.totalClients || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-600">Prix moyen</span>
              </div>
              <span className="font-medium text-gray-900">{formatCurrency(stats?.averagePrice || 0)}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-400" />
                <span className="text-sm text-gray-600">Réservations confirmées</span>
              </div>
              <span className="font-medium text-gray-900">{stats?.totalBookings || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-400" />
                <span className="text-sm text-gray-600">En attente</span>
              </div>
              <span className="font-medium text-gray-900">{stats?.pendingBookings || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-400" />
                <span className="text-sm text-gray-600">Croissance mensuelle</span>
              </div>
              <span className="font-medium text-green-600">+{stats?.monthlyGrowth.toFixed(1) || 0}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}