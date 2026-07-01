// 'use client'

// import { useState } from 'react'
// import { useAuth } from '@/context/AuthContext'
// import { useRouter } from 'next/navigation'
// import { Shield, User, Lock, Eye, EyeOff, ArrowRight, Building2, Mail } from 'lucide-react'
// import { Loader } from '@/components/ui/Loader'

// export default function LoginPage() {
//   const [email, setEmail] = useState('')
//   const [password, setPassword] = useState('')
//   const [error, setError] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const { login } = useAuth()
//   const router = useRouter()

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault()
//     setError('')
//     setLoading(true)

//     try {
//       const result = await login(email, password)
      
//       if (result.success) {
//         if (result.requiresPasswordChange) {
//           router.push('/change-password')
//         } else {
//           router.push('/dashboard')
//         }
//       } else {
//         setError(result.error || 'Email ou mot de passe incorrect')
//       }
//     } catch (err) {
//       setError('Une erreur est survenue lors de la connexion')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="min-h-screen grid place-content-center bg-background">
//       <div className="flex items-center justify-center">
//         <div className="max-w-md w-full">
//           <div className="bg-white rounded-2xl shadow-xl p-8 border border-border">
//             <div className="text-center mb-8">
//               <img src='./logo1.png' className='w-20 h-auto mx-auto my-3'/>
//               <h2 className="text-2xl font-bold text-text-dark">Connexion</h2>
//               <p className="mt-2 text-sm text-gray-500">
//                 Accédez à votre espace de travail
//               </p>
//             </div>

//             {error && (
//               <div className="mb-6 bg-red-50 border-l-4 border-error p-4 rounded-r-lg">
//                 <div className="flex">
//                   <div className="flex-shrink-0">
//                     <svg className="h-5 w-5 text-error" viewBox="0 0 20 20" fill="currentColor">
//                       <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
//                     </svg>
//                   </div>
//                   <div className="ml-3">
//                     <p className="text-sm text-red-700">{error}</p>
//                   </div>
//                 </div>
//               </div>
//             )}

//             <form onSubmit={handleSubmit} className="space-y-6">
//               <div>
//                 <label className="block text-sm font-medium text-text-dark mb-2">
//                   Email
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Mail className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value.toLowerCase())}
//                     className="block w-full pl-10 pr-3 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 text-sm"
//                     placeholder="exemple@email.com"
//                     required
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-text-dark mb-2">
//                   Mot de passe
//                 </label>
//                 <div className="relative">
//                   <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//                     <Lock className="h-5 w-5 text-gray-400" />
//                   </div>
//                   <input
//                     type={showPassword ? 'text' : 'password'}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     className="block w-full pl-10 pr-12 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 text-sm"
//                     placeholder="••••••••"
//                     required
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute inset-y-0 right-0 pr-3 flex items-center"
//                   >
//                     {showPassword ? (
//                       <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                     ) : (
//                       <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
//                     )}
//                   </button>
//                 </div>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {loading ? (
//                   <>
//                     <Loader size="sm" />
//                     <span className="ml-2">Connexion en cours...</span>
//                   </>
//                 ) : (
//                   <>
//                     Se connecter
//                     <ArrowRight className="ml-2 h-5 w-5" />
//                   </>
//                 )}
//               </button>
//             </form>
//           </div>

       
//         </div>
//       </div>
//     </div>
//   )
// }


// app/login/page.tsx
'use client'

import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Shield, User, Lock, Eye, EyeOff, ArrowRight, Building2, Mail, UserPlus } from 'lucide-react'
import { Loader } from '@/components/ui/Loader'
import { supabase } from '@/lib/supabase'
import { showToast } from '@/components/ui/Toast'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  
  // Form register
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    telephone: '',
    password: '123456',
    genre: 'M' as 'M' | 'F'
  })
  
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    setLoading(true)

    try {
      const result = await login(email, password)
      
      if (result.success) {
        setSuccessMessage('Connexion réussie, redirection...')
        
        setTimeout(() => {
          if (result.requiresPasswordChange) {
            router.push('/change-password')
          } else if (result.user?.role === 'client') {
            router.push('/client/dashboard')
          } else {
            router.push('/dashboard')
          }
        }, 500)
      } else {
        setError(result.error || 'Email ou mot de passe incorrect')
      }
    } catch (err) {
      setError('Une erreur est survenue lors de la connexion')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMessage('')
    setLoading(true)

    try {
      // Vérifier si l'email existe déjà
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', registerForm.email.toLowerCase().trim())
        .single()

      if (existingUser) {
        setError('Cet email est déjà utilisé. Veuillez vous connecter.')
        setLoading(false)
        return
      }

      // Créer le compte client
      const { error: createError } = await supabase
        .from('users')
        .insert([{
          username: registerForm.username,
          email: registerForm.email.toLowerCase().trim(),
          password: registerForm.password,
          telephone: registerForm.telephone || null,
          role: 'client',
          genre: registerForm.genre,
          first_login: true
        }])

      if (createError) throw createError

      setSuccessMessage('Compte créé avec succès ! Vous pouvez maintenant vous connecter.')
      
      // Reset et retour au login
      setTimeout(() => {
        setShowRegister(false)
        setRegisterForm({
          username: '',
          email: '',
          telephone: '',
          password: '123456',
          genre: 'M'
        })
        setEmail(registerForm.email)
        setSuccessMessage('Compte créé ! Connectez-vous avec vos identifiants.')
      }, 1500)

    } catch (error: any) {
      setError(error.message || 'Erreur lors de la création du compte')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
         <img src='/logoicon.png' className='w-24 mx-auto'/>
          <h1 className="text-2xl font-semibold text-gray-900">
            {showRegister ? 'Créer un compte' : 'Connexion'}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {showRegister 
              ? 'Rejoignez-nous et réservez votre séjour'
              : 'Accédez à votre espace personnel'
            }
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <svg className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Formulaire Login */}
        {!showRegister ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value.toLowerCase())}
                    className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-200 focus:border-gray-300 transition-all text-sm"
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-200 focus:border-gray-300 transition-all text-sm"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader size="sm" />
                    <span className="ml-2">Connexion...</span>
                  </>
                ) : (
                  <>
                    Se connecter
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Lien création compte */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-sm text-gray-500 text-center mb-3">
                Vous n'avez pas de compte ?
              </p>
              <button
                onClick={() => {
                  setShowRegister(true)
                  setError('')
                  setSuccessMessage('')
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all"
              >
                <UserPlus className="h-4 w-4" />
                Créer un compte client
              </button>
            </div>
          </div>
        ) : (
          /* Formulaire Register */
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nom complet *
                </label>
                <input
                  type="text"
                  value={registerForm.username}
                  onChange={(e) => setRegisterForm({...registerForm, username: e.target.value})}
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-200 focus:border-gray-300 transition-all text-sm"
                  placeholder="Jean Dupont"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-200 focus:border-gray-300 transition-all text-sm"
                  placeholder="votre@email.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={registerForm.telephone}
                  onChange={(e) => setRegisterForm({...registerForm, telephone: e.target.value})}
                  className="block w-full px-3 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-200 focus:border-gray-300 transition-all text-sm"
                  placeholder="+243 123 456 789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Genre
                </label>
                <div className="flex gap-3">
                  <label className="flex-1">
                    <input
                      type="radio"
                      name="genre"
                      value="M"
                      checked={registerForm.genre === 'M'}
                      onChange={(e) => setRegisterForm({...registerForm, genre: e.target.value as 'M' | 'F'})}
                      className="sr-only peer"
                    />
                    <div className="text-center py-2.5 px-4 border border-gray-200 rounded-lg text-sm peer-checked:bg-gray-900 peer-checked:text-white peer-checked:border-gray-900 cursor-pointer transition-all">
                      Homme
                    </div>
                  </label>
                  <label className="flex-1">
                    <input
                      type="radio"
                      name="genre"
                      value="F"
                      checked={registerForm.genre === 'F'}
                      onChange={(e) => setRegisterForm({...registerForm, genre: e.target.value as 'M' | 'F'})}
                      className="sr-only peer"
                    />
                    <div className="text-center py-2.5 px-4 border border-gray-200 rounded-lg text-sm peer-checked:bg-gray-900 peer-checked:text-white peer-checked:border-gray-900 cursor-pointer transition-all">
                      Femme
                    </div>
                  </label>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">
                <p>Mot de passe par défaut : <span className="font-mono font-medium text-gray-900">123456</span></p>
                <p className="text-xs text-gray-400 mt-1">Vous pourrez le modifier après la connexion</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader size="sm" />
                    <span className="ml-2">Création...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Créer mon compte
                  </>
                )}
              </button>
            </form>

            {/* Retour login */}
            <div className="mt-6 pt-5 border-t border-gray-100">
              <p className="text-sm text-gray-500 text-center mb-3">
                Vous avez déjà un compte ?
              </p>
              <button
                onClick={() => {
                  setShowRegister(false)
                  setError('')
                  setSuccessMessage('')
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all"
              >
                <ArrowRight className="h-4 w-4" />
                Se connecter
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}