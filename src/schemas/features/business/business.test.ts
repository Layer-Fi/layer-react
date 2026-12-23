import { Schema } from 'effect'
import { describe, expect, it } from 'vitest'

import { BusinessSchema } from '@schemas/features/business/business'

const decode = Schema.decodeUnknownSync(BusinessSchema)

const RAW_BUSINESS = {
  id: '00000000-0000-4000-8000-000000000201',
  legal_name: 'Sandy Shores Landscaping LLC',
  is_demo: false,
}

describe('BusinessSchema', () => {
  it('decodes ledger_start_cutoff_at', () => {
    const business = decode({
      ...RAW_BUSINESS,
      ledger_start_cutoff_at: '2024-01-01T00:00:00.000Z',
      activation_at: '2023-01-01T00:00:00.000Z',
    })

    expect(business.ledgerStartCutoffAt).toEqual(new Date('2024-01-01T00:00:00.000Z'))
    expect(business.activationAt).toEqual(business.ledgerStartCutoffAt)
  })

  it('falls back to the legacy activation_at key', () => {
    const business = decode({ ...RAW_BUSINESS, activation_at: '2024-01-01T00:00:00.000Z' })

    expect(business.ledgerStartCutoffAt).toEqual(new Date('2024-01-01T00:00:00.000Z'))
    expect(business.activationAt).toEqual(business.ledgerStartCutoffAt)
  })

  it('rejects a business without either key', () => {
    expect(() => decode(RAW_BUSINESS)).toThrow()
  })
})
