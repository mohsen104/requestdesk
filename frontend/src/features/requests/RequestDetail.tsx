import { useQuery } from '@tanstack/react-query'
import { ClipboardList } from 'lucide-react'
import ErrorNotice from '../../components/ErrorNotice'
import Skeleton from '../../components/Skeleton'
import HandlingForm from './HandlingForm'
import { formatDate, statusLabel } from './format'
import type { HandlingValues } from './handling.schema'
import { getRequest, requestKeys } from './requests.api'

type RequestDetailProps = {
  id: string
  draft?: HandlingValues
  onDraftChange: (id: string, values: HandlingValues | null) => void
  onSavingChange: (saving: boolean) => void
}

export default function RequestDetail({
  id,
  draft,
  onDraftChange,
  onSavingChange,
}: RequestDetailProps) {
  const query = useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: ({ signal }) => getRequest(id, signal),
  })
  const item = query.data

  if (query.isPending)
    return (
      <section className="panel p-6" aria-busy="true">
        <p role="status" className="mb-6 text-sm text-teal-800">
          در حال دریافت جزئیات <bdi>{id}</bdi>…
        </p>
        <div aria-hidden="true" className="space-y-5">
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    )
  if (query.isError)
    return (
      <section className="panel p-6">
        <h2 className="mb-4 text-sm font-bold">
          جزئیات درخواست <bdi>{id}</bdi>
        </h2>
        <ErrorNotice
          error={query.error}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
        />
      </section>
    )
  if (!item) return null

  return (
    <>
      <section className="panel p-5 sm:p-6" aria-labelledby="request-detail-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="request-detail-title" className="flex items-center gap-2 text-base font-bold">
            <ClipboardList size={19} className="text-teal-700" aria-hidden="true" />
            جزئیات درخواست{' '}
            <bdi className="rounded-md bg-slate-100 px-2 py-1 text-xs">{item.id}</bdi>
          </h2>
          <span className="text-xs text-teal-800">وضعیت ثبت‌شده: {statusLabel(item.status)}</span>
        </div>
        <h3 className="mt-6 break-words text-lg font-bold leading-9 sm:text-xl">{item.title}</h3>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs leading-6 text-slate-500">
          <span>مشتری: {item.customer}</span>
          <span>
            تاریخ ثبت: <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
          </span>
        </p>
        <div className="mt-5 border-t border-slate-100 pt-5">
          <h4 className="mb-3 text-sm font-semibold">متن درخواست</h4>
          <p className="whitespace-pre-wrap break-words text-sm leading-8 [overflow-wrap:anywhere]">
            {item.body}
          </p>
        </div>
      </section>
      <HandlingForm
        key={id}
        item={item}
        draft={draft}
        onDraftChange={onDraftChange}
        onSavingChange={onSavingChange}
      />
    </>
  )
}
