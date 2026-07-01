// app/dashboard/manager/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'
import { 
  DoorOpen, Users, Calendar, DollarSign, TrendingUp,
  Clock, CheckCircle, AlertCircle, ChevronRight,
  Building2, BedDouble, UserCheck, UserX,
  ArrowUpRight, ArrowDownRight, BarChart3
} from 'lucide-react'

type DashboardStats = {
  totalRooms: number
  availableRooms: number
  occupiedRooms: number
  reservedRooms: number
  maintenanceRooms: number
  totalClients: number
  activeClients: number
  todayCheckins: number
  todayCheckouts: number
  pendingPayments: number
  totalRevenue: number
  thisMonthRevenue: number
  todayRevenue: number
  occupancyRate: number
  averageStay: number
}

type RecentActivity = {
  id: number
  type: 'checkin' | 'checkout' | 'booking' | 'maintenance'
  message: string
  room_number: string
  client_name?: string
  amount?: number
  created_at: string
}

type RevenueData = {
  month: string
  revenue: number
}

export default function ManagerDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    reservedRooms: 0,
    maintenanceRooms: 0,
    totalClients: 0,
    activeClients: 0,
    todayCheckins: 0,
    todayCheckouts: 0,
    pendingPayments: 0,
    totalRevenue: 0,
    thisMonthRevenue: 0,
    todayRevenue: 0,
    occupancyRate: 0,
    averageStay: 0
  })
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [revenueData, setRevenueData] = useState<RevenueData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Récupérer les chambres
      const { data: rooms } = await supabase
        .from('rooms')
        .select('*')

      // Récupérer les clients
      const { data: clients } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'client')

      // Récupérer les réservations du mois
      const today = new Date()
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      
      const { data: bookings } = await supabase
        .from('bookings')
        .select('*')
        .gte('created_at', startOfMonth.toISOString())
        .order('created_at', { ascending: false })

      // Récupérer les check-ins du jour
      const { data: todayCheckins } = await supabase
        .from('rooms')
        .select('*')
        .eq('statut', 'occupee')
        .gte('checkin_time', startOfDay.toISOString())

      // Statistiques
      const roomsData = rooms || []
      const clientsData = clients || []
      const bookingsData = bookings || []

      const totalRooms = roomsData.length
      const availableRooms = roomsData.filter(r => r.statut === 'libre').length
      const occupiedRooms = roomsData.filter(r => r.statut === 'occupee').length
      const reservedRooms = roomsData.filter(r => r.statut === 'reservee').length
      const maintenanceRooms = roomsData.filter(r => r.statut === 'maintenance').length

      const totalClients = clientsData.length
      const activeClients = roomsData.filter(r => r.statut === 'occupee').length

      const todayRevenue = bookingsData
        .filter(b => b.created_at && new Date(b.created_at) >= startOfDay)
        .reduce((sum, b) => sum + (b.amount || 0), 0)

      const thisMonthRevenue = bookingsData
        .reduce((sum, b) => sum + (b.amount || 0), 0)

      const totalRevenue = bookingsData
        .reduce((sum, b) => sum + (b.amount || 0), 0)

      const occupancyRate = totalRooms > 0 
        ? Math.round((occupiedRooms / totalRooms) * 100) 
        : 0

      setStats({
        totalRooms,
        availableRooms,
        occupiedRooms,
        reservedRooms,
        maintenanceRooms,
        totalClients,
        activeClients,
        todayCheckins: todayCheckins?.length || 0,
        todayCheckouts: 0,
        pendingPayments: bookingsData.filter(b => b.payment_status === 'pending').length,
        totalRevenue,
        thisMonthRevenue,
        todayRevenue,
        occupancyRate,
        averageStay: 2
      })

      // Activités récentes
      const activities: RecentActivity[] = bookingsData.slice(0, 5).map(b => ({
        id: b.id,
        type: b.status === 'confirmed' ? 'checkin' : 'booking',
        message: b.status === 'confirmed' ? 'Check-in effectué' : 'Réservation confirmée',
        room_number: `Chambre ${b.room_id}`,
        amount: b.amount,
        created_at: b.created_at
      }))

      setRecentActivities(activities)

      // Données de revenus (6 derniers mois)
      const months = []
      for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1)
        const monthStr = date.toLocaleDateString('fr-FR', { month: 'short' })
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
        
        const monthRevenue = bookingsData
          .filter(b => {
            const bookingDate = new Date(b.created_at)
            return bookingDate >= monthStart && bookingDate <= monthEnd
          })
          .reduce((sum, b) => sum + (b.amount || 0), 0)

        months.push({
          month: monthStr,
          revenue: monthRevenue
        })
      }

      setRevenueData(months)

    } catch (error) {
      console.error('Erreur dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Chargement du tableau de bord...</p>
      </div>
    </div>
  )

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
          <BarChart3 className="h-7 w-7" />
          Tableau de bord
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Bienvenue, {user?.username || 'Manager'} 👋
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <DoorOpen className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              {stats.occupancyRate}% occupation
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalRooms}</p>
          <p className="text-sm text-gray-500">Total chambres</p>
          <div className="flex gap-2 mt-2 text-xs text-gray-500">
            <span className="text-green-600">{stats.availableRooms} libres</span>
            <span>•</span>
            <span className="text-red-600">{stats.occupiedRooms} occupées</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Users className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              +{stats.activeClients} actifs
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalClients}</p>
          <p className="text-sm text-gray-500">Total clients</p>
        </div>

        <div className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <DollarSign className="h-5 w-5 text-purple-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              Ce mois
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(stats.thisMonthRevenue)}
          </p>
          <p className="text-sm text-gray-500">Revenus du mois</p>
        </div>

        <div className="bg-white rounded-xl border p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Calendar className="h-5 w-5 text-orange-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
              Aujourd'hui
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(stats.todayRevenue)}
          </p>
          <p className="text-sm text-gray-500">Revenus du jour</p>
        </div>
      </div>

      {/* Graphique des revenus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-xl border p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Revenus des 6 derniers mois</h3>
          <div className="flex items-end gap-3 h-48">
            {revenueData.map((data, index) => {
              const maxRevenue = Math.max(...revenueData.map(d => d.revenue), 1)
              const height = (data.revenue / maxRevenue) * 100
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    {formatCurrency(data.revenue)}
                  </span>
                  <div className="w-full bg-blue-100 rounded-t-lg relative" style={{ height: `${height}%` }}>
                    <div 
                      className="absolute bottom-0 w-full bg-blue-500 rounded-t-lg transition-all hover:bg-blue-600"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">{data.month}</span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Répartition des chambres</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Occupées</span>
                <span className="font-medium">{stats.occupiedRooms}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full" 
                  style={{ width: `${stats.totalRooms > 0 ? (stats.occupiedRooms / stats.totalRooms) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Réservées</span>
                <span className="font-medium">{stats.reservedRooms}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full" 
                  style={{ width: `${stats.totalRooms > 0 ? (stats.reservedRooms / stats.totalRooms) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Libres</span>
                <span className="font-medium">{stats.availableRooms}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${stats.totalRooms > 0 ? (stats.availableRooms / stats.totalRooms) * 100 : 0}%` }}
                />
              </div>
            </div>
            {stats.maintenanceRooms > 0 && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Maintenance</span>
                  <span className="font-medium">{stats.maintenanceRooms}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div 
                    className="bg-gray-500 h-2 rounded-full" 
                    style={{ width: `${stats.totalRooms > 0 ? (stats.maintenanceRooms / stats.totalRooms) * 100 : 0}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Activités récentes + Liens rapides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Activités récentes</h3>
          {recentActivities.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">Aucune activité récente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'checkin' ? 'bg-green-50' : 
                    activity.type === 'checkout' ? 'bg-red-50' : 
                    'bg-blue-50'
                  }`}>
                    {activity.type === 'checkin' && <UserCheck className="h-4 w-4 text-green-600" />}
                    {activity.type === 'checkout' && <UserX className="h-4 w-4 text-red-600" />}
                    {activity.type === 'booking' && <Calendar className="h-4 w-4 text-blue-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500">{activity.room_number} • {new Date(activity.created_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                  {activity.amount && (
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(activity.amount)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Accès rapides</h3>
          <div className="space-y-2">
            <Link 
              href="/dashboard/manager/rooms"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 hover:text-blue-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <DoorOpen className="h-5 w-5 text-gray-400 group-hover:text-blue-600" />
                <span className="text-sm font-medium">Gestion des chambres</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
            <Link 
              href="/dashboard/manager/clients"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-green-50 hover:text-green-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-gray-400 group-hover:text-green-600" />
                <span className="text-sm font-medium">Gestion des clients</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
            <Link 
              href="/dashboard/manager/bookings"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-purple-50 hover:text-purple-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-400 group-hover:text-purple-600" />
                <span className="text-sm font-medium">Réservations</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
            <Link 
              href="/dashboard/manager/reports"
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-orange-50 hover:text-orange-700 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-gray-400 group-hover:text-orange-600" />
                <span className="text-sm font-medium">Rapports</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}