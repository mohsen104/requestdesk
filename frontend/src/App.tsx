import { lazy, Suspense } from 'react'
import AppHeader from './components/AppHeader'

const RequestWorkspace = lazy(() => import('./features/requests/RequestWorkspace'))

export default function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        رفتن به محتوای اصلی
      </a>
      <AppHeader />
      <main
        id="main-content"
        className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 lg:px-10 lg:py-10"
      >
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">درخواست‌ها</h1>
            <p className="mt-2 text-sm leading-7 text-slate-500">
              درخواست‌ها را بررسی کنید و نتیجه رسیدگی را ثبت کنید.
            </p>
          </div>
          <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
            یادداشت داخلی · رسیدگی به درخواست‌ها
          </span>
        </div>
        <Suspense
          fallback={
            <p role="status" className="panel p-8 text-sm text-slate-500">
              در حال آماده‌سازی صفحه…
            </p>
          }
        >
          <RequestWorkspace />
        </Suspense>
      </main>
    </>
  )
}
