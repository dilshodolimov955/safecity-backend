import { ServerResponse } from "http"
import { AuthRequest, sendJSON, parseBody } from "../middleware/auth"
import { query } from "../db"

export const getAll = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const result = await query(
      `SELECT a.*, c.name as camera_name
       FROM anomalies a
       LEFT JOIN cameras c ON a.camera_id = c.id
       ORDER BY a.created_at DESC`
    )
    return sendJSON(res, 200, {
      success: true,
      data: result.rows,
      total: result.rowCount,
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
} 

export const create = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { type, location, cameraId, confidence, note } = body

    if (!type || !location) {
      return sendJSON(res, 400, {
        success: false,
        message: "Tur va joylashuvni kiriting!",
      })
    }

    const result = await query(
      `INSERT INTO anomalies (type, location, camera_id, confidence, note, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [type, location, cameraId, confidence || 90, note || ""]
    )

    return sendJSON(res, 201, {
      success: true,
      data: result.rows[0],
      message: "Hodisa qo'shildi!",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const resolve = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id

    const result = await query(
      `UPDATE anomalies
       SET status = 'resolved', resolved_at = NOW(), resolved_by = $1
       WHERE id = $2 RETURNING *`,
      [req.user?.id, id]
    )

    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    }

    return sendJSON(res, 200, {
      success: true,
      data: result.rows[0],
      message: "Hal qilindi!",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const remove = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query(
      "DELETE FROM anomalies WHERE id = $1 RETURNING *",
      [id]
    )
    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    }
    return sendJSON(res, 200, { success: true, message: "O'chirildi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const getStats = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const total = await query("SELECT COUNT(*) as count FROM anomalies")
    const active = await query(
      "SELECT COUNT(*) as count FROM anomalies WHERE status = 'active'"
    )
    const byType = await query(
      "SELECT type, COUNT(*) as count FROM anomalies GROUP BY type"
    )
    return sendJSON(res, 200, {
      success: true,
      data: {
        total: Number(total.rows[0].count),
        active: Number(active.rows[0].count),
        byType: byType.rows,
      },
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}