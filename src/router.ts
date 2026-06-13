import { IncomingMessage, ServerResponse } from "http"
import { authMiddleware, AuthRequest, sendJSON } from "./middleware/auth"
import * as authController from "./controllers/auth"
import * as vehiclesController from "./controllers/vehicles"
import * as alertsController from "./controllers/alerts"
import * as camerasController from "./controllers/cameras"
import * as anomalyController from "./controllers/anomaly"

const matchRoute = (pattern: string, url: string) => {
  const urlWithoutQuery = url.split("?")[0]
  const patternParts = pattern.split("/")
  const urlParts = urlWithoutQuery.split("/")
  const params: Record<string, string> = {}
  if (patternParts.length !== urlParts.length) return null
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = urlParts[i]
    } else if (patternParts[i] !== urlParts[i]) {
      return null
    }
  }
  return params
}

export const router = async (req: IncomingMessage, res: ServerResponse) => {
  const authReq = req as AuthRequest
  const method = req.method
  const url = req.url || "/"

  if (method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    })
    res.end()
    return
  }

  // AUTH
  if (method === "POST" && url === "/api/auth/login") {
    return authController.login(authReq, res)
  }
  if (method === "POST" && url === "/api/auth/register") {
    return authMiddleware(authReq, res, () => authController.createUser(authReq, res))
  }
  if (method === "GET" && url === "/api/auth/me") {
    return authMiddleware(authReq, res, () => authController.getMe(authReq, res))
  }

  // VEHICLES
  if (method === "GET" && url === "/api/vehicles") {
    return authMiddleware(authReq, res, () => vehiclesController.getAll(authReq, res))
  }
  if (method === "POST" && url === "/api/vehicles") {
    return authMiddleware(authReq, res, () => vehiclesController.create(authReq, res))
  }
  const vehicleCheckParams = matchRoute("/api/vehicles/check/:plate", url)
  if (method === "GET" && vehicleCheckParams) {
    authReq.params = vehicleCheckParams
    return authMiddleware(authReq, res, () => vehiclesController.checkPlate(authReq, res))
  }
  const vehicleIdParams = matchRoute("/api/vehicles/:id", url)
  if (vehicleIdParams) {
    authReq.params = vehicleIdParams
    if (method === "GET") return authMiddleware(authReq, res, () => vehiclesController.getOne(authReq, res))
    if (method === "PUT") return authMiddleware(authReq, res, () => vehiclesController.update(authReq, res))
    if (method === "DELETE") return authMiddleware(authReq, res, () => vehiclesController.remove(authReq, res))
  }

  // ALERTS
  if (method === "GET" && url === "/api/alerts/stats") {
    return authMiddleware(authReq, res, () => alertsController.getStats(authReq, res))
  }
  if (method === "GET" && url === "/api/alerts") {
    return authMiddleware(authReq, res, () => alertsController.getAll(authReq, res))
  }
  if (method === "POST" && url === "/api/alerts") {
    return authMiddleware(authReq, res, () => alertsController.create(authReq, res))
  }
  const alertIdParams = matchRoute("/api/alerts/:id", url)
  if (alertIdParams) {
    authReq.params = alertIdParams
    if (method === "GET") return authMiddleware(authReq, res, () => alertsController.getOne(authReq, res))
    if (method === "DELETE") return authMiddleware(authReq, res, () => alertsController.remove(authReq, res))
  }

  // CAMERAS
  if (method === "GET" && url === "/api/cameras") {
    return authMiddleware(authReq, res, () => camerasController.getAll(authReq, res))
  }
  if (method === "POST" && url === "/api/cameras") {
    return authMiddleware(authReq, res, () => camerasController.create(authReq, res))
  }
  const cameraStatusParams = matchRoute("/api/cameras/:id/status", url)
  if (method === "PUT" && cameraStatusParams) {
    authReq.params = cameraStatusParams
    return authMiddleware(authReq, res, () => camerasController.updateStatus(authReq, res))
  }
  const cameraIdParams = matchRoute("/api/cameras/:id", url)
  if (cameraIdParams) {
    authReq.params = cameraIdParams
    if (method === "GET") return authMiddleware(authReq, res, () => camerasController.getOne(authReq, res))
    if (method === "PUT") return authMiddleware(authReq, res, () => camerasController.update(authReq, res))
    if (method === "DELETE") return authMiddleware(authReq, res, () => camerasController.remove(authReq, res))
  }

  // ANOMALY
  if (method === "GET" && url === "/api/anomaly/stats") {
    return authMiddleware(authReq, res, () => anomalyController.getStats(authReq, res))
  }
  if (method === "GET" && url === "/api/anomaly") {
    return authMiddleware(authReq, res, () => anomalyController.getAll(authReq, res))
  }
  if (method === "POST" && url === "/api/anomaly") {
    return authMiddleware(authReq, res, () => anomalyController.create(authReq, res))
  }
  const anomalyResolveParams = matchRoute("/api/anomaly/:id/resolve", url)
  if (method === "PUT" && anomalyResolveParams) {
    authReq.params = anomalyResolveParams
    return authMiddleware(authReq, res, () => anomalyController.resolve(authReq, res))
  }
  const anomalyIdParams = matchRoute("/api/anomaly/:id", url)
  if (anomalyIdParams) {
    authReq.params = anomalyIdParams
    if (method === "DELETE") return authMiddleware(authReq, res, () => anomalyController.remove(authReq, res))
  }

  // 404
  return sendJSON(res, 404, { success: false, message: "Sahifa topilmadi!" })
}