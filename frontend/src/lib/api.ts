import axios from 'axios'
import { z } from 'zod'

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, ''),
  timeout: 5_000,
})

const healthSchema = z.object({ ok: z.literal(true) })

// Preparation only: the supplied service remains the source of truth.
export async function checkApiConnection(signal: AbortSignal) {
  const { data } = await api.get<unknown>('/health', { signal })
  return healthSchema.parse(data)
}
