import { Schema } from 'effect'

import { type Banner, BannerSchema } from '@schemas/features/campaignBanners/banner'

import { bannerStore } from '@msw/api/businesses/[business-id]/banners/store'
import { apiData } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'

const encodeBanner = Schema.encodeSync(BannerSchema)

const toResponse = (banners: readonly Banner[]) => apiData(banners.map(banner => encodeBanner(banner)))

export const get = createMockEndpoint<readonly Banner[], ReturnType<typeof toResponse>>({
  method: 'get',
  path: '*/v1/businesses/:businessId/banners',
  resolve: ({ override: banners = bannerStore.all() }) => toResponse(banners),
})
