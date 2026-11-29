import { useQuery } from '@tanstack/react-query'
import { checkApiConnection } from '../lib/api'

type ConnectionState = 'checking' | 'connected' | 'unavailable'

const labels: Record<ConnectionState, string> = {
  checking: 'در حال بررسی اتصال سرویس…',
  connected: 'سرویس در دسترس است',
  unavailable: 'اتصال به سرویس برقرار نشد',
}

export default function ApiConnection() {
  const connection = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => checkApiConnection(signal),
    staleTime: 0,
  })
  const state: ConnectionState =
    connection.isFetching || connection.isPending
      ? 'checking'
      : connection.isError
        ? 'unavailable'
        : 'connected'

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <p role="status" className="flex items-center gap-2 text-slate-600">
        <span
          aria-hidden="true"
          className={`size-2 rounded-full ${state === 'connected' ? 'bg-teal-600' : state === 'unavailable' ? 'bg-amber-500' : 'bg-slate-400'}`}
        />
        {labels[state]}
      </p>
      {state === 'unavailable' && (
        <button
          onClick={() => void connection.refetch()}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 hover:bg-slate-50"
        >
          تلاش مجدد
        </button>
      )}
    </div>
  )
}
