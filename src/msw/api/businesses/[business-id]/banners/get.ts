import { Schema } from 'effect'

import { type Banners, BannersSchema } from '@schemas/features/campaignBanners/banner'

import { bannersInEveryPlacement } from '@fixtures/campaignBanners/mocks'
import { bannerStore } from '@msw/api/businesses/[business-id]/banners/store'
import { apiData } from '@msw/utils/apiResponse'
import { createMockEndpoint } from '@msw/utils/createMockEndpoint'

const encodeBanners = Schema.encodeSync(BannersSchema)

const toResponse = (banners: Banners) => apiData(encodeBanners(banners))

export const get = createMockEndpoint<Banners, ReturnType<typeof toResponse>>({
  method: 'get',
  path: '*/v1/businesses/:businessId/banners',
  resolve: ({ override = bannersInEveryPlacement(bannerStore.all()) }) => toResponse(override),
})
