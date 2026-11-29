import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, LoaderCircle, LockKeyhole, Save } from 'lucide-react'
import { useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import ErrorNotice from '../../components/ErrorNotice'
import { formatDate } from './format'
import { handlingSchema, type HandlingValues } from './handling.schema'
import type { RequestSummary, SupportRequest } from './request.schema'
import { requestKeys, saveRequest } from './requests.api'

type HandlingFormProps = {
  item: SupportRequest
  draft?: HandlingValues
  onDraftChange: (id: string, values: HandlingValues | null) => void
  onSavingChange: (saving: boolean) => void
}

export default function HandlingForm({
  item,
  draft,
  onDraftChange,
  onSavingChange,
}: HandlingFormProps) {
  const queryClient = useQueryClient()
  const submitLock = useRef(false)
  const {
    register,
    control,
    getValues,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<HandlingValues>({
    resolver: zodResolver(handlingSchema),
    defaultValues: draft ?? { status: item.status, reply: item.reply },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  })
  const reply = useWatch({ control, name: 'reply' }) ?? ''
  const status = useWatch({ control, name: 'status' }) ?? item.status
  const dirty = reply !== item.reply || status !== item.status
  const noteId = `handling-note-${item.id}`
  const errorId = `${noteId}-error`
  const counterId = `${noteId}-counter`

  const mutation = useMutation({
    mutationFn: (values: HandlingValues) => saveRequest(item.id, values),
    retry: false,
    onMutate: async () => {
      // A read started before this save must not overwrite its confirmed result.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: requestKeys.detail(item.id), exact: true }),
        queryClient.cancelQueries({ queryKey: requestKeys.list, exact: true }),
      ])
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(requestKeys.detail(saved.id), saved)
      queryClient.setQueryData<RequestSummary[]>(requestKeys.list, (previous) =>
        previous?.map((summary) =>
          summary.id === saved.id ? { ...summary, status: saved.status } : summary,
        ),
      )
      reset({ reply: saved.reply, status: saved.status })
      onDraftChange(saved.id, null)
    },
  })

  function preserveDraft() {
    const values = getValues()
    const changed = values.reply !== item.reply || values.status !== item.status
    onDraftChange(item.id, changed ? values : null)
    if (!mutation.isPending) mutation.reset()
  }

  async function submit(values: HandlingValues) {
    // This synchronous guard also covers rapid submissions before React rerenders.
    if (submitLock.current) return
    submitLock.current = true
    onSavingChange(true)
    try {
      await mutation.mutateAsync(values)
    } catch {
      // The mutation renders the error. Keep form values and draft unchanged.
    } finally {
      submitLock.current = false
      onSavingChange(false)
    }
  }

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="handling-title">
      <h2 id="handling-title" className="text-base font-bold">
        ثبت نتیجه رسیدگی
      </h2>
      <p className="mt-2 flex items-start gap-2 text-xs leading-7 text-slate-500">
        <LockKeyhole size={15} className="mt-1 shrink-0" aria-hidden="true" />
        این یادداشت داخلی است و برای مشتری ارسال نمی‌شود.
      </p>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        onChange={preserveDraft}
        className="mt-6"
        aria-label={`رسیدگی به ${item.id}`}
        aria-busy={mutation.isPending}
      >
        <fieldset disabled={mutation.isPending} className="space-y-5">
          <legend className="sr-only">یادداشت و وضعیت درخواست {item.id}</legend>
          <div>
            <label htmlFor={noteId} className="mb-3 block text-sm font-medium">
              یادداشت رسیدگی
            </label>
            <textarea
              id={noteId}
              rows={5}
              maxLength={2000}
              {...register('reply')}
              aria-invalid={Boolean(errors.reply)}
              aria-describedby={`${counterId}${errors.reply ? ` ${errorId}` : ''}`}
              placeholder="نتیجه بررسی و اقدامات انجام‌شده را بنویسید…"
              className={`w-full resize-y rounded-xl border bg-white p-3 text-sm leading-7 placeholder:text-slate-400 disabled:cursor-wait disabled:bg-slate-50 ${errors.reply ? 'border-red-500' : 'border-slate-300'}`}
            />
            <p id={counterId} className="mt-1 text-left text-xs text-slate-500">
              {reply.length.toLocaleString('fa-IR')} از ۲۰۰۰ نویسه
            </p>
            {errors.reply && (
              <p id={errorId} role="alert" className="mt-2 text-sm leading-7 text-red-700">
                {errors.reply.message}
              </p>
            )}
          </div>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm font-medium">وضعیت درخواست</legend>
            <div className="flex flex-wrap gap-6 text-sm">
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
            {errors.status && (
              <p role="alert" className="text-sm text-red-700">
                وضعیت معتبر را انتخاب کنید.
              </p>
            )}
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <p className={`text-xs leading-6 ${dirty ? 'text-amber-800' : 'text-slate-500'}`}>
              {dirty
                ? 'تغییرات ذخیره نشده‌اند؛ پیش‌نویس این درخواست حفظ می‌شود.'
                : 'فرم مطابق آخرین دادهٔ ثبت‌شدهٔ سرویس است.'}
            </p>
            <button
              type="submit"
              disabled={mutation.isPending || !dirty}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Save size={17} aria-hidden="true" />
              )}
              {mutation.isPending
                ? 'در حال ثبت…'
                : mutation.isError
                  ? 'تلاش مجدد برای ثبت'
                  : 'ثبت تغییرات'}
            </button>
          </div>
        </fieldset>
      </form>
      {mutation.isPending && (
        <p role="status" className="mt-4 text-sm leading-7 text-teal-800">
          در انتظار تأیید سرویس؛ ویرایش و تغییر درخواست تا پایان ثبت غیرفعال است.
        </p>
      )}
      {mutation.isError && (
        <div className="mt-4">
          <ErrorNotice error={mutation.error} />
        </div>
      )}
      {mutation.isSuccess && (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm leading-7 text-emerald-800"
        >
          <CheckCircle2 size={18} aria-hidden="true" />
          تغییرات با تأیید سرویس ثبت شد.
        </p>
      )}
      <p className="mt-4 text-xs leading-6 text-slate-500">
        آخرین ثبت سرویس: <time dateTime={item.updatedAt}>{formatDate(item.updatedAt)}</time>
      </p>
    </section>
  )
}
