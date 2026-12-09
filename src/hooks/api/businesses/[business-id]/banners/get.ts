import { Schema } from 'effect'

import { UnwrappedDataResponseSchema } from '@schemas/common/utils'
import { type Banner, BannerSchema } from '@schemas/features/campaignBanners/banner'
import { type BannerPlacement } from '@schemas/features/campaignBanners/bannerPlacement'
import { getWithQuery } from '@utils/shared/api/getWithQuery'
import { createQueryHook } from '@hooks/utils/swr/createQueryHook'
import { createResourceGlobalCacheActions } from '@hooks/utils/swr/createResourceGlobalCacheActions'

export const BANNERS_TAG_KEY = '#banners'

const GetBannersResponseSchema = UnwrappedDataResponseSchema(Schema.Array(BannerSchema))

type GetBannersParams = {
  businessId: string
  placement?: BannerPlacement
}

const getBanners = getWithQuery<
  typeof GetBannersResponseSchema.Encoded,
  GetBannersParams
>(
  ['businessId'],
  ({ businessId }) => `/v1/businesses/${businessId}/banners`,
)

export const useGetBanners = createQueryHook({
  tags: [BANNERS_TAG_KEY],
  request: getBanners,
  schema: GetBannersResponseSchema,
})

export const useBannersGlobalCacheActions = createResourceGlobalCacheActions<ReadonlyArray<Banner>>(BANNERS_TAG_KEY)
