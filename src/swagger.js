export const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "Safe City API",
    version: "1.0.0",
    description: "Shahar xavfsizlik monitoring tizimi API",
  },
  servers: [{ url: "http://localhost:3000" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
  paths: {
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Tizimga kirish",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  username: { type: "string", example: "admin" },
                  password: { type: "string", example: "password" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Muvaffaqiyatli kirish",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    token: { type: "string" },
                    user: {
                      type: "object",
                      properties: {
                        id: { type: "number" },
                        username: { type: "string" },
                        role: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          401: { description: "Noto'g'ri parol" },
        },
      },
    },
    "/api/vehicles": {
      get: {
        tags: ["Vehicles"],
        summary: "Barcha qora ro'yxat mashinalar",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Muvaffaqiyatli",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    data: { type: "array" },
                    total: { type: "number" },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Vehicles"],
        summary: "Yangi mashina qo'shish",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  plate: { type: "string", example: "01A123BC" },
                  owner: { type: "string", example: "Aliyev Vohid" },
                  reason: { type: "string", example: "O'g'irlangan" },
                  type: { type: "string", enum: ["stolen", "wanted", "escaped"] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Qo'shildi" },
          400: { description: "Xato ma'lumot" },
        },
      },
    },
    "/api/vehicles/check/{plate}": {
      get: {
        tags: ["Vehicles"],
        summary: "Raqamni tekshirish",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "plate",
            in: "path",
            required: true,
            schema: { type: "string", example: "01A123BC" },
          },
        ],
        responses: {
          200: { description: "Tekshiruv natijasi" },
        },
      },
    },
    "/api/vehicles/{id}": {
      get: {
        tags: ["Vehicles"],
        summary: "Bitta mashina",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "number" } }],
        responses: { 200: { description: "Muvaffaqiyatli" } },
      },
      put: {
        tags: ["Vehicles"],
        summary: "Mashina yangilash",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "number" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  plate: { type: "string" },
                  owner: { type: "string" },
                  reason: { type: "string" },
                  type: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Yangilandi" } },
      },
      delete: {
        tags: ["Vehicles"],
        summary: "Mashina o'chirish",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "number" } }],
        responses: { 200: { description: "O'chirildi" } },
      },
    },
    "/api/alerts": {
      get: {
        tags: ["Alerts"],
        summary: "Barcha ogohlantirishlar",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Muvaffaqiyatli" } },
      },
      post: {
        tags: ["Alerts"],
        summary: "Yangi alert",
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  plate: { type: "string", example: "01A123BC" },
                  location: { type: "string", example: "Chorsu" },
                  cameraId: { type: "number", example: 1 },
                  type: { type: "string", enum: ["stolen", "wanted", "escaped"] },
                  status: { type: "string", enum: ["high", "medium"] },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Yaratildi" } },
      },
    },
    "/api/alerts/stats": {
      get: {
        tags: ["Alerts"],
        summary: "Alert statistikasi",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Statistika" } },
      },
    },
    "/api/cameras": {
      get: {
        tags: ["Cameras"],
        summary: "Barcha kameralar",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Muvaffaqiyatli" } },
      },
      post: {
        tags: ["Cameras"],
        summary: "Yangi kamera",
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Chorsu-1" },
                  location: { type: "string", example: "Chorsu bozori" },
                  zone: { type: "string", example: "Yunusobod" },
                  rtspUrl: { type: "string", example: "rtsp://192.168.1.1/stream" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Qo'shildi" } },
      },
    },
    "/api/cameras/{id}/status": {
      put: {
        tags: ["Cameras"],
        summary: "Kamera holatini yangilash",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "number" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["online", "offline"] },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Yangilandi" } },
      },
    },
    "/api/anomaly": {
      get: {
        tags: ["Anomaly"],
        summary: "Barcha anomaliyalar",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Muvaffaqiyatli" } },
      },
      post: {
        tags: ["Anomaly"],
        summary: "Yangi hodisa",
        security: [{ bearerAuth: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  type: { type: "string", enum: ["fight", "fall", "crowd", "weapon", "run"] },
                  location: { type: "string", example: "Chorsu bozori" },
                  cameraId: { type: "number", example: 1 },
                  confidence: { type: "number", example: 90 },
                  note: { type: "string", example: "Janjal boshlandi" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Qo'shildi" } },
      },
    },
    "/api/anomaly/{id}/resolve": {
      put: {
        tags: ["Anomaly"],
        summary: "Hodisani hal qilish",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "number" } }],
        responses: { 200: { description: "Hal qilindi" } },
      },
    },
  },
}