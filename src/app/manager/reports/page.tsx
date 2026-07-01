// app/dashboard/manager/reports/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { showToast } from '@/components/ui/Toast'
import {
  FileText, Download, Calendar, Users, Bed,
  DollarSign, Filter, Search, X, ChevronDown,
  Printer, Mail, TrendingUp, TrendingDown,
   BarChart3, Clock, CheckCircle,
  AlertCircle, Eye, FileBarChart, FileSpreadsheet
} from 'lucide-react'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, LineChart,
  Line, AreaChart, Area
} from 'recharts'

type ReportFilter = {
  startDate: string
  endDate: string
  type: 'all' | 'bookings' | 'revenue' | 'occupancy' | 'clients'
  status: 'all' | 'confirmed' | 'pending' | 'completed' | 'cancelled'
  roomType: 'all' | 'standard' | 'deluxe' | 'suite' | 'familiale'
}

type ReportData = {
  totalBookings: number
  totalRevenue: number
  averageDailyRate: number
  occupancyRate: number
  revenueByRoomType: { name: string; value: number }[]
  bookingStatusDistribution: { name: string; value: number; color: string }[]
  dailyBookings: { date: string; count: number; revenue: number }[]
  topClients: { name: string; bookings: number; spent: number }[]
  roomUtilization: { room: string; occupancy: number }[]
  monthlySummary: { month: string; revenue: number; bookings: number; occupancy: number }[]
  bookings: any[] // Pour l'export détaillé
}

type ExportFormat = 'pdf' | 'excel' | 'csv'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [showFilters, setShowFilters] = useState(true)
  const [filters, setFilters] = useState<ReportFilter>({
    startDate: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    type: 'all',
    status: 'all',
    roomType: 'all'
  })
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [selectedView, setSelectedView] = useState<'overview' | 'details' | 'charts'>('overview')

  useEffect(() => {
    fetchReportData()
  }, [filters])

  const fetchReportData = async () => {
    try {
      setLoading(true)

      const startDate = new Date(filters.startDate)
      const endDate = new Date(filters.endDate)
      endDate.setHours(23, 59, 59, 999)

      // Fetch bookings
      const { data: bookingsData, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          *,
          rooms:room_id(room_number, details:room_details(type, price))
        `)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())
        .order('created_at', { ascending: true })

      if (bookingsError) throw bookingsError

      // Fetch rooms for occupancy
      const { data: roomsData, error: roomsError } = await supabase
        .from('rooms')
        .select(`
          *,
          details:room_details(type, price)
        `)

      if (roomsError) throw roomsError

      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from('users')
        .select('id, username')
        .eq('role', 'client')

      if (clientsError) throw clientsError

      const bookings = bookingsData || []
      const rooms = roomsData || []
      const clients = clientsData || []

      // Filter bookings
      let filteredBookings = bookings
      if (filters.status !== 'all') {
        filteredBookings = filteredBookings.filter(b => b.status === filters.status)
      }
      if (filters.roomType !== 'all') {
        filteredBookings = filteredBookings.filter(b => 
          b.rooms?.details?.[0]?.type === filters.roomType
        )
      }

      // Calculate metrics
      const paidBookings = filteredBookings.filter(b => b.payment_status === 'paid')
      const totalRevenue = paidBookings.reduce((sum, b) => sum + (b.amount || 0), 0)
      const totalBookings = filteredBookings.length

      // Average daily rate
      const avgRate = paidBookings.length > 0 
        ? totalRevenue / paidBookings.length 
        : 0

      // Occupancy rate
      const totalRooms = rooms.length
      const occupiedRooms = rooms.filter(r => r.statut === 'occupee').length
      const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0

      // Revenue by room type
      const revenueByType: { [key: string]: number } = {}
      paidBookings.forEach(b => {
        const type = b.rooms?.details?.[0]?.type || 'standard'
        revenueByType[type] = (revenueByType[type] || 0) + (b.amount || 0)
      })

      const revenueByRoomType = Object.entries(revenueByType).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value
      }))

      // Booking status distribution
      const statusDistribution = [
        { name: 'Confirmées', value: filteredBookings.filter(b => b.status === 'confirmed').length, color: COLORS[0] },
        { name: 'En attente', value: filteredBookings.filter(b => b.status === 'pending').length, color: COLORS[2] },
        { name: 'Terminées', value: filteredBookings.filter(b => b.status === 'completed').length, color: COLORS[1] },
        { name: 'Annulées', value: filteredBookings.filter(b => b.status === 'cancelled').length, color: COLORS[3] }
      ].filter(d => d.value > 0)

      // Daily bookings
      const dailyMap: { [key: string]: { count: number; revenue: number } } = {}
      filteredBookings.forEach(b => {
        const date = b.created_at.split('T')[0]
        if (!dailyMap[date]) dailyMap[date] = { count: 0, revenue: 0 }
        dailyMap[date].count += 1
        if (b.payment_status === 'paid') {
          dailyMap[date].revenue += (b.amount || 0)
        }
      })

      const dailyBookings = Object.entries(dailyMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, data]) => ({
          date,
          count: data.count,
          revenue: data.revenue
        }))

      // Top clients
      const clientMap: { [key: string]: { name: string; bookings: number; spent: number } } = {}
      filteredBookings.forEach(b => {
        const clientId = b.client_id
        if (!clientMap[clientId]) {
          const client = clients.find(c => c.id === clientId)
          clientMap[clientId] = {
            name: client?.username || `Client ${clientId}`,
            bookings: 0,
            spent: 0
          }
        }
        clientMap[clientId].bookings += 1
        if (b.payment_status === 'paid') {
          clientMap[clientId].spent += (b.amount || 0)
        }
      })

      const topClients = Object.values(clientMap)
        .sort((a, b) => b.spent - a.spent)
        .slice(0, 5)

      // Room utilization
      const roomUtilization = rooms.map(room => ({
        room: room.room_number,
        occupancy: room.statut === 'occupee' ? 100 : 
                   room.statut === 'reservee' ? 50 : 0
      }))

      // Monthly summary
      const monthMap: { [key: string]: { revenue: number; bookings: number; occupancy: number } } = {}
      filteredBookings.forEach(b => {
        const date = new Date(b.created_at)
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        if (!monthMap[month]) {
          monthMap[month] = { revenue: 0, bookings: 0, occupancy: 0 }
        }
        monthMap[month].bookings += 1
        if (b.payment_status === 'paid') {
          monthMap[month].revenue += (b.amount || 0)
        }
      })

      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
      const monthlySummary = Object.entries(monthMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, data]) => ({
          month: monthNames[parseInt(month.split('-')[1]) - 1],
          revenue: data.revenue,
          bookings: data.bookings,
          occupancy: occupancyRate
        }))

      setReportData({
        totalBookings,
        totalRevenue,
        averageDailyRate: avgRate,
        occupancyRate,
        revenueByRoomType,
        bookingStatusDistribution: statusDistribution,
        dailyBookings,
        topClients,
        roomUtilization,
        monthlySummary,
        bookings: filteredBookings // Pour l'export détaillé
      })

    } catch (error) {
      console.error('Erreur:', error)
      showToast('Erreur lors du chargement du rapport', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ✅ FONCTION D'EXPORT AMÉLIORÉE
  const handleExport = async (format: ExportFormat) => {
    if (!reportData) {
      showToast('Aucune donnée à exporter', 'error')
      return
    }

    setExporting(true)
    try {
      // Générer le contenu selon le format
      let content = ''
      let filename = `rapport-${new Date().toISOString().split('T')[0]}`
      let mimeType = ''

      switch (format) {
        case 'csv':
          content = generateCSV(reportData)
          mimeType = 'text/csv'
          filename += '.csv'
          break
        case 'excel':
          content = generateExcelHTML(reportData)
          mimeType = 'application/vnd.ms-excel'
          filename += '.xls'
          break
        case 'pdf':
          content = generatePDFHTML(reportData)
          mimeType = 'text/html'
          filename += '.html'
          break
        default:
          throw new Error('Format non supporté')
      }

      // Créer et télécharger le fichier
      const blob = new Blob([content], { type: `${mimeType};charset=utf-8` })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      showToast(`Rapport exporté en ${format.toUpperCase()} avec succès`, 'success')
    } catch (error) {
      console.error('Erreur d\'export:', error)
      showToast('Erreur lors de l\'export', 'error')
    } finally {
      setExporting(false)
    }
  }

  // ✅ GÉNÉRATION CSV
  const generateCSV = (data: ReportData): string => {
    const rows = [
      ['Rapport de gestion hôtelière'],
      [`Période: ${filters.startDate} - ${filters.endDate}`],
      [],
      ['Métrique', 'Valeur'],
      ['Total réservations', data.totalBookings],
      ['Revenus totaux', data.totalRevenue],
      ['Taux d\'occupation', `${data.occupancyRate.toFixed(1)}%`],
      ['Prix moyen / nuit', data.averageDailyRate],
      [],
      ['Réservations par statut'],
      ['Statut', 'Nombre'],
      ...data.bookingStatusDistribution.map(d => [d.name, d.value]),
      [],
      ['Top clients'],
      ['Client', 'Réservations', 'Dépenses'],
      ...data.topClients.map(c => [c.name, c.bookings, c.spent]),
      [],
      ['Revenus par type de chambre'],
      ['Type', 'Revenus'],
      ...data.revenueByRoomType.map(r => [r.name, r.value])
    ]

    return rows.map(row => row.join(',')).join('\n')
  }

  // ✅ GÉNÉRATION EXCEL (HTML)
  const generateExcelHTML = (data: ReportData): string => {
    return `
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #1a1a1a; border-bottom: 2px solid #3B82F6; padding-bottom: 10px; }
            h2 { color: #4a4a4a; margin-top: 30px; }
            table { border-collapse: collapse; width: 100%; margin: 10px 0; }
            th { background-color: #3B82F6; color: white; padding: 8px; text-align: left; }
            td { padding: 8px; border: 1px solid #ddd; }
            .header { font-weight: bold; background-color: #f0f0f0; }
            .summary { display: flex; gap: 20px; margin: 20px 0; }
            .card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; flex: 1; }
            .card h3 { margin: 0; color: #666; font-size: 14px; }
            .card p { margin: 5px 0 0; font-size: 24px; font-weight: bold; color: #1a1a1a; }
          </style>
        </head>
        <body>
          <h1>📊 Rapport de gestion hôtelière</h1>
          <p>Période: ${filters.startDate} - ${filters.endDate}</p>
          <p>Généré le: ${new Date().toLocaleString('fr-FR')}</p>

          <div class="summary">
            <div class="card">
              <h3>Total réservations</h3>
              <p>${data.totalBookings}</p>
            </div>
            <div class="card">
              <h3>Revenus totaux</h3>
              <p>${data.totalRevenue.toFixed(2)} $</p>
            </div>
            <div class="card">
              <h3>Taux d'occupation</h3>
              <p>${data.occupancyRate.toFixed(1)}%</p>
            </div>
            <div class="card">
              <h3>Prix moyen / nuit</h3>
              <p>${data.averageDailyRate.toFixed(2)} $</p>
            </div>
          </div>

          <h2>📋 Réservations par statut</h2>
          <table>
            <tr><th>Statut</th><th>Nombre</th></tr>
            ${data.bookingStatusDistribution.map(d => 
              `<tr><td>${d.name}</td><td>${d.value}</td></tr>`
            ).join('')}
          </table>

          <h2>🏆 Top clients</h2>
          <table>
            <tr><th>Client</th><th>Réservations</th><th>Dépenses</th></tr>
            ${data.topClients.map(c => 
              `<tr><td>${c.name}</td><td>${c.bookings}</td><td>${c.spent.toFixed(2)} $</td></tr>`
            ).join('')}
          </table>

          <h2>💰 Revenus par type de chambre</h2>
          <table>
            <tr><th>Type</th><th>Revenus</th></tr>
            ${data.revenueByRoomType.map(r => 
              `<tr><td>${r.name}</td><td>${r.value.toFixed(2)} $</td></tr>`
            ).join('')}
          </table>

          <h2>📅 Activité quotidienne</h2>
          <table>
            <tr><th>Date</th><th>Réservations</th><th>Revenus</th></tr>
            ${data.dailyBookings.slice(-14).map(d => 
              `<tr><td>${d.date}</td><td>${d.count}</td><td>${d.revenue.toFixed(2)} $</td></tr>`
            ).join('')}
          </table>

          <p style="margin-top: 40px; color: #999; font-size: 12px;">
            Rapport généré automatiquement - Tous droits réservés
          </p>
        </body>
      </html>
    `
  }

  // ✅ GÉNÉRATION PDF (HTML imprimable)
  const generatePDFHTML = (data: ReportData): string => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Rapport de gestion</title>
          <style>
            @media print {
              body { margin: 0; padding: 20px; }
              .no-print { display: none; }
            }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              padding: 20px;
              max-width: 1200px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #3B82F6;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              font-size: 28px;
              color: #1a1a1a;
              margin: 0;
            }
            .header p {
              color: #666;
              margin: 5px 0 0;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 15px;
              margin-bottom: 30px;
            }
            .card {
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
            }
            .card .label {
              font-size: 12px;
              color: #6b7280;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .card .value {
              font-size: 24px;
              font-weight: 700;
              margin-top: 5px;
            }
            .card .value.green { color: #10B981; }
            .card .value.blue { color: #3B82F6; }
            .card .value.purple { color: #8B5CF6; }
            .card .value.indigo { color: #6366F1; }
            h2 {
              color: #374151;
              border-bottom: 2px solid #e5e7eb;
              padding-bottom: 10px;
              margin: 30px 0 15px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 10px 0 20px;
            }
            th {
              background-color: #f3f4f6;
              color: #374151;
              font-weight: 600;
              padding: 10px;
              text-align: left;
              border: 1px solid #e5e7eb;
            }
            td {
              padding: 10px;
              border: 1px solid #e5e7eb;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              text-align: center;
              font-size: 12px;
              color: #9ca3af;
            }
            .badge {
              display: inline-block;
              padding: 2px 10px;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 500;
            }
            .badge.success { background: #d1fae5; color: #065f46; }
            .badge.warning { background: #fef3c7; color: #92400e; }
            .badge.danger { background: #fee2e2; color: #991b1b; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🏨 Rapport de gestion hôtelière</h1>
            <p>Période: ${filters.startDate} - ${filters.endDate}</p>
            <p style="font-size: 12px;">Généré le: ${new Date().toLocaleString('fr-FR')}</p>
          </div>

          <div class="grid">
            <div class="card">
              <div class="label">Total réservations</div>
              <div class="value blue">${data.totalBookings}</div>
            </div>
            <div class="card">
              <div class="label">Revenus totaux</div>
              <div class="value green">${data.totalRevenue.toFixed(2)} $</div>
            </div>
            <div class="card">
              <div class="label">Taux d'occupation</div>
              <div class="value purple">${data.occupancyRate.toFixed(1)}%</div>
            </div>
            <div class="card">
              <div class="label">Prix moyen / nuit</div>
              <div class="value indigo">${data.averageDailyRate.toFixed(2)} $</div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 30px 0;">
            <div>
              <h2>📋 Réservations par statut</h2>
              <table>
                <tr><th>Statut</th><th>Nombre</th></tr>
                ${data.bookingStatusDistribution.map(d => {
                  const badgeClass = d.name === 'Confirmées' ? 'success' : 
                                     d.name === 'En attente' ? 'warning' : 'danger'
                  return `<tr>
                    <td><span class="badge ${badgeClass}">${d.name}</span></td>
                    <td>${d.value}</td>
                  </tr>`
                }).join('')}
              </table>
            </div>
            <div>
              <h2>🏆 Top clients</h2>
              <table>
                <tr><th>Client</th><th>Réservations</th><th>Dépenses</th></tr>
                ${data.topClients.map((c, i) => 
                  `<tr>
                    <td>${i + 1}. ${c.name}</td>
                    <td>${c.bookings}</td>
                    <td>${c.spent.toFixed(2)} $</td>
                  </tr>`
                ).join('')}
              </table>
            </div>
          </div>

          <h2>💰 Revenus par type de chambre</h2>
          <table>
            <tr><th>Type</th><th>Revenus</th><th>% du total</th></tr>
            ${data.revenueByRoomType.map(r => {
              const percentage = data.totalRevenue > 0 ? (r.value / data.totalRevenue * 100) : 0
              return `<tr>
                <td>${r.name}</td>
                <td>${r.value.toFixed(2)} $</td>
                <td>${percentage.toFixed(1)}%</td>
              </tr>`
            }).join('')}
          </table>

          <h2>📅 Activité quotidienne (14 derniers jours)</h2>
          <table>
            <tr><th>Date</th><th>Réservations</th><th>Revenus</th></tr>
            ${data.dailyBookings.slice(-14).map(d => 
              `<tr>
                <td>${new Date(d.date).toLocaleDateString('fr-FR')}</td>
                <td>${d.count}</td>
                <td>${d.revenue.toFixed(2)} $</td>
              </tr>`
            ).join('')}
          </table>

          <div class="footer">
            <p>Rapport généré automatiquement - Tous droits réservés</p>
            <p style="margin-top: 5px;">${new Date().toLocaleString('fr-FR')}</p>
          </div>

          <div class="no-print" style="margin-top: 30px; text-align: center;">
            <button onclick="window.print()" style="padding: 12px 30px; background: #3B82F6; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer;">
              🖨️ Imprimer / PDF
            </button>
          </div>
        </body>
      </html>
    `
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Génération du rapport...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="h-7 w-7" />
            Rapports
          </h1>
          <p className="text-sm text-gray-500 mt-1">Analyses détaillées et export de données</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting || !reportData}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <FileText className="h-4 w-4" />
            )}
            PDF
          </button>
          <button
            onClick={() => handleExport('excel')}
            disabled={exporting || !reportData}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4" />
            )}
            Excel
          </button>
          <button
            onClick={() => handleExport('csv')}
            disabled={exporting || !reportData}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            CSV
          </button>
        </div>
      </div>

      {/* Filters - reste identique */}
      <div className="bg-white border rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <h3 className="font-medium text-gray-900">Filtres</h3>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            {showFilters ? 'Masquer' : 'Afficher'}
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date début</label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({...filters, startDate: e.target.value})}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date fin</label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({...filters, endDate: e.target.value})}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value as any})}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
              >
                <option value="all">Tous</option>
                <option value="confirmed">Confirmées</option>
                <option value="pending">En attente</option>
                <option value="completed">Terminées</option>
                <option value="cancelled">Annulées</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type de chambre</label>
              <select
                value={filters.roomType}
                onChange={(e) => setFilters({...filters, roomType: e.target.value as any})}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 bg-white"
              >
                <option value="all">Tous</option>
                <option value="standard">Standard</option>
                <option value="deluxe">Deluxe</option>
                <option value="suite">Suite</option>
                <option value="familiale">Familiale</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Le reste du contenu reste identique */}
      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white border rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Total réservations</p>
                  <p className="text-2xl font-semibold text-gray-900">{reportData.totalBookings}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Revenus totaux</p>
                  <p className="text-2xl font-semibold text-green-600">
                    {formatCurrency(reportData.totalRevenue)}
                  </p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Taux d'occupation</p>
                  <p className="text-2xl font-semibold text-purple-600">
                    {reportData.occupancyRate.toFixed(1)}%
                  </p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Bed className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white border rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Prix moyen / nuit</p>
                  <p className="text-2xl font-semibold text-indigo-600">
                    {formatCurrency(reportData.averageDailyRate)}
                  </p>
                </div>
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-indigo-600" />
                </div>
              </div>
            </div>
          </div>

          {/* View Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-6 w-fit">
            <button
              onClick={() => setSelectedView('overview')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedView === 'overview' 
                  ? 'bg-white shadow-sm text-gray-900' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Aperçu
            </button>
            <button
              onClick={() => setSelectedView('charts')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedView === 'charts' 
                  ? 'bg-white shadow-sm text-gray-900' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Graphiques
            </button>
            <button
              onClick={() => setSelectedView('details')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                selectedView === 'details' 
                  ? 'bg-white shadow-sm text-gray-900' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Détails
            </button>
          </div>

          {/* Content based on view - reste identique */}
          {selectedView === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue by room type */}
              <div className="bg-white border rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Revenus par type de chambre</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportData.revenueByRoomType}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        dataKey="value"
                      >
                        {reportData.revenueByRoomType.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value as number)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Booking status distribution */}
              <div className="bg-white border rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Statut des réservations</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.bookingStatusDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#3B82F6">
                        {reportData.bookingStatusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top clients */}
              <div className="lg:col-span-2 bg-white border rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Top 5 clients</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Client</th>
                        <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Réservations</th>
                        <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Dépenses</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportData.topClients.map((client, index) => (
                        <tr key={index} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                <Users className="h-4 w-4 text-gray-400" />
                              </div>
                              <span className="font-medium text-gray-900">{client.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-600">{client.bookings}</td>
                          <td className="py-3 px-4 font-medium text-blue-600">
                            {formatCurrency(client.spent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {selectedView === 'charts' && (
            <div className="space-y-6">
              {/* Monthly summary */}
              <div className="bg-white border rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Évolution mensuelle</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reportData.monthlySummary}>
                      <defs>
                        <linearGradient id="chartRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="chartBookings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        formatter={(value, name) => {
                          if (name === 'revenue') return formatCurrency(value as number)
                          return value
                        }}
                      />
                      <Legend />
                      <Area 
                        yAxisId="left"
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#3B82F6" 
                        fill="url(#chartRevenue)"
                        name="Revenus"
                      />
                      <Area 
                        yAxisId="right"
                        type="monotone" 
                        dataKey="bookings" 
                        stroke="#10B981" 
                        fill="url(#chartBookings)"
                        name="Réservations"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily bookings */}
              <div className="bg-white border rounded-xl p-6">
                <h3 className="font-medium text-gray-900 mb-4">Activité quotidienne</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={reportData.dailyBookings.slice(-14)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip 
                        formatter={(value, name) => {
                          if (name === 'revenue') return formatCurrency(value as number)
                          return value
                        }}
                      />
                      <Legend />
                      <Bar yAxisId="left" dataKey="count" fill="#3B82F6" name="Réservations" />
                      <Bar yAxisId="right" dataKey="revenue" fill="#10B981" name="Revenus" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {selectedView === 'details' && (
            <div className="bg-white border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Détails du rapport</h3>
                <span className="text-sm text-gray-500">
                  {reportData.totalBookings} réservations
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Métrique</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Valeur</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">Tendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Total réservations</td>
                      <td className="py-3 px-4">{reportData.totalBookings}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center text-green-600">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          +12%
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Revenus totaux</td>
                      <td className="py-3 px-4 font-medium text-green-600">
                        {formatCurrency(reportData.totalRevenue)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center text-green-600">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          +8.5%
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Taux d'occupation</td>
                      <td className="py-3 px-4">{reportData.occupancyRate.toFixed(1)}%</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center text-green-600">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          +5.2%
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Prix moyen / nuit</td>
                      <td className="py-3 px-4">{formatCurrency(reportData.averageDailyRate)}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center text-green-600">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          +3.8%
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Réservations confirmées</td>
                      <td className="py-3 px-4">
                        {reportData.bookingStatusDistribution.find(d => d.name === 'Confirmées')?.value || 0}
                      </td>
                      <td className="py-3 px-4 text-green-600">✓</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Réservations en attente</td>
                      <td className="py-3 px-4">
                        {reportData.bookingStatusDistribution.find(d => d.name === 'En attente')?.value || 0}
                      </td>
                      <td className="py-3 px-4 text-yellow-600">⏳</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Réservations annulées</td>
                      <td className="py-3 px-4">
                        {reportData.bookingStatusDistribution.find(d => d.name === 'Annulées')?.value || 0}
                      </td>
                      <td className="py-3 px-4 text-red-600">↘</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Top client</td>
                      <td className="py-3 px-4">
                        {reportData.topClients[0]?.name || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">
                        {reportData.topClients[0]?.bookings || 0} réservations
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {!reportData && !loading && (
        <div className="text-center py-12 bg-white border rounded-xl">
          <FileBarChart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500 mb-2">Aucune donnée</h3>
          <p className="text-sm text-gray-400">Ajustez les filtres pour afficher les données</p>
        </div>
      )}
    </div>
  )
}