import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import seed from '../../../../requestdesk-fixture/seed.json'
import RequestWorkspace from './RequestWorkspace'
import { requestSchema, type SupportRequest } from './request.schema'
import type { HandlingValues } from './handling.schema'

let records: SupportRequest[]
let patchPayloads: HandlingValues[]
let listFails = false
let patchAttempts = 0
let failedOnce = false
const clients: QueryClient[] = []

const server = setupServer(
  http.get('*/api/requests', () => {
    if (listFails) return HttpResponse.error()
    return HttpResponse.json({
      items: records.map((item) => ({
        id: item.id,
        title: item.title,
        customer: item.customer,
        status: item.status,
        createdAt: item.createdAt,
      })),
    })
  }),
  http.get('*/api/requests/:id', async ({ params }) => {
    await delay(params.id === 'R101' ? 180 : 15)
    return HttpResponse.json({ item: records.find((item) => item.id === params.id) })
  }),
  http.patch('*/api/requests/:id', async ({ request, params }) => {
    const values = (await request.json()) as HandlingValues
    patchPayloads.push(values)
    patchAttempts++
    await delay(120)
    if (params.id === 'R102' && !failedOnce) {
      failedOnce = true
      return HttpResponse.json(
        { error: { code: 'TEMPORARY_FAILURE', message: 'Save was not applied.' } },
        { status: 503 },
      )
    }
    const item = records.find((item) => item.id === params.id)!
    Object.assign(item, values, { updatedAt: '2026-11-01T12:00:01.000Z' })
    return HttpResponse.json({ item })
  }),
)

function mountWorkspace() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })
  clients.push(client)
  return render(
    <QueryClientProvider client={client}>
      <RequestWorkspace />
    </QueryClientProvider>,
  )
}

async function selectRequest(user: ReturnType<typeof userEvent.setup>, id: string) {
  await user.click(await screen.findByRole('button', { name: new RegExp(id) }))
  return screen.findByRole('textbox', { name: 'یادداشت رسیدگی' })
}

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(() => {
  records = requestSchema.array().parse(structuredClone(seed))
  patchPayloads = []
  patchAttempts = 0
  listFails = false
  failedOnce = false
})
afterEach(() => {
  server.resetHandlers()
  clients.splice(0).forEach((client) => client.clear())
})

describe('RequestDesk core scenarios', () => {
  it('S01/S02: shows all six requests and keeps the latest selection after a slow response', async () => {
    const user = userEvent.setup()
    mountWorkspace()
    expect(screen.getByRole('heading', { name: 'یک درخواست را انتخاب کنید' })).toBeInTheDocument()
    const first = await screen.findByRole('button', { name: /R101/ })
    expect(screen.getAllByRole('button', { name: /R10[1-6]/ })).toHaveLength(6)
    await user.click(first)
    expect(screen.getByRole('status')).toHaveTextContent('R101')
    await selectRequest(user, 'R102')
    expect(screen.getByRole('heading', { name: records[1].title })).toBeInTheDocument()
    await delay(220)
    expect(screen.getByRole('button', { name: /R102/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('heading', { name: records[0].title })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: records[1].title })).toBeInTheDocument()
  })

  it('S04: blocks duplicate submits, preserves a failed draft, and retries the same payload explicitly', async () => {
    const user = userEvent.setup()
    mountWorkspace()
    const note = await selectRequest(user, 'R102')
    await user.type(note, '  بررسی حساب انجام شد  ')
    await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
    await user.dblClick(screen.getByRole('button', { name: 'ثبت تغییرات' }))
    await waitFor(() => expect(patchAttempts).toBe(1))
    expect(screen.getByRole('button', { name: 'در حال ثبت…' })).toBeDisabled()
    expect(note).toBeDisabled()
    expect(screen.getByRole('button', { name: /R103/ })).toBeDisabled()
    await screen.findByRole('alert')
    expect(screen.queryByText('تغییرات با تأیید سرویس ثبت شد.')).not.toBeInTheDocument()
    expect(note).toHaveValue('  بررسی حساب انجام شد  ')
    expect(screen.getByRole('radio', { name: 'رسیدگی‌شده' })).toBeChecked()
    expect(records[1].status).toBe('new')
    expect(patchAttempts).toBe(1)
    await user.click(screen.getByRole('button', { name: 'تلاش مجدد برای ثبت' }))
    await screen.findByText('تغییرات با تأیید سرویس ثبت شد.')
    expect(patchAttempts).toBe(2)
    expect(patchPayloads[1]).toEqual(patchPayloads[0])
    expect(patchPayloads[0]).toEqual({ status: 'resolved', reply: '  بررسی حساب انجام شد  ' })
    expect(
      within(screen.getByRole('button', { name: /R102/ })).getByText('رسیدگی‌شده'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toBeDisabled()
  })

  it('keeps a confirmed save when an older cached-detail refresh finishes later', async () => {
    let reads = 0
    server.use(
      http.get('*/api/requests/R101', async () => {
        const snapshot = structuredClone(records[0])
        reads++
        await delay(reads === 1 ? 15 : 400)
        return HttpResponse.json({ item: snapshot })
      }),
    )
    const user = userEvent.setup()
    mountWorkspace()
    await selectRequest(user, 'R101')
    await selectRequest(user, 'R104')
    const note = await selectRequest(user, 'R101')
    await waitFor(() => expect(reads).toBe(2))
    await user.type(note, 'پرداخت بررسی شد')
    await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
    await user.click(screen.getByRole('button', { name: 'ثبت تغییرات' }))
    await screen.findByText('تغییرات با تأیید سرویس ثبت شد.')
    await delay(450)
    expect(screen.getByText('وضعیت ثبت‌شده: رسیدگی‌شده')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toBeDisabled()
    expect(note).toHaveValue('پرداخت بررسی شد')
  })

  it('S05: preserves drafts per request without leaking them into another form', async () => {
    const user = userEvent.setup()
    mountWorkspace()
    const note = await selectRequest(user, 'R103')
    await user.type(note, 'پیش‌نویس نشانی')
    await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
    const other = await selectRequest(user, 'R104')
    expect(other).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'جدید' })).toBeChecked()
    const restored = await selectRequest(user, 'R103')
    expect(restored).toHaveValue('پیش‌نویس نشانی')
    expect(screen.getByRole('radio', { name: 'رسیدگی‌شده' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toBeEnabled()
    expect(patchAttempts).toBe(0)
  })

  it('S03: rejects blank resolved notes and limits input length before saving', async () => {
    const user = userEvent.setup()
    mountWorkspace()
    const note = await selectRequest(user, 'R103')
    await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
    await user.click(screen.getByRole('button', { name: 'ثبت تغییرات' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'برای رسیدگی‌شده، یادداشت رسیدگی را بنویسید.',
    )
    await user.type(note, '   ')
    await user.click(screen.getByRole('button', { name: 'ثبت تغییرات' }))
    expect(patchAttempts).toBe(0)
    expect(note).toHaveAttribute('maxlength', '2000')
    await user.clear(note)
    await user.click(note)
    await user.paste('ا'.repeat(2001))
    expect((note as HTMLTextAreaElement).value).toHaveLength(2000)
  })

  it('S06: renders confirmed saved data after remount with an empty query cache', async () => {
    const user = userEvent.setup()
    const view = mountWorkspace()
    await user.type(await selectRequest(user, 'R104'), 'نمایش دکمه بررسی شد')
    await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
    await user.click(screen.getByRole('button', { name: 'ثبت تغییرات' }))
    await screen.findByText('تغییرات با تأیید سرویس ثبت شد.')
    view.unmount()
    mountWorkspace()
    expect(await selectRequest(user, 'R104')).toHaveValue('نمایش دکمه بررسی شد')
    expect(screen.getByRole('radio', { name: 'رسیدگی‌شده' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toBeDisabled()
  })

  it('S08: selects, edits, and saves using only the keyboard', async () => {
    const user = userEvent.setup()
    mountWorkspace()
    await screen.findByRole('button', { name: /R101/ })
    await user.tab()
    expect(screen.getByRole('button', { name: /R101/ })).toHaveFocus()
    await user.keyboard('{Enter}')
    const note = await screen.findByRole('textbox', { name: 'یادداشت رسیدگی' })
    for (let step = 0; step < 10 && document.activeElement !== note; step++) await user.tab()
    expect(note).toHaveFocus()
    await user.keyboard('Keyboard handling note')
    await user.tab()
    expect(screen.getByRole('radio', { name: 'جدید' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'رسیدگی‌شده' })).toBeChecked()
    await user.tab()
    expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toHaveFocus()
    await user.keyboard('{Enter}')
    await screen.findByText('تغییرات با تأیید سرویس ثبت شد.')
    expect(patchAttempts).toBe(1)
  })

  it('S07: shows a read error and recovers through manual retry', async () => {
    listFails = true
    const user = userEvent.setup()
    mountWorkspace()
    await screen.findByRole('alert')
    expect(screen.queryByText('درخواستی وجود ندارد.')).not.toBeInTheDocument()
    listFails = false
    await user.click(screen.getByRole('button', { name: 'تلاش مجدد' }))
    expect(await screen.findByRole('button', { name: /R106/ })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
