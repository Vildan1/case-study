# Admin Panel

Yöneticilerin talepleri inceleyip onayladığı panel.

## Çalıştırma

Root'tan:

```bash
npm run dev        # API + user + admin birlikte
# veya
npm run api        # terminal 1
npm run admin      # terminal 2
```

Panel: http://localhost:3001

## Sayfalar

| Route | Erişim | Açıklama |
|-------|--------|----------|
| `/login` | — | Giriş |
| `/` | Tüm roller | Dashboard |
| `/pending` | Tüm roller | Bekleyen talepler — onay/red |
| `/tasks` | Admin, Moderator | Tüm talepler |
| `/users` | Admin | Kullanıcı yönetimi |

## Test Kullanıcıları

| Rol | Email | Şifre |
|-----|-------|-------|
| Admin | admin@test.com | admin123 |
| Moderator | moderator@test.com | mod123 |
| Viewer | viewer@test.com | viewer123 |

**Viewer:** Onay/Red butonları disabled, tooltip ile açıklama gösterilir.

## Klasör Yapısı

```
src/
├── app/
├── components/
├── features/      # auth, tasks, users, toast
├── pages/         # Login, Dashboard, Pending, AllTasks, Users
├── routes/        # ProtectedRoute, RoleGuard
├── services/
├── types/
└── utils/         # permissions, labels, authToken
```

## Build

```bash
npm run build
npm run preview
```
