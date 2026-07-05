import {z} from "zod"

export const createFavoriteSchema = z.object({
  teamId: z.string(),
  teamName: z.string(),
  teamLogo: z.string().optional()
})