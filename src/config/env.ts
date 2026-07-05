/// <reference types="node" />

export const env = {
  port: Number(process.env.PORT),

  footballApiKey:
    process.env.FOOTBALL_API_KEY || "",

  footballApiUrl:
    process.env.FOOTBALL_API_URL || "",

  sportsDbUrl:
    process.env.SPORTSDB_API_URL || "",

  INTERNAL_SECRET:
    process.env.INTERNAL_SECRET || "",
}