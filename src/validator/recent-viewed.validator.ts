import { z } from "zod"

export const RecentViewedSchema = z.object({
    teamId: z.string(),
    teamName: z.string(),
    teamLogo: z.string().optional()
})