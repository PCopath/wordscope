'use client';

import { motion } from 'framer-motion';
import { BookMarked, HelpCircle, FileText, Github, Mail } from 'lucide-react';
import { fadeInUp, smoothTransition } from '@/lib/animations';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Ana Sayfa', href: '/' },
      { label: 'Kitaplarım', href: '/notebook' },
      { label: 'Quiz', href: '/quiz' },
    ],
    resources: [
      { label: 'Nasıl Kullanılır?', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Yakında eklenecek'); } },
      { label: 'SSS', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Yakında eklenecek'); } },
      { label: 'Dokümantasyon', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Yakında eklenecek'); } },
    ],
    legal: [
      { label: 'Gizlilik Politikası', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Yakında eklenecek'); } },
      { label: 'Kullanım Koşulları', href: '#', onClick: (e: React.MouseEvent) => { e.preventDefault(); alert('Yakında eklenecek'); } },
    ],
  };

  return (
    <motion.footer
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      transition={smoothTransition}
      className="border-t border-primary/20 mt-12"
      style={{
        background: 'var(--footer-bg)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8 lg:py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-6 md:mb-8">
          {/* Brand Section */}
          <motion.div
            variants={fadeInUp}
            className="space-y-4"
          >
            <div className="flex items-center gap-0">
              <Image
                src="/Cat_logo.png"
                alt="WordScopeAI"
                width={64}
                height={64}
                className="w-16 h-16 -mr-1"
              />
              <h3 className="text-xl font-semibold text-foreground -ml-1">WordScopeAI</h3>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              İngilizce öğrenme yolculuğunuzda yanınızda. Akıllı okuma yardımcısı ile kelimelerinizi keşfedin ve öğrenin.
            </p>
          </motion.div>

          {/* Product Links */}
          <motion.div
            variants={fadeInUp}
            className="space-y-4"
          >
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
              <BookMarked className="w-4 h-4" />
              Ürün
            </h4>
            <ul className="space-y-2 md:space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 min-h-[44px] py-1"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Resources Links */}
          <motion.div
            variants={fadeInUp}
            className="space-y-4"
          >
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Kaynaklar
            </h4>
            <ul className="space-y-2 md:space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={link.onClick}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px] py-1"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Legal & Contact */}
          <motion.div
            variants={fadeInUp}
            className="space-y-4"
          >
            <h4 className="text-sm font-semibold text-foreground uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Yasal & İletişim
            </h4>
            <ul className="space-y-2 md:space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={link.onClick}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 cursor-pointer min-h-[44px] py-1"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-2 space-y-2">
              <a
                href="mailto:info@wordscope.ai"
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 min-h-[44px] py-1"
              >
                <Mail className="w-4 h-4" />
                İletişim
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          variants={fadeInUp}
          className="pt-8 border-t border-border"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground/70 text-center md:text-left">
              © {currentYear} WordScopeAI. Tüm hakları saklıdır.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
