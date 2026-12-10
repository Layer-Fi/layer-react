import { UnwrappedDataResponseSchema } from '@schemas/common/utils'
import { type Banners, BannersSchema } from '@schemas/features/campaignBanners/banner'
import { getWithQuery } from '@utils/shared/api/getWithQuery'
import { createQueryHook } from '@hooks/utils/swr/createQueryHook'
import { createResourceGlobalCacheActions } from '@hooks/utils/swr/createResourceGlobalCacheActions'

export const BANNERS_TAG_KEY = '#banners'

const GetBannersResponseSchema = UnwrappedDataResponseSchema(BannersSchema)

type GetBannersParams = {
  businessId: string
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

export const useBannersGlobalCacheActions = createResourceGlobalCacheActions<Banners>(BANNERS_TAG_KEY)
