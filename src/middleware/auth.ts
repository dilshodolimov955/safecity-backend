import { IncomingMessage, ServerResponse } from "http"
import jwt from "jsonwebtoken"
import { JwtPayload } from "../types"

export interface AuthRequest extends IncomingMessage {
  user?: JwtPayload
  body?: any
  params?: Record<string, string>
}

export const authMiddleware = (
  req: AuthRequest,
  res: ServerResponse,
  next: () => void
) => {
  try {
    const authHeader = req.headers["authorization"]

    if (!authHeader) {
      res.writeHead(401, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" })
      res.end(JSON.stringify({ success: false, message: "Token yo'q!" }))
      return
    }

    const token = authHeader.split(" ")[1]

    if (!token) {
      res.writeHead(401, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" })
      res.end(JSON.stringify({ success: false, message: "Token noto'g'ri!" }))
      return
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "safecity_secret_2024"
    ) as JwtPayload

    req.user = decoded
    next()
  } catch (err) {
    res.writeHead(401, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" })
    res.end(JSON.stringify({ success: false, message: "Token yaroqsiz!" }))
  }
}

export const adminMiddleware = (
  req: AuthRequest,
  res: ServerResponse,
  next: () => void
) => {
  if (req.user?.role !== "admin") {
    res.writeHead(403, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" })
    res.end(JSON.stringify({ success: false, message: "Ruxsat yo'q!" }))
    return
  }
  next()
}

export const sendJSON = (res: ServerResponse, status: number, data: any) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  })
  res.end(JSON.stringify(data))
}

export const parseBody = (req: IncomingMessage): Promise<any> => {
  return new Promise((resolve, reject) => {
    let body = ""
    req.on("data", (chunk) => (body += chunk.toString()))
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        reject(new Error("JSON parse xatosi"))
      }
    })
  })
}