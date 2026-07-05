import { env } from "../config/env"

export const internalAuth = async (c: any, next: any) => {

  const secret = c.req.header("x-internal-secret")

  if (!secret || secret !== env.INTERNAL_SECRET) {
    return c.json(
      {
        success: false,
        message: "Forbidden (internal only)"
      },
      403
    )
  }

  await next()
}