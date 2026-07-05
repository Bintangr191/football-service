import { prisma } from "../config/prisma"

export class FavoriteRepository {

  static create(data: {
    userId: string
    teamId: string
    teamName: string
    teamLogo?: string
  }) {
    return prisma.favoriteTeam.create({
      data,
    })
  }

  static findByUser(userId: string) {
    return prisma.favoriteTeam.findMany({
      where: {
        userId,
      },
    })
  }

  static findOne(
    userId: string,
    teamId: string
  ) {
    return prisma.favoriteTeam.findFirst({
      where: {
        userId,
        teamId,
      },
    })
  }

  static delete(id: string) {
    return prisma.favoriteTeam.deleteMany({
      where: {
        id,
      },
    })
  }
}