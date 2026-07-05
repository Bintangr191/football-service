import { Hono } from "hono"
import footballRoute from "./routes/football.route"

const app = new Hono()

app.route("/football", footballRoute)

app.get("/health", (c) => {
  return c.json({
    service: "football-service",
    status: "ok",
  })
})

export default {
  port: 3002,
  fetch: app.fetch,
}