'use client';

import { BookMarked, HelpCircle, FileText, Github, Mail, Twitter, Linkedin, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Home', href: '/' },
      { label: 'My Notebook', href: '/notebook' },
      { label: 'Quiz', href: '/quiz' },
    ],
    resources: [
      { label: 'How it Works', href: '/how-it-works' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Updates', href: '/updates' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
      { label: 'Cookie Policy', href: '/cookie-policy' },
    ],
  };

  return (
    <footer className="relative bg-muted border-t-4 border-black mt-12">
      {/* Background Pattern */}
      <div className="absolute inset-0 swiss-grid-pattern" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-16">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-12">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 flex-shrink-0">
                <Image
                  src="/Cat_logo.png"
                  alt="WordScopeAI"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="swiss-heading-sm">
                WORDSCOPEAI
              </span>
            </Link>
            <p className="swiss-body text-sm max-w-xs">
              Your intelligent reading companion. Master new languages naturally.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <SocialLink href="#" icon={Twitter} label="Twitter" />
              <SocialLink href="https://github.com/PCopath" icon={Github} label="GitHub" />
              <SocialLink href="https://www.linkedin.com/in/mehmet-yasir-balc%C4%B1-583b8b236" icon={Linkedin} label="LinkedIn" />
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Product */}
            <div className="space-y-4">
              <h4 className="swiss-label flex items-center gap-2">
                <BookMarked className="w-4 h-4" />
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
              <h4 className="swiss-label flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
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

            {/* Legal */}
            <div className="space-y-4">
              <h4 className="swiss-label flex items-center gap-2">
                <FileText className="w-4 h-4" />
                LEGAL
              </h4>
              <ul className="space-y-2">
                {footerLinks.legal.map((link) => (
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
            © {currentYear} WORDSCOPEAI · Mehmet Yasir Balcı. ALL RIGHTS RESERVED.
          </p>
          
          <div className="flex items-center gap-6">
            <a 
              href="mailto:hello@wordscope.ai" 
              className="swiss-label text-sm hover:text-accent transition-colors duration-150 flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              hello@wordscope.ai
            </a>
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
      className="w-12 h-12 border-4 border-black flex items-center justify-center hover:bg-accent hover:border-accent hover:text-white transition-all duration-150"
      aria-label={label}
    >
      <Icon className="w-5 h-5" />
    </a>
  );
}
