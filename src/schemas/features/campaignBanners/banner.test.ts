import { Schema } from 'effect'
import { describe, expect, it } from 'vitest'

import { BannerActionType, BannerSchema, BannerVariant } from '@schemas/features/campaignBanners/banner'

const decodeBanner = Schema.decodeUnknownSync(BannerSchema)

describe('BannerSchema', () => {
  it('falls back to neutral for an unknown variant and drops unknown action types', () => {
    const banner = decodeBanner({
      type: 'Banner',
      id: '00000000-0000-4000-8000-000000000001',
      variant: 'CELEBRATION',
      title: 'Title',
      description: 'Description',
      actions: [
        { type: 'Video', label: 'Watch', primary: true, url: 'https://example.com/video' },
        { type: 'Link', label: 'Learn more', primary: false, url: 'https://www.layerfi.com' },
      ],
    })

    expect(banner.variant).toBe(BannerVariant.NEUTRAL)
    expect(banner.actions).toEqual([
      { type: BannerActionType.Link, label: 'Learn more', primary: false, url: 'https://www.layerfi.com' },
    ])
  })
})
