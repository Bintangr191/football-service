import axios from "axios"
import { env } from "../../config/env"

const TIMEOUT = 8000 

export class FootballDataService {

  static async getCompetitions() {

    const response = await axios.get(
      `${env.footballApiUrl}/competitions`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getStandings(code: string) {

    const response = await axios.get(
      `${env.footballApiUrl}/competitions/${code}/standings`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getMatches() {

    const response = await axios.get(
      `${env.footballApiUrl}/matches`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getLeagueMatches(code: string) {

    const response = await axios.get(
      `${env.footballApiUrl}/competitions/${code}/matches`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getMatchById(id: string) {

    const response = await axios.get(
      `${env.footballApiUrl}/matches/${id}`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getTeamById(id: string) {

    const response = await axios.get(
      `${env.footballApiUrl}/teams/${id}`,
      {
        headers: {
          "X-Auth-Token": env.footballApiKey,
        },
        timeout: TIMEOUT,
      }
    )

    return response.data
  }

  static async getScorers(code: string) {

  const response = await axios.get(
    `${env.footballApiUrl}/competitions/${code}/scorers`,
    {
      headers: {
        "X-Auth-Token": env.footballApiKey,
      },
    }
  )

  return response.data
}

 static async getPlayerById(
  id: string
) {

  const response = await axios.get(
    `${env.footballApiUrl}/persons/${id}`,
    {
      headers: {
        "X-Auth-Token": env.footballApiKey,
      },
      timeout: TIMEOUT,
    }
  )

  return response.data
}

}