import { ServerResponse } from "http"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { AuthRequest, sendJSON, parseBody } from "../middleware/auth"
import { query } from "../db"

export const login = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { username, password } = body

    if (!username || !password) {
      return sendJSON(res, 400, {
        success: false,
        message: "Username va parol kiriting!",
      })
    }

    const result = await query(
      "SELECT * FROM users WHERE username = $1",
      [username]
    )

    const user = result.rows[0]

    if (!user) {
      return sendJSON(res, 401, {
        success: false,
        message: "Foydalanuvchi topilmadi!",
      })
    }

    const isValid = await bcrypt.compare(password, user.password)

    if (!isValid) {
      return sendJSON(res, 401, {
        success: false,
        message: "Parol noto'g'ri!",
      })
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "safecity_secret_2024",
      { expiresIn: "24h" }
    )

    return sendJSON(res, 200, {
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    })
  } catch (err) {
    console.error("Login xatosi:", err)
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const getMe = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const result = await query(
      "SELECT id, username, role, created_at FROM users WHERE id = $1",
      [req.user?.id]
    )
    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Foydalanuvchi topilmadi!" })
    }
    return sendJSON(res, 200, { success: true, data: result.rows[0] })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const createUser = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { username, password, role } = body

    if (!username || !password) {
      return sendJSON(res, 400, { success: false, message: "Username va parol kiriting!" })
    }

    const existing = await query(
      "SELECT id FROM users WHERE username = $1", [username]
    )

    if (existing.rows[0]) {
      return sendJSON(res, 400, { success: false, message: "Bu username band!" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const result = await query(
      `INSERT INTO users (username, password, role)
       VALUES ($1, $2, $3)
       RETURNING id, username, role, created_at`,
      [username, hashedPassword, role || "inspector"]
    )

    return sendJSON(res, 201, { success: true, data: result.rows[0] })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}