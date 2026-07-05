// ======================
// GLOBAL TEST SETUP
// ======================
// File ini di-preload otomatis sebelum SEMUA file test di-load (lihat bunfig.toml).
//
// PENTING soal mock.module() di Bun:
// mock.module() itu GLOBAL untuk satu proses `bun test`, bukan per-file.
// Semua file test di-load duluan (top-level code jalan semua) sebelum satupun
// it() dijalankan. Kalau tiap file bikin mock.module("axios", ...) sendiri-sendiri,
// module cache akan "dibajak" bolak-balik antar file dan bikin hasil test file lain
// ikut kecampur (false pass/fail yang membingungkan).
//
// Makanya axios di-mock SEKALI DI SINI SAJA. Semua file test tinggal
// `import { mockAxiosGet } from "../../setup"` dan pakai instance yang sama
// untuk atur response per test (mockResolvedValueOnce, dst).
//
// JANGAN mock module provider (FootballDataService/SportsDBService) secara
// utuh di file test manapun — itu yang kemarin bikin konflik. Selalu mock di
// level axios (boundary I/O paling bawah), biar provider-level test dan
// service-level test bisa hidup berdampingan dalam satu `bun test` run.

import { mock } from "bun:test"

// PENTING: pakai assignment biasa (=), BUKAN (??=).
// Bun otomatis me-load file .env project SEBELUM script preload ini jalan,
// jadi kalau pakai ??=, env asli dari .env (misal FOOTBALL_API_KEY yang beneran)
// akan selalu menang dan bikin assertion di test (yang expect nilai dummy)
// gagal. Override paksa di sini supaya test selalu deterministik dan tidak
// pernah bocorin credential asli ke output test.
process.env.NODE_ENV = "test"
process.env.PORT = "3002"
process.env.DATABASE_URL = "mongodb://localhost:27017/football_db_test"
process.env.FOOTBALL_API_KEY = "dummy-football-api-key"
process.env.FOOTBALL_API_URL = "https://api.football-data.org/v4"
process.env.SPORTSDB_API_URL = "https://www.thesportsdb.com/api/v1/json/3"
process.env.INTERNAL_SECRET = "dummy-internal-secret"

export const mockAxiosGet = mock((_url: string, _config?: any): Promise<{ data: any }> => Promise.resolve({ data: {} as any }))

mock.module("axios", () => ({
  default: { get: mockAxiosGet },
  get: mockAxiosGet,
}))