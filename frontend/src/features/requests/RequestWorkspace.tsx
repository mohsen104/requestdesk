import { ClipboardList } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import type { HandlingValues } from './handling.schema'
import RequestDetail from './RequestDetail'
import RequestList from './RequestList'

export default function RequestWorkspace() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, HandlingValues>>({})
  const [saving, setSaving] = useState(false)
  const hasDrafts = Object.keys(drafts).length > 0

  const updateDraft = useCallback((id: string, values: HandlingValues | null) => {
    setDrafts((previous) => {
      const next = { ...previous }
      if (values) next[id] = values
      else delete next[id]
      return next
    })
  }, [])

  useEffect(() => {
    if (!hasDrafts) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [hasDrafts])

  return (
    <>
      {saving && (
        <p
          role="status"
          className="mb-5 rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm leading-7 text-teal-900"
        >
          در حال ثبت نتیجه؛ انتخاب درخواست دیگر پس از پایان ثبت فعال می‌شود.
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)] lg:gap-6">
        <div className="min-w-0">
          <RequestList
            selectedId={selectedId}
            saving={saving}
            draftIds={Object.keys(drafts)}
            onSelect={(id) => {
              if (!saving) setSelectedId(id)
            }}
          />
          {selectedId && (
            <a
              href="#request-detail"
              className="mt-4 block rounded-lg border border-teal-200 bg-white p-3 text-center text-sm font-medium text-teal-800 lg:hidden"
            >
              رفتن به جزئیات درخواست <bdi>{selectedId}</bdi>
            </a>
          )}
        </div>
        <div
          id="request-detail"
          tabIndex={-1}
          className="min-w-0 scroll-mt-5 space-y-5 lg:space-y-6"
        >
          {selectedId ? (
            <RequestDetail
              key={selectedId}
              id={selectedId}
              draft={drafts[selectedId]}
              onDraftChange={updateDraft}
              onSavingChange={setSaving}
            />
          ) : (
            <section className="panel flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">
              <ClipboardList size={32} className="text-teal-700" aria-hidden="true" />
              <h2 className="text-base font-semibold">یک درخواست را انتخاب کنید</h2>
              <p className="max-w-sm text-sm leading-7 text-slate-500">
                برای خواندن متن و ثبت نتیجه رسیدگی، یک مورد از فهرست را باز کنید.
              </p>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
