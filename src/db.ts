import { Pool } from "pg"
import dotenv from "dotenv"

dotenv.config()

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "safecity",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "",
})

pool.on("connect", () => {
  console.log("✅ Database ulandi!")
})


pool.on("error", (err) => {
  console.error("❌ Database xatosi:", err)
})

export const query = async (text: string, params?: any[]) => {
  const start = Date.now()
  const res = await pool.query(text, params)
  const duration = Date.now() - start
  console.log("📝 Query:", { text, duration, rows: res.rowCount })
  return res
}

export const getClient = () => pool.connect()

export default pool