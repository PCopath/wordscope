'use client'

import { createContext, useContext, useEffect, useState } from 'react'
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
    console.log('🔧 Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing')
    console.log('🔧 Supabase Anon Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Missing')
    console.log('🔧 Full URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log('🔧 Key prefix:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...')
  }, [])

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      console.log('🔍 Getting initial session...')
      
      try {
        // Add timeout to prevent hanging - increased to 60 seconds
        const sessionPromise = supabase.auth.getSession()
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Session timeout')), 60000)
        )
        
        const { data: { session }, error } = await Promise.race([sessionPromise, timeoutPromise]) as any
        
        if (error) {
          console.error('❌ Error getting session:', error)
          // Don't set loading to false immediately on error, let it retry
          return
        }
        
        console.log('📡 Initial session:', session)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          console.log('👤 User found, fetching profile...')
          await fetchUserProfile(session.user.id)
        } else {
          console.log('❌ No user in session')
        }
        
      } catch (error) {
        console.error('❌ Session loading error:', error)
        // If it's a timeout error, try again without timeout
        if (error instanceof Error && error.message === 'Session timeout') {
          console.log('🔄 Retrying session fetch without timeout...')
          try {
            const { data: { session }, error: retryError } = await supabase.auth.getSession()
            if (!retryError) {
              console.log('📡 Retry successful, session:', session)
              setUser(session?.user ?? null)
              if (session?.user) {
                await fetchUserProfile(session.user.id)
              }
            }
          } catch (retryError) {
            console.error('❌ Retry also failed:', retryError)
          }
        }
      } finally {
        setLoading(false)
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state change:', event, session?.user?.email)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          console.log('👤 User authenticated, fetching profile...')
          await fetchUserProfile(session.user.id)
        } else {
          console.log('❌ User signed out')
          setAppUser(null)
        }
        
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId: string) => {
    try {
      console.log('🔍 Fetching profile for user:', userId)
      
      // Wait a bit for session to be fully established
      await new Promise(resolve => setTimeout(resolve, 100))
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('❌ Error fetching user profile:', error)
        console.error('❌ Error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        })
        
        // If profile doesn't exist, try to create one
        if (error.code === 'PGRST116' || error.message?.includes('No rows found')) {
          console.log('🔄 Profile not found, attempting to create...')
          await createUserProfile(userId)
          return
        }
        
        // For other errors, just log and continue
        console.warn('⚠️ Could not fetch profile, continuing without profile data')
        return
      }

      console.log('✅ Profile fetched:', data)
      setAppUser(data)
    } catch (error) {
      console.error('❌ Error fetching user profile:', error)
      console.error('❌ Error type:', typeof error)
      console.error('❌ Error constructor:', error?.constructor?.name)
    }
  }

  const createUserProfile = async (userId: string) => {
    try {
      console.log('🔄 Creating profile for user:', userId)
      
      // Get user info from auth
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        console.error('❌ Could not get user info for profile creation:', userError)
        return
      }

      const profileData = {
        id: userId,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single()

      if (error) {
        console.error('❌ Error creating user profile:', error)
        return
      }

      console.log('✅ Profile created successfully:', data)
      setAppUser(data)
    } catch (error) {
      console.error('❌ Error creating user profile:', error)
    }
  }

  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      })
      
      if (error) {
        console.error('Error signing in with Google:', error)
        throw error
      }
    } catch (error) {
      console.error('Error signing in with Google:', error)
      throw error
    }
  }

  const signOut = async () => {
    try {
      console.log('🔄 Signing out...')
      
      // Try Supabase signOut first
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.warn('⚠️ Supabase signOut error:', error)
        // Don't throw error, continue with manual cleanup
      } else {
        console.log('✅ Supabase signOut successful')
      }
      
      // Manual cleanup as backup
      console.log('🔄 Manual cleanup...')
      
      // Clear local state
      setUser(null)
      setAppUser(null)
      
      // Clear any local storage
      if (typeof window !== 'undefined') {
        localStorage.clear()
        sessionStorage.clear()
      }
      
      console.log('✅ Manual cleanup completed')
      
    } catch (error) {
      console.error('❌ Sign out error:', error)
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
