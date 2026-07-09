import { describe, it, expect, beforeEach, mock } from "bun:test"
import { mockAxiosGet } from "../setup"

// ======================
// MOCK: utils/cache
// ======================
const mockGetCache = mock((_key: string) => null as any)
const mockSetCache = mock((_key: string, _data: any, _ttl: number) => {})
const mockClearCache = mock((_key: string) => {})

mock.module("../../src/utils/cache", () => ({
  getCache: mockGetCache,
  setCache: mockSetCache,
  clearCache: mockClearCache,
}))

const { FootballService } = await import("../../src/services/football.service")

const FD_BASE = "https://api.football-data.org/v4"
const FD_KEY = "dummy-football-api-key"
const SPORTSDB_BASE = "https://www.thesportsdb.com/api/v1/json/3"

function resetAllMocks() {
  mockGetCache.mockReset()
  mockSetCache.mockReset()
  mockClearCache.mockReset()
  mockGetCache.mockImplementation(() => null)

  mockAxiosGet.mockReset()
  mockAxiosGet.mockResolvedValue({ data: {} })
}

beforeEach(() => {
  resetAllMocks()
})

// ======================
// getLeagues
// ======================
describe("FootballService.getLeagues", () => {
  it("mengambil dari cache kalau ada (tidak call API)", async () => {
    const cached = { leagues: [{ id: 1, name: "Premier League" }] }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getLeagues()

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("fetch dari API, map, dan sort by name kalau cache miss", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        competitions: [
          { id: 2, code: "PD", name: "Zeta League", type: "LEAGUE", emblem: "z.png" },
          { id: 1, code: "PL", name: "Alpha League", type: "LEAGUE", emblem: "a.png" },
        ],
      },
    })

    const result = await FootballService.getLeagues()

    expect(result.leagues.map((l: any) => l.name)).toEqual(["Alpha League", "Zeta League"])
    expect(mockAxiosGet).toHaveBeenCalledWith(`${FD_BASE}/competitions`, {
      headers: { "X-Auth-Token": FD_KEY },
      timeout: 8000,
    })
    expect(mockSetCache).toHaveBeenCalledWith("leagues", result, 60 * 60 * 24)
  })
})

// ======================
// getStandings
// ======================
describe("FootballService.getStandings", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { league: "Premier League" }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getStandings("PL")

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("map standings & table dengan benar, group null kalau tidak ada", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        competition: { name: "Premier League", code: "PL" },
        standings: [
          {
            type: "TOTAL",
            table: [
              {
                position: 1,
                team: { id: 10, name: "Team A", crest: "a.png" },
                points: 30,
                playedGames: 12,
                won: 9,
                draw: 3,
                lost: 0,
                goalDifference: 20,
              },
            ],
          },
        ],
      },
    })

    const result = await FootballService.getStandings("PL")

    expect(result.standings[0].group).toBeNull()
    expect(result.standings[0].table[0]).toEqual({
      position: 1,
      teamId: 10,
      teamName: "Team A",
      crest: "a.png",
      points: 30,
      played: 12,
      won: 9,
      draw: 3,
      lost: 0,
      goalDifference: 20,
    })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${FD_BASE}/competitions/PL/standings`, {
      headers: { "X-Auth-Token": FD_KEY },
      timeout: 8000,
    })
  })
})

// ======================
// getSchedule
// ======================
describe("FootballService.getSchedule", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { matches: [] }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getSchedule()

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("map matches dari getMatches", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        matches: [
          {
            id: 1,
            utcDate: "2026-07-04T10:00:00Z",
            status: "SCHEDULED",
            homeTeam: { id: 1, name: "Home", crest: "h.png" },
            awayTeam: { id: 2, name: "Away", crest: "a.png" },
          },
        ],
      },
    })

    const result = await FootballService.getSchedule()

    expect(result.matches[0]).toEqual({
      id: 1,
      date: "2026-07-04T10:00:00Z",
      status: "SCHEDULED",
      homeTeam: { id: 1, name: "Home", crest: "h.png" },
      awayTeam: { id: 2, name: "Away", crest: "a.png" },
    })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${FD_BASE}/matches`, {
      headers: { "X-Auth-Token": FD_KEY },
      timeout: 8000,
    })
  })
})

// ======================
// getMatches (by league)
// ======================
describe("FootballService.getMatches", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { league: "Premier League" }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getMatches("PL")

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("map matches dengan stage/matchday/group", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        competition: { name: "Premier League", code: "PL" },
        matches: [
          {
            id: 5,
            utcDate: "2026-07-05T10:00:00Z",
            status: "FINISHED",
            stage: "REGULAR_SEASON",
            matchday: 3,
            group: "GROUP_A",
            homeTeam: { id: 1, name: "Home", crest: "h.png" },
            awayTeam: { id: 2, name: "Away", crest: "a.png" },
          },
        ],
      },
    })

    const result = await FootballService.getMatches("PL")

    expect(result.matches[0].group).toBe("GROUP_A")
    expect(result.matches[0].matchday).toBe(3)
    expect(mockAxiosGet).toHaveBeenCalledWith(`${FD_BASE}/competitions/PL/matches`, {
      headers: { "X-Auth-Token": FD_KEY },
      timeout: 8000,
    })
  })

  it("group null kalau match tidak punya group", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        competition: { name: "Premier League", code: "PL" },
        matches: [
          {
            id: 6,
            utcDate: "2026-07-06T10:00:00Z",
            status: "SCHEDULED",
            stage: "REGULAR_SEASON",
            matchday: 4,
            homeTeam: { id: 1, name: "Home", crest: "h.png" },
            awayTeam: { id: 2, name: "Away", crest: "a.png" },
          },
        ],
      },
    })

    const result = await FootballService.getMatches("PL")

    expect(result.matches[0].group).toBeNull()
  })
})

// ======================
// getMatchById
// ======================
describe("FootballService.getMatchById", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { id: "1" }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getMatchById("1")

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("handle score/referee/winner null-safe kalau tidak ada", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        id: 1,
        utcDate: "2026-07-04T10:00:00Z",
        status: "SCHEDULED",
        competition: { name: "Premier League" },
        homeTeam: { id: 1, name: "Home", crest: "h.png" },
        awayTeam: { id: 2, name: "Away", crest: "a.png" },
        venue: "Stadium X",
        matchday: 1,
      },
    })

    const result = await FootballService.getMatchById("1")

    expect(result.homeTeam.score).toBeNull()
    expect(result.awayTeam.score).toBeNull()
    expect(result.referee).toBeNull()
    expect(result.winner).toBeNull()
  })

  it("map score/referee/winner dengan benar kalau ada", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        id: 1,
        utcDate: "2026-07-04T10:00:00Z",
        status: "FINISHED",
        competition: { name: "Premier League" },
        homeTeam: { id: 1, name: "Home", crest: "h.png" },
        awayTeam: { id: 2, name: "Away", crest: "a.png" },
        venue: "Stadium X",
        matchday: 1,
        score: { fullTime: { home: 2, away: 1 }, winner: "HOME_TEAM" },
        referees: [{ name: "Mike Dean" }],
      },
    })

    const result = await FootballService.getMatchById("1")

    expect(result.homeTeam.score).toBe(2)
    expect(result.awayTeam.score).toBe(1)
    expect(result.referee).toBe("Mike Dean")
    expect(result.winner).toBe("HOME_TEAM")
  })
})

// ======================
// getTeamDetail
// ======================
// Setiap skenario di sini menyusun mockAxiosGet.mockResolvedValueOnce(...) SESUAI
// URUTAN call axios yang benar-benar terjadi di dalam kode asli:
//   1. FootballDataService.getTeamById       -> GET /teams/:id
//   2. resolveSportsDBTeam (override ATAU getTeamByName) -> GET lookupteam.php / searchteams.php
//   3. (kalau sportsTeam.idTeam ada) getPlayersByTeamId  -> GET lookup_all_players.php
describe("FootballService.getTeamDetail", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { id: 57 }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getTeamDetail(57)

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("return success:false kalau teamData tidak ditemukan", async () => {
    mockAxiosGet.mockResolvedValueOnce({ data: null }) 

    const result = await FootballService.getTeamDetail(999)

    expect(result).toEqual({ success: false, message: "Team not found" })
    expect(mockAxiosGet).toHaveBeenCalledTimes(1)
  })

  it("pakai override map (teamId 57) untuk resolve SportsDB team, skip getTeamByName", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        // 1. GET /teams/57
        data: {
          id: 57,
          name: "Arsenal FC",
          crest: "arsenal.png",
          area: { name: "England" },
          runningCompetitions: [{ id: 1, name: "Premier League", code: "PL", type: "LEAGUE", emblem: "pl.png" }],
          squad: [],
        },
      })
      .mockResolvedValueOnce({
        // 2. GET lookupteam.php?id=133604 (override, BUKAN searchteams.php)
        data: {
          teams: [
            {
              idTeam: "133604",
              strLeague: "English Premier League",
              strStadium: "Emirates Stadium",
              strCountry: "England",
              intFormedYear: "1886",
              strManager: "Mikel Arteta",
            },
          ],
        },
      })
      .mockResolvedValueOnce({
        // 3. GET lookup_all_players.php?id=133604
        data: {
          player: [
            { strPlayer: "Bukayo Saka", strPosition: "Forward", strNationality: "England", strStatus: "Active" },
          ],
        },
      })

    const result = await FootballService.getTeamDetail(57)

    expect(mockAxiosGet).toHaveBeenCalledTimes(3)
    expect(mockAxiosGet).toHaveBeenNthCalledWith(
      2,
      `${SPORTSDB_BASE}/lookupteam.php`,
      { params: { id: "133604" }, timeout: 8000 }
    )
    expect(result.stadium).toBe("Emirates Stadium")
    expect(result.manager).toBe("Mikel Arteta")
    expect(result.squad).toEqual([{ name: "Bukayo Saka", position: "Forward", nationality: "England" }])
  })

  it("resolve team via match nama+country ketika tidak ada di override map", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 100, name: "Real Madrid", crest: "rm.png", area: { name: "Spain" }, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({
        data: {
          teams: [
            { idTeam: "1", strTeam: "Real Madrid", strCountry: "Mexico" },
            { idTeam: "2", strTeam: "Real Madrid", strCountry: "Spain", strLeague: "La Liga", strStadium: "Bernabeu" },
          ],
        },
      })
      .mockResolvedValueOnce({ data: { player: [] } })

    const result = await FootballService.getTeamDetail(100)

    expect(mockAxiosGet).toHaveBeenNthCalledWith(
      2,
      `${SPORTSDB_BASE}/searchteams.php`,
      { params: { t: "Real Madrid" }, timeout: 8000 }
    )
    expect(result.stadium).toBe("Bernabeu")
    expect(result.league).toBe("La Liga")
  })

  it("fallback match by country only kalau nama exact tidak ketemu", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 101, name: "Man City", crest: "mc.png", area: { name: "England" }, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({
        data: { teams: [{ idTeam: "3", strTeam: "Manchester City", strCountry: "England", strStadium: "Etihad Stadium" }] },
      })
      .mockResolvedValueOnce({ data: { player: [] } })

    const result = await FootballService.getTeamDetail(101)

    expect(result.stadium).toBe("Etihad Stadium")
  })

  it("fallback exact name tanpa country kalau country tidak diketahui", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 102, name: "Boca Juniors", crest: "boca.png", area: undefined, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({
        data: { teams: [{ idTeam: "4", strTeam: "Boca Juniors", strCountry: "Argentina", strStadium: "La Bombonera" }] },
      })
      .mockResolvedValueOnce({ data: { player: [] } })

    const result = await FootballService.getTeamDetail(102)

    expect(result.stadium).toBe("La Bombonera")
  })

  it("tidak fallback ke teams[0] secara blind kalau tidak ada match sama sekali (dan skip getPlayersByTeamId)", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 103, name: "Some Club", crest: "sc.png", area: { name: "Brazil" }, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({
        data: { teams: [{ idTeam: "5", strTeam: "Totally Different Club", strCountry: "Germany" }] },
      })

    const result = await FootballService.getTeamDetail(103)

    expect(result.stadium).toBeNull()
    expect(result.manager).toBeNull()
    // no match -> sportsTeam null -> getPlayersByTeamId TIDAK dipanggil -> cuma 2 axios call
    expect(mockAxiosGet).toHaveBeenCalledTimes(2)
  })

  it("prioritas league: domestic competition (DOMESTIC_LEAGUE_CODES) menang atas semua fallback", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: {
          id: 104,
          name: "Some Club",
          crest: "sc.png",
          area: { name: "England" },
          runningCompetitions: [
            { id: 2, name: "UEFA Champions League", code: "CL", type: "CUP", emblem: "cl.png" },
            { id: 1, name: "Premier League", code: "PL", type: "LEAGUE", emblem: "pl.png" },
          ],
          squad: [],
        },
      })
      .mockResolvedValueOnce({ data: { teams: [] } })

    const result = await FootballService.getTeamDetail(104)

    expect(result.league).toBe("Premier League")
  })

  it("fallback league ke COUNTRY_TOP_LEAGUE kalau tidak ada domestic competition & sportsTeam.strLeague", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: {
          id: 105,
          name: "Some Club",
          crest: "sc.png",
          area: { name: "Germany" },
          runningCompetitions: [{ id: 2, name: "UEFA Champions League", code: "CL", type: "CUP", emblem: "cl.png" }],
          squad: [],
        },
      })
      .mockResolvedValueOnce({ data: { teams: [] } })

    const result = await FootballService.getTeamDetail(105)

    expect(result.league).toBe("Bundesliga")
  })

  it("fallback league ke runningCompetitions[0] kalau area tidak dikenal COUNTRY_TOP_LEAGUE", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: {
          id: 106,
          name: "Some Club",
          crest: "sc.png",
          area: { name: "Wakanda" },
          runningCompetitions: [{ id: 2, name: "UEFA Champions League", code: "CL", type: "CUP", emblem: "cl.png" }],
          squad: [],
        },
      })
      .mockResolvedValueOnce({ data: { teams: [] } })

    const result = await FootballService.getTeamDetail(106)

    expect(result.league).toBe("UEFA Champions League")
  })

  it("fallback league ke 'Unknown' kalau semua opsi kosong", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 107, name: "Some Club", crest: "sc.png", area: { name: "Wakanda" }, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({ data: { teams: [] } })

    const result = await FootballService.getTeamDetail(107)

    expect(result.league).toBe("Unknown")
  })

  it("pakai squad dari football-data kalau tersedia (tidak fallback ke SportsDB players)", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: {
          id: 108,
          name: "Some Club",
          crest: "sc.png",
          area: { name: "England" },
          runningCompetitions: [],
          squad: [
            { id: 1, name: "Player A", position: "null", nationality: "England" },
            { id: 2, name: "Player B", position: "Midfielder", nationality: "France" },
          ],
        },
      })
      .mockResolvedValueOnce({ data: { teams: [] } })

    const result = await FootballService.getTeamDetail(108)

    expect(result.squad).toEqual([
      { id: 1, name: "Player A", position: null, nationality: "England" },
      { id: 2, name: "Player B", position: "Midfielder", nationality: "France" },
    ])
    // squad sudah ada dari football-data -> getPlayersByTeamId tidak perlu dipanggil
    // (teams kosong pula, jadi memang tidak ada sportsTeam.idTeam untuk dipakai)
    expect(mockAxiosGet).toHaveBeenCalledTimes(2)
  })

  it("filter hanya player dengan strStatus Active saat fallback ke SportsDB players", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: { id: 109, name: "Some Club", crest: "sc.png", area: { name: "England" }, runningCompetitions: [], squad: [] },
      })
      .mockResolvedValueOnce({
        data: { teams: [{ idTeam: "9", strTeam: "Some Club", strCountry: "England" }] },
      })
      .mockResolvedValueOnce({
        data: {
          player: [
            { strPlayer: "Active Player", strPosition: "Forward", strNationality: "England", strStatus: "Active" },
            { strPlayer: "Retired Player", strPosition: "Forward", strNationality: "England", strStatus: "Retired" },
          ],
        },
      })

    const result = await FootballService.getTeamDetail(109)

    expect(result.squad).toEqual([{ name: "Active Player", position: "Forward", nationality: "England" }])
  })
})

// ======================
// searchTeam
// ======================
describe("FootballService.searchTeam", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { teams: [] }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.searchTeam("arsenal")

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("map hasil search dengan benar", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        teams: [{ idTeam: "1", strTeam: "Arsenal", strBadge: "a.png", strLeague: "Premier League", strCountry: "England" }],
      },
    })

    const result = await FootballService.searchTeam("arsenal")

    expect(result.teams).toEqual([
      { id: "1", name: "Arsenal", badge: "a.png", league: "Premier League", country: "England" },
    ])
    expect(mockAxiosGet).toHaveBeenCalledWith(`${SPORTSDB_BASE}/searchteams.php`, { params: { t: "arsenal" }, timeout: 8000 })
    expect(mockSetCache).toHaveBeenCalledWith("search:arsenal", result, 60 * 30)
  })

  it("return array kosong kalau data.teams undefined/null", async () => {
    mockAxiosGet.mockResolvedValueOnce({ data: { teams: null } })

    const result = await FootballService.searchTeam("notfound")

    expect(result.teams).toEqual([])
  })
})

// ======================
// getScorers
// ======================
describe("FootballService.getScorers", () => {
  it("mengambil dari cache kalau ada", async () => {
    const cached = { league: "Premier League", scorers: [] }
    mockGetCache.mockImplementation(() => cached)

    const result = await FootballService.getScorers("PL")

    expect(result).toEqual(cached)
    expect(mockAxiosGet).not.toHaveBeenCalled()
  })

  it("map scorers dengan benar", async () => {
    mockAxiosGet.mockResolvedValueOnce({
      data: {
        competition: { name: "Premier League" },
        scorers: [{ player: { id: 1, name: "Player A" }, team: { name: "Team A" }, goals: 10, assists: 3 }],
      },
    })

    const result = await FootballService.getScorers("PL")

    expect(result.scorers[0]).toEqual({ id: 1, player: "Player A", team: "Team A", goals: 10, assists: 3 })
    expect(mockAxiosGet).toHaveBeenCalledWith(`${FD_BASE}/competitions/PL/scorers`, {
      headers: { "X-Auth-Token": FD_KEY },
    })
  })
})

// ======================
// getPlayerDetail
// ======================
describe("FootballService.getPlayerDetail", () => {
  it("map player detail beserta foto & team", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        // 1. GET /persons/1
        data: {
          id: 1,
          name: "Player A",
          firstName: "Player",
          lastName: "A",
          dateOfBirth: "1995-01-01",
          nationality: "England",
          position: "Forward",
          shirtNumber: 9,
          currentTeam: { id: 10, name: "Team A", crest: "a.png" },
        },
      })
      .mockResolvedValueOnce({
        // 2. GET searchplayers.php?p=Player A
        data: { player: [{ strThumb: "thumb.png", strCutout: "cutout.png" }] },
      })

    const result = await FootballService.getPlayerDetail("1")

    expect(result.photo).toBe("thumb.png")
    expect(result.team).toEqual({ id: 10, name: "Team A", crest: "a.png" })
    expect(mockAxiosGet).toHaveBeenNthCalledWith(2, `${SPORTSDB_BASE}/searchplayers.php`, { params: { p: "Player A" }, timeout: 8000 })
  })

  it("photo null kalau SportsDB tidak menemukan gambar, team null kalau currentTeam kosong", async () => {
    mockAxiosGet
      .mockResolvedValueOnce({
        data: {
          id: 2,
          name: "Player B",
          firstName: "Player",
          lastName: "B",
          dateOfBirth: "1998-05-05",
          nationality: "France",
          position: "Midfielder",
          shirtNumber: 8,
          currentTeam: null,
        },
      })
      .mockResolvedValueOnce({ data: { player: null } })

    const result = await FootballService.getPlayerDetail("2")

    expect(result.photo).toBeNull()
    expect(result.team).toBeNull()
  })
})