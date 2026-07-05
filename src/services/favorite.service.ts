import { FavoriteRepository }
from "../repositories/favorite.repository"

export class FavoriteService {

  static async addFavorite(
    userId: string,
    teamId: string,
    teamName: string,
    teamLogo?: string
  ) {

    const existing =
      await FavoriteRepository.findOne(
        userId,
        teamId
      )

    if (existing) {
      throw new Error(
        "Team already favorited"
      )
    }

    return FavoriteRepository.create({
      userId,
      teamId,
      teamName,
      teamLogo,
    })
  }

  static async getFavorites(
    userId: string
  ) {
    return FavoriteRepository.findByUser(
      userId
    )
  }

static async removeFavorite(userId: string, teamId: string) {
  const existing = await FavoriteRepository.findOne(userId, teamId)

  if (!existing) {
    throw new Error("Favorite not found")
  }

  return FavoriteRepository.delete(existing.id)
}
}