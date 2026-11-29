import { AlertCircle, RotateCcw } from 'lucide-react'
import { errorMessage } from '../lib/error-message'

type ErrorNoticeProps = { error: unknown; onRetry?: () => void; retrying?: boolean }

export default function ErrorNotice({ error, onRetry, retrying = false }: ErrorNoticeProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <p role="alert" className="flex items-start gap-2 text-sm leading-7 text-red-800">
        <AlertCircle size={19} className="mt-1 shrink-0" aria-hidden="true" />
        {errorMessage(error)}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-800 disabled:opacity-50"
        >
          <RotateCcw size={15} aria-hidden="true" />
          {retrying ? 'در حال تلاش…' : 'تلاش مجدد'}
        </button>
      )}
    </div>
  )
}
