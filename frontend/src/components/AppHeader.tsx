import { FileText } from 'lucide-react'
import ApiConnection from './ApiConnection'

export default function AppHeader() {
  return (
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-5 px-4 py-5 sm:px-7 lg:px-10">
        <div className="flex items-center gap-3">
          <span
            className="grid size-11 place-items-center rounded-xl bg-teal-700 text-white"
            aria-hidden="true"
          >
            <FileText size={25} strokeWidth={1.6} />
          </span>
          <div>
            <p className="text-lg font-bold">میز رسیدگی</p>
            <p lang="en" className="mt-0.5 text-xs tracking-wide text-slate-500">
              RequestDesk
            </p>
          </div>
        </div>
        <ApiConnection />
      </div>
    </header>
  )
}
