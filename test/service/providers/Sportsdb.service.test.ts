import { describe, it, expect, beforeEach, mock } from "bun:test"

// ======================
// MOCK: axios
// ======================
const mockAxiosGet = mock((_url: string, _config?: any) => Promise.resolve({ data: {} }))

mock.module("axios", () => ({
  default: { get: mockAxiosGet },
  get: mockAxiosGet,
}))

// Import setelah axios di-mock
const { SportsDBService } = await import("../../../src/services/providers/sportsdb.service")

// Env dummy di-set global di test/setup.ts
const SPORTSDB_ENV_URL = "https://www.thesportsdb.com/api/v1/json/3"
// URL yang di-hardcode langsung di kode asli (getTeamByName, getTeamById, dst)
const SPORTSDB_HARDCODED_URL = "https://www.thesportsdb.com/api/v1/json/3"

beforeEach(() => {
  mockAxiosGet.mockClear()
  mockAxiosGet.mockResolvedValue({ data: {} })
})

describe("SportsDBService.searchTeam", () => {
  it("pakai env.sportsDbUrl + query string inline (bukan axios params)", async () => {
    mockAxiosGet.mockResolvedValue({ data: { teams: [{ strTeam: "Arsenal" }] } })

    const result = await SportsDBService.searchTeam("Arsenal")

    expect(result).toEqual({ teams: [{ strTeam: "Arsenal" }] })
    expect(mockAxiosGet).toHaveBeenCalledWith(
      `${SPORTSDB_ENV_URL}/searchteams.php?t=Arsenal`,
      { timeout: 8000 }
    )
  })
})

describe("SportsDBService.getTeamByName", () => {
  it("call searchteams.php dengan axios params", async () => {
    mockAxiosGet.mockResolvedValue({ data: { teams: [{ strTeam: "Real Madrid" }] } })

    const result = await SportsDBService.getTeamByName("Real Madrid")

    expect(result).toEqual({ teams: [{ strTeam: "Real Madrid" }] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${SPORTSDB_HARDCODED_URL}/searchteams.php`, {
      params: { t: "Real Madrid" },
      timeout: 8000,
    })
  })
})

describe("SportsDBService.getTeamById", () => {
  it("call lookupteam.php dengan axios params", async () => {
    mockAxiosGet.mockResolvedValue({ data: { teams: [{ idTeam: "133604" }] } })

    const result = await SportsDBService.getTeamById("133604")

    expect(result).toEqual({ teams: [{ idTeam: "133604" }] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${SPORTSDB_HARDCODED_URL}/lookupteam.php`, {
      params: { id: "133604" },
      timeout: 8000,
    })
  })
})

describe("SportsDBService.getPlayersByTeamId", () => {
  it("call lookup_all_players.php dengan axios params", async () => {
    mockAxiosGet.mockResolvedValue({ data: { player: [{ strPlayer: "Bukayo Saka" }] } })

    const result = await SportsDBService.getPlayersByTeamId("133604")

    expect(result).toEqual({ player: [{ strPlayer: "Bukayo Saka" }] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${SPORTSDB_HARDCODED_URL}/lookup_all_players.php`, {
      params: { id: "133604" },
      timeout: 8000,
    })
  })
})

describe("SportsDBService.getPlayerImage", () => {
  it("return thumb & cutout kalau player ditemukan (perhatian: tidak ada timeout di kode asli)", async () => {
    mockAxiosGet.mockResolvedValue({
      data: { player: [{ strThumb: "thumb.png", strCutout: "cutout.png" }] },
    })

    const result = await SportsDBService.getPlayerImage("Bukayo Saka")

    expect(result).toEqual({ thumb: "thumb.png", cutout: "cutout.png" })
    // kode asli getPlayerImage cuma kirim params, tanpa timeout -> dites persis begini
    expect(mockAxiosGet).toHaveBeenCalledWith(`${SPORTSDB_HARDCODED_URL}/searchplayers.php`, {
      params: { p: "Bukayo Saka" },
    })
  })

  it("return null kalau player tidak ditemukan", async () => {
    mockAxiosGet.mockResolvedValue({ data: { player: null } })

    const result = await SportsDBService.getPlayerImage("Nobody")

    expect(result).toBeNull()
  })

  it("return null kalau data.player array kosong", async () => {
    mockAxiosGet.mockResolvedValue({ data: { player: [] } })

    const result = await SportsDBService.getPlayerImage("Nobody")

    expect(result).toBeNull()
  })
})