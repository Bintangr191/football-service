import { FavoriteService } from "../services/favorite.service"
import { createFavoriteSchema } from "../validator/favorite.validator"

export class FavoriteController {

  static async addFavorite(c: any) {
    try {

      const userId =
        c.req.header("x-user-id")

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
        createFavoriteSchema.safeParse(body)

      if (!validated.success) {
        return c.json(
          {
            success: false,
            errors: validated.error.flatten()
          },
          400
        )
      }

      const favorite =
        await FavoriteService.addFavorite(
          userId,
          validated.data.teamId,
          validated.data.teamName,
          validated.data.teamLogo
        )

      return c.json({
        success: true,
        data: favorite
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

  static async getFavorites(c: any) {

    const userId =
      c.req.header("x-user-id")

    if (!userId) {
      return c.json(
        {
          success: false,
          message: "Unauthorized"
        },
        401
      )
    }

    const favorites =
      await FavoriteService.getFavorites(
        userId
      )

    return c.json({
      success: true,
      data: favorites
    })
  }

  static async removeFavorite(c: any) {

    try {

      const userId =
        c.req.header("x-user-id")

      if (!userId) {
        return c.json(
          {
            success: false,
            message: "Unauthorized"
          },
          401
        )
      }

      const id =
        c.req.param("id")

      await FavoriteService.removeFavorite(
        userId,
        id
      )

      return c.json({
        success: true,
        message: "Favorite removed"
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
}