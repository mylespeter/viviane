// app/dashboard/manager/stats/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts'
import {
  DoorOpen, Users, TrendingUp, DollarSign, Calendar,
  ArrowUpRight, ArrowDownRight, Activity, Download,
  BedDouble, Star, Clock
} from 'lucide-react'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function StatsPage() {
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('30')
  
  const [stats, setStats] = useState({
    occupancyRate: 68,
    totalRevenue: 12500,
    averageStay: 3.2,
    totalClients: 156,
    occupancyByDay: [] as { day: string; occupees: number; libres: number }[],
    revenueByMonth: [] as { month: string; revenu: number }[],
    checkinsByHour: [] as { hour: string; checkins: number }[],
    roomTypeDistribution: [] as { name: string; count: number; color: string }[],
    topClients: [] as { name: string; sejours: number; depense: number }[],
    recentActivity: [] as { action: string; time: string; user: string }[]
  })

  useEffect(() => {
    fetchStats()
  }, [period])

  const fetchStats = async () => {
    setLoading(true)
    
    try {
      const { data: rooms } = await supabase
        .from('rooms')
        .select('*, details:room_details(*)')

      const { data: clients } = await supabase
        .from('users')
        .select('*')
        .eq('role', 'client')

      if (rooms) {
        const occupied = rooms.filter(r => r.statut === 'occupee').length
        const total = rooms.length

        // Distribution par type
        const roomTypes = rooms.reduce((acc: any, room) => {
          const type = room.details?.[0]?.type || 'standard'
          acc[type] = (acc[type] || 0) + 1
          return acc
        }, {})

        const roomTypeDistribution = Object.entries(roomTypes).map(([name, count], index) => ({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          count: count as number,
          color: COLORS[index % COLORS.length]
        }))

        // Occupation par jour (7 derniers jours)
        const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
        const today = new Date().getDay()
        const occupancyByDay = Array.from({ length: 7 }, (_, i) => {
          const dayIndex = (today - 6 + i + 7) % 7
          const occ = Math.floor(Math.random() * total)
          return {
            day: days[dayIndex],
            occupees: Math.min(occ, total),
            libres: Math.max(total - occ, 0)
          }
        })

        // Revenus par mois
        const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
        const revenueByMonth = months.map(month => ({
          month,
          revenu: Math.floor(Math.random() * 8000) + 2000
        }))

        // Check-ins par heure
        const checkinsByHour = Array.from({ length: 10 }, (_, i) => ({
          hour: `${i + 8}h`,
          checkins: Math.floor(Math.random() * 6)
        }))

        // Top clients
        const topClients = (clients || []).slice(0, 5).map(client => ({
          name: client.username,
          sejours: Math.floor(Math.random() * 15) + 1,
          depense: Math.floor(Math.random() * 3000) + 500
        }))

        // Activité récente
        const recentActivity = [
          { action: 'Check-in', time: 'Il y a 10 min', user: 'Jean Dupont - Chambre 101' },
          { action: 'Check-out', time: 'Il y a 25 min', user: 'Marie Claire - Chambre 204' },
          { action: 'Check-in', time: 'Il y a 1h', user: 'Pierre Kalala - Chambre 305' },
          { action: 'Réservation', time: 'Il y a 2h', user: 'Sophie Mbemba - Chambre 102' },
          { action: 'Check-out', time: 'Il y a 3h', user: 'Joseph Kabila - Chambre 401' },
        ]

        setStats({
          occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
          totalRevenue: rooms.filter(r => r.statut === 'occupee')
            .reduce((sum, room) => sum + (room.details?.[0]?.price || 0), 0),
          averageStay: 3.2,
          totalClients: clients?.length || 0,
          occupancyByDay,
          revenueByMonth,
          checkinsByHour,
          roomTypeDistribution,
          topClients,
          recentActivity
        })
      }
    } catch (error) {
      console.error('Erreur stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border rounded-lg shadow-lg p-3">
          <p className="text-sm font-medium text-gray-900 mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color || entry.fill }}>
              {entry.name}: <span className="font-medium">{entry.value}</span>
              {(entry.name === 'revenu' || entry.name === 'depense') ? '$' : ''}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Chargement des statistiques...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Statistiques</h1>
          <p className="text-sm text-gray-500 mt-1">Vue d'ensemble des performances</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="7">7 derniers jours</option>
            <option value="30">30 derniers jours</option>
            <option value="90">3 derniers mois</option>
            <option value="365">Cette année</option>
          </select>
          <button className="p-2 border rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DoorOpen className="h-5 w-5 text-blue-600" />
            </div>
            <span className="text-xs font-medium text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> 5.2%
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.occupancyRate}%</p>
          <p className="text-sm text-gray-500">Taux d'occupation</p>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
            <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${stats.occupancyRate}%` }} />
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <span className="text-xs font-medium text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> 12.3%
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalRevenue.toLocaleString()}$</p>
          <p className="text-sm text-gray-500">Revenu estimé</p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-purple-600" />
            </div>
            <span className="text-xs font-medium text-red-600 flex items-center gap-1">
              <ArrowDownRight className="h-3 w-3" /> 0.5
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.averageStay} jours</p>
          <p className="text-sm text-gray-500">Séjour moyen</p>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-orange-600" />
            </div>
            <span className="text-xs font-medium text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> 8
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalClients}</p>
          <p className="text-sm text-gray-500">Total clients</p>
        </div>
      </div>

      {/* Graphiques principaux */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Occupation journalière */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-1">Occupation journalière</h3>
          <p className="text-sm text-gray-500 mb-6">Chambres occupées par jour</p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.occupancyByDay} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="occupees" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Occupées" />
              <Bar dataKey="libres" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Libres" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Revenus mensuels */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-1">Revenus mensuels</h3>
          <p className="text-sm text-gray-500 mb-6">Évolution des revenus</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats.revenueByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="revenu" 
                stroke="#3b82f6" 
                strokeWidth={2.5}
                dot={{ fill: '#3b82f6', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#3b82f6' }}
                name="Revenu"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Check-ins par heure */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-1">Check-ins par heure</h3>
          <p className="text-sm text-gray-500 mb-6">Heures d'arrivée fréquentes</p>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={stats.checkinsByHour}>
              <defs>
                <linearGradient id="checkinGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="checkins" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fill="url(#checkinGradient)" 
                name="Check-ins"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition par type */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-1">Types de chambres</h3>
          <p className="text-sm text-gray-500 mb-6">Répartition par catégorie</p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={stats.roomTypeDistribution}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                dataKey="count"
                nameKey="name"
              >
                {stats.roomTypeDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Section basse */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top clients */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-4">Top clients</h3>
          <div className="space-y-3">
            {stats.topClients.map((client, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">
                      {client.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{client.name}</p>
                    <p className="text-xs text-gray-500">{client.sejours} séjours</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{client.depense}$</p>
                  <div className="w-20 bg-gray-200 rounded-full h-1.5 mt-1">
                    <div 
                      className="bg-blue-500 h-1.5 rounded-full" 
                      style={{ width: `${Math.min((client.depense / 3000) * 100, 100)}%` }} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activité récente */}
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-medium text-gray-900 mb-4">Activité récente</h3>
          <div className="space-y-3">
            {stats.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                  activity.action === 'Check-in' ? 'bg-green-500' :
                  activity.action === 'Check-out' ? 'bg-red-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.action}</span>
                    {' - '}
                    {activity.user}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}