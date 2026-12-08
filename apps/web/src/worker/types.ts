/// <reference types="@cloudflare/workers-types" />

export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  HOPS_BASE_URL: string
  HOPS_API_BASE_URL?: string
  HOPS_USE_FIXTURES?: string
  HOPS_SERVICE_USERNAME?: string
  HOPS_SERVICE_PASSWORD?: string
  SESSION_SIGNING_SECRET?: string
}

export interface SessionPayload {
  sid: string
  userId: string
  displayName: string
  exp: number
}