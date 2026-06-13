import http from "http"
import dotenv from "dotenv"
import { router } from "./router"
import { swaggerSpec } from "./swagger"

dotenv.config()

const PORT = process.env.PORT || 3001

const server = http.createServer(async (req, res) => {
  if (req.url === "/api/docs" || req.url === "/api/docs/") {
    res.writeHead(200, { "Content-Type": "text/html", "Access-Control-Allow-Origin": "*" })
    res.end(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Safe City API</title>
          <meta charset="utf-8"/>
          <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
        </head>
        <body>
          <div id="swagger-ui"></div>
          <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
          <script>
            SwaggerUIBundle({
              spec: ${JSON.stringify(swaggerSpec)},
              dom_id: '#swagger-ui',
              presets: [SwaggerUIBundle.presets.apis, SwaggerUIBundle.SwaggerUIStandalonePreset],
              layout: "BaseLayout",
              deepLinking: true,
            })
          </script>
        </body>
      </html>
    `)
    return
  }

  try {
    await router(req, res)
  } catch (err) {
    console.error("Server xatosi:", err)
    res.writeHead(500, { "Content-Type": "application/json" })
    res.end(JSON.stringify({ success: false, message: "Server xatosi!" }))
  }
})

server.listen(PORT, () => {
  console.log(`🚀 SafeCity Backend ishga tushdi: http://localhost:${PORT}`)
  console.log(`📋 Swagger: http://localhost:${PORT}/api/docs`)
})

process.on("unhandledRejection", (err) => {
  console.error("Unhandled rejection:", err)
})