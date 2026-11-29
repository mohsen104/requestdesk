import { z } from 'zod'

export const handlingSchema = z
  .strictObject({
    status: z.enum(['new', 'resolved']),
    reply: z.string().max(2000, 'یادداشت نباید بیشتر از ۲۰۰۰ نویسه باشد.'),
  })
  .superRefine(({ status, reply }, context) => {
    if (status === 'resolved' && reply.trim().length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['reply'],
        message: 'برای رسیدگی‌شده، یادداشت رسیدگی را بنویسید.',
      })
    }
  })

export type HandlingValues = z.infer<typeof handlingSchema>
