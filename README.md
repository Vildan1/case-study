# Task Approval System

Görev talebi oluşturma ve onay sürecini simüle eden monorepo. İki bağımsız React uygulaması ortak mock API üzerinden aynı veri setini kullanır.

## Proje Yapısı

```
case-study/
├── mock-data.json       # Paylaşımlı veri (users, adminUsers, tasks)
├── api/server.mjs       # Custom mock API (port 4000)
├── user-panel/          # Çalışan paneli → http://localhost:3000
├── admin-panel/         # Yönetici paneli → http://localhost:3001
└── README.md
```

## Kurulum

```bash
npm install

cd user-panel
npm install

cd ../admin-panel
npm install
```

**Gereksinim:** Node.js 18+

## Çalıştırma

Port çakışması varsa:

```bash
lsof -ti:3000,3001,4000 | xargs kill -9
```

> **Not:** Bu komut macOS/Linux içindir. Windows kullanıcıları portları Görev Yöneticisi veya `netstat` / `taskkill` ile kapatabilir.

Tüm servisleri birlikte:

```bash
npm run dev
```

| Servis | URL |
|--------|-----|
| User Panel | http://localhost:3000 |
| Admin Panel | http://localhost:3001 |
| Mock API | http://localhost:4000 |

Paneller `/api` proxy ile mock API'ye bağlanır; doğrudan API testi için `http://localhost:4000/health`.

## Test Kullanıcıları

### User Panel (port 3000)

| Email | Şifre |
|-------|-------|
| user1@test.com | 123456 |
| user2@test.com | 123456 |
| user3@test.com | 123456 |

### Admin Panel (port 3001)

| Email | Şifre | Rol |
|-------|-------|-----|
| admin@test.com | admin123 | Admin |
| moderator@test.com | mod123 | Moderator |
| viewer@test.com | viewer123 | Viewer |

## Uçtan Uca Akış

1. User Panel → giriş → **Talep Oluştur** → yeni talep (`pending`)
2. Admin Panel → giriş (moderator/admin) → **Bekleyen Talepler** → Onayla / Reddet
3. User Panel → **Taleplerim** → güncel durum veya red sebebi

## Özellikler

- User/Admin için ayrı login akışı
- Role bazlı route koruması
- Viewer için disabled işlem butonları ve tooltip
- Talep oluşturma, listeleme, detay görüntüleme
- Onay/red işlemleri
- Red sebebi zorunluluğu
- Dashboard istatistikleri
- Filtreleme, arama ve sayfalama
- TR/EN dil desteği
- Toast, modal, loading ve error state yönetimi

## Teknolojiler

- React 18, TypeScript, Vite
- Redux Toolkit (`createAsyncThunk`)
- React Router v6
- Axios (interceptor + Bearer token)
- SCSS Modules
- Custom UI component'leri (Button, Input, Select, Badge, Modal, Toast)
- **i18n:** `react-i18next` — Türkçe (varsayılan) ve İngilizce

## Çok Dilli Destek (i18n)

Her iki panelde TR/EN dil desteği vardır:

- Dil seçici login ekranında ve oturum açıkken header'da (TR / EN)
- Tercih `localStorage` anahtarı `taskflow_lang` ile saklanır; user ve admin panel aynı dili paylaşır
- Çeviri dosyaları: `user-panel/src/i18n/locales/` ve `admin-panel/src/i18n/locales/`
- Öncelik, durum, kategori etiketleri ve tarih formatları seçilen dile göre güncellenir

## Mimari Kararlar

### Mock API

JSON Server yerine `api/server.mjs` kullanıldı; login, onay/red, rol kontrolü ve sayfalama gibi özel endpoint'ler tek yerde yönetiliyor. Veri değişiklikleri `mock-data.json` dosyasına yazılır — iki panel aynı state'i paylaşır.

### Oturum (token)

Case study'de Axios interceptor ile auth header eklenmesi beklendiği için token bazlı mock oturum yapısı kullanıldı. Token `localStorage`'da tutulur; interceptor `Authorization: Bearer` header'ı ekler. Production ortamında httpOnly cookie tercih edilir.

### Türkçe karakterler

JWT benzeri token client'ta `TextDecoder('utf-8')` ile parse edilir (`atob` tek başına Türkçe karakterleri bozar).

### Admin dashboard "bugün"

Demo verisi `2026-06-23` tarihine göre hesaplanır; gerçek sistem tarihi farklı olsa bile tutarlı test sağlar.

## Rol Matrisi (Admin Panel)

| Sayfa / İşlem | Admin | Moderator | Viewer |
|---------------|-------|-----------|--------|
| Dashboard | ✓ | ✓ | ✓ |
| Bekleyen Talepler | ✓ | ✓ | ✓ |
| Onay / Red | ✓ | ✓ | ✗ (disabled + tooltip) |
| Tüm Talepler | ✓ | ✓ | ✗ |
| Kullanıcı Yönetimi | ✓ | ✗ | ✗ |

## Build

```bash
cd user-panel
npm run build

cd ../admin-panel
npm run build
```

## Testler

Vitest ile utility, validasyon, izin ve Redux reducer testleri:

```bash
npm run test
```

Root komutu sırayla her iki panelin testlerini çalıştırır. Panel bazında:

```bash
cd user-panel
npm run test

cd ../admin-panel
npm run test
```

### CI

GitHub Actions (`.github/workflows/ci.yml`): her push/PR'da unit test ve build koşulur.

## Bilinen Sınırlamalar

- Mock ortam; şifreler plain text
- Gerçek zamanlı güncelleme yok (sayfa yenileme / yeniden fetch gerekir)
- İki panel arasında component kodu paylaşılmıyor (case study: ayrı uygulamalar)

## Panel README'leri

- [user-panel/README.md](./user-panel/README.md)
- [admin-panel/README.md](./admin-panel/README.md)
