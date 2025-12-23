'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import { User as AppUser } from '@/types/supabase'

interface AuthContextType {
  user: User | null
  appUser: AppUser | null
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [appUser, setAppUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  // Debug: Check if Supabase client is properly configured
  useEffect(() => {
  }, [])

  const createUserProfile = useCallback(async (userId: string) => {
    try {
      
      // Get user info from auth
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        return
      }

      const profileData = {
        id: userId,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        avatar_url: user.user_metadata?.avatar_url || null,
        interface_language: 'en',
        default_source_language: 'en',
        default_target_language: 'tr',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single()

      if (error) {
        return
      }

      setAppUser(data)
    } catch {
    }
  }, [supabase])

  const fetchUserProfile = useCallback(async (userId: string) => {
    try {
      
      // Add timeout to prevent hanging
      const profilePromise = supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Profile fetch timeout')), 10000)
      )

      const { data, error } = await Promise.race([profilePromise, timeoutPromise]) as { data: unknown; error: unknown }

      if (error) {
        await createUserProfile(userId)
        return
      }

      setAppUser(data as AppUser | null)
    } catch {
      // Continue without profile data
    }
  }, [supabase, createUserProfile])

  useEffect(() => {
    // Get initial session with better error handling
    const getInitialSession = async () => {
      
      try {
        // Try to get session without timeout first
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          // Continue without session
          setUser(null)
          setAppUser(null)
          setLoading(false)
          return
        }
        
        setUser(session?.user ?? null)
        
        if (session?.user) {
          await fetchUserProfile(session.user.id)
        } else {
        }
        
      } catch {
        // Continue without session
        setUser(null)
        setAppUser(null)
      } finally {
        setLoading(false)
      }
    }

    // Add a small delay to prevent race conditions
    const timeoutId = setTimeout(() => {
      getInitialSession()
    }, 100)

    return () => clearTimeout(timeoutId)

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        
        try {
          setUser(session?.user ?? null)
          
          if (session?.user) {
            await fetchUserProfile(session.user.id)
          } else {
            setAppUser(null)
          }
        } catch {
          // Continue with current state
        } finally {
          setLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [fetchUserProfile, supabase.auth])


  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: 'select_account'
          }
        }
      })

      if (error) {
        throw error
      }
    } catch (error) {
      throw error
    }
  }

  const signOut = async () => {
    try {
      
      // Try Supabase signOut first
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        // Don't throw error, continue with manual cleanup
      } else {
      }
      
      // Manual cleanup as backup
      
      // Clear local state
      setUser(null)
      setAppUser(null)
      
      // Clear any local storage
      if (typeof window !== 'undefined') {
        localStorage.clear()
        sessionStorage.clear()
      }
      
      
    } catch {
      // Even if there's an error, try manual cleanup
      setUser(null)
      setAppUser(null)
      if (typeof window !== 'undefined') {
        localStorage.clear()
        sessionStorage.clear()
      }
    }
  }

  const value = {
    user,
    appUser,
    loading,
    signInWithGoogle,
    signOut
  }

  return (
    <AuthContext.Provider value={value}>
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

export function useUser() {
  const { user, appUser } = useAuth()
  return { user, appUser }
}
