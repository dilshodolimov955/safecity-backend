export interface User {
  id: number
  username: string
  password: string
  role: "admin" | "inspector"
  createdAt: Date
}

export interface Vehicle {
  id: number
  plate: string
  owner: string
  reason: string
  type: "stolen" | "wanted" | "escaped"
  addedBy: number
  addedDate: Date
}

export interface Alert {
  id: number
  plate: string
  location: string
  cameraId: number
  type: "stolen" | "wanted" | "escaped"
  status: "high" | "medium"
  createdAt: Date
}

export interface Camera {
  id: number
  name: string
  location: string
  zone: string
  status: "online" | "offline"
  rtspUrl: string
  createdAt: Date
}

export interface Anomaly {
  id: number
  type: "fight" | "fall" | "crowd" | "weapon" | "run"
  location: string
  cameraId: number
  status: "active" | "resolved"
  confidence: number
  note: string
  createdAt: Date
}

export interface JwtPayload{
    id: number
    username: string
    role: string
}

