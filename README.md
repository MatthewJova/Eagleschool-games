# Eagle School Games — Digital Conversation Card Game

Aplikasi web permainan kartu percakapan digital. Pengunjung dapat langsung bermain tanpa login; hanya administrator yang login untuk mengelola konten.

## Arsitektur

- **Framework**: Next.js 14 (App Router) + React 18
- **Bahasa**: TypeScript strict mode
- **Database**: MySQL (InnoDB, utf8mb4) via **Prisma ORM**
- **Styling**: Tailwind CSS + CSS 3D transforms (animasi flip kartu)
- **Validasi input**: Zod
- **Autentikasi admin**: cookie session yang ditandatangani HMAC-SHA256 (HttpOnly, SameSite=Lax, Secure di production) + bcrypt untuk hashing password
- **PWA**: Web App Manifest + service worker (`public/sw.js`)

React Server Components digunakan untuk seluruh halaman publik dan halaman dashboard. Client Components hanya untuk komponen interaktif: papan permainan kartu, form admin, image picker, dan toggle.

## Struktur Folder

```
card/                       # root proyek
├── action plan/            # aset sumber kategori (ASLI — jangan dihapus)
├── community/              # aset sumber kategori (ASLI)
├── God/                    # aset sumber kategori (ASLI)
├── ice breaking/           # aset sumber kategori (ASLI)
├── yourself/               # aset sumber kategori (ASLI)
├── prisma/
│   ├── schema.prisma       # skema database
│   ├── seed.mjs            # seed kategori, kartu, panduan
│   └── migrations/         # migration Prisma
├── public/
│   ├── cards/<kategori>/   # salinan aset cover & front (format .webp)
│   ├── icons/              # ikon PWA (192, 512, maskable)
│   ├── uploads/            # hasil upload gambar oleh admin
│   ├── manifest.webmanifest
│   └── sw.js               # service worker
├── scripts/
│   ├── create-admin.mjs    # bootstrap admin pertama
│   └── generate-icons.mjs
└── src/
    ├── app/
    │   ├── page.tsx                    # homepage publik (modal Cara Bermain)
    │   ├── category/[slug]/page.tsx    # halaman bermain per kategori
    │   ├── offline/page.tsx            # fallback offline
    │   └── admin/                      # dashboard (login + protected routes)
    ├── components/         # komponen publik & GameBoard
    ├── components/admin/   # komponen form dashboard
    └── lib/                # db, auth, session, queries, validations, actions
```

## Panduan Setup Lengkap dari Nol

Panduan ini untuk pemula, dari komputer kosong sampai aplikasi jalan. Ikuti urutannya.

### 1. Install Prasyarat

**Node.js + npm** (npm ikut terpasang otomatis):

- Windows: unduh installer dari https://nodejs.org (pilih versi **LTS**, v18 atau lebih baru) → jalankan installer → Next sampai selesai.
- Verifikasi di Terminal / Command Prompt:

  ```bash
  node -v   # harus v18 atau lebih baru, mis. v23.11.0
  npm -v    # harus terpasang, mis. 10.9.2
  ```

**Git**:

- Windows: unduh dari https://git-scm.com/download/win → instal dengan default.
- Verifikasi:

  ```bash
  git --version
  ```

**MySQL**:

- Windows: install [MySQL Community Server](https://dev.mysql.com/downloads/installer/) atau XAMPP (MySQL bawaan). Catat password root MySQL Anda.
- Pastikan layanan MySQL berjalan.

### 2. Buat Folder & Clone Repository

Buka Terminal / Command Prompt, lalu:

```bash
mkdir projects            # nama folder bebas
cd projects
git clone https://github.com/MatthewJova/Eagleschool-games.git
cd Eagleschool-games
```

### 3. Konfigurasi Environment (`.env`)

Salin `.env.example` menjadi `.env`:

```bash
# Windows
copy .env.example .env

# Linux / macOS
cp .env.example .env
```

Lalu buka `.env` dengan Notepad (`notepad .env`) dan isi:

```
DATABASE_URL="mysql://root:PASSWORD_MYSQL_ANDA@localhost:3306/conversation_card"
SESSION_SECRET="<64 karakter hex acak>"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="<password admin yang diinginkan>"
ADMIN_EMAIL="admin@example.com"
ALLOWED_ADMIN_IPS=""
NEXT_PUBLIC_APP_NAME="Eagle School Games"
```

- Ganti `PASSWORD_MYSQL_ANDA` dengan password root MySQL Anda (jika root tanpa password, kosongkan seperti `root:@localhost`).
- Untuk `SESSION_SECRET`, generate acak dengan:

  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

  Tempel hasilnya. Minimal 16 karakter — jika tidak, aplikasi menolak jalan.
- `ADMIN_PASSWORD` dipakai saat seed untuk membuat akun admin pertama.

### 4. Buat Database

Buka MySQL shell atau phpMyAdmin, lalu jalankan:

```sql
CREATE DATABASE conversation_card CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Install Dependency

```bash
npm install
```

Tunggu sampai selesai (±2-5 menit, koneksi internet dibutuhkan).

### 6. Migrate Database

```bash
# Development (interaktif, bisa bikin migration baru)
npm run db:migrate

# Production / non-interaktif — pakai ini jika diminta
npm run db:deploy
```

Perintah ini membuat seluruh tabel (Category, Card, GameGuide, GameGuideStep, Admin) di database `conversation_card`.

### 7. Buat Akun Admin & Seed Data

```bash
npm run seed
```

Membuat kategori, kartu contoh, panduan, dan akun admin (pakai `ADMIN_PASSWORD` dari `.env`). Alternatif interaktif tanpa `.env`:

```bash
npm run create-admin
```

### 8. Build & Jalankan

**Production (disarankan):**

```bash
npm run build    # prisma generate + next build, tunggu sampai sukses
npm start        # aplikasi jalan di http://localhost:3000
```

**Development:**

```bash
npm run dev      # http://localhost:3000 (hot reload, hit pertama tiap halaman lambat)
```

Buka http://localhost:3000 di browser. Halaman admin: http://localhost:3000/admin (login dengan username & password dari `.env`).

### 9. Checklist Verifikasi

- [ ] `http://localhost:3000` menampilkan homepage dengan daftar kategori
- [ ] `http://localhost:3000/category/god` menampilkan kartu (flip 3D jalan)
- [ ] `http://localhost:3000/admin` tanpa login → redirect ke halaman login
- [ ] Login admin berhasil dan dashboard statistik terbuka

### Troubleshooting Umum

| Gejala | Solusi |
| --- | --- |
| `npm : command not found` | Node.js belum terpasang / terminal belum dibuka ulang setelah instalasi. Tutup dan buka lagi terminal. |
| `P1001` / `Can't reach database server` | Layanan MySQL belum jalan, atau `DATABASE_URL` salah (host/port/password). |
| `Environment variable not found: DATABASE_URL` | File `.env` belum dibuat atau nama filenya salah (harus `.env`, bukan `.env.txt`). |
| `SESSION_SECRET ... too short` | Secret minimal 16 karakter. Generate ulang dengan perintah di langkah 3. |
| `EADDRINUSE : port 3000` | Port sudah dipakai proses lain. Hentikan prosesnya atau jalankan `npm start -- -p 3001`. |
| `Unknown database 'conversation_card'` | Langkah 4 (CREATE DATABASE) belum dijalankan. |
| Migration gagal / error schema | Pastikan tidak ada file migration yang diedit. Jalankan `npm run db:deploy`. |

## Menjalankan & Mengakses dari HP di Jaringan Lokal (LAN)

Selama PC (server) dan HP terhubung **WiFi/jaringan yang sama**, HP bisa membuka aplikasi langsung dari browser.

### 1. Cari IP LAN PC Anda

```bash
# Windows — lihat bagian "IPv4 Address" pada adapter WiFi/Ethernet
ipconfig

# Linux / macOS
ip a          # atau ifconfig
```

Contoh hasil: `192.168.1.5` (jangan pakai `127.0.0.1`).

### 2. Jalankan Aplikasi

```bash
npm run build   # jika belum pernah build atau kode berubah
npm start
```

`next start` secara default mendengarkan di **semua interface** (`0.0.0.0`), jadi tidak perlu konfigurasi tambahan.

### 3. Buka dari HP

Di browser HP, akses:

```
http://192.168.1.5:3000
```

(ganti `192.168.1.5` dengan IP LAN PC Anda). Halaman publik — homepage, kategori, kartu, modal Cara Bermain — langsung bisa dimainkan.

### 4. Izinkan di Firewall

Jika HP gagal connect (timeout), Windows Firewall kemungkinan memblokir Node.js:

- Windows: buka **Windows Defender Firewall → Allow an app through firewall → Change settings → Allow another app** → pilih `node.exe` (di `C:\Program Files\nodejs\`), centang **Private** → OK.
- Alternatif cepat (PowerShell as Administrator):

  ```powershell
  New-NetFirewallRule -DisplayName "Next.js 3000" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
  ```

### 5. Akses `/admin` dari HP (Penting)

Dashboard admin dilindungi IP allowlist (`ALLOWED_ADMIN_IPS` di `.env`). Dari HP, IP yang terbaca adalah **IP HP itu sendiri** (bukan `localhost`), sehingga HP akan ditolak kecuali IP-nya didaftarkan:

1. Cari IP HP: Android → Settings → About phone → Status; iPhone → Settings → Wi-Fi → tap info icon.
2. Edit `.env`, tambahkan IP tersebut — atau lebih praktis, izinkan satu subnet jaringan Anda:

   ```
   ALLOWED_ADMIN_IPS="192.168.1.0/24"
   ```

   (format lain: exact `"192.168.1.23"`, prefix `"192.168.1."`, atau beberapa IP dipisah koma).
3. Restart aplikasi (`Ctrl+C` lalu `npm start`).

Kosongkan `ALLOWED_ADMIN_IPS=""` untuk menonaktifkan pembatasan IP sepenuhnya (tidak disarankan untuk server publik).

Catatan:

- Pastikan PC dan HP benar-benar satu jaringan. Jaringan tamu/hotspot hotel sering mengaktifkan *client isolation* sehingga device tidak saling bisa diakses.
- Untuk produksi di internet, gunakan VPS + domain + HTTPS seperti di bagian "Instalasi di Server (via Git)" di bawah.

## Halaman

**Publik (tanpa login):**

- `/` — homepage: hero, daftar kategori dengan cover, deskripsi, jumlah kartu; panduan "Cara Bermain" ditampilkan lewat modal (data dari database)
- `/category/[slug]` — halaman bermain kategori
- `/offline` — fallback offline PWA

**Admin** (dashboard dengan sidebar responsif — permanen di desktop, drawer di HP):

- `/admin/login` — login
- `/admin` — dashboard statistik
- `/admin/categories` (+ `/new`, `/[id]/edit`) — CRUD kategori (termasuk cover)
- `/admin/cards` — daftar kategori; buka kategori untuk melihat grid kartunya
- `/admin/cards/upload?category=<id>` — **upload massal**: banyak gambar front sekaligus, satu gambar = satu kartu
- `/admin/cards/[id]/edit` — edit kartu (ganti gambar depan, urutan, status aktif)
- `/admin/game-guides` (+ `/new`, `/[id]/edit`) — CRUD cara bermain (ditampilkan sebagai modal di halaman publik)

## Hasil Pemetaan Folder `card`

Folder kategori (`card/` = root proyek ini) berisi 5 folder, masing-masing **1 file cover + 1 file front** (350×499):

| Folder sumber   | Slug kategori  | Cover (public)                              | Front (public)                                |
| --------------- | -------------- | ------------------------------------------- | --------------------------------------------- |
| `ice breaking/` | `ice-breaking` | `/cards/ice-breaking/cover-icebreaking.webp` | `/cards/ice-breaking/front-icebreaking.webp`  |
| `God/`          | `god`          | `/cards/god/cover-god.webp`                  | `/cards/god/front-god.webp`                   |
| `yourself/`     | `yourself`     | `/cards/yourself/cover-yourself.webp`        | `/cards/yourself/front-yourself.webp`         |
| `community/`    | `community`    | `/cards/community/cover-community.webp`      | `/cards/community/front-community.webp`       |
| `action plan/`  | `action-plan`  | `/cards/action-plan/cover-actionplan.webp`   | `/cards/action-plan/front-actionplan.webp`    |

Catatan:

- **Satu cover per kategori** dipakai sebagai sisi belakang semua kartu di kategori tersebut (di halaman bermain). Jika cover kosong, dipakai desain generik (gelap + nama kategori).
- Kartu = gambar front saja (tanpa judul/teks). Insert kartu dilakukan secara massal per kategori lewat `/admin/cards/upload`.
- Aset asli **tidak dipindah, dihapus, atau diganti nama** — hanya disalin ke `public/cards/` dengan ekstensi `.webp` (file asli memang format WebP).
- Mapping statis: `src/lib/asset-map.ts`. Admin dapat mengganti cover kategori dan gambar kartu lewat ImagePicker (pilih aset di `public/cards` atau upload baru ke `public/uploads`).

## Fitur

### Publik (tanpa login)

- Homepage dan halaman kategori semuanya dari database (bukan konten hardcoded).
- Panduan "Cara Bermain" (judul, deskripsi, langkah) ditampilkan lewat **modal** yang dibuka dari tombol di header dan hero — tanpa halaman terpisah.
- Semua kartu dalam satu kategori menampilkan **cover kategori yang sama** sebagai sisi belakang; front image masing-masing kartu terlihat setelah di-flip.
- Grid kartu responsif (2 kolom di HP → 5 kolom di desktop), rasio kartu 350:499 dipertahankan.
- **Flip 3D**: `perspective`, `transform-style: preserve-3d`, `backface-visibility`, `rotateY(180deg)`; dihormati `prefers-reduced-motion`.
- **Kocok Kartu**: Fisher-Yates shuffle sungguhan (mengubah urutan array, bukan hanya tampilan), dengan feedback visual tanpa layout jump.
- **Buka Semua / Tutup Semua**: animasi terbuka berbatch (8 kartu/70ms) agar ratusan kartu tidak lag; tombol mengikuti keadaan.
- **Reset** ke urutan awal, indikator "x / y kartu terbuka", empty state kategori tanpa kartu, status aksesibel (`aria-live`, `aria-pressed`), alt text gambar.
- Tanpa skor/timer/leaderboard — sesuai spesifikasi.
- Tidak ada request API per klik kartu; seluruh state permainan lokal di client.

### Admin

- Login dengan rate limiting per IP, pesan error generik, redirect jika sudah login.
- Semua halaman & server action dilindungi `requireAdmin()` — akses URL langsung tanpa session di-redirect ke login (sudah diuji: 4 halaman admin mengembalikan 307).
- Dashboard dengan **sidebar navigasi** (permanen di desktop, drawer + overlay di HP).
- CRUD kategori: nama, slug unik, deskripsi, cover (cukup 1 gambar per kategori), warna aksen, urutan, aktif/nonaktif, tampil di homepage, hapus dengan konfirmasi (FK `onDelete: Cascade`).
- Kartu: **upload massal** per kategori (`/admin/cards/upload`): multi-file / drag-and-drop, satu gambar = satu kartu, urutan otomatis lanjutan, maksimal 50 file per batch. Edit kartu: ganti gambar depan, urutan, status aktif. Daftar kartu dikelompokkan per kategori dengan grid thumbnail + pagination 20/halaman.
- CRUD cara bermain: judul, deskripsi, langkah-langkah berurut, global (`categoryId = null`) atau per kategori, status terbit.
- Upload gambar: validasi MIME, ekstensi, ukuran maks 2MB, dan signature byte file; path file disimpan di DB (bukan binary); proteksi path traversal (`isAllowedImagePath`).
- Perubahan admin langsung terlihat di halaman publik (query server tanpa cache statis).

### PWA

- `manifest.webmanifest`: nama, short name, ikon 192/512 + maskable, theme color, display standalone.
- `sw.js`:
  - Precache: `/`, `/offline`, manifest, ikon.
  - Halaman publik: **network-first** (konten selalu segar setelah admin mengubah data) dengan fallback cache lalu `/offline`.
  - Gambar `/cards`, `/uploads`, `/icons` dan `/_next/static`: cache-first ber-versi.
  - **`/admin`, `/api`, request non-GET: tidak pernah di-cache.**
  - Cache di-version (`cc-v1`) dan dibersihkan saat aktivasi worker baru.
- Yang bisa offline: halaman yang pernah dikunjungi + gambar yang pernah dimuat + fallback `/offline`. Perubahan konten terbaru tetap butuh jaringan (network-first).

## Database

Skema di `prisma/schema.prisma` (InnoDB, utf8mb4):

- `Category` — name, slug (unique), description, coverImage, accentColor, sortOrder, isActive, showOnHomepage
- `Card` — FK `categoryId` (`onDelete: Cascade`), frontImage (wajib untuk kartu baru), content nullable (dipakai kartu teks lama), sortOrder, isActive. Kolom `title`/`backImage` tidak dipakai di UI baru.
- `GameGuide` — FK `categoryId` nullable (null = panduan global), title, description, sortOrder, isPublished
- `GameGuideStep` — FK `gameGuideId` (`onDelete: Cascade`), title, description, image, sortOrder
- `Admin` — username (unique), email (unique), passwordHash (bcrypt)

Index pada kolom yang sering diquery (`isActive+showOnHomepage+sortOrder`, `categoryId+isActive+sortOrder`, dll).

Buat database sekali saja:

```sql
CREATE DATABASE conversation_card CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Environment Variables

Salin `.env.example` ke `.env`:

```
DATABASE_URL="mysql://root:@localhost:3306/conversation_card"
SESSION_SECRET="<64 hex acak — wajib, minimal 16 karakter>"
ADMIN_USERNAME="admin"          # dipakai seed untuk admin pertama
ADMIN_PASSWORD="<password>"     # dipakai seed; kosongkan untuk skip
ADMIN_EMAIL="admin@example.com"
NEXT_PUBLIC_APP_NAME="Eagle School Games"
```

Hasilkan secret: `openssl rand -hex 32` (atau generator acak lainnya). Jangan commit `.env`.

## Menjalankan Migration

```bash
npm run db:migrate    # development (prisma migrate dev)
npm run db:deploy     # production (prisma migrate deploy, tidak interaktif)
```

Migration yang sudah ada dan ter-apply ke database `conversation_card`:

- `20261011014027_init` — seluruh tabel
- `20261011024639_make_card_content_nullable` — `Card.content` jadi nullable (kartu kini berbasis gambar)

Jangan menjalankan reset database.

## Membuat Akun Admin Pertama

Dua cara (tidak ada akun default dengan password publik):

```bash
npm run seed          # membuat admin jika ADMIN_PASSWORD diisi di .env (bcrypt cost 12)
npm run create-admin  # interaktif: username, email, password
```

## Menjalankan Secara Lokal

```bash
npm install
npx prisma migrate dev
npm run seed
npm run dev            # http://localhost:3000
```

Production:

```bash
npm run build          # prisma generate + next build
npm start              # http://localhost:3000
```

## Instalasi di Server (via Git)

Untuk server dengan akses terminal dan Node.js v18+ (mis. VPS atau cPanel
dengan terminal). Prasyarat: MySQL sudah jalan, Node.js v18+, npm, git.

```bash
git clone https://github.com/MatthewJova/Eagleschool-games.git
cd Eagleschool-games

# 1. Konfigurasi environment
cp .env.example .env
#    Edit .env: isi DATABASE_URL MySQL server, SESSION_SECRET acak,
#    ALLOWED_ADMIN_IPS (boleh exact IP, prefix "172.16.1.", atau CIDR
#    "172.16.1.0/24"), dan kredensial admin.

# 2. Install dependency
npm install

# 3. Setup database
npm run db:deploy      # apply migration
npm run seed           # opsional: buat admin pertama (butuh ADMIN_PASSWORD di .env)

# 4. Build & jalankan
npm run build
npm prune --omit=dev   # buang TypeScript/ESLint/tailwind dll (hemat ±150-200MB)
npm start              # http://localhost:3000
```

Agar app terus berjalan setelah logout/ reboot, gunakan process manager:

```bash
npm install -g pm2
pm2 start npm --name eagleschool -- start
pm2 save
pm2 startup            # ikuti instruksi yang dicetak
```

Atau lewat **Setup Node.js App** di cPanel (Application root = folder repo,
startup file = `node_modules/next/dist/bin/next`, args = `start`, atau pakai
PM2 seperti di atas).

### Catatan disk (server limit 500MB)

- Peak pemakaian saat `npm install`: **±300MB** (termasuk devDependencies).
- Setelah `npm prune --omit=dev`: project total **±150MB** (node_modules
  produksi + `.next` + aset). Aman di bawah 500MB.
- Jangan commit/`git push` dari server; `.env` sudah di-gitignore.

### Update setelah perubahan kode

```bash
cd Eagleschool-games
git pull
npm install
npm run build
npm prune --omit=dev
pm2 restart eagleschool    # atau restart dari panel hosting
```

### Alternatif: upload tanpa build di server

Kalau server tidak memungkinkan untuk install/build, gunakan paket standalone
(±47MB) — lihat `DEPLOY.md`.

## Cara Menguji PWA

1. `npm run build && npm start` (service worker butuh origin production).
2. Chrome → DevTools → Application → Manifest: status "Installable".
3. Application → Service Workers: `activated`.
4. Network → Offline → muat ulang halaman publik: tampil fallback `/offline` atau halaman ter-cache.
5. Cache Storage: tidak ada entri `/admin` atau `/api`.
6. Tombol install bawaan browser (Chrome/Edge desktop, Android) untuk menguji instalasi.

## Hasil Pengujian yang Sudah Dijalankan

1. `npx tsc --noEmit` — **lulus**
2. `npm run lint` — **bersih, 0 warning/error**
3. `npm run build` — **sukses**, seluruh route ter-generate; `/how-to-play` sudah tidak ada
4. `prisma migrate status` — schema up to date (2 migration ter-apply)
5. Koneksi MySQL — OK; data: 5 kategori, 50 kartu, 1 admin, 1 panduan
6. Smoke test production (`next start`, port 3000):
   - `/`, `/category/god`, `/offline` → 200, konten benar; hit hangat rata-rata ~55ms
   - `/how-to-play` → **404** (route dihapus)
   - Homepage & kategori memuat tombol modal "Cara Bermain"; section guide lama sudah tidak ada
   - `/admin`, `/admin/cards`, `/admin/categories`, `/admin/game-guides` tanpa session → **307 redirect**
   - `/category/nonexistent` → 404
   - `/manifest.webmanifest`, `/sw.js`, `/icons/icon-192.png`, cover & front image → 200
7. Auth (skrip node terhadap database):
   - bcrypt menerima password admin yang benar, menolak yang salah
   - token session: valid → OK; kedaluwarsa → terdeteksi; ditandatangi tampered → ditolak

## Batasan / yang Perlu Diketahui

- Aset sumber per kategori hanya 1 cover + 1 front; kartu teks lama (seed) masih tampil sebagai kartu teks. Tambah kartu gambar lewat upload massal di dashboard.
- Panduan "Cara Bermain" di halaman publik selalu memakai panduan **global** (bukan per kategori); panduan per kategori tetap bisa disimpan di database lewat admin.
- Rate limiting login memakai memori proses (per-instance); untuk deployment multi-instance ganti ke penyimpanan bersama.
- Gambar tidak di-optimize otomatis Next/Image karena memakai `<img>` agar path admin-managed tetap sederhana; file sumber sudah 350×499 dan ringan.
- Untuk pengalaman cepat gunakan mode production (`npm run build && npm start`); `npm run dev` mengompilasi route on-demand sehingga hit pertama tiap halaman lambat (normal untuk mode development).
