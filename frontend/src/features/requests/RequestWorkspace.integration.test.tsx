import type { Server } from 'node:http'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { api } from '../../lib/api'
import RequestWorkspace from './RequestWorkspace'

// Load the supplied ESM fixture natively, preserving its file-based seed URL.
const { createFixtureServer } = createRequire(resolve('package.json'))(
  '../requestdesk-fixture/server.mjs',
) as { createFixtureServer: () => Server }

let server: Server
const originalBaseUrl = api.defaults.baseURL
const originalAdapter = api.defaults.adapter
const clients: QueryClient[] = []

beforeAll(async () => {
  server = createFixtureServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Fixture did not start')
  api.defaults.baseURL = `http://127.0.0.1:${address.port}/api`
  api.defaults.adapter = 'http'
})

afterAll(async () => {
  clients.forEach((client) => client.clear())
  api.defaults.baseURL = originalBaseUrl
  api.defaults.adapter = originalAdapter
  await new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  )
})

function mountWorkspace() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  })
  clients.push(client)
  return render(
    <QueryClientProvider client={client}>
      <RequestWorkspace />
    </QueryClientProvider>,
  )
}

it('S06: saves to the unmodified real fixture and reloads confirmed data with a fresh client', async () => {
  const user = userEvent.setup()
  const first = mountWorkspace()
  await user.click(await screen.findByRole('button', { name: /R104/ }))
  await user.type(
    await screen.findByRole('textbox', { name: 'یادداشت رسیدگی' }),
    'بررسی واقعی نمایش دکمه',
  )
  await user.click(screen.getByRole('radio', { name: 'رسیدگی‌شده' }))
  await user.click(screen.getByRole('button', { name: 'ثبت تغییرات' }))
  await screen.findByText('تغییرات با تأیید سرویس ثبت شد.', {}, { timeout: 3000 })
  first.unmount()
  mountWorkspace()
  await user.click(await screen.findByRole('button', { name: /R104/ }))
  expect(await screen.findByRole('textbox', { name: 'یادداشت رسیدگی' })).toHaveValue(
    'بررسی واقعی نمایش دکمه',
  )
  expect(screen.getByRole('radio', { name: 'رسیدگی‌شده' })).toBeChecked()
  expect(screen.getByRole('button', { name: 'ثبت تغییرات' })).toBeDisabled()
})
