import { describe, it, expect, beforeEach } from "bun:test"
import { mockAxiosGet } from "../../setup"

// axios sudah di-mock secara global di test/setup.ts (preloaded lewat bunfig.toml).
// Di sini kita cukup pakai instance mockAxiosGet yang sama untuk atur response per test.
const { FootballDataService } = await import(
  "../../../src/services/providers/football-data.service"
)

// Env dummy ini di-set global di test/setup.ts (lihat bunfig.toml preload)
const BASE_URL = "https://api.football-data.org/v4"
const API_KEY = "dummy-football-api-key"

beforeEach(() => {
  mockAxiosGet.mockReset()
  mockAxiosGet.mockResolvedValue({ data: {} })
})

describe("FootballDataService.getCompetitions", () => {
  it("call endpoint /competitions dengan header X-Auth-Token & timeout 8000", async () => {
    mockAxiosGet.mockResolvedValue({ data: { competitions: [{ id: 1 }] } })

    const result = await FootballDataService.getCompetitions()

    expect(result).toEqual({ competitions: [{ id: 1 }] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/competitions`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getStandings", () => {
  it("call endpoint /competitions/:code/standings", async () => {
    mockAxiosGet.mockResolvedValue({ data: { standings: [] } })

    const result = await FootballDataService.getStandings("PL")

    expect(result).toEqual({ standings: [] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/competitions/PL/standings`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getMatches", () => {
  it("call endpoint /matches (tanpa param)", async () => {
    mockAxiosGet.mockResolvedValue({ data: { matches: [] } })

    const result = await FootballDataService.getMatches()

    expect(result).toEqual({ matches: [] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/matches`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getLeagueMatches", () => {
  it("call endpoint /competitions/:code/matches", async () => {
    mockAxiosGet.mockResolvedValue({ data: { matches: [] } })

    const result = await FootballDataService.getLeagueMatches("PD")

    expect(result).toEqual({ matches: [] })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/competitions/PD/matches`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getMatchById", () => {
  it("call endpoint /matches/:id", async () => {
    mockAxiosGet.mockResolvedValue({ data: { id: 123 } })

    const result = await FootballDataService.getMatchById("123")

    expect(result).toEqual({ id: 123 })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/matches/123`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getTeamById", () => {
  it("call endpoint /teams/:id", async () => {
    mockAxiosGet.mockResolvedValue({ data: { id: 57, name: "Arsenal FC" } })

    const result = await FootballDataService.getTeamById("57")

    expect(result).toEqual({ id: 57, name: "Arsenal FC" })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/teams/57`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})

describe("FootballDataService.getScorers", () => {
  it("call endpoint /competitions/:code/scorers (perhatian: tidak ada timeout di kode asli)", async () => {
    mockAxiosGet.mockResolvedValue({ data: { scorers: [] } })

    const result = await FootballDataService.getScorers("PL")

    expect(result).toEqual({ scorers: [] })
    // kode asli getScorers cuma kirim headers, tanpa timeout -> dites persis begini
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/competitions/PL/scorers`, {
      headers: { "X-Auth-Token": API_KEY },
    })
  })
})

describe("FootballDataService.getPlayerById", () => {
  it("call endpoint /persons/:id", async () => {
    mockAxiosGet.mockResolvedValue({ data: { id: 1, name: "Player A" } })

    const result = await FootballDataService.getPlayerById("1")

    expect(result).toEqual({ id: 1, name: "Player A" })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${BASE_URL}/persons/1`, {
      headers: { "X-Auth-Token": API_KEY },
      timeout: 8000,
    })
  })
})