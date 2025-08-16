# 🔧 Environment Variables Rehberi

Bu dosya Abonelik Takip uygulamasının environment variable'larını açıklar.

## 📋 Gerekli Environment Variables

### Production (Vercel)

Bu uygulama **tamamen client-side** çalıştığı için herhangi bir environment variable gerektirmez.

### Development (Local)

Development sırasında hiçbir özel environment variable gerekli değildir.

## 🏗️ Vercel Deploy Ayarları

### Vercel Dashboard Ayarları

1. **Framework Preset**: Next.js (otomatik)
2. **Build Command**: `npm run build`
3. **Output Directory**: `.next`
4. **Install Command**: `npm ci`
5. **Node.js Version**: 18.x (önerilen)

### Build Environment

- ✅ **Next.js**: 15.x
- ✅ **Node.js**: 18+ (Vercel otomatik)
- ✅ **Package Manager**: npm

## 🔒 Güvenlik

Bu uygulama:

- ❌ API keys gerektirmez
- ❌ Database connection'ları yok
- ❌ External service integration'ları yok
- ✅ LocalStorage kullanır (client-side)
- ✅ Tamamen static build

## 🚀 Deploy Process

```bash
# Local test
npm install
npm run build
npm run start

# Production build test
npm run build:analyze  # Bundle analyzer
```

Environment Variables Vercel'de ayarlanmasına gerek YOK - tam static uygulama!
