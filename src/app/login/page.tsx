'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { BookOpen, LogIn, Loader2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { fadeInUp, scaleIn } from '@/lib/animations'

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { signInWithGoogle } = useAuth()
  const router = useRouter()

  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true)
      setError(null)
      await signInWithGoogle()
      // Redirect will be handled by the auth callback
    } catch {
      setError('Giriş yapılırken bir hata oluştu. Lütfen tekrar deneyin.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="bg-card rounded-2xl shadow-xl border border-border p-8 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            variants={scaleIn}
            className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4"
          >
            <BookOpen className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="text-2xl font-bold text-foreground mb-2">
            WordScopeAI&apos;a Hoş Geldiniz
          </h1>
          <p className="text-muted-foreground">
            İngilizce kitaplarınızı yükleyin, kelimeleri öğrenin ve quiz yapın
          </p>
        </div>

        <div className="space-y-4">
          <motion.button
            variants={fadeInUp}
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-3 bg-card border border-border rounded-lg px-4 py-3 text-foreground font-medium hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <LogIn className="w-5 h-5" />
            )}
            {isLoading ? 'Giriş yapılıyor...' : 'Google ile Giriş Yap'}
          </motion.button>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-destructive/10 border border-destructive/20 rounded-lg p-3"
            >
              <p className="text-destructive text-sm">{error}</p>
            </motion.div>
          )}

          <div className="text-center">
            <button
              onClick={() => router.push('/')}
              className="text-primary hover:text-primary/80 text-sm font-medium"
            >
              Ana sayfaya dön
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center">
            Giriş yaparak kitaplarınızı kaydedebilir, kelimeleri not defterinize ekleyebilir ve quiz yapabilirsiniz.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
