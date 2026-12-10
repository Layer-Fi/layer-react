import { type Banner, BannerActionType, BannerVariant } from '@schemas/features/campaignBanners/banner'

import { createFixtureFactory } from '@fixtures/utils/createFixtureFactory'

const baseBanner: Banner = {
  id: '00000000-0000-4000-8000-000000000001',
  variant: BannerVariant.NEUTRAL,
  title: 'Your 2026 tax packet is ready',
  description: 'Your bookkeeper finished your 2026 books. Download your tax packet to share with your tax preparer.',
  placements: null,
  actions: [
    { type: BannerActionType.Download, label: 'Download', primary: true, url: 'https://example.com/tax-packet.xlsx' },
    { type: BannerActionType.Link, label: 'Learn more', primary: false, url: 'https://www.layerfi.com' },
  ],
}

export const { make: makeBanner, makeMany: makeBanners } = createFixtureFactory(baseBanner)
