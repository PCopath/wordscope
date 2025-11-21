'use client';

import { motion } from 'framer-motion';
import { BookMarked, HelpCircle, FileText, Github, Mail, Twitter, Linkedin, type LucideIcon } from 'lucide-react';
import { fadeInUp, smoothTransition } from '@/lib/animations';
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
      { label: 'How it Works', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
      { label: 'FAQ', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
      { label: 'Updates', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
    ],
    legal: [
      { label: 'Privacy Policy', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
      { label: 'Terms of Service', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
      { label: 'Cookie Policy', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Coming soon'); } },
    ],
  };

  return (
    <motion.footer
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={fadeInUp}
      transition={smoothTransition}
      className="border-t border-primary/10 mt-12 relative z-10"
      style={{
        background: 'var(--footer-bg)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 mb-8">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 transition-transform duration-300 group-hover:scale-110">
                <Image
                  src="/Cat_logo.png"
                  alt="WordScopeAI"
                  fill
                  className="object-contain"
                />
              </div>
              <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
                WordScopeAI
              </span>
            </Link>
            <p className="text-xs text-muted-foreground/80 leading-relaxed max-w-xs">
              Your intelligent reading companion. Master new languages naturally.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <SocialLink href="#" icon={Twitter} label="Twitter" />
              <SocialLink href="#" icon={Github} label="GitHub" />
              <SocialLink href="#" icon={Linkedin} label="LinkedIn" />
            </div>
          </div>

          {/* Links Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {/* Product */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                <BookMarked className="w-3.5 h-3.5 text-primary" />
                Product
              </h4>
              <ul className="space-y-2">
                {footerLinks.product.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 hover:translate-x-0.5 duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                <HelpCircle className="w-3.5 h-3.5 text-primary" />
                Resources
              </h4>
              <ul className="space-y-2">
                {footerLinks.resources.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={link.onClick}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 cursor-pointer hover:translate-x-0.5 duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-primary" />
                Legal
              </h4>
              <ul className="space-y-2">
                {footerLinks.legal.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={link.onClick}
                      className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 cursor-pointer hover:translate-x-0.5 duration-200"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground/60">
            © {currentYear} WordScopeAI Inc. All rights reserved.
          </p>
          
          <div className="flex items-center gap-6 text-xs text-muted-foreground/60">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Systems Operational
            </span>
            <a href="mailto:hello@wordscope.ai" className="hover:text-primary transition-colors flex items-center gap-1">
              <Mail className="w-3 h-3" />
              hello@wordscope.ai
            </a>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}

function SocialLink({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-8 h-8 flex items-center justify-center rounded-full bg-muted/50 hover:bg-primary/10 hover:text-primary transition-all duration-200 text-muted-foreground border border-transparent hover:border-primary/20"
      aria-label={label}
    >
      <Icon className="w-4 h-4" />
    </a>
  );
}
