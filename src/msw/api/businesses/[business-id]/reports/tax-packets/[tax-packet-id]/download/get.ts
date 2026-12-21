import { createMockEndpoint } from '@msw/utils/createMockEndpoint'
import { csvPresignedUrlResponse } from '@msw/utils/csvPresignedUrl'

// Serves a CSV data URL in place of the real endpoint's presigned xlsx.
export const get = createMockEndpoint<undefined, ReturnType<typeof csvPresignedUrlResponse>>({
  method: 'get',
  path: '*/v1/businesses/:businessId/reports/tax-packets/:taxPacketId/download',
  resolve: ({ params }) => csvPresignedUrlResponse(`tax-packet-${String(params.taxPacketId)}.csv`, [['Tax packet'], [String(params.taxPacketId)]]),
})
