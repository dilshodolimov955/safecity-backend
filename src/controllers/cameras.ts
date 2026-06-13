import { ServerResponse } from "http"
import { AuthRequest, sendJSON, parseBody } from "../middleware/auth"
import { query } from "../db"

export const getAll = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const result = await query(
      "SELECT * FROM cameras ORDER BY created_at DESC"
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

export const getOne = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query(
      "SELECT * FROM cameras WHERE id = $1",
      [id]
    )
    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    }
    return sendJSON(res, 200, { success: true, data: result.rows[0] })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const create = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const body = await parseBody(req)
    const { name, location, zone, rtspUrl } = body

    if (!name || !location || !zone) {
      return sendJSON(res, 400, {
        success: false,
        message: "Barcha maydonlarni to'ldiring!",
      })
    }

    const result = await query(
      `INSERT INTO cameras (name, location, zone, rtsp_url, status)
       VALUES ($1, $2, $3, $4, 'online')
       RETURNING *`,
      [name, location, zone, rtspUrl || ""]
    )

    return sendJSON(res, 201, {
      success: true,
      data: result.rows[0],
      message: "Kamera qo'shildi!",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const updateStatus = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const body = await parseBody(req)
    const { status } = body

    const result = await query(
      `UPDATE cameras SET status = $1, updated_at = NOW()
       WHERE id = $2 RETURNING *`,
      [status, id]
    )

    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    }

    return sendJSON(res, 200, {
      success: true,
      data: result.rows[0],
      message: "Holat yangilandi!",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const update = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const body = await parseBody(req)
    const { name, location, zone, rtspUrl, status } = body

    const result = await query(
      `UPDATE cameras
       SET name = $1, location = $2, zone = $3, rtsp_url = $4, status = $5, updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [name, location, zone, rtspUrl, status, id]
    )

    if (!result.rows[0]) {
      return sendJSON(res, 404, { success: false, message: "Topilmadi!" })
    }

    return sendJSON(res, 200, {
      success: true,
      data: result.rows[0],
      message: "Yangilandi!",
    })
  } catch (err) {
    return sendJSON(res, 500, { success: false, message: "Server xatosi!" })
  }
}

export const remove = async (req: AuthRequest, res: ServerResponse) => {
  try {
    const id = req.params?.id
    const result = await query(
      "DELETE FROM cameras WHERE id = $1 RETURNING *",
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