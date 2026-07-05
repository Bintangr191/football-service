import { FootballDataService } from "./providers/football-data.service"
import { SportsDBService } from "./providers/sportsdb.service"
import { getCache, setCache } from "../utils/cache"

// ======================
// MANUAL OVERRIDE MAP
// ======================
const SPORTSDB_TEAM_OVERRIDES: Record<number, string> = {
  57: "133604", 
}

// ======================
// DOMESTIC LEAGUE CODES (football-data.org)
// ======================
const DOMESTIC_LEAGUE_CODES = new Set([
  "PL", "PD", "SA", "BL1", "FL1", "DED", "BSA", "PPL", "ELC"
])

// ======================
// FALLBACK: NEGARA -> LIGA UTAMA (NAMA SESUAI FOOTBALL-DATA)
// ======================
const COUNTRY_TOP_LEAGUE: Record<string, string> = {
  "England": "Premier League",
  "Spain": "Primera Division",
  "Italy": "Serie A",
  "Germany": "Bundesliga",
  "France": "Ligue 1",
  "Netherlands": "Eredivisie",
  "Brazil": "Campeonato Brasileiro Série A",
  "Portugal": "Primeira Liga",
}

export class FootballService {

  // ======================
  // LEAGUES (CACHE 24 JAM)
  // ======================
  static async getLeagues() {

    const cacheKey = "leagues"
    const cached = getCache(cacheKey)
    if (cached) return cached

    const data =
      await FootballDataService.getCompetitions()

    const result = {
      leagues: data.competitions.map((league: any) => ({
        id: league.id,
        code: league.code,
        name: league.name,
        type: league.type,
        emblem: league.emblem,
      }))
      .sort((a: any, b: any) => a.name.localeCompare(b.name))
    }

    setCache(cacheKey, result, 60 * 60 * 24) 

    return result
  }


  // ======================
  // STANDINGS (CACHE 10 MENIT)
  // ======================
static async getStandings(code: string) {

  const cacheKey = `standings:${code}`
  const cached = getCache(cacheKey)
  if (cached) return cached

  const data =
    await FootballDataService.getStandings(code)

  const result = {
    league: data.competition.name,
    code: data.competition.code,

    standings: data.standings.map((standing: any) => ({
      type: standing.type,       
      group: standing.group || null, 

      table: standing.table.map((t: any) => ({
        position: t.position,
        teamId: t.team.id,
        teamName: t.team.name,
        crest: t.team.crest,
        points: t.points,
        played: t.playedGames,
        won: t.won,
        draw: t.draw,
        lost: t.lost,
        goalDifference: t.goalDifference,
      }))
    }))
  }

  setCache(cacheKey, result, 60 * 10)

  return result
}

  static async getSchedule() {
    const cacheKey = `schedule`
    const cached = getCache(cacheKey)
    if (cached) return cached
    const data =
      await FootballDataService.getMatches()
    const result = {
        matches: data.matches.map((match: any) => ({
            id: match.id,
            date: match.utcDate,
            status: match.status,
            homeTeam: {
                id: match.homeTeam.id,
                name: match.homeTeam.name,
                crest: match.homeTeam.crest,
            },
            awayTeam: {
                id: match.awayTeam.id,
                name: match.awayTeam.name,
                crest: match.awayTeam.crest,
            },
        }))
    }
    setCache(cacheKey, result, 60 * 10)
    return result
  }


  // ======================
  // MATCHES BY LEAGUE (CACHE 3 MENIT)
  // ======================
  static async getMatches(code: string) {

    const cacheKey = `matches:${code}`
    const cached = getCache(cacheKey)
    if (cached) return cached

    const data =
      await FootballDataService.getLeagueMatches(code)

    const result = {
      league: data.competition.name,
      code: data.competition.code,

      matches: data.matches.map((match: any) => ({
        id: match.id,
        date: match.utcDate,
        status: match.status,

        stage: match.stage,
        matchday: match.matchday,
        group: match.group || null,

        homeTeam: {
          id: match.homeTeam.id,
          name: match.homeTeam.name,
          crest: match.homeTeam.crest,
        },

        awayTeam: {
          id: match.awayTeam.id,
          name: match.awayTeam.name,
          crest: match.awayTeam.crest,
        },
      }))
    }

    setCache(cacheKey, result, 60 * 3)

    return result
  }


  // ======================
  // MATCH DETAIL (CACHE 10 MENIT)
  // ======================
  static async getMatchById(id: string) {

    const cacheKey = `match:${id}`
    const cached = getCache(cacheKey)
    if (cached) return cached

    const data =
      await FootballDataService.getMatchById(id)

    const result = {
      id: data.id,
      utcDate: data.utcDate,
      status: data.status,

      competition: data.competition?.name,

      homeTeam: {
        id: data.homeTeam.id,
        name: data.homeTeam.name,
        crest: data.homeTeam.crest,
        score: data.score?.fullTime?.home ?? null,
      },

      awayTeam: {
        id: data.awayTeam.id,
        name: data.awayTeam.name,
        crest: data.awayTeam.crest,
        score: data.score?.fullTime?.away ?? null,
      },

      venue: data.venue,
      matchday: data.matchday,

      referee: data.referees?.[0]?.name || null,

      winner: data.score?.winner || null,
    }

    setCache(cacheKey, result, 60 * 10)

    return result
  }

  // ======================
  // TEAM DETAIL (CACHE 6 JAM)
  // ======================
  static async getTeamDetail(teamId: any) {

    const cacheKey = `team:${teamId}`
    const cached = getCache(cacheKey)
    if (cached) return cached

    const teamData =
      await FootballDataService.getTeamById(teamId)

    if (!teamData) {
      return {
        success: false,
        message: "Team not found"
      }
    }

    const sportsTeam = await this.resolveSportsDBTeam(teamId, teamData)

    const players =
      sportsTeam?.idTeam
        ? await SportsDBService.getPlayersByTeamId(sportsTeam.idTeam)
        : null


const result = {
      id: teamData.id,
      name: teamData.name,
      crest: teamData.crest,

      league: teamData.runningCompetitions?.find((c: any) => DOMESTIC_LEAGUE_CODES.has(c.code))?.name
        || sportsTeam?.strLeague
        || COUNTRY_TOP_LEAGUE[teamData.area?.name]
        || teamData.runningCompetitions?.[0]?.name
        || "Unknown",

      competitions: teamData.runningCompetitions?.map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        type: c.type,
        emblem: c.emblem,
      })) || [],

      stadium: sportsTeam?.strStadium || null,
      country: sportsTeam?.strCountry || teamData.area?.name || null,
      founded: sportsTeam?.intFormedYear || teamData.founded || null,
      manager: sportsTeam?.strManager || teamData.coach?.name || null,

      squad: teamData.squad?.length
        ? teamData.squad.map((p: any) => ({
            id: p.id, 
            name: p.name,
            position: p.position === "null" ? null : p.position,
            nationality: p.nationality,
          }))
        : players?.player
            ?.filter((p: any) => p.strStatus === "Active")
            .map((p: any) => ({
              name: p.strPlayer,
              position: p.strPosition,
              nationality: p.strNationality,
            })) || []
    }

    // ======================
    // 5. CACHE
    // ======================
    setCache(cacheKey, result, 60 * 60 * 6)

    return result
  }

  static async searchTeam(name: string) {

  const cacheKey = `search:${name}`

  const cached = getCache(cacheKey)
  if (cached) return cached

  const data =
    await SportsDBService.searchTeam(name)

  const result = {
    teams:
      data?.teams?.map((team: any) => ({
        id: team.idTeam,
        name: team.strTeam,
        badge: team.strBadge,
        league: team.strLeague,
        country: team.strCountry,
      })) || []
  }

  setCache(cacheKey, result, 60 * 30)

  return result
}

static async getScorers(code: string) {

  const cacheKey = `scorers:${code}`

  const cached = getCache(cacheKey)
  if (cached) return cached

  const data =
    await FootballDataService.getScorers(code)

  const result = {
    league: data.competition.name,

    scorers:
      data.scorers.map((player: any) => ({
        id: player.player.id,

        player: player.player.name,

        team: player.team.name,

        goals: player.goals,

        assists: player.assists,
      }))
  }

  setCache(cacheKey, result, 60 * 10)

  return result
}

static async getPlayerDetail(
  id: string
) {

  const player =
    await FootballDataService.getPlayerById(
      id
    )

  const image =
    await SportsDBService.getPlayerImage(
      player.name
    )

  return {
    id: player.id,
    name: player.name,
    firstName: player.firstName,
    lastName: player.lastName,
    dateOfBirth: player.dateOfBirth,
    nationality: player.nationality,
    position: player.position,
    shirtNumber: player.shirtNumber,

    photo:
      image?.thumb ?? null,

    team: player.currentTeam
      ? {
          id: player.currentTeam.id,
          name: player.currentTeam.name,
          crest: player.currentTeam.crest,
        }
      : null,
  }
}

  // ======================
  // HELPER: RESOLVE TEAM SPORTSDB YANG BENAR
  // ======================
  private static async resolveSportsDBTeam(teamId: number, teamData: any) {
    const overrideId = SPORTSDB_TEAM_OVERRIDES[teamId]
    if (overrideId) {
      const byId = await SportsDBService.getTeamById(overrideId)
      if (byId?.teams?.[0]) return byId.teams[0]
    }

    const sports = await SportsDBService.getTeamByName(teamData.name)
    const teams = sports?.teams || []

    if (!teams.length) return null

    const teamCountry = teamData.area?.name?.toLowerCase()

    let match = teams.find((t: any) =>
      t.strTeam?.toLowerCase() === teamData.name.toLowerCase() &&
      t.strCountry?.toLowerCase() === teamCountry
    )

    if (!match) {
      match = teams.find((t: any) =>
        t.strCountry?.toLowerCase() === teamCountry
      )
    }

    if (!match && !teamCountry) {
      match = teams.find((t: any) =>
        t.strTeam?.toLowerCase() === teamData.name.toLowerCase()
      )
    }

    return match || null
  }
}