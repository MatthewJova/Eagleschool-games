# Deploy ke cPanel (shared hosting)

Paket deploy ada di folder `deploy/` — **±47MB** (jauh di bawah limit 500MB).
Jangan pernah upload `node_modules/` atau seluruh folder project ke server.

## Build ulang paket (setiap kali ada perubahan kode)

```
npm run package
```

Ini menjalankan `next build` (standalone) lalu merakit folder `deploy/` otomatis.

## Langkah di cPanel

### 1. Buat database

Buka **MySQL Databases** → buat database + user, add user ke database.
Catat: nama DB, username, password.

### 2. Upload

Buka **File Manager** → zip isi folder `deploy/` dulu di lokal (atau zip via
File Manager setelah upload folder-nya) → extract ke home directory, misal
jadi `~/app`. Yang penting isi `deploy/` ada di root aplikasi (sejajar dengan
`server.js`), bukan nested `~/app/deploy/`.

### 3. Environment variables

Buat file `.env` di folder yang sama dengan `server.js` (isinya aman, tidak
di-commit; file `.env` lokal TIDAK ikut ter-copy ke paket deploy):

```
DATABASE_URL="mysql://USER:PASS@localhost:3306/DBNAME"
SESSION_SECRET="isi-dengan-string-acak-panjang"
ALLOWED_ADMIN_IPS="IP-KAMU atau 172.16.1.0/24"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="password-admin"
ADMIN_EMAIL="admin@example.com"
NEXT_PUBLIC_APP_NAME="Eagle School Games"
```

> `start.cjs` membaca `.env` ini otomatis sebelum menjalankan app.
> Kalau panel Node.js kamu punya kotak "Environment Variables", isinya juga
> boleh di sana (nilai di environment menang atas `.env`).
> `ALLOWED_ADMIN_IPS` mendukung exact IP (`1.2.3.4`), prefix (`172.16.1.`),
> dan CIDR (`172.16.1.0/24` untuk semua IP di jaringan WiFi tersebut).

### 4. Jalankan app

Buka **Setup Node.js App** (kalau ada) → create application:

| Field | Value |
|---|---|
| Application root | folder hasil extract (`app`) |
| Application startup file | `start.cjs` |
| Node.js version | v18 atau v20 |

Klik **Run App** / **Restart**. Kalau cPanel kamu tidak punya fitur ini,
hubungi hosting — app butuh proses Node.js yang bisa jalan persisten.

### 5. Import database schema

Pilih salah satu:

- **Terminal cPanel** (kalau ada): `cd app && npx prisma migrate deploy`
- **phpMyAdmin**: generate SQL dari lokal dengan
  `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > init.sql`
  lalu import `init.sql` via phpMyAdmin.

### 6. Selesai

Buka domain kamu. Update berikutnya: jalankan `npm run package` di lokal,
upload ulang isi `deploy/` (timpa yang lama), restart app dari cPanel.

## Catatan penting

- Folder `deploy/` **hanya untuk server Linux** (engine Prisma di dalamnya
  versi Linux). Menjalankan `deploy\start.cjs` di Windows lokal akan error
  "engine not found" — itu normal. Test produksi di lokal pakai:
  `npm run build` lalu `npm start`.
- Engine Prisma di paket deploy sudah versi **Linux** (debian-openssl-3.0.x),
  jangan ganti/di-mix dengan engine Windows dari `node_modules` lokal.
- Ukuran wajar paket: ±47MB. Kalau tiba-tiba besar, kemungkinan ada file
  Windows yang ikut ter-copy — jalankan ulang `npm run package`.
- `public/music/bgm.mp3` (±4.3MB) adalah file terbesar di aset; sisanya kecil.
