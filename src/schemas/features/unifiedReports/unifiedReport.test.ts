import { describe, expect, it } from 'vitest'

import { isDownloadCellValue } from '@schemas/features/unifiedReports/unifiedReport'

describe('isDownloadCellValue', () => {
  it('accepts a Download cell with a request path', () => {
    expect(isDownloadCellValue({ type: 'Download', requestPath: '/v1/businesses/b/reports/tax-packets/p/download' })).toBe(true)
  })

  it('rejects a Download cell that decoded as an unknown cell', () => {
    expect(isDownloadCellValue({ type: 'Download', value: 'https://example.com/packet.xlsx' })).toBe(false)
  })
})
