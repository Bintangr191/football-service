import axios from "axios"
import { env } from "../../config/env"

const TIMEOUT = 8000

export class SportsDBService {

  static async searchTeam(name: string) {
    const response = await axios.get(
      `${env.sportsDbUrl}/searchteams.php`,
      {
        params: { t: name },
        timeout: TIMEOUT
      }
    )
    return response.data
  }

  static async getTeamByName(name: string) {
    const response = await axios.get(
      `${env.sportsDbUrl}/searchteams.php`,
      {
        params: { t: name },
        timeout: TIMEOUT
      }
    )
    return response.data
  }

  static async getTeamById(id: string) {
    const response = await axios.get(
      `${env.sportsDbUrl}/lookupteam.php`,
      {
        params: { id },
        timeout: TIMEOUT
      }
    )
    return response.data
  }

  static async getPlayersByTeamId(id: string) {
    const response = await axios.get(
      `${env.sportsDbUrl}/lookup_all_players.php`,
      {
        params: { id },
        timeout: TIMEOUT
      }
    )
    return response.data
  }

  static async getPlayerImage(playerName: string) {
    const res = await axios.get(
      `${env.sportsDbUrl}/searchplayers.php`,
      {
        params: { p: playerName },
        timeout: TIMEOUT
      }
    )

    const player = res.data?.player?.[0]

    if (!player) {
      return null
    }

    return {
      thumb: player.strThumb,
      cutout: player.strCutout,
    }
  }

}