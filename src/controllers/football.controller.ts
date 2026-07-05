import { FootballService } from "../services/football.service"
import { searchTeamSchema } from "../validator/football.validator"
import { leagueCodeSchema } from "../validator/football.validator"

export class FootballController {

  static async getLeagues(c: any) {
    try {

      const data =
        await FootballService.getLeagues()

      return c.json(data)

    } catch (error) {

      return c.json(
        {
          success: false,
          message: "Failed to fetch leagues",
        },
        500
      )

    }
  }

  static async getStandings(c: any) {
  try {

    const code = c.req.param("code")

    const data =
      await FootballService.getStandings(code)

    return c.json(data)

  } catch (error) {

    return c.json(
      {
        success: false,
        message: "Failed to fetch standings",
      },
      500
    )

  }
}

 static async getSchedule(c: any) {
  try {

    const data =
      await FootballService.getSchedule()

    return c.json(data)

  } catch (error) {

    return c.json(
      {
        success: false,
        message: "Failed to fetch schedule",
      },
      500
    )

  }
}

static async getMatches(c: any) {
  try {

    const code = c.req.param("code")

    const data =
      await FootballService.getMatches(code)

    return c.json(data)

  } catch (error) {

    return c.json(
      {
        success: false,
        message: "Failed to fetch matches",
      },
      500
    )

  }
}

static async getMatchById(c: any) {
  try {

    const id = c.req.param("id")

    const data =
      await FootballService.getMatchById(id)

    return c.json(data)

  } catch (error) {

    return c.json({
      success: false,
      message: "Failed to fetch match detail"
    }, 500)

  }
}

static async getTeamDetail(c: any) {
  try {

    const id = c.req.param("id")

    const data =
      await FootballService.getTeamDetail(id)

    return c.json(data)

  } catch (error) {

    return c.json({
      success: false,
      message: "Failed to fetch team detail"
    }, 500)

  }
}

static async searchTeam(c: any) {

  try {

    const validated =
      searchTeamSchema.safeParse({
        team: c.req.query("team")
      })

    if (!validated.success) {

      return c.json(
        {
          success: false,
          errors:
            validated.error.flatten()
        },
        400
      )
    }

    const data =
      await FootballService.searchTeam(
        validated.data.team
      )

    return c.json(data)

  } catch {

    return c.json(
      {
        success: false,
        message: "Failed to search team"
      },
      500
    )
  }
}

static async getScorers(c: any) {

  try {

    const validated =
      leagueCodeSchema.safeParse({
        code: c.req.param("code")
      })

    if (!validated.success) {

      return c.json(
        {
          success: false,
          errors:
            validated.error.flatten()
        },
        400
      )
    }

    const data =
      await FootballService.getScorers(
        validated.data.code
      )

    return c.json(data)

  } catch {

    return c.json(
      {
        success: false,
        message: "Failed to fetch scorers"
      },
      500
    )
  }
}

static async getPlayerById(
  c: any
) {

  try {

    const id =
      c.req.param("id")

    const data =
      await FootballService.getPlayerDetail(
        id
      )

    return c.json(data)

  } catch {

    return c.json(
      {
        success: false,
        message:
          "Failed to get player"
      },
      500
    )
  }
}
}