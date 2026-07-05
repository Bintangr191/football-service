import { RecentViewedRepository } from "../repositories/recent-viewed.repository"

export class RecentViewedService {

  static async addRecentViewed(
    userId: string,
    teamId: string,
    teamName: string,
    teamLogo?: string
  ) {

    const existing =
      await RecentViewedRepository.findOne(
        userId,
        teamId
      )

    if (existing) {
      return RecentViewedRepository.updateViewedAt(
        existing.id
      )
    }

    return RecentViewedRepository.create({
      userId,
      teamId,
      teamName,
      teamLogo
    })
  }

  static async getRecentViewed(userId: string) {
    return RecentViewedRepository.findByUser(userId)
  }

  static async cleanOld(userId: string) {
    return RecentViewedRepository.deleteOld(userId)
  }
}