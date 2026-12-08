'use client';

import { Twitter, Linkedin, Instagram, Facebook, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LandingFooter() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Features', href: '#features' },
      { label: 'How it Works', href: '/how-it-works' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'FAQ', href: '/faq' },
    ],
    resources: [
      { label: 'Avrupa Portekizcesi · A2', href: '/portekizce-a2.html' },
      { label: 'Blog', href: '#' },
      { label: 'Documentation', href: '#' },
      { label: 'Support', href: '#' },
      { label: 'API', href: '#' },
    ],
    company: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Privacy', href: '/privacy-policy' },
      { label: 'Terms', href: '/terms-of-service' },
    ],
  };

  return (
    <footer className="relative bg-muted border-t-4 border-black">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-grid-pattern" />

      <div className="relative max-w-[1600px] mx-auto px-6 md:px-12 py-16 md:py-24">
        {/* Main Grid - 5 columns on desktop */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand Column - 2 columns */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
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
            <p className="swiss-body text-sm max-w-xs">
              Master new languages through intelligent reading and vocabulary building.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <SocialLink href="#" icon={Twitter} label="Twitter" />
              <SocialLink href="#" icon={Linkedin} label="LinkedIn" />
              <SocialLink href="#" icon={Instagram} label="Instagram" />
              <SocialLink href="#" icon={Facebook} label="Facebook" />
            </div>
          </div>

          {/* Links Columns - 3 columns */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {/* Product */}
            <div className="space-y-4">
              <h4 className="swiss-label">
                PRODUCT
              </h4>
              <ul className="space-y-2">
                {footerLinks.product.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="swiss-body text-sm hover:text-accent transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div className="space-y-4">
              <h4 className="swiss-label">
                RESOURCES
              </h4>
              <ul className="space-y-2">
                {footerLinks.resources.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="swiss-body text-sm hover:text-accent transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-4">
              <h4 className="swiss-label">
                COMPANY
              </h4>
              <ul className="space-y-2">
                {footerLinks.company.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="swiss-body text-sm hover:text-accent transition-colors duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t-4 border-black flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="swiss-label text-black/60">
            © {currentYear} WORDSCOPEAI. ALL RIGHTS RESERVED.
          </p>
          
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="swiss-label text-sm hover:text-accent transition-colors duration-150">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="swiss-label text-sm hover:text-accent transition-colors duration-150">
              Terms of Service
            </Link>
            <Link href="/cookie-policy" className="swiss-label text-sm hover:text-accent transition-colors duration-150">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-12 h-12 border-4 border-black flex items-center justify-center hover:bg-accent hover:border-accent transition-all duration-150"
      aria-label={label}
    >
      <Icon className="w-5 h-5 hover:text-white transition-colors duration-150" />
    </a>
  );
}

