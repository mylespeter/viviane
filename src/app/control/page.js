
// 'use client'

// import { useState, useEffect, useCallback, useRef } from 'react'
// import { supabase } from '@/lib/supabase'

// export default function Home() {
//   const [esp32Status, setEsp32Status] = useState(null)
//   const [loading, setLoading] = useState(true)
//   const [temperature, setTemperature] = useState({ temp: null, hum: null, time: null })
//   const prevStatusRef = useRef(null)

//   const [chambre1, setChambre1] = useState({
//     led_on: false,
//     motor_on: false,
//     motor_speed: 0,
//     motor_boosting: false,
//     servo_angle: 90,
//     buzzer_on: false,
//     online: false
//   })
  
//   const [chambre2, setChambre2] = useState({
//     led_on: false,
//     motor_on: false,
//     motor_speed: 0,
//     motor_boosting: false,
//     servo_angle: 90,
//     buzzer_on: false,
//     online: false
//   })

//   const fetchStatus = useCallback(async () => {
//     try {
//       // Récupérer les deux statuts
//       const { data: status1 } = await supabase
//         .from('esp32_status')
//         .select('*')
//         .eq('id', 1)
//         .single()
      
//       const { data: status2 } = await supabase
//         .from('esp32_status')
//         .select('*')
//         .eq('id', 2)
//         .single()
      
//       if (status1) {
//         const prev = prevStatusRef.current
//         if (!prev || JSON.stringify(prev.ch1) !== JSON.stringify(status1) || JSON.stringify(prev.ch2) !== JSON.stringify(status2)) {
//           prevStatusRef.current = { ch1: status1, ch2: status2 }
//           setEsp32Status(status1)
          
//           const wifiState = {
//             online: status1.online,
//             wifi_mode: status1.wifi_mode,
//             ip_address: status1.ip_address,
//             wifi_ssid: status1.wifi_ssid,
//             rssi: status1.rssi,
//             last_seen: status1.last_seen
//           }
          
//           setChambre1(prev => ({ 
//             ...prev, 
//             ...wifiState,
//             led_on: status1.led_on,
//             motor_on: status1.motor_on,
//             motor_speed: status1.motor_speed,
//             motor_boosting: status1.motor_boosting,
//             servo_angle: status1.servo_angle,
//             buzzer_on: status1.buzzer_on
//           }))
//         }
//       }
      
//       if (status2) {
//         setChambre2(prev => ({ 
//           ...prev, 
//           online: status2.online,
//           led_on: status2.led_on,
//           motor_on: status2.motor_on,
//           motor_speed: status2.motor_speed,
//           motor_boosting: status2.motor_boosting,
//           servo_angle: status2.servo_angle,
//           buzzer_on: status2.buzzer_on
//         }))
//       }

//       // Récupérer dernière température
//       const { data: tempData } = await supabase
//         .from('temperature_logs')
//         .select('*')
//         .order('created_at', { ascending: false })
//         .limit(1)
//         .single()
      
//       if (tempData) {
//         setTemperature({
//           temp: tempData.temperature,
//           hum: tempData.humidity,
//           time: new Date(tempData.created_at)
//         })
//       }
//     } catch (err) {
//       console.error(err)
//     }
//     setLoading(false)
//   }, [])

//   useEffect(() => {
//     fetchStatus()
//     const interval = setInterval(fetchStatus, 3000)
//     return () => clearInterval(interval)
//   }, [fetchStatus])

//   useEffect(() => {
//     const subscription = supabase
//       .channel('esp32_command_changes')
//       .on('postgres_changes', 
//         { event: 'UPDATE', schema: 'public', table: 'esp32_command', filter: 'executed=eq.true' },
//         async () => {
//           fetchStatus()
//         }
//       )
//       .subscribe()
    
//     const statusSubscription = supabase
//       .channel('esp32_status_changes')
//       .on('postgres_changes', 
//         { event: 'UPDATE', schema: 'public', table: 'esp32_status' },
//         () => {
//           fetchStatus()
//         }
//       )
//       .subscribe()

//     const tempSubscription = supabase
//       .channel('temperature_changes')
//       .on('postgres_changes',
//         { event: 'INSERT', schema: 'public', table: 'temperature_logs' },
//         (payload) => {
//           if (payload.new) {
//             setTemperature({
//               temp: payload.new.temperature,
//               hum: payload.new.humidity,
//               time: new Date(payload.new.created_at)
//             })
//           }
//         }
//       )
//       .subscribe()
    
//     return () => {
//       subscription.unsubscribe()
//       statusSubscription.unsubscribe()
//       tempSubscription.unsubscribe()
//     }
//   }, [fetchStatus])

//   async function sendCommand(chambreId, action, value = '') {
//     // Optimistic UI
//     if (chambreId === 1) {
//       if (action === 'led_on') setChambre1(prev => ({...prev, led_on: true}))
//       if (action === 'led_off') setChambre1(prev => ({...prev, led_on: false}))
//       if (action === 'motor_on') setChambre1(prev => ({...prev, motor_on: true, motor_speed: 255}))
//       if (action === 'motor_off') setChambre1(prev => ({...prev, motor_on: false, motor_speed: 0}))
//       if (action === 'motor_speed') setChambre1(prev => ({...prev, motor_speed: Number(value), motor_on: true}))
//       if (action === 'servo_angle') setChambre1(prev => ({...prev, servo_angle: Number(value)}))
//       if (action === 'buzzer_on') setChambre1(prev => ({...prev, buzzer_on: true}))
//       if (action === 'buzzer_off') setChambre1(prev => ({...prev, buzzer_on: false}))
//     } else {
//       if (action === 'led_on') setChambre2(prev => ({...prev, led_on: true}))
//       if (action === 'led_off') setChambre2(prev => ({...prev, led_on: false}))
//       if (action === 'motor_on') setChambre2(prev => ({...prev, motor_on: true, motor_speed: 255}))
//       if (action === 'motor_off') setChambre2(prev => ({...prev, motor_on: false, motor_speed: 0}))
//       if (action === 'motor_speed') setChambre2(prev => ({...prev, motor_speed: Number(value), motor_on: true}))
//       if (action === 'servo_angle') setChambre2(prev => ({...prev, servo_angle: Number(value)}))
//       if (action === 'buzzer_on') setChambre2(prev => ({...prev, buzzer_on: true}))
//       if (action === 'buzzer_off') setChambre2(prev => ({...prev, buzzer_on: false}))
//     }
    
//     const { error } = await supabase
//       .from('esp32_command')
//       .insert([{ 
//         action, 
//         value: String(value), 
//         executed: false,
//         chambre_id: chambreId 
//       }])
    
//     if (error) console.error('Erreur commande:', error)
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
//         <div className="text-[#00E676] text-xl animate-pulse">🏨 Chargement...</div>
//       </div>
//     )
//   }

//   const TemperatureCard = () => (
//     <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 mb-4">
//       <h2 className="text-xl font-bold text-[#00E676] mb-3 flex items-center gap-2">
//         🌡️ Température & Humidité
//       </h2>
      
//       <div className="grid grid-cols-2 gap-4">
//         <div className="bg-black/30 rounded-lg p-4 text-center">
//           <p className="text-gray-500 text-sm mb-1">Température</p>
//           <p className="text-4xl font-black text-orange-400">
//             {temperature.temp !== null ? `${temperature.temp.toFixed(1)}°C` : '--°C'}
//           </p>
//         </div>
        
//         <div className="bg-black/30 rounded-lg p-4 text-center">
//           <p className="text-gray-500 text-sm mb-1">Humidité</p>
//           <p className="text-4xl font-black text-blue-400">
//             {temperature.hum !== null ? `${temperature.hum.toFixed(1)}%` : '--%'}
//           </p>
//         </div>
//       </div>
      
//       {temperature.time && (
//         <p className="text-xs text-gray-600 mt-3 text-center">
//           Dernière mesure: {temperature.time.toLocaleTimeString('fr-FR')}
//         </p>
//       )}
//     </div>
//   )

//   const ChambreCard = ({ numero, status, onSendCommand }) => {
//     const isOnline = status?.online === true
//     const lastSeen = esp32Status?.last_seen ? new Date(esp32Status.last_seen) : null
//     const motorPercent = Math.round((status?.motor_speed || 0) * 100 / 255)

//     return (
//       <div className="bg-[#1a1a1a] border border-gray-800 rounded-xl p-5 mb-4">
//         <h2 className="text-xl font-bold text-[#00E676] mb-3 flex items-center gap-2">
//           🏠 Chambre {numero}
//           <span className={`text-xs px-2 py-1 rounded-full ${
//             isOnline ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
//           }`}>
//             {isOnline ? '● EN LIGNE' : '○ HORS LIGNE'}
//           </span>
//           {status?.buzzer_on && (
//             <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 animate-pulse">
//               🔔 BUZZER ACTIF
//             </span>
//           )}
//         </h2>
        
//         {lastSeen && (
//           <p className="text-xs text-gray-600 mb-4">
//             Dernière vue: {lastSeen.toLocaleTimeString('fr-FR')}
//           </p>
//         )}
        
//         <div className="text-xs text-gray-500 mb-4 p-2 bg-black/30 rounded">
//           <div>📡 {esp32Status?.wifi_mode || '--'} | {esp32Status?.wifi_ssid || '--'}</div>
//           <div>📶 {esp32Status?.rssi || '--'} dBm | IP: {esp32Status?.ip_address || '--'}</div>
//         </div>

//         {/* LED */}
//         <div className="mb-4">
//           <h3 className="text-md font-bold text-gray-300 mb-2">💡 LED Chambre {numero}</h3>
//           <div className="grid grid-cols-2 gap-3">
//             <button 
//               onClick={() => onSendCommand('led_on')} 
//               className={`py-2 rounded-lg font-bold transition-colors duration-150 ${
//                 status?.led_on 
//                   ? 'bg-green-500 text-black' 
//                   : 'border border-green-500 text-green-500 hover:bg-green-500/10'
//               }`}
//             >
//               ALLUMER
//             </button>
//             <button 
//               onClick={() => onSendCommand('led_off')}
//               className={`py-2 rounded-lg font-bold transition-colors duration-150 ${
//                 !status?.led_on 
//                   ? 'bg-red-500 text-white' 
//                   : 'border border-red-500 text-red-500 hover:bg-red-500/10'
//               }`}
//             >
//               ÉTEINDRE
//             </button>
//           </div>
//         </div>

//         {/* MOTEUR */}
//         <div className="mb-4">
//           <h3 className="text-md font-bold text-gray-300 mb-2">⚙️ Moteur Chambre {numero}</h3>
//           <div className="flex justify-between mb-2 text-sm">
//             <span>{status?.motor_on ? '🔵 EN MARCHE' : '⚫ ARRÊTÉ'}</span>
//             {status?.motor_boosting && <span className="text-yellow-400 animate-pulse">⚡ BOOST</span>}
//           </div>
          
//           <div className="mb-1 flex justify-between text-xs text-gray-500">
//             <span>Vitesse</span><span>{status?.motor_speed || 0} ({motorPercent}%)</span>
//           </div>
//           <div className="w-full h-2 bg-gray-800 rounded-full mb-3 overflow-hidden">
//             <div 
//               className="h-full bg-gradient-to-r from-green-400 to-blue-400 rounded-full transition-all duration-100" 
//               style={{width: `${motorPercent}%`}}
//             />
//           </div>

//           <div className="grid grid-cols-2 gap-2 mb-3">
//             <button 
//               onClick={() => onSendCommand('motor_on')}
//               className={`py-2 rounded-lg font-bold text-sm transition-colors duration-150 ${
//                 status?.motor_on ? 'bg-blue-500 text-black' : 'border border-blue-500 text-blue-500 hover:bg-blue-500/10'
//               }`}
//             >
//               MARCHE
//             </button>
//             <button 
//               onClick={() => onSendCommand('motor_off')}
//               className={`py-2 rounded-lg font-bold text-sm transition-colors duration-150 ${
//                 !status?.motor_on ? 'bg-red-500 text-white' : 'border border-red-500 text-red-500 hover:bg-red-500/10'
//               }`}
//             >
//               ARRÊT
//             </button>
//           </div>

//           <div className="grid grid-cols-4 gap-1">
//             {[
//               [80, 'LENT', 31],
//               [128, 'MOYEN', 50],
//               [192, 'RAPIDE', 75],
//               [255, 'MAX', 100]
//             ].map(([speed, label, pct]) => (
//               <button 
//                 key={speed} 
//                 onClick={() => onSendCommand('motor_speed', String(speed))}
//                 className="py-1 rounded-lg border border-gray-700 text-gray-400 hover:border-blue-400 hover:text-blue-400 text-xs font-bold transition-colors duration-150"
//               >
//                 {label}
//                 <span className="block text-[10px] text-gray-600">{pct}%</span>
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* SERVO */}
//         <div className="mb-4">
//           <h3 className="text-md font-bold text-gray-300 mb-2">🔧 Servo Chambre {numero}</h3>
//           <p className="text-center text-3xl font-black text-[#00E676] mb-2">
//             {status?.servo_angle || 90}°
//           </p>
          
//           <input
//             type="range"
//             min="0"
//             max="180"
//             value={status?.servo_angle || 90}
//             onChange={(e) => onSendCommand('servo_angle', e.target.value)}
//             className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer mb-3"
//             style={{
//               background: `linear-gradient(to right, #00E676 0%, #00E676 ${((status?.servo_angle || 90) * 100 / 180)}%, #333 ${((status?.servo_angle || 90) * 100 / 180)}%, #333 100%)`
//             }}
//           />
          
//           <div className="flex gap-1">
//             {[0, 45, 90, 135, 180].map(angle => (
//               <button 
//                 key={angle} 
//                 onClick={() => onSendCommand('servo_angle', String(angle))}
//                 className={`flex-1 py-2 rounded-lg font-bold text-xs transition-colors duration-150 ${
//                   status?.servo_angle === angle 
//                     ? 'bg-[#00E676] text-black' 
//                     : 'border border-[#00E676] text-[#00E676] hover:bg-[#00E676]/10'
//                 }`}
//               >
//                 {angle}°
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* BUZZER */}
//         <div>
//           <h3 className="text-md font-bold text-gray-300 mb-2">🔔 Buzzer Chambre {numero}</h3>
//           <div className="grid grid-cols-2 gap-2 mb-2">
//             <button 
//               onClick={() => onSendCommand('buzzer_on', '0')}
//               className={`py-3 rounded-lg font-bold transition-colors duration-150 ${
//                 status?.buzzer_on ? 'bg-yellow-500 text-black' : 'border border-yellow-500 text-yellow-500 hover:bg-yellow-500/10'
//               }`}
//             >
//               {status?.buzzer_on ? '🔔 SONNE...' : 'ACTIONNER'}
//             </button>
//             <button 
//               onClick={() => onSendCommand('buzzer_off')}
//               className={`py-3 rounded-lg font-bold transition-colors duration-150 ${
//                 !status?.buzzer_on ? 'bg-red-500 text-white' : 'border border-red-500 text-red-500 hover:bg-red-500/10'
//               }`}
//             >
//               ARRÊTER
//             </button>
//           </div>
//           <p className="text-xs text-gray-500 text-center">
//             {status?.buzzer_on ? '🔴 Buzzer en marche' : '⭕ Buzzer arrêté'}
//           </p>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-[#0a0a0a] text-gray-200 p-4 md:p-8">
//       <div className="max-w-6xl mx-auto">
//         <h1 className="text-center text-3xl md:text-4xl font-bold text-[#00E676] mb-2 tracking-widest uppercase">
//           🏨 HOSTEL CONTROL
//         </h1>
//         <p className="text-center text-gray-500 text-sm mb-6">
//           ESP32 unique - 2 chambres | DHT22 | Buzzer
//         </p>
        
//         {/* Carte Température */}
//         <div className="max-w-md mx-auto mb-6">
//           <TemperatureCard />
//         </div>
        
//         {/* Cartes Chambres */}
//         <div className="grid md:grid-cols-2 gap-6">
//           <ChambreCard 
//             numero={1} 
//             status={chambre1} 
//             onSendCommand={(action, value) => sendCommand(1, action, value)}
//           />
//           <ChambreCard 
//             numero={2} 
//             status={chambre2} 
//             onSendCommand={(action, value) => sendCommand(2, action, value)}
//           />
//         </div>
//       </div>
//     </div>
//   )
// }

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const [esp32Status, setEsp32Status] = useState(null)
  const [loading, setLoading] = useState(true)
  const [temperature, setTemperature] = useState({ temp: null, hum: null, time: null })
  const prevStatusRef = useRef(null)

  const [chambre1, setChambre1] = useState({
    led_on: false,
    motor_on: false,
    motor_speed: 0,
    motor_boosting: false,
    servo_angle: 90,
    buzzer_on: false,
    online: false
  })
  
  const [chambre2, setChambre2] = useState({
    led_on: false,
    motor_on: false,
    motor_speed: 0,
    motor_boosting: false,
    servo_angle: 90,
    buzzer_on: false,
    online: false
  })

  const fetchStatus = useCallback(async () => {
    try {
      const { data: status1 } = await supabase
        .from('esp32_status')
        .select('*')
        .eq('id', 1)
        .single()
      
      const { data: status2 } = await supabase
        .from('esp32_status')
        .select('*')
        .eq('id', 2)
        .single()
      
      if (status1) {
        const prev = prevStatusRef.current
        if (!prev || JSON.stringify(prev.ch1) !== JSON.stringify(status1) || JSON.stringify(prev.ch2) !== JSON.stringify(status2)) {
          prevStatusRef.current = { ch1: status1, ch2: status2 }
          setEsp32Status(status1)
          
          setChambre1(prev => ({ 
            ...prev, 
            online: status1.online,
            led_on: status1.led_on,
            motor_on: status1.motor_on,
            motor_speed: status1.motor_speed,
            motor_boosting: status1.motor_boosting,
            servo_angle: status1.servo_angle,
            buzzer_on: status1.buzzer_on
          }))
        }
      }
      
      if (status2) {
        setChambre2(prev => ({ 
          ...prev, 
          online: status2.online,
          led_on: status2.led_on,
          motor_on: status2.motor_on,
          motor_speed: status2.motor_speed,
          motor_boosting: status2.motor_boosting,
          servo_angle: status2.servo_angle,
          buzzer_on: status2.buzzer_on
        }))
      }

      const { data: tempData } = await supabase
        .from('temperature_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      
      if (tempData) {
        setTemperature({
          temp: tempData.temperature,
          hum: tempData.humidity,
          time: new Date(tempData.created_at)
        })
      }
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 3000)
    return () => clearInterval(interval)
  }, [fetchStatus])

  useEffect(() => {
    const subscription = supabase
      .channel('esp32_command_changes')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'esp32_command', filter: 'executed=eq.true' },
        async () => fetchStatus()
      )
      .subscribe()
    
    const statusSubscription = supabase
      .channel('esp32_status_changes')
      .on('postgres_changes', 
        { event: 'UPDATE', schema: 'public', table: 'esp32_status' },
        () => fetchStatus()
      )
      .subscribe()

    const tempSubscription = supabase
      .channel('temperature_changes')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'temperature_logs' },
        (payload) => {
          if (payload.new) {
            setTemperature({
              temp: payload.new.temperature,
              hum: payload.new.humidity,
              time: new Date(payload.new.created_at)
            })
          }
        }
      )
      .subscribe()
    
    return () => {
      subscription.unsubscribe()
      statusSubscription.unsubscribe()
      tempSubscription.unsubscribe()
    }
  }, [fetchStatus])

  async function sendCommand(chambreId, action, value = '') {
    if (chambreId === 1) {
      if (action === 'led_on') setChambre1(prev => ({...prev, led_on: true}))
      if (action === 'led_off') setChambre1(prev => ({...prev, led_on: false}))
      if (action === 'motor_on') setChambre1(prev => ({...prev, motor_on: true, motor_speed: 255}))
      if (action === 'motor_off') setChambre1(prev => ({...prev, motor_on: false, motor_speed: 0}))
      if (action === 'motor_speed') setChambre1(prev => ({...prev, motor_speed: Number(value), motor_on: true}))
      if (action === 'servo_angle') setChambre1(prev => ({...prev, servo_angle: Number(value)}))
      if (action === 'buzzer_on') setChambre1(prev => ({...prev, buzzer_on: true}))
      if (action === 'buzzer_off') setChambre1(prev => ({...prev, buzzer_on: false}))
    } else {
      if (action === 'led_on') setChambre2(prev => ({...prev, led_on: true}))
      if (action === 'led_off') setChambre2(prev => ({...prev, led_on: false}))
      if (action === 'motor_on') setChambre2(prev => ({...prev, motor_on: true, motor_speed: 255}))
      if (action === 'motor_off') setChambre2(prev => ({...prev, motor_on: false, motor_speed: 0}))
      if (action === 'motor_speed') setChambre2(prev => ({...prev, motor_speed: Number(value), motor_on: true}))
      if (action === 'servo_angle') setChambre2(prev => ({...prev, servo_angle: Number(value)}))
      if (action === 'buzzer_on') setChambre2(prev => ({...prev, buzzer_on: true}))
      if (action === 'buzzer_off') setChambre2(prev => ({...prev, buzzer_on: false}))
    }
    
    await supabase
      .from('esp32_command')
      .insert([{ 
        action, 
        value: String(value), 
        executed: false,
        chambre_id: chambreId 
      }])
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">Chargement...</p>
      </div>
    )
  }

  const ChambreCard = ({ numero, status, onSendCommand }) => {
    const motorPercent = Math.round((status?.motor_speed || 0) * 100 / 255)
    const doorState = (status?.servo_angle || 90) <= 5 ? 'Fermée' : (status?.servo_angle || 90) <= 85 ? 'Entrouverte' : 'Ouverte'
    const doorIcon = (status?.servo_angle || 90) <= 5 ? '🔒' : (status?.servo_angle || 90) <= 85 ? '🚪' : '🔓'

    return (
      <div className="border border-gray-100 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <span className="text-gray-400">🏨</span> Chambre {numero}
          </h2>
          <span className={`text-xs flex items-center gap-1 ${status?.online ? 'text-emerald-500' : 'text-gray-300'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status?.online ? 'bg-emerald-500' : 'bg-gray-300'}`}></span>
            {status?.online ? 'En ligne' : 'Hors ligne'}
          </span>
        </div>

        {/* Éclairage */}
        <div className="mb-6">
          <p className="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
            <span>{status?.led_on ? '💡' : '🌑'}</span> ÉCLAIRAGE
          </p>
          <div className="flex gap-2">
            <button 
              onClick={() => onSendCommand('led_on')} 
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                status?.led_on 
                  ? 'bg-amber-400 text-white border-amber-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-amber-300 hover:text-amber-600'
              }`}
            >
              Allumé
            </button>
            <button 
              onClick={() => onSendCommand('led_off')}
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                !status?.led_on 
                  ? 'bg-gray-400 text-white border-gray-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
              }`}
            >
              Éteint
            </button>
          </div>
        </div>

        {/* Climatisation */}
        <div className="mb-6">
          <p className="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
            <span>❄️</span> CLIMATISATION
          </p>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-gray-500">{motorPercent}%</span>
            <div className="flex-1 h-1 bg-gray-100 rounded-full">
              <div 
                className="h-full bg-sky-400 rounded-full transition-all duration-300" 
                style={{width: `${motorPercent}%`}}
              />
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <button 
              onClick={() => onSendCommand('motor_on')}
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                status?.motor_on 
                  ? 'bg-sky-400 text-white border-sky-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-sky-300 hover:text-sky-600'
              }`}
            >
              Marche
            </button>
            <button 
              onClick={() => onSendCommand('motor_off')}
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                !status?.motor_on 
                  ? 'bg-gray-400 text-white border-gray-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
              }`}
            >
              Arrêt
            </button>
          </div>
          <div className="flex gap-1">
            {[80, 128, 192, 255].map((speed, i) => (
              <button 
                key={speed} 
                onClick={() => onSendCommand('motor_speed', String(speed))}
                className="flex-1 py-1.5 text-xs rounded border border-gray-200 text-gray-500 hover:border-sky-300 hover:text-sky-600 transition-colors"
              >
                {['Basse', 'Moy.', 'Haute', 'Max'][i]}
              </button>
            ))}
          </div>
        </div>

        {/* Porte */}
        <div className="mb-6">
          <p className="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
            <span>🚪</span> PORTE
          </p>
          <p className="text-xs text-gray-500 mb-3 flex items-center gap-1.5">
            <span>{doorIcon}</span> {doorState}
          </p>
          <div className="flex gap-2">
            {[[0, 'Fermer'], [45, 'Entrouvrir'], [90, 'Ouvrir']].map(([angle, label]) => (
              <button 
                key={angle} 
                onClick={() => onSendCommand('servo_angle', String(angle))}
                className={`flex-1 py-2 text-xs rounded border transition-colors ${
                  (status?.servo_angle || 90) === angle 
                    ? 'bg-indigo-400 text-white border-indigo-400' 
                    : 'bg-white text-gray-500 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Service de chambre */}
        <div>
          <p className="text-xs text-gray-400 mb-3 flex items-center gap-1.5">
            <span>🛎️</span> SERVICE DE CHAMBRE
          </p>
          {status?.buzzer_on && (
            <p className="text-xs text-amber-500 mb-3 flex items-center gap-1.5">
              <span>🔔</span> Appel en cours
            </p>
          )}
          <div className="flex gap-2">
            {/* <button 
              onClick={() => onSendCommand('buzzer_on', '0')}
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                status?.buzzer_on 
                  ? 'bg-amber-400 text-white border-amber-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-amber-300 hover:text-amber-600'
              }`}
            >
              Appeler
            </button> */}
            <button 
              onClick={() => onSendCommand('buzzer_off')}
              className={`flex-1 py-2 text-xs rounded border transition-colors ${
                !status?.buzzer_on 
                  ? 'bg-gray-400 text-white border-gray-400' 
                  : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
              }`}
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-6 py">
        {/* Logo + Titre */}
        <div className="mb-4">
          <div className="flex items-center gap-3 ">
            <img src='/logoicon.png' className='w-32'/>
            <div>
              <h1 className="text-xl font-medium text-gray-900">Smart Hotel</h1>
              <p className="text-xs text-gray-400 mt-0.5">Gestion des chambres</p>
            </div>
          </div>
        </div>

        {/* Température */}
        <div className="mb-16">
          <p className="text-xs text-gray-400 mb-4">CONDITIONS</p>
          <div className="flex gap-12">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-orange-400">🌡️</span>
                <p className="text-4xl font-light text-gray-900">
                  {temperature.temp !== null ? `${temperature.temp.toFixed(1)}°` : '--°'}
                </p>
              </div>
              <p className="text-xs text-gray-400">Température</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-blue-400">💧</span>
                <p className="text-4xl font-light text-gray-900">
                  {temperature.hum !== null ? `${temperature.hum.toFixed(1)}%` : '--%'}
                </p>
              </div>
              <p className="text-xs text-gray-400">Humidité</p>
            </div>
          </div>
        </div>

        {/* Chambres */}
        <div className="grid grid-cols-2 gap-8">
          <ChambreCard 
            numero={1} 
            status={chambre1} 
            onSendCommand={(action, value) => sendCommand(1, action, value)}
          />
          <ChambreCard 
            numero={2} 
            status={chambre2} 
            onSendCommand={(action, value) => sendCommand(2, action, value)}
          />
        </div>
      </div>
    </div>
  )
}