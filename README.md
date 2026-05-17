# HandleIT — Website & CMS

Website company profile + admin CMS untuk HandleIT. Dibangun dengan Next.js 16, Supabase, dan Tailwind CSS v4.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Styling**: Tailwind CSS v4
- **Database**: Supabase (PostgreSQL)
- **Auth**: Custom JWT session via `jose`
- **Storage**: Supabase Storage
- **Animation**: Framer Motion
- **Deploy**: Vercel

## Prasyarat

- Node.js 18+
- npm 9+
- Akun Supabase (gratis)

## Instalasi

### 1. Clone / Download

```bash
git clone https://github.com/USERNAME/handleit.git
cd handleit
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Buat file `.env.local` di root project:

```env
# Supabase — dari dashboard.supabase.com > Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx

# Session secret — generate random string minimal 32 karakter
# Bisa pakai: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
SESSION_SECRET=your_random_secret_here

# URL website (untuk sitemap & OG tags)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Setup Database

Database schema sudah di-apply via Supabase migrations. Pastikan tabel berikut ada:
- `services`
- `portfolio_items`
- `team_members`
- `blog_posts`
- `site_settings`
- `media_assets`
- `user_roles`

Jika belum, jalankan migration dari Supabase dashboard SQL Editor.

### 5. Buat Admin User

1. Buka **Supabase Dashboard → Authentication → Users → Add user**
2. Masukkan email + password, centang "Auto Confirm User"
3. Copy UUID user yang baru dibuat
4. Buka **SQL Editor**, jalankan:

```sql
INSERT INTO user_roles (user_id, role)
VALUES ('UUID-DARI-LANGKAH-3', 'admin');
```

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka http://localhost:3000

## Struktur URL

| URL | Deskripsi |
|-----|-----------|
| `/` | Landing page (one-page design) |
| `/portfolio/[slug]` | Detail portofolio |
| `/admin` | Dashboard admin |
| `/admin/login` | Login admin |
| `/admin/services` | Kelola layanan |
| `/admin/portfolio` | Kelola portofolio |
| `/admin/team` | Kelola tim |
| `/admin/blog` | Kelola blog |
| `/admin/settings` | Pengaturan website |
| `/admin/media` | Kelola media/gambar |
| `/admin/users` | Kelola user (admin only) |

## Deploy ke Vercel

### Via CLI (tanpa GitHub)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Set env vars
echo "https://xxxxx.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
echo "sb_publishable_xxxxx" | vercel env add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY production
echo "eyJxxxxx" | vercel env add SUPABASE_SERVICE_ROLE_KEY production
echo "your_secret" | vercel env add SESSION_SECRET production
echo "https://yourdomain.vercel.app" | vercel env add NEXT_PUBLIC_SITE_URL production

# Deploy
vercel --prod --yes
```

### Via GitHub

1. Push ke GitHub
2. Buka vercel.com → Import project
3. Tambahkan environment variables
4. Deploy

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Fitur

### Public Website
- One-page design dengan smooth scroll
- Carousel layanan & portofolio (auto-scroll + manual)
- Hero interaktif (cursor spotlight + grid highlight + aurora)
- Modal Netflix-style untuk detail portofolio
- Dark/Light mode toggle
- Floating WhatsApp CTA
- SEO optimized (metadata, sitemap, robots.txt)
- ISR (Incremental Static Regeneration) 5 menit

### Admin CMS
- Dashboard dengan statistik konten
- CRUD Services, Portfolio, Team, Blog
- Media upload (drag & drop, gallery picker)
- Site Settings (WhatsApp, email, social links)
- User management dengan role-based access (admin/editor)
- Inline validation errors
- Correlation ID error logging

## License

Private — HandleIT © 2026
