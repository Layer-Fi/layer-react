import { type Banner, BannerActionType, type Banners, BannerVariant } from '@schemas/features/campaignBanners/banner'
import { BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'

import { createFixtureFactory } from '@fixtures/utils/createFixtureFactory'

const baseBanner: Banner = {
  id: '00000000-0000-4000-8000-000000000001',
  templateKey: 'TAX_PACKET_2026_READY',
  variant: BannerVariant.NEUTRAL,
  title: 'Your 2026 tax packet is ready',
  description: 'Your bookkeeper finished your 2026 books. Download your tax packet to share with your tax preparer.',
  actions: [
    { type: BannerActionType.Download, label: 'Download', primary: true, requestPath: '/v1/businesses/00000000-0000-4000-8000-000000000001/reports/tax-packets/00000000-0000-4000-8000-000000002026/download' },
    { type: BannerActionType.Link, label: 'Learn more', primary: false, url: 'https://www.layerfi.com' },
  ],
}

export const { make: makeBanner, makeMany: makeBanners } = createFixtureFactory(baseBanner)

/** The banners list response with every banner shown in every placement, newest first. */
export const bannersInEveryPlacement = (banners: readonly Banner[]): Banners => ({
  banners: Object.fromEntries(banners.map(banner => [banner.id, banner])),
  byPlacement: Object.fromEntries(Object.values(BannerPlacement).map(placement => [placement, banners.map(({ id }) => id)])),
})
