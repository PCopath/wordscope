'use client';

import { Menu, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { SwissButton } from '@/components/swiss';

export default function LandingHeader() {
  const { user } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'How it Works', href: '/how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '/faq' },
  ];

  return (
    <header
      className="sticky top-0 z-20 bg-white border-b-4 border-black"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
      }}
    >
      <div className="max-w-[1600px] mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between gap-4 py-4 md:py-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/Cat_logo.png"
              alt="WordScopeAI"
              width={40}
              height={40}
              className="w-10 h-10"
            />
            <span className="swiss-heading-sm">
              WORDSCOPEAI
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="swiss-nav-link swiss-label"
                data-text={link.label}
              >
                <span>{link.label}</span>
              </Link>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <SwissButton
                href="/app"
                variant="primary"
                className="hidden md:inline-flex"
              >
                Get Started
              </SwissButton>
            ) : (
              <>
                <SwissButton
                  href="/login"
                  variant="secondary"
                  className="hidden md:inline-flex"
                >
                  Sign In
                </SwissButton>
                <SwissButton
                  href="/login"
                  variant="accent"
                  className="hidden md:inline-flex"
                >
                  Get Started
                </SwissButton>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 border-4 border-black bg-white hover:bg-black hover:text-white transition-all duration-150 min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t-4 border-black py-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-4 py-3 swiss-label hover:bg-black hover:text-white transition-all duration-150 border-b-2 border-black last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t-4 border-black space-y-2 px-4">
              {user ? (
                <SwissButton
                  href="/app"
                  variant="primary"
                  className="w-full"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Get Started
                </SwissButton>
              ) : (
                <>
                  <SwissButton
                    href="/login"
                    variant="secondary"
                    className="w-full mb-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In
                  </SwissButton>
                  <SwissButton
                    href="/login"
                    variant="accent"
                    className="w-full"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Get Started
                  </SwissButton>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

