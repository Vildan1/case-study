# User Panel

Çalışanların görev talebi oluşturup takip ettiği panel.

## Çalıştırma

Root'tan:

```bash
npm run dev        # API + user + admin birlikte
# veya
npm run api        # terminal 1
npm run user       # terminal 2
```

Panel: http://localhost:3000

## Sayfalar

| Route | Açıklama |
|-------|----------|
| `/login` | Giriş |
| `/` | Dashboard — istatistikler + son 5 talep |
| `/requests/new` | Yeni talep formu |
| `/requests` | Taleplerim — filtre, detay modal |

## Test Kullanıcısı

`user1@test.com` / `123456`

## Klasör Yapısı

```
src/
├── app/           # store, hooks
├── components/    # Button, Input, Badge, Modal, Toast...
├── features/      # auth, tasks, toast slices
├── pages/         # Login, Dashboard, CreateRequest, Requests
├── services/      # axios instance
├── types/
└── utils/
```

## Build

```bash
npm run build
npm run preview
```
