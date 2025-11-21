'use client';

import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { LANGUAGE_DETAILS } from '@/lib/constants/languages';

const locales = Object.keys(LANGUAGE_DETAILS);

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleChange = (newLocale: string) => {
    // pathname /en/dashboard -> split ['', 'en', 'dashboard']
    const segments = pathname.split('/');
    
    if (segments.length > 1) {
      segments[1] = newLocale;
      const newPath = segments.join('/');
      router.replace(newPath);
    } else {
      // If pathname is empty or root? Should not happen with current middleware
      router.replace(`/${newLocale}`);
    }
  };

  return (
    <div className="relative">
      <select 
        value={locale} 
        onChange={(e) => handleChange(e.target.value)}
        className="appearance-none bg-transparent border border-border rounded-lg pl-2 pr-6 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
      >
        {locales.map((l) => (
          <option key={l} value={l}>
            {LANGUAGE_DETAILS[l]?.flag} {l.toUpperCase()}
          </option>
        ))}
      </select>
      <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
    </div>
  );
}

