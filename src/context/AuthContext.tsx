// // app/context/AuthContext.tsx
// 'use client'

// import { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react'
// import { supabase } from '@/lib/supabase'
// import { useRouter } from 'next/navigation'

// export type UserRole = 'agent' | 'manager' | 'client'

// export type User = {
//   id: string
//   email: string
//   username: string
//   password?: string
//   role: UserRole
//   genre: 'M' | 'F' | null
//   telephone: string | null
//   photo_profil: string | null 
//   first_login: boolean
//   created_at: string
//   updated_at: string
// }

// type AuthContextType = {
//   user: User | null
//   isAuthenticated: boolean
//   login: (email: string, password: string) => Promise<{ 
//     success: boolean
//     error?: string
//     requiresPasswordChange?: boolean 
//   }>
//   logout: () => void
//   updateUser: (user: User) => void
//   loading: boolean
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined)
// const USER_STORAGE_KEY = 'sonas-user'
// const SESSION_DURATION = 30 * 60 * 1000 // 30 minutes

// export function AuthProvider({ children }: { children: ReactNode }) {
//   const [user, setUser] = useState<User | null>(null)
//   const [loading, setLoading] = useState(true)
//   const timeoutRef = useRef<NodeJS.Timeout | null>(null)
//   const router = useRouter()

//   const cleanup = () => {
//     if (timeoutRef.current) {
//       clearTimeout(timeoutRef.current)
//       timeoutRef.current = null
//     }
//   }

//   const setSessionTimeout = () => {
//     cleanup()
//     timeoutRef.current = setTimeout(() => {
//       logout()
//       router.push('/login')
//     }, SESSION_DURATION)
//   }

//   const logout = () => {
//     localStorage.removeItem(USER_STORAGE_KEY)
//     setUser(null)
//     cleanup()
//   }

//   const updateUser = (updatedUser: User) => {
//     setUser(updatedUser)
//     localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
//     setSessionTimeout()
//   }

//   const login = async (email: string, password: string) => {
//     try {
//       // Chercher l'utilisateur par email
//       const { data: userData, error: userError } = await supabase
//         .from('users')
//         .select('*')
//         .eq('email', email.toLowerCase().trim())
//         .single()

//       if (userError || !userData) {
//         return { success: false, error: 'Email ou mot de passe incorrect' }
//       }

//       // Vérifier le mot de passe
//       if (userData.password !== password) {
//         return { success: false, error: 'Email ou mot de passe incorrect' }
//       }

//       // Rôles valides
//       const validRoles: UserRole[] = ['agent', 'manager', 'client']
//       if (!validRoles.includes(userData.role as UserRole)) {
//         return { success: false, error: 'Rôle utilisateur invalide' }
//       }

//       const loggedUser: User = {
//         id: userData.id,
//         email: userData.email,
//         username: userData.username,
//         role: userData.role,
//         telephone: userData.telephone,
//         genre: userData.genre,
//         photo_profil: userData.photo_profil,
//         first_login: userData.first_login,
//         created_at: userData.created_at,
//         updated_at: userData.updated_at,
//       }

//       // Si première connexion
//       if (userData.first_login === true) {
//         setUser(loggedUser)
//         localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser))
//         return { success: true, requiresPasswordChange: true }
//       }

//       // Connexion normale
//       setUser(loggedUser)
//       localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser))
//       setSessionTimeout()

//       return { success: true, requiresPasswordChange: false }

//     } catch (error) {
//       console.error('Login error:', error)
//       return { success: false, error: 'Erreur de connexion au serveur' }
//     }
//   }

//   // Vérifier la session au chargement
//   useEffect(() => {
//     const checkAuth = () => {
//       const storedUser = localStorage.getItem(USER_STORAGE_KEY)
      
//       if (storedUser) {
//         try {
//           const userData = JSON.parse(storedUser) as User
//           setUser(userData)
//           setSessionTimeout()
//         } catch (error) {
//           logout()
//         }
//       }
//       setLoading(false)
//     }

//     checkAuth()
//     return () => cleanup()
//   }, [])

//   // Rafraîchir le timeout sur activité
//   useEffect(() => {
//     if (!user) return

//     const resetTimer = () => {
//       cleanup()
//       timeoutRef.current = setTimeout(() => {
//         logout()
//         router.push('/login')
//       }, SESSION_DURATION)
//     }

//     const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
//     events.forEach(event => window.addEventListener(event, resetTimer))

//     return () => {
//       events.forEach(event => window.removeEventListener(event, resetTimer))
//     }
//   }, [user, router])

//   return (
//     <AuthContext.Provider value={{ 
//       user, 
//       isAuthenticated: !!user, 
//       login, 
//       logout, 
//       updateUser,
//       loading 
//     }}>
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export function useAuth() {
//   const context = useContext(AuthContext)
//   if (context === undefined) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// }

// // Hook pour les rôles
// export function useRole() {
//   const { user } = useAuth()
  
//   return {
//     isAgent: user?.role === 'agent',
//     isManager: user?.role === 'manager',
//     isClient: user?.role === 'client',
//     role: user?.role,
//     hasRole: (roles: UserRole | UserRole[]) => {
//       if (!user) return false
//       if (Array.isArray(roles)) {
//         return roles.includes(user.role)
//       }
//       return user.role === roles
//     }
//   }
// }

// app/context/AuthContext.tsx
'use client'

import { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export type UserRole = 'agent' | 'manager' | 'client'

export type User = {
  id: string
  email: string
  username: string
  password?: string
  role: UserRole
  genre: 'M' | 'F' | null
  telephone: string | null
  photo_profil: string | null 
  first_login: boolean
  created_at: string
  updated_at: string
}

type LoginResult = { 
  success: boolean
  error?: string
  requiresPasswordChange?: boolean
  user?: User // Ajout de user dans le type de retour
}

type AuthContextType = {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<LoginResult>
  logout: () => void
  updateUser: (user: User) => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)
const USER_STORAGE_KEY = 'sonas-user'
const SESSION_DURATION = 30 * 60 * 1000 // 30 minutes

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const router = useRouter()

  const cleanup = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  const setSessionTimeout = () => {
    cleanup()
    timeoutRef.current = setTimeout(() => {
      logout()
      router.push('/login')
    }, SESSION_DURATION)
  }

  const logout = () => {
    localStorage.removeItem(USER_STORAGE_KEY)
    setUser(null)
    cleanup()
  }

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser))
    setSessionTimeout()
  }

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      // Chercher l'utilisateur par email
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase().trim())
        .single()

      if (userError || !userData) {
        return { success: false, error: 'Email ou mot de passe incorrect' }
      }

      // Vérifier le mot de passe
      if (userData.password !== password) {
        return { success: false, error: 'Email ou mot de passe incorrect' }
      }

      // Rôles valides
      const validRoles: UserRole[] = ['agent', 'manager', 'client']
      if (!validRoles.includes(userData.role as UserRole)) {
        return { success: false, error: 'Rôle utilisateur invalide' }
      }

      const loggedUser: User = {
        id: userData.id,
        email: userData.email,
        username: userData.username,
        role: userData.role,
        telephone: userData.telephone,
        genre: userData.genre,
        photo_profil: userData.photo_profil,
        first_login: userData.first_login,
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      }

      // Si première connexion
      if (userData.first_login === true) {
        setUser(loggedUser)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser))
        return { success: true, requiresPasswordChange: true, user: loggedUser }
      }

      // Connexion normale
      setUser(loggedUser)
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(loggedUser))
      setSessionTimeout()

      return { success: true, requiresPasswordChange: false, user: loggedUser }

    } catch (error) {
      console.error('Login error:', error)
      return { success: false, error: 'Erreur de connexion au serveur' }
    }
  }

  // Vérifier la session au chargement
  useEffect(() => {
    const checkAuth = () => {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY)
      
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser) as User
          setUser(userData)
          setSessionTimeout()
        } catch (error) {
          logout()
        }
      }
      setLoading(false)
    }

    checkAuth()
    return () => cleanup()
  }, [])

  // Rafraîchir le timeout sur activité
  useEffect(() => {
    if (!user) return

    const resetTimer = () => {
      cleanup()
      timeoutRef.current = setTimeout(() => {
        logout()
        router.push('/login')
      }, SESSION_DURATION)
    }

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach(event => window.addEventListener(event, resetTimer))

    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer))
    }
  }, [user, router])

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      login, 
      logout, 
      updateUser,
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Hook pour les rôles
export function useRole() {
  const { user } = useAuth()
  
  return {
    isAgent: user?.role === 'agent',
    isManager: user?.role === 'manager',
    isClient: user?.role === 'client',
    role: user?.role,
    hasRole: (roles: UserRole | UserRole[]) => {
      if (!user) return false
      if (Array.isArray(roles)) {
        return roles.includes(user.role)
      }
      return user.role === roles
    }
  }
}