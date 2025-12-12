# 🔒 React2Shell (CVE-2025-55182) Güvenlik Kontrol Listesi

Bu doküman, React Server Components güvenlik açığı (CVE-2025-55182) sonrası yapılması gereken kontrolleri ve iyileştirmeleri içerir.

## ✅ Tamamlanan İşlemler

- [x] **Next.js güncellemesi**: 15.5.4 → 15.5.9 (güvenlik patch)
- [x] **React güncellemesi**: 19.1.0 (zaten güncel)
- [x] **Build testi**: Başarılı, hata yok

## 🚨 Kritik: Potansiyel Compromise Kontrolü (Vercel Deployment)

Eğer projeniz **3 Aralık 2025'ten sonra** ve **15.5.9 güncellemesinden önce** Vercel'de canlıydı, aşağıdaki kontrolleri **mutlaka** yapın:

> **Not**: Bu checklist Vercel deployment için özelleştirilmiştir. Kendi sunucunuz varsa, "Sunucu/Container Kontrolü" bölümüne bakın.

### 1. Credential Rotation (Zorunlu)

Aşağıdaki tüm API key'leri ve secret'ları **hemen** değiştirin:

- [ ] **Supabase Keys**:
  - `NEXT_PUBLIC_SUPABASE_URL` (değiştirilemez, kontrol edin)
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Supabase Dashboard'dan yeni key oluşturun
  - Supabase Service Role Key (eğer kullanıyorsanız)

- [ ] **Google Translate API Key**:
  - Google Cloud Console → API & Services → Credentials
  - Mevcut key'i devre dışı bırakın, yeni key oluşturun

- [ ] **Hugging Face API Key**:
  - Hugging Face Settings → Access Tokens
  - Eski token'ı revoke edin, yeni token oluşturun

- [ ] **OpenAI API Key** (eğer kullanıyorsanız):
  - OpenAI Platform → API Keys
  - Eski key'i silin, yeni key oluşturun

- [ ] **Gemini API Key** (eğer kullanıyorsanız):
  - Google AI Studio → Get API Key
  - Yeni key oluşturun

### 2. Vercel Deployment Kontrolü

Vercel kullandığınız için aşağıdaki kontrolleri yapın:

- [ ] **Vercel Deployment History**: 
  - Vercel Dashboard → Your Project → Deployments
  - Son 7 günde beklenmeyen deployment var mı kontrol edin
  - Şüpheli commit'ler veya otomatik deployment'lar var mı?

- [ ] **Vercel Environment Variables**:
  - Vercel Dashboard → Project Settings → Environment Variables
  - Tüm environment variable'ların doğru olduğundan emin olun
  - Beklenmeyen veya değiştirilmiş variable'lar var mı?

- [ ] **Vercel Team Access**:
  - Vercel Dashboard → Team Settings → Members
  - Sadece gerekli kişilerin projeye erişimi olduğundan emin olun
  - Son zamanlarda yeni member eklenmiş mi kontrol edin

- [ ] **Vercel Functions Logs**:
  - Vercel Dashboard → Your Project → Functions → Logs
  - Anormal function execution'ları kontrol edin
  - Beklenmeyen error'lar veya timeout'lar var mı?

> **Kendi Sunucunuz Varsa**: Aşağıdaki "Sunucu/Container Kontrolü" bölümüne bakın.

### 3. Vercel Log Analizi

Vercel Dashboard'dan log'ları kontrol edin:

- [ ] **Vercel Analytics** (eğer aktifse):
  - Vercel Dashboard → Your Project → Analytics
  - Anormal traffic pattern'leri kontrol edin
  - Beklenmeyen ülke/IP'lerden gelen trafik var mı?

- [ ] **Vercel Logs**:
  - Vercel Dashboard → Your Project → Logs
  - Veya Vercel CLI ile: `vercel logs [deployment-url]`
  - **Anormal POST request'leri**: Özellikle `/api` veya Server Actions endpoint'lerine
  - **Yüksek execution time**: Normalden uzun süren request'ler (Vercel'de CPU kullanımı doğrudan görünmez)
  - **Şüpheli IP adresleri**: Bilinmeyen kaynaklardan gelen request'ler
  - **Error rate**: Ani error artışları

- [ ] **Vercel Real User Monitoring (RUM)**:
  - Eğer Vercel Analytics Pro kullanıyorsanız, anormal user behavior pattern'lerini kontrol edin

### 4. Database Kontrolü

- [ ] **Supabase audit logs**: Supabase Dashboard → Logs
- [ ] **Beklenmeyen data değişiklikleri**: Son 7 günde oluşturulmuş/değiştirilmiş kayıtlar
- [ ] **Yeni kullanıcılar**: Şüpheli hesap oluşturmaları

### 5. Vercel Environment Variables Güvenliği

- [ ] **Vercel Environment Variables**:
  - Vercel Dashboard → Project Settings → Environment Variables
  - Tüm key'lerin doğru olduğundan emin olun
  - Production, Preview, Development environment'ları için ayrı ayrı kontrol edin
  - Son değişiklik tarihlerini kontrol edin

- [ ] **Local .env.local**: 
  - Git'e commit edilmediğinden emin olun (`.gitignore` kontrolü)
  - Local development için kullanılan key'ler production key'lerinden farklı olmalı

- [ ] **Vercel Team Access**: 
  - Vercel Dashboard → Team Settings → Members
  - Sadece gerekli kişilerin environment variables'a erişimi olduğundan emin olun
  - Environment variable'ları görüntüleme yetkisi sınırlı tutulmalı

- [ ] **Vercel Secrets** (eğer kullanıyorsanız):
  - Vercel Dashboard → Team Settings → Secrets
  - Tüm secret'ların güncel olduğundan emin olun

## 🛡️ Güvenlik İyileştirmeleri

### Security Headers

`next.config.ts` dosyasına security headers eklendi:
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy

### Request Logging

Middleware'e request logging eklendi. Production'da anormal request'leri tespit etmek için:
- Şüpheli POST request'leri
- Büyük body size'ları
- Anormal user-agent'lar

### Rate Limiting (Vercel)

Vercel'de rate limiting:

- [ ] **Vercel Pro/Enterprise Plan**: 
  - Vercel Dashboard → Project Settings → Security
  - Built-in rate limiting özelliklerini aktifleştirin
  - IP-based rate limiting ayarlayın

- [ ] **Custom Rate Limiting** (Free plan için):
  - Middleware'de custom rate limiting implementasyonu
  - Vercel Edge Config veya Upstash Redis kullanarak rate limiting
  - Örnek: Aynı IP'den çok fazla request geldiğinde 429 döndürme

- [ ] **Vercel Web Application Firewall (WAF)**:
  - Vercel Enterprise plan'da mevcut
  - Otomatik DDoS koruması ve malicious request filtering

## 📋 Deployment Sonrası Kontrol

Her deployment sonrası:

- [ ] Build başarılı mı?
- [ ] Tüm sayfalar çalışıyor mu?
- [ ] Authentication flow çalışıyor mu?
- [ ] API endpoints çalışıyor mu?
- [ ] Log'larda anormal aktivite var mı?

## 🔄 Sürekli İyileştirme

- [ ] **Dependency güncellemeleri**: `npm audit` ile düzenli kontrol
- [ ] **Security advisories**: Next.js ve React security blog'larını takip edin
- [ ] **Log monitoring**: Düzenli log analizi
- [ ] **Backup stratejisi**: Supabase verilerinin düzenli backup'ı

## 📚 Kaynaklar

- [Next.js Security Advisory](https://nextjs.org/blog/security-update-2025-12-11)
- [React Security Advisory](https://react.dev/blog/2024/12/03/security-advisory)
- [CVE-2025-55182 Details](https://cve.mitre.org/cgi-bin/cvename.cgi?name=CVE-2025-55182)

## ⚠️ Önemli Notlar (Vercel Deployment)

1. **WAF'lara güvenmeyin**: Edge mitigations (Vercel WAF, Cloudflare) sadece ekstra koruma sağlar. Asıl çözüm patch yüklemektir. ✅ **Yapıldı**: Next.js 15.5.9'a güncellendi.

2. **Default'lar risk taşır**: Next.js App Router'da RSC varsayılan olarak açık. Bu özellikleri kullanmıyorsanız bile, framework bunları içerir. Vercel'de bu otomatik olarak yönetilir.

3. **Vercel'in güvenlik avantajları**:
   - ✅ Otomatik HTTPS/SSL
   - ✅ DDoS koruması (Enterprise plan)
   - ✅ Isolated execution environment (her deployment ayrı container)
   - ✅ Otomatik security headers (bizim eklediklerimizle birlikte)
   - ✅ Edge network ile global CDN

4. **Vercel Monitoring**:
   - Vercel Analytics ile traffic monitoring
   - Vercel Logs ile real-time log takibi
   - Vercel Speed Insights ile performance monitoring
   - Anormal traffic pattern'leri için alerting kurun (Vercel Pro+)

5. **Vercel Deployment Best Practices**:
   - Her commit otomatik deploy olmamalı (production için manual approval)
   - Preview deployment'ları test edin
   - Production deployment'ları için rollback planı hazırlayın

---

## 🖥️ Kendi Sunucunuz Varsa (Opsiyonel)

Eğer Vercel dışında kendi sunucunuzda çalıştırıyorsanız:

### Sunucu/Container Kontrolü

- [ ] **Container user kontrolü**: Container'ın root olarak çalışmadığından emin olun
  ```bash
  # Container içinde kontrol
  whoami
  id
  ```
  Eğer root ise, Dockerfile'da non-root user oluşturun

- [ ] **Beklenmeyen process kontrolü**:
  ```bash
  # Linux/Mac
  ps aux | grep -E "nginx|apache|node" | grep -v grep
  
  # Container içinde
  ps aux
  ```

- [ ] **Cron job kontrolü**:
  ```bash
  crontab -l
  # Veya systemd services
  systemctl list-units --type=service
  ```

- [ ] **Beklenmeyen dosya kontrolü**:
  ```bash
  # Son 7 günde değiştirilmiş dosyalar
  find /app -type f -mtime -7 -ls
  ```

---

**Son Güncelleme**: 2025-01-XX
**Durum**: Next.js 15.5.9'a güncellendi, güvenlik iyileştirmeleri uygulandı
**Deployment Platform**: Vercel (serverless)

