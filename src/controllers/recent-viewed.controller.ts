import { RecentViewedService } from "../services/recent-viewed.service"
import { RecentViewedSchema } from "../validator/recent-viewed.validator"

export class RecentViewedController {

  static async addRecentViewed(c: any) {
    try {

      const userId = c.req.header("x-user-id")

      if (!userId) {
        return c.json(
          {
            success: false,
            message: "Unauthorized"
          },
          401
        )
      }

      const body = await c.req.json()

      const validated =
        RecentViewedSchema.safeParse(body)

      if (!validated.success) {
        return c.json(
          {
            success: false,
            errors: validated.error.flatten()
          },
          400
        )
      }

      const data =
        await RecentViewedService.addRecentViewed(
          userId,
          validated.data.teamId,
          validated.data.teamName,
          validated.data.teamLogo
        )

      return c.json({
        success: true,
        data
      })

    } catch (error: any) {

      return c.json(
        {
          success: false,
          message: error.message
        },
        400
      )
    }
  }

  static async getRecentViewed(c: any) {

    const userId = c.req.header("x-user-id")

    if (!userId) {
      return c.json(
        {
          success: false,
          message: "Unauthorized"
        },
        401
      )
    }

    const data =
      await RecentViewedService.getRecentViewed(userId)

    return c.json({
      success: true,
      data
    })
  }
}