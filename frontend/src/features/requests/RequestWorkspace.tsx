import { ClipboardList } from 'lucide-react'
import HandlingFormPreview from './HandlingFormPreview'
import Skeleton from '../../components/Skeleton'

export default function RequestWorkspace() {
  return (
    <>
      <p className="mb-6 rounded-xl border border-teal-100 bg-teal-50/70 px-4 py-3 text-xs leading-7 text-teal-900">
        اسکلت صفحه آماده است. فهرست، جزئیات و ثبت نتیجه در مرحلهٔ اجرا فعال می‌شوند.
      </p>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)] lg:gap-6">
        <aside className="panel overflow-hidden" aria-labelledby="request-list-title">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <h2 id="request-list-title" className="text-base font-bold">
              فهرست درخواست‌ها
            </h2>
            <p className="mt-2 text-xs leading-6 text-slate-500">محل نمایش شش درخواست سرویس</p>
          </div>
          <div aria-hidden="true" className="divide-y divide-slate-100 px-5">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="flex gap-3 py-6">
                <Skeleton className="mt-1 size-10 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-2.5 w-12" />
                  <Skeleton className={`h-3 ${index % 2 ? 'w-4/5' : 'w-full'}`} />
                  <Skeleton className="h-2.5 w-2/5" />
                </div>
              </div>
            ))}
          </div>
        </aside>
        <div className="min-w-0 space-y-5 lg:space-y-6">
          <section className="panel p-5 sm:p-6" aria-labelledby="request-detail-title">
            <h2 id="request-detail-title" className="text-base font-bold">
              جزئیات درخواست
            </h2>
            <div className="flex min-h-48 flex-col items-center justify-center gap-4 px-3 text-center">
              <span
                aria-hidden="true"
                className="grid size-12 place-items-center rounded-full bg-teal-50 text-teal-700"
              >
                <ClipboardList size={23} strokeWidth={1.5} />
              </span>
              <p className="text-sm font-medium text-slate-600">محل نمایش درخواست انتخاب‌شده</p>
              <p className="max-w-sm text-xs leading-6 text-slate-500">
                متن درخواست و اطلاعات مشتری در این بخش نمایش داده خواهد شد.
              </p>
            </div>
          </section>
          <HandlingFormPreview />
        </div>
      </div>
    </>
  )
}
