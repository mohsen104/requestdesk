import { z } from 'zod'

export const requestSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  customer: z.string(),
  status: z.enum(['new', 'resolved']),
  createdAt: z.iso.datetime(),
})

export const requestSchema = requestSummarySchema.extend({
  body: z.string(),
  reply: z.string(),
  updatedAt: z.iso.datetime(),
})

export const requestListSchema = z.object({ items: z.array(requestSummarySchema) })
export const requestDetailSchema = z.object({ item: requestSchema })
export type RequestSummary = z.infer<typeof requestSummarySchema>
export type SupportRequest = z.infer<typeof requestSchema>
