import { useQuery } from '@tanstack/react-query'
import ErrorNotice from '../../components/ErrorNotice'
import Skeleton from '../../components/Skeleton'
import { formatDate, statusLabel } from './format'
import { getRequests, requestKeys } from './requests.api'

type RequestListProps = {
  selectedId: string | null
  saving: boolean
  draftIds: string[]
  onSelect: (id: string) => void
}

export default function RequestList({ selectedId, saving, draftIds, onSelect }: RequestListProps) {
  const query = useQuery({
    queryKey: requestKeys.list,
    queryFn: ({ signal }) => getRequests(signal),
  })
  const items = query.data

  return (
    <aside
      className="panel overflow-hidden"
      aria-labelledby="request-list-title"
      aria-busy={query.isFetching}
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2 id="request-list-title" className="text-base font-bold">
            فهرست درخواست‌ها
          </h2>
          <p className="mt-2 text-xs leading-6 text-slate-500">
            یک درخواست را برای بررسی انتخاب کنید.
          </p>
        </div>
        {items && (
          <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs text-teal-800">
            {items.length.toLocaleString('fa-IR')} درخواست
          </span>
        )}
      </div>
      {query.isPending && (
        <div className="p-5">
          <p role="status" className="mb-5 text-sm text-slate-500">
            در حال دریافت فهرست درخواست‌ها…
          </p>
          <div aria-hidden="true" className="space-y-7">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        </div>
      )}
      {query.isError && (
        <div className="p-4">
          <ErrorNotice
            error={query.error}
            onRetry={() => void query.refetch()}
            retrying={query.isFetching}
          />
        </div>
      )}
      {items?.length === 0 && <p className="p-6 text-sm text-slate-500">درخواستی وجود ندارد.</p>}
      {items && (
        <ul className="divide-y divide-slate-100">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                disabled={saving}
                aria-pressed={selectedId === item.id}
                onClick={() => onSelect(item.id)}
                className={`w-full border-r-4 p-5 text-right transition-colors disabled:cursor-wait disabled:opacity-60 ${selectedId === item.id ? 'border-teal-600 bg-teal-50' : 'border-transparent hover:bg-slate-50'}`}
              >
                <span className="mb-2 flex items-center justify-between gap-2">
                  <span dir="ltr" className="text-xs font-semibold text-slate-600">
                    {item.id}
                  </span>
                  <span
                    className={`rounded-md px-2 py-1 text-xs ${item.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-cyan-50 text-cyan-800'}`}
                  >
                    {statusLabel(item.status)}
                  </span>
                </span>
                <span className="block break-words text-sm font-semibold leading-7">
                  {item.title}
                </span>
                <span className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs leading-6 text-slate-500">
                  <span>مشتری: {item.customer}</span>
                  <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                </span>
                {draftIds.includes(item.id) && (
                  <span className="mt-2 block text-xs text-amber-800">پیش‌نویس ذخیره‌نشده</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      {items && (
        <p className="border-t border-slate-100 p-4 text-xs leading-6 text-slate-500">
          {items.filter((item) => item.status === 'new').length.toLocaleString('fa-IR')} جدید ·{' '}
          {items.filter((item) => item.status === 'resolved').length.toLocaleString('fa-IR')}{' '}
          رسیدگی‌شده
        </p>
      )}
    </aside>
  )
}
