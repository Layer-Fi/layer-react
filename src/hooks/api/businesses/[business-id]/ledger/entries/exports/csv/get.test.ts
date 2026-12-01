import { resetLocalTimeZone, setLocalTimeZone } from '@internationalized/date'
import { act } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useGetJournalEntriesDownload } from '@api/businesses/[business-id]/ledger/entries/exports/csv/get'

import { get as getJournalEntriesCsv } from '@msw/api/businesses/[business-id]/ledger/entries/exports/csv/get'
import { server } from '@msw/node'
import { renderHookWithAuth } from '@testUtils/render/renderHookWithAuth'

const spyOnCsvRequest = () => {
  const onRequest = vi.fn<(url: URL) => void>()

  server.use(
    getJournalEntriesCsv.mock(undefined, {
      onRequest: ({ request }) => {
        onRequest(new URL(request.url))
      },
    }),
  )

  return onRequest
}

describe('useGetJournalEntriesDownload', () => {
  afterEach(() => {
    resetLocalTimeZone()
  })

  it('sends the browser time zone so the CSV dates match the UI', async () => {
    setLocalTimeZone('Asia/Riyadh')
    const onRequest = spyOnCsvRequest()

    const { result } = await renderHookWithAuth(() => useGetJournalEntriesDownload())
    await act(async () => {
      await result.current.trigger()
    })

    expect(onRequest).toHaveBeenCalledTimes(1)
    expect(onRequest.mock.calls[0]?.[0].searchParams.get('timezone')).toBe('Asia/Riyadh')
  })

  it('sends the time zone alongside the date range', async () => {
    setLocalTimeZone('America/Los_Angeles')
    const onRequest = spyOnCsvRequest()

    const { result } = await renderHookWithAuth(() => useGetJournalEntriesDownload({
      startDate: new Date(2026, 0, 1),
      endDate: new Date(2026, 1, 1),
    }))
    await act(async () => {
      await result.current.trigger()
    })

    const searchParams = onRequest.mock.calls[0]?.[0].searchParams
    expect(searchParams?.get('timezone')).toBe('America/Los_Angeles')
    expect(searchParams?.get('start_date')).not.toBeNull()
    expect(searchParams?.get('end_date')).not.toBeNull()
  })
})
