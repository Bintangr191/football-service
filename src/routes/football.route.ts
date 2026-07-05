import { Hono } from "hono"
import { FootballController } from "../controllers/football.controller"
import { FavoriteController } from "../controllers/favorite.controller"
import { internalAuth } from "../middlewares/internal-auth.middleware"
import { RecentViewedController } from "../controllers/recent-viewed.controller"

const football = new Hono()

football.use("*", internalAuth)

football.get("/leagues",FootballController.getLeagues)
football.get("/standings/:code",FootballController.getStandings)
football.get("/schedule",FootballController.getSchedule)
football.get("/matches/:code",FootballController.getMatches)
football.get("/match/:id",FootballController.getMatchById)
football.get("/team/:id",FootballController.getTeamDetail)
football.post("/favorite",FavoriteController.addFavorite)
football.get("/favorite",FavoriteController.getFavorites)
football.delete("/favorite/:id",FavoriteController.removeFavorite)
football.get("/search",FootballController.searchTeam)
football.get("/scorers/:code",FootballController.getScorers)
football.post("/recent-viewed",RecentViewedController.addRecentViewed)
football.get("/recent-viewed",RecentViewedController.getRecentViewed)
football.get("/player/:id",FootballController.getPlayerById)

export default football