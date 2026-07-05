import {z} from "zod"

export const searchTeamSchema = z.object({
    team: z
        .string()
        .min(2, "Search term must be at least 2 characters long")
        .max(50, "Search term must be at most 50 characters long")
})

export const leagueCodeSchema = z.object({
    code: z
        .string()
        .min(2, "League code must be at least 2 characters long")
        .max(10, "League code must be at most 10 characters long")
})

