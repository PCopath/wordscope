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
    console.log('🔧 Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'Set' : 'Missing')
    console.log('🔧 Supabase Anon Key:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Set' : 'Missing')
    console.log('🔧 Full URL:', process.env.NEXT_PUBLIC_SUPABASE_URL)
    console.log('🔧 Key prefix:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) + '...')
  }, [])

  const createUserProfile = useCallback(async (userId: string) => {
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
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        avatar_url: user.user_metadata?.avatar_url || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error } = await supabase
        .from('profiles')
        .insert(profileData)
        .select()
        .single()

      if (error) {
        console.error('❌ Error creating profile:', error)
        return
      }

      console.log('✅ Profile created successfully:', data)
      setAppUser(data)
    } catch (error) {
      console.error('❌ Error creating user profile:', error)
    }
  }, [supabase])

  const fetchUserProfile = useCallback(async (userId: string) => {
    try {
      console.log('🔍 Fetching profile for user:', userId)
      
      // Use maybeSingle() instead of single() to avoid 406 errors
      // maybeSingle() returns null if no row found, single() throws an error
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        // Check if it's a "not found" error (406 or 404) or a real error
        if (error.code === 'PGRST116' || error.message?.includes('No rows found')) {
          // Profile doesn't exist, create one
          console.log('⚠️ Profile not found, creating one...')
          await createUserProfile(userId)
          return
        } else {
          // Real error (like 406)
          console.error('❌ Error fetching profile:', error)
          // Try to create profile anyway as fallback
          console.log('⚠️ Attempting to create profile as fallback...')
          await createUserProfile(userId)
          return
        }
      }

      if (!data) {
        // No profile found, create one
        console.log('⚠️ Profile not found (null data), creating one...')
        await createUserProfile(userId)
        return
      }

      console.log('✅ Profile fetched:', data)
      setAppUser(data as AppUser | null)
    } catch (error) {
      console.error('❌ Error fetching user profile:', error)
      // Try to create profile as fallback
      try {
        console.log('⚠️ Attempting to create profile as fallback after error...')
        await createUserProfile(userId)
      } catch (createError) {
        console.error('❌ Failed to create profile as fallback:', createError)
        // Continue without profile data
      }
    }
  }, [supabase, createUserProfile])

  useEffect(() => {
    // Get initial session with better error handling
    const getInitialSession = async () => {
      console.log('🔍 Getting initial session...')
      
      try {
        // Try to get session without timeout first
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('❌ Error getting session:', error)
          // Continue without session
          setUser(null)
          setAppUser(null)
          setLoading(false)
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
        console.log('⚠️ Continuing without authentication - this is normal')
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

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state change:', event, session?.user?.email)
        
        try {
          setUser(session?.user ?? null)
          
          if (session?.user) {
            console.log('👤 User authenticated, fetching profile...')
            await fetchUserProfile(session.user.id)
          } else {
            console.log('❌ User signed out')
            setAppUser(null)
          }
        } catch (error) {
          console.error('❌ Error in auth state change:', error)
          // Continue with current state
        } finally {
          setLoading(false)
        }
      }
    )

    return () => {
      clearTimeout(timeoutId)
      subscription.unsubscribe()
    }
  }, [fetchUserProfile, supabase.auth])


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
