import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { UnifiedReportDownloadCellButton } from '@features/unifiedReports/UnifiedReportDownloadCellButton/UnifiedReportDownloadCellButton'

import { get as getTaxPacketDownload } from '@msw/api/businesses/[business-id]/reports/tax-packets/[tax-packet-id]/download/get'
import { server } from '@msw/node'
import { LayerTestProvider } from '@testUtils/render/LayerTestProvider'

const REQUEST_PATH = '/v1/businesses/00000000-0000-4000-8000-000000000201/reports/tax-packets/00000000-0000-4000-8000-000000002025/download'

describe('UnifiedReportDownloadCellButton', () => {
  it('requests its path when pressed', async () => {
    const user = userEvent.setup()
    const onRequest = vi.fn(({ request }: { request: Request }) => {
      expect(new URL(request.url).pathname).toBe(REQUEST_PATH)
    })
    server.use(getTaxPacketDownload.mock(undefined, { onRequest }))

    render(<UnifiedReportDownloadCellButton requestPath={REQUEST_PATH} />, { wrapper: LayerTestProvider })

    await user.click(await screen.findByRole('button', { name: 'Download' }))

    await waitFor(() => expect(onRequest).toHaveBeenCalledTimes(1))
  })
})
