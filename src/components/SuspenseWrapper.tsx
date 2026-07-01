'use client'

import { Suspense, ComponentType, ReactNode } from 'react'
import { Loader } from '@/components/ui/Loader' // ou votre composant de chargement

interface SuspenseWrapperProps {
  children: ReactNode
  fallback?: ReactNode
}

export function SuspenseWrapper({ children, fallback }: SuspenseWrapperProps) {
  return (
    <Suspense fallback={fallback || <DefaultLoader />}>
      {children}
    </Suspense>
  )
}

function DefaultLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Chargement...</p>
      </div>
    </div>
  )
}

// HOC pour wrapper facilement des composants
export function withSuspense<P extends object>(
  Component: ComponentType<P>,
  fallback?: ReactNode
) {
  return function SuspenseWrappedComponent(props: P) {
    return (
      <Suspense fallback={fallback || <DefaultLoader />}>
        <Component {...props} />
      </Suspense>
    )
  }
}