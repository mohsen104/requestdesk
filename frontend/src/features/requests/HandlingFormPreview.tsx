import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { handlingSchema, type HandlingValues } from './handling.schema'

export default function HandlingFormPreview() {
  const { register, control } = useForm<HandlingValues>({
    resolver: zodResolver(handlingSchema),
    defaultValues: { status: 'new', reply: '' },
    mode: 'onBlur',
  })
  const noteLength = (useWatch({ control, name: 'reply' }) ?? '').length

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="handling-title">
      <h2 id="handling-title" className="text-base font-bold">
        ثبت نتیجه رسیدگی
      </h2>
      <p className="mt-2 text-xs leading-7 text-slate-500">
        این یادداشت داخلی است و برای مشتری ارسال نمی‌شود.
      </p>
      <fieldset disabled aria-describedby="preparation-note" className="mt-6 space-y-5">
        <legend className="sr-only">پیش‌نمایش فرم رسیدگی</legend>
        <div>
          <label htmlFor="handling-note" className="mb-3 block text-sm font-medium">
            یادداشت رسیدگی
          </label>
          <textarea
            id="handling-note"
            rows={5}
            maxLength={2000}
            {...register('reply')}
            placeholder="نتیجه بررسی و اقدامات انجام‌شده را بنویسید…"
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm leading-7 placeholder:text-slate-400 disabled:cursor-not-allowed"
          />
          <p className="mt-1 text-left text-xs text-slate-400">
            {noteLength.toLocaleString('fa-IR')} از ۲۰۰۰ نویسه
          </p>
        </div>
        <div>
          <p className="mb-3 text-sm font-medium" id="request-status-label">
            وضعیت درخواست
          </p>
          <div
            role="group"
            aria-labelledby="request-status-label"
            className="flex flex-wrap gap-6 text-sm text-slate-500"
          >
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="new"
                {...register('status')}
                className="size-4 accent-teal-700"
              />
              جدید
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                value="resolved"
                {...register('status')}
                className="size-4 accent-teal-700"
              />
              رسیدگی‌شده
            </label>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p id="preparation-note" className="text-xs text-slate-500">
            فرم در مرحلهٔ اجرا فعال می‌شود.
          </p>
          <button
            type="button"
            className="cursor-not-allowed rounded-lg bg-teal-700/50 px-5 py-2.5 text-sm font-semibold text-white"
          >
            ثبت تغییرات
          </button>
        </div>
      </fieldset>
    </section>
  )
}
