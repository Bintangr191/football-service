import { prisma } from "../config/prisma"

export class RecentViewedRepository {

  static async create(data: any) {
    return prisma.recentViewedTeam.create({
      data
    })
  }

  static async findByUser(userId: string) {
    return prisma.recentViewedTeam.findMany({
      where: {
        userId
      },
      orderBy: {
        viewedAt: "desc"
      },
      take: 10
    })
  }

  static async findOne(userId: string, teamId: string) {
    return prisma.recentViewedTeam.findFirst({
      where: {
        userId,
        teamId
      }
    })
  }

  static async updateViewedAt(id: string) {
    return prisma.recentViewedTeam.update({
      where: { id },
      data: {
        viewedAt: new Date()
      }
    })
  }

  static async deleteOld(userId: string) {

    const items =
      await prisma.recentViewedTeam.findMany({
        where: { userId },
        orderBy: {
          viewedAt: "desc"
        }
      })

    if (items.length > 10) {

      const remove = items.slice(10)

      for (const item of remove) {
        await prisma.recentViewedTeam.delete({
          where: {
            id: item.id
          }
        })
      }
    }
  }
}