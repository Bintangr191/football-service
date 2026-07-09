<div align="center">
  <h1>⚽ Football Service</h1>
  <p><em>Football data engine — leagues, standings, matches, teams, players & user preferences</em></p>

  <img src="https://img.shields.io/badge/Runtime-Bun-black?logo=bun" />
  <img src="https://img.shields.io/badge/Framework-Hono-orange" />
  <img src="https://img.shields.io/badge/Database-MongoDB-green?logo=mongodb" />
  <img src="https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma" />
  <img src="https://img.shields.io/badge/External_API-football--data.org-blue" />
  <img src="https://img.shields.io/badge/Port-3002-green" />
</div>

---

## 📖 Overview

Football Service bertanggung jawab menyediakan **data sepak bola real-time** dan menyimpan **preferensi pengguna** (tim favorit & riwayat tim yang dilihat). Data sepak bola diambil dari dua API eksternal: [football-data.org](https://www.football-data.org/) dan [TheSportsDB](https://www.thesportsdb.com/).

Service ini **tidak dapat diakses langsung** oleh klien — semua request harus melalui [API Gateway](https://github.com/Bintangr191/api-gateway) yang sudah memverifikasi JWT dan menyisipkan informasi user ke header.

---

## ✨ API Endpoints

Semua endpoint diawali dengan `/football` saat diakses melalui API Gateway (`http://localhost:3000/football/...`).

### 🏆 Data Sepak Bola (dari External API)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/football/leagues` | GET | Daftar semua liga yang tersedia |
| `/football/standings/:code` | GET | Klasemen liga berdasarkan kode liga |
| `/football/schedule` | GET | Jadwal pertandingan mendatang |
| `/football/matches/:code` | GET | Daftar pertandingan berdasarkan kode liga |
| `/football/match/:id` | GET | Detail satu pertandingan berdasarkan ID |
| `/football/team/:id` | GET | Detail tim (skuad, pelatih, dll.) |
| `/football/search` | GET | Cari tim berdasarkan nama (`?q=manchester`) |
| `/football/scorers/:code` | GET | Daftar top scorer di suatu liga |
| `/football/player/:id` | GET | Detail pemain berdasarkan ID |

**Kode Liga yang Umum Digunakan:**

| Kode | Liga |
|---|---|
| `PL` | Premier League (Inggris) |
| `PD` | La Liga (Spanyol) |
| `SA` | Serie A (Italia) |
| `BL1` | Bundesliga (Jerman) |
| `FL1` | Ligue 1 (Prancis) |

### ❤️ Favorit & Riwayat (Data di MongoDB)

| Endpoint | Method | Deskripsi |
|---|---|---|
| `/football/favorite` | POST | Simpan tim sebagai favorit |
| `/football/favorite` | GET | Ambil semua tim favorit milik user yang login |
| `/football/favorite/:id` | DELETE | Hapus tim dari daftar favorit |
| `/football/recent-viewed` | POST | Catat tim yang baru saja dilihat |
| `/football/recent-viewed` | GET | Ambil riwayat tim yang baru dilihat |

---

## 🏛️ Arsitektur Internal

```
Request dari API Gateway
  │ (sudah terverifikasi JWT)
  │ (berisi header: x-user-id, x-user-role, x-user-email, x-internal-secret)
  │
  ▼
middlewares/internal-auth.middleware.ts
  │ Validasi x-internal-secret
  │ Tolak jika secret tidak cocok
  │
  ▼
routes/football.route.ts
  │
  ▼
controllers/
  ├── football.controller.ts     → Ambil data dari external API
  ├── favorite.controller.ts     → CRUD tim favorit user (MongoDB)
  └── recent-viewed.controller.ts → Catat & ambil riwayat tim dilihat
  │
  ├── Untuk data real-time → services/ → Axios → football-data.org / TheSportsDB
  └── Untuk preferensi user → repositories/ → Prisma → MongoDB
```

---

## 🗄️ Database Schema (MongoDB)

```prisma
generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "linux-musl-openssl-3.0.x"]
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model FavoriteTeam {
  id String @id @default(auto()) @map("_id") @db.ObjectId

  userId String // dari x-user-id header

  teamId   String
  teamName String
  teamLogo String?

  createdAt DateTime @default(now())

  @@unique([userId, teamId]) // satu user tidak bisa favorit tim yang sama dua kali
}

model RecentViewedTeam {
  id String @id @default(auto()) @map("_id") @db.ObjectId

  userId String

  teamId   String
  teamName String
  teamLogo String?

  viewedAt DateTime @default(now())
}
```

> ⚠️ **MongoDB Replica Set:** Prisma memerlukan MongoDB yang dikonfigurasi sebagai **Replica Set** untuk mendukung fitur transaksi. Lihat bagian setup di bawah.

---

## 📂 Struktur Direktori

```
football-service/
├── prisma/
│   └── schema.prisma           # Definisi model FavoriteTeam & RecentViewedTeam
├── src/
│   ├── index.ts                # Entry point
│   ├── config/
│   │   ├── env.ts              # Parsing environment variables
│   │   └── prisma.ts           # Prisma client instance
│   ├── controllers/
│   │   ├── football.controller.ts      # Handler data sepak bola (external API)
│   │   ├── favorite.controller.ts      # Handler favorit tim
│   │   └── recent-viewed.controller.ts # Handler riwayat tim dilihat
│   ├── db/                     # Koneksi database
│   ├── middlewares/
│   │   └── internal-auth.middleware.ts # Validasi x-internal-secret
│   ├── repositories/           # Data access layer (query Prisma ke MongoDB)
│   ├── routes/
│   │   └── football.route.ts   # Definisi semua endpoint
│   ├── services/               # Logika pemanggilan external API (axios)
│   ├── utils/                  # Helper functions
│   └── validator/              # Zod schemas untuk validasi request body
├── test/                       # Unit tests
├── .env.example                # Template environment variables
├── Dockerfile                  # Docker build image
├── package.json                # Dependencies dan scripts
└── tsconfig.json               # Konfigurasi TypeScript
```

---

## ⚙️ Konfigurasi Environment

```bash
cp .env.example .env
```

| Variabel | Contoh Nilai | Keterangan |
|---|---|---|
| `PORT` | `3002` | Port service |
| `DATABASE_URL` | `mongodb://localhost:27017/football_db?replicaSet=rs0` | Koneksi MongoDB (wajib Replica Set) |
| `FOOTBALL_API_KEY` | `abc123xyz456def789` | API Key dari football-data.org |
| `FOOTBALL_API_URL` | `https://api.football-data.org/v4` | Base URL football-data API |
| `SPORTSDB_API_URL` | `https://www.thesportsdb.com/api/v1/json/3` | Base URL TheSportsDB |
| `INTERNAL_SECRET` | `internal_rahasia_kuat` | Kunci validasi request dari gateway — **harus sama di semua service** |

> ℹ️ Saat menggunakan Docker Compose, ganti `localhost` dengan nama container (contoh: `mongodb`).

### Mendapatkan `FOOTBALL_API_KEY`

1. Kunjungi https://www.football-data.org/client/register
2. Daftar akun gratis
3. Salin API Key dari dashboard
4. API gratis memiliki batasan: **10 request/menit**, data liga terbatas. Upgrade untuk akses penuh.

---

## 🚀 Cara Menjalankan

### Prasyarat
- [Bun](https://bun.sh/) v1.x terinstal
- **MongoDB** berjalan sebagai **Replica Set** di port `27017`

### Setup MongoDB sebagai Replica Set (tanpa Docker)

```bash
# Jalankan MongoDB dengan flag replica set
mongod --replSet rs0 --bind_ip_all

# Di MongoDB shell, inisialisasi replica set (hanya sekali)
mongosh
rs.initiate({ _id: "rs0", members: [{ _id: 0, host: "localhost:27017" }] })
```

### Development

```bash
# 1. Install dependencies
bun install

# 2. Siapkan environment
cp .env.example .env
# Edit .env — isi DATABASE_URL, FOOTBALL_API_KEY, INTERNAL_SECRET

# 3. Generate Prisma Client & push schema ke MongoDB
bunx prisma generate
bunx prisma db push

# 4. Jalankan service (hot-reload)
bun run dev
```

Server berjalan di: `http://localhost:3002`

### Menggunakan Docker

```bash
docker build -t football-service .
docker run -p 3002:3002 --env-file .env football-service
```

> 💡 `schema.prisma` sudah mengatur `binaryTargets = ["native", "linux-musl-openssl-3.0.x"]`, jadi Prisma Client tetap bisa jalan baik di image Docker berbasis Alpine (musl) maupun di lingkungan development biasa (native). Jika base image Dockerfile diganti ke distro lain, tambahkan binary target yang sesuai lalu jalankan ulang `bunx prisma generate`.

### Menjalankan Tests

```bash
bun test --coverage
```

---

## 🧪 Contoh Request

> Semua request di bawah menggunakan endpoint langsung ke service (port 3002) untuk testing. Di production, gunakan API Gateway (port 3000).

### Ambil Daftar Liga

```bash
curl http://localhost:3002/football/leagues \
  -H "x-internal-secret: internal_rahasia_kuat" \
  -H "x-user-id: 1" \
  -H "x-user-role: USER"
```

### Ambil Klasemen Premier League

```bash
curl http://localhost:3002/football/standings/PL \
  -H "x-internal-secret: internal_rahasia_kuat" \
  -H "x-user-id: 1" \
  -H "x-user-role: USER"
```

### Simpan Tim Favorit

```bash
curl -X POST http://localhost:3002/football/favorite \
  -H "Content-Type: application/json" \
  -H "x-internal-secret: internal_rahasia_kuat" \
  -H "x-user-id: 1" \
  -H "x-user-role: USER" \
  -d '{
    "teamId": "57",
    "teamName": "Arsenal",
    "teamLogo": "https://crests.football-data.org/57.png"
  }'
```

---

## 🛠️ Tech Stack

| Komponen | Teknologi |
|---|---|
| Runtime | [Bun](https://bun.sh/) |
| Web Framework | [Hono](https://hono.dev/) |
| ORM | [Prisma](https://www.prisma.io/) |
| Database | MongoDB 8.0 (Replica Set) |
| HTTP Client | Axios |
| Validation | Zod |
| External API | football-data.org, TheSportsDB |
| Language | TypeScript |

---

## ❓ Troubleshooting

**Error: `Prisma needs a replica set to enable transactions`**
> MongoDB harus dikonfigurasi sebagai Replica Set. Jalankan dengan `--replSet rs0` dan inisialisasi dengan `rs.initiate(...)` di shell MongoDB. Lihat langkah setup di atas.

**External API mengembalikan `429 Too Many Requests`**
> Kamu sudah melampaui batas rate limit football-data.org (10 req/menit untuk tier gratis). Tunggu 1 menit atau upgrade ke paket berbayar. Pertimbangkan menambahkan caching di layer service.

**`403 Forbidden` saat request ke service ini**
> Nilai `INTERNAL_SECRET` tidak cocok dengan yang dikirim oleh API Gateway. Pastikan nilainya identik di semua file `.env`.

**Data liga/pertandingan tidak muncul / kosong**
> Cek apakah `FOOTBALL_API_KEY` sudah benar. Test langsung dengan: `curl "https://api.football-data.org/v4/competitions" -H "X-Auth-Token: API_KEY_KAMU"`

---

## 🔗 Hubungan dengan Service Lain

Repositori ini adalah bagian dari ekosistem **Football Community App Backend**:

| Repositori | Peran |
|---|---|
| [api-gateway](https://github.com/Bintangr191/api-gateway) | Entry point & traffic router |
| [auth-service](https://github.com/Bintangr191/auth-service) | Autentikasi, profil, biometric |
| **football-service** ← *Kamu di sini* | Data liga, tim, jadwal, favorit |
| [forum-service](https://github.com/Bintangr191/forum-service) | Post, komentar, voting |
| [report-service](https://github.com/Bintangr191/report-service) | Laporan post/komentar/pengguna |
| [notification-service](https://github.com/Bintangr191/notification-service) | Email OTP via RabbitMQ |