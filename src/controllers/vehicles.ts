import { ServerResponse } from "http"
import { AuthRequest, sendJSON, parseBody } from "../middleware/auth"
import { query } from "../db"

export const getAll = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const result = await query(
      `SELECT v.*, u.username as added_by_name 
       FROM vehicles v
       LEFT JOIN users u ON v.added_by = u.id
       ORDER BY v.created_at DESC`
    )
    return sendJSON(res, 200, { success: true, data: result.rows, total: result.rowCount })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const getOne = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query("SELECT * FROM vehicles WHERE id = $1", [id])
    if (!result.rows[0]) return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    return sendJSON(res, 200, { success: true, data: result.rows[0] })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const checkPlate = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const plate = req.params?.plate?.toUpperCase()
    const result = await query(
      "SELECT * FROM vehicles WHERE UPPER(plate) = $1", [plate]
    )
    if (result.rows[0]) {
      return sendJSON(res, 200, {
        success: true, found: true,
        data: result.rows[0],
        message: "⚠️ Bu mashina qora ro'yxatda!",
      })
    }
    return sendJSON(res, 200, {
      success: true, found: false,
      message: "✅ Bu mashina qora ro'yxatda yo'q",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const create = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { plate, owner, reason, type } = body
    if (!plate || !owner || !reason || !type) {
      return sendJSON(res, 400, { success: false, message: "Barcha maydonlarni to'ldiring!" })
    }
    const existing = await query(
      "SELECT id FROM vehicles WHERE UPPER(plate) = $1", [plate.toUpperCase()]
    )
    if (existing.rows[0]) {
      return sendJSON(res, 400, { success: false, message: "Bu raqam allaqachon qo'shilgan!" })
    }
    const result = await query(
      `INSERT INTO vehicles (plate, owner, reason, type, added_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [plate.toUpperCase(), owner, reason, type, req.user?.id]
    )
    return sendJSON(res, 201, { success: true, data: result.rows[0], message: "Qo'shildi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const update = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const body = await parseBody(req)
    const { plate, owner, reason, type } = body
    const result = await query(
      `UPDATE vehicles SET plate=$1, owner=$2, reason=$3, type=$4, updated_at=NOW()
       WHERE id=$5 RETURNING *`,
      [plate.toUpperCase(), owner, reason, type, id]
    )
    if (!result.rows[0]) return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    return sendJSON(res, 200, { success: true, data: result.rows[0], message: "Yangilandi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const remove = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query("DELETE FROM vehicles WHERE id=$1 RETURNING *", [id])
    if (!result.rows[0]) return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    return sendJSON(res, 200, { success: true, message: "O'chirildi!" })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}
