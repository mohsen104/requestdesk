import { api } from '../../lib/api'
import { handlingSchema, type HandlingValues } from './handling.schema'
import { requestDetailSchema, requestListSchema } from './request.schema'

export const requestKeys = {
  list: ['requests'] as const,
  detail: (id: string) => ['request', id] as const,
}

export async function getRequests(signal: AbortSignal) {
  const { data } = await api.get<unknown>('/requests', { signal })
  return requestListSchema.parse(data).items
}

export async function getRequest(id: string, signal: AbortSignal) {
  const { data } = await api.get<unknown>(`/requests/${encodeURIComponent(id)}`, { signal })
  const { item } = requestDetailSchema.parse(data)
  if (item.id !== id) throw new Error('Response does not match the selected request')
  return item
}

export async function saveRequest(id: string, values: HandlingValues) {
  const payload = handlingSchema.parse(values)
  const { data } = await api.patch<unknown>(`/requests/${encodeURIComponent(id)}`, payload)
  const { item } = requestDetailSchema.parse(data)
  if (item.id !== id) throw new Error('Response does not match the saved request')
  return item
}
