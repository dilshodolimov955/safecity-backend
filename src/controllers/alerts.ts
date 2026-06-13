import { ServerResponse } from "http"
import { AuthRequest, sendJSON, parseBody } from "../middleware/auth"
import { query } from "../db"

export const getAll = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const result = await query(
      `SELECT a.*, c.name as camera_name, c.location as camera_location
       FROM alerts a
       LEFT JOIN cameras c ON a.camera_id = c.id
       ORDER BY a.created_at DESC`
    )
    return sendJSON(res, 200, { success: true, data: result.rows, total: result.rowCount })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const getOne = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query(
      `SELECT a.*, c.name as camera_name FROM alerts a
       LEFT JOIN cameras c ON a.camera_id = c.id WHERE a.id = $1`,
      [id]
    )
    if (!result.rows[0]) return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    return sendJSON(res, 200, { success: true, data: result.rows[0] })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const create = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { plate, location, cameraId, type, status } = body
    if (!plate || !location || !type) {
      return sendJSON(res, 400, { success: false, message: "Barcha maydonlarni to'ldiring!" })
    }
    const result = await query(
      `INSERT INTO alerts (plate, location, camera_id, type, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [plate.toUpperCase(), location, cameraId, type, status || "high"]
    )
    return sendJSON(res, 201, { success: true, data: result.rows[0], message: "Alert yaratildi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const remove = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query("DELETE FROM alerts WHERE id = $1 RETURNING *", [id])
    if (!result.rows[0]) return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    return sendJSON(res, 200, { success: true, message: "O'chirildi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const getStats = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const today = await query(
      `SELECT COUNT(*) as count FROM alerts WHERE DATE(created_at) = CURRENT_DATE`
    )
    const byType = await query(
      `SELECT type, COUNT(*) as count FROM alerts GROUP BY type`
    )
    const weekly = await query(
      `SELECT DATE(created_at) as date, COUNT(*) as count
       FROM alerts WHERE created_at >= NOW() - INTERVAL '7 days'
       GROUP BY DATE(created_at) ORDER BY date`
    )
    return sendJSON(res, 200, {
      success: true, 
      data: {
        today: Number(today.rows[0].count),
        byType: byType.rows,
        weekly: weekly.rows,
      },  
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}