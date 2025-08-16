# 🚀 Vercel Deployment Rehberi

Bu doküman **Abonelik Takip** uygulamasını Vercel'e deploy etmek için gerekli tüm adımları içerir.

## 📋 Ön Gereksinimler

- [Vercel hesabı](https://vercel.com)
- Git repository (GitHub, GitLab, Bitbucket)
- Node.js 18+ (local test için)

## 🛠️ Deploy Süreci

### 1. Repository Hazırlığı

```bash
# Projeyi klonlayın
git clone https://github.com/your-username/abonelik-takip.git
cd abonelik-takip

# Dependencies kurun
npm install

# Build test edin
npm run build
```

### 2. Vercel'e Deploy

#### Otomatik Deploy (Önerilen)

1. [Vercel Dashboard](https://vercel.com/dashboard)'a gidin
2. **"New Project"** butonuna tıklayın
3. GitHub repository'nizi seçin
4. **Framework Preset**: Next.js (otomatik detect edilir)
5. **Build Command**: `npm run build` (otomatik)
6. **Output Directory**: `.next` (otomatik)
7. **Install Command**: `npm ci` (otomatik)
8. **Deploy** butonuna tıklayın

#### Manuel Deploy (CLI)

```bash
# Vercel CLI kurun
npm i -g vercel

# Login olun
vercel login

# Deploy edin
vercel --prod
```

### 3. Environment Variables (Opsiyonel)

Vercel Dashboard'da **Settings > Environment Variables** bölümünden:

```bash
# Production için
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
NODE_ENV=production

# Analytics (isteğe bağlı)
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=your-analytics-id

# Build optimization
ANALYZE=false
```

### 4. Domain Ayarları (Opsiyonel)

1. Vercel Dashboard > **Domains** sekmesi
2. **Add** butonuna tıklayın
3. Domain adınızı girin
4. DNS ayarlarını yapılandırın:

   ```
   Type: A
   Name: @
   Value: 76.76.19.164

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```

## ⚙️ Konfigürasyon Dosyaları

### `vercel.json`

Vercel-specific konfigürasyonları içerir:

- Build settings
- Security headers
- Redirects & rewrites
- Function configurations

### `next.config.ts`

Next.js optimizasyonları:

- Image optimization
- Bundle analyzer
- Security headers
- Performance settings

## 📊 Build Analizi

Bundle boyutunu analiz etmek için:

```bash
npm run build:analyze
```

## 🔍 Production Test

Deploy sonrası test checklist:

- [ ] Ana sayfa yükleniyor
- [ ] Navigation çalışıyor
- [ ] Abonelik ekleme/düzenleme
- [ ] Ödeme yöntemi yönetimi
- [ ] Data export/import
- [ ] Responsive design
- [ ] Performance (PageSpeed Insights)

## 📈 Performance Optimizasyonları

Uygulama şu optimizasyonlarla gelir:

✅ **Bundle Optimization**

- Tree shaking (lucide-react)
- Code splitting
- Static generation

✅ **Image Optimization**

- WebP/AVIF format support
- Responsive images
- Lazy loading

✅ **Security Headers**

- CSP (Content Security Policy)
- XSS Protection
- Frame Options

## 🐛 Troubleshooting

### Build Hatası

```bash
# Dependencies'leri temizleyin
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Environment Variables

- Environment variables Production/Preview/Development için ayrı ayrı set edilmelidir
- `NEXT_PUBLIC_` prefix'li variables browser'da görünür

### Domain Issues

- DNS ayarlarının propagate olması 24-48 saat sürebilir
- SSL sertifikası otomatik olarak Vercel tarafından sağlanır

## 📞 Destek

Deployment sorunları için:

- [Vercel Docs](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Vercel Community](https://vercel.com/community)

---

**Son güncelleme**: 2024-08-16
**Vercel Version**: Latest
**Next.js Version**: 15.4.6
